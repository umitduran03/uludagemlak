const LISTING_TYPE_LABELS = { satilik: 'Satılık', kiralik: 'Kiralık', gunluk: 'Günlük Kiralık' };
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

const FAVORITES_KEY = 'uludag_emlak_favorites_v1';
const LISTINGS_SWR_KEY = 'uludag_listings_swr_v2';
const TESTIMONIALS_SWR_KEY = 'uludag_testimonials_swr_v2';

let currentListingImages = [];
let currentImageIndex = 0;
let cachedListings = null;
let cachedTestimonials = null;
let showOnlyFavorites = false;
let adminListingTab = 'active';
let activeModalListingId = null;

const SVG_HEART = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
const SVG_PIN = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';

function isLocalEnvironment() {
  if (typeof window === 'undefined') return false;
  const proto = window.location.protocol;
  const host = window.location.hostname;
  return (
    proto === 'file:' ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.startsWith('192.168.')
  );
}

// XSS Koruması
function escapeHTML(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

function sanitizeImageSrc(src) {
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://localhost') ||
    trimmed.startsWith('http://127.0.0.1') ||
    trimmed.startsWith('/ilan-gorsel/')
  ) {
    return trimmed;
  }
  return '';
}

function normalizeTR(str) {
  return String(str || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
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

function getListingDetailUrl(listing) {
  if (isLocalEnvironment()) {
    return `ilan/index.html?id=${encodeURIComponent(listing.id)}`;
  }
  return `/ilan/${createListingSlug(listing)}`;
}

function getListingCanonicalUrl(listing) {
  return `https://www.uludagemlakk.com/ilan/${createListingSlug(listing)}`;
}

function getCategoryPathForListing(listing) {
  if (!listing) return '';
  const lt = listing.listingType;
  const pt = listing.propertyType;
  const text = `${listing.title || ''} ${listing.description || ''}`;
  if (lt === 'gunluk') return '/sandikli-gunluk-kiralik';
  if (lt === 'kiralik') {
    if (pt === 'dukkan' || pt === 'ofis' || pt === 'devren') return '/sandikli-dukkan-isyeri';
    if (listing.furnished === 'evet' || /eşyalı|esyali/i.test(text)) return '/sandikli-esyali-kiralik-daire';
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
  return '';
}

function adaptLocalLinksIfNeeded() {
  if (typeof window === 'undefined' || window.location.protocol !== 'file:') return;
  document.querySelectorAll('a[href^="/"]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('//')) return;
    if (href === '/') {
      a.setAttribute('href', 'index.html');
    } else if (href === '/sitemap.xml' || href === '/llms.txt') {
      a.setAttribute('href', href.slice(1));
    } else if (!href.includes('.') && !href.includes('#')) {
      a.setAttribute('href', `${href.slice(1)}/index.html`);
    }
  });
}

function formatPrice(price, listingType) {
  const formatted = new Intl.NumberFormat('tr-TR').format(price || 0) + ' ₺';
  if (listingType === 'kiralik') return formatted + '/ay';
  if (listingType === 'gunluk') return formatted + '/gün';
  return formatted;
}

// Favoriler Yönetimi
function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
  updateFavoritesBadge();
}

function isFavorite(id) {
  return getFavorites().includes(id);
}

function toggleFavorite(id) {
  const favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx >= 0) favs.splice(idx, 1);
  else favs.push(id);
  saveFavorites(favs);
  return idx < 0;
}

function updateFavoritesBadge() {
  const countEl = document.getElementById('favorites-count');
  const btn = document.getElementById('filter-favorites-btn');
  const count = getFavorites().length;
  if (countEl) countEl.textContent = String(count);
  if (btn) {
    btn.classList.toggle('active', showOnlyFavorites);
    btn.setAttribute('aria-pressed', showOnlyFavorites ? 'true' : 'false');
  }
}

function syncFavoritesWithActiveListings(allListings) {
  if (!Array.isArray(allListings) || allListings.length === 0) return;
  const activeIds = new Set(allListings.filter((l) => l && !l.archived).map((l) => l.id));
  const currentFavs = getFavorites();
  if (currentFavs.length === 0) return;
  const cleanedFavs = [...new Set(currentFavs.filter((id) => activeIds.has(id)))];
  if (cleanedFavs.length !== currentFavs.length) {
    saveFavorites(cleanedFavs);
  }
}

function getYouTubeEmbedUrl(url) {
  if (!url) return '';
  let videoId = '';
  const match1 = url.match(/[?&]v=([^&]+)/);
  const match2 = url.match(/youtu\.be\/([^?&]+)/);
  const match3 = url.match(/embed\/([^?&]+)/);
  const match4 = url.match(/shorts\/([^?&]+)/);

  if (match1) videoId = match1[1];
  else if (match2) videoId = match2[1];
  else if (match3) videoId = match3[1];
  else if (match4) videoId = match4[1];

  return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
}

