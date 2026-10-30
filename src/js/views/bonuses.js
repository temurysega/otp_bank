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
    size: ['Выберите размер', 1],
    done: ['Выдан', 3],
    cancelled: ['Отменён', 0],
  };

  // Оценка после выдачи — из неё складывается CSI программы
  const rate = (o) => `<div class="rate mt-12"><span class="small muted">${o.rating ? 'Ваша оценка' : 'Оцените заказ'}</span><span class="rate-stars">${[5, 4, 3, 2, 1].map((n) => `<button class="rate-star ${o.rating >= n ? 'on' : ''}" data-rate="${o.id}" data-n="${n}" ${o.rating ? 'disabled' : ''} aria-label="${n} из 5">${OM.icon('star', 20)}</button>`).join('')}</span></div>`;

  function orders() {
    const list = S().orders;
    if (!list.length) return `<div class="empty"><span class="emoji">🛍️</span>Заказов пока нет</div>`;
    return list.map((o) => {
      const [label, lvl] = STATUS[o.status] || STATUS.queue;
      return `<div class="pending-row" style="align-items:flex-start">
        <div class="grow">
          <div class="row-wrap"><b style="font-weight:500">${esc(o.name)}</b><span class="badge ${o.status === 'done' ? 'badge-soft' : o.status === 'cancelled' ? 'badge-gray' : 'badge-warn'}">${label}</span></div>
          <div class="small muted mt-4">${esc(o.id)} · ${OM.when(o.t)}${o.status === 'queue' ? ` · №${o.place} в очереди` : ''}${o.size ? ' · размер ' + esc(o.size) : ''}</div>
          ${o.status === 'size' ? '<div class="small muted mt-8">Подарок от коллеги. Выберите свой размер, чтобы получить вещь и цифровой образ.</div>' : o.status !== 'cancelled' ? `<div class="order-status">${['В очереди', 'Готов к выдаче', 'Выдан'].map((_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</div><div class="row small muted mt-4" style="justify-content:space-between"><span>В очереди</span><span>Готов к выдаче</span><span>Выдан</span></div>` : ''}
          ${o.status === 'done' ? rate(o) : ''}
        </div>
        <div class="col" style="align-items:flex-end;gap:8px">
          <span class="amt">${o.receivedGift ? 'Подарок' : `${OM.fmt(o.price)} ${OM.coin(o.cur, 22)}`}</span>
          ${o.status === 'size' ? `<button class="btn btn-sm btn-primary" data-act="giftSize" data-id="${o.id}">Выбрать размер</button>` : ''}
          ${o.status === 'queue' ? `<div class="row-wrap" style="justify-content:flex-end"><button class="btn btn-xs btn-secondary" data-act="fulfill" data-id="${o.id}">Демо: выдать</button><button class="btn btn-xs btn-ghost" data-act="cancelOrder" data-id="${o.id}">Отменить</button></div>` : ''}
        </div>
      </div>`;
    }).join('');
  }

  function history() {
    const rows = S().history.filter((h) => filter === 'all' || (filter === 'in' ? h.amt > 0 : h.amt < 0));
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Операция</th><th class="hide-s">Источник</th><th class="hide-s">Дата</th><th class="num">Сумма</th></tr></thead><tbody>
      ${rows.map((h) => `<tr><td>${esc(h.title)}<div class="small muted show-s">${OM.when(h.t)}</div></td><td class="muted hide-s">${esc(h.src)}</td><td class="muted nowrap hide-s">${OM.when(h.t)}</td><td class="num"><span class="money" style="color:${h.amt > 0 ? 'var(--good)' : 'var(--ink)'}">${h.amt > 0 ? '+' : '−'}${OM.fmt(Math.abs(h.amt))} ${OM.coin(h.cur, 18)}</span></td></tr>`).join('')}
    </tbody></table></div>`;
  }

  OM.views.bonuses = {
    title: 'Бонусы',
    render() {
      const s = S();
      const rub = (n) => OM.fmt(n / 5);
      conv = Math.min(conv, s.balance.ru) || Math.min(1000, s.balance.ru);
      return `<div class="container">
        <div class="page-head"><h1 class="h1">Бонусы</h1>
          <div class="row-wrap"><button class="btn btn-secondary" data-act="yearReview">${OM.icon('star', 18)} Мой год в ОТП</button><button class="btn btn-secondary" data-act="howItWorks">${OM.icon('question', 18)} Правила</button></div></div>

        <div class="bonus-hero">
          <div class="card bonus-bal"><div class="row">${OM.coin('coin', 30)}<b style="font-weight:500">Коины · доступно</b></div><div class="v tnum">${OM.fmt(s.balance.coin)}</div><div class="rub">≈ ${rub(s.balance.coin)} ₽ в основном каталоге</div><div class="small muted mt-8">В брони: ${OM.fmt(s.reserved.coin)} Коинов</div>
            <div class="row-wrap mt-20"><a class="btn btn-primary" href="#/shop">${OM.icon('bag', 18)} В магазин</a><button class="btn btn-secondary" data-act="transfer">Поделиться</button></div></div>
          <div class="card bonus-bal"><div class="row">${OM.coin('ru', 30)}<b style="font-weight:500">РуКоины · доступно</b></div><div class="v tnum">${OM.fmt(s.balance.ru)}</div><div class="rub">Привилегии или обмен 1:1</div><div class="small muted mt-8">В брони: ${OM.fmt(s.reserved.ru)} РуКоинов</div>
            <div class="row-wrap mt-20"><a class="btn btn-secondary" href="#/shop" data-shoptab="priv">Привилегии</a></div></div>
          <div class="card card-dark">
            <div class="card-head"><div class="card-title">Ждут получения</div>${s.pending.length > 1 ? `<button class="btn btn-primary btn-sm" data-act="claimAll">Забрать всё</button>` : ''}</div>
            ${s.pending.length ? s.pending.map((p) => {
              const from = p.from ? OM.person(p.from) : null;
              const source = p.src || (p.kind === 'award' ? 'От руководителя' : p.kind === 'peer' ? 'Peer-бонус' : p.kind === 'gift' ? 'Подарок коллеги' : 'Ваш праздник в ОТП');
              return `<div class="pending-row" style="color:var(--ink)"><div class="grow"><div class="small muted">${esc(source)}${from ? ' · ' + esc(from.name) : ''}</div><div style="font-weight:500;margin-top:2px">${esc(p.text || p.tier)}</div></div><div class="col" style="align-items:flex-end;gap:8px"><span class="amt">+${OM.fmt(p.amount)} ${OM.coin(p.cur, 22)}</span><button class="btn btn-primary btn-sm btn-caps" data-act="claim" data-id="${p.id}">Забрать</button></div></div>`;
            }).join('') : `<div class="empty" style="color:rgba(255,255,255,.7)"><span class="emoji">✅</span>Всё получено</div>`}
          </div>
        </div>

        <div class="try-note" style="background:var(--lime-3)">${OM.icon('shield', 18)}<span>Все накопленные Коины и РуКоины сохраняются без срока сгорания. Бронь возвращается при отмене заказа.</span></div>

        <section class="section">
          <div class="section-head"><h2 class="h2">Как получить</h2></div>
          <div class="grid g-4">
            <div class="card way"><span class="way-n">1</span><div class="h4">Вклад</div><div class="amount">1 000 – 5 000 ${OM.coin('ru', 22)}</div><p class="small muted">Назначает руководитель</p></div>
            <div class="card way"><span class="way-n">2</span><div class="h4">«Выбор коллег»</div><div class="amount">5 000 ${OM.coin('ru', 22)}</div><a class="link-arrow small" href="#/vote">Голосовать ${OM.icon('arrow', 14)}</a></div>
            <div class="card way"><span class="way-n">3</span><div class="h4">Важные даты</div><div class="amount">${OM.coin('coin', 22)} сами</div><p class="small muted">Стаж и юбилеи</p></div>
            <div class="card way"><span class="way-n">4</span><div class="h4">Подарок коллеги</div><div class="amount">${OM.coin('coin', 22)} перевод</div><p class="small muted">Коллега делится Коинами</p></div>
          </div>
        </section>

        <section class="section grid g-side">
          <div class="card">
            <div class="card-head"><div class="card-title">Мои заказы</div><a class="link-arrow" href="#/shop">Магазин ${OM.icon('arrow', 16)}</a></div>
            ${orders()}
          </div>
          <div class="card">
            <div class="card-title">Обмен РуКоинов</div><div class="card-sub">1 РуКоин = 1 Коин</div>
            ${s.balance.ru > 0 ? `<div class="row mt-20" style="gap:10px"><div class="money h3">${OM.coin('ru', 24)}<span data-conv-v>${OM.fmt(conv)}</span></div>${OM.icon('arrow', 20)}<div class="money h3">${OM.coin('coin', 24)}<span data-conv-v2>${OM.fmt(conv)}</span></div></div>
              <input class="range mt-12" type="range" min="1" max="${s.balance.ru}" step="1" value="${conv}" data-conv aria-label="Сумма конвертации">
              <div class="row small muted" style="justify-content:space-between"><span>1</span><span>${OM.fmt(s.balance.ru)}</span></div>
              <label class="field mt-12"><span class="field-label">Точная сумма</span><input class="input" type="number" min="1" max="${s.balance.ru}" step="1" value="${conv}" data-conv-number></label>
              <button class="btn btn-dark btn-block mt-16" data-do-conv>${OM.icon('swap', 18)} Конвертировать</button>` : '<p class="muted mt-16">РуКоинов пока нет</p>'}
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
        if (!e.target.matches('[data-conv], [data-conv-number]')) return;
        conv = Math.max(1, Math.min(S().balance.ru, Math.floor(+e.target.value || 1)));
        el.querySelector('[data-conv]').value = conv;
        if (!e.target.matches('[data-conv-number]')) el.querySelector('[data-conv-number]').value = conv;
        el.querySelector('[data-conv-v]').textContent = OM.fmt(conv);
        el.querySelector('[data-conv-v2]').textContent = OM.fmt(conv);
      });
      el.addEventListener('click', (e) => {
        const f = e.target.closest('[data-filter]');
        if (f) { filter = f.dataset.filter; el.innerHTML = OM.views.bonuses.render(); return; }
        const rt = e.target.closest('[data-rate]');
        if (rt) { OM.store.rateOrder(rt.dataset.rate, +rt.dataset.n); OM.toast('Спасибо за оценку', { icon: 'star' }); return; }
        const sh = e.target.closest('[data-shoptab]');
        if (sh) OM.shopTab = sh.dataset.shoptab;
        const c = e.target.closest('[data-do-conv]');
        if (c) {
          const from = S().balance.coin;
          const n = conv;
          const rect = c.getBoundingClientRect();
          OM.modal.open({
            label: 'Подтвердить обмен',
            html: `<div class="modal-title">Обменять ${OM.fmt(n)} РуКоинов?</div><p class="modal-sub">На баланс поступит ${OM.fmt(n)} ${OM.curName('coin', n)}. Обратный обмен недоступен.</p><div class="modal-foot"><button class="btn btn-primary" data-confirm-convert>Обменять</button><button class="btn btn-secondary" data-close>Отмена</button></div>`,
            onMount(modal, entry) {
              modal.querySelector('[data-confirm-convert]').onclick = () => {
                if (!OM.store.convert(n)) { OM.toast('Сумма превышает доступный баланс', { icon: 'info' }); return; }
                OM.modal.close(entry);
                OM.fx.flyCoins(rect, 'coin', from, from + n);
                OM.toast(`${OM.fmt(n)} ${OM.curName('ru', n)} → ${OM.fmt(n)} ${OM.curName('coin', n)}`, { coin: 'coin' });
              };
            },
          });
        }
      });
    },
  };
})();
