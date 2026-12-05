// /ilan/:slug -> Sunucu Taraflı (SSR) İlan Detay Sayfası
const {
  SITE_URL,
  CATEGORY_PAGES,
  PAGES_MAP,
  LISTING_TYPE_LABELS,
  PROPERTY_TYPE_LABELS,
  HEATING_TYPE_LABELS,
  FURNISHED_LABELS,
  escapeHtml,
  createListingSlug,
  extractIdFromSlug,
  formatPrice,
  formatDateTR,
  getYouTubeEmbedUrl,
  fetchAllListingsMeta,
  fetchListingById,
  getCategoryHrefForListing,
  buildListingCardHtml,
  buildRealEstateAgentJsonLd,
  renderSsrDocument,
  getQueryParam,
} = require('../lib/seo-engine');

module.exports = async (req, res) => {
  try {
    const rawSlug = getQueryParam(req, 'slug');
    const id = extractIdFromSlug(rawSlug);
    const [listing, allListings] = await Promise.all([
      fetchListingById(id),
      fetchAllListingsMeta(),
    ]);

    if (!listing || listing.archived) {
      res.statusCode = listing && listing.archived ? 410 : 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600');
      const fallbackCards = allListings.slice(0, 6).map(buildListingCardHtml).join('');
      const html404 = renderSsrDocument({
        title: 'İlan Bulunamadı veya Satıldı | Uludağ Emlak Sandıklı',
        metaDescription:
          "Aradığınız Sandıklı emlak ilanı satılmış, kiralanmış veya arşive kaldırılmış olabilir. Güncel Sandıklı satılık ve kiralık daire, arsa, tarla ilanlarını inceleyin.",
        canonicalUrl: `${SITE_URL}/`,
        robots: 'noindex, follow',
        jsonLdGraph: [buildRealEstateAgentJsonLd()],
        bodyHtml: `
          <section class="section ssr-hero-band">
            <div class="container">
              <nav class="breadcrumb" aria-label="İçerik yolu">
                <a href="/">Ana Sayfa</a> <span>›</span> <span>İlan Bulunamadı</span>
              </nav>
              <h1 class="ssr-h1">Bu İlan Artık Yayında Değil</h1>
              <p class="ssr-intro">Aradığınız ilan satılmış, kiralanmış veya güncellenmiş olabilir. Sandıklı'daki diğer güncel ilanlarımıza aşağıdan göz atabilirsiniz.</p>
              <div class="ssr-hero-actions">
                <a href="/" class="btn btn-primary">Tüm Güncel İlanlar</a>
                <a href="/sandikli-kiralik-daire" class="btn btn-ghost-light">Sandıklı Kiralık Daire</a>
                <a href="/sandikli-satilik-arsa" class="btn btn-ghost-light">Sandıklı Satılık Arsa</a>
              </div>
            </div>
          </section>
          <section class="section">
            <div class="container">
              <h2 class="section-title" style="margin-bottom: 28px;">Sandıklı Güncel Emlak İlanları</h2>
              <div class="listings-grid">${fallbackCards}</div>
            </div>
          </section>
        `,
      });
      res.end(html404);
      return;
    }

    const canonicalSlug = createListingSlug(listing);
    if (rawSlug && rawSlug !== canonicalSlug) {
      res.statusCode = 301;
      res.setHeader('Location', `/ilan/${canonicalSlug}`);
      res.end();
      return;
    }

    const canonicalUrl = `${SITE_URL}/ilan/${canonicalSlug}`;
    const typeLabel = LISTING_TYPE_LABELS[listing.listingType] || 'Emlak';
    const propLabel = PROPERTY_TYPE_LABELS[listing.propertyType] || 'Gayrimenkul';
    const formattedPrice = formatPrice(listing.price, listing.listingType);
    const locationText = listing.location || 'Sandıklı, Afyonkarahisar';
    const categoryHref = getCategoryHrefForListing(listing);
    const categorySlug = categoryHref.replace(/^\//, '');
    const categoryPage = PAGES_MAP[categorySlug];
    const categoryName = categoryPage ? categoryPage.shortLabel : `Sandıklı ${typeLabel} ${propLabel}`;

    const ogImage =
      (listing.images && listing.images.length > 0) || listing.thumbnail
        ? `${SITE_URL}/ilan-gorsel/${encodeURIComponent(listing.id)}.webp`
        : `${SITE_URL}/logo.png`;

    const cleanDesc = (listing.description || '').replace(/\s+/g, ' ').trim();
    const metaDesc =
      cleanDesc.length > 40
        ? `${listing.title} (${formattedPrice}) — ${locationText}. ${cleanDesc.slice(0, 140)}... Uludağ Emlak Sandıklı.`
        : `${locationText} konumunda ${formattedPrice} fiyatlı ${typeLabel.toLowerCase()} ${propLabel.toLowerCase()}: ${listing.title}. Uludağ Emlak güvencesiyle yerinde inceleyin.`;

    const pageTitle = `${listing.title} — ${formattedPrice} | Sandıklı ${typeLabel} ${propLabel} | Uludağ Emlak`;

    const images = Array.isArray(listing.images) ? listing.images : [];
    const videoEmbed = getYouTubeEmbedUrl(listing.videoUrl);
    const heatLabel = listing.heatingType ? HEATING_TYPE_LABELS[listing.heatingType] || listing.heatingType : '';
    const furnishedLabel = listing.furnished ? FURNISHED_LABELS[listing.furnished] || '' : '';

    // Benzer ilanlar (önce aynı tip/kategori, yoksa diğer güncel ilanlar)
    const similar = allListings
      .filter((item) => item.id !== listing.id)
      .sort((a, b) => {
        const aScore =
          (a.listingType === listing.listingType ? 2 : 0) +
          (a.propertyType === listing.propertyType ? 2 : 0);
        const bScore =
          (b.listingType === listing.listingType ? 2 : 0) +
          (b.propertyType === listing.propertyType ? 2 : 0);
        return bScore - aScore;
      })
      .slice(0, 6);

    const wpMessage = encodeURIComponent(
      `Merhaba, "${listing.title}" (${formattedPrice}) ilanı hakkında bilgi almak istiyorum. İlan linki: ${canonicalUrl}`
    );

    const breadcrumbLd = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: categoryName, item: `${SITE_URL}${categoryHref}` },
        { '@type': 'ListItem', position: 3, name: listing.title, item: canonicalUrl },
      ],
    };

    const listingLd = {
      '@type': 'RealEstateListing',
      name: listing.title,
      description: cleanDesc || metaDesc,
      url: canonicalUrl,
      datePosted: listing.createdAt || undefined,
      image: [ogImage],
      offers: {
        '@type': 'Offer',
        price: Number(listing.price) || 0,
        priceCurrency: 'TRY',
        availability: 'https://schema.org/InStock',
        url: canonicalUrl,
        seller: { '@id': `${SITE_URL}/#organization` },
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: locationText,
        addressLocality: 'Sandıklı',
        addressRegion: 'Afyonkarahisar',
        addressCountry: 'TR',
      },
      ...(listing.area
        ? {
            floorSize: {
              '@type': 'QuantitativeValue',
              value: Number(listing.area),
              unitCode: 'MTK',
            },
          }
        : {}),
      ...(listing.rooms ? { numberOfRooms: listing.rooms } : {}),
    };

    const galleryHtml =
      images.length > 0
        ? `
        <div class="ssr-gallery-box">
          <div class="detail-gallery ssr-detail-gallery">
            <img id="ssr-main-img" src="${images[0]}" alt="${escapeHtml(listing.title)} - ${escapeHtml(locationText)}" width="900" height="520" fetchpriority="high" decoding="async">
            ${
              images.length > 1
                ? `
              <button type="button" class="gallery-nav gallery-prev" id="ssr-prev-btn" aria-label="Önceki fotoğraf">❮</button>
              <button type="button" class="gallery-nav gallery-next" id="ssr-next-btn" aria-label="Sonraki fotoğraf">❯</button>
              <div class="gallery-counter" id="ssr-counter">1 / ${images.length}</div>
            `
                : ''
            }
          </div>
          ${
            images.length > 1
              ? `
            <div class="ssr-thumbs" id="ssr-thumbs">
              ${images
                .map(
                  (src, idx) =>
                    `<button type="button" class="ssr-thumb-btn${idx === 0 ? ' active' : ''}" data-idx="${idx}" aria-label="Fotoğraf ${idx + 1}">
                      <img src="${src}" alt="${escapeHtml(listing.title)} fotoğraf ${idx + 1}" loading="lazy" decoding="async">
                    </button>`
                )
                .join('')}
            </div>
          `
              : ''
          }
        </div>
      `
        : `<div class="ssr-gallery-box"><div class="card-image-placeholder" style="height:360px;font-size:4rem;border-radius:16px;">🏠</div></div>`;

    const specs = [
      { label: 'İlan Türü', value: typeLabel },
      { label: 'Emlak Tipi', value: propLabel },
      listing.rooms ? { label: 'Oda Sayısı', value: listing.rooms } : null,
      listing.area ? { label: 'Alan', value: `${listing.area} m²` } : null,
      listing.floor ? { label: 'Bulunduğu Kat', value: `${listing.floor}. Kat` } : null,
      listing.buildingAge ? { label: 'Bina Yaşı', value: `${listing.buildingAge} Yıl` } : null,
      heatLabel ? { label: 'Isıtma Sistemi', value: heatLabel } : null,
      furnishedLabel ? { label: 'Eşya Durumu', value: furnishedLabel } : null,
      listing.adaParsel ? { label: 'Ada / Parsel', value: listing.adaParsel } : null,
      listing.imarDurumu ? { label: 'İmar / Tapu', value: listing.imarDurumu } : null,
    ].filter(Boolean);

    const bodyHtml = `
      <section class="ssr-detail-top">
        <div class="container">
          <nav class="breadcrumb breadcrumb-dark" aria-label="İçerik yolu">
            <a href="/">Ana Sayfa</a>
            <span>›</span>
            <a href="${categoryHref}">${escapeHtml(categoryName)}</a>
            <span>›</span>
            <span>${escapeHtml(listing.title)}</span>
          </nav>

          <div class="ssr-detail-layout">
            <div class="ssr-detail-main">
              ${galleryHtml}

              <div class="ssr-detail-card">
                <div class="detail-badges">
                  <span class="card-badge badge-${escapeHtml(listing.listingType || 'satilik')}">${escapeHtml(typeLabel)}</span>
                  <span class="card-badge" style="background:#52525B;">${escapeHtml(propLabel)}</span>
                  ${furnishedLabel ? `<span class="card-badge" style="background:#0EA5E9;">${escapeHtml(furnishedLabel)}</span>` : ''}
                </div>
                <h1 class="ssr-detail-h1">${escapeHtml(listing.title)}</h1>
                <p class="detail-location">📍 ${escapeHtml(locationText)}</p>
                <div class="ssr-price-row">
                  <p class="detail-price" style="margin:0;">${escapeHtml(formattedPrice)}</p>
                  ${
                    listing.createdAt
                      ? `<span class="ssr-date-pill">Güncelleme: ${escapeHtml(formatDateTR(listing.updatedAt || listing.createdAt))}</span>`
                      : ''
                  }
                </div>

                <div class="detail-specs">
                  ${specs
                    .map(
                      (s) => `
                    <div class="spec-item">
                      <span class="spec-label">${escapeHtml(s.label)}</span>
                      <span class="spec-value">${escapeHtml(s.value)}</span>
                    </div>
                  `
                    )
                    .join('')}
                </div>

                <div class="ssr-description-block">
                  <h2>İlan Açıklaması</h2>
                  <div class="detail-description">${
                    cleanDesc
                      ? escapeHtml(listing.description).replace(/\n/g, '<br>')
                      : `${escapeHtml(locationText)} konumunda yer alan ${escapeHtml(listing.title)} ilanımız hakkında detaylı bilgi ve yerinde gösterim için Uludağ Emlak danışmanlarımızla iletişime geçebilirsiniz.`
                  }</div>
                </div>

                ${
                  videoEmbed
                    ? `
                  <div class="detail-video">
                    <h2>🎬 Video Tanıtım</h2>
                    <div class="video-container">
                      <iframe src="${escapeHtml(videoEmbed)}" title="${escapeHtml(listing.title)} video tanıtım" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
                    </div>
                  </div>
                `
                    : ''
                }
              </div>
            </div>

            <aside class="ssr-detail-sidebar">
              <div class="ssr-agent-card">
                <div class="ssr-agent-badge">Yetkili Emlak Danışmanları</div>
                <h3>Uludağ Emlak Sandıklı</h3>
                <p class="ssr-agent-address">Ece Mah. Fenerli Sok. No 3 (Uludağ Ticaret), Sandıklı / Afyonkarahisar</p>

                <div class="ssr-agent-box">
                  <p class="ssr-agent-name">Ercan ULUDAĞ</p>
                  <div class="ssr-agent-btns">
                    <a href="tel:+905324531171" class="btn btn-primary btn-full">0532 453 11 71 Ara</a>
                    <a href="https://wa.me/905324531171?text=${wpMessage}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-full">WhatsApp Bilgi Al</a>
                  </div>
                </div>

                <div class="ssr-agent-box">
                  <p class="ssr-agent-name">Hüseyin ULUDAĞ</p>
                  <div class="ssr-agent-btns">
                    <a href="tel:+905386322878" class="btn btn-primary btn-full">0538 632 28 78 Ara</a>
                    <a href="https://wa.me/905386322878?text=${wpMessage}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-full">WhatsApp Bilgi Al</a>
                  </div>
                </div>

                <button type="button" id="copy-listing-link-btn" class="btn btn-ghost btn-full" style="margin-top:8px;">
                  İlan Linkini Kopyala
                </button>
              </div>

              <div class="ssr-sidebar-links">
                <h4>Sandıklı İlgili Kategoriler</h4>
                <a href="${categoryHref}">${escapeHtml(categoryName)} →</a>
                <a href="/sandikli-kiralik-daire">Sandıklı Kiralık Daire →</a>
                <a href="/sandikli-satilik-daire">Sandıklı Satılık Daire →</a>
                <a href="/sandikli-satilik-arsa">Sandıklı Satılık Arsa →</a>
                <a href="/sandikli-satilik-tarla">Sandıklı Satılık Tarla →</a>
                <a href="/sandikli-emlak-rehberi">2026 Sandıklı Emlak Rehberi →</a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      ${
        similar.length > 0
          ? `
        <section class="section">
          <div class="container">
            <div class="section-header">
              <h2 class="section-title">Benzer Sandıklı İlanları</h2>
              <a href="${categoryHref}" class="btn btn-ghost">Tümünü Gör →</a>
            </div>
            <div class="listings-grid">
              ${similar.map(buildListingCardHtml).join('')}
            </div>
          </div>
        </section>
      `
          : ''
      }

      <section class="section section-alt">
        <div class="container">
          <h2 class="section-title" style="margin-bottom:24px;">Sandıklı Emlak Kategorileri & Mahalle Rehberleri</h2>
          <div class="seo-chip-grid">
            ${CATEGORY_PAGES.map(
              (p) => `<a href="/${p.slug}" class="seo-chip">${escapeHtml(p.shortLabel)}</a>`
            ).join('')}
          </div>
        </div>
      </section>

      <div id="lightbox-modal" class="lightbox hidden">
        <button id="lightbox-close" class="lightbox-close" aria-label="Kapat">&times;</button>
        <div class="lightbox-content">
          <button id="lightbox-prev" class="lightbox-prev" aria-label="Önceki">&#10094;</button>
          <img id="lightbox-img" src="" alt="${escapeHtml(listing.title)} tam ekran">
          <button id="lightbox-next" class="lightbox-next" aria-label="Sonraki">&#10095;</button>
        </div>
        <div id="lightbox-counter" class="lightbox-counter">1 / ${Math.max(images.length, 1)}</div>
      </div>
    `;

    const extraScripts = `
      <script>
        (function () {
          var images = ${JSON.stringify(images).replace(/</g, '\\u003c')};
          var idx = 0;
          var mainImg = document.getElementById('ssr-main-img');
          var counter = document.getElementById('ssr-counter');
          var thumbs = document.querySelectorAll('#ssr-thumbs .ssr-thumb-btn');
          var lb = document.getElementById('lightbox-modal');
          var lbImg = document.getElementById('lightbox-img');
          var lbCounter = document.getElementById('lightbox-counter');

          function sync() {
            if (!images.length) return;
            if (mainImg) mainImg.src = images[idx];
            if (counter) counter.textContent = (idx + 1) + ' / ' + images.length;
            if (lbImg) lbImg.src = images[idx];
            if (lbCounter) lbCounter.textContent = (idx + 1) + ' / ' + images.length;
            thumbs.forEach(function (t, i) {
              t.classList.toggle('active', i === idx);
            });
          }

          var prevBtn = document.getElementById('ssr-prev-btn');
          var nextBtn = document.getElementById('ssr-next-btn');
          if (prevBtn) prevBtn.addEventListener('click', function () { idx = (idx - 1 + images.length) % images.length; sync(); });
          if (nextBtn) nextBtn.addEventListener('click', function () { idx = (idx + 1) % images.length; sync(); });
          thumbs.forEach(function (btn) {
            btn.addEventListener('click', function () {
              idx = Number(btn.getAttribute('data-idx')) || 0;
              sync();
            });
          });

          if (mainImg && lb) {
            mainImg.style.cursor = 'zoom-in';
            mainImg.addEventListener('click', function () {
              sync();
              lb.classList.remove('hidden');
            });
          }
          var lbClose = document.getElementById('lightbox-close');
          var lbPrev = document.getElementById('lightbox-prev');
          var lbNext = document.getElementById('lightbox-next');
          if (lbClose) lbClose.addEventListener('click', function () { lb.classList.add('hidden'); });
          if (lbPrev) lbPrev.addEventListener('click', function (e) { e.stopPropagation(); idx = (idx - 1 + images.length) % images.length; sync(); });
          if (lbNext) lbNext.addEventListener('click', function (e) { e.stopPropagation(); idx = (idx + 1) % images.length; sync(); });
          if (lb) lb.addEventListener('click', function (e) {
            if (e.target === lb || e.target.classList.contains('lightbox-content')) lb.classList.add('hidden');
          });
          document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && lb) lb.classList.add('hidden');
            if (!lb || lb.classList.contains('hidden')) return;
            if (e.key === 'ArrowLeft') { idx = (idx - 1 + images.length) % images.length; sync(); }
            if (e.key === 'ArrowRight') { idx = (idx + 1) % images.length; sync(); }
          });

          var copyBtn = document.getElementById('copy-listing-link-btn');
          if (copyBtn) {
            copyBtn.addEventListener('click', function () {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(${JSON.stringify(canonicalUrl)});
                copyBtn.textContent = '✓ Link Kopyalandı!';
                setTimeout(function () { copyBtn.textContent = 'İlan Linkini Kopyala'; }, 2200);
              }
            });
          }
        })();
      </script>
    `;

    const html = renderSsrDocument({
      title: pageTitle,
      metaDescription: metaDesc,
      canonicalUrl,
      ogType: 'article',
      ogImage,
      ogImageAlt: `${listing.title} - ${locationText}`,
      keywords: `${listing.title}, ${locationText}, Sandıklı ${typeLabel.toLowerCase()} ${propLabel.toLowerCase()}${['daire', 'mustakil', 'villa'].includes(listing.propertyType) ? `, Sandıklı ${typeLabel.toLowerCase()} ev` : ''}, Uludağ Emlak`,
      jsonLdGraph: [buildRealEstateAgentJsonLd(), listingLd, breadcrumbLd],
      activePath: categoryHref,
      bodyHtml,
      extraScripts,
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=3600');
    res.end(html);
  } catch (err) {
    console.error('api/ilan error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Sunucu hatası');
  }
};
