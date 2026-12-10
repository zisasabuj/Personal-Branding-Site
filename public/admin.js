'use strict';
/* =====================================================================
   Admin Console — content managers + Design Studio (live preview)
   ===================================================================== */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o == null ? {} : o));

const ICONS = {
  home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1.2"/><circle cx="17.5" cy="10.5" r="1.2"/><circle cx="8.5" cy="7.5" r="1.2"/><circle cx="6.5" cy="12.5" r="1.2"/><path d="M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3a4.9 4.9 0 0 0 4.7-5C22 6 17.5 2 12 2z"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.7-4 3-9 3s-9-1.3-9-3M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  up: '<path d="M18 15l-6-6-6 6"/>', down: '<path d="M6 9l6 6 6-6"/>', left: '<path d="M15 18l-6-6 6-6"/>', right: '<path d="M9 18l6-6-6-6"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  chev: '<path d="M9 18l6-6-6-6"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  tablet: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18h.01"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>',
  undo: '<path d="M3 7v6h6M3 13a9 9 0 1 0 3-7"/>',
  layers: '<path d="M12 2l10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  type2: '<path d="M4 20h16M6 16l6-12 6 12M8.5 11h7"/>',
  mouse: '<path d="M4 4l7 17 2.5-7.5L21 11z"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24">${ICONS[n] || ''}</svg>`;

/* ------------------------------ state ------------------------------ */
const S = {
  data: {}, design: {}, saved: '{}', stats: null, route: 'overview',
  imgs: {}, previewDevice: 'desktop'
};
const token = () => sessionStorage.getItem('adToken') || '';
const isDirty = () => JSON.stringify(S.design) !== S.saved;

/* ------------------------------ api / ui helpers ------------------------------ */
async function api(method, url, body, raw) {
  const res = await fetch(url, {
    method,
    headers: Object.assign({ Authorization: 'Bearer ' + token() }, body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store'
  });
  if (res.status === 401 && url !== '/api/admin/login') { doLogout(true); throw new Error('Session expired. Please sign in again.'); }
  if (raw && res.ok) return res;
  let json = null;
  try { json = await res.json(); } catch (e) { /* no body */ }
  if (!res.ok) throw new Error((json && json.error) || 'Request failed (' + res.status + ')');
  return json;
}
function toast(msg, type) {
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'err' ? ' err' : '');
  t.innerHTML = ic(type === 'err' ? 'alert' : 'check') + '<div>' + esc(msg) + '</div>';
  $('#toasts').appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, type === 'err' ? 6000 : 3200);
}
// run an async action on a button with feedback
async function act(btn, fn, okMsg) {
  if (btn) btn.disabled = true;
  try { const r = await fn(); if (okMsg) toast(okMsg); return r; }
  catch (e) { toast(e.message || 'Something went wrong', 'err'); return undefined; }
  finally { if (btn) btn.disabled = false; }
}
function modal(o) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${o.size || ''}" role="dialog" aria-modal="true" aria-label="${esc(o.title)}">
    <header><h3>${esc(o.title)}</h3><button class="icon-btn" data-x aria-label="Close">${ic('plus').replace('<svg', '<svg style="transform:rotate(45deg)"')}</button></header>
    <div class="mb">${o.body}</div>
    <footer>${o.noCancel ? '' : '<button class="btn" data-x>Cancel</button>'}<button class="btn ${o.danger ? 'danger' : 'primary'}" data-ok>${esc(o.okText || 'Save')}</button></footer></div>`;
  document.body.appendChild(wrap);
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('mousedown', e => { if (e.target === wrap) close(); });
  $$('[data-x]', wrap).forEach(b => b.onclick = close);
  const ok = $('[data-ok]', wrap);
  ok.onclick = async () => {
    ok.disabled = true;
    try { const r = o.onOk ? await o.onOk(wrap) : true; if (r !== false) close(); }
    catch (e) { toast(e.message || 'Error', 'err'); }
    finally { ok.disabled = false; }
  };
  if (o.onOpen) o.onOpen(wrap);
  const first = $('input:not([type=file]),textarea,select', wrap); if (first && !o.noFocus) first.focus();
  return { close, el: wrap };
}
const confirmBox = (msg, okText, danger) => new Promise(res => {
  let done = false;
  const m = modal({ title: 'Please confirm', size: 'sm', body: `<p style="color:var(--muted)">${esc(msg)}</p>`, okText: okText || 'Confirm', danger: danger !== false, noFocus: true,
    onOk: () => { done = true; res(true); } });
  const obs = new MutationObserver(() => { if (!document.body.contains(m.el)) { obs.disconnect(); if (!done) res(false); } });
  obs.observe(document.body, { childList: true });
});

/* ------------------------------ images ------------------------------ */
function compressImage(dataUrl, file, maxDim) {
  return new Promise(resolve => {
    if (file.type === 'image/svg+xml' || file.type === 'image/gif') return resolve(dataUrl);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        let out = c.toDataURL('image/webp', 0.85);
        if (out.indexOf('data:image/webp') !== 0) out = file.type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.85);
        if (scale === 1 && out.length >= dataUrl.length) out = dataUrl;
        resolve(out);
      } catch (e) { resolve(dataUrl); }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
function readImage(file, maxDim) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error('Please choose an image file.'));
    if (file.size > 25 * 1024 * 1024) return reject(new Error('Image is too large (max 25 MB).'));
    const r = new FileReader();
    r.onerror = () => reject(new Error('Could not read the file.'));
    r.onload = async () => resolve(await compressImage(r.result, file, maxDim));
    r.readAsDataURL(file);
  });
}
function dropHtml(id, label, current, hint, removable) {
  return `<div class="field"><label>${esc(label)}${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</label>
    <div class="drop" data-drop="${id}" tabindex="0" role="button" aria-label="Upload ${esc(label)}">
      <div class="thumb">${current ? `<img src="${esc(current)}" alt="">` : ic('image')}</div>
      <div class="meta"><b>${current ? 'Click or drop to replace' : 'Click or drop an image'}</b><span>PNG, JPG, WebP, SVG — auto-optimised</span></div>
      ${removable && current ? `<button type="button" class="btn sm danger" data-drop-clear="${id}">Remove</button>` : ''}
      <input type="file" accept="image/*"></div></div>`;
}
// wire all drop zones inside root; onPick(id, dataUrl|'' )
function bindDrops(root, maxDims, onPick) {
  $$('[data-drop]', root).forEach(z => {
    const id = z.dataset.drop, inp = $('input[type=file]', z);
    const pick = async f => {
      try {
        const url = await readImage(f, (maxDims && maxDims[id]) || 1600);
        const th = $('.thumb', z); th.innerHTML = `<img src="${url}" alt="">`;
        $('.meta b', z).textContent = 'Image ready — remember to save';
        onPick(id, url);
      } catch (e) { toast(e.message, 'err'); }
    };
    z.addEventListener('click', e => { if (e.target.closest('[data-drop-clear]')) return; inp.click(); });
    z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } });
    inp.addEventListener('click', e => e.stopPropagation());
    inp.addEventListener('change', () => { if (inp.files[0]) pick(inp.files[0]); inp.value = ''; });
    ['dragenter', 'dragover'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => z.addEventListener(ev, e => { e.preventDefault(); z.classList.remove('over'); }));
    z.addEventListener('drop', e => { if (e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]); });
    const clr = $('[data-drop-clear]', z);
    if (clr) clr.addEventListener('click', e => { e.stopPropagation(); onPick(id, ''); });
  });
}
const IMG_MAX = { heroBg: 1920, aboutImg: 1200, logo: 500, partnerLogo: 500, secBg: 1920 };

/* ------------------------------ data ------------------------------ */
async function loadData() {
  const res = await fetch('/api/site-data', { cache: 'no-store' });
  S.data = await res.json();
  S.design = clone(S.data.design);
  S.saved = JSON.stringify(S.design);
  S.stats = await api('GET', '/api/admin/stats').catch(() => null);
}
const D = () => S.data || {};
const nameOf = () => (D().settings && D().settings.siteName) || 'Your Site';

/* ------------------------------ shell / router ------------------------------ */
const ROUTES = [
  { g: '', id: 'overview', t: 'Overview', i: 'home' },
  { g: 'Content', id: 'hero', t: 'Hero & Stats', i: 'layout' },
  { id: 'about', t: 'About', i: 'user' },
  { id: 'services', t: 'Services', i: 'briefcase' },
  { id: 'reviews', t: 'Client Reviews', i: 'message' },
  { id: 'partners', t: 'Partners', i: 'award' },
  { g: 'Design', id: 'studio', t: 'Design Studio', i: 'palette' },
  { g: 'Settings', id: 'brand', t: 'Brand & Contact', i: 'sliders' },
  { id: 'security', t: 'Security', i: 'lock' },
  { g: 'System', id: 'backup', t: 'Backup & Restore', i: 'database' }
];
function renderNav() {
  let h = '';
  ROUTES.forEach(r => {
    if (r.g) h += `<h6>${r.g}</h6>`;
    h += `<a data-route="${r.id}" class="${S.route === r.id ? 'on' : ''}" tabindex="0">${ic(r.i)}<span>${r.t}</span>${r.id === 'studio' && isDirty() ? '<i class="dot" title="Unsaved changes"></i>' : ''}</a>`;
  });
  $('#nav').innerHTML = h;
}
function go(id) { if (location.hash !== '#/' + id) location.hash = '#/' + id; else route(); }
function route() {
  const id = (location.hash.replace('#/', '') || 'overview');
  const r = ROUTES.find(x => x.id === id) || ROUTES[0];
  S.route = r.id;
  $('#sidebar').classList.remove('open'); const sc = $('.scrim'); if (sc) sc.remove();
  $('#pageTitle').textContent = r.t;
  $('#crumb').textContent = r.g || 'Dashboard';
  $('#topActions').innerHTML = '';
  renderNav();
  const v = $('#view');
  v.className = 'view' + (r.id === 'studio' ? ' wide' : '');
  v.innerHTML = '';
  (VIEWS[r.id] || VIEWS.overview)(v);
  window.scrollTo(0, 0);
}
function initApp() {
  $('#loginScreen').hidden = true; $('#appShell').hidden = false;
  $('#sbName').textContent = nameOf();
  $('#viewSite').innerHTML = ic('external') + ' View website';
  $('#logoutBtn').innerHTML = ic('logout') + ' Sign out';
  route();
}
function doLogout(expired) {
  if (!expired && isDirty() && !confirm('You have unsaved Design Studio changes. Sign out anyway?')) return;
  sessionStorage.removeItem('adToken');
  if (expired) sessionStorage.setItem('adExpired', '1');
  location.reload();
}

/* ------------------------------ login ------------------------------ */
function bindLogin() {
  const form = $('#loginForm'), err = $('#loginErr');
  if (sessionStorage.getItem('adExpired')) { err.textContent = 'Your session expired. Please sign in again.'; sessionStorage.removeItem('adExpired'); }
  $('#togglePw').onclick = () => { const p = $('#adPass'); p.type = p.type === 'password' ? 'text' : 'password'; };
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    const btn = $('#loginBtn'); btn.disabled = true; btn.textContent = 'Signing in…';
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: $('#adUser').value.trim(), password: $('#adPass').value }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Sign-in failed');
      sessionStorage.setItem('adToken', j.token);
      await boot();
    } catch (ex) {
      err.textContent = ex.message; form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    } finally { btn.disabled = false; btn.textContent = 'Sign in'; }
  });
}
async function boot() { await loadData(); initApp(); }

/* ------------------------------ overview ------------------------------ */
const VIEWS = {};
VIEWS.overview = v => {
  const st = S.stats || { counts: {}, sizeBytes: 0, maxBytes: 15728640 };
  const pct = Math.min(100, Math.round((st.sizeBytes / st.maxBytes) * 100));
  const mb = n => (n / 1048576).toFixed(2);
  const design = S.design || {};
  const tips = [];
  if (st.defaultPassword) tips.push(['alert', 'You are still using the default admin password. Change it now in Security — the default is visible in the public source code.', 'security', 'Change password']);
  if ((design.nav || {}).showAdminLink === true) tips.push(['info', 'The public menu shows an "Admin" link to every visitor. You can hide it in Design Studio → Navigation.', 'studio', 'Open Studio']);
  if (pct >= 70) tips.push(['alert', `Stored content is using ${pct}% of the ${mb(st.maxBytes)} MB limit. Use smaller images or remove unused ones.`]);
  v.innerHTML = `
    <div class="page-intro"><h2>Welcome back 👋</h2><p>Everything for <b>${esc(nameOf())}</b> in one place.</p></div>
    <div class="stat-grid">
      <div class="stat"><div class="n">${st.counts.services ?? '–'}</div><div class="l">Services</div></div>
      <div class="stat"><div class="n">${st.counts.reviews ?? '–'}</div><div class="l">Client reviews</div></div>
      <div class="stat"><div class="n">${st.counts.partners ?? '–'}</div><div class="l">Partner logos</div></div>
      <div class="stat"><div class="n">${pct}%</div><div class="l">Storage used (${mb(st.sizeBytes)} / ${mb(st.maxBytes)} MB)</div></div>
    </div>
    <div class="card"><div class="card-head"><div><h3>Quick actions</h3><p>Jump straight to what you need.</p></div></div>
      <div class="quick">
        <a data-go="studio"><span class="ic">${ic('palette')}</span><div><b>Design Studio</b><span>Colors, fonts, layout — live</span></div></a>
        <a data-go="hero"><span class="ic">${ic('layout')}</span><div><b>Edit hero</b><span>Headline, stats, background</span></div></a>
        <a data-go="services"><span class="ic">${ic('briefcase')}</span><div><b>Manage services</b><span>Add, edit, reorder</span></div></a>
        <a data-go="reviews"><span class="ic">${ic('message')}</span><div><b>Client reviews</b><span>Testimonials & ratings</span></div></a>
        <a data-go="backup"><span class="ic">${ic('database')}</span><div><b>Backup</b><span>Download or restore</span></div></a>
      </div></div>
    <div class="card"><div class="card-head"><div><h3>Storage</h3><p>All content and images live in one cloud document (${esc(st.storage || 'database')}).</p></div></div>
      <div class="meter ${pct >= 70 ? 'warn' : ''}"><i style="width:${pct}%"></i></div></div>
    <div class="card"><div class="card-head"><div><h3>Health check</h3></div></div>
      ${tips.length ? tips.map(t => `<div class="tip">${ic(t[0])}<div style="flex:1">${esc(t[1])}</div>${t[2] ? `<button class="btn sm" data-go="${t[2]}">${t[3]}</button>` : ''}</div>`).join('') : `<div class="tip ok">${ic('check')}<div>Everything looks good. Your content is backed up automatically before every save.</div></div>`}
    </div>`;
  $$('[data-go]', v).forEach(a => a.onclick = () => go(a.dataset.go));
};

/* ------------------------------ shared form helpers ------------------------------ */
const fld = (id, label, val, o) => {
  o = o || {};
  const hint = o.hint ? `<span class="hint">${esc(o.hint)}</span>` : '';
  const ctl = o.area
    ? `<textarea class="inp" id="${id}" rows="${o.rows || 4}" placeholder="${esc(o.ph || '')}">${esc(val)}</textarea>`
    : `<input class="inp" id="${id}" type="${o.type || 'text'}" value="${esc(val)}" placeholder="${esc(o.ph || '')}" ${o.max ? `maxlength="${o.max}"` : ''} autocomplete="off">`;
  return `<div class="field"><label for="${id}">${esc(label)}${hint}</label>${ctl}</div>`;
};
const val = id => ($('#' + id) ? $('#' + id).value.trim() : '');
const intro = (t, p) => `<div class="page-intro"><h2>${t}</h2><p>${p}</p></div>`;
async function refreshData() {
  const dirty = isDirty(), keep = S.design;
  const res = await fetch('/api/site-data', { cache: 'no-store' });
  S.data = await res.json();
  S.saved = JSON.stringify(clone(S.data.design));
  S.design = dirty ? keep : clone(S.data.design);
  S.stats = await api('GET', '/api/admin/stats').catch(() => S.stats);
  $('#sbName').textContent = nameOf();
}
function bindChips(root, id, initial) {
  let items = (initial || []).slice();
  const box = $('#' + id, root), input = $('input', box);
  const draw = () => { $$('.chip', box).forEach(c => c.remove()); items.forEach((t, i) => { const c = document.createElement('span'); c.className = 'chip'; c.innerHTML = `${esc(t)}<button type="button" aria-label="Remove">&times;</button>`; $('button', c).onclick = () => { items.splice(i, 1); draw(); }; box.insertBefore(c, input); }); };
  const add = () => { const t = input.value.replace(/,/g, ' ').trim(); if (t) { items.push(t); input.value = ''; draw(); } };
  input.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } else if (e.key === 'Backspace' && !input.value && items.length) { items.pop(); draw(); } });
  input.addEventListener('blur', add);
  box.addEventListener('click', () => input.focus());
  draw();
  return () => { add(); return items.slice(); };
}
const chipsBox = (id, label, hint) => `<div class="field"><label>${esc(label)}<span class="hint">${esc(hint || '')}</span></label><div class="chips-input" id="${id}"><input placeholder="Type and press Enter…"></div></div>`;
async function reorder(col, idx, dir) {
  const list = (D()[col] || []).map(x => x.id), j = idx + dir;
  if (j < 0 || j >= list.length) return;
  [list[idx], list[j]] = [list[j], list[idx]];
  await api('PUT', '/api/admin/reorder/' + col, { ids: list });
  await refreshData(); route();
}

/* ------------------------------ hero ------------------------------ */
VIEWS.hero = v => {
  const h = D().hero || {};
  S.imgs = {};
  const stats = [1, 2, 3, 4].map(i => `<div class="card" style="padding:1rem;background:var(--panel2)"><div class="lbl" style="margin-bottom:.6rem">Stat ${i}</div><div class="stack">${fld('hs' + i + 'n', 'Number', h['stat' + i + 'Num'], { max: 14 })}${fld('hs' + i + 'l', 'Label', h['stat' + i + 'Label'], { max: 60 })}</div></div>`).join('');
  v.innerHTML = intro('Hero & Stats', 'The first screen visitors see. Tip: an empty field keeps its previous value.') + `
    <div class="card"><div class="card-head"><div><h3>Headline & call-to-action</h3></div></div><div class="stack">
      ${fld('hHead', 'Headline', h.headline, { area: 1, rows: 3, hint: 'Enter = new line' })}
      ${fld('hSum', 'Summary text', h.summaryText, { area: 1, rows: 2 })}
      <div class="grid2">${fld('hCta', 'Button text', h.ctaText)}${fld('hLink', 'Button link', h.ctaLink, { ph: '#services or https://…' })}</div></div></div>
    <div class="card"><div class="card-head"><div><h3>Achievement stats</h3><p>Four highlights shown at the bottom of the first screen. Icons can be changed in Design Studio → Hero.</p></div></div><div class="grid2">${stats}</div></div>
    <div class="card"><div class="card-head"><div><h3>Background image</h3></div></div>${dropHtml('heroBg', 'Hero background', h.bgImage, 'Wide photo works best')}</div>
    <div class="savebar"><button class="btn primary" id="saveHero">${ic('check')} Save hero</button></div>`;
  bindDrops(v, IMG_MAX, (id, url) => { S.imgs[id] = url; });
  $('#saveHero').onclick = e => act(e.currentTarget, async () => {
    const b = { headline: $('#hHead').value, summaryText: val('hSum'), ctaText: val('hCta'), ctaLink: val('hLink') };
    [1, 2, 3, 4].forEach(i => { b['stat' + i + 'Num'] = val('hs' + i + 'n'); b['stat' + i + 'Label'] = val('hs' + i + 'l'); });
    if (S.imgs.heroBg) b.bgImageBase64 = S.imgs.heroBg;
    await api('PUT', '/api/admin/hero', b); S.imgs = {}; await refreshData();
  }, 'Hero saved');
};

/* ------------------------------ about ------------------------------ */
VIEWS.about = v => {
  const a = D().about || {};
  S.imgs = {};
  v.innerHTML = intro('About', 'Tell your story and show your portrait.') + `
    <div class="card"><div class="stack">${fld('aTitle', 'Section title', a.title)}${fld('aLead', 'Lead text', a.leadText, { area: 1, rows: 2, hint: 'Short, bold intro line' })}${fld('aBio', 'Detailed bio', a.bio, { area: 1, rows: 8 })}</div></div>
    <div class="card">${dropHtml('aboutImg', 'Portrait photo', a.image, 'Portrait orientation works best')}</div>
    <div class="savebar"><button class="btn primary" id="saveAbout">${ic('check')} Save about</button></div>`;
  bindDrops(v, IMG_MAX, (id, url) => { S.imgs[id] = url; });
  $('#saveAbout').onclick = e => act(e.currentTarget, async () => {
    const b = { title: val('aTitle'), leadText: val('aLead'), bio: $('#aBio').value };
    if (S.imgs.aboutImg) b.imageBase64 = S.imgs.aboutImg;
    await api('PUT', '/api/admin/about', b); S.imgs = {}; await refreshData();
  }, 'About section saved');
};

/* ------------------------------ services ------------------------------ */
function serviceModal(srv, idx) {
  const edit = !!srv; srv = srv || {};
  let getFeatures;
  modal({
    title: edit ? 'Edit service' : 'Add service', okText: edit ? 'Save changes' : 'Add service',
    body: `<div class="stack">${fld('sTitle', 'Title', srv.title, { ph: 'e.g. 1:1 Brand Strategy' })}${fld('sCat', 'Category label', srv.category, { ph: 'Strategic Program' })}${fld('sBookUrl', 'Direct Calendly / booking link for this service (optional)', srv.bookingUrl, { type: 'url', ph: 'https://calendly.com/your-link/service-name', hint: 'Leave empty to use main Calendly link with this service name auto-attached' })}${fld('sShort', 'Short description', srv.shortDesc, { area: 1, rows: 2, hint: 'Shown on the card' })}${fld('sFull', 'Full details', srv.fullDetails, { area: 1, rows: 5, hint: 'Shown in the details popup' })}${chipsBox('sFeat', 'Key features', 'Enter after each one')}</div>`,
    onOpen: w => { getFeatures = bindChips(w, 'sFeat', srv.features); },
    onOk: async () => {
      const b = { title: val('sTitle'), category: val('sCat'), bookingUrl: val('sBookUrl'), shortDesc: val('sShort'), fullDetails: $('#sFull').value, features: getFeatures().join(',') };
      if (!b.title) throw new Error('Please enter a title.');
      if (edit) await api('PUT', '/api/admin/services/' + srv.id, b); else await api('POST', '/api/admin/services', b);
      await refreshData(); route(); toast(edit ? 'Service updated' : 'Service added');
    }
  });
}
VIEWS.services = v => {
  const list = D().services || [];
  $('#topActions').innerHTML = `<button class="btn primary" id="addSvc">${ic('plus')} Add service</button>`;
  $('#addSvc').onclick = () => serviceModal();
  v.innerHTML = intro('Services', 'Programs shown in the "Personal Branding Services" section. Use the arrows to reorder.') +
    (list.length ? `<div class="items">${list.map((s, i) => `<div class="item"><div class="body" data-edit="${i}" style="cursor:pointer" title="Click to edit this service"><span class="tag">${esc(s.category || 'Strategic Program')}</span><b>${esc(s.title)}</b><span>${esc(s.shortDesc)}</span></div>
      <div class="acts"><button class="icon-btn" data-mv="${i}" data-d="-1" aria-label="Move up" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ic('up')}</button><button class="icon-btn" data-mv="${i}" data-d="1" aria-label="Move down" ${i === list.length - 1 ? 'disabled style="opacity:.3"' : ''}>${ic('down')}</button>
      <button class="icon-btn" data-edit="${i}" aria-label="Edit">${ic('edit')}</button><button class="icon-btn bad" data-del="${i}" aria-label="Delete">${ic('trash')}</button></div></div>`).join('')}</div>`
      : `<div class="empty"><b>No services yet</b>Add your first program to show it on the website.</div>`);
  $$('[data-mv]', v).forEach(b => b.onclick = () => act(null, () => reorder('services', +b.dataset.mv, +b.dataset.d)));
  $$('[data-edit]', v).forEach(b => b.onclick = () => serviceModal(list[+b.dataset.edit]));
  $$('[data-del]', v).forEach(b => b.onclick = async () => {
    const s = list[+b.dataset.del];
    if (await confirmBox(`Delete "${s.title}"? A snapshot is saved automatically so you can restore it from Backup.`, 'Delete')) await act(null, async () => { await api('DELETE', '/api/admin/services/' + s.id); await refreshData(); route(); }, 'Service deleted');
  });
};

/* ------------------------------ reviews & categories ------------------------------ */
function getFeedbackCategories() {
  const cats = Array.isArray(D().feedbackCategories) ? D().feedbackCategories.slice() : [];
  if (!cats.some(c => String(c).toLowerCase() === 'common')) cats.unshift('Common');
  return cats;
}

function catModal(existingName, idx) {
  const isEdit = existingName !== undefined && existingName !== null;
  modal({
    title: isEdit ? 'Edit feedback category' : 'Add feedback category',
    okText: isEdit ? 'Save category' : 'Add category',
    body: `<div class="stack">${fld('fcName', 'Category name', existingName || '', { ph: 'e.g. Lean Six Sigma, Seerah Program, Common' })}<p class="hint">If no category is chosen while adding feedback, it automatically goes under "Common".</p></div>`,
    onOk: async () => {
      const name = val('fcName');
      if (!name) throw new Error('Please enter a category name.');
      if (isEdit) await api('PUT', '/api/admin/feedback-categories/' + idx, { name });
      else await api('POST', '/api/admin/feedback-categories', { name });
      await refreshData();
      route();
      toast(isEdit ? 'Category updated' : 'Category added');
    }
  });
}

function reviewModal(r) {
  const edit = !!r; r = r || {};
  let rating = Number(r.rating) || 5;
  const cats = getFeedbackCategories();
  const selCat = (r.category && String(r.category).trim()) || 'Common';
  const catOptions = cats.map(c => `<option value="${esc(c)}" ${String(c) === selCat ? 'selected' : ''}>${esc(c)}</option>`).join('');
  const stars = () => [1, 2, 3, 4, 5].map(i => `<button type="button" data-star="${i}" class="${i <= rating ? 'on' : ''}" aria-label="${i} star">★</button>`).join('');
  modal({
    title: edit ? 'Edit feedback' : 'Add feedback', okText: edit ? 'Save changes' : 'Add feedback',
    body: `<div class="stack">
      <div class="grid2">${fld('rName', 'Client name', r.name)}${fld('rRole', 'Role / company', r.role)}</div>
      <div class="grid2">
        <div class="field"><label for="rCat">Feedback category <span class="hint">Default: Common</span></label><select class="inp" id="rCat">${catOptions}</select></div>
        <div class="field"><label>Rating</label><div class="star-pick" id="rStars">${stars()}</div></div>
      </div>
      ${fld('rText', 'Feedback / testimonial', r.comment, { area: 1, rows: 5 })}
    </div>`,
    onOpen: w => { const box = $('#rStars', w); box.onclick = e => { const b = e.target.closest('[data-star]'); if (!b) return; rating = +b.dataset.star; box.innerHTML = stars(); }; },
    onOk: async () => {
      const catVal = ($('#rCat') ? $('#rCat').value.trim() : '') || 'Common';
      const b = { name: val('rName'), role: val('rRole'), category: catVal, rating, comment: $('#rText').value.trim() };
      if (!b.name) throw new Error('Please enter the client name.');
      if (edit) await api('PUT', '/api/admin/reviews/' + r.id, b); else await api('POST', '/api/admin/reviews', b);
      await refreshData(); route(); toast(edit ? 'Feedback updated' : 'Feedback added');
    }
  });
}

VIEWS.reviews = v => {
  const list = D().reviews || [];
  const cats = getFeedbackCategories();
  $('#topActions').innerHTML = `<div style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn" id="addFc">${ic('plus')} Add category</button><button class="btn primary" id="addRv">${ic('plus')} Add feedback</button></div>`;
  $('#addFc').onclick = () => catModal();
  $('#addRv').onclick = () => reviewModal();
  v.innerHTML = intro('Client Feedback & Categories', 'Organise client feedback by service/program category so visitors can filter by their specific service.') +
    `<div class="card" style="margin-bottom:1.2rem"><div class="card-head"><div><h3>Feedback Categories</h3><p>Add, edit, or remove categories. Uncategorised items fall under "Common".</p></div></div>
      <div style="display:flex;flex-wrap:wrap;gap:.55rem;padding:0 1.2rem 1.2rem">${cats.map((c, idx) => {
        const isCommon = String(c).toLowerCase() === 'common';
        return `<span class="chip" style="padding:.42rem .75rem;font-size:.84rem;gap:.45rem">
          <b>${esc(c)}</b>
          <button type="button" class="icon-btn" style="width:24px;height:24px" data-edit-cat="${idx}" title="Edit category">${ic('edit')}</button>
          ${!isCommon ? `<button type="button" class="icon-btn bad" style="width:24px;height:24px" data-del-cat="${idx}" title="Delete category">${ic('trash')}</button>` : ''}
        </span>`;
      }).join('')}</div>
    </div>` +
    (list.length ? `<div class="items">${list.map((r, i) => `<div class="item"><div class="body" data-edit="${i}" style="cursor:pointer" title="Click to edit this feedback"><span class="tag" style="margin-bottom:.35rem">${esc(r.category || 'Common')}</span> <span class="stars-sm">${'★'.repeat(Math.max(0, Math.min(5, Number(r.rating) || 5)))}</span><b>${esc(r.name)} <span style="font-weight:400;color:var(--dim)">· ${esc(r.role)}</span></b><span>${esc(r.comment)}</span></div>
      <div class="acts"><button class="icon-btn" data-mv="${i}" data-d="-1" aria-label="Move up" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ic('up')}</button><button class="icon-btn" data-mv="${i}" data-d="1" aria-label="Move down" ${i === list.length - 1 ? 'disabled style="opacity:.3"' : ''}>${ic('down')}</button>
      <button class="icon-btn" data-edit="${i}" aria-label="Edit">${ic('edit')}</button><button class="icon-btn bad" data-del="${i}" aria-label="Delete">${ic('trash')}</button></div></div>`).join('')}</div>`
      : `<div class="empty"><b>No feedback yet</b>Add client feedback and assign a category.</div>`);
  $$('[data-edit-cat]', v).forEach(b => b.onclick = () => {
    const idx = +b.dataset.editCat;
    catModal(cats[idx], idx);
  });
  $$('[data-del-cat]', v).forEach(b => b.onclick = async () => {
    const idx = +b.dataset.delCat;
    const cName = cats[idx];
    if (await confirmBox(`Delete category "${cName}"? Any feedback in it will move to "Common".`, 'Delete')) {
      await act(null, async () => { await api('DELETE', '/api/admin/feedback-categories/' + idx); await refreshData(); route(); }, 'Category deleted');
    }
  });
  $$('[data-mv]', v).forEach(b => b.onclick = () => act(null, () => reorder('reviews', +b.dataset.mv, +b.dataset.d)));
  $$('[data-edit]', v).forEach(b => b.onclick = () => reviewModal(list[+b.dataset.edit]));
  $$('[data-del]', v).forEach(b => b.onclick = async () => {
    const r = list[+b.dataset.del];
    if (await confirmBox(`Delete the feedback from "${r.name}"?`, 'Delete')) await act(null, async () => { await api('DELETE', '/api/admin/reviews/' + r.id); await refreshData(); route(); }, 'Feedback deleted');
  });
};

