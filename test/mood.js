// Ruh hâli ve turlar yalnızca var olan mekânlara ve geçerli ayarlara başvurmalı
const { RUH, TUR } = require('../src/ruh'), V = require('../src/venues'), assert = require('assert'), var_ = id => assert(V.some(v => v.id === id), 'mekân yok: ' + id);
for (const h of RUH) for (const [m, a] of h.yer) { var_(m); assert(a.y >= 0 && a.y <= 200 && a.b >= 0 && a.b <= 100 && a.o >= 0 && a.o <= 100, h.id); }
for (const t of Object.values(TUR)) for (const d of t.durak) { var_(d.m); assert(d.kapi || d.yol.every(p => p.every(x => x >= 0 && x <= 1))); }
console.log('ruh hâli ve tur testleri tamam', Object.values(TUR).map(t => t.ad + ' ' + (t.durak.reduce((a, d) => a + d.sn, 0) / 60).toFixed(1) + ' dk').join(', '));
