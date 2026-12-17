/**
 * 顶部导航下拉菜单控制器（每项自带面板）。
 *
 * 展开完全由 CSS 驱动：.dropdown-container:hover / :focus-within / .dropdown-open。
 * 这个模块只补齐 CSS 做不到的三件事：
 *   1. 点击触发器把面板"钉住"（触屏 / 键盘场景也能打开），点第二次收起；
 *   2. 打开某一项时收起其他项，保证同屏只有一个面板；
 *   3. 点菜单项 / 点空白 / Escape 时全部收起。
 *
 * 收起的时机：空白处 pointerdown 就清掉钉住态并 blur 触发器，
 * 不让 :focus-within 继续撑开面板；CSS 里收起是瞬时的，只有展开带淡入。
 */

import { onNavigation } from "@/utils/swup-lifecycle";

const CONTAINER_SELECTOR = "[data-dropdown]";
const OPEN_CLASS = "dropdown-open";
const TRIGGER_SELECTOR = "[data-dropdown-trigger]";

let initialized = false;

function closeAll(except?: HTMLElement | null): void {
	document
		.querySelectorAll<HTMLElement>(`.dropdown-container.${OPEN_CLASS}`)
		.forEach((container) => {
			if (container === except) return;
			container.classList.remove(OPEN_CLASS);
			container
				.querySelector(TRIGGER_SELECTOR)
				?.setAttribute("aria-expanded", "false");
		});
}

/**
 * 只 blur 仍停留在下拉体系内的焦点。
 *
 * 不能无条件 blur(document.activeElement)：导航栏里还有左侧个人卡片这类
 * 靠 focus / focusout 维护开合的组件，把它们的焦点一起抹掉会触发它们的
 * 收起逻辑，表现为"点卡片里的东西，卡片立刻合拢"。
 */
function blurFocusWithinDropdown(): void {
	const active = document.activeElement;
	if (active instanceof HTMLElement && active.closest(CONTAINER_SELECTOR)) {
		active.blur();
	}
}

function setOpen(container: HTMLElement, open: boolean): void {
	container.classList.toggle(OPEN_CLASS, open);
	container
		.querySelector(TRIGGER_SELECTOR)
		?.setAttribute("aria-expanded", String(open));
}

export function initNavbarDropdownDelegation(): void {
	if (initialized) return;
	initialized = true;

	// 在"按下"阶段就收起空白点击：click 要等松手才触发，会读成一拍停顿
	document.addEventListener(
		"pointerdown",
		(event) => {
			const target = event.target as HTMLElement | null;
			if (!target) return;
			if (target.closest(CONTAINER_SELECTOR)) return;
			closeAll();
			blurFocusWithinDropdown();
		},
		{ passive: true },
	);

	document.addEventListener("click", (event) => {
		const target = event.target as HTMLElement | null;
		if (!target) return;

		// data-action 按钮照旧广播事件（外链 / 主题等）
		const actionButton = target.closest("[data-action]");
		const action = actionButton?.getAttribute("data-action");
		if (action) window.dispatchEvent(new CustomEvent(action));

		const trigger = target.closest<HTMLElement>(TRIGGER_SELECTOR);
		if (trigger) {
			event.preventDefault();
			const container = trigger.closest<HTMLElement>(CONTAINER_SELECTOR);
			if (!container) return;
			const willOpen = !container.classList.contains(OPEN_CLASS);
			closeAll(container);
			setOpen(container, willOpen);
			// 收起时把焦点交出去：:focus-within 也会撑开面板，留着焦点会"关不掉"
			if (!willOpen) blurFocusWithinDropdown();
			return;
		}

		// 点了菜单项：动作/导航已经发生，统一收起
		if (target.closest(".dropdown-item")) {
			closeAll();
			blurFocusWithinDropdown();
			return;
		}

		// 点到导航行以外：全部收起，并把焦点还给 body，
		// 否则触发器的 :focus-within 会继续把面板撑开，看起来像"点了不收"
		if (!target.closest(CONTAINER_SELECTOR)) {
			closeAll();
			blurFocusWithinDropdown();
		}
	});

	document.addEventListener("keydown", (event: KeyboardEvent) => {
		if (event.key !== "Escape") return;
		const hadOpen = document.querySelector(`.dropdown-container.${OPEN_CLASS}`);
		closeAll();
		if (hadOpen) {
			blurFocusWithinDropdown();
		}
	});

	// 换页时 navbar 不重建，钉住态会跟着留到新页面：导航完成后统一清掉
	onNavigation(() => {
		closeAll();
	});

	// 悬停到另一项时，把头一项因点击留下的钉住态解掉，
	// 否则两个面板会同时停留在展开状态。
	document
		.querySelectorAll<HTMLElement>(".dropdown-container")
		.forEach((container) => {
			container.addEventListener("mouseenter", () => {
				closeAll(container);
			});
		});
}