/* ------------------------------ partners ------------------------------ */
VIEWS.partners = v => {
  const list = D().partners || [];
  S.imgs = {};
  v.innerHTML = intro('Partners', 'Logos and names of brands that trust you ("Featured In & Trusted By").') + `
    <div class="card"><div class="card-head"><div><h3>Add a partner</h3></div></div><div class="grid2" style="align-items:end">${fld('pName', 'Partner name', '', { ph: 'e.g. Walton' })}${dropHtml('partnerLogo', 'Logo (optional)', '', 'Transparent PNG/SVG looks best')}</div>
      <div class="savebar" style="border:0;margin-top:1rem;padding:0"><button class="btn primary" id="addPartner">${ic('plus')} Add partner</button></div></div>
    <div class="card" style="margin-top:1.2rem"><div class="card-head"><div><h3>Current partners</h3></div></div>${list.length ? `<div class="partner-grid">${list.map((p, i) => `<div class="pcard"><div class="logo">${p.logo ? `<img src="${esc(p.logo)}" alt="">` : `<span style="color:var(--dim)">${ic('award')}</span>`}</div><b>${esc(p.name)}</b>
      <div class="acts"><button class="icon-btn" data-mv="${i}" data-d="-1" aria-label="Move left" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ic('left')}</button><button class="icon-btn" data-mv="${i}" data-d="1" aria-label="Move right" ${i === list.length - 1 ? 'disabled style="opacity:.3"' : ''}>${ic('right')}</button><button class="icon-btn bad" data-del="${i}" aria-label="Delete">${ic('trash')}</button></div></div>`).join('')}</div>` : `<div class="empty"><b>No partners yet</b>Add your first logo above.</div>`}</div>`;
  bindDrops(v, IMG_MAX, (id, url) => { S.imgs[id] = url; });
  $('#addPartner').onclick = e => act(e.currentTarget, async () => {
    const name = val('pName'); if (!name) throw new Error('Please enter the partner name.');
    await api('POST', '/api/admin/partners', { name, logoBase64: S.imgs.partnerLogo || '' }); S.imgs = {}; await refreshData(); route();
  }, 'Partner added');
  $$('[data-mv]', v).forEach(b => b.onclick = () => act(null, () => reorder('partners', +b.dataset.mv, +b.dataset.d)));
  $$('[data-del]', v).forEach(b => b.onclick = async () => {
    const p = list[+b.dataset.del];
    if (await confirmBox(`Remove "${p.name}" from partners?`, 'Remove')) await act(null, async () => { await api('DELETE', '/api/admin/partners/' + p.id); await refreshData(); route(); }, 'Partner removed');
  });
};

