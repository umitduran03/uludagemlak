// Ortak SEO, GEO, Firestore REST İstemcisi ve SSR HTML Motoru - Uludağ Emlak
const { CATEGORY_PAGES, PAGES_MAP } = require('./pages-data');

const SITE_URL = 'https://www.uludagemlakk.com';
const SITE_NAME = 'Uludağ Emlak';
const PROJECT_ID = 'uludagemlak-b5c3d';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const INDEXNOW_KEY = '8e4c9a2d7f1b6e3a5c0d9f8e2b4a7c1d';

const META_CACHE = { data: null, expiresAt: 0 };
const DETAIL_CACHE = new Map();
const THUMB_CACHE = new Map();
const META_TTL_MS = 30 * 1000;
const DETAIL_TTL_MS = 60 * 1000;

const LISTING_TYPE_LABELS = {
  satilik: 'Satılık',
  kiralik: 'Kiralık',
  gunluk: 'Günlük Kiralık',
};

const PROPERTY_TYPE_LABELS = {
  daire: 'Daire',
  villa: 'Villa',
  mustakil: 'Müstakil Ev',
  arsa: 'Arsa',
  tarla: 'Tarla',
  bahce: 'Bağ / Bahçe',
  dukkan: 'Dükkan',
  ofis: 'Ofis',
  devren: 'Devren / İş Yeri',
};

const HEATING_TYPE_LABELS = {
  dogalgaz: 'Doğalgaz',
  kombi: 'Kombi',
  soba: 'Soba',
  merkezi: 'Merkezi',
  klima: 'Klima',
  yerden: 'Yerden Isıtma',
  jeotermal: 'Jeotermal (Sanjet vb.)',
};

const FURNISHED_LABELS = {
  evet: 'Eşyalı',
  hayir: 'Eşyasız',
};

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugifyTR(text) {
  if (!text) return '';
  const map = {
    'ç': 'c', 'Ç': 'c',
    'ğ': 'g', 'Ğ': 'g',
    'ı': 'i', 'İ': 'i', 'I': 'i',
    'ö': 'o', 'Ö': 'o',
    'ş': 's', 'Ş': 's',
    'ü': 'u', 'Ü': 'u',
  };
  return String(text)
    .replace(/[çÇğĞıİIöÖşŞüÜ]/g, (ch) => map[ch] || ch)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function createListingSlug(listing) {
  const typePart = slugifyTR(listing.listingType || 'emlak');
  const propPart = slugifyTR(listing.propertyType || 'ilan');
  const titlePart = slugifyTR(listing.title || 'sandikli-emlak').slice(0, 72).replace(/-+$/g, '');
  const prefix = `sandikli-${typePart}-${propPart}-${titlePart}`.replace(/-{2,}/g, '-');
  return `${prefix}--${listing.id}`;
}

function extractIdFromSlug(slug) {
  if (!slug) return '';
  const clean = String(slug).split('?')[0].replace(/\/+$/, '');
  if (clean.includes('--')) {
    return clean.split('--').pop();
  }
  const parts = clean.split('-');
  return parts[parts.length - 1] || clean;
}

function formatPrice(price, listingType) {
  const num = Number(price) || 0;
  const formatted = new Intl.NumberFormat('tr-TR').format(num) + ' ₺';
  if (listingType === 'kiralik') return formatted + '/ay';
  if (listingType === 'gunluk') return formatted + '/gün';
  return formatted;
}

function formatDateTR(isoString) {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function getYouTubeEmbedUrl(url) {
  if (!url) return '';
  const patterns = [
    /[?&]v=([^&]+)/,
    /youtu\.be\/([^?&]+)/,
    /embed\/([^?&]+)/,
    /shorts\/([^?&]+)/,
  ];
  for (const re of patterns) {
    const m = String(url).match(re);
    if (m && m[1]) return `https://www.youtube.com/embed/${m[1]}`;
  }
  return '';
}

function parseFirestoreField(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map(parseFirestoreField);
  }
  if ('mapValue' in val) {
    const out = {};
    const fields = val.mapValue.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = parseFirestoreField(v);
    }
    return out;
  }
  return null;
}

