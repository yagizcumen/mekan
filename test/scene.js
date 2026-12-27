// Her Overthink mekânının sahnesi olmalı, sahneler yalnızca var olan mekânlara ait olmalı; şarkı adı düzgün birleşmeli
const V = require('../src/venues'), assert = require('assert'), { birlestir, coz } = require('../src/calan'); require('../src/sahne');
for (const v of V) if (v.grup === 'o') assert(SAHNELER.includes(v.id), 'sahne yok: ' + v.id);
for (const s of SAHNELER) assert(V.some(v => v.id === s), 'mekân yok: ' + s);
assert.equal(birlestir(' Ad ', 'Kişi'), 'Kişi · Ad'); assert.equal(birlestir('Ad', ''), 'Ad'); assert.equal(coz('[]'), ''); assert.equal(coz('bozuk'), null);
for (const v of V) if (v.es) assert(V.some(x => x.id === v.es && x.es === v.id), 'eş yok: ' + v.id);
console.log('sahne testleri tamam', SAHNELER.length);