function saveSwrCache(key, data) {
  if (!Array.isArray(data) || data.length === 0) return;
  try {
    const payload =
      key === LISTINGS_SWR_KEY
        ? data.map((l) => ({ ...l, thumbnail: null, images: [] }))
        : data;
    sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data: payload }));
  } catch {
    // ignore storage quota errors
  }
}

function loadSwrCache(key, maxAgeMs = 30 * 60 * 1000) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.data) || parsed.data.length === 0) return null;
    if (Date.now() - (parsed.ts || 0) > maxAgeMs) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function invalidateCache() {
  cachedListings = null;
  cachedTestimonials = null;
  try {
    sessionStorage.removeItem(LISTINGS_SWR_KEY);
    sessionStorage.removeItem(TESTIMONIALS_SWR_KEY);
  } catch {
    // ignore storage errors
  }
}

function getCachedListingById(id) {
  if (!Array.isArray(cachedListings)) return null;
  return cachedListings.find((l) => l.id === id) || null;
}

function setAdminListingTab(tab) {
  adminListingTab = tab === 'archived' ? 'archived' : 'active';
  document.querySelectorAll('#admin-listings-tabs .admin-tab-btn').forEach((btn) => {
    const active = btn.getAttribute('data-tab') === adminListingTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  const titleEl = document.getElementById('listings-section-title');
  if (titleEl) {
    titleEl.textContent = adminListingTab === 'archived' ? 'Arşivlenen İlanlar' : 'Güncel İlanlar';
  }
}

async function fetchListingsCached(forceRefresh = false) {
  if (!forceRefresh && Array.isArray(cachedListings)) {
    return cachedListings;
  }
  const fresh = await window.Storage.getListings();
  if (Array.isArray(fresh)) {
    cachedListings = fresh;
    saveSwrCache(LISTINGS_SWR_KEY, fresh);
  }
  return fresh || [];
}

async function getFilteredListings(forceRefresh = false) {
  const allListings = [...(await fetchListingsCached(forceRefresh))];
  syncFavoritesWithActiveListings(allListings);
  const archivedCount = allListings.filter((l) => Boolean(l.archived)).length;
  const activeCount = allListings.length - archivedCount;

  const activeCountEl = document.getElementById('admin-active-count');
  const archivedCountEl = document.getElementById('admin-archived-count');
  if (activeCountEl) activeCountEl.textContent = String(activeCount);
  if (archivedCountEl) archivedCountEl.textContent = String(archivedCount);

  const isAdmin = Boolean(window.Admin && window.Admin.isLoggedIn());
  let listings =
    isAdmin && adminListingTab === 'archived'
      ? allListings.filter((l) => Boolean(l.archived))
      : allListings.filter((l) => !l.archived);

  const searchVal = normalizeTR((document.getElementById('filter-search')?.value || '').trim());
  const typeFilter = document.getElementById('filter-type')?.value || 'all';
  const propFilter = document.getElementById('filter-property')?.value || 'all';
  const sort = document.getElementById('filter-sort')?.value || 'newest';

  if (searchVal) {
    const tokens = searchVal.split(/\s+/).filter(Boolean);
    listings = listings.filter((l) => {
      const isHome = ['daire', 'mustakil', 'villa'].includes(l.propertyType);
      const synonyms = isHome ? 'ev konut mesken' : (l.propertyType === 'arsa' ? 'arazi parsel' : '');
      const hay = normalizeTR(
        `${l.title || ''} ${l.location || ''} ${l.description || ''} ${l.adaParsel || ''} ${l.imarDurumu || ''} ${PROPERTY_TYPE_LABELS[l.propertyType] || ''} ${LISTING_TYPE_LABELS[l.listingType] || ''} ${synonyms}`
      );
      return tokens.every((tok) => hay.includes(tok));
    });
  }

  if (typeFilter !== 'all') {
    listings = listings.filter((l) => l.listingType === typeFilter);
  }

  if (propFilter !== 'all') {
    listings = listings.filter((l) => {
      if (l.propertyType === propFilter) return true;
      if (propFilter === 'tarla' && l.propertyType === 'arsa') {
        const text = normalizeTR(`${l.title || ''} ${l.description || ''}`);
        return text.includes('tarla') || text.includes('arazi') || text.includes('sorkun');
      }
      return false;
    });
  }

  if (showOnlyFavorites) {
    const favs = getFavorites();
    listings = listings.filter((l) => favs.includes(l.id));
  }

  listings.sort((a, b) => {
    switch (sort) {
      case 'newest': return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      case 'oldest': return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      case 'price-asc': return (a.price || 0) - (b.price || 0);
      case 'price-desc': return (b.price || 0) - (a.price || 0);
      default: return 0;
    }
  });

  return listings;
}

function createCardHTML(listing, index = 0) {
  const hasPhoto =
    Boolean(listing.thumbnail) ||
    (Number(listing.imageCount) || 0) > 0 ||
    (Array.isArray(listing.images) && listing.images.length > 0);
  const cacheRev = encodeURIComponent(listing.updatedAt || listing.createdAt || '1');
  const rawThumbSrc =
    listing.thumbnail ||
    (listing.images && listing.images.length > 0 ? listing.images[0] : null) ||
    (hasPhoto ? `/ilan-gorsel/${encodeURIComponent(listing.id)}.webp?u=${cacheRev}` : null);
  const thumbSrc = sanitizeImageSrc(rawThumbSrc);
  const eagerAttr =
    index < 4
      ? `loading="eager" fetchpriority="${index < 2 ? 'high' : 'auto'}"`
      : 'loading="lazy"';
  const detailUrl = getListingDetailUrl(listing);
  const favActive = isFavorite(listing.id);
  const propLabel = PROPERTY_TYPE_LABELS[listing.propertyType] || '';
  const isArchived = Boolean(listing.archived);
  const adminHTML = window.Admin && window.Admin.isLoggedIn() ? `
    <div class="card-admin-actions">
      ${isArchived
        ? `<button type="button" class="btn btn-small btn-restore restore-btn" data-id="${listing.id}">Geri Yükle</button>`
        : `<button type="button" class="btn btn-small btn-ghost edit-btn" data-id="${listing.id}">Düzenle</button>
           <button type="button" class="btn btn-small btn-archive archive-btn" data-id="${listing.id}">Arşivle</button>`}
      ${isArchived ? `<button type="button" class="btn btn-small btn-ghost edit-btn" data-id="${listing.id}">Düzenle</button>` : ''}
      <button type="button" class="btn btn-small btn-danger delete-btn" data-id="${listing.id}">Sil</button>
    </div>` : '';

  return `
    <article class="card${isArchived ? ' card-archived' : ''}" data-id="${listing.id}">
      <div class="card-image">
        ${thumbSrc
          ? `<img src="${thumbSrc}" data-fallback-id="${escapeHTML(listing.id)}" alt="${escapeHTML(listing.title)}" ${eagerAttr} decoding="async" width="400" height="240">`
          : `<div class="card-image-placeholder">🏠</div>`}
        <span class="card-badge badge-${listing.listingType}">${LISTING_TYPE_LABELS[listing.listingType] || ''}</span>
        ${isArchived ? '<span class="card-badge-archived">Arşivde</span>' : ''}
        <button type="button" class="card-fav-btn${favActive ? ' active' : ''}" data-fav-id="${listing.id}" aria-label="Favorilere ekle" title="Favorilere ekle">
          ${SVG_HEART}
        </button>
        <span class="card-price">${formatPrice(listing.price, listing.listingType)}</span>
      </div>
      <div class="card-info">
        <h3 class="card-title"><a href="${detailUrl}" class="card-title-link">${escapeHTML(listing.title)}</a></h3>
        <p class="card-location">${SVG_PIN}<span>${escapeHTML(listing.location || 'Sandıklı, Afyonkarahisar')}</span></p>
        <div class="card-features">
          ${listing.rooms
            ? `<div class="card-feature"><span>${escapeHTML(listing.rooms)}</span><span>Oda</span></div>`
            : (propLabel ? `<div class="card-feature"><span>${escapeHTML(propLabel)}</span><span>Tip</span></div>` : '')}
          ${listing.area ? `<div class="card-feature"><span>${escapeHTML(listing.area)} m²</span><span>Alan</span></div>` : ''}
          ${listing.floor ? `<div class="card-feature"><span>${escapeHTML(listing.floor)}.</span><span>Kat</span></div>` : ''}
        </div>
      </div>
      ${adminHTML}
    </article>
  `;
}

function showLoading() {
  const grid = document.getElementById('listings-grid');
  const emptyState = document.getElementById('empty-state');
  if (emptyState) emptyState.classList.add('hidden');
  if (grid) {
    grid.innerHTML = `
      <div class="loading-container">
        <div class="loading-spinner"></div>
        <p class="loading-text">İlanlar yükleniyor...</p>
      </div>
    `;
  }
}

async function renderListings(options = {}) {
  const { forceRefresh = false } = options;
  if (!cachedListings) {
    showLoading();
  }

  const listings = await getFilteredListings(forceRefresh);
  const grid = document.getElementById('listings-grid');
  const emptyState = document.getElementById('empty-state');
  const countEl = document.getElementById('results-count');

  if (countEl) {
    countEl.textContent = listings.length > 0 ? `${listings.length} ilan` : '';
  }

  if (grid) {
    grid.innerHTML = listings.map((l, idx) => createCardHTML(l, idx)).join('');
  }

  if (emptyState) {
    const emptyTitle = emptyState.querySelector('h3');
    const emptyText = emptyState.querySelector('p');
    const isArchiveView = Boolean(window.Admin && window.Admin.isLoggedIn()) && adminListingTab === 'archived';
    if (emptyTitle && emptyText) {
      if (isArchiveView) {
        emptyTitle.textContent = 'Arşivde ilan bulunmuyor';
        emptyText.textContent = 'Arşivlediğiniz ilanlar burada güvenle saklanır ve istediğiniz zaman yayına geri yükleyebilirsiniz.';
      } else {
        emptyTitle.textContent = 'Henüz ilan bulunmuyor';
        emptyText.textContent = 'Seçtiğiniz kriterlere uygun ilan bulunamadı veya yakında eklenecektir.';
      }
    }
    if (listings.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
    }
  }
}

function updateGallery() {
  const galleryImg = document.getElementById('modal-gallery-img');
  const galleryCounter = document.getElementById('modal-gallery-counter');
  if (currentListingImages.length > 0) {
    if (galleryImg) galleryImg.src = currentListingImages[currentImageIndex];
    if (galleryCounter) galleryCounter.textContent = `${currentImageIndex + 1} / ${currentListingImages.length}`;
  } else {
    if (galleryImg) galleryImg.src = '';
    if (galleryCounter) galleryCounter.textContent = 'Görsel yok';
  }
}

function bindModalGalleryEvents() {
  const prevBtn = document.getElementById('modal-prev-btn');
  const nextBtn = document.getElementById('modal-next-btn');
  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentListingImages.length === 0) return;
      currentImageIndex = (currentImageIndex - 1 + currentListingImages.length) % currentListingImages.length;
      updateGallery();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (currentListingImages.length === 0) return;
      currentImageIndex = (currentImageIndex + 1) % currentListingImages.length;
      updateGallery();
    });
  }

  const galleryImg = document.getElementById('modal-gallery-img');
  if (galleryImg) {
    galleryImg.style.cursor = 'pointer';
    galleryImg.addEventListener('click', () => openLightbox());
  }

  setupGallerySwipe();
}

