---
title: Anime Image Batch Tool：单文件 HTTP 服务与图片处理管线的实现
image: ./assets/anime-image-batch-tool.webp
published: 2026-11-01
description: 浏览器做界面，Python 标准库做 HTTP 服务，Pillow 做解码与编码，Real-ESRGAN ncnn-vulkan 做超分。分析这个本地图片批处理工具的服务端结构、处理管线与几个关键取舍。
tags:
  - Python
  - 图片处理
  - Real-ESRGAN
  - HTTP
  - 工程实践
category: 技术文档
draft: false
---

> [!NOTE] 提示
> 这个工具把图片批处理放在本机：浏览器只负责选图和展示进度，Python 负责 HTTP 服务与图片管线，AI 超分通过子进程调用 Real-ESRGAN ncnn-vulkan。实现重点是单文件服务、内存任务状态、超改进度解析和临时目录回退。

## 技术栈

| 类别 | 技术 | 用途 |
|---|---|---|
| 语言 | Python 3.12 | 服务端与图片管线 |
| HTTP | `http.server`（`ThreadingHTTPServer` + `BaseHTTPRequestHandler`） | 静态文件与 JSON API，无 Web 框架 |
| 图片处理 | Pillow | 解码、缩放、锐化、编码 |
| AI 超分 | Real-ESRGAN ncnn-vulkan | GPU 超分，子进程调用 |
| 前端 | 原生 HTML / CSS / JavaScript | 三步流程、轮询、下载 |
| 打包 | 便携 Python 运行时 + `start.bat` | 免安装分发 |

选型上没有太多纠结。HTTP 用标准库，是因为需求只有静态文件加八个 JSON 接口，引入框架反而多一层依赖和版本约束；Pillow 是 Python 里最稳的图片库，缩放、锐化、编码都有现成实现；超分用 ncnn-vulkan 版本，是因为它不需要 CUDA 和 PyTorch，解压就能跑，代价是只能走命令行、只能读日志。

同样的需求换成 Flask 或 FastAPI，代码会短一些：路由用装饰器、JSON 解析内置、开发服务器现成。代价是多几个依赖，发布包变大，用户环境出问题时排查面也更宽。这里把"双击就能跑"放在了"写起来舒服"前面。

项目结构：

```
.
├─ server.py              # HTTP 服务、任务调度、图片管线
├─ static/
│  ├─ index.html          # 三步流程页面
│  ├─ app.js              # 上传、轮询、下载
│  └─ style.css
├─ start.bat              # 优先用 runtime/ 里的 Python
├─ config.example.json
├─ requirements.txt       # 只有 Pillow
├─ make_test_images.py    # 生成测试占位图
└─ test_e2e.py            # 端到端测试
```

## 架构总览

```
浏览器（static/）
   │  HTTP 127.0.0.1
   ▼
server.py（ThreadingHTTPServer）
   ├─ /api/scan、/api/upload  → SOURCES（内存源文件表）
   ├─ /api/process            → 后台线程 run_job
   │      ├─ Pillow：解码 / 缩放 / 锐化 / 编码
   │      └─ RealESRGAN.exe：固定 4 倍推理
   ├─ OUTPUT_ROOT             → /api/status、/api/preview、/api/zip
   └─ 浏览器下载               → 系统默认下载目录
```

服务端只有三个全局状态：`SOURCES`（源文件表）、`JOBS`（任务表）、`ACTIVE_JOB`（当前任务）。没有数据库，也没有任务队列。

一次批处理的时序：

1. 浏览器逐张 `POST /api/upload`，服务端落到 `WORK_ROOT/uploads/<sid>/<rel>/`，同时写 `SOURCES[sid]`
2. `POST /api/process` 校验参数、创建 job、建输出目录、启动 `run_job` 线程，立即返回 `job_id`
3. 前端每 600ms `GET /api/status`，读 `done/ok/err` 和逐张状态
4. `run_job` 逐张调 `process_one`，结果写回 entry，单张异常记 `error` 不中断
5. 完成后 `GET /api/preview` 单张下载，或 `GET /api/zip` 打包

没有回调，没有 WebSocket，进度完全靠轮询。对本地单人使用来说，这比维护连接状态简单。

