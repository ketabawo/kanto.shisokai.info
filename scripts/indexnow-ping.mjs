import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const HOST = 'kanto.shisokai.info';
const KEY = '2eb540163a2bbc37be509e61ad4fd2bd';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemapPath = resolve(__dirname, '..', 'build', 'sitemap.txt');
const urlList = readFileSync(sitemapPath, 'utf-8')
  .split('\n')
  .map(line => line.trim())
  .filter(Boolean);

if (urlList.length === 0) {
  console.error('sitemap.txt からURLが取得できませんでした');
  process.exit(1);
}

try {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList
    })
  });

  if (res.ok) {
    console.log(`✅ IndexNow通知完了 (${urlList.length}件, status: ${res.status})`);
  } else {
    console.error(`⚠️ IndexNow通知に失敗 (status: ${res.status})`);
    console.error(await res.text());
  }
} catch (err) {
  console.error(`⚠️ IndexNow通知でエラー: ${err.message}`);
}
