/* Бонусы: баланс, награды к получению, как заработать, конвертация, заказы и история. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  const S = () => OM.state;
  let filter = 'all';
  let conv = 1000;

  const STATUS = {
    queue: ['В очереди', 1],
    done: ['Выдан', 3],
    cancelled: ['Отменён', 0],
  };

  function orders() {
    const list = S().orders;
    if (!list.length) return `<div class="empty"><span class="emoji">🛍️</span>Заказов пока нет</div>`;
    return list.map((o) => {
      const [label, lvl] = STATUS[o.status] || STATUS.queue;
      return `<div class="pending-row" style="align-items:flex-start">
        <div class="grow">
          <div class="row-wrap"><b style="font-weight:500">${esc(o.name)}</b><span class="badge ${o.status === 'done' ? 'badge-soft' : o.status === 'cancelled' ? 'badge-gray' : 'badge-warn'}">${label}</span></div>
          <div class="small muted mt-4">${esc(o.id)} · ${OM.when(o.t)}${o.status === 'queue' ? ` · место в очереди: ${o.place} · ориентир до ${esc(D.shop.window.closes)}` : ''}${o.size ? ' · размер ' + esc(o.size) : ''}</div>
          ${o.status !== 'cancelled' ? `<div class="order-status">${['Резерв', 'Подтверждён', 'Выдан'].map((_, i) => `<i class="${i < lvl + (o.status === 'queue' ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</div><div class="row small muted mt-4" style="justify-content:space-between"><span>Резерв</span><span>Подтверждён</span><span>Выдан</span></div>` : ''}
        </div>
        <div class="col" style="align-items:flex-end;gap:8px">
          <span class="amt">${OM.fmt(o.price)} ${OM.coin(o.cur, 22)}</span>
          ${o.status === 'queue' ? `<div class="row-wrap" style="justify-content:flex-end"><button class="btn btn-xs btn-secondary" data-act="fulfill" data-id="${o.id}">Демо: выдать</button><button class="btn btn-xs btn-ghost" data-act="cancelOrder" data-id="${o.id}">Отменить</button></div>` : ''}
        </div>
      </div>`;
    }).join('');
  }

  function history() {
    const rows = S().history.filter((h) => filter === 'all' || (filter === 'in' ? h.amt > 0 : h.amt < 0));
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Операция</th><th>Источник</th><th>Дата</th><th class="num">Сумма</th></tr></thead><tbody>
      ${rows.map((h) => `<tr><td>${esc(h.title)}</td><td class="muted">${esc(h.src)}</td><td class="muted nowrap">${OM.when(h.t)}</td><td class="num"><span class="money" style="color:${h.amt > 0 ? 'var(--good)' : 'var(--ink)'}">${h.amt > 0 ? '+' : '−'}${OM.fmt(Math.abs(h.amt))} ${OM.coin(h.cur, 18)}</span></td></tr>`).join('')}
    </tbody></table></div>`;
  }

  OM.views.bonuses = {
    title: 'Бонусы',
    render() {
      const s = S();
      const rub = (n) => OM.fmt(n / 5);
      conv = Math.min(conv, s.balance.ru) || Math.min(1000, s.balance.ru);
      return `<div class="container">
        <div class="page-head"><div><h1 class="h1">Бонусы</h1><p class="lead">Коротко: за что начисляют, где потратить и что уже в пути. Личные остатки не сгорают.</p></div>
          <button class="btn btn-secondary" data-act="howItWorks">${OM.icon('question', 18)} Правила за минуту</button></div>

        <div class="bonus-hero">
          <div class="card bonus-bal"><div class="row">${OM.coin('coin', 30)}<b style="font-weight:500">Коины</b></div><div class="v tnum">${OM.fmt(s.balance.coin)}</div><div class="rub">≈ ${rub(s.balance.coin)} ₽ по номиналу 5 Коинов = 1 ₽</div>
            <div class="row-wrap mt-20"><a class="btn btn-primary" href="#/shop">${OM.icon('bag', 18)} В магазин</a></div></div>
          <div class="card bonus-bal"><div class="row">${OM.coin('ru', 30)}<b style="font-weight:500">РуКоины</b></div><div class="v tnum">${OM.fmt(s.balance.ru)}</div><div class="rub">Привилегии или конвертация в Коины 1:1</div>
            <div class="row-wrap mt-20"><a class="btn btn-secondary" href="#/shop" data-shoptab="priv">Привилегии</a></div></div>
          <div class="card card-dark">
            <div class="card-head"><div><div class="card-title">Ждут получения</div><div class="card-sub muted">Награда забирается один раз</div></div>${s.pending.length > 1 ? `<button class="btn btn-primary btn-sm" data-act="claimAll">Забрать всё</button>` : ''}</div>
            ${s.pending.length ? s.pending.map((p) => {
              const from = p.from ? OM.person(p.from) : null;
              return `<div class="pending-row" style="color:var(--ink)"><div class="grow"><div class="small muted">${p.kind === 'award' ? 'От ' + esc(from.name) + ' · ' + esc(p.tier) : 'Важная дата'}</div><div style="font-weight:500;margin-top:2px">${esc(p.text)}</div></div><div class="col" style="align-items:flex-end;gap:8px"><span class="amt">+${OM.fmt(p.amount)} ${OM.coin(p.cur, 22)}</span><button class="btn btn-primary btn-sm btn-caps" data-act="claim" data-id="${p.id}">Забрать</button></div></div>`;
            }).join('') : `<div class="empty" style="color:rgba(255,255,255,.7)"><span class="emoji">✅</span>Всё получено. Новые награды появятся здесь и подарком в ОТП Офисе</div>`}
          </div>
        </div>

        <section class="section">
          <div class="section-head"><h2 class="h2">Как получить</h2><span class="muted">Награды — только за подтверждённый вклад, из обеспеченного лимита</span></div>
          <div class="grid g-4">
            <div class="card way"><span class="way-n">1</span><div class="h4">Подтверждённый вклад</div><div class="amount">1 000 · 2 500 · 5 000 ${OM.coin('ru', 22)}</div><p class="small muted">Руководитель назначает за помощь, улучшение или значимый результат — обычно в течение 7 дней</p></div>
            <div class="card way"><span class="way-n">2</span><div class="h4">«Выбор коллег»</div><div class="amount">5 000 ${OM.coin('ru', 22)}</div><p class="small muted">Победитель месяца в категории Result, Learning или Enjoyment. Голосуют коллеги</p><a class="link-arrow small" href="#/vote">Голосование ${OM.icon('arrow', 14)}</a></div>
            <div class="card way"><span class="way-n">3</span><div class="h4">Важные даты</div><div class="amount">${OM.coin('coin', 22)} автоматически</div><p class="small muted">Стаж, юбилей, адаптация — без заявок и напоминаний</p></div>
            <div class="card way"><span class="way-n">4</span><div class="h4">Подарок коллеги</div><div class="amount">${OM.coin('coin', 22)} перевод</div><p class="small muted">Коллега делится уже заработанными Коинами. Общая сумма валюты не меняется</p></div>
          </div>
          <div class="card mt-20" style="padding:20px 24px"><div class="row-wrap" style="justify-content:space-between"><b style="font-weight:500">Без Коинов — и это честно</b><span class="small muted">Признание не превращается в обмен «спасибо» на баллы</span></div>
            <div class="no-coins">${[['heart', 'Благодарности'], ['office', 'Прогулка по офису'], ['play', 'Забег'], ['door', 'Вход в систему'], ['vote', 'Голос и номинация']].map(([i, n]) => `<span>${OM.icon(i, 16)} ${n}</span>`).join('')}</div></div>
        </section>

        <section class="section grid g-side">
          <div class="card">
            <div class="card-head"><div><div class="card-title">Мои заказы</div><div class="card-sub">${esc(D.shop.window.name)} · ёмкость ${esc(D.shop.window.capacity)} · выдача до ${esc(D.shop.window.closes)}</div></div><a class="link-arrow" href="#/shop">Магазин ${OM.icon('arrow', 16)}</a></div>
            ${orders()}
          </div>
          <div class="card">
            <div class="card-title">Конвертация</div><div class="card-sub">РуКоины → Коины по курсу 1:1. Обратной конвертации нет</div>
            ${s.balance.ru > 0 ? `<div class="row mt-20" style="gap:10px"><div class="money h3">${OM.coin('ru', 24)}<span data-conv-v>${OM.fmt(conv)}</span></div>${OM.icon('arrow', 20)}<div class="money h3">${OM.coin('coin', 24)}<span data-conv-v2>${OM.fmt(conv)}</span></div></div>
              <input class="range mt-12" type="range" min="100" max="${s.balance.ru}" step="100" value="${conv}" data-conv aria-label="Сумма конвертации">
              <div class="row small muted" style="justify-content:space-between"><span>100</span><span>${OM.fmt(s.balance.ru)}</span></div>
              <button class="btn btn-dark btn-block mt-16" data-do-conv>${OM.icon('swap', 18)} Конвертировать</button>` : '<p class="muted mt-16">РуКоинов пока нет — они приходят за подтверждённый вклад.</p>'}
          </div>
        </section>

        <section class="section">
          <div class="section-head"><h2 class="h2">История операций</h2><div class="seg">${[['all', 'Все'], ['in', 'Начисления'], ['out', 'Списания']].map(([v, n]) => `<button class="${filter === v ? 'on' : ''}" data-filter="${v}">${n}</button>`).join('')}</div></div>
          <div class="card" style="padding:12px 16px">${history()}</div>
        </section>
      </div>`;
    },
    mount(el) {
      el.addEventListener('input', (e) => {
        if (!e.target.matches('[data-conv]')) return;
        conv = +e.target.value;
        el.querySelector('[data-conv-v]').textContent = OM.fmt(conv);
        el.querySelector('[data-conv-v2]').textContent = OM.fmt(conv);
      });
      el.addEventListener('click', (e) => {
        const f = e.target.closest('[data-filter]');
        if (f) { filter = f.dataset.filter; el.innerHTML = OM.views.bonuses.render(); return; }
        const sh = e.target.closest('[data-shoptab]');
        if (sh) OM.shopTab = sh.dataset.shoptab;
        const c = e.target.closest('[data-do-conv]');
        if (c) {
          const from = S().balance.coin;
          const n = conv;
          const rect = c.getBoundingClientRect();
          if (OM.store.convert(n)) {
            OM.fx.flyCoins(rect, 'coin', from, from + n);
            OM.toast(`${OM.fmt(n)} РуКоинов → ${OM.fmt(n)} Коинов`, { coin: 'coin' });
          }
        }
      });
    },
  };
})();
