// Dürtü yanıtı (impulse response) üretici.
// 1) Görüntü kaynak yöntemiyle erken yansımalar, her biri küresel kafa modeliyle iki kulağa ayrı işlenir.
// 2) Frekansa bağlı sönümlenen gürültüden geç yankı kuyruğu.
// 3) Kritik uzaklık formülüyle doğrudan ses / yankı oranı.
(function (root) {
  const C = 343, HEAD = 0.0875;

  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function gauss(n, r) {
    const o = new Float32Array(n);
    for (let i = 0; i < n; i += 2) {
      const m = Math.sqrt(-2 * Math.log(r() + 1e-12)), a = 6.283185307 * r();
      o[i] = m * Math.cos(a); if (i + 1 < n) o[i + 1] = m * Math.sin(a);
    }
    return o;
  }

  // Tek bir varışı iki kulağa yazar. (dx: sağ +, front: ön +)
  function arrival(out, sr, t, gain, dx, front, fc) {
    for (let ear = 0; ear < 2; ear++) {
      const cosE = Math.max(-1, Math.min(1, ear ? dx : -dx));
      const th = Math.acos(cosE);
      const itd = (HEAD / C) * (th < Math.PI / 2 ? 1 - Math.cos(th) : 1 + th - Math.PI / 2);
      const alpha = 1.05 + 0.95 * Math.cos(th * 1.2);
      const F = sr * HEAD / C;
      const b0 = (1 + alpha * F) / (1 + F), b1 = (1 - alpha * F) / (1 + F), a1 = (1 - F) / (1 + F);
      const p = Math.exp(-2 * Math.PI * Math.min(fc * (front < 0 ? 1 + 0.45 * front : 1), sr * 0.45) / sr);
      const pos = (t + itd) * sr, i0 = Math.floor(pos), fr = pos - i0;
      const buf = out[ear];
      let x1 = 0, y1 = 0, lp = 0;
      for (let k = -3; k < 90; k++) {
        let x = 0;
        if (k <= 4) { const u = k - fr; // 8 uçlu pencereli sinc: kesirli gecikme
          x = Math.abs(u) < 1e-6 ? 1 : Math.abs(u) < 4 ? Math.sin(Math.PI * u) / (Math.PI * u) * Math.cos(Math.PI * u / 8) ** 2 : 0; }
        const y = b0 * x + b1 * x1 - a1 * y1; x1 = x; y1 = y;
        lp = (1 - p) * y + p * lp;
        const j = i0 + k;
        if (j >= 0 && j < buf.length) buf[j] += gain * lp;
      }
    }
  }

  // Yön bileşenleri: W her yön, X ön-arka, Y sol-sağ. Baş takibinde kafa dönüşü bunlarda uygulanır.
  function arrivalB(out, sr, t, gain, dx, front, fc) {
    const h = Math.hypot(dx, front) || 1, p = Math.exp(-2 * Math.PI * Math.min(fc, sr * 0.45) / sr), pos = t * sr, i0 = Math.floor(pos), fr = pos - i0;
    const gs = [gain, gain * front / h, -gain * dx / h]; let lp = 0;
    for (let k = 0; k < 40; k++) { lp = (1 - p) * (k === 0 ? 1 - fr : k === 1 ? fr : 0) + p * lp; const j = i0 + k; if (j < out[0].length) for (let c = 0; c < 3; c++) out[c][j] += gs[c] * lp; }
  }
  // W/X/Y'den iki kulağa süzgeçler (çevrede 6 sanal hoparlör). [kulak][bileşen]
  function decoder(sr, n = 96) {
    const o = [0, 1].map(() => [0, 1, 2].map(() => new Float32Array(n)));
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, h = [new Float32Array(n), new Float32Array(n)]; arrival(h, sr, 4 / sr, 1, -Math.sin(a), Math.cos(a), 20000);
      for (let e = 0; e < 2; e++) for (let i = 0; i < n; i++) { o[e][0][i] += h[e][i] / 6; o[e][1][i] += h[e][i] * 1.414 * Math.cos(a) / 6; o[e][2][i] += h[e][i] * 1.414 * Math.sin(a) / 6; } }
    return o;
  }

  function lowpass12(x, fc, sr) {
    const w = 2 * Math.PI * fc / sr, al = Math.sin(w) / 1.414, c = Math.cos(w), a0 = 1 + al;
    const b0 = (1 - c) / 2 / a0, b1 = (1 - c) / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; }
  }

  // Müziğe benzer bir tayfla ağırlıklı enerji. 1 = işlenmemiş stereo ses.
  function energy(ch, sr) {
    const p = Math.exp(-2 * Math.PI * 900 / sr), ref = (1 - p) * (1 - p) / (1 - p * p);
    const e = (f) => { let y = 0, s = 0; for (let i = 0; i < ch[0].length; i++) { y = (1 - p) * f(i) + p * y; s += y * y; } return s / ref; };
    const unc = (e(i => ch[0][i]) + e(i => ch[1][i]) + e(i => ch[2][i]) + e(i => ch[3][i])) / 2;
    const coh = (e(i => ch[0][i] + ch[2][i]) + e(i => ch[1][i] + ch[3][i])) / 2;
    return (unc + coh) / 2;
  }

  function energyB(ch, cE, sr) {
    const p = Math.exp(-2 * Math.PI * 900 / sr), ref = (1 - p) ** 2 / (1 - p * p); let t = 0;
    for (let c = 0; c < 3; c++) { let y = 0, z = 0, a = 0, b = 0; const A = ch[c], B = ch[3 + c];
      for (let i = 0; i < A.length; i++) { y = (1 - p) * A[i] + p * y; z = (1 - p) * B[i] + p * z; a += y * y + z * z; b += (y + z) ** 2; } t += cE[c] * (a + b) / 2 / ref; }
    return t;
  }

  function listener(v, pos) {
    const m = Math.min(1, v.W * 0.08);
    const y0 = v.spk.y + Math.max(Math.min(1.2, v.L * 0.2), v.L * 0.05);
    return { x: m + pos[0] * (v.W - 2 * m), y: y0 + pos[1] * (v.L - m - y0), y0, m, z: Math.min(1.6, v.H * 0.65) };
  }
  // Duvarlı mekânda bir taraftan diğerine yalnızca kapıdan geçilir
  function yuru(v, eski, yeni) {
    if (!v.duvar) return yeni;
    const a = listener(v, eski), b = listener(v, yeni), k = v.duvar, P = 0.9, E = 0.55, ic = a.y < k, icB = b.y < k;
    const esik = Math.abs(a.y - k) < E; let { x, y } = b;
    const gx = ic !== icB ? a.x + (b.x - a.x) * (k - a.y) / (b.y - a.y) : b.x;
    if (ic !== icB && !esik && Math.abs(gx - v.kapi) > P) y = ic ? k - E : k + E;
    if (ic !== icB && esik && Math.abs(b.x - v.kapi) > P) y = ic ? k - E : k + E;
    if (Math.abs(y - k) < E) { if (Math.abs(x - v.kapi) > P) y = (ic ? k - E : k + E); else x = Math.max(v.kapi - 0.5, Math.min(v.kapi + 0.5, x)); }
    return [(x - b.m) / (v.W - 2 * b.m), (y - b.y0) / (v.L - b.m - b.y0)];
  }

  const tMix = v => Math.min(0.11, Math.max(0.018, Math.sqrt(v.W * (v.duvar || v.L) * v.H) / 1000));

  // Geç kuyruğun enerjisi: Barron'un düzeltilmiş kuramı
  function lateE(v, d, py) {
    if (v.ir) return Math.min(9, v.oran * (d / nokta(v, v.pos).d) ** 2); // ölçülmüş oda: oran kayıttan gelir
    const rt = (v.rt[1] + v.rt[2]) / 2, vol = v.W * (v.duvar || v.L) * v.H, dc2 = 0.057 * 0.057 * v.Q * vol / rt;
    return 10 ** ((v.kis || 0) / 10) * Math.min(9, v.acik !== undefined ? 10 ** (v.acik / 10) * (0.5 + py) : d * d / dc2 * Math.exp(-0.04 * d / rt) * 10 ** ((v.trim + 1.5) / 10));
  }
  // Dinleme noktası. Kapının dışındaysan içerisi kapı ağzında duyulduğu gibi hesaplanır, sonra sana kapıdan gelir.
  function nokta(v, pos) {
    const ben = listener(v, pos), disari = !!v.duvar && ben.y >= v.duvar;
    const li = disari ? { x: v.kapi, y: v.duvar - 0.3, z: 1.4 } : ben;
    return { ben, disari, li, d: Math.hypot(v.W / 2 - li.x, v.spk.y - li.y, v.spk.h - li.z) };
  }

  // Uzun yankı kuyruğu: odanın her yerinde aynı olduğundan mekân başına bir kez üretilir. Girişi mono (L+R).
  function makeLate(v, opt) {
    const sr = opt.sr, T = !!opt.takip, nc = T ? 3 : 2, r = rng(1234), tmix = tMix(v);
    const eMax = v.echo ? Math.max(...v.echo.map(e => (e.t + 4 * e.w) / 1000)) : 0;
    const n = v.ir ? Math.floor(v.ir.length * sr / v.irsr) : Math.ceil(sr * Math.max(Math.min(5.5, Math.max(v.rt[0], v.rt[1]) * 1.05), eMax)), late = Array.from({ length: nc }, () => new Float32Array(n));
    const e0 = lateE(v, nokta(v, v.pos).d, v.pos[1]), dec3 = T ? decoder(sr) : null, cE = T ? compE(dec3, sr) : null;
    const cm = gauss(n, r), fx = [250, 1000, 4000].map(f => Math.exp(-2 * Math.PI * f / sr));
    const kc = T ? [0, 0, 0, 0] : [0.85, 0.3, 0, 0], hf = [1, 1, 0.8, 0.5], oG = kc.map(k => Math.sqrt(1 - k * k)), dec = v.rt.map(q => Math.exp(-6.9078 / (q * sr)));
    const f = Math.min(n >> 1, Math.floor(sr * (n > 4 * sr ? 1.2 : 0.05))), on = Math.max(1, tmix * sr);
    for (let c = 0; c < nc; c++) {
      const own = gauss(n, r), t = late[c], p = fx[1]; let v1 = 1, v2 = 1, v3 = 1, v4 = 1, a0 = 0, a1 = 0, a2 = 0, b0 = 0, b1 = 0, b2 = 0, l = 0, e = 0;
      if (v.ir) { // ölçülmüş yanıt: her kulağa hafifçe farklı saçılarak verilir, yoksa kafanın ortasında kalır
        const a = v.irsr / sr, x = own; for (let i = 0; i < n; i++) { const u = i * a, j = Math.floor(u); x[i] = v.ir[j] + ((v.ir[j + 1] || 0) - v.ir[j]) * (u - j); }
        const dq = rng(91 + c * 7), D = Array.from({ length: 22 }, (_, k) => [k ? Math.floor(dq() * sr * 0.009) : 0, k ? (dq() < 0.5 ? -1 : 1) * 0.42 * Math.exp(-k / 9) : 0.8]);
        for (const [m, w] of D) for (let i = m; i < n; i++) t[i] += x[i - m] * w;
        for (let i = 0; i < n; i++) { l = (1 - p) * t[i] + p * l; e += l * l; }
      } else for (let i = 0; i < n; i++) {
        const o = own[i], q = cm[i];
        a0 = (1 - fx[0]) * o + fx[0] * a0; a1 = (1 - fx[1]) * o + fx[1] * a1; a2 = (1 - fx[2]) * o + fx[2] * a2;
        b0 = (1 - fx[0]) * q + fx[0] * b0; b1 = (1 - fx[1]) * q + fx[1] * b1; b2 = (1 - fx[2]) * q + fx[2] * b2;
        let y = (a0 * oG[0] + b0 * kc[0]) * v1 * hf[0] + ((a1 - a0) * oG[1] + (b1 - b0) * kc[1]) * v2 * hf[1] + (a2 - a1) * v3 * hf[2] + (o - a2) * v4 * hf[3];
        v1 *= dec[0]; v2 *= dec[1]; v3 *= dec[2]; v4 *= dec[3];
        if (i < on) y *= (i / on) ** 2; if (n - 1 - i < f) y *= (n - 1 - i) / f;
        t[i] = y; l = (1 - p) * y + p * l; e += l * l;
      }
      const g = Math.sqrt(e0 * ((1 - p) ** 2 / (1 - p * p)) / (e + 1e-20)) * 0.75 * 0.816 * (T ? (c ? 0.707 : 1) / Math.sqrt(cE[0] + cE[1] / 2 + cE[2] / 2) : 1);
      for (let i = 0; i < n; i++) t[i] *= g;
    }
    for (const ec of v.echo || []) { // uzak tribün / ağaç hattı ekoları
      const m = Math.ceil(sr * ec.w * 4 / 1000), st = Math.floor(sr * ec.t / 1000), x = gauss(m, r); let q = 0, e = 0;
      for (let i = 0; i < m; i++) { q += 0.35 * (x[i] - q); const u = i / (sr * ec.w / 1000); x[i] = q * u * Math.exp(-2 * u); e += x[i] ** 2; }
      for (let c = 0; c < nc; c++) {
        const s = c ? 1 : -1, az = -ec.az * 1.3, g = 10 ** (ec.db / 20) / Math.sqrt(e) * (T ? [1, Math.cos(az), Math.sin(az)][c] : 1.4 * 0.816 * Math.sqrt((1 + s * ec.az * 0.8) / 2)), j0 = st + (T ? 0 : Math.round(-s * ec.az * 0.0004 * sr));
        for (let i = 0; i < m && j0 + i < n; i++) late[c][j0 + i] += x[i] * g;
      }
    }
    if (v.koyu) for (const ch of late) lowpass12(ch, v.koyu, sr);
    const e = T ? energyB([...late, ...late], cE, sr) : energy([late[0], late[1], late[0], late[1]], sr);
    return { late, e, e0 };
  }
  function compE(dec3, sr) { // bileşen başına kulaktaki enerji payı
    return [0, 1, 2].map(c => { const p = Math.exp(-2 * Math.PI * 900 / sr), rf = (1 - p) ** 2 / (1 - p * p); let y = 0, e = 0; for (const v of [...dec3[0][c], ...new Float32Array(200)]) { y = (1 - p) * v + p * y; e += y * y; } return e / rf; });
  }

  // Yere bağlı kısım: doğrudan ses + erken yansımalar (kısa, ucuz). gec: makeLate sonucu
  // opt: { sr, overlay, latencyMs, takip }
  function makeNear(v, pos, opt, gec) {
    const sr = opt.sr, T = !!opt.takip, nc = T ? 3 : 2, r = rng(77), tmix = tMix(v), LL = v.duvar || v.L, { ben, disari, li, d: dAvg } = nokta(v, pos);
    const spk = [-1, 1].map(s => ({ x: v.W / 2 + s * v.spk.s, y: v.spk.y, z: v.spk.h })), dist = spk.map(s => Math.hypot(s.x - li.x, s.y - li.y, s.z - li.z)), dMin = Math.min(...dist);
    const direct = [0, 1, 2, 3].map(() => new Float32Array(Math.ceil(sr * ((Math.max(...dist) - dMin) / C + 0.006))));
    const early = Array.from({ length: 2 * nc }, () => new Float32Array(Math.ceil(sr * (2 * tmix + 0.004)))), spkBilgi = [], B = v.beta, N = 3, refl = 10 ** ((v.kis || 0) / 20) / Math.sqrt(Math.max(1, v.Q / 3));
    for (let s = 0; s < 2; s++) {
      const S = spk[s];
      for (let nx = -N; nx <= N; nx++) for (let px = 0; px < 2; px++) for (let ny = -N; ny <= N; ny++) for (let py = 0; py < 2; py++) for (let nz = -N; nz <= N; nz++) for (let pz = 0; pz < 2; pz++) {
        const c = [Math.abs(nx - px), Math.abs(nx), Math.abs(ny - py), Math.abs(ny), Math.abs(nz - pz), Math.abs(nz)], ord = c[0] + c[1] + c[2] + c[3] + c[4] + c[5];
        if (ord > 5) continue;
        const g = B.yan ** (c[0] + c[1]) * B.on ** c[2] * B.arka ** c[3] * B.zemin ** c[4] * B.tavan ** c[5];
        if (g < 0.01) continue;
        let X = (1 - 2 * px) * S.x + 2 * nx * v.W - li.x, Y = (1 - 2 * py) * S.y + 2 * ny * LL - li.y, Z = (1 - 2 * pz) * S.z + 2 * nz * v.H - li.z;
        const d = Math.hypot(X, Y, Z); let t = (d - dMin) / C;
        if (ord) t *= 1 + (r() - 0.5) * 0.02; // pürüzlü yüzey: taraklanmayı dağıtır
        const fade = ord ? Math.max(0, Math.min(1, (2 * tmix - t) / tmix)) : 1; if (fade <= 0) continue;
        if (disari) { X = v.kapi - ben.x; Y = v.duvar - 0.3 - ben.y; Z = 0; }
        const D = Math.hypot(X, Y, Z), fc = 19000 / (1 + ord * 0.55 + d / 70);
        if (T && !ord) spkBilgi.push({ g: dAvg / d, t, az: Math.atan2(-X, -Y), fc });
        const h = ord ? early.slice(s * nc, (s + 1) * nc) : [direct[s * 2], direct[s * 2 + 1]];
        (T && ord ? arrivalB : arrival)(h, sr, t + 0.0001, dAvg / d * g * fade * (ord ? refl : 1), X / D, -Y / D, fc);
      }
    }
    if (v.mono) for (const h of [direct, early]) for (let c = 0; c < h.length / 2; c++) { // ses sistemi stereo'yu kısmen toplar
      const A = h[c], Bq = h[h.length / 2 + c], m = v.mono / 2; for (let i = 0; i < A.length; i++) { const x = A[i], y = Bq[i]; A[i] = (1 - m) * x + m * y; Bq[i] = (1 - m) * y + m * x; } }
    if (v.koyu) { for (const ch of direct) lowpass12(ch, v.koyu * 1.7, sr); for (const ch of early) lowpass12(ch, v.koyu, sr); }
    // Kapı süzgeci canlı zincirde uygulanır, burada yalnızca frekansı ve enerji kaybı hesaplanır
    let kesim = 0, dk = 0, F = 1;
    if (disari) {
      dk = Math.max(0, Math.hypot(v.kapi - ben.x, v.duvar - ben.y));
      const acik = 0.35 + 0.65 * (ben.y - v.duvar + 0.05) / (dk + 0.05);
      kesim = Math.min(13000, 170 + acik * (1000 * Math.exp(-dk / 2.4) + 16000 * Math.exp(-dk / 0.5)));
      const x = new Float32Array(8192); x[0] = 1; lowpass12(x, kesim, sr); lowpass12(x, Math.min(18000, kesim * 1.6), sr); F = energy([x, x, new Float32Array(8192), new Float32Array(8192)], sr);
    }
    if (v.kapali) { // kapalı kabinin dışı: bas saçtan geçer, tizler içeride kalır
      kesim = v.kapali[1] + (v.kapali[0] - v.kapali[1]) * Math.exp(-Math.max(0, dAvg - 1.4) / 3);
      const x = new Float32Array(8192); x[0] = 1; lowpass12(x, kesim, sr); lowpass12(x, kesim * 1.6, sr); F = energy([x, x, new Float32Array(8192), new Float32Array(8192)], sr);
    }
    // Seviye: mekân değişince ses şiddeti sabit kalsın, uzaklaştıkça hafif düşsün
    const kl = Math.max(0.35, Math.min(2.2, Math.sqrt(lateE(v, dAvg, pos[1]) / gec.e0))), dec3 = T ? decoder(sr) : null;
    const eD = energy(direct, sr), eW = (T ? energyB(early, compE(dec3, sr), sr) : energy(early, sr)) + gec.e * kl * kl;
    let gD, gW;
    if (opt.overlay) { gD = 0; gW = Math.sqrt(Math.min(eW / eD * 1.6, 3.2) / eW); }
    else gD = gW = Math.min(8, 1.26 / Math.sqrt((eD + eW) * F)) * 10 ** (-(2.5 * pos[1] + (disari ? 5 * (1 - Math.exp(-dk / 2)) : v.kapali ? 4 : 0)) / 20);
    for (const c of direct) for (let i = 0; i < c.length; i++) c[i] *= gD;
    for (const c of early) for (let i = 0; i < c.length; i++) c[i] *= gW;
    // Katman modunda işlem gecikmesini, ilk yansımadan önceki doğal boşluktan düş
    let earlyOut = early, kirp = 0;
    if (opt.overlay && opt.latencyMs) {
      let pk = 0, first = early[0].length; for (const c of early) for (const x of c) pk = Math.max(pk, Math.abs(x));
      for (const c of early) for (let i = 0; i < first; i++) if (Math.abs(c[i]) > pk * 0.05) { first = i; break; }
      kirp = Math.max(0, Math.min(first - 8, Math.floor(opt.latencyMs / 1000 * sr))); if (kirp) earlyOut = early.map(c => c.slice(kirp));
    }
    for (const q of spkBilgi) q.g *= gD;
    return { direct, early: earlyOut, lateG: gW * kl, kesim, takip: T ? { spk: spkBilgi, kesim: v.koyu ? v.koyu * 1.7 : 0, mono: v.mono, dec: dec3 } : null,
      info: { disari, uzaklik: dAvg, rt: (v.rt[1] + v.rt[2]) / 2, drr: 10 * Math.log10(eD / eW), kesim, seviye: 10 * Math.log10((eD * gD * gD + eW * gW * gW) * F), kirpilanMs: kirp / sr * 1000 } };
  }
  root.MekanIR = { makeLate, makeNear, listener, yuru, energy };
  if (typeof module !== 'undefined') module.exports = root.MekanIR;
})(typeof self !== 'undefined' ? self : globalThis);
