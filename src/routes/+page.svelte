<script lang="ts">
  import { onMount } from 'svelte';
  import UserStatisticsChart from '$lib/UserStatisticsChart.svelte';

  // ビルド時に埋め込まれた日付
  const buildTime = __BUILD_DATE__;

  // 募集の受付状態（false = 募集終了、true = 受付中）。実際の申込受付は /history/8th/ 側で管理、ここはヒーロー文言の出し分けにのみ使う
  const ENTRY_OPEN = false;

  // トップのお知らせバナー表示フラグ（次回使う時にtrueにして.siteNoticeBar内の文言を書き換える）
  const SHOW_SITE_NOTICE = false;

  let showModal = false;

  // 静的HTMLの生ソースにメールアドレスをそのまま残さないため、
  // クライアント側で分割した文字列から組み立てる(簡易的なBOT対策)
  let emailAddress = '';

  // Hero image - ランダムに1枚を選択
  const heroSlides = [
    { image: '/images/hero-bg0.webp', imageSp: '/images/hero-bg0-sp.webp', photographer: 'konpei104405さん' },
    { image: '/images/hero-bg1.webp', imageSp: '/images/hero-bg1-sp.webp', photographer: 'konpei104405さん' },
    { image: '/images/hero-bg2.webp', imageSp: '/images/hero-bg2-sp.webp', photographer: 'konpei104405さん' }
  ];

  // ページロード時にランダムに1枚を選択
  const randomIndex = Math.floor(Math.random() * heroSlides.length);
  const selectedHeroImage = heroSlides[randomIndex];

  function scrollToFeatures() {
    const featuresSection = document.querySelector('.featuresGrid');
    if (featuresSection && featuresSection instanceof HTMLElement) {
      const headerHeight = 120; // ヘッダーの高さ + 20px
      const targetPosition = featuresSection.offsetTop - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  }

  function showPhotoModal() {
    showModal = true;
  }

  function closeModal() {
    showModal = false;
  }

  // スクロール位置を監視
  onMount(() => {
    const emailUser = 'info';
    const emailDomain = 'shisokai.info';
    emailAddress = `${emailUser}@${emailDomain}`;

    function handleScroll() {
      const freedomStyleElement = document.getElementById('freedom-style');
      if (freedomStyleElement) {
        // 「自由なスタイル」セクションが画面に入ったら表示
      }
    }

    // スクロールイベントにスロットリング追加
    let ticking = false;
    function scrollHandler() {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', scrollHandler, { passive: true });

    // 初期チェック（DOM読み込み完了後）
    setTimeout(handleScroll, 100);

    return () => {
      window.removeEventListener('scroll', scrollHandler);
    };
  });

</script>

<svelte:head>
  <link rel="preload" as="image" type="image/webp" href={selectedHeroImage.imageSp} media="(max-width: 767px)" fetchpriority="high">
  <link rel="preload" as="image" type="image/webp" href={selectedHeroImage.image} media="(min-width: 768px)" fetchpriority="high">
  <title>【公式】始祖会 Kanto Owners Meeting｜GPZ1000RX & ZX-10 @関東</title>
  <meta name="description" content="始祖会Kanto Owners Meetingは春と秋に関東圏（主に神奈川県）で開催されるGPZ1000RX（ZXT00A/鯨）とZX-10（ZXT00B/鯱）オーナーのための交流を主としたオフ会です。次回は2027年5月2日開催予定。もちろん関東圏外からの参加も大歓迎です。">
  <link rel="canonical" href="https://kanto.shisokai.info/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://kanto.shisokai.info/">
  <meta property="og:title" content="【公式】始祖会 Kanto Owners Meeting">
  <meta property="og:description" content="始祖会Kanto Owners Meetingは春と秋に関東圏（主に神奈川県）で開催されるGPZ1000RX（ZXT00A/鯨）とZX-10（ZXT00B/鯱）オーナーのための交流を主としたオフ会です。">
  <meta property="og:image" content="https://kanto.shisokai.info/images/OGP.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="始祖会 Kanto Owners Meeting">
  <meta property="og:locale" content="ja_JP">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="【公式】始祖会 Kanto Owners Meeting">
  <meta name="twitter:description" content="始祖会Kanto Owners Meetingは春と秋に関東圏（主に神奈川県）で開催されるGPZ1000RX（ZXT00A/鯨）とZX-10（ZXT00B/鯱）オーナーのための交流を主としたオフ会です。">
  <meta name="twitter:image" content="https://kanto.shisokai.info/images/OGP.png">
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://kanto.shisokai.info/#organization",
    "name": "始祖会関東",
    "url": "https://kanto.shisokai.info",
    "logo": "https://kanto.shisokai.info/images/logo.webp",
    "foundingDate": "2023-09-10",
    "description": "GPZ1000RX（ZXT00A/鯨）とZX-10（ZXT00B/鯱）オーナーのための交流を主としたオフ会",
    "sameAs": [
      "https://zx10.ketabawo.asia/",
      "https://www.instagram.com/zx10.ketabawo/"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Customer Support",
      "url": "https://kanto.shisokai.info/contact/"
    }
  })}</script>`}
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "始祖会 Kanto Owners Meeting",
    "url": "https://kanto.shisokai.info",
    "description": "GPZ1000RX・ZX-10オーナーズミーティング",
    "publisher": {
      "@id": "https://kanto.shisokai.info/#organization"
    },
    "inLanguage": "ja"
  })}</script>`}
