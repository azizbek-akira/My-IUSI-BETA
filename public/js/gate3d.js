/* MyIUSI kirish sahnasi (3D, WebGL).
   Universitetning haqiqiy binosi kechasi: gerbli devor, g‘isht ustunlar, teshikli panel, romb panjara, yon tomon.
   Kamera avval butun binoni ko‘rsatadi, keyin eshik (chapda) va gerbli devorga (o‘ngda) yaqinlashadi.
   Kutubxonasiz yozilgan, shuning uchun sahifa og‘irlashmaydi.
   Foydalanish: const g = IusiGate3D.create(canvas, 'assets/iusi-shield.png'); g.start(); g.open(cb); g.stop(); */
(function () {
  'use strict';

  const VS = `
  precision highp float;
  attribute vec3 aP; attribute vec3 aN; attribute vec3 aC; attribute vec2 aU; attribute vec2 aK;
  uniform vec3 uCam; uniform vec2 uTan; uniform float uShift, uMir, uT, uPx; uniform vec3 uHinge, uOff;
  varying vec3 vP, vN, vC; varying vec2 vU, vK;
  void main() {
    vec3 p = aP, n = aN;
    float c = cos(uHinge.z), s = sin(uHinge.z);
    vec2 q = p.xz - uHinge.xy;
    p.xz = uHinge.xy + vec2(q.x * c + q.y * s, -q.x * s + q.y * c);
    n.xz = vec2(n.x * c + n.z * s, -n.x * s + n.z * c);
    p += uOff;
    if (aK.x > 7.5 && aK.x < 8.5) {
      p.y = mod(p.y - uT * (0.45 + aU.x * 0.5), 11.0);
      p.x += sin(uT * 0.6 + aU.y * 40.0) * 0.35;
    }
    p.y *= uMir; n.y *= uMir;
    vP = p; vN = n; vC = aC; vU = aU; vK = aK;
    vec3 v = p - uCam; float w = -v.z;
    gl_Position = vec4(v.x / uTan.x, v.y / uTan.y + uShift * w, (w * 80.1 - 16.0) / 79.9, w);
    gl_PointSize = clamp(uPx * (0.6 + aU.x) / max(w, 0.6), 1.0, 9.0);
  }`;

  const FS = `
  precision highp float;
  varying vec3 vP, vN, vC; varying vec2 vU, vK;
  uniform vec3 uCam; uniform float uT, uHall, uGreen, uMir; uniform sampler2D uTex, uName;
  const vec3 ICE = vec3(0.80, 0.89, 1.0);
  const vec3 BLUE = vec3(0.26, 0.52, 1.0);
  const vec3 GREEN = vec3(0.10, 0.85, 0.55);
  const vec3 NIGHT = vec3(0.020, 0.040, 0.088);
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float lamp(vec3 at, float power) {
    vec3 d = at - vec3(vP.x, vP.y * uMir, vP.z);
    vec3 n = vec3(vN.x, vN.y * uMir, vN.z);
    float r = dot(d, d);
    return power * (max(dot(normalize(d), n), 0.0) * 0.85 + 0.15) / (1.0 + r);
  }
  void main() {
    float k = vK.x, e = vK.y;
    vec3 led = mix(BLUE, GREEN, uGreen);
    vec3 col = vec3(0.0); float a = 1.0;
    float dist = uCam.z - vP.z;

    if (k < 0.5) {                                   // qattiq yuzalar
      vec3 light = vec3(0.30, 0.36, 0.50) * (0.75 + 0.25 * vN.y * uMir);
      light *= 1.0 + 1.9 * smoothstep(15.0, 30.0, uCam.z);
      light += ICE * lamp(vec3(0.0, 3.3, 1.3), 7.0);
      light += ICE * lamp(vec3(0.0, 2.6, -3.0), 9.0 * uHall);
      light += ICE * lamp(vec3(5.85, 7.6, 2.8), 4.5);
      light += led * lamp(vec3(-0.5, 0.8, -2.6), 0.8);
      light += led * lamp(vec3(0.5, 0.8, -2.6), 0.8);
      col = vC * light + vC * e;
    } else if (k < 1.5) {                            // derazalar
      float edge = smoothstep(0.0, 0.05, vU.x) * smoothstep(1.0, 0.95, vU.x);
      vec3 dark = mix(vec3(0.030, 0.062, 0.135), vec3(0.075, 0.135, 0.27), smoothstep(0.1, 1.0, vU.y + 0.35 * vU.x));
      vec3 lit = mix(vec3(0.13, 0.30, 0.70), vec3(0.66, 0.84, 1.0), pow(vU.y, 2.2));
      col = (dark + lit * e) * (0.5 + 0.5 * edge);
    } else if (k < 2.5) {                            // yer
      vec2 g = abs(fract(vP.xz / 1.2) - 0.5);
      float line = smoothstep(0.485, 0.5, max(g.x, g.y));
      float grain = hash(floor(vP.xz / 1.2)) * 0.25;
      col = vec3(0.018, 0.046, 0.125) * (0.8 + grain) + vec3(0.02, 0.05, 0.12) * line;
      float inside = step(vP.z, 0.0);
      float z = max(vP.z, 0.0);
      float half_ = 1.8 + z * 0.24;
      float beam = smoothstep(half_ + 0.25 + z * 0.12, half_ - 0.35, abs(vP.x)) * exp(-z * 0.17);
      beam = mix(beam, 1.0, inside);
      col += vec3(0.42, 0.68, 1.0) * beam * (0.03 + 0.46 * uHall * uHall) * (0.85 + 0.15 * line);
      col += led * 0.16 / (1.0 + 2.5 * dot(vP.xz - vec2(-0.7, -2.7), vP.xz - vec2(-0.7, -2.7)));
      col += led * 0.16 / (1.0 + 2.5 * dot(vP.xz - vec2(0.7, -2.7), vP.xz - vec2(0.7, -2.7)));
      a = mix(0.66, 0.58, inside) + 0.18 * smoothstep(5.0, 0.0, dist);
    } else if (k < 3.5) {                            // shisha: eshik va turniket qanoti
      float streak = smoothstep(0.06, 0.0, abs(fract(vU.x * 0.45 + vU.y * 0.32 + 0.12) - 0.5) - 0.07);
      col = mix(vec3(0.10, 0.22, 0.50), ICE, 0.12 + 0.18 * vU.y) + ICE * streak * 0.10;
      a = e + streak * 0.05;
      if (vC.r > 0.5) {
        vec2 t = vec2(vC.g > 0.5 ? vU.x * 0.5 : 0.5 + vU.x * 0.5, vU.y);
        t = (t - vec2(0.5, 0.60)) / vec2(0.50, 0.50 * 3.2 / 3.6) + 0.5;
        if (t.x > 0.0 && t.x < 1.0 && t.y > 0.0 && t.y < 1.0) {
          float m = texture2D(uTex, vec2(t.x, 1.0 - t.y)).a;
          col = mix(col, ICE, m * 0.8); a = mix(a, 0.62, m);
        }
      }
    } else if (k < 4.5) {                            // yorug‘lik tarqalishi
      float r = length(vU - 0.5) * 2.0;
      float f = pow(max(1.0 - r, 0.0), 2.2);
      vec3 tone = vC.r < 0.01 ? led : vC;
      col = tone * f * e * (vC.g > 0.94 ? uHall : 1.0); a = 0.0;
    } else if (k < 5.5) {                            // yorug‘ gerb
      float m = texture2D(uTex, vec2(vU.x, 1.0 - vU.y)).a;
      if (m < 0.04) discard;
      col = mix(ICE, vec3(1.0), 0.5) * e; a = m;
    } else if (k < 6.5) {                            // universitet nomi
      float m = texture2D(uName, vec2(vU.x, 1.0 - vU.y)).a;
      if (m < 0.04) discard;
      col = mix(ICE, vec3(1.0), 0.6) * e; a = m;
    } else if (k < 7.5) {                            // LED chiziqlar
      col = mix(led, vec3(1.0), 0.35) * e;
    } else if (k < 8.5) {                            // qor
      float r = length(gl_PointCoord - 0.5) * 2.0;
      col = ICE; a = 0.55 * smoothstep(1.0, 0.2, r);
    } else if (k > 11.5) {                           // yog‘och reykalar
      float sl = abs(fract((vP.x + vP.z) * 5.0) - 0.5) * 2.0;
      col = vC * (0.22 + e * uHall) * (0.55 + 0.45 * smoothstep(0.25, 0.6, sl));
    } else if (k > 10.5) {                           // uchburchak panjarali ship, ayrim kataklari yoniq
      vec2 q = vec2(vP.x / 0.9, vP.z / 0.9), c = floor(q), f = fract(q);
      float up2 = step(f.x, f.y), d = min(min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)), abs(f.x - f.y) * 0.7);
      float on = step(0.66, hash(c + up2 * 7.3));
      col = vC * (0.16 + 0.3 * uHall) * (1.0 + 0.9 * smoothstep(0.07, 0.04, d)) + ICE * on * smoothstep(0.08, 0.13, d) * (0.5 + 0.7 * uHall);
    } else if (k > 9.5) {                            // teshikli oq panel
      vec2 g = fract(vP.xy * vec2(3.2, 2.8)) - 0.5;
      float hole = smoothstep(0.30, 0.22, abs(g.x) * 1.5 + abs(g.y)) * smoothstep(34.0, 18.0, uCam.z);
      col = vC * vec3(0.55, 0.85, 1.35) * (0.42 + e) * (1.0 - 0.6 * hole);
    } else {                                         // zal ichidagi nur
      float g = 1.0 - 0.55 * length((vU - vec2(0.5, 0.45)) * vec2(1.0, 0.8));
      col = vC * e * mix(0.55, 1.25, uHall) * g;
    }

    if (k < 3.5 || k > 8.5) {
      float fog = clamp((dist - 9.0 - max(uCam.z - 11.5, 0.0)) / 34.0, 0.0, 0.75) * step(0.0, vP.z + 1.0);
      col = mix(col, NIGHT, fog);
      float up = smoothstep(4.0, 11.0, vP.y * uMir);
      if (vP.z > -1.5) col *= 1.0 - 0.45 * up * smoothstep(30.0, 16.0, uCam.z);
    }
    float mx = max(col.r, max(col.g, col.b));         // ortiqcha yorug‘lik rangni buzmasin
    if (mx > 1.0) col = mix(col / mx, vec3(1.0), min((mx - 1.0) * 0.4, 0.75));
    col += (hash(gl_FragCoord.xy + fract(uT)) - 0.5) / 160.0 * a;
    gl_FragColor = vec4(col * a + (k > 3.5 && k < 4.5 ? col : vec3(0.0)), a);
  }`;

  function rgb(hex) { return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); }

  function build() {
    const v = [];
    const R = {};
    let mark = 0;
    const cut = (name) => { const now = v.length / 13; R[name] = [mark, now - mark]; mark = now; };
    const put = (p, n, c, u, k, e) => v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], u[0], u[1], k, e);
    const quad = (a, b, c, d, n, col, k, e) => {
      put(a, n, col, [0, 0], k, e); put(b, n, col, [1, 0], k, e); put(c, n, col, [1, 1], k, e);
      put(a, n, col, [0, 0], k, e); put(c, n, col, [1, 1], k, e); put(d, n, col, [0, 1], k, e);
    };
    const wall = (x0, x1, y0, y1, z, col, k, e) => quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], col, k || 0, e || 0);
    const box = (x0, x1, y0, y1, z0, z1, col, k, e) => {
      k = k || 0; e = e || 0;
      wall(x0, x1, y0, y1, z1, col, k, e);
      quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col, k, e);
      quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], col, k, e);
      quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], col, k, e);
      quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], col, k, e);
    };
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const STONE = rgb('#2A4680'), DARK = rgb('#13244A'), FIN = rgb('#34569C'), METAL = rgb('#5E7FBE'), ICE = [0.80, 0.89, 1.0];

    const BRICK = rgb('#1D3570'), PALE = rgb('#5C7DBD'), FRAME = rgb('#3E5E9E'), CAP = rgb('#33508C'), BLACK = rgb('#0C1733'), STEEL = rgb('#8CA6D6');
    const top_ = 13.4, W = 2.0, H = 3.4;                 // eshik oynasi: yarim eni va balandligi
    const glass = (x0, x1, y0, y1, z, on) => { const lit = rnd() < on ? 0.42 + rnd() * 0.5 : 0; wall(x0, x1, y0, y1, z, ICE, 1, lit); };
    const cyl = (x, z, r, y0, y1, n, col, k, e) => {     // ustun: col(i) har bir qirra rangi
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, m = (a + b) / 2;
        quad([x + r * Math.sin(a), y0, z + r * Math.cos(a)], [x + r * Math.sin(b), y0, z + r * Math.cos(b)], [x + r * Math.sin(b), y1, z + r * Math.cos(b)], [x + r * Math.sin(a), y1, z + r * Math.cos(a)], [Math.sin(m), 0, Math.cos(m)], col(i), k || 0, e || 0);
      }
    };

    // Kirish: teshikli panel tagidagi oynavand eshik, panjarali dumaloq ustunlar, qora soyabon
    box(-1.9, 1.9, 4.1, 12.6, -0.5, 0.15, PALE); wall(-1.9, 1.9, 4.1, 12.6, 0.16, PALE, 10, 0.16);
    wall(-1.9, 1.9, 12.6, top_, -0.4, CAP); wall(-2.7, 1.9, H, 4.1, -0.05, BLACK);
    box(-2.7, -1.9, 0, top_, -0.6, 0, BRICK);
    [-2.42, 2.42].forEach((x) => {
      cyl(x, 0.95, 0.27, 0.06, H, 18, () => BLACK);
      cyl(x, 0.95, 0.31, 0.06, H, 44, (n) => (n % 2 ? BLACK : ICE), 0, 0.16);
      [0.06, 1.2, 2.3, H - 0.08].forEach((y) => cyl(x, 0.95, 0.325, y, y + 0.06, 18, () => ICE, 0, 0.3));
    });
    box(-3.0, 4.4, H + 0.06, H + 0.3, 0, 2.2, BLACK); wall(-3.0, 4.4, H + 0.27, H + 0.31, 2.21, METAL, 0, 0.25);
    box(-2.0, 2.0, H + 0.03, H + 0.06, 1.7, 1.8, ICE, 0, 1.6);
    [-2, -1.05, 1.05, 2].forEach((x) => box(x - 0.045, x + 0.045, 0, H, -0.12, 0, BLACK));      // eshik romi
    box(-W, W, 2.7, 2.78, -0.12, 0, BLACK); box(-W, W, H - 0.06, H, -0.12, 0, BLACK);
    [[-2.9, 2.9, 0.045, 3.0], [-2.7, 2.7, 0.09, 2.6]].forEach(([a, b, y, z]) => box(a, b, 0, y, 0.3, z, rgb('#263C6E')));      // zina

    // Eshikdan o‘ngda: g‘isht ustunlar orasidagi uzun oynalar, pastda tor derazalar
    wall(1.9, 4.4, 0, top_, -0.62, DARK);
    [[2.12, 2.72], [2.94, 3.54], [3.76, 4.24]].forEach(([a, b]) => {
      const m = (a + b) / 2;
      for (let y = 4; y < 11; y += 1.4) { glass(a, m - 0.015, y, y + 1.35, -0.6, 0.34); glass(m + 0.015, b, y, y + 1.35, -0.6, 0.34); }
      wall(a, b, 11.3, top_, -0.5, CAP); wall(a + 0.12, b - 0.12, 0.35, 3.1, -0.6, ICE, 1, 0.55);
    });
    [[1.9, 2.12], [2.72, 2.94], [3.54, 3.76], [4.24, 4.4]].forEach(([a, b]) => box(a, b, 0, top_, -0.6, -0.12, BRICK));
    [2.24, 3.06, 3.88].forEach((x) => { box(x - 0.13, x, 0, H, -0.6, -0.14, BRICK); });
    quad([-2.7, top_ + 0.1, -0.4], [4.4, top_ + 0.1, -0.4], [4.4, top_ + 1.0, -1.6], [-2.7, top_ + 1.0, -1.6], [0, 0.6, 0.8], METAL, 0, 0.05);

    // Gerbli devor (gerb va yozuv alohida bo‘lak: ekran balandligiga qarab ko‘tariladi)
    const T0 = 4.4, T1 = 7.3, TC = 5.85;
    box(T0, T1, 0, 14, -0.6, 0.5, STONE);
    [2.3, 11.6].forEach((y) => wall(T0, T1, y, y + 0.03, 0.51, DARK));
    wall(T0, T1, 1.2, 1.25, 0.52, ICE, 0, 1.0); wall(T0, T1, 2.9, 2.95, 0.52, ICE, 0, 1.0);

    // Romb panjara, qanotsimon ustun
    wall(T1, 7.85, 0, 14, -0.35, rgb('#3A63B4'), 0, 0.28);
    for (let y = 0; y < 13; y += 1.15) {
      const t = 0.06;
      [[T1, 7.85], [7.85, T1]].forEach(([a, b]) => quad([a - t, y, -0.2], [a + t, y, -0.2], [b + t, y + 1.15, -0.2], [b - t, y + 1.15, -0.2], [0, 0, 1], DARK, 0, 0));
    }
    box(7.85, 8.2, 0, 14.7, -0.5, 0.25, rgb('#0F1D40')); wall(8.2, 8.24, 0.4, 8.2, 0.22, ICE, 0, 0.7);

    // Beton ramkali chap qanot
    const wx0 = -10.4, wx1 = -2.7, wt = 14.4;
    box(wx0, wx0 + 1.1, 0, wt, -0.6, 0.5, FRAME); box(wx1 - 0.35, wx1, 0, wt, -0.6, 0.5, FRAME); box(wx0, wx1, 11.9, wt, -0.6, 0.5, FRAME);
    wall(wx0, wx1, 0, 11.9, -0.5, DARK);
    for (let f = 0; f < 5; f++) {
      const y = f * 2.38;
      [[-9.2, -7.5], [-7.3, -6.7], [-6.5, -5.9], [-5.7, -4.2], [-3.9, -3.15]].forEach(([a, b]) => glass(a, b, y + 0.35, y + 2.1, -0.48, 0.45));
      box(wx0 + 1.1, -4.1, y - 0.12, y + 0.16, -0.5, -0.1, CAP);
    }
    box(-4.12, -3.95, 0, 11.9, -0.5, 0.2, FRAME);

    // Ko‘cha bo‘ylab ketgan yon tomon (chuqurlikka burilgan)
    const ca = Math.cos(0.56), sa = Math.sin(0.56);
    const sp = (u, y, o) => [8.24 + u * ca + o * sa, y, -0.3 - u * sa + o * ca];
    const slant = (u0, u1, y0, y1, o, c, k, e) => quad(sp(u0, y0, o), sp(u1, y0, o), sp(u1, y1, o), sp(u0, y1, o), [sa, 0, ca], c, k || 0, e || 0);
    slant(0, 17, 0, 13.2, 0, STONE);
    let u = 0.55;
    [0.8, 1, 0.5, 0.5, 0.9, 0.5, 0.5, 1, 0.5, 0.5, 0.9, 0.5].forEach((p, n) => {      // och panel, keyin derazalar ustuni
      const w = n % 4 === 0 ? 0.75 : 0.42;
      slant(u, u + p, 0, 12.9, 0.1, PALE); u += p;
      for (let f = 0; f < 5; f++) { const lit = rnd() < 0.34 ? 0.42 + rnd() * 0.5 : 0; slant(u + 0.04, u + w - 0.04, f * 2.55 + 0.55, f * 2.55 + 2.25, 0.03, ICE, 1, lit); }
      u += w;
    });
    slant(-0.1, 17.2, 12.9, 13.35, 0.45, CAP);
    [-6.5, -3.6, 9.6, 13].forEach((x) => box(x - 0.05, x + 0.05, 0, 1.7, 3.2, 3.3, ICE, 7, 1.0));

    // Zal: uchburchak panjarali ship, chapda yog‘och reyka, o‘ngda gerbli devor, oxirida qabulxona
    const Z = -15, HW = 3.1, HH = 3.5;
    quad([-HW, 0, Z], [-HW, 0, -0.4], [-HW, HH, -0.4], [-HW, HH, Z], [1, 0, 0], rgb('#4467AE'), 12, 0.5);
    quad([HW, 0, -0.4], [HW, 0, Z], [HW, HH, Z], [HW, HH, -0.4], [-1, 0, 0], rgb('#5F82C6'), 0, 0.3);
    quad([-HW, HH, -0.4], [HW, HH, -0.4], [HW, HH, Z], [-HW, HH, Z], [0, -1, 0], rgb('#3B5DA3'), 11, 0);
    wall(-HW, HW, 0, HH, Z, rgb('#5C80C8'), 12, 0.7);
    wall(-1.3, 1.3, 1.45, 2.75, Z + 0.05, rgb('#1C6B78'), 0, 0.75);                  // yashil devor
    box(-1.9, 1.9, 0, 1.08, Z + 1.6, Z + 2.3, rgb('#B9CCF0'), 0, 0.45); wall(-1.9, 1.9, 1.04, 1.09, Z + 2.31, ICE, 7, 0.8);
    [-2.55, 2.55].forEach((x) => { box(x - 0.2, x + 0.2, 0, HH, -9.4, -9, rgb('#6E8FD0'), 0, 0.3); cyl(x, -7.4, 0.2, 0, 0.6, 12, () => ICE, 0, 0.25); cyl(x, -7.4, 0.32, 0.6, 1.7, 9, (n) => rgb(n % 2 ? '#1C5F70' : '#17485F'), 0, 0.4); });

    // Turniketlar ichkarida: zanglamas po‘lat ustunchalar
    [-1.95, -0.68, 0.68, 1.95].forEach((x) => {
      cyl(x, -3.0, 0.13, 0, 1.0, 16, () => STEEL, 0, 0.18); box(x - 0.1, x + 0.1, 0, 0.98, -4.1, -3.0, STEEL, 0, 0.12); cyl(x, -4.1, 0.13, 0, 1.0, 16, () => STEEL, 0, 0.18);
      box(x - 0.13, x + 0.13, 0.98, 1.03, -4.15, -2.9, METAL, 0, 0.2); wall(x - 0.02, x + 0.02, 0.2, 0.86, -2.865, ICE, 7, 1.0);
      quad([x - 0.09, 1.035, -2.95], [x + 0.09, 1.035, -2.95], [x + 0.09, 1.035, -3.25], [x - 0.09, 1.035, -3.25], [0, 1, 0], ICE, 7, 0.9);
    });
    cut('solid');

    // Suriladigan eshik qanotlari
    const door = (s) => {
      const x = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], f = 0.05, z0 = -0.2, z1 = -0.14;
      box(...x(1.03, 1.03 - f), 0.02, 2.7, z0, z1, BLACK); box(...x(f + 0.01, 0.01), 0.02, 2.7, z0, z1, METAL, 0, 0.1);
      box(...x(1.03, 0.01), 0.02, 0.12, z0, z1, BLACK); box(...x(1.03, 0.01), 2.62, 2.7, z0, z1, BLACK);
    };
    door(-1); cut('doorL'); door(1); cut('doorR');

    // Yer
    quad([-34, 0, 36], [34, 0, 36], [34, 0, -19], [-34, 0, -19], [0, 1, 0], DARK, 2, 0); cut('floor');

    // Shaffof qismlar
    wall(-1.0, 0, 0.1, 2.65, -0.17, [0, 0, 0], 3, 0.26); cut('glassL');
    wall(0, 1.0, 0.1, 2.65, -0.17, [0, 0, 0], 3, 0.26); cut('glassR');
    wall(-W, -1.05, 0.05, 2.7, -0.06, [0, 0, 0], 3, 0.34); wall(1.05, W, 0.05, 2.7, -0.06, [0, 0, 0], 3, 0.34); wall(-W, W, 2.78, H, -0.06, [0, 0, 0], 3, 0.5); cut('pane');
    const wing = (s) => {
      const a = Math.min(s * 0.56, s * 0.04), b = Math.max(s * 0.56, s * 0.04);
      wall(a, b, 0.2, 0.92, -3.5, [0, 0, 0], 3, 0.4); wall(a, b, 0.9, 0.93, -3.495, ICE, 7, 0.9);
    };
    wing(-1); cut('wingL'); wing(1); cut('wingR');
    const glow = (x, y, z, w, h, c, e) => wall(x - w, x + w, y - h, y + h, z, c, 4, e);
    wall(TC - 0.95, TC + 0.95, 5.3, 7.2, 0.56, ICE, 5, 1.0); wall(T0, T1, 5.12, 5.17, 0.53, ICE, 0, 1.1); wall(T0, T1, 3.95, 3.97, 0.52, DARK);
    wall(TC - 1.42, TC + 1.42, 4.08, 5.04, 0.55, ICE, 6, 1.0); glow(TC, 5.9, 0.54, 2.5, 2.4, [0.25, 0.48, 0.95], 0.55); cut('crest');
    quad([HW - 0.02, 1.35, -4.7], [HW - 0.02, 1.35, -6.1], [HW - 0.02, 2.75, -6.1], [HW - 0.02, 2.75, -4.7], [-1, 0, 0], ICE, 5, 1.0); cut('sign');
    glow(0, 3.3, 1.9, 3.0, 0.8, [0.28, 0.48, 1.0], 0.2);
    glow(0, 1.6, -0.5, 2.8, 2.6, [0.30, 0.54, 1.0], 0.5);
    [-0.68, 0.68].forEach((x) => glow(x, 0.55, -2.84, 0.42, 0.7, [0, 0, 0], 0.5));
    cut('glow');
    for (let i = 0; i < 170; i++) put([(rnd() - 0.5) * 9, rnd() * 11, 0.8 + rnd() * 9], [0, 1, 0], ICE, [rnd(), rnd()], 8, 1);
    cut('snow');
    return { data: new Float32Array(v), R };
  }

  const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
  const mix = (a, b, t) => a + (b - a) * t;

  function create(canvas, shieldUrl, opts) {
    opts = opts || {};
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('IusiGate3D', gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr);

    const { data, R } = build();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [['aP', 3, 0], ['aN', 3, 3], ['aC', 3, 6], ['aU', 2, 9], ['aK', 2, 11]].forEach(([n, size, off]) => {
      const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 52, off * 4);
    });
    const U = {};
    ['uCam', 'uTan', 'uShift', 'uMir', 'uT', 'uPx', 'uHinge', 'uOff', 'uHall', 'uGreen', 'uTex', 'uName'].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const img = new Image();
    img.onload = () => {
      if (gl.isContextLost()) return;
      const c = document.createElement('canvas'); c.width = c.height = 256;
      c.getContext('2d').drawImage(img, 0, 0, 256, 256);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    img.src = shieldUrl;

    // Devordagi yozuv: shrift kelgach qayta chiziladi
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.uniform1i(U.uName, 1);
    const sign = () => {
      if (gl.isContextLost()) return;
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 256;
      x.font = '800 76px Manrope, system-ui, sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      ['XALQARO IJTIMOIY', 'INNOVATSIYALAR', 'UNIVERSITETI'].forEach((t, n) => {      // harflar oralig‘i qo‘lda: eski WebView’larda letterSpacing yo‘q
        const gap = 9, w = [...t].map((ch) => x.measureText(ch).width), all = w.reduce((a, b) => a + b, 0) + gap * (t.length - 1); let at = 512 - all / 2;
        [...t].forEach((ch, i) => { x.fillText(ch, at + w[i] / 2, 44 + n * 84); at += w[i] + gap; });
      });
      gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.activeTexture(gl.TEXTURE0);
    };
    sign(); if (document.fonts) document.fonts.load('800 76px Manrope').then(sign, () => {});

    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0.020, 0.040, 0.088, 1);

    let dpr = Math.min(window.devicePixelRatio || 1, 2), raf = 0, t0 = 0, openAt = 0, greenAt = 0, base = 0.52, headPx = 76, rest = 14, lift = 0;
    let px = 0, tx = 0, slow = 0, frames = 0, last = 0;
    const cam = { x: 0, y: 1.75, z: 11.5, shift: 0.1, tw: 0.36, th: 0.78 };

    // Telefon grafik xotirani qaytarib olsa, qorong‘i ekran o‘rniga 2D sahna chiqadi
    let dead = false;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; if (!dead && opts.onFail) opts.onFail(); });

    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      cam.tw = 0.36; cam.th = cam.tw * h / Math.max(w, 1);
      // Past ekranda kamera uzoqroq turadi, gerb va yozuv sarlavha ostida to‘liq ko‘rinadi; baland ekranda gerb yuqoriroq
      const room = Math.max(h * base - headPx, 90), px1 = (z) => w / (2 * cam.tw * z);
      rest = Math.max(14, Math.min(24, 7.7 / room * w / (2 * cam.tw)));
      lift = Math.max(0, Math.min(3.6, room / px1(rest) - 8.1));
    }

    function frame(ms) {
      raf = requestAnimationFrame(frame);
      if (!t0) t0 = ms;
      const t = (ms - t0) / 1000;
      // Karta o‘qilayotgan tinch holatda 30 kadr yetarli (batareya); harakatda to‘liq tezlik
      const idle = t > 3 && !openAt && !greenAt && Math.abs(tx - px) < 0.02;
      if (idle && ms - last < 30) return;
      // Sekin telefon: avval aniqlikni pasaytiramiz, yetmasa 2D ko‘rinishga o‘tamiz
      if (last && !document.hidden) { frames++; if (ms - last > (idle ? 58 : 42)) slow++; }
      last = ms;
      if (frames === 40) {
        if (slow > 26) { if (dpr > 1) { dpr = 1; } else if (!openAt && opts.onFail) { opts.onFail(); return; } }
        frames = 0; slow = 0;
      }
      size();
      const o = openAt ? (ms - openAt) / 1000 : 0;
      const intro = ease(t / 2.7), far = mix(38, rest, 1 - Math.pow(1 - intro, 1.6));      // butun bino, keyin eshik
      px += (tx - px) * 0.06;
      const go = openAt ? ease((o - 0.55) / 2.0) * ease((o - 0.55) / 2.0 + 0.12) : 0;
      cam.x = mix(2.62 + Math.sin(t * 0.45) * 0.16 + px * 0.5, 0, openAt ? ease((o - 0.2) / 1.5) : 0);
      cam.z = mix(far, -10, go);
      const groundShift = (1 - 2 * base) + cam.y / (far * cam.th);
      cam.shift = mix(groundShift, 0, openAt ? ease(o / 1.5) : 0);
      const green = greenAt ? ease((ms - greenAt) / 260) : 0;
      const wings = openAt ? ease((o - 0.35) / 0.6) * 1.42 : 0;
      const doors = openAt ? ease((o - 0.15) / 0.9) * 0.98 : 0;
      const hall = 0.72 + 0.1 * intro + (openAt ? 0.42 * ease((o - 0.25) / 1.1) : 0);

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(U.uCam, cam.x, cam.y, cam.z); gl.uniform2f(U.uTan, cam.tw, cam.th);
      gl.uniform1f(U.uShift, cam.shift); gl.uniform1f(U.uT, t); gl.uniform1f(U.uPx, 26 * dpr);
      gl.uniform1f(U.uHall, hall); gl.uniform1f(U.uGreen, green);
      const part = (name, hx, hz, ang, mode, ox, oy) => { gl.uniform3f(U.uHinge, hx || 0, hz || 0, ang || 0); gl.uniform3f(U.uOff, ox || 0, oy || 0, 0); gl.drawArrays(mode === undefined ? gl.TRIANGLES : mode, R[name][0], R[name][1]); };
      const pass = (m) => {
        gl.uniform1f(U.uMir, m);
        gl.depthMask(true);
        part('solid'); part('doorL', 0, 0, 0, undefined, -doors); part('doorR', 0, 0, 0, undefined, doors);
        gl.depthMask(false);
        part('sign');
        part('wingL', -0.56, -3.5, wings); part('wingR', 0.56, -3.5, -wings);
        part('glassL', 0, 0, 0, undefined, -doors); part('glassR', 0, 0, 0, undefined, doors); part('pane');
        part('crest', 0, 0, 0, undefined, 0, lift);
        part('glow');
      };
      // Ko‘zgudagi aks, ustidan yer, keyin haqiqiy sahna
      pass(-1);
      gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.uMir, 1); part('floor');
      pass(1);
      if (opts.snow) part('snow', 0, 0, 0, gl.POINTS);
      gl.depthMask(true);
    }

    return {
      start() { if (!raf) { t0 = last = 0; frames = slow = 0; raf = requestAnimationFrame(frame); } },
      stop() { cancelAnimationFrame(raf); raf = 0; },
      reset() { openAt = greenAt = 0; t0 = last = 0; },
      grant() { greenAt = performance.now(); },
      open() { openAt = performance.now(); },
      look(x) { tx = x; },
      ground(v, head) { base = v; if (head) headPx = head; },
      reader() {   // ichkaridagi o‘ng turniketning o‘quvchining ekrandagi joyi (0..1)
        const w = cam.z + 3.0, X = (0.68 - cam.x) / (w * cam.tw), Y = (1.06 - cam.y) / (w * cam.th) + cam.shift;
        return { x: (X + 1) / 2, y: (1 - Y) / 2 };
      },
      destroy() { dead = true; this.stop(); const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); }
    };
  }
  window.IusiGate3D = { create };
})();
