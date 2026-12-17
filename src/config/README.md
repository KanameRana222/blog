# 配置文件说明

所有站点配置集中在 `src/config/`，由 `index.ts` 统一导出；业务代码一律 `import { siteConfig } from "@/config"`，不要绕过 barrel 直接 import 单个文件（少数历史遗留页面除外）。

## 配置文件

| 文件 | 职责 |
|---|---|
| `siteConfig.ts` | 站点基础配置：语言、主题色、页面开关、列表布局、分页、分析、图片优化、字体 |
| `navBarConfig.ts` | 导航栏链接与图标（按页面开关动态生成） |
| `homeConfig.ts` | 首页与用户资料：首屏碎片、照片态、角色气泡、导览区、影像层、链接 |
| `homeLineupConfig.ts` | 首页五图拼屏：面板图片与文案 |
| `animeConfig.ts` | 追番页：Bangumi 用户与封面输出 |
| `musicConfig.ts` | 音乐播放器（Meting API / 本地音乐） |
| `fontConfig.ts` | 自定义字体 |
| `galleryConfig.ts` | 相册 |
| `friendsConfig.ts` | 友链（`friendsPageConfig`、`getEnabledFriends`） |
| `sponsorConfig.ts` | 赞助页 |
| `announcementConfig.ts` | 公告栏 |
| `licenseConfig.ts` | 文章许可证 |
| `footerConfig.ts` | 页脚（备案、Powered by 等） |
| `coverImageConfig.ts` | 封面图与随机封面 |
| `expressiveCodeConfig.ts` | 代码块渲染 |
| `plantumlConfig.ts` | PlantUML |
| `mermaidConfig.ts` | Mermaid |
| `collectionsApiConfig.ts` | 收藏 API 列表 |
| `llmsConfig.ts` | `/llms.txt` 与 LLM Wiki 的机器入口 |
| `index.ts` | barrel：统一导出所有配置与类型 |

## 使用方式

```typescript
import { siteConfig, homeConfig } from "@/config";
```

## 注意

- 类型定义在 `src/types/`，新增配置项要同步补类型；
- `siteConfig.pages.*` 同时驱动导航生成与 sitemap 过滤，改页面开关时两处会一起变；
- 首页各层（hero / dataLayer / homeBlinds / lineup / mobile）的配置都在 `homeConfig.ts` 与 `homeLineupConfig.ts` 里。
