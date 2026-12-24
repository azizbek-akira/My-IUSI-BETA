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

  function storey(o, f, z) {
    const { W, D, FH, cols } = o, hot = o.hot === f, bay = (W - 6) / cols, side = o.side || 3, sb = (D - 6) / side;
    let s = left(0, W, z, z + FH, D, 'f-l') + right(0, D, z, z + FH, W, 'f-r');
    const m = Math.min(bay * 0.16, 2.4);
    for (let i = 0; i < cols; i++) {
      const st = o.win ? o.win(f, i) : hot ? 2 : (f * 7 + i * 5) % 4 === 0 ? 1 : 0;
      s += left(3 + i * bay + m, 3 + (i + 1) * bay - m, z + FH * 0.2, z + FH * 0.84, D, 'w w' + st, '');
    }
    for (let i = 0; i < side; i++) s += right(3 + i * sb + 2, 3 + (i + 1) * sb - 2, z + FH * 0.2, z + FH * 0.84, W, 'w s w' + (hot ? 2 : o.win ? (o.full ? 1 : 0) : (f * 3 + i * 5) % 5 === 0 ? 1 : 0));
    return s;
  }
  function roof(o, z) {
    const { W, D } = o;
    return top(0, W, 0, D, z, 'roof') + top(5, W - 5, 5, D - 5, z, 'roof in') + (o.plain ? '' : block(W * 0.56, W * 0.8, D * 0.26, D * 0.62, z, z + 9, 'cap'));
  }
  function frame(o, zTop, zBot, pad) {
    const { W, D } = o; pad = pad || 6;
    const x0 = -D * C - pad, x1 = W * C + pad, y0 = -zTop - pad, y1 = (W + D) / 2 - zBot + pad;
    return `${r1(x0)} ${r1(y0)} ${r1(x1 - x0)} ${r1(y1 - y0)}`;
  }
  const shadow = (o) => `<ellipse class="gnd" cx="${r1((o.W - o.D) * C / 2)}" cy="${r1((o.W + o.D) / 4 + 6)}" rx="${r1((o.W + o.D) * 0.47)}" ry="${r1((o.W + o.D) * 0.25)}"/>`;

  // Oddiy bino. hot: yoritilgan qavat, win(f,i): deraza holati (0 o‘chiq, 1 xira, 2 yoniq, 3 hozir yonyapti)
  function tower(opts) {
    const o = Object.assign({ W: 92, D: 60, FH: 19, floors: 5, cols: 5, cls: '' }, opts);
    let s = shadow(o);
    for (let f = 1; f <= o.floors; f++) s += `<g class="fl${o.hot === f ? ' hot' : ''}" data-f="${f}">${storey(o, f, (f - 1) * o.FH)}</g>`;
    s += roof(o, o.floors * o.FH);
    if (o.hot < 0) s = top(-7, o.W + 7, -7, o.D + 7, -3, 'base hot') + s;
    return `<svg class="iso ${o.cls}" viewBox="${frame(o, o.floors * o.FH + 10, -8)}" aria-hidden="true">${s}</svg>`;
  }

  // Ochiladigan bino: tanlangan qavatdan yuqorisi ko‘tariladi, ichidagi xonalar ko‘rinadi.
  // rooms: [{no, free, best}], floors: yuqoridan pastga qavat raqamlari
  function section(opts) {
    const o = Object.assign({ W: 216, D: 104, FH: 19, cols: 11, side: 5, gap: 26 }, opts);
    const order = [...o.floors].reverse(), at = order.indexOf(o.sel), n = order.length;
    let s = shadow(o), deck = '', zs = at * o.FH;
    order.forEach((f, i) => {
      const z = i * o.FH + (i > at ? o.gap : 0);
      if (i !== at) {
        const lid = i === n - 1 ? roof(o, z + o.FH) : '';
        s += `<g class="fl${i > at ? ' up' : ''}" data-act="floor" data-v="${f}">${i === at + 1 ? top(0, o.W, 0, o.D, z, 'under') : ''}${storey(o, f, z)}${lid}</g>`;
        return;
      }
      const L = o.rooms, back = Math.ceil(L.length / 2), rows = [L.slice(0, back), L.slice(back)], dRoom = 39, h = 8;
      let g = left(0, o.W, z, z + 5, o.D, 'f-l slab') + right(0, o.D, z, z + 5, o.W, 'f-r slab') + top(0, o.W, 0, o.D, z + 5, 'deck');
      rows.forEach((row, k) => {
        const y0 = k ? o.D - dRoom - 4 : 4, w = (o.W - 8) / Math.max(rows[0].length, 1);
        row.forEach((r, j) => {
          const x0 = 4 + j * w + 1.5, x1 = 4 + (j + 1) * w - 1.5, cls = 'rm ' + (r.best ? 'best' : r.free ? 'free' : 'busy'), H = r.free ? h : 4;
          const c = P((x0 + x1) / 2, y0 + dRoom / 2, z + 5 + H);
          g += `<g class="${cls}" style="--d:${(j + k * 2) * 22}ms" data-act="room" data-v="${r.no}">${block(x0, x1, y0, y0 + dRoom, z + 5, z + 5 + H, 'rb')}<text transform="matrix(.866 .5 -.866 .5 ${c[0]} ${c[1]})" text-anchor="middle" dominant-baseline="central">${r.no}</text></g>`;
        });
      });
      deck = `<g class="cutaway">${g}</g>`;
    });
    // Tanlangan qavat ekranda doim bir joyda turadi, bino lift kabi siljiydi (--dy: oldingi qavatdan farq)
    const x0 = -o.D * C - 4, w = (o.W + o.D) * C + 8, dy = o.from === undefined ? 0 : (order.indexOf(o.from) - at) * o.FH;
    return `<svg class="iso section${o.move ? ' mv' : ''}" viewBox="${r1(x0)} ${-zs - 40} ${r1(w)} ${(o.W + o.D) / 2 + 74}" aria-hidden="true"><g class="lift" style="--dy:${dy}px">${s}${deck}</g></svg>`;
  }
  return { tower, section };
})();
