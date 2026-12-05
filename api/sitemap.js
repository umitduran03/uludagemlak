// /sitemap.xml -> Dinamik XML + Google Image Sitemap (Ana sayfa + 16 SEO sayfası + tüm canlı Firestore ilanları)
const {
  fetchAllListingsMeta,
  buildSitemapXml,
} = require('../lib/seo-engine');

module.exports = async (req, res) => {
  try {
    const listings = await fetchAllListingsMeta();
    const xml = buildSitemapXml(listings);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=3600');
    res.end(xml);
  } catch (err) {
    console.error('api/sitemap error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Sitemap üretilemedi');
  }
};
