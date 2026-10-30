/* Сессия и состояние демо. У каждого тестового аккаунта своё состояние в localStorage,
   а общий слой событий связывает аккаунты: наградил → получил, скинулись → пришло, подписали открытку → видно. */
(function () {
  'use strict';
  const OM = (window.OM = window.OM || {});
  const D = OM.DATA;
  const PREFIX = 'otp-mania-v3:';
  const SHARED = PREFIX + 'shared';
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
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const monthId = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const monthNumber = (period) => { const parts = /^(\d{4})-(\d{2})$/.exec(period || ''); return parts ? +parts[1] * 12 + +parts[2] - 1 : NaN; };
  const monthName = (number) => Math.floor(number / 12) + '-' + String(number % 12 + 1).padStart(2, '0');
  const validAmount = (n) => Number.isSafeInteger(n) && n > 0;
  const clean = (s, max) => String(s || '').trim().slice(0, max || 1000);
  function advanceTask(s) {
    rollWeek(s);
    if (!s.taskStreak.done) { s.taskStreak.done = true; s.taskStreak.weeks += 1; s.taskStreak.best = Math.max(s.taskStreak.best, s.taskStreak.weeks); }
    s.pet.growth += 2;
  }
  // ISO-неделя и квартал: ударный режим считается по неделям, peer-бонус — раз в квартал
  OM.weekId = (d) => {
    d = d || new Date();
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const wd = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - wd);
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return t.getUTCFullYear() + '-W' + String(Math.ceil(((t - y0) / DAY + 1) / 7)).padStart(2, '0');
  };
  const quarterId = () => { const d = new Date(); return d.getFullYear() + '-Q' + (Math.floor(d.getMonth() / 3) + 1); };
  const sameMonth = (t) => { const a = new Date(t), b = new Date(); return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth(); };
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* без хранилища демо работает в памяти */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ничего */ } },
  };

  const byId = {};
  D.people.concat(D.team).forEach((p) => { byId[p.id] = p; });
  byId.maria = byId.egor;
  byId.gleb = byId.timur;
  const accountOf = (id) => D.accounts.find((a) => a.id === id) || null;

  // ---------- общий слой между аккаунтами ----------
  function sharedDefaults() {
    const signs = (arr) => arr.map(([who, text], i) => ({ who, text, coins: 0, t: Date.now() - (i + 1) * 36e5 }));
    const cards = {};
    Object.keys(D.cards).forEach((k) => { cards[k] = Object.assign({}, D.cards[k], { signs: signs(D.cards[k].signs) }); });
    const wishes = {};
    Object.keys(D.wishes).forEach((k) => {
      wishes[k] = { kit: D.wishes[k].kit, from: D.wishes[k].from.map(([who, amount, note], i) => ({ who, amount, note, t: Date.now() - (i + 1) * DAY })) };
    });
    const stock = {};
    D.shop.kits.forEach((k) => { stock[k.id] = k.left; });
    const comm = {};
    D.shop.communities.forEach((c) => { comm[c.id] = c.got; });
    return { v: 3, events: [], feed: [], noms: [], ideas: [], peers: [], auction: {}, cards, wishes, stock, comm,
      tasks: D.tasks.map((t) => Object.assign({ status: 'open' }, clone(t))), support: clone(D.supportEvents), sop: [], queueSeq: 15,
      adminSignals: {}, adminRequests: {}, peerDecisions: {}, fundReturns: {}, centralFundReturned: 0 };
  }
  let sh = null;
  const shared = () => {
    if (!sh) {
      try { sh = JSON.parse(ls.get(SHARED) || 'null'); } catch (e) { sh = null; }
      if (!sh || sh.v !== 3) sh = sharedDefaults();
      sh = Object.assign(sharedDefaults(), sh);
    }
    return sh;
  };
  const saveShared = () => ls.set(SHARED, JSON.stringify(shared()));
  const send = (type, to, payload) => { shared().events.push(Object.assign({ id: uid('e'), type, to, from: OM.meId, t: Date.now() }, payload)); };
  OM.shared = shared;

  function defaults(acc) {
    const p = byId[acc.person];
    const st = acc.start;
    return {
      v: 3,
      account: acc.id,
      onboarded: false,
      name: p.name,
      av: clone(p.av),
      prof: clone(p.prof),
      petName: st.petName,
      pet: { growth: st.growth || 0, focusEnd: 0, sessions: 0 },
      prefs: { quiet: false, noStreak: false, vacation: false, sickLeave: false, noConfetti: false },
      balance: { coin: st.coin, ru: st.ru },
      reserved: { coin: 0, ru: 0 },
      pending: stamp(st.pending),
      history: stamp(st.history),
      orders: stamp(st.orders),
      owned: st.owned.slice(),
      visited: [],
      streak: { weeks: st.streak, best: st.streak, done: false, week: OM.weekId(), freezes: 1, frozen: 0 },
      taskStreak: { weeks: acc.id === 'anna' ? 3 : 0, best: acc.id === 'anna' ? 3 : 0, done: false, week: OM.weekId(), freezes: 1, frozen: 0 },
      monthAward: acc.winner ? { month: monthId(), title: 'Вклад месяца' } : null,
      game: { best: st.game, plays: st.game ? 12 : 0, last: 0 },
      votes: { result: null, learning: null, enjoyment: null },
      stage: 'voting',
      thanks: [],
      inbox: [],
      applied: [],
      toolsDone: [],
      noms: [],
      mentors: [],
      bids: {},
      peer: null,
      celebrated: false,
      interests: ['Данные', 'Обучение'],
      publicity: 'public',
      readNotifs: [],
      mgr: { used: 0, rec: {}, recAt: {}, reviews: D.manager.reviews.map((r) => r.id), awards: [], weekDone: false, week: OM.weekId(), peers: {}, bonus: 'me',
        fundPeriod: monthId(), openingUsed: D.manager.usedMonth, fundBuckets: [{ period: monthName(monthNumber(monthId()) - 1), amount: D.manager.carry }, { period: monthId(), amount: D.manager.fundMonth }] },
      adm: { signals: {}, requests: {} },
      seq: 1,
    };
  }

  // Неделя без благодарности сбрасывает режим, если нет заморозки; в отпуске режим замораживается сам
  function rollWeek(s) {
    const w = OM.weekId();
    [s.streak, s.taskStreak].forEach((st) => {
      if (st.week === w) return;
      const m = /^(\d{4})-W(\d{2})$/.exec(st.week || '');
      let elapsed = 1;
      if (m) {
        const jan = new Date(Date.UTC(+m[1], 0, 4));
        const monday = jan.getTime() - ((jan.getUTCDay() || 7) - 1) * DAY + (+m[2] - 1) * 7 * DAY;
        elapsed = Math.max(1, Math.floor((Date.now() - monday) / (7 * DAY)));
      }
      const missed = Math.max(0, elapsed - (st.done ? 1 : 0));
      if (s.prefs.vacation || s.prefs.sickLeave) st.frozen += missed;
      else { const frozen = Math.min(st.freezes, missed); st.freezes -= frozen; if (missed > frozen) st.weeks = 0; }
      st.week = w;
      st.done = false;
    });
    if (s.av.top === 'streak-jacket' && s.taskStreak.weeks < 3) s.av.top = 'hoodie';
    if (s.av.top === 'month-jacket' && (!s.monthAward || s.monthAward.month !== monthId())) s.av.top = 'hoodie';
    if (s.mgr.week !== w) { s.mgr.week = w; s.mgr.weekDone = false; }
  }

  // Переносятся только ещё не выданные средства руководителя. Личные балансы не затрагиваются.
  function rollFund(s) {
    const mgr = s.mgr, now = monthNumber(monthId()), previous = monthNumber(mgr.fundPeriod);
    if (!Number.isFinite(previous) || previous >= now) return false;
    let spent = Math.max(0, mgr.openingUsed + mgr.used);
    let buckets = mgr.fundBuckets.map((b) => Object.assign({}, b)).sort((a, b) => monthNumber(a.period) - monthNumber(b.period));
    buckets.forEach((b) => { const used = Math.min(b.amount, spent); b.amount -= used; spent -= used; });
    for (let period = previous + 1; period <= now; period++) {
      buckets = buckets.filter((b) => {
        if (period - monthNumber(b.period) <= 3) return true;
        const key = s.account + ':' + b.period;
        if (!shared().fundReturns[key]) {
          shared().fundReturns[key] = { amount: b.amount, at: monthName(period) };
          shared().centralFundReturned += b.amount;
        }
        return false;
      });
      buckets.push({ period: monthName(period), amount: D.manager.fundMonth });
    }
    mgr.fundBuckets = buckets; mgr.fundPeriod = monthId(); mgr.used = 0; mgr.openingUsed = 0;
    return true;
  }

  // События, адресованные этому человеку, превращаются в награды, подарки и уведомления
  function ingest(s, acc) {
    shared().events.filter((e) => e.to === acc.person && !s.applied.includes(e.id)).forEach((e) => {
      s.applied.push(e.id);
      if (e.type === 'thanks') { s.inbox.unshift({ id: e.id, from: e.from, what: e.what, help: e.help, cat: e.cat, vis: e.vis, t: e.t }); return; }
      if (e.type === 'outbid') { const n = s.bids[e.lot] || 0; s.balance.coin += n; s.reserved.coin = Math.max(0, s.reserved.coin - n); delete s.bids[e.lot]; return; }
      if (e.type === 'merch') { s.orders.unshift({ id: 'gift-' + e.id, name: e.name, kind: 'kit', receivedGift: true, from: e.from, status: 'size', t: e.t, price: 0, cur: 'coin', ref: e.ref, twin: e.twin }); return; }
      if (e.type === 'taskDone') { advanceTask(s); return; }
      const base = { id: 'p-' + e.id, from: e.from, t: e.t, cat: e.cat, text: e.text };
      if (e.type === 'award') s.pending.unshift(Object.assign(base, { kind: 'award', tier: e.tier, amount: e.amount, cur: 'ru', room: 'team' }));
      if (e.type === 'peer') s.pending.unshift(Object.assign(base, { kind: 'peer', tier: 'Peer-бонус', amount: e.amount, cur: 'coin', room: 'team' }));
      if (e.type === 'gift') s.pending.unshift(Object.assign(base, { kind: 'gift', tier: e.tier, amount: e.amount, cur: 'coin', room: 'reception' }));
      if (e.type === 'sop') s.pending.unshift(Object.assign(base, { kind: 'award', src: 'СОП · индекс признания', tier: 'Награда по оценке ' + e.score, amount: e.amount, cur: 'coin', room: 'team' }));
    });
    s.noms.forEach((n) => { const live = shared().noms.find((x) => x.id === n.id); if (live) n.status = live.status; });
  }

  function load(acc) {
    let s = null;
    const legacyId = ({ egor: 'maria', timur: 'gleb' })[acc.id] || acc.id;
    const raw = ls.get(PREFIX + acc.id) || ls.get(PREFIX + legacyId) || ls.get('otp-mania-v2:' + legacyId);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.v === 3 || parsed.v === 2)) {
          const base = defaults(acc);
          s = Object.assign({}, base, parsed, { v: 3, account: acc.id });
          ['balance', 'reserved', 'prefs', 'pet', 'streak', 'taskStreak', 'mgr', 'adm'].forEach((k) => { s[k] = Object.assign({}, base[k], parsed[k] || {}); });
          if (parsed.v === 2) { s.streak.week = OM.weekId(); s.mgr.week = OM.weekId(); }
          if (legacyId !== acc.id && (!parsed.name || parsed.name === 'Мария Соколова' || parsed.name === 'Глеб Орлов')) s.name = byId[acc.person].name;
        }
      } catch (e) { /* повреждённые данные — начинаем с чистого состояния */ }
    }
    s = s || defaults(acc);
    Object.assign(shared().adminSignals, s.adm.signals);
    Object.assign(shared().adminRequests, s.adm.requests);
    s.adm.signals = shared().adminSignals;
    s.adm.requests = shared().adminRequests;
    if (!s.av.body) s.av.body = byId[acc.person].g || 'f';
    rollWeek(s);
    if (acc.canManage) rollFund(s);
    ingest(s, acc);
    return s;
  }

  OM.account = null;
  OM.meId = null;
  OM.state = null;
  OM.save = () => { if (OM.account && OM.state) ls.set(PREFIX + OM.account.id, JSON.stringify(OM.state)); saveShared(); };
  const commit = () => { OM.save(); OM.emit('change'); };
  const S = () => OM.state;
  const grow = (n) => { S().pet.growth += n; };

  // ---------- вход и выход ----------
  OM.accounts = () => D.accounts.map((a) => Object.assign({}, a, { p: byId[a.person] }));
  OM.login = (id) => {
    const acc = accountOf(({ maria: 'egor', gleb: 'timur' })[id] || id);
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
  if (session && accountOf(({ maria: 'egor', gleb: 'timur' })[session] || session)) OM.login(session);

  // ---------- люди ----------
  OM.isMe = (id) => id === 'me' || (!!OM.meId && id === OM.meId);
  const real = (id) => (OM.isMe(id) ? OM.meId : id);
  function meView() {
    const s = S();
    return Object.assign({}, byId[OM.meId], { id: 'me', realId: OM.meId, name: s.name, av: s.av, prof: s.prof, game: s.game.best, winner: !!OM.account.winner });
  }
  function publicState(id) {
    const acc = accountOf(id), saved = OM.isMe(id) ? S() : OM.savedState(id);
    if (!acc || !saved) return null;
    const out = Object.assign(defaults(acc), clone(saved));
    rollWeek(out);
    return out;
  }
  function managerScore(id) {
    const acc = accountOf(id);
    if (!acc || !acc.canManage) return 0;
    const state = publicState(id) || defaults(acc), mgr = state.mgr, M = D.manager;
    const cov = D.team.filter((p) => { const age = mgr.recAt && mgr.recAt[p.id] ? (Date.now() - mgr.recAt[p.id]) / DAY : (mgr.rec[p.id] != null ? mgr.rec[p.id] : p.lastRec); return age != null && age <= 30; }).length / D.team.length;
    return Math.round(35 * clamp(cov / 0.8) + 25 * clamp((M.weeks + (mgr.weekDone ? 1 : 0)) / M.weeksGoal) + 15 * (M.median <= 7 ? 1 : clamp((14 - M.median) / 7)) + 25 * (M.voiceN >= 5 ? clamp((M.voice - 3) / 1.5) : 0));
  }
  OM.person = (id) => {
    if (OM.isMe(id)) return meView();
    const p = byId[id];
    if (!p) return null;
    const st = publicState(id);
    return st ? Object.assign({}, p, { name: st.name || p.name, av: st.av || p.av, prof: st.prof || p.prof }) : p;
  };
  OM.everyone = () => [meView()].concat(D.people, D.team).filter((p) => p.id === 'me' || p.id !== OM.meId).map((p) => p.id === 'me' ? p : OM.person(p.id));
  OM.isTeam = (id) => !!OM.account && OM.account.team.includes(id);
  OM.inTeam = (id) => D.team.some((p) => p.id === real(id));
  // Руководитель получателя: у команды стрима это Егор, у остальных — их руководитель вне демо
  OM.managerOf = (id) => (OM.inTeam(id) ? 'egor' : null);
  OM.hasAccount = (id) => D.accounts.some((a) => a.person === real(id));
  OM.achOf = (id) => D.ach[real(id)] || [];
  // Публичная лента: примеры + публичные благодарности всех аккаунтов демо
  OM.feed = () => shared().feed.concat(D.feed.map((f) => Object.assign({ t: Date.now() - f.ago * DAY }, f))).sort((a, b) => b.t - a.t);
  OM.thanksOf = (id) => {
    const r = real(id);
    const seed = (D.thanks[r] || []).map((x) => Object.assign({ t: Date.now() - x.ago * DAY }, x));
    const pub = shared().feed.filter((f) => f.to === r);
    const mine = OM.isMe(id) ? [] : S().thanks.filter((t) => t.to === r && t.vis === 'team').map((t) => ({ from: 'me', cat: t.cat, what: t.what, help: t.help, t: t.t }));
    return pub.map((f) => Object.assign({}, f, { from: OM.isMe(f.from) ? 'me' : f.from })).concat(mine, seed).sort((a, b) => b.t - a.t);
  };
  OM.gameBest = () => S().game.best;
  OM.wishOf = (id) => {
    const w = shared().wishes[real(id)];
    if (!w) return null;
    const kit = D.shop.kits.find((k) => k.id === w.kit);
    return Object.assign({}, w, { kitObj: kit, got: w.from.reduce((a, x) => a + x.amount, 0) });
  };
  OM.cardOf = (id) => shared().cards[real(id)] || null;
  OM.stockOf = (kitId) => shared().stock[kitId];
  OM.titleOf = (id) => {
    const st = publicState(real(id));
    if (!st || !st.prof || !st.prof.title || st.prof.title === 'none') return '';
    const title = D.titles.find((x) => x.id === st.prof.title);
    if (!title) return '';
    if (title.id === 'month' && (!st.monthAward || st.monthAward.month !== monthId())) return '';
    if (title.id === 'rhythm' && (!st.taskStreak || st.taskStreak.weeks < 3)) return '';
    if (title.id === 'leader' && managerScore(real(id)) < 90) return '';
    return title.name;
  };
  OM.lot = (id) => {
    const l = D.shop.auction.find((x) => x.id === id);
    const st = shared().auction[id] || {};
    return Object.assign({}, l, { bid: st.bid || l.bid, by: st.by || null });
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
      const n = D.rooms.length;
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
          const v = s.visited.length;
          return store.routeDone()
            ? { owned: true, kind: 'free', label: 'Весь маршрут' }
            : { owned: false, kind: 'locked', label: `Маршрут ${v}/${n}`, hint: `Пройдите все ${n} зон ОТП Офиса — открыто ${v} из ${n}` };
        }
        case 'streak':
          return s.streak.best >= it.need
            ? { owned: true, kind: 'free', label: `Ударный режим ${it.need} нед.` }
            : { owned: false, kind: 'locked', label: `Ударный режим ${it.need} нед.`, hint: `Благодарите хотя бы раз в неделю ${it.need} недель подряд — сейчас ${s.streak.weeks}` };
        case 'taskStreak':
          return s.taskStreak.weeks >= it.need
            ? { owned: true, kind: 'free', label: 'Пока держится серия задач' }
            : { owned: false, kind: 'locked', label: `${it.need} недели задач подряд`, hint: 'Закрывайте хотя бы одну задачу в неделю. Отпуск и больничный замораживают серию' };
        case 'monthAward':
          return s.monthAward && s.monthAward.month === monthId()
            ? { owned: true, kind: 'free', label: 'На месяц победы' }
            : { owned: false, kind: 'locked', label: 'Вклад месяца', hint: 'Образ открывается на месяц победы в «Выборе коллег»' };
        case 'game':
          return s.game.best >= it.need
            ? { owned: true, kind: 'free', label: `Забег ${it.need}` }
            : { owned: false, kind: 'locked', label: `Забег ${it.need}`, hint: `Наберите ${OM.fmt(it.need)} очков в забеге — ваш рекорд ${OM.fmt(s.game.best)}` };
        case 'event':
          return s.celebrated
            ? { owned: true, kind: 'free', label: it.event }
            : { owned: false, kind: 'locked', label: it.event, hint: 'Откроется, когда заберёте награду за стаж. Купить нельзя' };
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
      const src = p.src || { award: 'От руководителя', peer: 'Peer-бонус', gift: 'Подарок коллеги' }[p.kind] || 'Ваш праздник в ОТП';
      const from = p.from ? OM.person(p.from) : null;
      s.history.unshift({ id: uid('h'), t: Date.now(), title: p.kind === 'award' ? `${p.tier}: ${p.text}` : p.kind === 'event' ? p.text : `${p.tier}${from ? ' · ' + from.name : ''}`, src, amt: p.amount, cur: p.cur });
      if (p.tenure) s.celebrated = true;
      grow(1);
      commit();
      return p;
    },
    convert(n) {
      const s = S();
      n = Math.floor(n);
      if (!validAmount(n) || n > s.balance.ru) return false;
      s.balance.ru -= n;
      s.balance.coin += n;
      const t = Date.now();
      s.history.unshift({ id: uid('h'), t, title: 'Обмен РуКоинов на Коины', src: 'Обмен', amt: n, cur: 'coin' });
      s.history.unshift({ id: uid('h'), t, title: 'Обмен РуКоинов на Коины', src: 'Обмен', amt: -n, cur: 'ru' });
      commit();
      return true;
    },
    buy(it) {
      const s = S();
      if (!it || it.src !== 'digital' || !validAmount(it.price)) return false;
      if (s.owned.includes(key(it))) return true;
      if (s.balance.coin < it.price) return false;
      s.balance.coin -= it.price;
      s.owned.push(key(it));
      s.history.unshift({ id: uid('h'), t: Date.now(), title: `${it.name} — цифровой предмет`, src: 'Гардероб', amt: -it.price, cur: 'coin' });
      commit();
      return true;
    },
    // Сертификаты: не больше 3 в одни руки и один заказ за окно
    certCheck() {
      const list = S().orders.filter((o) => o.kind === 'cert' && o.status !== 'cancelled');
      if (list.length >= D.shop.certLimit) return `Не больше ${D.shop.certLimit} сертификатов в одни руки`;
      if (list.some((o) => sameMonth(o.t))) return 'Один сертификат за окно — следующий в декабрьском';
      return '';
    },
    // Заказ бронирует коины: доступный баланс уменьшается, списание — при выдаче.
    // Если это вещь из вишлиста, сначала тратятся коины, которые скинули коллеги
    order(o) {
      const s = S();
      if (!o || !validAmount(o.price) || !['coin', 'ru'].includes(o.cur)) return null;
      if (o.kind === 'cert' && store.certCheck()) return null;
      if (o.kind === 'kit' && !(shared().stock[o.ref] > 0)) return null;
      if (o.kind === 'priv' && o.ref === 'pv-dayoff' && s.orders.filter((x) => x.ref === o.ref && x.status !== 'cancelled' && new Date(x.t).getFullYear() === new Date().getFullYear()).length >= 2) return null;
      const wish = o.kind === 'kit' && !o.gift ? OM.wishOf('me') : null;
      const pot = wish && wish.kit === o.ref ? Math.min(o.price, wish.got) : 0;
      const own = o.price - pot;
      if (s.balance[o.cur] < own) return null;
      if (pot && wish.reserved) return null;
      s.balance[o.cur] -= own;
      s.reserved[o.cur] += own;
      shared().queueSeq += 1;
      const ord = Object.assign({}, o, { id: uid('o-'), t: Date.now(), status: 'queue', place: shared().queueSeq, own, pot });
      if (pot) shared().wishes[OM.meId].reserved = ord.id;
      s.seq += 1;
      s.orders.unshift(ord);
      if (o.kind === 'kit' && shared().stock[o.ref] > 0) shared().stock[o.ref] -= 1;
      s.history.unshift({ id: uid('h'), t: Date.now(), title: `Забронировано: ${o.name}`, src: o.cur === 'ru' ? 'Привилегии' : 'Магазин', amt: -own, cur: o.cur });
      grow(1);
      commit();
      return ord;
    },
    fulfill(id) {
      const s = S();
      const o = s.orders.find((x) => x.id === id);
      if (!o || o.status !== 'queue') return null;
      o.status = 'done';
      o.done = Date.now();
      s.reserved[o.cur] = Math.max(0, s.reserved[o.cur] - (o.own != null ? o.own : o.price));
      if (o.pot) delete shared().wishes[OM.meId];
      if (o.twin && !o.gift && !s.owned.includes(o.twin)) s.owned.push(o.twin);
      if (o.twin && o.gift && o.to && byId[o.to]) send('merch', o.to, { twin: o.twin, name: o.name, ref: o.ref });
      commit();
      return o;
    },
    cancel(id) {
      const s = S();
      const o = s.orders.find((x) => x.id === id);
      if (!o || o.status !== 'queue') return null;
      const own = o.own != null ? o.own : o.price;
      o.status = 'cancelled';
      s.reserved[o.cur] = Math.max(0, s.reserved[o.cur] - own);
      s.balance[o.cur] += own;
      if (o.kind === 'kit') shared().stock[o.ref] += 1;
      if (o.pot && shared().wishes[OM.meId]) delete shared().wishes[OM.meId].reserved;
      if (o.kind === 'support') { const ev = shared().support.find((x) => x.id === o.ref); if (ev) ev.booked = Math.max(0, (ev.booked || 0) - 1); }
      s.history.unshift({ id: uid('h'), t: Date.now(), title: `Бронь снята: ${o.name}`, src: 'Магазин', amt: own, cur: o.cur });
      commit();
      return o;
    },
    rateOrder(id, n) {
      const o = S().orders.find((x) => x.id === id);
      if (!o || o.status !== 'done' || o.rating) return;
      o.rating = n;
      commit();
    },
    receiveGift(id, size) {
      const o = S().orders.find((x) => x.id === id && x.receivedGift && x.status === 'size');
      const kit = o && D.shop.kits.find((x) => x.id === o.ref);
      if (!o || !kit || !(kit.sizes || ['One size']).includes(size)) return false;
      o.size = size; o.status = 'done'; o.done = Date.now();
      if (o.twin && !S().owned.includes(o.twin)) S().owned.push(o.twin);
      commit(); return true;
    },

    // ---------- коины между коллегами ----------
    // Подарок коллеге: до 5 000 Коинов в месяц, встречные переводы ловит админка
    giftLeft() {
      const sent = S().history.filter((h) => h.src === 'Подарок коллеге' && sameMonth(h.t)).reduce((a, h) => a - h.amt, 0);
      return Math.max(0, 5000 - sent);
    },
    transfer(to, amount, note) {
      const s = S();
      amount = Math.floor(amount);
      if (!byId[to] || OM.isMe(to) || !validAmount(amount) || amount > s.balance.coin || amount > store.giftLeft()) return false;
      s.balance.coin -= amount;
      s.history.unshift({ id: uid('h'), t: Date.now(), title: `Подарок · ${OM.person(to).name}`, src: 'Подарок коллеге', amt: -amount, cur: 'coin' });
      send('gift', to, { tier: 'Подарок коллеги', amount, text: note || 'Подарок от коллеги' });
      grow(1);
      commit();
      return true;
    },
    setWish(kitId) {
      const w = shared().wishes[OM.meId];
      if (w && w.kit === kitId) return true;
      if (w && w.reserved) return false;
      if (!D.shop.kits.some((k) => k.id === kitId) || (w && w.kit !== kitId && w.from.length)) return false;
      shared().wishes[OM.meId] = { kit: kitId, from: w && w.kit === kitId ? w.from : [] };
      commit();
      return true;
    },
    chip(owner, amount, note) {
      const s = S();
      const w = shared().wishes[owner];
      amount = Math.floor(amount);
      if (!w || OM.isMe(owner) || w.reserved || !validAmount(amount) || amount > s.balance.coin || amount > store.giftLeft()) return false;
      const kit = D.shop.kits.find((k) => k.id === w.kit);
      if (amount > kit.price - w.from.reduce((n, x) => n + x.amount, 0)) return false;
      w.from.push({ who: OM.meId, amount, note: note || '', t: Date.now() });
      s.balance.coin -= amount;
      s.history.unshift({ id: uid('h'), t: Date.now(), title: `Скинулись на «${kit.name}» · ${OM.person(owner).name}`, src: 'Подарок коллеге', amt: -amount, cur: 'coin' });
      // Взнос остаётся в копилке желания; второе зачисление на баланс создавало бы лишние коины.
      grow(1);
      commit();
      return true;
    },
    signCard(owner, text, coins) {
      const s = S();
      const c = shared().cards[owner];
      coins = Math.floor(coins || 0);
      if (!c || OM.isMe(owner) || !clean(text) || !Number.isSafeInteger(coins) || coins < 0 || coins > s.balance.coin || coins > store.giftLeft() || c.signs.some((x) => x.who === OM.meId)) return false;
      c.signs.push({ who: OM.meId, text, coins, t: Date.now() });
      if (coins > 0) {
        s.balance.coin -= coins;
        s.history.unshift({ id: uid('h'), t: Date.now(), title: `Открытка · ${OM.person(owner).name}`, src: 'Подарок коллеге', amt: -coins, cur: 'coin' });
        send('gift', owner, { tier: 'Открытка от команды', amount: coins, text: c.title });
      }
      grow(2);
      commit();
      return true;
    },
    community(id, amount) {
      const s = S();
      const c = D.shop.communities.find((x) => x.id === id);
      amount = Math.floor(amount);
      if (!c || !validAmount(amount) || amount > s.balance.coin || amount > c.goal - shared().comm[id]) return false;
      s.balance.coin -= amount;
      shared().comm[id] = Math.min(c.goal, shared().comm[id] + amount);
      s.history.unshift({ id: uid('h'), t: Date.now(), title: `Сообществу «${c.name}»`, src: 'Сообщества', amt: -amount, cur: 'coin' });
      grow(1);
      commit();
      return true;
    },
    // Аукцион: ставка бронирует коины, перебили — бронь возвращается
    bid(id) {
      const s = S();
      if (!D.shop.auction.some((x) => x.id === id)) return 'invalid';
      const l = OM.lot(id);
      if (l.by === OM.meId) return 'lead';
      const next = l.bid + l.step;
      if (s.balance.coin < next) return 'money';
      s.balance.coin -= next;
      s.reserved.coin += next;
      s.bids[id] = next;
      if (l.by) send('outbid', l.by, { lot: id });
      shared().auction[id] = { bid: next, by: OM.meId, t: Date.now() };
      commit();
      return 'ok';
    },
    outbid(id, by) {
      const s = S();
      const l = OM.lot(id);
      if (l.by !== OM.meId) { shared().auction[id] = { bid: l.bid + l.step, by, t: Date.now() }; saveShared(); return false; }
      const mine = s.bids[id] || 0;
      s.balance.coin += mine;
      s.reserved.coin = Math.max(0, s.reserved.coin - mine);
      delete s.bids[id];
      shared().auction[id] = { bid: l.bid + l.step, by, t: Date.now() };
      commit();
      return true;
    },

    // ---------- признание ----------
    thank(t) {
      const s = S();
      if (!t || !byId[t.to] || OM.isMe(t.to) || !D.cats[t.cat] || !clean(t.what) || !clean(t.help)) return false;
      rollWeek(s);
      const at = Date.now();
      const norm = (x) => clean(x).toLowerCase().replace(/\s+/g, ' ');
      const substantive = clean(t.what).length >= 12 && clean(t.help).length >= 12;
      const duplicate = s.thanks.some((x) => at - x.t < 30 * DAY && norm(x.what) === norm(t.what) && norm(x.help) === norm(t.help));
      s.thanks.unshift(Object.assign({ t: at }, t));
      if (!s.streak.done) { s.streak.done = true; s.streak.weeks += 1; s.streak.best = Math.max(s.streak.best, s.streak.weeks); }
      // В охват руководителя идёт только спасибо с ответами на оба вопроса
      if (OM.account.canManage && OM.isTeam(t.to) && substantive && !duplicate) { s.mgr.rec[t.to] = 0; s.mgr.recAt[t.to] = at; s.mgr.weekDone = true; }
      if (t.tool) s.toolsDone.push(t.tool);
      if (t.vis === 'public') shared().feed.unshift({ from: OM.meId, to: t.to, cat: t.cat, what: t.what, help: t.help, t: at });
      send('thanks', t.to, { what: t.what, help: t.help, cat: t.cat, vis: t.vis });
      grow(2);
      commit();
      return true;
    },
    nominate(n) {
      const s = S();
      if (!n || !byId[n.who] || !D.cats[n.cat] || !clean(n.title) || !clean(n.what)) return false;
      const nm = Object.assign({ id: uid('nm'), t: Date.now(), status: s.stage === 'nominations' ? 'review' : 'next' }, n);
      s.noms.unshift(nm);
      shared().noms.unshift({ id: nm.id, who: n.who, by: OM.meId, cat: n.cat, category: n.cat === 'enjoyment' ? 'social' : 'professional', title: n.title, text: n.what || '', parts: n.parts || [n.who], t: nm.t, status: 'review' });
      grow(1);
      commit();
      return nm;
    },
    vote(cat, fid) {
      const s = S();
      const f = (D.finalists[cat] || []).find((x) => x.id === fid);
      if (s.stage !== 'voting' || !f || [f.who].concat(f.parts || []).some((id) => OM.isMe(id) || OM.isTeam(id))) return false;
      s.votes[cat] = s.votes[cat] === fid ? null : fid;
      commit();
      return true;
    },
    setStage(st) { S().stage = st; commit(); },
    // Peer-бонус раз в квартал; взаимные — не раньше чем через полгода
    peerCheck(to) {
      const s = S();
      if (!byId[to] || OM.isMe(to)) return 'Выберите другого сотрудника';
      if (s.peer && s.peer.q === quarterId()) return 'Peer-бонус уже отправлен в этом квартале';
      if (shared().peers.some((x) => x.from === to && x.to === OM.meId && Date.now() - x.t < 183 * DAY)) return 'Взаимный peer-бонус — не раньше чем через полгода';
      return '';
    },
    peer(to, note) {
      if (store.peerCheck(to) || clean(note).length < 12) return false;
      shared().peers.unshift({ id: uid('pq'), from: OM.meId, to, note, t: Date.now(), status: 'pending' });
      S().peer = { q: quarterId(), to };
      grow(2);
      commit();
      return true;
    },
    addIdea(title) {
      title = clean(title, 300);
      if (!title) return false;
      shared().ideas.unshift({ title, author: OM.meId, status: 'review', note: 'На рассмотрении', t: Date.now() });
      grow(1);
      commit();
      return true;
    },
    mentor(name) {
      const mentor = D.mentors.find((m) => m.who === name || byId[m.who].name === name);
      if (!mentor || S().mentors.includes(byId[mentor.who].name)) return false;
      S().mentors.push(byId[mentor.who].name); commit(); return true;
    },

    // ---------- руководитель ----------
    teamRec(p) {
      const t = S().mgr.recAt[p.id];
      if (t) return Math.floor((Date.now() - t) / DAY);
      const o = S().mgr.rec[p.id];
      return o != null ? o : p.lastRec;
    },
    coverage() {
      const covered = D.team.filter((p) => { const r = store.teamRec(p); return r != null && r <= 30; }).length;
      return { covered, total: D.team.length, pct: covered / D.team.length };
    },
    // Фонд по 1/12 в месяц с переносом до трёх месяцев
    fund() {
      const M = D.manager;
      if (rollFund(S())) OM.save();
      const mgr = S().mgr;
      const used = mgr.openingUsed + mgr.used;
      const carry = mgr.fundBuckets.filter((b) => b.period !== mgr.fundPeriod).reduce((n, b) => n + b.amount, 0);
      return { month: M.fundMonth, carry, used, left: Math.max(0, M.fundMonth + carry - used) };
    },
    fundLeft: () => store.fund().left,
    // Индекс признания: охват, регулярность, скорость и голос команды; сумма наград не входит
    index(extra) {
      const M = D.manager;
      const s = S();
      const cov = store.coverage();
      const pct = (cov.covered + ((extra && extra.cover) || 0)) / cov.total;
      const weeks = M.weeks + (s.mgr.weekDone || (extra && extra.week) ? 1 : 0);
      const parts = [
        { id: 'cov', name: 'Охват', w: 35, score: clamp(pct / 0.8), now: Math.round(pct * 100) + '%', goal: 'цель 80% команды' },
        { id: 'reg', name: 'Регулярность', w: 25, score: clamp(weeks / M.weeksGoal), now: `${weeks} из ${M.quarterWeeks} недель`, goal: 'цель 10 недель' },
        { id: 'speed', name: 'Скорость', w: 15, score: M.median <= 7 ? 1 : clamp((14 - M.median) / 7), now: `${M.median} ${OM.plural(M.median, ['день', 'дня', 'дней'])}`, goal: 'цель до 7 дней' },
        { id: 'voice', name: 'Голос команды', w: 25, score: M.voiceN >= 5 ? clamp((M.voice - 3) / 1.5) : 0, now: M.voiceN >= 5 ? `${OM.num(M.voice, 1)} из 5` : 'Недостаточно ответов', goal: 'цель от 4,5 · минимум 5 ответов' },
      ];
      const value = Math.round(parts.reduce((a, p) => a + p.w * p.score, 0));
      let tier = null;
      D.indexTiers.forEach((t) => { if (value >= t.from) tier = t; });
      if (M.voice < 3.5 && tier && tier.id !== 'notice') tier = D.indexTiers[0];
      return { value, tier, parts, pct, weeks };
    },
    // Кого отметить, чтобы индекс вырос: самые давние без признания
    indexHint() {
      const quiet = D.team.filter((p) => !p.isNew).map((p) => ({ p, r: store.teamRec(p) })).filter((x) => x.r == null || x.r > 30).sort((a, b) => b.r - a.r).slice(0, 3);
      return { people: quiet.map((x) => x.p), after: store.index({ cover: quiet.length, week: true }) };
    },
    award(a) {
      const s = S();
      if (!OM.account.canManage || !a || !byId[a.who] || OM.isMe(a.who) || !D.cats[a.cat] || clean(a.text).length < 12) return { ok: false, reason: 'invalid' };
      if (a.review && !store.reviews().some((x) => x.id === a.review)) return { ok: false, reason: 'review' };
      const tr = D.awardTiers.find((x) => x.id === a.tier);
      if (!tr) return { ok: false };
      if (tr.amount > store.fundLeft()) return { ok: false, reason: 'fund' };
      const before = store.index();
      const team = OM.isTeam(a.who);
      s.mgr.used += tr.amount;
      if (team) { s.mgr.rec[a.who] = 0; s.mgr.recAt[a.who] = Date.now(); s.mgr.weekDone = true; }
      s.mgr.awards.unshift(Object.assign({ t: Date.now(), amount: tr.amount }, a));
      if (a.review) {
        s.mgr.reviews = s.mgr.reviews.filter((r) => r !== a.review);
        const nm = shared().noms.find((x) => x.id === a.review);
        if (nm) nm.status = 'done';
      }
      send('award', a.who, { tier: tr.name, amount: tr.amount, cat: a.cat, text: a.text });
      commit();
      return { ok: true, amount: tr.amount, before, after: store.index(), team };
    },
    reviews() {
      const s = S();
      if (!OM.account.canManage && !OM.account.canAdmin) return [];
      const own = D.manager.reviews.filter((r) => s.mgr.reviews.includes(r.id));
      const fresh = shared().noms.filter((n) => n.status === 'review' && (OM.isTeam(n.who) || OM.account.canAdmin) && n.by !== OM.meId)
        .map((n) => ({ id: n.id, who: n.who, by: n.by, cat: n.cat, title: n.title, text: n.text, parts: [n.who], ago: (Date.now() - n.t) / DAY, suggest: 'help' }));
      return fresh.concat(own);
    },
    dropReview(id) {
      if (!OM.account.canManage && !OM.account.canAdmin) return false;
      const s = S();
      s.mgr.reviews = s.mgr.reviews.filter((r) => r !== id);
      const nm = shared().noms.find((x) => x.id === id);
      if (nm) nm.status = 'back';
      commit();
    },
    peersToApprove() {
      const s = S();
      if (!OM.account.canManage && !OM.account.canAdmin) return [];
      const seed = D.manager.peers.filter((p) => !s.mgr.peers[p.id] && !shared().peerDecisions[p.id] && p.to !== OM.meId && p.from !== OM.meId).map((p) => Object.assign({ t: Date.now() - p.ago * DAY }, p));
      return shared().peers.filter((p) => p.status === 'pending' && (OM.isTeam(p.to) || OM.account.canAdmin) && p.from !== OM.meId && p.to !== OM.meId).concat(seed);
    },
    approvePeer(id, ok) {
      const s = S();
      const p = store.peersToApprove().find((x) => x.id === id);
      if (!p) return;
      const sp = shared().peers.find((x) => x.id === id);
      if (sp) sp.status = ok ? 'ok' : 'no'; else s.mgr.peers[id] = ok ? 'ok' : 'no';
      shared().peerDecisions[id] = ok ? 'ok' : 'no';
      if (ok) shared().events.push({ id: uid('e'), type: 'peer', to: p.to, from: p.from, t: Date.now(), amount: 1000, text: p.note });
      commit();
    },
    setBonus(where) {
      if (!OM.account.canManage || !['me', 'team'].includes(where) || shared().sop.some((x) => x.to === OM.meId && x.quarter === quarterId())) return false;
      S().mgr.bonus = where; commit(); return true;
    },

    // ---------- администрирование ----------
    resolveSignal(id, verdict) { if (!OM.account.canAdmin) return false; S().adm.signals[id] = verdict; commit(); return true; },
    decideRequest(id, ok) {
      const req = D.admin.requests.find((x) => x.id === id);
      if (!OM.account.canAdmin || !req || S().adm.requests[id] || (ok && (req.rule || req.amount > D.admin.requestMax))) return false;
      S().adm.requests[id] = ok ? 'ok' : 'no'; commit(); return true;
    },

    // ---------- задачи, поддержка сообществ и реестр СОП ----------
    tasks() {
      return shared().tasks.filter((t) => t.who === OM.meId || (OM.account.canManage && OM.isTeam(t.who)) || OM.account.canAdmin).map((t) => Object.assign({}, t));
    },
    completeTask(id, evidence) {
      const t = shared().tasks.find((x) => x.id === id && x.who === OM.meId);
      if (!t || t.status !== 'open') return { ok: false, reason: 'Задача уже отправлена или закрыта' };
      evidence = clean(evidence);
      if (evidence.length < 12) return { ok: false, reason: 'Опишите результат задачи: не менее 12 символов' };
      t.evidence = evidence; t.completedAt = Date.now();
      t.status = t.amount ? 'review' : 'done';
      if (!t.amount) advanceTask(S());
      commit();
      return { ok: true, task: t };
    },
    reviewTask(id, approve) {
      const t = shared().tasks.find((x) => x.id === id);
      if (!t || t.status !== 'review' || t.who === OM.meId || !(OM.account.canAdmin || (OM.account.canManage && OM.isTeam(t.who)))) return { ok: false, reason: 'Нет задачи для проверки' };
      if (!approve) { t.status = 'open'; t.feedback = 'Уточните подтверждённый результат'; commit(); return { ok: true, amount: 0 }; }
      if (OM.account.canManage && t.amount > store.fundLeft()) return { ok: false, reason: 'Недостаточно средств в фонде' };
      if (OM.account.canManage) { S().mgr.used += t.amount; S().mgr.rec[t.who] = 0; S().mgr.recAt[t.who] = Date.now(); S().mgr.weekDone = true; }
      t.status = 'done'; t.reviewedBy = OM.meId; t.reviewedAt = Date.now();
      send('award', t.who, { tier: 'Награда за задачу', amount: t.amount, cat: t.category === 'social' ? 'enjoyment' : 'result', text: t.title + ': ' + t.evidence });
      send('taskDone', t.who, { task: t.id });
      commit();
      return { ok: true, amount: t.amount };
    },
    titles() {
      rollWeek(S());
      return D.titles.map((t) => Object.assign({}, t, { unlocked: t.id === 'none' || (t.id === 'colleague' && S().thanks.length > 0) || (t.id === 'rhythm' && S().taskStreak.weeks >= 3) || (t.id === 'month' && !!S().monthAward && S().monthAward.month === monthId()) || (t.id === 'explorer' && store.routeDone()) || (t.id === 'leader' && OM.account.canManage && store.index().value >= 90) }));
    },
    setTitle(id) {
      if (!store.titles().some((t) => t.id === id && t.unlocked)) return false;
      S().prof.title = id; commit(); return true;
    },
    eventRequests() {
      return shared().support.filter((x) => OM.account.canAdmin || x.from === OM.meId).map((x) => Object.assign({ booked: 0 }, x));
    },
    requestEvent(obj) {
      const title = clean(obj.title, 120), purpose = clean(obj.purpose, 600), city = clean(obj.city, 100);
      const costRub = Number(obj.costRub), seats = Number(obj.seats);
      const date = clean(obj.date, 10);
      if (title.length < 5 || purpose.length < 12 || !city || !['event', 'trip'].includes(obj.type) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date + 'T23:59:59').getTime() < Date.now() || !validAmount(costRub) || costRub > 50000 || !validAmount(seats) || seats > 100) return { ok: false, reason: 'Укажите название, цель, город, будущую дату, стоимость до 50 000 ₽ и от 1 до 100 мест' };
      const request = { id: uid('event-'), from: OM.meId, title, purpose, city, date, type: obj.type, costRub, seats, price: costRub * 10, status: 'review', t: Date.now(), booked: 0, organizer: 'ОТП Банк' };
      shared().support.unshift(request); commit(); return { ok: true, request };
    },
    decideEvent(id, approve) {
      const req = shared().support.find((x) => x.id === id);
      if (!OM.account.canAdmin || !req || req.status !== 'review' || req.from === OM.meId) return { ok: false, reason: 'Запрос должен подтвердить другой куратор' };
      req.status = approve ? 'approved' : 'rejected'; req.reviewedBy = OM.meId; req.reviewedAt = Date.now(); commit(); return { ok: true };
    },
    eventTickets() {
      return shared().support.filter((x) => x.status === 'approved').map((x) => Object.assign({ booked: 0 }, x));
    },
    orderEvent(id) {
      const ev = shared().support.find((x) => x.id === id && x.status === 'approved');
      if (!ev || (ev.booked || 0) >= ev.seats || S().orders.some((o) => o.ref === id && o.status !== 'cancelled')) return null;
      const ord = store.order({ kind: 'support', ref: id, name: ev.title + ' · ' + ev.date, price: ev.price, cur: 'coin' });
      if (ord) { ev.booked = (ev.booked || 0) + 1; commit(); }
      return ord;
    },
    sopCandidates() {
      const managerState = OM.meId === 'egor' ? S() : OM.savedState('egor');
      const mgr = Object.assign({}, defaults(accountOf('egor')).mgr, managerState && managerState.mgr);
      const score = managerScore('egor');
      return [{ id: 'egor', role: 'Руководитель', score }, { id: 'eva', role: 'Куратор программы', score: D.sop.curatorScore }].map((c) => {
        const paid = shared().sop.find((x) => x.to === c.id && x.quarter === quarterId());
        return Object.assign(c, { name: byId[c.id].name, amount: paid ? paid.amount : Math.round(D.sop.max * c.score / 100), status: paid ? 'issued' : 'ready', quarter: quarterId(), destination: paid ? paid.destination : c.id === 'egor' ? mgr.bonus : 'me' });
      });
    },
    sopAward(id) {
      const c = store.sopCandidates().find((x) => x.id === id);
      if (!c || !OM.account.canAdmin || id === OM.meId || (id === 'eva' && !OM.account.canApproveSop)) return { ok: false, reason: 'Подтверждает другой руководитель: для куратора — директор N+1' };
      if (c.status !== 'ready') return { ok: false, reason: 'Награда за этот квартал уже выдана' };
      const used = shared().sop.filter((x) => x.quarter.slice(0, 4) === quarterId().slice(0, 4)).reduce((sum, x) => sum + x.amount, D.admin.managers.pool * 1000000);
      const amount = Math.min(c.amount, Math.max(0, D.sop.pool - used));
      if (!amount) return { ok: false, reason: 'Годовой пул наград исчерпан' };
      shared().sop.push({ id: uid('sop-'), to: id, by: OM.meId, score: c.score, amount, quarter: quarterId(), t: Date.now(), destination: c.destination });
      if (c.destination === 'team') shared().teamPool = (shared().teamPool || 0) + amount;
      else send('sop', id, { score: c.score, amount, text: 'Награда пропорционально оценке за ' + quarterId() });
      commit(); return { ok: true, amount };
    },

    // ---------- офис, игра, питомец ----------
    visit(id) {
      const s = S();
      if (s.visited.includes(id)) return false;
      s.visited.push(id);
      grow(1);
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
      commit();
      return { record: score > prev, prev, unlocked };
    },
    // «Посиди со мной 25 минут»: питомец составляет компанию, рост — за завершённую сессию
    focus(on) {
      const p = S().pet;
      if (on) p.focusEnd = Date.now() + 25 * 60e3;
      else {
        if (p.focusEnd && Date.now() >= p.focusEnd) { p.sessions += 1; p.growth += 3; }
        p.focusEnd = 0;
      }
      commit();
    },
    setPrefs(patch) { Object.assign(S().prefs, patch); commit(); },

    // ---------- профиль ----------
    saveAvatar(av) {
      if (Object.keys(av).some((slot) => { const item = OM.item(slot, av[slot]); return item && !store.itemState(item).owned; })) return false;
      S().av = clone(av); commit(); return true;
    },
    setProf(patch) { if (patch.title && !store.titles().some((x) => x.id === patch.title && x.unlocked)) return false; Object.assign(S().prof, patch); commit(); return true; },
    setName(n) { S().name = n; commit(); },
    setPetName(n) { S().petName = n; commit(); },
    petPet() { OM.save(); },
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
    // Сброс демо возвращает все тестовые аккаунты и общий слой к исходному состоянию
    reset() {
      D.accounts.forEach((a) => {
        ls.del(PREFIX + a.id);
        ls.del('otp-mania-v2:' + a.id);
      });
      ['maria', 'gleb'].forEach((id) => { ls.del(PREFIX + id); ls.del('otp-mania-v2:' + id); });
      ls.del(SHARED);
      sh = sharedDefaults();
      if (OM.account) OM.state = defaults(OM.account);
      OM.save();
      OM.emit('change');
    },
    key,
  };
  OM.store = store;

  // Порядок финалистов перемешивается заново при каждом открытии — Фишер–Йейтс, без перекоса
  OM.shuffleVotes = () => {
    OM.voteOrder = {};
    Object.keys(D.finalists).forEach((c) => {
      const a = D.finalists[c].map((f) => f.id);
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      OM.voteOrder[c] = a;
    });
  };
  OM.shuffleVotes();
})();
