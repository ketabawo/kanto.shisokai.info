// 参加表明フォームの記録先タブ名。開催回が変わったらここだけ更新する。
// vite.config.ts（ビルド時の台数集計）と +page.svelte（送信時の記録先指定）の両方から参照される。
export const GAS_ENTRY_SHEET_NAME = '第8回';

// 参加台数の目標値。開催回が変わったら合わせて更新する
export const ENTRY_TARGET_COUNT = 30;