function parseFirestoreDoc(doc) {
  if (!doc || !doc.name) return null;
  const id = doc.name.split('/').pop();
  const fields = doc.fields || {};
  const obj = { id };
  for (const [k, v] of Object.entries(fields)) {
    obj[k] = parseFirestoreField(v);
  }
  obj.createdAt = obj.createdAt || doc.createTime || null;
  obj.updatedAt = obj.updatedAt || doc.updateTime || obj.createdAt || null;
  return obj;
}

async function fetchAllListingsMeta(options = {}) {
  const { includeArchived = false } = options;
  if (!includeArchived && META_CACHE.data && META_CACHE.expiresAt > Date.now()) {
    return META_CACHE.data.slice();
  }
  const fields = [
    'title',
    'price',
    'location',
    'listingType',
    'propertyType',
    'rooms',
    'area',
    'floor',
    'buildingAge',
    'heatingType',
    'description',
    'imageCount',
    'videoUrl',
    'adaParsel',
    'imarDurumu',
    'furnished',
    'archived',
    'archivedAt',
    'createdAt',
    'updatedAt',
  ];
  const maskQuery = fields.map((f) => `mask.fieldPaths=${encodeURIComponent(f)}`).join('&');
  const allDocs = [];
  let pageToken = '';
  const maxPages = 5;

  try {
    for (let page = 0; page < maxPages; page++) {
      const tokenPart = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '';
      const url = `${FIRESTORE_BASE}/listings?pageSize=100&${maskQuery}${tokenPart}`;
      const res = await fetch(url);
      if (!res.ok) break;
      const json = await res.json();
      const docs = Array.isArray(json.documents) ? json.documents : [];
      allDocs.push(...docs);
      if (!json.nextPageToken) break;
      pageToken = json.nextPageToken;
    }
    const parsed = allDocs
      .map(parseFirestoreDoc)
      .filter(Boolean)
      .filter((item) => (includeArchived ? true : !item.archived));
    parsed.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    if (!includeArchived) {
      META_CACHE.data = parsed.slice();
      META_CACHE.expiresAt = Date.now() + META_TTL_MS;
    }
    return parsed;
  } catch (err) {
    console.error('fetchAllListingsMeta error:', err);
    return [];
  }
}

async function fetchListingById(id) {
  if (!id) return null;
  const cached = DETAIL_CACHE.get(id);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  try {
    const [docRes, imgRes] = await Promise.all([
      fetch(`${FIRESTORE_BASE}/listings/${encodeURIComponent(id)}`),
      fetch(`${FIRESTORE_BASE}/listings/${encodeURIComponent(id)}/images?pageSize=30`).catch(() => null),
    ]);
    if (!docRes.ok) return null;
    const docJson = await docRes.json();
    const listing = parseFirestoreDoc(docJson);
    if (!listing) return null;

    // Alt koleksiyondan galeri fotoğraflarını yükle
    let images = [];
    try {
      if (imgRes && imgRes.ok) {
        const imgJson = await imgRes.json();
        const chunks = (imgJson.documents || [])
          .map(parseFirestoreDoc)
          .filter(Boolean)
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        for (const c of chunks) {
          if (Array.isArray(c.images)) {
            images = images.concat(c.images);
          }
        }
      }
    } catch (imgErr) {
      console.error('fetchListingById image chunks error:', imgErr);
    }

    if (images.length === 0 && Array.isArray(listing.images) && listing.images.length > 0) {
      images = listing.images;
    }
    if (images.length === 0 && listing.thumbnail) {
      images = [listing.thumbnail];
    }
    listing.images = images;
    if (DETAIL_CACHE.size > 40) DETAIL_CACHE.clear();
    DETAIL_CACHE.set(id, { value: listing, expiresAt: Date.now() + DETAIL_TTL_MS });
    return listing;
  } catch (err) {
    console.error('fetchListingById error:', err);
    return null;
  }
}