function buildDetailGalleryInnerHTML(title, imagesList, expectedTotalCount) {
  const totalCount = Math.max(imagesList.length, Number(expectedTotalCount) || 0);
  if (imagesList.length === 0) {
    return '<div class="card-image-placeholder" style="height:400px;font-size:4rem">🏠</div>';
  }
  const safeIndex = currentImageIndex < imagesList.length ? currentImageIndex : 0;
  return `
    <img id="modal-gallery-img" src="${imagesList[safeIndex]}" alt="${escapeHTML(title)}" decoding="async">
    ${totalCount > 1 ? `
    <button class="gallery-nav gallery-prev" id="modal-prev-btn">❮</button>
    <button class="gallery-nav gallery-next" id="modal-next-btn">❯</button>
    <div class="gallery-counter" id="modal-gallery-counter">${safeIndex + 1} / ${totalCount}</div>` : ''}
  `;
}

function renderListingModalContent(body, listing, imagesList, expectedTotalCount) {
  currentListingImages = imagesList;
  currentImageIndex = 0;

  const detailUrl = getListingDetailUrl(listing);
  const shareUrl = getListingCanonicalUrl(listing);
  const wpNumber1 = '905324531171';
  const wpNumber2 = '905386322878';
  const wpText = encodeURIComponent(
    `Merhaba, ${listing.title} ilanı hakkında bilgi almak istiyorum. (${shareUrl})`
  );
  const wpLink1 = `https://wa.me/${wpNumber1}?text=${wpText}`;
  const wpLink2 = `https://wa.me/${wpNumber2}?text=${wpText}`;

  const videoEmbedUrl = listing.videoUrl ? getYouTubeEmbedUrl(listing.videoUrl) : '';
  const furnishedLabel = listing.furnished ? FURNISHED_LABELS[listing.furnished] || '' : '';

  body.innerHTML = `
    <div class="detail-gallery">
      ${buildDetailGalleryInnerHTML(listing.title, currentListingImages, expectedTotalCount)}
    </div>

    <div class="detail-content">
      <div class="detail-header">
        <div class="detail-badges">
          <span class="card-badge badge-${listing.listingType}">${LISTING_TYPE_LABELS[listing.listingType] || ''}</span>
          ${listing.propertyType ? `<span class="card-badge" style="background:#8E8E93">${PROPERTY_TYPE_LABELS[listing.propertyType] || escapeHTML(listing.propertyType)}</span>` : ''}
        </div>
        <h2 class="detail-title">${escapeHTML(listing.title)}</h2>
        <p class="detail-location">${SVG_PIN} ${escapeHTML(listing.location)}</p>
      </div>
      <p class="detail-price">${formatPrice(listing.price, listing.listingType)}</p>

      <div class="detail-specs">
        ${listing.propertyType ? `<div class="spec-item"><span class="spec-label">Emlak Tipi</span><span class="spec-value">${PROPERTY_TYPE_LABELS[listing.propertyType] || escapeHTML(listing.propertyType)}</span></div>` : ''}
        ${listing.rooms ? `<div class="spec-item"><span class="spec-label">Oda Sayısı</span><span class="spec-value">${escapeHTML(listing.rooms)}</span></div>` : ''}
        ${listing.area ? `<div class="spec-item"><span class="spec-label">Alan</span><span class="spec-value">${escapeHTML(listing.area)} m²</span></div>` : ''}
        ${listing.floor ? `<div class="spec-item"><span class="spec-label">Bulunduğu Kat</span><span class="spec-value">${escapeHTML(listing.floor)}</span></div>` : ''}
        ${listing.buildingAge ? `<div class="spec-item"><span class="spec-label">Bina Yaşı</span><span class="spec-value">${escapeHTML(listing.buildingAge)} Yıl</span></div>` : ''}
        ${listing.heatingType ? `<div class="spec-item"><span class="spec-label">Isıtma</span><span class="spec-value">${HEATING_TYPE_LABELS[listing.heatingType] || escapeHTML(listing.heatingType)}</span></div>` : ''}
        ${furnishedLabel ? `<div class="spec-item"><span class="spec-label">Eşya</span><span class="spec-value">${escapeHTML(furnishedLabel)}</span></div>` : ''}
        ${listing.adaParsel ? `<div class="spec-item"><span class="spec-label">Ada / Parsel</span><span class="spec-value">${escapeHTML(listing.adaParsel)}</span></div>` : ''}
        ${listing.imarDurumu ? `<div class="spec-item"><span class="spec-label">İmar / Tapu</span><span class="spec-value">${escapeHTML(listing.imarDurumu)}</span></div>` : ''}
      </div>

      ${listing.description ? `<div class="detail-description">${escapeHTML(listing.description).replace(/\n/g, '<br>')}</div>` : ''}

      ${videoEmbedUrl ? `
      <div class="detail-video">
        <h3 style="font-size: 1rem; font-weight: 600; margin-bottom: 12px;">Video Tanıtım</h3>
        <div class="video-container">
          <iframe src="${videoEmbedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
        </div>
      </div>` : ''}

      <div class="modal-utility-row">
        <a href="${detailUrl}" class="btn btn-ghost btn-small">Tam Sayfa İlanı Aç →</a>
        <button type="button" id="modal-copy-link-btn" class="btn btn-ghost btn-small">Linki Kopyala</button>
      </div>

      <div class="detail-actions" style="flex-direction: column; gap: 12px; margin-top: 16px;">
        <p style="font-size: 0.85rem; color: #6e6e73; margin: 0;">Ercan ULUDAĞ · 0532 453 11 71</p>
        <a href="${wpLink1}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-large">WhatsApp ile İletişime Geç</a>
        <p style="font-size: 0.85rem; color: #6e6e73; margin: 0;">Hüseyin ULUDAĞ · 0538 632 28 78</p>
        <a href="${wpLink2}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-large">WhatsApp ile İletişime Geç</a>
      </div>
    </div>
  `;

  bindModalGalleryEvents();

  const copyBtn = document.getElementById('modal-copy-link-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl);
        copyBtn.textContent = 'Kopyalandı';
        setTimeout(() => { copyBtn.textContent = 'Linki Kopyala'; }, 2000);
      }
    });
  }
}

