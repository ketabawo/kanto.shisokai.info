<script lang="ts">
  import { onMount } from 'svelte';

  // 静的HTMLの生ソースにメールアドレスをそのまま残さないため、
  // クライアント側で分割した文字列から組み立てる(簡易的なBOT対策)
  let emailAddress = '';

  onMount(() => {
    const emailUser = 'info';
    const emailDomain = 'shisokai.info';
    emailAddress = `${emailUser}@${emailDomain}`;
  });
</script>

<svelte:head>
  <title>よくある質問 | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング</title>
  <meta name="description" content="GPZ1000RX・ZX-10オーナーズミーティング「始祖会」に関するよくある質問と回答。参加方法、対象車両、開催時期、オフ会の詳細についてお答えします。">
  <link rel="canonical" href="https://kanto.shisokai.info/faqs/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://kanto.shisokai.info/faqs/">
  <meta property="og:title" content="よくある質問 | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング">
  <meta property="og:description" content="GPZ1000RX・ZX-10オーナーズミーティング「始祖会」に関するよくある質問と回答。参加方法、対象車両、開催時期、オフ会の詳細についてお答えします。">
  <meta property="og:image" content="https://kanto.shisokai.info/images/OGP.png">
  <meta property="og:site_name" content="始祖会 Kanto Owners Meeting">
  <meta property="og:locale" content="ja_JP">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="よくある質問 | 始祖会 GPZ1000RX・ZX-10 オーナーズミーティング">
  <meta name="twitter:description" content="GPZ1000RX・ZX-10オーナーズミーティング「始祖会」に関するよくある質問と回答。参加方法、対象車両、開催時期、オフ会の詳細についてお答えします。">
  <meta name="twitter:image" content="https://kanto.shisokai.info/images/OGP.png">
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "始祖会はクラブですか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "始祖会関東はオフ会の名称であって組織名称ではありません。よって参加するにあたって所属組織等の縛りは一切ありません。始祖会関東は参加者全員が主役であり、皆様のおかげで成り立っています。"
        }
      },
      {
        "@type": "Question",
        "name": "始祖会 Kanto Owners Meetingへの参加方法を教えてください",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "ページ内の「参加する」ボタンから必要情報を入力のうえ送信してください。ネット環境がない・ガラケーをご利用中など、フォーム操作が難しい場合はメールでご連絡ください。"
        }
      },
      {
        "@type": "Question",
        "name": "参加費用はかかりますか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "参加は原則無料です。ただし、開催場所によって有料道路通行料や飲食代がかかる場合があります。"
        }
      },
      {
        "@type": "Question",
        "name": "対象車両ではないのですが参加できますか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "申し訳ありません。会場スペースやセキュリティ等の観点から原則としてGPZ1000RXもしくはZX10で来場できる方に限定させていただいております。例外として参加者の同行者に限り対象車以外でも参加可能です。"
        }
      },
      {
        "@type": "Question",
        "name": "どんな人が参加していますか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "GPZ1000RX（ZXT00A / 鯨）とZX-10（ZXT00B / 鯱）のオーナーの方々が参加されています。老若男女、所有歴やノーマル・カスタム不問で、参加される方々は皆、気さくな常識人ばかりです。初参加でもお気軽にご参加ください。女性参加者絶賛大募集中（笑）"
        }
      },
      {
        "@type": "Question",
        "name": "いつ開催されますか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "春（5月頃）をSide-A、秋（11月頃）をSide-Bと称し、定期開催の同一ミーティングとしては珍しい年2回開催です。"
        }
      },
      {
        "@type": "Question",
        "name": "遠方からでも参加できますか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "はい、他地域からの参加も大歓迎です。関東圏外からの参加も可能で他車種のお仲間同行参加も大丈夫です。"
        }
      },
      {
        "@type": "Question",
        "name": "表明無しで参加しても大丈夫ですか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "会場や参加者管理の都合上、参加希望される場合は必ず参加表明連絡をお願いしております。直前まで予定が確定できない方のために当日朝まで参加表明連絡を受け付けております。また、表明は参加を強制するものではないので、予定確定できないけど参加方向で調整中という場合でも気軽に表明してください。"
        }
      },
      {
        "@type": "Question",
        "name": "参加表明後、急遽参加できなくなった場合はどうすればいいですか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "お手数ですがメールでご連絡ください。特別な手続きは不要で、一言ご一報いただければ十分です。"
        }
      },
      {
        "@type": "Question",
        "name": "以前開催してた始祖会と同じですか？",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "主催者が異なるので区別できるよう当会は「始祖会関東」と名乗っております。また、「始祖会」という名前を使うことの許可は頂いております。"
        }
      },
      {
        "@type": "Question",
        "name": "取材について",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "雑誌やYoutube等のメディア取材は大歓迎ですので、お手数ですがお問い合わせよりご連絡お願いいたします。"
        }
      }
    ]
  })}</script>`}
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "始祖会TOP", "item": "https://kanto.shisokai.info/" },
      { "@type": "ListItem", "position": 2, "name": "よくある質問", "item": "https://kanto.shisokai.info/faqs/" }
    ]
  })}</script>`}
