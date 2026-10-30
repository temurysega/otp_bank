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
    const [, used, limit] = A.emission[3];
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
    const rows = A.emission.map(([name, used, limit], i) => (i === 3 ? [name, ini.used, limit] : [name, used, limit]));
    const issued = rows.reduce((a, r) => a + r[1], 0);
    const limit = rows.reduce((a, r) => a + r[2], 0);
    return `<div class="card">
      <div class="card-head"><div class="card-title">Коины у сотрудников</div><span class="muted">в рублях</span></div>
      <div class="kpi-v">${OM.num(st.now)} млн ₽<small>накоплено без срока действия</small></div>
      <div class="bar-label mt-16"><span>Снижение за год</span><span class="muted">${OM.num(st.start - st.now)} из ${OM.num(st.start - st.target)} млн ₽</span></div>
      <div class="bar"><i style="width:${((st.start - st.now) / (st.start - st.target)) * 100}%"></i></div>
      <div class="bar-label mt-24"><b style="font-weight:500">Новая эмиссия</b><span class="muted">${OM.num(issued)} из ${OM.fmt(limit)} млн</span></div>
      ${rows.map(([name, used, lim]) => `<div class="mt-12"><div class="bar-label"><span>${name}</span><span class="muted tnum">${OM.num(used)} / ${OM.fmt(lim)}</span></div><div class="bar bar-thin"><i style="width:${(used / lim) * 100}%"></i></div></div>`).join('')}
      <div class="small muted mt-16">Невыданные фонды руководителей — ${OM.num(A.funds)} млн РуКоинов. Накопленные сотрудниками Коины сохраняются; старый фонд возвращается в общий пул после 3 месяцев.</div>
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
      <div class="card-head"><div><div class="card-title">Запросы команд</div><div class="card-sub">${esc(A.requestRules)}</div></div><span class="muted small">свободно ${OM.fmt(initiatives().free)}</span></div>
      ${A.requests.map((r) => `<div class="req">
        ${OM.ava(OM.person(r.from), 36)}
        <div class="grow"><b style="font-weight:500">${esc(r.team)}</b><div class="small muted">${esc(r.what)}</div>${r.rule ? `<div class="small mt-8" style="color:var(--warn)">${OM.icon('info', 14)} ${esc(r.rule)}</div>` : ''}
          ${done[r.id] ? '' : `<div class="row mt-8" style="gap:6px"><button class="btn btn-sm btn-primary" data-req="${r.id}" data-ok="1" ${r.rule ? 'disabled' : ''}>Одобрить</button><button class="btn btn-sm btn-ghost" data-req="${r.id}" data-ok="0">Отклонить</button></div>`}</div>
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

  function managerIndex() {
    const m = A.managers;
    return `<div class="card"><div class="card-head"><div><div class="card-title">Индекс признания руководителей</div><div class="card-sub">Публично показываем только лидеров; остальные оценки доступны руководителю и N+1</div></div></div><div class="list">${m.tiers.map(([name, n]) => `<div class="list-item"><div class="grow">${esc(name)}</div><b style="font-weight:500">${n}</b><span class="small muted">${Math.round(n / m.total * 100)}%</span></div>`).join('')}</div><div class="bar-label mt-20"><span>Пул за год</span><span>${OM.num(m.pool)} / ${OM.num(m.poolMax)} млн Коинов</span></div><div class="bar"><i style="width:${m.pool / m.poolMax * 100}%"></i></div><div class="small muted mt-12">Центральный фонд. Сумма выданных команде наград не повышает индекс.</div></div>`;
  }

  function sopRewards() {
    const candidates = OM.store.sopCandidates();
    return `<div class="card" data-sop-panel><div class="card-head"><div><div class="card-title">Награды кураторам и руководителям</div><div class="card-sub">Оценка за квартал → согласование → начисление</div></div><span class="badge badge-violet">СОП · демо</span></div><p class="small muted">Пропорциональная награда: оценка / 100 × ${OM.fmt(D.sop.max)} Коинов. Лимит — ${OM.num(D.sop.pool / 1e6)} млн в год внутри центрального фонда. Ступени индекса определяют статус; выплата одна, пропорционально оценке.</p><div class="list mt-16">${candidates.map((c) => { const self = c.id === OM.meId, eligible = !self && (c.id !== 'eva' || OM.account.canApproveSop); return `<div class="list-item" style="flex-wrap:wrap"><div class="grow" style="min-width:180px"><b style="font-weight:500">${esc(c.name)}</b><div class="small muted">${esc(c.role)} · оценка ${c.score} / 100${c.destination === 'team' ? ' · в копилку команды' : ''}</div></div><div>${OM.money(c.amount, 'coin', 20)}</div>${c.status === 'issued' ? '<span class="badge badge-soft">Начислено за квартал</span>' : `<button class="btn btn-sm btn-primary" data-sop-award="${c.id}" ${eligible ? '' : 'disabled'}>${eligible ? 'Согласовать награду' : 'Согласует N+1'}</button>`}</div>`; }).join('')}</div><p class="small muted mt-16">Куратор не согласует собственную выплату. В демо награду Еве подтверждает директор Ирина. Подключение к банковской СОП — отдельный этап внедрения.</p></div>`;
  }

  function eventRequests() {
    const rows = OM.store.eventRequests();
    const labels = { review: 'На рассмотрении', approved: 'Одобрено', rejected: 'Отклонено' };
    return `<section class="section" id="event-requests"><div class="section-head"><div><h2 class="h2">Поддержка мероприятий и поездок</h2><div class="muted mt-8">Инициативы сотрудников · банк организует, участники получают билеты за Коины</div></div></div><div class="card">${rows.length ? rows.map((r) => `<div class="req"><div class="grow" style="min-width:180px"><div class="row-wrap"><span class="badge ${r.type === 'trip' ? 'badge-violet' : 'badge-blue'}">${r.type === 'trip' ? 'Поездка' : 'Мероприятие'}</span><b style="font-weight:500">${esc(r.title)}</b></div><div class="small muted mt-8">${esc(OM.person(r.from).name)} · ${esc(r.city)} · ${esc(r.date)} · ${r.seats} мест</div><p class="small mt-8">${esc(r.purpose)}</p><div class="small muted mt-8">Стоимость места ${OM.fmt(r.costRub)} ₽ · билет ${OM.fmt(r.price)} Коинов · 1 ₽ = 10 Коинов. Премиум-категория с отдельной ценой.</div></div>${r.status === 'review' ? `<div class="row-wrap"><button class="btn btn-sm btn-primary" data-event-review="${r.id}" data-ok="1" ${r.from === OM.meId ? 'disabled' : ''}>${r.from === OM.meId ? 'Подтвердит другой куратор' : 'Поддержать и открыть билеты'}</button><button class="btn btn-sm btn-ghost" data-event-review="${r.id}" data-ok="0" ${r.from === OM.meId ? 'disabled' : ''}>Отклонить</button></div>` : `<span class="badge ${r.status === 'approved' ? 'badge-soft' : 'badge-gray'}">${labels[r.status]}</span>`}</div>`).join('') : '<div class="empty">Запросы сотрудников появятся здесь. Создать инициативу можно в магазине.</div>'}<div class="story mt-16"><p class="small">Согласование в течение 5 рабочих дней. Перед одобрением проверяем пользу для команды, смету и места в бюджете мероприятий. После события — короткий отчёт. Основной курс и накопленные балансы сохраняются.</p></div></div></section>`;
  }

  function taskReviews() {
    const list = OM.store.tasks().filter((t) => t.status === 'review');
    return `<section class="section"><div class="section-head"><h2 class="h2">Результаты задач на проверке</h2><span class="badge badge-violet">${list.length}</span></div><div class="card">${list.length ? list.map((t) => `<div class="req"><div class="grow"><b style="font-weight:500">${esc(t.title)}</b><div class="small muted">${esc(OM.person(t.who).name)} · ${t.category === 'social' ? 'Социальный вклад' : 'Профессиональный вклад'}</div><p class="small mt-8">${esc(t.evidence)}</p></div>${OM.money(t.amount, 'ru', 20)}<div class="row-wrap"><button class="btn btn-sm btn-primary" data-task-review="${t.id}" data-ok="1" ${t.who === OM.meId ? 'disabled' : ''}>${t.who === OM.meId ? 'Подтвердит N+1' : 'Подтвердить результат'}</button><button class="btn btn-sm btn-ghost" data-task-review="${t.id}" data-ok="0" ${t.who === OM.meId ? 'disabled' : ''}>На доработку</button></div></div>`).join('') : '<div class="empty">Все результаты проверены</div>'}</div></section>`;
  }

  function peerReviews() {
    const list = OM.store.peersToApprove();
    return `<section class="section"><div class="section-head"><h2 class="h2">Peer-бонусы на подтверждение</h2><span class="badge badge-violet">${list.length}</span></div><div class="card">${list.length ? list.map((p) => `<div class="req"><div class="grow"><b style="font-weight:500">${esc(OM.person(p.to).name)}</b><div class="small muted">От ${esc(OM.person(p.from).name)} · 1 000 Коинов</div><p class="small mt-8">${esc(p.note)}</p></div><div class="row-wrap"><button class="btn btn-sm btn-primary" data-peer-review="${p.id}" data-ok="1">Подтвердить</button><button class="btn btn-sm btn-ghost" data-peer-review="${p.id}" data-ok="0">Отклонить</button></div></div>`).join('') : '<div class="empty">Все peer-бонусы подтверждены или разобраны</div>'}</div></section>`;
  }

  const sim = Object.assign({}, A.sim);
  function simResults() {
    let balance = sim.start;
    const points = [['Сейчас', balance]];
    let cash = 0, redeemed = 0;
    for (let year = 1; year <= 3; year++) {
      const demand = Math.min(balance + sim.emission, A.sim.capacity * sim.demand / 100);
      const free = demand * sim.free / 100;
      const paid = Math.min(demand - free, sim.capacity / sim.k);
      redeemed = paid + free;
      cash = paid * sim.k;
      balance = Math.max(0, balance + sim.emission - redeemed);
      points.push([String(A.year + year - 1), Math.round(balance * 10) / 10]);
    }
    const january = sim.start * 0.3 * sim.demand / 100;
    const monthly = sim.capacity / sim.k / 12;
    const queue = Math.max(0, january / monthly);
    return `<div class="chart">${OM.charts.line({ data: points, yMax: Math.max(40, ...points.map((p) => p[1])) + 4, fmt: (v) => OM.num(v, 1) + ' млн', tick: (v) => OM.num(v, 0), label: 'Прогноз накопленных Коинов на три года, млн рублей' })}</div><div class="grid g-3 mt-16"><div><div class="small muted">Остаток через 3 года</div><b class="h3">${OM.num(balance, 1)} млн ₽</b></div><div><div class="small muted">Расходы в 3-й год</div><b class="h3">${OM.num(cash, 1)} млн ₽</b><div class="small muted">потолок ${OM.num(sim.capacity)} млн ₽</div></div><div><div class="small muted">Январский спрос: 30% баланса</div><b class="h3">${OM.num(queue, 1)} мес.</b><div class="small muted">ёмкости при равномерной выдаче</div></div></div><p class="small muted mt-16">Остаток = прошлый остаток + эмиссия − погашение. Расходы ограничены бюджетом. ${OM.num(sim.free)}% спроса погашается цифровыми вещами, привилегиями и уже оплаченными событиями. Накопленные Коины не сгорают.</p>`;
  }
  function simulator() {
    const inputs = [['emission', 'Эмиссия, млн ₽ в год', 0, 40, 1], ['capacity', 'Бюджет выдачи, млн ₽ в год', 10, 40, 1], ['k', 'Цена рубля награды, ₽', 0.7, 1.2, 0.01], ['demand', 'Спрос, % базового сценария', 20, 160, 5], ['free', 'Погашение без расходов, %', 0, 30, 1]];
    return `<section class="section"><div class="section-head"><div><h2 class="h2">Симулятор экономики</h2><div class="muted mt-8">Сценарий для обсуждения · значения ползунков не меняют реальные балансы</div></div></div><div class="grid g-main"><div class="card" data-sim-results>${simResults()}</div><div class="card"><div class="col" style="gap:20px">${inputs.map(([id, label, min, max, step]) => `<label class="field"><span class="bar-label"><span>${label}</span><b class="tnum" data-sim-value="${id}">${OM.num(sim[id], id === 'k' ? 2 : 0)}</b></span><input type="range" min="${min}" max="${max}" step="${step}" value="${sim[id]}" data-sim="${id}" aria-label="${label}" style="width:100%;accent-color:var(--lime-ink)"></label>`).join('')}</div><p class="small muted mt-20">База: 32 → 25 → 18 → 11 млн ₽ при эмиссии 20 и погашении 27 млн ₽ в год. IT финансируется отдельно от наград.</p></div></div></section>`;
  }

  OM.views.admin = {
    title: 'Программа',
    render() {
      const k = A.kpi;
      return `<div class="container">
        <div class="page-head"><div><h1 class="h1">Программа</h1><div class="muted mt-8">ОТП Мания · прогноз на ${A.month}-й месяц ${A.year} года</div></div></div>
        <div class="grid g-4">
          ${kpi('Кого заметили за месяц', `${k.coverage}%`, `было ${k.coverageBase}%`, k.coverage)}
          ${kpi('Как быстро замечают вклад', `${k.median} ${OM.plural(k.median, ['день', 'дня', 'дней'])}`, 'медиана', (k.median / 14) * 100)}
          ${kpi('CSI', OM.num(k.csi, 2), `цель ${OM.num(k.csiGoal, 2)}`, (k.csi / 5) * 100)}
          ${kpi('Заказы в срок', `${k.onTime}%`, 'цель 95%', k.onTime)}
        </div>
        <div class="grid g-2 mt-20">
          ${kpi('Вовлечённость · ER', `${k.er}%`, `было ${k.erBase}% · цель ${k.erGoal}%`, k.er)}
          ${kpi('Активные руководители', `${A.managers.active} из ${A.managers.total}`, `отметили коллег за месяц · цель 80%`, A.managers.active / A.managers.total * 100)}
        </div>
        <div class="grid g-2 mt-20">${budget()}${obligations()}</div>
        <div class="grid g-2 mt-20">${signals()}${requests()}</div>
        <div class="grid g-2 mt-20">${managerIndex()}${sopRewards()}</div>
        ${eventRequests()}
        ${taskReviews()}
        ${peerReviews()}
        ${simulator()}
      </div>`;
    },
    mount(el) {
      el.addEventListener('input', (e) => {
        const field = e.target.closest('[data-sim]');
        if (!field) return;
        sim[field.dataset.sim] = Number(field.value);
        el.querySelector(`[data-sim-value="${field.dataset.sim}"]`).textContent = OM.num(sim[field.dataset.sim], field.dataset.sim === 'k' ? 2 : 0);
        el.querySelector('[data-sim-results]').innerHTML = simResults();
      });
      el.addEventListener('click', (e) => {
        const peer = e.target.closest('[data-peer-review]');
        if (peer) { OM.store.approvePeer(peer.dataset.peerReview, peer.dataset.ok === '1'); OM.toast(peer.dataset.ok === '1' ? 'Peer-бонус отправлен коллеге' : 'Peer-бонус отклонён', { icon: 'check' }); return; }
        const task = e.target.closest('[data-task-review]');
        if (task) { const r = OM.store.reviewTask(task.dataset.taskReview, task.dataset.ok === '1'); OM.toast(r.ok ? (task.dataset.ok === '1' ? 'Результат подтверждён. Награда отправлена' : 'Задача возвращена на доработку') : (r.reason || 'Не удалось обработать задачу'), { icon: r.ok ? 'check' : 'info' }); return; }
        const event = e.target.closest('[data-event-review]');
        if (event) { const r = OM.store.decideEvent(event.dataset.eventReview, event.dataset.ok === '1'); OM.toast(r.ok ? (event.dataset.ok === '1' ? 'Одобрено. Билеты доступны сотрудникам в магазине' : 'Запрос отклонён, сотрудник увидит статус') : (r.reason || 'Не удалось обработать запрос'), { icon: r.ok ? 'check' : 'info' }); return; }
        const sop = e.target.closest('[data-sop-award]');
        if (sop) { const c = OM.store.sopCandidates().find((x) => x.id === sop.dataset.sopAward); const r = OM.store.sopAward(sop.dataset.sopAward); OM.toast(r.ok ? (c.destination === 'team' ? `${OM.fmt(r.amount)} Коинов направлено в копилку команды` : `Отправлено ${OM.fmt(r.amount)} Коинов. Получатель увидит награду в бонусах`) : (r.reason || 'Не удалось назначить награду'), { icon: r.ok ? 'check' : 'info' }); return; }
        const sg = e.target.closest('[data-signal]');
        if (sg) { review(A.signals.find((x) => x.id === sg.dataset.signal)); return; }
        const rq = e.target.closest('[data-req]');
        if (!rq) return;
        const r = A.requests.find((x) => x.id === rq.dataset.req);
        const ok = rq.dataset.ok === '1';
        if (ok && (r.rule || r.amount > A.requestMax)) { OM.toast(r.rule || 'Выше потолка заявки', { icon: 'info' }); return; }
        if (ok && r.amount > initiatives().free) { OM.toast('Не хватает фонда командных инициатив', { icon: 'info' }); return; }
        OM.store.decideRequest(r.id, ok);
        OM.toast(ok ? `Одобрено: ${OM.fmt(r.amount)} Коинов` : 'Запрос отклонён', { icon: ok ? 'check' : 'x' });
      });
    },
  };
})();
