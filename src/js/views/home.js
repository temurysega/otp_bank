/* Главная кабинета: образ, бонусы, забег с аватаром, стрик задач, питомец, путь и лента признания. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  const S = () => OM.state;
  OM.views = OM.views || {};

  const PET_NAMES = { cat: 'кот', dog: 'пёс', fox: 'лис', owl: 'сова', hedgehog: 'ёжик', bot: 'робот' };
  let phraseI = 0;

  function greeting() {
    const h = new Date().getHours();
    return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
  }

  function petPhrases() {
    const s = S();
    const out = [];
    if (s.pending.length) out.push('Тебя ждёт награда. Забрать — один клик 🎁');
    if (!s.streak.today) out.push('Одна задача — и стрик продолжится. Начнём с самой маленькой?');
    if (!s.thanks.some((t) => Date.now() - t.t < 7 * 864e5)) out.push('Кто помог тебе на этой неделе? Скажи спасибо — это бесплатно');
    if (s.stage === 'voting' && Object.values(s.votes).some((v) => !v)) out.push('«Выбор коллег» до 25-го. Поддержишь чей-то вклад?');
    if (s.visited.length < 6) out.push(`В офисе ещё ${6 - s.visited.length} ${OM.plural(6 - s.visited.length, ['зона', 'зоны', 'зон'])} без отметки. Прогуляемся?`);
    out.push('Ты молодец. Пять минут на забег — и снова в бой 🏃');
    return out;
  }

  function miniOffice() {
    const v = S().visited;
    const cells = [['academy', 2, 0], ['lab', 2, 1], ['team', 1, 0], ['gallery', 1, 1], ['reception', 0, 0], ['wardrobe', 0, 1]];
    let s = `<svg class="mini" viewBox="0 0 300 150" aria-hidden="true"><rect width="300" height="150" fill="#fff"/><rect x="18" y="30" width="264" height="114" rx="4" fill="#222"/><rect x="104" y="10" width="92" height="20" rx="10" fill="#222"/><text x="150" y="24" text-anchor="middle" font-family="Onest, Arial" font-size="11" font-weight="700" fill="#C1FF05">отп мания</text>`;
    cells.forEach(([id, f, side]) => {
      const x = side ? 158 : 26, y = 36 + (2 - f) * 36;
      const on = v.includes(id);
      s += `<rect x="${x}" y="${y}" width="116" height="30" rx="3" fill="${on ? '#C1FF05' : '#F3F4F6'}"/>`;
      if (on) s += `<circle cx="${x + 104}" cy="${y + 10}" r="5" fill="#222"/><path d="M${x + 101.5} ${y + 10} l1.8 1.8 l3.2 -3.4" stroke="#C1FF05" stroke-width="1.6" fill="none"/>`;
    });
    s += `<rect x="144" y="36" width="12" height="102" fill="#4A4A4F"/></svg>`;
    return s;
  }

  const sec = {
    // Руководителю сразу видно, что ждёт его решения, и куда идти
    mgr() {
      const s = S();
      const pend = s.mgr.reviews.length;
      const quiet = D.team.filter((p) => { const r = OM.store.teamRec(p); return r == null || r > 30; }).length;
      const tier = OM.store.tier();
      return `<div class="mgr-banner mt-20" data-sec="mgr">
        <span class="way-n" style="width:44px;height:44px;flex:none">${OM.icon('chart', 20)}</span>
        <div class="grow" style="min-width:200px"><b style="font-weight:500;font-size:17px">Вы руководитель команды</b><div class="small muted">Отмечайте вклад вовремя — бонус растёт до 3% от выданных РуКоинов</div></div>
        <div class="mgr-stats">
          <div><b>${pend}</b><span class="small muted">${OM.plural(pend, ['номинация ждёт', 'номинации ждут', 'номинаций ждут'])}</span></div>
          <div><b>${quiet}</b><span class="small muted">без признания 30+ дней</span></div>
          <div><b>${tier.level}%</b><span class="small muted">ваш бонус сейчас</span></div>
        </div>
        <a class="btn btn-primary" href="#/team">Кабинет команды ${OM.icon('arrow', 16)}</a>
      </div>`;
    },

    hero() {
      const me = OM.person('me');
      const s = S();
      const ach = OM.achOf('me').length;
      return `<div class="card hero-profile" data-sec="hero">
        <a class="hero-look" href="#/wardrobe" aria-label="Изменить образ">
          <div class="tg-bg">${OM.avatar.backdrop(me.prof.backdrop, me.prof.pattern, { w: 260, h: 340, cy: 150, r0: 70 })}</div>
          <div class="hero-av">${OM.avatar.svg(me.av, { view: 'full' })}</div>
          ${me.av.pet && me.av.pet !== 'none' ? `<div class="hero-pet">${OM.avatar.pet(me.av.pet, me.av.petColor)}</div>` : ''}
          ${me.prof.emoji ? `<span class="hero-emoji">${me.prof.emoji}</span>` : ''}
          <span class="hero-edit">${OM.icon('edit', 14)} Образ</span>
        </a>
        <div class="hero-info">
          <div>
            <div class="eyebrow">Мой профиль</div>
            <div class="h3 mt-8">${esc(me.name)}</div>
            <div class="muted small mt-4">${esc(me.role)} · ${esc(me.team)}</div>
          </div>
          <div class="stat-row">
            <div class="stat"><div class="stat-v">${OM.icon('flame', 22)}${s.streak.current}</div><div class="stat-l">${OM.plural(s.streak.current, ['день', 'дня', 'дней'])} стрик задач</div></div>
            <div class="stat"><div class="stat-v">${ach}</div><div class="stat-l">подтверждённых ${OM.plural(ach, ['достижение', 'достижения', 'достижений'])}</div></div>
            <div class="stat"><div class="stat-v">${OM.fmt(s.game.best)}</div><div class="stat-l">рекорд забега</div></div>
          </div>
          <div class="row-wrap">
            <a class="btn btn-primary" href="#/wardrobe">${OM.icon('hanger', 18)} Изменить образ</a>
            <a class="btn btn-secondary" href="#/profile/me">${OM.icon('eye', 18)} Как меня видят</a>
          </div>
        </div>
      </div>`;
    },

    balance() {
      const s = S();
      const pend = s.pending;
      return `<div class="card balance-card" data-sec="balance">
        <div class="card-head" style="margin:0"><div><div class="card-title">Мои бонусы</div><div class="card-sub">Личные остатки не сгорают</div></div><a class="link-arrow" href="#/bonuses">Подробнее ${OM.icon('arrow', 16)}</a></div>
        <div class="bal-split">
          <a class="stat clickable" href="#/shop"><div class="stat-v tnum">${OM.coin('coin', 26)}${OM.fmt(s.balance.coin)}</div><div class="stat-l">Коины · магазин и мерч</div></a>
          <a class="stat clickable" href="#/bonuses"><div class="stat-v tnum">${OM.coin('ru', 26)}${OM.fmt(s.balance.ru)}</div><div class="stat-l">РуКоины · привилегии</div></a>
        </div>
        ${pend.length ? pend.map((p) => {
          const from = p.from ? OM.person(p.from) : null;
          return `<div class="reward-call"><div class="reward-gift">${OM.icon('gift', 24)}</div><div class="grow"><b>+${OM.fmt(p.amount)} ${OM.curName(p.cur, p.amount)}</b><span>${p.kind === 'award' ? esc(p.tier) + ' · ' + esc(from.name) : esc(p.text)}</span></div><button class="btn btn-primary btn-sm" data-act="claim" data-id="${p.id}">Забрать</button></div>`;
        }).join('') : `<div class="try-note">${OM.icon('check', 18)}<span>Все награды получены. <a class="link" href="#/bonuses">Как получить ещё</a></span></div>`}
      </div>`;
    },

    gamehead() {
      return `<div class="runner-head" data-sec="gamehead">
        <div><div class="card-title">Забег с аватаром</div><div class="card-sub">Ваш образ и питомец бегут по офису — рекорд виден коллегам в профиле</div></div>
        <div class="row-wrap"><span class="badge">${OM.icon('star', 13)} Рекорд ${OM.fmt(S().game.best)}</span><span class="badge badge-gray">Без Коинов — только оформление</span></div>
      </div>`;
    },

    gamefoot() {
      const best = S().game.best;
      const next = D.items.filter((i) => i.src === 'game' && i.need > best).sort((a, b) => a.need - b.need)[0];
      const prev = D.items.filter((i) => i.src === 'game' && i.need <= best).sort((a, b) => b.need - a.need)[0];
      const floor = prev ? prev.need : 0;
      const rivals = D.team.filter((p) => !OM.isMe(p.id)).slice(0, 4).map((p) => ({ p, v: OM.gameBest(p.id) })).concat([{ p: OM.person('me'), v: best }]).sort((a, b) => b.v - a.v).slice(0, 3);
      return `<div class="runner-foot" data-sec="gamefoot">
        <div class="grow" style="min-width:220px">${next
          ? `<div class="bar-label"><span>Дальше: ${esc(next.name)}</span><span class="muted tnum">${OM.fmt(best)} / ${OM.fmt(next.need)}</span></div><div class="bar"><i style="width:${Math.min(100, ((best - floor) / (next.need - floor)) * 100)}%"></i></div>`
          : `<div class="bar-label"><span>Все награды забега открыты</span></div><div class="bar"><i style="width:100%"></i></div>`}</div>
        <div class="row" style="gap:14px">${rivals.map((r, i) => `<div class="row" style="gap:8px">${OM.ava(r.p, 32)}<div class="small"><b style="font-weight:500">${i + 1}. ${esc(r.p.id === 'me' ? 'Вы' : OM.firstName(r.p))}</b><div class="muted tnum">${OM.fmt(r.v)}</div></div></div>`).join('')}</div>
      </div>`;
    },

    streak() {
      const s = S();
      const base = s.streak.base;
      let days = '';
      for (let i = 0; i < 13; i++) days += `<i class="${13 - i <= base ? 'on' : 'off'}"></i>`;
      days += `<i class="today ${s.streak.today ? 'on' : ''}" title="Сегодня"></i>`;
      const fox = OM.item('pet', 'fox');
      return `<div class="card" data-sec="streak">
        <div class="card-head"><div><div class="card-title">Стрик задач</div><div class="card-sub">Рабочие дни подряд с закрытой задачей в трекере</div></div></div>
        <div class="streak-num">${OM.flameSvg(s.streak.today)}<span class="v">${s.streak.current}</span><span class="muted">${OM.plural(s.streak.current, ['день', 'дня', 'дней'])}</span></div>
        <div class="days">${days}</div>
        <div class="small muted mt-8">${s.streak.today ? 'Сегодня засчитано — так держать' : 'Закройте задачу сегодня, чтобы продолжить стрик'}</div>
        <div class="col mt-16" style="gap:6px">${OM.account.tasks.map((t) => `<button class="task ${s.tasksDone.includes(t.id) ? 'done' : ''}" data-task="${t.id}"><span class="tick">${s.tasksDone.includes(t.id) ? OM.icon('check', 14, 2.6) : ''}</span><span class="grow"><span class="t">${esc(t.text)}</span><span class="small muted" style="display:block">${esc(t.tag)}</span></span></button>`).join('')}</div>
        <div class="small muted mt-12">Выходные и отпуск не прерывают стрик · ${s.streak.best >= fox.need ? 'питомец «Лис» открыт' : `${fox.need} дней → питомец «Лис»`}</div>
      </div>`;
    },

    pet() {
      const s = S();
      const av = s.av;
      if (!av.pet || av.pet === 'none') {
        return `<div class="card pet-card" data-sec="pet"><div class="card-title">Питомец</div><p class="muted mt-8">Он будет бегать за аватаром, радоваться закрытым задачам и мягко напоминать о главном.</p><a class="btn btn-primary mt-16" href="#/wardrobe" data-wtab="pet">${OM.icon('paw', 18)} Завести питомца</a></div>`;
      }
      const ph = petPhrases();
      const text = ph[phraseI % ph.length];
      return `<div class="card pet-card" data-sec="pet">
        <div class="card-head" style="margin-bottom:6px"><div><div class="card-title">${esc(s.petName)}</div><div class="card-sub">${PET_NAMES[av.pet] || 'питомец'} · напоминает о главном</div></div><a class="link-arrow" href="#/wardrobe" data-wtab="pet">Сменить ${OM.icon('arrow', 16)}</a></div>
        <div class="pet-stage" data-petclick role="button" tabindex="0" aria-label="Погладить питомца"><div class="pet-bubble">${esc(text)}</div><div class="pet-anim">${OM.avatar.pet(av.pet, av.petColor)}</div><span class="pet-hint">${OM.icon('paw', 13)} нажмите, чтобы погладить</span></div>
        <div class="bar-label mt-12"><span>Настроение</span><span class="tnum">${s.petMood}%</span></div><div class="bar"><i style="width:${s.petMood}%"></i></div>
        <div class="small muted mt-8">Растёт, когда вы закрываете задачи, благодарите коллег и гуляете по офису</div>
      </div>`;
    },

    path() {
      const s = S();
      const extras = D.items.filter((i) => i.src !== 'base');
      const have = extras.filter((i) => OM.store.itemState(i).owned).length;
      const month = s.thanks.filter((t) => new Date(t.t).getMonth() === new Date().getMonth()).length;
      const votes = Object.values(s.votes).filter(Boolean).length;
      const row = (label, v, max, href) => `<a class="path-item" href="${href}" style="display:block"><div class="bar-label"><span>${label} ${OM.icon('arrow', 13)}</span><span class="muted tnum">${v} / ${max}</span></div><div class="bar"><i style="width:${Math.min(100, (v / max) * 100)}%"></i></div></a>`;
      return `<div class="card" data-sec="path">
        <div class="card-head"><div><div class="card-title">Мой путь</div><div class="card-sub">Прогресс без рейтингов популярности</div></div></div>
        ${row('Маршрут ОТП Офиса', s.visited.length, 6, '#/office')}
        ${row('Коллекция гардероба', have, extras.length, '#/wardrobe')}
        ${row('Отметить коллег в этом месяце', Math.min(3, month), 3, '#/colleagues')}
        ${row('Голоса в «Выборе коллег»', votes, 3, '#/vote')}
      </div>`;
    },

    office() {
      const n = S().visited.length;
      return `<div class="card office-teaser" data-sec="office">
        <div class="card-head" style="margin:0"><div><div class="card-title">ОТП Офис</div><div class="card-sub">2D-карта банка: коллеги, зоны и награды</div></div></div>
        ${miniOffice()}
        <div class="row space"><span class="route-dots">${D.rooms.map((r) => `<i class="${S().visited.includes(r.id) ? 'on' : ''}"></i>`).join('')}</span><span class="small muted">${n} из 6 зон</span></div>
        <a class="btn btn-dark" href="#/office">${OM.icon('office', 18)} Войти в офис</a>
      </div>`;
    },

    feed() {
      const mine = S().thanks.slice(0, 3).map((t) => ({ from: 'me', to: t.to, cat: t.cat, what: t.what, help: t.help, t: t.t }));
      const items = mine.concat(D.feed.map((f) => Object.assign({ t: Date.now() - f.ago * 864e5 }, f))).slice(0, 6);
      return `<div class="card" data-sec="feed">
        <div class="card-head"><div><div class="card-title">Лента признания</div><div class="card-sub">Публичные благодарности — с конкретным действием и пользой</div></div><button class="btn btn-primary btn-sm" data-act="thank">${OM.icon('heart', 16)} Поблагодарить</button></div>
        <div>${items.map((f) => {
          const a = OM.person(f.from), b = OM.person(f.to);
          return `<div class="feed-item">${OM.ava(a, 44)}<div class="grow">
            <div class="feed-text"><a href="#/profile/${a.id}"><b>${esc(a.id === 'me' ? 'Вы' : a.name)}</b></a> → <a href="#/profile/${b.id}"><b>${esc(b.id === 'me' ? 'вам' : b.name)}</b></a></div>
            <div class="feed-quote">«${esc(f.what)}»${f.help ? ` — <span class="muted">${esc(f.help)}</span>` : ''}</div>
            <div class="feed-meta">${OM.catBadge(f.cat)}<span>${OM.when(f.t)}</span>${b.id !== 'me' && a.id !== 'me' ? `<button class="link" data-act="thank" data-to="${b.id}" style="font-size:13px">Тоже поблагодарить</button>` : ''}</div>
          </div></div>`;
        }).join('')}</div>
      </div>`;
    },
  };

  OM.views.home = {
    title: 'Главная',
    render() {
      const s = S();
      return `<div class="container">
        <div class="hello">
          <div><h1 class="h1">${greeting()}, ${esc(s.name.split(' ')[0])}</h1><p class="lead mt-8">Вклад замечен. Награда предсказуема.</p></div>
          <div class="quick">
            <button class="btn btn-primary" data-act="thank" title="Бесплатно: коллега сразу увидит, за что вы благодарны">${OM.icon('heart', 18)} Поблагодарить</button>
            <button class="btn btn-secondary" data-act="nominate" title="Предложить вклад коллеги на «Выбор коллег» и награду руководителя">${OM.icon('vote', 18)} Номинировать вклад</button>
            <a class="btn btn-secondary" href="#/office">${OM.icon('office', 18)} В офис</a>
          </div>
        </div>
        <div class="hero-grid">${sec.hero()}${sec.balance()}</div>
        ${OM.account.canManage ? sec.mgr() : ''}
        <div class="grid g-main mt-20">
          <div class="card runner-card">${sec.gamehead()}<div class="runner-wrap" tabindex="0" aria-label="Игра «Забег»: пробел — прыжок"><canvas></canvas><div class="runner-overlay"></div></div>${sec.gamefoot()}</div>
          ${sec.streak()}
        </div>
        <div class="grid g-3 mt-20">${sec.pet()}${sec.path()}${sec.office()}</div>
        <div class="mt-20">${sec.feed()}</div>
      </div>`;
    },
    mount(el) {
      const s = S();
      const runner = new OM.Runner(el.querySelector('.runner-wrap'), {
        av: s.av,
        pet: s.av.pet,
        petColor: s.av.petColor,
        best: s.game.best,
        onOver(score) {
          const res = OM.store.gameOver(score);
          if (res.record) OM.fx.confetti({ n: 110 });
          return res;
        },
      });
      const onClick = (e) => {
        const t = e.target.closest('[data-task]');
        if (t) {
          const r = OM.store.toggleTask(t.dataset.task);
          if (r.up) { OM.toast(`Стрик продолжается: ${S().streak.current} ${OM.plural(S().streak.current, ['день', 'дня', 'дней'])} подряд`, { icon: 'flame' }); }
          return;
        }
        const pc = e.target.closest('[data-petclick]');
        if (pc) {
          phraseI++;
          OM.store.petPet();
          const card = el.querySelector('[data-sec="pet"]');
          card.outerHTML = sec.pet();
          const anim = el.querySelector('[data-sec="pet"] .pet-anim');
          if (anim) anim.classList.add('hop');
        }
        const wt = e.target.closest('[data-wtab]');
        if (wt) OM.wardrobeTab = wt.dataset.wtab;
      };
      el.addEventListener('click', onClick);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-petclick]')) e.target.click(); });
      return () => runner.destroy();
    },
    update(el) {
      ['hero', 'balance', 'mgr', 'gamehead', 'gamefoot', 'streak', 'pet', 'path', 'office', 'feed'].forEach((k) => {
        const node = el.querySelector(`[data-sec="${k}"]`);
        if (node) node.outerHTML = sec[k]();
      });
    },
  };
})();
