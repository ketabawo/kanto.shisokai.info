<script lang="ts">
  import { partItems } from '$lib/data/parts';

  const openItems = partItems.filter((item) => item.status === 'open');
  const closedItems = partItems.filter((item) => item.status === 'closed');
</script>

<svelte:head>
  <title>主宰の放出品コーナー | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング</title>
  <meta name="description" content="始祖会関東主宰が使わなくなった部品を譲るコーナーです。対象は始祖会にご参加いただいたことがある方限定となります(中古部品のため状態の保証はいたしかねます)。">
  <link rel="canonical" href="https://kanto.shisokai.info/about/parts/">
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "主宰の放出品コーナー",
    "description": "始祖会関東主宰が使わなくなった部品を譲るコーナー",
    "url": "https://kanto.shisokai.info/about/parts/"
  })}</script>`}
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "始祖会TOP", "item": "https://kanto.shisokai.info/" },
      { "@type": "ListItem", "position": 2, "name": "主宰について", "item": "https://kanto.shisokai.info/about/" },
      { "@type": "ListItem", "position": 3, "name": "主宰の放出品コーナー", "item": "https://kanto.shisokai.info/about/parts/" }
    ]
  })}</script>`}
</svelte:head>

<section class="pageHero">
  <div class="container">
    <h1 class="pageTitle">主宰の放出品コーナー</h1>
    <p class="pageSubtitle">不要になった純正部品やカスタムパーツを希望者に再利用していただくコーナーです。<br>主宰がメンテやカスタムした後に掘り出し物が出てくるかもしれないので定期的にチェック！ｗ</p>
  </div>
</section>

<section class="section">
  <div class="container">
    {#if openItems.length === 0 && closedItems.length === 0}
      <p class="emptyMessage">現在、放出品はありません。</p>
    {/if}

    {#if openItems.length > 0}
      {#if closedItems.length > 0}
        <h2 class="groupHeading">募集中</h2>
      {/if}
      <ul class="itemList">
        {#each openItems as item (item.id)}
          <li class="itemRow">
            <a href="/about/parts/{item.id}/" class="itemLink">
              <span class="itemStatus itemStatus--open">募集中</span>
              <span class="itemBody">
                <span class="itemTitle">{item.title}</span>
                <span class="itemSummary">{item.summary}</span>
              </span>
              <span class="material-icons itemArrow">chevron_right</span>
            </a>
          </li>
        {/each}
      </ul>
    {/if}

    {#if closedItems.length > 0}
      <h2 class="groupHeading">終了</h2>
      <ul class="itemList">
        {#each closedItems as item (item.id)}
          <li class="itemRow">
            <a href="/about/parts/{item.id}/" class="itemLink">
              <span class="itemStatus itemStatus--closed">終了</span>
              <span class="itemBody">
                <span class="itemTitle">{item.title}</span>
                <span class="itemSummary">{item.summary}</span>
              </span>
              <span class="material-icons itemArrow">chevron_right</span>
            </a>
          </li>
        {/each}
      </ul>
    {/if}

    <div class="backLinkContainer">
      <a href="/about/" class="backLink">
        <span class="material-icons">arrow_back</span>
        主宰についてに戻る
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

  .emptyMessage {
    text-align: center;
    color: #666;
    padding: 40px 0;
  }

  .groupHeading {
    font-size: 1.1rem;
    font-weight: bold;
    color: #333;
    margin: 32px 0 16px;
  }

  .groupHeading:first-of-type {
    margin-top: 0;
  }

  .itemList {
    list-style: none;
    margin: 0;
    padding: 0;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    overflow: hidden;
  }

  .itemRow + .itemRow {
    border-top: 1px solid #e8e8e8;
  }

  .itemLink {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px 24px;
    color: inherit;
    text-decoration: none;
    transition: background-color 0.2s ease;
  }

  .itemLink:hover {
    background-color: #fafafa;
  }

  .itemStatus {
    flex-shrink: 0;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: bold;
    color: #fff;
  }

  .itemStatus--open {
    background: #eb1000;
  }

  .itemStatus--closed {
    background: #888;
  }

  .itemBody {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .itemTitle {
    font-weight: bold;
    color: #333;
  }

  .itemSummary {
    font-size: 0.85rem;
    color: #666;
    line-height: 1.6;
  }

  .itemArrow {
    flex-shrink: 0;
    color: #bbb;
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

    .itemLink {
      padding: 16px;
      gap: 12px;
    }

    .itemStatus {
      font-size: 0.7rem;
      padding: 3px 10px;
    }
  }
</style>
