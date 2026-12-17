/**
 * 首页五图拼屏控制器。
 *
 * 直接移植上游 Firefly 分支 portfolio-shutter 的做法：
 * 一条 GSAP 时间轴挂 ScrollTrigger（pin + scrub），滚动位置映射成时间轴进度，
 * 5 块面板按索引交替从下（150%）/上（-150%）飞入，每块间隔 0.5 个时间单位，
 * 全部归位后 hold 1 秒再放行 —— 所以滚动量是固定的，不会"快得要死"。
 *
 * 本层不再有展示层（细线 / 立柱 / 标题），进入 pin 后直接开始五图归位。
 */

import { homeLineupConfig } from "@/config";
import { requestScrollTriggerRefresh } from "@/utils/scroll-trigger-refresh";

const DESKTOP_MEDIA_QUERY = "(min-width: 769px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const SCROLL_SCRUB_SMOOTHING = 0.45;
/** 上游 getShutterPinEndDistance：至少 4 屏 */
const MIN_VIEWPORT_MULTIPLIER = 4;
const PANEL_COUNT = 5;

// 与上游同一套节奏（时间单位）
const PANEL_STEP = 0.5;
const PANEL_FLY_DURATION = 0.7;
const PANEL_IMAGE_DURATION = 0.58;
const PANEL_COPY_DELAY = 0.3;
const PANEL_COPY_DURATION = 0.18;
const FINAL_HOLD = 0.6;

/** 幕间起点：五图最后一图的文案完成之后 */
const INTERLUDE_START =
	(PANEL_COUNT - 1) * PANEL_STEP +
	PANEL_COPY_DELAY +
	PANEL_COPY_DURATION +
	0.04;

/* 幕间内部节奏（相对 INTERLUDE_START，照搬上游 interlude 的先后关系） */
const INTERLUDE_FG_AT = 0.04;
const INTERLUDE_FG_DURATION = 0.5;
const INTERLUDE_BG_AT = 0.55;
const INTERLUDE_BG_DURATION = 0.4;
const INTERLUDE_STRIPS_AT = 0.95;
const INTERLUDE_STRIPS_DURATION = 1;
const INTERLUDE_COPY_AT = 1.45;
const INTERLUDE_COPY_DURATION = 0.4;

/** 散场：长条反向滑出、大字与前景淡出 */
const INTERLUDE_EXIT_AT = 2.45;
const INTERLUDE_STRIPS_EXIT_DURATION = 0.8;
const INTERLUDE_COPY_EXIT_DURATION = 0.4;
const INTERLUDE_FG_EXIT_DURATION = 0.6;

/** 散场后 act2 背景图从黑场里铺上来，与 HomeBlinds 的同一张图衔接 */
const BACKDROP_FADE_AT = 3.05;
const BACKDROP_FADE_DURATION = 1;

let bootGeneration = 0;
let activeRoot: HTMLElement | null = null;
let activeCleanup: (() => void) | null = null;

function canRun(): boolean {
	if (typeof window === "undefined") return false;
	return (
		window.matchMedia(DESKTOP_MEDIA_QUERY).matches &&
		!window.matchMedia(REDUCED_MOTION_QUERY).matches
	);
}

/** 上游 getShutterPinEndDistance：配置值与 4 屏取大者 */
function getPinEnd(): string {
	const configured = Number(homeLineupConfig.scrollDistance);
	const fallback = Math.round(window.innerHeight * MIN_VIEWPORT_MULTIPLIER);
	const distance = Math.max(
		Number.isFinite(configured) ? configured : 0,
		fallback,
	);
	return `+=${distance}`;
}

