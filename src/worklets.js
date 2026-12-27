// Yakalanan sesi düzgün akıtan halka tampon + çıkış sınırlayıcı. Ses iş parçacığında çalışır.
const TAPS = 16, PH = 256;
const TAB = new Float32Array((PH + 1) * TAPS);
for (let p = 0; p <= PH; p++) {
  let s = 0;
  for (let k = 0; k < TAPS; k++) {
    const u = k - 7 - p / PH, w = Math.abs(u) < 8 ? 0.42 + 0.5 * Math.cos(Math.PI * u / 8) + 0.08 * Math.cos(2 * Math.PI * u / 8) : 0;
    s += TAB[p * TAPS + k] = (Math.abs(u) < 1e-7 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u)) * w;
  }
  for (let k = 0; k < TAPS; k++) TAB[p * TAPS + k] /= s;
}

class Kaynak extends AudioWorkletProcessor {
  constructor() {
    super();
    this.N = 1 << 17; this.L = new Float32Array(this.N); this.R = new Float32Array(this.N);
    this.w = 0; this.r = 0; this.oran = 1; this.hedef = 0.035; this.calisiyor = false;
    this.ort = 0; this.duz = 0; this.n = 0; this.tepe = 0; this.bosalma = 0; this.kaz = 0;
    this.port.onmessage = ({ data: d }) => {
      if (d.sifirla) { this.w = this.r = 0; this.calisiyor = false; this.hedef = d.hedef; this.bosalma = 0; return; }
      const x = d.pcm, c = d.kanal, n = x.length / c, m = this.N - 1;
      this.oran = d.hiz / sampleRate; this.hiz = d.hiz;
      for (let i = 0; i < n; i++) {
        const a = x[i * c], b = c > 1 ? x[i * c + 1] : a, j = this.w & m;
        this.L[j] = a; this.R[j] = b; this.w++;
        const p = Math.abs(a) > Math.abs(b) ? Math.abs(a) : Math.abs(b); if (p > this.tepe) this.tepe = p;
      }
    };
  }
  process(_, [out]) {
    const n = out[0].length, m = this.N - 1, hz = this.hiz || sampleRate, target = this.hedef * hz;
    let fill = this.w - this.r;
    if (fill > hz * 0.35) { this.r = this.w - Math.ceil(target); this.kaz = 0; fill = target; this.ort = 0; } // çok birikti: güncele atla
    if (!this.calisiyor && fill >= target + TAPS) { this.calisiyor = true; this.ort = 0; this.r = this.w - Math.ceil(target); this.kaz = 0; fill = target; }
    if (this.calisiyor && fill < n * this.oran + TAPS) { // boşaldı
      this.calisiyor = false; this.bosalma++;
      if (this.sonBosalma && currentTime - this.sonBosalma < 5) this.hedef = Math.min(0.12, this.hedef + 0.006);
      this.sonBosalma = currentTime;
    }
    if (this.calisiyor) {
      // Saat kayması: tampon hedeften saparsa hızı duyulmayacak kadar (binde 1.5) değiştir
      this.ort += 0.004 * (fill - target - this.ort);
      const dev = this.ort / hz;
      if (!this.duz && Math.abs(dev) > 0.012) this.duz = Math.sign(dev);
      else if (this.duz && this.duz * dev < 0.001) this.duz = 0;
      const step = this.oran * (1 + this.duz * 0.0015), dogrudan = step === 1;
      if (dogrudan && this.r !== Math.floor(this.r)) this.r = Math.round(this.r);
      for (let i = 0; i < n; i++) {
        if (this.kaz < 1) this.kaz = Math.min(1, this.kaz + 1 / 256);
        let l = 0, q = 0; const i0 = Math.floor(this.r);
        if (dogrudan) { l = this.L[(i0 + 7) & m]; q = this.R[(i0 + 7) & m]; }
        else { const p = Math.round((this.r - i0) * PH) * TAPS; for (let k = 0; k < TAPS; k++) { const h = TAB[p + k], j = (i0 + k) & m; l += h * this.L[j]; q += h * this.R[j]; } }
        this.sl = out[0][i] = l * this.kaz; this.sr = out[1][i] = q * this.kaz; this.r += step;
      }
    } else { // tıklamadan sus
      let l = this.sl || 0, q = this.sr || 0;
      for (let i = 0; i < n; i++) { l *= 0.97; q *= 0.97; out[0][i] = l; out[1][i] = q; }
      this.sl = l; this.sr = q; this.kaz = 0;
    }
    if (++this.n % 12 === 0) { this.port.postMessage({ tepe: this.tepe, tampon: fill / hz, hedef: this.hedef, bosalma: this.bosalma }); this.tepe = 0; }
    return true;
  }
}
registerProcessor('kaynak', Kaynak);

