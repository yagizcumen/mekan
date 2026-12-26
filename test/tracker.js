const Izci = require('../src/tracker'); let bad = 0; const eq = (ad, v, a, b) => { const ok = v >= a && v <= b; if (!ok) bad++; console.log(ad, v.toFixed(2), `[${a}, ${b}]`, ok ? 'tamam' : 'HATA'); };
const q = y => [0, 0, Math.sin(y / 2), Math.cos(y / 2)], G = () => (Math.random() - 0.5);
function kos(sn, yaw, acc, rot = () => 0, hz = 50) { const z = new Izci(); let m = 0, n = 0, r; for (let i = 0; i < sn * hz; i++) { const t = i / hz; r = z.isle([t, ...q(yaw(t)), G() * 0.02, G() * 0.02, acc(t) + G() * 0.02, 0, 0, -1, 0, 0, rot(t)]); if (r.adim) n++; m += r.adim; } return { m, n, yon: r.yon }; }
const yuru = f => t => 0.2 * Math.sin(2 * Math.PI * f * t) + 0.05 * Math.sin(4 * Math.PI * f * t);
let r = kos(20, () => 1, yuru(1.8)); eq('20 sn yürüme, metre', r.m, 18, 32);
r = kos(20, () => 1, yuru(1.8), () => 0, 25); eq('25 Hz örnekleme, metre', r.m, 18, 32);
r = kos(30, () => 0, () => 0); eq('oturma, metre', r.m, 0, 0);
r = kos(30, t => 0.6 * Math.sin(3 * t), t => 0.05 * Math.sin(6 * t), t => 1.8 * Math.cos(3 * t)); eq('baş çevirme, metre', r.m, 0, 0);
r = kos(2, t => t * 0.5, () => 0); eq('sola dönüş, rad', r.yon, 0.95, 1.0);
process.exit(bad);
