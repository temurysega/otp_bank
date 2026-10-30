/* Коллеги и профиль: аватар, образ, подтверждённые достижения, благодарности.
   Баланс, покупки и голоса в профиле не показываются. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  let q = '';
  let filter = 'all';

  const FILTERS = [['all', 'Все'], ['team', 'Моя команда'], ['regions', 'Регионы'], ['result', 'Result'], ['learning', 'Learning'], ['enjoyment', 'Enjoyment']];

  function list() {
    let ppl = OM.everyone().filter((p) => p.id !== 'me');
    const s = q.trim().toLowerCase();
    if (s) ppl = ppl.filter((p) => [p.name, p.role, p.team, p.city].concat(p.skills || []).join(' ').toLowerCase().includes(s));
    if (filter === 'team') ppl = ppl.filter((p) => OM.isTeam(p.id));
    if (filter === 'regions') ppl = ppl.filter((p) => p.city !== 'Москва');
    if (D.cats[filter]) ppl = ppl.filter((p) => OM.achOf(p.id).some((a) => a.cat === filter));
    return ppl;
  }

  function card(p) {
    const ach = OM.achOf(p.id).length;
    return `<div class="pcard" data-person="${p.id}" role="link" tabindex="0" aria-label="${esc(p.name)}">
      <div class="pcard-top"><div class="tg-bg">${OM.avatar.backdrop(p.prof.backdrop, p.prof.pattern, { w: 300, h: 128, cy: 64, r0: 40 })}</div>${OM.ava(p, 84, { title: false })}</div>
      <div class="pcard-body">
        <div class="pcard-name">${esc(p.name)}${p.prof.emoji ? ` <span class="emoji">${p.prof.emoji}</span>` : ''}</div>
        <div class="pcard-role">${esc(p.role)} · ${esc(p.city)}</div>
        <div class="pcard-foot">
          ${ach ? `<span class="badge badge-soft">${OM.icon('check', 12, 2.4)} ${ach} ${OM.plural(ach, ['достижение', 'достижения', 'достижений'])}</span>` : p.isNew ? '<span class="badge badge-blue">Новый сотрудник</span>' : ''}
          ${p.winner ? '<span class="badge badge-violet">«Выбор коллег»</span>' : ''}
          ${(p.skills || []).slice(0, 2).map((k) => `<span class="badge badge-gray">${esc(k)}</span>`).join('')}
        </div>
        <button class="btn btn-sm btn-secondary mt-12" data-act="thank" data-to="${p.id}" style="align-self:flex-start;background:#fff">${OM.icon('heart', 16)} Поблагодарить</button>
      </div>
    </div>`;
  }

  OM.views.colleagues = {
    title: 'Коллеги',
    render() {
      const l = list();
      return `<div class="container">
        <div class="page-head"><h1 class="h1">Коллеги</h1>
          <a class="btn btn-secondary" href="#/office">${OM.icon('office', 18)} Найти в офисе</a></div>
        <div class="row-wrap" style="gap:12px">
          <div class="search grow" style="min-width:260px;max-width:520px"><input class="input" data-q placeholder="Имя, команда или навык" value="${esc(q)}">${OM.icon('search', 18)}</div>
          <div class="chips">${FILTERS.map(([id, n]) => `<button class="chip ${filter === id ? 'on' : ''}" data-f="${id}">${D.cats[id] ? `<i class="cdot" style="background:${D.cats[id].color}"></i>` : ''}${n}</button>`).join('')}</div>
        </div>
        <div class="small muted mt-16" data-count>${l.length} ${OM.plural(l.length, ['человек', 'человека', 'человек'])}</div>
        <div class="people-grid mt-12" data-grid>${l.map(card).join('') || '<div class="empty"><span class="emoji">🔎</span>Никого не нашли</div>'}</div>
      </div>`;
    },
    mount(el) {
      const paint = () => {
        const l = list();
        el.querySelector('[data-grid]').innerHTML = l.map(card).join('') || '<div class="empty"><span class="emoji">🔎</span>Никого не нашли</div>';
        el.querySelector('[data-count]').textContent = `${l.length} ${OM.plural(l.length, ['человек', 'человека', 'человек'])}`;
      };
      el.addEventListener('input', (e) => { if (e.target.matches('[data-q]')) { q = e.target.value; paint(); } });
      el.addEventListener('click', (e) => {
        const f = e.target.closest('[data-f]');
        if (f) { filter = f.dataset.f; el.querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('on', b === f)); paint(); return; }
        if (e.target.closest('button, a')) return;
        const c = e.target.closest('[data-person]');
        if (c) location.hash = '#/profile/' + c.dataset.person;
      });
      el.addEventListener('keydown', (e) => { const c = e.target.closest('[data-person]'); if (c && e.key === 'Enter' && e.target === c) location.hash = '#/profile/' + c.dataset.person; });
    },
    update(el) {
      const g = el.querySelector('[data-grid]');
      if (g) g.innerHTML = list().map(card).join('');
    },
  };

  // ---------- профиль ----------
  const WEAR = ['top', 'bottom', 'shoes', 'hat', 'glasses', 'extra', 'pet'];
  function wearList(p) {
    return WEAR.filter((sl) => p.av[sl] && p.av[sl] !== 'none').map((sl) => {
      const it = OM.item(sl, p.av[sl]);
      if (!it) return '';
      const color = p.av[sl + 'Color'] || '';
      const pic = sl === 'pet' ? OM.avatar.pet(it.id, color) : OM.avatar.itemPreview(sl, it.id, color, p.av);
      const kind = it.src === 'kit' ? '<span class="badge badge-dark">с реальной вещью</span>' : it.src === 'digital' ? '<span class="badge badge-violet">цифровая</span>' : '';
      return `<button class="item" data-act="itemCard" data-slot="${sl}" data-id="${it.id}" data-owner="${p.id}" data-color="${color}"><div class="item-pic">${pic}</div><div class="item-name">${esc(it.name)}</div><div class="item-tag">${kind || 'Открыть карточку'}</div></button>`;
    }).join('');
  }

  function achCard(a, p, mine) {
    const by = a.by ? OM.person(a.by) : null;
    return `<div class="ach">
      <div class="row-wrap">${OM.catBadge(a.cat)}<span class="badge badge-soft">${OM.icon('check', 12, 2.4)} Подтверждённый вклад</span></div>
      <div class="ach-title">${esc(a.title)}</div>
      <div class="ach-text">${esc(a.what)}</div>
      <div class="ach-res"><b style="font-weight:600">Результат:</b> ${esc(a.res)}</div>
      <div class="ach-foot">
        <span class="ava-stack">${(a.parts || []).map((id) => OM.ava(OM.person(id), 26)).join('')}</span>
        <span>${(a.parts || []).length > 1 ? 'Участники · ' : ''}${by ? (by.id === 'me' ? 'подтвердили вы' : (by.g === 'f' ? 'подтвердила ' : 'подтвердил ') + esc(by.name)) : ''} · ${OM.when(Date.now() - a.ago * 864e5)}</span>
      </div>
      ${mine ? '' : `<div class="row-wrap mt-16"><button class="btn btn-sm btn-primary" data-act="thank" data-to="${p.id}" data-cat="${a.cat}">${OM.icon('heart', 16)} Поблагодарить</button><button class="btn btn-sm btn-outline" data-act="nominate" data-who="${p.id}" data-cat="${a.cat}">Номинировать вклад</button></div>`}
    </div>`;
  }

  function recognitionExtras(id, mine) {
    const wish = OM.wishOf(id), card = OM.cardOf(id);
    const owner = OM.isMe(id) ? OM.meId : id;
    let html = '';
    if (wish && wish.kitObj) {
      const kit = wish.kitObj;
      html += `<div class="card mt-16"><div class="card-title">Желание · ${esc(kit.name)}</div><p class="small muted mt-8">Коллеги помогают накопить из своих Коинов.</p><div class="bar-label mt-16"><span>Уже подарили</span>${OM.money(wish.got, 'coin', 18)}</div><div class="bar"><i style="width:${Math.min(100, wish.got / kit.price * 100)}%"></i></div><div class="small muted mt-8">Цель: ${OM.fmt(kit.price)} Коинов</div>${wish.from.slice(-3).map((gift) => `<div class="small mt-8">${esc((OM.person(gift.who) || {}).name || 'Коллега')}: ${esc(gift.note || 'На исполнение желания')} · ${OM.fmt(gift.amount)}</div>`).join('')}<button class="btn btn-secondary mt-16" data-act="${mine ? 'orderKit' : 'chipWish'}" ${mine ? `data-id="${kit.id}"` : `data-owner="${owner}"`}>${mine ? 'Заказать подарок' : 'Скинуться'}</button></div>`;
    }
    if (card) html += `<div class="card mt-16"><div class="row"><span class="way-n">${OM.icon('heart', 20)}</span><div><div class="card-title">${esc(card.title)}</div><div class="small muted">${card.signs.length} ${OM.plural(card.signs.length, ['подпись', 'подписи', 'подписей'])} от коллег</div></div></div><button class="btn btn-secondary mt-16" data-act="card" data-owner="${owner}">${mine ? 'Читать открытку' : 'Открыть и подписать'}</button></div>`;
    return html;
  }

  OM.views.profile = {
    title: 'Профиль',
    render(params) {
      const id = (params && params[0]) || 'me';
      const p = OM.person(id);
      if (!p) return `<div class="container"><div class="empty"><span class="emoji">🤷</span>Профиль не найден. <a class="link" href="#/colleagues">К коллегам</a></div></div>`;
      const mine = OM.isMe(id);
      const ach = OM.achOf(id);
      const th = OM.thanksOf(id);
      const actions = mine
        ? `<a class="btn btn-primary" href="#/wardrobe">${OM.icon('hanger', 18)} Изменить образ</a>`
        : `<button class="btn btn-primary" data-act="thank" data-to="${id}">${OM.icon('heart', 18)} Поблагодарить</button><button class="btn btn-secondary" data-act="nominate" data-who="${id}">Номинировать вклад</button>${OM.account.canManage ? `<button class="btn btn-secondary" data-act="award" data-to="${id}">Наградить</button>` : ''}<button class="btn btn-secondary" data-act="transfer" data-to="${id}">Поделиться Коинами</button><button class="btn btn-secondary" data-act="peerBonus" data-to="${id}">Peer-бонус · 1 000</button>`;
      const badges = [
        OM.titleOf && OM.titleOf(id) ? `<span class="tg-badge">${OM.icon('star', 13)} ${esc(OM.titleOf(id))}</span>` : '',
        p.winner ? `<span class="tg-badge">${OM.icon('trophy', 14)} «Выбор коллег»</span>` : '',
      ].join('');
      return `<div class="container">
        ${mine ? `<div class="try-note" style="background:var(--lime-3);margin:0 0 20px">${OM.icon('eye', 18)}<span>Так вас видят коллеги</span></div>` : `<a class="link-arrow muted" href="#/colleagues" style="margin-bottom:16px;display:inline-flex">${OM.icon('back', 16)} Коллеги</a>`}
        <div class="profile-layout">
          <div class="profile-side">
            ${OM.tgCard(p, { size: 150, h: 420, cy: 140, badges, actions })}
            <div class="card card-tight">
              <div class="small muted">Команда</div><div>${esc(p.team)}</div>
              <div class="small muted mt-12">Город</div><div>${esc(p.city)}</div>
              ${(p.skills || []).length ? `<div class="small muted mt-12">Компетенции</div><div class="chips mt-8">${p.skills.map((k) => `<span class="badge">${esc(k)}</span>`).join('')}</div>` : ''}
              ${mine ? '' : `<button class="btn btn-sm btn-secondary mt-16" data-project>${OM.icon('arrow', 16)} Посмотреть проект</button>`}
            </div>
            ${recognitionExtras(id, mine)}
          </div>
          <div>
            <section>
              <div class="section-head"><h2 class="h3">Достижения</h2></div>
              ${ach.length ? ach.map((a) => achCard(a, p, mine)).join('') : `<div class="card"><div class="empty"><span class="emoji">🌱</span>${p.isNew ? 'Первые достижения впереди' : 'Пока нет достижений'}</div></div>`}
            </section>
            <section class="section">
              <div class="section-head"><h2 class="h3">Образ</h2><span class="small muted">Нажмите, чтобы примерить</span></div>
              <div class="card" style="padding:16px"><div class="items" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr))">${wearList(p)}</div></div>
            </section>
            <section class="section">
              <div class="section-head"><h2 class="h3">Благодарности</h2></div>
              <div class="card">${th.length ? th.map((t) => { const a = OM.person(t.from); return `<div class="feed-item">${OM.ava(a, 40)}<div class="grow"><div class="feed-text"><b>${esc(a.id === 'me' ? 'Вы' : a.name)}</b></div><div class="feed-quote">«${esc(t.what)}»${t.help ? ` — <span class="muted">${esc(t.help)}</span>` : ''}</div><div class="feed-meta">${OM.catBadge(t.cat)}<span>${OM.when(t.t)}</span></div></div></div>`; }).join('') : '<div class="empty">Пока пусто</div>'}</div>
            </section>
          </div>
        </div>
      </div>`;
    },
    mount(el) {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-project]')) OM.toast('Проект откроется в OTP Space — в демо это заглушка', { icon: 'info' });
      });
    },
  };
})();
