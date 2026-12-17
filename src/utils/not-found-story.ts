/**
 * 404 文字冒险控制器（A 版）。
 *
 * 首屏节点由 Astro 直接渲染，这里只负责"点选项换节点"，
 * 因此禁用 JS 时页面至少还能看到开场白和「回首页」。
 */

import {
	NOT_FOUND_ENTRY,
	type NotFoundChoice,
	type NotFoundNode,
	notFoundStory,
} from "@/data/notFoundStory";

interface StoryElements {
	root: HTMLElement;
	speaker: HTMLElement | null;
	text: HTMLElement;
	choices: HTMLElement;
}

function getElements(): StoryElements | null {
	const root = document.querySelector<HTMLElement>("[data-not-found-story]");
	if (!root) return null;
	const text = root.querySelector<HTMLElement>("[data-story-text]");
	const choices = root.querySelector<HTMLElement>("[data-story-choices]");
	if (!text || !choices) return null;
	return {
		root,
		speaker: root.querySelector<HTMLElement>("[data-story-speaker]"),
		text,
		choices,
	};
}

function createChoice(choice: NotFoundChoice): HTMLElement {
	if (choice.href) {
		const link = document.createElement("a");
		link.className = "page-404__choice";
		link.href = choice.href;
		link.textContent = choice.label;
		return link;
	}

	const button = document.createElement("button");
	button.type = "button";
	button.className = "page-404__choice";
	button.dataset.storyNext = choice.next ?? NOT_FOUND_ENTRY;
	button.textContent = choice.label;
	return button;
}

/** 挂载剧本交互，返回清理函数 */
export function initNotFoundStory(): () => void {
	const elements = getElements();
	if (!elements) return () => {};

	const { root, speaker, text, choices } = elements;

	const render = (node: NotFoundNode): void => {
		if (speaker) {
			speaker.textContent = node.speaker ?? "";
			speaker.hidden = !node.speaker;
		}
		text.textContent = node.text;
		choices.replaceChildren(...node.choices.map(createChoice));
	};

	const onClick = (event: Event): void => {
		const target = event.target;
		if (!(target instanceof Element)) return;
		const button = target.closest<HTMLElement>("[data-story-next]");
		if (!button) return;

		const node = notFoundStory[button.dataset.storyNext ?? ""];
		if (!node) return;
		render(node);
		// 换节点后把焦点交给新的第一个选项，键盘用户不用重新 Tab 一遍
		choices.querySelector<HTMLElement>("a, button")?.focus();
	};

	root.addEventListener("click", onClick);
	return () => root.removeEventListener("click", onClick);
}
