/* Кабинет руководителя: фонд по численности команды, охват признанием, бонус 1–2–3%,
   номинации на проверку и дашборды. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const M = D.manager;
  const esc = OM.esc;
  const S = () => OM.state;
  const tables = {};

  const days = (n) => `${n} ${OM.plural(n, ['день', 'дня', 'дней'])}`;

  function heatValues(p, idx) {
    const rec = OM.store.teamRec(p);
    const out = [];
    for (let w = 0; w < 12; w++) {
      const ago = (11 - w) * 7;
      const seed = (idx * 37 + w * 19 + 7) % 29;
      let v = seed % 6 === 0 ? 0 : (seed % 3) + (seed % 7 === 0 ? 1 : 0);
      if (rec == null) v = 0;
      else if (ago < rec - 3) v = 0;
      if (rec === 0 && w === 11) v = Math.max(v, 2);
      out.push(Math.min(4, v));
    }
    return out;
  }

  function chartCard(id, title, sub, chart, table) {
    const showTable = tables[id];
    return `<div class="card chart-card" data-chart="${id}">
      <div class="card-head"><div><div class="card-title">${title}</div><div class="card-sub">${sub}</div></div>${table ? `<button class="btn btn-xs btn-secondary tbl-toggle" data-tbl="${id}">${OM.icon(showTable ? 'chart' : 'table', 14)} ${showTable ? 'График' : 'Таблица'}</button>` : ''}</div>
      <div class="chart">${showTable && table ? table : chart}</div>
    </div>`;
  }

  OM.views.team = {
    title: 'Команда',
    render() {
      const s = S();
      const cov = OM.store.coverage();
      const tier = OM.store.tier();
      const left = OM.store.fundLeft();
      const usedPct = (s.mgr.usedYear / M.fundYear) * 100;
      const pend = M.reviews.filter((r) => s.mgr.reviews.includes(r.id));
      const quiet = D.team.map((p) => ({ p, r: OM.store.teamRec(p) })).filter((x) => x.r == null || x.r > 30).sort((a, b) => (b.r == null ? 999 : b.r) - (a.r == null ? 999 : a.r));
      const need85 = Math.max(0, Math.ceil(0.85 * cov.total) - cov.covered);
      const need60 = Math.max(0, Math.ceil(0.6 * cov.total) - cov.covered);
      const sim = need85 ? Math.round(((tier.q + need85 * 1000) * 3) / 100) : tier.bonus;

      const tiersHtml = D.bonusTiers.map((t) => {
        const on = tier.level === t.pct;
        const done = tier.level > t.pct;
        let hint = '';
        if (!on && !done) {
          if (t.pct === 2) hint = `Ещё ${need60} ${OM.plural(need60, ['человек', 'человека', 'человек'])} до 60%`;
          if (t.pct === 3) hint = need85 ? `Ещё ${need85} ${OM.plural(need85, ['человек', 'человека', 'человек'])} до 85%` : 'Медиана должна быть ≤ 7 дней';
          if (t.pct === 1) hint = 'Назначьте первую награду';
        }
        return `<div class="tier ${on ? 'on' : ''} ${done ? 'done' : ''}"><span class="tier-check">${on || done ? OM.icon('check', 14, 2.6) : OM.icon('lock', 13, 2)}</span>
          <div class="tier-pct">${t.pct}%</div><div class="tier-name">${t.name}</div><div class="tier-cond ${on ? '' : 'muted'}">${t.cond}</div>${hint ? `<div class="tier-cond" style="color:var(--lime);margin-top:8px">${hint}</div>` : ''}</div>`;
      }).join('');

      const byMonth = M.byMonth.map((m, i) => (i === M.byMonth.length - 1 ? [m[0], s.mgr.qAwarded] : m));
      const covSeries = M.coverage.map((v, i) => [`${i + 1} нед`, i === M.coverage.length - 1 ? Math.round(cov.pct * 100) : v]);
      const teamSorted = D.team.slice().sort((a, b) => OM.streakOf(b.id) - OM.streakOf(a.id));

      return `<div class="container">
        <div class="page-head"><div><div class="eyebrow">Кабинет руководителя</div><h1 class="h1 mt-8">Моя команда</h1><p class="lead">${esc(M.teamName)} · ${D.team.length} человек. Цель — вручить признание в течение 7 дней после вклада.</p></div>
          <div class="row-wrap"><button class="btn btn-secondary" data-act="thank">${OM.icon('heart', 18)} Поблагодарить</button><a class="btn btn-secondary" href="#/vote">${OM.icon('vote', 18)} «Выбор коллег»</a></div></div>

        <div class="card card-lime" style="padding:18px 22px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
          <span class="way-n" style="background:#222;color:var(--lime);width:42px;height:42px">${OM.icon('spark', 20)}</span>
          <div class="grow" style="min-width:220px"><b style="font-weight:500">Проект «Витрина оттока v2» закрыт вчера в трекере</b><div class="small">Отметьте участников, пока вклад свежий — нажмите на человека</div></div>
          <div class="row-wrap">${['aliya', 'egor', 'daria'].map((id) => { const p = OM.person(id); return `<button class="btn btn-dark btn-sm" data-act="award" data-who="${id}" style="padding-left:6px">${OM.ava(p, 26, { title: false, frame: false })} ${esc(OM.firstName(p))}</button>`; }).join('')}</div>
        </div>

        <div class="grid g-4 mt-20">
          <div class="card kpi"><span class="small muted">Фонд на год</span><div class="kpi-v tnum">${OM.fmt(left)}<small>из ${OM.fmt(M.fundYear)} ${OM.coin('ru', 16)}</small></div><div class="bar"><i style="width:${usedPct}%"></i></div><span class="small muted">По численности: 56 млн × ${D.team.length} / 7 000. Неиспользованное перераспределяется — KPI «освоить 100%» нет</span></div>
          <div class="card kpi"><span class="small muted">Охват признанием за 30 дней</span><div class="kpi-v">${Math.round(cov.pct * 100)}%<small>${cov.covered} из ${cov.total}</small></div><div class="bar"><i style="width:${cov.pct * 100}%"></i></div><span class="small muted">Главная метрика программы</span></div>
          <div class="card kpi"><span class="small muted">Вклад → награда</span><div class="kpi-v">${days(M.median)}<small>медиана</small></div><div class="bar"><i style="width:${(M.median / 14) * 100}%;background:var(--lime-ink)"></i></div><span class="small muted">Цель — не дольше 7 дней</span></div>
          <div class="card kpi"><span class="small muted">Номинации на проверку</span><div class="kpi-v">${pend.length}<small>${pend.length ? 'ждут решения' : 'всё разобрано'}</small></div><a class="link-arrow small mt-8" href="#reviews" data-scroll="reviews">Перейти ${OM.icon('arrow', 14)}</a></div>
        </div>

        <div class="card card-dark mt-20" style="padding:28px">
          <div class="row-wrap" style="justify-content:space-between;align-items:flex-start">
            <div><div class="eyebrow" style="color:rgba(255,255,255,.6)">Мотивация раздавать коины</div><div class="h2 mt-8" style="color:#fff">Бонус руководителя 1–2–3%</div><p class="muted mt-8" style="max-width:640px">Процент от РуКоинов, выданных команде за квартал. Растёт за охват и скорость признания, а не за объём — раздать всё одному человеку невыгодно.</p></div>
            <div style="text-align:right"><div class="small muted">Прогноз за IV квартал</div><div class="h1 tnum" style="color:var(--lime)">+${OM.fmt(tier.bonus)}</div><div class="small muted">Коинов · уровень ${tier.level}%</div></div>
          </div>
          <div class="tiers">${tiersHtml}</div>
          <div class="bonus-calc">
            <div><div class="small muted">Выдано команде в квартале</div><div class="v tnum">${OM.fmt(tier.q)} ${OM.coin('ru', 22)}</div></div>
            <div class="h3 muted">×</div>
            <div><div class="small muted">Ваш уровень</div><div class="v">${tier.level}%</div></div>
            <div class="h3 muted">=</div>
            <div><div class="small muted">Бонус</div><div class="v tnum" style="color:var(--lime)">${OM.fmt(tier.bonus)} ${OM.coin('coin', 22)}</div></div>
            <div class="grow"></div>
            ${need85 ? `<div style="max-width:320px"><div class="small muted">Если отметить ещё ${need85} ${OM.plural(need85, ['человека', 'человек', 'человек'])} по 1 000</div><div style="font-weight:500">→ 3% и ${OM.fmt(sim)} Коинов</div></div><button class="btn btn-primary" data-scroll="quiet">Показать, кого</button>` : `<span class="badge badge-lime" style="height:36px;font-size:14px">${OM.icon('trophy', 15)} Максимальный уровень</span>`}
          </div>
          <p class="small muted mt-16">Бонус начисляется Коинами в конце квартала в пределах общего потолка эмиссии. Номинации и благодарности остаются бесплатными.</p>
        </div>

        <div class="grid g-2 mt-20">
          <div class="card" id="quiet">
            <div class="card-head"><div><div class="card-title">Давно без признания</div><div class="card-sub">Больше 30 дней — подсказка, а не повод для оценки</div></div><span class="badge badge-warn">${quiet.length}</span></div>
            ${quiet.length ? `<div class="list">${quiet.map(({ p, r }) => `<div class="list-item"><div class="person-row grow">${OM.ava(p, 40)}<div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="rl">${esc(p.role)} · стрик ${OM.streakOf(p.id)}</div></div></div>
              <span class="badge ${r == null ? 'badge-blue' : 'badge-warn'}">${r == null ? 'ещё не было' : days(r)}</span>
              <button class="btn btn-xs btn-dark" data-act="award" data-who="${p.id}">Наградить</button><button class="btn btn-xs btn-secondary" data-act="thank" data-to="${p.id}" title="Поблагодарить">${OM.icon('heart', 14)}</button></div>`).join('')}</div>` : `<div class="empty"><span class="emoji">🎉</span>Все в команде получили признание за последние 30 дней</div>`}
          </div>
          <div class="card" id="reviews">
            <div class="card-head"><div><div class="card-title">Номинации на проверку</div><div class="card-sub">Проверьте действие и эффект, выберите ступень</div></div></div>
            ${pend.length ? pend.map((r) => { const p = OM.person(r.who), by = OM.person(r.by); return `<div class="review">
              <div class="row-wrap">${OM.catBadge(r.cat)}<span class="small muted">${by.g === 'f' ? 'номинировала' : 'номинировал'} ${esc(by.name)} · ${OM.when(Date.now() - r.ago * 864e5)}</span></div>
              <div class="row mt-12">${OM.ava(p, 40)}<div><b style="font-weight:500">${esc(r.title)}</b><div class="small muted">${esc(p.name)}</div></div></div>
              <p class="small mt-8">${esc(r.text)}</p>
              <div class="row-wrap mt-12"><button class="btn btn-sm btn-primary" data-act="award" data-review="${r.id}">Подтвердить и наградить</button><button class="btn btn-sm btn-ghost" data-act="dropReview" data-id="${r.id}">Вернуть на уточнение</button></div>
            </div>`; }).join('') : `<div class="empty"><span class="emoji">✅</span>Все номинации разобраны</div>`}
          </div>
        </div>

        <section class="section">
          <div class="section-head"><h2 class="h2">Аналитика команды</h2><span class="small muted">Агрегированные данные · малые группы скрываются</span></div>
          <div class="grid g-main">
            ${chartCard('months', 'Награды по месяцам', 'РуКоины, выданные команде · линия — средний месячный фонд',
              OM.charts.bars({ data: byMonth, ref: M.fundYear / 12, refLabel: 'фонд в месяц', unit: 'РуКоинов', label: 'Награды по месяцам' }),
              OM.charts.table(['Месяц', 'РуКоины'], byMonth.map((m) => [m[0], OM.fmt(m[1])])))}
            ${chartCard('cats', 'По ценностям банка', 'Доля наград с начала года',
              `<div class="donut-wrap">${OM.charts.donut({ data: Object.keys(M.byCat).map((k) => ({ label: D.cats[k].name, value: M.byCat[k], color: D.cats[k].color })), center: '100%', centerLabel: 'наград', label: 'Награды по ценностям' })}
                <div class="donut-legend">${Object.keys(M.byCat).map((k) => `<div><i style="background:${D.cats[k].color}"></i>${D.cats[k].name}<span class="muted small">${D.cats[k].ru}</span><b>${M.byCat[k]}%</b></div>`).join('')}</div></div>`)}
          </div>
          <div class="grid g-2 mt-20">
            ${chartCard('cover', 'Охват признанием', '% команды с признанием за 30 дней · линия — порог 3% бонуса',
              OM.charts.line({ data: covSeries, yMax: 100, target: 85, targetLabel: '85%', fmt: (v) => v + '%', tick: (v) => v + '%', xEvery: 2, label: 'Охват признанием' }),
              OM.charts.table(['Неделя', 'Охват'], covSeries.map((c) => [c[0], c[1] + '%'])))}
            ${chartCard('ttr', 'Скорость признания', 'Сколько дней прошло от вклада до награды',
              OM.charts.bars({ data: M.ttr, color: '#62AEF2', fmt: (v) => v + ' ' + OM.plural(v, ['награда', 'награды', 'наград']), tick: (v) => String(Math.round(v)), label: 'Дней от вклада до награды', h: 210 }),
              OM.charts.table(['Дней', 'Наград'], M.ttr.map((t) => [t[0], t[1]])))}
          </div>
          <div class="grid g-main mt-20">
            ${chartCard('heat', 'Ваше признание по людям', 'Последние 12 недель · пустые строки — повод заметить вклад',
              OM.charts.heat(D.team.map((p, i) => ({ name: p.name, head: `${OM.ava(p, 22, { title: false })}<span style="overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</span>`, values: heatValues(p, i) })), Array.from({ length: 12 }, (_, i) => (i % 3 === 0 || i === 11 ? (i === 11 ? 'сейчас' : `−${11 - i}`) : ''))),
              OM.charts.table(['Сотрудник', 'Признаний за 12 недель'], D.team.map((p, i) => [esc(p.name), heatValues(p, i).reduce((a, b) => a + b, 0)])))}
            <div class="card"><div class="card-head"><div><div class="card-title">Стрики задач</div><div class="card-sub">Рабочие дни подряд с закрытой задачей</div></div></div>
              ${teamSorted.map((p) => { const st = OM.streakOf(p.id); return `<div class="mt-12"><div class="bar-label"><span class="row" style="gap:8px">${OM.ava(p, 22, { title: false })}${esc(p.name.split(' ')[0])} ${esc(p.name.split(' ')[1][0])}.</span><span class="tnum">${st ? OM.icon('flame', 13) : ''} ${st}</span></div><div class="bar bar-on-white bar-thin"><i style="width:${Math.min(100, (st / 30) * 100)}%;background:${st >= 14 ? 'var(--ink)' : '#A2A7AE'}"></i></div></div>`; }).join('')}
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head"><h2 class="h2">Состав команды</h2><span class="small muted">Баланс и покупки сотрудников не показываются</span></div>
          <div class="card" style="padding:8px 16px"><div class="tbl-wrap"><table class="tbl">
            <thead><tr><th>Сотрудник</th><th>Последнее признание</th><th class="num">Стрик</th><th class="num">РуКоины за квартал</th><th></th></tr></thead>
            <tbody>${D.team.map((p) => { const r = OM.store.teamRec(p); const q = (p.qRu || 0) + s.mgr.awards.filter((a) => a.who === p.id).reduce((a, b) => a + b.amount, 0); return `<tr>
              <td><a class="person-row" href="#/profile/${p.id}">${OM.ava(p, 34)}<div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="rl">${esc(p.role)} · ${esc(p.city)}</div></div></a></td>
              <td>${r == null ? '<span class="badge badge-blue">ещё не было</span>' : r > 30 ? `<span class="badge badge-warn">${days(r)} назад</span>` : r === 0 ? '<span class="badge badge-soft">сегодня</span>' : `<span class="muted">${days(r)} назад</span>`}</td>
              <td class="num">${OM.streakOf(p.id)}</td><td class="num">${OM.fmt(q)}</td>
              <td class="num"><button class="btn btn-xs btn-secondary" data-act="award" data-who="${p.id}">Наградить</button></td></tr>`; }).join('')}</tbody>
          </table></div></div>
        </section>
      </div>`;
    },
    mount(el) {
      el.addEventListener('click', (e) => {
        const t = e.target.closest('[data-tbl]');
        if (t) { tables[t.dataset.tbl] = !tables[t.dataset.tbl]; el.innerHTML = OM.views.team.render(); return; }
        const sc = e.target.closest('[data-scroll]');
        if (sc) {
          e.preventDefault();
          const target = el.querySelector('#' + sc.dataset.scroll);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    },
  };
})();
