<script lang="ts">
  import { onMount } from 'svelte';

  // 静的HTMLの生ソースにメールアドレスをそのまま残さないため、
  // クライアント側で分割した文字列から組み立てる(簡易的なBOT対策)
  let emailAddress = '';

  onMount(() => {
    const user = 'info';
    const domain = 'shisokai.info';
    emailAddress = `${user}@${domain}`;
  });
</script>

<svelte:head>
  <title>プライバシーポリシー | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング</title>
  <meta name="description" content="始祖会関東公式サイトにおける個人情報の取り扱いについて説明します。参加申し込みフォームで取得する情報と利用目的、EmailJS・Google reCAPTCHA・Google Analyticsなど外部サービスの利用状況についてご確認いただけます。">
  <link rel="canonical" href="https://kanto.shisokai.info/privacy/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://kanto.shisokai.info/privacy/">
  <meta property="og:title" content="プライバシーポリシー | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング">
  <meta property="og:description" content="始祖会関東公式サイトにおける個人情報の取り扱いについて説明します。参加申し込みフォームで取得する情報と利用目的、EmailJS・Google reCAPTCHA・Google Analyticsなど外部サービスの利用状況についてご確認いただけます。">
  <meta property="og:image" content="https://kanto.shisokai.info/images/OGP.png">
  <meta property="og:site_name" content="始祖会 Kanto Owners Meeting">
  <meta property="og:locale" content="ja_JP">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="プライバシーポリシー | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング">
  <meta name="twitter:description" content="始祖会関東公式サイトにおける個人情報の取り扱いについて説明します。参加申し込みフォームで取得する情報と利用目的、EmailJS・Google reCAPTCHA・Google Analyticsなど外部サービスの利用状況についてご確認いただけます。">
  <meta name="twitter:image" content="https://kanto.shisokai.info/images/OGP.png">
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "プライバシーポリシー",
    "description": "始祖会関東公式サイトにおける個人情報の取り扱いについて",
    "url": "https://kanto.shisokai.info/privacy/"
  })}</script>`}
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "始祖会TOP", "item": "https://kanto.shisokai.info/" },
      { "@type": "ListItem", "position": 2, "name": "プライバシーポリシー", "item": "https://kanto.shisokai.info/privacy/" }
    ]
  })}</script>`}
</svelte:head>

