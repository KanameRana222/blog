import type { HomeLineupConfig } from "../types/homeLineup";

/**
 * 首页五图拼屏（HomeDataLayer 之后、HomeBlinds 之前）。
 *
 * 移植上游 Firefly 分支的 portfolio-shutter：一条 ScrollTrigger pin 住的时间轴，
 * 5 块竖图按索引交替从上下飞入，全部归位后放行，继续滚动就是 HomeBlinds。
 *
 * 文案先用上游那套，后续直接改这里即可。
 */
export const homeLineupConfig: HomeLineupConfig = {
	enabled: true,
	// 五图飞入之后接幕间与退场，时间轴从约 3.7 个单位拉到约 7 个单位，
	// 距离按同速换算：原来 4 屏 ≈ 3.7 单位，这里给到 7600（略快于原来）
	scrollDistance: 7600,
	panels: [
		{
			title: "项目实践",
			english: "PROJECTS",
			description: "博客 · 工具 · 创意实验",
			image: "/assets/images/portrait/1.webp",
			alt: "项目实践",
		},
		{
			title: "技术学习",
			english: "LEARNING",
			description: "编程开发 · 技术随笔 · 踩坑记录",
			image: "/assets/images/portrait/2.webp",
			alt: "技术学习",
		},
		{
			title: "博客特色",
			english: "BLOG FEATURES",
			description: "文章索引 · 归档统计 · 动画推荐",
			image: "/assets/images/portrait/3.webp",
			alt: "博客特色",
		},
		{
			title: "站点技术",
			english: "STACK",
			description: "Astro · Svelte · Tailwind CSS",
			image: "/assets/images/portrait/4.webp",
			alt: "站点技术",
		},
		{
			title: "相册收录",
			english: "PHOTO ALBUM",
			description: "日常照片 · 视觉收藏 · 灵感片段",
			image: "/assets/images/portrait/5.webp",
			alt: "相册收录",
		},
	],
	// 五图归位后的幕间：前景 b-1、左右两条 4:1 长图 b-2/b-3，左右大字
	interlude: {
		foreground: "/assets/images/portrait/b-1.webp",
		stripLeft: "/assets/images/portrait/b-2.webp",
		stripRight: "/assets/images/portrait/b-3.webp",
		copyLeft: "RA",
		copyRight: "NA",
	},
};
