/* Сквозные сценарии: благодарность, номинация, получение награды, награда руководителя,
   заказ комплекта и покупки, профиль коллеги, знакомство на ресепшене. */
(function () {
  'use strict';
  const OM = (window.OM = window.OM || {});
  const D = OM.DATA;
  const A = (OM.actions = OM.actions || {});
  const esc = OM.esc;

  // ---------- выбор коллеги ----------
  function match(q) {
    q = (q || '').trim().toLowerCase();
    const list = OM.everyone().filter((p) => p.id !== 'me');
    if (!q) return list.sort((a, b) => (OM.isTeam(b.id) - OM.isTeam(a.id)));
    return list.filter((p) => [p.name, p.role, p.team, p.city].concat(p.skills || []).join(' ').toLowerCase().includes(q));
  }
  function pickerHtml(q, sel, limit) {
    const list = match(q).slice(0, limit || 12);
    if (!list.length) return '<div class="empty small">Никого не нашли. Попробуйте имя, команду или компетенцию</div>';
    return list.map((p) => `<button type="button" class="pick ${sel === p.id ? 'on' : ''}" data-pick="${p.id}">${OM.ava(p, 36, { title: false })}<span class="grow"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span></button>`).join('');
  }
  function chosenHtml(p, changeAttr) {
    return `<div class="chosen">${OM.ava(p, 44)}<div class="grow"><b style="font-weight:500">${esc(p.name)}</b><div class="small muted">${esc(p.role)} · ${esc(p.team)}</div></div><button type="button" class="btn btn-sm btn-secondary" ${changeAttr}>Изменить</button></div>`;
  }
  const catChips = (sel) => Object.values(D.cats).map((c) => `<button type="button" class="chip ${sel === c.id ? 'on' : ''}" data-cat="${c.id}"><i class="cdot" style="background:${c.color}"></i>${c.name} <span class="muted small">· ${c.ru}</span></button>`).join('');

  // Подсказка прямо под полем вместо молча неактивной кнопки
  function flag(el, part, msg) {
    const box = el.querySelector(`[data-err="${part}"]`);
    if (!box) return;
    box.textContent = msg || '';
    box.hidden = !msg;
    const field = box.closest('.field');
    if (field) field.classList.toggle('invalid', !!msg);
  }
  function validate(el, rules) {
    let first = null;
    rules.forEach(([bad, part, msg]) => {
      flag(el, part, bad ? msg : '');
      if (bad && !first) first = el.querySelector(`[data-err="${part}"]`);
    });
    if (!first) return true;
    const field = first.closest('.field');
    field.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const input = field.querySelector('input, textarea');
    if (input) setTimeout(() => input.focus({ preventScroll: true }), 250);
    field.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 260 });
    return false;
  }

  // ---------- Поблагодарить ----------
  A.thank = (ds) => {
    const st = { to: (ds && ds.to) || null, what: '', help: '', cat: (ds && ds.cat) || 'result', vis: 'public', nominate: false, q: '' };
    const form = () => `
      <div class="modal-title">Поблагодарить</div>
      <div class="modal-sub">Три поля: кому → за какое действие → чем помогло. Для вас это бесплатно</div>
      <div class="modal-body col" style="gap:18px">
        <div class="field"><span class="field-label">Кому</span><div data-part="to"></div><span class="field-error" data-err="to" hidden></span></div>
        <label class="field"><span class="field-label">За какое действие</span><textarea class="input" data-in="what" rows="2" placeholder="Например: нашла ошибку в витрине и подготовила инструкцию">${esc(st.what)}</textarea><span class="field-error" data-err="what" hidden></span></label>
        <label class="field"><span class="field-label">Чем помогло</span><textarea class="input" data-in="help" rows="2" placeholder="Например: три команды теперь считают отток одинаково">${esc(st.help)}</textarea></label>
        <div class="field"><span class="field-label">Ценность банка</span><div class="chips chip-w" data-part="cat">${catChips(st.cat)}</div></div>
        <div class="field"><span class="field-label">Кто увидит</span><div class="seg" data-part="vis">${[['public', 'Все коллеги'], ['team', 'Команда'], ['private', 'Только получатель']].map(([v, n]) => `<button type="button" class="${st.vis === v ? 'on' : ''}" data-vis="${v}">${n}</button>`).join('')}</div></div>
        <label class="check"><input type="checkbox" data-in="nominate"><span>Номинировать этот вклад на «Выбор коллег»<br><span class="small muted">Номинация не обещает выплату: награду назначает руководитель из лимита</span></span></label>
      </div>
      <div class="modal-foot"><button class="btn btn-primary btn-lg" data-send>${OM.icon('send', 18)} Отправить</button><span class="small muted" style="align-self:center">Обычно занимает меньше минуты</span></div>`;
    const toPart = () => (st.to
      ? chosenHtml(OM.person(st.to), 'data-change')
      : `<div class="search"><input class="input" data-in="q" placeholder="Имя, команда или компетенция" value="${esc(st.q)}" autofocus>${OM.icon('search', 18)}</div><div class="picker mt-8" data-part="list">${pickerHtml(st.q)}</div>`);
    OM.modal.open({
      size: 'wide',
      label: 'Поблагодарить',
      html: form,
      onMount(el, entry, render) {
        const paintTo = () => { el.querySelector('[data-part="to"]').innerHTML = toPart(); const q = el.querySelector('[data-in="q"]'); if (q) q.focus(); };
        const valid = () => validate(el, [
          [!st.to, 'to', 'Выберите, кого благодарите'],
          [st.what.trim().length < 4, 'what', 'Опишите действие — хватит пары слов'],
        ]);
        paintTo();
        el.addEventListener('input', (e) => {
          const k = e.target.dataset.in;
          if (!k) return;
          if (k === 'q') { st.q = e.target.value; el.querySelector('[data-part="list"]').innerHTML = pickerHtml(st.q); return; }
          if (k === 'nominate') { st.nominate = e.target.checked; return; }
          st[k] = e.target.value;
          flag(el, k, '');
        });
        el.addEventListener('click', (e) => {
          const pk = e.target.closest('[data-pick]');
          if (pk) { st.to = pk.dataset.pick; paintTo(); flag(el, 'to', ''); return; }
          if (e.target.closest('[data-change]')) { st.to = null; paintTo(); return; }
          const c = e.target.closest('[data-cat]');
          if (c) { st.cat = c.dataset.cat; el.querySelector('[data-part="cat"]').innerHTML = catChips(st.cat); return; }
          const v = e.target.closest('[data-vis]');
          if (v) { st.vis = v.dataset.vis; el.querySelectorAll('[data-vis]').forEach((b) => b.classList.toggle('on', b === v)); return; }
          if (e.target.closest('[data-again]')) { Object.assign(st, { to: null, what: '', help: '', nominate: false, q: '' }); render(form()); paintTo(); return; }
          if (e.target.closest('[data-send]') && valid()) {
            OM.store.thank({ to: st.to, what: st.what.trim(), help: st.help.trim(), cat: st.cat, vis: st.vis });
            if (st.nominate) OM.store.nominate({ who: st.to, cat: st.cat, title: st.what.trim(), what: st.what.trim(), help: st.help.trim() });
            const p = OM.person(st.to);
            render(`<div style="text-align:center;padding:12px 0 4px">
              <div class="pop" style="display:inline-block">${OM.ava(p, 120)}</div>
              <div class="modal-title mt-16" style="padding:0">Благодарность отправлена</div>
              <p class="lead mt-8">${esc(OM.firstName(p))} увидит её сразу. Вклад попадёт в портфолио достижений${st.nominate ? ', а номинация — на проверку' : ''}.</p>
              <div class="try-note" style="text-align:left;background:var(--surface)">${OM.icon('info', 18)}<span>Благодарность не тратит ваши Коины и не создаёт новые: ценность — в признании. Награду за подтверждённый вклад назначает руководитель.</span></div>
              <div class="modal-foot" style="justify-content:center"><button class="btn btn-primary" data-close>Готово</button><button class="btn btn-secondary" data-again>Поблагодарить ещё</button></div></div>`);
            OM.fx.confetti({ n: 90 });
          }
        });
      },
    });
  };

  // ---------- Номинировать вклад ----------
  A.nominate = (ds) => {
    const st = { who: (ds && ds.who) || null, cat: (ds && ds.cat) || 'result', title: '', what: '', help: '', q: '' };
    const stage = OM.state.stage;
    const note = stage === 'nominations'
      ? 'Номинация попадёт в текущий отбор: HRBP проверит факт до 15-го числа.'
      : 'Номинации принимаются с 1 по 10 число — ваша попадёт в отбор следующего месяца.';
    OM.modal.open({
      size: 'wide',
      label: 'Номинировать вклад',
      html: () => `
        <div class="modal-title">Номинировать вклад</div>
        <div class="modal-sub">Номинация относится к конкретному достижению, а не к человеку вообще</div>
        <div class="modal-body col" style="gap:18px">
          <div class="field"><span class="field-label">Категория «Выбора коллег»</span><div class="chips chip-w" data-part="cat">${catChips(st.cat)}</div></div>
          <div class="field"><span class="field-label">Чей вклад</span><div data-part="who"></div><span class="field-error" data-err="who" hidden></span></div>
          <label class="field"><span class="field-label">Название вклада</span><input class="input" data-in="title" placeholder="Например: единая инструкция для разных команд"><span class="field-error" data-err="title" hidden></span></label>
          <label class="field"><span class="field-label">Что сделано и чем помогло</span><textarea class="input" data-in="what" rows="3" placeholder="Действие, польза для коллег или клиентов, участники"></textarea></label>
          <div class="try-note" style="background:var(--surface)">${OM.icon('calendar', 18)}<span>${note}</span></div>
        </div>
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-send>Отправить номинацию</button></div>`,
      onMount(el, entry, render) {
        const paint = () => {
          el.querySelector('[data-part="who"]').innerHTML = st.who
            ? chosenHtml(OM.person(st.who), 'data-change')
            : `<div class="search"><input class="input" data-in="q" placeholder="Имя, команда или компетенция">${OM.icon('search', 18)}</div><div class="picker mt-8" data-part="list">${pickerHtml(st.q)}</div>`;
        };
        paint();
        el.addEventListener('input', (e) => {
          const k = e.target.dataset.in;
          if (k === 'q') { st.q = e.target.value; el.querySelector('[data-part="list"]').innerHTML = pickerHtml(st.q); return; }
          if (k) { st[k] = e.target.value; flag(el, k, ''); }
        });
        el.addEventListener('click', (e) => {
          const pk = e.target.closest('[data-pick]');
          if (pk) { st.who = pk.dataset.pick; paint(); flag(el, 'who', ''); return; }
          if (e.target.closest('[data-change]')) { st.who = null; paint(); return; }
          const c = e.target.closest('[data-cat]');
          if (c) { st.cat = c.dataset.cat; el.querySelector('[data-part="cat"]').innerHTML = catChips(st.cat); return; }
          if (e.target.closest('[data-send]') && validate(el, [
            [!st.who, 'who', 'Выберите коллегу, чей вклад номинируете'],
            [st.title.trim().length < 4, 'title', 'Назовите вклад — например, «Единая инструкция для регионов»'],
          ])) {
            OM.store.nominate({ who: st.who, cat: st.cat, title: st.title.trim(), what: st.what.trim() });
            render(`<div style="text-align:center;padding:8px 0">
              <div class="stamp-big">${OM.icon('vote', 40, 2)}</div>
              <div class="modal-title mt-20" style="padding:0">Номинация отправлена</div>
              <p class="lead mt-8">${note}</p>
              <p class="small muted mt-12">За номинацию и голос Коины не начисляются. Фонд «Выбора коллег» фиксирован до начала голосования.</p>
              <div class="modal-foot" style="justify-content:center"><button class="btn btn-primary" data-close>Хорошо</button><a class="btn btn-secondary" href="#/vote" data-close>К «Выбору коллег»</a></div></div>`);
          }
        });
      },
    });
  };

  // ---------- Получить награду ----------
  A.claim = (ds, el) => {
    const p = OM.state.pending.find((x) => x.id === ds.id);
    if (!p) return;
    const rect = (el || document.body).getBoundingClientRect();
    const from = OM.state.balance[p.cur];
    OM.store.claim(p.id);
    OM.fx.flyCoins(rect, p.cur, from, from + p.amount);
    OM.fx.confetti({ x: rect.left + rect.width / 2, y: rect.top, n: 80 });
    OM.toast(`+${OM.fmt(p.amount)} ${OM.curName(p.cur, p.amount)} — награда получена`, { coin: p.cur });
  };
  A.claimAll = (ds, el) => {
    const ids = OM.state.pending.map((p) => p.id);
    ids.forEach((id, i) => setTimeout(() => A.claim({ id }, el), i * 650));
  };
  A.rewardCard = (ds) => {
    const p = OM.state.pending.find((x) => x.id === ds.id);
    if (!p) return;
    const from = p.from ? OM.person(p.from) : null;
    OM.modal.open({
      label: 'Награда',
      html: `<div style="text-align:center">
        <div class="reward-gift" style="width:84px;height:84px;border-radius:24px;margin:0 auto">${OM.icon('gift', 40, 1.8)}</div>
        <div class="eyebrow mt-20">${p.kind === 'award' ? 'Признание руководителя · ' + esc(p.tier) : 'Важная дата'}</div>
        <div class="h2 mt-8" style="display:flex;align-items:center;justify-content:center;gap:10px">+${OM.fmt(p.amount)} ${OM.coin(p.cur, 34)}</div>
        <div class="muted mt-4">${OM.curName(p.cur, p.amount)}</div>
        <div class="story mt-20" style="text-align:left">
          ${from ? `<div class="row">${OM.ava(from, 36)}<div><b style="font-weight:500">${esc(from.name)}</b><div class="small muted">${esc(from.role)}</div></div></div>` : ''}
          <p class="${from ? 'mt-12' : ''}">${esc(p.text)}</p>
          ${p.cat ? `<div class="mt-8">${OM.catBadge(p.cat)}</div>` : ''}
        </div>
        <div class="modal-foot" style="justify-content:center"><button class="btn btn-primary btn-lg btn-caps" data-take>Забрать</button></div>
        <p class="small muted">Награда забирается один раз и сразу попадает на баланс</p></div>`,
      onMount(el, entry) {
        el.addEventListener('click', (e) => {
          const b = e.target.closest('[data-take]');
          if (!b) return;
          A.claim({ id: p.id }, b);
          OM.modal.close(entry);
        });
      },
    });
  };

  // ---------- Профиль коллеги (карточка) ----------
  A.profileCard = (ds) => {
    const p = OM.person(ds.id);
    if (!p) return;
    const ach = OM.achOf(p.id)[0];
    OM.modal.open({
      label: p.name,
      html: `${OM.tgCard(p, { size: 120, h: 300, actions: `<a class="btn btn-primary" href="#/profile/${p.id}" data-close>Профиль</a>${p.id !== 'me' ? `<button class="btn btn-secondary" data-act="thank" data-to="${p.id}">${OM.icon('heart', 18)} Поблагодарить</button>` : ''}` })}
        ${ach ? `<div class="ach mt-16" style="background:var(--surface)">${OM.catBadge(ach.cat)} <span class="badge badge-soft">${OM.icon('check', 12, 2.4)} Подтверждено</span><div class="ach-title">${esc(ach.title)}</div><div class="ach-text small">${esc(ach.what)}</div></div>` : `<p class="muted mt-16 small">Подтверждённых достижений пока нет — у новых сотрудников полноценный профиль и доступ к признанию.</p>`}
        <div class="row mt-16 small muted">${OM.icon('flame', 16)} Стрик ${OM.streakOf(p.id)} · ${OM.icon('play', 14)} Рекорд забега ${OM.fmt(OM.gameBest(p.id))}</div>`,
      onMount(el) {
        el.addEventListener('click', (e) => { if (e.target.closest('[data-act="thank"]')) OM.modal.close(); });
      },
    });
  };

  // ---------- Карточка вещи, увиденной у коллеги ----------
  A.itemCard = (ds) => {
    const it = OM.item(ds.slot, ds.id);
    const owner = OM.person(ds.owner || 'me');
    if (!it) return;
    const st = OM.store.itemState(it);
    const kit = it.src === 'kit' ? D.shop.kits.find((k) => k.id === it.kit) : null;
    const mine = Object.assign({}, OM.state.av, { [it.slot]: it.id }, ds.color ? { [it.slot + 'Color']: ds.color } : {});
    OM.modal.open({
      label: it.name,
      html: `<div class="modal-title">${esc(it.name)}</div>
        <div class="modal-sub">${kit ? 'Комплект «в жизни и в офисе»: реальная вещь и цифровой двойник' : it.src === 'digital' ? 'Цифровая вещь — только для аватара' : st.hint || st.label}</div>
        <div class="grid g-2 mt-20" style="gap:12px">
          <div class="card card-tight" style="text-align:center"><div class="small muted">У ${esc(OM.firstName(owner))}</div><div style="height:220px;margin-top:6px">${OM.avatar.svg(owner.av, { view: 'full' })}</div></div>
          <div class="card card-tight" style="text-align:center;background:var(--violet-2)"><div class="small muted">На вас</div><div style="height:220px;margin-top:6px">${OM.avatar.svg(mine, { view: 'full' })}</div></div>
        </div>
        <div class="modal-foot">
          <a class="btn btn-primary" href="#/wardrobe" data-try data-close>Примерить в гардеробе</a>
          ${kit && !st.owned ? `<button class="btn btn-secondary" data-act="orderKit" data-id="${kit.id}">Заказать комплект · ${OM.money(kit.price, 'coin', 18)}</button>` : ''}
        </div>`,
      onMount(el) {
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-try]')) OM.tryOn = { slot: it.slot, id: it.id, color: ds.color };
          if (e.target.closest('[data-act="orderKit"]')) OM.modal.close();
        });
      },
    });
  };

  // ---------- Награда руководителя ----------
  A.award = (ds) => {
    const rv = ds.review ? D.manager.reviews.find((r) => r.id === ds.review) : null;
    const who = rv ? rv.who : ds.who;
    const p = OM.person(who);
    const st = { tier: rv ? rv.suggest : 'help', cat: rv ? rv.cat : 'result', text: rv ? `${rv.title}. ${rv.text}` : '', talk: true };
    const days = OM.store.teamRec(p);
    const preview = () => {
      const tr = D.awardTiers.find((t) => t.id === st.tier);
      const cur = OM.store.tier();
      const willCover = days == null || days > 30;
      const cov = OM.store.coverage();
      const covAfter = (cov.covered + (willCover ? 1 : 0)) / cov.total;
      let lvl = 1;
      if (covAfter >= 0.6) lvl = 2;
      if (covAfter >= 0.85 && D.manager.median <= 7) lvl = 3;
      const bonusAfter = Math.round(((OM.state.mgr.qAwarded + tr.amount) * lvl) / 100);
      const left = OM.store.fundLeft() - tr.amount;
      return `<div class="grid g-3" style="gap:10px">
        <div class="stat" style="background:var(--surface)"><div class="stat-v">${OM.fmt(tr.amount)} ${OM.coin('ru', 20)}</div><div class="stat-l">из фонда, останется ${OM.fmt(Math.max(0, left))}</div></div>
        <div class="stat" style="background:var(--surface)"><div class="stat-v">${Math.round(covAfter * 100)}%</div><div class="stat-l">охват команды за 30 дней${willCover ? ' (+1 человек)' : ''}</div></div>
        <div class="stat" style="background:${lvl > cur.level ? 'var(--lime)' : 'var(--surface)'}"><div class="stat-v">+${OM.fmt(bonusAfter - cur.bonus)} ${OM.coin('coin', 20)}</div><div class="stat-l">к вашему бонусу · уровень ${lvl}%${lvl > cur.level ? ' ↑' : ''}</div></div>
      </div>${left < 0 ? '<p class="small mt-8" style="color:#B3261E">Не хватает фонда: выберите ступень меньше или запросите центральный фонд</p>' : ''}`;
    };
    const tiers = () => D.awardTiers.map((t) => `<button type="button" class="tier-opt ${st.tier === t.id ? 'on' : ''}" data-tier="${t.id}"><span class="small muted">${t.name}</span><b>${OM.fmt(t.amount)} ${OM.coin('ru', 20)}</b><span class="small muted" style="display:block;margin-top:6px;line-height:1.35">${t.desc}</span></button>`).join('');
    OM.modal.open({
      size: 'wide',
      label: 'Наградить',
      html: () => `<div class="row">${OM.ava(p, 56)}<div class="grow"><div class="modal-title" style="font-size:24px">Наградить: ${esc(p.name)}</div>
        <div class="small muted mt-4">${esc(p.role)} · ${days == null ? (p.g === 'f' ? 'ещё не получала признания' : 'ещё не получал признания') : days === 0 ? 'признание сегодня' : 'последнее признание ' + days + ' ' + OM.plural(days, ['день', 'дня', 'дней']) + ' назад'}</div></div></div>
        <div class="modal-body col" style="gap:18px">
          <div class="field"><span class="field-label">Ступень награды</span><div class="tier-pick" data-part="tiers">${tiers()}</div></div>
          <label class="field"><span class="field-label">Основание: что сделано → чем помогло</span><textarea class="input" data-in="text" rows="3" placeholder="Конкретное действие и эффект для коллег или клиентов">${esc(st.text)}</textarea><span class="field-error" data-err="text" hidden></span></label>
          <div class="field"><span class="field-label">Ценность</span><div class="chips chip-w" data-part="cat">${catChips(st.cat)}</div></div>
          <label class="check"><input type="checkbox" data-in="talk" checked><span>Обсужу результат лично</span></label>
          <div data-part="preview">${preview()}</div>
        </div>
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-give>Назначить награду</button><span class="small muted" style="align-self:center">Выше 5 000 — второе согласование из центрального фонда</span></div>`,
      onMount(el, entry) {
        const repaint = () => { el.querySelector('[data-part="preview"]').innerHTML = preview(); };
        el.addEventListener('input', (e) => { if (e.target.dataset.in === 'text') { st.text = e.target.value; flag(el, 'text', ''); } if (e.target.dataset.in === 'talk') st.talk = e.target.checked; });
        el.addEventListener('click', (e) => {
          const t = e.target.closest('[data-tier]');
          if (t) { st.tier = t.dataset.tier; el.querySelector('[data-part="tiers"]').innerHTML = tiers(); repaint(); return; }
          const c = e.target.closest('[data-cat]');
          if (c) { st.cat = c.dataset.cat; el.querySelector('[data-part="cat"]').innerHTML = catChips(st.cat); return; }
          const g = e.target.closest('[data-give]');
          if (!g) return;
          if (!validate(el, [[st.text.trim().length < 6, 'text', 'Напишите основание: что сделано и чем помогло — так награда проходит проверку']])) return;
          const res = OM.store.award({ who, tier: st.tier, cat: st.cat, text: st.text.trim(), review: rv ? rv.id : null });
          if (!res.ok) { OM.toast('Не хватает фонда на эту ступень', { icon: 'info' }); return; }
          OM.modal.close(entry);
          const r = g.getBoundingClientRect();
          OM.fx.confetti({ x: r.left + r.width / 2, y: r.top, n: res.after.level > res.before.level ? 160 : 70 });
          OM.toast(`${esc(OM.firstName(p))} получит ${OM.fmt(res.amount)} РуКоинов`, { coin: 'ru' });
          if (res.after.level > res.before.level) setTimeout(() => OM.toast(`Ваш бонус вырос до ${res.after.level}% — это +${OM.fmt(res.after.bonus)} Коинов за квартал`, { icon: 'spark', ms: 4200 }), 700);
        });
      },
    });
  };
  A.dropReview = (ds) => {
    OM.store.dropReview(ds.id);
    OM.toast('Номинация возвращена автору на уточнение', { icon: 'refresh' });
  };

  // ---------- Покупки и заказы ----------
  A.buyItem = (ds) => {
    const it = OM.item(ds.slot, ds.id);
    if (!it) return;
    const bal = OM.state.balance.coin;
    const ok = bal >= it.price;
    const preview = ['backdrop', 'pattern', 'frame'].includes(it.slot)
      ? OM.tgCard(Object.assign({}, OM.person('me'), { prof: Object.assign({}, OM.state.prof, { [it.slot]: it.id }) }), { size: 100, h: 240, sub: false })
      : it.slot === 'pet'
        ? `<div class="card" style="height:220px;display:grid;place-items:center">${OM.avatar.pet(it.id, ds.color, {})}</div>`
        : `<div class="card" style="height:260px;background:var(--violet-2)">${OM.avatar.svg(Object.assign({}, OM.state.av, { [it.slot]: it.id }, ds.color ? { [it.slot + 'Color']: ds.color } : {}), { view: 'full' })}</div>`;
    OM.modal.open({
      label: it.name,
      html: `<div class="modal-title">${esc(it.name)}</div>
        <div class="modal-sub">Цифровая вещь — только для аватара, без материального права. Остаётся навсегда.</div>
        <div class="mt-20">${preview}</div>
        <div class="row space mt-20"><span class="muted">Цена</span><span class="h3">${OM.money(it.price, 'coin', 26)}</span></div>
        <div class="row space mt-8 small"><span class="muted">Ваш баланс</span><span>${OM.money(bal, 'coin', 18)}</span></div>
        ${ok ? '' : `<div class="try-note" style="background:var(--warn-2)">${OM.icon('info', 18)}<span>Не хватает ${OM.fmt(it.price - bal)} Коинов. <a class="link" href="#/bonuses" data-close>Как получить бонусы</a></span></div>`}
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-buy ${ok ? '' : 'disabled'}>Купить и надеть</button><button class="btn btn-secondary btn-lg" data-close>Подумаю</button></div>`,
      onMount(el, entry) {
        el.addEventListener('click', (e) => {
          if (!e.target.closest('[data-buy]')) return;
          if (!OM.store.buy(it)) return;
          if (['backdrop', 'pattern', 'frame'].includes(it.slot)) OM.store.setProf({ [it.slot]: it.id });
          else {
            const av = Object.assign({}, OM.state.av, { [it.slot]: it.id });
            if (ds.color) av[it.slot + 'Color'] = ds.color;
            OM.store.saveAvatar(av);
            if (OM.wardrobeDraft) OM.wardrobeDraft = Object.assign({}, av);
          }
          OM.modal.close(entry);
          OM.fx.confetti({ n: 70 });
          OM.toast(`«${esc(it.name)}» теперь в вашем гардеробе`, { icon: 'hanger' });
        });
      },
    });
  };

  A.orderKit = (ds) => {
    const kit = D.shop.kits.find((k) => k.id === ds.id);
    if (!kit) return;
    const twin = OM.item(kit.slot, kit.twin);
    const st = { step: 0, rec: 'self', to: null, size: kit.sizes.length === 1 ? kit.sizes[0] : 'M', how: 'office', q: '' };
    const bal = () => OM.state.balance.coin;
    const steps = () => `<div class="steps">${[0, 1, 2, 3].map((i) => `<i class="${i <= st.step ? 'on' : ''}"></i>`).join('')}</div>`;
    const tryAv = Object.assign({}, OM.state.av, { [kit.slot]: kit.twin });
    const views = [
      () => `<div class="modal-title">${esc(kit.name)}</div><div class="modal-sub">Шаг 1 из 4 · Примерка — ничего не списывается</div>${steps()}
        <div class="grid g-2 mt-20" style="gap:16px;align-items:center">
          <div class="card" style="height:300px;background:var(--violet-2)">${OM.avatar.svg(tryAv, { view: 'full' })}</div>
          <div class="col">
            <span class="badge badge-dark" style="align-self:flex-start">С реальной вещью</span>
            <p>${esc(kit.desc)}. Цифровая часть включена в цену; один физический заказ.</p>
            <div class="h3">${OM.money(kit.price, 'coin', 26)}</div>
            <div class="small muted">Осталось ${kit.left} из ${kit.limit} в первом тираже</div>
            ${bal() < kit.price ? `<div class="try-note" style="background:var(--warn-2)">${OM.icon('info', 18)}<span>Не хватает ${OM.fmt(kit.price - bal())} Коинов. Можно <a class="link" href="#/bonuses" data-close>конвертировать РуКоины</a> 1:1.</span></div>` : ''}
          </div></div>
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-next ${bal() < kit.price ? 'disabled' : ''}>Дальше</button></div>`,
      () => `<div class="modal-title">Кому комплект</div><div class="modal-sub">Шаг 2 из 4 · Получатель подтвердит размер и доставку, адрес не публикуется</div>${steps()}
        <div class="seg mt-20">${[['self', 'Себе'], ['gift', 'Подарить коллеге']].map(([v, n]) => `<button class="${st.rec === v ? 'on' : ''}" data-rec="${v}">${n}</button>`).join('')}</div>
        ${st.rec === 'gift' ? (st.to ? `<div class="mt-16">${chosenHtml(OM.person(st.to), 'data-change')}</div>` : `<div class="search mt-16"><input class="input" data-in="q" placeholder="Кому подарить">${OM.icon('search', 18)}</div><div class="picker mt-8" data-part="list">${pickerHtml(st.q, null, 8)}</div>`) : `<p class="muted mt-16">Комплект оформляется на вас. Подарок коллеге расходует ваши Коины и создаёт отдельный заказ.</p>`}
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-next ${st.rec === 'gift' && !st.to ? 'disabled' : ''}>Дальше</button><button class="btn btn-ghost btn-lg" data-prev>Назад</button></div>`,
      () => `<div class="modal-title">Размер и получение</div><div class="modal-sub">Шаг 3 из 4</div>${steps()}
        <div class="field mt-20"><span class="field-label">Размер</span><div class="chips chip-w">${kit.sizes.map((s) => `<button class="chip ${st.size === s ? 'on' : ''}" data-size="${s}">${s}</button>`).join('')}</div></div>
        <div class="field mt-16"><span class="field-label">Способ получения</span><div class="col" style="gap:8px">${[['office', 'В офисе', 'Стойка ресепшена вашего офиса'], ['pickup', 'Пункт выдачи', 'Для сети и регионов'], ['courier', 'Курьером', 'Данные получат только служба доставки']].map(([v, n, d]) => `<button class="pick ${st.how === v ? 'on' : ''}" data-how="${v}" style="padding:12px 14px">${OM.icon(v === 'office' ? 'office' : v === 'pickup' ? 'bag' : 'send', 20)}<span class="grow"><b>${n}</b><small>${d}</small></span></button>`).join('')}</div></div>
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-next>Дальше</button><button class="btn btn-ghost btn-lg" data-prev>Назад</button></div>`,
      () => `<div class="modal-title">Подтверждение</div><div class="modal-sub">Шаг 4 из 4 · ${esc(D.shop.window.name)}, выдача до ${esc(D.shop.window.closes)}</div>${steps()}
        <div class="list mt-20">
          <div class="list-item"><span class="muted grow">Комплект</span><b style="font-weight:500">${esc(kit.name)}</b></div>
          <div class="list-item"><span class="muted grow">Получатель</span><span>${st.rec === 'gift' && st.to ? esc(OM.person(st.to).name) : 'Вы'}</span></div>
          <div class="list-item"><span class="muted grow">Размер · получение</span><span>${esc(st.size)} · ${{ office: 'в офисе', pickup: 'пункт выдачи', courier: 'курьером' }[st.how]}</span></div>
          <div class="list-item"><span class="muted grow">Резерв</span>${OM.money(kit.price, 'coin', 20)}</div>
        </div>
        <div class="try-note" style="background:var(--surface)">${OM.icon('shield', 18)}<span>Одновременно резервируем ваши Коины, денежный лимит и вещь. Списание — при выдаче. Отмена до выдачи вернёт резерв полностью.</span></div>
        <div class="modal-foot"><button class="btn btn-primary btn-lg btn-caps" data-confirm>Подтвердить заказ</button><button class="btn btn-ghost btn-lg" data-prev>Назад</button></div>`,
    ];
    OM.modal.open({
      size: 'wide',
      label: kit.name,
      html: views[0],
      onMount(el, entry, render) {
        const show = () => render(views[st.step]());
        el.addEventListener('input', (e) => { if (e.target.dataset.in === 'q') { st.q = e.target.value; el.querySelector('[data-part="list"]').innerHTML = pickerHtml(st.q, null, 8); } });
        el.addEventListener('click', (e) => {
          const t = e.target;
          if (t.closest('[data-next]')) { st.step = Math.min(3, st.step + 1); show(); return; }
          if (t.closest('[data-prev]')) { st.step = Math.max(0, st.step - 1); show(); return; }
          const rec = t.closest('[data-rec]');
          if (rec) { st.rec = rec.dataset.rec; show(); return; }
          const pk = t.closest('[data-pick]');
          if (pk) { st.to = pk.dataset.pick; show(); return; }
          if (t.closest('[data-change]')) { st.to = null; show(); return; }
          const sz = t.closest('[data-size]');
          if (sz) { st.size = sz.dataset.size; show(); return; }
          const how = t.closest('[data-how]');
          if (how) { st.how = how.dataset.how; show(); return; }
          if (t.closest('[data-confirm]')) {
            const gift = st.rec === 'gift' && st.to;
            const ord = OM.store.order({ kind: 'kit', ref: kit.id, name: kit.name + (gift ? ' → ' + OM.person(st.to).name : ''), price: kit.price, cur: 'coin', size: st.size, how: st.how, twin: OM.store.key(twin), gift: !!gift });
            if (!ord) { OM.toast('Не хватает Коинов', { icon: 'info' }); return; }
            render(`<div style="text-align:center;padding:8px 0">
              <div class="stamp-big">${OM.icon('check', 44, 2.4)}</div>
              <div class="modal-title mt-20" style="padding:0">Заказ ${esc(ord.id)} в очереди</div>
              <p class="lead mt-8">Ваше место — ${ord.place}-е в окне «${esc(D.shop.window.name)}». Ориентир выдачи — до ${esc(D.shop.window.closes)}.</p>
              <p class="small muted mt-8">${gift ? 'Цифровой двойник получит коллега после выдачи.' : 'Цифровой двойник появится в гардеробе сразу после выдачи вещи.'}</p>
              <div class="modal-foot" style="justify-content:center"><button class="btn btn-primary" data-fulfill="${ord.id}">Демо: отметить выданным</button><a class="btn btn-secondary" href="#/bonuses" data-close>Мои заказы</a></div></div>`);
            OM.fx.confetti({ n: 90 });
            return;
          }
          const f = t.closest('[data-fulfill]');
          if (f) {
            OM.store.fulfill(f.dataset.fulfill);
            OM.modal.close(entry);
            OM.toast(st.rec === 'gift' ? 'Комплект выдан коллеге' : `${esc(twin.name)} — уже в вашем гардеробе`, { icon: 'hanger' });
          }
        });
      },
    });
  };

  A.orderSimple = (ds) => {
    const S = D.shop;
    const it = S.certs.find((x) => x.id === ds.id) || S.privileges.find((x) => x.id === ds.id) || S.experiences.find((x) => x.id === ds.id);
    if (!it) return;
    const cur = S.privileges.includes(it) ? 'ru' : 'coin';
    const name = it.nominal ? `Сертификат «${it.name}» ${OM.fmt(it.nominal)} ₽` : it.name;
    const bal = OM.state.balance[cur];
    const days = [];
    for (let d = 1; days.length < 5; d++) {
      const dt = new Date(Date.now() + d * 864e5);
      if (dt.getDay() % 6) days.push(dt);
    }
    let day = 0;
    OM.modal.open({
      label: name,
      html: () => `<div class="modal-title">${esc(name)}</div>
        <div class="modal-sub">${cur === 'ru' ? 'Привилегия за РуКоины. ' + esc(it.note || '') : it.nominal ? 'Заказ подтверждается в доступной ёмкости месячного окна' : esc(it.note || '')}</div>
        ${cur === 'ru' ? `<div class="field mt-20"><span class="field-label">Дата</span><div class="chips chip-w">${days.map((d, i) => `<button class="chip ${i === day ? 'on' : ''}" data-day="${i}">${d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' })}</button>`).join('')}</div></div>` : ''}
        <div class="list mt-20"><div class="list-item"><span class="muted grow">Цена</span>${OM.money(it.price, cur, 20)}</div><div class="list-item"><span class="muted grow">Ваш баланс</span>${OM.money(bal, cur, 20)}</div></div>
        ${bal < it.price ? `<div class="try-note" style="background:var(--warn-2)">${OM.icon('info', 18)}<span>Не хватает ${OM.fmt(it.price - bal)} ${OM.curName(cur, 5)}.</span></div>` : ''}
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-confirm ${bal < it.price ? 'disabled' : ''}>${cur === 'ru' ? 'Отправить на согласование' : 'Оформить'}</button></div>`,
      onMount(el, entry, render) {
        el.addEventListener('click', (e) => {
          const d = e.target.closest('[data-day]');
          if (d) { day = +d.dataset.day; el.querySelectorAll('[data-day]').forEach((b) => b.classList.toggle('on', b === d)); return; }
          if (!e.target.closest('[data-confirm]')) return;
          const ord = OM.store.order({ kind: cur === 'ru' ? 'priv' : 'cert', ref: it.id, name: name + (cur === 'ru' ? ' · ' + days[day].toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : ''), price: it.price, cur });
          if (!ord) return;
          OM.modal.close(entry);
          OM.toast(cur === 'ru' ? 'Заявка ушла руководителю на согласование' : `Заказ ${ord.id} в очереди окна`, { icon: 'check' });
        });
      },
    });
  };

  A.fulfill = (ds) => { const o = OM.store.fulfill(ds.id); if (o) OM.toast(o.twin && !o.gift ? 'Выдано! Цифровой двойник — в гардеробе' : 'Заказ выдан', { icon: 'check' }); };
  A.cancelOrder = (ds) => { const o = OM.store.cancel(ds.id); if (o) OM.toast(`Резерв ${OM.fmt(o.price)} ${OM.curName(o.cur, o.price)} вернулся на баланс`, { coin: o.cur }); };

  // ---------- Как это работает ----------
  A.howItWorks = () => {
    OM.modal.open({
      size: 'wide',
      label: 'Как это работает',
      html: `<div class="modal-title">Как устроена ОТП Мания</div>
        <div class="modal-sub">Вклад замечен. Награда предсказуема.</div>
        <div class="mt-20">${OM.stepsHtml(OM.LOOP)}</div>
        <div class="grid g-2 mt-20" style="gap:12px">
          <div class="card card-tight"><div class="eyebrow">Признание</div><div class="h4 mt-8">Доступно каждому, бесплатно</div><p class="small muted mt-8">«Спасибо» за конкретное действие. Новых Коинов не создаёт — поэтому нет формального обмена благодарностями.</p></div>
          <div class="card card-tight card-dark"><div class="eyebrow" style="color:rgba(255,255,255,.6)">Вознаграждение</div><div class="h4 mt-8">За подтверждённый вклад</div><p class="small muted mt-8">Руководитель назначает 1 000 / 2 500 / 5 000 РуКоинов из фонда по численности команды.</p></div>
        </div>
        <div class="grid g-3 mt-12" style="gap:12px">
          <div class="card card-tight"><div class="row">${OM.coin('coin', 26)}<b style="font-weight:500">Коины</b></div><p class="small muted mt-8">Магазин: мерч, сертификаты, цифровые вещи</p></div>
          <div class="card card-tight"><div class="row">${OM.coin('ru', 26)}<b style="font-weight:500">РуКоины</b></div><p class="small muted mt-8">Привилегии или конвертация в Коины 1:1</p></div>
          <div class="card card-tight card-lime"><div class="row">${OM.icon('chart', 22)}<b style="font-weight:500">Руководителям 1–2–3%</b></div><p class="small mt-8">от выданных команде РуКоинов — за охват и скорость признания</p></div>
        </div>
        <p class="small muted mt-16">Прогулка по офису, игра и вход Коины не начисляют: они открывают истории, отметки маршрута и оформление аватара. Личные остатки не сгорают.</p>`,
    });
  };

  // ---------- Знакомство (ресепшен) ----------
  A.onboarding = () => {
    const st = { step: 0, name: OM.state.name, av: Object.assign({}, OM.state.av), interests: OM.state.interests.slice(), publicity: OM.state.publicity };
    const INTERESTS = ['Данные', 'Клиенты', 'Обучение', 'Продукт', 'Дизайн', 'ИТ', 'Регионы', 'Спорт', 'Наставничество', 'Идеи'];
    const hairCols = ['black', 'dark', 'brown', 'blonde', 'ginger', 'violet', 'lime', 'pink'];
    const tops = [['hoodie', 'Худи'], ['tee', 'Футболка'], ['shirt', 'Рубашка'], ['sweater', 'Свитер'], ['polo', 'Поло']];
    const topColors = ['lime', 'violet', 'sky', 'graphite', 'white', 'navy', 'coral', 'mint'];
    const views = [
      () => `<div class="eyebrow">Ресепшен · 1 из 3</div><div class="modal-title mt-8">Добро пожаловать в ОТП Манию</div>
        <p class="lead mt-12">Здесь видно, кто и чем помог. Благодарить можно бесплатно, а награды выдаются за подтверждённый вклад.</p>
        <div class="mt-20">${OM.stepsHtml(OM.LOOP)}</div>
        <label class="field mt-24"><span class="field-label">Как к вам обращаться</span><input class="input" data-in="name" value="${esc(st.name)}"></label>
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-next>Создать аватар</button><button class="btn btn-ghost btn-lg" data-skip>Пропустить</button></div>`,
      () => `<div class="eyebrow">Ресепшен · 2 из 3</div><div class="modal-title mt-8">Ваш аватар</div>
        <p class="muted mt-8">Его увидят коллеги в офисе и в профиле. Всё остальное — в гардеробе.</p>
        <div class="onb-grid mt-20"><div class="onb-ava" data-part="ava">${OM.avatar.svg(st.av, { view: 'full' })}</div>
        <div class="col" style="gap:16px">
          <div><div class="opt-title">Фигура</div><div class="seg">${D.appearance.body.map(([id, n]) => `<button class="${st.av.body === id ? 'on' : ''}" data-k="body" data-v="${id}">${n}</button>`).join('')}</div></div>
          <div><div class="opt-title">Тон кожи</div><div class="swatches">${D.appearance.skin.map(([id, c]) => `<button class="swatch ${st.av.skin === id ? 'on' : ''}" style="background:${c}" data-k="skin" data-v="${id}" aria-label="Тон ${id}"></button>`).join('')}</div></div>
          <div><div class="opt-title">Причёска</div><div class="chips chip-w">${D.appearance.hair.map(([id, n]) => `<button class="chip ${st.av.hair === id ? 'on' : ''}" data-k="hair" data-v="${id}">${n}</button>`).join('')}</div></div>
          <div><div class="opt-title">Цвет волос</div><div class="swatches">${hairCols.map((id) => `<button class="swatch ${st.av.hairColor === id ? 'on' : ''}" style="background:${OM.avatar.HAIR[id]}" data-k="hairColor" data-v="${id}" aria-label="${id}"></button>`).join('')}</div></div>
          <div><div class="opt-title">Борода и усы</div><div class="chips chip-w">${D.appearance.facial.map(([id, n]) => `<button class="chip ${st.av.facial === id ? 'on' : ''}" data-k="facial" data-v="${id}">${n}</button>`).join('')}</div></div>
          <div><div class="opt-title">Одежда</div><div class="chips chip-w">${tops.map(([id, n]) => `<button class="chip ${st.av.top === id ? 'on' : ''}" data-k="top" data-v="${id}">${n}</button>`).join('')}</div>
            <div class="swatches mt-12">${topColors.map((id) => `<button class="swatch ${st.av.topColor === id ? 'on' : ''}" style="background:${OM.avatar.CLOTH[id]}" data-k="topColor" data-v="${id}" aria-label="${id}"></button>`).join('')}</div></div>
        </div></div>
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-next>Дальше</button><button class="btn btn-ghost btn-lg" data-prev>Назад</button></div>`,
      () => `<div class="eyebrow">Ресепшен · 3 из 3</div><div class="modal-title mt-8">Интересы и публичность</div>
        <p class="muted mt-8">Поможем найти коллег и экспертов. Публичность признания решаете вы.</p>
        <div class="field mt-20"><span class="field-label">Интересы</span><div class="chips chip-w">${INTERESTS.map((i) => `<button class="chip ${st.interests.includes(i) ? 'on' : ''}" data-int="${esc(i)}">${i}</button>`).join('')}</div></div>
        <div class="field mt-20"><span class="field-label">Кто видит благодарности мне</span><div class="seg">${[['public', 'Все коллеги'], ['team', 'Моя команда'], ['private', 'Только я']].map(([v, n]) => `<button class="${st.publicity === v ? 'on' : ''}" data-pub="${v}">${n}</button>`).join('')}</div></div>
        <div class="modal-foot"><button class="btn btn-primary btn-lg btn-caps" data-done>${OM.icon('office', 18)} Войти в офис</button><button class="btn btn-secondary btn-lg" data-stay>Сначала главная</button><button class="btn btn-ghost btn-lg" data-prev>Назад</button></div>`,
    ];
    OM.modal.open({
      size: 'wide',
      label: 'Знакомство',
      html: views[0],
      onMount(el, entry, render) {
        const show = () => render(views[st.step]());
        const finish = () => {
          OM.store.finishOnboarding({ name: (st.name || '').trim() || OM.state.name, av: st.av, interests: st.interests, publicity: st.publicity });
          OM.modal.close(entry);
          OM.toast('Отметка маршрута: Ресепшен · открыт «Бейдж ОТП»', { icon: 'check', ms: 3800 });
        };
        el.addEventListener('input', (e) => { if (e.target.dataset.in === 'name') st.name = e.target.value; });
        el.addEventListener('click', (e) => {
          const t = e.target;
          if (t.closest('[data-next]')) { st.step++; show(); return; }
          if (t.closest('[data-prev]')) { st.step--; show(); return; }
          if (t.closest('[data-skip]')) { finish(); return; }
          if (t.closest('[data-done]')) { finish(); OM.fx.confetti({ n: 120 }); location.hash = '#/office'; return; }
          if (t.closest('[data-stay]')) { finish(); return; }
          const k = t.closest('[data-k]');
          if (k) {
            if (k.dataset.k === 'body') st.av = OM.avatar.applyBody(st.av, k.dataset.v);
            else st.av[k.dataset.k] = k.dataset.v;
            show();
            return;
          }
          const i = t.closest('[data-int]');
          if (i) { const v = i.dataset.int; st.interests = st.interests.includes(v) ? st.interests.filter((x) => x !== v) : st.interests.concat(v); i.classList.toggle('on'); return; }
          const p = t.closest('[data-pub]');
          if (p) { st.publicity = p.dataset.pub; el.querySelectorAll('[data-pub]').forEach((b) => b.classList.toggle('on', b === p)); }
        });
      },
    });
  };

  // ---------- Панели зон офиса ----------
  A.zone = (ds) => {
    const z = ds.id;
    const room = D.rooms.find((r) => r.id === z);
    const story = D.stories[z];
    let body = '';
    if (z === 'reception') {
      body = `${OM.stepsHtml(OM.LOOP)}
        <div class="row-wrap mt-16"><button class="btn btn-secondary" data-act="onboarding" data-close>Пройти знакомство заново</button><button class="btn btn-secondary" data-act="howItWorks" data-close>Правила за минуту</button></div>`;
    } else if (z === 'team') {
      const items = OM.state.thanks.slice(0, 3).map((t) => ({ from: 'me', to: t.to, cat: t.cat, what: t.what, help: t.help, t: t.t }))
        .concat(D.feed.map((f) => Object.assign({ t: Date.now() - f.ago * 864e5 }, f))).slice(0, 5);
      body = `<div class="list">${items.map((f) => { const a = OM.person(f.from), b = OM.person(f.to); return `<div class="list-item">${OM.ava(a, 36)}<div class="grow small"><b style="font-weight:500">${esc(a.id === 'me' ? 'Вы' : a.name)}</b> → <b style="font-weight:500">${esc(b.id === 'me' ? 'вам' : b.name)}</b><div class="muted">${esc(f.what)}</div></div>${OM.catBadge(f.cat)}</div>`; }).join('')}</div>
        <div class="row-wrap mt-16"><button class="btn btn-primary" data-act="thank" data-close>${OM.icon('heart', 18)} Поблагодарить</button></div>`;
    } else if (z === 'gallery') {
      const list = ['anna', 'dmitry', 'artem', 'kamila', 'vera'].map((id) => [OM.person(id), OM.achOf(id)[0]]).filter((x) => x[1]);
      body = `<div class="list">${list.map(([p, a]) => `<div class="list-item">${OM.ava(p, 40)}<div class="grow"><div>${OM.catBadge(a.cat)}</div><b style="font-weight:500">${esc(a.title)}</b><div class="small muted">${esc(p.name)}</div></div><a class="btn btn-sm btn-secondary" href="#/profile/${p.id}" data-close>Профиль</a></div>`).join('')}</div>
        <div class="row-wrap mt-16"><a class="btn btn-primary" href="#/vote" data-close>${OM.icon('vote', 18)} К «Выбору коллег»</a><button class="btn btn-secondary" data-act="nominate" data-close>Номинировать вклад</button></div>`;
    } else if (z === 'academy') {
      body = `<div class="list">${D.mentors.map((m) => { const p = OM.person(m.who); return `<div class="list-item">${OM.ava(p, 40)}<div class="grow"><b style="font-weight:500">${esc(m.topic)}</b><div class="small muted">${esc(p.name)} · свободно мест: ${m.slots}</div></div><button class="btn btn-sm btn-secondary" data-mentor="${esc(p.name)}">Записаться</button></div>`; }).join('')}</div>
        <p class="small muted mt-12">Награда — за подтверждённое применение навыка, а не за сам факт обучения.</p>`;
    } else if (z === 'lab') {
      const S = { done: ['badge-soft', 'Внедрено'], work: ['badge-blue', 'В работе'], review: ['badge-warn', 'На рассмотрении'] };
      body = `<div class="list">${D.ideas.map((i) => `<div class="list-item"><div class="grow"><b style="font-weight:500">${esc(i.title)}</b><div class="small muted">${esc(OM.person(i.author).name)} · ${esc(i.note)}</div></div><span class="badge ${S[i.status][0]}">${S[i.status][1]}</span></div>`).join('')}</div>
        <div class="field mt-16"><span class="field-label">Предложить улучшение</span><div class="row"><input class="input" data-idea placeholder="Что можно сделать лучше?"><button class="btn btn-primary" data-idea-send>Отправить</button></div></div>`;
    } else if (z === 'wardrobe') {
      body = `<div class="row-wrap"><a class="btn btn-primary" href="#/wardrobe" data-close>${OM.icon('hanger', 18)} В примерочную</a><a class="btn btn-secondary" href="#/shop" data-close>${OM.icon('bag', 18)} В магазин</a></div>`;
    }
    OM.modal.open({
      size: 'wide',
      label: room.name,
      html: `<div class="eyebrow">ОТП Офис · ${room.floor + 1} этаж</div><div class="modal-title mt-8">${esc(room.name)}</div><div class="modal-sub">${esc(room.desc)}</div>
        ${story ? `<div class="story mt-20"><div class="row">${OM.icon('book', 18)}<b style="font-weight:500">${esc(story.title)}</b></div><p class="mt-8">${esc(story.text)}</p></div>` : ''}
        <div class="mt-20">${body}</div>`,
      onMount(el) {
        el.addEventListener('click', (e) => {
          const m = e.target.closest('[data-mentor]');
          if (m) { m.disabled = true; m.textContent = 'Заявка отправлена'; OM.toast(`Заявка наставнику: ${esc(m.dataset.mentor)}`, { icon: 'check' }); }
          if (e.target.closest('[data-idea-send]')) {
            const inp = el.querySelector('[data-idea]');
            if (!inp.value.trim()) { inp.focus(); return; }
            inp.value = '';
            OM.toast('Идея отправлена в лабораторию · статус «На рассмотрении»', { icon: 'bulb' });
          }
        });
      },
    });
  };
})();
