# Components 组件目录

`src/components/` 按职责分目录。Astro 组件默认零 JS；只有确实需要客户端状态时才用 Svelte 岛，并选最小的 `client:*` 指令。

## layout/ — 页面框架与首页各层

| 组件 | 作用 |
|---|---|
| `ArticleTocPanel.astro` | 文章右侧大纲面板 |
| `ConfigCarrier.astro` | 把构建期配置传给客户端 |
| `DropdownMenu.astro` | 导航栏下拉菜单 |
| `Footer.astro` | 页脚 |
| `FooterSignature.astro` | 页脚手写签名（内联 SVG） |
| `HeroContact.astro` | 首屏右下 Kaname / Rana 署名 |
| `HeroDialogue.astro` | 左下角角色 + 想法气泡（sticky） |
| `HeroMosaic.astro` | 首屏碎片拼合（24 块 + 整图 + 叠加图） |
| `HeroSticker.astro` | 角色贴纸（按压音效） |
| `HomeBlinds.astro` | 影像层（揭示 + 五幕横向叙事） |
| `HomeBlindsScene.astro` | 影像层单幕明信片 |
| `HomeDataLayer.astro` | 「站点数据」导览区 |
| `HomeGuideFrame.astro` | 井字虚线导引线 |
| `HomeHero.astro` | 首屏 |
| `HomeLineup.astro` | 五图拼屏 |
| `HomeMobile.astro` | 移动端首页 |
| `MobileDock.astro` | 移动端底栏 |
| `Navbar.astro` | 导航栏 |
| `NavbarProfileCard.astro` | 导航栏头像卡片 |
| `NavMenuPanel.astro` | 导航菜单面板 |
| `ProfileCardSiteAvatar.astro` | 资料卡头像 |

## common/ — 通用 UI

`CoverImage.astro`（封面图 + LQIP）、`DropdownItem.astro`、`Icon.astro` / `Icon.svelte`（统一图标组件，读 `src/constants/icons.ts`）、`Markdown.astro`、`PageTitle.astro`、`VisitorCount.astro`。

## controls/ — 导航与交互控件

`ArchivePanel.astro`、`ArchiveTree.astro`、`FloatingDock.astro`（悬浮坞）、`SearchModal.svelte`（Pagefind 搜索）。

## features/ — 功能型组件

`CodeGroupManager.astro`、`CopyNoticeManager.astro`、`DataMetricCard.astro`、`EncryptedPost.astro`、`FancyboxManager.astro`、`FontManager.astro`、`FriendCard.astro`、`FriendChat.astro`、`KatexManager.astro`、`MusicManager.astro`、`MusicPlayer.astro`、`PageLoader.astro`、`PrivacyModal.astro`、`UserAgreementModal.astro`、`WikiLinkCardManager.astro`，以及 `music-visualizer/`。

## 其余目录

| 目录 | 内容 |
|---|---|
| `about/` | 关于页组件：资料卡、社交链接、技术栈、时间线、聊天气泡 |
| `analytics/` | 统计脚本：Google Analytics、La51、Microsoft Clarity、Umami |
| `misc/` | 许可证、文章页头尾导航、相关文章 |
| `pages/` | 页面级组件：高级搜索、文章列表、相册 |
| `seo/` | `SiteStructuredData.astro` |
| `widget/` | 侧边栏小部件：归档统计、知识图谱、图谱入口 |

## 约定

- 组件 frontmatter 只做数据准备，业务逻辑放 `src/utils/`；
- 页面级客户端行为用 `definePageIsland` 注册，常驻组件用 `definePersistentIsland`；
- 第三方内容必须经 `sanitize-html`，不要裸 `set:html`。
