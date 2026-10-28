/* Сессия и состояние демо. У каждого тестового аккаунта своё состояние в localStorage,
   поэтому аватар, покупки и прогресс сохраняются между визитами. */
(function () {
  'use strict';
  const OM = (window.OM = window.OM || {});
  const D = OM.DATA;
  const PREFIX = 'otp-mania-v2:';
  const SESSION = 'otp-mania-session';
  const DAY = 864e5;

  const handlers = {};
  OM.on = (ev, fn) => { (handlers[ev] = handlers[ev] || []).push(fn); };
  OM.emit = (ev, data) => {
    (handlers[ev] || []).forEach((fn) => {
      try { fn(data); } catch (e) { console.error(e); }
    });
  };

  const clone = (x) => JSON.parse(JSON.stringify(x));
  const stamp = (arr) => clone(arr).map((x) => Object.assign(x, { t: Date.now() - (x.ago || 0) * DAY }));
  const today = () => new Date().toISOString().slice(0, 10);
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* без хранилища демо работает в памяти */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ничего */ } },
  };

  const byId = {};
  D.people.concat(D.team).forEach((p) => { byId[p.id] = p; });
  const accountOf = (id) => D.accounts.find((a) => a.id === id) || null;

  function defaults(acc) {
    const p = byId[acc.person];
    const st = acc.start;
    return {
      v: 2,
      account: acc.id,
      onboarded: false,
      name: p.name,
      av: clone(p.av),
      prof: clone(p.prof),
      petName: st.petName,
      petMood: st.petMood,
      lastSeen: Date.now(),
      day: today(),
      balance: { coin: st.coin, ru: st.ru },
      pending: stamp(st.pending),
      history: stamp(st.history),
      orders: stamp(st.orders),
      owned: st.owned.slice(),
      visited: [],
      streak: { current: st.streak, base: st.streak, best: st.streak, today: false },
      tasksDone: [],
      game: { best: st.game, plays: st.game ? 12 : 0, last: 0 },
      votes: { result: null, learning: null, enjoyment: null },
      stage: 'voting',
      thanks: [],
      noms: [],
      interests: ['Данные', 'Обучение'],
      publicity: 'public',
      readNotifs: [],
      mgr: { qAwarded: D.manager.qAwarded, usedYear: D.manager.usedBeforeQ + D.manager.qAwarded, rec: {}, reviews: D.manager.reviews.map((r) => r.id), awards: [] },
      adm: { signals: {}, requests: {} },
      seq: 1,
    };
  }

  function load(acc) {
    let s = null;
    const raw = ls.get(PREFIX + acc.id);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.v === 2) s = Object.assign(defaults(acc), parsed);
      } catch (e) { /* повреждённые данные — начинаем с чистого состояния */ }
    }
    s = s || defaults(acc);
    if (!s.av.body) s.av.body = byId[acc.person].g || 'f';
    // Питомец немного скучает, пока вас нет
    const hours = (Date.now() - (s.lastSeen || Date.now())) / 36e5;
    if (hours > 1) s.petMood = Math.max(25, Math.round(s.petMood - hours * 1.5));
    s.lastSeen = Date.now();
    if (s.day !== today()) {
      s.day = today();
      s.tasksDone = [];
      s.streak.today = false;
      s.streak.base = s.streak.current;
    }
    delete s.role;
    return s;
  }

  OM.account = null;
  OM.meId = null;
  OM.state = null;
  OM.save = () => { if (OM.account && OM.state) ls.set(PREFIX + OM.account.id, JSON.stringify(OM.state)); };
  const commit = () => { OM.save(); OM.emit('change'); };
  const S = () => OM.state;
  const bump = (n) => { S().petMood = Math.min(100, S().petMood + n); };

  // ---------- вход и выход ----------
  OM.accounts = () => D.accounts.map((a) => Object.assign({}, a, { p: byId[a.person] }));
  OM.login = (id) => {
    const acc = accountOf(id);
    if (!acc) return false;
    OM.account = acc;
    OM.meId = acc.person;
    OM.state = load(acc);
    ls.set(SESSION, acc.id);
    OM.save();
    return true;
  };
  OM.logout = () => {
    OM.save();
    ls.del(SESSION);
    OM.account = null;
    OM.meId = null;
    OM.state = null;
  };
  OM.savedState = (id) => {
    const raw = ls.get(PREFIX + id);
    try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  };
  const session = ls.get(SESSION);
  if (session && accountOf(session)) OM.login(session);

  // ---------- люди ----------
  OM.isMe = (id) => id === 'me' || (!!OM.meId && id === OM.meId);
  function meView() {
    const s = S();
    return Object.assign({}, byId[OM.meId], { id: 'me', realId: OM.meId, name: s.name, av: s.av, prof: s.prof, game: s.game.best, winner: !!OM.account.winner });
  }
  OM.person = (id) => (OM.isMe(id) ? meView() : byId[id] || null);
  OM.everyone = () => [meView()].concat(D.people, D.team).filter((p) => p.id === 'me' || p.id !== OM.meId);
  OM.isTeam = (id) => !!OM.account && OM.account.team.includes(id);
  OM.achOf = (id) => D.ach[OM.isMe(id) ? OM.meId : id] || [];
  OM.thanksOf = (id) => {
    const real = OM.isMe(id) ? OM.meId : id;
    const seed = D.thanks[real] || [];
    const mine = OM.isMe(id) ? [] : S().thanks.filter((t) => t.to === id && t.vis !== 'private').map((t) => ({ from: 'me', cat: t.cat, what: t.what, help: t.help, t: t.t }));
    return mine.concat(seed.map((x) => Object.assign({ t: Date.now() - x.ago * DAY }, x)));
  };
  OM.gameBest = (id) => {
    if (OM.isMe(id)) return S().game.best;
    const p = byId[id];
    if (!p) return 0;
    let h = 0;
    for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) % 997;
    return 300 + (h * 7) % 1500;
  };

  // ---------- предметы ----------
  OM.item = (slot, id) => D.items.find((i) => i.slot === slot && i.id === id);
  const key = (it) => it.slot + ':' + it.id;
  const zoneName = (id) => (D.rooms.find((r) => r.id === id) || {}).name;

  const store = {
    routeDone: () => D.rooms.every((r) => S().visited.includes(r.id)),
    hasAch: (a) => (a === 'learning' ? OM.achOf('me').some((x) => x.cat === 'learning') : a === 'winner' ? !!OM.account.winner : false),

    // Статус предмета для карточки гардероба
    itemState(it) {
      const s = S();
      if (!it) return { owned: false, kind: 'locked', label: '' };
      switch (it.src) {
        case 'base': return { owned: true, kind: 'free', label: 'Бесплатно' };
        case 'digital':
          return s.owned.includes(key(it))
            ? { owned: true, kind: 'owned', label: 'Куплено' }
            : { owned: false, kind: 'buy', price: it.price, label: 'Только для аватара' };
        case 'kit': {
          if (s.owned.includes(key(it))) return { owned: true, kind: 'owned', label: 'С реальной вещью' };
          const kit = D.shop.kits.find((k) => k.id === it.kit);
          const open = s.orders.find((o) => o.ref === it.kit && o.status === 'queue');
          if (open) return { owned: false, kind: 'waiting', label: 'Ждёт выдачи', order: open };
          return { owned: false, kind: 'kit', price: kit.price, label: 'Комплект с вещью', kit };
        }
        case 'route':
          return s.visited.includes(it.zone)
            ? { owned: true, kind: 'free', label: 'Маршрут офиса' }
            : { owned: false, kind: 'locked', label: 'Маршрут офиса', hint: `Зайдите в зону «${zoneName(it.zone)}» в ОТП Офисе` };
        case 'routeAll': {
          const n = s.visited.length;
          return store.routeDone()
            ? { owned: true, kind: 'free', label: 'Весь маршрут' }
            : { owned: false, kind: 'locked', label: `Маршрут ${n}/6`, hint: `Пройдите все 6 зон ОТП Офиса — открыто ${n} из 6` };
        }
        case 'streak':
          return s.streak.best >= it.need
            ? { owned: true, kind: 'free', label: `Стрик ${it.need} дней` }
            : { owned: false, kind: 'locked', label: `Стрик ${it.need} дней`, hint: `Закрывайте задачи ${it.need} рабочих дней подряд — сейчас ${s.streak.current}` };
        case 'game':
          return s.game.best >= it.need
            ? { owned: true, kind: 'free', label: `Забег ${it.need}` }
            : { owned: false, kind: 'locked', label: `Забег ${it.need}`, hint: `Наберите ${OM.fmt(it.need)} очков в забеге — ваш рекорд ${OM.fmt(s.game.best)}` };
        case 'event':
          return OM.meId === 'maria'
            ? { owned: true, kind: 'free', label: it.event || 'Событие' }
            : { owned: false, kind: 'locked', label: 'Событие', hint: `${it.event}. Предметы за важные даты нельзя купить` };
        case 'ach':
          return store.hasAch(it.ach)
            ? { owned: true, kind: 'free', label: 'За вклад' }
            : { owned: false, kind: 'locked', label: 'За вклад', hint: `${it.how}. Знак за вклад нельзя купить` };
        default: return { owned: false, kind: 'locked', label: '' };
      }
    },

    // ---------- бонусы ----------
    claim(id) {
      const s = S();
      const i = s.pending.findIndex((p) => p.id === id);
      if (i < 0) return null;
      const p = s.pending.splice(i, 1)[0];
      s.balance[p.cur] += p.amount;
      s.history.unshift({ id: 'h' + Date.now(), t: Date.now(), title: p.kind === 'award' ? `${p.tier}: ${p.text}` : p.text, src: p.kind === 'award' ? 'Признание руководителя' : 'Важные даты', amt: p.amount, cur: p.cur });
      bump(8);
      commit();
      return p;
    },
    convert(n) {
      const s = S();
      n = Math.floor(n);
      if (!(n > 0) || n > s.balance.ru) return false;
      s.balance.ru -= n;
      s.balance.coin += n;
      const t = Date.now();
      s.history.unshift({ id: 'h' + t + 'a', t, title: 'Конвертация в Коины', src: 'Конвертация', amt: n, cur: 'coin' });
      s.history.unshift({ id: 'h' + t + 'b', t, title: 'Конвертация РуКоинов', src: 'Конвертация', amt: -n, cur: 'ru' });
      commit();
      return true;
    },
    buy(it) {
      const s = S();
      if (s.owned.includes(key(it))) return true;
      if (s.balance.coin < it.price) return false;
      s.balance.coin -= it.price;
      s.owned.push(key(it));
      s.history.unshift({ id: 'h' + Date.now(), t: Date.now(), title: `${it.name} — цифровой предмет`, src: 'Гардероб', amt: -it.price, cur: 'coin' });
      commit();
      return true;
    },
    order(o) {
      const s = S();
      if (s.balance[o.cur] < o.price) return null;
      s.balance[o.cur] -= o.price;
      const ord = Object.assign({ id: 'o-' + (1042 + s.seq++), t: Date.now(), status: 'queue', place: 9 + Math.floor(Math.random() * 9) }, o);
      s.orders.unshift(ord);
      s.history.unshift({ id: 'h' + Date.now(), t: Date.now(), title: `Резерв: ${o.name}`, src: o.cur === 'ru' ? 'Привилегии' : 'Магазин', amt: -o.price, cur: o.cur });
      bump(4);
      commit();
      return ord;
    },
    fulfill(id) {
      const s = S();
      const o = s.orders.find((x) => x.id === id);
      if (!o || o.status !== 'queue') return null;
      o.status = 'done';
      o.done = Date.now();
      if (o.twin && !o.gift && !s.owned.includes(o.twin)) s.owned.push(o.twin);
      commit();
      return o;
    },
    cancel(id) {
      const s = S();
      const o = s.orders.find((x) => x.id === id);
      if (!o || o.status !== 'queue') return null;
      o.status = 'cancelled';
      s.balance[o.cur] += o.price;
      s.history.unshift({ id: 'h' + Date.now(), t: Date.now(), title: `Отмена резерва: ${o.name}`, src: 'Магазин', amt: o.price, cur: o.cur });
      commit();
      return o;
    },
    // ---------- администрирование ----------
    resolveSignal(id, verdict) { S().adm.signals[id] = verdict; commit(); },
    decideRequest(id, ok) { S().adm.requests[id] = ok ? 'ok' : 'no'; commit(); },
    rateOrder(id, n) {
      const o = S().orders.find((x) => x.id === id);
      if (!o || o.status !== 'done' || o.rating) return;
      o.rating = n;
      commit();
    },

    // ---------- признание ----------
    thank(t) {
      const s = S();
      s.thanks.unshift(Object.assign({ t: Date.now() }, t));
      if (OM.account.canManage && OM.isTeam(t.to)) s.mgr.rec[t.to] = 0;
      bump(6);
      commit();
    },
    nominate(n) {
      const s = S();
      s.noms.unshift(Object.assign({ id: 'nm' + Date.now(), t: Date.now(), status: s.stage === 'nominations' ? 'review' : 'next' }, n));
      bump(4);
      commit();
    },
    vote(cat, fid) {
      const s = S();
      s.votes[cat] = s.votes[cat] === fid ? null : fid;
      commit();
    },
    setStage(st) { S().stage = st; commit(); },

    // ---------- руководитель ----------
    teamRec(p) {
      const o = S().mgr.rec[p.id];
      return o != null ? o : p.lastRec;
    },
    coverage() {
      const covered = D.team.filter((p) => { const r = store.teamRec(p); return r != null && r <= 30; }).length;
      return { covered, total: D.team.length, pct: covered / D.team.length };
    },
    fundLeft: () => D.manager.fundYear - S().mgr.usedYear,
    tier() {
      const m = S().mgr;
      const cov = store.coverage().pct;
      const med = D.manager.median;
      let level = 0;
      if (m.qAwarded > 0) level = 1;
      if (level && cov >= 0.6) level = 2;
      if (level && cov >= 0.85 && med <= 7) level = 3;
      return { level, bonus: Math.round((m.qAwarded * level) / 100), cov, med, q: m.qAwarded };
    },
    award(a) {
      const s = S();
      const tr = D.awardTiers.find((x) => x.id === a.tier);
      if (!tr) return { ok: false };
      if (tr.amount > store.fundLeft()) return { ok: false, reason: 'fund' };
      const before = store.tier();
      s.mgr.qAwarded += tr.amount;
      s.mgr.usedYear += tr.amount;
      s.mgr.rec[a.who] = 0;
      s.mgr.awards.unshift(Object.assign({ t: Date.now(), amount: tr.amount }, a));
      if (a.review) s.mgr.reviews = s.mgr.reviews.filter((r) => r !== a.review);
      commit();
      const after = store.tier();
      return { ok: true, amount: tr.amount, before, after };
    },
    dropReview(id) {
      const s = S();
      s.mgr.reviews = s.mgr.reviews.filter((r) => r !== id);
      commit();
    },

    // ---------- стрик, офис, игра ----------
    toggleTask(id) {
      const s = S();
      const i = s.tasksDone.indexOf(id);
      if (i >= 0) s.tasksDone.splice(i, 1); else s.tasksDone.push(id);
      const was = s.streak.today;
      s.streak.today = s.tasksDone.length > 0;
      s.streak.current = s.streak.base + (s.streak.today ? 1 : 0);
      s.streak.best = Math.max(s.streak.best, s.streak.current);
      if (!was && s.streak.today) bump(10);
      commit();
      return { up: !was && s.streak.today };
    },
    visit(id) {
      const s = S();
      if (s.visited.includes(id)) return false;
      s.visited.push(id);
      bump(4);
      commit();
      return true;
    },
    gameOver(score) {
      const s = S();
      const prev = s.game.best;
      s.game.plays += 1;
      s.game.last = score;
      const unlocked = [];
      if (score > prev) {
        s.game.best = score;
        D.items.filter((it) => it.src === 'game' && it.need > prev && it.need <= score).forEach((it) => unlocked.push(it));
      }
      bump(3);
      commit();
      return { record: score > prev, prev, unlocked };
    },

    // ---------- профиль ----------
    saveAvatar(av) { S().av = clone(av); bump(2); commit(); },
    setProf(patch) { Object.assign(S().prof, patch); commit(); },
    setName(n) { S().name = n; commit(); },
    setPetName(n) { S().petName = n; commit(); },
    petPet() { bump(2); OM.save(); },
    finishOnboarding(o) {
      const s = S();
      Object.assign(s, { onboarded: true }, o || {});
      if (!s.visited.includes('reception')) s.visited.push('reception');
      commit();
    },
    readNotifs(ids) {
      const s = S();
      ids.forEach((id) => { if (!s.readNotifs.includes(id)) s.readNotifs.push(id); });
      commit();
    },
    // Сброс демо возвращает все тестовые аккаунты к исходному состоянию
    reset() {
      D.accounts.forEach((a) => ls.del(PREFIX + a.id));
      if (OM.account) OM.state = defaults(OM.account);
      OM.save();
      OM.emit('change');
    },
    key,
  };
  OM.store = store;

  // Порядок финалистов меняется при каждом открытии — чтобы видимость была равной
  OM.voteOrder = {};
  Object.keys(D.finalists).forEach((c) => {
    OM.voteOrder[c] = D.finalists[c].map((f) => f.id).sort(() => Math.random() - 0.5);
  });
})();
