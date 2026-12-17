import type { SponsorConfig } from "../types/config";

export const sponsorConfig: SponsorConfig = {
	// 页面标题，如果留空则使用 i18n 中的翻译
	title: "赞助",

	// 页面描述文本，如果留空则使用 i18n 中的翻译
	description: "",

	// 赞助用途说明
	usage: "",

	// 是否显示赞助者列表
	showSponsorsList: true,

	// 赞助方式列表
	methods: [
		{
			name: "微信支付",
			icon: "material-symbols:chat-bubble",
			// 收款码图片路径（需要放在 public 目录下）
			qrCode: "/assets/images/wechat-pay.avif",
			link: "",
			description: "",
			enabled: true,
		},
		{
			name: "支付宝支付",
			icon: "fa7-brands:alipay",
			// 收款码图片路径（需要放在 public 目录下）
			qrCode: "/assets/images/alipay.avif",
			link: "",
			description: "",
			enabled: true,
		},
	],

	// 赞助者列表（可选）
	// 头像放在 public/assets/images/ 下，这里写 "/assets/images/xxx.png"；
	// 不要写 "/src/assets/..."，那只在 dev 下能访问，构建后不存在
	sponsors: [
		// 示例：已实名赞助者
		{
			name: "rikki",
			amount: "¥947",
			date: "2026-10-10",
			avatar: "/assets/images/sponsor1.png",
		},
		// 示例：匿名赞助者
		{
			name: "rana",
			amount: "¥0.01",
			date: "2026-10-10",
			avatar: "/assets/images/sponsor2.png",
		},
	],
};
