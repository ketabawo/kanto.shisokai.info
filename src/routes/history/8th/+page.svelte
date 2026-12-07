<script lang="ts">
  import { onMount } from 'svelte';
  import { events } from '$lib/data/events';
  import { GAS_ENTRY_SHEET_NAME, ENTRY_TARGET_COUNT } from '$lib/entryConfig';
  import { trackEntryClick } from '$lib/analytics';
  import { isBlockedName, isBlockedEmail } from '$lib/entryBlocklist';
  import EventPageNav from '$lib/components/EventPageNav.svelte';

  const event = events.find(e => e.id === '8th')!;

  // 募集の受付状態（false = 募集前、true = 受付中）。TOP(+page.svelte)・+layout.svelteのENTRY_OPENと手動で合わせる
  const ENTRY_OPEN = false;

  let showEntryModal = false;
  let showAlreadyEnteredModal = false;
  let previousEntryInfo: { submittedAt: string; handleName: string; name: string } | null = null;

  // 静的HTMLの生ソースにメールアドレスをそのまま残さないため、
  // クライアント側で分割した文字列から組み立てる(簡易的なBOT対策)
  let emailAddress = '';

  // 参加表明済みかどうかをブラウザに記憶しておくキー（開催回ごとに自動で分かれる）
  const ENTRY_LOCAL_STORAGE_KEY = `shisokai_entry_${GAS_ENTRY_SHEET_NAME}`;

  // 参加表明フォーム
  let entryForm = {
    name: '',
    handleName: '',
    email: '',
    bikeModel: 'GPZ1000RX',
    prefecture: '',
    participationRate: '99%',
    companions: '',
    remarks: ''
  };
  let isSubmitting = false;
  let submitMessage = '';
  let submitError = '';
  let recordFailed = false;
  let recaptchaToken = '';

  // reCAPTCHA サイトキー
  const RECAPTCHA_SITE_KEY = '6LfC-JwrAAAAAGbc_p5DwtHvO_TFVFfJ32kZzaiD';

  // スプレッドシート記録用 GAS WebアプリURL（未設定なら記録処理はスキップ）
  const GAS_ENTRY_WEBHOOK_URL = import.meta.env.VITE_GAS_ENTRY_WEBHOOK_URL as string | undefined;
  // 現在の参加台数（ビルド時にGASから取得し静的HTMLへ焼き込み済み。vite.config.ts参照）
  const entryStats = __ENTRY_STATS__;
  const achievementRate = ENTRY_TARGET_COUNT > 0
    ? Math.round((entryStats.total / ENTRY_TARGET_COUNT) * 100)
    : 0;
  const progressBarWidth = Math.min(100, achievementRate);
  const rxRatio = entryStats.total > 0 ? Math.round((entryStats.rx / entryStats.total) * 100) : 0;
  const zx10Ratio = entryStats.total > 0 ? 100 - rxRatio : 0;

  // Countdown timer
  let countdownText = '';

  function showEntryModalHandler() {
    const stored = getStoredEntryInfo();
    if (stored) {
      previousEntryInfo = stored;
      showAlreadyEnteredModal = true;
      return;
    }
    openEntryForm();
  }

  function handleEntryButtonClick(buttonLocation: string) {
    trackEntryClick(buttonLocation);
    showEntryModalHandler();
  }

  function getStoredEntryInfo() {
    try {
      const raw = localStorage.getItem(ENTRY_LOCAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.error('参加表明履歴の読み込みに失敗しました:', err);
      return null;
    }
  }

  function closeAlreadyEnteredModal() {
    showAlreadyEnteredModal = false;
  }

  function proceedToEntryFormAnyway() {
    showAlreadyEnteredModal = false;
    openEntryForm();
  }

  function openEntryForm() {
    showEntryModal = true;

    // モーダル表示時に初めて外部スクリプトを読み込み
    loadExternalScripts().then(() => {
      setTimeout(() => {
        initRecaptcha();
      }, 200);
    });
  }

  async function loadExternalScripts() {
    // EmailJSが未読み込みの場合のみ読み込み
    if (!(window as any).emailjs) {
      const emailjsScript = document.createElement('script');
      emailjsScript.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
      emailjsScript.async = true;

      await new Promise((resolve) => {
        emailjsScript.onload = () => {
          (window as any).emailjs.init("zEQXn670T2_iNPnp4");
          resolve(true);
        };
        document.head.appendChild(emailjsScript);
      });
    }

    // reCAPTCHAが未読み込みの場合のみ読み込み
    if (!(window as any).grecaptcha) {
      const recaptchaScript = document.createElement('script');
      recaptchaScript.src = 'https://www.google.com/recaptcha/api.js';
      recaptchaScript.async = true;
      recaptchaScript.defer = true;

      await new Promise((resolve) => {
        recaptchaScript.onload = resolve;
        recaptchaScript.onerror = resolve; // エラーでも続行
        document.head.appendChild(recaptchaScript);
      });
    }
  }

  function initRecaptcha() {
    if ((window as any).grecaptcha && (window as any).grecaptcha.render) {
      try {
        const container = document.getElementById('entry-recaptcha');
        if (container && container.innerHTML === '') {
          (window as any).grecaptcha.render('entry-recaptcha', {
            'sitekey': RECAPTCHA_SITE_KEY,
            'callback': (token: string) => {
              recaptchaToken = token;
            },
            'expired-callback': () => {
              recaptchaToken = '';
            }
          });
        }
      } catch (e) {
        console.error('reCAPTCHA初期化エラー:', e);
        // 既に描画済みの場合はリセットを試行
        try {
          (window as any).grecaptcha.reset();
        } catch (resetError) {
          console.error('reCAPTCHAリセットエラー:', resetError);
        }
      }
    } else {
      // reCAPTCHAがまだロードされていない場合は少し待って再試行
      setTimeout(initRecaptcha, 500);
    }
  }

  // スプレッドシートへの記録は失敗してもフォーム送信自体には影響させない
  // 戻り値: スプレッドシートへの記録に成功したか（失敗時はUIで利用者に注意喚起するため）
  async function recordToSpreadsheet(data: typeof entryForm, token: string): Promise<boolean> {
    if (!GAS_ENTRY_WEBHOOK_URL) return true;

    try {
      const res = await fetch(GAS_ENTRY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          sheetName: GAS_ENTRY_SHEET_NAME,
          timestamp: new Date().toISOString(),
          name: data.name,
          handleName: data.handleName,
          email: data.email,
          bikeModel: data.bikeModel,
          prefecture: data.prefecture,
          participationRate: data.participationRate,
          companions: data.companions,
          remarks: data.remarks,
          'g-recaptcha-response': token
        })
      });
      const result = await res.json();
      return result.result === 'success';
    } catch (err) {
      console.error('スプレッドシート記録に失敗しました:', err);
      return false;
    }
  }

  // このブラウザで参加表明済みであることを記憶しておく（次回開催時はキーが変わるので自動でリセットされる）
  function saveEntryToLocalStorage(data: typeof entryForm) {
    try {
      localStorage.setItem(ENTRY_LOCAL_STORAGE_KEY, JSON.stringify({
        submittedAt: new Date().toISOString(),
        handleName: data.handleName,
        name: data.name
      }));
    } catch (err) {
      console.error('参加表明履歴の保存に失敗しました:', err);
    }
  }

  function closeEntryModal() {
    showEntryModal = false;
    // フォームリセット
    entryForm = {
      name: '', handleName: '', email: '', bikeModel: '',
      prefecture: '', participationRate: '', companions: '', remarks: ''
    };
    submitMessage = '';
    submitError = '';
    recaptchaToken = '';
    if ((window as any).grecaptcha) {
      (window as any).grecaptcha.reset();
    }
  }

  async function handleEntrySubmit(e: Event) {
    e.preventDefault();
    isSubmitting = true;
    submitMessage = '';
    submitError = '';
    recordFailed = false;

    try {
      // reCAPTCHA検証
      if (!recaptchaToken) {
        submitError = 'reCAPTCHAの確認を完了してください。';
        isSubmitting = false;
        return;
      }

      if (await isBlockedName(entryForm.name) || await isBlockedEmail(entryForm.email)) {
        submitError = '大変申し訳ございませんが、お申し込みを受け付けることができません。';
        isSubmitting = false;
        return;
      }

      // EmailJSが読み込まれるまで待機
      let retryCount = 0;
      const maxRetries = 10;

      while (!(window as any).emailjs && retryCount < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 500));
        retryCount++;
      }

      const emailjs = (window as any).emailjs;

      if (!emailjs) {
        submitError = 'EmailJSの読み込みに時間がかかっています。ページを再読み込みしてください。';
        isSubmitting = false;
        return;
      }

      const templateParams = {
        from_name: entryForm.name,
        handle_name: entryForm.handleName,
        from_email: entryForm.email,
        bike_model: entryForm.bikeModel,
        prefecture: entryForm.prefecture,
        participation_rate: entryForm.participationRate,
        companions: entryForm.companions,
        remarks: entryForm.remarks,
        to_name: '始祖会関東',
        'g-recaptcha-response': recaptchaToken
      };

      const response = await emailjs.send(
        'service_6pyl66n',
        'template_qt944v7',
        templateParams
      );

      if (response.status === 200) {
        recordFailed = !(await recordToSpreadsheet(entryForm, recaptchaToken));
        saveEntryToLocalStorage(entryForm);
        submitMessage = 'done';
        entryForm = {
          name: '', handleName: '', email: '', bikeModel: '',
          prefecture: '', participationRate: '', companions: '', remarks: ''
        };
        if ((window as any).grecaptcha) {
          (window as any).grecaptcha.reset();
          recaptchaToken = '';
        }
      } else {
        submitError = `送信に失敗しました。エラーコード: ${response.status}`;
      }
    } catch (error: any) {
      if (error?.text) {
        if (error.text.includes('reCAPTCHA')) {
          submitError = 'reCAPTCHA検証に失敗しました。もう一度お試しください。';
        } else {
          submitError = `送信に失敗しました: ${error.text}`;
        }
      } else {
        submitError = '送信に失敗しました。インターネット接続を確認してから再度お試しください。';
      }
    } finally {
      isSubmitting = false;
    }
  }

  function copyToClipboard(elementId: string) {
    const element = document.getElementById(elementId);
    if (element) {
      const text = element.textContent || '';
      navigator.clipboard.writeText(text).then(() => {
        // コピー成功時の視覚的フィードバック
        const button = element.nextElementSibling;
        if (button) {
          const originalHtml = button.innerHTML;
          button.innerHTML = '<span class="material-icons">check</span>';
          setTimeout(() => {
            button.innerHTML = originalHtml;
          }, 2000);
        }
      }).catch(err => {
        console.error('コピーに失敗しました:', err);
      });
    }
  }

  // TODO: 受付締切日時が確定したら更新する（現在はイベント当日朝を仮の締切としている）
  function updateCountdown() {
    const deadline = new Date('2027-05-02T07:00:00+09:00');
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();

    if (diff <= 0) {
      countdownText = '受付終了';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      countdownText = `受付締切まで ${days}日${hours}時間`;
    } else if (hours > 0) {
      countdownText = `受付締切まで ${hours}時間${minutes}分`;
    } else {
      countdownText = `受付締切まで ${minutes}分`;
    }
  }

  onMount(() => {
    const emailUser = 'info';
    const emailDomain = 'shisokai.info';
    emailAddress = `${emailUser}@${emailDomain}`;

    if (!ENTRY_OPEN) return;

    // フローティングボタン（+layout.svelte）からのイベントで参加モーダルを開く
    const handleOpenEntryModal = () => {
      showEntryModalHandler();
    };
    window.addEventListener('openEntryModal', handleOpenEntryModal);

    updateCountdown();
    const countdownInterval = setInterval(updateCountdown, 60000);

    return () => {
      window.removeEventListener('openEntryModal', handleOpenEntryModal);
      clearInterval(countdownInterval);
    };
  });
