/* Главная кабинета: образ, бонусы, спасибо из рабочих инструментов, открытки и вишлист,
   ударный режим, питомец, путь, «Мой год» и лента признания. */
(function () {
  'use strict';
  const OM = window.OM;
  const D = OM.DATA;
  const esc = OM.esc;
  const S = () => OM.state;
  OM.views = OM.views || {};

  const SRC = { tracker: ['Трекер задач', 'check'], calendar: ['Календарь', 'calendar'], course: ['Академия', 'book'] };
  let phraseI = 0;

  function greeting() {
    const h = new Date().getHours();
    return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
  }

  // Питомец по модели Finch: подсказывает мягко и никогда не ругает
  function petPhrases() {
    const s = S();
    if (s.prefs.vacation) return ['Я путешествую, пока ты в отпуске ✈ Отдыхай!'];
    const out = [];
    if (s.pending.length) out.push('Тебя ждёт награда. Забрать — один клик 🎁');
    if (!s.streak.done && !s.prefs.noStreak) out.push('Кто помог тебе на этой неделе? Одно спасибо — и ударный режим продолжится');
    if (OM.account.tools.some((t) => !s.toolsDone.includes(t.id))) out.push('В рабочих инструментах есть повод сказать спасибо');
    if (s.stage === 'voting' && Object.values(s.votes).some((v) => !v)) out.push('«Выбор коллег» до 25-го. Поддержишь чей-то вклад?');
    out.push('Хочешь, посижу с тобой 25 минут, пока ты делаешь задачу?');
    out.push('Кажется, пора на перерыв ☕');
    return out;
  }

  function miniOffice() {
    const v = S().visited;
    const floors = 1 + Math.max(...D.rooms.map((r) => r.floor));
    const h = 44 + floors * 36;
    const cells = D.rooms.map((r) => [r.id, r.floor, r.side === 'r' ? 1 : 0]);
    let s = `<svg class="mini" viewBox="0 0 300 ${h}" aria-hidden="true"><rect width="300" height="${h}" fill="#fff"/><rect x="18" y="30" width="264" height="${h - 36}" rx="4" fill="#222"/><rect x="104" y="10" width="92" height="20" rx="10" fill="#222"/><text x="150" y="24" text-anchor="middle" font-family="Onest, Arial" font-size="11" font-weight="700" fill="#C1FF05">отп мания</text>`;
    cells.forEach(([id, f, side]) => {
      const x = side ? 158 : 26, y = 36 + (floors - 1 - f) * 36;
      const on = v.includes(id);
      s += `<rect x="${x}" y="${y}" width="116" height="30" rx="3" fill="${on ? '#C1FF05' : '#F3F4F6'}"/>`;
      if (on) s += `<circle cx="${x + 104}" cy="${y + 10}" r="5" fill="#222"/><path d="M${x + 101.5} ${y + 10} l1.8 1.8 l3.2 -3.4" stroke="#C1FF05" stroke-width="1.6" fill="none"/>`;
    });
    s += `<rect x="144" y="36" width="12" height="${floors * 36 - 6}" fill="#4A4A4F"/></svg>`;
    return s;
  }

  // Подпись источника награды — понятная человеку
  OM.rewardFrom = (p) => {
    const from = p.from ? OM.person(p.from) : null;
    if (p.kind === 'event') return `${esc(p.tier)} · Ваш праздник в ОТП`;
    return `${esc(p.tier)}${from ? ' · ' + esc(from.name) : ''}`;
  };

  const sec = {
    // Администратору — что ждёт решения и сколько свободно в бюджете
    adm() {
      const s = S();
      const A = D.admin;
      const b = A.budget;
      const sig = A.signals.filter((x) => !s.adm.signals[x.id]).length;
      const req = A.requests.filter((x) => !s.adm.requests[x.id]).length;
      return `<div class="mgr-banner mt-20" data-sec="adm">
        <span class="way-n" style="width:44px;height:44px;flex:none">${OM.icon('shield', 20)}</span>
        <b class="grow" style="font-weight:500;font-size:17px;min-width:160px">Программа</b>
        <div class="mgr-stats">
          <div><b>${sig}</b><span class="small muted">${OM.plural(sig, ['сигнал', 'сигнала', 'сигналов'])}</span></div>
          <div><b>${req}</b><span class="small muted">${OM.plural(req, ['запрос', 'запроса', 'запросов'])}</span></div>
          <div><b>${OM.num(b.total - b.paid - b.orders - b.reserve)} млн ₽</b><span class="small muted">свободно</span></div>
        </div>
        <a class="btn btn-primary" href="#/admin">Открыть ${OM.icon('arrow', 16)}</a>
      </div>`;
    },

    // Руководителю сразу видно индекс, кого давно не отмечали и что ждёт решения
    mgr() {
      const pend = OM.store.reviews().length + OM.store.peersToApprove().length;
      const quiet = D.team.filter((p) => { const r = OM.store.teamRec(p); return r == null || r > 30; }).length;
      const ix = OM.store.index();
      return `<div class="mgr-banner mt-20" data-sec="mgr">
        <span class="way-n" style="width:44px;height:44px;flex:none">${OM.icon('chart', 20)}</span>
        <b class="grow" style="font-weight:500;font-size:17px;min-width:160px">Ваша команда</b>
        <div class="mgr-stats">
          <div><b>${ix.value}</b><span class="small muted">индекс признания</span></div>
          <div><b>${quiet}</b><span class="small muted">без признания</span></div>
          <div><b>${pend}</b><span class="small muted">ждут решения</span></div>
        </div>
        <a class="btn btn-primary" href="#/team">Кабинет команды ${OM.icon('arrow', 16)}</a>
      </div>`;
    },

    hero() {
      const me = OM.person('me');
      const s = S();
      const ach = OM.achOf('me').length;
      const got = OM.thanksOf('me').length + s.inbox.filter((x) => x.vis !== 'public').length;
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
            <div class="h3">${esc(me.name)}</div>
            <div class="muted small mt-4">${esc(me.role)} · ${esc(me.team)}</div>
          </div>
          <div class="stat-row">
            <div class="stat"><div class="stat-v">${OM.icon('flame', 22)}${s.streak.weeks}</div><div class="stat-l">${OM.plural(s.streak.weeks, ['неделя', 'недели', 'недель'])} подряд</div></div>
            <div class="stat"><div class="stat-v">${got}</div><div class="stat-l">${OM.plural(got, ['спасибо', 'спасибо', 'спасибо'])} получено</div></div>
            <div class="stat"><div class="stat-v">${ach}</div><div class="stat-l">${OM.plural(ach, ['достижение', 'достижения', 'достижений'])}</div></div>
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
      const held = s.reserved.coin + s.reserved.ru;
      return `<div class="card balance-card" data-sec="balance">
        <div class="card-head" style="margin:0"><div class="card-title">Мои бонусы</div><a class="link-arrow" href="#/bonuses">Подробнее ${OM.icon('arrow', 16)}</a></div>
        <div class="bal-split">
          <a class="stat clickable" href="#/shop"><div class="stat-v tnum">${OM.coin('coin', 26)}${OM.fmt(s.balance.coin)}</div><div class="stat-l">Коины · магазин</div></a>
          <a class="stat clickable" href="#/bonuses"><div class="stat-v tnum">${OM.coin('ru', 26)}${OM.fmt(s.balance.ru)}</div><div class="stat-l">РуКоины · привилегии</div></a>
        </div>
        ${held ? `<div class="small muted">В брони ${OM.fmt(held)} — спишется при выдаче</div>` : ''}
        ${pend.length ? pend.slice(0, 3).map((p) => `<div class="reward-call"><div class="reward-gift">${OM.icon('gift', 24)}</div><div class="grow"><b>+${OM.fmt(p.amount)} ${OM.curName(p.cur, p.amount)}</b><span>${OM.rewardFrom(p)}</span></div><button class="btn btn-primary btn-sm" data-act="claim" data-id="${p.id}">Забрать</button></div>`).join('') : `<div class="try-note">${OM.icon('check', 18)}<span>Все награды получены</span></div>`}
      </div>`;
    },

    // Спасибо в моменте: событие в трекере, календаре или курсе → поблагодарить участников
    tools() {
      const s = S();
      const list = OM.account.tools.filter((t) => !s.toolsDone.includes(t.id));
      return `<div class="card" data-sec="tools">
        <div class="card-head"><div class="card-title">Поблагодарить в моменте</div></div>
        ${list.length ? `<div class="list">${list.map((t) => {
          const [src, ic] = SRC[t.src];
          const ppl = t.who.map((id) => OM.person(id));
          return `<div class="list-item"><span class="way-n" style="width:40px;height:40px;flex:none">${OM.icon(ic, 18)}</span>
            <div class="grow" style="min-width:0"><b style="font-weight:500">${esc(t.title)}</b><div class="small muted">${src} · ${ppl.map((p) => esc(OM.firstName(p))).join(', ')}</div></div>
            <button class="btn btn-sm btn-primary" data-act="thank" data-to="${t.who[0]}" data-what="${esc(t.what)}" data-tool="${t.id}">${OM.icon('heart', 15)} Спасибо</button></div>`;
        }).join('')}</div>` : `<div class="empty"><span class="emoji">💚</span>Все спасибо отправлены</div>`}
      </div>`;
    },

    tasks() {
      const tasks = OM.store.tasks().filter(t => t.who === OM.meId);
      const st = S().taskStreak;
      const labels = { open: 'К выполнению', review: 'На проверке', done: 'Завершено' };
      return `<div class="card mt-20" data-sec="tasks"><div class="card-head"><div><div class="card-title">Мои задачи и награды</div><p class="small muted mt-8">Сумма известна заранее. За задачи выше средней сложности награда закреплена автоматически.</p></div>${S().prefs.noStreak ? '' : `<span class="badge badge-violet">${OM.icon('flame', 15)} ${st.weeks} нед. закрытия задач</span>`}</div><div class="list">${tasks.map(t => `<div class="list-item"><span class="way-n">${OM.icon(t.category === 'social' ? 'heart' : 'check', 18)}</span><div class="grow"><b>${esc(t.title)}</b><div class="small muted">${t.category === 'social' ? 'Социальный вклад' : 'Профессиональный результат'} · ${labels[t.status]}${t.feedback && t.status === 'open' ? ' · ' + esc(t.feedback) : ''}</div></div><span>${t.amount ? OM.money(t.amount, 'ru', 18) : '<span class="small muted">Без Коинов</span>'}</span>${t.status === 'open' ? `<button class="btn btn-sm btn-primary" data-act="completeTask" data-id="${t.id}">Закрыть задачу</button>` : `<span class="badge badge-soft">${labels[t.status]}</span>`}</div>`).join('') || '<p class="small muted">Новые задачи появятся здесь</p>'}</div><p class="small muted mt-16">Три недели с подтверждёнными задачами открывают одежду «В ритме» и титул. Они доступны, пока серия держится; отпуск и больничный замораживают её. Коины остаются у вас.</p></div>`;
    },

    // Открытка от команды, вишлист и чужие праздники
    social() {
      const blocks = [];
      const mine = OM.cardOf('me');
      if (mine) {
        blocks.push(`<button class="social-row" data-act="card" data-owner="${OM.meId}">
          <span class="ava-stack">${mine.signs.slice(0, 4).map((x) => OM.ava(OM.person(x.who), 30, { title: false })).join('')}</span>
          <span class="grow"><b>${esc(mine.title)}</b><span class="small muted">${mine.signs.length} ${OM.plural(mine.signs.length, ['подпись', 'подписи', 'подписей'])} в открытке${mine.gift ? ' · ' + esc(mine.gift) : ''}</span></span>${OM.icon('arrow', 16)}</button>`);
      }
      const w = OM.wishOf('me');
      if (w) {
        blocks.push(`<a class="social-row" href="#/profile/me">
          <span class="way-n" style="width:40px;height:40px;flex:none">${OM.icon('gift', 18)}</span>
          <span class="grow"><b>Вишлист: ${esc(w.kitObj.name)}</b><span class="small muted">Коллеги скинулись ${OM.fmt(w.got)} из ${OM.fmt(w.kitObj.price)}</span>
          <span class="bar bar-thin mt-8" style="display:block"><i style="width:${Math.min(100, (w.got / w.kitObj.price) * 100)}%"></i></span></span></a>`);
      }
      const other = Object.keys(OM.shared().cards).find((k) => !OM.isMe(k) && !OM.cardOf(k).signs.some((x) => OM.isMe(x.who)));
      if (other) {
        const c = OM.cardOf(other);
        const p = OM.person(other);
        blocks.push(`<button class="social-row" data-act="card" data-owner="${other}">
          ${OM.ava(p, 40, { title: false })}<span class="grow"><b>${c.kind === 'first' ? `У ${esc(OM.firstName(p))}а первый день` : `${esc(OM.firstName(p))}: ${esc(c.title)}`}</b><span class="small muted">Подпишите открытку от команды</span></span>${OM.icon('edit', 16)}</button>`);
      }
      if (!blocks.length) return '<div data-sec="social" hidden></div>';
      return `<div class="card" data-sec="social"><div class="card-head"><div class="card-title">Команда рядом</div></div><div class="col" style="gap:8px">${blocks.slice(0, 3).join('')}</div></div>`;
    },

    gamehead() {
      return `<div class="runner-head" data-sec="gamehead">
        <div class="card-title">Перерыв: забег</div>
        <span class="badge">${OM.icon('star', 13)} Рекорд ${OM.fmt(S().game.best)}</span>
      </div>`;
    },

    gamefoot() {
      const best = S().game.best;
      const next = D.items.filter((i) => i.src === 'game' && i.need > best).sort((a, b) => a.need - b.need)[0];
      const prev = D.items.filter((i) => i.src === 'game' && i.need <= best).sort((a, b) => b.need - a.need)[0];
      const floor = prev ? prev.need : 0;
      return `<div class="runner-foot" data-sec="gamefoot">
        <div class="grow" style="min-width:220px">${next
          ? `<div class="bar-label"><span>Дальше: ${esc(next.name)}</span><span class="muted tnum">${OM.fmt(best)} / ${OM.fmt(next.need)}</span></div><div class="bar"><i style="width:${Math.min(100, ((best - floor) / (next.need - floor)) * 100)}%"></i></div>`
          : `<div class="bar-label"><span>Все награды забега открыты</span></div><div class="bar"><i style="width:100%"></i></div>`}</div>
      </div>`;
    },

    // Ударный режим по неделям: хотя бы одно спасибо за неделю, в отпуске — заморозка
    streak() {
      const s = S();
      if (s.prefs.noStreak) return '<div data-sec="streak" hidden></div>';
      const st = s.streak;
      let weeks = '';
      for (let i = 11; i >= 1; i--) weeks += `<i class="${i <= st.weeks - (st.done ? 1 : 0) ? 'on' : 'off'}"></i>`;
      weeks += `<i class="today ${st.done ? 'on' : ''}" title="Эта неделя"></i>`;
      const fox = OM.item('pet', 'fox');
      return `<div class="card" data-sec="streak">
        <div class="card-head"><div class="card-title">Ударный режим</div>${s.prefs.vacation ? `<span class="badge badge-blue">❄ В отпуске</span>` : ''}</div>
        <div class="streak-num">${OM.flameSvg(st.done)}<span class="v">${st.weeks}</span><span class="muted">${OM.plural(st.weeks, ['неделя', 'недели', 'недель'])} подряд</span></div>
        <div class="days">${weeks}</div>
        <div class="small muted mt-8">${st.done ? 'Эта неделя засчитана ✓' : s.prefs.vacation ? 'Вы в отпуске — режим заморожен' : 'Поблагодарите кого-нибудь на этой неделе'}</div>
        <div class="small muted mt-12">❄ Заморозка: ${st.freezes} · в отпуске — сама · ${st.best >= fox.need ? 'питомец «Лис» открыт' : `${fox.need} недель — питомец «Лис»`}</div>
      </div>`;
    },

    pet() {
      const s = S();
      const av = s.av;
      if (!av.pet || av.pet === 'none') {
        return `<div class="card pet-card" data-sec="pet"><div class="card-title">Питомец</div><p class="muted mt-8">Растёт от маленьких полезных дел и никогда не ругает.</p><a class="btn btn-primary mt-16" href="#/wardrobe" data-wtab="pet">${OM.icon('paw', 18)} Завести питомца</a></div>`;
      }
      const ph = petPhrases();
      const text = ph[phraseI % ph.length];
      const lvl = 1 + Math.floor(s.pet.growth / 10);
      const focus = s.pet.focusEnd > Date.now();
      return `<div class="card pet-card" data-sec="pet">
        <div class="card-head" style="margin-bottom:6px"><div class="card-title">${esc(s.petName)}</div><button class="icon-btn" data-act="settings" title="Настройки" aria-label="Настройки">${OM.icon('gear', 18)}</button></div>
        <div class="pet-stage ${s.prefs.vacation ? 'away' : ''}" data-petclick role="button" tabindex="0" aria-label="Погладить питомца">${s.prefs.quiet ? '' : `<div class="pet-bubble">${esc(text)}</div>`}<div class="pet-anim">${OM.avatar.pet(av.pet, av.petColor)}</div></div>
        ${focus
          ? `<div class="focus-on mt-12"><span class="tnum" data-focus>25:00</span><span class="small muted grow">сижу рядом, пока вы работаете</span><button class="btn btn-sm btn-secondary" data-focus-stop>Закончить</button></div>`
          : `<button class="btn btn-secondary btn-block mt-12" data-focus-start ${s.prefs.vacation ? 'disabled' : ''}>${OM.icon('clock', 17)} Посиди со мной 25 минут</button>`}
        <div class="bar-label mt-12"><span>Рост · уровень ${lvl}</span><span class="tnum muted">${s.pet.growth % 10} / 10</span></div><div class="bar"><i style="width:${(s.pet.growth % 10) * 10}%"></i></div>
      </div>`;
    },

    path() {
      const s = S();
      const extras = D.items.filter((i) => i.src !== 'base');
      const have = extras.filter((i) => OM.store.itemState(i).owned).length;
      const now = new Date();
      const month = s.thanks.filter((t) => { const d = new Date(t.t); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length;
      const votes = Object.values(s.votes).filter(Boolean).length;
      const row = (label, v, max, href) => `<a class="path-item" href="${href}" style="display:block"><div class="bar-label"><span>${label} ${OM.icon('arrow', 13)}</span><span class="muted tnum">${v} / ${max}</span></div><div class="bar"><i style="width:${Math.min(100, (v / max) * 100)}%"></i></div></a>`;
      return `<div class="card" data-sec="path">
        <div class="card-head"><div class="card-title">Мой путь</div></div>
        ${row('Маршрут по офису', s.visited.length, D.rooms.length, '#/office')}
        ${row('Гардероб', have, extras.length, '#/wardrobe')}
        ${row('Благодарности за месяц', Math.min(3, month), 3, '#/colleagues')}
        ${row('Голоса', votes, 3, '#/vote')}
      </div>`;
    },

    office() {
      const n = S().visited.length;
      return `<div class="card office-teaser" data-sec="office">
        <div class="card-head" style="margin:0"><div class="card-title">ОТП Офис</div></div>
        ${miniOffice()}
        <div class="row space"><span class="route-dots">${D.rooms.map((r) => `<i class="${S().visited.includes(r.id) ? 'on' : ''}"></i>`).join('')}</span><span class="small muted">${n} из ${D.rooms.length} зон</span></div>
        <a class="btn btn-dark" href="#/office">${OM.icon('office', 18)} Войти в офис</a>
      </div>`;
    },

    // «Мой год в ОТП» — итоги в духе Wrapped, открываются в декабре
    year() {
      const dec = new Date().getMonth() === 11;
      return `<button class="year-banner" data-act="myYear" data-sec="year">
        <span class="year-badge">${new Date().getFullYear()}</span>
        <span class="grow"><b>Мой год в ОТП</b><span class="small">${dec ? 'Ваши итоги готовы — откройте сторис' : 'Итоги откроются в декабре · посмотреть превью'}</span></span>${OM.icon('arrow', 18)}</button>`;
    },

    feed() {
      const items = OM.feed().slice(0, 6);
      return `<div class="card" data-sec="feed">
        <div class="card-head"><div class="card-title">Лента признания</div><button class="btn btn-primary btn-sm" data-act="thank">${OM.icon('heart', 16)} Поблагодарить</button></div>
        <div>${items.map((f) => {
          const a = OM.person(f.from), b = OM.person(f.to);
          return `<div class="feed-item">${OM.ava(a, 44)}<div class="grow">
            <div class="feed-text"><a href="#/profile/${a.id}"><b>${esc(a.id === 'me' ? 'Вы' : a.name)}</b></a> → <a href="#/profile/${b.id}"><b>${esc(b.id === 'me' ? 'вам' : b.name)}</b></a></div>
            <div class="feed-quote">«${esc(f.what)}»${f.help ? ` — <span class="muted">${esc(f.help)}</span>` : ''}</div>
            <div class="feed-meta">${OM.catBadge(f.cat)}<span>${OM.when(f.t)}</span>${f.via === 'chat' ? `<span class="via">${OM.icon('chat', 14)} рабочий чат</span>` : ''}${b.id !== 'me' && a.id !== 'me' ? `<button class="link" data-act="thank" data-to="${b.id}" style="font-size:13px">Тоже поблагодарить</button>` : ''}</div>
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
          <h1 class="h1">${greeting()}, ${esc(s.name.split(' ')[0])}</h1>
          <div class="quick">
            <button class="btn btn-primary" data-act="thank" title="Бесплатно: коллега сразу увидит, за что вы благодарны">${OM.icon('heart', 18)} Поблагодарить</button>
            <button class="btn btn-secondary" data-act="nominate" title="Предложить вклад коллеги на «Выбор коллег» и награду руководителя">${OM.icon('vote', 18)} Номинировать</button>
            <a class="btn btn-secondary" href="#/office">${OM.icon('office', 18)} В офис</a>
          </div>
        </div>
        <div class="hero-grid">${sec.hero()}${sec.balance()}</div>
        ${OM.account.canManage ? sec.mgr() : ''}
        ${OM.account.canAdmin ? sec.adm() : ''}
        <div class="grid g-2 mt-20 home-pair">${sec.tools()}${sec.social()}</div>
        ${sec.tasks()}
        <div class="grid g-main mt-20 home-pair">
          <div class="card runner-card">${sec.gamehead()}<div class="runner-wrap" tabindex="0" aria-label="Игра «Забег»: пробел — прыжок"><canvas></canvas><div class="runner-overlay"></div></div>${sec.gamefoot()}</div>
          ${sec.streak()}
        </div>
        <div class="grid g-3 mt-20">${sec.pet()}${sec.path()}${sec.office()}</div>
        <div class="mt-20">${sec.year()}</div>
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
      // Таймер «посиди со мной»: тихо тикает в карточке питомца
      const tick = setInterval(() => {
        const end = S().pet.focusEnd;
        const node = el.querySelector('[data-focus]');
        if (!end || !node) return;
        const left = Math.max(0, end - Date.now());
        node.textContent = `${String(Math.floor(left / 60e3)).padStart(2, '0')}:${String(Math.floor((left % 60e3) / 1e3)).padStart(2, '0')}`;
        if (!left) { OM.store.focus(false); OM.toast('25 минут вместе — питомец подрос', { icon: 'paw' }); }
      }, 1000);
      const onClick = (e) => {
        if (e.target.closest('[data-focus-start]')) { OM.store.focus(true); return; }
        if (e.target.closest('[data-focus-stop]')) { OM.store.focus(false); return; }
        const pc = e.target.closest('[data-petclick]');
        if (pc) {
          phraseI++;
          const card = el.querySelector('[data-sec="pet"]');
          card.outerHTML = sec.pet();
          const anim = el.querySelector('[data-sec="pet"] .pet-anim');
          if (anim && !S().prefs.quiet) anim.classList.add('hop');
        }
        const wt = e.target.closest('[data-wtab]');
        if (wt) OM.wardrobeTab = wt.dataset.wtab;
      };
      el.addEventListener('click', onClick);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-petclick]')) e.target.click(); });
      return () => { runner.destroy(); clearInterval(tick); };
    },
    update(el) {
      ['hero', 'balance', 'mgr', 'adm', 'tools', 'tasks', 'social', 'gamehead', 'gamefoot', 'streak', 'pet', 'path', 'office', 'year', 'feed'].forEach((k) => {
        const node = el.querySelector(`[data-sec="${k}"]`);
        if (node) node.outerHTML = sec[k]();
      });
    },
  };
})();