/* ------------------------------ brand & contact ------------------------------ */
VIEWS.brand = v => {
  const s = D().settings || {};
  S.imgs = {};
  v.innerHTML = intro('Brand & Contact', 'Your name, logo, booking link and footer details.') + `
    <div class="card"><div class="card-head"><div><h3>Brand</h3></div></div><div class="stack">${fld('bName', 'Site / brand name', s.siteName)}${dropHtml('logo', 'Logo', s.logoImage, 'Shown in the menu next to the name')}${fld('bCal', 'Booking link (Calendly)', s.calendlyUrl, { ph: 'https://calendly.com/your-name', hint: 'Used by every "Book" button' })}</div></div>
    <div class="card"><div class="card-head"><div><h3>Contact & footer</h3></div></div><div class="stack"><div class="grid2">${fld('bPhone', 'Phone', s.phone)}${fld('bEmail', 'Email', s.email, { type: 'email' })}</div>${fld('bAddr', 'Address', s.address)}${fld('bFoot', 'Footer bio', s.footerBio, { area: 1, rows: 3 })}${fld('bCopy', 'Copyright text', s.copyright)}</div></div>
    <div class="savebar"><button class="btn primary" id="saveBrand">${ic('check')} Save settings</button></div>`;
  bindDrops(v, IMG_MAX, (id, url) => { S.imgs[id] = url; });
  $('#saveBrand').onclick = e => act(e.currentTarget, async () => {
    const b = { siteName: val('bName'), calendlyUrl: val('bCal'), phone: val('bPhone'), email: val('bEmail'), address: val('bAddr'), footerBio: val('bFoot'), copyright: val('bCopy') };
    if (S.imgs.logo) b.logoBase64 = S.imgs.logo;
    await api('PUT', '/api/admin/settings', b); S.imgs = {}; await refreshData();
  }, 'Settings saved');
};

/* ------------------------------ security ------------------------------ */
VIEWS.security = v => {
  v.innerHTML = intro('Security', 'Change the password you use to sign in here.') + `
    <div class="card" style="max-width:560px"><div class="stack">${fld('pw1', 'New password', '', { type: 'password', hint: 'At least 8 characters' })}<div class="pw-meter"><i id="pwBar"></i></div>${fld('pw2', 'Confirm new password', '', { type: 'password' })}</div>
      <div class="savebar"><button class="btn primary" id="savePw">${ic('lock')} Update password</button></div></div>
    <div class="tip ok" style="max-width:560px;margin-top:1.2rem">${ic('check')}<div>Passwords are stored as a salted hash. Admin sessions expire automatically after 12 hours.</div></div>`;
  $('#pw1').oninput = e => { const p = e.target.value; let sc = 0; if (p.length >= 8) sc++; if (p.length >= 12) sc++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) sc++; if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) sc++; const b = $('#pwBar'); b.style.width = (sc * 25) + '%'; b.style.background = ['#f87171', '#f87171', '#fbbf24', '#34d399', '#34d399'][sc]; };
  $('#savePw').onclick = e => act(e.currentTarget, async () => {
    const a = $('#pw1').value, b = $('#pw2').value;
    if (a.length < 8) throw new Error('Password must be at least 8 characters.');
    if (a !== b) throw new Error('The two passwords do not match.');
    await api('PUT', '/api/admin/settings', { newPassword: a }); $('#pw1').value = ''; $('#pw2').value = ''; await refreshData();
  }, 'Password updated');
};

