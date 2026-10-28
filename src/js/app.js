/* Каркас: шапка в стиле otpbank.ru, вход и выход, переключение ролей, уведомления, меню, роутер. */
(function () {
  'use strict';
  const OM = window.OM;
  const esc = OM.esc;
  const S = () => OM.state;

  const NAV = [
    ['home', 'Главная', 'home'],
    ['office', 'Офис', 'office'],
    ['wardrobe', 'Гардероб', 'hanger'],
    ['shop', 'Магазин', 'bag'],
    ['colleagues', 'Коллеги', 'people'],
    ['vote', 'Выбор коллег', 'vote'],
    ['bonuses', 'Бонусы', 'gift'],
    ['team', 'Команда', 'chart', true],
  ];
  const TAB = ['home', 'office', 'wardrobe', 'bonuses'];

  const $top = document.getElementById('topbar');
  const $head = document.getElementById('header');
  const $main = document.getElementById('main');
  const $tab = document.getElementById('tabbar');

  function notifs() {
    const s = S();
    const out = [];
    s.pending.forEach((p) => {
      const from = p.from ? OM.person(p.from) : null;
      out.push({
        id: 'n-' + p.id, ic: 'gift', go: '#/bonuses', t: p.t,
        text: from ? `${esc(from.name)} ${from.g === 'f' ? 'назначила' : 'назначил'} вам ${OM.fmt(p.amount)} ${OM.curName(p.cur, p.amount)} · ${esc(p.tier)}` : `${esc(p.text)} — ${OM.fmt(p.amount)} ${OM.curName(p.cur, p.amount)} ждут в бонусах`,
      });
    });
    OM.account.notifs.forEach((n) => out.push(Object.assign({ t: Date.now() - n.ago * 864e5 }, n)));
    if (s.stage === 'voting') out.push({ id: 'n-vote', ic: 'vote', go: '#/vote', t: Date.now() - 2 * 864e5, text: '«Выбор коллег»: голосование открыто до 25-го' });
    s.orders.filter((o) => o.status === 'done' && o.done).slice(0, 2).forEach((o) => out.push({ id: 'n-' + o.id, ic: 'bag', go: '#/bonuses', t: o.done, text: `Заказ «${esc(o.name)}» выдан` }));
    if (s.role === 'manager' && s.mgr.reviews.length) out.push({ id: 'n-rv-' + s.mgr.reviews.length, ic: 'chart', go: '#/team', t: Date.now() - 3 * 36e5, text: `Номинации вашей команды ждут проверки: ${s.mgr.reviews.length}` });
    return out.sort((a, b) => b.t - a.t);
  }

  function paintChrome(route) {
    if (!OM.account) { $top.innerHTML = ''; $head.innerHTML = ''; $tab.innerHTML = ''; return; }
    const s = S();
    route = route || (cur && cur.name) || 'home';
    const me = OM.person('me');
    const unread = notifs().filter((n) => !s.readNotifs.includes(n.id)).length;
    const roles = OM.account.canManage
      ? `<button class="role-tab ${s.role === 'employee' ? 'on' : ''}" data-role="employee" role="tab" aria-selected="${s.role === 'employee'}">Сотрудник</button>
         <button class="role-tab ${s.role === 'manager' ? 'on' : ''}" data-role="manager" role="tab" aria-selected="${s.role === 'manager'}">Руководитель</button>`
      : `<span class="role-tab static">${OM.icon('user', 14)} Кабинет сотрудника</span>`;
    $top.className = 'topbar';
    $top.innerHTML = `<div class="container">
      <div class="role-tabs" role="tablist" aria-label="Режим кабинета">${roles}</div>
      <div class="topbar-links"><button data-act="howItWorks" aria-label="Как это работает">${OM.icon('question', 16)}<span class="hide-m">Как это работает</span></button><button class="quiet hide-m" data-demo-reset>${OM.icon('refresh', 16)} Сбросить демо</button></div>
    </div>`;
    $head.className = 'header' + (window.scrollY > 4 ? ' scrolled' : '');
    $head.innerHTML = `<div class="container">
      <a class="logo" href="#/home" aria-label="ОТП Мания — главная">${OM.logo()}<span class="logo-word"><b>отп</b><i>мания</i></span></a>
      <nav class="nav" aria-label="Разделы">${NAV.filter((n) => !n[3] || OM.account.canManage).map(([id, name]) => `<a href="#/${id}" class="${route === id || (route === 'profile' && id === 'colleagues') ? 'on' : ''}">${name}${id === 'bonuses' && s.pending.length ? '<span class="dot" aria-label="есть награды"></span>' : ''}</a>`).join('')}</nav>
      <div class="header-right">
        <a class="bal-pill" href="#/bonuses" data-bal="coin" title="Коины">${OM.coin('coin', 26)}<span class="bal-num tnum">${OM.fmt(s.balance.coin)}</span></a>
        <a class="bal-pill ru" href="#/bonuses" data-bal="ru" title="РуКоины">${OM.coin('ru', 26)}<span class="bal-num tnum">${OM.fmt(s.balance.ru)}</span></a>
        <button class="icon-btn" data-bell aria-label="Уведомления">${OM.icon('bell', 20)}${unread ? '<span class="badge-dot"></span>' : ''}</button>
        <button class="me-btn" data-me aria-label="Меню профиля">${OM.ava(me, 40, { title: false })}</button>
      </div>
    </div>`;
    $tab.className = 'tabbar';
    $tab.innerHTML = NAV.filter((n) => TAB.includes(n[0])).map(([id, name, ic]) => `<a href="#/${id}" class="${route === id ? 'on' : ''}"><span class="tb-ic">${OM.icon(ic, 20)}</span>${name}</a>`).join('') +
      `<a href="#more" data-more class="${['shop', 'colleagues', 'vote', 'team', 'profile'].includes(route) ? 'on' : ''}"><span class="tb-ic">${OM.icon('plus', 20)}</span>Ещё</a>`;
  }

  // ---------- роутер ----------
  let cur = null, cleanup = null, viewEl = null;
  function parse() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { name: parts[0] || 'home', params: parts.slice(1) };
  }
  function go() {
    let { name, params } = parse();
    if (name === 'more') return;
    if (!OM.account && name !== 'login') { location.replace('#/login'); return; }
    if (name === 'login' && OM.account) OM.logout();
    if (!OM.views[name]) name = 'home';
    if (name === 'team') {
      if (!OM.account.canManage) { location.replace('#/home'); return; }
      if (S().role !== 'manager') OM.store.setRole('manager');
    }
    OM.modal.closeAll();
    OM.closeMenu();
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    document.body.classList.toggle('is-auth', name === 'login');
    const view = OM.views[name];
    cur = { name, params, view };
    viewEl = document.createElement('div');
    viewEl.className = 'view';
    viewEl.innerHTML = view.render(params);
    $main.replaceChildren(viewEl);
    cleanup = (view.mount && view.mount(viewEl, params)) || null;
    paintChrome(name);
    window.scrollTo(0, 0);
    document.title = name === 'login' ? 'Вход · ОТП Мания' : `${view.title} · ОТП Мания`;
  }

  OM.afterLogin = () => {
    location.hash = '#/home';
    setTimeout(() => {
      OM.toast(`Вы вошли как ${esc(S().name)}`, { icon: 'user' });
      if (!S().onboarded) setTimeout(() => OM.actions.onboarding(), 350);
    }, 300);
  };

  OM.on('change', () => {
    if (!OM.account || !cur || cur.name === 'login') return;
    paintChrome();
    if (cur.name === 'team' && S().role !== 'manager') { location.hash = '#/home'; return; }
    if (cur.view.update) cur.view.update(viewEl, cur.params);
    else {
      const y = window.scrollY;
      viewEl.innerHTML = cur.view.render(cur.params);
      window.scrollTo(0, y);
    }
  });

  // ---------- общие клики ----------
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a && OM.actions[a.dataset.act]) {
      e.preventDefault();
      OM.actions[a.dataset.act](Object.assign({}, a.dataset), a, e);
    }
  });

  $top.addEventListener('click', (e) => {
    const r = e.target.closest('button[data-role]');
    if (r) {
      const role = r.dataset.role;
      if (role === S().role) return;
      OM.store.setRole(role);
      if (role === 'manager') { location.hash = '#/team'; OM.toast('Режим руководителя: фонд команды, номинации и бонус 1–2–3%', { icon: 'chart' }); }
      else if (cur && cur.name === 'team') location.hash = '#/home';
      return;
    }
    if (e.target.closest('[data-demo-reset]')) confirmReset();
  });

  function confirmReset() {
    OM.modal.open({
      label: 'Сбросить демо',
      html: `<div class="modal-title">Сбросить демо?</div><p class="modal-sub">Все тестовые аккаунты вернутся к исходному состоянию: аватары, покупки, голоса и прогресс. Удобно, чтобы показать сценарий с начала.</p>
        <div class="modal-foot"><button class="btn btn-dark btn-lg" data-yes>Сбросить</button><button class="btn btn-secondary btn-lg" data-close>Отмена</button></div>`,
      onMount(el, entry) {
        el.querySelector('[data-yes]').onclick = () => {
          OM.modal.close(entry);
          OM.officePos = null;
          OM.store.reset();
          if (location.hash !== '#/home') location.hash = '#/home'; else go();
          setTimeout(() => OM.actions.onboarding(), 450);
        };
      },
    });
  }

  function signOut(to) {
    OM.closeMenu();
    OM.officePos = null;
    OM.logout();
    location.hash = to || '#/login';
  }

  $head.addEventListener('click', (e) => {
    const bell = e.target.closest('[data-bell]');
    if (bell) {
      e.stopPropagation();
      const list = notifs();
      const read = S().readNotifs;
      OM.openMenu(bell, `<div style="padding:8px 12px 4px" class="row space"><b style="font-weight:500">Уведомления</b><span class="small muted">${list.length}</span></div>
        ${list.map((n) => `<div class="notif ${read.includes(n.id) ? '' : 'unread'}" data-go="${n.go}"><span class="notif-ic">${OM.icon(n.ic, 18)}</span><div class="grow small"><div>${n.text}</div><div class="muted">${OM.when(n.t)}</div></div></div>`).join('')}`,
        (m) => {
          m.style.width = '360px';
          m.addEventListener('click', (ev) => { const g = ev.target.closest('[data-go]'); if (g) { OM.closeMenu(); location.hash = g.dataset.go; } });
        });
      setTimeout(() => { if (OM.account) OM.store.readNotifs(list.map((n) => n.id)); }, 1200);
      return;
    }
    const me = e.target.closest('[data-me]');
    if (me) {
      e.stopPropagation();
      const p = OM.person('me');
      const s = S();
      OM.openMenu(me, `<div class="row" style="padding:10px 12px">${OM.ava(p, 44)}<div><b style="font-weight:500">${esc(p.name)}</b><div class="small muted">${esc(OM.account.login)}</div></div></div><div class="menu-sep"></div>
        <button class="menu-item" data-go="#/profile/me">${OM.icon('user', 18)} Мой профиль</button>
        <button class="menu-item" data-go="#/wardrobe">${OM.icon('hanger', 18)} Изменить образ</button>
        <button class="menu-item" data-go="#/bonuses">${OM.icon('gift', 18)} Бонусы и заказы</button>
        <div class="menu-sep"></div>
        ${OM.account.canManage ? `<button class="menu-item" data-mrole>${OM.icon('chart', 18)} ${s.role === 'manager' ? 'Режим сотрудника' : 'Режим руководителя'}</button>` : ''}
        <button class="menu-item" data-monb>${OM.icon('door', 18)} Знакомство заново</button>
        <button class="menu-item" data-mreset>${OM.icon('refresh', 18)} Сбросить демо</button>
        <div class="menu-sep"></div>
        <button class="menu-item" data-mswitch>${OM.icon('people', 18)} Сменить аккаунт</button>
        <button class="menu-item" data-mout>${OM.icon('logout', 18)} Выйти</button>`,
        (m) => {
          m.addEventListener('click', (ev) => {
            const g = ev.target.closest('[data-go]');
            if (g) { OM.closeMenu(); location.hash = g.dataset.go; return; }
            if (ev.target.closest('[data-mrole]')) { OM.closeMenu(); const to = S().role === 'manager' ? 'employee' : 'manager'; $top.querySelector(`[data-role="${to}"]`).click(); return; }
            if (ev.target.closest('[data-monb]')) { OM.closeMenu(); OM.actions.onboarding(); return; }
            if (ev.target.closest('[data-mreset]')) { OM.closeMenu(); confirmReset(); return; }
            if (ev.target.closest('[data-mswitch]') || ev.target.closest('[data-mout]')) signOut();
          });
        });
    }
  });

  $tab.addEventListener('click', (e) => {
    const more = e.target.closest('[data-more]');
    if (!more) return;
    e.preventDefault();
    e.stopPropagation();
    const items = NAV.filter((n) => !TAB.includes(n[0]) && (!n[3] || OM.account.canManage));
    const m = OM.openMenu(more, items.map(([id, name, ic]) => `<button class="menu-item" data-go="#/${id}">${OM.icon(ic, 18)} ${name}</button>`).join('') +
      `<div class="menu-sep"></div><button class="menu-item" data-go="#/login">${OM.icon('logout', 18)} Выйти</button>`, (mm) => {
      mm.addEventListener('click', (ev) => { const g = ev.target.closest('[data-go]'); if (g) { OM.closeMenu(); if (g.dataset.go === '#/login') signOut(); else location.hash = g.dataset.go; } });
    });
    const r = more.getBoundingClientRect();
    m.style.top = 'auto';
    m.style.bottom = window.innerHeight - r.top + 8 + 'px';
  });

  window.addEventListener('scroll', () => { $head.classList.toggle('scrolled', window.scrollY > 4); }, { passive: true });
  window.addEventListener('hashchange', go);

  go();
  if (OM.account && !S().onboarded && cur && cur.name !== 'login') setTimeout(() => OM.actions.onboarding(), 500);

  // Офлайн-кэш и установка на телефон — только в продакшен-сборке
  if (document.querySelector('meta[name="om-build"]') && 'serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