## 核心实现原理

### 1. 单文件 HTTP 服务 — 路由与请求体

路由没有框架，`do_GET` 和 `do_POST` 各是一条 `if/elif` 链。静态文件、API、404 都在这条链上：

```python
def do_GET(self):
    u = urlparse(self.path)
    q = parse_qs(u.query)
    route = unquote(u.path)
    if route in ('/', '/index.html'):
        self.send_file(os.path.join(STATIC_DIR, 'index.html'), 'text/html; charset=utf-8')
    elif route == '/app.js':
        self.send_file(os.path.join(STATIC_DIR, 'app.js'), 'text/javascript; charset=utf-8')
    elif route == '/api/ping':
        self.api_ping()
    elif route == '/api/status':
        self.api_status(q.get('job', [''])[0])
    ...
```

请求体按 `Content-Length` 分块读，每块 1MB，读完再校验长度。这个校验是为了防止半截上传被当成完整文件：

```python
def read_body(self) -> bytes:
    length = int(self.headers.get('Content-Length') or 0)
    remaining = length
    chunks = []
    while remaining > 0:
        chunk = self.rfile.read(min(remaining, 1 << 20))
        if not chunk:
            break
        chunks.append(chunk)
        remaining -= len(chunk)
    return b''.join(chunks)
```

JSON 解析兼容两种编码：先按 UTF-8 解，失败再按 GBK 试一次。Windows 上有时候本地客户端会用系统编码发请求，这段逻辑就是为这个准备的。

静态文件和 API 共用一条链，没有前缀区分，加一个接口就要同时动 `do_GET` 或 `do_POST`。接口少的时候这不是问题，多起来就该拆成路由表了。

### 2. 任务状态 — 内存字典与单任务锁

`/api/process` 在加锁后检查 `ACTIVE_JOB`，已有任务在跑就返回 409。整个服务同一时间只处理一个任务：

```python
with JOBS_LOCK:
    if ACTIVE_JOB:
        self.send_json({'error': '已有任务在处理中，请等待完成'}, 409)
        return
    os.makedirs(out_dir, exist_ok=True)
    JOBS[job_id] = job
    ACTIVE_JOB = job_id
threading.Thread(target=run_job, args=(job_id,), daemon=True).start()
```

串行的理由很实际：超分依赖单块 GPU，两个任务并行只会互相拖慢，显存不够时还会直接失败。`run_job` 在循环开头检查 `job['cancel']`，但这个字段目前没有前端入口去设置。

每个任务的结果写在 `OUTPUT_ROOT/<job_id>/<rel>/` 下，`rel` 是源文件的相对目录，所以处理完的子目录结构和源目录一致。

`JOBS` 里的 `files` 在创建任务时从 `SOURCES` 复制，之后只更新状态字段，不改源列表。这样同一个 `sid` 可以反复提交不同参数的任务。

任务不落库，是因为生命周期只到下载为止。处理完的文件已经在输出目录里，刷新丢掉的只是"这批处理过什么"的视图。为这点信息引入 SQLite，收益抵不上复杂度。

### 3. 上传 — 原始字节流与路径清理

上传没有用 `multipart/form-data`，而是把文件原始字节直接当请求体，文件名和相对路径放在查询参数里。服务端因此不需要解析 multipart，前端只需要保证编码正确。

路径处理有两道：`sanitize_rel` 拆开路径段、丢掉 `..` 和空段，防止目录穿越；`safe_name` 取 basename、替换 Windows 非法字符，最后兜底成 `image`。

```python
def sanitize_rel(rel: str) -> str:
    if not rel:
        return ''
    rel = rel.replace('\\', '/')
    parts = [p for p in rel.split('/') if p not in ('', '.', '..')]
    return '/'.join(parts)

def safe_name(name: str) -> str:
    name = os.path.basename(name.replace('\\', '/'))
    name = re.sub(r'[<>:"|?*\x00-\x1f]', '_', name).strip()
    return name or 'image'
```

单张上传上限 200MB（`MAX_UPLOAD_BYTES`）。同一 `sid` 下同名文件会覆盖，不同文件保留。

上传失败时前端只弹一条提示，不会自动重试，用户得重新选图。这个行为对小批量够用，几百张的时候会有点烦。

