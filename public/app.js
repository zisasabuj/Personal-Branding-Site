let currentSiteData = {};
let revealObserver = null;
let lastFocusEl = null;

const IS_PREVIEW = new URLSearchParams(location.search).has('preview');
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escBr = s => esc(s).replace(/\n/g, '<br>');

/* ------------------------------ Day / Night ------------------------------ */
function initTheme() {
  const savedTheme = localStorage.getItem('user-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}
function toggleDayNightTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const nextTheme = current === 'dark' ? 'light' : 'dark';
  const root = document.documentElement;
  root.classList.add('theme-anim');
  root.setAttribute('data-theme', nextTheme);
  setTimeout(() => root.classList.remove('theme-anim'), 400);
  localStorage.setItem('user-theme', nextTheme);
  updateThemeIcon(nextTheme);
}
function updateThemeIcon(theme) {
  const btn = $('themeToggleBtn');
  if (btn) { btn.setAttribute('aria-pressed', String(theme === 'light')); btn.title = theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'; }
}
function toggleMobileMenu() {
  const drawer = $('mobileNavDrawer');
  if (drawer) drawer.classList.toggle('active');
}

/* ------------------------------ Theme (legacy) + Design Studio ------------------------------ */
const root = document.documentElement;
const MANAGED_VARS = ['--primary-color', '--accent-color', '--bg-dark', '--bg-light', '--card-dark', '--card-light',
  '--text-dark', '--text-light', '--muted-dark', '--muted-light', '--font-family', '--font-heading', '--font-size-base',
  '--headline-weight', '--card-radius', '--btn-radius', '--container-max', '--hero-min-h', '--hero-ov', '--hero-overlay',
  '--svc-cols', '--rv-cols', '--rv-bg', '--rv-border', '--rv-radius', '--rv-shadow', '--rv-star'];
const setVar = (name, val) => { if (val !== undefined && val !== null && val !== '') root.style.setProperty(name, String(val)); };

function applyThemeColors(t) {
  if (!t) return;
  setVar('--primary-color', t.primaryColor);
  setVar('--accent-color', t.accentColor);
  setVar('--bg-dark', t.bgDark);
  setVar('--bg-light', t.bgLight);
  setVar('--font-family', t.fontFamily);
  setVar('--font-size-base', t.fontSizeBase);
  setVar('--headline-weight', t.headlineWeight);
}

const DEFAULT_ORDER = { partners: 1, about: 2, services: 3, reviews: 4 };
const HERO_HEIGHTS = { full: '100svh', tall: '85svh', medium: '70svh', compact: '55svh', auto: '0px' };
const BTN_RADIUS = { pill: '50px', rounded: '12px', square: '4px' };
const RV_SHADOWS = {
  none: 'none',
  soft: '0 8px 24px rgba(0,0,0,0.12)',
  medium: '0 14px 40px rgba(0,0,0,0.24)',
  glow: '0 0 0 1px var(--primary-color), 0 14px 40px rgba(0,0,0,0.28)'
};
const EL_PROPS = { fontFamily: 'font-family', fontSize: 'font-size', fontWeight: 'font-weight', color: 'color',
  textAlign: 'text-align', letterSpacing: 'letter-spacing', textTransform: 'text-transform', lineHeight: 'line-height', fontStyle: 'font-style' };

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
// Big font sizes shrink gracefully on small screens
function fluidSize(px) {
  px = Number(px);
  if (!px) return '';
  if (px < 20) return px + 'px';
  return `clamp(${Math.max(14, Math.round(px * 0.62))}px, ${(px / 14.4).toFixed(2)}vw, ${px}px)`;
}

function applyDesign(d) {
  d = d || {};
  const g = d.global || {};
  setVar('--primary-color', g.primary);
  setVar('--accent-color', g.accent);
  setVar('--bg-dark', g.bgDark);
  setVar('--bg-light', g.bgLight);
  setVar('--card-dark', g.cardDark);
  setVar('--card-light', g.cardLight);
  setVar('--text-dark', g.textDark);
  setVar('--text-light', g.textLight);
  setVar('--muted-dark', g.mutedDark);
  setVar('--muted-light', g.mutedLight);
  if (g.fontBody) { loadFontByName(g.fontBody); setVar('--font-family', fontStack(g.fontBody)); }
  if (g.fontHeading) { loadFontByName(g.fontHeading); setVar('--font-heading', fontStack(g.fontHeading)); }
  if (g.baseSize) setVar('--font-size-base', g.baseSize + 'px');
  if (g.headingWeight) setVar('--headline-weight', g.headingWeight);
  if (g.radius !== undefined && g.radius !== '') setVar('--card-radius', g.radius + 'px');
  if (g.buttonShape) setVar('--btn-radius', BTN_RADIUS[g.buttonShape]);
  if (g.container) setVar('--container-max', g.container + 'px');

  /* hero */
  const hh = d.hero || {};
  setVar('--hero-min-h', HERO_HEIGHTS[hh.height]);
  if (hh.overlay !== undefined && hh.overlay !== '') setVar('--hero-ov', Number(hh.overlay) / 100);
  const oc = hexToRgb(hh.overlayColor);
  if (oc) {
    const c = oc.join(',');
    setVar('--hero-overlay', `linear-gradient(to right, rgba(${c},0.94) 0%, rgba(${c},0.72) 45%, rgba(${c},0.25) 100%)`);
  }
  $('home').classList.toggle('hero-center', hh.align === 'center');
  $('heroStatsDock').style.display = hh.showStats === false ? 'none' : '';
  document.querySelectorAll('[data-icon]').forEach(n => {
    if (!('defHtml' in n.dataset)) n.dataset.defHtml = n.innerHTML;
    const ic = (hh.icons || [])[Number(n.dataset.icon)];
    if (ic) n.textContent = ic; else n.innerHTML = n.dataset.defHtml;
  });

  /* services + reviews variables */
  if (d.servicesColumns) setVar('--svc-cols', d.servicesColumns);
  const r = d.reviews || {};
  setVar('--rv-cols', r.columns);
  setVar('--rv-bg', r.cardBg);
  setVar('--rv-border', r.border);
  if (r.radius !== undefined && r.radius !== '') setVar('--rv-radius', r.radius + 'px');
  if (r.shadow) setVar('--rv-shadow', RV_SHADOWS[r.shadow]);
  setVar('--rv-star', r.starColor);

  /* navbar */
  const nav = d.nav || {};
  $('siteHeader').classList.toggle('is-sticky', !!nav.sticky);
  document.querySelectorAll('.nav-admin-link').forEach(n => { n.style.display = nav.showAdminLink === true ? '' : 'none'; });
  document.documentElement.dataset.btt = nav.backToTop === false ? 'off' : 'on';

  /* sections */
  const secs = d.sections || {};
  document.querySelectorAll('[data-section]').forEach(el => {
    const key = el.dataset.section;
    if (key === 'home') return;
    const c = secs[key] || {};
    el.style.display = c.show === false ? 'none' : '';
    if (DEFAULT_ORDER[key]) el.style.order = c.order !== undefined && c.order !== '' ? c.order : DEFAULT_ORDER[key];
    el.style.backgroundColor = '';
    el.style.backgroundImage = '';
    el.classList.remove('has-bg-img');
    el.style.removeProperty('--sec-ov');
    el.style.removeProperty('--sec-ov-color');
    if (c.bg && c.bg2) el.style.backgroundImage = `linear-gradient(${Number(c.bgAngle) || 135}deg, ${c.bg}, ${c.bg2})`;
    else if (c.bg) el.style.backgroundColor = c.bg;
    if (c.bgImage) {
      el.style.backgroundImage = `url('${c.bgImage}')`;
      el.classList.add('has-bg-img');
      el.style.setProperty('--sec-ov', (c.bgOverlay === undefined || c.bgOverlay === '' ? 50 : Number(c.bgOverlay)) / 100);
      if (c.bgOverlayColor) el.style.setProperty('--sec-ov-color', c.bgOverlayColor);
    }
    el.style.paddingTop = c.padTop !== undefined && c.padTop !== '' ? c.padTop + 'px' : '';
    el.style.paddingBottom = c.padBottom !== undefined && c.padBottom !== '' ? c.padBottom + 'px' : '';
    el.style.textAlign = c.align || '';
    const link = document.querySelectorAll(`[data-nav="${key}"]`);
    link.forEach(a => { const li = a.closest('li'); (li || a).style.display = c.show === false ? 'none' : ''; });
  });

  /* editable texts */
  const texts = d.texts || {};
  document.querySelectorAll('[data-text]').forEach(n => {
    if (!('def' in n.dataset)) n.dataset.def = n.innerHTML;
    const v = texts[n.dataset.text];
    if (v) n.textContent = v; else n.innerHTML = n.dataset.def;
  });

  /* element typography */
  const els = d.elements || {};
  document.querySelectorAll('[data-el]').forEach(n => {
    Object.values(EL_PROPS).forEach(p => n.style.removeProperty(p));
    const st = els[n.dataset.el.replace(/\./g, '_')];
    if (!st) return;
    if (st.fontFamily) { loadFontByName(st.fontFamily); n.style.fontFamily = fontStack(st.fontFamily); }
    if (st.fontSize) n.style.fontSize = fluidSize(st.fontSize);
    if (st.fontWeight) n.style.fontWeight = st.fontWeight;
    if (st.color) n.style.color = st.color;
    if (st.textAlign) n.style.textAlign = st.textAlign;
    if (st.letterSpacing !== undefined && st.letterSpacing !== '') n.style.letterSpacing = st.letterSpacing + 'px';
    if (st.textTransform) n.style.textTransform = st.textTransform;
    if (st.lineHeight) n.style.lineHeight = st.lineHeight;
    if (st.fontStyle) n.style.fontStyle = st.fontStyle;
  });
}

function applyAll() {
  MANAGED_VARS.forEach(v => root.style.removeProperty(v));
  applyThemeColors(currentSiteData.theme);
  applyDesign(currentSiteData.design);
}

/* ------------------------------ Data ------------------------------ */
async function loadSite() {
  initTheme();
  if (IS_PREVIEW) root.classList.add('is-preview');
  try {
    const res = await fetch('/api/site-data', { cache: 'no-store' });
    currentSiteData = await res.json();
    renderSite(currentSiteData);
  } catch (err) {
    console.error('Data load error:', err);
  }
}

function renderSite(data) {
  const s = data.settings || {};
  const setText = (id, v) => { const n = $(id); if (n) n.innerText = v; };
  const setHref = (id, v) => { const n = $(id); if (n) n.href = v; };

  setText('navSiteName', s.siteName || 'Kabir Anwar');
  setText('footerSiteName', s.siteName || 'Kabir Anwar');
  const lImg = $('navLogoImg');
  if (lImg) {
    if (s.logoImage) { lImg.src = s.logoImage; lImg.style.display = 'block'; } else { lImg.style.display = 'none'; }
  }

  const calUrl = s.calendlyUrl || 'https://calendly.com';
  setHref('navCalendlyBtn', calUrl);
  setHref('aboutCalendlyBtn', calUrl);
  setHref('drawerCta', calUrl);

  setText('footerBio', s.footerBio || '');
  const FI = { phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', pin: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>' };
  const tile = (id, kind, label, v, href) => {
    const n = $(id); if (!n) return;
    n.hidden = !v; if (!v) return;
    n.innerHTML = `<a class="fc-tile" href="${esc(href)}"${kind === 'pin' ? ' target="_blank" rel="noopener"' : ''}><span class="fc-ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FI[kind]}</svg></span><span class="fc-txt"><small>${label}</small><b>${esc(v)}</b></span></a>`;
  };
  tile('footerPhone', 'phone', 'Phone', s.phone, 'tel:' + String(s.phone || '').replace(/[^\d+]/g, ''));
  tile('footerEmail', 'mail', 'Email', s.email, 'mailto:' + encodeURI(s.email || ''));
  tile('footerAddress', 'pin', 'Address', s.address, 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.address || ''));
  const fLogo = $('footerLogoImg');
  if (fLogo) { if (s.logoImage) { fLogo.src = s.logoImage; fLogo.style.display = 'block'; } else { fLogo.style.display = 'none'; } }
  setText('footerCopyright', s.copyright || '© 2026 KABIR. All rights reserved.');

  const h = data.hero || {};
  const heroSec = $('home');
  heroSec.style.backgroundImage = h.bgImage ? `url('${h.bgImage}')` : '';
  const headline = h.headline || "You're More Than a Brand.<br>You're a Movement.";
  $('heroHeadline').innerHTML = esc(headline).replace(/&lt;br\s*\/?&gt;/gi, '<br>').replace(/\n/g, '<br>');
  $('heroCtaText').innerText = h.ctaText || 'Request a Call';
  $('heroCtaBtn').href = h.ctaLink || '#services';
  $('heroSummary').innerText = h.summaryText || 'Helping you turn connections into opportunities through authentic branding.';
  const defs = [['200+', 'Successful Members'], ['6M+', 'Followers Generated'], ['3k+', 'Satisfied Clients'], ['500+', 'Branding Projects']];
  for (let i = 1; i <= 4; i++) {
    $('stat' + i + 'Num').innerText = h['stat' + i + 'Num'] || defs[i - 1][0];
    $('stat' + i + 'Label').innerText = h['stat' + i + 'Label'] || defs[i - 1][1];
  }

  renderPartners();
  renderExtras(data);

  const a = data.about || {};
  $('aboutTitle').innerText = a.title || 'Meet Kabir';
  $('aboutLead').innerText = a.leadText || '';
  $('aboutBio').innerText = a.bio || '';
  if (a.image) $('aboutImg').src = a.image;

  renderServices();
  renderReviews();
  applyAll();
  setupScrollAnimations();
}

/* ------------------------------ Partners (marquee / grid) ------------------------------ */
function renderPartners() {
  const list = currentSiteData.partners || [];
  const c = ((currentSiteData.design || {}).sections || {}).partners || {};
  const box = $('partnersGrid');
  const item = p => `<div class="partner-item">${p.logo
    ? `<span class="p-logo"><img src="${esc(p.logo)}" alt="" loading="lazy"></span>`
    : `<span class="p-logo p-letter">${esc((p.name || '?').trim().charAt(0).toUpperCase())}</span>`}<span class="p-name" data-el="partners.name">${esc(p.name)}</span></div>`;
  if (!list.length) { box.innerHTML = ''; return; }
  if (c.style === 'grid') {
    box.className = 'partners-cards reveal-scroll';
    if (c.cols) box.style.setProperty('--pt-cols', c.cols); else box.style.removeProperty('--pt-cols');
    box.innerHTML = list.map(item).join('');
    return;
  }
  box.style.removeProperty('--pt-cols');
  const reps = Math.max(1, Math.ceil(8 / list.length));
  const half = Array.from({ length: reps }, () => list.map(item).join('')).join('');
  const per = { slow: 7, fast: 3 }[c.speed] || 5;
  box.className = 'partners-marquee reveal-scroll';
  box.innerHTML = `<div class="mq-track" style="--mq-dur:${list.length * reps * per}s">${half}<div style="display:contents" aria-hidden="true">${half}</div></div>`;
}

function getServiceBookingUrl(srv) {
  if (srv && srv.bookingUrl && /^https?:\/\//i.test(srv.bookingUrl.trim())) {
    return srv.bookingUrl.trim();
  }
  const baseUrl = ((currentSiteData.settings || {}).calendlyUrl || '').trim();
  if (!baseUrl || baseUrl === '#') return '#about';
  if (srv && srv.title) {
    const sep = baseUrl.includes('?') ? '&' : '?';
    const q = encodeURIComponent(srv.title);
    return `${baseUrl}${sep}a1=${q}&utm_content=${q}`;
  }
  return baseUrl;
}

/* ------------------------------ Services (3 layouts) ------------------------------ */
function renderServices() {
  const d = currentSiteData.design || {};
  const layout = ['modal', 'hover', 'expand'].includes(d.servicesLayout) ? d.servicesLayout : 'modal';
  const list = currentSiteData.services || [];
  const box = $('servicesCardsContainer');
  box.className = `cards-grid layout-${layout}${d.servicesColumns ? ' fixed-cols' : ''}`;

  const cat = srv => `<div class="card-cat" data-el="service.category">${esc(srv.category || 'Strategic Program')}</div>`;
  const chips = srv => {
    const f = srv.features || [];
    if (!f.length) return '';
    return `<div class="svc-chips">${f.slice(0, 3).map(x => `<span class="svc-chip">${esc(x)}</span>`).join('')}${f.length > 3 ? `<span class="svc-chip">+${f.length - 3}</span>` : ''}</div>`;
  };
  const feats = srv => (srv.features || []).map(f => `<li>${esc(f)}</li>`).join('');

  box.innerHTML = list.map((srv, i) => {
    if (layout === 'hover') {
      return `
      <article class="service-card reveal-scroll" data-idx="${i}">
        <div class="svc-front">
          ${cat(srv)}
          <h3 data-el="service.title">${esc(srv.title)}</h3>
          <p data-el="service.desc">${escBr(srv.shortDesc)}</p>
          <span class="svc-more">${'<span data-text="serviceMoreHover">Hover for full scope</span>'} <span class="arrow">&rarr;</span></span>
        </div>
        <div class="card-hover-details">
          <div>
            <div class="card-cat">Included Scope</div>
            <p style="font-size:0.95rem;color:var(--text-main);line-height:1.6;">${escBr(srv.fullDetails)}</p>
            <ul class="hover-feat-list">${feats(srv)}</ul>
          </div>
          <a href="${esc(getServiceBookingUrl(srv))}" target="_blank" rel="noopener" class="btn-pill" style="justify-content:center;" data-text="serviceCta">Book Schedule for This Program &rarr;</a>
        </div>
      </article>`;
    }
    if (layout === 'expand') {
      return `
      <article class="service-card reveal-scroll" data-idx="${i}">
        <div class="svc-front">
          ${cat(srv)}
          <h3 data-el="service.title">${esc(srv.title)}</h3>
          <p data-el="service.desc">${escBr(srv.shortDesc)}</p>
          <button type="button" class="svc-more" aria-expanded="false"><span data-text="serviceMore">View details</span> <span class="arrow">&rarr;</span></button>
        </div>
        <div class="svc-expand"><div><div class="svc-expand-inner">
          <p>${escBr(srv.fullDetails)}</p>
          <ul class="hover-feat-list">${feats(srv)}</ul>
          <a href="${esc(getServiceBookingUrl(srv))}" target="_blank" rel="noopener" class="btn-pill" style="justify-content:center;" data-text="serviceCta">Book Schedule for This Program &rarr;</a>
        </div></div></div>
      </article>`;
    }
    return `
      <article class="service-card svc-click reveal-scroll" data-idx="${i}" tabindex="0" role="button" aria-haspopup="dialog">
        <div class="svc-front">
          ${cat(srv)}
          <h3 data-el="service.title">${esc(srv.title)}</h3>
          <p data-el="service.desc">${escBr(srv.shortDesc)}</p>
          ${chips(srv)}
          <span class="svc-more"><span data-text="serviceMore">View details</span> <span class="arrow">&rarr;</span></span>
        </div>
      </article>`;
  }).join('');
}

let svcModalHistoryPushed = false;
function openServiceModal(i) {
  const srv = (currentSiteData.services || [])[i];
  if (!srv) return;
  lastFocusEl = document.activeElement;
  $('svcModalCat').textContent = srv.category || 'Strategic Program';
  $('svcModalTitle').textContent = srv.title || '';
  $('svcModalDesc').innerHTML = escBr(srv.fullDetails || srv.shortDesc || '');
  $('svcModalFeatures').innerHTML = (srv.features || []).map(f => `<li>${esc(f)}</li>`).join('');
  const ctaBtn = $('svcModalCta');
  if (ctaBtn) {
    const bookUrl = getServiceBookingUrl(srv);
    ctaBtn.href = bookUrl;
    if (bookUrl.startsWith('#')) { ctaBtn.removeAttribute('target'); ctaBtn.removeAttribute('rel'); }
    else { ctaBtn.setAttribute('target', '_blank'); ctaBtn.setAttribute('rel', 'noopener'); }
  }
  const m = $('svcModal');
  m.classList.add('open');
  m.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const bodyEl = $('svcModalBody');
  if (bodyEl) bodyEl.scrollTop = 0;
  applyAll();
  if (!svcModalHistoryPushed && window.history && window.history.pushState) {
    window.history.pushState({ svcModal: true }, '');
    svcModalHistoryPushed = true;
  }
  m.querySelector('.svc-modal-close').focus({ preventScroll: true });
}
function closeServiceModal(fromPopState) {
  const m = $('svcModal');
  if (!m || !m.classList.contains('open')) return;
  m.classList.remove('open');
  m.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (svcModalHistoryPushed) {
    svcModalHistoryPushed = false;
    if (fromPopState !== true && window.history && window.history.state && window.history.state.svcModal) {
      window.history.back();
    }
  }
  if (lastFocusEl && lastFocusEl.focus) lastFocusEl.focus({ preventScroll: true });
}
window.addEventListener('popstate', () => {
  if ($('svcModal') && $('svcModal').classList.contains('open')) {
    closeServiceModal(true);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeServiceModal(); });

document.addEventListener('click', e => {
  const card = e.target.closest('#servicesCardsContainer .service-card');
  if (!card) return;
  const layout = ['modal', 'hover', 'expand'].includes((currentSiteData.design || {}).servicesLayout) ? currentSiteData.design.servicesLayout : 'modal';
  if (e.target.closest('a')) return;
  if (layout === 'modal') openServiceModal(Number(card.dataset.idx));
  else if (layout === 'hover' && window.matchMedia('(hover: none)').matches) openServiceModal(Number(card.dataset.idx));
  else if (layout === 'expand' && e.target.closest('.svc-front')) {
    const open = card.classList.toggle('open');
    const b = card.querySelector('.svc-more');
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.service-card.svc-click')) {
    e.preventDefault();
    openServiceModal(Number(e.target.dataset.idx));
  }
});

/* ------------------------------ Reviews (Category Tabs + Filtered View) ------------------------------ */
let activeFeedbackCategory = '';

function getAvailableFeedbackCategories(reviews) {
  const configured = Array.isArray(currentSiteData.feedbackCategories) ? currentSiteData.feedbackCategories : [];
  const set = [];
  const pushUnique = val => {
    const clean = String(val || '').trim() || 'Common';
    if (!set.some(x => x.toLowerCase() === clean.toLowerCase())) set.push(clean);
  };
  pushUnique('Common');
  configured.forEach(pushUnique);
  (reviews || []).forEach(r => pushUnique((r && r.category) || 'Common'));
  return set;
}

function renderReviews() {
  const d = currentSiteData.design || {};
  const layout = ['masonry', 'grid', 'slider'].includes((d.reviews || {}).layout) ? d.reviews.layout : 'masonry';
  const allReviews = Array.isArray(currentSiteData.reviews) ? currentSiteData.reviews : [];
  const cats = getAvailableFeedbackCategories(allReviews);

  if (!activeFeedbackCategory || !cats.some(c => c.toLowerCase() === activeFeedbackCategory.toLowerCase())) {
    activeFeedbackCategory = cats[0] || 'Common';
  }

  const grid = $('reviewsContainer');
  const wrap = grid ? grid.closest('.reviews-wrap') : null;
  if (!grid || !wrap) return;

  let filterBar = $('feedbackCategoryTabs');
  if (!filterBar) {
    filterBar = document.createElement('div');
    filterBar.id = 'feedbackCategoryTabs';
    filterBar.className = 'fb-cat-tabs';
    wrap.parentNode.insertBefore(filterBar, wrap);
  }

  filterBar.innerHTML = cats.map(c => {
    const count = allReviews.filter(r => ((r.category && String(r.category).trim()) || 'Common').toLowerCase() === c.toLowerCase()).length;
    const isActive = c.toLowerCase() === activeFeedbackCategory.toLowerCase();
    return `<button type="button" class="fb-cat-btn ${isActive ? 'active' : ''}" data-fb-cat="${esc(c)}"><span>${esc(c)}</span><span class="fb-cat-count">${count}</span></button>`;
  }).join('');

  filterBar.querySelectorAll('[data-fb-cat]').forEach(btn => {
    btn.onclick = () => {
      activeFeedbackCategory = btn.dataset.fbCat || 'Common';
      renderReviews();
      applyAll();
      setupScrollAnimations();
    };
  });

  const filtered = allReviews.filter(r => ((r.category && String(r.category).trim()) || 'Common').toLowerCase() === activeFeedbackCategory.toLowerCase());

  grid.className = `reviews-grid layout-${layout}`;
  wrap.classList.toggle('is-slider', layout === 'slider');

  if (!filtered.length) {
    grid.innerHTML = `<div class="fb-empty-state">No feedback added under <b>${esc(activeFeedbackCategory)}</b> yet.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(r => {
    const actualIdx = allReviews.findIndex(x => x === r || (x && r && String(x.id) === String(r.id) && x.comment === r.comment));
    return `
    <div class="review-card reveal-scroll active" data-rev-idx="${actualIdx >= 0 ? actualIdx : 0}">
      <div class="stars">${'★'.repeat(Math.max(0, Math.min(5, Number(r.rating) || 5)))}</div>
      <p class="rev-quote" data-el="review.quote">"${escBr(r.comment)}"</p>
      <div>
        <div class="rev-name" data-el="review.name">${esc(r.name)}</div>
        <div class="rev-role" data-el="review.role">${esc(r.role)}</div>
      </div>
    </div>`;
  }).join('');
}
function slideReviews(dir) {
  const g = $('reviewsContainer');
  const card = g.querySelector('.review-card');
  if (!card) return;
  g.scrollBy({ left: dir * (card.getBoundingClientRect().width + 24), behavior: 'smooth' });
}

/* ------------------------------ Animations ------------------------------ */
function setupScrollAnimations() {
  if (revealObserver) revealObserver.disconnect();
  const els = Array.from(document.querySelectorAll('.reveal-scroll'));
  els.forEach(el => {
    const parent = el.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(c => c.classList.contains('reveal-scroll'));
      const idx = siblings.indexOf(el);
      if (idx > 0 && siblings.length > 1) {
        el.style.setProperty('--stagger-delay', Math.min(idx, 6) * 75 + 'ms');
      } else {
        el.style.removeProperty('--stagger-delay');
      }
    }
  });
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  els.forEach(el => revealObserver.observe(el));
}

/* ------------------------------ Live preview bridge & direct-click editing ------------------------------ */
if (IS_PREVIEW) {
  document.addEventListener('click', e => {
    const target = e.target;
    if (!target) return;
    // Allow interactive category tab switching or card modal preview while also notifying parent studio
    const revCard = target.closest('.review-card[data-rev-idx]');
    const svcCard = target.closest('.service-card[data-idx]');
    const secEl = target.closest('[data-section]');
    const elNode = target.closest('[data-el]');

    let groupKey = '';
    if (target.closest('#siteHeader')) groupKey = 'nav';
    else if (revCard) groupKey = 'reviews';
    else if (svcCard) groupKey = 'services';
    else if (secEl && secEl.dataset.section) {
      const sk = secEl.dataset.section;
      groupKey = sk === 'home' ? 'hero' : ('sec-' + sk);
    }

    if (groupKey) {
      window.parent.postMessage({ type: 'bb-focus-group', group: groupKey }, location.origin);
    }

    // If user double-clicks or clicks an edit-badge/item in preview, offer direct content edit
    if (e.detail === 2) {
      e.preventDefault();
      e.stopPropagation();
      if (revCard) {
        window.parent.postMessage({ type: 'bb-edit-review', index: Number(revCard.dataset.revIdx) || 0 }, location.origin);
      } else if (svcCard) {
        window.parent.postMessage({ type: 'bb-edit-service', index: Number(svcCard.dataset.idx) || 0 }, location.origin);
      } else if (elNode) {
        const elKey = elNode.dataset.el || '';
        window.parent.postMessage({ type: 'bb-edit-text-el', el: elKey, currentText: elNode.textContent || '' }, location.origin);
      }
    }
  }, true);
}

window.addEventListener('message', e => {
  if (e.origin !== location.origin) return;
  const m = e.data || {};
  if (m.type === 'bb-design') {
    currentSiteData.design = m.design || {};
    renderPartners();
    renderServices();
    renderReviews();
    applyAll();
    setupScrollAnimations();
  } else if (m.type === 'bb-refresh') {
    loadSite();
  } else if (m.type === 'bb-scroll') {
    const t = $(m.id);
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

window.addEventListener('DOMContentLoaded', loadSite);


/* ------------------------------ Premium polish (v6) ------------------------------ */
(function () {
  const hdr = $('siteHeader'), bar = $('scrollProgress');
  const onScroll = () => {
    const y = window.scrollY || 0, h = document.documentElement.scrollHeight - innerHeight;
    if (hdr) hdr.classList.toggle('is-scrolled', y > 24);
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // active section link
  if ('IntersectionObserver' in window) {
    const links = [...document.querySelectorAll('.nav-menu .nav-link[data-nav]')];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('is-active', a.dataset.nav === e.target.dataset.section));
      links.forEach(a => a.dataset.nav === e.target.dataset.section ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }), { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[data-section]').forEach(sec => io.observe(sec));
  }
  // spotlight on service cards (mouse only)
  if (matchMedia('(hover:hover) and (prefers-reduced-motion: no-preference)').matches) {
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.service-card'); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }
})();

/* admin Design Studio: preview day/night switch (preview only, never saved) */
window.addEventListener('message', e => {
  if (!IS_PREVIEW || e.origin !== location.origin) return;
  const m = e.data || {};
  if (m.type === 'bb-theme' && (m.theme === 'light' || m.theme === 'dark')) { document.documentElement.setAttribute('data-theme', m.theme); updateThemeIcon(m.theme); }
});


/* ------------------------------ How it works / FAQ / Final CTA ------------------------------ */
function renderExtras(d) {
  const proc = Array.isArray(d.process) ? d.process : [], faqs = Array.isArray(d.faqs) ? d.faqs : [], cta = d.finalCta || {}, s = d.settings || {};
  const ps = $('process'), fs = $('faq'), cs = $('finalCta');
  if (ps) {
    ps.hidden = !proc.length;
    $('processSteps').innerHTML = proc.map((p, i) => `<li class="process-step"><span class="step-num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(p.title)}</h3><p>${escBr(p.text)}</p></li>`).join('');
  }
  if (fs) {
    fs.hidden = !faqs.length;
    $('faqList').innerHTML = faqs.map(f => `<details class="faq-item"><summary>${esc(f.q)}<span class="faq-chev" aria-hidden="true"></span></summary><div class="faq-a">${escBr(f.a)}</div></details>`).join('');
    let ld = $('faqLd');
    if (!faqs.length) { if (ld) ld.remove(); }
    else {
      if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'faqLd'; document.head.appendChild(ld); }
      ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }).replace(/</g, '\\u003c');
    }
  }
  if (cs) {
    cs.hidden = !cta.title;
    if (cta.title) {
      $('ctaTitle').textContent = cta.title; $('ctaText').textContent = cta.text || '';
      const b = $('ctaBtn'); b.textContent = cta.buttonText || 'Book a Consultation'; b.href = cta.buttonUrl || s.calendlyUrl || '#';
    }
  }
}