// Baş takibi: doğrudan sesi ve yankı bileşenlerini kafa yönüne göre anlık döndürür.
class Takip extends AudioWorkletProcessor {
  constructor() {
    super(); this.N = 1 << 15; this.d = [new Float32Array(this.N), new Float32Array(this.N)]; this.w = 0; this.yon = 0; this.hy = 0; this.spk = null;
    this.z = [0, 1, 2].map(() => new Float32Array(256)); this.zi = 0; this.bq = [0, 1].map(() => [[0, 0], [0, 0]]);
    this.port.onmessage = ({ data: d }) => { if (d.yon !== undefined) this.hy = d.yon; if (d.dec) this.dec = d.dec;
      if (d.spk) { this.h = d.spk; this.mono = d.mono; this.kesim = d.kesim; if (!this.spk || this.spk.length !== d.spk.length) this.spk = d.spk.map(s => ({ ...s, e: [0, 1].map(() => ({ x: 0, y: 0, l: 0, dl: null })) })); } };
  }
  process([dry, wx, y_], [od, ow]) {
    const n = od[0].length, m = this.N - 1, sr = sampleRate, y0 = this.yon;
    let f = this.hy - this.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); this.yon += f * (1 - Math.exp(-n / sr / 0.025));
    const L = dry[0], R = dry[1] || dry[0], mo = (this.mono || 0) / 2;
    for (let i = 0; i < n; i++) { const a = L ? L[i] : 0, b = R ? R[i] : 0; this.d[0][(this.w + i) & m] = (1 - mo) * a + mo * b; this.d[1][(this.w + i) & m] = (1 - mo) * b + mo * a; }
    if (this.spk) this.spk.forEach((s, k) => {
      const h = this.h[k], u = 1 - Math.exp(-n / sr / 0.1); s.g += (h.g - s.g) * u; s.t += (h.t - s.t) * u; s.fc += (h.fc - s.fc) * u; let da = h.az - s.az; s.az += Math.atan2(Math.sin(da), Math.cos(da)) * u;
      const a = s.az - this.yon, front = Math.cos(a), right = -Math.sin(a), p = Math.exp(-2 * Math.PI * Math.min(s.fc * (front < 0 ? 1 + 0.45 * front : 1), sr * 0.45) / sr), F = sr * 0.0875 / 343;
      for (let e = 0; e < 2; e++) {
        const q = s.e[e], th = Math.acos(Math.max(-1, Math.min(1, e ? right : -right))), itd = 0.0875 / 343 * (th < Math.PI / 2 ? 1 - Math.cos(th) : 1 + th - Math.PI / 2), al = 1.05 + 0.95 * Math.cos(th * 1.2);
        const b0 = (1 + al * F) / (1 + F), b1 = (1 - al * F) / (1 + F), a1 = (1 - F) / (1 + F), dl = (s.t + itd) * sr + 3; if (q.dl === null) q.dl = dl; const st = (dl - q.dl) / n, B = this.d[k], o = od[e];
        for (let i = 0; i < n; i++) { q.dl += st; const r = this.w + i - q.dl, j = Math.floor(r), t = r - j, A = B[(j - 1) & m], C = B[j & m], D = B[(j + 1) & m], E = B[(j + 2) & m];
          const x = C + 0.5 * t * (D - A + t * (2 * A - 5 * C + 4 * D - E + t * (3 * (C - D) + E - A)));
          const v = b0 * x + b1 * q.x - a1 * q.y; q.x = x; q.y = v; q.l = (1 - p) * v + p * q.l; o[i] += s.g * q.l; }
      }
    });
    if (this.kesim) [this.kesim, Math.min(18000, this.kesim * 1.6)].forEach((fc, k) => { const w = 2 * Math.PI * fc / sr, al = Math.sin(w) / 1.414, c = Math.cos(w), a0 = 1 + al, b0 = (1 - c) / 2 / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
      for (let e = 0; e < 2; e++) { const z = this.bq[k][e] instanceof Array ? this.bq[k][e] : (this.bq[k][e] = [0, 0]); for (let i = 0; i < n; i++) { const x = od[e][i], y = b0 * x + z[0]; z[0] = 2 * b0 * x - a1 * y + z[1]; z[1] = b0 * x - a2 * y; od[e][i] = y; } } });
    if (this.dec) { const W = wx[0], X = wx[1], Y = y_[0], T = this.dec[0][0].length;
      for (let i = 0; i < n; i++) { const yw = y0 + (this.yon - y0) * i / n, c = Math.cos(yw), s = Math.sin(yw), x = X ? X[i] : 0, y = Y ? Y[i] : 0, j = this.zi = (this.zi + 1) & 255;
        this.z[0][j] = W ? W[i] : 0; this.z[1][j] = x * c + y * s; this.z[2][j] = y * c - x * s;
        for (let e = 0; e < 2; e++) { let v = 0; const h = this.dec[e]; for (let k = 0; k < T; k++) { const q = (j - k) & 255; v += h[0][k] * this.z[0][q] + h[1][k] * this.z[1][q] + h[2][k] * this.z[2][q]; } ow[e][i] = v; } } }
    this.w += n; if (this.w > 1e9) this.w &= m; return true;
  }
}
registerProcessor('takip', Takip);