`/api/process` 创建任务前会把参数过一遍：`scaleMode` 只接受 `none/x2/x3/x4/width/height`，`scaleValue` 必须是 1–20000 的整数，输出格式限定在 `jpg/jpeg/png/webp`，质量和锐化强度夹到 0–100。AI 模式还会再查一次引擎和模型文件，缺失直接返回 500，避免任务跑到一半才发现。

### 4. 图片管线 — 解码、尺寸、处理、编码

`process_one` 是一张图的完整流水线。打开阶段做了三件事：GIF 只取第一帧、P 模式转 RGBA、`load()` 强制解码。模块顶部设了 `Image.MAX_IMAGE_PIXELS = 300_000_000`，超过三亿像素直接抛错，避免解码时把内存吃光。

尺寸计算集中在 `compute_target`：`x2/x3/x4` 乘倍数，`width` 给宽算高，`height` 给高算宽，`none` 保持原尺寸。

处理阶段的主干：

```python
with pil_open(src) as im:
    w, h = im.size
    target_w, target_h = compute_target(w, h, opts)
    if mode in ('x2', 'x3', 'x4'):
        re_upscale(re_in, re_out, progress_cb=...)
        img = Image.open(re_out)
        if img.size != (target_w, target_h):
            img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
    elif mode in ('width', 'height'):
        img = im.resize((target_w, target_h), Image.Resampling.LANCZOS)
```

编码按格式分三条路：

```python
def save_output(img, out_path, fmt, quality):
    if fmt in ('jpg', 'jpeg'):
        if img.mode != 'RGB':
            rgba = img.convert('RGBA')
            bg = Image.new('RGB', rgba.size, (255, 255, 255))
            bg.paste(rgba, mask=rgba.split()[-1])
            img = bg
        img.save(out_path, 'JPEG', quality=quality, optimize=True, progressive=True)
    elif fmt == 'png':
        img.save(out_path, 'PNG', optimize=True)
    else:
        img.save(out_path, 'WEBP', quality=quality, method=6)
```

JPG 分支先合成白底，处理透明 PNG 转 JPG 时透明区域变黑的问题。WebP 用 `method=6`，压缩率最高、编码最慢的一档。

输出文件名是 `原名 (x2|w800|h600|原图)[ 锐化].扩展名`，重名时由 `unique_out_path` 追加 `-2`、`-3`。

`process_one` 用 `try/finally` 管住临时文件和图像句柄，不管成功失败都会清理；单张的异常在 `run_job` 里捕获，记下异常类型和信息，继续下一张。

输出目录在任务创建时建立，跑完不自动删。服务退出时 `atexit` 删的是工作根目录，输出目录在它下面，一起清掉。结果只在服务运行期间保留，下载要在这之前完成，否则只能重跑。

### 5. 超分调用 — 固定 4 倍、降采样与 stderr 进度

`realesrgan-x4plus-anime` 只有 4 倍模型，2x 和 3x 都是先按 4 倍推理，再用 Lanczos 降采样到目标尺寸。调用参数固定 `-s 4`：

```python
cmd = [
    CONFIG['exe'],
    '-i', src, '-o', dst_png,
    '-s', '4',
    '-t', str(CONFIG.get('tile', 0)),
    '-n', CONFIG['model'],
    '-g', str(CONFIG.get('gpu', 'auto')),
]
proc = subprocess.Popen(cmd, stderr=subprocess.PIPE, stdout=subprocess.DEVNULL,
                        universal_newlines=True, errors='replace',
                        creationflags=subprocess.CREATE_NO_WINDOW)
```

引擎没有 API，进度只能从 stderr 读。独立线程逐行解析百分比，正则同时匹配 `.` 和 `,`，因为部分区域设置会输出 `37,5%`：

```python
for line in proc.stderr:
    m = re.search(r'(\d+[.,]\d+)%', line)
    if m:
        progress_cb(float(m.group(1).replace(',', '.')))
```

`engine_timeout` 默认 1800 秒，超时 `kill()` 并抛错。`CREATE_NO_WINDOW` 用来避免每张图弹一个控制台窗口。

