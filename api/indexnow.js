// /api/indexnow -> Yeni veya güncellenen ilan/sayfa URL'lerini anında IndexNow'a bildirir
const {
  SITE_URL,
  INDEXNOW_KEY,
  CATEGORY_PAGES,
  createListingSlug,
  fetchAllListingsMeta,
} = require('../lib/seo-engine');

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100000) raw = raw.slice(0, 100000);
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed. Use POST.' }));
    return;
  }

  const originHeader = String(req.headers.origin || '');
  if (
    originHeader &&
    !/^https:\/\/(www\.)?uludagemlakk\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(originHeader)
  ) {
    res.statusCode = 403;
    res.end(JSON.stringify({ ok: false, error: 'Forbidden origin' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    let urlList = Array.isArray(body.urls) ? body.urls.filter((u) => typeof u === 'string') : [];

    if (urlList.length === 0) {
      const listings = await fetchAllListingsMeta();
      urlList = [
        `${SITE_URL}/`,
        ...CATEGORY_PAGES.map((p) => `${SITE_URL}/${p.slug}`),
        ...listings.map((l) => `${SITE_URL}/ilan/${createListingSlug(l)}`),
      ];
    }

    // Yalnızca kendi domainimiz altındaki URL'leri kabul et
    const safeUrls = [...new Set(urlList.filter((u) => u.startsWith(SITE_URL)))].slice(0, 500);
    if (safeUrls.length === 0) {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'No valid URLs for www.uludagemlakk.com' }));
      return;
    }

    const payload = {
      host: 'www.uludagemlakk.com',
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList: safeUrls,
    };

    const apiRes = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });

    const respText = await apiRes.text();
    res.statusCode = apiRes.ok ? 200 : apiRes.status;
    res.end(
      JSON.stringify({
        ok: apiRes.ok,
        status: apiRes.status,
        submitted: safeUrls.length,
        response: respText || null,
      })
    );
  } catch (err) {
    console.error('api/indexnow error:', err);
    res.statusCode = 500;
    res.end(JSON.stringify({ ok: false, error: err.message }));
  }
};
