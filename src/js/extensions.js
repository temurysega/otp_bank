/* Сквозные действия программы. Все операции используют общий журнал демо. */
(function () {
  'use strict';
  const OM = window.OM, D = OM.DATA, A = OM.actions, esc = OM.esc;
  const field = (label, name, attrs = '', value = '') => `<label class="field mt-16"><span class="field-label">${label}</span><input class="input" name="${name}" ${attrs} value="${esc(value)}"></label>`;
  const note = (label = 'Сообщение', name = 'note', required = false) => `<label class="field mt-16"><span class="field-label">${label}</span><textarea class="input" name="${name}" rows="3" maxlength="1000" ${required ? 'required minlength="6"' : ''}></textarea></label>`;
  const people = (selected) => `<label class="field mt-16"><span class="field-label">Коллега</span><select class="input" name="to" required><option value="">Выберите коллегу</option>${OM.everyone().filter(p => p.id !== 'me').map(p => `<option value="${p.id}" ${selected === p.id ? 'selected' : ''}>${esc(p.name)} · ${esc(p.role)}</option>`).join('')}</select></label>`;
  function form(title, body, submit, label = 'Отправить') {
    OM.modal.open({ size: 'wide', label: title,
      html: `<div class="modal-title">${esc(title)}</div><form data-flow>${body}<p class="small mt-12" role="alert" data-error style="color:#B3261E" hidden></p><div class="modal-foot"><button class="btn btn-primary btn-lg" type="submit">${esc(label)}</button><button type="button" class="btn btn-secondary" data-close>Отмена</button></div></form>`,
      onMount(el, entry) {
        el.querySelector('form').addEventListener('submit', e => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.target));
          const result = submit(data);
          if (result === true || (result && result.ok)) { OM.modal.close(entry); OM.toast(result.message || 'Готово', { icon: 'check' }); }
          else { const err = el.querySelector('[data-error]'); err.hidden = false; err.textContent = typeof result === 'string' ? result : result && result.reason || 'Проверьте поля, доступный баланс и ограничения'; }
        });
      }
    });
  }
  A.transfer = (ds = {}) => form('Поделиться Коинами', `<p class="modal-sub">Подарок из вашего баланса. Доступно ${OM.fmt(OM.state.balance.coin)} Коинов, остаток лимита на месяц — ${OM.fmt(OM.store.giftLeft())}.</p>${people(ds.to)}${field('Коины', 'amount', 'type="number" min="1" step="1" required', '100')}${note()}`, d => OM.store.transfer(d.to, +d.amount, d.note) ? { ok: true, message: 'Подарок отправлен. Коллега заберёт его в бонусах' } : 'Недостаточно Коинов или превышен лимит переводов');
  A.setWish = (ds) => {
    const result = OM.store.setWish(ds.id);
    OM.toast(result === false ? 'Сначала используйте уже собранные Коины' : 'Желание видно в вашем профиле', { icon: 'gift' });
  };
  A.chipWish = (ds) => {
    const w = OM.wishOf(ds.owner); if (!w) return;
    form('Скинуться на желание', `<p class="modal-sub">${esc(w.kitObj.name)} · ${esc(OM.person(ds.owner).name)}. Собрано ${OM.fmt(w.got)} из ${OM.fmt(w.kitObj.price)} Коинов. Взнос закрепляется за этим подарком.</p>${field('Ваш взнос', 'amount', 'type="number" min="1" step="1" required', '100')}${note()}`, d => OM.store.chip(ds.owner, +d.amount, d.note) ? { ok: true, message: 'Взнос добавлен в вишлист' } : 'Проверьте баланс, лимит перевода и оставшуюся сумму желания');
  };
  A.card = A.signCard = (ds) => {
    const owner = ds.owner || OM.meId, c = OM.cardOf(owner); if (!c) return;
    const body = `<p class="modal-sub">${esc(c.title)}${c.gift ? ' · ' + esc(c.gift) : ''}</p><div class="list mt-16">${c.signs.map(s => `<div class="list-item">${OM.ava(OM.person(s.who), 36)}<div class="grow"><b>${esc(OM.person(s.who).name)}</b><div class="small muted">${esc(s.text)}</div></div>${s.coins ? OM.money(s.coins, 'coin', 18) : ''}</div>`).join('')}</div>`;
    if (OM.isMe(owner) || c.signs.some(s => s.who === OM.meId)) { OM.modal.open({ label: c.title, html: `<div class="modal-title">Открытка от команды</div>${body}<div class="modal-foot"><button class="btn btn-primary" data-close>Хорошо</button></div>` }); return; }
    form('Подписать открытку', body + note('Пожелание', 'note', true) + field('Коины в подарок · по желанию', 'amount', 'type="number" min="0" step="1" required', '0'), d => OM.store.signCard(owner, d.note, +d.amount) ? { ok: true, message: 'Ваша подпись добавлена в открытку' } : 'Подпись уже есть или сумма превышает доступный баланс / лимит');
  };
  A.peerBonus = (ds = {}) => form('Номинировать на peer-бонус', `<p class="modal-sub">1 000 Коинов из общего фонда. Раз в квартал; руководитель получателя подтверждает конкретный вклад. Взаимные номинации недоступны 6 месяцев.</p>${people(ds.to)}${note('Что сделал коллега и чем это помогло', 'note', true)}`, d => {
    if (d.note.trim().length < 12) return 'Опишите действие и пользу — не менее 12 символов';
    const reason = OM.store.peerCheck(d.to); if (reason) return reason;
    return OM.store.peer(d.to, d.note) ? { ok: true, message: 'Peer-бонус отправлен руководителю получателя' } : 'Не удалось отправить номинацию';
  });
  A.supportRequest = () => form('Поддержка мероприятия от ОТП', `<p class="modal-sub">Предложите совместную поездку или мероприятие. HR проверит бюджет и организацию за 5 рабочих дней. После одобрения сотрудники бронируют билеты за Коины: 1 ₽ стоимости = 10 Коинов. Накопленные Коины не сгорают.</p><label class="field mt-16"><span class="field-label">Формат</span><select class="input" name="type"><option value="event">Мероприятие</option><option value="trip">Поездка</option></select></label>${field('Название', 'title', 'required minlength="4" maxlength="120"')}${note('Польза для команды и план мероприятия', 'purpose', true)}<div class="grid g-2">${field('Город', 'city', 'required maxlength="80"')}${field('Дата', 'date', 'type="date" required')}</div><div class="grid g-2">${field('Стоимость на человека, ₽', 'costRub', 'type="number" min="1" max="50000" step="1" required')}${field('Количество мест', 'seats', 'type="number" min="1" max="100" step="1" required', '10')}</div>`, d => {
    const r = OM.store.requestEvent({ ...d, costRub: +d.costRub, seats: +d.seats });
    return r.ok ? { ok: true, message: 'Запрос отправлен HR. Статус — в магазине' } : r;
  });
  A.bookSupport = (ds) => {
    const event = OM.store.eventTickets().find(x => x.id === ds.id); if (!event) return;
    const price = event.price || event.costRub * 10;
    form('Забронировать билет', `<p class="modal-sub">${esc(event.title)} · ${esc(event.city)} · ${esc(event.date)}</p><div class="list mt-16"><div class="list-item"><span class="grow">Билет</span>${OM.money(price, 'coin', 22)}</div></div><p class="small muted mt-16">1 ₽ = 10 Коинов. ОТП организует мероприятие. Коины резервируются до выдачи билета; отмена до выдачи возвращает всю сумму.</p>`, () => OM.store.orderEvent(ds.id) ? { ok: true, message: 'Билет в ваших заказах' } : 'Недостаточно Коинов, мест или у вас уже есть билет', 'Забронировать');
  };
  A.community = (ds) => {
    const c = D.shop.communities.find(x => x.id === ds.id); if (!c) return;
    form('Поддержать сообщество', `<p class="modal-sub">${esc(c.name)}. Банк организует событие из бюджета мероприятий при достижении цели.</p>${field('Взнос в Коинах', 'amount', 'type="number" min="1" step="1" required', '100')}`, d => OM.store.community(ds.id, +d.amount) ? { ok: true, message: 'Взнос учтён в сборе сообщества' } : 'Проверьте баланс и оставшуюся сумму сбора');
  };
  A.bid = (ds) => {
    const l = OM.lot(ds.id); if (!l) return;
    form('Ставка на уникальный опыт', `<p class="modal-sub">${esc(l.name)}. Следующая ставка — ${OM.fmt(l.bid + l.step)} Коинов. Сумма будет в брони; если ставку перебьют, Коины вернутся.</p>`, () => {
      const r = OM.store.bid(ds.id); return r === 'ok' ? { ok: true, message: 'Ваша ставка принята' } : r === 'lead' ? 'Вы уже лидируете' : 'Недостаточно доступных Коинов';
    }, 'Сделать ставку');
  };
  A.settings = () => {
    const settings = [['quiet', 'Тихий режим'], ['noConfetti', 'Без конфетти'], ['noStreak', 'Скрыть серии'], ['vacation', 'Отпуск или больничный · заморозить серии']];
    form('Мой ритм', `<p class="modal-sub">Питомец сохраняет рост во время отсутствия. Отдых не уменьшает баланс.</p>${settings.map(([k,t]) => `<label class="check mt-16"><input type="checkbox" name="${k}" ${OM.state.prefs[k] ? 'checked' : ''}><span>${t}</span></label>`).join('')}`, d => { const patch = {}; settings.forEach(([k]) => patch[k] = d[k] === 'on'); OM.store.setPrefs(patch); return { ok: true, message: 'Настройки сохранены' }; }, 'Сохранить');
  };
  A.yearReview = A.myYear = () => {
    const y = OM.account.year;
    OM.modal.open({ size: 'wide', label: 'Мой год в ОТП', html: `<div class="eyebrow">Личные итоги · демо</div><div class="modal-title mt-8">Мой год в ОТП</div><p class="modal-sub">${esc(OM.state.name)}, вот ваш вклад</p><div class="grid g-3 mt-24"><div class="stat"><div class="stat-v">${y.thanksIn + OM.state.inbox.length}</div><div class="stat-l">благодарностей получено</div></div><div class="stat"><div class="stat-v">${y.helped}</div><div class="stat-l">коллегам помогли</div></div><div class="stat"><div class="stat-v">${esc(D.cats[y.value].name)}</div><div class="stat-l">ценность года</div></div></div><div class="story mt-20">${esc(y.rare)}</div><p class="small muted mt-16">Итоги видны только вам. Публикация возможна с вашего согласия.</p><div class="modal-foot"><button class="btn btn-primary" data-close>Хорошо</button></div>` });
  };
  A.completeTask = (ds) => {
    const task = OM.store.tasks().find(t => t.id === ds.id); if (!task) return;
    form('Подтвердить результат задачи', `<p class="modal-sub">${esc(task.title)}. Награда ${OM.fmt(task.amount)} РуКоинов закреплена по гайдбуку; начисление после проверки руководителем.</p>${note('Что сделано, эффект и ссылка на результат', 'evidence', true)}`, d => OM.store.completeTask(ds.id, d.evidence), 'На проверку');
  };
  A.giftSize = (ds) => {
    const order = OM.state.orders.find(o => o.id === ds.id && o.status === 'size'); if (!order) return;
    const kit = D.shop.kits.find(k => k.id === order.ref);
    const sizes = kit ? kit.sizes : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    form('Выберите размер подарка', `<p class="modal-sub">${esc(order.name)}. Комплект оплачен коллегой. Цифровой двойник появится в вашем гардеробе.</p><label class="field mt-20"><span class="field-label">Ваш размер</span><select class="input" name="size">${sizes.map(s => `<option>${esc(s)}</option>`).join('')}</select></label>`, d => OM.store.receiveGift(ds.id, d.size) ? { ok: true, message: 'Подарок получен, образ открыт в гардеробе' } : 'Не удалось получить подарок', 'Получить подарок');
  };
  A.tour = () => {
    const steps = [
      ['Егор · руководитель', 'egor', 'team', 'Откройте номинацию Тимура и наградите за FAQ. Сумму подскажет гайдбук; индекс учитывает признание, а не количество Коинов.'],
      ['Тимур · сотрудник', 'timur', 'bonuses', 'Заберите настоящую награду из предыдущего шага. Она сохранится после выхода и перезагрузки.'],
      ['Тимур · первые шаги', 'timur', 'home', 'Посмотрите открытку, отправьте задачу на проверку, поблагодарите наставника. В магазине можно предложить поездку за счёт ОТП.'],
      ['Анна · вклад месяца', 'anna', 'wardrobe', 'Примерьте одежду месяца, выберите титул и загляните в офис.'],
      ['Ева · HR', 'eva', 'admin', 'Проверьте запросы сотрудников, правила инициатив, метрики и экономику программы.'],
      ['Ирина · директор', 'irina', 'admin', 'Подтвердите награды куратору и руководителю по оценке в демонстрационной системе СОП.']
    ];
    OM.modal.open({ size: 'wide', label: 'Показать историю', html: `<div class="modal-title">Показать историю · 5 минут</div><p class="modal-sub">Шаги сохраняют действия между аккаунтами. Откройте эту историю снова, чтобы перейти дальше.</p><div class="list mt-20">${steps.map(([title,id,route,desc],i) => `<div class="list-item"><span class="way-n">${i+1}</span><div class="grow"><b>${title}</b><p class="small muted">${desc}</p></div><button class="btn btn-sm btn-secondary" data-tour-account="${id}" data-route="${route}">Открыть</button></div>`).join('')}</div>`, onMount(el, entry) { el.addEventListener('click', e => { const b = e.target.closest('[data-tour-account]'); if (!b) return; OM.modal.close(entry); OM.logout(); OM.login(b.dataset.tourAccount); OM.state.onboarded = true; OM.save(); const next = '#/' + b.dataset.route; if (location.hash === next) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = next; }); } });
  };
})();
