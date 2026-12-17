import type { AnimeConfig } from "../types/anime";

/**
 * 追番页配置。
 * 数据由 `pnpm bangumi` 从 Bangumi 收藏拉取并写入 src/data/bangumi.json，
 * 构建期只读这份 JSON，不联网。
 */
export const animeConfig: AnimeConfig = {
	userId: "1294341",
	coverDir: "bangumi",
	coverWidth: 480,
	output: "src/data/bangumi.json",
};
