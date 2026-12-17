/** 五图拼屏（HomeLineup）单块面板 */
export interface HomeLineupPanel {
	/** 中文标题 */
	title: string;
	/** 英文小标 */
	english: string;
	/** 一行说明 */
	description: string;
	/** 图片路径（public 下，直接给 webp） */
	image: string;
	alt: string;
}

/** 五图归位后的幕间（Interlude）：前景 + 两条横向长图 + 左右大字 */
export interface HomeLineupInterlude {
	/** 前景主体（近方形，height:100svh 显示） */
	foreground: string;
	/** 左长条（建议 4:1，width:100% × 44svh cover） */
	stripLeft: string;
	/** 右长条（建议 4:1） */
	stripRight: string;
	/** 左侧大字 */
	copyLeft: string;
	/** 右侧大字 */
	copyRight: string;
}

/** 五图拼屏配置 */
export interface HomeLineupConfig {
	enabled: boolean;
	/** pin 的滚动距离：五图飞入 + 幕间 + 退场铺满 */
	scrollDistance: number;
	/** 必须是 5 块，方向按索引交替（上/下） */
	panels: HomeLineupPanel[];
	/** 五图之后的中场，归位后插入；结尾由影像层 act2 图接管 */
	interlude: HomeLineupInterlude;
}
