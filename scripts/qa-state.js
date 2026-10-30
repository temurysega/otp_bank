/* Reproducible state/integration checks. Run: node scripts/qa-state.js
   Runs in isolated VM storage; never reads or changes a user's browser data. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
let checks = 0;
const check = (value, label) => { assert.ok(value, label); checks++; };
function environment(cache = {}) {
  let now = Date.parse('2026-10-30T09:00:00Z');
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  const context = { window: {}, console, Date: Clock, localStorage: {
    getItem: k => cache[k] || null, setItem: (k, v) => { cache[k] = v; }, removeItem: k => { delete cache[k]; },
  } };
  vm.createContext(context);
  for (const name of ['data', 'store']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/js', name + '.js'), 'utf8'), context);
  const OM = context.window.OM;
  OM.plural = () => ''; OM.num = String; OM.fmt = String;
  return { OM, cache, at: date => { now = Date.parse(date); }, login: id => { if (OM.account) OM.logout(); OM.login(id); } };
}

{
  const e = environment(), O = e.OM;
  e.login('egor'); check(O.store.transfer('timur', 200, 'Gift'), 'transfer succeeds');
  e.login('timur'); const reward = O.state.pending.find(p => p.kind === 'gift');
  check(reward && reward.amount === 200, 'gift crosses account switch');
  O.store.claim(reward.id); check(!O.store.claim(reward.id) && O.state.balance.coin === 200, 'reward claimed exactly once');
  check(O.store.completeTask('task-timur-faq', 'FAQ reviewed by five interns').ok, 'employee submits result');
  e.login('egor'); check(O.store.reviewTask('task-timur-faq', true).ok, 'manager approves task');
  check(!O.store.reviewTask('task-timur-faq', true).ok, 'duplicate task approval blocked');
  e.login('timur'); check(O.state.pending.some(p => p.amount === 2500), 'task reward delivered');
  check(O.state.taskStreak.weeks === 1, 'confirmed task advances weekly streak');
  const request = O.store.requestEvent({ title: 'Team trip', type: 'trip', purpose: 'Visit the regional teams together', city: 'Kazan', date: '2026-12-10', costRub: 100, seats: 10 });
  check(request.ok, 'event request saved');
  check(!O.store.decideEvent(request.request.id, true).ok, 'employee cannot approve own event');
  e.login('eva'); check(O.store.decideEvent(request.request.id, true).ok, 'HR opens approved event');
  check(O.store.sopAward('egor').ok, 'HR approves manager SOP');
  check(!O.store.sopAward('eva').ok, 'curator cannot approve own reward');
  e.login('irina'); check(O.store.sopAward('eva').ok, 'director approves curator');
  check(!O.store.sopAward('eva').ok, 'SOP issued once per quarter');
  e.login('anna'); const balance = O.state.balance.coin, order = O.store.orderEvent(request.request.id);
  check(order && O.state.balance.coin === balance - 1000, 'trip costs exactly 10 coins per ruble');
  check(!O.store.orderEvent(request.request.id), 'duplicate event ticket blocked');
  O.store.cancel(order.id); check(O.state.balance.coin === balance, 'ticket cancellation returns full reserve');
  check(O.store.eventTickets().find(x => x.id === request.request.id).booked === 0, 'cancellation restores seat');
  check(O.store.titles().find(x => x.id === 'rhythm').unlocked, 'earned task title available');
  check(O.store.chip('timur', 100, 'For the hoodie'), 'wish contribution saved');
  e.login('timur'); check(!O.state.pending.some(p => p.tier === 'Вишлист'), 'wish does not create duplicate wallet credit');
  e.login('anna'); const kit = O.DATA.shop.kits[0];
  const gift = O.store.order({ kind: 'kit', ref: kit.id, name: kit.name, price: kit.price, cur: 'coin', gift: true, to: 'timur', twin: 'top:otp-tee' });
  check(gift && O.store.fulfill(gift.id), 'donor gift fulfilled');
  e.login('timur'); const received = O.state.orders.find(x => x.receivedGift);
  check(received && received.status === 'size', 'recipient chooses gift size');
  check(O.store.receiveGift(received.id, kit.sizes[0]), 'recipient confirms supported size');
  check(O.state.owned.includes('top:otp-tee'), 'gift delivers digital twin');
}

{
  let e = environment(), O = e.OM; e.login('egor');
  const legacy = JSON.parse(JSON.stringify(O.state)); legacy.v = 2; legacy.account = 'maria';
  legacy.balance = { coin: 987654, ru: 4321 }; delete legacy.taskStreak; delete legacy.mgr.recAt;
  e = environment({ 'otp-mania-v2:maria': JSON.stringify(legacy), 'otp-mania-session': 'maria' }); O = e.OM;
  check(O.account.id === 'egor' && O.state.balance.coin === 987654 && O.state.balance.ru === 4321, 'legacy account migration preserves both balances');
  check(!!e.cache['otp-mania-v3:egor'], 'migration persists into current format');
  O.state.taskStreak = { weeks: 5, best: 5, done: true, week: '2026-W39', freezes: 1, frozen: 0 }; O.state.av.top = 'streak-jacket';
  e.login('egor'); check(O.state.taskStreak.weeks === 0 && O.state.av.top === 'hoodie', 'several missed weeks expire temporary clothes');
  check(O.state.balance.coin === 987654, 'streak expiration never removes coins');
  O.state.taskStreak = { weeks: 5, best: 5, done: false, week: '2026-W39', freezes: 1, frozen: 0 }; O.state.prefs.vacation = true;
  e.login('egor'); check(O.state.taskStreak.weeks === 5, 'vacation freezes task streak');
  check(!O.store.transfer('timur', Infinity, 'x') && !O.store.transfer('egor', 1, 'x'), 'invalid and self transfers blocked');
  e.login('anna'); check(!O.store.vote('learning', 'f5'), 'self voting blocked');
  O.account.team.push('natalia'); check(!O.store.vote('learning', 'f7'), 'teammate coauthor voting blocked');
  O.store.thank({ to: 'dmitry', cat: 'result', what: 'Private recognition for report', help: 'Helped finish the team project', vis: 'private' });
  check(!O.feed().some(x => x.what === 'Private recognition for report'), 'private thanks absent from public feed');
  e.login('eva'); check(!O.store.decideRequest('rq3', true), 'click mining initiative rejected');
  check(O.store.decideRequest('rq1', true), 'valid initiative approved');
  e.login('irina'); check(O.state.adm.requests.rq1 === 'ok', 'admin decisions shared across specialists');
}

{
  const e = environment(), O = e.OM; e.login('timur'); O.state.balance.coin = 20000;
  const kit = O.DATA.shop.kits.find(k => k.id === O.wishOf('me').kit);
  const order = () => O.store.order({ kind: 'kit', ref: kit.id, name: kit.name, price: kit.price, cur: 'coin' });
  const first = order(); check(first && first.pot === 1800, 'order applies actual wish escrow');
  O.store.setWish(kit.id);
  check(O.wishOf('me').reserved === first.id && !order(), 're-adding wish cannot reuse reserved contributions');
  O.store.cancel(first.id); check(O.state.balance.coin === 20000 && !O.wishOf('me').reserved, 'wish cancellation returns only personal reserve');
  check(!!order(), 'cancelled wish can be ordered again');
}

{
  const e = environment(), O = e.OM; e.login('egor'); const wallet = JSON.stringify(O.state.balance);
  check(O.store.fundLeft() === 15000, 'starting fund correct');
  O.store.award({ who: 'timur', tier: 'help', cat: 'result', text: 'Prepared a useful FAQ for all interns' });
  check(O.store.fundLeft() === 14000, 'award debits manager fund');
  e.at('2026-11-02T09:00:00Z'); e.login('egor');
  check(O.store.fund().left === 24000 && O.store.fund().used === 0, 'new month adds allocation and resets current usage');
  e.at('2027-04-02T09:00:00Z'); e.login('egor');
  check(O.store.fund().left === 40000, 'carry limited to three prior months');
  check(O.shared().centralFundReturned === 34000, 'expired unissued fund returns to central pool');
  check(JSON.stringify(O.state.balance) === wallet, 'fund rollover never changes employee balances');
  e.login('egor'); check(O.shared().centralFundReturned === 34000, 'reopening does not return funds twice');
}

{
  const e = environment(), O = e.OM; e.login('anna');
  O.state.av.top = 'streak-jacket'; O.state.prof.title = 'rhythm';
  e.login('timur'); e.at('2026-12-15T09:00:00Z');
  check(O.person('anna').av.top === 'hoodie' && !O.titleOf('anna'), 'colleagues see expired temporary clothes and title without owner login');
  e.login('egor'); O.state.prof.title = 'leader'; e.login('timur');
  check(!O.titleOf('egor'), 'leader title requires current qualifying index');
}
console.log(`State QA passed: ${checks} assertions.`);
