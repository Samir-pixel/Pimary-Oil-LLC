document.addEventListener('DOMContentLoaded', () => {
    // =========================================================
    // 1. Существующая навигация, скролл и вкладки ниш рынка
    // =========================================================
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    const burgerBtn = document.getElementById('burger-menu');
    const closeBtn = document.getElementById('close-menu');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = mobileMenu.querySelectorAll('a');

    burgerBtn.addEventListener('click', () => {
        mobileMenu.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    const closeMenu = () => {
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeMenu);
    mobileLinks.forEach((link) => link.addEventListener('click', closeMenu));

    const langLinks = document.querySelectorAll('.lang');
    langLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelector('.lang.active')?.classList.remove('active');
            e.target.classList.add('active');
        });
    });

    // Преобразование справочных карточек брендов рынка
    const brandMap = {
        'exxonmobil corporation': { label: 'ExxonMobil', className: 'brand-exxon' },
        'exxon mobil corporation': { label: 'ExxonMobil', className: 'brand-exxon' },
        'shell plc': { label: 'Shell', className: 'brand-shell' },
        'shell': { label: 'Shell', className: 'brand-shell' },
        'bp plc': { label: 'bp', className: 'brand-bp' },
        'bp': { label: 'bp', className: 'brand-bp' },
        'totalenergies se': { label: 'TotalEnergies', className: 'brand-total' },
        'totalenergies': { label: 'TotalEnergies', className: 'brand-total' },
        'chevron corporation': { label: 'Chevron', className: 'brand-chevron' },
        'petronas': { label: 'PETRONAS', className: 'brand-petronas' },
        'fuchs se': { label: 'FUCHS', className: 'brand-fuchs' },
        'fuchs petrolub se': { label: 'FUCHS', className: 'brand-fuchs' },
        'fuchs': { label: 'FUCHS', className: 'brand-fuchs' },
        'valvoline inc.': { label: 'Valvoline', className: 'brand-valvoline' },
        'lukoil': { label: 'LUKOIL', className: 'brand-lukoil' },
        'motul': { label: 'Motul', className: 'brand-motul' },
        'primary oil l.l.c.': { label: 'PRIMARY OIL', className: 'brand-primary' },
        'north sea lubricants': { label: 'North Sea', className: 'brand-northsea' },
        'axel americas llc': { label: 'AXEL', className: 'brand-axel' },
        's-oil corporation': { label: 'S-OIL', className: 'brand-soil' },
        'motiva enterprises llc': { label: 'Motiva', className: 'brand-motiva' },
        'sk enmove': { label: 'SK enmove', className: 'brand-sk' },
        'saudi aramco': { label: 'aramco', className: 'brand-aramco' },
        'eneos': { label: 'ENEOS', className: 'brand-eneos' },
        'shandong qingyuan group': { label: 'Qingyuan', className: 'brand-generic' },
        'hindustan petroleum': { label: 'HP', className: 'brand-hp' },
        'avista oil deutschland gmbh': { label: 'AVISTA', className: 'brand-avista' },
        'nynas ab': { label: 'Nynas', className: 'brand-nynas' },
        'repsol': { label: 'Repsol', className: 'brand-repsol' },
        'ergon, inc.': { label: 'Ergon', className: 'brand-ergon' },
        'calumet, inc.': { label: 'Calumet', className: 'brand-calumet' },
        'sinopec': { label: 'Sinopec', className: 'brand-sinopec' },
        'adnoc': { label: 'ADNOC', className: 'brand-adnoc' },
        'phillips 66 company': { label: 'Phillips 66', className: 'brand-phillips' },
        'orlen': { label: 'ORLEN', className: 'brand-orlen' },
        'gs caltex corporation': { label: 'GS Caltex', className: 'brand-gs' },
        'h&r group': { label: 'H&R', className: 'brand-hr' },
        'petrochina company': { label: 'PetroChina', className: 'brand-petrochina' },
        'pt pertamina': { label: 'Pertamina', className: 'brand-pertamina' },
        'baker hughes company': { label: 'Baker Hughes', className: 'brand-baker' },
        'veolia': { label: 'Veolia', className: 'brand-veolia' },
        'xylem inc.': { label: 'Xylem', className: 'brand-xylem' },
        'ecolab inc.': { label: 'Ecolab', className: 'brand-ecolab' },
        'thermax limited': { label: 'Thermax', className: 'brand-thermax' },
        'solenis': { label: 'Solenis', className: 'brand-solenis' },
        'pentair': { label: 'Pentair', className: 'brand-pentair' },
        'wog technologies': { label: 'WOG', className: 'brand-wog' },
        'golder associates': { label: 'Golder', className: 'brand-golder' },
        'swa water australia': { label: 'SWA', className: 'brand-swa' },
        'italmatch chemicals s.p.a': { label: 'Italmatch', className: 'brand-italmatch' },
        'the chemours company': { label: 'Chemours', className: 'brand-chemours' },
        'nye lubricants inc.': { label: 'Nye', className: 'brand-nye' },
        'eastman chemical company': { label: 'Eastman', className: 'brand-eastman' },
        'park electrochemical corp': { label: 'Park', className: 'brand-park' },
        'zodiac aerospace': { label: 'Zodiac', className: 'brand-zodiac' }
    };

    const normalizeName = (name) => name.toLowerCase().replace(/\s+/g, ' ').trim();
    const getBrand = (name) => {
        const normalized = normalizeName(name);
        return brandMap[normalized] || {
            label: name.length > 16 ? name.split(/\s+/).slice(0, 2).join(' ') : name,
            className: 'brand-generic'
        };
    };

    const createMarketCard = (name, meta = '', highlighted = false) => {
        const brand = getBrand(name);
        const card = document.createElement('article');
        card.className = `market-card${highlighted ? ' market-card-highlight' : ''}`;

        const mark = document.createElement('div');
        mark.className = 'market-card-mark';
        const span = document.createElement('span');
        span.className = `brand-wordmark ${brand.className}`;
        span.textContent = brand.label;
        mark.appendChild(span);

        const body = document.createElement('div');
        body.className = 'market-card-body';
        const strong = document.createElement('strong');
        strong.textContent = name;
        body.appendChild(strong);
        if (meta) {
            const metaSpan = document.createElement('span');
            metaSpan.textContent = meta;
            body.appendChild(metaSpan);
        }

        card.append(mark, body);
        return card;
    };

    document.querySelectorAll('.market-card').forEach((card) => {
        const name = card.querySelector('.market-card-body strong')?.textContent.trim();
        const meta = card.querySelector('.market-card-body span')?.textContent.trim() || '';
        if (!name) return;
        card.replaceWith(createMarketCard(name, meta, card.classList.contains('market-card-highlight')));
    });

    document.querySelectorAll('.chips-grid').forEach((grid) => {
        const heading = grid.previousElementSibling;
        const headingText = heading?.tagName === 'H4' ? heading.textContent.toLowerCase() : '';
        const shouldUseCards = headingText.includes('компан') || headingText.includes('бренд');
        if (!shouldUseCards) return;

        const nextGrid = document.createElement('div');
        nextGrid.className = 'market-card-grid';

        grid.querySelectorAll('.company-chip').forEach((chip) => {
            const metaNode = chip.querySelector('small');
            const meta = metaNode?.textContent.trim() || '';
            if (metaNode) metaNode.remove();
            const name = chip.textContent.trim();
            if (name) nextGrid.appendChild(createMarketCard(name, meta, chip.classList.contains('highlight')));
        });

        grid.replaceWith(nextGrid);
    });

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');
    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            tabBtns.forEach((b) => b.classList.remove('active'));
            tabPanels.forEach((p) => p.classList.remove('active'));
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-tab');
            document.getElementById(targetId)?.classList.add('active');
        });
    });

    // =========================================================
    // 2. Интеграция лендинга с CRM / Админ-панелью
    // =========================================================
    const detectApiBase = () => {
        if (window.PRIMARY_OIL_API_URL) {
            return window.PRIMARY_OIL_API_URL.replace(/\/+$/, '');
        }
        const metaUrl = document.querySelector('meta[name="crm-api-base"]')?.getAttribute('content')?.trim();
        const productionUrl = document.querySelector('meta[name="crm-api-production"]')?.getAttribute('content')?.trim();
        const isLocalPage =
            window.location.protocol === 'file:' ||
            window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1';

        if (!isLocalPage) {
            const host = window.location.hostname;
            if (host === 'primary-oil.com' || host === 'www.primary-oil.com' || host === 'api.primary-oil.com') {
                return window.location.origin;
            }
            return (productionUrl || 'https://primary-oil.com').replace(/\/+$/, '');
        }
        return (metaUrl || 'http://localhost:3000').replace(/\/+$/, '');
    };

    const API_BASE = detectApiBase();

    const escapeHtml = (val) =>
        String(val ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

    const renderContactEmail = (value) => {
        const text = String(value ?? '').trim();
        const email = text.match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0] || '';
        if (!email) return `<span>${escapeHtml(text)}</span>`;
        const link = `<a href="${escapeHtml(safeHref(`mailto:${email}`))}">${escapeHtml(email)}</a>`;
        const writtenLabel = text.replace(email, '').replace(/\s+/g, ' ').trim();
        const label = writtenLabel || (email.toLowerCase() === 'primaryoil@outlook.com' ? 'корпоративная почта' : '');
        return label ? `<span>${escapeHtml(label)} ${link}</span>` : link;
    };

    const safeHref = (rawUrl, fallback = '#') => {
        if (!rawUrl) return fallback;
        const trimmed = String(rawUrl).trim();
        if (
            trimmed.startsWith('#') ||
            trimmed.startsWith('/') ||
            /^https?:\/\//i.test(trimmed) ||
            /^tel:/i.test(trimmed) ||
            /^mailto:/i.test(trimmed)
        ) {
            return trimmed;
        }
        return fallback;
    };

    const resolveMediaUrl = (url) => {
        if (!url) return 'assets/logoil.webp';
        if (/^https?:\/\//i.test(url)) return url;
        return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    let crmWhatsappNumber = '992918613500';
    let catalogItemsCache = [];
    let activeCategorySlug = '';
    let filtersInitialized = false;

    // Состояние выбранных товаров для заявки
    const STORAGE_KEY = 'primary_oil_selected_lead_items';
    let selectedLeadItems = [];
    try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) selectedLeadItems = JSON.parse(saved) || [];
    } catch {
        selectedLeadItems = [];
    }

    const persistSelectedItems = () => {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(selectedLeadItems));
        } catch {
            // ignore storage errors
        }
        renderSelectedLeadItems();
    };

    // ---------------------------------------------------------
    // 2.1. Загрузка контента сайта из CRM (GET /api/site-content)
    // ---------------------------------------------------------
    const locationTypeLabels = {
        WAREHOUSE: 'Склад',
        STORE: 'Магазин',
        OFFICE: 'Офис продаж'
    };

    async function loadSiteContent() {
        try {
            const res = await fetch(`${API_BASE}/api/site-content`, { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();

            // Тексты первого экрана, доставки и блока «О компании»
            if (data.texts?.homeHeroTitle) {
                const heroTitleEl = document.getElementById('crm-hero-title');
                if (heroTitleEl) heroTitleEl.textContent = data.texts.homeHeroTitle;
            }
            if (data.texts?.homeHeroSubtitle) {
                const heroSubEl = document.getElementById('crm-hero-subtitle');
                if (heroSubEl) heroSubEl.textContent = data.texts.homeHeroSubtitle;
            }
            if (data.texts?.deliveryInfo) {
                const delivEl = document.getElementById('crm-delivery-info');
                if (delivEl) delivEl.textContent = data.texts.deliveryInfo;
            }
            if (data.texts?.aboutTitle) {
                const aboutTitleEl = document.getElementById('crm-about-title');
                if (aboutTitleEl) aboutTitleEl.textContent = data.texts.aboutTitle;
            }
            if (data.texts?.aboutText) {
                const aboutTextEl = document.getElementById('crm-about-text');
                if (aboutTextEl) aboutTextEl.textContent = data.texts.aboutText;
            }
            const wholesaleEl = document.getElementById('crm-wholesale-note');
            if (wholesaleEl) {
                if (data.texts?.wholesaleInfo) {
                    wholesaleEl.textContent = data.texts.wholesaleInfo;
                    wholesaleEl.hidden = false;
                } else {
                    wholesaleEl.hidden = true;
                }
            }

            // Контакты: телефоны, WhatsApp, почта
            const phones = Array.isArray(data.contacts?.phones) ? data.contacts.phones : [];
            const emails = Array.isArray(data.contacts?.emails) ? data.contacts.emails : [];
            if (data.contacts?.whatsappPhone) {
                crmWhatsappNumber = String(data.contacts.whatsappPhone).replace(/\D/g, '') || crmWhatsappNumber;
            }

            if (phones.length > 0) {
                const primaryPhone = phones[0];
                const cleanTel = primaryPhone.replace(/[^\d+]/g, '');
                const quickPhone = document.getElementById('crm-quick-phone');
                const quickPhoneText = document.getElementById('crm-quick-phone-text');
                if (quickPhone) quickPhone.setAttribute('href', `tel:${cleanTel}`);
                if (quickPhoneText) quickPhoneText.textContent = primaryPhone;

                const phonesWrap = document.getElementById('crm-contact-phones');
                if (phonesWrap) {
                    phonesWrap.innerHTML = phones
                        .map((p) => {
                            const tel = p.replace(/[^\d+]/g, '');
                            return `<a href="${escapeHtml(safeHref(`tel:${tel}`))}">${escapeHtml(p)}</a>`;
                        })
                        .join('');
                }
            }

            if (emails.length > 0) {
                const quickEmail = document.getElementById('crm-quick-email');
                const quickEmailText = document.getElementById('crm-quick-email-text');
                if (quickEmail) quickEmail.setAttribute('href', `mailto:${emails[0]}`);
                if (quickEmailText) quickEmailText.textContent = emails[0];

                const emailsWrap = document.getElementById('crm-contact-emails');
                if (emailsWrap) {
                    emailsWrap.innerHTML = emails.map((em) => renderContactEmail(em)).join('');
                }
            }

            if (phones.length > 0 || emails.length > 0) {
                const footerContacts = document.getElementById('crm-footer-contacts');
                if (footerContacts) {
                    footerContacts.innerHTML = [
                        '<h4>Контакты</h4>',
                        ...phones.map((p) => `<p><a href="tel:${escapeHtml(p.replace(/[^\d+]/g, ''))}">${escapeHtml(p)}</a></p>`),
                        ...emails.map((em) => `<p>${renderContactEmail(em)}</p>`)
                    ].join('');
                }
            }

            // Баннеры и акции
            const banners = Array.isArray(data.banners) ? data.banners : [];
            const promotions = Array.isArray(data.promotions) ? data.promotions : [];
            const promosSection = document.getElementById('crm-promos-section');
            const bannersList = document.getElementById('crm-banners-list');
            const promosGrid = document.getElementById('crm-promotions-grid');

            if (promosSection && bannersList && promosGrid) {
                if (banners.length === 0 && promotions.length === 0) {
                    promosSection.hidden = true;
                } else {
                    promosSection.hidden = false;
                    bannersList.innerHTML = banners
                        .map((b) => {
                            const imgSrc = resolveMediaUrl(b.imageUrl);
                            const btnHtml = b.linkUrl
                                ? `<a href="${escapeHtml(safeHref(b.linkUrl, '#catalog'))}" class="btn btn-amber btn-sm">Перейти к линейке</a>`
                                : '';
                            return `
                                <article class="crm-banner-card">
                                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(b.title)}" class="crm-banner-bg" loading="lazy">
                                    <div class="crm-banner-overlay"></div>
                                    <div class="crm-banner-content">
                                        <h3>${escapeHtml(b.title)}</h3>
                                        ${b.subtitle ? `<p>${escapeHtml(b.subtitle)}</p>` : ''}
                                        ${btnHtml}
                                    </div>
                                </article>
                            `;
                        })
                        .join('');

                    promosGrid.innerHTML = promotions
                        .map(
                            (p) => `
                            <article class="crm-promo-card">
                                ${p.badgeText ? `<span class="crm-promo-badge">${escapeHtml(p.badgeText)}</span>` : ''}
                                <h4>${escapeHtml(p.title)}</h4>
                                <p>${escapeHtml(p.description)}</p>
                            </article>
                        `
                        )
                        .join('');
                }
            }

            // Адреса складов и магазинов с часами работы
            const addresses = Array.isArray(data.addresses) ? data.addresses : [];
            if (addresses.length > 0) {
                const mainAddrEl = document.getElementById('crm-main-address');
                if (mainAddrEl) {
                    mainAddrEl.textContent = `г. ${addresses[0].city}, ${addresses[0].address} (${addresses[0].workingHours})`;
                }

                const locWrap = document.getElementById('crm-locations-wrap');
                const locGrid = document.getElementById('crm-locations-grid');
                if (locWrap && locGrid) {
                    locWrap.hidden = false;
                    locGrid.innerHTML = addresses
                        .map((loc) => {
                            const typeLabel = locationTypeLabels[loc.type] || 'Точка продаж';
                            const phonesLine =
                                Array.isArray(loc.phones) && loc.phones.length > 0
                                    ? `<div class="crm-location-meta"><strong>Тел.:</strong> ${escapeHtml(loc.phones.join(', '))}</div>`
                                    : '';
                            const mapHtml = loc.mapLink
                                ? `<a href="${escapeHtml(safeHref(loc.mapLink))}" target="_blank" rel="noopener noreferrer" class="crm-location-map">Открыть на карте</a>`
                                : '';
                            return `
                                <article class="crm-location-card">
                                    <span class="crm-location-type">${escapeHtml(typeLabel)}</span>
                                    <h4>${escapeHtml(loc.name)}</h4>
                                    <div class="crm-location-meta"><strong>Адрес:</strong> г. ${escapeHtml(loc.city)}, ${escapeHtml(loc.address)}</div>
                                    <div class="crm-location-meta"><strong>Режим работы:</strong> ${escapeHtml(loc.workingHours)}</div>
                                    ${phonesLine}
                                    ${mapHtml}
                                </article>
                            `;
                        })
                        .join('');
                }
            }
        } catch {
            // При недоступности сервера сохраняется статический контент лендинга
        }
    }

    // ---------------------------------------------------------
    // 2.2. Каталог товаров (GET /api/catalog)
    // ---------------------------------------------------------
    const catalogGrid = document.getElementById('catalog-grid');
    const categoriesBar = document.getElementById('catalog-categories');
    const brandSelect = document.getElementById('catalog-brand');
    const viscositySelect = document.getElementById('catalog-viscosity');
    const searchInput = document.getElementById('catalog-search');
    const inStockCheckbox = document.getElementById('catalog-instock');

    // Выбранная пользователем фасовка для каждой карточки товара (productId -> variantId)
    const selectedVariantByProduct = new Map();

    function populateFilterControls(filters) {
        if (filtersInitialized || !filters) return;
        filtersInitialized = true;

        if (categoriesBar && Array.isArray(filters.categories)) {
            const buttonsHtml = [
                `<button type="button" class="catalog-cat-btn ${activeCategorySlug === '' ? 'active' : ''}" data-category="">Все товары</button>`,
                ...filters.categories.map(
                    (c) =>
                        `<button type="button" class="catalog-cat-btn ${activeCategorySlug === c.slug ? 'active' : ''}" data-category="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</button>`
                )
            ].join('');
            categoriesBar.innerHTML = buttonsHtml;

            categoriesBar.querySelectorAll('.catalog-cat-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    activeCategorySlug = btn.getAttribute('data-category') || '';
                    categoriesBar.querySelectorAll('.catalog-cat-btn').forEach((b) => b.classList.remove('active'));
                    btn.classList.add('active');
                    loadCatalog();
                });
            });
        }

        if (brandSelect && Array.isArray(filters.brands)) {
            brandSelect.innerHTML = [
                '<option value="">Все бренды</option>',
                ...filters.brands.map((b) => `<option value="${escapeHtml(b.slug)}">${escapeHtml(b.name)}</option>`)
            ].join('');
        }

        if (viscositySelect && Array.isArray(filters.viscosities)) {
            viscositySelect.innerHTML = [
                '<option value="">Любая вязкость</option>',
                ...filters.viscosities.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`)
            ].join('');
        }
    }

    function getActiveVariant(product) {
        const variants = product.variants || [];
        if (variants.length === 0) return null;
        const chosenId = selectedVariantByProduct.get(product.id);
        if (chosenId) {
            const found = variants.find((v) => v.id === chosenId);
            if (found) return found;
        }
        const firstInStock = variants.find((v) => v.inStock);
        const fallback = firstInStock || variants[0];
        selectedVariantByProduct.set(product.id, fallback.id);
        return fallback;
    }

    function renderCatalogCards(items) {
        if (!catalogGrid) return;
        if (!items || items.length === 0) {
            catalogGrid.innerHTML =
                '<div class="catalog-empty">По выбранным параметрам товары не найдены. Попробуйте сбросить фильтры или оставьте заявку на индивидуальный подбор ниже.</div>';
            return;
        }

        catalogGrid.innerHTML = items
            .map((product) => {
                const activeVariant = getActiveVariant(product);
                const imgUrl = resolveMediaUrl(product.primaryImage?.thumbUrl || product.primaryImage?.url);
                const variantInStock = activeVariant ? activeVariant.inStock : product.inStock;

                let discountBadge = '';
                if (activeVariant && activeVariant.oldPrice && activeVariant.oldPrice > activeVariant.price) {
                    const pct = activeVariant.discountPercent
                        ? `-${Math.round(activeVariant.discountPercent)}%`
                        : 'Скидка';
                    discountBadge = `<span class="catalog-discount-badge">${escapeHtml(pct)}</span>`;
                }

                const specsParts = [
                    product.specifications?.api,
                    product.specifications?.acea,
                    product.specifications?.approvals
                ].filter(Boolean);

                const variantsHtml = (product.variants || [])
                    .map(
                        (v) => `
                        <button
                            type="button"
                            class="variant-pill ${activeVariant?.id === v.id ? 'active' : ''} ${!v.inStock ? 'unavailable' : ''}"
                            data-action="select-variant"
                            data-product-id="${escapeHtml(product.id)}"
                            data-variant-id="${escapeHtml(v.id)}"
                        >${escapeHtml(v.volume)}</button>
                    `
                    )
                    .join('');

                return `
                    <article class="catalog-card" data-product-card="${escapeHtml(product.id)}">
                        <div class="catalog-card-media" data-action="open-modal" data-product-id="${escapeHtml(product.id)}">
                            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(product.name)}" loading="lazy">
                            <div class="catalog-badges-top">
                                ${discountBadge}
                                <span class="catalog-stock-badge ${variantInStock ? 'in-stock' : 'out-stock'}">
                                    ${variantInStock ? 'В наличии' : 'Нет в наличии'}
                                </span>
                            </div>
                        </div>

                        <div class="catalog-card-body">
                            <div class="catalog-meta-line">
                                <span>${escapeHtml(product.brand?.name || '')}</span>
                                ${product.viscosity ? `<span class="catalog-viscosity-tag">${escapeHtml(product.viscosity)}</span>` : ''}
                            </div>

                            <h3 class="catalog-card-title" data-action="open-modal" data-product-id="${escapeHtml(product.id)}">
                                ${escapeHtml(product.name)}
                            </h3>

                            ${specsParts.length > 0 ? `<div class="catalog-specs-line">${escapeHtml(specsParts.join(' · '))}</div>` : ''}

                            ${
                                product.variants?.length > 0
                                    ? `
                                <div class="catalog-variants-wrap">
                                    <span class="catalog-variants-label">Выберите фасовку:</span>
                                    <div class="catalog-variant-pills">${variantsHtml}</div>
                                </div>
                            `
                                    : ''
                            }

                            <div class="catalog-card-footer">
                                <div class="catalog-price-box">
                                    ${
                                        activeVariant?.oldPrice
                                            ? `<span class="catalog-old-price">${escapeHtml(activeVariant.oldPrice)} сомони</span>`
                                            : ''
                                    }
                                    <span class="catalog-current-price">
                                        ${activeVariant ? escapeHtml(activeVariant.price) : '—'} <small>сомони</small>
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    class="btn btn-carbon catalog-add-btn"
                                    data-action="add-to-lead"
                                    data-product-id="${escapeHtml(product.id)}"
                                >
                                    В заявку
                                </button>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    let heroStockBadgeUpdated = false;
    const heroStockBadge = document.getElementById('hero-live-stock-count');
    const heroSaeGrid = document.getElementById('hero-sae-grid');

    function syncHeroSaeActiveState() {
        if (!heroSaeGrid) return;
        const selectedVisc = viscositySelect?.value || '';
        heroSaeGrid.querySelectorAll('.spec-sae-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-sae') === selectedVisc && selectedVisc !== '');
        });
    }

    async function loadCatalog() {
        if (!catalogGrid) return;
        try {
            const qs = new URLSearchParams();
            if (activeCategorySlug) qs.set('category', activeCategorySlug);
            if (brandSelect?.value) qs.set('brand', brandSelect.value);
            if (viscositySelect?.value) qs.set('viscosity', viscositySelect.value);
            if (inStockCheckbox?.checked) qs.set('inStock', 'true');
            if (searchInput?.value.trim()) qs.set('q', searchInput.value.trim());

            const res = await fetch(`${API_BASE}/api/catalog?${qs.toString()}`, { cache: 'no-store' });
            if (!res.ok) throw new Error('Catalog error');
            const data = await res.json();

            populateFilterControls(data.filters);
            catalogItemsCache = data.items || [];

            if (!heroStockBadgeUpdated && heroStockBadge && catalogItemsCache.length > 0) {
                heroStockBadgeUpdated = true;
                const inStockCount = catalogItemsCache.filter((item) => item.inStock).length;
                heroStockBadge.textContent = `${inStockCount} поз. в наличии`;
            }

            syncHeroSaeActiveState();
            renderCatalogCards(catalogItemsCache);
        } catch {
            catalogGrid.innerHTML =
                '<div class="catalog-empty">Каталог обновляется. Вы можете оставить заявку на подбор продукции в форме ниже или позвонить нам напрямую.</div>';
        }
    }

    heroSaeGrid?.addEventListener('click', (e) => {
        const btn = e.target.closest('.spec-sae-btn');
        if (!btn) return;
        const saeValue = btn.getAttribute('data-sae') || '';
        if (viscositySelect) {
            const optionExists = Array.from(viscositySelect.options).some((opt) => opt.value === saeValue);
            if (!optionExists && saeValue) {
                const opt = document.createElement('option');
                opt.value = saeValue;
                opt.textContent = saeValue;
                viscositySelect.appendChild(opt);
            }
            viscositySelect.value = viscositySelect.value === saeValue ? '' : saeValue;
            loadCatalog();
        }
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    });

    let searchDebounce;
    searchInput?.addEventListener('input', () => {
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(loadCatalog, 250);
    });
    brandSelect?.addEventListener('change', loadCatalog);
    viscositySelect?.addEventListener('change', loadCatalog);
    inStockCheckbox?.addEventListener('change', loadCatalog);

    // Делегирование кликов внутри каталога
    catalogGrid?.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;
        const action = target.getAttribute('data-action');
        const productId = target.getAttribute('data-product-id');
        const product = catalogItemsCache.find((p) => p.id === productId);
        if (!product) return;

        if (action === 'select-variant') {
            const variantId = target.getAttribute('data-variant-id');
            if (variantId) {
                selectedVariantByProduct.set(product.id, variantId);
                renderCatalogCards(catalogItemsCache);
            }
        } else if (action === 'add-to-lead') {
            const variant = getActiveVariant(product);
            addProductToLead(product, variant);
            target.classList.add('added');
            const origText = target.textContent;
            target.textContent = 'Добавлено ✓';
            setTimeout(() => {
                target.classList.remove('added');
                target.textContent = origText;
            }, 1200);
        } else if (action === 'open-modal') {
            openProductModal(product);
        }
    });

    // ---------------------------------------------------------
    // 2.3. Модальное окно подробностей товара (WAI-ARIA Focus Trap + Escape)
    // ---------------------------------------------------------
    const productModal = document.getElementById('product-modal');
    const productModalBody = document.getElementById('product-modal-body');
    const productModalClose = document.getElementById('product-modal-close');
    let lastModalTrigger = null;

    function closeProductModal() {
        if (!productModal || productModal.hidden) return;
        productModal.hidden = true;
        document.body.style.overflow = '';
        if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
            lastModalTrigger.focus();
            lastModalTrigger = null;
        }
    }

    productModalClose?.addEventListener('click', closeProductModal);
    productModal?.addEventListener('click', (e) => {
        if (e.target === productModal) closeProductModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (productModal && !productModal.hidden) {
                e.preventDefault();
                closeProductModal();
                return;
            }
            if (mobileMenu?.classList.contains('active')) {
                closeMenu();
                burgerBtn?.focus();
            }
        }

        if (e.key === 'Tab' && productModal && !productModal.hidden) {
            const focusables = Array.from(
                productModal.querySelectorAll(
                    'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            );
            if (focusables.length === 0) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    function openProductModal(product) {
        if (!productModal || !productModalBody) return;
        const activeVariant = getActiveVariant(product);
        const images = product.images?.length
            ? product.images
            : product.primaryImage
              ? [product.primaryImage]
              : [];
        const mainImgUrl = resolveMediaUrl(images[0]?.url);

        const specs = [
            product.specifications?.api ? `<div><strong>API:</strong> ${escapeHtml(product.specifications.api)}</div>` : '',
            product.specifications?.acea ? `<div><strong>ACEA:</strong> ${escapeHtml(product.specifications.acea)}</div>` : '',
            product.specifications?.approvals ? `<div><strong>Допуски:</strong> ${escapeHtml(product.specifications.approvals)}</div>` : ''
        ].filter(Boolean);

        const carsHtml =
            Array.isArray(product.suitableFor) && product.suitableFor.length > 0
                ? `<div style="margin-top:14px;">
                    <strong style="font-size:13px;">Подходит для техники и авто:</strong>
                    <div class="catalog-car-tags">
                        ${product.suitableFor.map((c) => `<span class="catalog-car-tag">${escapeHtml(c)}</span>`).join('')}
                    </div>
                   </div>`
                : '';

        const thumbsHtml =
            images.length > 1
                ? `<div class="catalog-modal-thumbs">
                    ${images
                        .map(
                            (img, idx) =>
                                `<img src="${escapeHtml(resolveMediaUrl(img.thumbUrl || img.url))}" data-full-src="${escapeHtml(resolveMediaUrl(img.url))}" class="${idx === 0 ? 'active' : ''}" alt="">`
                        )
                        .join('')}
                   </div>`
                : '';

        productModalBody.innerHTML = `
            <div class="catalog-modal-layout">
                <div>
                    <img id="modal-main-img" src="${escapeHtml(mainImgUrl)}" alt="${escapeHtml(product.name)}" style="width:100%;border-radius:6px;border:1px solid rgba(3,23,36,0.12);">
                    ${thumbsHtml}
                </div>
                <div>
                    <div class="catalog-meta-line" style="margin-bottom:8px;">
                        <span>${escapeHtml(product.brand?.name || '')}</span>
                        ${product.viscosity ? `<span class="catalog-viscosity-tag">${escapeHtml(product.viscosity)}</span>` : ''}
                    </div>
                    <h3 id="product-modal-title" style="font-size:28px;margin-bottom:12px;color:var(--c-navy-deep);">${escapeHtml(product.name)}</h3>
                    <p style="font-size:15px;color:var(--text-dark);margin-bottom:16px;">${escapeHtml(product.description || '')}</p>
                    ${specs.length > 0 ? `<div style="font-size:14px;color:var(--text-muted);display:grid;gap:4px;">${specs.join('')}</div>` : ''}
                    ${carsHtml}
                    <div style="margin-top:22px;padding-top:16px;border-top:1px solid rgba(3,23,36,0.1);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                        <div class="catalog-price-box">
                            ${activeVariant?.oldPrice ? `<span class="catalog-old-price">${escapeHtml(activeVariant.oldPrice)} сомони</span>` : ''}
                            <span class="catalog-current-price">
                                ${activeVariant ? `${escapeHtml(activeVariant.price)} <small>сомони (${escapeHtml(activeVariant.volume)})</small>` : ''}
                            </span>
                        </div>
                        <button type="button" class="btn btn-carbon btn-sm" id="modal-add-lead-btn">Добавить в заявку</button>
                    </div>
                </div>
            </div>
        `;

        productModalBody.querySelectorAll('.catalog-modal-thumbs img').forEach((thumb) => {
            thumb.addEventListener('click', () => {
                const mainImg = document.getElementById('modal-main-img');
                if (mainImg) mainImg.setAttribute('src', thumb.getAttribute('data-full-src') || '');
                productModalBody.querySelectorAll('.catalog-modal-thumbs img').forEach((t) => t.classList.remove('active'));
                thumb.classList.add('active');
            });
        });

        document.getElementById('modal-add-lead-btn')?.addEventListener('click', () => {
            addProductToLead(product, activeVariant);
            closeProductModal();
            document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
        });

        lastModalTrigger = document.activeElement;
        productModal.hidden = false;
        document.body.style.overflow = 'hidden';
        productModalClose?.focus();
    }

    // ---------------------------------------------------------
    // 2.4. Управление списком выбранных товаров и отправка в CRM + WhatsApp
    // ---------------------------------------------------------
    const selectedLeadBox = document.getElementById('selected-lead-box');
    const selectedLeadList = document.getElementById('selected-lead-list');
    const selectedLeadTotal = document.getElementById('selected-lead-total');
    const clearSelectedBtn = document.getElementById('clear-selected-btn');
    const floatingLeadBar = document.getElementById('floating-lead-bar');
    const floatingLeadSummary = document.getElementById('floating-lead-summary');

    function addProductToLead(product, variant) {
        const key = `${product.id}:${variant?.id || 'default'}`;
        const existing = selectedLeadItems.find((i) => i.key === key);
        if (existing) {
            existing.quantity += 1;
        } else {
            selectedLeadItems.push({
                key,
                productId: product.id,
                variantId: variant?.id || undefined,
                productName: product.name,
                volume: variant?.volume || '',
                price: variant ? Number(variant.price) : 0,
                quantity: 1
            });
        }
        persistSelectedItems();
    }

    function renderSelectedLeadItems() {
        const totalQty = selectedLeadItems.reduce((acc, i) => acc + i.quantity, 0);
        const totalSum = selectedLeadItems.reduce((acc, i) => acc + i.price * i.quantity, 0);

        if (floatingLeadBar && floatingLeadSummary) {
            if (totalQty > 0) {
                floatingLeadBar.hidden = false;
                floatingLeadSummary.textContent = `В заявке: ${totalQty} шт. на сумму ${Math.round(totalSum * 100) / 100} сомони`;
            } else {
                floatingLeadBar.hidden = true;
            }
        }

        if (!selectedLeadBox || !selectedLeadList || !selectedLeadTotal) return;
        if (selectedLeadItems.length === 0) {
            selectedLeadBox.hidden = true;
            return;
        }

        selectedLeadBox.hidden = false;
        selectedLeadList.innerHTML = selectedLeadItems
            .map(
                (item) => `
                <div class="selected-lead-item">
                    <div class="selected-lead-item-info">
                        <strong>${escapeHtml(item.productName)}</strong>
                        <span>${item.volume ? `${escapeHtml(item.volume)} · ` : ''}${escapeHtml(item.price)} сомони / шт.</span>
                    </div>
                    <div class="selected-lead-controls">
                        <button type="button" class="qty-step-btn" data-qty-key="${escapeHtml(item.key)}" data-delta="-1">&minus;</button>
                        <strong>${escapeHtml(item.quantity)}</strong>
                        <button type="button" class="qty-step-btn" data-qty-key="${escapeHtml(item.key)}" data-delta="1">+</button>
                    </div>
                </div>
            `
            )
            .join('');

        selectedLeadTotal.textContent = `Итого ориентировочно: ${Math.round(totalSum * 100) / 100} сомони`;
    }

    selectedLeadList?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-qty-key]');
        if (!btn) return;
        const key = btn.getAttribute('data-qty-key');
        const delta = Number(btn.getAttribute('data-delta') || 0);
        selectedLeadItems = selectedLeadItems
            .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
            .filter((item) => item.quantity > 0);
        persistSelectedItems();
    });

    clearSelectedBtn?.addEventListener('click', () => {
        selectedLeadItems = [];
        persistSelectedItems();
    });

    // Отправка формы: сохранение в CRM (POST /api/leads + Telegram) + кнопка WhatsApp
    const leadForm = document.getElementById('lead-form');
    const submitBtn = document.getElementById('lead-submit-btn');
    const resultBox = document.getElementById('form-result-box');
    const formStatus = document.getElementById('form-status');
    const whatsappBtn = document.getElementById('lead-whatsapp-btn');

    if (leadForm) {
        leadForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!leadForm.checkValidity()) {
                leadForm.reportValidity();
                return;
            }

            const formData = new FormData(leadForm);
            const getVal = (name) => (formData.get(name) || '').toString().trim();

            const name = getVal('name') || 'Клиент с сайта';
            const company = getVal('company');
            const phone = getVal('phone');
            const email = getVal('email');
            const direction = getVal('direction');
            const rawComment = getVal('comment');
            const honeypot = getVal('website');

            const commentParts = [];
            if (company) commentParts.push(`Компания: ${company}`);
            if (email) commentParts.push(`Email: ${email}`);
            if (direction) commentParts.push(`Направление: ${direction}`);
            if (rawComment) commentParts.push(rawComment);
            const combinedComment = commentParts.join(' | ');

            const itemsSnapshot = [...selectedLeadItems];

            // Формируем готовое сообщение для кнопки WhatsApp
            const waLines = [
                'Заявка с сайта PRIMARY OIL L.L.C.',
                '',
                `Имя: ${name}`,
                company ? `Компания: ${company}` : null,
                `Телефон: ${phone}`,
                email ? `Почта: ${email}` : null,
                direction ? `Направление: ${direction}` : null
            ].filter(Boolean);

            if (itemsSnapshot.length > 0) {
                waLines.push('', 'Выбранные товары:');
                itemsSnapshot.forEach((it) => {
                    waLines.push(
                        `- ${it.productName}${it.volume ? ` (${it.volume})` : ''} x ${it.quantity} шт. (${it.price} TJS)`
                    );
                });
            }
            if (rawComment) {
                waLines.push('', `Комментарий: ${rawComment}`);
            }

            const whatsappUrl = `https://wa.me/${crmWhatsappNumber}?text=${encodeURIComponent(waLines.join('\n'))}`;

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Отправка заявки...';
            }
            if (resultBox) {
                resultBox.hidden = true;
                resultBox.classList.remove('is-error');
            }

            try {
                const res = await fetch(`${API_BASE}/api/leads`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name,
                        phone,
                        comment: combinedComment || null,
                        website: honeypot,
                        items: itemsSnapshot.map((it) => ({
                            productId: it.productId,
                            variantId: it.variantId,
                            productName: it.productName,
                            volume: it.volume,
                            quantity: it.quantity
                        }))
                    })
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data.error || 'Не удалось сохранить заявку');
                }

                // Заявка сохранена в CRM и отправлена в Telegram
                selectedLeadItems = [];
                persistSelectedItems();
                leadForm.reset();

                if (resultBox && formStatus && whatsappBtn) {
                    resultBox.hidden = false;
                    formStatus.textContent =
                        data.message || 'Спасибо! Ваша заявка сохранена — менеджер свяжется с вами в ближайшее время.';
                    whatsappBtn.setAttribute('href', whatsappUrl);
                    whatsappBtn.hidden = false;
                }
            } catch (err) {
                // Если сервер временно выключен — всё равно даём клиенту отправить заявку в WhatsApp
                if (resultBox && formStatus && whatsappBtn) {
                    resultBox.hidden = false;
                    resultBox.classList.add('is-error');
                    formStatus.textContent =
                        err instanceof Error && err.message
                            ? `${err.message}. Вы также можете сразу отправить готовую заявку в WhatsApp:`
                            : 'Связь с сервером недоступна. Нажмите кнопку ниже, чтобы отправить готовую заявку в WhatsApp:';
                    whatsappBtn.setAttribute('href', whatsappUrl);
                    whatsappBtn.hidden = false;
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Отправить заявку';
                }
            }
        });
    }

    // Инициализация при открытии страницы
    renderSelectedLeadItems();
    loadSiteContent();
    loadCatalog();
});