async function fetchListingThumbnail(id) {
  if (!id) return null;
  const cached = THUMB_CACHE.get(id);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  try {
    const res = await fetch(
      `${FIRESTORE_BASE}/listings/${encodeURIComponent(id)}?mask.fieldPaths=thumbnail`
    );
    if (!res.ok) return null;
    const json = await res.json();
    const parsed = parseFirestoreDoc(json);
    let result = parsed && parsed.thumbnail ? parsed.thumbnail : null;

    if (!result) {
      // Fallback: ilk chunk
      const imgRes = await fetch(
        `${FIRESTORE_BASE}/listings/${encodeURIComponent(id)}/images?pageSize=1`
      );
      if (imgRes.ok) {
        const imgJson = await imgRes.json();
        const first = (imgJson.documents || []).map(parseFirestoreDoc)[0];
        if (first && Array.isArray(first.images) && first.images[0]) {
          result = first.images[0];
        }
      }
    }
    if (result) {
      if (THUMB_CACHE.size > 60) THUMB_CACHE.clear();
      THUMB_CACHE.set(id, { value: result, expiresAt: Date.now() + DETAIL_TTL_MS });
    }
    return result;
  } catch (err) {
    console.error('fetchListingThumbnail error:', err);
    return null;
  }
}

function getCategoryHrefForListing(listing) {
  const lt = listing.listingType;
  const pt = listing.propertyType;
  const text = `${listing.title || ''} ${listing.description || ''}`;

  if (lt === 'gunluk') return '/sandikli-gunluk-kiralik';
  if (lt === 'kiralik') {
    if (pt === 'dukkan' || pt === 'ofis' || pt === 'devren') return '/sandikli-dukkan-isyeri';
    if (listing.furnished === 'evet' || /eşyalı|esyali/i.test(text)) {
      return '/sandikli-esyali-kiralik-daire';
    }
    return '/sandikli-kiralik-daire';
  }
  if (lt === 'satilik') {
    if (pt === 'tarla' || pt === 'bahce' || (pt === 'arsa' && /tarla|arazi|sorkun|bağ|bahçe|dönüm/i.test(text))) {
      return '/sandikli-satilik-tarla';
    }
    if (pt === 'arsa') return '/sandikli-satilik-arsa';
    if (pt === 'mustakil' || pt === 'villa') return '/sandikli-mustakil-ev';
    if (pt === 'dukkan' || pt === 'ofis' || pt === 'devren') return '/sandikli-dukkan-isyeri';
    return '/sandikli-satilik-daire';
  }
  return '/sandikli-emlak-rehberi';
}

function matchesCategory(listing, filterSpec) {
  if (!filterSpec) return true;
  if (filterSpec.all) return true;

  const text = `${listing.title || ''} ${listing.location || ''} ${listing.description || ''}`;

  if (filterSpec.listingTypes && !filterSpec.listingTypes.includes(listing.listingType)) {
    return false;
  }

  if (filterSpec.requireFurnished) {
    if (listing.furnished !== 'evet' && !/eşyalı|esyali/i.test(text)) {
      return false;
    }
  }

  if (filterSpec.locationRegex) {
    if (!filterSpec.locationRegex.test(text)) {
      return false;
    }
  }

  if (filterSpec.propertyTypes) {
    const ptMatch = filterSpec.propertyTypes.includes(listing.propertyType);
    const arsaMatch =
      filterSpec.includeArsaMatchingText &&
      listing.propertyType === 'arsa' &&
      filterSpec.includeArsaMatchingText.test(text);
    if (!ptMatch && !arsaMatch) {
      return false;
    }
  }

  return true;
}

