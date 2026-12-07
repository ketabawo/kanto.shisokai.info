<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { events } from '$lib/data/events';
  import { getMembersForEvent, getNewVsReturningForEvent } from '$lib/data/members';
  import EventCharts from '$lib/components/EventCharts.svelte';
  import EventPageNav from '$lib/components/EventPageNav.svelte';

  // 集合写真のスライドショー
  const slideImages = [
    '/images/history/2026/detail-b.webp',
    '/images/history/2026/detail-b-2.webp',
    '/images/history/2026/detail-b-3.webp',
    '/images/history/2026/detail-b-4.webp',
    '/images/history/2026/detail-b-5.webp',
    '/images/history/2026/detail-b-6.webp',
  ];
  let slideIndex = 0;
  let slideTimer: ReturnType<typeof setInterval>;

  function goToSlide(i: number) {
    slideIndex = (i + slideImages.length) % slideImages.length;
  }
  function nextSlide() {
    goToSlide(slideIndex + 1);
  }
  function prevSlide() {
    goToSlide(slideIndex - 1);
  }

  onMount(() => {
    slideTimer = setInterval(nextSlide, 4000);
  });
  onDestroy(() => {
    clearInterval(slideTimer);
  });

  const event = events.find(e => e.id === '7th')!;
  const members = getMembersForEvent('7');
  const { newCount, returningCount } = getNewVsReturningForEvent('7');
  const rxMembers = members.filter(m => m.type === 'GPZ1000RX');
  const zxMembers = members.filter(m => m.type === 'ZX-10');

  // 写真が用意済みのUID → 拡張子 のマップ
  const photoMap: Record<number, string> = {
    1: 'webp', 2: 'webp', 3: 'webp', 4: 'webp', 5: 'webp', 7: 'webp',
    16: 'webp', 22: 'webp', 24: 'webp', 29: 'webp', 32: 'webp', 34: 'webp',
    36: 'webp', 39: 'webp', 45: 'webp', 49: 'webp', 56: 'webp', 57: 'webp',
    61: 'webp', 62: 'webp', 63: 'webp', 64: 'webp', 65: 'webp', 66: 'webp', 67: 'webp',
  };
  // 例外的に「売却中」バッジを出す車両（TUNOさん）。クリックでツールチップ開閉
  const FOR_SALE_UID = 34;
  let forSaleTooltipOpen = false;

  // 同行者など、ユニークライダー集計外の「その他」枠（直書き）
  const otherMembers: { displayName: string; url: string | null; pref: string }[] = [
    { displayName: '息子氏', url: null, pref: '東京都' },
    { displayName: 'matsuxb', url: 'https://www.instagram.com/matsuxb/', pref: '神奈川県' },
    { displayName: '息子氏友人', url: null, pref: '東京都' },
  ];

  // 現時点で参加4回の方々（次回参加で5回目達成候補）。この回時点のスナップショットなので直書き
  const fourTimeMembers: { displayName: string; url: string }[] = [
    { displayName: 'nee_253yazz', url: 'https://www.instagram.com/nee_253yazz/' },
    { displayName: 'sc30nabe', url: 'https://www.instagram.com/sc30nabe/' },
    { displayName: 'oyaji_monstr', url: 'https://www.instagram.com/oyaji_monstr/' },
    { displayName: 'tamyyjanuary', url: 'https://www.instagram.com/tamyyjanuary/' },
    { displayName: 'TUNO33690203', url: 'https://x.com/TUNO33690203' },
    { displayName: 'kakikukezx10', url: 'https://www.instagram.com/kakikukezx10/' },
  ];
</script>

