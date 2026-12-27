// Kuş bakışı plan. Çizilen ışınlar süs değil: sesi üreten hesapla aynı geometriden gelir.
class Plan {
  constructor(cv) {
    this.cv = cv; this.c = cv.getContext('2d'); this.halka = []; this.guc = 0; this.yon = 0; this.ort = 0; this.sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
    new ResizeObserver(() => this.#boy()).observe(cv);
    const git = e => { const r = cv.getBoundingClientRect(), s = this.s, li = MekanIR.listener(this.v, [0, 0]);
      const x = (e.clientX - r.left - this.ox) / s, y = (e.clientY - r.top - this.oy) / s, k = v => Math.max(0, Math.min(1, v));
      this.tasi?.([k((x - li.m) / (this.v.W - 2 * li.m)), k((y - li.y0) / (this.v.L - li.m - li.y0))]); };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); this.tut = true; git(e); });
    cv.addEventListener('pointermove', e => this.tut && git(e));
    for (const o of ['pointerup', 'pointercancel']) cv.addEventListener(o, () => { this.tut = false; });
    cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (d) { e.preventDefault(); this.tasi?.(this.pos.map((p, i) => Math.max(0, Math.min(1, p + d[i] * 0.05)))); } });
    // saniyede en çok 30 kare
    let onceki = 0; const f = t => { if (t - onceki > 30) { if (this.v && (this.kirli || this.halka.length)) this.#ciz(Math.min(0.08, (t - onceki) / 1000)); onceki = t; } requestAnimationFrame(f); }; requestAnimationFrame(f);
  }
  ayar(v, pos) { if (v !== this.v) this.halka = []; this.v = v; this.pos = pos; this.#olc(); }
  bak(a) { if (Math.abs(a - this.yon) > 0.01) { this.yon = a; this.kirli = true; } }
  vurus(p) { this.guc = p; this.ort += 0.05 * (p - this.ort); const n = performance.now();
    if (!this.sakin && !document.hidden && p > 0.02 && p > this.ort * 1.12 && n - (this.sonV || 0) > 190) { this.sonV = n; this.halka.push({ r: 0, g: Math.min(1, p * 1.4) }); this.kirli = true; } }
  #boy() { const r = this.cv.getBoundingClientRect(), d = devicePixelRatio; this.w = r.width; this.h = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.c.setTransform(d, 0, 0, d, 0, 0); if (this.v) this.#olc(); }
  #olc() { const p = 14; this.s = Math.min((this.w - 2 * p) / this.v.W, (this.h - 2 * p) / this.v.L); this.ox = (this.w - this.v.W * this.s) / 2; this.oy = (this.h - this.v.L * this.s) / 2; this.kirli = true; }
  #ciz(dt) {
    this.kirli = false;
    const { c, v, s } = this, { W, L } = v, ink = v.renk.ink, isik = v.renk.isik, px = 1 / s, li = MekanIR.listener(v, this.pos);
    const acik = v.beta.yan === 0, yol = (...n) => { c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
    c.clearRect(0, 0, this.w, this.h); c.save(); c.translate(this.ox, this.oy); c.scale(s, s);
    // zemin ve mekâna özgü çizim
    c.fillStyle = ink; c.globalAlpha = 0.07; c.fillRect(0, 0, W, L);
    c.strokeStyle = ink; c.lineWidth = px * 1.2; c.globalAlpha = 0.3; this.#dekor(c, v, px);
    // sahne
    if (!v.hedef) c.globalAlpha = 0.2, c.fillRect(W / 2 - v.spk.s * 1.15, 0, v.spk.s * 2.3, v.spk.y + 0.012 * L);
    // duvarlar
    c.globalAlpha = 1; c.lineWidth = px * 3.5; if (acik) { c.setLineDash([px * 2, px * 12]); c.lineCap = 'round'; }
    c.strokeRect(0, 0, W, L); c.setLineDash([]); c.lineCap = 'butt';
    if (v.duvar) { c.lineWidth = px * 6; yol([0, v.duvar], [v.kapi - 0.8, v.duvar]); c.stroke(); yol([v.kapi + 0.8, v.duvar], [W, v.duvar]); c.stroke(); }
    // ses dalgaları
    const spk = [-1, 1].map(k => [W / 2 + k * v.spk.s, v.spk.y]), max = Math.hypot(W, L);
    c.save(); c.beginPath(); c.rect(0, 0, W, v.duvar || L); c.clip(); c.strokeStyle = isik;
    this.halka = this.halka.filter(h => (h.r += dt * max / 1.3) < max);
    for (const h of this.halka) for (const [x, y] of spk) { c.globalAlpha = h.g * 0.75 * (1 - h.r / max) ** 1.5; c.lineWidth = px * (1 + 5 * h.g); c.beginPath(); c.arc(x, y, h.r, 0, 7); c.stroke(); }
    c.restore();
    // ışınlar: doğrudan ses ve birinci yansımalar
    c.strokeStyle = isik; c.lineCap = 'round';
    for (const [x, y] of spk) {
      if (v.duvar && li.y >= v.duvar) { const k = [v.kapi, v.duvar]; c.globalAlpha = 0.8; c.lineWidth = px * 2; yol([x, y], k, [li.x, li.y]); c.stroke(); continue; }
      c.globalAlpha = 0.95; c.lineWidth = px * 2.4; yol([x, y], [li.x, li.y]); c.stroke();
      for (const [b, X, Y, n] of [[v.beta.yan, -x, y, 0], [v.beta.yan, 2 * W - x, y, W], [v.beta.arka, x, 2 * (v.duvar || L) - y, v.duvar || L]]) {
        if (!b) continue;
        const u = X !== x ? (n - li.x) / (X - li.x) : (n - li.y) / (Y - li.y), k = [li.x + u * (X - li.x), li.y + u * (Y - li.y)];
        c.globalAlpha = b * 0.5; c.lineWidth = px * 1.3; yol([x, y], k, [li.x, li.y]); c.stroke(); c.beginPath(); c.arc(...k, px * 2.6, 0, 7); c.fillStyle = isik; c.fill();
      }
    }
    // hoparlörler
    c.globalAlpha = 1; c.fillStyle = isik; for (const [x, y] of spk) c.fillRect(x - px * 9, y - px * 5, px * 18, px * 10);
    // dinleyici: kulaklıklı baş
    c.translate(li.x, li.y); c.rotate(-this.yon); c.fillStyle = v.renk.bg; c.beginPath(); c.arc(0, 0, px * 17, 0, 7); c.fill();
    c.fillStyle = ink; c.beginPath(); c.arc(0, 0, px * 11, 0, 7); c.fill(); yol([-px * 5, -px * 9], [0, -px * 16], [px * 5, -px * 9]); c.fill();
    c.strokeStyle = isik; c.lineWidth = px * 5; for (const k of [-1, 1]) { yol([k * px * 13, -px * 5], [k * px * 13, px * 5]); c.stroke(); }
    c.restore();
  }
  #dekor(c, v, px) {
    const { W, L } = v, d = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }, r = (x, y, w, h) => c.strokeRect(x, y, w, h);
    const yay = (y0, n, a) => { for (let i = 0; i < n; i++) { const R = y0 + a * i; c.beginPath(); c.arc(W / 2, 0, R, 0.12, Math.PI - 0.12); c.stroke(); } };
    c.save(); c.beginPath(); c.rect(0, 0, W, L); c.clip();
    if (v.id === 'kulup') { for (let x = 0; x < 6; x++) for (let y = 0; y < 5; y++) r(3 + x * 2, 5 + y * 2, 2, 2); r(W - 2, 9, 1.1, 10); for (let i = 0; i < 6; i++) d(W - 2.8, 10 + i * 1.6, 0.35); }
    if (v.id === 'konser') yay(12, 30, 1.25);
    if (v.id === 'arena') { r(14, 14, 42, 62); for (let i = 1; i < 5; i++) { c.beginPath(); c.roundRect(14 - i * 3, 14, 42 + i * 6, 62 + i * 4.5, 8 + i * 2); c.stroke(); } }
    if (v.id === 'stadyum') { r(23, 24, 64, 100); yol2(c, [23, 74], [87, 74]); d(55, 74, 9.15); r(35, 107.5, 40, 16.5); for (let i = 1; i < 5; i++) { c.beginPath(); c.roundRect(23 - i * 4.5, 20 - i * 3, 64 + i * 9, 108 + i * 7, 14 + i * 3); c.stroke(); } }
    if (v.id === 'festival') { for (const x of [16, 64]) r(x - 2, 52, 4, 4); let k = 7; for (let i = 0; i < 46; i++) { k = (k * 73 + 41) % 997; const u = (k % 100) / 100, q = i < 32; d(q ? (i % 2 ? 1 : W - 1) + (u - 0.5) * 6 : i * 5.5 - 172, q ? 14 + i * 3 : L - 2 - u * 5, 1.6 + u * 1.8); } }
    if (v.id === 'caz') { for (const [x, y] of [[1.7, 4.2], [4, 4.6], [6.3, 4.2], [1.5, 7], [3.9, 7.5], [6.4, 7], [2, 10], [4.6, 10.2]]) { d(x, y, 0.42); for (let i = 0; i < 3; i++) d(x + 0.72 * Math.cos(i * 2.1 + x), y + 0.72 * Math.sin(i * 2.1 + x), 0.2); } r(1, 11.7, 6, 0.6); }
    const masa = (x, y, R, n) => { d(x, y, R); for (let i = 0; i < n; i++) d(x + (R + 0.35) * Math.cos(i * 6.283 / n), y + (R + 0.35) * Math.sin(i * 6.283 / n), 0.2); };
    if (v.id === 'taverna') { d(W / 2, 6, 2.1); d(W / 2, 6, 1.8); for (const [x, y] of [[1.6, 4], [10.4, 4], [1.6, 7.5], [10.4, 7.5], [1.8, 11], [4.8, 10.8], [7.6, 10.8], [10.3, 11], [3.2, 14.2], [6.2, 14.4], [9.2, 14.2]]) { r(x - 0.75, y - 0.5, 1.5, 1); for (const k of [-0.45, 0.45]) { d(x + k, y - 0.8, 0.2); d(x + k, y + 0.8, 0.2); } } }
    if (v.id === 'turku') { for (const [x, y] of [[1.4, 3.6], [3.6, 4], [5.7, 3.6], [1.4, 6.2], [3.6, 6.6], [5.7, 6.2], [1.5, 8.8], [3.8, 9.2]]) { r(x - 0.4, y - 0.4, 0.8, 0.8); for (const [a, b] of [[-0.65, 0], [0.65, 0], [0, 0.65]]) d(x + a, y + b, 0.18); } r(5.7, 8.2, 0.7, 3.2); }
    if (v.id === 'dugun') { r(7, 5, 10, 9); for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) if (j > 2 || i === 0 || i === 4) masa(3 + i * 4.5, 6 + j * 4.7, 0.9, 8); }
    if (v.id === 'depo') for (let x = 1; x < 4; x++) for (let y = 1; y < 7; y++) { const X = x * 7.5, Y = y * 7.9; r(X - 0.5, Y - 0.5, 1, 1); yol2(c, [X - 0.5, Y - 0.5], [X + 0.5, Y + 0.5]); }
    if (v.id === 'katedral') { for (let y = 0; y < 8; y++) for (const x of [7, 21]) { d(x, 10 + y * 8.6, 1); yol2(c, [x, 10 + y * 8.6], [28 - x, 18.6 + y * 8.6]); } for (let i = 0; i < 24; i++) { r(8.6, 16 + i * 2.4, 4.4, 0.7); r(15, 16 + i * 2.4, 4.4, 0.7); } }
    if (v.id === 'tapinak') { for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + Math.PI / 14; d(W / 2 + 11.5 * Math.cos(a), 17 + 11.5 * Math.sin(a), 1); d(W / 2 + 11.5 * Math.cos(a), 17 + 11.5 * Math.sin(a), 0.7); } for (const R of [13.4, 9.4, 5, 4.6]) d(W / 2, 17, R); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; yol2(c, [W / 2 + 5 * Math.cos(a), 17 + 5 * Math.sin(a)], [W / 2 + 9.4 * Math.cos(a), 17 + 9.4 * Math.sin(a)]); } r(W / 2 - 2.5, 0.8, 5, 1.6); }
    if (v.id === 'hamam') { const o = (R) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c[i ? 'lineTo' : 'moveTo'](4.5 + R * Math.cos(a), 4.5 + R * Math.sin(a)); } c.closePath(); c.stroke(); }; o(1.5); o(1.75); o(4.1); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; d(4.5 + 3.4 * Math.cos(a), 4.5 + 3.4 * Math.sin(a), 0.28); } }
    if (v.id === 'yanoda') { for (let x = 0; x < 6; x++) for (let y = 0; y < 4; y++) r(3 + x * 2, 4 + y * 2, 2, 2); for (let i = 0; i < 4; i++) { r(0, 16 + i * 2, 1.6, 2); } const X = v.kapi + 0.8; c.beginPath(); c.arc(X, 13, 1.6, Math.PI / 2, Math.PI); c.stroke(); yol2(c, [X, 13], [X, 14.6]); }
    if (v.id === 'araba') { for (const [x, y] of [[0.14, 0.85], [0.86, 0.85], [0.14, 1.85]]) { c.beginPath(); c.roundRect(x, y, x === 0.14 && y > 1 ? 1.22 : 0.5, 0.5, 0.1); c.stroke(); c.beginPath(); c.roundRect(x + 0.03, y + 0.5, x === 0.14 && y > 1 ? 1.16 : 0.44, 0.12, 0.05); c.stroke(); } d(0.39, 0.55, 0.17); d(0.39, 0.55, 0.04); let k = 3; for (let i = 0; i < 60; i++) { k = (k * 73 + 41) % 997; const a = k % 150 / 100; k = (k * 73 + 41) % 997; const b = k % 270 / 100; yol2(c, [a, b], [a - 0.02, b + 0.07]); } }
    if (v.id === 'arabadis') { const q = (x, y, w, h, k) => { c.beginPath(); c.roundRect(x, y, w, h, k); c.stroke(); }; q(5.1, 0.7, 1.8, 4.4, 0.4); q(5.3, 1.9, 1.4, 2.2, 0.25); q(5.35, 2.4, 1.3, 1.2, 0.1); for (const x of [5.25, 6.35]) { q(x, 0.72, 0.4, 0.14, 0.05); q(x, 4.94, 0.4, 0.14, 0.05); } yol2(c, [1.6, 0], [1.6, L]); yol2(c, [1.8, 0], [1.8, L]); let k = 3; for (let i = 0; i < 110; i++) { k = (k * 73 + 41) % 997; const a = k / 997 * W; k = (k * 73 + 41) % 997; const b = k / 997 * L; yol2(c, [a, b], [a - 0.1, b + 0.4]); } }
    if (v.id === 'vapurust') { r(4, 0.6, 4, 2); d(6, 8, 1.1); d(6, 8, 0.8); for (const x of [0.5, 11.5]) { yol2(c, [x, 0], [x, L]); for (let i = 0; i < 18; i++) d(x, i + 0.5, 0.08); } for (let i = 0; i < 4; i++) for (const x of [2, 7.4]) r(x, 11 + i * 1.6, 2.6, 0.6); }
    if (v.id === 'otobusdis') { c.beginPath(); c.roundRect(1.6, 1.4, 10.8, 2.5, 0.35); c.stroke(); for (let i = 0; i < 9; i++) r(2.3 + i * 1.05, 3.55, 0.8, 0.12); r(11.2, 3.5, 0.8, 0.4); for (let i = 0; i < 7; i++) yol2(c, [1 + i * 2, 9], [1 + i * 2, 13]); for (const [x, y] of [[3, 15.4], [7, 15.8], [11, 15.2]]) { d(x, y, 0.45); for (const k of [-0.8, 0.8]) d(x + k, y, 0.22); } }
    if (v.benim && v.ir) { const q = v.ir.length / 60; for (let i = 0; i < 60; i++) { let m = 0; for (let j = i * q | 0; j < (i + 1) * q; j++) m = Math.max(m, Math.abs(v.ir[j])); const x = (i + 0.5) / 60 * W, h = Math.max(0.01, m ** 0.6) * L * 0.2; yol2(c, [x, L * 0.72 - h], [x, L * 0.72 + h]); } }
    if (v.id === 'bosev') { r(0.3, 4.9, 0.9, 0.7); r(0.42, 5.02, 0.66, 0.46); r(3.7, 5.7, 0.8, 0.8); yol2(c, [3.7, 5.7], [4.5, 6.5]); for (let i = 1; i < 10; i++) yol2(c, [i * 0.5, 0], [i * 0.5, L]); r(1.6, L - 0.12, 1.8, 0.12); }
    if (v.id === 'metro') { for (const x of [2.2, 3.6, 13.4, 14.8]) yol2(c, [x, 0], [x, L]); for (let y = 1; y < L; y += 2) { yol2(c, [1.8, y], [4, y]); yol2(c, [13, y], [15.2, y]); } for (let i = 0; i < 6; i++) r(8, 12 + i * 11, 1, 4); }
    if (v.id === 'merdiven') { for (let i = 0; i < 9; i++) { yol2(c, [0.2, 1.4 + i * 0.5], [1.6, 1.4 + i * 0.5]); yol2(c, [3.4, 1.4 + i * 0.5], [4.8, 1.4 + i * 0.5]); } r(1.6, 1.4, 1.8, 4); }
    if (v.id === 'havuz') { r(3, 5, 10, 24); for (let i = 1; i < 5; i++) yol2(c, [3 + i * 2, 5], [3 + i * 2, 29]); for (let j = 0; j < 7; j++) { c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(3 + i / 4, 7 + j * 3.3 + 0.35 * Math.sin(i * 0.6 + j * 2)); c.stroke(); } }
    if (v.id === 'sahil') { for (let j = 0; j < 7; j++) { c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(48 + j * 3.4 + 2.4 * Math.sin(i * 0.17 + j * 0.8), i * 1.5); c.stroke(); } d(20, 34, 1.4); for (let i = 0; i < 6; i++) { const a = i * 1.05; yol2(c, [20 + 2.6 * Math.cos(a), 34 + 2.6 * Math.sin(a)], [20 + 4.2 * Math.cos(a + 0.3), 34 + 4.2 * Math.sin(a + 0.3)]); } }
    if (v.id === 'cati' || v.id === 'catiacik') { yol2(c, [W / 2, 0], [W / 2, L]); for (let i = 1; i < 8; i++) { yol2(c, [0, i], [W / 2, i - 0.35]); yol2(c, [W, i], [W / 2, i - 0.35]); } r(0.4, 5.3, 1.5, 2.2); r(0.6, 5.45, 1.1, 0.5); r(3.5, 3, 0.9, 1.1); yol2(c, [3.95, 3], [3.95, 4.1]); }
    if (v.id === 'vapur') { for (let i = 0; i < 11; i++) for (const x of [2.4, 5, 7.1]) r(x, 5 + i * 2.4, 1.5, 0.7); for (const x of [0.7, 10.3]) for (let i = 0; i < 16; i++) r(x - 0.25, 2 + i * 2, 0.5, 1.2); for (const [x, y] of [[4.6, 32], [6.4, 32]]) { d(x, y, 0.6); d(x, y, 0.3); } }
    if (v.id === 'otobus') { for (let i = 0; i < 10; i++) for (const x of [0.12, 0.62, 1.42, 1.92]) { c.beginPath(); c.roundRect(x, 1.5 + i * 0.9, 0.45, 0.45, 0.08); c.stroke(); } r(0.15, 0.15, 0.9, 0.8); d(0.6, 0.55, 0.22); }
    if (v.id === 'koridor') { for (let i = 0; i < 9; i++) for (const x of [0, 3.65]) r(x, 3 + i * 4.3, 0.35, 1.2); for (let i = 0; i < 26; i++) for (const x of [0, 3.55]) if (i % 5 > 1) r(x, 1.5 + i * 1.5, 0.45, 0.5); for (let i = 1; i < 21; i++) yol2(c, [0.6, i * 2], [3.4, i * 2]); }
    if (v.id === 'karli') { yol2(c, [2.6, 0], [2.6, L]); yol2(c, [11.4, 0], [11.4, L]); for (let i = 0; i < 5; i++) { d(2.6, 7 + i * 12, 0.5); d(2.6, 7 + i * 12, 2.4); } let k = 5; for (let i = 0; i < 120; i++) { k = (k * 73 + 41) % 997; const a = k / 997 * W; k = (k * 73 + 41) % 997; d(a, k / 997 * L, 0.13 + (i % 3) * 0.07); } for (let i = 0; i < 24; i++) { c.beginPath(); c.ellipse(6.7 + (i % 2) * 0.6, 20 + i * 1.6, 0.17, 0.36, 0, 0, 7); c.stroke(); } }
    if (v.id === 'bosluk') for (let i = 1; i < 13; i++) { c.globalAlpha = 0.34 * (1 - i / 14); d(W / 2, L / 2, i * i * 0.27 + i); }
    c.restore();
  }
}
function yol2(c, a, b) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
