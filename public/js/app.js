/* MyIUSI Mini App: ekranlar va kirish ketma-ketligi. */
(function () {
  'use strict';
  const D = window.IUSI_DATA, ISO = window.IUSI_ISO, AV = window.IUSI_AVATARS, N = window.IUSI_NAMES;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const tg = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.platform !== 'unknown' ? window.Telegram.WebApp : null;
  const q = new URLSearchParams(location.search);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('myiusi_' + k); return v === null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem('myiusi_' + k, JSON.stringify(v)); } catch (_) {} }
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tgDo = (fn) => { try { if (tg) fn(tg); } catch (_) {} };
  tgDo((t) => { t.ready(); t.expand(); });
  tgDo((t) => { t.setHeaderColor('#070D1A'); t.setBackgroundColor('#070D1A'); });
  tgDo((t) => { if (t.isVersionAtLeast('7.10')) t.setBottomBarColor('#070D1A'); });
  tgDo((t) => { if (t.isVersionAtLeast('7.7')) t.disableVerticalSwipes(); });
  const haptic = (k) => tgDo((t) => (k === 'success' ? t.HapticFeedback.notificationOccurred('success') : t.HapticFeedback.impactOccurred(k || 'light')));

  /* ---------- Talaba ---------- */
  const titleCase = (s) => s.trim().toLocaleLowerCase('uz').replace(/(^|[\s-])(\p{L})/gu, (_, a, c) => a + c.toLocaleUpperCase('uz'));
  const sig = ['name', 'course', 'group'].map((k) => q.get(k) || '').join('|');
  const saved = store.get('profile', null);
  const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
  const me = Object.assign({
    name: q.get('name') || (tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') : 'Talaba'),
    course: q.get('course') || '1-kurs', group: q.get('group') || ''
  }, saved && saved.sig === sig ? saved.data : {});
  me.name = titleCase(me.name);
  const normGroup = (s) => String(s || '').toLowerCase().replace(/['‘ʻʼ’`]/g, '').replace(/\s+/g, ' ').trim();
  const findGroup = (name) => {
    if (D.GROUPS[name]) return D.GROUPS[name];
    const target = normGroup(name);
    if (!target) return null;
    const exact = D.GROUP_LIST.find((g) => normGroup(g) === target);
    if (exact) return D.GROUPS[exact];
    const part = D.GROUP_LIST.filter((g) => normGroup(g).includes(target));   // "26-01" kabi raqam bir nechta guruhda bor, taxmin qilinmaydi
    return part.length === 1 ? D.GROUPS[part[0]] : null;
  };
  const isEve = () => { const g = findGroup(me.group); return g ? g.eve : /^\s*\d{2}K/i.test(me.group); };
  const split = (g) => { const m = String(g).match(/^\s*(\d{2}K?-\d+)\s*(.*)$/i); return m ? [m[1], N.major(m[2].replace(/\s*\(Kechki\)/i, '').trim())] : ['', N.major(g)]; };
  const major = () => split(me.group)[1];
  const groupName = (g) => split(g).filter(Boolean).join(' ');
  const known = () => !!findGroup(me.group);
  // Guruh topilmasa begona jadval ko‘rsatilmaydi: bo‘sh hafta va "Guruhni tanlang"
  const NONE = { name: '', eve: false, slots: [0, 1, 2, 3], week: [[], [], [], [], []] };
  const G = () => findGroup(me.group) || NONE;
  const groupLine = () => (known() ? groupName(me.group) : T.pickG.none);
  const matched = findGroup(me.group);
  if (matched) me.group = matched.name;
  const subjText = (l) => N.subject(D.SUBJECTS[l[1]]);
  const abbrText = (l) => N.short(D.SUBJECTS[l[1]]);
  const typeText = (l) => (l[3] ? N.type(String(l[3]).trim()) : '');

  /* ---------- Holat ---------- */
  const st = {
    tab: 0, lang: q.get('lang') === 'ru' || q.get('lang') === 'uz' ? q.get('lang') : store.get('lang', 'uz'), avatar: +store.get('avatar', 0) || 0, fx: store.get('fx', 'auto'),
    view: 0, off: 0, day: null, slot: null, floor: null, sheet: null, wasFloor: undefined, wasSlot: null, back: false, pick: false, room: null, card: null, cross: false
  };
  if (!AV[st.avatar]) st.avatar = 0;
  let T = window.IUSI_T[st.lang];
  const IC = {
    home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', cal: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4',
    door: 'M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15M3 20h18M14 12v1', time: 'M12 6a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM12 10v4l2.5 1.5M10 3h4',
    user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.900 7.500 5.500', x: 'M6 6l12 12M18 6L6 18', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
    check: 'M20 6L9 17l-5-5', turn: 'M20 11a8 8 0 0 0-14.500-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 4L20 15M20 20v-5h-5', out: 'M7 17L17 7M9 7h8v8', nfc: 'M6 16a8 8 0 0 1 0-8M9.500 14a4.500 4.500 0 0 1 0-4M14.500 10a4.500 4.500 0 0 1 0 4M18 8a8 8 0 0 1 0 8',
    pen: 'M4 20l1-4.500L15.500 5a2.100 2.100 0 0 1 3.500 3L8.500 18.900zM13.500 7l3.500 3.500',
    link: 'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1', cup: 'M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 3v18M17 21v-7M17 14c-2 0-2.500-2-2.500-5S15.500 3 17 3z',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9'
  };
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

  /* ---------- Vaqt (Toshkent, UTC+5) ---------- */
  const fake = q.get('now') ? Date.parse(q.get('now') + (q.get('now').length < 20 ? ':00+05:00' : '')) - Date.now() : 0;
  const stamp = () => Date.now() + (fake || 0);
  const num = (n) => String(n).padStart(2, '0');
  const mins = (s) => +s.slice(0, 2) * 60 + +s.slice(3);
  const hhmm = (m) => num(Math.floor(m / 60)) + ':' + num(m % 60);
  const now = () => { const t = Math.floor(stamp() / 1000) + 18000; const n = Math.floor(t / 86400); return { n, m: Math.floor((t % 86400) / 60) }; };
  const dow = (n) => (((n + 3) % 7) + 7) % 7;             // 0 = dushanba
  const dateOf = (n) => new Date(n * 864e5);
  const dm = (n) => T.date(dateOf(n).getUTCDate(), T.months[dateOf(n).getUTCMonth()]);
  const holiday = (n) => D.HOLIDAYS.includes(num(dateOf(n).getUTCMonth() + 1) + '-' + num(dateOf(n).getUTCDate()));
  const lessons = (n) => (dow(n) > 4 || holiday(n) ? [] : G().week[dow(n)]);
  const from = (l) => mins(D.SLOTS[l[0]][0]), to = (l) => mins(D.SLOTS[l[0]][1]);
  const nextDay = (n) => { for (let k = n + 1; k < n + 15; k++) if (lessons(k).length) return k; return null; };
  const para = (l) => T.para(l[0] + 1);
  const where = (r) => (!r ? T.noRoom : r === D.LIB ? T.lib.toLowerCase() : T.roomN(r));
  const roomBig = (r) => (!r ? `<div class="big word">${T.noRoomShort}</div>` : r === D.LIB ? `<div class="big word">${T.lib}</div>` : `<div class="big num">${T.roomH(r)}</div>`);
  const relDay = (n) => (n === now().n ? T.plan.today : n === now().n + 1 ? T.plan.tomorrow : T.days[dow(n)]);
  const pct = (f) => (Math.max(0, Math.min(1, f)) * 100).toFixed(1) + '%';

  /* ---------- Xonalar bandligi ---------- */
  const END = D.SLOTS.length;
  function roomDay() {
    const c = now(), over = c.m >= mins(D.SLOTS[END - 1][1]), work = dow(c.n) < 5 && !holiday(c.n);
    let n = c.n; if (over || !work) do n++; while (dow(n) > 4 || holiday(n));
    const live = n === c.n, cur = live ? D.SLOTS.findIndex((s) => mins(s[1]) > c.m) : 0;
    return { n, d: dow(n), live, over: over && work, cur, running: live && c.m >= mins(D.SLOTS[cur][0]) };
  }
  const busy = (d, s, no) => D.BUSY[d][s].has(no);
  const until = (d, s, no) => { for (let k = s + 1; k < END; k++) if (busy(d, k, no)) return k; return END; };
  const freeAt = (d, s) => D.ROOMS.filter((r) => !busy(d, s, r.no));
  function bestRoom(d, s) {
    const my = lessonsOfDow(d), next = my.find((l) => l[0] > s), target = next && next[2] && next[2] !== D.LIB ? next[2] : null;
    const far = (r) => (target ? Math.abs(r.floor - D.floorOf(target)) * 100 + Math.abs((r.no % 100) - (target % 100)) : 0);
    const ok = (r) => (next ? (until(d, s, r.no) >= next[0] ? 0 : 1) : -until(d, s, r.no));
    const r = freeAt(d, s).filter((x) => x.type < 2).sort((a, b) => ok(a) - ok(b) || far(a) - far(b))[0];
    return r ? { r, next } : null;
  }
  const lessonsOfDow = (d) => G().week[d];

  /* ---------- Karta ---------- */
  const initials = () => me.name.split(/\s+/).slice(0, 2).map((w) => (w[0] || '').toUpperCase()).join('') || 'T';
  const face = () => (st.avatar ? AV[st.avatar] : esc(initials()));
  function idCard(plain) {        // plain: kirishda avatar faqat ko‘rinadi, almashtirish Profil’da
    const mode = T.mode[isEve() ? 'eve' : 'day'], c = (me.course.match(/\d/) || [''])[0], course = c ? T.courseN(c) : me.course;
    return `<div class="idc${st.back ? ' back' : ''}" data-tilt><div class="idc-in">
      <i class="edge"></i><i class="edge"></i><i class="edge"></i>
      <div class="idc-face f"><div class="plate"></div>
        <div class="lay top"><img src="assets/iusi-logo-112.jpg" alt=""><span>IUSI</span><span class="chip">${T.student}</span></div>
        <div class="lay mid">${plain ? `<div class="ava" aria-hidden="true">${face()}</div>` : `<button class="ava press" data-act="pick" aria-label="${T.card.avatar}">${face()}<span class="ava-sw">${ic('pen')}</span></button>`}
          <div class="who"><b>${esc(me.name)}</b><span>${esc(known() ? major() : T.major)}</span><div class="chips"><span class="chip">${esc(course)}</span>${known() ? `<span class="chip">${esc(split(me.group)[0])}</span><span class="chip">${mode}</span>` : `<span class="chip">${T.pickG.none}</span>`}</div></div></div>
        <div class="lay low"><span>${T.card.idSample}</span><button class="turn press" data-act="flip" aria-label="${T.card.flip}">${ic('turn')}</button></div>
      </div>
      <div class="idc-face b"><div class="plate"></div>
        <dl><div><dt>${T.card.group}</dt><dd>${esc(groupLine())}</dd></div><div><dt>${T.card.course}</dt><dd>${esc(course)}</dd></div><div><dt>${T.card.shift}</dt><dd>${known() ? mode : '—'}</dd></div><div><dt>${T.card.id}</dt><dd>${T.card.idSample}</dd></div></dl>
        <p>${T.card.demo}</p><button class="turn press" data-act="flip" aria-label="${T.card.flip}">${ic('turn')}</button>
      </div></div></div>`;
  }
  const picker = () => `<div class="picker${st.pick ? ' open' : ''}"><div>${AV.map((a, i) => `<button data-act="avatar" data-v="${i}" aria-pressed="${i === st.avatar}" aria-label="${T.card.avatar} ${i + 1}">${i ? a : `<span class="ini">${esc(initials())}</span>`}</button>`).join('')}</div></div>`;

  /* ---------- 1. Asosiy ---------- */
  function heroState() {
    const c = now(), L = lessons(c.n), i = L.findIndex((l) => from(l) <= c.m && c.m < to(l)), j = L.findIndex((l) => from(l) > c.m);
    return { c, L, now: i < 0 ? null : L[i], next: j < 0 ? null : L[j], prev: j > 0 ? L[j - 1] : null, rest: j < 0 ? 0 : L.length - j };
  }
  function lessonCard(l, o) {
    const fl = D.floorOf(l[2]), ty = typeText(l);
    return `<article class="${o.main ? 'main' : ''}"><button class="cover" data-act="lesson" data-v="${o.at}" aria-label="${esc(o.label)}: ${esc(subjText(l))}, ${esc(where(l[2]))}"></button>${fl ? ISO.tower({ hot: fl }) : ISO.tower({})}
      <div class="k"><span>${o.label}${ty ? ' · ' + esc(ty) : ''}</span><span class="num">${D.SLOTS[l[0]].join('–')}</span></div><h3${subjText(l).length > 34 ? ' class="lg"' : ''}>${esc(subjText(l))}</h3>
      <div class="btm">${roomBig(l[2])}<div class="left">${T.floor(fl)}${o.note ? ', ' + o.note.toLowerCase() : ''}</div>${o.p === undefined ? '' : `<div class="bar"><i style="--p:${pct(o.p)}"></i></div>`}</div></article>`;
  }
  function home() {
    const H = T.home, s = heroState(), { c, L } = s, cards = [];
    const nd = nextDay(c.n);
    if (!known()) cards.push(`<article class="main fcard">${ISO.tower({ win: (f, i) => ((f * 3 + i * 7) % 11 === 0 ? 1 : 0) })}<div class="k"><span>${T.pickG.k}</span></div><h3>${T.pickG.t}</h3><p class="pg">${T.pickG.x}</p><button class="btn lit btm" data-act="edit">${T.pickG.b}</button></article>`);
    if (s.now) cards.push(lessonCard(s.now, { main: 1, at: c.n + ':' + L.indexOf(s.now), label: H.now, note: H.left(to(s.now) - c.m), p: (c.m - from(s.now)) / (to(s.now) - from(s.now)) }));
    if (s.next) cards.push(lessonCard(s.next, { main: !s.now, at: c.n + ':' + L.indexOf(s.next), label: H.next, note: H.soon(from(s.next) - c.m), p: s.prev && !s.now ? (c.m - to(s.prev)) / (from(s.next) - to(s.prev)) : undefined }));
    if (!cards.length && nd) cards.push(lessonCard(lessons(nd)[0], { main: 1, at: nd + ':0', label: H.first(relDay(nd)) }));
    const R = roomDay();
    if (R.live) {
      const free = freeAt(R.d, R.cur), b = bestRoom(R.d, R.cur), top = [b && b.r, ...free.filter((r) => r.type < 2 && until(R.d, R.cur, r.no) === END && !(b && r.no === b.r.no))].filter(Boolean).slice(0, 3);
      const lab = R.running ? H.free : T.para(R.cur + 1) + ', ' + D.SLOTS[R.cur][0];
      cards.push(`<article><div class="k"><span>${lab}</span></div><h3>${H.freeN(free.length)}</h3><div class="trio">${top.map((r) => { const u = until(R.d, R.cur, r.no); return `<button class="press" data-act="room" data-v="${r.no}"><b class="num">${r.no}</b>${u === END ? H.end : H.till(D.SLOTS[u][0])}</button>`; }).join('')}</div><button class="btn sm btm" data-act="tab" data-v="2">${H.freeB}</button></article>`);
    }
    const run = F.state === 'run' || F.state === 'pause';
    cards.push(`<article class="fcard">${ISO.tower({ W: 88, D: 72, win: (f, i) => (run ? litWin(f, i, 5, F.mins === 25 ? 1 : 25 / F.mins) : f < 3 || (f === 3 && i < 3) ? 2 : 0) })}<div class="k"><span>${H.focus}</span></div><h3 style="max-width:170px">${run ? H.running : H.focusT}</h3>${run ? '' : `<p class="note" style="margin-top:8px;max-width:120px">${H.focusS}</p>`}<button class="btn sm btm" data-act="tab" data-v="3">${run ? T.tabs[3] : H.focusB}</button></article>`);

    const span = L.length ? to(L[L.length - 1]) - from(L[0]) : 1, big = s.prev && s.next && from(s.next) - to(s.prev) === 40;
    const sum = !known() ? '' : !L.length ? H.off : s.now ? H.sum(L.length, D.SLOTS[L[L.length - 1][0]][1]) : s.next ? (s.prev ? (big ? H.big(s.rest) : H.brk(s.rest)) : H.sum(L.length, D.SLOTS[L[L.length - 1][0]][1])) : H.over;
    const strip = L.length ? `<div class="day">${L.map((l, i) => `<button data-act="lesson" data-v="${c.n}:${i}" class="${l === (s.now || s.next) ? 'hot' : ''}" aria-label="${D.SLOTS[l[0]][0]}, ${esc(subjText(l))}" style="flex:${to(l) - from(l)} 1 0;margin-right:${L[i + 1] ? pct((from(L[i + 1]) - to(l)) / span) : 0}"><i style="--p:${pct((c.m - from(l)) / (to(l) - from(l)))}"></i><span class="num">${D.SLOTS[l[0]][0]}</span></button>`).join('')}<s style="left:${pct((c.m - from(L[0])) / span)}"></s></div>` : '';
    const nl = nd && lessons(nd);
    return `<header class="head"><button class="ava press" data-act="tab" data-v="4" aria-label="${T.tabs[4]}">${face()}</button><div class="grow"><h1>${H.hello(esc(me.name.split(' ')[0]))}</h1><p>${esc(groupLine())}</p></div></header>
      ${known() ? `<section class="sec"><div class="sec-h"><h2>${H.pulse}</h2><span>${sum}</span></div>${strip}</section>` : ''}
      <section class="sec" style="margin-top:14px" aria-label="${H.cards}"><div class="hs" id="hs">${cards.join('')}</div><div class="dots">${cards.map((_, i) => `<button data-act="dot" data-v="${i}" aria-label="${i + 1}"><i></i></button>`).join('')}</div></section>
      <section class="bento">
        ${nl ? `<button class="wide press" data-act="goday" data-v="${nd}"><span><b>${nd === c.n + 1 ? H.tomorrow : H.after(T.days[dow(nd)])}</b><small>${known() && !s.now && !s.next ? H.afterD(T.days[dow(nd)], nl.length - 1, hhmm(to(nl[nl.length - 1]))) : H.afterN(nl.length, D.SLOTS[nl[0][0]][0], where(nl[0][2]))}</small></span>${ic('next')}</button>` : ''}
        <button class="tile press" data-act="tab" data-v="4"><i class="mini" aria-hidden="true"></i><b>${H.card}</b><small>${H.cardS}</small></button>
        <button class="tile press" data-act="site"><img class="site" src="assets/iusi-shield.png" alt=""><b>${H.site}</b><small>${H.siteS}</small></button>
      </section>${known() ? `<p class="note">${esc(T.sample(groupName(G().name)))}</p>` : ''}`;
  }

  /* ---------- 2. Jadval ---------- */
  const TM = window.IUSI_TIME, CANTEEN = { no: '010', floor: -1, open: '09:00' };
  function planDay() {
    const c = now();
    if (st.day === null) { st.day = dow(c.n) > 4 ? 0 : dow(c.n); if (dow(c.n) > 4 && !st.off) st.off = 1; }   // dam olish kunida kelasi dushanba
    const mon = c.n - dow(c.n) + st.off * 7;
    return { c, mon, n: mon + st.day };
  }
  const dayTitle = (n) => (n === now().n || n === now().n + 1 ? relDay(n) + ', ' + T.days[dow(n)].toLowerCase() : T.days[dow(n)]) + ', ' + dm(n);
  const ivs = (L) => L.map((l) => [from(l), to(l)]);
  const weekRow = (mon, right) => {
    const P = T.plan, a = dateOf(mon), b = dateOf(mon + 4), M = (x) => T.months[x.getUTCMonth()];
    const range = a.getUTCMonth() === b.getUTCMonth() ? T.date(a.getUTCDate() + '–' + b.getUTCDate(), M(a)) : T.date(a.getUTCDate(), M(a).slice(0, 3)) + ' – ' + T.date(b.getUTCDate(), M(b).slice(0, 3));
    return `<div class="wk"><div><button class="arrow" data-act="week" data-v="-1" aria-label="${P.prev}">${ic('prev')}</button><span>${range}</span><button class="arrow" data-act="week" data-v="1" aria-label="${P.nextW}">${ic('next')}</button></div>${right || ''}</div>`;
  };
  const toNow = (n) => { const c = now(); return n !== c.n && (st.off || dow(c.n) < 5) && !(dow(c.n) > 4 && st.off === 1 && !st.day) ? `<button class="btn sm" data-act="today">${dow(c.n) < 5 ? T.plan.today : T.plan.near}</button>` : ''; };
  // Lineyka oynasi: kunduzgi 10:00–17:00, kechki 18:00–20:50
  const span = () => (G().eve ? [1066, 1262] : [576, 1028]);
  let deck = null;                                     // { n, list, pos }

  function plan() {
    const P = T.plan;
    if (!known()) return `<header class="head"><div class="grow"><h1>${P.title}</h1><p>${T.pickG.none}</p></div></header><div class="empty" style="margin-top:18px">${ISO.tower({ win: (f, i) => ((f * 3 + i * 7) % 11 === 0 ? 1 : 0) })}<h3>${T.pickG.t}</h3><p>${T.pickG.x}</p><button class="btn pri" style="margin-top:18px" data-act="edit">${T.pickG.b}</button></div>`;
    if (st.cross) return cross();
    const { c, mon, n } = planDay();
    const head = `<header class="head"><div class="grow"><h1>${P.titles[st.view]}</h1><p>${esc(groupLine())}</p></div><div class="seg" role="group" aria-label="${P.view}">${P.views.map((v, i) => `<button data-act="view" data-v="${i}" aria-pressed="${st.view === i}">${v}</button>`).join('')}</div></header>
      ${weekRow(mon, `<button class="btn sm link" data-act="cross">${ic('link')}${P.common}</button>`)}`;
    const foot = `<p class="note">${esc(T.sample(groupName(G().name)))}</p>`;
    if (st.view) return head + weekGrid(mon, c) + foot;

    const L = lessons(n), today = n === c.n;
    const days = [0, 1, 2, 3, 4].map((d) => { const k = mon + d, l = lessons(k); return `<button data-act="day" data-v="${d}" class="${k === c.n ? 'today' : ''}" aria-pressed="${st.day === d}" aria-label="${T.days[d]}, ${dm(k)}, ${l.length ? P.count(l.length) : P.none}">${T.short[d]}<b class="num">${dateOf(k).getUTCDate()}</b><em>${'<i></i>'.repeat(l.length)}</em></button>`; }).join('');
    const top = `${head}<div class="days slim">${days}</div><div class="dh line"><div><h2>${dayTitle(n)}</h2><p>${L.length ? P.range(L.length, D.SLOTS[L[0][0]][0], D.SLOTS[L[L.length - 1][0]][1]) : P.none}</p></div>${toNow(n)}</div>`;
    if (!L.length) {
      deck = null;
      const nd = nextDay(n), hol = holiday(n), nl = nd && lessons(nd)[0];
      return `${top}<div class="empty" id="swipe">${ISO.tower({ win: (f, i) => ((f * 3 + i * 7) % 11 === 0 ? 1 : 0) })}<h3>${hol ? P.holT : today ? P.emptyT : P.emptyD(T.days[dow(n)])}</h3><p>${hol ? P.holX : P.emptyX}</p>${nl ? `<button class="nx press" data-act="goday" data-v="${nd}"><span><small>${P.nextC}</small><b>${T.days[dow(nd)]}, ${D.SLOTS[nl[0]][0]}</b></span>${roomBig(nl[2])}</button>` : ''}</div>${foot}`;
    }
    const list = TM.items(ivs(L)), auto = today ? TM.current(list, c.m) : 0;
    if (!deck || deck.n !== n || deck.list.length !== list.length) st.card = null;
    const pos = st.card === null ? auto : st.card;
    deck = { n, list, pos };
    return `${top}${ruler(list, L, today ? c.m : null, pos)}
      <div class="stk" id="swipe" role="group" aria-label="${P.stack}">${list.map((x, i) => card(x, i, L, n, today ? c.m : null, auto)).join('')}<div class="pips" aria-hidden="true">${list.map(() => '<i></i>').join('')}</div></div>${foot}`;
  }

  /* Vaqt lineykasi: shkala, darslar, bo‘sh vaqt va hozirgi vaqt ignasi */
  function ruler(list, L, m, pos) {
    const [A, B] = span(), at = (t) => ((Math.max(A, Math.min(B, t)) - A) / (B - A) * 100).toFixed(2) + '%';
    let tk = ''; for (let t = Math.ceil(A / 10) * 10; t <= B; t += 10) tk += `<i class="${t % 60 ? t % 30 ? '' : 'h' : 'f'}" style="left:${at(t)}"></i>`;
    const seg = list.map((x, i) => { const b = x.b === null ? B : x.b; return x.a >= B ? '' : `<b class="${x.k === 'l' ? '' : 'g'}" data-i="${i}" style="left:${at(x.a)};width:calc(${at(b)} - ${at(x.a)} - 2px)"></b>`; }).join('');
    const marks = [...L.map(from), to(L[L.length - 1])].map((t) => `<span class="num" style="left:${at(t)}">${hhmm(t)}</span>`).join('');
    const pin = m !== null && m >= A && m <= B ? `<s style="left:${at(m)}"><em class="num">${hhmm(m)}</em></s>` : '';
    return `<div class="rul${pin ? '' : ' nopin'}" id="rul" tabindex="0" role="slider" aria-label="${T.plan.ruler}" aria-valuemin="1" aria-valuemax="${list.length}" aria-valuenow="${pos + 1}"><div class="tk">${tk}</div><div class="sg">${seg}</div>${marks}${pin}</div>`;
  }

  /* Stekdagi bitta karta: old ko‘rinishi (.full) va orqada turgandagi qatori (.peek) */
  function card(x, i, L, n, m, auto) {
    const P = T.plan, l = L[x.i], past = m !== null && x.b !== null && x.b <= m, on = m !== null && x.a <= m && (x.b === null || m < x.b);
    const peek = (t, name, r) => `<button class="peek" data-act="card" data-v="${i}"><b class="num">${t}</b><span>${name}</span>${r ? `<em class="num">${r}</em>` : ''}</button>`;
    if (x.k === 'l') {
      const f = (m - x.a) / (x.b - x.a), ty = typeText(l), nm = subjText(l), r = !l[2] ? '' : l[2] === D.LIB ? T.lib : T.roomN(l[2]);
      const lab = past ? P.done : on ? P.now : m !== null && i === auto ? P.nextC : para(l);
      const foot = on ? `<span class="bar"><i style="--p:${pct(f)}"></i></span><span class="ft num"><span>${Math.floor(f * 100)}%</span><span>${T.home.left(x.b - m)}</span></span>`
        : `<span class="ft"><span>${lab === para(l) ? esc(ty) : para(l) + (ty ? ', ' + esc(ty).toLowerCase() : '')}</span><span>${m !== null && i === auto ? T.home.soon(x.a - m) : ''}</span></span>`;
      return `<article class="cd${past ? ' past' : ''}${on || (m !== null && i === auto) ? ' hot' : ''}"><button class="full" data-act="lesson" data-v="${n}:${x.i}"><span class="k"><span>${lab}, ${T.floor(D.floorOf(l[2])).toLowerCase()}</span>${r ? `<span class="rm-chip num">${r}</span>` : ''}</span><b class="n${nm.length > 40 ? ' lg' : ''}">${esc(nm)}</b><span class="tm num">${D.SLOTS[l[0]].join('–')}</span>${foot}</button>${peek(hhmm(x.a), esc(nm), l[2] === D.LIB ? T.lib : l[2])}<i class="shade"></i></article>`;
    }
    const end = x.k === 'e', len = end ? 0 : x.b - x.a, q = (act, icon, t, v) => `<button class="press" data-act="${act}"${v ? ` data-v="${v}"` : ''}>${ic(icon)}${t}</button>`;
    const evening = x.a >= 1200, nx = end ? nextDay(n) : null, nl = end ? nx && lessons(nx)[0] : l;
    const chips = [(end || len >= 60) && m !== null ? q('tab', 'time', T.tabs[3], '3') : '', !past && !(end && evening) ? q('free', 'door', P.freeRoom, n + ':' + x.a + ':' + (end ? x.a + 80 : x.b)) : '', !end ? q('canteen', 'cup', P.canteen) : ''].join('');
    const t1 = end ? (on ? P.after : P.endAt(hhmm(x.a))) : P.freeFor(len), t2 = end ? (evening ? P.rest : P.what) : `<span class="num">${hhmm(x.a)}–${hhmm(x.b)}</span>, ${len === 40 ? P.bigS : P.gapS}`;
    const then = nl ? `<p class="then"><span>${end ? T.days[dow(nx)] : P.then}, <span class="num">${D.SLOTS[nl[0]][0]}</span></span><b>${esc(subjText(nl))}</b></p>` : '';
    return `<article class="cd free${past ? ' past' : ''}"><div class="full"><span class="k"><span>${past ? P.done : on ? P.now : P.free}</span>${on && !end ? `<span class="num">${T.home.left(x.b - m)}</span>` : ''}</span><b class="n">${t1}</b><span class="tm">${t2}</span>${chips ? `<div class="qs">${chips}</div>` : ''}${then}</div>${peek(hhmm(x.a), end ? P.endS : P.freeFor(len))}<i class="shade"></i></article>`;
  }

  /* Stek harakati. Faqat transform va opacity, sahifa qayta chizilmaydi. */
  const CH = 200, UP = 48, STRIP = [0, 50, 96, 108];
  const lite = () => !want3D();
  const lerp = (a, x) => { const i = Math.min(a.length - 1, Math.floor(x)), j = Math.min(a.length - 1, i + 1); return a[i] + (a[j] - a[i]) * (x - i); };
  function place(pos, still) {
    const s = $('.stk'); if (!s || !deck) return;
    s.classList.toggle('still', !!still); s.classList.toggle('lite', lite());
    const flat = lite(), top = UP * Math.max(0, Math.min(1, pos)), k = Math.round(pos);
    $$('.cd', s).forEach((e, i) => {
      const p = i - pos, a = Math.abs(p), sc = flat ? 1 : 1 - Math.min(3, a) * 0.055;
      const y = p >= 0 ? top + lerp(STRIP, Math.min(3, p)) + CH * (1 - sc) : top - UP * Math.min(1, a);
      e.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
      e.style.zIndex = 20 - Math.round(a * 2);
      e.style.opacity = p < -1 ? Math.max(0, 2 + p) : p > 3 ? 0 : 1;
      e.style.setProperty('--f', Math.max(0, 1 - a * 2).toFixed(2)); e.style.setProperty('--k', Math.max(0, Math.min(1, a * 2 - 1)).toFixed(2)); e.style.setProperty('--s', (Math.min(3, a) * 0.17).toFixed(2));
      e.classList.toggle('up', p < 0); e.classList.toggle('front', i === k);
      const f = $('.full', e), pk = $('.peek', e), near = i !== k && p > -1.5 && p < 2.5;
      f.inert = i !== k; pk.inert = !near; pk.tabIndex = near ? 0 : -1;
    });
    $$('.pips i', s).forEach((e, i) => e.classList.toggle('on', i === k));
    $$('#rul .sg b').forEach((e) => e.classList.toggle('on', +e.dataset.i === k));
    const r = $('#rul'); if (r) { const x = deck.list[k]; r.setAttribute('aria-valuenow', k + 1); r.setAttribute('aria-valuetext', hhmm(x.a) + ', ' + ($$('.cd', s)[k].querySelector('.n').textContent)); }
  }
  function mountStack() {
    const s = $('.stk'); if (!s || !deck) return;
    const n = deck.list.length; let h = 0;
    for (let i = 0; i < n; i++) h = Math.max(h, (i ? UP : 0) + CH + lerp(STRIP, Math.min(3, n - 1 - i)));
    s.style.height = h + 'px'; place(deck.pos, true); void s.offsetWidth; s.classList.remove('still');
    let t = null;
    s.addEventListener('touchstart', (e) => { t = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, on: 0, at: e.timeStamp } : null; }, { passive: true });
    s.addEventListener('touchmove', (e) => {
      if (!t || t.on < 0) return;
      const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
      if (!t.on) {
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        const to = deck.pos + (dy < 0 ? 1 : -1);
        // Karta dock ostida yoki tepada qolgan bo‘lsa, avval sahifa suriladi
        const cr = $('.cd.front', s).getBoundingClientRect(), hid = dy < 0 ? cr.bottom > $('#dock').getBoundingClientRect().top && pane.scrollTop < pane.scrollHeight - pane.clientHeight - 2 : cr.top < pane.getBoundingClientRect().top && pane.scrollTop > 0;
        t.on = !hid && Math.abs(dy) > Math.abs(dx) && to >= 0 && to < n && e.cancelable ? 1 : -1;     // chetki kartada sahifa odatdagidek suriladi
        if (t.on < 0) return;
      }
      if (e.cancelable) e.preventDefault();
      t.dy = dy; if (!lite()) { drag = true; place(Math.max(0, Math.min(n - 1, deck.pos + Math.max(-1, Math.min(1, -dy / 150)))), true); }
    }, { passive: false });
    const up = (e) => { if (!t) return; const g = t; t = null; drag = false; if (g.on !== 1) return; const v = (g.dy || 0) / Math.max(1, e.timeStamp - g.at), go = e.type !== 'touchcancel' && (Math.abs(g.dy) > 55 || Math.abs(v) > 0.4); void s.offsetWidth; pickCard(deck.pos + (go ? (g.dy < 0 ? 1 : -1) : 0)); };
    s.addEventListener('touchend', up); s.addEventListener('touchcancel', up);
    const r = $('#rul'), hit = (e) => {
      const b = r.getBoundingClientRect(), [A, B] = span(), m = A + (e.clientX - b.left) / b.width * (B - A);
      const d = deck.list.map((x) => (m < x.a ? x.a - m : x.b !== null && m > x.b ? m - x.b : 0)); pickCard(d.indexOf(Math.min(...d)));
    };
    r.addEventListener('pointerdown', (e) => { try { r.setPointerCapture(e.pointerId); } catch (_) {} hit(e); });
    r.addEventListener('pointermove', (e) => { if (e.buttons) hit(e); });
  }
  let drag = false;
  function pickCard(i) {
    if (!deck) return; i = Math.max(0, Math.min(deck.list.length - 1, i));
    if (i !== deck.pos) { haptic(); deck.pos = st.card = i; }
    place(i);
  }

  /* Bo‘sh xona: oraliq ichida band emas, keyingi parada ham bo‘shi oldinda, xonalarga yaqini oldinda */
  function freeRooms(d, a, b, near) {
    const S = D.SLOTS.map((s, i) => [mins(s[0]), mins(s[1]), i]), over = S.filter((s) => s[0] < b && s[1] > a), next = S.find((s) => s[0] >= b);
    const till = (no) => { const k = S.find((s) => s[0] >= a && busy(d, s[2], no)); return k ? k[0] : null; };
    const far = (r) => (near || []).reduce((n, x) => n + (x && x !== D.LIB ? Math.abs(r.floor - D.floorOf(x)) * 100 + Math.abs((r.no % 100) - (x % 100)) : 0), 0);
    return D.ROOMS.filter((r) => r.type < 2 && !over.some((s) => busy(d, s[2], r.no))).map((r) => ({ r, till: till(r.no), stay: !next || !busy(d, next[2], r.no) })).sort((x, y) => y.stay - x.stay || far(x.r) - far(y.r));
  }
  const nearOf = (L, a, b) => { const x = L.find((l) => from(l) >= b) || [...L].reverse().find((l) => to(l) <= a); return x && x[2]; };

  /* ---------- 2b. Guruhlar kesishmasi ---------- */
  const peers = () => D.GROUP_LIST.filter((g) => D.GROUPS[g].eve === G().eve && g !== G().name);
  const peer = () => { const p = store.get('peer', ''); return peers().includes(p) ? D.GROUPS[p] : null; };
  const lessonsFor = (g, n) => (dow(n) > 4 || holiday(n) ? [] : g.week[dow(n)]);
  function cross() {
    const X = T.cross, { mon, n } = planDay(), A = G(), B = peer(), pill = (g, you) => { const [no, mj] = split(g.name); return `<b class="num">${no}${you ? ` <span>${X.you}</span>` : ''}</b><small>${esc(mj)}</small>`; };
    const head = `<header class="head back"><button class="arrow" data-act="uncross" aria-label="${X.back}">${ic('prev')}</button><div class="grow"><h1>${X.title}</h1><p>${dayTitle(n)}</p></div></header>
      <div class="pair"><div class="pl a">${pill(A, 1)}</div>${ic('link')}<button class="pl b press" data-act="peers"${B ? ` aria-label="${esc(groupName(B.name))}, ${X.change}"` : ''}>${B ? pill(B) : `<b>${X.pick}</b><small>${X.pickS}</small>`}</button></div>`;
    if (!B) return `${head}<div class="empty" style="margin-top:16px"><h3>${X.noneT}</h3><p>${X.noneX}</p><button class="btn pri" data-act="peers">${X.pick}</button></div>`;
    const at = (k) => TM.common(ivs(lessonsFor(A, k)), ivs(lessonsFor(B, k)));
    const days = [0, 1, 2, 3, 4].map((d) => { const k = mon + d, c = at(k), b = c.best; return `<button data-act="day" data-v="${d}" class="${k === now().n ? 'today' : ''}" aria-pressed="${st.day === d}" aria-label="${T.days[d]}, ${dm(k)}${b ? ', ' + X.bridge + ' ' + T.dur(b[1] - b[0]) : ''}">${T.short[d]}<b class="num">${dateOf(k).getUTCDate()}</b><em class="num">${b ? X.short(b[1] - b[0]) : ''}</em></button>`; }).join('');
    const La = lessonsFor(A, n), Lb = lessonsFor(B, n), c = at(n), na = split(A.name)[0], nb = split(B.name)[0], twin = na === nb, eve = A.eve;
    const top = `${head}${weekRow(mon, toNow(n))}<div class="days slim cm">${days}</div>`;
    if (!La.length && !Lb.length) return `${top}<div class="empty" id="swipe" style="margin-top:16px"><h3>${holiday(n) ? T.plan.holT : X.bothOffT}</h3><p>${holiday(n) ? T.plan.holX : X.bothOffX}</p></div>`;

    // Kesim: 1 daqiqa = 1.15px
    const all = [...La, ...Lb], t0 = eve ? 1050 : 600, t1 = Math.max(...all.map(to)), px = (t) => ((t - t0) * 1.15).toFixed(1), tail = c.after && !eve ? 66 : 0;
    const used = [...new Set(all.map((l) => l[0]))].sort((a, b) => a - b), row = (a, b) => `top:${px(a)}px;height:${((b - a) * 1.15).toFixed(1)}px`;
    const lane = (L, cls, who) => `<div class="lane ${cls}" role="list" aria-label="${esc(who)}">${!L.length ? `<div class="vo" style="${row(mins(D.SLOTS[used[0]][0]), t1)}">${T.plan.none}</div>` : used.map((s) => { const l = L.find((x) => x[0] === s), r = row(mins(D.SLOTS[s][0]), mins(D.SLOTS[s][1])); return l ? `<div class="bl" role="listitem" style="${r}"><span>${esc(subjText(l))}</span><b class="num">${!l[2] ? '' : l[2] === D.LIB ? T.lib : T.roomN(l[2])}</b></div>` : `<div class="vo" role="listitem" style="${r}">${X.free}</div>`; }).join('')}</div>`;
    const hrs = used.map((s) => `<span class="num" style="top:${px(mins(D.SLOTS[s][0]))}px">${D.SLOTS[s][0]}</span>`).join('') + (c.after ? `<span class="num" style="top:${px(t1)}px">${hhmm(t1)}</span>` : '');
    const br = c.inner.map(([a, b]) => `<div class="brg${b - a > 60 ? ' tall' : ''}" style="top:${(+px(a) + 3).toFixed(1)}px;height:${((b - a) * 1.15 - 6).toFixed(1)}px"><b>${X.bridge}</b><span class="num">${T.dur(b - a)}, ${hhmm(a)}–${hhmm(b)}</span></div>`).join('')
      + (c.after ? eve ? `<div class="brg soft" style="${row(1050, 1076)}"><b>${X.before('18:00')}</b></div>` : `<div class="brg soft" style="top:${(+px(t1) + 8).toFixed(1)}px;height:${tail - 8}px"><b>${X.afterT(hhmm(t1))}</b><span>${X.afterX}</span></div>` : '');
    const one = c.offA || c.offB ? `<p class="info">${c.offA ? X.offMe(twin ? groupName(B.name) : nb, hhmm(t1)) : X.offHim(twin ? groupName(B.name) : nb, hhmm(t1))}</p>` : !c.inner.length ? `<p class="info">${eve ? X.noneEve : X.noneIn}</p>` : '';
    let meet = '';
    // Bugun o‘tib ketgan vaqt taklif qilinmaydi
    const t = now(), m = n === t.n ? t.m : n < t.n ? 1440 : 0, inn = c.best && c.best[1] > m ? c.best : null, start = Math.max(c.after || 0, m);
    if (c.after && (inn || (eve ? m < 1080 : start < 1200))) {
      const w = inn || (eve ? [1000, 1080] : [start, start + 80]), R = freeRooms(dow(n), w[0], w[1], [nearOf(La, w[0], w[1]), nearOf(Lb, w[0], w[1])])[0];
      meet = `<div class="meet"><span>${X.meet}<small class="num">${inn ? hhmm(w[0]) + '–' + hhmm(w[1]) : eve ? X.before('18:00') : X.from(hhmm(w[0]))}</small></span>${R ? `<button class="press num" data-act="free" data-v="${n}:${w[0]}:${w[1]}:1">${T.roomN(R.r.no)}</button>` : ''}${inn ? `<button class="press" data-act="canteen">${T.plan.canteen}</button>` : ''}</div>`;
    }
    return `${top}${one}<div class="cut" id="swipe" style="height:${(+px(t1) + tail).toFixed(0)}px"><div class="hr">${hrs}</div>${lane(La, 'a', groupName(A.name))}${lane(Lb, 'b', groupName(B.name))}${br}</div>${meet}<p class="note">${X.note}</p>`;
  }
  function peerRows(s) {
    const k = normGroup(s), cur = peer(), L = peers().filter((g) => !k || normGroup(g + ' ' + groupName(g)).includes(k));
    return L.length ? L.map((g) => { const [no, mj] = split(g); return `<button data-act="peer" data-v="${esc(g)}" aria-pressed="${!!cur && cur.name === g}"><b class="num">${no}</b><span>${esc(mj)}</span></button>`; }).join('') : `<p class="info">${T.cross.miss}</p>`;
  }
  function weekGrid(mon, c) {
    const P = T.plan, D5 = [0, 1, 2, 3, 4];
    let g = '<span></span>' + D5.map((d) => `<button class="h${mon + d === c.n ? ' today' : ''}" data-act="goday" data-v="${mon + d}">${T.short[d]}<b class="num">${dateOf(mon + d).getUTCDate()}</b></button>`).join('');
    G().slots.forEach((s) => {
      g += `<span class="s num"><b>${D.SLOTS[s][0]}</b>${D.SLOTS[s][1]}</span>`;
      D5.forEach((d) => {
        const L = lessons(mon + d), i = L.findIndex((l) => l[0] === s), l = L[i];
        if (!l) { g += '<span class="c"></span>'; return; }
        const on = mon + d === c.n && from(l) <= c.m && c.m < to(l);
        const cell = !l[2] ? `<b class="num">${T.noRoomShort}</b>` : l[2] === D.LIB ? ic('home').replace(IC.home, 'M12 7c-2-1.700-4.700-2-8-2v13c3.300 0 6 .3 8 2 2-1.700 4.700-2 8-2V5c-3.300 0-6 .3-8 2zM12 7v13') : `<b class="num">${esc(l[2])}</b>`;
        g += `<button class="c press${on ? ' on' : ''}" data-act="lesson" data-v="${mon + d}:${i}" aria-label="${T.days[d]}, ${D.SLOTS[s][0]}, ${esc(subjText(l))}, ${esc(where(l[2]))}">${cell}<span>${esc(abbrText(l))}</span></button>`;
      });
    });
    const total = D5.reduce((n, d) => n + lessons(mon + d).length, 0);
    return `<div class="dh"><h2>${P.week(total)}</h2></div><div class="grid5">${g}</div>`;
  }

  /* ---------- 3. Xonalar ---------- */
  function rooms() {
    const X = T.rooms, R = roomDay(), s = st.slot === null || (R.live && st.slot < R.cur) ? R.cur : st.slot, d = R.d, free = freeAt(d, s), best = bestRoom(d, s);
    const mine = lessons(R.n).find((l) => l[0] === s);
    const uName = (no) => { const u = until(d, s, no); return u === END ? X.untilEnd : X.until(D.SLOTS[u][0]); };
    const fl = st.floor === null ? (best ? best.r.floor : 1) : st.floor;
    const info = !R.live ? (R.over ? X.overT : X.restT)(T.days[d]) : mine ? X.mine(where(mine[2])) : !R.running && s === R.cur ? X.brk(D.SLOTS[s][0]) : '';
    const slots = D.SLOTS.map((t, i) => { const past = R.live && i < R.cur, isNow = R.running && i === R.cur; return `<button data-act="slot" data-v="${i}" class="${isNow ? 'now' : ''}" ${past ? 'disabled' : ''} aria-pressed="${i === s}">${isNow ? X.now : i > 3 ? T.mode.eve : T.para(i + 1)}<b class="num">${t[0]}</b>${past ? X.past : X.free(freeAt(d, i).length)}</button>`; }).join('');
    const from = st.wasFloor, move = from !== fl || st.wasSlot !== s; st.wasFloor = fl; st.wasSlot = s;
    const isBest = (r) => best && r.no === best.r.no && !mine;
    const list = D.ROOMS.filter((r) => r.floor === fl).map((r) => ({ no: r.no, type: r.type, free: !busy(d, s, r.no), best: isBest(r) }));
    const n = list.filter((r) => r.free).length;
    return `<header class="head"><div class="grow"><h1>${X.title}</h1><p>${T.days[d]}, ${dm(R.n)}</p></div></header>
      <div class="hs slots" role="group" aria-label="${X.slot}" id="slots">${slots}</div>
      ${info ? `<p class="info">${info}</p>` : ''}
      ${best && !mine ? `<button class="bestr press" data-act="room" data-v="${best.r.no}"><span class="l">${best.next ? X.best : X.longest}</span><span class="big num">${best.r.no}</span><span><b>${uName(best.r.no)}</b>${T.floor(best.r.floor)}${best.next ? '. ' + X.why(D.SLOTS[best.next[0]][0], where(best.next[2])) : ''}</span></button>` : ''}
      <section class="bldg">${ISO.section({ floors: D.FLOORS, sel: fl, rooms: list, from, move, picked: st.room })}
        <p class="lgd"><span><i></i>${X.isFree}</span><span><i class="b"></i>${X.busy}</span>${best && !mine ? `<span><i class="g"></i>${best.next ? X.best : X.longest}</span>` : ''}</p>
        <div class="floors" role="group" aria-label="${X.floor}">${[...D.FLOORS].reverse().map((f) => `<button data-act="floor" data-v="${f}" aria-pressed="${f === fl}" aria-label="${T.floor(f)}"><b>${f}</b>${X.free(D.ROOMS.filter((r) => r.floor === f && !busy(d, s, r.no)).length)}</button>`).join('')}</div></section>
      <section class="sec" style="margin-top:18px"><div class="sec-h"><h2>${T.floor(fl)}</h2><span>${X.count(n, list.length)}</span></div>
        <div class="rl">${list.sort((a, b) => b.free - a.free).map((r) => { const u = until(d, s, r.no); return `<button class="press ${r.free ? '' : 'off'}${st.room === r.no ? ' sel' : ''}" data-act="room" data-v="${r.no}"><b class="num">${r.no}</b><em>${r.free ? (u === END ? X.untilEnd : X.until(D.SLOTS[u][0])) : X.busy}</em>${X.types[r.type]}</button>`; }).join('')}</div></section>
      <p class="note">${X.source}</p>`;
  }

  /* ---------- 4. Fokus ---------- */
  const F = Object.assign({ state: 'idle', kind: 'focus', mins: 25, end: 0, left: 0, place: '' }, store.get('focus', {}));
  const BREAK = { 15: 3, 25: 5, 50: 10 };
  const fLeft = () => (F.state === 'run' ? Math.max(0, Math.ceil((F.end - Date.now()) / 1000)) : F.state === 'pause' ? F.left : F.mins * 60);
  const fTotal = () => (F.kind === 'break' ? BREAK[F.mins] : F.mins) * 60;
  const fDone = () => (F.state === 'done' ? F.mins : F.state === 'idle' ? 0 : Math.floor((fTotal() - fLeft()) / 60));
  const fSave = () => store.set('focus', F);
  const litWin = (f, i, cols, scale) => { const k = (f - 1) * cols + i, on = fDone() * (scale || 1); return k < Math.floor(on) - 1 ? 2 : k < Math.floor(on) ? 4 : k === Math.floor(on) && (F.state === 'run' || F.state === 'idle') ? 3 : 0; };
  const fmt = (s) => num(Math.floor(s / 60)) + ':' + num(s % 60);
  function logFocus(m) { if (m < 1) return; const L = store.get('log', {}), k = now().n; L[k] = (L[k] || 0) + m; store.set('log', L); }
  function fFinish() {
    if (F.kind === 'break') { F.kind = 'focus'; F.state = 'idle'; } else { logFocus(F.mins); F.state = 'done'; }
    fSave(); haptic('success');
  }
  function weekLog() { const L = store.get('log', {}), c = now(), mon = c.n - dow(c.n); return [0, 1, 2, 3, 4, 5, 6].map((d) => L[mon + d] || 0); }
  function focusIso() {
    const cols = F.mins / 5, brk = F.kind === 'break';
    return ISO.tower({ W: 104, D: 76, FH: 23, cols, full: F.state === 'done' || brk, win: (f, i) => (brk || F.state === 'done' ? 2 : litWin(f, i, cols)) });
  }
  const glow = () => (F.kind === 'break' || F.state === 'done' ? 1 : (0.18 + 0.82 * fDone() / F.mins).toFixed(2));
  function focusSub() { const X = T.focus; return F.kind === 'break' ? X.brkX : F.state === 'idle' ? X.ready(F.mins) : F.state === 'done' ? X.doneX(F.mins) : X.lit(fDone(), F.mins); }
  function focus() {
    const X = T.focus, brk = F.kind === 'break', wk = weekLog(), sum = wk.reduce((a, b) => a + b, 0), td = dow(now().n);
    const act = F.state === 'idle' ? `<div class="seg lens" role="group" aria-label="${X.len}">${[15, 25, 50].map((m) => `<button data-act="len" data-v="${m}" aria-pressed="${F.mins === m}">${m} ${X.min}</button>`).join('')}</div><div class="fbtn"><button class="btn pri" data-act="fstart">${X.start}</button></div>`
      : F.state === 'done' ? `<div class="fbtn"><button class="btn sec" data-act="freset">${X.again}</button><button class="btn pri" data-act="fbreak">${X.brkGo(BREAK[F.mins])}</button></div>`
        : `<div class="fbtn"><button class="btn sec" data-act="fstop">${X.stop}</button><button class="btn pri" data-act="fpause">${F.state === 'run' ? X.pause : X.resume}</button></div>`;
    return `<div class="fx"><header class="head"><div class="grow"><h1>${brk ? X.brk : X.title}</h1><p>${X.sub}</p></div></header>
      <div id="fiso" style="--g:${glow()}">${focusIso()}</div>
      ${F.state === 'done' ? `<h2 style="text-align:center;font-size:28px;margin:10px 0 6px">${X.doneT}</h2>` : `<div class="time num" id="ftime" role="timer">${fmt(fLeft())}</div>`}<p class="dim" id="fsub" style="text-align:center;font-size:14px">${focusSub()}</p>
      ${F.place && !brk ? `<span class="chip place">${X.place(F.place)}</span>` : ''}${act}
      <section class="week"><div class="sec-h" style="margin:0"><h2>${X.week}</h2><span>${X.total(sum)}</span></div><div class="cols">${wk.map((m, i) => `<div class="${i === td ? 'cur' : ''}"><span class="stack">${[0, 1, 2, 3, 4].map((k) => `<i class="${m > k * 25 ? 'on' : ''}"></i>`).join('')}</span>${T.short[i]}</div>`).join('')}</div><p class="note" style="margin-top:12px">${X.saved}</p></section></div>`;
  }

  /* ---------- 5. Profil ---------- */
  function profile() {
    const X = T.me, total = G().week.reduce((n, d) => n + d.length, 0), sum = weekLog().reduce((a, b) => a + b, 0);
    return `<header class="head"><div class="grow"><h1>${X.title}</h1><p>${esc(groupLine())}</p></div></header>
      <div class="me-card"><div class="idc-wrap">${idCard()}</div>${picker()}</div>
      <div class="stats"><div><b class="num">${known() ? X.lessons(total) : '—'}</b>${X.stats[0]}</div><div><b>${T.dur(sum)}</b>${X.stats[1]}</div></div>
      <div class="list">
        <div class="row"><span>${X.lang}</span><div class="seg" role="group" aria-label="${X.lang}">${langSeg()}</div></div>
        <div class="row"><span>${X.fx}<small>${X.fxX[st.fx]}</small></span><div class="seg" role="group" aria-label="${X.fx}">${['auto', '3d', '2d'].map((k, i) => `<button data-act="fx" data-v="${k}" aria-pressed="${st.fx === k}">${X.fxs[i]}</button>`).join('')}</div></div>
        <button class="row" data-act="replay"><span>${X.replay}</span>${ic('turn')}</button>
        <button class="row" data-act="edit"><span>${X.edit}</span>${ic('next')}</button>
        <button class="row" data-act="site"><span>${X.site}<small>iusi.uz</small></span>${ic('out')}</button>
        <div class="row"><span>${X.note}</span><span class="chip">${X.soon}</span></div>
      </div><p class="note">${X.about}</p>`;
  }
  const langSeg = () => ['uz', 'ru'].map((l) => `<button data-act="lang" data-v="${l}" aria-pressed="${st.lang === l}">${l === 'uz' ? 'O‘z' : 'Рус'}</button>`).join('');

  /* ---------- Pastki oyna ---------- */
  function sheet() {
    const s = st.sheet; if (!s) return '';
    const head = (h, p) => `<div class="sh"><div><h2 id="sheetT">${h}</h2>${p ? `<p>${p}</p>` : ''}</div><button class="x press" data-act="close" aria-label="${T.close}">${ic('x')}</button></div>`;
    if (s.type === 'edit') {
      const c = (me.course.match(/\d/) || ['1'])[0];
      return `${head(T.edit.title)}<div class="fld"><label for="iName">${T.edit.name}</label><input id="iName" maxlength="60" autocomplete="name" value="${esc(me.name)}"></div>
        <div class="fld"><label>${T.edit.course}</label><div class="seg" id="iCourse">${[1, 2, 3, 4].map((n) => `<button data-act="course" data-v="${n}" aria-pressed="${+c === n}">${n}</button>`).join('')}</div></div>
        <div class="fld"><label for="iGroup">${T.edit.group}</label><select id="iGroup">${known() ? '' : `<option value="" selected>${T.pickG.t}</option>`}${[false, true].map((e) => `<optgroup label="${T.mode[e ? 'eve' : 'day']}">${D.GROUP_LIST.filter((g) => D.GROUPS[g].eve === e).map((g) => `<option value="${esc(g)}"${g === G().name ? ' selected' : ''}>${esc(groupName(g))}</option>`).join('')}</optgroup>`).join('')}</select></div>
        <div class="two"><button class="btn sec" data-act="close">${T.cancel}</button><button class="btn pri" data-act="save">${T.save}</button></div>`;
    }
    if (s.type === 'lesson') {
      const l = lessons(s.n)[s.i], f = D.floorOf(l[2]), ty = typeText(l);
      return `${head(esc(subjText(l)), T.days[dow(s.n)] + ', ' + dm(s.n) + ', ' + para(l) + (ty ? ' · ' + esc(ty) : ''))}<div class="where"><div>${roomBig(l[2])}<p><b class="num">${D.SLOTS[l[0]].join('–')}</b><br>${T.floor(f)}</p></div>${f ? ISO.tower({ hot: f }) : ISO.tower({})}</div><p class="note" style="margin:0">${esc(T.sample(groupName(G().name)))}</p>`;
    }
    if (s.type === 'canteen') return `${head(T.canteen.t, T.canteen.s)}<div class="where"><div><div class="big num">${T.roomH(CANTEEN.no)}</div><p><b>${T.canteen.open(CANTEEN.open)}</b><br>${T.canteen.floor(CANTEEN.floor)}</p></div>${ISO.tower({ hot: CANTEEN.floor })}</div>`;
    if (s.type === 'peers') return `${head(T.cross.pick, T.cross.pool(peers().length, G().eve))}<div class="fld"><label for="iPeer">${T.cross.find}</label><input id="iPeer" type="search" maxlength="40" autocomplete="off" enterkeyhint="search"></div><div class="prs" id="prs">${peerRows('')}</div>`;
    if (s.type === 'free') {
      const B = s.meet && peer(), L = freeRooms(dow(s.n), s.a, s.b, [nearOf(lessons(s.n), s.a, s.b), B && nearOf(lessonsFor(B, s.n), s.a, s.b)]).slice(0, 5), P = T.plan;
      return `${head(s.meet ? T.cross.meetT : P.freeT, T.days[dow(s.n)] + ', ' + dm(s.n) + ', <span class="num">' + P.fromT(hhmm(s.a)) + '</span>')}<div class="frs">${L.map((x) => `<div><b class="num">${x.r.no}</b><span><b>${x.till === null ? T.rooms.untilEnd : T.rooms.until(hhmm(x.till))}</b>${T.floor(x.r.floor)}, ${T.rooms.types[x.r.type].toLowerCase()}</span></div>`).join('')}</div><p class="note" style="margin:0">${s.meet ? T.cross.meetX : P.freeX}</p>${s.n === now().n ? `<button class="btn pri" data-act="torooms">${T.home.freeB}</button>` : ''}`;
    }
    const X = T.rooms, r = D.ROOMS.find((x) => x.no === s.no), R = roomDay(), cur = st.tab === 2 && st.slot !== null && !(R.live && st.slot < R.cur) ? st.slot : R.cur, ok = !busy(R.d, cur, r.no), u = until(R.d, cur, r.no);
    const name = D.SPECIAL[r.no] ? D.SPECIAL[r.no][st.lang === 'uz' ? 0 : 1] : X.types[r.type];
    return `${head(name, T.days[R.d] + ', ' + dm(R.n))}<div class="where"><div><div class="big num">${r.no}</div><p><b>${ok ? (u === END ? X.untilEnd : X.until(D.SLOTS[u][0])) : X.busy}</b><br>${T.floor(r.floor)}</p></div>${ISO.tower({ hot: r.floor })}</div>
      <div class="hrs" aria-label="${X.day}">${D.SLOTS.map((t, i) => { const b = busy(R.d, i, r.no); return `<div class="${b ? 'off' : ''} ${i === cur ? 'cur' : ''}"><span class="num">${t.join('–')}</span><span>${b ? X.busy : X.isFree}</span></div>`; }).join('')}</div>
      ${ok && R.live && cur === R.cur ? `<button class="btn pri" data-act="fhere" data-v="${r.no}">${X.focus}</button>` : ''}`;
  }
  let opener = null;
  function openSheet(s) { opener = document.activeElement; st.sheet = s; $('#sheet').innerHTML = sheet(); $('#sheet').scrollTop = 0; $('#sheets').classList.add('open'); haptic(); setTimeout(() => { const x = $('#sheet .x'); if (x) x.focus({ preventScroll: true }); }, 40); sync(); }
  function closeSheet() { if (!st.sheet) return; st.sheet = null; $('#sheets').classList.remove('open'); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); sync(); }

  /* ---------- Chizish ---------- */
  const VIEWS = [home, plan, rooms, focus, profile];
  const pane = $('#pane');
  function render(o) {
    o = o || {};
    const hs = $('#hs'), x = hs ? hs.scrollLeft : 0, sl = $('#slots'), sx = sl ? sl.scrollLeft : null, y = pane.scrollTop;
    const a = pane.contains(document.activeElement) ? document.activeElement.dataset : null;
    pane.classList.remove('swap');
    pane.innerHTML = VIEWS[st.tab]();
    if (a && a.act && !o.swap) { const b = $$(`[data-act="${a.act}"]`, pane).find((e) => e.dataset.v === a.v); if (b) b.focus({ preventScroll: true }); }
    if (o.swap) { void pane.offsetWidth; pane.classList.add('swap'); pane.scrollTop = 0; } else pane.scrollTop = y;
    const h2 = $('#hs'); if (h2) { h2.style.scrollSnapType = 'none'; h2.scrollLeft = o.swap ? 0 : x; h2.style.scrollSnapType = ''; depth(); h2.addEventListener('scroll', depth, { passive: true }); }
    mountStack();
    const s2 = $('#slots'); if (s2) { const on = $('[aria-pressed=true]', s2); s2.scrollLeft = sx !== null ? sx : on ? on.offsetLeft - 18 : 0; }
    dock(); sync();
  }
  function depth() {
    const h = $('#hs'); if (!h) return;
    const A = $$('article', h), w = A[0].offsetWidth + 12, max = h.scrollWidth - h.clientWidth;
    A.forEach((a, i) => { const o = Math.max(-1, Math.min(1, (i * w - h.scrollLeft) / w)); a.style.setProperty('--o', o.toFixed(3)); a.style.setProperty('--a', Math.abs(o).toFixed(3)); });
    if (h.scrollLeft >= max - 2 && A.length > 1) { const a = A[A.length - 1]; a.style.setProperty('--o', 0); a.style.setProperty('--a', 0); }
    const k = h.scrollLeft >= max - 2 && max > 0 ? A.length - 1 : Math.round(h.scrollLeft / w);
    $$('.dots button').forEach((b, i) => (i === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  }
  function dock() {
    const d = $('#dock');
    if (d.dataset.lang !== st.lang) { d.dataset.lang = st.lang; d.setAttribute('aria-label', T.nav); d.innerHTML = ['home', 'cal', 'door', 'time', 'user'].map((n, i) => `<button data-act="tab" data-v="${i}">${ic(n)}<span>${T.tabs[i]}</span></button>`).join(''); }
    d.style.setProperty('--i', st.tab);
    $$('button', d).forEach((b, i) => { if (i === st.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); b.classList.toggle('live', i === 3 && F.state === 'run'); });
  }
  let screen = '';
  function show(id) { screen = id; const b = $('#boot'); if (b) b.remove(); $$('.scr').forEach((s) => s.classList.toggle('on', s.id === id)); $('#dockWrap').classList.toggle('on', id === 'main'); sync(); }
  function sync() { tgDo((t) => { if (st.sheet || (screen === 'main' && st.tab)) t.BackButton.show(); else t.BackButton.hide(); }); }
  tgDo((t) => t.BackButton.onClick(() => (st.sheet ? closeSheet() : st.tab === 1 && st.cross ? ACT.uncross() : go(0))));
  let tt = 0;
  function toast(m) { const e = $('#toast'); e.firstElementChild.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2200); }
  function go(i) { if (i === 1 && st.tab === 1 && st.cross) { ACT.uncross(); return; } if (i === st.tab && screen === 'main') { pane.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; } st.tab = i; st.pick = st.back = false; if (i === 1) { st.off = 0; st.day = null; st.view = 0; st.card = null; st.cross = false; } if (i === 2) { st.slot = st.floor = st.wasSlot = null; st.wasFloor = undefined; st.room = null; } haptic(); render({ swap: true }); }

  /* ---------- Kirish sahnasi ---------- */
  const gate = $('#gate');
  let g3 = null, timers = [], entering = false;
  const after = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  function want3D() {
    if (calm.matches || st.fx === '2d') return false;
    if (st.fx === '3d') return true;
    const n = navigator;
    return !((n.deviceMemory && n.deviceMemory <= 2) || (n.hardwareConcurrency && n.hardwareConcurrency <= 3) || (n.connection && n.connection.saveData));
  }
  function flat() {   // 2D ko‘rinish: xuddi shu fasad, eshiklar yon tomonga suriladi
    let s = 5; const on = () => { s = (s * 73 + 41) % 97; return s % 3 ? '#0E2147' : '#4C7DD0'; }, R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
    // Chapdan o‘ngga: g‘isht chet, teshikli panel (tagida eshik), uzun oynalar, gerbli devor, romb panjara
    let b = R(0, 0, 12, 470, '#1D3570') + R(12, 0, 150, 312, '#33528F') + `<rect x="12" width="150" height="312" fill="url(#perf)"/>` + R(162, 0, 92, 470, '#1D3570');
    for (const x of [170, 199, 228]) { for (let y = -8; y < 300; y += 52) b += R(x, y, 9, 49, on()) + R(x + 10, y, 9, 49, on()); b += R(x + 4, 350, 11, 106, '#4C7DD0'); }
    b += R(254, 0, 112, 470, '#24478A') + `<path d="M254 120h112M254 300h112M254 372h112" stroke="#122852" stroke-width="2"/><path d="M254 253h112M254 360h112M254 424h112" stroke="#DCE8FF" stroke-width="2"/>` + R(366, 0, 24, 470, '#2C539E');
    for (let y = -10; y < 470; y += 40) b += `<path d="M368 ${y}l22 40M390 ${y}l-22 40" stroke="#0E1B3C" stroke-width="4"/>`;
    const slat = (x) => { let c = R(x, 340, 20, 130, '#0C1733'); for (let k = 0; k < 5; k++) c += R(x + 1 + k * 4, 340, 2, 130, '#A9C8FF'); return c + R(x - 1, 340, 22, 4, '#DCE8FF') + R(x - 1, 400, 22, 3, '#DCE8FF') + R(x - 1, 466, 22, 4, '#DCE8FF'); };
    return `<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="perf" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M3 2h6L6 7z" fill="#1B3166"/></pattern></defs><rect width="390" height="844" fill="#0A1530"/>${b}
      <image href="assets/iusi-shield.png" x="272" y="170" width="76" height="76"/><g fill="#fff" font-family="Manrope, system-ui, sans-serif" font-weight="800" font-size="11" text-anchor="middle"><text x="310" y="268">XALQARO IJTIMOIY</text><text x="310" y="281">INNOVATSIYALAR</text><text x="310" y="294">UNIVERSITETI</text></g>
      ${R(12, 340, 150, 130, '#1E3F80')}<path d="M48 470l20-46h38l20 46z" fill="#5E8BDD"/>${R(66, 392, 42, 32, '#DCE8FF')}${[52, 68, 100, 116].map((x) => R(x, 432, 6, 34, '#A9C8FF')).join('')}
      <svg x="47" y="352" width="80" height="118" viewBox="0 0 80 118"><g class="dl"><rect width="39.500" height="118" fill="#2E64C8" opacity=".88"/><rect x="37" width="2.500" height="118" fill="#DCE8FF"/></g><g class="dr"><rect x="40.500" width="39.500" height="118" fill="#2E64C8" opacity=".88"/><rect x="40.500" width="2.500" height="118" fill="#DCE8FF"/></g></svg>
      ${R(12, 340, 35, 130, '#2A4F98')}${R(127, 340, 35, 130, '#2A4F98')}${[46, 126].map((x) => R(x, 340, 3, 130, '#0C1733')).join('')}${slat(2)}${slat(152)}
      ${R(0, 322, 254, 16, '#0C1733')}${R(14, 338, 146, 3, '#DCE8FF')}
      <path d="M0 470h390v374H0z" fill="#0B1835"/><path d="M47 470h80l60 170H-13z" fill="#2E64C8" opacity=".35"/><path d="M0 470h390" stroke="#2E64C8" stroke-width="2"/>${R(0, 470, 184, 7, '#4C69A6')}${R(0, 477, 196, 7, '#33508C')}
      <rect class="lamp" x="67" y="438" width="8" height="3" rx="1.500"/><rect class="lamp" x="99" y="438" width="8" height="3" rx="1.500"/></svg>`;
  }
  function useFlat() { if (g3) { g3.destroy(); g3 = null; } $('#gateCanvas').classList.remove('on'); $('#gateFlat').innerHTML = flat(); }
  function placeScene() { const c = $('.gate-card').getBoundingClientRect(), r = gate.getBoundingClientRect(); if (g3 && r.height && !entering) g3.ground(Math.max(0.4, Math.min(0.6, (c.top - r.top - 10) / r.height)), $('#gateTop').getBoundingClientRect().bottom - r.top + 8); }
  function drawGate() {
    const X = T.gate;
    $('#gateTop').innerHTML = `<div><h1>${X.title}</h1><p>${X.sub}</p></div><div class="seg" role="group" aria-label="${T.me.lang}">${langSeg()}</div>`;
    $('#gateCard').innerHTML = idCard(true); $('#gatePick').innerHTML = '';
    $('#gateAct').innerHTML = `<button class="btn pri" data-act="enter">${X.go}</button><button class="link" data-act="edit">${X.edit}</button>`;
    $('#skip').textContent = X.skip; $('#hello').innerHTML = `<img src="assets/iusi-shield.png" alt=""><b>${X.hi}</b><span class="dim">${esc(me.name)}</span>`;
    placeScene();
  }
  function startGate() {
    clear(); entering = false; st.back = st.pick = false; closeSheet();
    gate.className = 'scr gate build'; $('#gateFlat').innerHTML = '';
    $$('.gate-card').forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
    $('#verdict').innerHTML = '';
    drawGate(); show('gate');
    if (want3D()) {
      if (!g3) { try { g3 = window.IusiGate3D.create(freshCanvas(), 'assets/iusi-shield.png', { snow: [11, 0, 1].includes(dateOf(now().n).getUTCMonth()), onFail: useFlat }); } catch (e) { g3 = null; } }
      if (g3) { g3.reset(); placeScene(); g3.start(); $('#gateCanvas').classList.add('on'); } else useFlat();
    } else useFlat();
    after(1600, () => gate.classList.remove('build'));
  }
  function freshCanvas() { const old = $('#gateCanvas'), c = old.cloneNode(false); old.replaceWith(c); return c; }
  function enter() {
    if (entering) return; entering = true; clear();
    haptic('medium'); st.pick = st.back = false;
    $$('.picker', gate).forEach((p) => p.classList.remove('open')); $$('.idc', gate).forEach((c) => { c.classList.remove('back'); tilt(c, 0, 0); });
    gate.classList.remove('build'); gate.classList.add('busy', 'scan1');
    $('#verdict').innerHTML = ic('nfc') + `<span>${T.gate.check}</span>`;
    after(720, () => { gate.classList.replace('scan1', 'scan2'); $('#verdict').innerHTML = ic('check') + `<span>${T.gate.ok}</span>`; haptic('success'); if (g3) g3.grant(); });
    after(1150, () => {      // karta turniket o‘quvchisiga boradi
      const c = $('.gate-card'), a = $('.idc-wrap', c).getBoundingClientRect(), r = gate.getBoundingClientRect(), p = g3 ? g3.reader() : { x: 0.26, y: 0.53 };
      gate.classList.remove('scan2');
      if (g3 || !calm.matches) {
        const dx = r.left + p.x * r.width - (a.left + a.width / 2), dy = r.top + p.y * r.height - (a.top + a.height / 2);
        c.style.transformOrigin = `50% ${a.height / 2}px`;
        c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.75}px, ${dy * 0.9 - 26}px) perspective(700px) rotateX(38deg) scale(.24)`, opacity: 1, offset: 0.72 }, { transform: `translate(${dx}px, ${dy}px) perspective(700px) rotateX(72deg) scale(.13)`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' });
      } else c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
      gate.classList.add('scan2x');
    });
    after(1560, () => { gate.classList.add('go'); haptic('light'); if (g3) g3.open(); });
    after(3330, () => gate.classList.add('hi'));
    after(4500, finish);
  }
  function finish() {
    clear(); entering = false; store.set('onboarded', 1); store.set('day', now().n);
    st.tab = 0; render({ swap: true }); show('main');
    setTimeout(() => { if (screen !== 'gate' && g3) { g3.destroy(); g3 = null; } }, 500);
  }
  function startDaily() {
    if (store.get('day', 0) === now().n) { show('main'); return; }     // kuniga bir marta
    store.set('day', now().n);
    $('#daily').innerHTML = ISO.tower({ win: () => 2, full: 1 }) + `<div><b>MyIUSI</b><span>${T.home.hello(esc(me.name.split(' ')[0]))}</span></div>`; show('daily');
    after(calm.matches ? 300 : 1150, () => { leaveDaily(); });
  }
  function leaveDaily() { if (screen !== 'daily') return; clear(); render({ swap: true }); show('main'); }

  /* ---------- 3D karta: barmoq ortidan egiladi ---------- */
  function tilt(c, x, y) { c.style.setProperty('--ry', x * 24 + 'deg'); c.style.setProperty('--rx', -y * 18 + 'deg'); c.style.setProperty('--gx', x * 60); }
  document.addEventListener('pointermove', (e) => {
    if (g3 && screen === 'gate') { const r = gate.getBoundingClientRect(); g3.look(((e.clientX - r.left) / r.width - 0.5) * 1.4); }
    const c = e.target.closest && e.target.closest('[data-tilt]'); if (!c || entering || calm.matches) return;
    const r = c.parentElement.getBoundingClientRect(); c.classList.add('drag'); tilt(c, (e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
  });
  const settle = () => $$('[data-tilt].drag').forEach((c) => { c.classList.remove('drag'); tilt(c, 0, 0); });
  ['pointerup', 'pointercancel'].forEach((n) => document.addEventListener(n, settle));
  document.addEventListener('pointerover', (e) => { if (!(e.target.closest && e.target.closest('[data-tilt]'))) settle(); });

  /* ---------- Bosishlar ---------- */
  const redrawCard = () => (screen === 'gate' ? drawGate() : render());
  const ACT = {
    tab: (v) => go(+v), close: closeSheet, enter, skip: finish, edit: () => openSheet({ type: 'edit' }), replay: startGate,
    flip: () => { st.back = !st.back; haptic(); $$('.idc').forEach((c) => c.classList.toggle('back', st.back)); },
    pick: () => { st.pick = !st.pick; haptic(); $$('.picker').forEach((p) => p.classList.toggle('open', st.pick)); setTimeout(placeScene, 320); },
    avatar: (v) => { st.avatar = +v; st.pick = false; store.set('avatar', st.avatar); haptic(); redrawCard(); setTimeout(placeScene, 320); },
    lang: (v) => { st.lang = v; T = window.IUSI_T[v]; store.set('lang', v); document.documentElement.lang = v; haptic(); redrawCard(); },
    fx: (v) => { st.fx = v; store.set('fx', v); haptic(); render(); },
    site: () => { const u = 'https://iusi.uz'; if (tg && tg.openLink) tg.openLink(u); else window.open(u, '_blank', 'noopener'); },
    dot: (v) => { const h = $('#hs'), a = $$('article', h); h.scrollTo({ left: +v * (a[0].offsetWidth + 12), behavior: calm.matches ? 'auto' : 'smooth' }); },
    lesson: (v) => { const [n, i] = v.split(':').map(Number); openSheet({ type: 'lesson', n, i }); }, room: (v) => {
      if (st.tab === 2 && screen === 'main') { st.room = v; const f = D.floorOf(v); if (!$(`.rl [data-v="${v}"]`)) { st.floor = f; render(); } $$('.rm, .rl button').forEach((e) => e.classList.toggle('sel', e.dataset.v === v)); }
      openSheet({ type: 'room', no: v });
    },
    view: (v) => { st.view = +v; haptic(); render(); }, day: (v) => { st.day = +v; st.card = null; haptic(); render(); },
    week: (v) => { st.off = Math.max(-8, Math.min(20, st.off + +v)); st.card = null; haptic(); render(); }, today: () => { st.off = 0; st.day = null; st.card = null; haptic(); render(); },
    goday: (v) => { const c = now(), n = +v; st.tab = 1; st.view = 0; st.card = null; st.cross = false; st.off = Math.round((n - dow(n) - (c.n - dow(c.n))) / 7); st.day = dow(n); haptic(); render({ swap: true }); },
    card: (v) => { pickCard(+v); const f = $('.cd.front .full'); if (f && f.matches('button')) f.focus({ preventScroll: true }); },
    cross: () => { st.cross = true; haptic(); render({ swap: true }); if (!peer()) openSheet({ type: 'peers' }); }, uncross: () => { st.cross = false; st.view = 0; haptic(); render({ swap: true }); },
    peers: () => openSheet({ type: 'peers' }), peer: (v) => { store.set('peer', v); closeSheet(); haptic('medium'); render(); },
    canteen: () => openSheet({ type: 'canteen' }), free: (v) => { const [n, a, b, meet] = v.split(':').map(Number); openSheet({ type: 'free', n, a, b, meet }); }, torooms: () => { closeSheet(); go(2); },
    slot: (v) => { st.slot = +v; st.floor = null; haptic(); render(); }, floor: (v) => { st.floor = +v; haptic(); render(); },
    len: (v) => { F.mins = +v; fSave(); haptic(); render(); },
    fstart: () => { Object.assign(F, { state: 'run', kind: 'focus', end: Date.now() + F.mins * 6e4 }); fSave(); haptic('medium'); render(); },
    fpause: () => { if (F.state === 'run') { F.left = fLeft(); F.state = 'pause'; } else { F.end = Date.now() + F.left * 1000; F.state = 'run'; } fSave(); haptic(); render(); },
    fstop: () => { if (F.kind === 'focus') logFocus(fDone()); Object.assign(F, { state: 'idle', kind: 'focus', place: '' }); fSave(); haptic(); render(); },
    freset: () => { F.state = 'idle'; F.kind = 'focus'; fSave(); render(); },
    fbreak: () => { Object.assign(F, { state: 'run', kind: 'break', end: Date.now() + BREAK[F.mins] * 6e4 }); fSave(); render(); },
    fhere: (v) => { closeSheet(); if (F.state === 'idle' || F.state === 'done') Object.assign(F, { state: 'idle', kind: 'focus', place: v }); else F.place = v; fSave(); st.tab = 3; render({ swap: true }); },
    course: (v, el) => { $$('button', el.parentElement).forEach((b) => b.setAttribute('aria-pressed', b === el)); },
    save: () => {
      const n = $('#iName').value.trim(), gr = $('#iGroup').value.trim(), c = $('#iCourse [aria-pressed=true]');
      if (n) me.name = titleCase(n); if (gr) me.group = gr; me.course = c.dataset.v + '-kurs';
      store.set('profile', { sig, data: { name: me.name, course: me.course, group: me.group } });
      closeSheet(); redrawCard(); toast(T.edit.done); haptic('success');
    }
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && !(entering && b.dataset.act !== 'skip')) ACT[b.dataset.act](b.dataset.v, b); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSheet();
    const dl = e.target.id === 'rul' && { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (dl) { e.preventDefault(); pickCard(deck.pos + dl); }
    if (e.key === 'Tab' && st.sheet) { const f = $$('button, input, select', $('#sheet')), a = document.activeElement; if (e.shiftKey ? a === f[0] : a === f[f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'iPeer') $('#prs').innerHTML = peerRows(e.target.value); });
  $('#daily').addEventListener('click', leaveDaily);
  // Jadvalda kunlarni surib almashtirish
  let sw = null;
  pane.addEventListener('touchstart', (e) => { sw = e.target.closest('#swipe') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  pane.addEventListener('touchend', (e) => {
    if (!sw) return; const dx = e.changedTouches[0].clientX - sw[0], dy = e.changedTouches[0].clientY - sw[1]; sw = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > 40) return;
    let d = st.day + (dx < 0 ? 1 : -1); if (d > 4) { d = 0; st.off++; } if (d < 0) { d = 4; st.off--; } st.day = d; st.card = null; haptic(); render();
  });
  addEventListener('resize', placeScene);

  /* ---------- Soat ---------- */
  let lastM = now().m, lastDone = -1;
  setInterval(() => {
    if (F.state === 'run' && fLeft() <= 0) { fFinish(); if (screen === 'main') render(); return; }
    if (screen !== 'main') return;
    if (st.tab === 3 && F.state === 'run') { const t = $('#ftime'); if (t) t.textContent = fmt(fLeft()); if (fDone() !== lastDone) { lastDone = fDone(); $('#fiso').innerHTML = focusIso(); $('#fiso').style.setProperty('--g', glow()); $('#fsub').textContent = focusSub(); } }
    if (now().m !== lastM) { lastM = now().m; if (st.tab < 3 && !st.sheet && !drag) render(); }
  }, 1000);

  document.documentElement.lang = st.lang;
  if (F.state === 'run' && fLeft() <= 0) fFinish();
  render();
  if (store.get('onboarded', 0)) startDaily(); else startGate();
})();