<svelte:head>
  <title>{event.name} | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング</title>
  <meta name="description" content="{event.date}、{event.location}で開催した{event.name}の参加者一覧・参加車両（GPZ1000RX・ZX-10）・当日の様子をご紹介。始祖会は春と秋に開催するオーナーズミーティングです。">
  <link rel="canonical" href="https://kanto.shisokai.info/history/7th/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://kanto.shisokai.info/history/7th/">
  <meta property="og:title" content="{event.name} | 始祖会">
  <meta property="og:description" content="{event.date}、{event.location}で開催した{event.name}の参加者一覧・参加車両（GPZ1000RX・ZX-10）・当日の様子をご紹介。始祖会は春と秋に開催するオーナーズミーティングです。">
  <meta property="og:image" content="https://kanto.shisokai.info/images/OGP.png">
  <meta property="og:site_name" content="始祖会 Kanto Owners Meeting">
  <meta property="og:locale" content="ja_JP">
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "始祖会TOP", "item": "https://kanto.shisokai.info/" },
      { "@type": "ListItem", "position": 2, "name": "開催履歴", "item": "https://kanto.shisokai.info/history/" },
      { "@type": "ListItem", "position": 3, "name": event.name, "item": "https://kanto.shisokai.info/history/7th/" }
    ]
  })}</script>`}
</svelte:head>

<section class="pageHero">
  <div class="container">
    <p class="eventLabel">7TH</p>
    <h1 class="pageTitle">{event.name}</h1>
    <div class="eventMetas">
      <span class="material-icons">calendar_today</span>
      <span>{event.date}</span>
      <span class="separator">|</span>
      <span class="material-icons">location_on</span>
      <span><a href="https://riberty.re-one.net/" target="_blank" rel="noopener noreferrer" class="locationLink">{event.location}</a></span>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="eventImageArea">
      {#each slideImages as src, i}
        <img
          {src}
          alt="{event.name} 集合写真 {i + 1}"
          width="1600"
          height="1200"
          fetchpriority={i === 0 ? 'high' : 'low'}
          loading={i === 0 ? 'eager' : 'lazy'}
          class="slideImg"
          class:active={i === slideIndex}
        >
      {/each}
      <button type="button" class="slideNav slideNavPrev" on:click={prevSlide} aria-label="前の写真">
        <span class="material-icons">chevron_left</span>
      </button>
      <button type="button" class="slideNav slideNavNext" on:click={nextSlide} aria-label="次の写真">
        <span class="material-icons">chevron_right</span>
      </button>
      <div class="slideDots">
        {#each slideImages as _, i}
          <button type="button" class="slideDot" class:active={i === slideIndex} on:click={() => goToSlide(i)} aria-label="写真{i + 1}枚目を表示"></button>
        {/each}
      </div>
    </div>

    <div class="recapCard">
      <p class="recapHeading"><span class="material-icons">edit_note</span>開催レポート</p>
      <p class="recapText">週前半の天気予報だとちょっと微妙でしたが、晴れ男が多かったのか晴天に恵まれ無事開催できました。<br>
      今回もカワサキバイクマガジンさまの取材も入り（2027年2月1日発売号に掲載予定、参加者購入必達でｗ）、さらには初参加者が7名と主宰冥利に尽きる回となりました。<br>
      茨城からの初参加に加え、なにげに皆勤参加＋最西参加という名を欲しいままにしてたSさんから最西参加タイトルを奪う猛者の初参加も特筆でしょうか。</p>
      <p class="recapText">会場提供いただいた、リバティさま、そして参加いただいた皆様、ありがとうございました！<br>
      次回は2027年5月2日（日）に決定しました！</p>
    </div>

    <div class="milestoneBox">
      <p class="milestoneTitle"><span class="material-icons">emoji_events</span>次回参加で5回目達成のチャンス！</p>
      <p class="milestoneDesc">現時点で参加4回の方々。次回ご参加いただくと5回目達成でWAKO'S FUEL-1プレゼント対象です！</p>
      <ul class="milestoneList">
        {#each fourTimeMembers as m}
          <li><a href={m.url} target="_blank" rel="noopener noreferrer">{m.displayName}</a></li>
        {/each}
      </ul>
    </div>

    <div class="membersSection">
      <h2 class="sectionTitle">参加車両一覧 <span class="count">敬称略</span></h2>

      <div class="memberGroup">
        <h3 class="groupTitle">GPZ1000RX <span class="groupCount">{rxMembers.length}台</span></h3>
        <ul class="memberList">
          {#each rxMembers as member}
            <li class="memberItem">
              <div class="memberPhoto">
                {#if member.isNew}<span class="newBadge">NEW</span>{/if}
                {#if photoMap[member.uid]}
                  <img src="/images/history/7th/members/{member.uid}.{photoMap[member.uid]}" alt={member.displayName} width="400" height="300">
                {:else}
                  <div class="noPhoto">
                    <span class="material-icons">photo_camera</span>
                  </div>
                {/if}
              </div>
              <div class="memberInfo">
                {#if member.url}
                  <a href={member.url} target="_blank" rel="noopener noreferrer" class="memberLink">{member.displayName}</a>
                {:else}
                  <span class="memberName">{member.displayName}</span>
                {/if}
                <span class="memberPref">{member.pref}</span>
              </div>
            </li>
          {/each}
        </ul>
      </div>

      <div class="memberGroup">
        <h3 class="groupTitle">ZX-10 <span class="groupCount">{zxMembers.length}台</span></h3>
        <ul class="memberList">
          {#each zxMembers as member}
            <li class="memberItem">
              <div class="memberPhoto">
                {#if member.isNew}<span class="newBadge">NEW</span>{/if}
                {#if member.uid === FOR_SALE_UID}
                  <button type="button" class="forSaleBadge" on:click={() => forSaleTooltipOpen = !forSaleTooltipOpen}>FOR SALE</button>
                  {#if forSaleTooltipOpen}
                    <div class="forSaleTooltip">50万で売り出し中！興味ある方はお繋ぎします。</div>
                  {/if}
                {/if}
                {#if photoMap[member.uid]}
                  <img src="/images/history/7th/members/{member.uid}.{photoMap[member.uid]}" alt={member.displayName} width="400" height="300">
                {:else}
                  <div class="noPhoto">
                    <span class="material-icons">photo_camera</span>
                  </div>
                {/if}
              </div>
              <div class="memberInfo">
                {#if member.url}
                  <a href={member.url} target="_blank" rel="noopener noreferrer" class="memberLink">{member.displayName}</a>
                {:else}
                  <span class="memberName">{member.displayName}</span>
                {/if}
                <span class="memberPref">{member.pref}</span>
              </div>
            </li>
          {/each}
        </ul>
      </div>

      {#if otherMembers.length > 0}
        <div class="memberGroup">
          <h3 class="groupTitle">その他 <span class="groupCount">{otherMembers.length}台</span></h3>
          <ul class="memberList">
            {#each otherMembers as om, i}
              <li class="memberItem">
                <div class="memberPhoto">
                  <img src="/images/history/7th/members/other-{i + 1}.webp" alt={om.displayName} width="400" height="300">
                </div>
                <div class="memberInfo">
                  {#if om.url}
                    <a href={om.url} target="_blank" rel="noopener noreferrer" class="memberLink">{om.displayName}</a>
                  {:else}
                    <span class="memberName">{om.displayName}</span>
                  {/if}
                  <span class="memberPref">{om.pref}</span>
                </div>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </div>

    <EventCharts {members} {newCount} {returningCount} />

    <EventPageNav currentId="7th" />
  </div>
</section>

<style>
  .pageHero {
    background: linear-gradient(135deg, rgba(235, 16, 0, 0.88) 0%, rgba(192, 0, 0, 0.92) 100%), url('/images/hero-bg0.webp') center/cover no-repeat;
    color: #fff;
    padding: 60px 0;
    text-align: center;
  }

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .eventLabel {
    font-size: 0.85rem;
    font-weight: bold;
    letter-spacing: 0.2em;
    font-family: Arial, sans-serif;
    margin: 0 0 8px 0;
    opacity: 0.8;
  }

  .pageTitle {
    font-size: 1.8rem;
    font-weight: bold;
    margin: 0 0 16px 0;
    line-height: 1.3;
  }

  .eventMetas {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 0.95rem;
    flex-wrap: wrap;
  }

  .eventMetas .material-icons {
    font-size: 1rem;
  }

  .separator {
    opacity: 0.5;
  }

  .locationLink {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .locationLink:hover {
    opacity: 0.8;
  }

  .section {
    padding: 60px 0;
    background-color: #f9f9f9;
  }

  .recapCard {
    max-width: 800px;
    margin: 0 auto 50px;
    background: #fff;
    border: 1px solid #eee;
    border-top: 4px solid #eb1000;
    border-radius: 10px;
    padding: 28px 32px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
  }

  .recapHeading {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 16px 0;
    font-size: 1.1rem;
    font-weight: bold;
    color: #c00000;
  }

  .recapHeading .material-icons {
    font-size: 1.3rem;
  }

  .recapText {
    margin: 0 0 16px 0;
    line-height: 1.9;
    color: #444;
    font-size: 0.95rem;
  }

  .recapText:last-child {
    margin-bottom: 0;
  }

  .eventImageArea {
    position: relative;
    max-width: 800px;
    margin: 0 auto 50px;
    aspect-ratio: 3 / 2;
    background: #e0e0e0;
    border-radius: 10px;
    overflow: hidden;
  }

  .eventImageArea img.slideImg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: opacity 0.5s ease;
    pointer-events: none;
  }

  .eventImageArea img.slideImg.active {
    opacity: 1;
    pointer-events: auto;
  }

  .slideNav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.4);
    color: #fff;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    transition: background 0.2s ease;
  }

  .slideNav:hover {
    background: rgba(0, 0, 0, 0.65);
  }

  .slideNavPrev {
    left: 10px;
  }

  .slideNavNext {
    right: 10px;
  }

  .slideDots {
    position: absolute;
    bottom: 12px;
    left: 0;
    right: 0;
    z-index: 2;
    display: flex;
    justify-content: center;
    gap: 8px;
  }

  .slideDot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.5);
    cursor: pointer;
    padding: 0;
    transition: background 0.2s ease, transform 0.2s ease;
  }

  .slideDot.active {
    background: #fff;
    transform: scale(1.2);
  }

  .membersSection {
    max-width: 800px;
    margin: 0 auto;
  }

  .sectionTitle {
    font-size: 1.4rem;
    font-weight: bold;
    color: #333;
    margin: 0 0 30px 0;
    padding-bottom: 12px;
    border-bottom: 3px solid #eb1000;
  }

  .count {
    font-size: 1rem;
    color: #666;
    font-weight: normal;
  }

  .memberGroup {
    margin-bottom: 40px;
  }

  .groupTitle {
    font-size: 1.1rem;
    font-weight: bold;
    color: #c00000;
    margin: 0 0 16px 0;
  }

  .groupCount {
    font-size: 0.9rem;
    color: #666666;
    font-weight: normal;
  }

  .memberList {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 12px;
  }

  .memberItem {
    display: flex;
    flex-direction: column;
    background: #fff;
    border-radius: 8px;
    border: 1px solid #e0e0e0;
    overflow: hidden;
    font-size: 0.9rem;
  }

  .memberPhoto {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 3;
    background: #efefef;
    overflow: hidden;
  }

  .newBadge {
    position: absolute;
    top: 6px;
    right: 6px;
    z-index: 1;
    background: #eb1000;
    color: #fff;
    font-size: 0.65rem;
    font-weight: bold;
    letter-spacing: 0.05em;
    padding: 2px 7px;
    border-radius: 10px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
  }

  .forSaleBadge {
    position: absolute;
    top: 6px;
    left: 6px;
    z-index: 2;
    background: #f57c00;
    color: #fff;
    font-size: 0.65rem;
    font-weight: bold;
    letter-spacing: 0.05em;
    padding: 2px 7px;
    border-radius: 10px;
    border: none;
    cursor: pointer;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
  }

  .forSaleBadge:hover {
    background: #e65100;
  }

  .forSaleTooltip {
    position: absolute;
    top: 30px;
    left: 6px;
    right: 6px;
    z-index: 3;
    background: #fff;
    color: #333;
    font-size: 0.75rem;
    line-height: 1.6;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid #f57c00;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  }

  .memberPhoto img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .noPhoto {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #595959;
  }

  .noPhoto .material-icons {
    font-size: 2rem;
  }

  .memberInfo {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
  }

  .memberLink {
    color: #0969da;
    text-decoration: none;
    font-weight: 500;
    word-break: break-all;
  }

  .memberLink:hover {
    text-decoration: underline;
  }

  .memberName {
    color: #333;
    font-weight: 500;
    word-break: break-all;
  }

  .memberPref {
    font-size: 0.75rem;
    color: #666666;
    white-space: nowrap;
    flex-shrink: 0;
    margin-left: 8px;
  }


  .milestoneBox {
    max-width: 800px;
    margin: 0 auto 50px;
    padding: 24px 28px;
    background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%);
    border: 2px solid #ffb300;
    border-radius: 12px;
  }

  .milestoneTitle {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1.15rem;
    font-weight: bold;
    color: #7a5600;
    margin: 0 0 8px 0;
  }

  .milestoneTitle .material-icons {
    color: #f9a825;
  }

  .milestoneDesc {
    margin: 0 0 16px 0;
    color: #5d4a00;
    font-size: 0.9rem;
    line-height: 1.7;
  }

  .milestoneList {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .milestoneList a {
    display: inline-block;
    padding: 6px 14px;
    background: #fff;
    border: 1px solid #ffb300;
    border-radius: 20px;
    color: #7a5600;
    font-weight: 500;
    font-size: 0.85rem;
    text-decoration: none;
  }

  .milestoneList a:hover {
    background: #fff3cd;
  }

  @media (max-width: 767px) {
    .pageTitle {
      font-size: 1.4rem;
    }

    .memberList {
      grid-template-columns: 1fr 1fr;
    }

    .recapCard {
      padding: 20px 20px;
    }
  }
</style>
