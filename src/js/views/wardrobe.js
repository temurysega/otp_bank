/* Гардероб-примерочная: всё меняется на аватаре сразу, сохранение — одной кнопкой.
   Профиль в духе Telegram: цвет фона, узор, рамка и эмодзи-статус. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  const S = () => OM.state;

  const TABS = [
    { id: 'look', name: 'Внешность' },
    { id: 'clothes', name: 'Одежда', subs: [['top', 'Верх'], ['bottom', 'Низ'], ['shoes', 'Обувь']] },
    { id: 'acc', name: 'Аксессуары', subs: [['hat', 'Головной убор'], ['glasses', 'Очки'], ['extra', 'Аксессуар']] },
    { id: 'pet', name: 'Питомец' },
    { id: 'profile', name: 'Карточка профиля' },
  ];
  const SLOT_TAB = { top: 'clothes', bottom: 'clothes', shoes: 'clothes', hat: 'acc', glasses: 'acc', extra: 'acc', pet: 'pet', backdrop: 'profile', pattern: 'profile', frame: 'profile' };
  const ITEM_SLOTS = ['top', 'bottom', 'shoes', 'hat', 'glasses', 'extra', 'pet'];
  const PROF_SLOTS = ['backdrop', 'pattern', 'frame'];

  let draft = null, prof = null, tab = 'clothes', sub = { clothes: 'top', acc: 'hat' };

  function init() {
    draft = Object.assign({}, S().av);
    prof = Object.assign({}, S().prof);
    if (OM.wardrobeTab) { tab = OM.wardrobeTab; OM.wardrobeTab = null; }
    if (OM.tryOn) {
      const t = OM.tryOn;
      OM.tryOn = null;
      if (PROF_SLOTS.includes(t.slot)) prof[t.slot] = t.id;
      else { draft[t.slot] = t.id; if (t.color) draft[t.slot + 'Color'] = t.color; }
      tab = SLOT_TAB[t.slot] || tab;
      if (sub[tab] !== undefined) sub[tab] = t.slot;
    }
  }

  const same = () => JSON.stringify(draft) === JSON.stringify(S().av) && JSON.stringify(prof) === JSON.stringify(S().prof);
  function missing() {
    const out = [];
    ITEM_SLOTS.forEach((sl) => { const it = OM.item(sl, draft[sl]); if (it && !OM.store.itemState(it).owned) out.push(it); });
    PROF_SLOTS.forEach((sl) => { const it = OM.item(sl, prof[sl]); if (it && !OM.store.itemState(it).owned) out.push(it); });
    const title = OM.store.titles && OM.store.titles().find((x) => x.id === prof.title);
    if (title && !title.unlocked) out.push({ name: title.name, titleHint: title.description });
    return out;
  }

  function tag(it) {
    const st = OM.store.itemState(it);
    switch (st.kind) {
      case 'free': return st.label === 'Бесплатно' ? 'Бесплатно' : `${OM.icon('check', 11, 2.6)} ${esc(st.label)}`;
      case 'owned': return `${OM.icon('check', 11, 2.6)} ${esc(st.label)}`;
      case 'buy': return `${OM.fmt(it.price)} ${OM.coin('coin', 14)}`;
      case 'kit': return `Комплект · ${OM.fmt(st.price)} ${OM.coin('coin', 14)}`;
      case 'waiting': return 'Ждёт выдачи';
      default: return `${OM.icon('lock', 11, 2.2)} ${esc(st.label)}`;
    }
  }

  function tiles(slot, list, small) {
    return `<div class="items" ${small ? 'style="grid-template-columns:repeat(auto-fill,minmax(96px,1fr))"' : ''}>${list.map((it) => {
      const st = OM.store.itemState(it);
      const on = (PROF_SLOTS.includes(slot) ? prof[slot] : draft[slot]) === it.id;
      let pic;
      if (slot === 'pet') pic = it.id === 'none' ? `<span class="emoji">🚫</span>` : OM.avatar.pet(it.id, it.id === draft.pet ? draft.petColor : (it.colors || [])[0], { shadow: false });
      else if (slot === 'pattern') pic = OM.avatar.backdrop(prof.backdrop, it.id, { w: 120, h: 120, cy: 60, r0: 4, dense: true });
      else if (slot === 'frame') pic = `<div style="display:grid;place-items:center;width:100%;height:100%">${OM.ava(Object.assign({}, OM.person('me'), { av: draft, prof: Object.assign({}, prof, { frame: it.id }) }), 72, { title: false })}</div>`;
      else {
        const color = it.id === draft[slot] ? draft[slot + 'Color'] : (it.colors || [])[0];
        pic = it.id === 'none' ? `<span class="emoji">🚫</span>` : OM.avatar.itemPreview(slot, it.id, color, draft);
      }
      return `<button class="item ${on ? 'on' : ''} ${st.owned ? '' : 'locked'}" data-slot="${slot}" data-id="${it.id}" title="${esc(st.hint || it.name)}">
        <div class="item-pic">${pic}</div><div class="item-name">${esc(it.name)}</div><div class="item-tag">${tag(it)}</div>
        ${st.kind === 'locked' ? `<span class="lock">${OM.icon('lock', 12, 2.2)}</span>` : st.owned && it.src !== 'base' ? `<span class="owned-mark">${OM.icon('check', 12, 2.6)}</span>` : ''}
      </button>`;
    }).join('')}</div>`;
  }

  function swatches(slot, it) {
    if (!it || !it.colors || it.colors.length < 2) return '';
    const map = slot === 'pet' ? OM.avatar.PETC : OM.avatar.CLOTH;
    const cur = draft[slot + 'Color'] || it.colors[0];
    return `<div class="opt-group"><div class="opt-title"><span>Цвет: ${esc(it.name.toLowerCase())}</span></div><div class="swatches">${it.colors.map((c) => `<button class="swatch ${cur === c ? 'on' : ''}" style="background:${map[c]}" data-color="${slot}" data-v="${c}" aria-label="${c}"></button>`).join('')}</div></div>`;
  }

  function appearanceTab() {
    const A = D.appearance;
    const tilesOf = (slot, list) => `<div class="items" style="grid-template-columns:repeat(auto-fill,minmax(92px,1fr))">${list.map(([id, name]) => `<button class="item ${draft[slot] === id ? 'on' : ''}" data-look="${slot}" data-v="${id}"><div class="item-pic">${OM.avatar.itemPreview(slot, id, null, draft)}</div><div class="item-name">${esc(name)}</div></button>`).join('')}</div>`;
    return `<div class="opt-group"><div class="opt-title"><span>Фигура</span></div><div class="items" style="grid-template-columns:repeat(2,minmax(0,150px))">${A.body.map(([id, n]) => `<button class="item ${draft.body === id ? 'on' : ''}" data-body="${id}"><div class="item-pic">${OM.avatar.itemPreview('body', id, null, draft)}</div><div class="item-name">${n}</div></button>`).join('')}</div></div>
      <div class="opt-group"><div class="opt-title"><span>Тон кожи</span></div><div class="swatches">${A.skin.map(([id, c]) => `<button class="swatch ${draft.skin === id ? 'on' : ''}" style="background:${c}" data-look="skin" data-v="${id}" aria-label="Тон кожи ${id}"></button>`).join('')}</div></div>
      <div class="opt-group"><div class="opt-title"><span>Причёска</span></div>${tilesOf('hair', A.hair)}</div>
      <div class="opt-group"><div class="opt-title"><span>Цвет волос</span></div><div class="swatches">${A.hairColor.map(([id, n]) => `<button class="swatch ${draft.hairColor === id ? 'on' : ''}" style="background:${OM.avatar.HAIR[id]}" data-look="hairColor" data-v="${id}" title="${esc(n)}" aria-label="${esc(n)}"></button>`).join('')}</div></div>
      <div class="opt-group"><div class="opt-title"><span>Глаза</span></div>${tilesOf('eyes', A.eyes)}</div>
      <div class="opt-group"><div class="opt-title"><span>Улыбка</span></div>${tilesOf('mouth', A.mouth)}</div>
      <div class="opt-group"><div class="opt-title"><span>Щёки</span></div>${tilesOf('cheeks', A.cheeks)}</div>
      <div class="opt-group"><div class="opt-title"><span>Борода и усы</span></div>${tilesOf('facial', A.facial)}</div>`;
  }

  function profileTab() {
    const me = Object.assign({}, OM.person('me'), { av: draft, prof });
    const bds = D.items.filter((i) => i.slot === 'backdrop');
    const titles = OM.store.titles ? OM.store.titles() : [];
    const selectedTitle = titles.find((x) => x.id === prof.title && x.id !== 'none');
    return `${OM.tgCard(me, { size: 108, h: 250, cy: 90, badges: selectedTitle ? `<span class="tg-badge">${OM.icon('star', 13)} ${esc(selectedTitle.name)}</span>` : '' })}
      <div class="opt-group mt-20"><div class="opt-title"><span>Титул</span><span class="small">за ваш вклад</span></div><div class="chips chip-w">${titles.map((t) => `<button class="chip ${(prof.title || 'none') === t.id ? 'on' : ''}" data-title="${t.id}" ${t.unlocked ? '' : 'disabled'} title="${esc(t.description)}">${t.unlocked ? '' : OM.icon('lock', 12)} ${esc(t.name)}${t.temporary ? ' · временный' : ''}</button>`).join('')}</div><p class="small muted mt-12">Титул «В ритме» действует, пока держится серия закрытия задач. «Вклад месяца» — до конца месяца победы. Титулы нельзя купить.</p></div>
      <div class="opt-group mt-20"><div class="opt-title"><span>Цвет профиля</span><span class="small">как в Telegram</span></div><div class="swatches" style="gap:10px">${bds.map((it) => {
        const b = OM.avatar.BACKDROPS[it.id];
        const st = OM.store.itemState(it);
        return `<button class="swatch ${prof.backdrop === it.id ? 'on' : ''}" style="width:48px;height:48px;background:${b.anim ? `linear-gradient(135deg,${b.c1},${b.c3},${b.c2})` : `radial-gradient(circle at 40% 35%,${b.c1},${b.c2})`}" data-slot="backdrop" data-id="${it.id}" title="${esc(it.name + (st.owned ? '' : ' — ' + (st.hint || (it.price ? it.price + ' Коинов' : ''))))}">${st.owned ? '' : `<span style="position:absolute;right:-4px;top:-4px;width:20px;height:20px;border-radius:50%;background:#222;color:#fff;display:grid;place-items:center">${OM.icon(st.kind === 'buy' ? 'coins' : 'lock', 11, 2.2)}</span>`}</button>`;
      }).join('')}</div></div>
      <div class="opt-group"><div class="opt-title"><span>Узор</span></div>${tiles('pattern', D.items.filter((i) => i.slot === 'pattern'), true)}</div>
      <div class="opt-group"><div class="opt-title"><span>Рамка аватара</span><span class="small">знаки за вклад нельзя купить</span></div>${tiles('frame', D.items.filter((i) => i.slot === 'frame'), true)}</div>
      <div class="opt-group"><div class="opt-title"><span>Эмодзи-статус</span></div><div class="emoji-grid">${D.emojis.map((e) => `<button class="emoji-btn ${prof.emoji === e ? 'on' : ''}" data-emoji="${e}">${e}</button>`).join('')}<button class="emoji-btn ${!prof.emoji ? 'on' : ''}" data-emoji="" style="font-size:13px;font-family:var(--font)">нет</button></div></div>`;
  }

  function panel() {
    const t = TABS.find((x) => x.id === tab);
    let body = '';
    if (tab === 'look') body = appearanceTab();
    else if (tab === 'profile') body = profileTab();
    else if (tab === 'pet') {
      const it = OM.item('pet', draft.pet);
      body = `${tiles('pet', D.items.filter((i) => i.slot === 'pet'))}${swatches('pet', it)}
        <div class="opt-group"><label class="field"><span class="field-label">Имя питомца</span><input class="input" data-petname value="${esc(S().petName)}" maxlength="18"></label></div>`;
    } else {
      const slot = sub[tab];
      const list = D.items.filter((i) => i.slot === slot);
      body = `<div class="sub-tabs">${t.subs.map(([id, n]) => `<button class="chip ${slot === id ? 'on' : ''}" data-sub="${id}">${n}</button>`).join('')}</div>${tiles(slot, list)}${swatches(slot, OM.item(slot, draft[slot]))}`;
    }
    return `<div class="card" style="padding:22px"><div class="ward-tabs seg" style="display:flex;flex-wrap:wrap;width:100%">${TABS.map((x) => `<button class="${tab === x.id ? 'on' : ''}" data-tab="${x.id}" style="flex:1">${x.name}</button>`).join('')}</div>${body}</div>`;
  }

  function mirror() {
    const miss = missing();
    const changed = !same();
    const petOn = draft.pet && draft.pet !== 'none';
    const howTo = (it) => {
      if (it.titleHint) return `<span class="small muted">${esc(it.titleHint)}</span>`;
      const st = OM.store.itemState(it);
      if (st.kind === 'buy') return `<button class="btn btn-xs btn-primary" data-act="buyItem" data-slot="${it.slot}" data-id="${it.id}" data-color="${draft[it.slot + 'Color'] || ''}">Купить · ${OM.fmt(it.price)}</button>`;
      if (st.kind === 'kit') return `<button class="btn btn-xs btn-primary" data-act="orderKit" data-id="${it.kit}">Комплект · ${OM.fmt(st.price)}</button>`;
      if (st.kind === 'waiting') return `<span class="small muted">ждёт выдачи заказа</span>`;
      return `<span class="small muted">${esc(st.hint || '')}</span>`;
    };
    return `<div class="mirror">
      <div class="mirror-frame">
        <div class="stage-bg">${OM.avatar.backdrop(prof.backdrop, prof.pattern, { w: 400, h: 520, cy: 250, r0: 110 })}</div>
        <span class="curtain l"></span><span class="curtain r"></span>
        <span class="mirror-tag badge ${changed ? 'badge-lime' : 'badge-dark'}" style="height:30px;font-size:13px">${changed ? OM.icon('spark', 13) + ' Примерка' : OM.icon('check', 13, 2.4) + ' Сейчас на вас'}</span>
        <div class="mirror-av">${OM.avatar.svg(draft, { view: 'full' })}</div>
        ${petOn ? `<div class="mirror-pet">${OM.avatar.pet(draft.pet, draft.petColor)}</div>` : ''}
      </div>
      ${miss.length ? `<div class="try-note">${OM.icon('info', 18)}<div class="grow"><div><b style="font-weight:500">Нужно получить:</b></div>${miss.map((it) => `<div class="row space mt-8" style="gap:8px"><span class="small">${esc(it.name)}</span>${howTo(it)}</div>`).join('')}</div></div>` : ''}
      <div class="mirror-actions">
        <button class="btn btn-primary btn-lg" data-save ${miss.length || !changed ? 'disabled' : ''}>${OM.icon('check', 18, 2.2)} ${changed ? 'Сохранить образ' : 'Образ сохранён'}</button>
        <button class="btn btn-secondary btn-lg btn-icon" data-random title="Случайный образ" aria-label="Случайный образ">${OM.icon('refresh', 20)}</button>
        <button class="btn btn-secondary btn-lg" data-reset ${changed ? '' : 'disabled'}>Сбросить</button>
      </div>
    </div>`;
  }

  function randomize() {
    const pick = (a) => a[(Math.random() * a.length) | 0];
    const A = D.appearance;
    draft.skin = pick(A.skin)[0];
    draft.hair = pick(A.hair.slice(0, 9))[0];
    draft.hairColor = pick(A.hairColor)[0];
    draft.eyes = pick(A.eyes)[0];
    draft.mouth = pick(A.mouth)[0];
    ITEM_SLOTS.filter((s) => s !== 'pet').forEach((slot) => {
      const own = D.items.filter((i) => i.slot === slot && OM.store.itemState(i).owned);
      const it = pick(own);
      draft[slot] = it.id;
      if (it.colors) draft[slot + 'Color'] = pick(it.colors);
    });
    if (Math.random() < 0.5) draft.hat = 'none';
    if (Math.random() < 0.5) draft.extra = 'none';
  }

  OM.views.wardrobe = {
    title: 'Гардероб',
    render() {
      if (!draft) init();
      return `<div class="container">
        <div class="page-head"><h1 class="h1">Гардероб</h1><span class="small muted">Примерка бесплатна</span></div>
        <div class="try-note" style="margin:0 0 20px;background:var(--lime-3)">${OM.icon('star', 18)}<span>Особые образы за вклад: куртка «В ритме» — за 3 недели закрытия задач подряд, мантия «Вклад месяца» — на месяц победы. Отпуск и больничный замораживают серию.</span></div>
        <div class="fitting">${mirror()}${panel()}</div>
      </div>`;
    },
    mount(el) {
      const repaint = () => {
        const fit = el.querySelector('.fitting');
        if (fit) fit.innerHTML = mirror() + panel();
      };
      el.addEventListener('click', (e) => {
        const t = e.target;
        const tb = t.closest('[data-tab]');
        if (tb) { tab = tb.dataset.tab; repaint(); return; }
        const sb = t.closest('[data-sub]');
        if (sb) { sub[tab] = sb.dataset.sub; repaint(); return; }
        const it = t.closest('[data-slot]');
        if (it && !t.closest('[data-act]')) {
          const slot = it.dataset.slot, id = it.dataset.id;
          if (PROF_SLOTS.includes(slot)) prof[slot] = id;
          else {
            draft[slot] = id;
            const item = OM.item(slot, id);
            if (item && item.colors && !item.colors.includes(draft[slot + 'Color'])) draft[slot + 'Color'] = item.colors[0];
          }
          repaint();
          return;
        }
        const bd = t.closest('[data-body]');
        if (bd) { draft = OM.avatar.applyBody(draft, bd.dataset.body); repaint(); return; }
        const lk = t.closest('[data-look]');
        if (lk) { draft[lk.dataset.look] = lk.dataset.v; repaint(); return; }
        const c = t.closest('[data-color]');
        if (c) { draft[c.dataset.color + 'Color'] = c.dataset.v; repaint(); return; }
        const em = t.closest('[data-emoji]');
        if (em) { prof.emoji = em.dataset.emoji; repaint(); return; }
        const title = t.closest('[data-title]');
        if (title && !title.disabled) { prof.title = title.dataset.title; repaint(); return; }
        if (t.closest('[data-random]')) { randomize(); repaint(); return; }
        if (t.closest('[data-reset]')) { draft = Object.assign({}, S().av); prof = Object.assign({}, S().prof); repaint(); return; }
        if (t.closest('[data-save]') && !missing().length) {
          OM.store.saveAvatar(draft);
          OM.store.setProf(prof);
          OM.toast('Образ сохранён — коллеги видят его в офисе и профиле', { icon: 'hanger' });
          const av = el.querySelector('.mirror-av');
          if (av) av.classList.add('pop');
        }
      });
      el.addEventListener('change', (e) => {
        if (e.target.matches('[data-petname]')) {
          const v = e.target.value.trim();
          if (v) { OM.store.setPetName(v); OM.toast(`Питомца зовут ${esc(v)}`, { icon: 'paw' }); }
        }
      });
      return () => { draft = null; prof = null; };
    },
  };
})();
