/**
 * 404 页的文字冒险剧本（A 版：轻量分支）。
 *
 * 调子：温馨日常。乐奈（Rana）在这里只是"住在走廊尽头的人"，
 * 不多话、反应慢半拍、手边永远有吃的——符合角色，不做长台词和情绪输出。
 *
 * 节点结构：speaker 留空表示旁白；choices 的 href 是站内链接，next 是下一个节点。
 */

export interface NotFoundChoice {
	label: string;
	/** 跳到下一个节点 */
	next?: string;
	/** 站内跳转（逃生出口） */
	href?: string;
}

export interface NotFoundNode {
	speaker?: string;
	text: string;
	choices: NotFoundChoice[];
}

export const NOT_FOUND_ENTRY = "start";

export const notFoundStory: Record<string, NotFoundNode> = {
	start: {
		text: "走廊尽头有一扇没写门牌的门，门缝里漏出一点暖光。",
		choices: [
			{ label: "推开门", next: "room" },
			{ label: "先敲敲门", next: "knock" },
			{ label: "算了，回首页", href: "/" },
		],
	},

	knock: {
		text: "你敲了两下。里面安静了一会儿，才传来拖鞋踩过地板的声音。",
		choices: [
			{ label: "等门开", next: "room" },
			{ label: "好像走错了……", next: "wrong" },
		],
	},

	wrong: {
		text: "门后是一面墙。墙上贴着一张便利贴：这里不是你要找的地方。",
		choices: [
			{ label: "再试一次", next: "start" },
			{ label: "回首页", href: "/" },
		],
	},

	room: {
		speaker: "乐奈",
		text: "……唔。",
		choices: [
			{ label: "在地毯边坐下", next: "room2" },
			{ label: "我好像找错页面了。", next: "hint" },
		],
	},

	room2: {
		speaker: "乐奈",
		text: "抹茶点心。……要吃吗。",
		choices: [
			{ label: "好，坐一会儿", next: "rest" },
			{ label: "谢谢，我还得去找页面。", next: "hint" },
		],
	},

	rest: {
		text: "你在地毯上坐下。窗外有蝉声，点心还温着。过了一会儿，门口多了一条路。",
		choices: [{ label: "回首页", href: "/" }],
	},

	hint: {
		speaker: "乐奈",
		text: "这里只有我。……页面的话，在上面。",
		choices: [
			{ label: "那我上去看看", href: "/" },
			{ label: "谢谢。", next: "bye" },
		],
	},

	bye: {
		speaker: "乐奈",
		text: "嗯。……路上小心。",
		choices: [{ label: "回首页", href: "/" }],
	},
};
