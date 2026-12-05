// /:slug -> 16 Kategori, Mahalle, Rehber ve Kurumsal SSR & Statik Sayfa Üreticisi
const {
  SITE_URL,
  CATEGORY_PAGES,
  PAGES_MAP,
  escapeHtml,
  createListingSlug,
  formatPrice,
  fetchAllListingsMeta,
  matchesCategory,
  buildListingCardHtml,
  buildRealEstateAgentJsonLd,
  renderSsrDocument,
  getQueryParam,
} = require('../lib/seo-engine');

function renderCategoryPageHtml(slug, allListings, options = {}) {
  const { assetPrefix = '/' } = options;
  const page = PAGES_MAP[slug];
  if (!page) return null;

  const isStatic = assetPrefix === '../';
  const homeHref = isStatic ? '../index.html' : '/';
  const pageHref = (s) => (isStatic ? `../${s}/index.html` : `/${s}`);

  let matched = page.filterSpec
    ? allListings.filter((l) => matchesCategory(l, page.filterSpec))
    : [];

  if (page.filterSpec && page.filterSpec.limit && matched.length > page.filterSpec.limit) {
    matched = matched.slice(0, page.filterSpec.limit);
  }

  const fallbackPool =
    page.filterSpec && !page.filterSpec.all && matched.length < 3
      ? allListings.filter((l) => !matched.some((m) => m.id === l.id)).slice(0, 6)
      : [];

  const canonicalUrl = `${SITE_URL}/${page.slug}`;
  const prices = matched.map((l) => Number(l.price)).filter((n) => n > 0);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const minPriceListing = minPrice ? matched.find((l) => Number(l.price) === minPrice) : null;

  const breadcrumbLd = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: page.shortLabel, item: canonicalUrl },
    ],
  };

  const itemListLd =
    matched.length > 0
      ? {
          '@type': 'ItemList',
          name: page.h1,
          numberOfItems: matched.length,
          itemListElement: matched.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${SITE_URL}/ilan/${createListingSlug(item)}`,
            name: `${item.title} (${formatPrice(item.price, item.listingType)})`,
          })),
        }
      : null;

  const faqLd =
    page.faqs && page.faqs.length > 0
      ? {
          '@type': 'FAQPage',
          mainEntity: page.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.a,
            },
          })),
        }
      : null;

  const mainPageLd =
    page.schemaType !== 'FAQPage'
      ? {
          '@type': page.schemaType || 'CollectionPage',
          name: page.h1,
          description: page.metaDescription,
          url: canonicalUrl,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': `${SITE_URL}/#organization` },
        }
      : null;

  const jsonLdGraph = [
    buildRealEstateAgentJsonLd(),
    mainPageLd,
    breadcrumbLd,
    itemListLd,
    faqLd,
  ].filter(Boolean);

  const relatedPages = (page.relatedSlugs || [])
    .map((s) => PAGES_MAP[s])
    .filter(Boolean);

  const featuredSnippetHtml = page.featuredSnippet
    ? `
    <section class="section section-tight">
      <div class="container">
        <div class="snippet-box">
          <h2>${escapeHtml(page.featuredSnippet.heading)}</h2>
          <p class="snippet-summary">${escapeHtml(page.featuredSnippet.summary)}</p>
          ${
            page.featuredSnippet.tableHeaders && page.featuredSnippet.tableRows
              ? `
            <div class="snippet-table-wrap">
              <table class="snippet-table">
                <thead>
                  <tr>${page.featuredSnippet.tableHeaders.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
                </thead>
                <tbody>
                  ${page.featuredSnippet.tableRows
                    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
                    .join('')}
                </tbody>
              </table>
            </div>
          `
              : ''
          }
        </div>
      </div>
    </section>
  `
    : '';

  const cardOpts = { assetPrefix };
  const listingsHtml = page.filterSpec
    ? `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">${
              matched.length > 0
                ? `${escapeHtml(page.shortLabel)} (${matched.length} Aktif İlan)`
                : `${escapeHtml(page.shortLabel)} Portföyü`
            }</h2>
            ${
              minPrice && minPriceListing
                ? `<p class="ssr-subnote">Başlangıç fiyatı: <strong>${escapeHtml(formatPrice(minPrice, minPriceListing.listingType))}</strong></p>`
                : ''
            }
          </div>
          <a href="${homeHref}" class="btn btn-ghost">Tüm İlanları Filtrele →</a>
        </div>

        ${
          matched.length > 0
            ? `<div class="listings-grid">${matched.map((l) => buildListingCardHtml(l, cardOpts)).join('')}</div>`
            : `
            <div class="ssr-empty-banner">
              <h3>Bu kategoride şu an anlık aktif ilan güncelleniyor</h3>
              <p>Yeni ilanlar sitemizden önce WhatsApp talep listemize duyurulmaktadır. Aradığınız kriteri bize yazın, portföyümüzden veya yeni gelecek ilanlardan ilk sizi haberdar edelim.</p>
              <div class="ssr-hero-actions" style="justify-content:center; margin-top:16px;">
                <a href="https://wa.me/905324531171?text=${encodeURIComponent(`Merhaba, ${page.shortLabel} kategorisinde güncel ilan bilgisi almak istiyorum.`)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">Ercan Uludağ (WhatsApp)</a>
                <a href="tel:+905386322878" class="btn btn-primary">Hüseyin Uludağ: 0538 632 28 78</a>
              </div>
            </div>
          `
        }

        ${
          fallbackPool.length > 0
            ? `
            <div style="margin-top:56px;">
              <h3 class="ssr-sub-heading">Sandıklı Genelindeki Diğer Güncel İlanlar</h3>
              <div class="listings-grid">${fallbackPool.map((l) => buildListingCardHtml(l, cardOpts)).join('')}</div>
            </div>
          `
            : ''
        }
      </div>
    </section>
  `
    : '';

  const mapHtml = page.includeMap
    ? `
    <section class="section">
      <div class="container">
        <h2 class="section-title" style="margin-bottom:24px;">Uludağ Ticaret / Uludağ Emlak Ofis Konumu</h2>
        <div class="map-card">
          <iframe
            title="Uludağ Ticaret - Uludağ Emlak Sandıklı Konumu"
            src="https://maps.google.com/maps?q=38.4639339,30.2736207+(Uluda%C4%9F%20Ticaret%20-%20Uluda%C4%9F%20Emlak)&z=17&hl=tr&output=embed"
            width="100%"
            height="380"
            style="border:0; display:block;"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade">
          </iframe>
          <div class="map-card-footer">
            <span><strong>Uludağ Ticaret / Uludağ Emlak</strong> — Ece Mah. Fenerli Sok. No 3, 03500 Sandıklı / Afyonkarahisar</span>
            <a href="https://www.google.com/maps/dir/?api=1&destination=38.4639339,30.2736207" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-small">Uludağ Ticaret'e Yol Tarifi Al ↗</a>
          </div>
        </div>
      </div>
    </section>
  `
    : '';

  const faqsHtml =
    page.faqs && page.faqs.length > 0
      ? `
    <section class="section section-alt">
      <div class="container faq-container">
        <h2 class="section-title" style="margin-bottom:28px;">Sıkça Sorulan Sorular</h2>
        <div class="faq-list">
          ${page.faqs
            .map(
              (f, i) => `
            <details class="faq-item"${i === 0 ? ' open' : ''}>
              <summary class="faq-question">${escapeHtml(f.q)}</summary>
              <div class="faq-answer"><p>${escapeHtml(f.a)}</p></div>
            </details>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `
      : '';

  const guideHtmlNormalized = isStatic
    ? page.guideHtml.replace(/href="\/([a-z0-9-]+)"/g, 'href="../$1/index.html"')
    : page.guideHtml;

  const bodyHtml = `
    <section class="ssr-hero-band">
      <div class="container">
        <nav class="breadcrumb" aria-label="İçerik yolu">
          <a href="${homeHref}">Ana Sayfa</a> <span>›</span> <span>${escapeHtml(page.shortLabel)}</span>
        </nav>
        <span class="ssr-eyebrow">${escapeHtml(page.eyebrow)}</span>
        <h1 class="ssr-h1">${escapeHtml(page.h1)}</h1>
        <p class="ssr-intro">${escapeHtml(page.intro)}</p>
        <div class="ssr-hero-actions">
          <a href="tel:+905324531171" class="btn btn-primary">0532 453 11 71</a>
          <a href="https://wa.me/905324531171?text=${encodeURIComponent(`Merhaba, ${page.shortLabel} hakkında bilgi almak istiyorum.`)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">WhatsApp'tan Sor</a>
          <a href="${homeHref}" class="btn btn-ghost-light">Tüm Sandıklı İlanları</a>
        </div>
      </div>
    </section>

    ${featuredSnippetHtml}
    ${listingsHtml}
    ${mapHtml}

    <section class="section${page.filterSpec ? ' section-alt' : ''}">
      <div class="container">
        <article class="ssr-guide-article">
          ${guideHtmlNormalized}
        </article>
      </div>
    </section>

    ${faqsHtml}

    <section class="section">
      <div class="container">
        <h2 class="section-title" style="margin-bottom:24px;">İlgili Sandıklı Emlak Sayfaları</h2>
        <div class="hub-grid">
          ${relatedPages
            .map(
              (rp) => `
            <a href="${pageHref(rp.slug)}" class="hub-card">
              <div class="hub-card-top"><h3>${escapeHtml(rp.shortLabel)}</h3><span class="hub-arrow">↗</span></div>
              <p>${escapeHtml(rp.metaDescription.slice(0, 95))}...</p>
              <span class="hub-cta">Sayfaya Git →</span>
            </a>
          `
            )
            .join('')}
        </div>
        <div class="seo-chip-grid" style="margin-top:28px;">
          ${CATEGORY_PAGES.map(
            (p) =>
              `<a href="${pageHref(p.slug)}" class="seo-chip${p.slug === page.slug ? ' seo-chip-active' : ''}">${escapeHtml(p.shortLabel)}</a>`
          ).join('')}
        </div>
      </div>
    </section>
  `;

  return renderSsrDocument({
    title: page.title,
    metaDescription: page.metaDescription,
    canonicalUrl,
    ogType: page.schemaType === 'Article' ? 'article' : 'website',
    ogImageAlt: page.shortLabel,
    keywords: `${page.shortLabel}, Sandıklı emlak, Afyonkarahisar Sandıklı, Uludağ Emlak`,
    jsonLdGraph,
    activePath: `/${page.slug}`,
    assetPrefix,
    bodyHtml,
  });
}

async function handler(req, res) {
  try {
    const slug = getQueryParam(req, 'slug').replace(/^\/+|\/+$/g, '');
    const page = PAGES_MAP[slug];

    if (!page) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(
        renderSsrDocument({
          title: 'Sayfa Bulunamadı | Uludağ Emlak Sandıklı',
          metaDescription: 'Aradığınız sayfa bulunamadı. Sandıklı satılık ve kiralık emlak ilanları ana sayfasına dönün.',
          canonicalUrl: `${SITE_URL}/`,
          jsonLdGraph: [buildRealEstateAgentJsonLd()],
          bodyHtml: `
            <section class="section ssr-hero-band">
              <div class="container">
                <h1 class="ssr-h1">Sayfa Bulunamadı</h1>
                <p class="ssr-intro">Aradığınız kategori veya rehber sayfası taşınmış olabilir.</p>
                <a href="/" class="btn btn-primary">Ana Sayfaya Dön</a>
              </div>
            </section>
          `,
        })
      );
      return;
    }

    const allListings = await fetchAllListingsMeta();
    const html = renderCategoryPageHtml(slug, allListings, { assetPrefix: '/' });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=3600');
    res.end(html);
  } catch (err) {
    console.error('api/sayfa error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Sunucu hatası');
  }
}

module.exports = handler;
module.exports.renderCategoryPageHtml = renderCategoryPageHtml;
