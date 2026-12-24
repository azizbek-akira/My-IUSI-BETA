/* IUSI binosining izometrik chizmasi (SVG). Bosh ekran, Xonalar va Fokus shu bitta binoni ishlatadi. */
window.IUSI_ISO = (() => {
  const C = 0.866, r1 = (n) => Math.round(n * 10) / 10;
  const P = (x, y, z) => [r1((x - y) * C), r1((x + y) * 0.5 - z)];
  const poly = (pts, cls, extra) => `<polygon class="${cls}" points="${pts.map((p) => p.join(',')).join(' ')}"${extra || ''}/>`;
  // Chap yuz: y = D tekisligi, x bo‘ylab. O‘ng yuz: x = W tekisligi, y bo‘ylab.
  const left = (x0, x1, z0, z1, D, cls, ex) => poly([P(x0, D, z0), P(x1, D, z0), P(x1, D, z1), P(x0, D, z1)], cls, ex);
  const right = (y0, y1, z0, z1, W, cls, ex) => poly([P(W, y0, z0), P(W, y1, z0), P(W, y1, z1), P(W, y0, z1)], cls, ex);
  const top = (x0, x1, y0, y1, z, cls, ex) => poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], cls, ex);
  const block = (x0, x1, y0, y1, z0, z1, cls) => top(x0, x1, y0, y1, z1, cls + ' t') + left(x0, x1, z0, z1, y1, cls + ' l') + right(y0, y1, z0, z1, x1, cls + ' r');

  // Haqiqiy fasad bo‘laklari. Chap yuz (ko‘cha tomoni): beton qanot, teshikli panel, ustunli oynalar, gerbli devor.
  // O‘ng yuz: och panellar orasidagi tor derazalar.
  function plan(o) {
    const tw = o.tw || o.W * 0.21, pw = o.pw || o.W * 0.06, bay = (o.W - tw - pw - 4) / o.cols, n = Math.round(o.cols * 0.42), wing = 2 + n * bay;
    return { tw, pw, bay, n, wing, x: (i) => 2 + i * bay + (i >= n ? pw : 0) };
  }
  function storey(o, f, z) {
    const { W, D, FH, cols } = o, hot = o.hot === f, q = plan(o), side = o.side || 4, sb = (D - 9) / side, m = Math.min(q.bay * 0.14, 2);
    let s = left(0, W, z, z + FH, D, 'f-l') + left(0, q.wing, z, z + FH, D, 'f-l c') + left(q.wing + q.pw, W - q.tw, z, z + FH, D, 'f-l b') + left(q.wing, q.wing + q.pw, z, z + FH, D, 'f-l ' + (f === 1 ? 'dr' : 'p')) + right(0, D, z, z + FH, W, 'f-r');
    for (let i = 0; i < cols; i++) {
      if (o.labels && i === 0) continue;      // birinchi deraza o‘rnida qavat raqami
      const st = o.win ? o.win(f, i) : hot ? 2 : (f * 7 + i * 5) % 4 === 0 ? 1 : 0, x = q.x(i), tall = i >= q.n;
      s += left(x + m, x + q.bay - m, z + FH * (tall ? 0.07 : 0.2), z + FH * (tall ? 0.95 : 0.84), D, 'w w' + st, '');
    }
    if (f > 0 && f < 4) s += left(W - q.tw, W, z + FH - 1, z + FH, D, 'ln');
    for (let i = 0; i < side; i++) {
      const y = 2 + i * sb;
      s += right(y + sb * 0.46, y + sb, z, z + FH, W, 'f-r q') + right(y + sb * 0.08, y + sb * 0.4, z + FH * 0.16, z + FH * 0.84, W, 'w s w' + (hot ? 2 : o.win ? (o.full ? 1 : 0) : (f * 3 + i * 5) % 5 === 0 ? 1 : 0));
    }
    s += right(D - 5.500, D - 1.500, z, z + FH, W, 'fin');
    return f === 1 ? s + block(q.wing - 1.500, W - q.tw, D, D + 5, z + FH * 0.86, z + FH * 0.94, 'cnp') : s;      // eshik ustidagi soyabon
  }
  function roof(o, z) {
    const { W, D } = o, q = plan(o), a = W * 0.34, b = W * 0.74, y1 = D * 0.66, h = 8;
    let s = top(0, W, 0, D, z, 'roof') + top(4, W - 4, 4, D - 4, z, 'roof in');
    s += block(a, b, D * 0.08, y1, z, z + h, 'cap') + right(D * 0.14, y1 - 4, z + 2.500, z + h - 2, b, 'w w1');      // tomdagi yorug‘lik fonari
    s += block(0, q.wing, D - 14, D, z, z + 5, 'cap c') + block(W - q.tw, W, D - 7, D, z, z + 4, 'cap c') + right(D - 5.500, D - 1.500, z, z + 7, W, 'fin');
    const p = P(W - q.tw / 2 - (o.lat || 0) / 2, D, z - o.FH * 0.72), k = r1(Math.min(q.tw * 0.86, o.FH * 1.250));
    return s + `<g class="crest" transform="matrix(.866 .5 0 1 ${p[0]} ${p[1]}) scale(${k})"><path d="M-.42-.5H.42V.05Q.4.38 0 .56-.4.38-.42.05Z"/><path class="x" d="M0-.5V.54M-.42 0H.42"/></g>`;
  }
  function frame(o, zTop, zBot, pad) {
    const { W, D } = o; pad = pad || 6;
    const x0 = -D * C - pad, x1 = W * C + pad, y0 = -zTop - pad, y1 = (W + D) / 2 - zBot + pad;
    return `${r1(x0)} ${r1(y0)} ${r1(x1 - x0)} ${r1(y1 - y0)}`;
  }
  const shadow = (o) => `<ellipse class="gnd" cx="${r1((o.W - o.D) * C / 2)}" cy="${r1((o.W + o.D) / 4 + 6)}" rx="${r1((o.W + o.D) * 0.47)}" ry="${r1((o.W + o.D) * 0.25)}"/>`;

  // Haqiqiy fasad belgilari butun balandlik bo‘ylab: teshikli panel, g‘isht ustunlar, gerb osti yozuvi, romb panjara, kirish ustunlari
  function facade(o) {
    const { W, D, FH } = o, q = plan(o), H = o.floors * FH, L = o.lat, e = W - L;
    const ln = (x0, z0, x1, z1) => { const a = P(x0, D, z0), b = P(x1, D, z1); return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; };
    let s = '', d = '';
    for (let k = 0; k < 3; k++) d += ln(q.wing + q.pw * (k + 0.8) / 3.6, FH * 1.12 + (k % 2) * 1.4, q.wing + q.pw * (k + 0.8) / 3.6, H - 2);
    s += `<path class="perf" d="${d}"/>`; d = '';
    for (let i = q.n; i <= o.cols; i++) { const x = i === o.cols ? W - q.tw - 0.4 : q.x(i); d += ln(x, FH * 1.02, x, H - 0.6); }
    s += `<path class="pier" d="${d}"/>` + left(e, W, 0, H, D, 'latb'); d = '';
    const st = L * 1.7, m = Math.round(H / st), h = H / m;
    for (let k = 0; k < m; k++) d += ln(e, k * h, W, (k + 1) * h) + ln(W, k * h, e, (k + 1) * h);
    s += `<path class="lat" d="${d}"/>`; d = '';
    const mid = W - (q.tw + L) / 2, sw = (q.tw - L) * 0.36;
    [1, 0.86, 0.68].forEach((k, i) => { const z = H - FH * 1.52 - i * FH * 0.15; d += ln(mid - sw * k, z, mid + sw * k, z); });
    s += `<path class="sgn" stroke-width="${r1(FH * 0.075)}" d="${d}"/>`;
    [q.wing + 0.5, q.wing + q.pw + q.bay * 1.4].forEach((x) => { s += left(x, x + 1.7, 0, FH * 0.86, D + 4, 'col'); });
    return s + left(0, q.wing, H - 1.6, H + 5, D, 'brow');
  }

  // Oddiy bino. hot: yoritilgan qavat, win(f,i): deraza holati (0 o‘chiq, 1 xira, 2 yoniq, 3 hozir yonyapti)
  function tower(opts) {
    const o = Object.assign({ W: 82, D: 70, FH: 19, floors: 5, cols: 5, cls: '' }, opts); o.pw = o.pw || o.W * 0.1; o.tw = o.tw || o.W * 0.26; o.lat = o.W * 0.055;
    let s = shadow(o);
    for (let f = 1; f <= o.floors; f++) s += `<g class="fl${o.hot === f ? ' hot' : ''}" data-f="${f}">${storey(o, f, (f - 1) * o.FH)}</g>`;
    s += roof(o, o.floors * o.FH) + facade(o);
    if (o.hot < 0) s = top(-7, o.W + 7, -7, o.D + 7, -3, 'base hot') + s;
    return `<svg class="iso ${o.cls}" viewBox="${frame(o, o.floors * o.FH + 10, -8)}" aria-hidden="true">${s}</svg>`;
  }

  // Ochiladigan bino: tanlangan qavatdan yuqorisi ko‘tariladi, ichidagi xonalar ko‘rinadi.
  // rooms: [{no, free, best}], floors: yuqoridan pastga qavat raqamlari
  function section(opts) {
    const o = Object.assign({ W: 216, D: 104, FH: 19, cols: 11, side: 5, gap: 26, labels: 1, tw: 28 }, opts);
    const order = [...o.floors].reverse(), at = order.indexOf(o.sel), n = order.length;
    let s = shadow(o), deck = '', tags = '', zs = at * o.FH;
    order.forEach((f, i) => {
      const z = i * o.FH + (i > at ? o.gap : 0);
      if (i !== at) {
        const lid = i === n - 1 ? roof(o, z + o.FH) : '';
        s += `<g class="fl${i > at ? ' up' : ''}" data-act="floor" data-v="${f}">${i === at + 1 ? top(0, o.W, 0, o.D, z, 'under') : ''}${storey(o, f, z)}${lid}</g>`;
        const p = P(2 + plan(o).bay / 2, o.D, z + o.FH * 0.5);
        tags += `<text class="fn${i > at ? ' hi' : ''}" transform="matrix(.866 .5 0 1 ${p[0]} ${p[1]})" text-anchor="middle" dominant-baseline="central">${f}</text>`;
        return;
      }
      const L = o.rooms, back = Math.ceil(L.length / 2), rows = [L.slice(0, back), L.slice(back)], dRoom = 39, h = 8;
      let g = left(0, o.W, z, z + 5, o.D, 'f-l slab') + right(0, o.D, z, z + 5, o.W, 'f-r slab') + top(0, o.W, 0, o.D, z + 5, 'deck');
      rows.forEach((row, k) => {
        const y0 = k ? o.D - dRoom - 4 : 4, w = (o.W - 8) / Math.max(rows[0].length, 1);
        row.forEach((r, j) => {
          const x0 = 4 + j * w + 1.5, x1 = 4 + (j + 1) * w - 1.5, cls = 'rm ' + (r.best ? 'best' : r.free ? 'free' : 'busy') + (o.picked === r.no ? ' sel' : ''), H = r.free ? h : 4;
          const c = P((x0 + x1) / 2, y0 + dRoom / 2, z + 5 + H);
          g += `<g class="${cls}" style="--d:${(j + k * 2) * 22}ms" data-act="room" data-v="${r.no}">${block(x0, x1, y0, y0 + dRoom, z + 5, z + 5 + H, 'rb')}${r.free ? '' : top(x0, x1, y0, y0 + dRoom, z + 5 + H, 'hx')}<text transform="matrix(.866 .5 -.866 .5 ${c[0]} ${c[1]})" text-anchor="middle" dominant-baseline="central">${r.no}</text></g>`;
        });
      });
      deck = `<g class="cutaway">${g}</g>`;
    });
    // Tanlangan qavat ekranda doim bir joyda turadi, bino lift kabi siljiydi (--dy: oldingi qavatdan farq)
    const x0 = -o.D * C - 4, w = (o.W + o.D) * C + 8, dy = o.from === undefined ? 0 : (order.indexOf(o.from) - at) * o.FH;
    return `<svg class="iso section${o.move ? ' mv' : ''}" viewBox="${r1(x0)} ${-zs - 54} ${r1(w)} ${(o.W + o.D) / 2 + 88}" aria-hidden="true"><defs><pattern id="hx" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-60)"><path d="M0 3h6"/></pattern></defs><g class="lift" style="--dy:${dy}px">${s}${tags}${deck}</g></svg>`;
  }
  return { tower, section };
})();
