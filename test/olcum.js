// Bilinen bir odayı sahte hoparlör, mikrofon ve gürültüyle ölçer: sönüm süresi geri bulunmalı. Olay sesleri de düzgün olmalı.
const { supurme, coz, yer, fft } = require('../src/olcum'), { OLAY, uret } = require('../src/olay'), V = require('../src/venues'), { makeLate, makeNear, energy } = require('../src/ir'), assert = require('assert');
const sr = 48000; let k = 5; const r = () => { k = (k * 16807) % 2147483647; return k / 1073741823.5 - 1; };
function sahte(rt, gurultu, oran) {
  const x = supurme(sr), n = 11 * sr, h = new Float64Array(3.5 * sr); h[430] = 1; let e = 0; const t = new Float64Array(h.length); for (let i = 500; i < h.length; i++) { t[i] = r() * Math.exp(-6.908 * (i - 430) / (rt * sr)); e += t[i] ** 2; } for (let i = 500; i < h.length; i++) h[i] += t[i] * Math.sqrt(oran / e);
  let N = 1; while (N < n + h.length) N <<= 1; const a = new Float64Array(N), b = new Float64Array(N), c = new Float64Array(N), d = new Float64Array(N); a.set(x); c.set(h); fft(a, b); fft(c, d); for (let i = 0; i < N; i++) { const u = a[i] * c[i] - b[i] * d[i]; b[i] = a[i] * d[i] + b[i] * c[i]; a[i] = u; } fft(a, b, true);
  const y = new Float32Array(n); let lp = 0, hp = 0; for (let i = 0; i < n; i++) { lp += 0.6 * (a[i] - lp); hp += 0.03 * (lp - hp); y[i] = (lp - hp) * 0.3 + r() * gurultu; } return y; }
for (const [rt, g, o] of [[0.4, 0.0005, 1], [1.2, 0.0005, 2], [2.5, 0.001, 3]]) {
  const s = coz(sahte(rt, g, o), sr); assert(!s.hata, s.hata); const m = (s.rt[1] + s.rt[2]) / 2; console.log(`oda ${rt} s, ölçülen ${s.rt.join(' / ')} s, yankı oranı ${o} → ${s.oran.toFixed(2)}, menzil ${s.menzil.toFixed(0)} dB`); assert(Math.abs(m - rt) / rt < 0.15, 'sönüm yanlış'); assert(s.oran / o > 0.5 && s.oran / o < 2, 'oran yanlış');
  const v = yer('Deneme', s, 'benim-1'); for (const takip of [false, true]) { const opt = { sr, takip }, L = makeLate(v, opt), N = makeNear(v, v.pos, opt, L); assert(L.late.every(c => c.every(isFinite)) && N.info.seviye < 2.2 && N.info.seviye > -7, 'seviye ' + N.info.seviye); }
  const l2 = makeLate(v, { sr: 44100 }).late[0].length / 44100; assert(Math.abs(l2 - s.ir.length / sr) < 0.01, 'örnekleme hızı'); }
assert(coz(new Float32Array(11 * sr), sr).hata); assert(coz(new Float32Array(11 * sr).map(() => r() * 0.1), sr).hata, 'yalnızca gürültü yakalanmalı');
for (const id in OLAY) { assert(V.some(v => v.id === id), 'olay mekânsız: ' + id); const [L, R] = uret(id, 24000); let m = 0, e = 0; for (const c of [L, R]) for (const x of c) { assert(isFinite(x)); m = Math.max(m, Math.abs(x)); e += x * x; } console.log('olay', id.padEnd(10), 'tepe', m.toFixed(2), 'rms', Math.sqrt(e / L.length / 2).toFixed(3)); assert(m > 0.01 && m < 0.7, id + ' seviyesi ' + m); }
console.log('ölçüm ve olay testleri tamam');