/* ------------------------------ backup & restore ------------------------------ */
const REASON = { design: 'Design change', hero: 'Hero edit', about: 'About edit', settings: 'Settings edit', theme: 'Theme edit', 'partner-add': 'Partner added', 'partner-delete': 'Partner removed', 'service-add': 'Service added', 'service-edit': 'Service edited', 'service-delete': 'Service deleted', 'review-add': 'Review added', 'review-edit': 'Review edited', 'review-delete': 'Review deleted', 'before-restore-from-file': 'Before file restore', 'before-restore-snapshot': 'Before snapshot restore' };
VIEWS.backup = async v => {
  v.innerHTML = intro('Backup & Restore', 'Your safety net. A snapshot is taken automatically before every change.') + `
    <div class="grid2" style="align-items:start">
      <div class="card"><div class="card-head"><div><h3>Download a full backup</h3><p>One .json file with all text, settings and images. Keep it somewhere safe.</p></div></div><button class="btn primary" id="dlBk">${ic('download')} Download backup</button></div>
      <div class="card" style="margin-top:0"><div class="card-head"><div><h3>Restore from a file</h3><p>Replaces everything with the file's content. Your current content is snapshotted first.</p></div></div><label class="btn" style="cursor:pointer">${ic('upload')} Choose backup file<input type="file" id="rsFile" accept=".json,application/json" hidden></label></div>
    </div>
    <div class="card" style="margin-top:1.2rem"><div class="card-head"><div><h3>Automatic snapshots</h3><p>The latest 10 are kept.</p></div></div><div class="bk-list" id="bkList"><p class="hint">Loading…</p></div></div>`;
  $('#dlBk').onclick = e => act(e.currentTarget, async () => {
    const res = await api('GET', '/api/admin/backup', undefined, true), blob = await res.blob();
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'site-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, 'Backup downloaded');
  $('#rsFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    let data; try { data = JSON.parse(await f.text()); } catch (x) { return toast('That file is not valid JSON. Nothing was changed.', 'err'); }
    if (!(await confirmBox(`Replace ALL current content with "${f.name}"? A snapshot of the current content is saved first.`, 'Restore', false))) return;
    await act(null, async () => { await api('POST', '/api/admin/restore', data); await refreshData(); route(); }, 'Backup restored');
  };
  try {
    const { backups } = await api('GET', '/api/admin/backups');
    $('#bkList').innerHTML = backups.length ? backups.map(b => `<div class="item"><div class="body"><b>${new Date(b.createdAt).toLocaleString()}</b><span>${esc(REASON[b.reason] || b.reason || 'Update')} · ${(b.sizeBytes / 1048576).toFixed(2)} MB</span></div><button class="btn sm" data-rs="${esc(b.id)}">${ic('undo')} Restore</button></div>`).join('') : '<div class="empty"><b>No snapshots yet</b>One is created automatically before each save.</div>';
    $$('[data-rs]', v).forEach(b => b.onclick = async () => {
      if (!(await confirmBox('Restore the site to this snapshot? Your current content is saved as a new snapshot first.', 'Restore', false))) return;
      await act(null, async () => { await api('POST', '/api/admin/backups/' + b.dataset.rs + '/restore'); await refreshData(); route(); }, 'Snapshot restored');
    });
  } catch (e) { $('#bkList').innerHTML = `<p class="hint">${esc(e.message)}</p>`; }
};

/* =====================================================================
   DESIGN STUDIO — WordPress-Customizer-style editing with live preview
   ===================================================================== */
const getP = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
function pruneEmpty(o) {
  Object.keys(o).forEach(k => { const v = o[k]; if (v && typeof v === 'object' && !Array.isArray(v)) { pruneEmpty(v); if (!Object.keys(v).length) delete o[k]; } });
}
function setP(o, p, v) {
  const ks = p.split('.'), last = ks.pop();
  let cur = o;
  ks.forEach(k => { if (typeof cur[k] !== 'object' || cur[k] === null) cur[k] = {}; cur = cur[k]; });
  if (v === '' || v === undefined || v === null || (typeof v === 'number' && isNaN(v))) delete cur[last]; else cur[last] = v;
  pruneEmpty(o);
}
function legacy(p) {
  const t = D().theme || {};
  switch (p) {
    case 'global.primary': return t.primaryColor;
    case 'global.accent': return t.accentColor;
    case 'global.bgDark': return t.bgDark;
    case 'global.bgLight': return t.bgLight;
    case 'global.fontBody': { const m = /['"]?([^'",]+)/.exec(t.fontFamily || ''); return m ? m[1].trim() : undefined; }
    case 'global.baseSize': return parseInt(t.fontSizeBase, 10) || undefined;
    case 'global.headingWeight': return t.headlineWeight ? Number(t.headlineWeight) : undefined;
  }
  return undefined;
}
const to6 = h => { h = String(h || '').trim(); if (/^#[0-9a-f]{3}$/i.test(h)) return '#' + h.slice(1).split('').map(c => c + c).join(''); return /^#[0-9a-f]{6}$/i.test(h) ? h : '#000000'; };

/* ---- field renderer ---- */
function rf(f) {
  const cur = getP(S.design, f.p), lg = legacy(f.p);
  const shown = cur !== undefined ? cur : (lg !== undefined ? lg : f.d);
  const rs = `<button type="button" class="reset" data-reset="${f.p}" title="Back to default">Reset</button>`;
  const lab = `<label>${esc(f.l)}${rs}</label>`;
  switch (f.k) {
    case 'color':
      return `<div class="field">${lab}<div class="color"><input type="color" data-p="${f.p}" data-c="sw" value="${to6(cur || lg || f.d)}" aria-label="${esc(f.l)}"><input class="inp" data-p="${f.p}" data-c="hex" value="${esc(cur || '')}" placeholder="${esc(lg || f.d || 'default')}" maxlength="9" spellcheck="false"></div></div>`;
    case 'select':
      return `<div class="field">${lab}<select class="inp" data-p="${f.p}" data-c="sel" data-t="${f.t || 's'}">${f.o.map(o => `<option value="${esc(o[0])}" ${String(cur === undefined ? (lg !== undefined ? lg : '') : cur) === String(o[0]) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>`;
    case 'font': {
      const cats = ['Sans', 'Serif', 'Bangla'], sel = cur !== undefined ? cur : (lg || '');
      return `<div class="field">${lab}<select class="inp" data-p="${f.p}" data-c="sel" data-t="s"><option value="">Default</option>${cats.map(c => `<optgroup label="${c === 'Bangla' ? 'Bangla-friendly' : c}">${window.FONT_CATALOG.filter(x => x.cat === c).map(x => `<option value="${esc(x.name)}" ${sel === x.name ? 'selected' : ''} style="font-family:'${esc(x.name)}'">${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></div>`;
    }
    case 'range':
      return `<div class="field">${lab}<div class="range"><input type="range" data-p="${f.p}" data-c="rng" data-u="${f.u || ''}" min="${f.min}" max="${f.max}" step="${f.s || 1}" value="${shown !== undefined ? shown : f.min}"><output>${cur !== undefined ? cur + (f.u || '') : (lg !== undefined ? lg + (f.u || '') : 'Default')}</output></div></div>`;
    case 'toggle': {
      const on = cur !== undefined ? cur : f.d;
      return `<div class="row-switch"><div class="t">${esc(f.l)}${f.h ? `<small>${esc(f.h)}</small>` : ''}</div><label class="switch"><input type="checkbox" data-p="${f.p}" data-c="tog" ${on ? 'checked' : ''} aria-label="${esc(f.l)}"><i></i></label></div>`;
    }
    case 'seg':
      return `<div class="field">${lab}<div class="seg">${f.o.map(o => `<button type="button" data-seg data-p="${f.p}" data-v="${esc(o[0])}" class="${String(cur) === String(o[0]) ? 'on' : ''}">${esc(o[1])}</button>`).join('')}</div></div>`;
    case 'text':
      return `<div class="field">${lab}<input class="inp" data-p="${f.p}" data-c="txt" value="${esc(cur || '')}" placeholder="${esc(f.d || '')}" maxlength="${f.max || 160}" autocomplete="off"></div>`;
    case 'img':
      return dropHtml('st:' + f.p, f.l, cur, f.h, true);
  }
  return '';
}
const WEIGHTS = [['', 'Default'], ['300', 'Light 300'], ['400', 'Regular 400'], ['500', 'Medium 500'], ['600', 'Semibold 600'], ['700', 'Bold 700'], ['800', 'Extra bold 800'], ['900', 'Black 900']];
function typo(key) {
  const b = 'elements.' + key.replace(/\./g, '_') + '.';
  return `<div class="grid2">${rf({ k: 'font', p: b + 'fontFamily', l: 'Font' })}${rf({ k: 'select', p: b + 'fontWeight', l: 'Weight', o: WEIGHTS, t: 'n' })}</div>
    ${rf({ k: 'range', p: b + 'fontSize', l: 'Font size', min: 10, max: 96, u: 'px' })}
    ${rf({ k: 'color', p: b + 'color', l: 'Text color' })}
    ${rf({ k: 'seg', p: b + 'textAlign', l: 'Alignment', o: [['left', 'Left'], ['center', 'Center'], ['right', 'Right']] })}
    <div class="grid2">${rf({ k: 'range', p: b + 'letterSpacing', l: 'Letter spacing', min: -2, max: 10, s: 0.5, u: 'px' })}${rf({ k: 'range', p: b + 'lineHeight', l: 'Line height', min: 1, max: 2.6, s: 0.05 })}</div>
    <div class="grid2">${rf({ k: 'select', p: b + 'textTransform', l: 'Letter case', o: [['', 'Default'], ['none', 'Normal'], ['uppercase', 'UPPERCASE'], ['capitalize', 'Capitalize'], ['lowercase', 'lowercase']] })}${rf({ k: 'seg', p: b + 'fontStyle', l: 'Style', o: [['normal', 'Normal'], ['italic', 'Italic']] })}</div>`;
}
const grp = (id, icon, title, inner) => `<details class="grp" data-grp="${id}" ${S.open.has(id) ? 'open' : ''}><summary><span class="ic">${ic(icon)}</span>${title}<span class="chev">${ic('chev')}</span></summary><div class="gb">${inner}</div></details>`;
const subgrp = (id, title, inner, custom) => `<details class="sub-grp" data-grp="${id}" ${S.open.has(id) ? 'open' : ''}><summary><span>${title}</span>${custom ? '<span class="badge">customised</span>' : ''}</summary><div class="gb">${inner}</div></details>`;
const typoGrp = (key, title) => subgrp('ty-' + key, title, typo(key), !!getP(S.design, 'elements.' + key.replace(/\./g, '_')));
S.open = new Set(['colors']);

const DEF_ORDER = { partners: 1, about: 2, services: 3, reviews: 4 };
const SEC_LABEL = { partners: 'Partners', about: 'About', services: 'Services', reviews: 'Client reviews' };
const TXT = [['navCta', 'Menu button', 'Book a Consultation'], ['navAbout', 'Menu: About', 'About'], ['navServices', 'Menu: Services', 'Services'], ['navReviews', 'Menu: Success Stories', 'Success Stories'],
  ['partnersTitle', 'Partners heading', 'Featured In & Trusted By Leaders From'], ['aboutTag', 'About small tag (optional, empty = hidden)', ''], ['aboutCta', 'About button', 'Schedule 1:1 Intro Call →'],
  ['servicesTag', 'Services tag', ''], ['servicesTitle', 'Services title', 'My Services'], ['servicesSub', 'Services subtitle', 'Tap any service to see its full deliverables and scope.'],
  ['serviceMore', 'Service card link', 'View details'], ['serviceCta', 'Service details button', 'Book Schedule for This Program →'],
  ['reviewsTag', 'Reviews tag', ''], ['reviewsTitle', 'Reviews title', 'What My Clients Are Saying'], ['reviewsSub', 'Reviews subtitle', ''],
  ['footerContactTitle', 'Footer: contact heading', 'Direct Contact'], ['footerLinksTitle', 'Footer: links heading', 'Quick Links']];

const optCard = (p, v, title, desc, svg, rec, def) => {
  const cur = getP(S.design, p); const on = cur === v || (cur === undefined && def === v);
  return `<button type="button" class="opt ${on ? 'on' : ''}" data-opt data-p="${p}" data-v="${v}"><span class="pv">${svg}</span><span><b>${title}${rec ? '<em class="rec">Recommended</em>' : ''}</b><span>${desc}</span></span></button>`;
};
const PV = {
  modal: '<svg width="40" height="30" viewBox="0 0 40 30" fill="none" stroke="#7c83ff" stroke-width="1.5"><rect x="2" y="3" width="14" height="10" rx="2"/><rect x="2" y="17" width="14" height="10" rx="2"/><rect x="22" y="6" width="16" height="18" rx="3" fill="rgba(124,131,255,.2)"/></svg>',
  hover: '<svg width="40" height="30" viewBox="0 0 40 30" fill="none" stroke="#7c83ff" stroke-width="1.5"><rect x="2" y="3" width="17" height="24" rx="2"/><rect x="21" y="3" width="17" height="24" rx="2" fill="rgba(124,131,255,.2)"/><path d="M26 12h8M26 17h6"/></svg>',
  expand: '<svg width="40" height="30" viewBox="0 0 40 30" fill="none" stroke="#7c83ff" stroke-width="1.5"><rect x="2" y="3" width="17" height="8" rx="2"/><rect x="21" y="3" width="17" height="20" rx="2" fill="rgba(124,131,255,.2)"/><path d="M25 16h9"/></svg>',
  masonry: '<svg width="40" height="30" viewBox="0 0 40 30" fill="none" stroke="#7c83ff" stroke-width="1.5"><rect x="2" y="3" width="11" height="12" rx="2"/><rect x="2" y="18" width="11" height="9" rx="2"/><rect x="15" y="3" width="11" height="8" rx="2"/><rect x="15" y="14" width="11" height="13" rx="2"/><rect x="28" y="3" width="10" height="14" rx="2"/></svg>',
  grid: '<svg width="40" height="30" viewBox="0 0 40 30" fill="none" stroke="#7c83ff" stroke-width="1.5"><rect x="2" y="4" width="11" height="22" rx="2"/><rect x="15" y="4" width="11" height="22" rx="2"/><rect x="28" y="4" width="10" height="22" rx="2"/></svg>',
  slider: '<svg width="40" height="30" viewBox="0 0 40 30" fill="none" stroke="#7c83ff" stroke-width="1.5"><rect x="6" y="5" width="22" height="20" rx="3" fill="rgba(124,131,255,.2)"/><rect x="31" y="5" width="9" height="20" rx="3"/><path d="M2 15l2-2m-2 2l2 2"/></svg>'
};

function buildStudio() {
  const secOrder = Object.keys(DEF_ORDER).sort((a, b) => ((getP(S.design, `sections.${a}.order`) ?? DEF_ORDER[a]) - (getP(S.design, `sections.${b}.order`) ?? DEF_ORDER[b])));
  const C = (p, l, d) => rf({ k: 'color', p, l, d });
  const T = (key, label, def) => rf({ k: 'text', p: 'texts.' + key, l: label, d: def || '', max: 200 });

  const sectionBlock = (k) => {
    const b = `sections.${k}.`;
    const extra = k === 'partners'
      ? `${rf({ k: 'seg', p: b + 'style', l: 'Layout (default: scrolling marquee)', o: [['marquee', 'Scrolling marquee'], ['grid', 'Neat grid']] })}<div class="grid2">${rf({ k: 'select', p: b + 'speed', l: 'Marquee speed', o: [['', 'Normal'], ['slow', 'Slow'], ['fast', 'Fast']] })}${rf({ k: 'select', p: b + 'cols', l: 'Grid columns', o: [['', '4 columns'], ['3', '3 columns'], ['5', '5 columns'], ['6', '6 columns']], t: 'n' })}</div>`
      : '';
    return `
      ${rf({ k: 'toggle', p: b + 'show', l: 'Show this section', d: true })}
      ${extra}
      <div class="grid2">${C(b + 'bg', 'Section background color', '')}${C(b + 'bg2', 'Gradient end color', '')}</div>
      ${rf({ k: 'range', p: b + 'bgAngle', l: 'Gradient angle', min: 0, max: 360, u: '°', d: 135 })}
      ${rf({ k: 'img', p: b + 'bgImage', l: 'Background image', h: 'optional' })}
      <div class="grid2">${rf({ k: 'range', p: b + 'bgOverlay', l: 'Image overlay', min: 0, max: 90, u: '%', d: 50 })}${C(b + 'bgOverlayColor', 'Overlay color', '#000000')}</div>
      <div class="grid2">${rf({ k: 'range', p: b + 'padTop', l: 'Space above', min: 0, max: 240, u: 'px', d: k === 'partners' ? 40 : 56 })}${rf({ k: 'range', p: b + 'padBottom', l: 'Space below', min: 0, max: 240, u: 'px', d: k === 'partners' ? 40 : 56 })}</div>
      ${rf({ k: 'seg', p: b + 'align', l: 'Text alignment', o: [['left', 'Left'], ['center', 'Center'], ['right', 'Right']] })}`;
  };

  const out = [
    `<div class="tip ok" style="margin-bottom:.25rem;font-size:.8rem">${ic('info')}<div><b>Section-wise Studio:</b> Open any section to change its <b>colors, fonts, sizes & texts</b> together. <b>Double-click</b> any text or card in the Live Preview to edit that specific item directly.</div></div>`
  ];

  // 1. Menu Bar (all menu customization in one place)
  out.push(grp('nav', 'compass', 'Menu Bar', `
    <div class="lbl">Menu items text (individual)</div>
    <div class="grid2">${T('navAbout', 'Menu: About', 'About')}${T('navServices', 'Menu: Services', 'Services')}</div>
    <div class="grid2">${T('navReviews', 'Menu: Success Stories', 'Success Stories')}${T('navCta', 'Menu CTA Button', 'Book a Consultation')}</div>
    ${rf({ k: 'toggle', p: 'nav.sticky', l: 'Keep menu fixed while scrolling', d: false })}
    ${rf({ k: 'toggle', p: 'nav.showAdminLink', l: 'Show "Admin" link to visitors', h: 'Turn off to hide it from the public menu', d: true })}
    ${rf({ k: 'toggle', p: 'nav.backToTop', l: 'Show back-to-top arrow', h: 'Small arrow that returns visitors to the menu bar', d: true })}
    <div class="lbl">Full menu bar font, size & color</div>
    ${typoGrp('nav.brand', 'Brand name (font, size, color)')}
    ${typoGrp('nav.link', 'Menu links (font, size, color)')}`));

  // 2. Hero Section (all hero customization in one place)
  out.push(grp('hero', 'layout', 'Hero Section', `
    ${rf({ k: 'select', p: 'hero.height', l: 'Height', o: [['', 'Full screen (default)'], ['tall', 'Tall — 85%'], ['medium', 'Medium — 70%'], ['compact', 'Compact — 55%'], ['auto', 'Fit content']] })}
    ${rf({ k: 'seg', p: 'hero.align', l: 'Text alignment', o: [['left', 'Left'], ['center', 'Center']] })}
    ${rf({ k: 'range', p: 'hero.overlay', l: 'Dark overlay strength', min: 0, max: 100, u: '%', d: 100 })}
    ${C('hero.overlayColor', 'Overlay color', '#000000')}
    ${rf({ k: 'toggle', p: 'hero.showStats', l: 'Show the stats bar', d: true })}
    <div class="lbl">Stat icons (emoji)</div><div class="grid4">${[0, 1, 2, 3].map(i => rf({ k: 'text', p: 'hero.icons.' + i, l: '#' + (i + 1), d: ['👤', '📈', '🤝', '📄'][i], max: 4 })).join('')}</div>
    <div class="lbl">Hero text styles & colors (applies across group)</div>
    ${typoGrp('hero.headline', 'Headline (font, size, color)')}
    ${typoGrp('hero.summary', 'Summary text (font, size, color)')}
    ${typoGrp('hero.cta', 'Button text (font, size, color)')}
    ${typoGrp('hero.statNum', 'Stat number (font, size, color)')}
    ${typoGrp('hero.statLabel', 'Stat label (font, size, color)')}`));

  // 3. Partners Section
  out.push(grp('sec-partners', 'award', 'Partners Section', `
    ${T('partnersTitle', 'Section heading', 'Featured In & Trusted By Leaders From')}
    ${sectionBlock('partners')}
    <div class="lbl">Partners text styles & colors</div>
    ${typoGrp('partners.title', 'Partners heading style')}
    ${typoGrp('partners.name', 'Partner names style')}`));

  // 4. About Section
  out.push(grp('sec-about', 'user', 'About Section', `
    <div class="grid2">${T('aboutTag', 'Small tag (optional)', '')}${T('aboutCta', 'Button text', 'Schedule 1:1 Intro Call →')}</div>
    ${sectionBlock('about')}
    <div class="lbl">About text styles & colors</div>
    ${typoGrp('section.title', 'Section title style')}
    ${typoGrp('about.lead', 'Lead text style')}
    ${typoGrp('about.bio', 'Detailed bio style')}`));

  // 5. Services Section (texts + layout + card colors + group typography together)
  out.push(grp('sec-services', 'briefcase', 'Services Section', `
    <div class="grid2">${T('servicesTitle', 'Section title', 'My Services')}${T('servicesSub', 'Subtitle text', 'Tap any service to see its full deliverables and scope.')}</div>
    <div class="grid2">${T('serviceMore', 'Card link text', 'View details')}${T('serviceCta', 'Modal button text', 'Book Schedule for This Program →')}</div>
    <div class="lbl">How should service details open?</div>
    <div class="opt-cards">${optCard('servicesLayout', 'modal', 'Card + details popup', 'Key features visible on the card; click opens a clean popup.', PV.modal, true, 'modal')}${optCard('servicesLayout', 'hover', 'Hover reveal', 'Details slide over the card on hover.', PV.hover, false, 'modal')}${optCard('servicesLayout', 'expand', 'Expand in place', 'Card grows downward to show details.', PV.expand, false, 'modal')}</div>
    ${rf({ k: 'select', p: 'servicesColumns', l: 'Columns', o: [['', 'Automatic'], ['2', '2 columns'], ['3', '3 columns'], ['4', '4 columns']], t: 'n' })}
    ${sectionBlock('services')}
    <div class="lbl">Service card & badge colors</div>
    <div class="grid2">${C('servicesStyle.cardBg', 'Card background color', '')}${C('servicesStyle.border', 'Card border color', '')}</div>
    <div class="grid3">${C('servicesStyle.chipBg', 'Badge fill', '')}${C('servicesStyle.chipText', 'Badge text', '')}${C('servicesStyle.chipBorder', 'Badge border', '')}</div>
    <div class="lbl">All services font, size & color (applies to every service card)</div>
    ${typoGrp('service.category', 'Category label (font, size, color)')}
    ${typoGrp('service.title', 'Service title (font, size, color)')}
    ${typoGrp('service.desc', 'Service description (font, size, color)')}`));

  // 6. Client Feedback / Reviews Section (texts + layout + card colors + group typography together)
  out.push(grp('sec-reviews', 'message', 'Client Feedback Section', `
    <div class="grid2">${T('reviewsTitle', 'Section title', 'What My Clients Are Saying')}${T('reviewsTag', 'Small tag (optional)', '')}</div>
    <div class="lbl">Layout</div>
    <div class="opt-cards">${optCard('reviews.layout', 'masonry', 'Masonry', 'Cards flow in columns with natural heights.', PV.masonry, false, 'masonry')}${optCard('reviews.layout', 'grid', 'Equal grid', 'Neat rows of equal-height cards.', PV.grid, false, 'masonry')}${optCard('reviews.layout', 'slider', 'Slider', 'Swipe or use arrows — compact and modern.', PV.slider, false, 'masonry')}</div>
    ${rf({ k: 'range', p: 'reviews.columns', l: 'Cards per row', min: 1, max: 4, d: 3 })}
    ${sectionBlock('reviews')}
    <div class="lbl">Feedback card & star colors</div>
    <div class="grid2">${C('reviews.cardBg', 'Card background color', '')}${C('reviews.border', 'Card border color', '')}</div>
    <div class="grid2">${rf({ k: 'range', p: 'reviews.radius', l: 'Corner radius', min: 0, max: 40, u: 'px', d: 20 })}${rf({ k: 'select', p: 'reviews.shadow', l: 'Shadow', o: [['', 'Default'], ['none', 'None'], ['soft', 'Soft'], ['medium', 'Medium'], ['glow', 'Glow outline']] })}</div>
    ${C('reviews.starColor', 'Star rating color', '#f59e0b')}
    <div class="lbl">All feedback font, size & color (applies to every feedback card)</div>
    ${typoGrp('review.quote', 'Feedback quote (font, size, color)')}
    ${typoGrp('review.name', 'Client name (font, size, color)')}
    ${typoGrp('review.role', 'Client role (font, size, color)')}`));

  // 7. Footer Section (all footer customization in one place)
  out.push(grp('sec-footer', 'sliders', 'Footer Section', `
    ${T('footerContactTitle', 'Contact heading', 'Direct Contact')}
    <div class="grid2">${C('footerStyle.bg', 'Footer background color', '')}${C('footerStyle.border', 'Footer top border color', '')}</div>
    <div class="lbl">Footer font, size & color</div>
    ${typoGrp('footer.name', 'Footer title style')}
    ${typoGrp('footer.text', 'Footer contact & copyright text')}`));

  // 8. Global Colors, Fonts & Shape
  out.push(grp('colors', 'palette', 'Global Colors & Fonts', `
    <div class="grid2">${C('global.primary', 'Primary (buttons, links)', '#6366f1')}${C('global.accent', 'Accent', '#8b5cf6')}</div>
    <div class="lbl">Dark mode</div><div class="grid2">${C('global.bgDark', 'Page background', '#080c14')}${C('global.cardDark', 'Card background', '#111827')}${C('global.textDark', 'Text', '#f9fafb')}${C('global.mutedDark', 'Muted text', '#9ca3af')}</div>
    <div class="lbl">Light mode</div><div class="grid2">${C('global.bgLight', 'Page background', '#f8fafc')}${C('global.cardLight', 'Card background', '#ffffff')}${C('global.textLight', 'Text', '#0f172a')}${C('global.mutedLight', 'Muted text', '#64748b')}</div>
    <div class="lbl">Global fonts & sizes</div>
    <div class="grid2">${rf({ k: 'font', p: 'global.fontHeading', l: 'Heading font' })}${rf({ k: 'font', p: 'global.fontBody', l: 'Body font' })}</div>
    ${rf({ k: 'range', p: 'global.baseSize', l: 'Base text size', min: 13, max: 20, u: 'px', d: 16 })}
    ${rf({ k: 'range', p: 'global.radius', l: 'Card corner radius', min: 0, max: 40, u: 'px', d: 24 })}
    ${rf({ k: 'seg', p: 'global.buttonShape', l: 'Button shape', o: [['pill', 'Pill'], ['rounded', 'Rounded'], ['square', 'Square']] })}
    ${rf({ k: 'range', p: 'global.container', l: 'Content width', min: 960, max: 1520, s: 20, u: 'px', d: 1260 })}`));

  // 9. Section ordering
  out.push(grp('sections', 'layers', 'Section Order', `
    <div><div class="lbl" style="margin-bottom:6px">Page order (below the hero)</div><div class="order-list">${secOrder.map((k, i) => `<div class="order-row"><b>${SEC_LABEL[k]}</b><button class="icon-btn" data-ord="${k}" data-d="-1" ${i === 0 ? 'disabled style="opacity:.3"' : ''} aria-label="Move up">${ic('up')}</button><button class="icon-btn" data-ord="${k}" data-d="1" ${i === secOrder.length - 1 ? 'disabled style="opacity:.3"' : ''} aria-label="Move down">${ic('down')}</button></div>`).join('')}</div></div>`));

  return out.join('');
}

function fitPreview() {
  const st = $('#pvStage'), f = $('#pvFrame'), w = $('#pvWrap');
  if (!st || !f || !w) return;
  const W = { desktop: 1440, tablet: 820, mobile: 390 }[S.previewDevice] || 1440;
  const availW = Math.max(200, st.clientWidth - 32), availH = Math.max(200, st.clientHeight - 32);
  const sc = Math.min(1, availW / W);
  f.style.width = W + 'px'; f.style.height = Math.round(availH / sc) + 'px';
  f.style.transform = 'scale(' + sc + ')'; f.style.transformOrigin = 'top left';
  w.style.width = Math.round(W * sc) + 'px'; w.style.height = availH + 'px';
}
let pvTimer = null;
function pushPreview() {
  clearTimeout(pvTimer);
  pvTimer = setTimeout(() => { const f = $('#pvFrame'); if (f && f.contentWindow) f.contentWindow.postMessage({ type: 'bb-design', design: S.design }, location.origin); }, 40);
}
function studioChanged() {
  const d = isDirty();
  const sv = $('#stSave'); if (sv) sv.disabled = !d;
  const dc = $('#stDiscard'); if (dc) dc.disabled = !d;
  const link = $('#nav [data-route="studio"]');
  if (link) { const dot = $('.dot', link); if (d && !dot) link.insertAdjacentHTML('beforeend', '<i class="dot" title="Unsaved changes"></i>'); if (!d && dot) dot.remove(); }
  pushPreview();
}
function renderStudioControls() {
  const body = $('#stBody'); if (!body) return;
  const top = $('.st-panel').scrollTop;
  body.innerHTML = buildStudio();
  const dims = {}; Object.keys(DEF_ORDER).forEach(k => { dims[`st:sections.${k}.bgImage`] = 1920; });
  bindDrops(body, dims, (id, url) => { setP(S.design, id.slice(3), url); renderStudioControls(); studioChanged(); });
  $('.st-panel').scrollTop = top;
}
const SCROLL_TO = { hero: 'home', nav: 'home', services: 'services', reviews: 'reviews', 'sec-partners': 'partners', 'sec-about': 'about', 'sec-services': 'services', 'sec-reviews': 'reviews' };
function scrollPreview(id) { const f = $('#pvFrame'); if (f && f.contentWindow && id) f.contentWindow.postMessage({ type: 'bb-scroll', id }, location.origin); }

VIEWS.studio = v => {
  v.innerHTML = `<div class="studio show-controls" id="studio">
    <div class="studio-tabs"><button class="btn sm" data-tab="show-controls">${ic('sliders')} Controls</button><button class="btn sm" data-tab="show-preview">${ic('eye')} Preview</button></div>
    <div class="st-panel"><div class="st-head"><b>Customize</b><span class="sp"></span><button class="btn sm ghost" id="stDiscard" disabled>${ic('undo')} Discard</button><button class="btn sm primary" id="stSave" disabled>${ic('check')} Save & publish</button></div><div class="st-body" id="stBody"></div></div>
    <div class="st-prev"><div class="pv-bar"><b style="font-size:.84rem">Live preview</b><span class="sp"></span>
      <div class="seg" id="pvDev"><button data-dev="desktop" class="on" title="Desktop">${ic('monitor')}</button><button data-dev="tablet" title="Tablet">${ic('tablet')}</button><button data-dev="mobile" title="Mobile">${ic('phone')}</button></div>
      <a class="btn sm" href="/" target="_blank" rel="noopener">${ic('external')}</a></div>
      <div class="pv-stage" id="pvStage"><div class="pv-wrap" id="pvWrap"><iframe class="pv-frame" id="pvFrame" src="/?preview=1" title="Live website preview"></iframe></div></div></div></div>`;
  $('#topActions').innerHTML = `<button class="btn" id="stReset">${ic('undo')} Reset all to default</button>`;
  renderStudioControls();
  const panel = $('.st-panel'), studio = $('#studio'), frame = $('#pvFrame');
  frame.addEventListener('load', pushPreview);
  S.previewDevice = 'desktop';
  $('#pvDev').onclick = e => { const b = e.target.closest('[data-dev]'); if (!b) return; $$('#pvDev button').forEach(x => x.classList.toggle('on', x === b)); S.previewDevice = b.dataset.dev; fitPreview(); };
  if (window.ResizeObserver) { if (S.pvRO) S.pvRO.disconnect(); S.pvRO = new ResizeObserver(fitPreview); S.pvRO.observe($('#pvStage')); }
  window.addEventListener('resize', fitPreview);
  setTimeout(fitPreview, 0);
  $$('.studio-tabs [data-tab]').forEach(b => b.onclick = () => { studio.classList.remove('show-controls', 'show-preview'); studio.classList.add(b.dataset.tab); });

  const onInput = e => {
    const el = e.target.closest('[data-p]'); if (!el || !el.dataset.c) return;
    const p = el.dataset.p; let val;
    switch (el.dataset.c) {
      case 'sw': val = el.value; { const h = el.parentElement.querySelector('[data-c=hex]'); if (h) h.value = val; } break;
      case 'hex': { const t = el.value.trim(); if (t === '') val = ''; else if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t)) { val = t; const sw = el.parentElement.querySelector('[data-c=sw]'); if (sw) sw.value = to6(t); } else return; break; }
      case 'sel': val = el.dataset.t === 'n' ? (el.value === '' ? '' : Number(el.value)) : el.value; break;
      case 'rng': val = Number(el.value); { const o = el.parentElement.querySelector('output'); if (o) o.textContent = val + (el.dataset.u || ''); } break;
      case 'tog': val = el.checked; break;
      case 'txt': val = el.value; break;
      default: return;
    }
    setP(S.design, p, val); studioChanged();
  };
  panel.addEventListener('input', onInput);
  panel.addEventListener('change', onInput);
  panel.addEventListener('click', e => {
    const t = e.target;
    const rs = t.closest('[data-reset]');
    if (rs) { setP(S.design, rs.dataset.reset, ''); renderStudioControls(); studioChanged(); return; }
    const sg = t.closest('[data-seg]');
    if (sg) { const same = String(getP(S.design, sg.dataset.p)) === sg.dataset.v; setP(S.design, sg.dataset.p, same ? '' : sg.dataset.v); $$('[data-seg][data-p="' + sg.dataset.p + '"]', panel).forEach(x => x.classList.toggle('on', !same && x === sg)); studioChanged(); return; }
    const op = t.closest('[data-opt]');
    if (op) { setP(S.design, op.dataset.p, op.dataset.v); $$('[data-opt][data-p="' + op.dataset.p + '"]', panel).forEach(x => x.classList.toggle('on', x === op)); studioChanged(); return; }
    const od = t.closest('[data-ord]');
    if (od) {
      const keys = Object.keys(DEF_ORDER).sort((a, b) => ((getP(S.design, `sections.${a}.order`) ?? DEF_ORDER[a]) - (getP(S.design, `sections.${b}.order`) ?? DEF_ORDER[b])));
      const i = keys.indexOf(od.dataset.ord), j = i + Number(od.dataset.d);
      if (j >= 0 && j < keys.length) { [keys[i], keys[j]] = [keys[j], keys[i]]; keys.forEach((k, n) => setP(S.design, `sections.${k}.order`, n + 1)); renderStudioControls(); studioChanged(); }
    }
  });
  panel.addEventListener('toggle', e => {
    const d = e.target; if (!d.dataset || !d.dataset.grp) return;
    if (d.open) { S.open.add(d.dataset.grp); scrollPreview(SCROLL_TO[d.dataset.grp]); } else S.open.delete(d.dataset.grp);
  }, true);
  $('#stSave').onclick = async e => {
    await act(e.currentTarget, async () => {
      const r = await api('PUT', '/api/admin/design', S.design);
      S.design = clone(r.design); S.saved = JSON.stringify(S.design); S.data.design = clone(S.design);
      S.stats = await api('GET', '/api/admin/stats').catch(() => S.stats);
      renderStudioControls();
    }, 'Design saved & published');
    studioChanged();
  };
  $('#stDiscard').onclick = () => { S.design = JSON.parse(S.saved); renderStudioControls(); studioChanged(); toast('Changes discarded'); };
  $('#stReset').onclick = async () => {
    if (!(await confirmBox('Reset every design setting to the original look? Nothing is published until you press "Save & publish". Your content is not affected.', 'Reset design', false))) return;
    S.design = {}; renderStudioControls(); studioChanged();
  };
  studioChanged();
};

/* ------------------------------ Live preview direct-edit bridge ------------------------------ */
window.addEventListener('message', async e => {
  if (e.origin !== location.origin) return;
  const msg = e.data || {};
  if (msg.type === 'bb-focus-group' && msg.group) {
    S.open.add(msg.group);
    const panel = $('.st-panel');
    if (panel) {
      const grpEl = panel.querySelector(`[data-grp="${msg.group}"]`);
      if (grpEl) {
        grpEl.open = true;
        grpEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  } else if (msg.type === 'bb-edit-review') {
    const list = D().reviews || [];
    const target = list[msg.index] || list[0];
    if (target) reviewModal(target);
  } else if (msg.type === 'bb-edit-service') {
    const list = D().services || [];
    const target = list[msg.index] || list[0];
    if (target) serviceModal(target);
  }
});

/* ------------------------------ global wiring ------------------------------ */
document.addEventListener('click', e => {
  const r = e.target.closest('[data-route]'); if (r) { go(r.dataset.route); return; }
  if (e.target.closest('#menuBtn')) { const sb = $('#sidebar'); sb.classList.toggle('open'); if (sb.classList.contains('open')) { const sc = document.createElement('div'); sc.className = 'scrim'; sc.onclick = () => { sb.classList.remove('open'); sc.remove(); }; document.body.appendChild(sc); } return; }
  if (e.target.closest('#logoutBtn')) doLogout(false);
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#nav a')) { e.preventDefault(); go(e.target.dataset.route); } });
window.addEventListener('hashchange', () => { if (!$('#appShell').hidden) route(); });
window.addEventListener('beforeunload', e => { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });
(async function start() {
  bindLogin();
  if (token()) { try { await boot(); } catch (e) { sessionStorage.removeItem('adToken'); } }
})();


/* ------------------------------ admin light / dark theme ------------------------------ */
(function () {
  const btn = document.getElementById('adminThemeBtn'); if (!btn) return;
  btn.addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.getAttribute('data-admin-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-admin-theme', next);
    try { localStorage.setItem('admin-theme', next); } catch (e) {}
  });
})();

/* =====================================================================
   v6 step 2 — Design Studio tools: settings search, theme presets,
   undo / redo (Ctrl+Z, Ctrl+Shift+Z) and Ctrl+S save
   ===================================================================== */
const PRESETS = [
  ['Midnight Luxe', ['#7C83FF', '#C084FC', '#070A12', '#0E1424', '#F4F6FB', '#9AA4BC', '#F6F7FB', '#FFFFFF', '#0B1020', '#55607A']],
  ['Ivory Gold', ['#B8893B', '#E2B76A', '#0F0D0A', '#1A1611', '#F7F1E6', '#A89F8C', '#FBF8F2', '#FFFFFF', '#1C1710', '#6B6252']],
  ['Emerald Executive', ['#10B981', '#34D399', '#06100D', '#0D1B16', '#ECFDF5', '#8FB5A5', '#F4FBF8', '#FFFFFF', '#06241A', '#4A6B5E']],
  ['Royal Navy', ['#2563EB', '#38BDF8', '#060B18', '#0D1527', '#EEF4FF', '#93A3C4', '#F5F8FF', '#FFFFFF', '#0A1730', '#52617F']],
  ['Rose Studio', ['#E11D48', '#FB7185', '#12070B', '#1E0E14', '#FFF1F3', '#C79AA4', '#FFF7F8', '#FFFFFF', '#2A0A12', '#7A4A55']],
  ['Mono Minimal', ['#6B7280', '#9CA3AF', '#0A0A0A', '#141414', '#FAFAFA', '#A3A3A3', '#FAFAFA', '#FFFFFF', '#0A0A0A', '#5F5F5F']]
];
const PRESET_KEYS = ['primary', 'accent', 'bgDark', 'cardDark', 'textDark', 'mutedDark', 'bgLight', 'cardLight', 'textLight', 'mutedLight'];
const HIST = { list: [], idx: 0, timer: null, lock: false };

const histNorm = () => JSON.stringify(S.design);
function histReset() { clearTimeout(HIST.timer); HIST.list = [histNorm()]; HIST.idx = 0; histButtons(); }
function histCommit() {
  clearTimeout(HIST.timer); HIST.timer = null;
  const s = histNorm(); if (s === HIST.list[HIST.idx]) return;
  HIST.list = HIST.list.slice(0, HIST.idx + 1); HIST.list.push(s);
  if (HIST.list.length > 50) HIST.list.shift();
  HIST.idx = HIST.list.length - 1; histButtons();
}
function histButtons() {
  const u = $('#stUndo'), r = $('#stRedo');
  if (u) u.disabled = HIST.idx <= 0;
  if (r) r.disabled = HIST.idx >= HIST.list.length - 1;
}
function histGo(d) {
  if (HIST.timer) histCommit();
  const n = HIST.idx + d; if (n < 0 || n >= HIST.list.length) return;
  HIST.idx = n; S.design = JSON.parse(HIST.list[n]);
  HIST.lock = true; renderStudioControls(); studioChanged(); HIST.lock = false; histButtons();
}

/* hook into the existing studio functions without rewriting them */
{
  const baseChanged = studioChanged;
  studioChanged = function () {
    baseChanged();
    if (!HIST.lock) { clearTimeout(HIST.timer); HIST.timer = setTimeout(histCommit, 400); }
  };
  const baseRender = renderStudioControls;
  renderStudioControls = function () { baseRender(); applyStudioFilter(); };
}

const normQ = s => String(s || '').toLowerCase().replace(/colour/g, 'color').replace(/background/g, 'bg').replace(/\s+/g, ' ').trim();
function applyStudioFilter() {
  const inp = $('#stSearch'), body = $('#stBody'); if (!inp || !body) return;
  const q = normQ(inp.value), cnt = $('#stCount');
  body.classList.toggle('filtering', !!q);
  if (!q) {
    if (S._openBefore) { S.open = S._openBefore; S._openBefore = null; }
    $$('[hidden]', body).forEach(x => { x.hidden = false; });
    $$('details.grp, details.sub-grp', body).forEach(d => { d.open = S.open.has(d.dataset.grp); });
    if (cnt) cnt.textContent = '';
    return;
  }
  if (!S._openBefore) S._openBefore = new Set(S.open);
  let total = 0;
  const lab = f => normQ(f.querySelector('label') ? f.querySelector('label').childNodes[0].textContent : f.textContent);
  $$('details.grp', body).forEach(g => {
    const gm = normQ(g.querySelector('summary').textContent).includes(q); let any = gm;
    $$('details.sub-grp', g).forEach(sg => {
      const sm = gm || normQ(sg.querySelector('summary').textContent).includes(q); let sAny = sm;
      $$('.field', sg).forEach(f => { const m = sm || lab(f).includes(q); f.hidden = !m; if (m) { sAny = true; total++; } });
      sg.hidden = !sAny; sg.open = sAny; any = any || sAny;
    });
    $$('.field', g).forEach(f => {
      if (f.closest('details.sub-grp')) return;
      const m = gm || lab(f).includes(q); f.hidden = !m; if (m) { any = true; total++; }
    });
    $$('.lbl', g).forEach(l => { l.hidden = true; });
    g.hidden = !any; g.open = any;
  });
  if (cnt) cnt.textContent = total ? total + ' setting' + (total > 1 ? 's' : '') + ' found' : 'No matching setting';
}

function studioToolsHtml() {
  const sw = c => `<i style="background:${c}"></i>`;
  return `<div class="st-tools">
    <div class="st-tools-row">
      <div class="st-searchbox"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="stSearch" type="search" class="inp" placeholder="Search settings… (e.g. color, font, button)" aria-label="Search design settings" autocomplete="off"></div>
      <button class="icon-btn" id="stUndo" type="button" title="Undo (Ctrl+Z)" aria-label="Undo" disabled>${ic('undo')}</button>
      <button class="icon-btn" id="stRedo" type="button" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" disabled><span style="display:inline-flex;transform:scaleX(-1)">${ic('undo')}</span></button>
    </div>
    <div class="st-count" id="stCount" aria-live="polite"></div>
    <details class="st-presets" id="presetBox" open><summary>${ic('palette')} Theme presets <span>click to preview live</span></summary>
      <div class="preset-grid">${PRESETS.map((p, i) => `<button type="button" class="pr-card" data-preset="${i}"><span class="sw">${sw(p[1][0])}${sw(p[1][1])}${sw(p[1][2])}${sw(p[1][6])}</span><b>${p[0]}</b></button>`).join('')}</div>
    </details></div>`;
}

{
  const baseStudio = VIEWS.studio;
  VIEWS.studio = function (v) {
    baseStudio(v);
    const body = $('#stBody'); if (!body) return;
    body.insertAdjacentHTML('beforebegin', studioToolsHtml());
    histReset();
    $('#stSearch').addEventListener('input', applyStudioFilter);
    $('#stUndo').onclick = () => histGo(-1);
    $('#stRedo').onclick = () => histGo(1);
    $('.st-presets').addEventListener('click', async e => {
      const b = e.target.closest('[data-preset]'); if (!b) return;
      const [name, vals] = PRESETS[+b.dataset.preset];
      PRESET_KEYS.forEach((k, i) => setP(S.design, 'global.' + k, vals[i]));
      renderStudioControls(); studioChanged(); toast(name + ' applied. Press Ctrl+Z to undo.');
    });
  };
}

if (!window.__studioKeys) {
  window.__studioKeys = true;
  document.addEventListener('keydown', e => {
    if (S.route !== 'studio' || !(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 's') { e.preventDefault(); const sv = $('#stSave'); if (sv && !sv.disabled) sv.click(); return; }
    const t = e.target, tag = t && t.tagName, typ = t && t.type;
    if (tag === 'TEXTAREA' || (tag === 'INPUT' && ['text', 'search', 'email', 'url', 'password', 'number'].includes(typ))) return;
    if (k === 'z') { e.preventDefault(); histGo(e.shiftKey ? 1 : -1); }
    else if (k === 'y') { e.preventDefault(); histGo(1); }
  });
}

/* =====================================================================
   v6 step 3 — reset group, contrast checker, preview theme switch,
   Simple/Advanced mode, draft autosave
   ===================================================================== */
/*CT-START*/
const CONTRAST_DEF = { primary: '#6366f1', bgDark: '#080c14', textDark: '#f9fafb', mutedDark: '#9ca3af', bgLight: '#f8fafc', textLight: '#0f172a', mutedLight: '#64748b' };
const HEXRE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const gcol = k => { const v = getP(S.design, 'global.' + k); return HEXRE.test(v || '') ? v : CONTRAST_DEF[k]; };
const hex2rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const lum = h => { const [r, g, b] = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const cRatio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const rgb2hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
function fixTowards(fg, bg, target) {
  const toward = lum(bg) > .5 ? [0, 0, 0] : [255, 255, 255], base = hex2rgb(fg);
  for (let t = 0; t <= 1.0001; t += .04) { const h = rgb2hex(base.map((v, i) => v + (toward[i] - v) * t)); if (cRatio(h, bg) >= target) return h; }
  return rgb2hex(toward);
}
/*CT-END*/
const CT_PAIRS = [['Text · dark mode', 'textDark', 'bgDark', 4.5, 1], ['Muted text · dark', 'mutedDark', 'bgDark', 4.5, 1], ['Text · light mode', 'textLight', 'bgLight', 4.5, 1],
  ['Muted text · light', 'mutedLight', 'bgLight', 4.5, 1], ['Buttons/links · dark', 'primary', 'bgDark', 3, 0], ['Buttons/links · light', 'primary', 'bgLight', 3, 0]];
function updateContrast() {
  const box = $('#stContrast'); if (!box) return;
  box.innerHTML = CT_PAIRS.map((p, i) => {
    const r = cRatio(gcol(p[1]), gcol(p[2])), ok = r >= p[3];
    return `<div class="ct-row"><span>${p[0]}</span><b class="ct ${ok ? 'ok' : 'bad'}">${r.toFixed(1)}:1 ${ok ? 'AA ✓' : 'AA ✗'}</b>${!ok && p[4] ? `<button type="button" class="btn sm" data-fix="${i}">Fix</button>` : ''}</div>`;
  }).join('');
}

const MODE_KEY = 'studio-mode', DRAFT_KEY = 'studio-draft';
const ADV_RE = /(bg2|bgAngle|bgOverlay|padTop|padBottom|\.overlay|radius|shadow|container)/;
function decorateStudio() {
  const body = $('#stBody'); if (!body) return;
  $$('details.grp > summary, details.sub-grp > summary', body).forEach(sm => {
    const keys = $$('[data-reset]', sm.parentElement).map(b => b.dataset.reset);
    if (keys.some(k => getP(S.design, k) !== undefined)) sm.insertAdjacentHTML('beforeend', '<button type="button" class="grp-reset" title="Reset this group to defaults">Reset group</button>');
  });
  $$('details.sub-grp', body).forEach(d => d.classList.add('adv'));
  $$('.field', body).forEach(f => { const b = f.querySelector('[data-reset]'); if (b && ADV_RE.test(b.dataset.reset)) f.classList.add('adv'); });
}
{
  const bc = studioChanged;
  studioChanged = function () {
    bc(); updateContrast();
    try { if (isDirty()) localStorage.setItem(DRAFT_KEY, JSON.stringify(S.design)); else localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  };
  const br = renderStudioControls;
  renderStudioControls = function () { br(); decorateStudio(); applyStudioFilter(); };
}
{
  const base = VIEWS.studio;
  VIEWS.studio = function (v) {
    let draft = null; try { draft = localStorage.getItem(DRAFT_KEY); } catch (e) {}
    base(v);
    const tools = $('.st-tools'), panel = $('.st-panel'), studio = $('#studio'); if (!tools || !panel) return;
    const mode = (() => { try { return localStorage.getItem(MODE_KEY) || 'advanced'; } catch (e) { return 'advanced'; } })();
    studio.classList.toggle('simple-mode', mode === 'simple');
    tools.insertAdjacentHTML('beforeend', `
      <div class="st-mode" role="group" aria-label="Settings detail level"><span>Detail level</span>
        <div class="seg" id="stMode"><button type="button" data-m="simple" class="${mode === 'simple' ? 'on' : ''}">Simple</button><button type="button" data-m="advanced" class="${mode === 'advanced' ? 'on' : ''}">Advanced</button></div></div>
      <details class="st-presets"><summary>${ic('eye')} Contrast check <span>readability (WCAG AA)</span></summary><div id="stContrast" class="ct-box"></div></details>`);
    updateContrast();
    $('#stMode').onclick = e => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      $$('#stMode button').forEach(x => x.classList.toggle('on', x === b));
      studio.classList.toggle('simple-mode', b.dataset.m === 'simple');
      try { localStorage.setItem(MODE_KEY, b.dataset.m); } catch (x) {}
    };
    $('#stContrast').onclick = e => {
      const b = e.target.closest('[data-fix]'); if (!b) return;
      const p = CT_PAIRS[+b.dataset.fix]; setP(S.design, 'global.' + p[1], fixTowards(gcol(p[1]), gcol(p[2]), p[3]));
      renderStudioControls(); studioChanged(); toast('Colour adjusted for readability');
    };
    panel.addEventListener('click', async e => {
      const b = e.target.closest('.grp-reset'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      const g = b.closest('details'), name = b.parentElement.textContent.replace('Reset group', '').replace('customised', '').trim();
      const keys = $$('[data-reset]', g).map(x => x.dataset.reset);
      if (!(await confirmBox(`Reset every setting in "${name}" to its default?`, 'Reset group', false))) return;
      keys.forEach(k => setP(S.design, k, '')); renderStudioControls(); studioChanged(); toast('Group reset. Ctrl+Z to undo.');
    }, true);
    // preview day/night switch
    const bar = $('.pv-bar'), frame = $('#pvFrame');
    if (bar && frame) {
      bar.querySelector('.seg').insertAdjacentHTML('afterend', '<button class="btn sm" id="pvTheme" type="button" title="Preview the site in light or dark mode">Preview: Dark</button>');
      S.pvTheme = 'dark';
      const send = () => frame.contentWindow && frame.contentWindow.postMessage({ type: 'bb-theme', theme: S.pvTheme }, location.origin);
      $('#pvTheme').onclick = e => { S.pvTheme = S.pvTheme === 'dark' ? 'light' : 'dark'; e.currentTarget.textContent = 'Preview: ' + (S.pvTheme === 'dark' ? 'Dark' : 'Light'); send(); };
      frame.addEventListener('load', () => setTimeout(send, 150));
    }
    if (draft && draft !== S.saved && draft !== JSON.stringify(S.design)) {
      confirmBox('You have unsaved Design Studio changes from your last visit. Restore them?', 'Restore draft', false).then(ok => {
        if (ok) { try { S.design = JSON.parse(draft); renderStudioControls(); studioChanged(); histCommit(); } catch (e) {} }
        else { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} }
      });
    }
  };
}

/* =====================================================================
   v6 step 4 — setup checklist, last-saved info, command palette (Ctrl+K),
   mobile bottom tab bar
   ===================================================================== */
function setupItems() {
  const d = D(), s = d.settings || {}, h = d.hero || {}, st = S.stats || {}, c = st.counts || {};
  const n = k => c[k] != null ? c[k] : (d[k] || []).length;
  return [
    ['Brand name set', !!s.siteName, 'brand'], ['Logo uploaded', !!s.logoImage, 'brand'], ['Booking link added', !!s.calendlyUrl, 'brand'],
    ['Hero headline written', !!h.headline, 'hero'], ['At least 3 services', n('services') >= 3, 'services'],
    ['At least 3 client reviews', n('reviews') >= 3, 'reviews'], ['At least 3 partner logos', n('partners') >= 3, 'partners'],
    ['Default admin password changed', !st.defaultPassword, 'security']
  ];
}
{
  const base = VIEWS.overview;
  VIEWS.overview = function (v) {
    base(v);
    const items = setupItems(), done = items.filter(i => i[1]).length, pct = Math.round(done / items.length * 100), C = 2 * Math.PI * 26;
    const html = `<div class="card setup-card"><div class="card-head"><div><h3>Setup checklist</h3><p>${done === items.length ? 'All set. Your site is ready to share.' : done + ' of ' + items.length + ' steps complete'}</p></div>
      <svg class="ring" viewBox="0 0 64 64" role="img" aria-label="${pct}% complete"><circle cx="32" cy="32" r="26" class="rg-bg"/><circle cx="32" cy="32" r="26" class="rg-fg" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct / 100)).toFixed(1)}"/><text x="32" y="37" text-anchor="middle">${pct}%</text></svg></div>
      <div class="setup-list">${items.map(i => `<div class="setup-row ${i[1] ? 'done' : ''}"><span class="tick">${i[1] ? ic('check') : ''}</span><span class="t">${esc(i[0])}</span>${i[1] ? '' : `<button class="btn sm" data-go="${i[2]}">Fix</button>`}</div>`).join('')}</div>
      <div class="last-saved" id="lastSaved"></div></div>`;
    const grid = $('.stat-grid', v); if (grid) grid.insertAdjacentHTML('afterend', html);
    $$('[data-go]', v).forEach(a => a.onclick = () => go(a.dataset.go));
    api('GET', '/api/admin/backups').then(r => {
      const b = (r.backups || [])[0], el = $('#lastSaved'); if (!el) return;
      el.innerHTML = b ? `Last change saved <b>${new Date(b.createdAt).toLocaleString()}</b> · ${esc(REASON[b.reason] || b.reason || 'Update')}` : 'No changes saved yet.';
    }).catch(() => {});
  };
}

/* ---- command palette ---- */
function paletteItems() {
  const it = ROUTES.map(r => ({ t: 'Go to ' + r.t, g: r.g || 'Dashboard', run: () => go(r.id) }));
  const act = (t, fn) => it.push({ t, g: 'Action', run: fn });
  act('Add service', () => { go('services'); setTimeout(() => serviceModal(), 80); });
  act('Add client feedback', () => { go('reviews'); setTimeout(() => reviewModal(), 80); });
  act('Add feedback category', () => { go('reviews'); setTimeout(() => catModal(), 80); });
  act('Download full backup', () => { go('backup'); setTimeout(() => { const b = $('#dlBk'); if (b) b.click(); }, 150); });
  act('Toggle light / dark admin theme', () => { const b = $('#adminThemeBtn'); if (b) b.click(); });
  act('Open website in new tab', () => window.open('/', '_blank', 'noopener'));
  if (S.route === 'studio') { act('Save & publish design', () => { const b = $('#stSave'); if (b && !b.disabled) b.click(); else toast('No unsaved design changes'); }); act('Undo last design change', () => histGo(-1)); }
  act('Sign out', () => doLogout());
  return it;
}
const fuzzy = (q, t) => { q = q.toLowerCase(); t = t.toLowerCase(); if (!q) return 1; if (t.includes(q)) return 100 - t.indexOf(q); let i = 0, sc = 0; for (const ch of t) { if (ch === q[i]) { i++; sc++; } } return i === q.length ? sc : 0; };
function openPalette() {
  if ($('#cmdk') || $('#appShell').hidden) return;
  const all = paletteItems(), prev = document.activeElement; let list = all, sel = 0;
  const w = document.createElement('div'); w.id = 'cmdk'; w.className = 'cmdk';
  w.innerHTML = `<div class="cmdk-back"></div><div class="cmdk-box" role="dialog" aria-modal="true" aria-label="Command palette"><input class="cmdk-in" placeholder="Type a page or action…" aria-label="Search commands" autocomplete="off"><div class="cmdk-list" role="listbox"></div><div class="cmdk-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> run</span><span><kbd>Esc</kbd> close</span></div></div>`;
  document.body.appendChild(w);
  const inp = $('.cmdk-in', w), box = $('.cmdk-list', w);
  const close = () => { w.remove(); if (prev && prev.focus) prev.focus(); };
  const draw = () => { box.innerHTML = list.length ? list.map((x, i) => `<div class="cmdk-item ${i === sel ? 'on' : ''}" role="option" data-i="${i}" aria-selected="${i === sel}"><span>${esc(x.t)}</span><em>${esc(x.g)}</em></div>`).join('') : '<div class="cmdk-empty">No matches</div>'; const on = $('.on', box); if (on) on.scrollIntoView({ block: 'nearest' }); };
  const run = i => { const x = list[i]; if (!x) return; close(); x.run(); };
  inp.addEventListener('input', () => { const q = inp.value.trim(); list = all.map(x => [fuzzy(q, x.t), x]).filter(a => a[0] > 0).sort((a, b) => b[0] - a[0]).map(a => a[1]); sel = 0; draw(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(list.length - 1, sel + 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
  });
  box.addEventListener('click', e => { const i = e.target.closest('[data-i]'); if (i) run(+i.dataset.i); });
  $('.cmdk-back', w).onclick = close;
  draw(); inp.focus();
}
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#cmdk') ? $('#cmdk').remove() : openPalette(); } });
{ const b = $('#cmdBtn'); if (b) b.onclick = openPalette; }

/* ---- mobile tab bar: highlight current page ---- */
function markTab() {
  const id = location.hash.replace('#/', '') || 'overview';
  const map = { overview: 'overview', hero: 'services', about: 'services', services: 'services', reviews: 'services', partners: 'services', studio: 'studio', brand: 'brand', security: 'brand', backup: 'brand', extras: 'services' };
  $$('#tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === map[id]));
}
window.addEventListener('hashchange', markTab); markTab();

/* =====================================================================
   v6 step 5 — drag & drop ordering, list search / filter, duplicate,
   image size feedback
   ===================================================================== */
const LISTS = {
  services: { sel: '.items', item: '.item', label: 'services', dupPath: '/api/admin/services' },
  reviews: { sel: '.items', item: '.item', label: 'feedback', dupPath: '/api/admin/reviews' },
  partners: { sel: '.partner-grid', item: '.pcard', label: 'partners', grid: true }
};
const itemIndex = el => { const k = el.querySelector('[data-edit]') || el.querySelector('[data-mv]'); return k ? +(k.dataset.edit != null ? k.dataset.edit : k.dataset.mv) : -1; };

function enhanceList(col, v) {
  const cfg = LISTS[col], box = $(cfg.sel, v); if (!box) return;
  const list = D()[col] || [], items = () => $$(cfg.item, box);
  let filtering = false;
  // grip handle + duplicate button
  items().forEach(it => {
    it.insertAdjacentHTML('afterbegin', '<span class="grip" title="Drag to reorder" aria-label="Drag to reorder"><svg viewBox="0 0 24 24" width="16" height="16"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></span>');
    const acts = $('.acts', it), i = itemIndex(it);
    if (cfg.dupPath && acts && i >= 0) acts.insertAdjacentHTML('afterbegin', `<button class="icon-btn" data-dup="${i}" aria-label="Duplicate" title="Duplicate">${ic('plus')}</button>`);
  });
  // search + filter bar
  const cats = col === 'reviews' ? [...new Set(list.map(r => r.category || 'Common'))] : [];
  box.insertAdjacentHTML('beforebegin', `<div class="list-tools"><input type="search" class="inp list-search" placeholder="Search ${cfg.label}…" aria-label="Search ${cfg.label}">${cats.length > 1 ? `<select class="inp list-cat" aria-label="Filter by category"><option value="">All categories</option>${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select>` : ''}<span class="list-count" aria-live="polite"></span></div>`);
  const sIn = $('.list-search', v.parentNode || v) || $('.list-search'), cSel = $('.list-cat'), cnt = $('.list-count');
  const apply = () => {
    const q = sIn.value.trim().toLowerCase(), c = cSel ? cSel.value : '';
    filtering = !!(q || c); let shown = 0;
    items().forEach(it => {
      const i = itemIndex(it), r = list[i] || {};
      const ok = (!q || it.textContent.toLowerCase().includes(q)) && (!c || (r.category || 'Common') === c);
      it.hidden = !ok; if (ok) shown++;
    });
    box.classList.toggle('is-filtered', filtering);
    cnt.textContent = filtering ? shown + ' of ' + list.length : '';
  };
  sIn.addEventListener('input', apply); if (cSel) cSel.addEventListener('change', apply);
  // duplicate
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-dup]'); if (!b) return;
    const s = list[+b.dataset.dup]; if (!s) return;
    const body = col === 'services'
      ? { title: 'Copy of ' + s.title, category: s.category, bookingUrl: s.bookingUrl, shortDesc: s.shortDesc, fullDetails: s.fullDetails, features: Array.isArray(s.features) ? s.features.join(',') : (s.features || '') }
      : { name: s.name, role: s.role, category: s.category, rating: s.rating, comment: s.comment };
    act(null, async () => { await api('POST', cfg.dupPath, body); await refreshData(); route(); }, 'Duplicated');
  });
  // drag & drop (mouse / trackpad; touch devices keep the arrow buttons)
  let drag = null;
  box.addEventListener('pointerdown', e => { const g = e.target.closest('.grip'); const it = g && g.closest(cfg.item); if (it) it.draggable = !filtering; });
  box.addEventListener('dragstart', e => {
    const it = e.target.closest && e.target.closest(cfg.item);
    if (!it || !it.draggable || filtering) { e.preventDefault(); return; }
    drag = it; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', 'x'); } catch (x) {}
    setTimeout(() => it.classList.add('dragging'), 0);
  });
  box.addEventListener('dragover', e => {
    if (!drag) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    const t = e.target.closest(cfg.item); if (!t || t === drag || t.parentNode !== box) return;
    const r = t.getBoundingClientRect();
    const after = cfg.grid ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
    box.insertBefore(drag, after ? t.nextSibling : t);
  });
  box.addEventListener('dragend', async () => {
    if (!drag) return; const it = drag; drag = null; it.classList.remove('dragging'); it.draggable = false;
    const order = items().map(itemIndex), before = list.map((_, i) => i);
    if (order.join() === before.join()) return;
    try {
      await api('PUT', '/api/admin/reorder/' + col, { ids: order.map(i => list[i].id) });
      await refreshData(); route(); toast('Order saved');
    } catch (err) { route(); toast(err.message || 'Could not save the new order', 'err'); }
  });
}
['services', 'reviews', 'partners'].forEach(col => {
  const base = VIEWS[col];
  VIEWS[col] = function (v) { base(v); enhanceList(col, v); };
});

/* image optimisation feedback */
{
  const baseRead = readImage;
  readImage = async function (file, maxDim) {
    const out = await baseRead(file, maxDim);
    try {
      const after = Math.round(out.length * 0.75), before = file.size;
      if (before > 150 * 1024 && after < before * 0.9) toast(`Image optimised: ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB`);
    } catch (e) {}
    return out;
  };
}

/* =====================================================================
   v6 step 6 — FAQ / How it works / Final CTA pages, SEO fields,
   forced default-password change
   ===================================================================== */
ROUTES.splice(ROUTES.findIndex(r => r.id === 'partners') + 1, 0, { id: 'extras', t: 'FAQ & Process', i: 'layout' });
Object.assign(REASON, { 'process-add': 'Step added', 'process-edit': 'Step edited', 'process-delete': 'Step removed', 'faqs-add': 'FAQ added', 'faqs-edit': 'FAQ edited', 'faqs-delete': 'FAQ removed', 'final-cta': 'Final call-to-action edited', 'reorder-process': 'Steps reordered', 'reorder-faqs': 'FAQs reordered' });
TXT.push(['processTitle', 'How it works: title', 'How it works'], ['processSub', 'How it works: subtitle', 'A simple path from the first call to visible results.'], ['faqTitle', 'FAQ: title', 'Frequently asked questions']);

const EXTRA_CFG = {
  process: { api: 'process', a: ['title', 'Step title', 120], b: ['text', 'What happens in this step', 600], noun: 'step' },
  faqs: { api: 'faqs', a: ['q', 'Question', 200], b: ['a', 'Answer', 1500], noun: 'FAQ' }
};
function extraModal(col, item) {
  const c = EXTRA_CFG[col], edit = !!item; item = item || {};
  modal({
    title: (edit ? 'Edit ' : 'Add ') + c.noun, okText: edit ? 'Save changes' : 'Add ' + c.noun,
    body: `<div class="stack">${fld('xA', c.a[1], item[c.a[0]], { max: c.a[2] })}${fld('xB', c.b[1], item[c.b[0]], { area: 1, rows: 5 })}</div>`,
    onOk: async () => {
      const b = { [c.a[0]]: val('xA'), [c.b[0]]: $('#xB').value.trim() };
      if (!b[c.a[0]]) throw new Error('Please fill in the ' + c.a[1].toLowerCase() + '.');
      if (edit) await api('PUT', '/api/admin/' + c.api + '/' + item.id, b); else await api('POST', '/api/admin/' + c.api, b);
      await refreshData(); route(); toast(edit ? 'Saved' : 'Added');
    }
  });
}
VIEWS.extras = v => {
  const d = D(), cta = d.finalCta || {};
  const block = (col, title, sub, empty) => {
    const c = EXTRA_CFG[col], list = d[col] || [];
    return `<div class="card" style="margin-bottom:1.2rem"><div class="card-head"><div><h3>${title}</h3><p>${sub}</p></div><button class="btn primary" data-add="${col}">${ic('plus')} Add ${c.noun}</button></div>` +
      (list.length ? `<div class="items" style="padding:0 1.2rem 1.2rem">${list.map((x, i) => `<div class="item"><div class="body" data-edit="${col}:${i}" style="cursor:pointer"><b>${esc(x[c.a[0]])}</b><span>${esc(String(x[c.b[0]] || '').slice(0, 140))}</span></div>
        <div class="acts"><button class="icon-btn" data-mv="${col}:${i}" data-d="-1" aria-label="Move up" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ic('up')}</button><button class="icon-btn" data-mv="${col}:${i}" data-d="1" aria-label="Move down" ${i === list.length - 1 ? 'disabled style="opacity:.3"' : ''}>${ic('down')}</button>
        <button class="icon-btn" data-edit="${col}:${i}" aria-label="Edit">${ic('edit')}</button><button class="icon-btn bad" data-del="${col}:${i}" aria-label="Delete">${ic('trash')}</button></div></div>`).join('')}</div>`
        : `<div class="empty"><b>${empty}</b>The section stays hidden on your website until you add one.</div>`) + `</div>`;
  };
  v.innerHTML = intro('FAQ & Process', 'Extra sections that build trust and answer doubts. Each one is hidden on the website while it is empty.') +
    block('process', 'How it works', 'Numbered steps, shown as cards in order.', 'No steps yet') +
    block('faqs', 'Frequently asked questions', 'Expandable answers. Also helps Google show your FAQ in search results.', 'No questions yet') +
    `<div class="card"><div class="card-head"><div><h3>Final call-to-action banner</h3><p>A bold closing banner before the footer. Leave the title empty to hide it.</p></div></div><div class="stack">
      <div class="grid2">${fld('cTitle', 'Banner title', cta.title)}${fld('cBtn', 'Button text', cta.buttonText, { ph: 'Book a Consultation' })}</div>
      ${fld('cText', 'Short supporting text', cta.text)}${fld('cUrl', 'Button link (optional)', cta.buttonUrl, { type: 'url', ph: 'Empty = your booking link from Brand & Contact' })}</div>
      <div class="savebar"><button class="btn primary" id="saveCta">${ic('check')} Save banner</button></div></div>`;
  const ref = el => { const [col, i] = el.split(':'); return [col, (d[col] || [])[+i]]; };
  $$('[data-add]', v).forEach(b => b.onclick = () => extraModal(b.dataset.add));
  $$('[data-edit]', v).forEach(b => b.onclick = () => { const [col, it] = ref(b.dataset.edit); if (it) extraModal(col, it); });
  $$('[data-mv]', v).forEach(b => b.onclick = () => { const [col, i] = b.dataset.mv.split(':'); act(null, () => reorder(col, +i, +b.dataset.d)); });
  $$('[data-del]', v).forEach(b => b.onclick = async () => {
    const [col, it] = ref(b.dataset.del); if (!it) return;
    if (await confirmBox('Delete this ' + EXTRA_CFG[col].noun + '?', 'Delete')) await act(null, async () => { await api('DELETE', '/api/admin/' + EXTRA_CFG[col].api + '/' + it.id); await refreshData(); route(); }, 'Deleted');
  });
  $('#saveCta').onclick = e => act(e.currentTarget, async () => {
    await api('PUT', '/api/admin/final-cta', { title: val('cTitle'), text: val('cText'), buttonText: val('cBtn'), buttonUrl: val('cUrl') }); await refreshData();
  }, 'Banner saved');
};

/* SEO + share image on Brand & Contact */
{
  const base = VIEWS.brand;
  VIEWS.brand = function (v) {
    base(v);
    const s = D().settings || {}; let og = '';
    v.insertAdjacentHTML('beforeend', `<div class="card" id="seoCard" style="margin-top:1.2rem"><div class="card-head"><div><h3>Search & social sharing</h3><p>Controls how your link looks on Google, WhatsApp and Facebook.</p></div></div><div class="stack">
      ${fld('bSeo', 'Search description', s.seoDescription, { area: 1, rows: 3, hint: 'Up to 300 characters. Empty = your hero summary is used.' })}
      ${dropHtml('ogImg', 'Share image', /^data:/.test(s.ogImage || '') ? s.ogImage : '', 'Best size 1200 × 630')}</div>
      <div class="savebar"><button class="btn primary" id="saveSeo">${ic('check')} Save sharing info</button></div></div>`);
    bindDrops($('#seoCard'), { ogImg: 1200 }, (id, url) => { og = url; });
    $('#saveSeo').onclick = e => act(e.currentTarget, async () => {
      const b = { seoDescription: val('bSeo') }; if (og) b.ogImageBase64 = og;
      await api('PUT', '/api/admin/settings', b); og = ''; await refreshData();
    }, 'Sharing info saved');
  };
}

/* forced password change while the default password is active */
function forcePasswordModal() {
  if ($('#forcePw')) return;
  const w = document.createElement('div'); w.id = 'forcePw'; w.className = 'cmdk';
  w.innerHTML = `<div class="cmdk-back"></div><form class="cmdk-box force-pw" role="dialog" aria-modal="true" aria-labelledby="fpT">
    <h3 id="fpT">Set a new admin password</h3><p>You are still using the default password, which is visible in the public source code. Choose your own before you continue.</p>
    <div class="stack">${fld('fp1', 'New password', '', { type: 'password', hint: 'At least 10 characters' })}<div class="pw-meter"><i id="fpBar"></i></div>${fld('fp2', 'Confirm new password', '', { type: 'password' })}</div>
    <div class="login-err" id="fpErr" role="alert"></div><button class="btn primary block" type="submit" id="fpBtn">${ic('lock')} Save password</button></form>`;
  document.body.appendChild(w);
  const f = $('form', w); setTimeout(() => $('#fp1').focus(), 30);
  $('#fp1').oninput = e => { const p = e.target.value; let sc = 0; if (p.length >= 10) sc++; if (p.length >= 14) sc++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) sc++; if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) sc++; $('#fpBar').style.width = sc * 25 + '%'; };
  f.addEventListener('submit', async e => {
    e.preventDefault(); const a = $('#fp1').value, b = $('#fp2').value, err = $('#fpErr'); err.textContent = '';
    if (a.length < 10) return err.textContent = 'Please use at least 10 characters.';
    if (a === 'Consult@2026#Secure') return err.textContent = 'That is the default password. Choose a different one.';
    if (a !== b) return err.textContent = 'The two passwords do not match.';
    await act($('#fpBtn'), async () => { await api('PUT', '/api/admin/settings', { newPassword: a }); await refreshData(); w.remove(); route(); }, 'Password updated. You are all set.');
  });
}
{
  const baseInit = initApp;
  initApp = function () { baseInit(); if (S.stats && S.stats.defaultPassword) forcePasswordModal(); };
}


/* =====================================================================
   v6 step 7 — more presets, main-colour changer, instant preset preview
   ===================================================================== */
PRESETS.push(
  ['Sunset Amber', ['#F59E0B', '#F97316', '#120D05', '#1D150A', '#FFF7E8', '#C7AD84', '#FFFBF2', '#FFFFFF', '#261A05', '#7A6640']],
  ['Ocean Teal', ['#0EA5A4', '#22D3EE', '#051214', '#0B1D20', '#E8FBFB', '#8DB8BA', '#F2FBFB', '#FFFFFF', '#062226', '#44696C']],
  ['Violet Dream', ['#8B5CF6', '#EC4899', '#0C0716', '#160E24', '#F5F0FF', '#A99BC9', '#FAF7FF', '#FFFFFF', '#1B0F33', '#67597F']],
  ['Crimson Noir', ['#DC2626', '#F97316', '#0B0606', '#170D0D', '#FBEFEF', '#B79A9A', '#FFF6F6', '#FFFFFF', '#240A0A', '#7A4B4B']],
  ['Forest Sage', ['#4D7C0F', '#84CC16', '#0A1008', '#121B0E', '#F1F7E8', '#9DB38A', '#F6FAF0', '#FFFFFF', '#14210A', '#566B45']],
  ['Slate Corporate', ['#475569', '#0EA5E9', '#0B1018', '#111A26', '#EEF2F7', '#94A3B8', '#F1F5F9', '#FFFFFF', '#0F172A', '#475569']],
  ['Coral Peach', ['#FF6B4A', '#FFB84D', '#140A07', '#20120D', '#FFF3EE', '#C9A394', '#FFF8F4', '#FFFFFF', '#2B120A', '#7C5444']],
  ['Cyber Mint', ['#00B386', '#7C3AED', '#04070D', '#0A1020', '#EAFBF6', '#84A8A0', '#F3FBF8', '#FFFFFF', '#062018', '#3F6B5E']]
);
const MAIN_SWATCHES = ['#6366F1', '#2563EB', '#0EA5E9', '#14B8A6', '#10B981', '#84CC16', '#F59E0B', '#F97316', '#EF4444', '#E11D48', '#EC4899', '#8B5CF6'];
const colOr = (k, d) => { const v = getP(S.design, 'global.' + k); return HEXRE.test(v || '') ? (v.length === 4 ? '#' + v.slice(1).split('').map(c => c + c).join('') : v) : d; };
function syncPresetUI() {
  const a = $('#pmPrimary'), b = $('#pmAccent'); if (!a || !b) return;
  a.value = colOr('primary', '#6366f1'); b.value = colOr('accent', '#8b5cf6');
  const cur = ['primary', 'accent', 'bgDark', 'bgLight'].map(k => String(getP(S.design, 'global.' + k) || '').toLowerCase());
  $$('[data-preset]').forEach(c => {
    const v = PRESETS[+c.dataset.preset][1], match = [v[0], v[1], v[2], v[6]].every((x, i) => x.toLowerCase() === cur[i]);
    c.classList.toggle('on', match);
  });
  $$('[data-pc]').forEach(x => x.classList.toggle('on', x.dataset.pc.toLowerCase() === a.value.toLowerCase()));
}
{
  const br = renderStudioControls;
  renderStudioControls = function () { br(); syncPresetUI(); };
  const base = VIEWS.studio;
  VIEWS.studio = function (v) {
    base(v);
    const grid = $('#presetBox .preset-grid'); if (!grid) return;
    grid.insertAdjacentHTML('beforebegin', `<div class="pm-box"><div class="pm-row">
        <label>Main colour <input type="color" id="pmPrimary" aria-label="Main colour"></label>
        <label>Accent <input type="color" id="pmAccent" aria-label="Accent colour"></label></div>
      <div class="pm-swatches" role="group" aria-label="Quick main colours">${MAIN_SWATCHES.map(c => `<button type="button" data-pc="${c}" style="background:${c}" title="${c}" aria-label="Use ${c}"></button>`).join('')}</div>
      <p class="pm-hint">Pick any preset, then fine-tune the main colour here. The preview updates instantly.</p></div>`);
    const setCol = (k, val, final) => { setP(S.design, 'global.' + k, val); studioChanged(); if (final) renderStudioControls(); };
    const pa = $('#pmPrimary'), pb = $('#pmAccent');
    pa.addEventListener('input', () => setCol('primary', pa.value)); pa.addEventListener('change', () => setCol('primary', pa.value, true));
    pb.addEventListener('input', () => setCol('accent', pb.value)); pb.addEventListener('change', () => setCol('accent', pb.value, true));
    $('.pm-swatches').addEventListener('click', e => { const b = e.target.closest('[data-pc]'); if (b) setCol('primary', b.dataset.pc, true); });
    syncPresetUI();
  };
}
