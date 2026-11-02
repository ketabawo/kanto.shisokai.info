/**
 * 参加表明フォーム → スプレッドシート記録用 Google Apps Script
 *
 * セットアップ手順は gas/README.md を参照。
 * このファイルはスプレッドシートに紐づく Apps Script エディタに
 * そのままコピー&ペーストして使う。
 *
 * 記録先タブ名はサイト側（src/lib/entryConfig.ts）から指定される。
 * 開催回が変わってもこのスクリプトは書き換え不要（タブが無ければ自動作成）。
 *
 * doGet は「現在の参加台数」表示のためビルド時（vite.config.ts、Node環境）から
 * のみ呼ばれる。ブラウザから直接fetchすることは想定していない
 * （GASのレスポンスはCORSヘッダーを返さないため）。
 */

const DEFAULT_SHEET_NAME = '未分類';

function doPost(e) {
  const data = JSON.parse(e.postData.contents);

  if (!verifyRecaptcha(data['g-recaptcha-response'])) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: 'recaptcha verification failed' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const sheetName = sanitizeSheetName(data.sheetName) || DEFAULT_SHEET_NAME;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);

  // メールアドレスが既存行と一致する場合、重複の可能性をフラグするだけで
  // 上書き・削除はしない（判断は人間が手動で行う）
  const duplicateNote = findDuplicateByEmail(sheet, data.email);

  sheet.appendRow([
    data.timestamp || '',
    data.name || '',
    data.handleName || '',
    data.email || '',
    data.bikeModel || '',
    data.prefecture || '',
    data.participationRate || '',
    data.companions || '',
    data.remarks || '',
    duplicateNote
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ result: 'success' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// reCAPTCHAトークンをGoogleのsiteverify APIで検証する。
// シークレットキーはコードに書かず、スクリプトプロパティ(RECAPTCHA_SECRET_KEY)から読む
// （Apps Scriptエディタの「プロジェクトの設定 > スクリプト プロパティ」で設定）
function verifyRecaptcha(token) {
  if (!token) return false;

  const secret = PropertiesService.getScriptProperties().getProperty('RECAPTCHA_SECRET_KEY');
  if (!secret) return false;

  const response = UrlFetchApp.fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'post',
    payload: { secret: secret, response: token },
    muteHttpExceptions: true
  });

  const result = JSON.parse(response.getContentText());
  return result.success === true;
}

// 同じメールアドレスの既存行があれば行番号付きのフラグ文言を返す
function findDuplicateByEmail(sheet, rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!email) return '';

  const values = sheet.getDataRange().getValues();
  for (let i = 0; i < values.length; i++) {
    const existingEmail = String(values[i][3] || '').trim().toLowerCase();
    if (existingEmail && existingEmail === email) {
      return `⚠️ ${i + 1}行目と重複の可能性`;
    }
  }
  return '';
}

// 現在の参加台数・参加予定者一覧の取得用。?sheet=第7回 のように対象タブを指定して呼ぶ
// 参加者一覧に含めるのは表示用の項目のみ（メールアドレス等の個人情報は含めない）
function doGet(e) {
  const sheetName = sanitizeSheetName(e.parameter.sheet) || DEFAULT_SHEET_NAME;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);

  let rx = 0;
  let zx10 = 0;
  const participants = [];

  if (sheet) {
    const values = sheet.getDataRange().getValues();
    // bikeModel列（E列）の値で判定するため、ヘッダー行や空行は自然に除外される
    values.forEach((row) => {
      const bikeModel = row[4];
      if (bikeModel !== 'GPZ1000RX' && bikeModel !== 'ZX-10') return;

      if (bikeModel === 'GPZ1000RX') rx++;
      else zx10++;

      const name = String(row[1] || '').trim();
      const handleName = String(row[2] || '').trim();
      const prefecture = String(row[5] || '').trim();
      const participationRate = formatParticipationRate(row[6]);
      // K列（11列目）は運営が手動で初参加者に印をつける欄。何か入っていれば初参加扱い
      const isNew = String(row[10] || '').trim() !== '';

      participants.push({
        displayName: handleName || name,
        bikeModel: bikeModel,
        prefecture: prefecture,
        participationRate: participationRate,
        isNew: isNew
      });
    });
  }

  const result = {
    total: rx + zx10,
    rx: rx,
    zx10: zx10,
    participants: participants
  };

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// シート名に使えない文字（[ ] * / \ ? : ）を除去し、長さも制限する
function sanitizeSheetName(rawName) {
  if (!rawName) return '';
  return String(rawName).replace(/[\[\]*/\\?:]/g, '').trim().slice(0, 100);
}

// 参加確度は"75%"という文字列で送信されるが、スプレッドシートが
// パーセント書式の数値（0.75）として自動変換してしまう場合があるため、
// 数値ならパーセント表記の文字列に戻す
function formatParticipationRate(value) {
  if (typeof value === 'number') {
    return Math.round(value * 100) + '%';
  }
  return String(value || '').trim();
}
