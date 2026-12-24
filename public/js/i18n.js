/* MyIUSI matnlari: o‘zbekcha (asosiy) va ruscha. */
window.IUSI_T = (() => {
  const pl = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const uzDur = (n) => (n >= 60 ? Math.floor(n / 60) + ' soat' + (n % 60 ? ' ' : '') : '') + (n % 60 || !n ? (n % 60) + ' daqiqa' : '');
  const ruDur = (n) => { const h = Math.floor(n / 60), m = n % 60; return (h ? h + ' ч' + (m ? ' ' : '') : '') + (m || !n ? m + (h ? ' мин' : ' ' + pl(m, 'минуту', 'минуты', 'минут')) : ''); };
  const uz = {
    tabs: ['Asosiy', 'Jadval', 'Xonalar', 'Fokus', 'Profil'], nav: 'Bo‘limlar', close: 'Yopish', save: 'Saqlash', cancel: 'Bekor qilish', student: 'Talaba', beta: 'Beta',
    days: ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'], short: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
    months: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], date: (d, m) => d + '-' + m,
    mode: { day: 'Kunduzgi', eve: 'Kechki' }, dur: uzDur,
    para: (n) => (n > 4 ? 'Kechki ' + (n - 4) + '-para' : n + '-para'), room: 'xona', roomN: (n) => n + '-xona', roomH: (n) => n + '<small class="j">-xona</small>', floor: (f) => (f < 0 ? 'Yerto‘la' : f ? f + '-qavat' : 'Xona ko‘rsatilmagan'), lib: 'Kutubxona', noRoom: 'Xona ko‘rsatilmagan', noRoomShort: '—',
    sample: (g) => g + ' dars jadvali',
    pickG: { none: 'Guruh tanlanmagan', k: 'Jadval', t: 'Guruhni tanlang', x: 'Shunda darslaringiz va xonalari shu yerda chiqadi.', b: 'Guruhni tanlash' },
    // Kirish
    gate: { title: 'Talaba kartangiz tayyor', sub: 'Ma’lumotlarni tekshirib, tasdiqlang', go: 'Tasdiqlash va kirish', edit: 'Ma’lumotni tuzatish', check: 'Tekshirilmoqda', ok: 'Ruxsat berildi', hi: 'Xush kelibsiz!', skip: 'O‘tkazib yuborish' },
    card: { flip: 'Kartani aylantirish', front: 'Old tomoni', back: 'Orqa tomoni', group: 'Guruh', shift: 'Smena', course: 'Kurs', id: 'ID raqam', demo: 'Beta namunasi. Universitet turniketida ishlamaydi.', idSample: 'Namuna', avatar: 'Rasmni almashtirish' },
    edit: { title: 'Ma’lumotni tuzatish', name: 'Ism-familiya', course: 'Kurs', group: 'Guruh', done: 'Saqlandi' }, courseN: (n) => n + '-kurs', major: 'IUSI talabasi',
    // Asosiy
    home: {
      hello: (n) => 'Salom, ' + n + '!', pulse: 'Bugungi puls', now: 'Hozirgi dars', next: 'Keyingi dars', left: (n) => 'Yana ' + uzDur(n), soon: (n) => uzDur(n) + 'dan keyin',
      sum: (n, e) => n + ' ta dars, ' + e + ' da bo‘shaysiz', brk: (n) => 'Tanaffus, yana ' + n + ' ta dars', big: (n) => 'Katta tanaffus, yana ' + n + ' ta dars', over: 'Darslar tugadi, dam oling', off: 'Bugun dars yo‘q',
      first: (d) => d + ', birinchi dars', see: 'Shu kuni ko‘rishamiz', tomorrow: 'Ertaga', free: 'Hozir bo‘sh xonalar', freeN: (n) => n + ' ta', freeB: 'Binodan tanlash', till: (h) => h + ' gacha', end: 'kun oxirigacha',
      focus: 'Fokus', focusT: 'Bitta binoni yoritamiz', focusS: '25 daqiqa, har daqiqada bitta deraza', focusB: 'Boshlash', running: 'Fokus davom etmoqda',
      after: (d) => d + ' kuni', afterD: (d, n, e) => d + (n ? ', yana ' + n + ' ta dars, ' : ', bitta dars, ') + e + ' da tugaydi', afterN: (n, h, r) => n + ' ta dars, ' + h + ' dan, ' + r, card: 'Talaba kartam', cardS: 'Aylantirib ko‘ring', site: 'IUSI sayti', siteS: 'iusi.uz', cards: 'Bugungi kartalar'
    },
    // Jadval
    plan: {
      title: 'Jadval', views: ['Kun', 'Hafta'], view: 'Ko‘rinish', prev: 'Oldingi hafta', nextW: 'Keyingi hafta', thisWeek: 'Shu hafta', today: 'Bugun', tomorrow: 'Ertaga', count: (n) => n + ' ta dars', range: (n, a, b) => n + ' ta dars, ' + a + '–' + b, none: 'Dars yo‘q', done: 'O‘tdi',
      now: 'Hozir', gap: (n) => uzDur(n) + (n < 60 ? ' tanaffus' : ' bo‘sh vaqt'), big: 'Katta tanaffus, 40 daqiqa', before: 'Darslar hali boshlanmadi', after: 'Bugungi darslar tugadi', brk: 'Tanaffus',
      emptyT: 'Bugun siz erkinsiz', emptyD: (d) => d + ' bo‘sh', emptyX: 'Dars yo‘q. Bemalol dam oling yoki o‘zingizga yoqqan ish bilan shug‘ullaning.', holT: 'Bayram muborak!', holX: 'Bayram kuni, dars yo‘q.', nextC: 'Keyingi dars', week: (n) => 'Haftada ' + n + ' ta dars',
      where: 'Bino ichida', find: 'Shu payt bo‘sh xonalar',
      titles: ['Kunlik jadval', 'Haftalik jadval'], common: 'Umumiy vaqt', near: 'Yaqin kun', stack: 'Kun kartalari', ruler: 'Vaqt lineykasi',
      free: 'Bo‘sh vaqt', freeFor: (n) => uzDur(n) + ' bo‘sh', bigS: 'katta tanaffus', gapS: 'darslar orasida', what: 'Nima qilamiz?', rest: 'Yaxshi dam oling', then: 'Keyin', endAt: (h) => 'Darslar ' + h + ' da tugaydi', endS: 'Darslar tugaydi',
      freeRoom: 'Bo‘sh xona', canteen: '-1 Oshxona', freeT: 'Bo‘sh xonalar', fromT: (h) => h + ' dan', freeX: 'Dars jadvali bo‘yicha hisoblangan, keyingi darsingizga yaqini birinchi.'
    },
    canteen: { t: 'Oshxona', s: 'Universitet binosi ichida', open: (h) => h + ' da ochiladi', floor: (f) => f + '-qavat, yerto‘la' },
    cross: {
      title: 'Guruhlar kesishmasi', back: 'Kunlik jadvalga qaytish', you: '(Siz)', change: 'almashtirish', pick: 'Guruhni tanlash', pickS: 'Kim bilan?', noneT: 'Kim bilan uchrashasiz?', noneX: 'Do‘stingizning guruhini tanlang, ikkalangiz bo‘sh vaqtni topamiz.',
      pool: (n, e) => n + ' ta ' + (e ? 'kechki' : 'kunduzgi') + ' guruh', find: 'Raqam yoki yo‘nalish bo‘yicha qidirish', miss: 'Bunday guruh topilmadi. Raqamini yozib ko‘ring, masalan 26-04.',
      bridge: 'Umumiy bo‘sh vaqt', free: 'Bo‘sh', short: (n) => (n >= 60 ? Math.floor(n / 60) + ' s' + (n % 60 ? ' ' + (n % 60) + ' d' : '') : n + ' d'), afterT: (h) => h + ' dan keyin', afterX: 'Ikki guruhning ham darsi tugaydi', before: (h) => h + ' gacha', from: (h) => h + ' dan keyin',
      offMe: (g, h) => 'Bu kuni sizda dars yo‘q. ' + g + ' guruhining darsi ' + h + ' da tugaydi.', offHim: (g, h) => g + ' guruhining bu kuni darsi yo‘q. Sizning darslaringiz ' + h + ' da tugaydi.', noneIn: 'Darslar orasida umumiy bo‘sh vaqt yo‘q. Darslardan keyin uchrashsa bo‘ladi.', noneEve: 'Darslar orasida umumiy bo‘sh vaqt yo‘q, faqat 10 daqiqalik tanaffus. Darslardan oldin uchrashsa bo‘ladi.',
      bothOffT: 'Ikkalangizda ham dars yo‘q', bothOffX: 'Bu kuni xohlagan vaqtingizda uchrashsangiz bo‘ladi.', meet: 'Uchrashish', meetT: 'Uchrashish uchun xonalar', meetX: 'Dars jadvali bo‘yicha hisoblangan, ikkala guruhga yaqini birinchi.', note: 'Dars jadvali bo‘yicha hisoblangan. Do‘stingiz binoda ekanini bildirmaydi.'
    },
    // Xonalar
    rooms: {
      title: 'Bo‘sh xonalar', now: 'Hozir', past: 'O‘tdi', free: (n) => n + ' bo‘sh', slot: 'Para tanlash', floor: 'Qavat tanlash', best: 'Sizga eng qulayi', longest: 'Eng uzoq bo‘sh turadigani', until: (h) => h + ' gacha bo‘sh', untilEnd: 'Kun oxirigacha bo‘sh', cell: (h) => h + ' gacha', cellEnd: 'oxirigacha',
      why: (h, r) => 'Keyingi darsingiz ' + h + ' da, ' + r, busy: 'Band', isFree: 'Bo‘sh', types: ['Auditoriya', 'Ma’ruza zali', 'Maxsus xona'], count: (n, all) => all + ' ta xonadan ' + n + ' tasi bo‘sh', mine: (r) => 'Bu parada darsingiz bor: ' + r,
      restT: (d) => 'Bugun dars yo‘q. ' + d + ' kuni bo‘yicha ko‘rsatyapmiz.', overT: (d) => 'Bugungi darslar tugadi. ' + d + ' kuni bo‘yicha ko‘rsatyapmiz.', brk: (h) => 'Tanaffus. Quyidagilar ' + h + ' dan keyin ham bo‘sh.', source: 'Dars jadvali bo‘yicha hisoblangan, qavat rejasi shartli.',
      focus: 'Shu yerda fokusni boshlash', day: 'Kun davomida', hint: 'Qavatni bosing, ichi ochiladi', all: 'Bu qavatda hamma xona band'
    },
    // Fokus
    focus: {
      title: 'Fokus', sub: 'Har daqiqada bitta deraza yonadi', min: 'daqiqa', len: 'Davomiyligi', start: 'Boshlash', pause: 'To‘xtatib turish', resume: 'Davom etish', stop: 'Tugatish', lit: (a, b) => b + ' derazadan ' + a + ' tasi yondi', ready: (b) => b + ' ta deraza sizni kutyapti',
      place: (r) => r + '-xonada', brk: 'Tanaffus', brkX: 'Ko‘zingizni ekrandan uzing, biroz yuring', doneT: 'Bino yorishdi!', doneX: (n) => n + ' daqiqa to‘liq fokus. Endi biroz dam oling.', brkGo: (n) => n + ' daqiqa tanaffus', again: 'Yana bir bino', week: 'Shu hafta', total: (n) => (n ? uzDur(n) : 'Hali boshlanmagan'), saved: 'Natija shu telefonda saqlanadi'
    },
    // Profil
    me: {
      title: 'Profil', lang: 'Til', fx: '3D ko‘rinish', fxs: ['Avto', '3D', '2D'], fxX: { auto: 'Telefon kuchiga qarab tanlanadi', '3d': 'Doim 3D bino', '2d': 'Yengil 2D ko‘rinish' }, replay: 'Kirishni qayta ko‘rish', edit: 'Ma’lumotni tuzatish', site: 'IUSI sayti', note: 'Fikr yozish', soon: 'Tez orada',
      stats: ['Haftalik darslar', 'Shu hafta fokus'], lessons: (n) => n + ' ta', about: 'MyIUSI Beta. Barcha 52 ta guruh jadvali ulangan. O‘qituvchi ismlari ochiq saytda yashirilgan.'
    }
  };
  const ru = {
    tabs: ['Главная', 'Пары', 'Ауд.', 'Фокус', 'Профиль'], nav: 'Разделы', close: 'Закрыть', save: 'Сохранить', cancel: 'Отмена', student: 'Студент', beta: 'Бета',
    days: ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'], short: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    months: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], date: (d, m) => d + ' ' + m,
    mode: { day: 'Дневная', eve: 'Вечерняя' }, dur: ruDur,
    para: (n) => (n > 4 ? n - 4 + ' вечерняя пара' : n + ' пара'), room: 'ауд.', roomN: (n) => 'ауд. ' + n, roomH: (n) => '<small class="b">ауд.</small>' + n, floor: (f) => (f < 0 ? 'Цоколь' : f ? f + ' этаж' : 'Ауд. не указана'), lib: 'Библиотека', noRoom: 'Ауд. не указана', noRoomShort: '—',
    sample: (g) => 'Расписание ' + g,
    pickG: { none: 'Группа не выбрана', k: 'Расписание', t: 'Выберите группу', x: 'Тогда здесь появятся ваши пары и аудитории.', b: 'Выбрать группу' },
    gate: { title: 'Ваша карта студента готова', sub: 'Если данные верны, подтвердите и входите', go: 'Подтвердить и войти', edit: 'Исправить данные', check: 'Проверяем', ok: 'Доступ разрешён', hi: 'Добро пожаловать!', skip: 'Пропустить' },
    card: { flip: 'Перевернуть карту', front: 'Лицевая сторона', back: 'Обратная сторона', group: 'Группа', shift: 'Смена', course: 'Курс', id: 'ID', demo: 'Образец бета-версии. На турникете университета не работает.', idSample: 'Образец', avatar: 'Сменить картинку' },
    edit: { title: 'Исправить данные', name: 'Имя и фамилия', course: 'Курс', group: 'Группа', done: 'Сохранено' }, courseN: (n) => n + ' курс', major: 'Студент IUSI',
    home: {
      hello: (n) => 'Привет, ' + n + '!', pulse: 'Пульс дня', now: 'Сейчас идёт', next: 'Следующая пара', left: (n) => 'Ещё ' + ruDur(n), soon: (n) => 'Через ' + ruDur(n),
      sum: (n, e) => n + ' ' + pl(n, 'пара', 'пары', 'пар') + ', свободны в ' + e, brk: (n) => 'Перерыв, ещё ' + n + ' ' + pl(n, 'пара', 'пары', 'пар'), big: (n) => 'Большой перерыв, ещё ' + n + ' ' + pl(n, 'пара', 'пары', 'пар'), over: 'Пары закончились, отдыхайте', off: 'Сегодня пар нет',
      first: (d) => d + ', первая пара', see: 'До встречи!', tomorrow: 'Завтра', free: 'Сейчас свободны', freeN: (n) => n + ' ауд.', freeB: 'Выбрать в здании', till: (h) => 'до ' + h, end: 'до конца дня',
      focus: 'Фокус', focusT: 'Зажжём целое здание', focusS: '25 минут, каждую минуту одно окно', focusB: 'Начать', running: 'Фокус идёт',
      after: (d) => d, afterD: (d, n, e) => d + (n ? ', ещё ' + n + ' ' + pl(n, 'пара', 'пары', 'пар') : ', одна пара') + ', до ' + e, afterN: (n, h, r) => n + ' ' + pl(n, 'пара', 'пары', 'пар') + ', с ' + h + ', ' + r, card: 'Мой студенческий', cardS: 'Можно перевернуть', site: 'Сайт IUSI', siteS: 'iusi.uz', cards: 'Карточки дня'
    },
    plan: {
      title: 'Расписание', views: ['День', 'Неделя'], view: 'Вид', prev: 'Прошлая неделя', nextW: 'Следующая неделя', thisWeek: 'Эта неделя', today: 'Сегодня', tomorrow: 'Завтра', count: (n) => n + ' ' + pl(n, 'пара', 'пары', 'пар'), range: (n, a, b) => n + ' ' + pl(n, 'пара', 'пары', 'пар') + ', ' + a + '–' + b, none: 'Пар нет', done: 'Прошла',
      now: 'Сейчас', gap: (n) => (n < 60 ? 'Перерыв ' : 'Окно ') + ruDur(n), big: 'Большой перерыв, 40 минут', before: 'Пары ещё не начались', after: 'На сегодня всё', brk: 'Перерыв',
      emptyT: 'Сегодня вы свободны', emptyD: (d) => d + ' без пар', emptyX: 'Отдыхайте или займитесь тем, что любите.', holT: 'С праздником!', holX: 'Праздничный день, пар нет.', nextC: 'Следующая пара', week: (n) => n + ' ' + pl(n, 'пара', 'пары', 'пар') + ' за неделю',
      where: 'Где это в здании', find: 'Свободные аудитории в это время',
      titles: ['Расписание на день', 'Расписание на неделю'], common: 'Общее время', near: 'К ближайшему', stack: 'Карточки дня', ruler: 'Шкала времени',
      free: 'Свободное время', freeFor: (n) => ruDur(n).replace('минуту', 'минута') + ' свободно', bigS: 'большой перерыв', gapS: 'между парами', what: 'Чем займёмся?', rest: 'Хорошего отдыха', then: 'Потом', endAt: (h) => 'Пары закончатся в ' + h, endS: 'Конец пар',
      freeRoom: 'Свободная ауд.', canteen: '-1 Столовая', freeT: 'Свободные аудитории', fromT: (h) => 'с ' + h, freeX: 'Рассчитано по расписанию, ближайшая к вашей следующей паре первая.'
    },
    canteen: { t: 'Столовая', s: 'В здании университета', open: (h) => 'Открывается в ' + h, floor: (f) => f + ' этаж, цоколь' },
    cross: {
      title: 'Пересечение групп', back: 'Вернуться к расписанию на день', you: '(Вы)', change: 'сменить', pick: 'Выбрать группу', pickS: 'С кем?', noneT: 'С кем встречаетесь?', noneX: 'Выберите группу друга, и мы найдём время, когда свободны обе.',
      pool: (n, e) => n + ' ' + (e ? pl(n, 'вечерняя', 'вечерние', 'вечерних') : pl(n, 'дневная', 'дневные', 'дневных')) + ' ' + pl(n, 'группа', 'группы', 'групп'), find: 'Поиск по номеру или направлению', miss: 'Такой группы нет. Попробуйте номер, например 26-04.',
      bridge: 'Общее свободное время', free: 'Свободно', short: (n) => (n >= 60 ? Math.floor(n / 60) + ' ч' + (n % 60 ? ' ' + (n % 60) + ' м' : '') : n + ' мин'), afterT: (h) => 'После ' + h, afterX: 'Пары закончились у обеих групп', before: (h) => 'До ' + h, from: (h) => 'после ' + h,
      offMe: (g, h) => 'У вас в этот день пар нет. У группы ' + g + ' пары до ' + h + '.', offHim: (g, h) => 'У группы ' + g + ' в этот день пар нет. Ваши пары до ' + h + '.', noneIn: 'Между парами общего свободного времени нет. Можно встретиться после пар.', noneEve: 'Между парами общего времени нет, только перерыв 10 минут. Можно встретиться до пар.',
      bothOffT: 'У обеих групп нет пар', bothOffX: 'В этот день можно встретиться в любое время.', meet: 'Встреча', meetT: 'Аудитории для встречи', meetX: 'Рассчитано по расписанию, ближайшая к обеим группам первая.', note: 'Рассчитано по расписанию. Это не значит, что друг сейчас в здании.'
    },
    rooms: {
      title: 'Свободные аудитории', now: 'Сейчас', past: 'Прошла', free: (n) => n + ' своб.', slot: 'Выбор пары', floor: 'Выбор этажа', best: 'Удобнее всего для вас', longest: 'Свободна дольше всех', until: (h) => 'Свободна до ' + h, untilEnd: 'Свободна до конца дня', cell: (h) => 'до ' + h, cellEnd: 'до конца',
      why: (h, r) => 'Ваша следующая пара в ' + h + ', ' + r, busy: 'Занята', isFree: 'Свободна', types: ['Аудитория', 'Лекционный зал', 'Спецкабинет'], count: (n, all) => 'Свободно ' + n + ' из ' + all, mine: (r) => 'В это время у вас пара: ' + r,
      restT: (d) => 'Сегодня пар нет. Показываем день: ' + d.toLowerCase() + '.', overT: (d) => 'Пары закончились. Показываем день: ' + d.toLowerCase() + '.', brk: (h) => 'Перерыв. Эти аудитории свободны и после ' + h + '.', source: 'Рассчитано по расписанию, план этажа условный.',
      focus: 'Начать фокус здесь', day: 'В течение дня', hint: 'Нажмите на этаж, он откроется', all: 'На этом этаже всё занято'
    },
    focus: {
      title: 'Фокус', sub: 'Каждую минуту загорается одно окно', min: 'минут', len: 'Длительность', start: 'Начать', pause: 'Пауза', resume: 'Продолжить', stop: 'Завершить', lit: (a, b) => 'Горит окон: ' + a + ' из ' + b, ready: (b) => 'Окон ждут света: ' + b,
      place: (r) => 'Ауд. ' + r, brk: 'Перерыв', brkX: 'Отведите взгляд от экрана, пройдитесь', doneT: 'Здание сияет!', doneX: (n) => 'Полный фокус, ' + n + ' минут. Теперь отдохните.', brkGo: (n) => 'Перерыв ' + n + ' мин', again: 'Ещё одно здание', week: 'Эта неделя', total: (n) => (n ? ruDur(n) : 'Пока не начали'), saved: 'Результат хранится на этом телефоне'
    },
    me: {
      title: 'Профиль', lang: 'Язык', fx: '3D-вид', fxs: ['Авто', '3D', '2D'], fxX: { auto: 'Зависит от мощности телефона', '3d': 'Всегда 3D здание', '2d': 'Лёгкий 2D вид' }, replay: 'Посмотреть вход ещё раз', edit: 'Исправить данные', site: 'Сайт IUSI', note: 'Написать отзыв', soon: 'Скоро',
      stats: ['Пар в неделю', 'Фокус за неделю'], lessons: (n) => String(n), about: 'MyIUSI Бета. Подключено расписание всех 52 групп. Имена преподавателей скрыты.'
    }
  };
  return { uz, ru };
})();
