// Üretilen her mekânın gerçekten hedeflenen sönüm süresine ve dengeli seviyeye sahip olduğunu ölçer.
const V = require('../src/venues'), { makeLate, makeNear, energy } = require('../src/ir');
const makeIR = (v, pos, o) => { const g = makeLate(v, o), r = makeNear(v, pos, o, g), wet = [0, 1, 0, 1].map((c, i) => { const w = g.late[c].map(x => x * r.lateG); r.early[i].forEach((x, k) => { w[k] += x; }); return w; }); return { ...r, wet }; };
const sr = 48000; let bad = 0;
function rt60(h) { // Schroeder geri integrali, -5..-25 dB eğimi, 500 Hz-2 kHz bandı
  const lo = Math.exp(-2 * Math.PI * 500 / sr), hi = Math.exp(-2 * Math.PI * 2000 / sr); let a = 0, b = 0;
  const x = h.map(v => { a = (1 - lo) * v + lo * a; b = (1 - hi) * v + hi * b; return b - a; });
  const s = new Float64Array(x.length); let e = 0; for (let i = x.length - 1; i >= 0; i--) { e += x[i] ** 2; s[i] = e; }
  const at = d => s.findIndex(v => 10 * Math.log10(v / s[0]) <= d); return (at(-25) - at(-5)) * 3 / sr;
}
for (const v of V) for (const pos of [[0.5, 0.05], v.pos, [0.15, 1]]) {
  const t0 = Date.now(), r = makeIR(v, pos, { sr }), ms = Date.now() - t0;
  const sum = r.direct.concat(); const eD = energy(r.direct, sr), eW = energy(r.wet, sr);
  const T = rt60(r.wet[0]); let nan = r.wet.some(c => c.some(x => !isFinite(x))) || r.direct.some(c => c.some(x => !isFinite(x)));
  const o = makeIR(v, pos, { sr, overlay: true, latencyMs: 50 });
  const tot = r.info.seviye, ok = !nan && tot < 2.2 && tot > -7;
  if (!ok) bad++;
  console.log(v.id.padEnd(9), pos.join('/').padEnd(9), `${r.info.uzaklik.toFixed(1)} m`.padEnd(8), `RT hedef ${r.info.rt.toFixed(2)} ölçülen ${T.toFixed(2)}`, `doğrudan/yankı ${r.info.drr.toFixed(1)} dB`, `seviye ${tot.toFixed(1)}`, `katman yankı ${(10 * Math.log10(energy(o.wet, sr))).toFixed(1)} dB kırpma ${o.info.kirpilanMs.toFixed(0)} ms`, `${ms} ms`, ok ? '' : 'HATA');
}
// Kapı: duvardan geçilmez, kapıdan geçilir; yaklaştıkça tizler açılır, içeride süzgeç kalkar
const { yuru, listener } = require('../src/ir'), K = V.find(v => v.duvar), P = (x, y) => { const l = listener(K, [0, 0]); return [(x - l.m) / (K.W - 2 * l.m), (y - l.y0) / (K.L - l.m - l.y0)]; };
const git = (a, b) => listener(K, yuru(K, P(...a), P(...b))).y < K.duvar, say = (ad, ok) => { if (!ok) bad++; console.log(ad, ok ? 'tamam' : 'HATA'); };
say('duvardan geçemez', !git([4, 15], [4, 9])); say('kapıdan girer', git([K.kapi, 13.4], [K.kapi, 12.5])); say('tek hamlede kapıdan', git([K.kapi, 15], [K.kapi, 10])); say('içeriden duvara takılır', git([4, 12], [4, 15]));
const f = [18, 15, 13.6, 13.1, 11].map(y => makeIR(K, P(K.kapi, y), { sr }).info.kesim); console.log('kesim', f.map(Math.round).join(' > ')); say('yaklaştıkça açılır', f[0] < f[1] && f[1] < f[2] && f[2] < f[3] && f[4] === 0);
{ const D = V.find(v => v.kapali), k = [0, 0.5, 1].map(y => makeIR(D, [0.5, y], { sr }).info.kesim); console.log('kapalı araba kesim', k.map(Math.round).join(' > ')); say('araba dışında tizler kısık, uzaklaştıkça daha kısık', k[0] < 600 && k[0] > k[1] && k[1] > k[2]); }
process.exit(bad ? 1 : 0);
