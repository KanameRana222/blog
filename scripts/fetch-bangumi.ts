/**
 * 从 Bangumi 拉取「追番」收藏，生成 src/data/bangumi.json。
 *
 * 用法：
 *   pnpm bangumi            拉取真实收藏（公开收藏匿名可读；私有收藏需要 BANGUMI_TOKEN）
 *   pnpm bangumi --check    只做连通性自检：解析域名 + 试请求 /v0/me
 *   pnpm bangumi --demo     写入演示数据（不联网，用来预览页面效果）
 *   pnpm bangumi --force    重新下载已存在的封面
 *
 * 网络：api.bgm.tv 在部分网络下会被 DNS 污染 + SNI 阻断，直连必失败。
 * 脚本会自动按 BANGUMI_PROXY → HTTPS_PROXY → Windows 系统代理 的顺序找代理，
 * 找到后走 CONNECT 隧道（不依赖 curl 的 TLS 实现）；探测不到再退回直连 + curl。
 *
 * 流程：分页拉 5 种收藏状态 → 下载封面到 public/bangumi/ → sharp 转 webp 并取主色 →
 * 写 JSON。任何一步失败都保留上一份 JSON，构建不会因为 Bangumi 挂了而中断。
 */

import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import tls from "node:tls";
import { promisify } from "node:util";
import sharp from "sharp";
import { animeConfig } from "../src/config/animeConfig";
import type { AnimeEntry, AnimeStatus } from "../src/types/anime";

const run = promisify(execFile);

const API_BASE = process.env.BANGUMI_API_BASE?.trim() || "https://api.bgm.tv";
const USER_AGENT = "rana-blog-bangumi/1.0 (https://blog.raana.cn)";
const PAGE_SIZE = 50;
const STATUSES: AnimeStatus[] = [1, 2, 3, 4, 5];
/** 代理地址：--env / 环境变量 / Windows 系统代理 三级回落，main 里解析 */
let PROXY = "";

interface BangumiSubject {
	id: number;
	name: string;
	name_cn?: string;
	images?: { large?: string; common?: string; medium?: string };
}

interface BangumiCollection {
	subject_id: number;
	subject: BangumiSubject;
	type: number;
	rate?: number;
	updated_at?: string;
}

interface BangumiPage {
	data: BangumiCollection[];
	total: number;
}

const args = new Set(process.argv.slice(2));
const isDemo = args.has("--demo");
const isCheck = args.has("--check");
const forceCovers = args.has("--force");
const keepCovers = args.has("--keep-covers");
const argv = process.argv.slice(2);
const fromJsonIndex = argv.indexOf("--from-json");
const fromJsonPath = fromJsonIndex >= 0 ? argv[fromJsonIndex + 1] : "";

/** token 会在 .env / 环境变量里出现，任何报错文本都要先脱敏再打印 */
let SECRET = "";
function sanitize(text: string): string {
	let out = text;
	if (SECRET) out = out.split(SECRET).join("***");
	out = out.replace(
		/Authorization:\s*Bearer\s+\S+/gi,
		"Authorization: Bearer ***",
	);
	return out;
}

class HttpError extends Error {
	constructor(
		readonly status: number,
		message: string,
	) {
		super(message);
		this.name = "HttpError";
	}
}

/** 三级回落解析代理：BANGUMI_PROXY → HTTPS_PROXY → Windows 系统代理 */
async function detectProxy(): Promise<string> {
	const explicit = process.env.BANGUMI_PROXY?.trim();
	if (explicit) return explicit;
	const envProxy =
		process.env.HTTPS_PROXY ??
		process.env.https_proxy ??
		process.env.HTTP_PROXY ??
		process.env.http_proxy;
	if (envProxy?.trim()) return envProxy.trim();
	if (process.platform !== "win32") return "";
	try {
		const { stdout } = await run("reg", [
			"query",
			"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings",
		]);
		const enabled = /ProxyEnable\s+REG_DWORD\s+0x1/i.test(stdout);
		const server = stdout.match(/ProxyServer\s+REG_SZ\s+(\S+)/i)?.[1] ?? "";
		if (!enabled || !server) return "";
		// 形如 127.0.0.1:7897 或 http=127.0.0.1:7897;https=127.0.0.1:7897
		const httpsPart = server.match(/https=([^;]+)/i)?.[1];
		const raw = (httpsPart ?? server.split(";")[0]).trim();
		if (!raw) return "";
		return raw.startsWith("http") ? raw : `http://${raw}`;
	} catch {
		return "";
	}
}