async function openListingModal(id) {
  const modal = document.getElementById('listing-modal');
  const body = document.getElementById('listing-modal-body');
  if (!modal || !body || !id) return;

  activeModalListingId = id;
  const preview = getCachedListingById(id);

  if (preview) {
    const hasPhoto =
      Boolean(preview.thumbnail) ||
      (Number(preview.imageCount) || 0) > 0 ||
      (Array.isArray(preview.images) && preview.images.length > 0);
    const cacheRev = encodeURIComponent(preview.updatedAt || preview.createdAt || '1');
    const previewImg = sanitizeImageSrc(
      preview.thumbnail ||
      (preview.images && preview.images.length > 0 ? preview.images[0] : null) ||
      (hasPhoto ? `/ilan-gorsel/${encodeURIComponent(preview.id)}.webp?u=${cacheRev}` : null)
    );
    const initialImages = previewImg ? [previewImg] : [];
    const expectedCount = Math.max(initialImages.length, Number(preview.imageCount) || 0);
    renderListingModalContent(body, preview, initialImages, expectedCount);
    modal.classList.remove('hidden');

    const full = await window.Storage.getListing(id);
    if (!full || activeModalListingId !== id || modal.classList.contains('hidden')) return;

    const fullImages = (full.images || []).map(sanitizeImageSrc).filter(Boolean);
    if (fullImages.length > 0) {
      currentListingImages = fullImages;
      if (currentImageIndex >= currentListingImages.length) currentImageIndex = 0;
      const galleryEl = body.querySelector('.detail-gallery');
      if (galleryEl) {
        galleryEl.innerHTML = buildDetailGalleryInnerHTML(full.title, currentListingImages, currentListingImages.length);
        bindModalGalleryEvents();
      }
      const lightbox = document.getElementById('lightbox-modal');
      if (lightbox && !lightbox.classList.contains('hidden')) {
        updateLightboxImage();
      }
    }
    return;
  }

  body.innerHTML = `
    <div class="loading-container" style="padding: 64px 24px;">
      <div class="loading-spinner"></div>
      <p class="loading-text">İlan yükleniyor...</p>
    </div>
  `;
  modal.classList.remove('hidden');

  const listing = await window.Storage.getListing(id);
  if (!listing || activeModalListingId !== id || modal.classList.contains('hidden')) return;
  const imgs = (listing.images || []).map(sanitizeImageSrc).filter(Boolean);
  renderListingModalContent(body, listing, imgs, imgs.length);
}