function buildListingCardHtml(listing, options = {}) {
  const { assetPrefix = '/' } = options;
  const slug = createListingSlug(listing);
  const href = `${assetPrefix === '../' ? '../ilan/index.html?id=' + encodeURIComponent(listing.id) : '/ilan/' + slug}`;
  const imgUrl = `/ilan-gorsel/${encodeURIComponent(listing.id)}.webp`;
  const typeLabel = LISTING_TYPE_LABELS[listing.listingType] || '';
  const propLabel = PROPERTY_TYPE_LABELS[listing.propertyType] || '';
  const badgeClass = `badge-${escapeHtml(listing.listingType || 'satilik')}`;
  const hasPhoto = (listing.imageCount || 0) > 0 || Boolean(listing.thumbnail);
  const svgPin = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';

  return `
    <article class="card card-ssr" data-id="${escapeHtml(listing.id)}">
      <a href="${href}" class="card-image-link" aria-label="${escapeHtml(listing.title)}">
        <div class="card-image">
          ${
            hasPhoto
              ? `<img src="${imgUrl}" data-listing-id="${escapeHtml(listing.id)}" alt="${escapeHtml(listing.title)} - ${escapeHtml(listing.location || 'Sandıklı, Afyonkarahisar')}" loading="lazy" decoding="async" width="400" height="240">`
              : `<div class="card-image-placeholder">🏠</div>`
          }
          <span class="card-badge ${badgeClass}">${escapeHtml(typeLabel)}</span>
          <span class="card-price">${escapeHtml(formatPrice(listing.price, listing.listingType))}</span>
        </div>
      </a>
      <div class="card-info">
        <h3 class="card-title"><a href="${href}" class="card-title-link">${escapeHtml(listing.title)}</a></h3>
        <p class="card-location">${svgPin}<span>${escapeHtml(listing.location || 'Sandıklı, Afyonkarahisar')}</span></p>
        <div class="card-features">
          ${
            listing.rooms
              ? `<div class="card-feature"><span>${escapeHtml(listing.rooms)}</span><span>Oda</span></div>`
              : propLabel
                ? `<div class="card-feature"><span>${escapeHtml(propLabel)}</span><span>Tip</span></div>`
                : ''
          }
          ${listing.area ? `<div class="card-feature"><span>${escapeHtml(listing.area)} m²</span><span>Alan</span></div>` : ''}
          ${listing.floor ? `<div class="card-feature"><span>${escapeHtml(listing.floor)}.</span><span>Kat</span></div>` : ''}
        </div>
      </div>
    </article>
  `;
}

function buildRealEstateAgentJsonLd() {
  return {
    '@type': 'RealEstateAgent',
    '@id': `${SITE_URL}/#organization`,
    name: 'Uludağ Emlak',
    alternateName: ['Uludağ Emlak Sandıklı', 'Sandıklı Uludağ Emlak', 'Uludağ Ticaret'],
    description:
      "Afyonkarahisar Sandıklı'da satılık ve kiralık daire, kiralık ev, villa, müstakil ev, imarlı arsa, tarla, bağ-bahçe ve ticari iş yeri danışmanlığı.",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    image: `${SITE_URL}/logo.png`,
    telephone: ['+905324531171', '+905386322878'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Ece Mah. Fenerli Sok. No 3 (Uludağ Ticaret)',
      addressLocality: 'Sandıklı',
      addressRegion: 'Afyonkarahisar',
      postalCode: '03500',
      addressCountry: 'TR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 38.4639339,
      longitude: 30.2736207,
    },
    hasMap: 'https://www.google.com/maps/dir/?api=1&destination=38.4639339,30.2736207',
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '18:00',
    },
    sameAs: ['https://www.instagram.com/uludagemlak03'],
    areaServed: [
      { '@type': 'City', name: 'Sandıklı' },
      { '@type': 'AdministrativeArea', name: 'Ece Mahallesi, Sandıklı' },
      { '@type': 'AdministrativeArea', name: 'Hisar Mahallesi, Sandıklı' },
      { '@type': 'AdministrativeArea', name: 'Fatih Mahallesi, Sandıklı' },
      { '@type': 'AdministrativeArea', name: 'Zafer Mahallesi, Sandıklı' },
      { '@type': 'AdministrativeArea', name: 'Sorkun, Sandıklı' },
      { '@type': 'AdministrativeArea', name: 'Hüdai Kaplıcaları, Sandıklı' },
    ],
    knowsAbout: [
      'Sandıklı kiralık daire',
      'Sandıklı kiralık ev',
      'Sandıklı satılık daire',
      'Sandıklı satılık ev',
      'Sandıklı müstakil ev',
      'Sandıklı satılık arsa',
      'Sandıklı satılık tarla',
    ],
    priceRange: '₺₺',
  };
}

