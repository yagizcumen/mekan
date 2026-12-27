// Aylık sayaç ve özet: gece 6'ya kadar önceki güne sayılmalı, kartlar doğru yeri ve şarkıyı seçmeli
const H = require('../src/hatira'), assert = require('assert'); const a = H.bosAy(), d = (...x) => new Date(2027, ...x);
assert.equal(H.ayi(d(1, 1, 3, 0)), '2027-01', 'ocak gecesi şubata sayılmamalı'); assert.equal(H.anahtar(' İZMİR  · Şarkı '), H.anahtar('izmir · şarkı'));
assert.equal(H.ozetle('2027-01', a).length, 0);
for (let i = 0; i < 200; i++) H.ekle(a, 10, new Date(d(0, 9, 23, 50).getTime() + i * 10000), 'metro', 'Son metro', i < 150 ? 'A · Bir' : 'B · İki'); for (let i = 0; i < 90; i++) H.ekle(a, 10, new Date(d(0, 12, 22, 0).getTime() + i * 10000), 'cati', 'Çatı katı', 'C · Üç');
const k = H.ozetle('2027-01', a, [{ s: 'A · Bir', ad: 'Son metro', not: 'o gece' }]); for (const x of k) console.log(x.ust, '|', x.buyuk || x.liste.map(q => q.join(' > ')).join(', '), '|', x.alt || '');
assert(k[0].ust === 'Ocak 2027' && k[0].buyuk === '48 dakika' && k[1].buyuk === 'Son metro' && k[2].buyuk === 'Bir'); assert.equal(k[3].buyuk, '00.23'); assert(k[4].buyuk === '9 Ocak'); assert.equal(H.sure(7260), '2 saat 1 dakika'); assert.equal(H.sure(3600), '1 saat');
console.log('hatıra testleri tamam');
