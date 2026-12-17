/**
 * 确定性伪随机（mulberry32）。
 *
 * 同一个 seed 产生同一序列，首屏碎片布局、拼图缝线的凸向、散字的方向
 * 都靠它保证「每次加载长得一样」。需要可复现的随机时统一用这里。
 */
export function createSeededRandom(seed: number): () => number {
	let value = seed >>> 0;
	return () => {
		value += 0x6d2b79f5;
		let result = value;
		result = Math.imul(result ^ (result >>> 15), result | 1);
		result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
		return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
	};
}
