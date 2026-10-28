/* Кабинет администратора программы: бюджет наград, обязательства, сигналы на ручную проверку и запросы команд. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  const S = () => OM.state;
  const A = D.admin;

  const kpi = (label, value, sub, pct) => `<div class="card kpi"><span class="small muted">${label}</span>
    <div class="kpi-v">${value}<small>${sub}</small></div><div class="bar"><i style="width:${pct}%"></i></div></div>`;

  // Лимит инициатив: одобренные запросы команд расходуют его сразу
  function initiatives() {
    const approved = A.requests.filter((r) => S().adm.requests[r.id] === 'ok').reduce((a, r) => a + r.amount, 0);
    const [, used, limit] = A.emission[2];
    return { used: used + approved / 1e6, limit, free: Math.round((limit - used) * 1e6) - approved };
  }

  function budget() {
    const b = A.budget;
    const free = b.total - b.paid - b.orders - b.reserve;
    const w = A.window;
    const seg = (v, c) => `<i style="width:${(v / b.total) * 100}%;background:${c}"></i>`;
    return `<div class="card">
      <div class="card-head"><div class="card-title">Бюджет наград</div><span class="muted">${OM.num(b.total)} млн ₽</span></div>
      <div class="kpi-v">${OM.num(free)} млн ₽<small>свободно</small></div>
      <div class="stack mt-16">${seg(b.paid, 'var(--ink)')}${seg(b.orders, 'var(--violet)')}${seg(b.reserve, '#A2A7AE')}</div>
      <div class="legend mt-12"><span><i style="background:var(--ink)"></i>Оплачено ${OM.num(b.paid)}</span><span><i style="background:var(--violet)"></i>Заказы ${OM.num(b.orders)}</span><span><i style="background:#A2A7AE"></i>Резерв ${OM.num(b.reserve)}</span></div>
      <div class="bar-label mt-24"><span>${esc(w.name)}</span><span class="muted">${Math.round(w.used * 100)}% из ${OM.num(w.cap, 2)} млн ₽</span></div>
      <div class="bar"><i style="width:${w.used * 100}%"></i></div>
      <div class="small muted mt-8">В очереди ${OM.fmt(w.queue)} ${OM.plural(w.queue, ['заказ', 'заказа', 'заказов'])}</div>
    </div>`;
  }

  function obligations() {
    const st = A.stock;
    const ini = initiatives();
    const rows = A.emission.map(([name, used, limit], i) => (i === 2 ? [name, ini.used, limit] : [name, used, limit]));
    const issued = rows.reduce((a, r) => a + r[1], 0);
    const limit = rows.reduce((a, r) => a + r[2], 0);
    return `<div class="card">
      <div class="card-head"><div class="card-title">Обязательства</div><span class="muted">номинал</span></div>
      <div class="kpi-v">${OM.num(st.now)} млн ₽<small>на руках</small></div>
      <div class="bar-label mt-16"><span>Снижение за год</span><span class="muted">${OM.num(st.start - st.now)} из ${OM.num(st.start - st.target)} млн ₽</span></div>
      <div class="bar"><i style="width:${((st.start - st.now) / (st.start - st.target)) * 100}%"></i></div>
      <div class="bar-label mt-24"><b style="font-weight:500">Новая эмиссия</b><span class="muted">${OM.num(issued)} из ${OM.fmt(limit)} млн</span></div>
      ${rows.map(([name, used, lim]) => `<div class="mt-12"><div class="bar-label"><span>${name}</span><span class="muted tnum">${OM.num(used)} / ${OM.fmt(lim)}</span></div><div class="bar bar-thin"><i style="width:${(used / lim) * 100}%"></i></div></div>`).join('')}
      <div class="small muted mt-16">Невыданные фонды руководителей — ${OM.num(A.funds)} млн РуКоинов, это не долг</div>
    </div>`;
  }

  function signals() {
    const done = S().adm.signals;
    const open = A.signals.filter((x) => !done[x.id]).length;
    return `<div class="card">
      <div class="card-head"><div><div class="card-title">Сигналы</div><div class="card-sub">Только ручная проверка</div></div>${open ? `<span class="badge badge-warn">${open}</span>` : ''}</div>
      ${A.signals.map((x) => `<div class="req">
        <span class="ava-stack">${x.who.map((id) => OM.ava(OM.person(id), 36)).join('')}</span>
        <div class="grow"><b style="font-weight:500">${esc(x.title)}</b><div class="small muted">${esc(x.text)}</div></div>
        ${done[x.id] ? `<span class="badge ${done[x.id] === 'ok' ? 'badge-soft' : 'badge-violet'}">${done[x.id] === 'ok' ? 'В порядке' : 'У HRBP'}</span>` : `<button class="btn btn-sm btn-secondary" data-signal="${x.id}">Разобрать</button>`}
      </div>`).join('')}
    </div>`;
  }

  function requests() {
    const done = S().adm.requests;
    return `<div class="card">
      <div class="card-head"><div><div class="card-title">Запросы команд</div><div class="card-sub">Только за подтверждённый результат</div></div><span class="muted small">свободно ${OM.fmt(initiatives().free)}</span></div>
      ${A.requests.map((r) => `<div class="req">
        ${OM.ava(OM.person(r.from), 36)}
        <div class="grow"><b style="font-weight:500">${esc(r.team)}</b><div class="small muted">${esc(r.what)}</div>
          ${done[r.id] ? '' : `<div class="row mt-8" style="gap:6px"><button class="btn btn-sm btn-primary" data-req="${r.id}" data-ok="1">Одобрить</button><button class="btn btn-sm btn-ghost" data-req="${r.id}" data-ok="0">Отклонить</button></div>`}</div>
        <b class="tnum" style="font-weight:500;white-space:nowrap;display:inline-flex;align-items:center;gap:6px">${OM.fmt(r.amount)} ${OM.coin('coin', 18)}</b>
        ${done[r.id] ? `<span class="badge ${done[r.id] === 'ok' ? 'badge-soft' : 'badge-gray'}">${done[r.id] === 'ok' ? 'Одобрено' : 'Отклонено'}</span>` : ''}
      </div>`).join('')}
    </div>`;
  }

  function review(x) {
    OM.modal.open({
      label: x.title,
      html: `<div class="modal-title">${esc(x.title)}</div>
        <div class="row mt-16" style="gap:10px"><span class="ava-stack">${x.who.map((id) => OM.ava(OM.person(id), 40)).join('')}</span><span class="small muted">${x.who.map((id) => esc(OM.person(id).name)).join(' и ')}</span></div>
        <p class="mt-16">${esc(x.detail)}</p>
        <p class="small muted mt-8">Сигнал — повод разобраться, а не основание для взыскания</p>
        <div class="modal-foot"><button class="btn btn-primary btn-lg" data-verdict="ok">Всё в порядке</button><button class="btn btn-secondary btn-lg" data-verdict="hrbp">Передать HRBP</button></div>`,
      onMount(el, entry) {
        el.addEventListener('click', (e) => {
          const v = e.target.closest('[data-verdict]');
          if (!v) return;
          OM.modal.close(entry);
          OM.store.resolveSignal(x.id, v.dataset.verdict);
          OM.toast(v.dataset.verdict === 'ok' ? 'Сигнал закрыт' : 'Передано HRBP', { icon: 'check' });
        });
      },
    });
  }

  OM.views.admin = {
    title: 'Программа',
    render() {
      const k = A.kpi;
      return `<div class="container">
        <div class="page-head"><div><h1 class="h1">Программа</h1><div class="muted mt-8">ОТП Мания · ${A.year}</div></div></div>
        <div class="grid g-4">
          ${kpi('Охват за 30 дней', `${k.coverage}%`, `было ${k.coverageBase}%`, k.coverage)}
          ${kpi('Вклад → награда', `${k.median} ${OM.plural(k.median, ['день', 'дня', 'дней'])}`, 'медиана', (k.median / 14) * 100)}
          ${kpi('CSI', OM.num(k.csi, 2), `цель ${OM.num(k.csiGoal, 2)}`, (k.csi / 5) * 100)}
          ${kpi('Заказы в срок', `${k.onTime}%`, 'цель 95%', k.onTime)}
        </div>
        <div class="grid g-2 mt-20">${budget()}${obligations()}</div>
        <div class="grid g-2 mt-20">${signals()}${requests()}</div>
      </div>`;
    },
    mount(el) {
      el.addEventListener('click', (e) => {
        const sg = e.target.closest('[data-signal]');
        if (sg) { review(A.signals.find((x) => x.id === sg.dataset.signal)); return; }
        const rq = e.target.closest('[data-req]');
        if (!rq) return;
        const r = A.requests.find((x) => x.id === rq.dataset.req);
        const ok = rq.dataset.ok === '1';
        if (ok && r.amount > initiatives().free) { OM.toast('Не хватает лимита инициатив', { icon: 'info' }); return; }
        OM.store.decideRequest(r.id, ok);
        OM.toast(ok ? `Одобрено: ${OM.fmt(r.amount)} Коинов` : 'Запрос отклонён', { icon: ok ? 'check' : 'x' });
      });
    },
  };
})();
