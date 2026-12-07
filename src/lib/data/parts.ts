export type PartItem = {
  id: string;
  status: 'open' | 'closed';
  startDate: string;
  title: string;
  summary: string;
  photos?: { src: string; alt: string }[];
  details: { label: string; value: string }[];
  note?: string;
  disclaimer?: string;
};

// 新しい放出品が出たら配列に追加し、/about/parts/<id>/ ページも作成する
// 終了したら該当アイテムの status を 'closed' に(そのページは自動でnoindexになる)
export const partItems: PartItem[] = [
  {
    id: 'item-1',
    status: 'open',
    startDate: '2026-11-25',
    title: 'ACTIVE キャリパーサポート ブラック（40mmピッチ&STDローター径用）',
    summary: 'D型フォーク（ローター径320mm）でBremboやNissin等40mmピッチのキャリパーを装着するための必需品です。',
    photos: [
      { src: '/images/parts-caliper-support-1.webp', alt: 'ACTIVE キャリパーサポート 正面' },
      { src: '/images/parts-caliper-support-2.webp', alt: 'ACTIVE キャリパーサポート 側面' }
    ],
    details: [
      { label: '品番', value: '1477002B（<a href="https://www.acv.co.jp/brand_product_detail.php?brandcode=1&hincode=1477002B&hinheadcode=1129" target="_blank" rel="noopener noreferrer">メーカー製品ページ</a>）' },
      { label: '適合車種', value: 'ZZR1100D（\'93〜\'01）用' },
      { label: '状態', value: '中古、使用には問題ありません' },
      { label: '付属品', value: '本体のみ。取り付け用ボルト・ワッシャー類は付属しません' },
      { label: '譲渡条件', value: '無料でお譲りします（発送の場合は送料のみご負担ください）' }
    ],
    note: 'D型フォーク（ローター径320mm）で、BremboやNissinといった40mmピッチのキャリパーを装着するには必需品です。<br>自分のマシンでは出番が無くなったので、必要な方に使ってもらえればと思います。',
    disclaimer: '中古部品のため、状態の保証はいたしかねます。メーカー公表の適合表は車種によってローター径等が異なり実際には適合しない場合があるため、ここでは実使用で適合を確認できたZZR1100Dのみ記載しています。取り付け・使用は受け取られた方ご自身の責任で判断・実施してください。'
  },
  {
    id: 'item-2',
    status: 'open',
    startDate: '2026-11-26',
    title: 'ZX-10 スターターモーター（純正中古）',
    summary: '約25,000km使用、取り外し時点では不具合なく正常に動作していたスターターモーターです。予防整備での交換に伴う出品です。',
    photos: [
      { src: '/images/parts-starter-motor-1.webp', alt: 'ZX-10 スターターモーター 全体(端子側)' },
      { src: '/images/parts-starter-motor-2.webp', alt: 'ZX-10 スターターモーター 正面(スプライン軸)' },
      { src: '/images/parts-starter-motor-3.webp', alt: 'ZX-10 スターターモーター 全体(ギア側)' }
    ],
    details: [
      { label: '品番', value: '21163-1212（EU仕様・D型共通）。US仕様は21163-1126だが、現在は統合され共通品番扱いになっている模様' },
      { label: '適合車種', value: 'ZX-10(EU仕様)。D型も同一品番' },
      { label: '使用距離', value: '約25,000km(おそらく当時物)' },
      { label: '状態', value: '中古、取り外し時点では不具合なく正常に動作していました(予防整備での交換)' },
      { label: '譲渡条件', value: '無料でお譲りします（発送の場合は送料のみご負担ください）' }
    ],
    note: '約25,000km使用のスターターモーターです。取り外し時に不具合は無く、予防整備として交換したものです。<br>自分のマシンでは出番が無くなったので、必要な方に使ってもらえればと思います。',
    disclaimer: '中古部品のため、状態の保証はいたしかねます。取り外し後の通電・動作確認までは行っておりませんので、受け取り後にご自身でご確認ください。取り付け・使用は受け取られた方ご自身の責任で判断・実施してください。'
  },
  {
    id: 'item-3',
    status: 'open',
    startDate: '2026-11-26',
    title: 'ZX-10 イグナイター(純正中古)',
    summary: '約10,800km使用、ウオタニSP-II化に伴い取り外した純正イグナイターです。不具合は無く、予防整備・廃盤対策での交換です。',
    details: [
      { label: '品番', value: '21119-1243(廃盤部品、USモデルと共通)' },
      { label: '適合車種', value: 'ZX-10' },
      { label: '使用距離', value: '約10,800km(2021年7月にウオタニSP-II化に伴い取り外し、以降未使用)' },
      { label: '状態', value: '中古、取り外し時点では不具合なく正常に動作していました(予防整備・廃盤対策での交換)' },
      { label: '譲渡条件', value: '無料でお譲りします(発送の場合は送料のみご負担ください)' }
    ],
    note: '純正イグナイターです。ウオタニSP-II(イグニッションコイル&イグナイター)への交換に伴い取り外しました。廃盤部品のため、ノーマル系統を維持したい方には貴重かと思います。<br>自分のマシンでは出番が無くなったので、必要な方に使ってもらえればと思います。',
    disclaimer: '中古部品のため、状態の保証はいたしかねます。取り外し後長期間保管していたもので、通電・動作確認までは行っておりませんので、受け取り後にご自身でご確認ください。取り付け・使用は受け取られた方ご自身の責任で判断・実施してください。'
  },
  {
    id: 'item-4',
    status: 'open',
    startDate: '2026-12-01',
    title: 'ZZR1100C/ZX-10 LEDテールランプユニット(社外品・要修理)',
    summary: '「From Neighbor」さんで購入したLEDテールランプユニットの予備品です。LEDが一部点灯しないため要修理ですが、購入元ショップで修理対応可能とのことです。',
    photos: [
      { src: '/images/parts-led-tail-unit-1.webp', alt: 'ZZR1100C/ZX-10 LEDテールランプユニット 正面' },
      { src: '/images/parts-led-tail-unit-2.webp', alt: 'ZZR1100C/ZX-10 LEDテールランプユニット 背面(ホットメルト固定面)' },
      { src: '/images/parts-led-tail-unit-3.webp', alt: 'ZZR1100C/ZX-10 LEDテールランプユニット 側面・バルブソケット' }
    ],
    details: [
      { label: '品番', value: '社外品(純正品番なし、「From Neighbor」さんのオリジナル製作品。<a href="https://fromneighbor.xxxxxxxx.jp/zzr1100c.html" target="_blank" rel="noopener noreferrer">製品ページ</a>)' },
      { label: '適合車種', value: 'ZZR1100C/ZX-10' },
      { label: '状態', value: 'LEDが一部点灯しません(要修理)。購入元のショップで修理対応可能とのことです' },
      { label: '使用状況', value: 'こちらは予備としてキープしていましたが、不要なので放出します' },
      { label: '譲渡条件', value: '無料でお譲りします(発送の場合は送料のみご負担ください)' },
      { label: '参考', value: '同ユニットの球切れ修理について<a href="https://zx10.ketabawo.asia/2022/05/09/%e3%83%97%e3%83%81%e6%95%b4%e5%82%99-20220509/" target="_blank" rel="noopener noreferrer">こちらの記事</a>にまとめています(40個中3個球切れ、送料別途で修理費1,000円の実績あり)' }
    ],
    note: '以前「From Neighbor」さんで購入したZZR1100C/ZX-10用の社外LEDテールランプユニットです。こちらは予備としてキープしていましたが、不要なので放出します。<br>LEDが一部点灯しない状態のため、要修理品としての出品です(購入元のショップで修理対応していただけるとのことです)。',
    disclaimer: '中古の社外パーツのため、状態の保証はいたしかねます。現状LEDの一部が点灯しないため、使用には修理が必要です。修理対応や費用については、受け取られた方ご自身で購入元ショップ等にご確認・ご依頼ください。取り付け・使用は受け取られた方ご自身の責任で判断・実施してください。'
  },
  {
    id: 'item-5',
    status: 'open',
    startDate: '2026-12-04',
    title: 'PMC ドライブスプロケットスペーサー(GPZ系 スプライン12T 厚さ2mm)',
    summary: 'PMC製のドライブスプロケットスペーサーです。ホイールやチェーンコンバートの際のチェーンライン調整にお使いください。',
    photos: [
      { src: '/images/parts-sprocket-spacer-1.webp', alt: 'PMC ドライブスプロケットスペーサー 本体(パッケージ裏面の台紙越し)' },
      { src: '/images/parts-sprocket-spacer-2.webp', alt: 'PMC ドライブスプロケットスペーサー パッケージラベル(品番87-0011)' }
    ],
    details: [
      { label: '品番', value: 'PMC 87-0011(JAN 4589641302354)' },
      { label: '仕様', value: 'GPZ系 スプライン12T 厚さ2mm(パッケージ表記のとおり)' },
      { label: '状態', value: '未開封' },
      { label: '譲渡条件', value: '無料でお譲りします(発送の場合は送料のみご負担ください)' }
    ],
    note: 'PMC製のドライブスプロケットスペーサーです。ホイールやチェーンコンバートの際のチェーンライン調整にお使いください。<br>自分のマシンでは出番が無くなったので、必要な方に使ってもらえればと思います。',
    disclaimer: '適合はパッケージ表記(GPZ系・スプライン12T・厚さ2mm)のみに基づくもので、個別の車種での適合確認は行っておりません。ご自身のマシンに適合するかは、受け取り前に必ずご確認ください。取り付け・使用は受け取られた方ご自身の責任で判断・実施してください。'
  }
];
