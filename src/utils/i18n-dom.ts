/**
 * 运行时语言替换：只翻 i18n 词表里的界面文案，不碰正文。
 *
 * 做法：
 *   1. 用 zh_CN 词表建「中文原文 → key」映射（含带 {占位} 的模板）；
 *   2. 首次切换时扫一遍 DOM，把命中的文本节点 / 属性记下 key；
 *   3. 之后每次切换只按 key 重写这些节点，毫秒级、不重排；
 *   4. 跳过 article / 代码块 / 脚本样式，避免误伤正文。
 *
 * 注意：DOM 必须在「构建语言」状态下被采集（首次点击时就是），
 * 之后即使切到别的语言，记录里的 key 仍然有效，可以来回切。
 */

import { zh_CN } from "@/i18n/languages/zh_CN";
import { getTranslation, type SupportedLang } from "@/i18n/translation";

const ATTR_NAMES = [
	"aria-label",
	"title",
	"placeholder",
	"data-tooltip",
	"data-title",
	"alt",
] as const;

const SKIP_TAGS = new Set([
	"SCRIPT",
	"STYLE",
	"CODE",
	"PRE",
	"TEXTAREA",
	"SVG",
]);
const SKIP_SELECTOR =
	"article, .markdown-body, .prose, .custom-md, [data-i18n-skip]";

const zhTable = zh_CN as unknown as Record<string, string>;

const exact = new Map<string, string>();
const templated: { re: RegExp; key: string }[] = [];

const escapeRe = (value: string): string =>
	value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

for (const [key, value] of Object.entries(zhTable)) {
	if (!value) continue;
	if (/\{[a-zA-Z0-9_]+\}/.test(value)) {
		const parts = value.split(/\{[a-zA-Z0-9_]+\}/);
		templated.push({
			re: new RegExp(`^${parts.map(escapeRe).join("(.+?)")}$`),
			key,
		});
	} else {
		exact.set(value, key);
	}
}

type TextEntry = {
	node: Text;
	key: string;
	lead: string;
	trail: string;
	values: string[] | null;
};

type AttrEntry = { el: Element; attr: string; key: string };

let textEntries: TextEntry[] = [];
let attrEntries: AttrEntry[] = [];

const isSkipped = (element: Element | null): boolean => {
	for (let node: Element | null = element; node; node = node.parentElement) {
		if (SKIP_TAGS.has(node.tagName)) return true;
		if (typeof node.matches === "function" && node.matches(SKIP_SELECTOR)) {
			return true;
		}
	}
	return false;
};

const matchText = (
	core: string,
): { key: string; values: string[] | null } | null => {
	const direct = exact.get(core);
	if (direct) return { key: direct, values: null };
	for (const template of templated) {
		const match = core.match(template.re);
		if (match) return { key: template.key, values: match.slice(1) };
	}
	return null;
};

const renderValue = (
	key: string,
	lang: SupportedLang,
	values: string[] | null,
): string => {
	const table = getTranslation(lang) as unknown as Record<string, string>;
	let value = table[key] || zhTable[key] || "";
	if (values?.length) {
		let index = 0;
		value = value.replace(/\{[a-zA-Z0-9_]+\}/g, () => values[index++] ?? "");
	}
	return value;
};

const collectFrom = (root: ParentNode): void => {
	if (!root) return;
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	let current: Node | null = walker.nextNode();
	while (current) {
		const node = current as Text;
		const parent = node.parentElement;
		current = walker.nextNode();
		if (!parent || isSkipped(parent)) continue;
		const raw = node.nodeValue ?? "";
		const lead = raw.match(/^\s*/)?.[0] ?? "";
		const trail = raw.match(/\s*$/)?.[0] ?? "";
		const core = raw.slice(lead.length, raw.length - trail.length);
		if (!core) continue;
		const match = matchText(core);
		if (!match) continue;
		textEntries.push({
			node,
			key: match.key,
			lead,
			trail,
			values: match.values,
		});
	}

	for (const element of root.querySelectorAll("*")) {
		if (isSkipped(element)) continue;
		for (const attr of ATTR_NAMES) {
			const raw = element.getAttribute(attr);
			if (!raw) continue;
			const core = raw.trim();
			if (!core) continue;
			const match = matchText(core);
			if (!match || match.values) continue;
			attrEntries.push({ el: element, attr, key: match.key });
		}
	}
};

const prune = (): void => {
	textEntries = textEntries.filter((entry) => entry.node.isConnected);
	attrEntries = attrEntries.filter((entry) => entry.el.isConnected);
};

const paint = (lang: SupportedLang): void => {
	for (const entry of textEntries) {
		entry.node.nodeValue = `${entry.lead}${renderValue(entry.key, lang, entry.values)}${entry.trail}`;
	}
	for (const entry of attrEntries) {
		entry.el.setAttribute(entry.attr, renderValue(entry.key, lang, null));
	}
	document.documentElement.lang = lang.replace("_", "-");
};

/**
 * 应用运行时语言。
 * - collect: 需要采集的新 DOM 根（Swup 换页后的容器），不传则只在首次调用时采集整页；
 * - 采集与重绘都不会碰 article 正文。
 */
export function applyRuntimeLanguage(
	lang: SupportedLang,
	options: { collect?: ParentNode } = {},
): void {
	prune();
	if (options.collect) {
		collectFrom(options.collect);
	} else if (textEntries.length === 0 && attrEntries.length === 0) {
		collectFrom(document.body);
	}
	paint(lang);
}