</script>

<svelte:head>
  <title>{event.name}（次回開催情報） | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング</title>
  <meta name="description" content="次回の{event.name}は{event.date}、{event.location}（神奈川県座間市）にて開催。GPZ1000RX・ZX-10オーナーのためのオフ会、開催概要・参加申込はこちらから。">
  <link rel="canonical" href="https://kanto.shisokai.info/history/8th/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://kanto.shisokai.info/history/8th/">
  <meta property="og:title" content="{event.name}（次回開催情報） | 始祖会">
  <meta property="og:description" content="次回の{event.name}は{event.date}、{event.location}（神奈川県座間市）にて開催。GPZ1000RX・ZX-10オーナーのためのオフ会、開催概要・参加申込はこちらから。">
  <meta property="og:image" content="https://kanto.shisokai.info/images/OGP.png">
  <meta property="og:site_name" content="始祖会 Kanto Owners Meeting">
  <meta property="og:locale" content="ja_JP">
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "始祖会TOP", "item": "https://kanto.shisokai.info/" },
      { "@type": "ListItem", "position": 2, "name": "開催履歴", "item": "https://kanto.shisokai.info/history/" },
      { "@type": "ListItem", "position": 3, "name": event.name, "item": "https://kanto.shisokai.info/history/8th/" }
    ]
  })}</script>`}
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Event",
    "name": event.name,
    "description": "GPZ1000RX・ZX-10オーナーズミーティング。世に回遊している鯨と鯱を愛する孤高な主たちが邂逅を果たせる聖地",
    "url": "https://kanto.shisokai.info/history/8th/",
    "image": [
      "https://kanto.shisokai.info/images/OGP.png",
      "https://kanto.shisokai.info/images/hero-bg0.webp"
    ],
    "startDate": "2027-05-02T09:00:00+09:00",
    "endDate": "2027-05-02T11:00:00+09:00",
    "eventStatus": "https://schema.org/EventScheduled",
    "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
    "location": {
      "@type": "Place",
      "name": "ライダーズ ベース リバティ",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "西栗原2丁目12-8",
        "addressLocality": "座間市",
        "addressRegion": "神奈川県",
        "postalCode": "252-0016",
        "addressCountry": "JP"
      }
    },
    "organizer": {
      "@type": "Organization",
      "@id": "https://kanto.shisokai.info/#organization",
      "name": "始祖会関東",
      "url": "https://kanto.shisokai.info"
    },
    "performer": {
      "@type": "Organization",
      "@id": "https://kanto.shisokai.info/#organization",
      "name": "始祖会関東",
      "url": "https://kanto.shisokai.info"
    },
    "offers": {
      "@type": "Offer",
      "url": "https://kanto.shisokai.info/history/8th/",
      "price": "0",
      "priceCurrency": "JPY",
      "availability": "https://schema.org/InStock",
      "validFrom": "2026-11-19T00:00:00+09:00"
    }
  })}</script>`}