/** 解码 Transfer-Encoding: chunked 的响应体 */
function decodeChunked(raw: Buffer): Buffer {
	const chunks: Buffer[] = [];
	let pos = 0;
	while (pos < raw.length) {
		const lineEnd = raw.indexOf("\r\n", pos);
		if (lineEnd < 0) break;
		const size = Number.parseInt(
			raw.subarray(pos, lineEnd).toString("latin1").trim(),
			16,
		);
		if (!Number.isFinite(size) || size <= 0) break;
		chunks.push(raw.subarray(lineEnd + 2, lineEnd + 2 + size));
		pos = lineEnd + 2 + size + 2;
	}
	return Buffer.concat(chunks);
}

/**
 * 走 HTTP 代理发请求：net 建 CONNECT 隧道 + tls 握手。
 * 这样不必依赖 curl（部分环境的 curl/schannel 握手会失败），也不受 undici 不支持代理的影响。
 */
function proxyRequest(url: string, token: string): Promise<Buffer> {
	return new Promise((resolve, reject) => {
		const target = new URL(url);
		const proxy = new URL(PROXY);
		const port = Number(proxy.port || 80);
		const socket = net.connect(port, proxy.hostname);
		let settled = false;
		const fail = (error: Error) => {
			if (settled) return;
			settled = true;
			socket.destroy();
			reject(error);
		};
		socket.setTimeout(25_000, () => fail(new Error("代理连接超时")));
		socket.once("error", fail);
		socket.once("connect", () => {
			socket.write(
				`CONNECT ${target.hostname}:443 HTTP/1.1\r\nHost: ${target.hostname}:443\r\n\r\n`,
			);
			let buf = Buffer.alloc(0);
			const onData = (chunk: Buffer) => {
				buf = Buffer.concat([buf, chunk]);
				const headEnd = buf.indexOf("\r\n\r\n");
				if (headEnd < 0) return;
				socket.removeListener("data", onData);
				const head = buf.subarray(0, headEnd).toString("latin1");
				if (!/^HTTP\/1\.[01] 200/.test(head)) {
					fail(new Error(`代理拒绝连接：${head.split("\r\n")[0]}`));
					return;
				}
				const secure = tls.connect(
					{ socket, servername: target.hostname },
					() => {
						const requestHead = [
							`GET ${target.pathname}${target.search} HTTP/1.1`,
							`Host: ${target.hostname}`,
							`User-Agent: ${USER_AGENT}`,
							"Accept: */*",
							"Connection: close",
							...(token ? [`Authorization: Bearer ${token}`] : []),
							"",
							"",
						].join("\r\n");
						secure.write(requestHead);
					},
				);
				const chunks: Buffer[] = [];
				secure.on("data", (data: Buffer) => chunks.push(data));
				secure.once("error", fail);
				secure.on("end", () => {
					if (settled) return;
					settled = true;
					socket.destroy();
					const raw = Buffer.concat(chunks);
					const sep = raw.indexOf("\r\n\r\n");
					if (sep < 0) {
						reject(new Error("响应格式异常"));
						return;
					}
					const responseHead = raw.subarray(0, sep).toString("latin1");
					const status = Number(responseHead.split(" ")[1] ?? 0);
					const body = raw.subarray(sep + 4);
					if (status < 200 || status >= 300) {
						reject(new HttpError(status, responseHead.split("\r\n")[0]));
						return;
					}
					resolve(
						/transfer-encoding:\s*chunked/i.test(responseHead)
							? decodeChunked(body)
							: body,
					);
				});
			};
			socket.on("data", onData);
		});
	});
}

