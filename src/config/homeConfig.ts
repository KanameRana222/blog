import type { HomeConfig } from "../types/config";

export const homeConfig: HomeConfig = {
	// 头像
	// 图片路径支持三种格式：
	// 1. public 目录（以 "/" 开头，不优化）："/assets/images/avatar.webp"
	// 2. src 目录（不以 "/" 开头，自动优化但会增加构建时间，推荐）："assets/images/avatar.webp"
	// 3. 远程 URL："https://example.com/avatar.jpg"
	avatar: "assets/images/avatar.webp",

	// 资料卡横幅图（导航 Logo 资料卡第一层）
	// 路径约定与头像一致；留空则回退为「头像模糊放大」当背景
	avatarBanner: "/assets/images/avatar-banner.webp",

	// 名字
	name: "Rana",

	// 首页展示名字（留空则使用 name）
	displayName: "Rana",

	// 职业/身份标签
	occupation: "[二次元 / 乐奈单推]",

	// 个人签名（支持多条，会循环打字+删除效果）
	bio: ["普通和理所当然是什么呢~"],

	hero: {
		mosaic: {
			rows: 4,
			columns: 6,
			idleVisible: 4,
			// 首屏碎片轮换间隔：每隔这么久，一块碎片消失、另一块在别处出现
			idleInterval: 1800,
			seed: 20260814,
			// 首屏四块碎片按 reveal rank 放置；之后由 idleInterval 轮换到别处。
			initialLayout: [
				{ x: 0.14, y: 0.305, width: 0.104, height: 0.205 },
				{ x: 0.435, y: 0.18, width: 0.068, height: 0.13, blur: 5.5 },
				{ x: 0.642, y: 0.368, width: 0.047, height: 0.092, blur: 5 },
				{ x: 0.863, y: 0.402, width: 0.097, height: 0.19 },
			],
			scrub: 0.45,
			// 滑动距离整体砍半，同样的滚动量推进更快
			desktopScrollDistance: 3250,
			mobileScrollDistance: 2300,
			desktopDialogueTailDistance: 240,
			mobileDialogueTailDistance: 180,
			desktopMinViewports: 4.05,
			mobileMinViewports: 3.05,
			interactionHold: 0.06,
		},
		// 右下角署名：上排 / 下排，写完名字后可留空某一行
		contact: {
			firstLine: "Kaname",
			secondLine: "Rana",
		},
		// 左下角的角色贴纸：点击有音效，气泡台词见 dialogue
		sticker: {
			image: "/assets/images/home/doll.avif",
			alt: "Rana 角色贴纸",
			sounds: {
				press: "/assets/doll-press.mp3",
				loosen: "/assets/doll-loosen.mp3",
			},
		},
		// 拼合完成后的照片态：主图平面倾斜并左移，右侧三张介绍卡片错峰倒下；
		// overlay 会在落位后从下方滑入叠在照片下缘；author 留空即不显示作者标牌
		photo: {
			main: {
				image: "/assets/images/home/home.avif",
				author: "",
			},
			overlay: {
				image: "/assets/images/home/home2.avif",
				author: "",
			},
			intro: {
				direction: "你会像麦子一样，被踩只会更加坚强。",
				hobby: "成为自己，唯有这点，是我能做到的。",
				bio: "愿你今后的人生，幸福常伴。",
			},
		},
		// 左下角角色的想法气泡：首次出现自动冒第一句，之后点击角色逐句弹出，末句后从头循环
		dialogue: {
			enabled: true,
			lines: [
				"……来了。随便坐。",
				"抹茶点心在桌上，自己拿。",
				"这里放番剧、相册，还有一些我写的字。",
				"找东西的话，先去归档翻翻。",
				"……别熬夜。",
			],
		},
		// 玻璃雨珠 + 撞击水花（移动端自动降低密度，尊重 prefers-reduced-motion）
		rain: {
			enabled: true,
			intensity: 0.6,
			// 留空则随主题自动取色（暗色→白 / 浅色→深灰）；也可填 "#7fb0ff" 或 "127,176,255"
			color: "#ffffff",
		},
	},

	dataLayer: {
		visitImage: "/assets/images/home/home-data-1.avif",
		archiveImage: "/assets/images/home/home-data-2.avif",
		contactImage: "/assets/images/home/home-data-3.avif",
	},

	// 桌面端双层影像交互：固定背景揭示 → 五幕画面横向叙事
	homeBlinds: {
		enabled: true,
		reveal: {
			backgroundImage: "/assets/images/home-blinds/act2/1.webp",
			foregroundImage: "/assets/images/home-blinds/act1/1.webp",
			foregroundAlt: "logo剪影",
			foregroundOpacity: 1,
			pointerTravel: 28,
			// 长条横移揭示的入场标题：标题单行显示（版式按 4 字排），
			// 祝福语单行显示（版式按 5 字排），可自由增减条数
			headline: {
				title: "",
				messages: [],
				enterDuration: 0.6,
				messageHold: 2.6,
				messageFlipDuration: 0.75,
			},
		},
		scenes: {
			scrollDistance: 3400,
			// 背景跑马灯：列表从右往左无缝循环，只有一张也会自动复制到铺满
			cycleImages: ["/assets/images/home-blinds/act-cycle/1.webp"],
			cycleDuration: 26,
			composite: {
				eyebrow: "PROLOGUE / SKY",
				title: "天光",
				description: "更亮的地方一直在长高，风把边界往更远处推。",
				alt: "不断向上延展的白，与退到很远的地平",
				// 明信片右下角的落款日期，按每张图的实际日期改；删掉即不显示
				date: "2026 / 07 / 10",
			},
			items: [
				{
					eyebrow: "SCENE 02 / SHADE",
					title: "树影",
					description: "光被切成很碎的片，落在一片还没开始的夏天上。",
					image: "/assets/images/home-blinds/act3/1.webp",
					alt: "被切碎的绿光，和一层薄薄的凉",
					date: "2026 / 07 / 21",
				},
				{
					eyebrow: "SCENE 03 / LEAF",
					title: "渐缓",
					description: "影子慢了下来，空气也像在等一句话落地。",
					image: "/assets/images/home-blinds/act3/2.webp",
					alt: "缓慢下来的影，与悬着不落的暖",
					date: "2026 / 08 / 13",
				},
				{
					eyebrow: "SCENE 04 / STREET",
					title: "余声",
					description: "铃声擦过空气，日子在一小段声音里停住。",
					image: "/assets/images/home-blinds/act3/3.webp",
					alt: "被声音划开的午后，与剩下的安静",
					date: "2026 / 09 / 09",
				},
				{
					eyebrow: "FINALE / SUN",
					title: "未定",
					description: "金色再往前一步就是秋天，方向还没定下来。",
					image: "/assets/images/home-blinds/act3/4.webp",
					alt: "灼亮的金，与一个还没写好的去往",
					date: "2026 / 10 / 10",
				},
			],
			standImages: ["/assets/images/home-blinds/act4/1.webp"],
		},
	},

	// 链接配置
	// 图标名对应 src/constants/icons.ts 里的键；新增图标时去 https://icones.js.org/ 查形状，
	// 把对应 SVG 写进 icons.ts 即可，不再安装图标集依赖
	// showName: true 时显示图标和名称，false 时只显示图标
	links: [
		{
			name: "qq",
			icon: "fa7-brands:qq",
			url: "https://qm.qq.com/q/QxzHp9nxWS",
			showName: false,
		},
		{
			name: "B站",
			icon: "fa7-brands:bilibili",
			url: "https://space.bilibili.com/3493082876086571",
			showName: false,
		},
		{
			name: "GitHub",
			icon: "fa7-brands:github",
			url: "https://github.com/KanameRana222",
			showName: false,
		},
		{
			name: "RSS",
			icon: "fa7-solid:rss",
			url: "/rss/",
			showName: false,
		},
	],
};