// === LIGHTBOX FONKSİYONLARI ===
function openLightbox() {
  if (currentListingImages.length === 0) return;
  const lightbox = document.getElementById('lightbox-modal');
  updateLightboxImage();
  lightbox.classList.remove('hidden');
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox-modal');
  if (lightbox) lightbox.classList.add('hidden');
}

function updateLightboxImage() {
  const lightboxImg = document.getElementById('lightbox-img');
  const counter = document.getElementById('lightbox-counter');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  if (lightboxImg) lightboxImg.src = currentListingImages[currentImageIndex];
  if (counter) counter.textContent = `${currentImageIndex + 1} / ${currentListingImages.length}`;

  if (currentListingImages.length <= 1) {
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';
  } else {
    if (prevBtn) prevBtn.style.display = 'flex';
    if (nextBtn) nextBtn.style.display = 'flex';
  }
}

function setupLightboxEvents() {
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const lightbox = document.getElementById('lightbox-modal');

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
        closeLightbox();
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      currentImageIndex = (currentImageIndex - 1 + currentListingImages.length) % currentListingImages.length;
      updateGallery();
      updateLightboxImage();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      currentImageIndex = (currentImageIndex + 1) % currentListingImages.length;
      updateGallery();
      updateLightboxImage();
    });
  }

  if (lightbox) {
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 50 && currentListingImages.length > 1) {
        if (diff > 0) {
          currentImageIndex = (currentImageIndex - 1 + currentListingImages.length) % currentListingImages.length;
        } else {
          currentImageIndex = (currentImageIndex + 1) % currentListingImages.length;
        }
        updateGallery();
        updateLightboxImage();
      }
    }, { passive: true });
  }
}

