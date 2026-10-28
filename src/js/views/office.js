/* Экран ОТП Офиса: сцена, подсказки, отметки маршрута и быстрые переходы по зонам. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  const S = () => OM.state;
  const ICON = { reception: 'door', wardrobe: 'hanger', team: 'heart', gallery: 'trophy', academy: 'book', lab: 'bulb' };
  const MAIN_HOT = { reception: 'desk', wardrobe: 'mirror', team: 'board', gallery: 'frames', academy: 'shelf', lab: 'ideas' };
  let office = null;
  let zone = null;
  let walkTo = null;

  function hudZone() {
    if (walkTo) return `<span class="hud-pill walk-status" data-hud="zone"><span class="z-ic">${OM.icon('arrow', 16)}</span><span>Идём: ${esc(walkTo)}</span></span>`;
    const r = D.rooms.find((x) => x.id === zone);
    return `<span class="hud-pill" data-hud="zone"><span class="z-ic">${OM.icon(r ? ICON[r.id] : 'office', 16)}</span><span>${r ? esc(r.name) : 'Лифт'}</span>
      <span class="route-dots" title="Маршрут: ${S().visited.length} из 6">${D.rooms.map((x) => `<i class="${S().visited.includes(x.id) ? 'on' : ''}"></i>`).join('')}</span></span>`;
  }

  const routeCount = () => `Нажмите — аватар дойдёт сам. ${S().visited.length} из 6 отметок маршрута`;

  function zoneCards() {
    return D.rooms.map((r) => `<button class="zone ${zone === r.id ? 'here' : ''}" data-zone="${r.id}">
      <span class="zone-ic">${OM.icon(ICON[r.id], 18)}</span><b>${esc(r.name)}</b><span class="small muted">${r.floor + 1} этаж</span>
      ${S().visited.includes(r.id) ? `<span class="stamp-ok">${OM.icon('check', 12, 2.6)}</span>` : ''}</button>`).join('');
  }

  function act(t) {
    if (t.kind === 'gift') { OM.actions.rewardCard({ id: t.id }); return; }
    if (t.kind === 'npc') { OM.actions.profileCard({ id: t.id }); return; }
    switch (t.act) {
      case 'wardrobe': OM.toast('Добро пожаловать в примерочную', { icon: 'hanger' }); location.hash = '#/wardrobe'; break;
      case 'shop': location.hash = '#/shop'; break;
      case 'vote': location.hash = '#/vote'; break;
      case 'board': OM.actions.zone({ id: 'team' }); break;
      case 'ideas': OM.actions.zone({ id: 'lab' }); break;
      default: OM.actions.zone({ id: t.act });
    }
  }

  function firstVisit(z) {
    if (!OM.store.visit(z)) return;
    const room = D.rooms.find((r) => r.id === z);
    const unlock = D.items.filter((i) => i.src === 'route' && i.zone === z).map((i) => i.name);
    OM.toast(`Отметка маршрута: ${esc(room.name)}${unlock.length ? ' · открыто: ' + esc(unlock.join(', ')) : ''}`, { icon: 'check', ms: 3600 });
    if (OM.store.routeDone()) {
      setTimeout(() => {
        OM.fx.confetti({ n: 180 });
        OM.toast('Маршрут пройден! Открыты: Панама исследователя, питомец Ёжик и рамка «Исследователь»', { icon: 'trophy', ms: 5200 });
      }, 900);
    }
  }

  OM.views.office = {
    title: 'ОТП Офис',
    render() {
      return `<div class="container">
        <div class="page-head"><div><h1 class="h1">ОТП Офис</h1><p class="lead">Лёгкая 2D-карта банка: подходите к коллегам и зонам. Прогулка открывает истории и оформление — не Коины.</p></div>
          <div class="row-wrap"><a class="btn btn-secondary" href="#/home" title="Те же действия списком, без карты">${OM.icon('home', 18)} Быстрый режим</a><button class="btn btn-secondary" data-act="howItWorks">${OM.icon('question', 18)} Правила</button></div></div>
        ${(S().hints || {}).office ? '' : `<div class="hint-card" data-hint-card style="margin-bottom:16px">
          <span class="hint-ic">${OM.icon('spark', 18)}</span>
          <div class="grow"><b style="font-weight:500">Как ходить по офису</b>
            <ul><li>Кликните по комнате, предмету или коллеге — аватар дойдёт сам и откроет нужное</li>
            <li>Подарок в комнате — ваша награда: подойдите и заберите</li>
            <li>Первый визит в зону ставит отметку маршрута и открывает вещи для аватара</li></ul></div>
          <button class="btn btn-sm btn-secondary" data-hint-close style="background:#fff">Понятно</button></div>`}
        <div class="card office-card">
          <div class="office-stage" data-stage></div>
          <div class="office-hud"><span data-hud-wrap>${hudZone()}</span><span class="hud-pill hud-keys"><span class="kbd">←</span><span class="kbd">→</span> идти · <span class="kbd">↑</span><span class="kbd">↓</span> лифт · <span class="kbd">E</span> действие · или кликайте</span></div>
          <div data-prompt></div>
        </div>
        <div class="section-head mt-24"><h2 class="h3">Зоны офиса</h2><span class="small muted" data-route-count>${routeCount()}</span></div>
        <div class="zone-cards" data-zones>${zoneCards()}</div>
      </div>`;
    },
    mount(el) {
      const prompt = el.querySelector('[data-prompt]');
      office = new OM.Office(el.querySelector('[data-stage]'), {
        onZone(z) {
          zone = z;
          firstVisit(z);
          const w = el.querySelector('[data-hud-wrap]');
          if (w) w.innerHTML = hudZone();
          const zc = el.querySelector('[data-zones]');
          if (zc) zc.innerHTML = zoneCards();
        },
        onNear(n) {
          if (!n) { prompt.innerHTML = ''; return; }
          const label = n.kind === 'npc' ? `${esc(n.label)} — профиль` : esc(n.label);
          prompt.innerHTML = `<div class="office-prompt">${n.kind === 'gift' ? OM.icon('gift', 18) : n.kind === 'npc' ? OM.icon('user', 18) : OM.icon('spark', 18)}<span>${label}</span><button class="btn btn-primary btn-sm" data-near>${n.kind === 'gift' ? 'Забрать' : 'Открыть'} <span class="kbd" style="background:rgba(0,0,0,.08);box-shadow:none">E</span></button></div>`;
          prompt.querySelector('[data-near]').onclick = () => act(n);
        },
        onArrive: act,
        onTarget(label) {
          walkTo = label;
          const w = el.querySelector('[data-hud-wrap]');
          if (w) w.innerHTML = hudZone();
        },
      });
      zone = office.zone;
      if (zone && !S().visited.includes(zone)) setTimeout(() => firstVisit(zone), 400);
      const w = el.querySelector('[data-hud-wrap]');
      if (w) w.innerHTML = hudZone();
      el.querySelector('[data-zones]').innerHTML = zoneCards();
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-hint-close]')) {
          OM.state.hints = Object.assign({}, OM.state.hints, { office: true });
          OM.save();
          const card = el.querySelector('[data-hint-card]');
          if (card) card.remove();
          return;
        }
        const z = e.target.closest('[data-zone]');
        if (!z || !office) return;
        const h = OM.Office.HOTS.find((x) => x.id === MAIN_HOT[z.dataset.zone]);
        office.goTo({ floor: OM.Office.zoneFloor(h.zone), x: h.x, kind: 'hot', id: h.id, act: h.act, label: h.label });
        el.querySelector('.office-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return () => { if (office) office.destroy(); office = null; walkTo = null; };
    },
    update(el) {
      if (office) office.refresh();
      const w = el.querySelector('[data-hud-wrap]');
      if (w) w.innerHTML = hudZone();
      const zc = el.querySelector('[data-zones]');
      if (zc) zc.innerHTML = zoneCards();
      const rc = el.querySelector('[data-route-count]');
      if (rc) rc.textContent = routeCount();
    },
  };
})();
