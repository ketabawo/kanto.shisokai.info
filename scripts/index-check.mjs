import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const keyPath = resolve(__dirname, '..', 'gcp-service-account.json');

let sa;
try {
  sa = JSON.parse(readFileSync(keyPath, 'utf-8'));
} catch (err) {
  console.error(`gcp-service-account.json が見つかりません(${keyPath}): ${err.message}`);
  process.exit(1);
}

const BASE_URL = 'https://kanto.shisokai.info';
const SITE_URL = `${BASE_URL}/`;

function base64url(input) {
  return Buffer.from(input).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function getAccessToken() {
  const header = { alg: 'RS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const claim = {
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  };
  const unsigned = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(claim))}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = signer.sign(sa.private_key).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const jwt = `${unsigned}.${signature}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`アクセストークン取得失敗: ${JSON.stringify(data)}`);
  return data.access_token;
}

async function getSitemapPaths() {
  const fallback = ['/', '/about/', '/voices/', '/media/', '/faqs/', '/contact/', '/history/', '/history/1st/', '/history/2nd/', '/history/3rd/', '/history/4th/', '/history/5th/', '/history/6th/'];
  try {
    const res = await fetch(`${BASE_URL}/sitemap.xml`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
    if (paths.length === 0) throw new Error('sitemap.xmlに<loc>が見つからない');
    return paths;
  } catch (err) {
    console.warn(`[index-check] sitemap.xml取得に失敗、フォールバックリストを使用: ${err.message}`);
    return fallback;
  }
}

async function inspectUrl(token, url) {
  const res = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: SITE_URL })
  });
  const data = await res.json();
  if (!res.ok) {
    return { error: data.error?.message || JSON.stringify(data) };
  }
  const r = data.inspectionResult?.indexStatusResult || {};
  return {
    coverageState: r.coverageState || '不明',
    verdict: r.verdict || '不明',
    robotsTxtState: r.robotsTxtState,
    lastCrawlTime: r.lastCrawlTime || null,
    googleCanonical: r.googleCanonical,
    userCanonical: r.userCanonical,
    link: data.inspectionResult?.inspectionResultLink
  };
}

const icon = (coverageState) => {
  if (!coverageState) return '⚪';
  if (coverageState.toLowerCase().includes('submitted and indexed') || coverageState === 'Indexed, not submitted in sitemap') return '🟢';
  if (coverageState.toLowerCase().includes('crawled') || coverageState.toLowerCase().includes('discovered')) return '🟡';
  return '🔴';
};

console.log('\nGoogle Search Console — URL Inspection\n');
console.log('Checking...\n');

const token = await getAccessToken();
const paths = await getSitemapPaths();

const results = [];
for (const path of paths) {
  const url = `${BASE_URL}${path}`;
  const r = await inspectUrl(token, url);
  results.push({ path, ...r });
  if (r.error) {
    console.log(`X ${path.padEnd(16)} | エラー: ${r.error}`);
  } else {
    console.log(`${icon(r.coverageState)} ${path.padEnd(16)} | ${r.coverageState.padEnd(32)} | 前回クロール: ${r.lastCrawlTime ? r.lastCrawlTime.slice(0, 10) : 'なし'}`);
  }
  // API日次/分次クォータに配慮して軽くウェイトを入れる
  await new Promise((resolve) => setTimeout(resolve, 300));
}

const indexedCount = results.filter(r => r.coverageState?.toLowerCase().includes('indexed') && !r.coverageState?.toLowerCase().includes('not indexed')).length;
console.log(`\n登録済み: ${indexedCount} / ${results.length}`);
