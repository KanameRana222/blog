/**
 * 标签页标题彩蛋：切走时换成挽留文案，切回来先报一句欢迎，2 秒后还原。
 *
 * 关键在「切走那一刻」重新读 document.title —— Swup 导航会改标题，
 * 启动时缓存下来的值在换页之后就过期了。
 */

const AWAY_TITLE = "w(°Δ°)w 不要走！再看看嘛！";
const BACK_TITLE = "欢迎回来～";
/** 欢迎文案停留时长（毫秒） */
const BACK_RESTORE_DELAY = 2000;

export function initTabTitleInteraction(): void {
	let originTitle = document.title;
	let restoreTimer: number | undefined;

	document.addEventListener("visibilitychange", () => {
		if (document.hidden) {
			originTitle = document.title;
			if (restoreTimer !== undefined) {
				window.clearTimeout(restoreTimer);
				restoreTimer = undefined;
			}
			document.title = AWAY_TITLE;
			return;
		}

		document.title = BACK_TITLE;
		if (restoreTimer !== undefined) window.clearTimeout(restoreTimer);
		restoreTimer = window.setTimeout(() => {
			document.title = originTitle;
			restoreTimer = undefined;
		}, BACK_RESTORE_DELAY);
	});
}