输入格式也做了兼容：源图不是 PNG/JPG/WebP，或者不是 RGB/RGBA 模式时，先转成临时 PNG 再喂给引擎。

临时文件用 `tempfile.mkstemp` 创建，拿到路径后立即关掉句柄，再把路径交给外部程序写。Windows 上如果句柄不关，子进程写同一个文件会失败。

`realesrgan-x4plus-anime` 是针对动画线条训练的，插画、截图、线稿效果最好；真人照片和实拍风景用它会偏平，甚至出塑料感，得换成 `realesrgan-x4plus` 这类通用模型。模型名在配置里，换模型只要改 `model` 字段，前提是 `model_dir` 里有对应的 `.param` 和 `.bin`。

### 6. 锐化 — 3×3 反锐化核与宽度门槛

锐化是经典的反锐化卷积，中心权重 `1+4k`，四邻域 `-k`，强度 0–100 线性映射到 `k`：

```python
def sharpen_image(img, strength):
    k = max(0.0, min(1.0, strength / 100.0))
    if k <= 0:
        return img
    kernel = (0.0, -k, 0.0,
              -k, 1.0 + 4.0 * k, -k,
              0.0, -k, 0.0)
    return img.filter(ImageFilter.Kernel((3, 3), kernel, scale=1, offset=0))
```

只有处理后宽度不超过 1000px 的图才会应用，超过的跳过并标记 `sharpen_skipped`。原因是锐化会放大边缘对比，大图叠加 AI 超分产生的假细节后容易出现白边和振铃。

核的 `scale=1`、`offset=0` 意味着权重和为 1，整体亮度不会偏移。如果权重和不为 1，锐化后画面会整体变亮或变暗。

### 7. 临时目录 — 三级回退与隐藏缓存

工作目录优先放系统临时目录，依次尝试 `tempfile.gettempdir()`、`%LOCALAPPDATA%\Temp`、`~/AppData/Local/Temp`。全部不可写时回退到项目内 `.imgbatch-cache-<pid>`：

```python
base = os.path.join(ROOT, f'.imgbatch-cache-{os.getpid()}')
for old in glob.glob(os.path.join(ROOT, '.imgbatch-cache-*')):
    if old != base:
        shutil.rmtree(old, ignore_errors=True)
os.makedirs(base, exist_ok=True)
_mark_hidden(base)
```

`_mark_hidden` 用 `ctypes` 调 `SetFileAttributesW`，给目录加上隐藏和系统属性。启动时清理旧目录，退出时用 `atexit` 删除当前目录。

项目根目录里的 `.imgbatch-cache-31272` 就是回退分支留下的。

`_mark_hidden` 用 `ctypes` 调 `kernel32` 的 `GetFileAttributesW` / `SetFileAttributesW`，失败时静默跳过。路径统一交给 `os.path` 处理，返回给前端的相对路径会转成 `/` 分隔，避免反斜杠在 JSON 里多转义一层。

回退分支还会调用 `_mark_hidden` 设置隐藏属性，免得用户在项目目录里看到一堆随机命名的文件夹。清理逻辑同时覆盖 `.imgbatch-work*` 和 `.imgbatch-cache-*` 两种前缀，这是为了兼容早期版本留下的目录。

### 8. 配置与引擎探测

配置写入是原子的：先写 `.tmp`，`flush`、`fsync`，再 `os.replace` 覆盖。项目内路径保存成相对路径，只有跳出项目目录才保留绝对路径。

`resolve_engine` 按项目内 `RealESRGAN/`、配置目录的顺序查找可执行文件与模型，找到就回写配置：

```python
for base in bases:
    exe = os.path.join(base, 'realesrgan-ncnn-vulkan.exe')
    if os.path.isfile(exe) and model_files_ok(base, model):
        new_dir = os.path.join(base, 'models')
        if CONFIG['exe'] != exe or CONFIG['model_dir'] != new_dir:
            CONFIG['exe'] = exe
            CONFIG['model_dir'] = new_dir
            save_config(CONFIG)
        return True
return False
```

引擎缺失时服务照常启动，`/api/ping` 返回 `ready: false`，AI 模式在 `/api/process` 里被拒绝。缩放、锐化、格式转换不依赖引擎。