class Sinirlayici extends AudioWorkletProcessor { // 1.5 ms ileri bakışlı, -0.5 dBFS tavan
  constructor() { super(); this.D = Math.ceil(sampleRate * 0.0015); this.b = [new Float32Array(this.D), new Float32Array(this.D)]; this.p = 0; this.g = 1; this.tut = 0; this.rel = 1 - Math.exp(-1 / (0.12 * sampleRate)); this.att = 1 - Math.exp(-5 / this.D); }
  process([inp], [out]) {
    if (!inp.length) { inp = [new Float32Array(out[0].length), new Float32Array(out[0].length)]; }
    const A = inp[0], B = inp[1] || inp[0], T = 0.944;
    for (let i = 0; i < A.length; i++) {
      const pk = Math.max(Math.abs(A[i]), Math.abs(B[i])), want = pk > T ? T / pk : 1;
      if (want <= this.g || want < this.hdf) { this.hdf = Math.min(want, this.tut > 0 ? this.hdf : 1); this.tut = this.D * 2; }
      else if (this.tut > 0) this.tut--; else this.hdf = 1;
      this.g += (this.hdf < this.g ? this.att : this.rel) * (this.hdf - this.g);
      const a = this.b[0][this.p], b = this.b[1][this.p]; this.b[0][this.p] = A[i]; this.b[1][this.p] = B[i]; this.p = (this.p + 1) % this.D;
      out[0][i] = Math.max(-0.98, Math.min(0.98, a * this.g)); out[1][i] = Math.max(-0.98, Math.min(0.98, b * this.g));
    }
    return true;
  }
}
Sinirlayici.prototype.hdf = 1;
registerProcessor('sinirlayici', Sinirlayici);

