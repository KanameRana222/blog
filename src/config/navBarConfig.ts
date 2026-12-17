import { LinkPresets } from "../constants/link-presets";
import I18nKey from "../i18n/i18nKey";
import { i18n } from "../i18n/translation";
import {
	LinkPreset,
	type NavBarConfig,
	type NavBarLink,
	type PersonalSite,
} from "../types/config";
import { siteConfig } from "./siteConfig";

// Logo 资料卡底部站点面板里的站点列表（名字 + 地址 + 图标）
// icon 取各站自己的 favicon 路径，图标加载失败会回落到 name 的首字符
const personalSites: PersonalSite[] = [
	{
		name: "个人主站",
		url: "https://www.raana.cn/",
		icon: "https://i.stardots.io/raana/StarDots-2026102217184868319.webp",
	},
	{
		name: "爱素同人",
		url: "https://anon-soyo.love/",
		icon: "https://anon-soyo.love/assets/images/apple-touch-icon.png",
	},
	{
		name: "太空模拟",
		url: "https://universe.raana.cn/",
		icon: "https://i.stardots.io/raana/StarDots-2026121702335335828.svg",
	},
];

/**
 * 构建导航栏链接配置
 * 遵循企业级代码规范：
 * - 使用 LinkPreset 枚举消除魔法值
 * - 通过 LinkPresets 集中管理链接元数据（i18n、图标、URL）
 * - 页面开关控制可选链接的显隐
 * - 先依次构建各导航项，再统一组装到 links 数组
 */
const buildNavBarConfig = (): NavBarConfig => {
	// 1. 构建文章下拉菜单（子项顺序：文档 → 归档 → 图谱）
	const postsChildren: (NavBarLink | LinkPreset)[] = [];
	if (siteConfig.pages.postList) {
		postsChildren.push(LinkPreset.PostList);
	}
	if (siteConfig.pages.archive) {
		postsChildren.push(LinkPreset.Archive);
	}
	if (siteConfig.pages.categories) {
		postsChildren.push(LinkPreset.Categories);
	}

	// 子项全部关闭时不渲染空的下拉菜单
	const postsNav: NavBarLink | null =
		postsChildren.length > 0
			? {
					...LinkPresets[LinkPreset.NavPosts],
					activePathPrefixes: ["/posts/"],
					children: postsChildren,
				}
			: null;

	// 2. 构建「动态」下拉菜单（相册 → 音乐）
	const momentsChildren: (NavBarLink | LinkPreset)[] = [];
	if (siteConfig.pages.gallery) {
		momentsChildren.push(LinkPreset.Gallery);
	}
	if (siteConfig.pages.music) {
		momentsChildren.push(LinkPreset.Music);
	}
	if (siteConfig.pages.anime) {
		momentsChildren.push({
			name: i18n(I18nKey.anime),
			url: "/anime/",
			// 本地图标：src/constants/icons.ts 里的 bangumi 条目
			icon: "bangumi",
		});
	}

	// 子项全部关闭时不渲染空的下拉菜单
	const momentsNav: NavBarLink | null =
		momentsChildren.length > 0
			? {
					// 文案走 i18n，与主页 / 导航 / 文章 / 其他 同级一致
					name: i18n(I18nKey.navMoments),
					url: "/gallery/",
					icon: "material-symbols:local-cafe",
					children: momentsChildren,
				}
			: null;

	// 3. 构建「其他」下拉菜单（友链 → 打赏 → 关于）
	const myChildren: (NavBarLink | LinkPreset)[] = [];
	if (siteConfig.pages.friends) {
		myChildren.push(LinkPreset.Friends);
	}
	if (siteConfig.pages.sponsor) {
		myChildren.push(LinkPreset.Sponsor);
	}
	if (siteConfig.pages.about) {
		myChildren.push(LinkPreset.About);
	}

	// 子项全部关闭时不渲染空的下拉菜单
	const myNav: NavBarLink | null =
		myChildren.length > 0
			? {
					...LinkPresets[LinkPreset.NavMy],
					// 取上游「关于」那一项的图标
					icon: "material-symbols:info",
					children: myChildren,
				}
			: null;

	// 4. 导航：原「导航」下拉拆分后的一级项，直接指向工具导航页，页面开关控制显隐
	//    （下拉里的另一项「个人主站」是外链，移到了 Navbar 左段 Logo 的悬停下拉）
	//    文案沿用 I18nKey.navLinks 的既有翻译，不用 collections 的「工具导航」文案
	const linksNav: NavBarLink | null = siteConfig.pages.collections
		? LinkPresets[LinkPreset.NavLinks]
		: null;

	// 5. 统一组装导航栏链接（顺序：主页 → 导航 → 文章 → 动态 → 其他）
	const links: (NavBarLink | LinkPreset)[] = [
		LinkPreset.Home,
		...(linksNav ? [linksNav] : []),
		...(postsNav ? [postsNav] : []),
		...(momentsNav ? [momentsNav] : []),
		...(myNav ? [myNav] : []),
	];

	return { links, personalSites };
};

export const navBarConfig: NavBarConfig = buildNavBarConfig();
