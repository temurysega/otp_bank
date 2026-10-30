/* Кабинет руководителя: месячный фонд, индекс признания, задачи и номинации. */
(function () {
  'use strict';
  const OM = window.OM, D = OM.DATA, M = D.manager, esc = OM.esc;
  const S = () => OM.state;
  const tables = {};
  const days = (n) => `${n} ${OM.plural(n, ['день', 'дня', 'дней'])}`;

  function heatValues(p, idx) {
    const rec = OM.store.teamRec(p), out = [];
    for (let w = 0; w < 12; w++) {
      const ago = (11 - w) * 7, seed = (idx * 37 + w * 19 + 7) % 29;
      let v = seed % 6 === 0 ? 0 : (seed % 3) + (seed % 7 === 0 ? 1 : 0);
      if (rec == null || ago < rec - 3) v = 0;
      if (rec === 0 && w === 11) v = Math.max(v, 2);
      out.push(Math.min(4, v));
    }
    return out;
  }
  function chartCard(id, title, sub, chart, table) {
    return `<div class="card chart-card" data-chart="${id}"><div class="card-head"><div><div class="card-title">${title}</div>${sub ? `<div class="card-sub">${sub}</div>` : ''}</div>${table ? `<button class="btn btn-xs btn-secondary tbl-toggle" data-tbl="${id}">${OM.icon(tables[id] ? 'chart' : 'table', 14)} ${tables[id] ? 'График' : 'Таблица'}</button>` : ''}</div><div class="chart">${tables[id] && table ? table : chart}</div></div>`;
  }
  function guidebook() {
    OM.modal.open({ size: 'wide', label: 'Гайд по наградам', html: `<div class="modal-title">Сколько Коинов назначать</div><p class="modal-sub">Сумма известна сотруднику до начала задачи. Руководитель подтверждает результат.</p><div class="list mt-20">${D.rewardGuide.map((t) => `<div class="list-item"><div class="grow"><b style="font-weight:500">${esc(t.name)}</b><div class="small muted">${esc(t.example)}</div><span class="badge ${t.automatic ? 'badge-soft' : 'badge-gray'} mt-8">${t.automatic ? 'Прикрепляется автоматически' : 'По подтверждённому вкладу'}</span></div>${t.amount ? OM.money(t.amount, 'ru', 20) : '<span class="small">Спасибо</span>'}</div>`).join('')}</div><div class="story mt-20"><b style="font-weight:500">Один результат — одна награда</b><p class="small mt-8">Для задач выше среднего уровня сумма прикрепляется автоматически. Повторное закрытие не приносит вторую награду. Социальные инициативы оцениваем по участию и пользе для команды.</p><p class="small mt-8">Перед подтверждением проверьте результат и участников. Клики и просмотр новостей не оплачиваются.</p></div><div class="modal-foot"><button class="btn btn-primary" data-close>Понятно</button></div>` });
  }
  function taskQueue() {
    const list = OM.store.tasks();
    const labels = { open: 'В работе', review: 'На проверке', done: 'Подтверждено' };
    return `<section class="section" id="team-tasks"><div class="section-head"><div><h2 class="h2">Задачи команды</h2><div class="muted mt-8">Награда прикреплена заранее · закрытие подтверждает руководитель</div></div><button class="btn btn-secondary" data-guidebook>Гайд по наградам</button></div><div class="card"><div class="list">${list.map((t) => { const p = OM.person(t.who), guide = D.rewardGuide.find((g) => g.id === t.difficulty); return `<div class="list-item" style="flex-wrap:wrap"><div class="grow" style="min-width:180px"><div class="row-wrap"><span class="badge ${t.category === 'social' ? 'badge-violet' : 'badge-blue'}">${t.category === 'social' ? 'Социальная' : 'Профессиональная'}</span><span class="small muted">${esc(guide ? guide.name : t.difficulty)}</span></div><b style="font-weight:500;display:block" class="mt-8">${esc(t.title)}</b><div class="small muted mt-8">${esc(p.name)}${t.evidence ? ' · ' + esc(t.evidence) : ''}</div></div><div>${t.amount ? OM.money(t.amount, 'ru', 20) : '<span class="small muted">Спасибо</span>'}<div class="small muted mt-8">${labels[t.status]}</div></div>${t.status === 'review' ? `<div class="row-wrap"><button class="btn btn-sm btn-primary" data-task-review="${t.id}" data-ok="1">Подтвердить результат</button><button class="btn btn-sm btn-ghost" data-task-review="${t.id}" data-ok="0">Вернуть на доработку</button></div>` : ''}</div>`; }).join('')}</div></div></section>`;
  }

  OM.views.team = {
    title: 'Команда',
    render() {
      const s = S(), cov = OM.store.coverage(), index = OM.store.index(), fund = OM.store.fund();
      const sop = OM.store.sopCandidates().find((x) => x.id === OM.meId);
      const pend = OM.store.reviews(), peers = OM.store.peersToApprove(), hint = OM.store.indexHint();
      const quiet = D.team.map((p) => ({ p, r: OM.store.teamRec(p) })).filter((x) => x.r == null || x.r > 30).sort((a, b) => (b.r == null ? 999 : b.r) - (a.r == null ? 999 : a.r));
      const tiersHtml = D.indexTiers.map((t) => {
        const on = index.tier && index.tier.id === t.id, done = index.tier && index.tier.from > t.from;
        return `<div class="tier ${on ? 'on' : ''} ${done ? 'done' : ''}"><span class="tier-check">${on || done ? OM.icon('check', 14, 2.6) : OM.icon('lock', 13, 2)}</span><div class="tier-pct">${t.from}+</div><div class="tier-name">${esc(t.name)}</div><div class="tier-cond">Статус за индекс от ${t.from}</div>${t.perk ? `<div class="tier-cond">${esc(t.perk)}</div>` : ''}</div>`;
      }).join('');
      const byMonth = M.byMonth.map((m, i) => i === M.byMonth.length - 1 ? [m[0], fund.used] : m);
      const covSeries = M.coverage.map((v, i) => [`${i + 1} нед`, i === M.coverage.length - 1 ? Math.round(cov.pct * 100) : v]);
      return `<div class="container">
        <div class="page-head"><div><h1 class="h1">Моя команда</h1><div class="muted mt-8">${esc(M.teamName)} · ${D.team.length} человек</div></div><div class="row-wrap"><button class="btn btn-secondary" data-guidebook>${OM.icon('book', 18)} Гайд по наградам</button><button class="btn btn-secondary" data-act="thank">${OM.icon('heart', 18)} Поблагодарить</button><a class="btn btn-secondary" href="#/vote">${OM.icon('vote', 18)} Выбор коллег</a></div></div>
        <div class="card card-lime" style="padding:18px 22px;display:flex;align-items:center;gap:16px;flex-wrap:wrap"><span class="way-n" style="background:#222;color:var(--lime);width:42px;height:42px">${OM.icon('spark', 20)}</span><div class="grow" style="min-width:200px"><b style="font-weight:500">«Витрина оттока v2» закрыта</b><div class="small">Трекер задач · отметьте участников</div></div><div class="row-wrap">${['aliya', 'anna', 'daria'].map((id) => { const p = OM.person(id); return `<button class="btn btn-dark btn-sm" data-act="award" data-who="${id}" style="padding-left:6px">${OM.ava(p, 26, { title: false, frame: false })} ${esc(OM.firstName(p))}</button>`; }).join('')}</div></div>
        <div class="grid g-4 mt-20">
          <div class="card kpi"><span class="small muted">Доступный фонд месяца</span><div class="kpi-v tnum">${OM.fmt(fund.left)}<small>из ${OM.fmt(fund.month + fund.carry)} ${OM.coin('ru', 16)}</small></div><div class="bar"><i style="width:${Math.min(100, fund.used / (fund.month + fund.carry) * 100)}%"></i></div><span class="small muted">${OM.fmt(fund.month)} в месяц + ${OM.fmt(fund.carry)} перенесено</span></div>
          <div class="card kpi"><span class="small muted">Кого заметили за месяц</span><div class="kpi-v">${Math.round(cov.pct * 100)}%<small>${cov.covered} из ${cov.total}</small></div><div class="bar"><i style="width:${cov.pct * 100}%"></i></div></div>
          <div class="card kpi"><span class="small muted">Как быстро отмечаете вклад</span><div class="kpi-v">${days(M.median)}<small>медиана</small></div><div class="bar"><i style="width:${M.median / 14 * 100}%;background:var(--lime-ink)"></i></div><span class="small muted">цель ≤ 7 дней</span></div>
          <div class="card kpi"><span class="small muted">Номинации</span><div class="kpi-v">${pend.length}<small>${pend.length ? 'ждут' : 'разобраны'}</small></div><a class="link-arrow small mt-8" href="#reviews" data-scroll="reviews">Перейти ${OM.icon('arrow', 14)}</a></div>
        </div>
        <div class="card card-dark mt-20" style="padding:28px" data-recognition-index>
          <div class="row-wrap" style="justify-content:space-between;align-items:flex-start"><div><div class="h2" style="color:#fff">Индекс признания</div><p class="muted mt-8" style="max-width:520px">За регулярное внимание к людям и оценку команды. Не зависит от суммы наград.</p></div><div style="text-align:right"><div class="small muted">Ваш индекс · из 100</div><div class="h1 tnum" style="color:var(--lime)">${index.value}</div><div class="small muted">${index.tier ? esc(index.tier.name) : 'До первой ступени — 60'}</div></div></div>
          <div class="grid g-2 mt-20">${index.parts.map((p) => `<div><div class="bar-label"><span>${esc(p.name)} · ${p.w}%</span><span>${esc(p.now)}</span></div><div class="bar" style="background:rgba(255,255,255,.12)"><i style="width:${Math.round(p.score * 100)}%;background:var(--lime)"></i></div><div class="small muted mt-8">${esc(p.goal)}</div></div>`).join('')}</div>
          <div class="tiers">${tiersHtml}</div>
          <div class="bonus-calc"><div><div class="small muted">Награда за квартал · СОП</div><div class="v tnum" style="color:var(--lime)">${OM.fmt(sop ? sop.amount : Math.round(index.value / 100 * D.sop.max))} ${OM.coin('coin', 22)}</div></div><div class="grow" style="min-width:180px;max-width:500px"><div class="small">${hint.people.length ? `${hint.people.map((p) => esc(OM.firstName(p))).join(', ')} давно без признания. Отметьте их вклад и поддерживайте регулярность.` : 'Продолжайте замечать вклад каждого — содержательное спасибо тоже считается.'}</div><div class="small muted mt-8">Индекс доступен вам и вашему руководителю. Оценка команды — анонимно, от 5 ответов.</div></div><button class="btn btn-primary" data-scroll="quiet">Кого отметить</button></div>
          <div class="row-wrap mt-16"><span class="small muted">Куда направить бонус</span><div class="seg" style="color:var(--ink)">${[['me', 'Себе'], ['team', 'В копилку команды']].map(([id, label]) => `<button class="${s.mgr.bonus === id ? 'on' : ''}" data-bonus-to="${id}" ${sop && sop.status === 'issued' ? 'disabled' : ''}>${label}</button>`).join('')}</div></div>
          <div class="small muted mt-12">Копилка команды: ${OM.fmt(OM.shared().teamPool || 0)} Коинов${sop && sop.status === 'issued' ? ' · награда за этот квартал уже начислена' : ''}</div>
          <p class="small muted mt-12">Награда = индекс / 100 × ${OM.fmt(D.sop.max)} Коинов, после согласования. Пул программы — 2,5 млн Коинов в год; при превышении суммы уменьшаются пропорционально. Неиспользованный фонд переносится до 3 месяцев, затем возвращается в общий пул. Накопленные Коины сотрудников сохраняются.</p>
        </div>
        <div class="grid g-2 mt-20">
          <div class="card" id="quiet"><div class="card-head"><div><div class="card-title">Давно без признания</div><div class="card-sub">Больше 30 дней</div></div><span class="badge badge-warn">${quiet.length}</span></div>${quiet.length ? `<div class="list">${quiet.map(({ p, r }) => `<div class="list-item" style="flex-wrap:wrap"><div class="person-row grow">${OM.ava(p, 40)}<div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="rl">${esc(p.role)}</div></div></div><span class="badge ${r == null ? 'badge-blue' : 'badge-warn'}">${r == null ? 'ещё не было' : days(r)}</span><button class="btn btn-xs btn-dark" data-act="award" data-who="${p.id}">Наградить</button><button class="btn btn-xs btn-secondary" data-act="thank" data-to="${p.id}" title="Поблагодарить">${OM.icon('heart', 14)}</button></div>`).join('')}</div>` : '<div class="empty"><span class="emoji">🎉</span>Все отмечены</div>'}</div>
          <div class="card" id="reviews"><div class="card-head"><div class="card-title">Номинации на проверку</div></div>${pend.length ? pend.map((r) => { const p = OM.person(r.who), by = OM.person(r.by); return `<div class="review"><div class="row-wrap">${OM.catBadge(r.cat)}<span class="small muted">От ${esc(by ? by.name : 'коллеги')} · ${OM.when(r.t || Date.now() - r.ago * 864e5)}</span></div><div class="row mt-12">${OM.ava(p, 40)}<div><b style="font-weight:500">${esc(r.title)}</b><div class="small muted">${esc(p.name)}</div></div></div><p class="small mt-8">${esc(r.text)}</p><div class="row-wrap mt-12"><button class="btn btn-sm btn-primary" data-act="award" data-review="${r.id}">Наградить</button><button class="btn btn-sm btn-ghost" data-act="dropReview" data-id="${r.id}">Попросить подробности</button></div></div>`; }).join('') : '<div class="empty"><span class="emoji">✅</span>Все номинации разобраны</div>'}</div>
        </div>
        <div class="grid g-2 mt-20">
          <div class="card" data-peer-queue><div class="card-head"><div><div class="card-title">Peer-бонусы</div><div class="card-sub">1 000 Коинов из центрального фонда · раз в квартал</div></div><span class="badge badge-violet">${peers.length}</span></div>${peers.length ? peers.map((p) => `<div class="review"><div class="person-row">${OM.ava(OM.person(p.to), 36)}<div><b style="font-weight:500">${esc(OM.person(p.to).name)}</b><div class="small muted">От ${esc(OM.person(p.from).name)}</div></div></div><p class="small mt-12">${esc(p.note)}</p><div class="row-wrap mt-12"><button class="btn btn-sm btn-primary" data-peer-review="${p.id}" data-ok="1">Подтвердить</button><button class="btn btn-sm btn-ghost" data-peer-review="${p.id}" data-ok="0">Отклонить</button></div></div>`).join('') : '<div class="empty">Все peer-бонусы разобраны</div>'}</div>
          <div class="card"><div class="card-head"><div class="card-title">Правила признания</div></div><div class="list"><div class="list-item small">Хорошее спасибо отвечает на два вопроса: что сделал и чем помог.</div><div class="list-item small">В охват идёт один зачёт на человека за 30 дней. Повтор одного текста нескольким коллегам не повышает индекс.</div><div class="list-item small">При оценке команды ниже 3,5 доступна только ступень «Замечаю». HRBP выборочно проверяет 5% благодарностей.</div><div class="list-item small">Фонд можно использовать для коллег из других команд. За клики и чтение новостей наград нет.</div></div></div>
        </div>
        ${taskQueue()}
        <section class="section"><div class="section-head"><h2 class="h2">Аналитика</h2></div><div class="grid g-main">
          ${chartCard('months', 'Награды по месяцам', 'РуКоины', OM.charts.bars({ data: byMonth, ref: M.fundMonth, refLabel: 'фонд в месяц', unit: 'РуКоинов', label: 'Награды по месяцам' }), OM.charts.table(['Месяц', 'РуКоины'], byMonth.map((m) => [m[0], OM.fmt(m[1])]))) }
          ${chartCard('cats', 'По ценностям банка', '', `<div class="donut-wrap">${OM.charts.donut({ data: Object.keys(M.byCat).map((k) => ({ label: D.cats[k].name, value: M.byCat[k], color: D.cats[k].color })), center: '100%', centerLabel: 'наград', label: 'Награды по ценностям' })}<div class="donut-legend">${Object.keys(M.byCat).map((k) => `<div><i style="background:${D.cats[k].color}"></i>${D.cats[k].name}<b>${M.byCat[k]}%</b></div>`).join('')}</div></div>`)}
        </div><div class="grid g-2 mt-20">
          ${chartCard('cover', 'Охват признанием', 'Линия — цель 80% команды', OM.charts.line({ data: covSeries, yMax: 100, target: 80, targetLabel: '80%', fmt: (v) => v + '%', tick: (v) => v + '%', xEvery: 2, label: 'Охват признанием' }), OM.charts.table(['Неделя', 'Охват'], covSeries.map((c) => [c[0], c[1] + '%'])))}
          ${chartCard('ttr', 'Скорость признания', 'Дней от вклада до награды', OM.charts.bars({ data: M.ttr, color: '#62AEF2', fmt: (v) => v + ' ' + OM.plural(v, ['награда', 'награды', 'наград']), tick: (v) => String(Math.round(v)), label: 'Дней от вклада до награды', h: 210 }), OM.charts.table(['Дней', 'Наград'], M.ttr.map((t) => [t[0], t[1]])))}
        </div><div class="mt-20">${chartCard('heat', 'Признание по людям', '12 недель', OM.charts.heat(D.team.map((p, i) => ({ name: p.name, head: `${OM.ava(p, 22, { title: false })}<span style="overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</span>`, values: heatValues(p, i) })), Array.from({ length: 12 }, (_, i) => i % 3 === 0 || i === 11 ? i === 11 ? 'сейчас' : `−${11 - i}` : '')), OM.charts.table(['Сотрудник', 'Признаний за 12 недель'], D.team.map((p, i) => [esc(p.name), heatValues(p, i).reduce((a, b) => a + b, 0)])))}</div></section>
        <section class="section"><div class="section-head"><h2 class="h2">Состав команды</h2></div><div class="card" style="padding:8px 16px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Сотрудник</th><th class="hide-s">Признание</th><th class="num hide-s">РуКоины</th><th></th></tr></thead><tbody>${D.team.map((p) => { const r = OM.store.teamRec(p), q = (p.qRu || 0) + s.mgr.awards.filter((a) => a.who === p.id).reduce((a, b) => a + b.amount, 0); return `<tr><td><a class="person-row" href="#/profile/${p.id}">${OM.ava(p, 34)}<div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="rl hide-s">${esc(p.role)} · ${esc(p.city)}</div><div class="rl show-s">${r == null ? 'ещё без признания' : r === 0 ? 'сегодня' : days(r) + ' назад'}</div></div></a></td><td class="hide-s">${r == null ? '<span class="badge badge-blue">ещё не было</span>' : r > 30 ? `<span class="badge badge-warn">${days(r)} назад</span>` : r === 0 ? '<span class="badge badge-soft">сегодня</span>' : `<span class="muted">${days(r)} назад</span>`}</td><td class="num hide-s">${OM.fmt(q)}</td><td class="num"><button class="btn btn-xs btn-secondary" data-act="award" data-who="${p.id}" title="Наградить" aria-label="Наградить"><span class="show-s">${OM.icon('gift', 16)}</span><span class="hide-s">Наградить</span></button></td></tr>`; }).join('')}</tbody></table></div></div></section>
      </div>`;
    },
    mount(el) {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-guidebook]')) { guidebook(); return; }
        const bonus = e.target.closest('[data-bonus-to]');
        if (bonus) { OM.store.setBonus(bonus.dataset.bonusTo); OM.toast('Направление бонуса сохранено', { icon: 'check' }); return; }
        const peer = e.target.closest('[data-peer-review]');
        if (peer) { OM.store.approvePeer(peer.dataset.peerReview, peer.dataset.ok === '1'); OM.toast(peer.dataset.ok === '1' ? 'Peer-бонус отправлен коллеге' : 'Peer-бонус отклонён', { icon: 'check' }); return; }
        const task = e.target.closest('[data-task-review]');
        if (task) { const r = OM.store.reviewTask(task.dataset.taskReview, task.dataset.ok === '1'); OM.toast(r.ok ? (task.dataset.ok === '1' ? 'Результат подтверждён. Награда отправлена сотруднику' : 'Задача возвращена на доработку') : (r.reason || 'Не удалось подтвердить задачу'), { icon: r.ok ? 'check' : 'info' }); return; }
        const t = e.target.closest('[data-tbl]');
        if (t) { tables[t.dataset.tbl] = !tables[t.dataset.tbl]; el.innerHTML = OM.views.team.render(); return; }
        const sc = e.target.closest('[data-scroll]');
        if (sc) { e.preventDefault(); const target = el.querySelector('#' + sc.dataset.scroll); if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
    },
  };
})();