// Arka plan sesleri: kayıt değil, gürültü ve küçük çınlamalardan canlı üretilir. Çıkış 0 doğrudan, çıkış 1 mekânın yankısına gider.
class Ortam extends AudioWorkletProcessor {
  constructor() {
    super(); this.tur = null; this.g = 0; this.n = 0; this.s = new Float64Array(24); this.v = [];
    this.port.onmessage = ({ data: d }) => { this.yeni = d.tur; };
  }
  lp(i, x, f) { return this.s[i] += (1 - Math.exp(-2 * Math.PI * f / sampleRate)) * (x - this.s[i]); }
  cin(f, sure, g, pan, yanki) { if (this.v.length < 40) this.v.push({ w: 2 * Math.PI * f / sampleRate, p: 0, e: g, d: Math.exp(-1 / (sure * sampleRate)), l: Math.sqrt(1 - pan), r: Math.sqrt(pan), y: yanki, a: 0 }); }
  process(_, [D, Y]) {
    const sr = sampleRate, N = D[0].length, R = Math.random, dt = N / sr;
    if (this.yeni !== undefined && this.yeni !== this.tur && this.g < 0.002) { this.tur = this.yeni; this.v = []; this.s.fill(0); }
    const hedef = this.tur && this.yeni === this.tur ? 1 : 0, t = this.n / sr, T = this.tur, sans = hz => R() < hz * dt;
    if (T === 'yagmur' || T === 'cati') { for (let k = 0; k < 2; k++) if (sans(38)) this.cin(350 + 1500 * R() * R(), 0.004 + 0.012 * R(), 0.012 + 0.05 * R() ** 4, R(), 0); }
    if (T === 'saganak') for (let k = 0; k < 3; k++) if (sans(45)) { const c = R() < 0.3; this.cin(c ? 420 + 500 * R() : 1200 + 2800 * R() * R(), c ? 0.018 : 0.004 + 0.006 * R(), 0.008 + 0.04 * R() ** 4, c ? 0.35 + 0.3 * R() : R(), 0); }
    if (T === 'saat') { const a = Math.floor(t), b = Math.floor(t + dt); if (a !== b) { const q = b % 2; this.cin(q ? 2300 : 1900, 0.006, 0.06, 0.68, 0.8); this.cin(q ? 5100 : 4300, 0.003, 0.035, 0.68, 0.5); } }
    if (T === 'metro' && sans(0.12)) this.cin(900 + 700 * R(), 0.03, 0.05, R(), 1.4);
    if (T === 'damla' && sans(0.35)) this.cin(1100 + 900 * R(), 0.025, 0.05, 0.2 + 0.6 * R(), 1.3);
    if (T === 'taverna') { // kadeh, çatal ve uzaktan masa sohbeti
      if (sans(0.5)) { const f = 2100 + 1500 * R(), p = R(), g = 0.008 + 0.016 * R(); this.cin(f, 0.09, g, p, 0.7); this.cin(f * 2.32, 0.05, g * 0.5, p, 0.4); }
      if (sans(0.8)) this.cin(3200 + 2500 * R(), 0.008, 0.02 * R(), R(), 0.6);
      this.k ||= Array.from({ length: 9 }, (_, i) => ({ f: i % 3 ? 95 + 9 * i : 185 + 7 * i, p: R(), pan: 0.1 + 0.1 * i, kal: 0, e: 0, h: 0, z: [0, 0, 0, 0], F: [500, 1500], q: R() * 6 }));
      for (const s of this.k) { s.kal -= dt; if (s.kal <= 0) { s.q -= 1; const sus = s.q < 0; if (sus) s.q = 5 + 14 * R(); s.kal = sus ? 0.7 + 2.5 * R() : 0.1 + 0.16 * R(); s.h = sus ? 0 : 0.4 + 0.6 * R(); s.d = 0.92 + 0.2 * R(); s.F = [300 + 480 * R(), 850 + 1300 * R()]; }
        s.kf = s.F.map(f => [2 * 0.985 * Math.cos(2 * Math.PI * f / sr), -0.985 * 0.985]); } }
    if (T === 'mola') { if (sans(0.18)) this.cin(3000 + 900 * R(), 0.05, 0.012, R(), 0.2); this.ck ||= [0, 1, 2].map(i => ({ f: 3900 + i * 420, p: [0.15, 0.8, 0.95][i], q: R() * 3 })); for (const c of this.ck) { c.q -= dt; if (c.q < 0) { c.n = (c.n || 0) + 1; c.q = c.n % 4 ? 0.055 : 0.5 + 1.6 * R(); this.cin(c.f, 0.011, 0.007, c.p, 0); } } }
    if (T === 'otobus' && sans(0.45)) { const g = 0.05 + 0.08 * R(); this.cin(48 + 20 * R(), 0.05, g, 0.45, 0); this.cin(75 + 20 * R(), 0.035, g * 0.6, 0.6, 0); }
    if (T === 'su' && sans(2.2)) this.cin(280 + 520 * R(), 0.03 + 0.05 * R(), 0.02 * R(), R(), 1);
    for (let i = 0; i < N; i++, this.n++) {
      this.g += (hedef - this.g) * 3 / sr; const a = R() * 2 - 1, b = R() * 2 - 1, tt = this.n / sr; let l = 0, r = 0, y = 0;
      if (T === 'yagmur') { l = (this.lp(0, a, 5200) - this.lp(1, a, 700)) * 0.045 + this.lp(2, a, 220) * 0.28; r = (this.lp(3, b, 5200) - this.lp(4, b, 700)) * 0.045 + this.lp(5, b, 220) * 0.28; }
      else if (T === 'saganak') { const m = 0.85 + 0.15 * Math.sin(tt * 0.27) * Math.sin(tt * 0.11); l = ((this.lp(0, a, 7800) - this.lp(1, a, 900)) * 0.062 + this.lp(2, a, 420) * 0.1) * m; r = ((this.lp(3, b, 7800) - this.lp(4, b, 900)) * 0.062 + this.lp(5, b, 420) * 0.1) * m; }
      else if (T === 'cati') { l = this.lp(0, a, 1500) * 0.05 + this.lp(1, a, 260) * 0.22; r = this.lp(2, b, 1500) * 0.05 + this.lp(3, b, 260) * 0.22; }
      else if (T === 'otobus') { const h = 0.006 * Math.sin(2 * Math.PI * 62 * tt + 0.6 * Math.sin(tt * 0.5)) + 0.003 * Math.sin(2 * Math.PI * 124 * tt), m = 0.8 + 0.2 * Math.sin(tt * 0.19); l = this.lp(0, a, 140) * 0.34 * m + this.lp(1, a, 700) * 0.02 + h; r = this.lp(2, b, 140) * 0.34 * m + this.lp(3, b, 700) * 0.02 + h; }
      else if (T === 'vapur') { const v = 0.75 + 0.25 * Math.sin(2 * Math.PI * 2.1 * tt), h = v * (0.006 * Math.sin(2 * Math.PI * 41 * tt) + 0.005 * Math.sin(2 * Math.PI * 82 * tt) + 0.002 * Math.sin(2 * Math.PI * 123 * tt)), m = 0.6 + 0.4 * Math.sin(tt * 0.62) * Math.sin(tt * 0.23); l = this.lp(0, a, 90) * 0.2 + (this.lp(1, a, 1300) - this.lp(2, a, 220)) * 0.075 * m + h; r = this.lp(3, b, 90) * 0.2 + (this.lp(4, b, 1300) - this.lp(5, b, 220)) * 0.045 * m + h; }
      else if (T === 'guverte') { const m = 0.55 + 0.45 * Math.sin(tt * 0.41) * Math.sin(tt * 0.19), d = 0.6 + 0.4 * Math.sin(tt * 0.62) * Math.sin(tt * 0.23), f = 260 + 480 * m, h = 0.004 * Math.sin(2 * Math.PI * 41 * tt) + 0.003 * Math.sin(2 * Math.PI * 82 * tt); l = (this.lp(0, a, f) - this.lp(1, a, 100)) * 0.17 * (0.3 + m) + (this.lp(2, a, 2400) - this.lp(3, a, 300)) * 0.05 * d + h; r = (this.lp(4, b, f) - this.lp(5, b, 100)) * 0.17 * (0.3 + m) + (this.lp(6, b, 2400) - this.lp(7, b, 300)) * 0.06 * d + h; }
      else if (T === 'mola') { const h = (0.007 * Math.sin(2 * Math.PI * 28 * tt) + 0.008 * Math.sin(2 * Math.PI * 56 * tt) + 0.003 * Math.sin(2 * Math.PI * 112 * tt)) * (0.85 + 0.15 * Math.sin(2 * Math.PI * 7 * tt)); l = this.lp(0, a, 240) * 0.09 + (this.lp(1, a, 900) - this.lp(2, a, 250)) * 0.02 + h; r = this.lp(3, b, 240) * 0.09 + (this.lp(4, b, 900) - this.lp(5, b, 250)) * 0.02 + h; }
      else if (T === 'ruzgar') { const m = 0.5 + 0.5 * Math.sin(tt * 0.31) * Math.sin(tt * 0.17 + 1), f = 220 + 420 * m; l = (this.lp(0, a, f) - this.lp(1, a, 110)) * 0.13 * (0.3 + m); r = (this.lp(2, b, f) - this.lp(3, b, 110)) * 0.13 * (0.3 + m); }
      else if (T === 'dalga') for (let k = 0; k < 3; k++) { const P = [9.3, 12.7, 7.9][k], u = (tt / P + k * 0.37) % 1, e = u < 0.3 ? (u / 0.3) ** 2 : Math.exp(-(u - 0.3) * 6) * (1 - u) / 0.7, f = 350 + 3200 * e, p = [0.3, 0.55, 0.75][k];
        const w = this.lp(k * 2, k & 1 ? b : a, f) - this.lp(k * 2 + 1, k & 1 ? b : a, 130); l += w * e * 0.17 * (1 - p); r += w * e * 0.17 * p; }
      else if (T === 'metro') { const h = Math.sin(2 * Math.PI * 100 * tt) * 0.0025, m = 0.6 + 0.4 * Math.sin(tt * 0.21); l = this.lp(0, a, 95) * 0.42 * m + h; r = this.lp(1, b, 95) * 0.42 * m + h; }
      else if (T === 'saat' || T === 'damla') { const m = 0.55 + 0.45 * Math.sin(tt * 0.33) * Math.sin(tt * 0.13); l = (this.lp(0, a, 260) - this.lp(1, a, 90)) * 0.6 * m; r = (this.lp(2, b, 260) - this.lp(3, b, 90)) * 0.6 * m; }
      else if (T === 'taverna') { for (const s of this.k) { s.e += (s.h - s.e) * 60 / sr; s.p += s.f * s.d / sr; if (s.p > 1) s.p -= 1; const x = (s.p - 0.5 + 0.25 * a) * s.e * 0.00018, z = s.z;
          const u = x + s.kf[0][0] * z[0] + s.kf[0][1] * z[1]; z[1] = z[0]; z[0] = u; const w = x + s.kf[1][0] * z[2] + s.kf[1][1] * z[3]; z[3] = z[2]; z[2] = w; const o = (u + 0.6 * w) * 0.5; l += o * (1 - s.pan); r += o * s.pan; y += o * 0.5; } }
      else if (T === 'su') { const m = 0.6 + 0.4 * Math.sin(tt * 0.9) * Math.sin(tt * 0.37); l = (this.lp(0, a, 520) - this.lp(1, a, 160)) * 0.09 * m; r = (this.lp(2, b, 520) - this.lp(3, b, 160)) * 0.09 * m; }
      else if (T === 'bosluk') { const m = 0.5 + 0.5 * Math.sin(tt * 0.17), q = 0.5 + 0.5 * Math.sin(tt * 0.11 + 2); l = this.lp(1, this.lp(0, a, 180), 180) * 3.5 * m; r = this.lp(3, this.lp(2, b, 180), 180) * 3.5 * q; }
      for (const v of this.v) { v.a += (1 - v.a) * 0.08; const x = Math.sin(v.p) * v.e * v.a; v.p += v.w; v.e *= v.d; l += x * v.l; r += x * v.r; y += x * v.y; }
      D[0][i] = l * this.g; D[1][i] = r * this.g; Y[0][i] = y * this.g; if (Y[1]) Y[1][i] = y * this.g;
    }
    this.v = this.v.filter(v => v.e > 1e-5); return true;
  }
}
registerProcessor('ortam', Ortam);

// Kendi mekânını kaydederken mikrofonu, süpürmeyle aynı saatte dinler
class Kayitci extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(4096); this.n = 0; this.port.onmessage = ({ data: d }) => { if (d.dur) this.son = true; else this.bas = d.bas; }; }
  process([g]) {
    if (this.son) return false; if (this.bas === undefined) return true; const x = g[0];
    for (let i = 0; i < 128; i++) { if (currentFrame + i < this.bas) continue; this.b[this.n++] = x ? x[i] : 0; if (this.n === 4096) { this.port.postMessage(this.b); this.b = new Float32Array(4096); this.n = 0; } }
    return true;
  }
}
registerProcessor('kayitci', Kayitci);
