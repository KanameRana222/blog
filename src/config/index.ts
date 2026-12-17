// 配置索引文件 - 统一导出所有配置
// 这样组件可以一次性导入多个相关配置，减少重复的导入语句

// 类型导出
export type { AnimeConfig, AnimeEntry, AnimeStatus } from "../types/anime";
export type {
	AnnouncementConfig,
	AnnouncementItem,
	CollectionApiGroup,
	CollectionApiItem,
	CollectionsApiConfig,
	CoverImageConfig,
	ExpressiveCodeConfig,
	FooterBeianConfig,
	FooterConfig,
	FooterPoweredByItem,
	FooterSocialLink,
	FriendNote,
	FriendSiteInfo,
	GalleryAlbum,
	GalleryConfig,
	HomeBlindsConfig,
	HomeBlindsSceneItem,
	HomeConfig,
	LicenseConfig,
	LlmsConfig,
	MusicPlayerConfig,
	NavBarConfig,
	PlantUMLConfig,
	SiteConfig,
	SolarOrLunarDate,
	SponsorConfig,
	SponsorItem,
	SponsorMethod,
} from "../types/config";
export type {
	HomeLineupConfig,
	HomeLineupPanel,
} from "../types/homeLineup";
export type {
	MermaidConfig,
	MermaidThemeName,
} from "../types/mermaidConfig";
// 核心配置
export { animeConfig } from "./animeConfig"; // 追番页配置
export { announcementConfig } from "./announcementConfig"; // 公告配置
export { collectionsApiConfig } from "./collectionsApiConfig"; // 收藏API配置
// 功能配置
export { coverImageConfig } from "./coverImageConfig"; // 封面图配置
export { expressiveCodeConfig } from "./expressiveCodeConfig"; // 代码高亮配置
export { fontConfig } from "./fontConfig"; // 字体配置
export { footerConfig } from "./footerConfig"; // 页脚配置
export { friendsPageConfig, getEnabledFriends } from "./friendsConfig"; // 友链配置
export { galleryConfig } from "./galleryConfig"; // 相册配置
export { homeConfig } from "./homeConfig"; // 首页与用户资料配置
export { homeLineupConfig } from "./homeLineupConfig"; // 首页五图拼屏
export { licenseConfig } from "./licenseConfig"; // 许可证配置
export { llmsConfig } from "./llmsConfig"; // llms.txt 机器入口配置
export { mermaidConfig } from "./mermaidConfig"; // Mermaid 图表配置
// 组件配置
export { musicPlayerConfig } from "./musicConfig"; // 音乐播放器配置
export { navBarConfig } from "./navBarConfig"; // 导航栏配置
export { plantumlConfig } from "./plantumlConfig"; // PlantUML 图表配置
// 布局配置
export { siteConfig } from "./siteConfig"; // 站点基础配置
export { sponsorConfig } from "./sponsorConfig"; // 赞助配置