async function initialize(
	root: HTMLElement,
	generation: number,
): Promise<(() => void) | null> {
	const [{ gsap }, { ScrollTrigger }] = await Promise.all([
		import("gsap"),
		import("gsap/ScrollTrigger"),
	]);

	if (generation !== bootGeneration || !root.isConnected) return null;
	gsap.registerPlugin(ScrollTrigger);

	const panels = Array.from(
		root.querySelectorAll<HTMLElement>("[data-lineup-panel]"),
	);
	const backdrop = root.querySelector<HTMLElement>("[data-lineup-backdrop]");
	const copies = Array.from(
		root.querySelectorAll<HTMLElement>("[data-lineup-copy]"),
	);
	const interludeRoot = root.querySelector<HTMLElement>(
		"[data-lineup-interlude]",
	);
	const interludeBg = root.querySelector<HTMLElement>(
		"[data-lineup-interlude-bg]",
	);
	const stripsContainer = root.querySelector<HTMLElement>(
		".home-lineup__interlude-strips",
	);
	const stripLeft = root.querySelector<HTMLElement>("[data-lineup-strip-left]");
	const stripRight = root.querySelector<HTMLElement>(
		"[data-lineup-strip-right]",
	);
	const interludeFg = root.querySelector<HTMLElement>(
		"[data-lineup-interlude-fg]",
	);
	const copyLeft = root.querySelector<HTMLElement>(
		".home-lineup__interlude-copy-text--left",
	);
	const copyRight = root.querySelector<HTMLElement>(
		".home-lineup__interlude-copy-text--right",
	);
	const hasInterlude = Boolean(
		interludeRoot &&
			interludeBg &&
			stripsContainer &&
			stripLeft &&
			stripRight &&
			interludeFg &&
			copyLeft &&
			copyRight,
	);

	/**
	 * 文案层里的灰度带只保留标题条那一条：按标题条的纵向占位写入 clip 变量。
	 * 与上游 syncTitleBarClipPaths 同一算法。
	 */
	const syncCopyClip = (): void => {
		for (const copy of copies) {
			const titleBar = copy.querySelector<HTMLElement>(
				".home-lineup__panel-title-bar",
			);
			if (!titleBar) continue;
			const top = titleBar.offsetTop;
			const bottom = copy.clientHeight - top - titleBar.offsetHeight;
			copy.style.setProperty("--title-bar-clip-top", `${top}px`);
			copy.style.setProperty("--title-bar-clip-bottom", `${bottom}px`);
		}
	};
	if (panels.length !== PANEL_COUNT) {
		throw new Error("[home-lineup] 面板数量必须是 5");
	}

	// 初始态：面板按方向偏出视口，文案不可见
	const parts = panels.map((panel) => {
		const direction = panel.dataset.direction === "down" ? -1 : 1;
		const image = panel.querySelector<HTMLElement>("[data-lineup-image]");
		const copy = panel.querySelector<HTMLElement>("[data-lineup-copy]");

		gsap.set(panel, { autoAlpha: 0, yPercent: direction * 150 });
		if (image) gsap.set(image, { yPercent: 0, scale: 1.02 });
		if (copy) gsap.set(copy, { autoAlpha: 0, y: 48 });

		return { panel, image, copy, direction };
	});

	// 幕间初始态：前景在下方、左右长条推到屏幕外、黑底与大字隐藏
	if (hasInterlude) {
		gsap.set(stripsContainer, { autoAlpha: 1 });
		gsap.set(interludeBg, { autoAlpha: 0 });
		gsap.set(interludeFg, { autoAlpha: 0, yPercent: 8, scale: 1.04 });
		gsap.set([copyLeft, copyRight], { autoAlpha: 0 });
		gsap.set(stripLeft, { xPercent: -100 });
		gsap.set(stripRight, { xPercent: 100 });
	}

	// act2 背景图默认隐藏，幕间散场后从黑场里淡入
	if (backdrop) {
		gsap.set(backdrop, { autoAlpha: 0 });
	}

	const timeline = gsap.timeline({
		defaults: { ease: "none" },
		scrollTrigger: {
			id: "home-lineup-pin",
			trigger: root,
			start: "top top",
			end: getPinEnd,
			pin: root,
			pinSpacing: true,
			scrub: SCROLL_SCRUB_SMOOTHING,
			anticipatePin: 1,
			invalidateOnRefresh: true,
		},
	});

	parts.forEach((part, index) => {
		const at = index * PANEL_STEP;

		timeline.to(
			part.panel,
			{
				autoAlpha: 1,
				yPercent: 0,
				duration: PANEL_FLY_DURATION,
				ease: "power2.out",
			},
			at,
		);

		if (part.image) {
			timeline.to(
				part.image,
				{
					yPercent: 0,
					scale: 1.02,
					duration: PANEL_IMAGE_DURATION,
					ease: "power2.out",
				},
				at,
			);
		}

		if (part.copy) {
			timeline.to(
				part.copy,
				{
					autoAlpha: 1,
					y: 0,
					duration: PANEL_COPY_DURATION,
					ease: "power2.out",
				},
				at + PANEL_COPY_DELAY,
			);
		}
	});

	// 五图归位后插入幕间：面板文案先交错散掉 → 前景渐入 → 黑底压暗 →
	// 两条长图反向滑入 → 左右大字
	if (hasInterlude) {
		timeline.to(
			copies,
			{
				autoAlpha: 0,
				y: -36,
				duration: 0.28,
				stagger: 0.02,
				ease: "power2.out",
			},
			INTERLUDE_START,
		);

		timeline.to(
			interludeFg,
			{
				autoAlpha: 1,
				yPercent: 0,
				scale: 1,
				duration: INTERLUDE_FG_DURATION,
				ease: "power3.out",
			},
			INTERLUDE_START + INTERLUDE_FG_AT,
		);

		timeline.to(
			interludeBg,
			{ autoAlpha: 1, duration: INTERLUDE_BG_DURATION, ease: "power2.inOut" },
			INTERLUDE_START + INTERLUDE_BG_AT,
		);

		timeline.to(
			stripLeft,
			{
				xPercent: 0,
				duration: INTERLUDE_STRIPS_DURATION,
				ease: "power3.inOut",
			},
			INTERLUDE_START + INTERLUDE_STRIPS_AT,
		);
		timeline.to(
			stripRight,
			{
				xPercent: 0,
				duration: INTERLUDE_STRIPS_DURATION,
				ease: "power3.inOut",
			},
			INTERLUDE_START + INTERLUDE_STRIPS_AT,
		);

		timeline.to(
			[copyLeft, copyRight],
			{
				autoAlpha: 1,
				duration: INTERLUDE_COPY_DURATION,
				ease: "power2.out",
				stagger: 0.08,
			},
			INTERLUDE_START + INTERLUDE_COPY_AT,
		);
	}

	// 幕间散场：长条原路滑出、大字与前景淡出，露回黑场
	if (hasInterlude) {
		timeline.to(
			stripLeft,
			{
				xPercent: -100,
				duration: INTERLUDE_STRIPS_EXIT_DURATION,
				ease: "power3.in",
			},
			INTERLUDE_START + INTERLUDE_EXIT_AT,
		);
		timeline.to(
			stripRight,
			{
				xPercent: 100,
				duration: INTERLUDE_STRIPS_EXIT_DURATION,
				ease: "power3.in",
			},
			INTERLUDE_START + INTERLUDE_EXIT_AT,
		);
		timeline.to(
			[copyLeft, copyRight],
			{
				autoAlpha: 0,
				duration: INTERLUDE_COPY_EXIT_DURATION,
				ease: "power2.in",
			},
			INTERLUDE_START + INTERLUDE_EXIT_AT,
		);
		timeline.to(
			interludeFg,
			{
				autoAlpha: 0,
				yPercent: -6,
				duration: INTERLUDE_FG_EXIT_DURATION,
				ease: "power2.in",
			},
			INTERLUDE_START + INTERLUDE_EXIT_AT,
		);
	}

	// 黑场里把 act2 背景图铺上来，放行后由 HomeBlinds 的同图接管
	if (backdrop && hasInterlude) {
		timeline.to(
			backdrop,
			{
				autoAlpha: 1,
				duration: BACKDROP_FADE_DURATION,
				ease: "power2.inOut",
			},
			INTERLUDE_START + BACKDROP_FADE_AT,
		);
	}

	// 铺满后停一拍再放行
	timeline.to({}, { duration: FINAL_HOLD, ease: "none" });

	syncCopyClip();
	window.addEventListener("resize", syncCopyClip);

	root.dataset.homeLineupReady = "ready";
	requestScrollTriggerRefresh(ScrollTrigger);

	return () => {
		window.removeEventListener("resize", syncCopyClip);
		for (const copy of copies) {
			copy.style.removeProperty("--title-bar-clip-top");
			copy.style.removeProperty("--title-bar-clip-bottom");
		}
		timeline.scrollTrigger?.kill();
		timeline.kill();
		delete root.dataset.homeLineupReady;
	};
}

export function bootHomeLineup(): void {
	const nextRoot = document.getElementById("home-lineup");
	if (nextRoot === activeRoot) return;

	bootGeneration += 1;
	activeCleanup?.();
	activeCleanup = null;
	activeRoot = nextRoot;

	if (!nextRoot || !canRun()) {
		if (nextRoot) nextRoot.dataset.homeLineupReady = "inactive";
		return;
	}

	const generation = bootGeneration;
	void initialize(nextRoot, generation)
		.then((cleanup) => {
			if (!cleanup) return;
			if (generation !== bootGeneration || activeRoot !== nextRoot) {
				cleanup();
				return;
			}
			activeCleanup = cleanup;
		})
		.catch(() => {
			if (generation === bootGeneration && nextRoot.isConnected) {
				nextRoot.dataset.homeLineupReady = "fallback";
			}
		});
}

export function teardownHomeLineup(): void {
	bootGeneration += 1;
	activeCleanup?.();
	activeCleanup = null;
	activeRoot = null;
}
