# Firefly-Mod

> 基于 [Firefly](https://github.com/CuteLeaf/Firefly) 的个人博客魔改版

![Node.js >= 22](https://img.shields.io/badge/node.js-%3E%3D22-brightgreen)
![pnpm >= 9](https://img.shields.io/badge/pnpm-%3E%3D9-blue)
![Astro](https://img.shields.io/badge/Astro-7.x-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Svelte](https://img.shields.io/badge/Svelte-5.x-%23FF3E00)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.x-%2306B6D4)
![Biome](https://img.shields.io/badge/Biome-2.x-%2360A5FA)
![Swup](https://img.shields.io/badge/Swup-4.x-%237467EF)
![Pagefind](https://img.shields.io/badge/Pagefind-1.x-%234B5563)

## 常用命令

| 用途 | 命令 |
|------|------|
| 安装依赖 | `pnpm install` |
| 开发服务器 | `pnpm dev` |
| 构建 | `pnpm build` |
| 预览构建产物 | `pnpm preview` |
| Astro 类型检查 | `pnpm check` |
| TypeScript 类型检查 | `pnpm type-check` |
| 格式化代码 | `pnpm format` |
| Lint + 自动修复 | `pnpm lint` |
| 新建博客文章 | `pnpm new-post <filename>` |
| 重新生成图标 | `pnpm icons` |
| 重新生成 LQIP 占位数据 | `pnpm lqips` |
| 推送文章 URL | `pnpm indexnow --diff --dry-run` |

## 配置系统

所有配置集中在 `src/config/`，通过 `@/config`（barrel 文件 `index.ts` 统一导出）导入。

| 配置文件 | 职责 |
|----------|------|
| `siteConfig.ts` | 核心配置：语言、主题色、页面开关、文章列表布局、分页、分析、图片优化、字体 |
| `navBarConfig.ts` | 导航栏链接配置（根据页面开关动态生成） |
| `homeConfig.ts` | 首页与用户资料：首屏碎片、照片态、角色气泡、导览区、影像层、链接 |
| `musicConfig.ts` | 音乐播放器配置（Meting API / 本地音乐） |
| `fontConfig.ts` | 自定义字体配置 |
| `galleryConfig.ts` | 相册配置 |
| `friendsConfig.ts` | 友链配置 |
| `sponsorConfig.ts` | 赞助页配置 |
| `announcementConfig.ts` | 公告栏配置 |
| `licenseConfig.ts` | 文章许可证配置 |
| `footerConfig.ts` | 页脚配置 |
| `coverImageConfig.ts` | 封面图配置 |
| `expressiveCodeConfig.ts` | 代码块渲染配置 |
| `plantumlConfig.ts` | PlantUML 配置 |
| `collectionsApiConfig.ts` | 收藏 API 配置 |
| `llmsConfig.ts` | `/llms.txt` 和 LLM Wiki 的机器入口配置 |
| `homeLineupConfig.ts` | 首页五图拼屏 |
| `animeConfig.ts` | 追番页（Bangumi） |
| `mermaidConfig.ts` | Mermaid 配置 |

## GEO 和 SEO

`llms.txt`、`wiki/index.json` 与每篇文章的 `wiki/articles/{slug}` 由构建期生成（见 `src/utils/llm-wiki.ts`）。

站长验证文件不随仓库提供：需要时把各平台（百度 / 头条 / Bing）给的验证文件放进 `public/` 根目录再部署，平台才能识别。


## 部署清单

| 检查项 | 说明 |
|--------|------|
| 托管平台 | 可部署到 Cloudflare Pages、Vercel、Netlify、Nginx 等静态托管平台 |
| 统计服务 | 站点访问统计通过 Umami 获取（在 `siteConfig.ts` 中配置 `analytics.umamiAnalytics`） |

## 静态部署方案

构建产物 `dist/` 可直接部署到 Cloudflare Pages、Vercel、Netlify、Nginx 等静态托管平台，不需要 Cloudflare Worker、Wrangler、Vectorize、Embedding 或 Durable Object 资源。

## 许可协议

最初 Fork 自 [saicaca/fuwari](https://github.com/saicaca/fuwari)。

**版权声明：**

- Copyright (c) 2024 [saicaca](https://github.com/saicaca) - [fuwari](https://github.com/saicaca/fuwari)
- Copyright (c) 2025 [CuteLeaf](https://github.com/CuteLeaf) - [Firefly](https://github.com/CuteLeaf/Firefly)

根据 MIT 开源协议，可自由使用、修改、分发代码，但需保留上述版权声明。

