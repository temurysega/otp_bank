/* Вход: «Войти через ОТП Банк» открывает демо-экран единого входа с тестовыми учётными записями.
   Пароли не запрашиваются: на публичном стенде форма логина в стиле банка выглядела бы как фишинг. */
(function () {
  'use strict';
  const OM = window.OM;
  const esc = OM.esc;
  let step = 'start';
  let chosen = null;

  const ring = (c, dot) => `<svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11.5" fill="none" stroke="${c}" stroke-width="6"/><circle cx="16" cy="16" r="3.6" fill="${dot}"/></svg>`;

  function personOf(a) {
    const saved = OM.savedState(a.id);
    return Object.assign({}, a.p, saved ? { name: saved.name, av: saved.av, prof: saved.prof } : {});
  }

  function row(a, sso) {
    const p = personOf(a);
    const tone = a.canManage ? 'badge-dark' : a.id === 'gleb' ? 'badge-blue' : 'badge-violet';
    return `<button class="acc" data-login="${a.id}">
      ${OM.ava(p, 52, { title: false })}
      <span class="grow"><span class="acc-top"><b>${esc(p.name)}</b><span class="badge ${tone}">${esc(a.badge)}</span></span><small>${esc(sso ? a.login : a.about)}</small></span>
      ${OM.icon('arrow', 18)}
    </button>`;
  }

  function card() {
    const list = OM.accounts();
    if (step === 'checking' && chosen) {
      const a = list.find((x) => x.id === chosen);
      const p = personOf(a);
      return `<div class="sso-check">${OM.ava(p, 84, { title: false })}<div class="spinner" aria-hidden="true"></div>
        <b class="h4">Проверяем доступ…</b><span class="muted small">${esc(p.name)} · ${esc(a.login)}</span></div>`;
    }
    if (step === 'sso') {
      return `<div class="sso-head"><span class="sso-logo">${ring('#222', '#C1FF05')}<span>ОТП Банк</span></span><span class="badge badge-gray">Единый вход · демо</span></div>
        <h2 class="h3">Выберите учётную запись</h2>
        <p class="muted mt-8">Корпоративный вход для приложений банка. На стенде — тестовые сотрудники</p>
        <div class="acc-list mt-20">${list.map((a) => row(a, true)).join('')}</div>
        <div class="try-note" style="background:var(--surface)">${OM.icon('shield', 18)}<span>Пароль не нужен: это демо-стенд с тестовыми учётными записями. Реальные логины и пароли не запрашиваются и никуда не передаются.</span></div>
        <button class="btn btn-ghost mt-16" data-back>${OM.icon('back', 18)} Назад</button>`;
    }
    return `<div class="auth-mark">${OM.logo()}<span class="logo-word"><b>отп</b><i>мания</i></span></div>
      <h2 class="h2 mt-24">Вход в кабинет</h2>
      <p class="muted mt-8">Для сотрудников банка — через корпоративную учётную запись</p>
      <button class="btn btn-dark btn-lg btn-block sso-btn mt-24" data-sso>${ring('#C1FF05', '#C1FF05')} Войти через ОТП Банк</button>
      <div class="auth-or"><span>или сразу тестовый аккаунт</span></div>
      <div class="acc-list">${list.map((a) => row(a, false)).join('')}</div>`;
  }

  function hero() {
    const crowd = [['anna', ''], ['maria', 'big'], ['timur', ''], ['kamila', 'far']].map(([id, cls]) => {
      const p = OM.DATA.people.find((x) => x.id === id);
      return `<div class="p ${cls}">${OM.avatar.svg(p.av, { view: 'full' })}</div>`;
    }).join('');
    return `<section class="auth-hero">
      <div class="tg-bg">${OM.avatar.backdrop('lime', 'coins', { w: 760, h: 960, cy: 700, r0: 170 })}</div>
      <div class="auth-top"><span class="logo">${OM.logo()}<span class="logo-word"><b>отп</b><i>мания</i></span></span></div>
      <h1 class="auth-title">Вклад замечен.<br>Награда предсказуема.</h1>
      <p class="auth-lead">Цифровой офис, аватар, гардероб и бонусы сотрудников в одном кабинете</p>
      <div class="auth-chips"><span>ОТП Офис</span><span>Гардероб с мерчем</span><span>«Выбор коллег»</span><span>Бонус руководителя 1–2–3%</span></div>
      <div class="auth-crowd">${crowd}
        <div class="auth-pet">${OM.avatar.pet('cat', 'orange')}</div>
        <span class="auth-float f1">${OM.coin('ru', 22)} +2 500 РуКоинов</span>
        <span class="auth-float f2">${OM.icon('flame', 16)} Стрик 12 дней</span>
        <span class="auth-float f3">${OM.icon('heart', 16)} Спасибо за инструкцию!</span>
      </div>
    </section>`;
  }

  OM.views.login = {
    title: 'Вход',
    render() {
      step = 'start';
      chosen = null;
      return `<div class="auth">${hero()}
        <section class="auth-panel"><div class="auth-card" data-card>${card()}</div>
          <p class="auth-foot">Демо-стенд концепции «ОТП Мания» для кейс-чемпионата CL Cup Moscow 2026. Не является сервисом ОТП Банка: вход только по тестовым учётным записям.</p>
        </section></div>`;
    },
    mount(el) {
      const paint = () => { el.querySelector('[data-card]').innerHTML = card(); };
      let timer = null;
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-sso]')) { step = 'sso'; paint(); return; }
        if (e.target.closest('[data-back]')) { step = 'start'; paint(); return; }
        const b = e.target.closest('[data-login]');
        if (!b || step === 'checking') return;
        chosen = b.dataset.login;
        step = 'checking';
        paint();
        timer = setTimeout(() => {
          if (OM.login(chosen)) OM.afterLogin();
        }, 900);
      });
      return () => clearTimeout(timer);
    },
  };
})();