function describeError(error: unknown): string {
	if (error instanceof HttpError)
		return `HTTP ${error.status}：${error.message}`;
	const err = error as {
		message?: string;
		cause?: { code?: string; message?: string };
	};
	const cause = err?.cause?.code ?? err?.cause?.message;
	return cause ? `${err.message} (${cause})` : (err?.message ?? String(error));
}

/** 单行 .env 读取：脚本不经过 Astro，拿不到自动注入的环境变量 */
async function readToken(): Promise<string> {
	const fromEnv = process.env.BANGUMI_TOKEN?.trim();
	if (fromEnv) return fromEnv;
	try {
		const raw = await fs.readFile(".env", "utf8");
		const match = raw.match(/^\s*BANGUMI_TOKEN\s*=\s*(.+)$/m);
		return match ? match[1].trim().replace(/^["']|["']$/g, "") : "";
	} catch {
		return "";
	}
}

/** fetch 失败时的兜底：curl 会走系统代理，报错也比 undici 具体 */
async function curlText(url: string, token: string): Promise<string> {
	const curlArgs = [
		"-sS",
		"--max-time",
		"30",
		"-L",
		"-A",
		USER_AGENT,
		"-w",
		"\\n__STATUS__%{http_code}",
	];
	if (token) curlArgs.push("-H", `Authorization: Bearer ${token}`);
	if (PROXY) curlArgs.push("-x", PROXY);
	curlArgs.push(url);

	let stdout: string;
	try {
		({ stdout } = await run("curl", curlArgs, {
			maxBuffer: 32 * 1024 * 1024,
		}));
	} catch (error) {
		const err = error as { stderr?: string; code?: number };
		const first =
			(err.stderr ?? "").split("\n").find((line) => line.trim()) ?? "";
		throw new Error(
			`curl 退出码 ${err.code ?? "?"}：${first.trim() || "无输出"}`,
		);
	}
	const text = stdout;
	const marker = text.lastIndexOf("\\n__STATUS__");
	const status = Number(text.slice(marker + 11).trim());
	const body = text.slice(0, marker);
	if (!Number.isFinite(status) || status < 200 || status >= 300) {
		throw new HttpError(status || 0, `curl 返回 ${status}`);
	}
	return body;
}

/** 统一 JSON 请求：先 fetch，失败退回 curl */
async function requestJson<T>(url: string, token: string): Promise<T> {
	if (PROXY) {
		const body = await proxyRequest(url, token);
		return JSON.parse(body.toString("utf8")) as T;
	}
	try {
		const response = await fetch(url, {
			headers: {
				"User-Agent": USER_AGENT,
				Accept: "application/json",
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			signal: AbortSignal.timeout(20_000),
		});
		if (!response.ok) {
			throw new HttpError(
				response.status,
				await response.text().catch(() => ""),
			);
		}
		return (await response.json()) as T;
	} catch (error) {
		if (error instanceof HttpError) throw error;
		console.warn(`[bangumi] fetch 失败（${describeError(error)}），改试 curl…`);
		const body = await curlText(url, token);
		return JSON.parse(body) as T;
	}
}

async function downloadTo(url: string, dest: string): Promise<void> {
	if (PROXY) {
		await fs.writeFile(dest, await proxyRequest(url, ""));
		return;
	}
	try {
		const response = await fetch(url, {
			headers: { "User-Agent": USER_AGENT },
			signal: AbortSignal.timeout(30_000),
		});
		if (!response.ok) throw new HttpError(response.status, "封面");
		await fs.writeFile(dest, Buffer.from(await response.arrayBuffer()));
	} catch (error) {
		if (error instanceof HttpError) throw error;
		const curlArgs = ["-sS", "--max-time", "60", "-L", "-o", dest];
		if (PROXY) curlArgs.push("-x", PROXY);
		curlArgs.push(url);
		try {
			await run("curl", curlArgs);
		} catch (error) {
			const err = error as { stderr?: string; code?: number };
			const first =
				(err.stderr ?? "").split("\n").find((line) => line.trim()) ?? "";
			throw new Error(
				`curl 退出码 ${err.code ?? "?"}：${first.trim() || "无输出"}`,
			);
		}
	}
}

function rgbToHex(r: number, g: number, b: number): string {
	const hex = (value: number) =>
		Math.round(value).toString(16).padStart(2, "0");
	return `#${hex(r)}${hex(g)}${hex(b)}`;
}

async function pickTint(buffer: Buffer): Promise<string> {
	try {
		const { data, info } = await sharp(buffer)
			.resize(2, 2, { fit: "fill" })
			.raw()
			.toBuffer({ resolveWithObject: true });
		const channels = info.channels;
		let r = 0;
		let g = 0;
		let b = 0;
		for (let index = 0; index < 4; index++) {
			const offset = index * channels;
			r += data[offset];
			g += data[offset + 1];
			b += data[offset + 2];
		}
		return rgbToHex(r / 4, g / 4, b / 4);
	} catch {
		return "#888888";
	}
}
async function fetchPage(
	status: AnimeStatus,
	offset: number,
	token: string,
): Promise<BangumiPage> {
	const url = `${API_BASE}/v0/users/${animeConfig.userId}/collections?subject_type=2&type=${status}&limit=${PAGE_SIZE}&offset=${offset}`;
	try {
		return await requestJson<BangumiPage>(url, token);
	} catch (error) {
		if (error instanceof HttpError && error.status === 401) {
			throw new HttpError(
				401,
				"收藏不是公开的？在 .env 里配 BANGUMI_TOKEN 后重试",
			);
		}
		throw error;
	}
}

async function collectStatus(
	status: AnimeStatus,
	token: string,
): Promise<BangumiCollection[]> {
	const all: BangumiCollection[] = [];
	for (let offset = 0; ; offset += PAGE_SIZE) {
		const page = await fetchPage(status, offset, token);
		all.push(...page.data);
		if (page.data.length < PAGE_SIZE || all.length >= page.total) break;
	}
	return all;
}

async function downloadCover(
	collection: BangumiCollection,
): Promise<{ cover: string; tint: string }> {
	const remote =
		collection.subject.images?.large ??
		collection.subject.images?.common ??
		collection.subject.images?.medium ??
		"";
	const fileName = `${collection.subject_id}.webp`;
	const localPath = path.join("public", animeConfig.coverDir, fileName);
	const webPath = `/${animeConfig.coverDir}/${fileName}`;
	const absoluteLocal = path.join(process.cwd(), localPath);

	if (!forceCovers) {
		try {
			await fs.access(absoluteLocal);
			const buffer = await fs.readFile(absoluteLocal);
			return { cover: webPath, tint: await pickTint(buffer) };
		} catch {
			// 没有缓存，继续下载
		}
	}

	if (!remote) return { cover: "", tint: "#888888" };

	try {
		await fs.mkdir(path.dirname(absoluteLocal), { recursive: true });
		const tempPath = `${absoluteLocal}.download`;
		await downloadTo(remote, tempPath);
		const buffer = await fs.readFile(tempPath);
		const tint = await pickTint(buffer);
		await sharp(buffer)
			.resize({ width: animeConfig.coverWidth, withoutEnlargement: true })
			.webp({ quality: 82 })
			.toFile(absoluteLocal);
		await fs.rm(tempPath, { force: true });
		return { cover: webPath, tint };
	} catch (error) {
		console.warn(
			`[bangumi] 封面下载失败 ${collection.subject_id}：${sanitize(describeError(error))}`,
		);
		return { cover: remote, tint: "#888888" };
	}
}

/**
 * 删掉 public/bangumi 里已经没人引用的封面（番被移出收藏后留下的孤儿文件）。
 * 只处理 {id}.webp 与残留的 {id}.webp.download，别的文件不动。
 */
async function cleanupUnusedCovers(usedIds: Set<number>): Promise<number> {
	const dir = path.join(process.cwd(), "public", animeConfig.coverDir);
	let names: string[];
	try {
		names = await fs.readdir(dir);
	} catch {
		return 0;
	}
	let removed = 0;
	for (const name of names) {
		const match = name.match(/^(\d+)\.webp(?:\.download)?$/);
		if (!match) continue;
		if (usedIds.has(Number(match[1]))) continue;
		await fs.rm(path.join(dir, name), { force: true });
		removed++;
	}
	return removed;
}

function demoData(): AnimeEntry[] {
	// demo: true 会让页面顶部出现「这是演示数据」的提示，跑真实抓取后自动消失
	const demo = (entry: Omit<AnimeEntry, "demo">): AnimeEntry => ({
		...entry,
		demo: true,
	});
	return [
		demo({
			id: 400602,
			name: "葬送のフリーレン",
			nameCn: "葬送的芙莉莲",
			cover: "",
			tint: "#7d8f7a",
			status: 3,
			score: 9.5,
			updatedAt: "2026-10-01",
		}),
		demo({
			id: 349623,
			name: "ぼっち・ざ・ろっく！",
			nameCn: "孤独摇滚！",
			cover: "",
			tint: "#e08aa0",
			status: 2,
			score: 9,
			updatedAt: "2026-09-12",
		}),
		demo({
			id: 302611,
			name: "呪術廻戦",
			nameCn: "咒术回战",
			cover: "",
			tint: "#4a5a8a",
			status: 4,
			score: 7,
			updatedAt: "2026-08-03",
		}),
		demo({
			id: 407573,
			name: "ダンダダン",
			nameCn: "胆大党",
			cover: "",
			tint: "#c86a3a",
			status: 3,
			score: 8.5,
			updatedAt: "2026-10-05",
		}),
		demo({
			id: 292959,
			name: "進撃の巨人",
			nameCn: "进击的巨人",
			cover: "",
			tint: "#8a6a4a",
			status: 5,
			score: 6.5,
			updatedAt: "2026-07-20",
		}),
		demo({
			id: 326895,
			name: "推しの子",
			nameCn: "【我推的孩子】",
			cover: "",
			tint: "#c85a7a",
			status: 1,
			updatedAt: "2026-10-10",
		}),
	];
}

/** 连通性自检：先看域名解析结果，再试一次 /v0/me */
async function checkNetwork(token: string): Promise<void> {
	console.log(`[check] 代理：${PROXY || "（未发现）"}`);
	const { lookup } = await import("node:dns/promises");
	try {
		const records = await lookup("api.bgm.tv", { all: true });
		console.log(
			`[check] api.bgm.tv → ${records.map((item) => item.address).join(", ")}`,
		);
		const poisoned = records.some((item) =>
			/^(69\.63\.|157\.240\.|31\.13\.)/.test(item.address),
		);
		if (poisoned) {
			console.warn(
				"[check] 解析到的是 Facebook 网段，说明 DNS 被污染；需要代理或改 DNS。",
			);
		}
	} catch (error) {
		console.warn(`[check] 域名解析失败：${sanitize(describeError(error))}`);
	}

	const url = `${API_BASE}/v0/me`;
	try {
		const me = await requestJson<{ id: number; username: string }>(url, token);
		console.log(`[check] /v0/me 正常：${me.username}（uid ${me.id}）`);
	} catch (error) {
		console.error(`[check] /v0/me 失败：${sanitize(describeError(error))}`);
		console.error(
			"[check] 若是 fetch failed / 超时：说明网络不通，配代理后重试：\n" +
				'  PowerShell: $env:BANGUMI_PROXY="http://127.0.0.1:7890"',
		);
		process.exitCode = 1;
	}
}

async function main(): Promise<void> {
	if (isDemo) {
		await fs.mkdir(path.dirname(animeConfig.output), { recursive: true });
		await fs.writeFile(
			animeConfig.output,
			`${JSON.stringify(demoData(), null, "\t")}\n`,
			"utf8",
		);
		console.log(`[bangumi] 已写入演示数据 → ${animeConfig.output}`);
		return;
	}

	const token = await readToken();
	SECRET = token;
	PROXY = await detectProxy();
	if (PROXY) {
		console.log(`[bangumi] 走代理：${PROXY}`);
	} else {
		console.log("[bangumi] 未发现代理，直连 api.bgm.tv（若被墙会失败）");
	}
	if (!token) {
		console.warn(
			"[bangumi] 没读到 BANGUMI_TOKEN（应放在 .env，不是 .env.example）；先按匿名公开收藏试一次。",
		);
	}

	if (isCheck) {
		await checkNetwork(token);
		return;
	}

	const entries: AnimeEntry[] = [];

	// --from-json：用别处导出的收藏 JSON 代替联网抓取
	// 接受的形态：'{ data: [...] }'、'[{ data: [...] }, ...]' 或直接一个 [...] 数组
	let collectionSource:
		| { status: AnimeStatus; collections: BangumiCollection[] }[]
		| null = null;
	if (fromJsonPath) {
		const raw = JSON.parse(await fs.readFile(fromJsonPath, "utf8")) as unknown;
		const flatten = (input: unknown): BangumiCollection[] => {
			if (Array.isArray(input)) {
				return input.flatMap((item) =>
					item && typeof item === "object" && "data" in item
						? flatten((item as { data: unknown }).data)
						: [item as BangumiCollection],
				);
			}
			if (input && typeof input === "object" && "data" in input) {
				return flatten((input as { data: unknown }).data);
			}
			return [];
		};
		const all = flatten(raw).filter(
			(item) => item && typeof item.subject_id === "number" && item.subject,
		);
		console.log(`[bangumi] 从 ${fromJsonPath} 读到 ${all.length} 条`);
		collectionSource = STATUSES.map((status) => ({
			status,
			collections: all.filter((item) => item.type === status),
		}));
	}

	for (const status of STATUSES) {
		const collections = collectionSource
			? (collectionSource.find((item) => item.status === status)?.collections ??
				[])
			: await collectStatus(status, token);
		console.log(`[bangumi] 状态 ${status}：${collections.length} 部`);
		collections.sort((a, b) =>
			(a.updated_at ?? "").localeCompare(b.updated_at ?? ""),
		);
		for (const collection of collections.reverse()) {
			const { cover, tint } = await downloadCover(collection);
			const score = typeof collection.rate === "number" ? collection.rate : 0;
			entries.push({
				id: collection.subject_id,
				name: collection.subject.name,
				nameCn: collection.subject.name_cn || undefined,
				cover,
				tint,
				status,
				...(score > 0 ? { score } : {}),
				updatedAt: collection.updated_at,
			});
		}
	}

	if (entries.length === 0) {
		throw new Error(
			"一条收藏都没取到。收藏可能是私密的：确认 .env 里的 BANGUMI_TOKEN 有效，或用 --from-json 导入",
		);
	}
	entries.sort((a, b) => a.status - b.status);
	await fs.mkdir(path.dirname(animeConfig.output), { recursive: true });
	await fs.writeFile(
		animeConfig.output,
		`${JSON.stringify(entries, null, "\t")}\n`,
		"utf8",
	);
	console.log(`[bangumi] 已写入 ${entries.length} 条 → ${animeConfig.output}`);

	if (keepCovers) {
		console.log("[bangumi] --keep-covers：跳过封面清理");
	} else {
		const removed = await cleanupUnusedCovers(
			new Set(entries.map((entry) => entry.id)),
		);
		if (removed > 0) {
			console.log(`[bangumi] 清理了 ${removed} 张不再引用的封面`);
		}
	}
}

main().catch((error) => {
	console.error(`[bangumi] 失败：${sanitize(describeError(error))}`);
	console.error(
		"[bangumi] 旧数据保持不变。先跑 pnpm bangumi --check 看网络，或 pnpm bangumi --demo 预览页面",
	);
	process.exitCode = 1;
});