</svelte:head>

<section class="pageHero">
  <div class="container">
    <h1 class="pageTitle">よくある質問</h1>
    <p class="pageSubtitle">始祖会関東についてよくいただくご質問にお答えします</p>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="faqContainer">
      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>始祖会はクラブですか？</h2>
        <p class="faqAnswer">始祖会関東はオフ会の名称であって組織名称ではありません。よって参加するにあたって所属組織等の縛りは一切ありません。始祖会関東は参加者全員が主役であり、皆様のおかげで成り立っています。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>始祖会 Kanto Owners Meetingへの参加方法を教えてください</h2>
        <p class="faqAnswer">ページ内の「参加する」ボタンから必要情報を入力のうえ送信してください。ネット環境がない・ガラケーをご利用中など、フォーム操作が難しい場合は{#if emailAddress}<a href="mailto:{emailAddress}">{emailAddress}</a>{:else}<span class="emailPlaceholder">(JavaScriptを有効にしてご覧ください)</span>{/if}までご連絡ください。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>参加費用はかかりますか？</h2>
        <p class="faqAnswer">参加は原則無料です。ただし、開催場所によって有料道路通行料や飲食代がかかる場合があります。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>対象車両ではないのですが参加できますか？</h2>
        <p class="faqAnswer">申し訳ありません。会場スペースやセキュリティ等の観点から原則としてGPZ1000RXもしくはZX10で来場できる方に限定させていただいております。例外として参加者の同行者に限り対象車以外でも参加可能です。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>どんな人が参加していますか？</h2>
        <p class="faqAnswer">GPZ1000RX（ZXT00A / 鯨）とZX-10（ZXT00B / 鯱）のオーナーの方々が参加されています。老若男女、所有歴やノーマル・カスタム不問で、参加される方々は皆、気さくな常識人ばかりです。初参加でもお気軽にご参加ください。女性参加者絶賛大募集中（笑）</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>いつ開催されますか？</h2>
        <p class="faqAnswer">春（5月頃）をSide-A、秋（11月頃）をSide-Bと称し、定期開催の同一ミーティングとしては珍しい年2回開催です。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>遠方からでも参加できますか？</h2>
        <p class="faqAnswer">はい、他地域からの参加も大歓迎です。関東圏外からの参加も可能で他車種のお仲間同行参加も大丈夫です。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>表明無しで参加しても大丈夫ですか？</h2>
        <p class="faqAnswer">会場や参加者管理の都合上、参加希望される場合は必ず参加表明連絡をお願いしております。直前まで予定が確定できない方のために当日朝まで参加表明連絡を受け付けております。また、表明は参加を強制するものではないので、予定確定できないけど参加方向で調整中という場合でも気軽に表明してください。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>参加表明後、急遽参加できなくなった場合はどうすればいいですか？</h2>
        <p class="faqAnswer">お手数ですが{#if emailAddress}<a href="mailto:{emailAddress}">{emailAddress}</a>{:else}<span class="emailPlaceholder">(JavaScriptを有効にしてご覧ください)</span>{/if}までご連絡ください。特別な手続きは不要で、一言ご一報いただければ十分です。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>以前開催してた始祖会と同じですか？</h2>
        <p class="faqAnswer">主催者が異なるので区別できるよう当会は「始祖会関東」と名乗っております。また、「始祖会」という名前を使うことの許可は頂いております。</p>
      </div>

      <div class="faqItem">
        <h2 class="faqQuestion"><span class="material-icons">quiz</span>取材について</h2>
        <p class="faqAnswer">雑誌やYoutube等のメディア取材は大歓迎ですので、お手数ですが<a href="/contact/">お問い合わせ</a>よりご連絡お願いいたします。</p>
      </div>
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
    background: linear-gradient(135deg, #eb1000 0%, #c00000 100%);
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
    max-width: 900px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .faqContainer {
    display: grid;
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .faqItem {
    background-color: #fff;
    border: 2px solid #ccc;
    border-radius: 5px;
    padding: 20px 25px;
    transition: all 0.3s ease;
  }

  .faqItem:hover {
    border-color: #b81c25;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .faqQuestion {
    font-size: 1rem;
    font-weight: bold;
    color: #333;
    margin: 0 0 10px 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .faqQuestion .material-icons {
    color: #b81c25;
    font-size: 1.3rem;
    flex-shrink: 0;
  }

  .faqAnswer {
    margin: 0;
    padding-left: 32px;
    line-height: 1.8;
    color: #555;
  }

  .faqAnswer a {
    color: #b81c25;
    text-decoration: underline;
  }

  .emailPlaceholder {
    color: #999;
    font-size: 0.9em;
  }

  .faqAnswer a:hover {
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
      font-size: 2rem;
    }

    .section {
      padding: 40px 0;
    }

    .faqItem {
      padding: 15px 20px;
    }
  }
</style>
