/* Демо-данные ОТП Мании. Все люди, команды и достижения вымышлены. */
(function () {
  'use strict';
  const OM = (window.OM = window.OM || {});

  // Компактная запись аватара:
  // 'кожа причёска цвет_волос глаза рот щёки борода верх:цвет низ:цвет обувь:цвет шапка:цвет очки аксессуар:цвет питомец:цвет'
  const KEYS = ['skin', 'hair', 'hairColor', 'eyes', 'mouth', 'cheeks', 'facial', 'top', 'bottom', 'shoes', 'hat', 'glasses', 'extra', 'pet'];
  function mk(str) {
    const out = {};
    str.trim().split(/\s+/).forEach((tok, i) => {
      const key = KEYS[i];
      const [id, color] = tok.split(':');
      out[key] = id;
      if (color) out[key + 'Color'] = color;
    });
    return out;
  }

  const P = (id, name, g, role, team, city, av, prof, extra) =>
    Object.assign({ id, name, g, role, team, city, av: Object.assign({ body: g }, mk(av)), prof }, extra || {});

  const cats = {
    result: { id: 'result', name: 'Result', ru: 'Результат', color: '#5E9E00' },
    learning: { id: 'learning', name: 'Learning', ru: 'Развитие', color: '#62AEF2' },
    enjoyment: { id: 'enjoyment', name: 'Enjoyment', ru: 'Атмосфера', color: '#9763C2' },
  };

  const people = [
    P('egor', 'Егор Крылов', 'm', 'Руководитель продуктовой команды', 'HR-стрим', 'Москва',
      's2 short brown round smile none stubble hoodie:lime trousers:graphite sneakers:gray none none none cat:orange',
      { backdrop: 'lime', pattern: 'coins', emoji: '🔥', frame: 'flame' }, { skills: ['Продукт', 'HR-аналитика', 'Наставничество'] }),
    P('irina', 'Ирина Ковалёва', 'f', 'Директор HR-стрима', 'HR', 'Москва',
      's1 long dark lashes smile none none blazer:graphite trousers:graphite loafers:black none square none none',
      { backdrop: 'graphite', pattern: 'rings', emoji: '🎯', frame: 'lime' }, { skills: ['Стратегия', 'Аналитика', 'Команда'], room: 'team', x: 470 }),
    P('dmitry', 'Дмитрий Козлов', 'm', 'Data Scientist', 'Розничный бизнес', 'Москва',
      's3 short brown round calm none stubble shirt:sky jeans:denim sneakers:gray none square none none',
      { backdrop: 'sky', pattern: 'dots', emoji: '🧠', frame: 'learning' }, { skills: ['Python', 'ML', 'Витрины данных'], room: 'lab', x: 960 }),
    P('ildar', 'Ильдар Шарипов', 'm', 'iOS-разработчик', 'ОТП Онлайн', 'Казань',
      's3 side black happy grin none none hoodie:graphite joggers:graphite sneakers:lime none none headphones:lime none',
      { backdrop: 'graphite', pattern: 'sparks', emoji: '🚀', frame: 'none' }, { skills: ['iOS', 'Swift', 'Код-ревью'], room: 'academy', x: 430 }),
    P('olga', 'Ольга Петрова', 'f', 'HR бизнес-партнёр', 'Розничный бизнес', 'Москва',
      's1 long blonde lashes smile blush none blazer:navy trousers:graphite loafers:black none round none none',
      { backdrop: 'rose', pattern: 'hearts', emoji: '💚', frame: 'lime' }, { skills: ['Развитие', 'Адаптация', 'Оценка'], room: 'reception', x: 330 }),
    P('artem', 'Артём Новиков', 'm', 'Управляющий отделением', 'Сеть', 'Новосибирск',
      's2 short light round smile none beard shirt:white trousers:navy loafers:black none none tie:violet none',
      { backdrop: 'mint', pattern: 'coins', emoji: '🏆', frame: 'none' }, { skills: ['Сервис', 'Продажи', 'Команда'], room: 'team', x: 190 }),
    P('elena', 'Елена Васильева', 'f', 'Риск-аналитик', 'Риск-менеджмент', 'Москва',
      's1 bun ginger round calm freckles none turtleneck:graphite skirt:graphite boots:black none round none none',
      { backdrop: 'peach', pattern: 'dots', emoji: '☕', frame: 'none' }, { skills: ['Риски', 'Модели', 'SQL'], room: 'lab', x: 700 }),
    P('maxim', 'Максим Лебедев', 'm', 'Продакт-менеджер', 'Кредитные карты', 'Москва',
      's2 curly dark wink grin none none bomber jeans:black sneakers:lime cap:graphite none none dog:sand',
      { backdrop: 'lime', pattern: 'stars', emoji: '🎉', frame: 'none' }, { skills: ['Продукт', 'CJM', 'A/B-тесты'], room: 'wardrobe', x: 900 }),
    P('kamila', 'Камила Ахмедова', 'f', 'Продуктовый дизайнер', 'Digital', 'Москва',
      's3 ponytail violet big smile blush none otp-tee skirt:violet hightops:violet none none bag:graphite fox',
      { backdrop: 'violet', pattern: 'sparks', emoji: '🎨', frame: 'none' }, { skills: ['UX', 'Figma', 'Иллюстрация'], room: 'gallery', x: 1010 }),
    P('sergey', 'Сергей Фёдоров', 'm', 'Специалист по ИБ', 'Информационная безопасность', 'Санкт-Петербург',
      's1 buzz gray calm calm none mustache sweater:navy trousers:graphite boots:black none square none none',
      { backdrop: 'sky', pattern: 'rings', emoji: '🛡️', frame: 'none' }, { skills: ['Безопасность', 'Аудит', 'Обучение'], room: 'academy', x: 160 }),
    P('natalia', 'Наталья Морозова', 'f', 'Старший оператор', 'Контактный центр', 'Ростов-на-Дону',
      's2 curly brown happy smile blush none polo:violet jeans:denim sneakers:gray none none lanyard:lime none',
      { backdrop: 'violet', pattern: 'hearts', emoji: '🎧', frame: 'none' }, { skills: ['Сервис', 'Скрипты', 'Наставничество'], room: 'team', x: 300 }),
    P('pavel', 'Павел Соколов', 'm', 'DevOps-инженер', 'ИТ-инфраструктура', 'Казань',
      's4 short black round smile none stubble otp-hoodie jeans:black sneakers:gray beanie:lime none none bot',
      { backdrop: 'graphite', pattern: 'sparks', emoji: '⚡', frame: 'none' }, { skills: ['Kubernetes', 'CI/CD', 'Мониторинг'], room: 'lab', x: 830 }),
    P('vera', 'Вера Миронова', 'f', 'Методолог обучения', 'Академия ОТП', 'Москва',
      's1 long brown lashes smile blush none sweater:mint skirt:beige loafers:brown none round none owl',
      { backdrop: 'mint', pattern: 'leaves', emoji: '🌿', frame: 'learning' }, { skills: ['Обучение', 'Фасилитация', 'Менторство'], room: 'academy', x: 300 }),
    P('ruslan', 'Руслан Каримов', 'm', 'Менеджер отделения', 'Сеть', 'Уфа',
      's4 side black happy grin none beard polo:navy trousers:beige sneakers:gray none none none none',
      { backdrop: 'sand', pattern: 'coins', emoji: '👋', frame: 'none' }, { skills: ['Клиенты', 'Продажи', 'Ипотека'], room: 'reception', x: 470 }),
    P('eva', 'Ева Королёва', 'f', 'Специалист по вознаграждениям', 'HR · Вознаграждения и признание', 'Москва',
      's2 ponytail ginger round smile blush none blazer:violet trousers:graphite loafers:black none round none none',
      { backdrop: 'violet', pattern: 'hearts', emoji: '💜', frame: 'lime' }, { skills: ['Вознаграждения', 'Бюджет', 'Аналитика'] }),
  ];

  // Команда пользователя (виден в режиме руководителя). lastRec — дней с последнего признания от руководителя.
  const team = [
    P('aliya', 'Алия Нуриева', 'f', 'Аналитик', 'HR-стрим · продуктовая команда', 'Казань',
      's3 long black big smile blush none sweater:lilac jeans:denim sneakers:violet none none none none',
      { backdrop: 'violet', pattern: 'stars', emoji: '✨', frame: 'none' }, { skills: ['SQL', 'Python', 'Регионы'], lastRec: 3, qRu: 2500, room: 'team', x: 410 }),
    P('timur', 'Тимур Ибрагимов', 'm', 'Стажёр-аналитик', 'HR-стрим · продуктовая команда', 'Москва',
      's3 curly black big open none none tee:sky joggers:graphite sneakers:lime none none lanyard:lime none',
      { backdrop: 'sky', pattern: 'dots', emoji: '🌱', frame: 'none' }, { skills: ['SQL', 'Excel'], lastRec: null, qRu: 0, isNew: true }),
    P('ksenia', 'Ксения Белова', 'f', 'Старший аналитик', 'HR-стрим · продуктовая команда', 'Москва',
      's1 bob ginger round smirk freckles none shirt:white trousers:navy loafers:black none square none none',
      { backdrop: 'peach', pattern: 'leaves', emoji: '📈', frame: 'none' }, { skills: ['Витрины', 'Наставничество'], lastRec: 12, qRu: 1000 }),
    P('igor', 'Игорь Тарасов', 'm', 'BI-разработчик', 'HR-стрим · продуктовая команда', 'Москва',
      's2 buzz dark calm calm none beard tee:graphite jeans:black boots:black none none none none',
      { backdrop: 'graphite', pattern: 'rings', emoji: '🛠️', frame: 'none' }, { skills: ['Power BI', 'DAX'], lastRec: 41, qRu: 0 }),
    P('daria', 'Дарья Зайцева', 'f', 'Аналитик данных', 'HR-стрим · продуктовая команда', 'Москва',
      's2 bun brown happy grin blush none turtleneck:cream skirt:graphite boots:black none none scarf:red none',
      { backdrop: 'rose', pattern: 'hearts', emoji: '☕', frame: 'flame' }, { skills: ['Python', 'Статистика'], lastRec: 5, qRu: 2500 }),
    P('nikita', 'Никита Волков', 'm', 'Data Engineer', 'HR-стрим · продуктовая команда', 'Санкт-Петербург',
      's1 side brown round calm none stubble hoodie:sky joggers:graphite sneakers:gray none none headphones:graphite none',
      { backdrop: 'sky', pattern: 'sparks', emoji: '🎧', frame: 'none' }, { skills: ['Airflow', 'Spark'], lastRec: 34, qRu: 0 }),
    P('polina', 'Полина Кузнецова', 'f', 'Продуктовый аналитик', 'HR-стрим · продуктовая команда', 'Москва',
      's1 ponytail blonde round smile blush none polo:mint jeans:denim sneakers:white none none none cat:gray',
      { backdrop: 'mint', pattern: 'coins', emoji: '🧩', frame: 'none' }, { skills: ['A/B-тесты', 'Продукт'], lastRec: 18, qRu: 1000 }),
    P('roman', 'Роман Егоров', 'm', 'Аналитик', 'HR-стрим · продуктовая команда', 'Москва',
      's3 short black wink smile none none sweater:red trousers:graphite sneakers:gray none none none none',
      { backdrop: 'peach', pattern: 'stars', emoji: '🎲', frame: 'none' }, { skills: ['SQL', 'Отчётность'], lastRec: 52, qRu: 0 }),
    P('sofia', 'София Алексеева', 'f', 'Аналитик · Регионы', 'HR-стрим · продуктовая команда', 'Екатеринбург',
      's4 afro black big smile none none tee:violet jeans:denim sneakers:lime none round none none',
      { backdrop: 'violet', pattern: 'dots', emoji: '🗺️', frame: 'none' }, { skills: ['Регионы', 'Геоаналитика'], lastRec: 8, qRu: 1000 }),
    P('ilya', 'Илья Смирнов', 'm', 'Ведущий аналитик', 'HR-стрим · продуктовая команда', 'Москва',
      's2 short brown round smile none stubble shirt:sky trousers:beige loafers:brown none none tie:navy none',
      { backdrop: 'sand', pattern: 'rings', emoji: '🎯', frame: 'flame' }, { skills: ['Модели оттока', 'SQL'], lastRec: 2, qRu: 2500 }),
    P('marina', 'Марина Павлова', 'f', 'HR-аналитик', 'HR-стрим · продуктовая команда', 'Москва',
      's5 long black lashes calm none none blazer:violet trousers:graphite loafers:black none none none none',
      { backdrop: 'rose', pattern: 'leaves', emoji: '🌙', frame: 'none' }, { skills: ['Опросы', 'eNPS'], lastRec: 37, qRu: 0 }),
    P('anton', 'Антон Григорьев', 'm', 'Аналитик сети', 'HR-стрим · продуктовая команда', 'Самара',
      's2 short ginger round grin freckles none polo:white jeans:denim sneakers:gray cap:navy none none none',
      { backdrop: 'lime', pattern: 'coins', emoji: '⚽', frame: 'none' }, { skills: ['Сеть', 'Excel'], lastRec: 25, qRu: 1000 }),
    P('yulia', 'Юлия Романова', 'f', 'Исследователь опыта сотрудников', 'HR-стрим · продуктовая команда', 'Ростов-на-Дону',
      's2 bob pink round smile blush none tee:white skirt:lime sneakers:violet none round none none',
      { backdrop: 'rose', pattern: 'hearts', emoji: '💬', frame: 'none' }, { skills: ['UX-исследования', 'Опросы'], lastRec: 61, qRu: 0 }),
    P('anna', 'Анна Смирнова', 'f', 'Аналитик данных', 'HR-стрим · продуктовая команда', 'Москва',
      's2 bob black round smile blush none hoodie:lime trousers:graphite sneakers:white none none none none',
      { backdrop: 'lime', pattern: 'leaves', emoji: '📚', frame: 'choice' }, { skills: ['SQL', 'Хранилище данных', 'Обучение'], lastRec: 9, qRu: 2500, winner: true }),
    P('liliya', 'Лилия Хасанова', 'f', 'Аналитик · Регионы', 'HR-стрим · продуктовая команда', 'Уфа',
      's3 bun black round smile blush none shirt:mint trousers:graphite loafers:black none none none none',
      { backdrop: 'mint', pattern: 'stars', emoji: '🌸', frame: 'none' }, { skills: ['Регионы', 'Excel'], lastRec: 6, qRu: 1500 }),
  ];

  // Достижения и благодарности коллег для профилей
  const ach = {
    egor: [
      { id: 'a-eg-1', cat: 'result', title: 'Отчёт по найму собирается сам', what: 'Перевёл ручную сборку отчёта на автоматическую выгрузку из хранилища.', res: 'Команда экономит 3 часа в неделю', ago: 6, by: 'irina', parts: ['egor', 'ilya'] },
      { id: 'a-eg-2', cat: 'learning', title: '4 воркшопа по HR-аналитике для регионов', what: 'Собрал практикум на реальных данных и разобрал вопросы HR-партнёров из сети.', res: '22 человека делают выгрузки сами', ago: 41, by: 'olga', parts: ['egor'] },
      { id: 'a-eg-3', cat: 'enjoyment', title: 'Квиз-пятница для стрима', what: 'Придумал вопросы про продукты банка и собрал команды из разных отделов.', res: 'Пришли 34 человека из 4 команд', ago: 78, by: 'irina', parts: ['egor', 'polina'] },
    ],
    anna: [
      { id: 'a-anna-1', cat: 'learning', title: 'Гайд по данным для всего стрима', what: 'Заметила, что дашборд тянет данные из хранилища некорректно, разобралась, собрала гайд и провела обучение для команды.', res: 'По инструкции работает весь HR-стрим', ago: 9, by: 'egor', parts: ['anna'] },
      { id: 'a-anna-2', cat: 'result', title: 'Починила дашборд найма', what: 'Нашла ошибку в выгрузке из хранилища и переписала запрос.', res: 'Цифры по найму сходятся с отчётностью', ago: 30, by: 'egor', parts: ['anna', 'nikita'] },
    ],
    dmitry: [
      { id: 'a-dm-1', cat: 'result', title: 'Единая витрина оттока для трёх команд', what: 'Нашёл ошибку в витрине, подготовил инструкцию и обучил коллег.', res: 'Теперь три команды используют единый подход', ago: 12, by: 'irina', parts: ['dmitry', 'elena'] },
    ],
    ildar: [
      { id: 'a-il-1', cat: 'learning', title: 'Код-ревью-клуб для стажёров', what: 'Провёл 6 разборов кода в формате «ревью вслух» для новичков.', res: 'Время ревью у стажёров сократилось вдвое', ago: 15, by: 'olga', parts: ['ildar'] },
    ],
    artem: [
      { id: 'a-ar-1', cat: 'result', title: 'Очередь в отделении −30%', what: 'Перестроил график окон под пиковые часы и обучил смену.', res: 'Среднее ожидание — 6 минут вместо 9', ago: 20, by: 'ruslan', parts: ['artem'] },
    ],
    kamila: [
      { id: 'a-ka-1', cat: 'enjoyment', title: 'Стикерпак ОТП к Новому году', what: 'Нарисовала 24 стикера с героями банка для корпоративного чата.', res: 'Стикеры отправили больше 3 000 раз за неделю', ago: 18, by: 'maxim', parts: ['kamila'] },
    ],
    vera: [
      { id: 'a-ve-1', cat: 'learning', title: 'Курс по сложным звонкам', what: 'Собрала короткий курс с разбором реальных диалогов контактного центра.', res: 'Эскалаций после звонков стало на 12% меньше', ago: 22, by: 'olga', parts: ['vera', 'natalia'] },
    ],
    pavel: [
      { id: 'a-pa-1', cat: 'result', title: 'Ночной релиз без простоя', what: 'Подготовил миграцию стенда с откатом за 10 минут и провёл её ночью.', res: 'Клиенты не заметили обновления', ago: 11, by: 'irina', parts: ['pavel', 'ildar'] },
    ],
    aliya: [
      { id: 'a-al-1', cat: 'result', title: 'Автосверка выгрузок для регионов', what: 'Написала скрипт, который сверяет 40 выгрузок за 5 минут вместо 2 часов.', res: 'Регионы получают данные к 9 утра', ago: 10, by: 'egor', parts: ['aliya', 'ilya'] },
    ],
  };
  const thanks = {
    egor: [
      { from: 'aliya', cat: 'result', what: 'Помог собрать дашборд найма к дедлайну', help: 'Отчёт ушёл в регионы вовремя', ago: 1 },
      { from: 'dmitry', cat: 'learning', what: 'Объяснил, как устроена витрина найма', help: 'Сэкономил день на разборе', ago: 16 },
      { from: 'ksenia', cat: 'enjoyment', what: 'Квиз-пятница', help: 'Познакомились с ребятами из рисков', ago: 77 },
    ],
    anna: [
      { from: 'dmitry', cat: 'learning', what: 'Гайд по выгрузке из хранилища', help: 'Разобрались за день, а не за неделю', ago: 0.2 },
      { from: 'polina', cat: 'learning', what: 'Обучение по гайду для команды', help: 'Весь стрим считает данные одинаково', ago: 6 },
    ],
  };

  // Гардероб: внешность (всё бесплатно) и предметы
  const appearance = {
    body: [['m', 'Мужская'], ['f', 'Женская']],
    skin:[['s1', '#FDE4D3'], ['s2', '#F5C9A6'], ['s3', '#E0A77C'], ['s4', '#C2885C'], ['s5', '#97603C'], ['s6', '#68412A']],
    hair: [['short', 'Короткая'], ['side', 'Набок'], ['buzz', 'Ёжик'], ['curly', 'Кудри'], ['afro', 'Афро'], ['bob', 'Каре'], ['long', 'Длинные'], ['bun', 'Пучок'], ['ponytail', 'Хвост'], ['none', 'Без волос']],
    hairColor: [['black', 'Чёрный'], ['dark', 'Тёмный'], ['brown', 'Каштан'], ['light', 'Русый'], ['blonde', 'Блонд'], ['ginger', 'Рыжий'], ['gray', 'Седой'], ['violet', 'Фиолетовый'], ['lime', 'Лайм'], ['blue', 'Голубой'], ['pink', 'Розовый']],
    eyes: [['round', 'Обычные'], ['big', 'Большие'], ['happy', 'Улыбка'], ['wink', 'Подмигивание'], ['sleepy', 'Спокойные'], ['lashes', 'Ресницы']],
    mouth: [['smile', 'Улыбка'], ['grin', 'Смех'], ['open', 'Удивление'], ['calm', 'Спокойствие'], ['smirk', 'Ухмылка']],
    cheeks: [['none', 'Нет'], ['blush', 'Румянец'], ['freckles', 'Веснушки']],
    facial: [['none', 'Нет'], ['stubble', 'Щетина'], ['mustache', 'Усы'], ['beard', 'Борода']],
  };

  // src: base — бесплатно; digital — за Коины, только для аватара; kit — комплект с реальной вещью;
  // route — открывается прогулкой по офису; streak/game/event/ach — за участие, купить нельзя.
  const I = (id, slot, name, src, more) => Object.assign({ id, slot, name, src }, more || {});
  const items = [
    I('tee', 'top', 'Футболка', 'base', { colors: ['white', 'lime', 'violet', 'sky', 'graphite', 'coral', 'mint'] }),
    I('polo', 'top', 'Поло', 'base', { colors: ['navy', 'white', 'violet', 'mint', 'sand'] }),
    I('shirt', 'top', 'Рубашка', 'base', { colors: ['white', 'sky', 'cream', 'pink', 'mint'] }),
    I('hoodie', 'top', 'Худи', 'base', { colors: ['graphite', 'lime', 'violet', 'sky', 'sand', 'coral'] }),
    I('sweater', 'top', 'Свитер', 'base', { colors: ['cream', 'navy', 'olive', 'lilac', 'red'] }),
    I('turtleneck', 'top', 'Водолазка', 'base', { colors: ['graphite', 'cream', 'violet', 'sand'] }),
    I('blazer', 'top', 'Пиджак', 'base', { colors: ['navy', 'graphite', 'sand', 'violet'] }),
    I('bomber', 'top', 'Бомбер «Result»', 'digital', { price: 900 }),
    I('knit', 'top', 'Свитер «Learning»', 'digital', { price: 700 }),
    I('otp-tee', 'top', 'Футболка ОТП', 'kit', { kit: 'kit-tee' }),
    I('otp-hoodie', 'top', 'Худи ОТП', 'kit', { kit: 'kit-hoodie' }),
    I('streak-jacket', 'top', 'Куртка «В ритме»', 'taskStreak', { need: 3, colors: ['lime', 'violet'] }),
    I('month-jacket', 'top', 'Мантия «Вклад месяца»', 'monthAward', { colors: ['violet', 'lime'] }),

    I('jeans', 'bottom', 'Джинсы', 'base', { colors: ['denim', 'black', 'lightdenim'] }),
    I('trousers', 'bottom', 'Брюки', 'base', { colors: ['graphite', 'beige', 'navy', 'olive'] }),
    I('joggers', 'bottom', 'Джоггеры', 'base', { colors: ['graphite', 'lime', 'violet', 'gray'] }),
    I('shorts', 'bottom', 'Шорты', 'base', { colors: ['sand', 'denim', 'graphite'] }),
    I('skirt', 'bottom', 'Юбка', 'base', { colors: ['graphite', 'violet', 'beige', 'lime', 'navy'] }),
    I('cargo', 'bottom', 'Карго', 'digital', { price: 400, colors: ['olive', 'sand'] }),

    I('sneakers', 'shoes', 'Кеды', 'base', { colors: ['gray', 'lime', 'violet', 'graphite'] }),
    I('loafers', 'shoes', 'Лоферы', 'base', { colors: ['black', 'brown'] }),
    I('boots', 'shoes', 'Ботинки', 'base', { colors: ['black', 'brown', 'sand'] }),
    I('hightops', 'shoes', 'Высокие кеды', 'digital', { price: 500, colors: ['violet', 'lime', 'graphite'] }),
    I('runners', 'shoes', 'Кроссовки «Спринт»', 'game', { need: 500 }),

    I('none', 'hat', 'Без шапки', 'base'),
    I('cap', 'hat', 'Кепка', 'base', { colors: ['graphite', 'navy', 'white', 'violet'] }),
    I('beanie', 'hat', 'Шапка', 'base', { colors: ['lime', 'graphite', 'red', 'sky'] }),
    I('bucket', 'hat', 'Панама исследователя', 'routeAll'),
    I('party', 'hat', 'Праздничный колпак', 'event', { event: 'Награда за стаж' }),
    I('otp-cap', 'hat', 'Кепка ОТП', 'kit', { kit: 'kit-cap' }),

    I('none', 'glasses', 'Без очков', 'base'),
    I('square', 'glasses', 'Классические', 'base'),
    I('round', 'glasses', 'Круглые', 'route', { zone: 'academy' }),
    I('sun', 'glasses', 'Солнцезащитные', 'digital', { price: 300 }),

    I('none', 'extra', 'Без аксессуара', 'base'),
    I('tie', 'extra', 'Галстук', 'base', { colors: ['violet', 'navy', 'red', 'lime'] }),
    I('scarf', 'extra', 'Шарф', 'base', { colors: ['red', 'lime', 'sand', 'violet'] }),
    I('lanyard', 'extra', 'Бейдж ОТП', 'route', { zone: 'reception' }),
    I('headphones', 'extra', 'Наушники', 'digital', { price: 600, colors: ['lime', 'graphite', 'white'] }),
    I('bag', 'extra', 'Сумка через плечо', 'digital', { price: 400, colors: ['graphite', 'sand', 'violet'] }),
    I('medal', 'extra', 'Медаль «Выбор коллег»', 'ach', { ach: 'winner', how: 'Победа в «Выборе коллег»' }),

    I('none', 'pet', 'Без питомца', 'base'),
    I('cat', 'pet', 'Кот', 'base', { colors: ['orange', 'gray', 'black', 'cream'] }),
    I('dog', 'pet', 'Пёс', 'base', { colors: ['sand', 'brown', 'white'] }),
    I('fox', 'pet', 'Лис', 'streak', { need: 8 }),
    I('owl', 'pet', 'Сова «Learning»', 'ach', { ach: 'learning', how: 'Подтверждённое достижение Learning' }),
    I('hedgehog', 'pet', 'Ёжик', 'routeAll'),
    I('bot', 'pet', 'Робот', 'digital', { price: 800 }),

    I('lime', 'backdrop', 'Лайм', 'base'),
    I('violet', 'backdrop', 'Аметист', 'base'),
    I('sky', 'backdrop', 'Небо', 'base'),
    I('mint', 'backdrop', 'Мята', 'base'),
    I('peach', 'backdrop', 'Персик', 'base'),
    I('graphite', 'backdrop', 'Графит', 'base'),
    I('rose', 'backdrop', 'Роза', 'route', { zone: 'wardrobe' }),
    I('sand', 'backdrop', 'Песок', 'route', { zone: 'gallery' }),
    I('aurora', 'backdrop', 'Северное сияние', 'digital', { price: 500 }),

    I('none', 'pattern', 'Без узора', 'base'),
    I('dots', 'pattern', 'Точки', 'base'),
    I('coins', 'pattern', 'Коины', 'base'),
    I('leaves', 'pattern', 'Листья', 'base'),
    I('rings', 'pattern', 'Кольца', 'base'),
    I('hearts', 'pattern', 'Сердечки', 'route', { zone: 'team' }),
    I('sparks', 'pattern', 'Искры', 'route', { zone: 'lab' }),
    I('stars', 'pattern', 'Звёзды', 'game', { need: 1000 }),

    I('none', 'frame', 'Без рамки', 'base'),
    I('lime', 'frame', 'Лаймовая', 'base'),
    I('flame', 'frame', 'Огонёк', 'streak', { need: 4 }),
    I('learning', 'frame', 'Learning', 'ach', { ach: 'learning', how: 'Подтверждённое достижение Learning' }),
    I('route', 'frame', 'Исследователь', 'routeAll'),
    I('choice', 'frame', '«Выбор коллег»', 'ach', { ach: 'winner', how: 'Победа в «Выборе коллег»' }),
  ];

  const emojis = ['🔥', '☕', '🚀', '🎯', '🌿', '💡', '📚', '🎧', '🏆', '⭐', '🐾', '🧠', '🎉', '💚', '🌙', '⚡', '🎨', '📈', '🌱', '✨'];

  const rooms = [
    { id: 'reception', name: 'Ресепшен', floor: 0, side: 'l', icon: 'door', desc: 'Правила за минуту, интересы и публичность признания' },
    { id: 'wardrobe', name: 'Гардероб и магазин', floor: 0, side: 'r', icon: 'hanger', desc: 'Примерочная, цифровые вещи и комплекты с мерчем' },
    { id: 'team', name: 'Комната команды', floor: 1, side: 'l', icon: 'heart', desc: 'Благодарности команды и истории проектов' },
    { id: 'gallery', name: 'Галерея достижений', floor: 1, side: 'r', icon: 'trophy', desc: 'Подтверждённые достижения и «Выбор коллег»' },
    { id: 'academy', name: 'Академия', floor: 2, side: 'l', icon: 'book', desc: 'Наставники, инструкции и обмен опытом' },
    { id: 'lab', name: 'Лаборатория идей', floor: 2, side: 'r', icon: 'bulb', desc: 'Предложить улучшение и следить за статусом' },
  ];

  const stories = {
    team: { title: 'История команды', text: 'Новосибирск перестроил окна под пиковые часы — ожидание с 9 до 6 минут.' },
    gallery: { title: 'Вклад, который видно', text: 'Анна собрала гайд по данным — по нему работает весь стрим.' },
    academy: { title: 'Ревью вслух', text: 'Ильдар разбирает код стажёров вслух — ревью стало вдвое быстрее.' },
    lab: { title: 'От идеи до кнопки', text: 'Кнопку «Спасибо» в рабочем чате внедрили за 6 недель.' },
  };

  const ideas = [
    { title: 'Кнопка «Спасибо» в рабочем чате', author: 'ildar', status: 'done', note: 'Внедрено · 6 недель от идеи' },
    { title: 'Гайд по данным для новичков', author: 'anna', status: 'work', note: 'Пилот в трёх командах' },
    { title: 'Подсказка руководителю: кого давно не отмечали', author: 'olga', status: 'review', note: 'Рассмотрят до 5 ноября' },
    { title: 'Голосование за дизайн новой коллекции мерча', author: 'kamila', status: 'review', note: 'Сбор голосов в Галерее' },
  ];

  const mentors = [
    { who: 'vera', topic: 'Как вести обучение для взрослых', slots: 3 },
    { who: 'ildar', topic: 'Код-ревью без боли', slots: 1 },
    { who: 'sergey', topic: 'Фишинг: как не попасться', slots: 5 },
    { who: 'dmitry', topic: 'Python для аналитиков', slots: 2 },
  ];

  const shop = {
    window: { name: 'Ноябрьское окно', capacity: '2,25 млн ₽', used: 0.62, closes: '30 ноября' },
    kits: [
      { id: 'kit-cap', name: 'Кепка + образ', price: 2500, limit: 30, left: 18, twin: 'otp-cap', slot: 'hat', sizes: ['One size'], desc: 'Лаймовая кепка с вышивкой «отп» и её цифровой двойник' },
      { id: 'kit-tee', name: 'Футболка + образ', price: 5000, limit: 30, left: 11, twin: 'otp-tee', slot: 'top', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], desc: 'Хлопковая футболка лаймового цвета и её цифровой двойник' },
      { id: 'kit-hoodie', name: 'Худи + образ', price: 15000, limit: 10, left: 4, twin: 'otp-hoodie', slot: 'top', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], desc: 'Тёплое графитовое худи с лаймовым принтом и его цифровой двойник' },
    ],
    // Сертификаты из кейса; лимиты держат ёмкость окна
    certs: [
      { id: 'c-apple', name: 'Золотое яблоко', nominal: 1000, price: 5000, color: '#FFF1DC', ink: '#B26A00' },
      { id: 'c-magnit', name: 'Магнит', nominal: 1000, price: 5000, color: '#FDE8E8', ink: '#C62828' },
      { id: 'c-deli', name: 'Делимобиль', nominal: 1000, price: 5000, color: '#E3F2FC', ink: '#2F6FAF' },
      { id: 'c-otp', name: 'OTP Store', nominal: 2000, price: 10000, color: '#EEFFBF', ink: '#3F6B00' },
    ],
    certLimit: 3,
    privileges: [
      { id: 'pv-remote', name: 'Удалённый день', price: 1500, note: 'По согласованию графика с руководителем' },
      { id: 'pv-early', name: 'Уйти на 2 часа раньше', price: 1000, note: 'В пределах лимита часов подразделения' },
      { id: 'pv-dayoff', name: 'Дополнительный выходной', price: 5000, note: 'Не больше 2 дней в год' },
    ],
    experiences: [
      { id: 'ex-expert', name: 'Встреча с экспертом банка', price: 2000, note: 'Добровольно, 45 минут, тема на ваш выбор' },
      { id: 'ex-lunch', name: 'Обед с командой другого направления', price: 3000, note: 'Знакомство с коллегами и их задачами' },
      { id: 'ex-family', name: 'Место на family day', price: 1500, note: 'Мероприятие уже оплачено — коины его не дорожают' },
    ],
    // Аукцион уникального опыта: тратит коины без денег из бюджета наград
    auction: [
      { id: 'au-cube', name: 'Кубик Рубика ОТП', note: 'Лимитированный, в цветах офисов CareTech', bid: 4200, step: 300, hours: 30, best: true },
      { id: 'au-park', name: 'Парковка у офиса на месяц', bid: 6500, step: 500, hours: 20 },
      { id: 'au-strat', name: 'Место на стратсессии', bid: 9000, step: 500, hours: 52 },
      { id: 'au-lunch', name: 'Обед с членом правления', bid: 12000, step: 1000, hours: 75 },
      { id: 'au-room', name: 'Назвать переговорку', bid: 5000, step: 500, hours: 44 },
      { id: 'au-brand', name: 'Сняться в бренд-кампании', bid: 8000, step: 500, hours: 96 },
    ],
    // Сообщества собирают коины на цель — банк оплачивает её из бюджета мероприятий
    communities: [
      { id: 'cm-run', name: 'Беговой клуб', what: 'Форма клуба для полумарафона', goal: 60000, got: 41200, who: 'daria' },
      { id: 'cm-ai', name: 'Клуб ИИ', what: 'Митап с экспертами SpeechSense', goal: 40000, got: 12500, who: 'dmitry' },
      { id: 'cm-games', name: 'Настолки по пятницам', what: 'Турнир между командами', goal: 25000, got: 22300, who: 'maxim' },
    ],
  };

  const feed = [
    { from: 'dmitry', to: 'anna', cat: 'learning', what: 'Гайд по выгрузке из хранилища', help: 'Разобрались за день, а не за неделю', ago: 0.15, via: 'chat' },
    { from: 'aliya', to: 'egor', cat: 'result', what: 'Помог собрать дашборд найма к дедлайну', help: 'Отчёт ушёл в регионы вовремя', ago: 1, via: 'chat' },
    { from: 'ildar', to: 'pavel', cat: 'result', what: 'Поднял тестовый стенд ночью перед релизом', help: 'Релиз прошёл без простоя', ago: 1.4 },
    { from: 'kamila', to: 'maxim', cat: 'enjoyment', what: 'Настольные игры по пятницам', help: 'Команда выдохнула после квартала', ago: 2 },
    { from: 'natalia', to: 'vera', cat: 'learning', what: 'Курс по сложным звонкам', help: 'Эскалаций стало меньше', ago: 3 },
    { from: 'ksenia', to: 'timur', cat: 'learning', what: 'FAQ для стажёров по витринам', help: 'Новенькие стартуют на третий день', ago: 4, via: 'chat' },
  ];

  const finalists = {
    result: [
      { id: 'f1', who: 'dmitry', title: 'Единая витрина оттока для трёх команд', text: 'Нашёл ошибку в витрине, подготовил инструкцию и обучил коллег.', res: 'Три команды считают отток одинаково', parts: ['dmitry', 'elena'] },
      { id: 'f2', who: 'artem', title: 'Очередь в отделении −30%', text: 'Перестроил график окон под пиковые часы и обучил смену.', res: 'Ожидание — 6 минут вместо 9', parts: ['artem'] },
      { id: 'f3', who: 'aliya', title: 'Автосверка выгрузок для регионов', text: 'Написала скрипт, который сверяет 40 выгрузок за 5 минут.', res: 'Регионы получают данные к 9 утра', parts: ['aliya', 'ilya'] },
      { id: 'f4', who: 'pavel', title: 'Ночной релиз без простоя', text: 'Подготовил миграцию стенда с откатом за 10 минут.', res: 'Клиенты не заметили обновления', parts: ['pavel', 'ildar'] },
    ],
    learning: [
      { id: 'f5', who: 'anna', title: 'Гайд по данным для всего стрима', text: 'Разобралась с выгрузкой из хранилища, собрала гайд и провела обучение.', res: 'По инструкции работает весь стрим', parts: ['anna'] },
      { id: 'f6', who: 'ildar', title: 'Код-ревью-клуб для стажёров', text: 'Шесть открытых разборов кода для новичков.', res: 'Ревью у стажёров вдвое быстрее', parts: ['ildar'] },
      { id: 'f7', who: 'vera', title: 'Курс по сложным звонкам', text: 'Короткий курс на реальных диалогах контактного центра.', res: 'Эскалаций на 12% меньше', parts: ['vera', 'natalia', 'ksenia'] },
      { id: 'f8', who: 'sergey', title: 'Антифишинг-тренировка для сети', text: 'Учебная рассылка и разбор ошибок для 40 отделений.', res: 'Кликов по фишингу втрое меньше', parts: ['sergey'] },
    ],
    enjoyment: [
      { id: 'f9', who: 'kamila', title: 'Стикерпак ОТП к Новому году', text: '24 стикера с героями банка для корпоративного чата.', res: 'Больше 3 000 отправок за неделю', parts: ['kamila'] },
      { id: 'f10', who: 'natalia', title: 'Квиз для контактного центра', text: 'Онлайн-квиз для смен из трёх городов.', res: '120 участников, смены познакомились', parts: ['natalia'] },
      { id: 'f11', who: 'maxim', title: 'Настольные игры по пятницам', text: 'Клуб настолок для продуктовых команд.', res: 'Каждую пятницу 20+ человек', parts: ['maxim'] },
    ],
  };
  const results = { f1: 41, f2: 27, f3: 18, f4: 14, f5: 46, f6: 22, f7: 20, f8: 12, f9: 38, f10: 35, f11: 27 };

  const awardTiers = [
    { id: 'help', name: 'Помощь', amount: 1000, desc: 'Конкретная помощь, которая сняла препятствие для другой команды' },
    { id: 'improve', name: 'Улучшение', amount: 2500, desc: 'Внедрённое улучшение качества, скорости или клиентского опыта' },
    { id: 'major', name: 'Значимый результат', amount: 5000, desc: 'Подтверждённый межкомандный эффект, перечислены участники' },
  ];

  // «Индекс признания» руководителя: фиксированные ступени, сумма выданных наград не влияет
  const indexTiers = [
    { id: 'notice', name: 'Замечаю', from: 60, bonus: 2000 },
    { id: 'support', name: 'Поддерживаю', from: 75, bonus: 4000 },
    { id: 'inspire', name: 'Вдохновляю', from: 90, bonus: 6000, perk: 'Лидер признания: рамка, место в Галерее, завтрак с правлением' },
  ];

  const manager = {
    teamName: 'HR-стрим · продуктовая команда',
    // Фонд начисляется по 1/12 в месяц, неиспользованное переносится до 3 месяцев, затем уходит в общий пул признания
    fundMonth: 10000,
    carry: 7500,
    usedMonth: 2500,
    median: 5,
    weeks: 8,
    weeksGoal: 10,
    quarterWeeks: 13,
    voice: 4.1,
    voiceN: 11,
    byMonth: [['Янв', 6000], ['Фев', 7500], ['Мар', 9000], ['Апр', 5000], ['Май', 7500], ['Июн', 9000], ['Июл', 6000], ['Авг', 8500], ['Сен', 10500], ['Окт', 12500]],
    byCat: { result: 46, learning: 33, enjoyment: 21 },
    coverage: [33, 40, 40, 47, 53, 47, 53, 60, 53, 60, 60, 60],
    ttr: [['0–2', 9], ['3–7', 14], ['8–14', 6], ['15–30', 3], ['30+', 1]],
    reviews: [
      { id: 'rv1', who: 'igor', cat: 'result', title: 'Пересобрал BI-отчёт для сети', text: 'Отчёт для 40 отделений грузится за 3 минуты вместо 12.', by: 'anton', parts: ['igor'], ago: 2, suggest: 'improve' },
      { id: 'rv2', who: 'timur', cat: 'learning', title: 'FAQ для стажёров по витринам', text: 'Собрал ответы на частые вопросы и примеры запросов.', by: 'ksenia', parts: ['timur'], ago: 3, suggest: 'help' },
      { id: 'rv3', who: 'roman', cat: 'enjoyment', title: 'Квиз-пятница для отдела', text: 'Провёл квиз про продукты банка для четырёх команд.', by: 'polina', parts: ['roman', 'polina'], ago: 5, suggest: 'help' },
    ],
    // Peer-бонусы, которые ждут подтверждения руководителя получателя
    peers: [{ id: 'pq1', from: 'polina', to: 'anna', note: 'Разобрала с нами гайд по данным', ago: 1 }],
  };

  // Сводка программы для администратора: прогноз на 10-й месяц 2027 года по финансовой модели решения.
  // Суммы — млн ₽ и млн единиц валюты.
  const admin = {
    year: 2027,
    month: 10,
    kpi: { coverage: 41, coverageBase: 31, median: 6, csi: 4.71, csiGoal: 4.85, onTime: 96, er: 72, erBase: 68, erGoal: 75 },
    managers: { total: 315, active: 248, tiers: [['Вдохновляю', 34], ['Поддерживаю', 71], ['Замечаю', 102], ['Ниже 60', 108]], pool: 1.6, poolMax: 2.5 },
    budget: { total: 30, paid: 21.4, orders: 0.9, reserve: 3 },
    window: { name: 'Ноябрьское окно', cap: 2.25, used: 0.62, queue: 318 },
    stock: { start: 32, now: 26.8, target: 25 },
    funds: 4.1,
    emission: [['Фонды руководителей', 46.2, 56], ['Центральный фонд: peer-бонусы, индекс, «Выбор коллег»', 11.1, 14], ['Стаж и важные даты', 19.2, 25], ['Фонд командных инициатив', 3.4, 5]],
    sim: { start: 32, emission: 20, capacity: 27, k: 1, demand: 100, free: 3 },
    signals: [
      { id: 'sg1', who: ['pavel', 'ildar'], title: 'Встречные переводы', text: '6 переводов Коинов в паре за месяц', detail: 'Павел и Ильдар шесть раз за месяц перевели друг другу одинаковые суммы.' },
      { id: 'sg2', who: ['ruslan'], title: 'Всплеск в конце месяца', text: '72% фонда за последние 3 дня', detail: 'Руслан выдал почти весь месячный фонд в последние три дня месяца.' },
      { id: 'sg3', who: ['artem'], title: 'Узкий круг', text: '80% наград — двум сотрудникам', detail: 'За 3 месяца 80% наград Артёма получили два человека из команды в 14 сотрудников.' },
    ],
    requestRules: 'Ценность и измеримый результат · до 50 000 · решение за 5 дней · отчёт после',
    requestMax: 50000,
    requests: [
      { id: 'rq1', from: 'natalia', team: 'Контактный центр · Ростов', amount: 20000, what: '12 новичков прошли испытательный срок с наставниками' },
      { id: 'rq2', from: 'sergey', team: 'Сообщество «Кибергигиена»', amount: 15000, what: 'Квиз в 40 отделениях: кликов по фишингу втрое меньше' },
      { id: 'rq3', from: 'maxim', team: 'Кредитные карты', amount: 30000, what: 'Начисления за просмотр новостей продукта', rule: 'Нарушает правило: клики не оплачиваем' },
      { id: 'rq4', from: 'daria', team: 'Беговой клуб', amount: 80000, what: 'Форма клуба для полумарафона', rule: 'Выше потолка 50 000 — через сбор сообщества' },
    ],
  };

  // Открытки от команды: первый день, стаж, день рождения
  const cards = {
    timur: {
      kind: 'first', title: 'Добро пожаловать в команду!', gift: 'Welcome-набор: кепка ОТП и блокнот — на ресепшене',
      signs: [
        ['egor', 'Рады, что ты с нами! Первая задача — не бояться спрашивать'], ['ksenia', 'Я твой наставник — пиши в любой момент'],
        ['aliya', 'Добро пожаловать! Покажу, где лучший кофе'], ['anna', 'Гайд по данным — в закрепе, он спасёт'], ['igor', 'Отличного старта!'],
        ['daria', 'Ждём на пятничном квизе'], ['polina', 'Удачи на первых задачах'], ['roman', 'Welcome!'], ['sofia', 'Привет из Екатеринбурга'],
        ['ilya', 'Код-ревью — по средам, приходи'], ['anton', 'Рады новичку в команде'], ['liliya', 'Удачи — у тебя всё получится'],
      ],
    },
    egor: {
      kind: 'tenure', title: '3 года в ОТП',
      signs: [
        ['irina', 'Спасибо за команду, которую ты собрал'], ['aliya', 'Лучший руководитель, без шуток'], ['anna', 'Спасибо, что заметил гайд'],
        ['ksenia', 'С праздником!'], ['daria', 'Три года — это серьёзно'], ['polina', 'Ура!'], ['ilya', 'С юбилеем в ОТП'], ['olga', 'Поздравляем от HR'], ['sofia', 'С праздником из Екатеринбурга'],
      ],
    },
  };

  // Вишлисты: коллеги докидывают свои коины — новых коинов не появляется
  const wishes = {
    timur: { kit: 'kit-hoodie', from: [['aliya', 500, 'На первую худи'], ['ksenia', 1000, 'От наставника'], ['polina', 300, '']] },
    aliya: { kit: 'kit-cap', from: [['igor', 300, '']] },
  };

  // Тестовые аккаунты демо-стенда — герои кейса. У каждого свой баланс, награды и прогресс.
  const teamIds = team.map((p) => p.id);
  const teamOf = (me) => ['egor'].concat(teamIds.filter((id) => id !== me));
  const accounts = [
    {
      id: 'egor', person: 'egor', login: 'e.krylov@otp-demo', badge: 'Руководитель', since: 3,
      about: 'Наградил аналитика за гайд. Видит индекс признания и кого давно не отмечали',
      canManage: true, team: teamIds, managerId: 'irina',
      start: {
        coin: 6850, ru: 3500, streak: 12, game: 840, petName: 'Пиксель', growth: 26, owned: ['glasses:sun'],
        pending: [
          { id: 'pr1', kind: 'award', tier: 'Улучшение', amount: 2500, cur: 'ru', from: 'irina', cat: 'result', text: 'Отчёт по найму собирается сам: −3 часа ручной работы в неделю', ago: 1, room: 'team' },
          { id: 'pr2', kind: 'event', tier: 'Стаж 3 года', amount: 3000, cur: 'coin', from: null, text: '3 года в ОТП — спасибо, что вы с нами', ago: 0, room: 'reception', tenure: true },
        ],
        history: [
          { id: 'h1', ago: 13, title: 'Сертификат «Золотое яблоко» 1 000 ₽', src: 'Магазин', amt: -5000, cur: 'coin' },
          { id: 'h2', ago: 25, title: 'Обмен РуКоинов на Коины', src: 'Обмен', amt: 2000, cur: 'coin' },
          { id: 'h3', ago: 25, title: 'Обмен РуКоинов на Коины', src: 'Обмен', amt: -2000, cur: 'ru' },
          { id: 'h4', ago: 36, title: 'Помощь: разобрал выгрузку для сети', src: 'От руководителя', amt: 1000, cur: 'ru' },
          { id: 'h5', ago: 52, title: 'Подарок коллеги · Алия Нуриева', src: 'Подарок коллеги', amt: 300, cur: 'coin' },
          { id: 'h6', ago: 59, title: 'Значимый результат: модель найма для регионов', src: 'От руководителя', amt: 5000, cur: 'ru' },
          { id: 'h7', ago: 76, title: 'Очки «Солнцезащитные»', src: 'Гардероб', amt: -300, cur: 'coin' },
          { id: 'h8', ago: 89, title: 'Удалённый день', src: 'Привилегии', amt: -1500, cur: 'ru' },
        ],
        orders: [
          { id: 'o-1042', name: 'Сертификат «Золотое яблоко» 1 000 ₽', price: 5000, cur: 'coin', status: 'done', ago: 13, kind: 'cert' },
        ],
      },
      tools: [
        { id: 'tl1', src: 'tracker', title: 'Задача HR-482 закрыта', who: ['aliya', 'igor'], what: 'Закрыли HR-482: выгрузка по найму за октябрь' },
        { id: 'tl2', src: 'calendar', title: 'Прошла встреча «План на ноябрь»', who: ['sofia'], what: 'Подготовила план встречи с регионами' },
      ],
      notifs: [{ id: 'n-th-aliya', ic: 'heart', go: '#/profile/me', ago: 1, text: 'Алия Нуриева поблагодарила вас в рабочем чате' }],
      year: { thanksIn: 41, helped: 18, value: 'learning', rare: 'Квиз для 34 человек из 4 команд' },
    },
    {
      id: 'timur', person: 'timur', login: 't.ibragimov@otp-demo', badge: 'Стажёр', since: 0,
      about: 'Первые недели и нулевой баланс — но открытка от команды и первая награда',
      canManage: false, team: teamOf('timur'), managerId: 'egor',
      start: { coin: 0, ru: 0, streak: 2, game: 0, petName: 'Бублик', growth: 4, owned: [], pending: [], history: [], orders: [] },
      tools: [
        { id: 'tl1', src: 'course', title: 'Курс «Витрины данных» пройден', who: ['ksenia'], what: 'Понятно объяснила витрины на курсе' },
        { id: 'tl2', src: 'calendar', title: 'Прошла встреча с наставником', who: ['ksenia'], what: 'Разобрала со мной первую выгрузку' },
        { id: 'tl3', src: 'tracker', title: 'Задача HR-501 закрыта', who: ['aliya'], what: 'Помогла закрыть мою первую задачу' },
      ],
      notifs: [{ id: 'n-th-ksenia', ic: 'heart', go: '#/profile/me', ago: 4, text: 'Ксения Белова поблагодарила вас в рабочем чате' }],
      year: { thanksIn: 3, helped: 2, value: 'learning', rare: 'Первый FAQ для стажёров' },
    },
    {
      id: 'anna', person: 'anna', login: 'a.smirnova@otp-demo', badge: 'Аналитик · вклад месяца', since: 4,
      about: 'Тот самый аналитик с гайдом: «Выбор коллег», мерч с цифровым двойником',
      canManage: false, team: teamOf('anna'), managerId: 'egor', winner: true,
      start: {
        coin: 18400, ru: 2000, streak: 21, game: 1055, petName: 'Запятая', growth: 48, owned: ['top:otp-tee', 'extra:headphones'],
        pending: [
          { id: 'pa1', kind: 'award', src: 'Выбор коллег', tier: '«Выбор коллег» · Learning', amount: 25000, cur: 'ru', from: 'olga', cat: 'learning', text: 'Вклад месяца: «Гайд по данным для всего стрима»', ago: 0, room: 'gallery' },
        ],
        history: [
          { id: 'ha1', ago: 9, title: 'Улучшение: гайд по выгрузке из хранилища', src: 'От руководителя', amt: 2500, cur: 'ru' },
          { id: 'ha2', ago: 30, title: 'Футболка + образ', src: 'Магазин', amt: -5000, cur: 'coin' },
          { id: 'ha3', ago: 41, title: 'Наушники — цифровой предмет', src: 'Гардероб', amt: -600, cur: 'coin' },
          { id: 'ha4', ago: 64, title: 'Значимый результат: дашборд найма', src: 'От руководителя', amt: 5000, cur: 'ru' },
          { id: 'ha5', ago: 70, title: 'Обмен РуКоинов на Коины', src: 'Обмен', amt: 5000, cur: 'coin' },
          { id: 'ha6', ago: 70, title: 'Обмен РуКоинов на Коины', src: 'Обмен', amt: -5000, cur: 'ru' },
        ],
        orders: [
          { id: 'o-0998', name: 'Футболка + образ', price: 5000, cur: 'coin', status: 'done', ago: 30, kind: 'kit', ref: 'kit-tee', size: 'S' },
        ],
      },
      tools: [
        { id: 'tl1', src: 'tracker', title: 'Задача HR-470 закрыта', who: ['nikita'], what: 'Помог проверить выгрузку из хранилища' },
        { id: 'tl2', src: 'calendar', title: 'Прошло обучение по гайду', who: ['polina', 'daria'], what: 'Пришли на обучение и задали лучшие вопросы' },
      ],
      notifs: [{ id: 'n-win', ic: 'trophy', go: '#/vote', ago: 0, text: 'Ваш вклад победил в «Выборе коллег» · Learning' }],
      year: { thanksIn: 37, helped: 24, value: 'learning', rare: '«Выбор коллег» · Learning' },
    },
    {
      id: 'eva', person: 'eva', login: 'e.koroleva@otp-demo', badge: 'HR · администратор', since: 5,
      about: 'Бюджет и обязательства программы, сигналы, запросы команд и симулятор экономики',
      canManage: false, canAdmin: true, team: ['olga'], managerId: null,
      start: {
        coin: 4200, ru: 0, streak: 6, game: 0, petName: 'Сальдо', growth: 18, owned: [],
        pending: [
          { id: 'pe1', kind: 'event', tier: 'Стаж 5 лет', amount: 5000, cur: 'coin', from: null, text: '5 лет в ОТП — спасибо, что вы с нами', ago: 0, room: 'reception', tenure: true },
        ],
        history: [
          { id: 'he1', ago: 20, title: 'Сертификат «Магнит» 1 000 ₽', src: 'Магазин', amt: -5000, cur: 'coin' },
          { id: 'he2', ago: 34, title: 'Подарок коллеги · Ольга Петрова', src: 'Подарок коллеги', amt: 300, cur: 'coin' },
        ],
        orders: [
          { id: 'o-1031', name: 'Сертификат «Магнит» 1 000 ₽', price: 5000, cur: 'coin', status: 'done', ago: 20, kind: 'cert' },
        ],
      },
      tools: [
        { id: 'tl1', src: 'calendar', title: 'Прошла калибровка наград с HRBP', who: ['olga'], what: 'Помогла разобрать спорные номинации' },
      ],
      notifs: [{ id: 'n-adm', ic: 'shield', go: '#/admin', ago: 0, text: 'Сигналы и запросы команд ждут решения' }],
      year: { thanksIn: 22, helped: 31, value: 'result', rare: 'Новая модель бюджета без сгорания' },
    },
  ];

  // Единый гайдбук: награда назначается при создании задачи, выплата — после проверки результата.
  const rewardGuide = [
    { id: 'basic', name: 'Базовая', amount: 0, automatic: false, example: 'Обычная задача: содержательное спасибо и прогресс серии' },
    { id: 'medium', name: 'Средняя', amount: 1000, automatic: false, example: 'Помощь коллеге или организация встречи с подтверждённой пользой' },
    { id: 'above', name: 'Выше средней', amount: 2500, automatic: true, example: 'Внедрённое улучшение или мероприятие для нескольких команд' },
    { id: 'complex', name: 'Высокая', amount: 5000, automatic: true, example: 'Измеримый межкомандный результат или масштабный социальный проект' },
  ];
  const nominations = [
    { id: 'professional', name: 'Профессиональный вклад', categories: ['result', 'learning'], examples: 'Результат, улучшение процесса, обучение и наставничество' },
    { id: 'social', name: 'Социальный вклад', categories: ['enjoyment'], examples: 'Сообщества, волонтёрство, помощь коллегам и командные события' },
  ];
  const tasks = [
    { id: 'task-timur-faq', who: 'timur', title: 'Дополнить FAQ для стажёров', difficulty: 'above', category: 'professional', amount: 2500 },
    { id: 'task-timur-welcome', who: 'timur', title: 'Помочь провести встречу новичков', difficulty: 'basic', category: 'social', amount: 0 },
    { id: 'task-anna-guide', who: 'anna', title: 'Проверить гайд по данным с региональными командами', difficulty: 'complex', category: 'professional', amount: 5000 },
    { id: 'task-anna-club', who: 'anna', title: 'Провести встречу клуба аналитиков', difficulty: 'above', category: 'social', amount: 2500 },
    { id: 'task-egor-review', who: 'egor', title: 'Собрать обратную связь о признании в команде', difficulty: 'basic', category: 'professional', amount: 0 },
    { id: 'task-eva-support', who: 'eva', title: 'Подготовить календарь событий сообществ', difficulty: 'above', category: 'social', amount: 2500 },
  ];
  const titles = [
    { id: 'none', name: 'Без титула', description: 'Обычная карточка профиля' },
    { id: 'colleague', name: 'Надёжный коллега', description: 'За содержательную благодарность коллеге' },
    { id: 'rhythm', name: 'В ритме', description: 'Три недели закрытия задач подряд', temporary: true },
    { id: 'month', name: 'Вклад месяца', description: 'На месяц победы в «Выборе коллег»', temporary: true },
    { id: 'explorer', name: 'Исследователь ОТП', description: 'За полный маршрут офиса' },
    { id: 'leader', name: 'Лидер признания', description: 'Индекс признания от 90', temporary: true },
  ];
  const supportEvents = [
    { id: 'event-kazan', from: 'eva', title: 'Командная поездка в Казань', type: 'trip', purpose: 'Встреча региональных сообществ и обмен опытом', city: 'Казань', date: '2026-12-12', costRub: 1000, seats: 20, price: 10000, status: 'approved', organizer: 'ОТП Банк', used: 0 },
  ];
  const sop = { max: 6000, pool: 2500000, curatorScore: 87 };
  accounts.push({
    id: 'irina', person: 'irina', login: 'i.kovaleva@otp-demo', badge: 'Директор · N+1', since: 6,
    about: 'Подтверждает награды куратору и руководителю по оценке в реестре СОП',
    canManage: false, canAdmin: true, canApproveSop: true, team: ['egor', 'eva'], managerId: null,
    start: { coin: 8000, ru: 0, streak: 4, game: 0, petName: 'Компас', growth: 16, owned: [], pending: [], history: [], orders: [] },
    tools: [], notifs: [{ id: 'n-sop', ic: 'shield', go: '#/admin', ago: 0, text: 'Оценки руководителя и куратора готовы к подтверждению' }],
    year: { thanksIn: 18, helped: 12, value: 'learning', rare: 'Развитие руководителей' },
  });

  OM.DATA = {
    mk, cats, people, team, ach, thanks, appearance, items, emojis, rooms, stories, ideas, mentors,
    shop, feed, finalists, results, awardTiers, indexTiers, manager, admin, cards, wishes, accounts,
    rewardGuide, nominations, tasks, titles, supportEvents, sop,
  };
})();
