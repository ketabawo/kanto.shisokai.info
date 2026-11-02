import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';
import { GAS_ENTRY_SHEET_NAME } from './src/lib/entryConfig';

const buildDate = new Date().toLocaleDateString('ja-JP', {
	year: 'numeric',
	month: '2-digit',
	day: '2-digit'
}).replace(/\//g, '.');

// 参加台数・参加予定者一覧をビルド時にGASから取得し静的HTMLへ焼き込む。
// ブラウザからのfetchはCORS・広告ブロッカー等の影響を受けるため、
// Node環境（ビルド時）から取得することでその影響を回避する。
//
// SvelteKitは1回のビルドでクライアント用・サーバー用のバンドルを別々に生成するため、
// このdefineConfigファクトリはビルド中に複数回呼ばれる可能性がある。
// 呼ばれるたびにGASへfetchすると、片方だけ失敗してSSR/CSRの内容が食い違う
// （画面表示が0のまま固定される）不整合が起きるため、結果をモジュールスコープで
// キャッシュし、実際のfetchは1ビルドにつき1回だけ行う。
type EntryStats = { total: number; rx: number; zx10: number; participants: unknown[] };

let entryStatsPromise: Promise<EntryStats> | null = null;

async function fetchEntryStats(webhookUrl: string | undefined): Promise<EntryStats> {
	const fallback: EntryStats = { total: 0, rx: 0, zx10: 0, participants: [] };
	if (!webhookUrl) return fallback;

	try {
		const url = `${webhookUrl}?sheet=${encodeURIComponent(GAS_ENTRY_SHEET_NAME)}`;
		const res = await fetch(url);
		if (!res.ok) return fallback;
		const data = await res.json();
		return {
			total: Number(data.total) || 0,
			rx: Number(data.rx) || 0,
			zx10: Number(data.zx10) || 0,
			participants: Array.isArray(data.participants) ? data.participants : []
		};
	} catch (err) {
		console.warn('[vite.config] 参加台数の取得に失敗しました（ビルドは続行）:', err);
		return fallback;
	}
}

function fetchEntryStatsOnce(webhookUrl: string | undefined): Promise<EntryStats> {
	if (!entryStatsPromise) {
		entryStatsPromise = fetchEntryStats(webhookUrl);
	}
	return entryStatsPromise;
}

export default defineConfig(async ({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	const entryStats = await fetchEntryStatsOnce(env.VITE_GAS_ENTRY_WEBHOOK_URL);

	return {
		define: {
			__BUILD_DATE__: JSON.stringify(buildDate),
			__ENTRY_STATS__: JSON.stringify(entryStats)
		},
		plugins: [sveltekit()],
		build: {
			rollupOptions: {
				output: {
					manualChunks: {
						// 大きなライブラリを分割
						'vendor': ['svelte']
					}
				}
			}
		}
	};
});