<section class="pageHero">
  <div class="container">
    <h1 class="pageTitle">プライバシーポリシー</h1>
    <p class="pageSubtitle">始祖会関東における個人情報の取り扱いについて</p>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="policyContent">
      <p class="policyIntro">
        始祖会 Kanto Owners Meeting（以下「始祖会関東」といいます）は、個人が運営するGPZ1000RX・ZX-10オーナーズミーティングです。参加申し込み等でお預かりする個人情報の取り扱いについて、以下のとおり定めます。
      </p>

      <h2 class="policyHeading">1. 取得する情報</h2>
      <p>参加申し込みフォームでは、以下の情報を取得します。</p>
      <ul class="policyList">
        <li>申込日時</li>
        <li>氏名</li>
        <li>ハンドルネーム（Instagramアカウント名等）</li>
        <li>メールアドレス</li>
        <li>車種（GPZ1000RX／ZX-10）</li>
        <li>都道府県</li>
        <li>参加確度</li>
        <li>同伴者数</li>
        <li>備考</li>
      </ul>

      <h2 class="policyHeading">2. 利用目的</h2>
      <p>お預かりした情報は、以下の目的の範囲内で利用します。</p>
      <ul class="policyList">
        <li>参加申し込みの受付・管理</li>
        <li>参加者への確認および必要な連絡</li>
        <li>参加人数・参加車両の把握</li>
        <li>過去の参加履歴の管理</li>
        <li>今後のイベント企画・運営改善の検討</li>
        <li>重複申し込みの確認</li>
      </ul>
      <p>
        将来的に運営の管理機能を拡張する可能性があります。また、将来的にイベント案内のメールを配信する可能性がありますが、<strong>現時点では定期的な案内メールの配信は行っておりません。</strong>配信を開始する場合は、改めて必要な同意取得の仕組みを整えたうえで実施します。
      </p>

      <h2 class="policyHeading">3. 外部サービスの利用</h2>
      <p>参加申し込みの処理にあたり、以下の外部サービスを利用しています。</p>
      <ul class="policyList">
        <li><strong>Google Apps Script／Googleスプレッドシート</strong>：フォームに入力された内容を記録し、参加者・参加台数の管理に利用しています。記録先のスプレッドシートは運営者本人のみがアクセスできる設定にしています。また、記録したデータは運営上の管理のため、別のスプレッドシートでも利用する場合があります。</li>
        <li><strong>EmailJS</strong>：フォームの送信内容を始祖会関東運営者のメールアドレスに通知するために利用しています。</li>
        <li><strong>Google reCAPTCHA</strong>：不正な自動送信を防止するために利用しています。</li>
      </ul>
      <p>これらのサービスの利用にあたっては、各サービスのプライバシーポリシーもあわせてご確認ください。</p>

      <h2 class="policyHeading">4. 第三者提供について</h2>
      <p>
        法令に基づく場合を除き、ご本人の同意なく個人情報を第三者に提供することはありません。
      </p>

      <h2 class="policyHeading">5. 個人情報の安全管理</h2>
      <p>
        個人情報の記録先であるスプレッドシートは、共有範囲を運営者本人のみに限定するなど、個人情報が外部に漏えいしないよう適切に管理します。
      </p>

      <h2 class="policyHeading">6. 保存期間</h2>
      <p>
        個人情報は、始祖会関東の運営が継続する期間中、利用目的に必要な範囲で保管します。運営を終了した場合や、保管の必要がなくなった場合は、適切な方法で削除します。
      </p>

      <h2 class="policyHeading">7. 開示・訂正・削除への対応</h2>
      <p>
        ご本人から、保有する個人情報の開示・訂正・削除のご依頼があった場合は、ご本人であることを確認のうえ、合理的な範囲で適切に対応します。ご依頼は下記「9. お問い合わせ」の方法でご連絡ください。
      </p>

      <h2 class="policyHeading">8. アクセス解析（Google Analytics）について</h2>
      <p>
        当サイトでは、サイトの利用状況を把握するためにGoogle Analytics 4を利用しています。Google Analytics 4はCookie等を利用してアクセス情報を収集しますが、この情報には個人を特定する情報は含まれません。収集されたデータはGoogleのプライバシーポリシーに基づいて管理されます。
      </p>
      <p>
        ブラウザの設定によりCookieを無効にすることで、これらの情報収集を拒否することができます。詳しくはご利用のブラウザの設定をご確認ください。
      </p>

      <h2 class="policyHeading">9. お問い合わせ</h2>
      <p>
        個人情報の取り扱いに関するお問い合わせは、<a href="/contact/">お問い合わせフォーム</a>、または下記メールアドレスよりご連絡ください。
      </p>
      <p>
        メールアドレス：{#if emailAddress}<a href="mailto:{emailAddress}">{emailAddress}</a>{:else}<span class="emailPlaceholder">(JavaScriptを有効にしてご覧ください)</span>{/if}
      </p>

      <h2 class="policyHeading">10. プライバシーポリシーの改定について</h2>
      <p>
        本ポリシーの内容は、法令の変更やサービス内容の変更等に伴い、予告なく改定することがあります。改定した場合は、本ページにて最新の内容を公開します。
      </p>

      <p class="policyDate">制定日：2026年10月22日</p>
    </div>

    <div class="backLinkContainer">
      <a href="/" class="backLink">
        <span class="material-icons">arrow_back</span>
        トップページに戻る
      </a>
    </div>
  </div>
</section>

<style>
  .pageHero {
    background: linear-gradient(135deg, rgba(235, 16, 0, 0.88) 0%, rgba(192, 0, 0, 0.92) 100%), url('/images/hero-bg0.webp') center/cover no-repeat;
    color: #fff;
    padding: 60px 0;
    text-align: center;
  }

  .pageTitle {
    font-size: 2.5rem;
    font-weight: bold;
    margin-bottom: 10px;
  }

  .pageSubtitle {
    font-size: 1.1rem;
    margin: 0;
  }

  .section {
    padding: 60px 0;
    background-color: #f9f9f9;
  }

  .container {
    max-width: 800px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .policyContent {
    background-color: #fff;
    border-radius: 8px;
    padding: 40px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }

  .policyIntro {
    margin-top: 0;
    line-height: 1.8;
    color: #333;
  }

  .policyHeading {
    font-size: 1.2rem;
    font-weight: bold;
    color: #333;
    margin: 32px 0 12px;
    padding-bottom: 8px;
    border-bottom: 2px solid #eb1000;
  }

  .policyContent p {
    line-height: 1.8;
    color: #444;
    margin: 0 0 12px;
  }

  .policyList {
    line-height: 1.8;
    color: #444;
    margin: 0 0 12px;
    padding-left: 1.5em;
  }

  .policyList li {
    margin-bottom: 4px;
  }

  .policyContent a {
    color: #b81c25;
    text-decoration: underline;
  }

  .policyContent a:hover {
    color: #8a1019;
  }

  .emailPlaceholder {
    color: #999;
    font-size: 0.9em;
  }

  .policyDate {
    margin-top: 32px;
    padding-top: 16px;
    border-top: 1px solid #e0e0e0;
    font-size: 0.85rem;
    color: #888;
  }

  .backLinkContainer {
    margin-top: 40px;
    text-align: center;
  }

  .backLink {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #333;
    text-decoration: none;
    font-weight: 500;
    padding: 10px 20px;
    border: 2px solid #333;
    border-radius: 5px;
    transition: all 0.3s ease;
  }

  .backLink:hover {
    background-color: #333;
    color: #fff;
    text-decoration: none;
  }

  .backLink .material-icons {
    font-size: 1.2rem;
  }

  @media (max-width: 767px) {
    .pageHero {
      padding: 40px 0;
    }

    .pageTitle {
      font-size: 2rem;
    }

    .section {
      padding: 40px 0;
    }

    .policyContent {
      padding: 24px 20px;
    }
  }
</style>
