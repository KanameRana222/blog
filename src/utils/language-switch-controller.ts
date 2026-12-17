/**
 * 语言切换按钮：
 *   - 点击按 SUPPORTED_LANGS 顺序循环切到下一个语言；
 *   - 切换只重写 i18n 词表对应的界面节点（见 utils/i18n-dom.ts），不动正文；
 *   - 不写 localStorage：刷新或重新进入站点时回到构建语言；
 *   - Swup 换页后对新容器重新采集一次，再按当前运行时语言重绘。
 */

import I18nKey from "@/i18n/i18nKey";
import { cycleRuntimeLang, getRuntimeLang, i18n } from "@/i18n/translation";
import { applyRuntimeLanguage } from "@/utils/i18n-dom";
import { onNavigation } from "@/utils/swup-lifecycle";

const buttons = new Set<HTMLElement>();
let watching = false;

function syncLabels(): void {
	const label = i18n(I18nKey.switchLanguage);
	for (const button of buttons) {
		button.setAttribute("aria-label", label);
		button.setAttribute("data-tooltip", label);
		const text = button.querySelector<HTMLElement>("[data-language-label]");
		if (text) text.textContent = label;
	}
}

function handleClick(event: Event): void {
	event.preventDefault();
	event.stopPropagation();
	cycleRuntimeLang();
	applyRuntimeLanguage(getRuntimeLang());
	syncLabels();
	// 文案宽度变了，通知布局相关的组件重新测量（导航高亮框等）
	document.dispatchEvent(new CustomEvent("i18n:changed"));
}

export function registerLanguageButton(button: HTMLElement | null): void {
	if (!button || buttons.has(button)) return;
	buttons.add(button);
	button.addEventListener("click", handleClick);
	syncLabels();

	if (watching) return;
	watching = true;
	onNavigation(() => {
		const container = document.querySelector("#swup-container");
		applyRuntimeLanguage(
			getRuntimeLang(),
			container ? { collect: container } : {},
		);
		syncLabels();
	});
}
