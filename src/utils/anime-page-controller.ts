/**
 * 追番页控制器。
 *
 * 只做两件事：
 *   1. 分类切换（全部 / 在看 / 想看 / 看过 / 搁置 / 抛弃）；
 *   2. 悬停海报时把封面主色写到舞台，让整块网格泛起同色追光。
 * 数据本身在构建期就渲染好了，这里不请求任何接口。
 */

interface AnimePageRefs {
	page: HTMLElement;
	stage: HTMLElement | null;
	tabs: HTMLElement[];
	cards: HTMLElement[];
	empties: HTMLElement[];
}

function getRefs(): AnimePageRefs | null {
	const page = document.querySelector<HTMLElement>("[data-anime-page]");
	if (!page) return null;
	return {
		page,
		stage: page.querySelector<HTMLElement>("[data-anime-stage]"),
		tabs: Array.from(page.querySelectorAll<HTMLElement>("[data-anime-tab]")),
		cards: Array.from(page.querySelectorAll<HTMLElement>("[data-anime-card]")),
		empties: Array.from(
			page.querySelectorAll<HTMLElement>("[data-anime-empty]"),
		),
	};
}

/** 挂载追番页交互，返回清理函数 */
export function initAnimePage(): () => void {
	const refs = getRefs();
	if (!refs) return () => {};

	const applyTab = (id: string): void => {
		for (const tab of refs.tabs) {
			tab.setAttribute("aria-selected", String(tab.dataset.animeTab === id));
		}
		for (const card of refs.cards) {
			card.hidden = id !== "all" && card.dataset.animeStatus !== id;
		}
		// 空状态只在「当前分类确实没有条目」时出现，
		// 否则有卡片的分类切过去也会把空状态带出来
		for (const empty of refs.empties) {
			const target = empty.dataset.animeEmpty;
			const hasCards = refs.cards.some(
				(card) => target === "all" || card.dataset.animeStatus === target,
			);
			empty.hidden = !(target === id && !hasCards);
		}
	};

	const onPageClick = (event: Event): void => {
		const target = event.target;
		if (!(target instanceof Element)) return;
		const button = target.closest<HTMLElement>("[data-anime-tab]");
		if (!button) return;
		applyTab(button.dataset.animeTab ?? "all");
	};

	const setTint = (tint: string | undefined): void => {
		if (!refs.stage) return;
		if (tint) {
			refs.stage.style.setProperty("--hover-tint", tint);
			refs.stage.classList.add("is-glowing");
			return;
		}
		refs.stage.classList.remove("is-glowing");
	};

	const onStageOver = (event: Event): void => {
		const target = event.target;
		if (!(target instanceof Element)) return;
		const card = target.closest<HTMLElement>("[data-anime-card]");
		setTint(card?.dataset.animeTint);
	};

	const onStageLeave = (): void => setTint(undefined);

	refs.page.addEventListener("click", onPageClick);
	refs.stage?.addEventListener("pointerover", onStageOver);
	refs.stage?.addEventListener("pointerleave", onStageLeave);

	return () => {
		refs.page.removeEventListener("click", onPageClick);
		refs.stage?.removeEventListener("pointerover", onStageOver);
		refs.stage?.removeEventListener("pointerleave", onStageLeave);
	};
}
