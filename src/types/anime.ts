/** Bangumi 收藏状态：1 想看 / 2 看过 / 3 在看 / 4 搁置 / 5 抛弃 */
export type AnimeStatus = 1 | 2 | 3 | 4 | 5;

/** 追番页单条数据，由 scripts/fetch-bangumi.ts 生成 */
export interface AnimeEntry {
	/** Bangumi subject id */
	id: number;
	/** 原名（日文） */
	name: string;
	/** 中文名，缺失时回落到 name */
	nameCn?: string;
	/** 封面：`/bangumi/{id}.webp`；下载失败时可能是远程 URL，空串表示没有封面 */
	cover: string;
	/** 封面主色（#rrggbb），用于悬停追光 */
	tint: string;
	status: AnimeStatus;
	/** 我的评分 0-10；想看没有评分 */
	score?: number;
	/** 收藏更新时间，用于排序 */
	updatedAt?: string;
	/** 演示数据标记：跑过真实抓取后不会再出现 */
	demo?: boolean;
}

/** 追番页配置 */
export interface AnimeConfig {
	/** Bangumi 用户 UID（个人主页 bgm.tv/user/<uid> 里的数字） */
	userId: string;
	/** 封面输出目录（public 下的相对路径） */
	coverDir: string;
	/** 封面输出宽度 */
	coverWidth: number;
	/** 数据 JSON 输出路径（相对仓库根目录） */
	output: string;
}