function setupGallerySwipe() {
  const galleryImg = document.getElementById('modal-gallery-img');
  if (!galleryImg) return;
  let touchStartX = 0;
  galleryImg.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  galleryImg.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 50 && currentListingImages.length > 1) {
      if (diff > 0) {
        currentImageIndex = (currentImageIndex - 1 + currentListingImages.length) % currentListingImages.length;
      } else {
        currentImageIndex = (currentImageIndex + 1) % currentListingImages.length;
      }
      updateGallery();
      updateLightboxImage();
    }
  }, { passive: true });
}

function applyUrlQueryParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const tip = params.get('tip');
    const emlak = params.get('emlak');

    if (q && document.getElementById('filter-search')) {
      document.getElementById('filter-search').value = q;
      if (document.getElementById('hero-search-input')) {
        document.getElementById('hero-search-input').value = q;
      }
    }
    if (tip && document.getElementById('filter-type')) {
      document.getElementById('filter-type').value = tip;
    }
    if (emlak && document.getElementById('filter-property')) {
      document.getElementById('filter-property').value = emlak;
    }
  } catch {
    // ignore URL errors
  }
}

function setupEventListeners() {
  let searchTimer = null;
  const searchInput = document.getElementById('filter-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => renderListings(), 160);
    });
  }

  ['filter-type', 'filter-property', 'filter-sort'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => renderListings());
  });

  const favFilterBtn = document.getElementById('filter-favorites-btn');
  if (favFilterBtn) {
    favFilterBtn.addEventListener('click', () => {
      showOnlyFavorites = !showOnlyFavorites;
      updateFavoritesBadge();
      renderListings();
    });
  }

  const adminTabs = document.getElementById('admin-listings-tabs');
  if (adminTabs) {
    adminTabs.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.admin-tab-btn');
      if (!tabBtn) return;
      setAdminListingTab(tabBtn.getAttribute('data-tab'));
      renderListings();
    });
  }

  const heroForm = document.getElementById('hero-search-form');
  if (heroForm) {
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const qVal = document.getElementById('hero-search-input')?.value || '';
      const tVal = document.getElementById('hero-type-select')?.value || 'all';
      const pVal = document.getElementById('hero-property-select')?.value || 'all';

      if (document.getElementById('filter-search')) document.getElementById('filter-search').value = qVal;
      if (document.getElementById('filter-type')) document.getElementById('filter-type').value = tVal;
      if (document.getElementById('filter-property')) document.getElementById('filter-property').value = pVal;

      showOnlyFavorites = false;
      updateFavoritesBadge();
      renderListings();
      const target = document.getElementById('listings-section');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  }

  const sellForm = document.getElementById('sell-cta-form');
  if (sellForm) {
    sellForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const action = document.getElementById('sell-type')?.value || 'Satmak İstiyorum';
      const prop = document.getElementById('sell-property')?.value || 'Gayrimenkul';
      const loc = (document.getElementById('sell-location')?.value || 'Sandıklı').trim();
      const msg = encodeURIComponent(
        `Merhaba Uludağ Emlak, Sandıklı'da mülküm için destek almak istiyorum.\nİşlem: ${action}\nEmlak Tipi: ${prop}\nKonum: ${loc}`
      );
      window.open(`https://wa.me/905324531171?text=${msg}`, '_blank', 'noopener');
    });
  }

  document.querySelectorAll('.modal-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal');
      if (modal) {
        modal.classList.add('hidden');
        if (modal.id === 'listing-modal') activeModalListingId = null;
      }
    });
  });

  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', () => {
      const modal = overlay.closest('.modal');
      if (modal) {
        modal.classList.add('hidden');
        if (modal.id === 'listing-modal') activeModalListingId = null;
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const lightbox = document.getElementById('lightbox-modal');
      if (lightbox && !lightbox.classList.contains('hidden')) {
        closeLightbox();
        return;
      }
      document.querySelectorAll('.modal:not(.hidden)').forEach((modal) => {
        modal.classList.add('hidden');
        if (modal.id === 'listing-modal') activeModalListingId = null;
      });
    }
  });

  const grid = document.getElementById('listings-grid');
  if (grid) {
    grid.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.card-fav-btn, .edit-btn, .archive-btn, .restore-btn, .delete-btn')) return;
      const card = e.target.closest('.card');
      const cardId = card && card.getAttribute('data-id');
      if (cardId && window.Storage && window.Storage.prefetchListing) {
        window.Storage.prefetchListing(cardId);
      }
    }, { passive: true });

    grid.addEventListener('error', async (e) => {
      const img = e.target;
      if (!img || img.tagName !== 'IMG' || img.dataset.retried) return;
      const id = img.getAttribute('data-fallback-id');
      if (!id || !window.Storage || !window.Storage.getListingThumbnail) return;
      img.dataset.retried = '1';
      const fallbackSrc = sanitizeImageSrc(await window.Storage.getListingThumbnail(id));
      if (fallbackSrc) img.src = fallbackSrc;
    }, true);

    grid.addEventListener('click', (e) => {
      const favBtn = e.target.closest('.card-fav-btn');
      const editBtn = e.target.closest('.edit-btn');
      const archiveBtn = e.target.closest('.archive-btn');
      const restoreBtn = e.target.closest('.restore-btn');
      const deleteBtn = e.target.closest('.delete-btn');
      const titleLink = e.target.closest('.card-title-link');
      const card = e.target.closest('.card');

      if (favBtn) {
        e.preventDefault();
        e.stopPropagation();
        const favId = favBtn.getAttribute('data-fav-id');
        const added = toggleFavorite(favId);
        favBtn.classList.toggle('active', added);
        if (window.Admin && window.Admin.showToast) {
          window.Admin.showToast(added ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı');
        }
        if (showOnlyFavorites) renderListings();
        return;
      }

      if (editBtn) {
        e.preventDefault();
        window.Admin.openFormModal(editBtn.getAttribute('data-id'));
        return;
      }

      if (archiveBtn) {
        e.preventDefault();
        window.Admin.toggleArchiveListing(archiveBtn.getAttribute('data-id'), true);
        return;
      }

      if (restoreBtn) {
        e.preventDefault();
        window.Admin.toggleArchiveListing(restoreBtn.getAttribute('data-id'), false);
        return;
      }

      if (deleteBtn) {
        e.preventDefault();
        window.Admin.confirmDelete(deleteBtn.getAttribute('data-id'));
        return;
      }

      if (titleLink && (e.ctrlKey || e.metaKey || e.shiftKey)) {
        return;
      }

      if (card) {
        if (titleLink) e.preventDefault();
        openListingModal(card.getAttribute('data-id'));
      }
    });
  }

  window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (header) {
      if (window.scrollY > 50) header.classList.add('header-scrolled');
      else header.classList.remove('header-scrolled');
    }
  }, { passive: true });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// ==================== TESTIMONIALS ====================