function renderHeaderHtml(activePath = '', assetPrefix = '/') {
  const homeHref = assetPrefix === '../' ? '../index.html' : '/';
  const navItems = [
    { href: homeHref, label: 'Ana Sayfa' },
    { href: `${homeHref}#listings-section`, label: 'İlanlar' },
    { href: `${homeHref}#testimonials-section`, label: 'Memnuniyet' },
    { href: `${homeHref}#contact-section`, label: 'İletişim' },
  ];

  return `
    <header id="header" role="banner">
      <nav class="nav-container" aria-label="Ana menü">
        <a href="${homeHref}" class="logo-btn" title="Uludağ Emlak Sandıklı Ana Sayfa">
          <img src="${assetPrefix}logo.png" alt="Uludağ Emlak Sandıklı Logo" class="logo-img" width="180" height="90" fetchpriority="high">
        </a>
        <div id="nav-links" class="nav-links">
          ${navItems
            .map(
              (item) =>
                `<a href="${item.href}" class="nav-link${activePath === item.href ? ' nav-link-active' : ''}">${escapeHtml(item.label)}</a>`
            )
            .join('')}
        </div>
        <div class="header-cta-group">
          <a href="tel:+905324531171" class="header-call-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            0532 453 11 71
          </a>
        </div>
        <div class="mobile-quick-nav" aria-label="Mobil hızlı menü">
          <a href="${homeHref}#listings-section" class="mobile-nav-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
            <span>İlanlar</span>
          </a>
          <a href="${homeHref}#sell-cta-section" class="mobile-nav-item mobile-nav-cta">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
            <span>İlan Ver</span>
          </a>
          <a href="${homeHref}#testimonials-section" class="mobile-nav-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span>Yorumlar</span>
          </a>
          <a href="${homeHref}#contact-section" class="mobile-nav-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>İletişim</span>
          </a>
        </div>
      </nav>
    </header>
  `;
}

