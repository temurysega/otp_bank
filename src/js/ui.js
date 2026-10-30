/* Общие элементы интерфейса: форматирование, иконки, аватары, модальные окна, тосты и эффекты. */
(function () {
  'use strict';
  const OM = (window.OM = window.OM || {});
  const D = OM.DATA;

  // ---------- форматирование ----------
  OM.fmt = (n) => Math.round(n).toLocaleString('ru-RU');
  OM.num = (n, digits = 1) => n.toLocaleString('ru-RU', { maximumFractionDigits: digits });
  OM.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  OM.plural = (n, forms) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  };
  OM.when = (t) => {
    const d = Math.floor((Date.now() - t) / 864e5);
    const h = Math.floor((Date.now() - t) / 36e5);
    if (h < 1) return 'только что';
    if (d < 1) return h + ' ' + OM.plural(h, ['час', 'часа', 'часов']) + ' назад';
    if (d === 1) return 'вчера';
    if (d < 7) return d + ' ' + OM.plural(d, ['день', 'дня', 'дней']) + ' назад';
    return new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  };
  OM.firstName = (p) => (p ? p.name.split(' ')[0] : '');
  OM.cur = { coin: ['Коин', 'Коина', 'Коинов'], ru: ['РуКоин', 'РуКоина', 'РуКоинов'] };
  OM.curName = (cur, n) => OM.plural(n, OM.cur[cur]);

  // ---------- иконки (линейные, 24×24) ----------
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
    office: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"/><path d="M10 21v-3h4v3"/>',
    hanger: '<path d="M12 7a2 2 0 1 1 2-2c0 1.2-2 1.8-2 3.2"/><path d="M12 8.2 3.5 14.4A1.5 1.5 0 0 0 4.4 17h15.2a1.5 1.5 0 0 0 .9-2.6L12 8.2Z"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c3 .2 5.5 2.7 5.5 5.8"/>',
    vote: '<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.6l5.8-.8L12 3.5Z"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8c-1.5-3-5-3.5-5-1.2C7 8 9.5 8 12 8Zm0 0c1.5-3 5-3.5 5-1.2C17 8 14.5 8 12 8Z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10C19.5 15.4 12 20 12 20Z"/>',
    spark: '<path d="M12 3c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8Z"/>',
    flame: '<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.1 2-5 3.4-6.5.5 1.7 1.4 2.7 2.4 3.1C10.6 7.6 12.4 4.5 15 3c-.5 2.7.6 4.6 2 6.2 1.3 1.5 2 3.1 2 5.2C19 18.2 15.9 21 12 21Z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    play: '<path d="M7 4.8v14.4a1 1 0 0 0 1.5.9l11.4-7.2a1 1 0 0 0 0-1.7L8.5 3.9A1 1 0 0 0 7 4.8Z"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.6l5.8-.8L12 3.5Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20.5V16h-4.5"/>',
    door: '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21"/><path d="M3.5 21h17"/><circle cx="14.5" cy="12.5" r=".9" fill="currentColor"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5a3.5 3.5 0 0 0 3.8 4M16 6h3.5a3.5 3.5 0 0 1-3.8 4"/><path d="M12 13v4M8.5 21h7M9.5 17h5v4h-5z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.8.7 1.3 1.6 1.3 2.6V17h5v-.8c0-1 .5-1.9 1.3-2.6A6 6 0 0 0 12 3Z"/>',
    coins: '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.7-2.7-3-6-3"/>',
    swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9" fill="currentColor"/>',
    paw: '<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6.5" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M12 11.5c-3 0-5.5 3.7-5.5 6 0 1.6 1.4 2.5 3 2.5 1 0 1.6-.6 2.5-.6s1.5.6 2.5.6c1.6 0 3-.9 3-2.5 0-2.3-2.5-6-5.5-6Z"/>',
    send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z"/>',
    chat: '<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16H10l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5Z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    party: '<path d="M4 20 8.5 7.5 16.5 15.5 4 20Z"/><path d="M14 4.5c.5 1-.1 2-1 2.5M19.5 10c-1-.5-2 .1-2.5 1M17 3.5l.6 1.3M20.5 7l-1.3.6"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.4 3.2 7.7 7.5 9 4.3-1.3 7.5-4.6 7.5-9V6L12 3Z"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5L4 5Z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>',
    card: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M3.5 9.5h17M8 14h4"/>',
    hammer: '<path d="m14 4 6 6-3 3-6-6 3-3ZM11 7l-7.5 7.5a2.1 2.1 0 0 0 3 3L14 10"/>',
    cube: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z"/><path d="M9 4v14M15 6v14"/>',
    table: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>',
    logout: '<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9v.5M12 17.2v.1"/>',
  };
  OM.icon = (name, size, sw) =>
    `<svg width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;

  OM.coin = (cur, size) => {
    const s = size || 22;
    return `<span class="coin coin-${cur}" style="width:${s}px;height:${s}px;font-size:${Math.round(s * 0.5)}px" aria-hidden="true">${cur === 'ru' ? 'Р' : 'К'}</span>`;
  };
  OM.money = (n, cur, size) => `<span class="money tnum">${OM.fmt(n)} ${OM.coin(cur, size || 20)}</span>`;

  OM.logo = () =>
    `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11.5" fill="none" stroke="#222" stroke-width="6"/><circle cx="16" cy="16" r="3.6" fill="#C1FF05"/></svg>`;

  // ---------- аватар в круге ----------
  OM.ava = (p, size, opt) => {
    opt = opt || {};
    if (!p) return '';
    const bd = OM.avatar.BACKDROPS[(p.prof && p.prof.backdrop) || 'lime'] || OM.avatar.BACKDROPS.lime;
    const frame = opt.frame === false ? 'none' : (p.prof && p.prof.frame) || 'none';
    const title = opt.title === false ? '' : ` title="${OM.esc(p.name)}"`;
    return `<span class="ava-w f-${frame}" style="--s:${size || 44}px"${title}><span class="ava" style="--ab1:${bd.c1};--ab2:${bd.c2}">${OM.avatar.svg(p.av, { view: 'bust' })}</span></span>`;
  };

  OM.catBadge = (cat) => {
    const c = D.cats[cat];
    return c ? `<span class="cat cat-${cat}"><i></i>${c.name}</span>` : '';
  };

  // Карточка профиля в духе Telegram: цвет, узор, рамка, эмодзи-статус
  OM.tgCard = (p, opt) => {
    opt = opt || {};
    const prof = p.prof || {};
    const bd = OM.avatar.BACKDROPS[prof.backdrop] || OM.avatar.BACKDROPS.lime;
    const size = opt.size || 140;
    const w = opt.w || 400, h = opt.h || 320;
    const bg = OM.avatar.backdrop(prof.backdrop, prof.pattern, { w, h, cy: opt.cy || h * 0.36, r0: size * 0.55 });
    return `<div class="tg ${opt.cls || ''}" data-ink="${bd.ink}" style="--tg-ink:${bd.ink === 'light' ? '#fff' : '#222'}">
      <div class="tg-bg">${bg}</div>
      <div class="tg-ava">${OM.ava(p, size, { title: false })}</div>
      ${opt.name === false ? '' : `<div class="tg-name">${OM.esc(p.name)}${prof.emoji ? ` <span class="emoji">${prof.emoji}</span>` : ''}</div>`}
      ${opt.sub !== false ? `<div class="tg-sub">${OM.esc(opt.sub || p.role + ' · ' + p.team)}</div>` : ''}
      ${opt.badges ? `<div class="tg-badges">${opt.badges}</div>` : ''}
      ${opt.showcase ? `<div class="tg-showcase">${opt.showcase}</div>` : ''}
      ${opt.actions ? `<div class="tg-actions">${opt.actions}</div>` : ''}
    </div>`;
  };

  // ---------- модальные окна ----------
  let modalStack = [];
  OM.modal = {
    open(o) {
      const root = document.getElementById('modal-root');
      const ov = document.createElement('div');
      ov.className = 'modal-overlay';
      ov.innerHTML = `<div class="modal ${o.size ? 'm-' + o.size : ''}" role="dialog" aria-modal="true" aria-label="${OM.esc(o.label || o.title || 'Окно')}">
        <button class="modal-x" data-close aria-label="Закрыть">${OM.icon('x', 20)}</button>
        <div class="modal-content"></div></div>`;
      root.appendChild(ov);
      const box = ov.querySelector('.modal');
      const content = ov.querySelector('.modal-content');
      const entry = { ov, box, content, onClose: o.onClose };
      modalStack.push(entry);
      const render = (html) => { content.innerHTML = html; };
      render(typeof o.html === 'function' ? o.html() : o.html || '');
      ov.addEventListener('mousedown', (e) => { if (e.target === ov) OM.modal.close(entry); });
      ov.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) OM.modal.close(entry); });
      document.body.style.overflow = 'hidden';
      if (o.onMount) o.onMount(content, entry, render);
      setTimeout(() => {
        const f = box.querySelector('[autofocus]');
        if (f) f.focus();
      }, 60);
      return entry;
    },
    close(entry) {
      entry = entry || modalStack[modalStack.length - 1];
      if (!entry) return;
      modalStack = modalStack.filter((m) => m !== entry);
      entry.ov.classList.add('closing');
      setTimeout(() => entry.ov.remove(), 160);
      if (!modalStack.length) document.body.style.overflow = '';
      if (entry.onClose) entry.onClose();
    },
    closeAll() { while (modalStack.length) OM.modal.close(); },
    get open_() { return modalStack.length > 0; },
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.querySelector('.menu')) { OM.closeMenu(); return; }
      if (modalStack.length) OM.modal.close();
    }
  });

  // ---------- выпадающее меню ----------
  OM.openMenu = (anchor, html, onMount) => {
    OM.closeMenu();
    const m = document.createElement('div');
    m.className = 'menu';
    m.innerHTML = html;
    document.body.appendChild(m);
    const r = anchor.getBoundingClientRect();
    const w = m.offsetWidth;
    m.style.top = r.bottom + 8 + 'px';
    m.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w)) + 'px';
    setTimeout(() => {
      document.addEventListener('click', OM._menuAway = (e) => { if (!m.contains(e.target)) OM.closeMenu(); });
    }, 0);
    if (onMount) onMount(m);
    return m;
  };
  OM.closeMenu = () => {
    document.querySelectorAll('.menu').forEach((m) => m.remove());
    if (OM._menuAway) document.removeEventListener('click', OM._menuAway);
    OM._menuAway = null;
  };

  // ---------- тосты ----------
  OM.toast = (html, opt) => {
    opt = opt || {};
    const root = document.getElementById('toast-root');
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span class="toast-ic">${opt.coin ? OM.coin(opt.coin, 22) : OM.icon(opt.icon || 'check', 18, 2.2)}</span><span>${html}</span>`;
    root.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, opt.ms || 3200);
  };

  // ---------- подсказки для графиков ----------
  const tip = () => document.getElementById('tooltip');
  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    const t = tip();
    if (!t) return;
    if (!el) { t.hidden = true; return; }
    t.innerHTML = el.getAttribute('data-tip');
    t.hidden = false;
  });
  document.addEventListener('mousemove', (e) => {
    const t = tip();
    if (!t || t.hidden) return;
    const w = t.offsetWidth, h = t.offsetHeight;
    let x = e.clientX + 14, y = e.clientY - h - 12;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - 14;
    if (y < 8) y = e.clientY + 18;
    t.style.left = x + 'px';
    t.style.top = y + 'px';
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    const t = tip();
    if (!t || !el) return;
    t.innerHTML = el.getAttribute('data-tip');
    t.hidden = false;
    const r = el.getBoundingClientRect();
    t.style.left = Math.min(window.innerWidth - t.offsetWidth - 8, r.left) + 'px';
    t.style.top = Math.max(8, r.top - t.offsetHeight - 8) + 'px';
  });
  document.addEventListener('focusout', () => { const t = tip(); if (t) t.hidden = true; });

  // ---------- эффекты ----------
  OM.fx = {
    confetti(opt) {
      opt = opt || {};
      if (OM.state && OM.state.prefs && (OM.state.prefs.quiet || OM.state.prefs.noConfetti)) return;
      const cv = document.createElement('canvas');
      cv.className = 'confetti-canvas';
      document.body.appendChild(cv);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
      const ctx = cv.getContext('2d');
      ctx.scale(dpr, dpr);
      const colors = ['#C1FF05', '#9E6FC3', '#80C0FA', '#222222', '#FFD84D', '#FFFFFF'];
      const ox = opt.x != null ? opt.x : innerWidth / 2, oy = opt.y != null ? opt.y : innerHeight * 0.35;
      const parts = Array.from({ length: opt.n || 140 }, () => {
        const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
        return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[(Math.random() * colors.length) | 0], round: Math.random() < 0.3 };
      });
      let frames = 0;
      (function tick() {
        frames++;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        parts.forEach((p) => {
          p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
          if (p.c === '#FFFFFF') { ctx.strokeStyle = '#DEDFE1'; ctx.lineWidth = 1; }
          if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill(); }
          else { ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); if (p.c === '#FFFFFF') ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h); }
          ctx.restore();
        });
        if (frames < 150) requestAnimationFrame(tick); else cv.remove();
      })();
    },

    // Коины летят от кнопки к балансу в шапке, затем счётчик досчитывает
    flyCoins(fromRect, cur, from, to) {
      const target = document.querySelector(`[data-bal="${cur}"]`);
      const tr = target ? target.getBoundingClientRect() : { left: innerWidth - 120, top: 20, width: 40, height: 40 };
      const sx = fromRect.left + fromRect.width / 2, sy = fromRect.top + fromRect.height / 2;
      const tx = tr.left + 20, ty = tr.top + tr.height / 2;
      const n = 12;
      for (let i = 0; i < n; i++) {
        const el = document.createElement('div');
        el.className = 'fly-coin';
        el.innerHTML = OM.coin(cur, 26);
        el.style.left = sx - 13 + 'px';
        el.style.top = sy - 13 + 'px';
        document.body.appendChild(el);
        const dx = (Math.random() - 0.5) * 140, dy = -40 - Math.random() * 90;
        el.animate(
          [
            { transform: 'translate(0,0) scale(.6)', opacity: 0 },
            { transform: `translate(${dx}px,${dy}px) scale(1.1)`, opacity: 1, offset: 0.3 },
            { transform: `translate(${tx - sx}px,${ty - sy}px) scale(.55)`, opacity: 0.9 },
          ],
          { duration: 900 + i * 45, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' }
        ).onfinish = () => el.remove();
      }
      setTimeout(() => {
        const t = document.querySelector(`[data-bal="${cur}"]`);
        if (!t) return;
        t.classList.remove('bump'); void t.offsetWidth; t.classList.add('bump');
        const num = t.querySelector('.bal-num');
        if (num && from != null) OM.fx.countUp(num, from, to, 700);
      }, 900);
    },

    countUp(el, from, to, ms) {
      const t0 = performance.now();
      (function step(t) {
        const k = Math.min(1, (t - t0) / (ms || 600));
        const e = 1 - Math.pow(1 - k, 3);
        el.textContent = OM.fmt(from + (to - from) * e);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    },
  };

  // «Тыц»: кольцо и искры в точке каждого клика по интерактивному элементу
  const TAP_TARGET = 'button, a, [role="button"], [data-act], [data-person], [data-login], .item, .zone, .prod, .pcard, .acc, .swatch, .chip, .task, .stage, .office-svg';
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.target.closest) return;
    const t = e.target.closest(TAP_TARGET);
    if (!t || t.disabled || t.closest('.runner-wrap') || (OM.state && OM.state.prefs.quiet)) return;
    const tap = document.createElement('span');
    tap.className = 'tap' + (t.closest('.card-dark, .btn-dark, .reward-call, .winner, .tier.on') ? ' on-dark' : '');
    tap.style.left = e.clientX + 'px';
    tap.style.top = e.clientY + 'px';
    tap.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
    document.body.appendChild(tap);
    setTimeout(() => tap.remove(), 650);
  }, { passive: true });

  // Небольшой SVG «пламени» для стрика
  OM.flameSvg = (lit) =>
    `<svg class="flame ${lit ? 'lit' : ''}" viewBox="0 0 44 54" aria-hidden="true"><path d="M22 52C10.4 52 3 44 3 34.5 3 25 9.6 19.4 13.6 14.6c1 4.8 3.4 7.4 6.2 8.4C18.6 13.8 23.4 5.4 31 1c-1.3 7.4 1.7 12.4 5.4 16.8C39.2 21.4 41 25.8 41 31.4 41 44 33.6 52 22 52Z" fill="${lit ? '#FF8A3D' : '#D9DBDF'}"/><path d="M22 52c-5.6 0-9.4-3.9-9.4-9 0-4.6 3-7.2 5-9.6.7 2.4 1.9 3.6 3.2 4.1.1-4.5 2.9-8.6 6.5-10.6-.6 3.6.9 6 2.6 8.2 1.4 1.8 2.3 3.8 2.3 6.4C32.2 48 27.9 52 22 52Z" fill="${lit ? '#FFD84D' : '#EDEEF0'}"/></svg>`;
})();
