// Mekân'ın hafızası: şarkıların bağlı olduğu yerler ve o anki seans. Seans kaydedilmez, uygulama kapanınca unutulur.
(function (root) {
  const { his, UZUN } = typeof require !== 'undefined' ? require('./sozler') : root.Sozler, Tur = typeof require !== 'undefined' ? require('./tur') : root.Tur;
  const anahtar = s => String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  const iki = n => String(n).padStart(2, '0'), saat = d => `${iki(d.getHours())}.${iki(d.getMinutes())}`, ARA = 3 * 3600e3, EN_AZ = 300;
  const bos = () => ({ sn: 0, ilk: 0, son: 0, yol: [], sarki: {}, ses: null });
  function ekle(s, sn, t, yer, ad, sarki, ses) { // üç saat sessizlikten sonra yeni seans başlar
    if (s.son && t - s.son > ARA) Object.assign(s, bos()); s.ilk ||= t - sn * 1000; s.son = t; s.sn += sn;
    const u = s.yol.at(-1); if (u?.yer === yer) u.sn += sn; else s.yol.push({ yer, ad, sn }); if (s.yol.length > 400) s.yol.shift();
    const say = o => { if (!ses) return; const z = o.ses ||= { n: 0, v: 0, p: 0 }; z.n++; z.v += ses.v; z.p += ses.p; }; say(s);
    if (sarki) { const q = s.sarki[sarki] ||= { sn: 0, yer: {} }; q.sn += sn; q.yer[ad] = (q.yer[ad] || 0) + sn; say(q); } return s; }
  const sure = sn => { const dk = Math.max(1, Math.round(sn / 60)), h = Math.floor(dk / 60), k = dk % 60; return !h ? `${k} dakika` : k ? `${h} saat ${k} dakika` : `${h} saat`; };
  // Özet kartları: ust küçük satır, buyuk ana söz, alt açıklama, liste; sahne arkada görünen yer
  function ozetle(s, baglar = [], kapanis = false, simdi = new Date()) {
    if (s.sn < EN_AZ) return []; const k = [], yol = [], top = {}; // yarım dakikadan kısa uğramalar yoldan sayılmaz
    for (const y of s.yol) { (top[y.yer] ||= { yer: y.yer, ad: y.ad, sn: 0 }).sn += y.sn; if (y.sn < 30) continue; const u = yol.at(-1); if (u?.yer === y.yer) u.sn += y.sn; else yol.push({ ...y }); }
    const yer = Object.values(top).sort((a, b) => b.sn - a.sn), ilk = yer[0], n = new Set(yol.map(y => y.yer)).size || 1, sl = Object.entries(s.sarki).filter(q => q[1].sn >= 30).sort((a, b) => b[1].sn - a[1].sn);
    k.push({ sahne: yol[0]?.yer || ilk.yer, ust: `${saat(new Date(s.ilk))} ile ${saat(new Date(s.son))} arası`, buyuk: sure(s.sn), alt: `${n > 1 ? `${n} ayrı yerdeydin` : `${ilk.ad}, başka hiçbir yer`}${sl.length ? `, ${sl.length} şarkı dinledin` : ''}.`, his: his.sure(s.sn) });
    if (n > 1) { k.push({ sahne: ilk.yer, ust: 'En çok burada kaldın', buyuk: ilk.ad, alt: `${sure(ilk.sn)}.`, his: his.yer(ilk.yer) }); const g = yol.length > 6 ? yol.slice(-6) : yol; k.push({ sahne: yol.at(-1).yer, ust: yol.length > 6 ? 'Son altı durağın' : 'Yolun', liste: g.map(y => [y.ad, sure(y.sn)]), his: simdi.getHours() >= 20 || simdi.getHours() < 6 ? his.yol : his.yolGunduz }); }
    if (sl.length) { const [ad, v] = sl[0], p = ad.split(' · '), y = Object.entries(v.yer).sort((a, b) => b[1] - a[1])[0][0], q = yer.find(x => x.ad === y); k.push({ sahne: q?.yer || ilk.yer, ust: 'Bu seansın şarkısı', buyuk: p.slice(1).join(' · ') || ad, alt: `${p.length > 1 ? p[0] + '. ' : ''}${y}, ${sure(v.sn)}.`, his: his.sarki(v.sn, Tur.bul(ad, v.ses)) }); }
    { const w = {}; for (const [ad, v] of Object.entries(s.sarki)) { const q = Tur.bul(ad, v.ses); if (q) w[q] = (w[q] || 0) + v.sn; } const e = Object.entries(w).sort((a, b) => b[1] - a[1])[0]; const tur = e && e[1] > s.sn * 0.3 ? e[0] : Tur.ses(s.ses); k.push({ sahne: ilk.yer, ust: 'Bir şey soracağım', ...his.soru(tur, ilk.yer) }); }
    const b = baglar.filter(x => x.t >= s.ilk); if (b.length) k.push({ sahne: b[0].m, ust: 'Şarkılar hep bir yerlere aittir zaten', liste: b.slice(0, 6).map(x => [x.s, x.not ? `${x.ad}. “${x.not}”` : x.ad]) });
    if (kapanis) { const y = yer.find(q => UZUN[q.yer]); if (y) k.push({ sahne: y.yer, siir: UZUN[y.yer][Math.floor(Math.random() * UZUN[y.yer].length)] }); }
    if (kapanis) { const h = simdi.getHours(), gece = h >= 21 || h < 5; k.push({ sahne: yol.at(-1)?.yer || ilk.yer, ust: `Saat ${saat(simdi)}`, buyuk: gece ? 'İyi geceler.' : h < 11 ? 'Günaydın.' : 'Görüşürüz.', alt: `${yol.at(-1)?.ad || ilk.ad} seni bekler.`, his: his.kapanis(gece, h >= 5 && h < 11) }); }
    return k; }
  root.Hatira = { anahtar, bos, ekle, ozetle, sure, saat, EN_AZ }; if (typeof module !== 'undefined') module.exports = root.Hatira;
})(typeof self !== 'undefined' ? self : globalThis);
