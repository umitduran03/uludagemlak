// ============================================================
// Uludağ Emlak — Statik SEO Sayfa & Sitemap Üreticisi
// 16 kategori/mahalle/rehber/kurumsal sayfayı fiziksel klasör olarak
// (<slug>/index.html) + kökte güncel sitemap.xml dosyasını üretir.
// Kullanım: node scripts/generate-static-pages.js
// ============================================================

const fs = require('fs');
const path = require('path');
const {
  CATEGORY_PAGES,
  fetchAllListingsMeta,
  buildSitemapXml,
} = require('../lib/seo-engine');
const { renderCategoryPageHtml } = require('../api/sayfa');

const ROOT = path.resolve(__dirname, '..');

async function main() {
  const listings = await fetchAllListingsMeta();
  console.log(`Fetched ${listings.length} live listings from Firestore.`);

  // 1. 16 kategori/mahalle/rehber/kurumsal statik HTML sayfasını üret
  for (const page of CATEGORY_PAGES) {
    const dir = path.join(ROOT, page.slug);
    fs.mkdirSync(dir, { recursive: true });
    const html = renderCategoryPageHtml(page.slug, listings, { assetPrefix: '../' });
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  }
  console.log(`✅ Generated ${CATEGORY_PAGES.length} static category/guide directories.`);

  // 2. Güncel sitemap.xml üret (ana sayfa + 16 sayfa + tüm canlı ilanlar)
  const xml = buildSitemapXml(listings);
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml, 'utf8');
  console.log(`✅ Generated sitemap.xml with ${1 + CATEGORY_PAGES.length + listings.length} URLs.`);
}

main().catch((err) => {
  console.error('❌ Generation failed:', err);
  process.exit(1);
});