/* ------------------------------ smooth menu scrolling + back-to-top ------------------------------ */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), hdr = $('siteHeader');
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let raf = 0;
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => cancelAnimationFrame(raf), { passive: true }));
  function scrollToY(y) {
    cancelAnimationFrame(raf);
    const start = window.scrollY, dist = y - start;
    if (reduce.matches || Math.abs(dist) < 3) { window.scrollTo(0, y); return; }
    const dur = Math.min(1100, Math.max(550, Math.abs(dist) * 0.5)); let t0 = null;
    const step = ts => { if (t0 === null) t0 = ts; const p = Math.min(1, (ts - t0) / dur); window.scrollTo(0, start + dist * ease(p)); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  const offset = () => (hdr && getComputedStyle(hdr).position === 'fixed' ? hdr.offsetHeight : 0) + 8;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    if (!/^[A-Za-z][\w-]*$/.test(id)) return;
    const el = document.getElementById(id); if (!el || el.hidden) return;
    e.preventDefault();
    scrollToY(el.getBoundingClientRect().top + window.scrollY - offset());
    try { history.replaceState(null, '', '#' + id); } catch (x) {}
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
  });

  // small back-to-top arrow: appears after scrolling down, stays out of the way while reading downwards
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'back-to-top'; btn.id = 'backToTop';
  btn.setAttribute('aria-label', 'Back to the menu'); btn.title = 'Back to menu';
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(btn);
  btn.addEventListener('click', () => scrollToY(0));
  let lastY = window.scrollY, idle = 0;
  const show = on => btn.classList.toggle('show', on);
  addEventListener('scroll', () => {
    const y = window.scrollY, dy = y - lastY; lastY = y; clearTimeout(idle);
    if (y < 800) return show(false);
    if (dy < -4) show(true);                       // scrolling up: clearly heading back
    else if (dy > 4) show(false);                  // reading downwards: stay hidden
    idle = setTimeout(() => show(window.scrollY > 800), 1400); // stopped: offer it quietly
  }, { passive: true });
})();
