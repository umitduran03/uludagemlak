// ============================================================
// Uludağ Emlak — IndexNow Toplu URL Bildirim Aracı
// Canlı sitemap.xml üzerindeki tüm URL'leri (ana sayfa, 16 kategori/mahalle,
// ve tüm canlı ilan sayfaları) Bing, Yandex, ChatGPT Search ve DuckDuckGo'ya bildirir.
// Kullanım: node scripts/submit-indexnow.mjs
// ============================================================

const HOST = 'www.uludagemlakk.com';
const KEY = '8e4c9a2d7f1b6e3a5c0d9f8e2b4a7c1d';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

async function main() {
  const keyRes = await fetch(`${KEY_LOCATION}?cb=${Date.now()}`, {
    headers: { 'Cache-Control': 'no-cache' },
  });
  const keyBody = keyRes.status === 200 ? (await keyRes.text()).trim() : '';

  if (keyRes.status !== 200 || keyBody !== KEY) {
    console.error(
      `[IndexNow] Doğrulama dosyası henüz canlıda değil: ${KEY_LOCATION} (status=${keyRes.status}). Önce Vercel deploy tamamlanmalı.`
    );
    process.exit(2);
  }
  console.log(`✅ IndexNow key doğrulandı: ${KEY_LOCATION}`);

  const smRes = await fetch(`${SITEMAP_URL}?cb=${Date.now()}`, {
    headers: { 'Cache-Control': 'no-cache' },
  });
  if (smRes.status !== 200) {
    throw new Error(`Sitemap alınamadı (${SITEMAP_URL}): HTTP ${smRes.status}`);
  }
  const smXml = await smRes.text();
  const urlList = [
    ...new Set([...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())),
  ];

  if (urlList.length === 0) {
    throw new Error('sitemap.xml içinde <loc> bulunamadı.');
  }
  console.log(`📄 Sitemap içinden ${urlList.length} canlı URL çıkarıldı.`);

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  const respText = await res.text();
  if (res.status === 200 || res.status === 202) {
    console.log(
      `🚀 IndexNow gönderimi kabul edildi! HTTP ${res.status} — ${urlList.length} URL Bing / ChatGPT Search / DuckDuckGo / Yandex'e iletildi.`
    );
  } else {
    console.error(`❌ IndexNow hatası HTTP ${res.status}: ${respText || '(boş yanıt)'}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ IndexNow hatası:', err);
  process.exit(1);
});