function createTestimonialCardHTML(testimonial) {
  const safeImg = sanitizeImageSrc(testimonial.image);
  const adminHTML = window.Admin && window.Admin.isLoggedIn() ? `
    <div class="testimonial-admin-actions">
      <button class="btn btn-small btn-ghost testimonial-edit-btn" data-id="${testimonial.id}">Düzenle</button>
      <button class="btn btn-small btn-danger testimonial-delete-btn" data-id="${testimonial.id}">Sil</button>
    </div>` : '';

  return `
    <div class="testimonial-card" data-id="${testimonial.id}">
      <div class="testimonial-image-wrapper">
        ${safeImg
          ? `<img src="${safeImg}" alt="${escapeHTML(testimonial.title)}" class="testimonial-image" loading="lazy">`
          : `<div class="testimonial-image-placeholder">👤</div>`}
      </div>
      <div class="testimonial-card-content">
        <h3 class="testimonial-name">${escapeHTML(testimonial.title)}</h3>
        <p class="testimonial-text">${escapeHTML(testimonial.description)}</p>
        ${adminHTML}
      </div>
    </div>
  `;
}

function renderTestimonialsFromData(testimonials) {
  const grid = document.getElementById('testimonials-grid');
  const emptyState = document.getElementById('testimonials-empty');
  if (!grid) return;

  const list = Array.isArray(testimonials) ? testimonials : [];
  grid.innerHTML = list.map((t) => createTestimonialCardHTML(t)).join('');

  const tPrevBtn = document.getElementById('testimonial-prev');
  const tNextBtn = document.getElementById('testimonial-next');
  const showArrows = list.length > 1;
  if (tPrevBtn) tPrevBtn.style.display = showArrows ? 'flex' : 'none';
  if (tNextBtn) tNextBtn.style.display = showArrows ? 'flex' : 'none';

  if (emptyState) {
    if (list.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
    }
  }
}