function renderFooterHtml(assetPrefix = '/') {
  const categories = CATEGORY_PAGES.filter((p) => p.group === 'category');
  const neighborhoods = CATEGORY_PAGES.filter((p) => p.group === 'neighborhood');
  const guides = CATEGORY_PAGES.filter((p) => p.group === 'guide' || p.group === 'company');
  const pageLink = (slug) => (assetPrefix === '../' ? `../${slug}/index.html` : `/${slug}`);
  const homeHref = assetPrefix === '../' ? '../index.html' : '/';

  return `
    <footer class="footer footer-rich" role="contentinfo">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-col">
            <div class="footer-logo-plate">
              <img src="${assetPrefix}logo.png" alt="Uludağ Emlak Logo" width="148" height="40" loading="lazy">
            </div>
            <p class="footer-tagline">
              Afyonkarahisar Sandıklı'da satılık &amp; kiralık daire, müstakil ev, arsa, tarla ve iş yeri danışmanlığı.
            </p>
            <p class="footer-nap">
              Ece Mah. Fenerli Sok. No 3 (Uludağ Ticaret), Sandıklı / Afyonkarahisar<br>
              <a href="tel:+905324531171">0532 453 11 71</a> · <a href="tel:+905386322878">0538 632 28 78</a>
            </p>
            <a href="https://www.instagram.com/uludagemlak03" target="_blank" rel="noopener noreferrer" class="footer-ig-link">
              Instagram @uludagemlak03
            </a>
          </div>

          <div class="footer-col">
            <h4 class="footer-heading">Kategoriler</h4>
            <ul class="footer-link-list">
              ${categories
                .map((p) => `<li><a href="${pageLink(p.slug)}">${escapeHtml(p.shortLabel)}</a></li>`)
                .join('')}
            </ul>
          </div>

          <div class="footer-col">
            <h4 class="footer-heading">Sandıklı Bölgeleri</h4>
            <ul class="footer-link-list">
              ${neighborhoods
                .map((p) => `<li><a href="${pageLink(p.slug)}">${escapeHtml(p.shortLabel)}</a></li>`)
                .join('')}
            </ul>
          </div>

          <div class="footer-col">
            <h4 class="footer-heading">Rehber &amp; Kurumsal</h4>
            <ul class="footer-link-list">
              <li><a href="${homeHref}">Tüm Güncel İlanlar</a></li>
              ${guides
                .map((p) => `<li><a href="${pageLink(p.slug)}">${escapeHtml(p.shortLabel)}</a></li>`)
                .join('')}
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; 2026 Uludağ Emlak — Sandıklı, Afyonkarahisar. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </footer>

    <script>
      (function () {
        window.addEventListener('scroll', function () {
          var header = document.getElementById('header');
          if (header) {
            if (window.scrollY > 50) header.classList.add('header-scrolled');
            else header.classList.remove('header-scrolled');
          }
        }, { passive: true });
        document.querySelectorAll('img[data-listing-id]').forEach(function (img) {
          img.addEventListener('error', function () {
            if (img.dataset.fsLoaded) return;
            img.dataset.fsLoaded = '1';
            var id = img.getAttribute('data-listing-id');
            fetch('${FIRESTORE_BASE}/listings/' + encodeURIComponent(id) + '?mask.fieldPaths=thumbnail')
              .then(function (r) { return r.json(); })
              .then(function (d) {
                var thumb = d && d.fields && d.fields.thumbnail && d.fields.thumbnail.stringValue;
                if (thumb) img.src = thumb;
              }).catch(function () {});
          });
        });
        var yonetimTarget = '${homeHref}#yonetim';
        var checkYonetimHash = function () {
          var h = (window.location.hash || '').toLowerCase();
          if (h === '#yonetim' || h === '#admin') {
            window.location.replace(yonetimTarget);
          }
        };
        checkYonetimHash();
        window.addEventListener('hashchange', checkYonetimHash);
        var cpEl = document.querySelector('.footer-bottom p');
        if (cpEl) {
          var cpTaps = 0;
          var cpTimer = null;
          cpEl.addEventListener('click', function () {
            cpTaps += 1;
            clearTimeout(cpTimer);
            if (cpTaps >= 5) {
              cpTaps = 0;
              window.location.href = yonetimTarget;
              return;
            }
            cpTimer = setTimeout(function () { cpTaps = 0; }, 2000);
          });
        }
      })();
    </script>
  `;
}

function renderSsrDocument({
  title,
  metaDescription,
  canonicalUrl,
  ogType = 'website',
  ogImage = `${SITE_URL}/logo.png`,
  ogImageAlt = 'Uludağ Emlak Sandıklı',
  keywords = 'Sandıklı emlak, Sandıklı kiralık daire, Sandıklı satılık daire, Sandıklı satılık arsa, Sandıklı satılık tarla, Uludağ Emlak',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1',
  jsonLdGraph = [],
  activePath = '',
  assetPrefix = '/',
  bodyHtml = '',
  extraScripts = '',
}) {
  const schemaScript = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': jsonLdGraph,
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="tr" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(metaDescription)}">
  <meta name="keywords" content="${escapeHtml(keywords)}">
  <meta name="author" content="Uludağ Emlak">
  <meta name="robots" content="${escapeHtml(robots)}">
  <meta name="googlebot" content="${escapeHtml(robots)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">

  <meta name="geo.region" content="TR-03">
  <meta name="geo.placename" content="Sandıklı, Afyonkarahisar">
  <meta name="geo.position" content="38.4639339;30.2736207">
  <meta name="ICBM" content="38.4639339, 30.2736207">
  <meta name="language" content="Turkish">
  <meta http-equiv="content-language" content="tr">

  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(metaDescription)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:site_name" content="Uludağ Emlak">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(metaDescription)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">

  <meta name="theme-color" content="#0071E3">
  <link rel="icon" href="${assetPrefix}favicon-16.png?v=3" sizes="16x16" type="image/png">
  <link rel="icon" href="${assetPrefix}favicon-32.png?v=3" sizes="32x32" type="image/png">
  <link rel="icon" href="${assetPrefix}favicon.png?v=3" sizes="192x192" type="image/png">
  <link rel="apple-touch-icon" href="${assetPrefix}apple-touch-icon.png?v=3">
  <link rel="manifest" href="${assetPrefix}manifest.json">
  <link rel="alternate" type="text/plain" href="${SITE_URL}/llms.txt" title="Uludağ Emlak LLM Rehberi">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"></noscript>
  <link rel="stylesheet" href="${assetPrefix}css/style.css?v=24">

  <script type="application/ld+json">${schemaScript}</script>
