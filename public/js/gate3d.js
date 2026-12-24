/* MyIUSI kirish sahnasi (3D, WebGL).
   IUSI binosi kechasi: shisha fasad, yorug‘ gerb, turniket va eshiklar.
   Kutubxonasiz yozilgan, shuning uchun sahifa og‘irlashmaydi.
   Foydalanish: const g = IusiGate3D.create(canvas, 'assets/iusi-shield.png'); g.start(); g.open(cb); g.stop(); */
(function () {
  'use strict';

  const VS = `
  precision highp float;
  attribute vec3 aP; attribute vec3 aN; attribute vec3 aC; attribute vec2 aU; attribute vec2 aK;
  uniform vec3 uCam; uniform vec2 uTan; uniform float uShift, uMir, uT, uPx; uniform vec3 uHinge;
  varying vec3 vP, vN, vC; varying vec2 vU, vK;
  void main() {
    vec3 p = aP, n = aN;
    float c = cos(uHinge.z), s = sin(uHinge.z);
    vec2 q = p.xz - uHinge.xy;
    p.xz = uHinge.xy + vec2(q.x * c + q.y * s, -q.x * s + q.y * c);
    n.xz = vec2(n.x * c + n.z * s, -n.x * s + n.z * c);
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
  uniform vec3 uCam; uniform float uT, uHall, uGreen, uMir; uniform sampler2D uTex;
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
      light += ICE * lamp(vec3(0.0, 3.3, 1.3), 7.0);
      light += ICE * lamp(vec3(0.0, 2.2, -1.5), 9.0 * uHall);
      light += ICE * lamp(vec3(0.0, 5.5, 1.6), 3.2);
      light += led * lamp(vec3(-1.1, 0.8, 4.9), 0.9);
      light += led * lamp(vec3(1.1, 0.8, 4.9), 0.9);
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
      float half_ = 1.55 + z * 0.24;
      float beam = smoothstep(half_ + 0.25 + z * 0.12, half_ - 0.35, abs(vP.x)) * exp(-z * 0.17);
      beam = mix(beam, 1.0, inside);
      col += vec3(0.42, 0.68, 1.0) * beam * (0.03 + 0.46 * uHall * uHall) * (0.85 + 0.15 * line);
      col += led * 0.16 / (1.0 + 2.5 * dot(vP.xz - vec2(-1.4, 4.6), vP.xz - vec2(-1.4, 4.6)));
      col += led * 0.16 / (1.0 + 2.5 * dot(vP.xz - vec2(1.4, 4.6), vP.xz - vec2(1.4, 4.6)));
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
    } else if (k < 7.5) {                            // LED chiziqlar
      col = mix(led, vec3(1.0), 0.35) * e;
    } else if (k < 8.5) {                            // qor
      float r = length(gl_PointCoord - 0.5) * 2.0;
      col = ICE; a = 0.55 * smoothstep(1.0, 0.2, r);
    } else {                                         // zal ichidagi nur
      float g = 1.0 - 0.55 * length((vU - vec2(0.5, 0.45)) * vec2(1.0, 0.8));
      col = vC * e * mix(0.55, 1.25, uHall) * g;
    }

    if (k < 3.5 || k > 8.5) {
      float fog = clamp((dist - 9.0) / 34.0, 0.0, 0.75) * step(0.0, vP.z + 1.0);
      col = mix(col, NIGHT, fog);
      float up = smoothstep(4.0, 11.0, vP.y * uMir);
      if (vP.z > -1.5) col *= 1.0 - 0.45 * up;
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

    // Kirish ustuni (haqiqiy binodagi gerbli devor)
    const W = 1.6, H = 3.6, S = 2.35;
    wall(-S, -W, 0, 14, 0.5, STONE); wall(W, S, 0, 14, 0.5, STONE); wall(-W, W, H, 14, 0.5, STONE);
    quad([-S, 0, -0.6], [-S, 0, 0.5], [-S, 14, 0.5], [-S, 14, -0.6], [-1, 0, 0], STONE, 0, 0);
    quad([S, 0, 0.5], [S, 0, -0.6], [S, 14, -0.6], [S, 14, 0.5], [1, 0, 0], STONE, 0, 0);
    quad([-W, 0, 0.5], [-W, 0, -0.4], [-W, H, -0.4], [-W, H, 0.5], [1, 0, 0], METAL, 0, 0.1);
    quad([W, 0, -0.4], [W, 0, 0.5], [W, H, 0.5], [W, H, -0.4], [-1, 0, 0], METAL, 0, 0.1);
    quad([-W, H, 0.5], [W, H, 0.5], [W, H, -0.4], [-W, H, -0.4], [0, -1, 0], METAL, 0, 0.3);
    // Panellar orasidagi choklar va yorug‘ chiziq
    [6.75, 9.0, 11.2].forEach((y) => wall(-S, S, y, y + 0.03, 0.51, DARK));
    wall(-S, S, 4.02, 4.07, 0.52, ICE, 0, 1.1);
    quad([1.35, 6.8, 0.52], [1.42, 6.8, 0.52], [S, 8.6, 0.52], [S, 8.45, 0.52], [0, 0, 1], ICE, 0, 0.9);
    // Soyabon
    box(-S, S, H + 0.02, H + 0.2, 0.5, 2.3, STONE);
    box(-S + 0.1, S - 0.1, H - 0.01, H + 0.02, 1.95, 2.1, ICE, 0, 1.6);

    // Romb panjarali tasma (binoning burchagi)
    wall(S, 3.0, 0, 14, -0.35, rgb('#3A63B4'), 0, 0.28);
    for (let y = 0; y < 13; y += 1.15) {
      const t = 0.07;
      [[S, 3.0], [3.0, S]].forEach(([a, b]) => quad([a - t, y, -0.2], [a + t, y, -0.2], [b + t, y + 1.15, -0.2], [b - t, y + 1.15, -0.2], [0, 0, 1], DARK, 0, 0));
    }

    // Shisha fasad: qavatlar, derazalar, vertikal qovurg‘alar
    const side = (x0, x1) => {
      const bay = 0.98, FL = 2.75;
      wall(x0, x1, 0, 14, -0.62, DARK);
      for (let f = 0; f < 5; f++) for (let x = x0; x < x1 - 0.1; x += bay) {
        const lit = rnd() < (f === 0 ? 0.6 : 0.36) ? 0.42 + rnd() * 0.5 : 0;
        wall(x + 0.07, x + bay - 0.07, f * FL + 0.28, f * FL + FL - 0.1, -0.6, ICE, 1, lit);
      }
      for (let x = x0; x <= x1 + 0.01; x += bay) box(x - 0.055, x + 0.055, 0, 14, -0.6, -0.22, FIN);
      for (let f = 1; f < 5; f++) box(x0, x1, f * FL - 0.08, f * FL + 0.24, -0.6, -0.42, STONE);
    };
    side(-S - 0.98 * 6, -S); side(3.0, 3.0 + 0.98 * 6);

    // Zal: devor, shift, yorug‘ ramkalar, oxirida nur
    const Z = -19, HW = 2.5, HH = 3.75;
    quad([-HW, 0, Z], [-HW, 0, -0.4], [-HW, HH, -0.4], [-HW, HH, Z], [1, 0, 0], rgb('#27509F'), 0, 0.22);
    quad([HW, 0, -0.4], [HW, 0, Z], [HW, HH, Z], [HW, HH, -0.4], [-1, 0, 0], rgb('#27509F'), 0, 0.22);
    quad([-HW, HH, -0.4], [HW, HH, -0.4], [HW, HH, Z], [-HW, HH, Z], [0, -1, 0], rgb('#1E3F80'), 0, 0.2);
    wall(-HW, HW, 0, HH, Z, [0.30, 0.50, 1.0], 9, 1.0);
    for (let z = -1.6; z > Z + 1; z -= 2.3) {
      const t = 0.07;
      box(-HW, -HW + t, 0, HH, z - t, z, ICE, 9, 1.25); box(HW - t, HW, 0, HH, z - t, z, ICE, 9, 1.25);
      box(-HW, HW, HH - t, HH, z - t, z, ICE, 9, 1.25);
    }

    // Turniket ustunlari
    [-1, 1].forEach((s) => {
      const lane = (x) => {
        const a = Math.min(x, x + s * 0.32), b = a + 0.32;
        box(a, b, 0, 1.0, 3.7, 4.9, rgb('#35589F')); box(a - 0.02, b + 0.02, 1.0, 1.05, 3.66, 4.94, METAL, 0, 0.1);
        box(a + 0.13, a + 0.19, 0.16, 0.86, 4.9, 4.915, ICE, 7, 1.0);
        quad([a + 0.05, 1.055, 4.8], [b - 0.05, 1.055, 4.8], [b - 0.05, 1.055, 4.5], [a + 0.05, 1.055, 4.5], [0, 1, 0], ICE, 7, 0.75);
      };
      lane(s * 1.25); lane(s * 3.35);
      box(Math.min(s * 1.6, s * 3.3), Math.max(s * 1.6, s * 3.3), 0.9, 0.94, 4.26, 4.3, METAL);
    });
    cut('solid');

    // Harakatlanuvchi qismlar
    const door = (s) => {
      const x = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], f = 0.075, z0 = -0.14, z1 = -0.06;
      box(...x(W, W - f), 0.02, H - 0.02, z0, z1, METAL, 0, 0.12); box(...x(f + 0.01, 0.01), 0.02, H - 0.02, z0, z1, METAL, 0, 0.12);
      box(...x(W, 0.01), 0.02, 0.16, z0, z1, METAL, 0, 0.12); box(...x(W, 0.01), H - 0.1, H - 0.02, z0, z1, METAL, 0, 0.12);
      box(...x(0.2, 0.25), 0.75, 1.75, z1 + 0.05, z1 + 0.1, ICE, 0, 0.55);
    };
    door(-1); cut('doorL'); door(1); cut('doorR');

    // Yer
    quad([-14, 0, 14], [14, 0, 14], [14, 0, -19], [-14, 0, -19], [0, 1, 0], DARK, 2, 0); cut('floor');

    // Shaffof qismlar
    wall(-W, 0, 0.02, H, -0.1, [1, 1, 0], 3, 0.40); cut('glassL');
    wall(0, W, 0.02, H, -0.1, [1, 0, 0], 3, 0.40); cut('glassR');
    const wing = (s) => {
      const a = Math.min(s * 1.25, s * 0.05), b = Math.max(s * 1.25, s * 0.05);
      wall(a, b, 0.22, 0.95, 4.28, [0, 0, 0], 3, 0.34);
      wall(a, b, 0.93, 0.955, 4.285, ICE, 7, 0.9);
    };
    wing(-1); cut('wingL'); wing(1); cut('wingR');
    wall(-0.98, 0.98, 4.35, 6.31, 0.56, ICE, 5, 1.0);
    wall(-0.7, 0.7, 1.15, 2.55, Z + 0.1, ICE, 5, 1.2); cut('sign');
    const glow = (x, y, z, w, h, c, e) => wall(x - w, x + w, y - h, y + h, z, c, 4, e);
    glow(0, 5.3, 0.54, 2.6, 2.3, [0.25, 0.48, 0.95], 0.42);
    glow(0, 3.6, 2.35, 3.0, 0.8, [0.28, 0.48, 1.0], 0.20);
    glow(0, 1.8, -0.5, 2.6, 2.6, [0.30, 0.54, 1.0], 0.42);
    [-1.41, 1.41].forEach((x) => { glow(x, 0.52, 4.95, 0.62, 0.85, [0, 0, 0], 0.55); });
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
    ['uCam', 'uTan', 'uShift', 'uMir', 'uT', 'uPx', 'uHinge', 'uHall', 'uGreen', 'uTex'].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });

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

    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0.020, 0.040, 0.088, 1);

    let dpr = Math.min(window.devicePixelRatio || 1, 2), raf = 0, t0 = 0, openAt = 0, greenAt = 0, base = 0.52;
    let px = 0, tx = 0, slow = 0, frames = 0, last = 0;
    const cam = { x: 0, y: 1.75, z: 11.5, shift: 0.1, tw: 0.36, th: 0.78 };

    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      cam.tw = 0.36; cam.th = cam.tw * h / Math.max(w, 1);
    }

    function frame(ms) {
      raf = requestAnimationFrame(frame);
      if (!t0) t0 = ms;
      const t = (ms - t0) / 1000;
      // Sekin telefon: avval aniqlikni pasaytiramiz, yetmasa 2D ko‘rinishga o‘tamiz
      if (last && !document.hidden) { frames++; if (ms - last > 42) slow++; }
      last = ms;
      if (frames === 40) {
        if (slow > 26) { if (dpr > 1) { dpr = 1; } else if (!openAt && opts.onSlow) { opts.onSlow(); return; } }
        frames = 0; slow = 0;
      }
      size();
      const o = openAt ? (ms - openAt) / 1000 : 0;
      const intro = 1 - Math.pow(1 - Math.min(t / 1.9, 1), 3);
      px += (tx - px) * 0.06;
      const go = openAt ? ease((o - 0.55) / 2.0) * ease((o - 0.55) / 2.0 + 0.12) : 0;
      cam.x = mix(Math.sin(t * 0.45) * 0.16 + px * 0.5, 0, ease(o / 0.8));
      cam.z = mix(mix(15, 11.5, intro), -13, go);
      const groundShift = (1 - 2 * base) + cam.y / ((mix(15, 11.5, intro)) * cam.th);
      cam.shift = mix(groundShift, 0, openAt ? ease(o / 1.5) : 0);
      const green = greenAt ? ease((ms - greenAt) / 260) : 0;
      const wings = openAt ? ease(o / 0.55) * 1.42 : 0;
      const doors = openAt ? ease((o - 0.25) / 1.0) * 1.62 : 0;
      const hall = 0.42 + 0.08 * intro + (openAt ? 0.75 * ease((o - 0.25) / 1.1) : 0);

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(U.uCam, cam.x, cam.y, cam.z); gl.uniform2f(U.uTan, cam.tw, cam.th);
      gl.uniform1f(U.uShift, cam.shift); gl.uniform1f(U.uT, t); gl.uniform1f(U.uPx, 26 * dpr);
      gl.uniform1f(U.uHall, hall); gl.uniform1f(U.uGreen, green);
      const part = (name, hx, hz, ang, mode) => { gl.uniform3f(U.uHinge, hx || 0, hz || 0, ang || 0); gl.drawArrays(mode === undefined ? gl.TRIANGLES : mode, R[name][0], R[name][1]); };
      const pass = (m) => {
        gl.uniform1f(U.uMir, m);
        gl.depthMask(true);
        part('solid'); part('doorL', -1.6, -0.1, doors); part('doorR', 1.6, -0.1, -doors);
        gl.depthMask(false);
        part('sign');
        part('glassL', -1.6, -0.1, doors); part('glassR', 1.6, -0.1, -doors);
        part('wingL', -1.25, 4.28, wings); part('wingR', 1.25, 4.28, -wings);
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
      ground(v) { base = v; },
      reader() {   // o‘ng ustundagi o‘quvchining ekrandagi joyi (0..1)
        const w = cam.z - 4.65, X = (1.41 - cam.x) / (w * cam.tw), Y = (1.06 - cam.y) / (w * cam.th) + cam.shift;
        return { x: (X + 1) / 2, y: (1 - Y) / 2 };
      },
      destroy() { this.stop(); const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); }
    };
  }
  window.IusiGate3D = { create };
})();
