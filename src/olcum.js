// Kendi mekânın: bilinen bir işaret (logaritmik süpürme) çalınır, mikrofona gelen kayıt o işarete bölünür, geriye odanın dürtü yanıtı kalır.
(function (root) {
  function fft(re, im, ters) { // 2'nin kuvveti uzunlukta, yerinde
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, a = (ters ? 2 : -2) * Math.PI / L, C = new Float64Array(h), S = new Float64Array(h); for (let k = 0; k < h; k++) { C[k] = Math.cos(a * k); S[k] = Math.sin(a * k); }
      for (let i = 0; i < n; i += L) for (let k = 0; k < h; k++) { const p = i + k, q = p + h, x = re[q] * C[k] - im[q] * S[k], y = re[q] * S[k] + im[q] * C[k]; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
    if (ters) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; } }
  const F1 = 60, SURE = 7, KUYRUK = 4;
  function supurme(sr) { const n = SURE * sr, f2 = Math.min(18000, sr * 0.44), K = Math.log(f2 / F1), x = new Float32Array(n), a = sr * 0.06; for (let i = 0; i < n; i++) x[i] = 0.35 * Math.sin(2 * Math.PI * F1 * SURE / K * (Math.exp(i / n * K) - 1)) * Math.min(1, i / a, (n - i) / a); return x; }
  const bant = (x, sr, f) => { const q = v => 1 - Math.exp(-2 * Math.PI * v / sr), a = q(f / 1.41), b = q(f * 1.41); let l1 = 0, l2 = 0, h1 = 0, h2 = 0; return x.map(v => { h1 += b * (v - h1); h2 += b * (h1 - h2); l1 += a * (h2 - l1); const u = h2 - l1; l2 += a * (u - l2); return u - l2; }); };
  function sonum(x, sr) { // gürültü tabanını düşüp ters integralle sönüm süresi; menzil: güvenle ölçülebilen dB
    const B = Math.round(sr * 0.005), n = Math.floor(x.length / B), e = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < B; k++) s += x[i * B + k] ** 2; e[i] = s / B; }
    const g = Math.floor(n * 0.8); let t = 0; for (let i = g; i < n; i++) t += e[i]; t = t / (n - g) + 1e-20; let tepe = 0; for (const v of e.slice(0, 20)) tepe = Math.max(tepe, v); const menzil = 10 * Math.log10(tepe / t);
    let son = 1; while (son < n - 3 && (e[son] + e[son + 1] + e[son + 2]) / 3 > t * 2.5) son++;
    const s = new Float64Array(son); let c = 0; for (let i = son - 1; i >= 0; i--) { c += Math.max(0, e[i] - t); s[i] = c; } const alt = Math.min(25, menzil - 8), at = d => { for (let i = 0; i < son; i++) if (10 * Math.log10(s[i] / s[0]) <= -d) return i; return son; };
    if (alt < 12) return { rt: 0, menzil, son: son * B }; const a = at(4), b = at(alt); return { rt: Math.max(0.05, (b - a) * B / sr * 60 / (alt - 4)), menzil, son: son * B }; }
  // kayit: süpürmenin çalındığı andan başlayan mikrofon kaydı
  function coz(kayit, sr) {
    const x = supurme(sr); let tepe = 0; for (const v of kayit) tepe = Math.max(tepe, Math.abs(v)); if (tepe > 0.985) return { hata: 'Ses mikrofonu patlattı. Hoparlörü biraz kısıp tekrar dene.' }; if (tepe < 0.002) return { hata: 'Mikrofona neredeyse hiç ses gelmedi. Hoparlörü aç ve doğru mikrofonu seçtiğinden emin ol.' };
    let N = 1; while (N < kayit.length + x.length) N <<= 1; const Xr = new Float64Array(N), Xi = new Float64Array(N), Yr = new Float64Array(N), Yi = new Float64Array(N); Xr.set(x); Yr.set(kayit); fft(Xr, Xi); fft(Yr, Yi);
    const lo = Math.round(F1 * 1.6 / sr * N), hi = Math.round(Math.min(16500, sr * 0.41) / sr * N);
    for (let k = 0; k <= N / 2; k++) { const w = Math.min(1, Math.max(0, (k - lo * 0.6) / (lo * 0.4))) * Math.min(1, Math.max(0, (hi - k) / (hi * 0.12))), d = Xr[k] ** 2 + Xi[k] ** 2 + 1e-6, a = (Yr[k] * Xr[k] + Yi[k] * Xi[k]) / d * w, b = (Yi[k] * Xr[k] - Yr[k] * Xi[k]) / d * w; Yr[k] = a; Yi[k] = b; if (k && k < N / 2) { Yr[N - k] = a; Yi[N - k] = -b; } }
    Yi[0] = Yi[N / 2] = 0; fft(Yr, Yi, true);
    let p = 0; const U = Math.min(N, Math.round(sr * 1.5)); for (let i = 0; i < U; i++) if (Math.abs(Yr[i]) > Math.abs(Yr[p])) p = i; for (let i = Math.max(0, p - Math.round(sr * 0.01)); i < p; i++) if (Math.abs(Yr[i]) > Math.abs(Yr[p]) * 0.6) { p = i; break; }
    const h = new Float64Array(Math.round(sr * KUYRUK * 0.95)); for (let i = 0; i < h.length; i++) h[i] = Yr[(p + i) % N];
    const olc = sonum(bant(h, sr, 1000), sr); if (olc.menzil < 22) return { hata: 'Ortam çok gürültülüydü, yankı seçilemedi. Daha sessiz bir anda ya da daha yüksek sesle tekrar dene.' };
    // hoparlör ve mikrofonun kendi rengini, doğrudan gelen ilk 4 ms'nin tayfıyla geri al (en çok 12 dB)
    const M = 256, dr = new Float64Array(M), di = new Float64Array(M), D = Math.round(sr * 0.004); for (let i = 0; i < Math.min(D, M); i++) dr[i] = h[i] * (0.5 + 0.5 * Math.cos(Math.PI * i / D)); fft(dr, di); const g = new Float64Array(M / 2 + 1); for (let k = 0; k <= M / 2; k++) g[k] = Math.hypot(dr[k], di[k]);
    const duz = [...g].map((_, k) => { let s = 0, c = 0; for (let j = Math.max(1, Math.floor(k / 1.3)); j <= Math.min(M / 2, Math.ceil(k * 1.3) + 1); j++) { s += g[j]; c++; } return s / c; }), ort = duz.slice(3, 40).reduce((a, b) => a + b) / 37;
    let L = 1; while (L < h.length * 2) L <<= 1; const Hr = new Float64Array(L), Hi = new Float64Array(L); Hr.set(h); fft(Hr, Hi); for (let k = 0; k <= L / 2; k++) { const u = k / (L / 2) * (M / 2), i = Math.min(M / 2 - 1, Math.floor(u)), v = duz[i] + (duz[i + 1] - duz[i]) * (u - i), e = Math.max(0.35, Math.min(4, ort / (v + 1e-12))); Hr[k] *= e; Hi[k] *= e; if (k && k < L / 2) { Hr[L - k] = Hr[k]; Hi[L - k] = -Hi[k]; } } fft(Hr, Hi, true);
    const bantlar = [125, 500, 2000, 8000].map(f => sonum(bant(h, sr, f), sr)), orta = olc.rt || 0.4, rt = bantlar.map((q, i) => q.rt && q.rt < orta * 2.2 ? q.rt : orta * [1.15, 1, 0.9, 0.6][i]);
    // gürültüye gömüldüğü yerden sonrasını, ölçülen hızla sönen gürültüyle tamamla
    const n = Math.min(h.length, Math.round(sr * Math.min(3.6, Math.max(...rt) * 1.1 + 0.05))), kes = Math.min(n, Math.max(Math.round(sr * 0.03), Math.round(olc.son * 0.85))), ir = new Float32Array(n), d0 = Math.round(sr * 0.0025), kk = Math.min(kes, Math.round(sr * 0.03)); let rm = 0; for (let i = kes - kk; i < kes; i++) rm += Hr[i] ** 2; rm = Math.sqrt(rm / kk); let lp = 0;
    for (let i = d0; i < n; i++) { let v = i < kes ? Hr[i] : 0; if (i >= kes - kk) { lp += 0.35 * ((Math.random() * 2 - 1) - lp); const k = Math.min(1, (i - kes + kk) / kk); v = v * (1 - k) + lp * 3.3 * rm * Math.exp(-6.9 * (i - kes) / (orta * sr)) * k; } ir[i] = v * Math.min(1, (i - d0) / (sr * 0.0015)) * Math.min(1, (n - i) / (sr * 0.03)); }
    let ed = 0, er = 0; for (let i = 0; i < d0; i++) ed += Hr[i] ** 2; for (const v of ir) er += v * v; let mx = 0; for (const v of ir) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i < n; i++) ir[i] /= mx || 1;
    return { ir, sr, rt: rt.map(v => +v.toFixed(2)), oran: Math.max(0.15, Math.min(9, er / (ed + 1e-20))), menzil: olc.menzil };
  }
  // Ölçümden mekân: planın boyu sönüm süresinden kestirilir, sesin kendisi ölçülen yanıttan gelir
  function yer(ad, o, id) { const k = Math.max(0.6, Math.min(5, ((o.rt[1] + o.rt[2]) / 2 / 0.5) ** 0.7)); return { id, benim: true, grup: 'b', ad, W: 5 * k, L: 7 * k, H: 2.6 * Math.sqrt(k), spk: { s: 1.3 * k, y: 0.7 * k, h: 1.2 }, rt: o.rt, beta: { yan: 0, on: 0, arka: 0, tavan: 0, zemin: 0 }, Q: 3, trim: 0, mono: 0.2, bas: 2, pos: [0.5, 0.4], ir: o.ir, irsr: o.sr, oran: o.oran, renk: { bg: '#16323a', ink: '#f1f8f3', isik: '#f2c14e' } }; }
  // ctx çıkışı seçilen hoparlöre bağlı olmalı; kaynak: mikrofon düğümü
  async function olc(ctx, kaynak, ilerle = () => {}) {
    const n = (SURE + KUYRUK) * ctx.sampleRate, k = new AudioWorkletNode(ctx, 'kayitci', { numberOfOutputs: 0, channelCount: 1, channelCountMode: 'explicit' }), x = supurme(ctx.sampleRate), b = ctx.createBuffer(1, x.length, ctx.sampleRate); b.copyToChannel(x, 0);
    const veri = new Float32Array(n); let dolu = 0; const s = new AudioBufferSourceNode(ctx, { buffer: b }), bas = ctx.currentTime + 0.3;
    const son = new Promise((tamam, red) => { const z = setTimeout(() => red(new Error('Mikrofondan ses gelmedi.')), (SURE + KUYRUK + 6) * 1000); k.port.onmessage = ({ data }) => { const a = data.subarray(0, Math.min(data.length, n - dolu)); veri.set(a, dolu); dolu += a.length; ilerle(dolu / n); if (dolu >= n) { clearTimeout(z); tamam(); } }; });
    k.port.postMessage({ bas: Math.round(bas * ctx.sampleRate) }); kaynak.connect(k); s.connect(ctx.destination); s.start(bas); try { await son; } finally { kaynak.disconnect(k); k.port.postMessage({ dur: true }); } return coz(veri, ctx.sampleRate); }
  root.Olcum = { supurme, coz, yer, olc, fft }; if (typeof module !== 'undefined') module.exports = root.Olcum;
})(typeof self !== 'undefined' ? self : globalThis);