</head>
<body class="ssr-page">
  ${renderHeaderHtml(activePath, assetPrefix)}
  <main>
    ${bodyHtml}
  </main>
  ${renderFooterHtml(assetPrefix)}
  ${extraScripts}
</body>
</html>`;
}

function toIsoDate(dateStr) {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  try {
    return new Date(dateStr).toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

function buildSitemapXml(listings = []) {
  const today = new Date().toISOString().split('T')[0];
  const urlNodes = [];

  urlNodes.push(`
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`);

  for (const page of CATEGORY_PAGES) {
    let priority = '0.85';
    let changefreq = 'weekly';
    if (page.group === 'category') {
      priority = '0.9';
      changefreq = 'daily';
    } else if (page.group === 'company') {
      priority = '0.7';
      changefreq = 'monthly';
    }

    urlNodes.push(`
  <url>
    <loc>${SITE_URL}/${page.slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`);
  }

  for (const listing of listings) {
    const slug = createListingSlug(listing);
    const lastmod = toIsoDate(listing.updatedAt || listing.createdAt);
    const hasImage = (listing.imageCount || 0) > 0;
    const imageBlock = hasImage
      ? `
    <image:image>
      <image:loc>${SITE_URL}/ilan-gorsel/${encodeURIComponent(listing.id)}.webp</image:loc>
      <image:title>${escapeHtml(listing.title)} - ${escapeHtml(listing.location || 'Sandıklı')}</image:title>
    </image:image>`
      : '';

    urlNodes.push(`
  <url>
    <loc>${SITE_URL}/ilan/${slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>${imageBlock}
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urlNodes.join('')}
</urlset>`;
}

function getQueryParam(req, name) {
  if (req && req.query && typeof req.query[name] === 'string') {
    return req.query[name];
  }
  try {
    const parsed = new URL(req.url || '/', SITE_URL);
    return parsed.searchParams.get(name) || '';
  } catch {
    return '';
  }
}

module.exports = {
  SITE_URL,
  SITE_NAME,
  PROJECT_ID,
  FIRESTORE_BASE,
  INDEXNOW_KEY,
  CATEGORY_PAGES,
  PAGES_MAP,
  LISTING_TYPE_LABELS,
  PROPERTY_TYPE_LABELS,
  HEATING_TYPE_LABELS,
  FURNISHED_LABELS,
  escapeHtml,
  slugifyTR,
  createListingSlug,
  extractIdFromSlug,
  formatPrice,
  formatDateTR,
  getYouTubeEmbedUrl,
  fetchAllListingsMeta,
  fetchListingById,
  fetchListingThumbnail,
  getCategoryHrefForListing,
  matchesCategory,
  buildListingCardHtml,
  buildRealEstateAgentJsonLd,
  renderHeaderHtml,
  renderFooterHtml,
  renderSsrDocument,
  buildSitemapXml,
  getQueryParam,
};
