// /ilan-gorsel/:id.webp -> Firestore base64 thumbnail binary görsel sunucusu
const { fetchListingThumbnail, getQueryParam } = require('../lib/seo-engine');

module.exports = async (req, res) => {
  try {
    const rawId = getQueryParam(req, 'id');
    const id = rawId.replace(/\.(webp|jpe?g|png)$/i, '').trim();

    if (!id) {
      res.statusCode = 302;
      res.setHeader('Location', '/logo.png');
      res.end();
      return;
    }

    const dataUri = await fetchListingThumbnail(id);
    if (!dataUri || typeof dataUri !== 'string') {
      res.statusCode = 302;
      res.setHeader('Location', '/logo.png');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.end();
      return;
    }

    const match = dataUri.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      res.statusCode = 302;
      res.setHeader('Location', '/logo.png');
      res.end();
      return;
    }

    const mimeType = match[1];
    const buffer = Buffer.from(match[2], 'base64');

    res.statusCode = 200;
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Length', buffer.length);
    res.setHeader(
      'Cache-Control',
      'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000'
    );
    res.end(buffer);
  } catch (err) {
    console.error('api/ilan-gorsel error:', err);
    res.statusCode = 302;
    res.setHeader('Location', '/logo.png');
    res.end();
  }
};
