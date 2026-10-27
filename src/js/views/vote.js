/* «Выбор коллег»: номинации → проверка → голосование → итог.
   Один голос в категории, за себя и свою команду голосовать нельзя, промежуточные результаты скрыты. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  const S = () => OM.state;

  const STAGES = [
    ['nominations', 'Номинации', '1–10 число'],
    ['review', 'Проверка и отбор', 'до 15-го'],
    ['voting', 'Голосование', '16–25 число'],
    ['results', 'Итог', 'до конца месяца'],
  ];
  const month = () => new Date().toLocaleDateString('ru-RU', { month: 'long' });

  function finalist(cat, f) {
    const p = OM.person(f.who);
    const voted = S().votes[cat] === f.id;
    const own = OM.isMe(f.who);
    const blocked = own || OM.isTeam(f.who);
    return `<div class="fin ${voted ? 'voted' : ''} ${blocked ? 'blocked' : ''}">
      <div class="row-wrap">${OM.catBadge(cat)}<span class="badge badge-soft">${OM.icon('check', 12, 2.4)} Вклад проверен</span></div>
      <div class="fin-title">${esc(f.title)}</div>
      <div class="small">${esc(f.text)}</div>
      <div class="small muted"><b style="font-weight:600;color:var(--text)">Результат:</b> ${esc(f.res)}</div>
      <div class="fin-who">${OM.ava(p, 36)}<div class="grow"><b style="font-weight:500">${esc(p.name)}</b><div class="small muted">${esc(p.team)}</div></div><a class="link small" href="#/profile/${p.id}">Профиль</a></div>
      ${f.parts.length > 1 ? `<div class="row small muted"><span class="ava-stack">${f.parts.map((id) => OM.ava(OM.person(id), 24)).join('')}</span>Участники: ${f.parts.map((id) => esc(OM.firstName(OM.person(id)))).join(', ')}</div>` : ''}
      <div class="fin-foot">${blocked
        ? `<span class="badge badge-gray" style="height:36px;font-size:13px">${OM.icon('lock', 13)} ${own ? 'Ваш вклад — за себя голосовать нельзя' : 'Ваша команда — голос недоступен'}</span>`
        : voted
          ? `<button class="btn btn-dark" data-vote="${cat}" data-id="${f.id}">${OM.icon('check', 18, 2.4)} Ваш голос</button><span class="small muted">Нажмите ещё раз, чтобы отменить</span>`
          : `<button class="btn btn-primary" data-vote="${cat}" data-id="${f.id}">Поддержать этот вклад</button>`}</div>
    </div>`;
  }

  function voting() {
    const v = S().votes;
    const n = Object.values(v).filter(Boolean).length;
    return `<div class="card window-bar" style="margin-bottom:28px"><div class="row" style="gap:14px"><span class="way-n" style="width:44px;height:44px">${OM.icon('vote', 20)}</span><div><b style="font-weight:500">Ваши голоса: ${n} из 3</b><div class="small muted">Один голос в каждой категории. Голос можно изменить до 25-го. Счётчики скрыты до закрытия, порядок карточек меняется</div></div></div>
      <div class="grow" style="min-width:180px"><div class="bar"><i style="width:${(n / 3) * 100}%"></i></div></div></div>
      ${Object.keys(D.finalists).map((cat) => {
        const order = OM.voteOrder[cat].map((id) => D.finalists[cat].find((f) => f.id === id));
        return `<section class="vote-cat"><div class="section-head"><h2 class="h3">${D.cats[cat].name} <span class="muted" style="font-weight:400">· ${D.cats[cat].ru}</span></h2>${v[cat] ? `<span class="badge badge-soft">${OM.icon('check', 12, 2.4)} Голос отдан</span>` : '<span class="small muted">Выберите один вклад</span>'}</div>
          <div class="fin-grid">${order.map((f) => finalist(cat, f)).join('')}</div></section>`;
      }).join('')}`;
  }

  function results() {
    return Object.keys(D.finalists).map((cat) => {
      const list = D.finalists[cat].slice().sort((a, b) => D.results[b.id] - D.results[a.id]);
      const win = list[0];
      const p = OM.person(win.who);
      return `<section class="vote-cat"><div class="section-head"><h2 class="h3">${D.cats[cat].name} <span class="muted" style="font-weight:400">· ${D.cats[cat].ru}</span></h2></div>
        <div class="grid g-main">
          <div class="card winner"><div class="row-wrap"><span class="badge badge-lime">${OM.icon('trophy', 13)} Вклад месяца</span><span class="badge" style="background:rgba(255,255,255,.12);color:#fff">+5 000 ${OM.coin('ru', 14)}</span></div>
            <div class="row mt-16">${OM.ava(p, 64)}<div><div class="h4">${esc(win.title)}</div><div class="muted small">${esc(p.name)} · ${esc(p.team)}</div></div></div>
            <p class="mt-12 small" style="color:rgba(255,255,255,.85)">${esc(win.res)}</p>
            ${win.parts.length > 1 ? `<p class="small muted mt-8">5 000 РуКоинов делятся между участниками — сумма не умножается</p>` : ''}</div>
          <div class="card">${list.map((f) => `<div class="mt-12"><div class="bar-label"><span>${esc(f.title)}</span><b class="tnum" style="font-weight:500">${D.results[f.id]}%</b></div><div class="result-bar"><i style="width:${D.results[f.id]}%;${f === win ? '' : 'background:#A2A7AE'}"></i></div></div>`).join('')}</div>
        </div></section>`;
    }).join('') + `<p class="small muted mt-20">Всего 1 214 действительных голосов. При равенстве комиссия применяет опубликованные критерии. Окно апелляции — 5 рабочих дней.</p>`;
  }

  function myNoms() {
    const list = S().noms;
    if (!list.length) return `<div class="empty"><span class="emoji">📝</span>Вы ещё никого не номинировали в этом цикле</div>`;
    return list.map((n) => {
      const p = OM.person(n.who);
      return `<div class="list-item">${OM.ava(p, 40)}<div class="grow"><b style="font-weight:500">${esc(n.title)}</b><div class="small muted">${esc(p.name)} · ${D.cats[n.cat].name}</div></div><span class="badge ${n.status === 'review' ? 'badge-warn' : 'badge-gray'}">${n.status === 'review' ? 'На проверке' : 'В следующем цикле'}</span></div>`;
    }).join('');
  }

  OM.views.vote = {
    title: 'Выбор коллег',
    render() {
      const st = S().stage;
      let body = '';
      if (st === 'nominations') {
        body = `<div class="grid g-main"><div class="card card-lime"><div class="h3">Заметили сильный вклад?</div><p class="mt-8">Выберите категорию, опишите действие, пользу и участников. Повторные номинации одного результата объединяются.</p><button class="btn btn-dark btn-lg mt-20" data-act="nominate">${OM.icon('plus', 18)} Номинировать вклад</button></div>
          <div class="card"><div class="card-title">Мои номинации</div><div class="list mt-12">${myNoms()}</div></div></div>`;
      } else if (st === 'review') {
        body = `<div class="grid g-main"><div class="card"><div class="card-title">HRBP проверяет номинации</div><p class="muted mt-8">Подтверждают факт и формируют до 5 финалистов в категории. Критерии: польза, подтверждённость результата, вклад участника и связь с ценностью.</p>
          <div class="mt-20"><div class="bar-label"><span>Проверено</span><span class="muted">17 из 23</span></div><div class="bar"><i style="width:74%"></i></div></div></div>
          <div class="card"><div class="card-title">Мои номинации</div><div class="list mt-12">${myNoms()}</div></div></div>`;
      } else if (st === 'voting') body = voting();
      else body = results();
      return `<div class="container">
        <div class="page-head"><div><h1 class="h1">Выбор коллег · ${month()}</h1><p class="lead">Коллеги выбирают вклад месяца среди проверенных номинаций. Обычное признание работает независимо.</p></div>
          <button class="btn btn-secondary" data-act="nominate">${OM.icon('plus', 18)} Номинировать</button></div>
        <div class="stages">${STAGES.map(([id, n, d], i) => `<button class="stage ${st === id ? 'on' : ''} ${STAGES.findIndex((x) => x[0] === st) > i ? 'done' : ''}" data-stage="${id}"><b>${i + 1}. ${n}</b><span class="small muted">${d}</span></button>`).join('')}</div>
        <div class="row-wrap small muted mt-12" style="justify-content:space-between"><span>Демо: нажмите на этап, чтобы показать его</span><span>Фонд фиксирован заранее: 3 категории × 5 000 ${OM.coin('ru', 14)} в месяц · за голос и номинацию Коины не начисляются</span></div>
        <div class="mt-24">${body}</div>
      </div>`;
    },
    mount(el) {
      el.addEventListener('click', (e) => {
        const s = e.target.closest('[data-stage]');
        if (s) { OM.store.setStage(s.dataset.stage); if (s.dataset.stage === 'results') OM.fx.confetti({ n: 120 }); return; }
        const v = e.target.closest('[data-vote]');
        if (v) {
          const was = S().votes[v.dataset.vote];
          OM.store.vote(v.dataset.vote, v.dataset.id);
          if (was !== v.dataset.id) OM.toast('Голос учтён. Его видите только вы', { icon: 'check' });
        }
      });
    },
  };
})();
