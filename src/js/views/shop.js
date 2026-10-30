/* Магазин: комплекты «в жизни и в офисе», цифровая коллекция, сертификаты, привилегии и опыт.
   Понятные сроки: месячное окно, место в очереди, резерв при подтверждении. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  const S = () => OM.state;
  let tab = 'kits';

  const TABS = [['kits', 'Мерч + образ'], ['digital', 'Вещи для аватара'], ['certs', 'Сертификаты'], ['priv', 'Привилегии'], ['exp', 'Встречи и опыт'], ['events', 'Поездки и события'], ['communities', 'Сообщества'], ['auction', 'Аукцион']];

  const ring = (x, y, c) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${c}" stroke-width="3.6"/><circle cx="${x}" cy="${y}" r="1.8" fill="${c}"/>`;
  const word = (x, y, c, s) => `<text x="${x}" y="${y}" font-family="Onest, Arial, sans-serif" font-weight="700" font-size="${s || 18}" fill="${c}">отп</text>`;
  const MERCH = {
    'kit-cap': () => `<svg viewBox="0 0 240 180" aria-hidden="true"><rect width="240" height="180" fill="#F7F7F8"/><ellipse cx="120" cy="150" rx="70" ry="8" fill="#000" opacity=".07"/>
      <path d="M60 116 C58 66 86 42 120 42 C154 42 182 66 180 116 Z" fill="#C1FF05"/><path d="M120 44 V112" stroke="#A6DB00" stroke-width="2"/>
      <path d="M48 118 Q120 96 192 118 Q198 134 180 134 Q120 118 62 134 Q44 134 48 118 Z" fill="#9BD400"/><circle cx="120" cy="43" r="5" fill="#9BD400"/>${ring(102, 82, '#222')}${word(113, 89, '#222', 18)}</svg>`,
    'kit-tee': () => `<svg viewBox="0 0 240 180" aria-hidden="true"><rect width="240" height="180" fill="#F7F7F8"/><ellipse cx="120" cy="164" rx="66" ry="7" fill="#000" opacity=".07"/>
      <path d="M90 26 L64 34 L30 58 L48 88 L68 78 L68 156 L172 156 L172 78 L192 88 L210 58 L176 34 L150 26 Q120 46 90 26 Z" fill="#C1FF05"/>
      <path d="M90 26 Q120 46 150 26" fill="none" stroke="#A6DB00" stroke-width="4"/>${ring(104, 92, '#222')}${word(115, 99, '#222', 19)}</svg>`,
    'kit-hoodie': () => `<svg viewBox="0 0 240 180" aria-hidden="true"><rect width="240" height="180" fill="#F7F7F8"/><ellipse cx="120" cy="166" rx="70" ry="7" fill="#000" opacity=".07"/>
      <path d="M92 30 Q120 4 148 30 L150 44 Q120 60 90 44 Z" fill="#1F1F21"/>
      <path d="M88 32 L62 40 L34 70 L28 150 L50 152 L60 92 L66 158 L174 158 L180 92 L190 152 L212 150 L206 70 L178 40 L152 32 Q120 52 88 32 Z" fill="#2E2E30"/>
      <path d="M90 124 L150 124 L156 150 L84 150 Z" fill="#27272A"/><path d="M110 46 V74 M130 46 V74" stroke="#C1FF05" stroke-width="3" stroke-linecap="round"/>${ring(104, 98, '#C1FF05')}${word(115, 105, '#C1FF05', 19)}</svg>`,
  };

  function kits() {
    const me = OM.person('me');
    return `<div class="shop-grid">${D.shop.kits.map((k) => {
      const twin = OM.item(k.slot, k.twin);
      const st = OM.store.itemState(twin);
      const tryAv = Object.assign({}, me.av, { [k.slot]: k.twin });
      const left = OM.stockOf(k.id);
      const wish = OM.wishOf('me');
      return `<div class="prod">
        <div class="prod-pic">${MERCH[k.id]()}<span class="twin">${OM.avatar.svg(tryAv, { view: k.slot === 'hat' ? 'head' : '26 40 148 196' })}</span></div>
        ${st.owned ? '<span class="badge badge-soft">У вас есть</span>' : st.kind === 'waiting' ? '<span class="badge badge-warn">Ждёт выдачи</span>' : ''}
        <div class="prod-name">${esc(k.name)}</div>
        <div class="bar bar-thin bar-on-white"><i style="width:${(left / k.limit) * 100}%;background:var(--violet)"></i></div>
        <div class="prod-foot"><span class="prod-price">${OM.money(k.price, 'coin', 22)}</span><span class="stock">осталось ${left}</span></div>
        <div class="row-wrap mt-12"><button class="btn btn-sm btn-primary" data-act="orderKit" data-id="${k.id}" ${left <= 0 ? 'disabled' : ''}>${left <= 0 ? 'Всё разобрали' : 'Заказать'}</button><button class="btn btn-sm btn-secondary" data-act="setWish" data-id="${k.id}">${wish && wish.kit === k.id ? 'В моём вишлисте' : 'В вишлист'}</button></div>
      </div>`;
    }).join('')}</div>`;
  }

  function digital() {
    const me = OM.person('me');
    const list = D.items.filter((i) => i.src === 'digital');
    return `<div class="shop-grid">${list.map((it) => {
      const st = OM.store.itemState(it);
      const color = (it.colors || [])[0];
      let pic;
      if (it.slot === 'pet') pic = `<div style="width:62%;height:80%">${OM.avatar.pet(it.id, color)}</div>`;
      else if (it.slot === 'backdrop') pic = OM.avatar.backdrop(it.id, 'sparks', { w: 320, h: 240, r0: 30 });
      else pic = `<div style="width:56%;height:100%;display:grid;place-items:center;background:var(--violet-2);border-radius:12px">${OM.avatar.svg(Object.assign({}, me.av, { [it.slot]: it.id }, color ? { [it.slot + 'Color']: color } : {}), { view: 'full' })}</div>`;
      return `<button class="prod" ${st.owned ? `data-act="itemCard" data-slot="${it.slot}" data-id="${it.id}" data-owner="me"` : `data-act="buyItem" data-slot="${it.slot}" data-id="${it.id}" data-color="${color || ''}"`}>
        <div class="prod-pic">${pic}</div>
        ${st.owned ? '<span class="badge badge-soft">Куплено</span>' : ''}
        <div class="prod-name">${esc(it.name)}</div>
        <div class="prod-foot"><span class="prod-price">${OM.money(it.price, 'coin', 22)}</span><span class="link-arrow small">${st.owned ? 'Примерить' : 'Купить'} ${OM.icon('arrow', 14)}</span></div>
      </button>`;
    }).join('')}</div>`;
  }

  function certs() {
    const blocked = OM.store.certCheck();
    return `<div class="try-note" style="margin-top:0">${OM.icon('info', 18)}<span>Не больше ${D.shop.certLimit} сертификатов на сотрудника · один заказ за месячное окно.${blocked ? ' ' + esc(blocked) + '.' : ''}</span></div><div class="shop-grid">${D.shop.certs.map((c) => `<button class="prod" data-act="orderSimple" data-id="${c.id}" ${blocked ? 'disabled' : ''}>
      <div class="prod-pic" style="background:${c.color}"><div class="cert-pic" style="color:${c.ink}"><span class="small" style="font-weight:600">СЕРТИФИКАТ</span><b>${OM.fmt(c.nominal)} ₽</b><span class="small">${esc(c.name)}</span></div></div>
      <div class="prod-name">${esc(c.name)} · ${OM.fmt(c.nominal)} ₽</div>
      <div class="prod-foot"><span class="prod-price">${OM.money(c.price, 'coin', 22)}</span></div></button>`).join('')}</div>`;
  }

  function communities() {
    return `<p class="muted" style="margin-bottom:20px">50+ сообществ ОТП объединяют коллег. Выбирайте общую цель: банк организует событие из бюджета мероприятий, участники вносят Коины.</p><div class="shop-grid">${D.shop.communities.map((c) => {
      const got = OM.shared().comm[c.id] || 0, reached = got >= c.goal;
      return `<div class="card"><div class="row">${OM.icon('people', 26)}<h2 class="h4">${esc(c.name)}</h2></div><p class="small muted mt-12">${esc(c.what)}</p><div class="bar-label mt-20"><span>${OM.fmt(got)}</span><span class="muted">из ${OM.fmt(c.goal)} Коинов</span></div><div class="bar"><i style="width:${Math.min(100, got / c.goal * 100)}%"></i></div><button class="btn btn-primary mt-20" data-act="community" data-id="${c.id}" ${reached ? 'disabled' : ''}>${reached ? 'Цель собрана' : 'Поддержать сообщество'}</button></div>`;
    }).join('')}</div>`;
  }

  function auction() {
    return `<div class="try-note" style="margin-top:0">${OM.icon('info', 18)}<span>Уникальный опыт за Коины. Ставка бронирует сумму; когда её перебивают, Коины возвращаются. Демонстрационный аукцион.</span></div><div class="shop-grid">${D.shop.auction.map((seed) => {
      const lot = OM.lot(seed.id), mine = lot.by === OM.meId, next = lot.bid + lot.step;
      return `<div class="card"><div class="row"><span class="way-n">${OM.icon('star', 22)}</span><h2 class="h4">${esc(lot.name)}</h2></div><p class="small muted mt-12">${esc(lot.note || 'Лот из программы признания')}</p><div class="small muted mt-16">${mine ? 'Ваша ставка' : 'Текущая ставка'}</div><div class="h3 mt-4">${OM.money(lot.bid, 'coin', 22)}</div><div class="small muted mt-8">Шаг: ${OM.fmt(lot.step)} Коинов</div><button class="btn ${mine ? 'btn-secondary' : 'btn-primary'} mt-20" data-act="bid" data-id="${lot.id}" ${mine ? 'disabled' : ''}>${mine ? 'Вы лидируете' : `Ставка ${OM.fmt(next)}`}</button></div>`;
    }).join('')}</div>`;
  }

  function events() {
    const tickets = OM.store.eventTickets ? OM.store.eventTickets() : [];
    const requests = OM.store.eventRequests ? OM.store.eventRequests() : [];
    const labels = { review: 'На рассмотрении', approved: 'Поддержано ОТП', rejected: 'Отклонено' };
    return `<div class="card window-bar" style="flex-wrap:wrap"><div class="grow" style="min-width:min(240px,100%)"><div class="card-title">Вместе при поддержке ОТП</div><p class="small muted mt-8">Предложите поездку или событие для коллег. ОТП организует и оплачивает согласованную инициативу, сотрудники берут билеты за Коины.</p></div><button class="btn btn-primary" style="white-space:normal" data-act="supportRequest">${OM.icon('plus', 18)} Предложить событие</button></div><div class="try-note">${OM.icon('info', 18)}<span>Премиум-категория: 1 ₽ стоимости участия = 10 Коинов. Курс виден до покупки; цены основного каталога сохраняются.</span></div>
      <div class="shop-grid">${tickets.map((t) => {
        const booked = S().orders.some((o) => o.ref === t.id && o.status !== 'cancelled');
        const remaining = Math.max(0, t.seats - (t.booked || 0));
        return `<div class="card"><span class="badge badge-soft">${t.type === 'trip' ? 'Поездка' : 'Событие'} · Поддержано ОТП</span><h2 class="h4 mt-16">${esc(t.title)}</h2><p class="small muted mt-8">${esc(t.purpose)}</p><div class="small muted mt-12">${esc(t.city)} · ${esc(t.date)}</div><div class="h3 mt-16">${OM.money(t.price, 'coin', 22)}</div><div class="small muted mt-8">${OM.fmt(t.costRub)} ₽ × 10 · осталось ${remaining} мест</div><button class="btn btn-primary mt-20" data-act="bookSupport" data-id="${t.id}" ${booked || !remaining ? 'disabled' : ''}>${booked ? 'Билет в моих заказах' : !remaining ? 'Мест нет' : 'Взять билет'}</button></div>`;
      }).join('') || '<div class="card"><p class="muted">Здесь появятся билеты на одобренные события.</p></div>'}</div>
      ${requests.length ? `<section class="section"><div class="section-head"><h2 class="h3">Мои предложения</h2></div><div class="card list">${requests.map((t) => `<div class="list-item"><div class="grow"><b style="font-weight:500">${esc(t.title)}</b><div class="small muted">${esc(t.city)} · ${esc(t.date)} · ${OM.fmt(t.price)} Коинов за билет</div>${t.reason ? `<div class="small muted mt-8">${esc(t.reason)}</div>` : ''}</div><span class="badge ${t.status === 'approved' ? 'badge-soft' : t.status === 'review' ? 'badge-warn' : 'badge-gray'}">${labels[t.status] || 'На рассмотрении'}</span></div>`).join('')}</div></section>` : ''}`;
  }

  function simple(list, cur, icon) {
    return `<div class="shop-grid">${list.map((p) => `<button class="prod" data-act="orderSimple" data-id="${p.id}">
      <div class="prod-pic" style="aspect-ratio:auto;height:120px;background:${cur === 'ru' ? 'var(--violet-2)' : 'var(--blue-2)'}">${OM.icon(icon, 46, 1.5)}</div>
      <div class="prod-name">${esc(p.name)}</div>
      <div class="prod-foot"><span class="prod-price">${OM.money(p.price, cur, 22)}</span></div></button>`).join('')}</div>`;
  }

  OM.views.shop = {
    title: 'Магазин',
    render() {
      if (OM.shopTab) { tab = OM.shopTab; OM.shopTab = null; }
      const s = S();
      const w = D.shop.window;
      let body = '';
      if (tab === 'kits') body = kits();
      else if (tab === 'digital') body = digital();
      else if (tab === 'certs') body = certs();
      else if (tab === 'priv') body = simple(D.shop.privileges, 'ru', 'calendar');
      else if (tab === 'events') body = events();
      else if (tab === 'communities') body = communities();
      else if (tab === 'auction') body = auction();
      else body = simple(D.shop.experiences, 'coin', 'people');
      return `<div class="container">
        <div class="page-head"><h1 class="h1">Магазин</h1>
          <div class="row-wrap"><span class="bal-pill" style="cursor:default">${OM.coin('coin', 26)}<span class="tnum">${OM.fmt(s.balance.coin)}</span></span><span class="bal-pill" style="cursor:default">${OM.coin('ru', 26)}<span class="tnum">${OM.fmt(s.balance.ru)}</span></span></div></div>
        <div class="card window-bar">
          <div class="row" style="gap:14px"><span class="way-n" style="width:44px;height:44px">${OM.icon('calendar', 20)}</span><div><b style="font-weight:500">${esc(w.name)} открыто</b><div class="small muted">Выдача до ${esc(w.closes)}</div></div></div>
          <div class="grow" style="min-width:200px"><div class="bar-label"><span>Занято</span><span class="muted">${Math.round(w.used * 100)}%</span></div><div class="bar"><i style="width:${w.used * 100}%"></i></div></div>
        </div>
        <div class="seg mt-24" style="flex-wrap:wrap;border-radius:20px">${TABS.map(([id, n]) => `<button class="${tab === id ? 'on' : ''}" data-shop="${id}">${n}</button>`).join('')}</div>
        <div class="mt-20">${body}</div>
      </div>`;
    },
    mount(el) {
      el.addEventListener('click', (e) => {
        const t = e.target.closest('[data-shop]');
        if (t) { tab = t.dataset.shop; el.innerHTML = OM.views.shop.render(); }
      });
    },
  };
})();
