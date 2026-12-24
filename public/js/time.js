/* MyIUSI vaqt hisobi: bo‘sh oraliqlar va ikki guruhning umumiy vaqti.
   Hammasi daqiqada, oraliq = [boshi, oxiri], kun ichida o‘sish tartibida. DOM ishlatilmaydi. */
window.IUSI_TIME = (() => {
  'use strict';
  const MIN = 30;                       // bundan qisqa oraliq oddiy tanaffus, karta bo‘lmaydi
  const merge = (iv) => iv.slice().sort((x, y) => x[0] - y[0]).reduce((r, [a, b]) => {
    const z = r[r.length - 1];
    if (z && a <= z[1]) z[1] = Math.max(z[1], b); else r.push([a, b]);
    return r;
  }, []);
  const gaps = (iv, min) => { const m = merge(iv), r = []; for (let i = 1; i < m.length; i++) if (m[i][0] - m[i - 1][1] >= (min || MIN)) r.push([m[i - 1][1], m[i][0]]); return r; };
  // Kunlik stek: darslar (l), 30+ daqiqalik bo‘sh vaqt (g), darslardan keyin (e)
  function items(iv) {
    const r = [];
    iv.forEach(([a, b], i) => {
      if (i && a - iv[i - 1][1] >= MIN) r.push({ k: 'g', a: iv[i - 1][1], b: a, i });
      r.push({ k: 'l', a, b, i });
    });
    if (iv.length) r.push({ k: 'e', a: iv[iv.length - 1][1], b: null, i: iv.length });
    return r;
  }
  // Hozirgi vaqtga mos karta: ketayotgani, bo‘lmasa eng yaqin keyingisi
  function current(list, m) { const k = list.findIndex((x) => x.b === null || m < x.b); return k < 0 ? list.length - 1 : k; }
  // Ikki guruh: inner = darslar orasida ikkalasi ham bo‘sh, before/after = kun boshi va oxiri
  function common(A, B) {
    if (!A.length || !B.length) return { offA: !A.length, offB: !B.length, inner: [], best: null, before: null, after: null };
    const m = merge(A.concat(B)), inner = gaps(m);
    return { offA: false, offB: false, inner, best: inner.reduce((x, y) => (!x || y[1] - y[0] > x[1] - x[0] ? y : x), null), before: m[0][0], after: m[m.length - 1][1] };
  }
  return { MIN, merge, gaps, items, current, common };
})();