</svelte:head>

{#if SHOW_SITE_NOTICE}
<div class="siteNoticeBar">
  <span class="material-icons">check_circle</span>
  <p>第7回（11/1）は天候も問題なさそうなので、予定通り開催いたします！ご参加予定の皆様、当日お気をつけてお越しください。</p>
</div>
{/if}

<section class="hero">
  <!-- Background image -->
  <div 
    class="hero-bg" 
    style="--hero-bg: url('{selectedHeroImage.image}'); --hero-bg-sp: url('{selectedHeroImage.imageSp}')"
  ></div>

  <div class="container" style="position: relative; z-index: 3;">
    <div class="heroContent">
      <h1><img src="/images/hero-title.webp" srcset="/images/hero-title-900.webp 900w, /images/hero-title.webp 1800w" sizes="(min-width: 768px) 600px, 555px" alt="Kanto Owners Meeting/関東オーナーズミーティング" class="heroTitleImage" width="1800" height="162" /></h1>
      <p class="heroSubtitle">for <strong title="zxt00a">GPZ1000RX</strong> & <strong title="zxt00b">ZX-10</strong></p>
      <p class="heroDescription">
        世に回遊している鯨と鯱を愛する孤高な主たちが邂逅を果たせる聖地
        {#if ENTRY_OPEN}<br><span class="heroCatchphrase">2027 Side-A 参加者募集中！</span>{:else}<br><span class="heroCatchphrase">次回は2027年5月2日（日）に決定しました！</span>{/if}
      </p>
      <div class="heroButtons heroButtonsCentered">
        <a class="btn btnPrimary" href="/history/8th/">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
          </svg>
          {ENTRY_OPEN ? '参加申し込みはこちら' : '次回開催情報'}
        </a>
        <button class="btn btnSecondary" on:click={scrollToFeatures}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z"/>
            <path d="M16.59 2.59L12 7.17 7.41 2.59 6 4l6 6 6-6z"/>
          </svg>
          もっと詳しく
        </button>
      </div>
    </div>
  </div>
  <div class="heroMetaInfo" style="z-index: 3;">
    <div class="buildTime">更新: {buildTime}</div>
  </div>
  
  <div class="photoCredit" style="z-index: 3;">
    撮影：{selectedHeroImage.photographer}
    <button 
      class="helpIconBtn" 
      on:click={showPhotoModal}
      aria-label="メインビジュアル募集について"
    >
      <span class="material-icons">help_center</span>
    </button>
  </div>
</section>

{#if showModal}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <div class="modalOverlay" on:click={closeModal} on:keydown={(e) => e.key === 'Escape' && closeModal()} role="dialog" aria-modal="true" tabindex="-1">
    <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <div class="modalContent" on:click|stopPropagation role="document">
      <div class="modalHeader">
        <h3>メインビジュアル募集中</h3>
        <button class="closeIconBtn" on:click={closeModal} aria-label="閉じる">
          <span class="material-icons">close</span>
        </button>
      </div>
      <div class="modalBody">
        <p>始祖会関東公式サイトのメインビジュアル写真を募集しています。</p>
        <p>あなたが撮影したかっこいい写真を掲載させてください。</p>
        <p>お手数ですが主宰ブログやSNSよりご連絡ください。</p>
      </div>
    </div>
  </div>
{/if}


<section class="section aboutSection">
  <div class="container">
    <h2 class="sectionTitle">始祖会<br class="mobileOnlyBreak"> Kanto Owners Meetingとは</h2>
    <div class="aboutContent">
      <p>
始祖会 Kanto Owners Meeting（始祖会関東）は、GPZ1000RXとZX-10のオーナーのための交流を主としたオフ会です。ロングセラーであるGPZ900RからZZR1100までの過渡期を支えたGPZ1000RXとZX-10を対象とした年2回開催のオーナーズミーティングで、2016年3月に西日本エリアでスタートし現在休止中の「始祖会」から名前をお借りして関東エリアで開催しています。
      </p>
      <p>
        型式「ZXT00」シリーズの起点であるGPZ1000RXと今も尚続く「ZX」シリーズの起点であるZX-10を対象としているのが始祖会の由来だとかなんとか。
      </p>
      <div class="aboutVideo">
        <iframe
          src="https://www.youtube-nocookie.com/embed/r-DBSF_XsqU"
          title="【始祖会関東】ZX-10＆GPZ1000RXが集結！こだわりのカスタム満載のオーナーズMT"
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
      <p class="aboutVideoCaption">始祖会参加者唯一のYoutuberであるMr.K氏による当日の様子をまとめた内容です。<br>いいねやCH登録、SNS等で拡散おねがいしまーす！</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="featuresGrid">
      <div class="featureItem" id="freedom-style">
        <div class="featureContent">
          <div class="featureImage" style="background-image: url('/images/feature0.webp')"></div>
          <div class="featureText">
            <h3><span class="material-icons">filter_1</span> 自由なスタイル</h3>
            <p>楽しみ方は十人十色。<br>始祖会関東は組織・団体ではないので所属縛りもなく一般常識のあるGPZ1000RXもしくはZX-10のオーナーであれば基本的に誰でも参加できます。<br>もちろん年齢や性別、所有歴やカスタム有無など一切問わないフラットでフレンドリーな参加者（イケオジ）ばかりなので気軽にお楽しみいただけます。</p>
          </div>
        </div>
      </div>
      <div class="featureItem">
        <div class="featureContent">
          <div class="featureImage" style="background-image: url('/images/feature1.webp')"></div>
          <div class="featureText">
            <h3><span class="material-icons">filter_2</span> 年2回開催</h3>
            <p>始祖会 Kanto Owners Meetingは同一ミーティングとしては珍しい年2回開催なのが大きな特長です。春のSide-AをRX(ZXT00A)、秋のSide-BをZX-10(ZXT00B)とし昭和なカセットテープと掛けています。<br>故障して動けない車両を軽トラに乗せて参加するツワモノもいますよ！<br>関東圏外や新規、女性参加者絶賛募集中〜</p>
          </div>
        </div>
      </div>
      <div class="featureItem">
        <div class="featureContent">
          <div class="featureImage" style="background-image: url('/images/feature2.webp')"></div>
          <div class="featureText">
            <h3><span class="material-icons">filter_3</span> 取り組み</h3>
            <p>セキュリティ強化目的で始祖会IDカード＋ホルダとネックストラップ（赤：鯨、黒：鯱、青：他）を無料配布し非参加者と容易に判別できるようにしています。市場価値では測れない大事なあなたの愛車を守るための施策です。<br><span class="noteText">※前回在庫切れでお渡しできなかった時期がありましたが、本日大量入荷しましたので、まだ持ってない方は次回参加時にお気軽にお声がけください。</span><br>また、参加者同士の交流を促す目的もあります。<br>普段からオンラインでも交流できるようLINEグループ<span class="noteMark">（※）</span>もございます。<br><br><span class="noteText">※グループ参加には1度以上参加経験がある事が条件です</span></p>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section section-gray">
  <div class="container">
    <h2 class="sectionTitle">こんな人におすすめ</h2>
    <div class="recommendationGrid">
      <div class="recommendationItem">
        <div class="recommendationContent">
          <div class="recommendationIcon">
            <span class="material-icons">group</span>
          </div>
          <div class="recommendationText">
            <h3>仲間が欲しい</h3>
            <p>同じバイクに乗る仲間は何人いても困らない。そんな出会いを求めている人にピッタリです。もしかしたら一生の友達ができるかもしれませんよ！？</p>
          </div>
        </div>
      </div>
      <div class="recommendationItem">
        <div class="recommendationContent">
          <div class="recommendationIcon">
            <span class="material-icons">info</span>
          </div>
          <div class="recommendationText">
            <h3>情報が欲しい</h3>
            <p>同じバイク乗りが集まるだけに固有のトラブル解決法やカスタム情報、メンテナンスのノウハウなどが大量に得られる貴重な場所です。</p>
          </div>
        </div>
      </div>
      <div class="recommendationItem">
        <div class="recommendationContent">
          <div class="recommendationIcon">
            <span class="material-icons">directions_bike</span>
          </div>
          <div class="recommendationText">
            <h3>出かける口実が欲しい</h3>
            <p>意味もなくウロウロするのは嫌。そんな目的がないとバイクに乗る事に抵抗がある方はツーリングの目的地・中継地としてご活用ください。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section statsSection">
  <div class="container">
    <UserStatisticsChart />
  </div>
</section>

<section class="section section-gray">
  <div class="container">
    <h2 class="sectionTitle">参加者の声</h2>
    <div class="testimonialsContainer">
      <!-- 常に表示される最初の3件 -->
      <div class="testimonialItem">
        <div class="testimonialContent">
          <div class="testimonialText">
            <p>実車を見つつカスタム・流用・修理など色々な情報もらえて楽しいです。毎回新たな発見が！</p>
          </div>
          <div class="testimonialAuthor">
            <span class="material-icons iconBlack">record_voice_over</span>
            <span>
              <span class="authorName">大阪府 Sさん</span>
              <span class="authorDetail">ZX-10</span>
            </span>
          </div>
        </div>
      </div>

      <div class="testimonialItem">
        <div class="testimonialContent">
          <div class="testimonialText">
            <p>パーツやメンテナンスの情報が少ない車種だけに、愛情込めて所有している皆様のバイクを眺めているだけで発見や気付きがあります♪</p>
          </div>
          <div class="testimonialAuthor">
            <span class="material-icons iconBlack">record_voice_over</span>
            <span>
              <span class="authorName">静岡県 Kさん</span>
              <span class="authorDetail">ZX-10</span>
            </span>
          </div>
        </div>
      </div>

      <div class="testimonialItem">
        <div class="testimonialContent">
          <div class="testimonialText">
            <p>初参加でしたがめちゃ楽しかったです次回も楽しみにしてますよ！</p>
          </div>
          <div class="testimonialAuthor">
            <span class="material-icons iconBlack">record_voice_over</span>
            <span>
              <span class="authorName">千葉県 Kさん</span>
              <span class="authorDetail">ZX-10</span>
            </span>
          </div>
        </div>
      </div>

      <div class="testimonialItem fourthTestimonial">
        <div class="testimonialContent">
          <div class="testimonialText">
            <p>気さくで良い方達ばかりだし、色々な車体を見られるので毎回参加するのが楽しみです！！</p>
          </div>
          <div class="testimonialAuthor">
            <span class="material-icons">record_voice_over</span>
            <span>
              <span class="authorName">山梨県 Sさん</span>
              <span class="authorDetail">GPZ1000RX</span>
            </span>
          </div>
        </div>
      </div>

    </div>

    <div class="showMoreContainer">
      <a href="/voices/" class="showMoreButton">
        <span class="material-icons">expand_more</span>
        もっと見る
      </a>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <h2 class="sectionTitle">よくある質問</h2>
    <div class="faqContainer">
      <!-- 常に表示される最初の3件 -->
      <div class="faqItem">
        <h3 class="faqQuestion"><span class="material-icons">quiz</span>始祖会はクラブですか？</h3>
        <p class="faqAnswer">
          始祖会関東はオフ会の名称であり、特定のクラブや組織の名称ではありません。<br>
          GPZ1000RXおよびZX-10のオーナー同士の交流を目的とした、個人主宰による非営利活動です。参加にあたって、特定のクラブや組織への所属等の制約は一切ありません。<br>
          始祖会関東は参加者全員が主役であり、皆様のおかげで成り立っています。
        </p>
      </div>

      <div class="faqItem">
        <h3 class="faqQuestion"><span class="material-icons">quiz</span>始祖会 Kanto Owners Meetingへの参加方法を教えてください</h3>
        <p class="faqAnswer"><a href="/history/8th/">次回開催情報ページ</a>の「参加する」ボタンから必要情報を入力のうえ送信してください。ネット環境がない・ガラケーをご利用中など、フォーム操作が難しい場合は{#if emailAddress}<a href="mailto:{emailAddress}">{emailAddress}</a>{:else}<span class="emailPlaceholder">(JavaScriptを有効にしてご覧ください)</span>{/if}までご連絡ください。</p>
      </div>

      <div class="faqItem">
        <h3 class="faqQuestion"><span class="material-icons">quiz</span>高速道路のサービスエリアやパーキングエリア等、公共の場でのオフ会が社会問題になっていますが？</h3>
        <p class="faqAnswer">
          関東始祖会でも、過去にはパーキングエリアでの開催実績があります。<br>
          しかし、こうした施設は本来、道路利用者のための休憩施設であり、オフ会の開催を目的とした施設ではありません。<br>
          関東始祖会では、一般利用者への配慮や参加者の安全確保、継続的な開催という観点から、現在は施設管理者の了承を得た会場で開催する方針としています。<br>
          参加者だけが楽しければよいという考えではなく、地域社会や施設管理者にも配慮し、社会的な理解を得られるオフ会の運営を目指しています。
        </p>
      </div>

    </div>

    <div class="showMoreContainer">
      <a href="/faqs/" class="showMoreButton">
        <span class="material-icons">expand_more</span>
        もっと見る (7件)
      </a>
    </div>
  </div>
</section>

<section class="ctaBanner">
  <div class="ctaBannerOverlay"></div>
  <div class="ctaBannerContent">
    <p class="ctaBannerText">日本で他に類を見ない<br>鯨と鯱が群れをなすオーナーズミーティング</p>
    <a href="/history/8th/" class="btn btnPrimary">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
      </svg>
      次回開催情報へ
    </a>
  </div>
</section>

<style>
  .ctaBanner {
    position: relative;
    width: 100%;
    height: 300px;
    background: url('/images/cta-liberty-parking.webp') center/cover no-repeat;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .ctaBannerOverlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
  }

  .ctaBannerContent {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 0 20px;
  }

  .ctaBannerText {
    color: #fff;
    font-size: 1.8rem;
    font-weight: bold;
    margin: 0 0 24px 0;
    line-height: 1.5;
  }

  @media (max-width: 767px) {
    .ctaBanner {
      height: 250px;
    }

    .ctaBannerText {
      font-size: 1.15rem;
    }
  }

  .ctaBannerContent .btn {
    background-color: #b81c25;
    border: 2px solid #b81c25;
    border-radius: 5px;
    font-weight: bold;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 15px 40px;
    font-size: 1.2rem;
    color: #fff;
  }

  .ctaBannerContent .btn:hover {
    background-color: #901a20;
    border-color: #901a20;
    color: #fff;
  }

  .hero {
    color: #fff;
    padding: 80px 0;
    text-align: center;
    min-height: 100vh;
    display: flex;
    align-items: center;
    position: relative;
    overflow: hidden;
  }

  .hero-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image: linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), var(--hero-bg-sp);
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    z-index: 1;
    opacity: 1;
  }

  @media (min-width: 768px) {
    .hero-bg {
      background-image: linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), var(--hero-bg);
    }
  }

  /* Mobile adjustments */
  @media (max-width: 767px) {
    .heroMetaInfo {
      top: 15px;
      right: 15px;
    }

    .buildTime {
      font-size: 0.7rem;
      padding: 4px 8px;
    }

  }

  .heroMetaInfo {
    position: absolute;
    top: 20px;
    right: 20px;
  }

  .buildTime {
    background: rgba(0, 0, 0, 0.7);
    color: #fff;
    padding: 6px 12px;
    border-radius: 4px;
    font-size: 0.8rem;
    font-family: 'Courier New', monospace;
    backdrop-filter: blur(5px);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  .photoCredit {
    position: absolute;
    bottom: 20px;
    right: 20px;
    font-size: 0.9rem;
    opacity: 0.8;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .modalOverlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  }

  .modalContent {
    background-color: #fff;
    border-radius: 5px;
    padding: 0;
    max-width: 500px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
  }

  .modalHeader {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #e0e0e0;
  }

  .modalHeader h3 {
    margin: 0;
    color: #333;
  }

  .modalBody {
    padding: 20px;
    color: #333;
    line-height: 1.6;
  }

  .noteMark {
    font-size: 0.6em;
    vertical-align: super;
  }

  .noteText {
    font-size: 0.6em;
    color: #666;
  }

  .heroContent {
    padding: 0 20px;
  }

  .heroContent h1 {
    margin: 0;
  }

  .heroTitleImage {
    width: auto;
    height: 50px;
    object-fit: contain;
  }

  @media (min-width: 768px) {
    .heroTitleImage {
      width: 600px;
      height: auto;
    }
  }

  .heroSubtitle {
    font-size: 1.2rem;
    margin: 0 0 30px 0;
    font-family: Arial, Helvetica, sans-serif;
  }

  @media (min-width: 768px) {
    .heroSubtitle {
      font-size: 1.5rem;
    }
  }

  .heroSubtitle strong {
    font-weight: bold;
    font-size: 1.8rem;
  }

  .heroSubtitle:not(strong) {
    font-size: 1em;
  }

  .heroDescription {
    font-size: 1.1rem;
    margin-bottom: 40px;
    line-height: 1.8;
  }

  .heroCatchphrase {
    font-size: 1.5rem;
    font-weight: bold;
    color: #fff;
    display: block;
    margin-top: 20px;
    line-height: 1.2;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
    animation: blink 3s ease-in-out infinite;
  }

  @keyframes blink {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.3;
    }
  }

  @media (min-width: 768px) {
    .heroCatchphrase {
      font-size: 2.1rem;
    }
  }

  .heroButtons {
    display: flex;
    gap: 20px;
    justify-content: center;
    flex-wrap: wrap;
  }

  .heroButtonsCentered {
    justify-content: center;
  }

  .heroButtons .btn {
    background-color: #b81c25;
    border: 2px solid #b81c25;
    border-radius: 5px;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 15px 40px;
    font-size: 1.2rem;
    width: 100%;
    max-width: 280px;
    color: #fff;
    cursor: pointer;
    transition: all 0.3s ease;
  }


  .heroButtons .btn:hover {
    background-color: #fff;
    color: #b81c25;
  }

  .heroButtons .btnPrimary {
    background-color: #b81c25;
    border-color: #b81c25;
    color: #fff;
  }

  .heroButtons .btnPrimary:hover {
    background-color: #901a20;
    border-color: #901a20;
    color: #fff;
  }

  .heroButtons .btnSecondary {
    background-color: transparent;
    border-color: #fff;
    color: #fff;
  }

  .heroButtons .btnSecondary:hover {
    background-color: #fff;
    color: #333;
    border-color: #fff;
  }

  .featuresGrid .featureItem {
    padding: 30px;
    background-color: #fff;
  }

  .featuresGrid .featureItem:nth-child(2) {
    background-color: #f5f5f5;
  }

  .featuresGrid .featureItem:last-child {
    margin-bottom: 0;
  }

  .featuresGrid .featureItem h3 {
    font-size: 1.8rem;
    font-weight: bold;
    margin: 0 0 15px 0;
    color: #333;
  }

  .featuresGrid .featureItem h3 .material-icons {
    color: #b81c25;
    margin-right: 8px;
    font-size: 1.8rem;
    vertical-align: middle;
  }

  .featuresGrid .featureItem p {
    margin-bottom: 0;
    line-height: 1.6;
    font-size: 1.1rem;
  }

  .featureContent {
    display: flex;
    align-items: flex-start;
    gap: 30px;
    max-width: 1200px;
    margin: 0 auto;
  }

  .featureImage {
    flex-shrink: 0;
    width: 400px;
    height: 300px;
    background-color: #f0f0f0;
    background-size: cover;
    background-position: center;
    border-radius: 5px;
  }

  .featureText {
    flex: 1;
  }

  @media (min-width: 768px) {
    .featuresGrid .featureItem:nth-child(2) .featureContent {
      flex-direction: row-reverse;
    }
  }

  @media (max-width: 767px) {
    .featureContent {
      flex-direction: column;
      gap: 20px;
    }

    .featureImage {
      width: 100%;
      height: 200px;
    }
  }

  .featureItem {
    margin-bottom: 30px;
  }

  .featureItem h3 {
    font-size: 1.4rem;
    font-weight: bold;
    margin-bottom: 15px;
    color: #333;
  }

  .featureItem p {
    margin-bottom: 0;
    line-height: 1.8;
    font-size: 1.1rem;
  }

  @media (max-width: 767px) {

    .heroSubtitle {
      font-size: 1.2rem;
    }

    .heroButtons {
      flex-direction: column;
      align-items: center;
    }

    .featuresGrid .featureItem {
      padding: 20px;
    }
  }

  /* セクション同士の縦リズムを揃えるため、上下とも40pxに統一(基本の.sectionは上60/下40) */
  .section {
    padding-top: 40px;
  }

  .section-gray {
    background-color: #F5F5F5;
  }

  /* 上下の余白はネストした統計コンポーネント側のpaddingで完結させる(二重取り防止) */
  .statsSection {
    padding: 0;
  }

  .sectionTitle {
    font-size: 2rem;
    font-weight: bold;
    text-align: center;
    line-height: 1.2;
    margin: 0 0 40px 0;
    color: #333;
  }

  .mobileOnlyBreak {
    display: none;
  }

  .aboutSection {
    background-color: #f8f8f8;
    padding: 40px 0;
  }

  .aboutContent {
    max-width: 900px;
    margin: 0 auto;
    padding: 0 20px;
    font-size: 1.1rem;
    line-height: 1.8;
  }

  @media (max-width: 767px) {
    .aboutSection {
      padding: 40px 0;
    }

    .aboutContent {
      padding: 0 20px;
      font-size: 1rem;
    }

    .aboutSection .sectionTitle {
      font-size: 1.5rem;
    }

    .mobileOnlyBreak {
      display: block;
    }
  }

  .aboutContent p {
    margin-bottom: 20px;
    color: #555;
  }

  .aboutContent p:last-child {
    margin-bottom: 0;
  }

  .aboutVideo {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    margin-top: 30px;
    border-radius: 5px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }

  .aboutVideo iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }

  .aboutVideoCaption {
    margin-top: 12px;
    font-size: 0.9rem;
    color: #888;
    text-align: center;
    line-height: 1.6;
  }

  .recommendationGrid {
    display: grid;
    gap: 30px;
    margin-top: 40px;
    max-width: 1200px;
    margin-left: auto;
    margin-right: auto;
  }

  @media (min-width: 768px) {
    .recommendationGrid {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .recommendationItem {
    background-color: #fff;
    border: 2px solid #ccc;
    border-radius: 5px;
    padding: 30px;
    text-align: left;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }

  .recommendationContent {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 15px;
  }

  .recommendationIcon {
    width: 80px;
    height: 80px;
    background-color: #b81c25;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .recommendationIcon .material-icons {
    font-size: 3rem;
    color: #fff;
  }

  .recommendationText h3 {
    font-size: 1.4rem;
    font-weight: bold;
    margin: 0 0 15px 0;
    color: #333;
    text-align: center;
  }

  .recommendationText p {
    margin: 0;
    line-height: 1.6;
    font-size: 1rem;
    color: #666;
    text-align: left;
  }

  @media (max-width: 767px) {
    .recommendationGrid {
      grid-template-columns: 1fr;
      padding: 0 20px;
    }

    .recommendationItem {
      padding: 20px;
    }

    .recommendationIcon {
      width: 60px;
      height: 60px;
    }

  }

  .faqContainer {
    max-width: 1200px;
    margin: 0 auto;
    margin-top: 40px;
  }

  .faqItem {
    border: 2px solid #ccc;
    border-radius: 5px;
    margin-bottom: 20px;
    background-color: #fff;
    overflow: hidden;
    transition: all 0.3s ease;
  }

  .faqQuestion {
    background-color: #f5f5f5;
    padding: 20px;
    margin: 0;
    font-size: 1.2rem;
    font-weight: bold;
    color: #333;
    border-bottom: 1px solid #ccc;
    cursor: pointer;
    transition: background-color 0.3s ease;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .faqQuestion .material-icons {
    font-size: 1.5rem;
    color: #b81c25;
  }

  .faqItem:hover .faqQuestion {
    background-color: #e8e8e8;
  }

  .faqAnswer {
    padding: 20px;
    margin: 0;
    line-height: 1.8;
    color: #666;
    font-size: 1rem;
  }

  .emailPlaceholder {
    color: #999;
    font-size: 0.9em;
  }

  @media (max-width: 767px) {
    .faqContainer {
      padding: 0 20px;
    }

    .faqQuestion {
      padding: 15px;
      font-size: 1.1rem;
    }

    .faqAnswer {
      padding: 15px;
      font-size: 0.95rem;
    }
  }

  .testimonialsContainer {
    max-width: 1200px;
    margin: 0 auto;
    margin-top: 40px;
    display: grid;
    gap: 30px;
  }

  /* デスクトップでは4件目を非表示 */
  .fourthTestimonial {
    display: none;
  }

  @media (min-width: 768px) {
    .testimonialsContainer {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .testimonialItem {
    background-color: #fff;
    border-radius: 5px;
    border: 2px solid #e0e0e0;
    padding: 0;
    transition: all 0.3s ease;
    overflow: visible;
    position: relative;
    height: 100%;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    box-sizing: border-box;
  }

  .testimonialItem:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
  }

  .testimonialContent {
    display: flex;
    flex-direction: column;
    gap: 0;
    height: 100%;
    padding: 25px;
  }

  .testimonialText {
    background-color: #F9F9F9;
    padding: 25px;
    border-radius: 5px;
    position: relative;
    margin-bottom: 15px;
    flex: 1;
    display: flex;
    align-items: center;
  }

  .testimonialText::after {
    content: '';
    position: absolute;
    bottom: -10px;
    left: 10px;
    width: 0;
    height: 0;
    border-left: 10px solid transparent;
    border-right: 10px solid transparent;
    border-top: 10px solid #f5f5f5;
  }

  .testimonialText p {
    margin: 0;
    line-height: 1.4;
    font-size: 1rem;
    color: #333;
    font-style: normal;
  }

  .testimonialAuthor {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 0;
  }

  .testimonialAuthor .material-icons {
    font-size: 2.5rem;
    color: #b81c25;
    background-color: #fff;
    border: 2px solid #b81c25;
    border-radius: 5px;
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .testimonialAuthor .material-icons.iconBlack {
    color: #000;
    border-color: #000;
  }

  .testimonialAuthor > span:not(.material-icons) {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .authorName {
    font-weight: bold;
    color: #333;
    font-size: 1rem;
  }

  .authorDetail {
    color: #666;
    font-size: 0.9rem;
  }

  /* もっと見るボタン */
  .showMoreContainer {
    text-align: center;
    margin-top: 30px;
  }

  .showMoreButton {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background-color: #f8f9fa;
    border: 2px solid #dee2e6;
    border-radius: 25px;
    padding: 12px 24px;
    font-size: 1rem;
    font-weight: 500;
    color: #495057;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .showMoreButton:hover {
    background-color: #e9ecef;
    border-color: #adb5bd;
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }

  .showMoreButton .material-icons {
    font-size: 1.2rem;
    transition: transform 0.3s ease;
  }

  .showMoreButton:hover .material-icons {
    transform: scale(1.1);
  }


  @media (max-width: 767px) {
    .testimonialsContainer {
      padding: 0 20px;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
    }

    .testimonialItem {
      padding: 0;
    }

    .testimonialContent {
      padding: 10px;
    }

    .testimonialText {
      padding: 14px;
    }

    .testimonialText p {
      font-size: 0.95rem;
    }

    .showMoreButton {
      padding: 10px 20px;
      font-size: 0.9rem;
    }

    /* モバイルでは4件目を表示 */
    .fourthTestimonial {
      display: block;
    }
  }

  /* リンクの色 */
  a {
    color: #0969da;
    text-decoration: none;
  }

  a:hover {
    color: #4169e1;
    text-decoration: underline;
  }

  .siteNoticeBar {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 20px;
    background-color: #e8f5e9;
    border-bottom: 1px solid #66bb6a;
  }

  .siteNoticeBar .material-icons {
    color: #2e7d32;
    font-size: 1.2rem;
    flex-shrink: 0;
  }

  .siteNoticeBar p {
    margin: 0;
    font-size: 0.8rem;
    line-height: 1.6;
    color: #1b4d1e;
    max-width: 900px;
  }

  @media (max-width: 767px) {
    .siteNoticeBar {
      padding: 8px 14px;
    }
  }

</style>