`save_config` 在 `finally` 里删临时文件，异常时不会留下 `.tmp`。这个细节在配置文件写到一半失败时才有意义，但写起来只多两行。

配置字段一共七个：

| 字段 | 默认值 | 作用 |
|---|---|---|
| `exe` | `RealESRGAN/realesrgan-ncnn-vulkan.exe` | 引擎可执行文件 |
| `model_dir` | `RealESRGAN/models` | 模型目录 |
| `model` | `realesrgan-x4plus-anime` | 模型名 |
| `tile` | `0`（自动） | 推理 tile，显存不足可调 256/128 |
| `gpu` | `auto` | GPU 编号 |
| `port` | `8765` | 起始端口 |
| `engine_timeout` | `1800` | 单张超时秒数，0 为不限 |

启动流程在 `main()` 里：先把 stdout/stderr 的 `errors` 设成 `replace`，控制台编码不兼容时不会直接崩；`find_free_port` 从配置端口往后试 20 个；`resolve_engine` 探测引擎；`ThreadingHTTPServer` 绑 `127.0.0.1`；打印端口、引擎路径、模型名；0.8 秒后自动打开浏览器，`IMGTOOL_NO_BROWSER=1` 可以关掉。

0.8 秒是等 `serve_forever` 真正开始监听，开早了会打开一个连接被拒的页面。

### 9. 前端 — 串行上传与轮询

上传是递归串行的：一次只传一个文件，传完再调自己。本地服务没有连接池，串行能避免内存和连接被打满，也方便显示逐张进度。

```javascript
async function uploadNext() {
  if (!state.pendingFiles.length) { state.ready = true; return; }
  const item = state.pendingFiles[0];
  const res = await fetch('/api/upload?' + q, { method: 'POST', body: item.file });
  if (res.ok) { state.pendingFiles.shift(); state.uploaded++; uploadNext(); }
}
```

进度靠轮询，600ms 一次，失败降到 1200ms。重绘结果列表时保存 `scrollTop`，再写回去，避免长列表每 600ms 跳回顶部：

```javascript
const keepScroll = list.scrollTop;
list.innerHTML = d.files.map(...).join('');
list.scrollTop = keepScroll;
```

下载全部交给浏览器：单张 `/api/preview`，全部 `/api/zip`，都带 `Content-Disposition: attachment`。文件名同时发 ASCII 兜底和 UTF-8 版本，避免中文名乱码。

`/api/open` 需要知道浏览器下载目录，`_downloads_dir` 的顺序是：环境变量、Edge/Chrome 的 `Preferences`、注册表里的 Downloads GUID、`~/Downloads`、`~/OneDrive/Downloads`、用户主目录。

`addFiles` 会先按扩展名过滤，文件夹选择用 `webkitdirectory`，相对路径从 `webkitRelativePath` 里取，去掉文件名后作为 `rel` 传给上传接口。

步骤条不跟滚动位置，跟 `state.ready`：没选图时第一步高亮、开始按钮禁用；选好之后后两步高亮。清空重选会把 `sid`、`ready`、`fileCount` 一起重置，避免旧会话的 `sid` 被新上传复用。

## 踩坑点 & 注意事项

### 1. 超分引擎没有 API

进度只能读 stderr。要处理两个问题：小数点可能是逗号，以及 stderr 管道写满会阻塞子进程。代码用独立线程持续读取，避免后者。

### 2. 2x/3x 实际按 4x 推理

模型只有 4 倍版本，选 2 倍也要跑完 4 倍推理再降采样。大图的时间和显存开销按 4 倍算，不是按目标倍数。

### 3. 锐化与 AI 超分叠加

AI 超分本身会产生偏锐的假细节，再叠锐化容易出白边。1000px 门槛是一个保守值，代价是大图完全放弃锐化。

### 4. 临时目录可能不可写

某些受限环境不允许写系统临时目录，回退到项目内会产生隐藏目录。`atexit` 负责清理，但进程被强杀时目录会留下。

### 5. EXIF 方向没有处理

Pillow 打开图片不会自动按 EXIF 旋转，手机拍摄的竖图可能横向输出。需要显式调用 `ImageOps.exif_transpose`。

### 6. 取消按钮没接