</svelte:head>

<section class="pageHero">
  <div class="container">
    <p class="eventLabel">8TH</p>
    <h1 class="pageTitle">{event.name}</h1>
    <div class="eventMetas">
      <span class="material-icons">calendar_today</span>
      <span>{event.date}</span>
      <span class="separator">|</span>
      <span class="material-icons">location_on</span>
      <span><a href="https://riberty.re-one.net/" target="_blank" rel="noopener noreferrer" class="locationLink">{event.location}</a></span>
    </div>
    {#if ENTRY_OPEN && countdownText}
      <div class="countdown">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/>
          <path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
        </svg>
        {countdownText}
      </div>
    {/if}
  </div>
</section>

<section class="section">
  <div class="container">
    <table class="eventTable">
      <tbody>
        <tr>
          <th>イベント名</th>
          <td>{event.name}</td>
        </tr>
        <tr>
          <th>開催日時</th>
          <td>2027年5月2日（日）9:00〜11:00<br><span class="subTextDark">これまではゴールデンウィーク明けに開催していましたが、今回は試験的に連休中の日曜日に開催します。<br>遠方からの参加がしやすい日程にすることで、関東圏外からの参加者が増えるかどうかを検証するのが目的です。<br>例年とは異なる日程となりますが、ご理解のほどよろしくお願いいたします。<br><br>天候不良等の場合の開催可否については決定次第こちらに追記します</span></td>
        </tr>
        <tr>
          <th>開催場所</th>
          <td>
            <div class="addressContainer">
              <span id="venueAddress">〒252-0016 神奈川県座間市西栗原2丁目12-8</span>
              <button class="copyButton" on:click={() => copyToClipboard('venueAddress')} title="住所をコピー">
                <span class="material-icons">content_copy</span>
              </button>
            </div>
            <br>ライダーズ ベース リバティ
            <div class="mapContainer" style="margin-top: 15px;">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d8410.932807908695!2d139.411233!3d35.47227!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6018ff23a2f52e19%3A0xcdf38689e8912d13!2zUklERVInUyBCQVNFIFJpYmVydHnvvIjjg6rjg5Djg4bjgqPvvIk!5e1!3m2!1sja!2sjp!4v1754342971602!5m2!1sja!2sjp"
                width="100%"
                height="300"
                style="border:0;"
                allowfullscreen
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                title="ライダーズ ベース リバティの地図">
              </iframe>
              <div style="text-align:right;font-size:0.9em;margin-top:4px;">
                <a href="https://maps.app.goo.gl/adhrpeZGuDuUpFxp7" target="_blank" rel="noopener">Googleマップで開く</a>
              </div>
            </div>
            <div class="accessMapContainer" style="margin-top: 20px;">
              <img src="/images/access-map.webp" alt="会場アクセスマップ" width="846" height="768" style="width: 100%; height: auto; border-radius: 5px;" loading="lazy">
            </div>
          </td>
        </tr>
        <tr>
          <th>参加条件</th>
          <td>GPZ1000RXまたはZX-10で来場できる方<br><span class="subTextDark">老若男女、所有歴やノーマル/カスタム不問。他地域からの参加大歓迎。他車種のお仲間同行参加OKです。</span>
            <br><br>
            <dl class="event-conditions">
              <dt>イベント開催時の注意事項</dt>
              <dd>
                <ol>
                  <li>違法改造車や排気音の著しく大きいバイクでのご参加はご遠慮ください。</li>
                  <li>当店がある建物の上階はマンションとなっております。近隣住民の方への迷惑になるような無駄な空ぶかしや危険走行等はおやめください。当店の敷地に入ったら、早めのエンジンストップ等、騒音対策へのご配慮をお願いします。</li>
                  <li>喫煙所は店内と屋外にそれぞれ一箇所ずつございます。決められた場所のみでの喫煙をお願いします。</li>
                  <li>写真や動画の撮影、SNS投稿などは、他のお客様へのご配慮の上マナーを守って行ってください。</li>
                  <li>当店の駐車スペースには限りがあるため、イベントの規模によってはお車でのイベント参加の方は、駐車ができない場合がございます。予めご了承ください。その際、近隣施設への違法駐車や路上駐車等は絶対におやめください。</li>
                  <li>イベント開催中における事故・盗難・紛失・怪我など、そのほかトラブルに関しまして、当店では一切の責任を負いかねます。各自、事故や盗難などにご注意をお願いします。</li>
                  <li>その他、イベント主催者が提示した規約等がある場合は、そちらも遵守して頂きますようお願いします。</li>
                </ol>
                <p class="note">※上記を守っていただけない方はイベントの退場、退店していただく場合がございます。<br>
                マナーを守り皆様が楽しく素敵な時間を過ごせますようご協力をお願いします。</p>
                <p class="signature">Rider's Base Riberty</p>
              </dd>
            </dl>
            <p class="subTextDark" style="display: block; margin-top: 12px; color: #b81c25; font-weight: bold;">貸切終了の11:00以降は、一般のお客様も施設を利用されます。<br>イベント終了後も引き続き施設をご利用いただけますが、その際は一般のお客様の駐車スペースを確保するため、バイクを駐車場の左右いずれかに寄せていただくようご協力をお願いいたします。</p>
          </td>
        </tr>
        <tr>
          <th>参加費</th>
          <td>飲食でワンオーダー以上する</td>
        </tr>
        <tr>
          <th>後援協力</th>
          <td>
            <ul style="margin: 0; padding-left: 20px; list-style-type: disc;">
              <li><a href="https://riberty.re-one.net/" target="_blank" rel="noopener noreferrer">Riders Base Riberty</a> さま</li>
            </ul>
          </td>
        </tr>

        {#if ENTRY_OPEN}
        <tr>
          <th>申し込み方法</th>
          <td>
            <p class="entryNote">参加方向で調整中の方でもお申し込みいただけます</p>
            <button class="btn btnPrimary entryButton" on:click={() => handleEntryButtonClick('event_details')}>
              <span class="material-icons">event</span>
              参加する
            </button>
          </td>
        </tr>
        <tr>
          <th>現在の参加台数</th>
          <td>
            <div class="counterContentInline">
              <div class="counterMainInfo">
                <div class="counterNumber">
                  <span class="currentCount">{entryStats.total}</span>
                  <span class="countUnit">台</span>
                  <span class="targetInfo">/ 目標 {ENTRY_TARGET_COUNT}台（達成率: {achievementRate}%）</span>
                </div>
                <div class="bikeBreakdown">
                  <span class="breakdownItem">GPZ1000RX: {entryStats.rx}台</span>
                  <span class="divider">|</span>
                  <span class="breakdownItem">ZX-10: {entryStats.zx10}台</span>
                </div>
              </div>
              <div class="progressBarContainer">
                <div class="progressBar" style="width: {progressBarWidth}%">
                  <div class="progressBarRX" style="width: {rxRatio}%"></div>
                  <div class="progressBarZX10" style="width: {zx10Ratio}%"></div>
                </div>
              </div>
              {#if entryStats.participants.length > 0}
                <div class="participantListWrapper">
                  <table class="participantTable">
                    <thead>
                      <tr>
                        <th>お名前</th>
                        <th>車種</th>
                        <th>生息地</th>
                        <th>参加確度</th>
                      </tr>
                    </thead>
                    <tbody>
                      {#each entryStats.participants as participant}
                        <tr>
                          <td>
                            {participant.displayName}
                            {#if participant.isNew}
                              <span class="newBadge">NEW</span>
                            {/if}
                          </td>
                          <td>{participant.bikeModel}</td>
                          <td>{participant.prefecture}</td>
                          <td>{participant.participationRate}</td>
                        </tr>
                      {/each}
                    </tbody>
                  </table>
                </div>
              {:else}
                <div class="participantListLink">
                  <span class="participantListPreparing">
                    <span class="material-icons">list_alt</span>
                    まだ参加表明はありません
                  </span>
                </div>
              {/if}
            </div>
          </td>
        </tr>
        {:else}
        <tr>
          <th>参加申込</th>
          <td>
            <p class="entryNote">参加受付開始まで今しばらくお待ちください。受付開始はSNS・サイトでお知らせします。</p>
          </td>
        </tr>
        {/if}
      </tbody>
    </table>

    <EventPageNav currentId="8th" />
  </div>
</section>

{#if ENTRY_OPEN}
<section class="section section-gray">
  <div class="container">
    <h2 class="sectionTitle">拡散にご協力ください</h2>
    <p class="spreadKitIntro">SNSでのシェア、大歓迎です！以下の画像をダウンロードしてX・Instagram等でご自由にお使いください。</p>
    <div class="spreadKitGrid">
      <div class="spreadKitItem">
        <img src="/images/spread-kit-x.png" alt="{event.name} 告知画像（X用）" loading="lazy" width="1600" height="900" />
        <a href="/images/spread-kit-x.png" download class="btn btnPrimary spreadKitDownload">
          <span class="material-icons">download</span> X用をダウンロード
        </a>
      </div>
      <div class="spreadKitItem">
        <img src="/images/spread-kit-instagram.png" alt="{event.name} 告知画像（Instagram用）" loading="lazy" width="1080" height="1350" />
        <a href="/images/spread-kit-instagram.png" download class="btn btnPrimary spreadKitDownload">
          <span class="material-icons">download</span> Instagram用をダウンロード
        </a>
      </div>
    </div>

    <div class="spreadKitLinkInvite">
      <p>ブログやWebサイトを運営されている方は、告知記事や当サイトへのリンクもぜひお願いします！</p>
      <p class="spreadKitLinkLabel">リンク文言: 始祖会 Kanto Owners Meeting 公式サイト</p>
      <div class="addressContainer">
        <span id="spreadKitUrl">https://kanto.shisokai.info/history/8th/</span>
        <button class="copyButton" on:click={() => copyToClipboard('spreadKitUrl')} title="URLをコピー">
          <span class="material-icons">content_copy</span>
        </button>
      </div>
    </div>
  </div>
</section>
{/if}

{#if showAlreadyEnteredModal}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <div class="modalOverlay" on:click={closeAlreadyEnteredModal} on:keydown={(e) => e.key === 'Escape' && closeAlreadyEnteredModal()} role="dialog" aria-modal="true" tabindex="-1">
    <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <div class="modalContent" on:click|stopPropagation role="document">
      <div class="modalHeader">
        <h3>参加表明済みです</h3>
        <button class="closeIconBtn" on:click={closeAlreadyEnteredModal} aria-label="閉じる">
          <span class="material-icons">close</span>
        </button>
      </div>
      <div class="modalBody">
        <p>このブラウザからは今回の参加表明が既に送信されています。</p>
        {#if previousEntryInfo}
          <p class="submitCompleteNote">
            送信者: {previousEntryInfo.handleName || previousEntryInfo.name || '(不明)'}<br>
            送信日時: {new Date(previousEntryInfo.submittedAt).toLocaleString('ja-JP')}
          </p>
        {/if}
        <p>内容を修正したい場合は、そのまま新しく送信し直してください。</p>
      </div>
      <div class="alreadyEnteredActions">
        <button class="btn" on:click={closeAlreadyEnteredModal}>閉じる</button>
        <button class="btn btnPrimary" on:click={proceedToEntryFormAnyway}>それでも新しく送信する</button>
      </div>
    </div>
  </div>
{/if}

{#if showEntryModal}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <div class="modalOverlay" on:click={closeEntryModal} on:keydown={(e) => e.key === 'Escape' && closeEntryModal()} role="dialog" aria-modal="true" tabindex="-1">
    <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <div class="entryModalContent" on:click|stopPropagation role="document">
      <div class="modalHeader">
        <h3>{event.name}参加申込み</h3>
        <button class="closeIconBtn" on:click={closeEntryModal} aria-label="閉じる">
          <span class="material-icons">close</span>
        </button>
      </div>
      <div class="entryModalBody">

        {#if submitMessage === 'done'}
          <div class="submitComplete">
            <span class="material-icons submitCompleteIcon">check_circle</span>
            <h4>参加表明を受け付けました</h4>
            <p>ありがとうございます！</p>
            {#if recordFailed}
              <p class="submitCompleteWarning">※ 参加者リストへの記録に失敗した可能性があります。お手数ですが{#if emailAddress}<a href="mailto:{emailAddress}">{emailAddress}</a>{:else}<span class="emailPlaceholder">(JavaScriptを有効にしてご覧ください)</span>{/if}までご連絡いただけますと幸いです。</p>
            {/if}
            <p class="submitCompleteNote">※ ご入力のメールアドレスに受付控えをお送りします。<br>数日経っても控えが届かない場合は、迷惑メールフォルダをご確認のうえ、<br>お問い合わせください。</p>
            <p class="submitCompleteNote">※ 急遽参加できなくなった場合は、お手数ですが{#if emailAddress}<a href="mailto:{emailAddress}">{emailAddress}</a>{:else}<span class="emailPlaceholder">(JavaScriptを有効にしてご覧ください)</span>{/if}までご連絡ください。</p>
            <button class="btn btnPrimary" on:click={closeEntryModal}>閉じる</button>
          </div>
        {:else}
        <form class="entryForm" on:submit={handleEntrySubmit}>
          <div class="formGroup">
            <label for="entryName">お名前 <span class="required">*</span></label>
            <input
              type="text"
              id="entryName"
              bind:value={entryForm.name}
              required
              disabled={isSubmitting}
              placeholder="赤鯨 鯱太郎"
            />
          </div>

          <div class="formGroup">
            <label for="entryHandleName">HNまたはInstagramアカウント名</label>
            <input
              type="text"
              id="entryHandleName"
              bind:value={entryForm.handleName}
              disabled={isSubmitting}
              placeholder="シャチ太郎 or zx10.ketabawo"
            />
            <p class="fieldNote">こちらを入力すると参加者リストのお名前に表示され、未入力だと上記のお名前が表示されます。</p>
          </div>

          <div class="formGroup">
            <label for="entryEmail">メールアドレス <span class="required">*</span></label>
            <input
              type="email"
              id="entryEmail"
              bind:value={entryForm.email}
              required
              disabled={isSubmitting}
              placeholder="example@email.com"
            />
            <p class="fieldNote">※必ず返信できるメールアドレスを入力してください。</p>
          </div>

          <div class="formGroup">
            <fieldset class="radioFieldset">
              <legend>車種 <span class="required">*</span></legend>
              <div class="radioGroup">
                <label class="radioLabel">
                  <input
                    type="radio"
                    name="entryBikeModel"
                    value="GPZ1000RX"
                    bind:group={entryForm.bikeModel}
                    required
                    disabled={isSubmitting}
                  />
                  GPZ1000RX
                </label>
                <label class="radioLabel">
                  <input
                    type="radio"
                    name="entryBikeModel"
                    value="ZX-10"
                    bind:group={entryForm.bikeModel}
                    required
                    disabled={isSubmitting}
                  />
                  ZX-10
                </label>
              </div>
            </fieldset>
          </div>

          <div class="formGroup">
            <label for="entryPrefecture">生息地（都道府県）<span class="required">*</span></label>
            <select
              id="entryPrefecture"
              bind:value={entryForm.prefecture}
              required
              disabled={isSubmitting}
            >
              <option value="">選択してください</option>
              <option value="北海道">北海道</option>
              <option value="青森県">青森県</option>
              <option value="岩手県">岩手県</option>
              <option value="宮城県">宮城県</option>
              <option value="秋田県">秋田県</option>
              <option value="山形県">山形県</option>
              <option value="福島県">福島県</option>
              <option value="茨城県">茨城県</option>
              <option value="栃木県">栃木県</option>
              <option value="群馬県">群馬県</option>
              <option value="埼玉県">埼玉県</option>
              <option value="千葉県">千葉県</option>
              <option value="東京都">東京都</option>
              <option value="神奈川県">神奈川県</option>
              <option value="新潟県">新潟県</option>
              <option value="富山県">富山県</option>
              <option value="石川県">石川県</option>
              <option value="福井県">福井県</option>
              <option value="山梨県">山梨県</option>
              <option value="長野県">長野県</option>
              <option value="岐阜県">岐阜県</option>
              <option value="静岡県">静岡県</option>
              <option value="愛知県">愛知県</option>
              <option value="三重県">三重県</option>
              <option value="滋賀県">滋賀県</option>
              <option value="京都府">京都府</option>
              <option value="大阪府">大阪府</option>
              <option value="兵庫県">兵庫県</option>
              <option value="奈良県">奈良県</option>
              <option value="和歌山県">和歌山県</option>
              <option value="鳥取県">鳥取県</option>
              <option value="島根県">島根県</option>
              <option value="岡山県">岡山県</option>
              <option value="広島県">広島県</option>
              <option value="山口県">山口県</option>
              <option value="徳島県">徳島県</option>
              <option value="香川県">香川県</option>
              <option value="愛媛県">愛媛県</option>
              <option value="高知県">高知県</option>
              <option value="福岡県">福岡県</option>
              <option value="佐賀県">佐賀県</option>
              <option value="長崎県">長崎県</option>
              <option value="熊本県">熊本県</option>
              <option value="大分県">大分県</option>
              <option value="宮崎県">宮崎県</option>
              <option value="鹿児島県">鹿児島県</option>
              <option value="沖縄県">沖縄県</option>
            </select>
          </div>

          <div class="formGroup">
            <fieldset class="radioFieldset">
              <legend>参加確度 <span class="required">*</span></legend>
              <div class="radioGroup">
                <label class="radioLabel">
                  <input
                    type="radio"
                    name="entryParticipationRate"
                    value="99%"
                    bind:group={entryForm.participationRate}
                    required
                    disabled={isSubmitting}
                  />
                  99%
                </label>
                <label class="radioLabel">
                  <input
                    type="radio"
                    name="entryParticipationRate"
                    value="75%"
                    bind:group={entryForm.participationRate}
                    required
                    disabled={isSubmitting}
                  />
                  75%
                </label>
                <label class="radioLabel">
                  <input
                    type="radio"
                    name="entryParticipationRate"
                    value="50%"
                    bind:group={entryForm.participationRate}
                    required
                    disabled={isSubmitting}
                  />
                  50%
                </label>
                <label class="radioLabel">
                  <input
                    type="radio"
                    name="entryParticipationRate"
                    value="30%"
                    bind:group={entryForm.participationRate}
                    required
                    disabled={isSubmitting}
                  />
                  30%
                </label>
              </div>
              <p class="fieldNote">※当日晴れである前提で現在の想定で構いません</p>
            </fieldset>
          </div>

          <div class="formGroup">
            <label for="entryCompanions">同行者数</label>
            <input
              type="number"
              id="entryCompanions"
              bind:value={entryForm.companions}
              min="0"
              max="10"
              disabled={isSubmitting}
              placeholder="0"
            />
          </div>

          <div class="formGroup">
            <label for="entryRemarks">備考</label>
            <textarea
              id="entryRemarks"
              rows="3"
              bind:value={entryForm.remarks}
              disabled={isSubmitting}
              placeholder="何かあれば入力ください"
            ></textarea>
          </div>

          <!-- reCAPTCHA -->
          <div class="formGroup recaptchaContainer">
            <div id="entry-recaptcha"></div>
          </div>

          <p class="privacyNotice">
            ご入力いただいた個人情報は、参加申し込みの受付およびイベント運営のために利用します。詳しくは<a href="/privacy/">プライバシーポリシー</a>をご確認ください。
          </p>

          <div class="formActions">
            <button
              type="submit"
              class="btnSubmit"
              disabled={isSubmitting}
            >
              {#if isSubmitting}
                送信中...
              {:else}
                参加表明を送信
              {/if}
            </button>
          </div>

          <div class="formNote">
            <p>※ 自動返信メールは送信されません。数日経っても参加者が更新されない場合は他の手段で一報頂けると助かります。</p>
          </div>

          {#if submitError}
            <div class="alertError">
              <span class="material-icons">error</span>
              {submitError}
            </div>
          {/if}
        </form>
        {/if}
      </div>
    </div>
  </div>
{/if}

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

  .countdown {
    margin-top: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #fff;
    font-size: 1rem;
  }

  .countdown svg {
    width: 1.2rem;
    height: 1.2rem;
  }

  .section {
    padding: 60px 0;
    background-color: #f9f9f9;
  }

  .section-gray {
    background-color: #F5F5F5;
  }

  .sectionTitle {
    font-size: 2rem;
    font-weight: bold;
    text-align: center;
    margin-bottom: 40px;
    color: #333;
  }

  .eventTable {
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
    border-collapse: collapse;
    background-color: #f9f9f9;
    border: 2px solid #ccc;
    border-radius: 5px;
    overflow: hidden;
    box-sizing: border-box;
  }

  .eventTable th {
    background-color: #f5f5f5;
    padding: 20px;
    text-align: left;
    font-weight: bold;
    color: #333;
    border-bottom: 1px solid #ccc;
    width: 30%;
    vertical-align: top;
  }

  .eventTable td {
    padding: 20px;
    border-bottom: 1px solid #ccc;
    color: #333;
    line-height: 1.8;
  }

  .subTextDark {
    display: inline-block;
    font-size: 0.8em;
    line-height: 1.5;
    color: #666;
  }

  .eventTable tr:last-child th,
  .eventTable tr:last-child td {
    border-bottom: none;
  }

  .eventTable tr:hover {
    background-color: #f9f9f9;
  }

  .eventTable a {
    color: #0066cc;
    text-decoration: none;
  }

  .eventTable a:hover {
    color: #0052a3;
    text-decoration: underline;
  }

  @media (max-width: 767px) {
    .eventTable {
      width: 100%;
    }

    .eventTable td {
      padding: 12px 8px;
      font-size: 0.85rem;
    }

    .eventTable th {
      width: 20%;
      padding: 12px 8px;
      font-size: 0.85rem;
    }
  }

  .spreadKitIntro {
    max-width: 900px;
    margin: 0 auto 30px;
    padding: 0 20px;
    text-align: center;
    color: #555;
    font-size: 1.05rem;
  }

  .spreadKitGrid {
    display: grid;
    gap: 30px;
    max-width: 1000px;
    margin: 0 auto;
    padding: 0 20px;
  }

  @media (min-width: 768px) {
    .spreadKitGrid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  .spreadKitItem {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 15px;
    background-color: #fff;
    border: 2px solid #ccc;
    border-radius: 5px;
    padding: 20px;
  }

  .spreadKitItem img {
    width: 100%;
    height: auto;
    border-radius: 5px;
  }

  .spreadKitDownload {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    justify-content: center;
    width: 100%;
  }

  .spreadKitLinkInvite {
    max-width: 600px;
    margin: 30px auto 0;
    padding: 20px;
    background-color: #fff;
    border: 2px solid #ccc;
    border-radius: 5px;
    text-align: center;
  }

  .spreadKitLinkInvite p {
    margin: 0 0 10px;
    color: #555;
  }

  .spreadKitLinkLabel {
    font-weight: bold;
    color: #333 !important;
  }

  .spreadKitLinkInvite .addressContainer {
    justify-content: center;
    margin-bottom: 0;
  }

  /* 参加台数カウンター */
  .counterContentInline {
    padding: 15px 0;
  }

  .counterMainInfo {
    margin-bottom: 15px;
  }

  .counterContentInline .counterNumber {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 10px;
  }

  .counterContentInline .currentCount {
    font-size: 2rem;
    font-weight: bold;
    color: #800000;
  }

  .counterContentInline .countUnit {
    font-size: 1.2rem;
    color: #333;
  }

  .targetInfo {
    font-size: 0.9rem;
    color: #666;
    margin-left: 10px;
  }

  .counterContentInline .bikeBreakdown {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    font-size: 0.9rem;
    color: #666;
  }

  .counterContentInline .progressBarContainer {
    position: relative;
    background-color: #ddd;
    height: 25px;
    border-radius: 5px;
    overflow: hidden;
    margin: 15px 0;
  }

  .counterContentInline .participantListLink {
    margin-top: 10px;
  }

  .counterContentInline .participantListLink a {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #b81c25;
    text-decoration: none;
    font-size: 0.9rem;
    transition: opacity 0.3s;
  }

  .counterContentInline .participantListLink a:hover {
    opacity: 0.7;
  }

  .counterContentInline .participantListLink .participantListPreparing {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #767676;
    font-size: 0.9rem;
  }

  .divider {
    color: #767676;
  }

  .currentCount {
    font-size: 3.5rem;
    font-weight: bold;
    color: #800000;
    font-family: 'Arial Black', Arial, sans-serif;
    line-height: 1.1;
  }

  .countUnit {
    font-size: 1.5rem;
    color: #333;
    margin-left: 5px;
  }

  .progressBarContainer {
    position: relative;
    background-color: #ddd;
    height: 30px;
    border-radius: 5px;
    overflow: hidden;
    margin-bottom: 15px;
  }

  .progressBar {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    border-radius: 5px;
    transition: width 0.5s ease;
    display: flex;
    overflow: hidden;
  }

  .progressBarRX {
    height: 100%;
    background: linear-gradient(90deg, #b81c25 0%, #d42834 100%);
  }

  .progressBarZX10 {
    height: 100%;
    background: linear-gradient(90deg, #333 0%, #666 100%);
  }

  .participantListWrapper {
    margin-top: 15px;
    overflow-x: auto;
  }

  .participantTable {
    width: 100%;
    border-collapse: collapse;
    background-color: #fff;
    font-size: 0.9rem;
  }

  .participantTable th,
  .participantTable td {
    padding: 8px 12px;
    border: 1px solid #e0e0e0;
    text-align: left;
    white-space: nowrap;
  }

  .participantTable th {
    background-color: #f5f5f5;
    color: #333;
    font-weight: bold;
  }

  .participantTable tbody tr:nth-child(even) {
    background-color: #fafafa;
  }

  .newBadge {
    display: inline-block;
    margin-left: 4px;
    padding: 1px 6px;
    border-radius: 3px;
    background-color: #eb1000;
    color: #fff;
    font-size: 0.65rem;
    font-weight: bold;
    vertical-align: middle;
    white-space: nowrap;
  }

  .participantListLink {
    margin-top: 15px;
    text-align: center;
  }

  .participantListLink a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background-color: #f8f9fa;
    color: #495057;
    text-decoration: none;
    border-radius: 5px;
    font-size: 0.9rem;
    font-weight: 500;
    border: 1px solid #dee2e6;
    transition: all 0.2s ease;
  }

  .participantListLink a:hover {
    background-color: #e9ecef;
    color: #212529;
    text-decoration: none;
    transform: translateY(-1px);
  }

  .participantListLink .material-icons {
    font-size: 1rem;
  }

  @media (max-width: 767px) {
    .currentCount {
      font-size: 2.5rem;
    }

    .countUnit {
      font-size: 1.2rem;
    }

    .bikeBreakdown {
      flex-direction: column;
      gap: 5px;
    }

    .divider {
      display: none;
    }

    .participantListLink a {
      font-size: 0.85rem;
      padding: 6px 12px;
    }
  }

  /* 住所コピー機能 */
  .addressContainer {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .copyButton {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    color: #666;
    transition: color 0.3s ease;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .copyButton:hover {
    color: #333;
  }

  .copyButton .material-icons {
    font-size: 18px;
  }

  /* モーダル共通 */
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

  .alreadyEnteredActions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    padding: 0 20px 20px;
    flex-wrap: wrap;
  }

  .emailPlaceholder {
    color: #999;
    font-size: 0.9em;
  }

  /* 参加表明モーダル */
  .entryModalContent {
    background-color: #fff;
    border-radius: 5px;
    padding: 0;
    max-width: 600px;
    width: 95%;
    max-height: 90vh;
    overflow-y: auto;
  }

  .entryModalBody {
    padding: 20px 30px 30px;
    color: #333;
  }

  .entryForm {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .entryForm .formGroup {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .entryForm label {
    font-weight: bold;
    color: #333;
    font-size: 0.95rem;
  }

  .radioFieldset {
    border: none;
    padding: 0;
    margin: 0;
  }

  .radioFieldset legend {
    font-weight: bold;
    color: #333;
    font-size: 0.95rem;
    padding: 0;
    margin-bottom: 6px;
  }

  .entryForm .required {
    color: #b81c25;
    font-size: 0.9em;
  }

  .entryForm input,
  .entryForm select,
  .entryForm textarea {
    padding: 10px 12px;
    border: 1px solid #ddd;
    border-radius: 5px;
    font-size: 0.95rem;
    font-family: inherit;
    transition: border-color 0.3s ease;
  }

  .entryForm input::placeholder,
  .entryForm textarea::placeholder {
    color: #767676;
    opacity: 1;
  }

  .entryForm input:focus,
  .entryForm select:focus,
  .entryForm textarea:focus {
    outline: none;
    border-color: #b81c25;
    box-shadow: 0 0 0 2px rgba(235, 16, 0, 0.1);
  }

  .entryForm input:disabled,
  .entryForm select:disabled,
  .entryForm textarea:disabled {
    background-color: #f5f5f5;
    cursor: not-allowed;
  }

  .entryForm textarea {
    resize: vertical;
    min-height: 80px;
  }

  .entryForm select#entryPrefecture {
    max-width: 240px;
  }

  .entryForm input#entryCompanions {
    max-width: 100px;
  }

  .fieldNote {
    font-size: 0.75rem;
    color: #666;
    margin: 2px 0 0 0;
    line-height: 1.3;
  }

  .radioGroup {
    display: flex;
    gap: 15px;
    flex-wrap: wrap;
    margin-top: 5px;
  }

  .radioLabel {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: normal;
    cursor: pointer;
    font-size: 0.95rem;
  }

  .radioLabel input[type="radio"] {
    width: auto;
    margin: 0;
    transform: scale(0.9);
  }

  .recaptchaContainer {
    display: flex;
    justify-content: center;
    margin: 15px 0;
  }

  .formActions {
    display: flex;
    justify-content: center;
    margin-top: 10px;
  }

  .btnSubmit {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 30px;
    background-color: #b81c25;
    color: #fff;
    border: none;
    border-radius: 5px;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .btnSubmit:hover:not(:disabled) {
    background-color: #901a20;
    transform: translateY(-1px);
  }

  .btnSubmit:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .submitComplete {
    text-align: center;
    padding: 40px 20px;
  }

  .submitCompleteIcon {
    font-size: 4rem;
    color: #28a745;
  }

  .submitComplete h4 {
    font-size: 1.4rem;
    margin: 15px 0 10px;
    color: #333;
  }

  .submitComplete p {
    color: #555;
    margin: 5px 0;
  }

  .submitCompleteNote {
    font-size: 0.85rem;
    color: #767676;
    margin: 20px 0;
    line-height: 1.8;
  }

  .submitCompleteWarning {
    font-size: 0.85rem;
    color: #7a5600;
    background: #fff8e1;
    border: 1px solid #ffca28;
    border-radius: 6px;
    padding: 12px 14px;
    margin: 16px 0;
    line-height: 1.8;
    text-align: left;
  }

  .submitCompleteWarning a {
    color: #7a5600;
    text-decoration: underline;
  }

  .submitComplete .btn {
    margin-top: 10px;
  }

  .alertError {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px;
    border-radius: 5px;
    margin-top: 15px;
    font-size: 0.9rem;
    background-color: #f8d7da;
    color: #721c24;
    border: 1px solid #f5c6cb;
  }

  .alertError .material-icons {
    font-size: 1.1rem;
    margin-right: 8px;
    vertical-align: middle;
  }

  .privacyNotice {
    margin: 10px 0 0;
    text-align: center;
    font-size: 0.8rem;
    color: #666;
  }

  .privacyNotice a {
    color: #b81c25;
    text-decoration: underline;
  }

  .privacyNotice a:hover {
    color: #8a1019;
  }

  .formNote {
    margin-top: 10px;
    text-align: center;
  }

  .formNote p {
    margin: 0;
    font-size: 0.85rem;
    color: #666;
    font-style: italic;
  }

  @media (max-width: 767px) {
    .entryModalContent {
      width: 100%;
      max-width: none;
      margin: 10px;
      max-height: 95vh;
    }

    .entryModalBody {
      padding: 15px 20px 20px;
    }

    .entryForm {
      gap: 15px;
    }

    .entryForm input,
    .entryForm select,
    .entryForm textarea {
      font-size: 16px; /* iOS zoom防止 */
    }

    .radioGroup {
      flex-direction: column;
      gap: 8px;
    }

    .btnSubmit {
      width: 100%;
      justify-content: center;
    }
  }

  .entryNote {
    font-size: 0.9rem;
    color: #666;
    margin-bottom: 15px;
    line-height: 1.6;
  }

  .entryButton {
    background-color: #b81c25;
    border: 2px solid #b81c25;
    border-radius: 5px;
    font-weight: bold;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 30px;
    font-size: 1.1rem;
    color: #fff;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-bottom: 20px;
  }

  .entryButton:hover {
    background-color: #901a20;
    border-color: #901a20;
  }

  @media (max-width: 767px) {
    .entryButton {
      width: 100%;
      padding: 12px 20px;
      font-size: 1rem;
    }
  }

  /* Event conditions styling */
  .event-conditions {
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 8px;
    padding: 20px;
    margin: 0;
  }

  .event-conditions dt {
    font-size: 1.1rem;
    font-weight: bold;
    color: #212529;
    margin-bottom: 25px;
    padding-bottom: 10px;
    border-bottom: 2px solid #333;
    text-align: center;
  }

  .event-conditions dd {
    margin: 0;
  }

  .event-conditions ol {
    margin: 0 0 20px 0;
    padding-left: 25px;
    counter-reset: item;
  }

  .event-conditions ol li {
    margin-bottom: 12px;
    line-height: 1.6;
    color: #495057;
    font-size: 0.95rem;
    position: relative;
    padding-left: 5px;
  }

  .event-conditions ol li::marker {
    color: #333;
    font-weight: bold;
  }

  .event-conditions .note {
    margin: 20px 0 15px 0;
    padding: 12px;
    background: #f5f5f5;
    border-left: 4px solid #666;
    color: #333;
    font-size: 0.9rem;
    line-height: 1.5;
  }

  .event-conditions .signature {
    text-align: right;
    font-style: italic;
    color: #595959;
    margin: 10px 0 0 0;
    font-size: 0.95rem;
  }

  @media (max-width: 767px) {
    .event-conditions {
      padding: 15px;
    }

    .event-conditions dt {
      font-size: 1rem;
    }

    .event-conditions ol li {
      font-size: 0.9rem;
      margin-bottom: 10px;
    }

    .event-conditions .note {
      font-size: 0.85rem;
      padding: 10px;
    }
  }
</style>
