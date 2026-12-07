<script lang="ts">
  import { partItems } from '$lib/data/parts';
  import PartItemDetail from '$lib/PartItemDetail.svelte';

  const item = partItems.find((i) => i.id === 'item-4')!;
  const isOpen = item.status === 'open';
  const pageUrl = `https://kanto.shisokai.info/about/parts/${item.id}/`;

  const webPageJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: item.title,
    description: item.summary,
    url: pageUrl
  });

  const breadcrumbJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '始祖会TOP', item: 'https://kanto.shisokai.info/' },
      { '@type': 'ListItem', position: 2, name: '主宰について', item: 'https://kanto.shisokai.info/about/' },
      { '@type': 'ListItem', position: 3, name: '主宰の放出品コーナー', item: 'https://kanto.shisokai.info/about/parts/' },
      { '@type': 'ListItem', position: 4, name: item.title, item: pageUrl }
    ]
  });
</script>

<svelte:head>
  <title>{item.title} | 主宰の放出品コーナー | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング</title>
  <meta name="description" content="{item.summary} 対象は始祖会にご参加いただいたことがある方限定となります。">
  <meta name="robots" content={isOpen ? 'index,follow' : 'noindex'}>
  <link rel="canonical" href={pageUrl}>
  {@html `<script type="application/ld+json">${webPageJsonLd}</script>`}
  {@html `<script type="application/ld+json">${breadcrumbJsonLd}</script>`}
</svelte:head>

<section class="pageHero">
  <div class="container">
    <p class="pageEyebrow">主宰の放出品コーナー</p>
    <h1 class="pageTitle">{item.title}</h1>
    <p class="pageSubtitle">{item.summary}</p>
  </div>
</section>

<section class="section">
  <div class="container">
    <PartItemDetail {item} showTitle={false} />

    <div class="noticeBox">
      <span class="material-icons noticeIcon">info</span>
      <p>
        対象は<strong>始祖会にご参加いただいたことがある方</strong>限定とさせてください。<br>
        ※どうしても欲しいものがあるから参加して権利を得るも大歓迎です（謎）<br>
        ご希望の方は<a href="/contact/">お問い合わせフォーム</a>より、件名に「放出品について」とご記入のうえご連絡ください。
      </p>
    </div>

    <div class="backLinkContainer">
      <a href="/about/parts/" class="backLink">
        <span class="material-icons">arrow_back</span>
        放出品コーナーに戻る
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

  .pageEyebrow {
    font-size: 0.9rem;
    font-weight: bold;
    letter-spacing: 0.05em;
    margin: 0 0 8px;
    opacity: 0.85;
  }

  .pageTitle {
    font-size: 1.8rem;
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

  .noticeBox {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    background: #fff8e1;
    border: 1px solid #ffe082;
    border-radius: 8px;
    padding: 20px;
  }

  .noticeIcon {
    color: #f9a825;
    flex-shrink: 0;
  }

  .noticeBox p {
    margin: 0;
    line-height: 1.8;
    color: #444;
  }

  .noticeBox a {
    color: #b81c25;
    text-decoration: underline;
  }

  .noticeBox a:hover {
    color: #8a1019;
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
      font-size: 1.4rem;
    }

    .section {
      padding: 40px 0;
    }
  }
</style>