`run_job` 检查 `job['cancel']`，但前端没有设置它的入口，任务开始后只能等完成或关页面。

### 7. ZIP 每次重新压缩

`/api/zip` 每次请求都遍历输出目录重新打包，压完立即删除。同一任务重复下载会重复压缩。

### 8. 大图内存压力

整张图读进内存，4 倍超分后一张 4K 图可能占几百 MB。批量处理大图时，内存比 GPU 更早成为瓶颈。

### 9. 上传串行

一次只传一张，几百张小图会传很久。本地服务没有连接池，并发上传容易打满连接，但串行的代价是大文件夹的前置等待时间很长。

### 10. 预览返回原图

`/api/preview` 直接把结果文件整个发回去，没有缩略图。结果列表里点几张 4K 图，流量和内存都会上去。

## 行为数据与测试

`test_e2e.py` 覆盖了超分、缩放、锐化、格式转换、上传和 ZIP 下载，断言的是具体值而不是 HTTP 状态码：

| 用例 | 输入 | 期望 |
|---|---|---|
| AI x2 | 220×220 | 440×440 |
| AI x2 | 800×500 | 1600×1000 |
| AI x2 | 300×200 | 600×400 |
| 指定宽 1000 | 800×500 | 1000×625 |
| 指定宽 2000 + 锐化 | 800×500 | 2000×1250，跳过锐化 |
| 原尺寸转 WebP | 800×500 | 800×500 |
| 上传后 x3 | 800×500 | 2400×1500 |
| PNG 透明转 JPG | 300×200 | 900×600 |
| ZIP | 任意任务 | 文件头 `PK`，文件名不含本地路径 |

其他固定值：单张上传 200MB、解码 3 亿像素、超时 1800 秒、锐化阈值 1000px、轮询 600ms、端口探测 20 个。

`test_e2e.py` 用标准库 `urllib` 直连服务，不依赖 requests。端口不是 8765 时用 `IMGTOOL_PORT` 覆盖。AI 相关用例需要可用的引擎和 GPU，没有引擎时这些用例会失败，其余照常跑。

## 已知限制

| 限制 | 说明 |
|---|---|
| 平台 | 仅 Windows（`start.bat`、ncnn-vulkan 二进制、注册表读取） |
| 引擎 | AI 超分需要 Vulkan GPU；纯 CPU 不可用 |
| 模型 | 默认只带动漫模型，真人照片需要换 `realesrgan-x4plus` |
| 并发 | 单任务串行，没有队列 |
| 持久化 | 任务在内存，刷新或重启即丢失 |
| 元数据 | 不保留 EXIF/ICC，CMYK 等特殊色彩模式可能无法直接存 WebP |
| 安全 | 无鉴权，只监听 `127.0.0.1`；`/api/scan` 可读本机任意路径 |

## 错误处理

路由层捕获 `BrokenPipeError` 和 `ConnectionResetError`，用户中途关页面时不会在控制台刷栈；每个 API 的异常转成 JSON 500，服务本身不退出；`run_job` 对单张异常单独捕获，任务继续跑完。

`send_file` 在读文件前先 `open`，读失败返回 404 JSON，而不是发一个半截响应；`api_zip` 在任务未完成时直接 409，不去压缩一个还在写的目录。

`log_message` 被覆盖成空实现，运行时不打印访问日志；启动信息用 `print` 输出一次，包含端口、引擎路径和模型名。对本地工具来说，这比接一套 logging 配置省事。

## 总结

- 服务端用标准库把路由、任务状态、文件收发压在一个文件里，依赖只有 Pillow；代价是没有中间件和鉴权，边界靠 `127.0.0.1` 和参数校验维持
- 任务状态放在内存，用 `ACTIVE_JOB` 加锁保证单任务串行，适合单 GPU 的本地场景，不适合多用户
- 超分固定用 4 倍模型，2x/3x 靠 Lanczos 降采样；进度从 stderr 解析，超时由子进程 kill 兜底
- 临时目录做了三级回退，系统临时目录不可写时退到项目内隐藏缓存，启动清理、退出删除
- 前景改进集中在 EXIF 方向、取消按钮、任务持久化和大图内存，这四项都不涉及架构调整
