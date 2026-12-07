# 次回開催情報のTOPページからの切り離し

## 背景

TOP(`/`)は`ENTRY_OPEN`時のみ「次回開催情報」セクション(イベント詳細テーブル・参加申込フォーム・参加台数カウンター・拡散キット)が表示される。モバイルユーザーが大半のため、募集中はTOPが非常に長くなる問題がある。また募集終了後はセクションごと非表示になり、そこに置いていたリンク(後援協力など)も一緒に見えなくなる。

## 方針

次回開催情報を`/history/8th/`に切り出す。このURLは「開催告知→募集→開催後」を通じて変わらず、開催後はそのまま1st〜7th同様の開催レポートページに書き換える(以降の回も同じサイクル)。

TOPは「始祖会とは何か」で完結させ、次回情報へのCTAリンクのみを置く。

## 変更範囲

### 1. `src/lib/data/events.ts`
- `8th`エントリを追加（id: '8th', name, date: '2027/05/02', location: 'ライダーズベースリバティ'、image/detailImageは未定のため省略）

### 2. `src/routes/history/8th/+page.svelte`（新規）
- `src/routes/+page.svelte`の以下を移植:
  - `#eventInfo`セクション全体（イベント詳細テーブル・参加条件・後援協力・申込ボタン・参加台数カウンター）
  - 「拡散にご協力ください」セクション
  - 対応するスクリプト: entryForm state一式、showEntryModal/showAlreadyEnteredModal、handleEntrySubmit、reCAPTCHA/EmailJS/GAS webhook連携、copyToClipboard、countdownText/updateCountdown、entryStats関連計算
  - 対応するCSS（モーダル・テーブル・カウンター・拡散キット関連）
- イベント固有の文言（イベント名・日時・条件文等）は7th開催時点の内容をベースに、確定している情報(2027/5/2(日) 9:00-11:00、会場は同じリバティ)のみ更新。未確定部分(後援協力リスト等)はそのまま残し、公開前に主宰が手動更新する前提とする。
- `ENTRY_OPEN`判定はこのページに持たせる（募集前は「準備中」表示、募集中はフォーム表示）。

### 3. `src/routes/+page.svelte`
- `#eventInfo`〜拡散キットの丸ごとのブロックを削除。
- ヒーローのCTAボタンを「次回開催情報」として常時`/history/8th/`へのリンクに変更（ENTRY_OPEN分岐は不要、日程確定後は常にリンク先に情報がある）。
- `countdownText`表示をヒーローから削除（カウントダウンは申込の話なので新ページ側に属する）。
- entry関連のstate・関数（フォーム、モーダル、GAS送信など）を削除。
- FAQ内の「ページ内の「参加する」ボタンから」の文言を、新ページへの案内に更新。
- 写真募集モーダル（showModal/closeModal/showPhotoModal）は無関係なので残す。

### 4. `src/routes/+layout.svelte`
- フローティング参加ボタンの表示条件 `$page.url.pathname === '/'` を `/history/8th/` に変更。
- `openEntryModal`カスタムイベントのdispatch先は変わらず、受け手を新ページ側に移す。

### 5. `src/routes/history/+page.svelte`
- 8thカードが「開催予定」であることが分かるよう、`cancelled`バッジと同様に`announced`的なバッジを追加するか検討（任意、必須ではない）。

## 非スコープ

- 汎用コンポーネント化（フォーム・モーダルの共通化）はしない。次回も90%近くは文言の手打ち修正が発生するため、現時点では重複コピーのままで良い（3回目の使い回しが発生した時点で再検討）。
- 8th開催情報の文言確定（後援協力・参加条件等の最終内容）は本タスクのスコープ外。構造の移植のみ行う。