async function renderTestimonials(options = {}) {
  const { forceRefresh = false } = options;
  const grid = document.getElementById('testimonials-grid');
  if (!grid) return;

  if (!forceRefresh && Array.isArray(cachedTestimonials)) {
    renderTestimonialsFromData(cachedTestimonials);
    return;
  }

  if (!grid.querySelector('.testimonial-card')) {
    grid.innerHTML = `
      <div class="loading-container">
        <div class="loading-spinner"></div>
        <p class="loading-text">Yorumlar yükleniyor...</p>
      </div>
    `;
  }

  const testimonials = await window.Storage.getTestimonials();
  if (Array.isArray(testimonials)) {
    cachedTestimonials = testimonials;
    if (testimonials.length > 0) {
      saveSwrCache(TESTIMONIALS_SWR_KEY, testimonials);
    }
  }
  renderTestimonialsFromData(testimonials);
}

function setupTestimonialEvents() {
  const grid = document.getElementById('testimonials-grid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.testimonial-edit-btn');
      const deleteBtn = e.target.closest('.testimonial-delete-btn');
      const testimonialImg = e.target.closest('.testimonial-image');

      if (editBtn) {
        window.Admin.openTestimonialModal(editBtn.getAttribute('data-id'));
      } else if (deleteBtn) {
        window.Admin.confirmDeleteTestimonial(deleteBtn.getAttribute('data-id'));
      } else if (testimonialImg) {
        currentListingImages = [testimonialImg.src];
        currentImageIndex = 0;
        openLightbox();
      }
    });
  }

  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');

  if (prevBtn && grid) {
    prevBtn.addEventListener('click', () => {
      grid.scrollBy({ left: -340, behavior: 'smooth' });
    });
  }
  if (nextBtn && grid) {
    nextBtn.addEventListener('click', () => {
      grid.scrollBy({ left: 340, behavior: 'smooth' });
    });
  }
}

async function init() {
  adaptLocalLinksIfNeeded();
  applyUrlQueryParams();
  updateFavoritesBadge();
  setupEventListeners();
  setupTestimonialEvents();
  setupLightboxEvents();
  if (window.Admin) window.Admin.setupAdminEvents();

  const swrListings = loadSwrCache(LISTINGS_SWR_KEY);
  if (swrListings) {
    cachedListings = swrListings;
    await renderListings({ forceRefresh: false });
  }
  const swrTestimonials = loadSwrCache(TESTIMONIALS_SWR_KEY);
  if (swrTestimonials) {
    cachedTestimonials = swrTestimonials;
    renderTestimonialsFromData(swrTestimonials);
  }

  await Promise.all([
    renderListings({ forceRefresh: true }),
    renderTestimonials({ forceRefresh: true }),
  ]);
}

document.addEventListener('DOMContentLoaded', init);

window.App = {
  renderListings,
  openListingModal,
  formatPrice,
  init,
  renderTestimonials,
  invalidateCache,
  getCachedListingById,
  setAdminListingTab,
  getListingDetailUrl,
  getListingCanonicalUrl,
  getCategoryPathForListing,
};
