// Mekân'ın hafızası: şarkıların bağlı olduğu yerler ve o anki seans. Bir de hep duran genel kayıt. Hepsi yalnızca bu bilgisayarda durur.
(function (root) {
  const { his, UZUN } = root.Sozler || require('./sozler'), c = root.Dil?.c || (t => t), say = root.Dil?.say, bolge = root.Dil?.bolge || 'tr-TR', nokta = c('.', ':'), Tur = typeof require !== 'undefined' ? require('./tur') : root.Tur;
  const anahtar = s => String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  const iki = n => String(n).padStart(2, '0'), saat = d => `${iki(d.getHours())}${nokta}${iki(d.getMinutes())}`, ARA = 3 * 3600e3, EN_AZ = 300;
  const bos = () => ({ sn: 0, ilk: 0, son: 0, yol: [], sarki: {}, ses: null });
  function ekle(s, sn, t, yer, ad, sarki, ses) { // üç saat sessizlikten sonra yeni seans başlar
    if (s.son && t - s.son > ARA) Object.assign(s, bos()); s.ilk ||= t - sn * 1000; s.son = t; s.sn += sn;
    const u = s.yol.at(-1); if (u?.yer === yer) u.sn += sn; else s.yol.push({ yer, ad, sn }); if (s.yol.length > 400) s.yol.shift();
    const say = o => { if (!ses) return; const z = o.ses ||= { n: 0, v: 0, p: 0 }; z.n++; z.v += ses.v; z.p += ses.p; }; say(s);
    if (sarki) { const q = s.sarki[sarki] ||= { sn: 0, yer: {} }; q.sn += sn; q.yer[ad] = (q.yer[ad] || 0) + sn; say(q); } return s; }
  // Genel kayıt: bütün seansların toplamı. Şarkı listesi çok uzarsa en az dinlenenler düşer
  const bosGenel = () => ({ sn: 0, ilk: 0, seans: 0, yer: {}, sarki: {} });
  function ekleGenel(G, sn, t, yer, ad, sarki, ses, yeni) {
    G.ilk ||= t - sn * 1000; if (yeni || !G.seans) G.seans++; G.sn += sn; const y = G.yer[yer] ||= { ad, sn: 0 }; y.ad = ad; y.sn += sn;
    if (sarki) { const q = G.sarki[sarki] ||= { sn: 0, yer: {} }; q.sn += sn; q.yer[ad] = (q.yer[ad] || 0) + sn; if (ses) { const z = q.ses ||= { n: 0, v: 0, p: 0 }; z.n++; z.v += ses.v; z.p += ses.p; } const l = Object.keys(G.sarki); if (l.length > 1500) { l.sort((a, b) => G.sarki[a].sn - G.sarki[b].sn); for (const k of l.slice(0, 300)) if (k !== sarki) delete G.sarki[k]; } }
    return G; }
  const turu = (sarki, sn) => { const w = {}; for (const [ad, v] of Object.entries(sarki)) { const q = Tur.bul(ad, v.ses); if (q) w[q] = (w[q] || 0) + v.sn; } const e = Object.entries(w).sort((a, b) => b[1] - a[1])[0]; return e && e[1] > sn * 0.3 ? e[0] : ''; };
  function ozetleGenel(G, baglar = []) {
    if (G.sn < 60) return []; const k = [], yer = Object.entries(G.yer).map(([id, v]) => ({ yer: id, ...v })).sort((a, b) => b.sn - a.sn), ilk = yer[0], sl = Object.entries(G.sarki).filter(q => q[1].sn >= 30).sort((a, b) => b[1].sn - a[1].sn), enYer = v => Object.entries(v.yer).sort((a, b) => b[1] - a[1])[0][0], id = ad => yer.find(q => q.ad === ad)?.yer || ilk.yer;
    k.push({ sahne: ilk.yer, ust: (g => c(`${g} gününden beri`, `Since ${g}`))(new Date(G.ilk).toLocaleDateString(bolge, { day: 'numeric', month: 'long', year: 'numeric' })), buyuk: sure(G.sn), alt: say && root.Dil.en ? `${say(G.seans, 'session')}, ${say(yer.length, 'place')}${sl.length ? `, ${say(sl.length, 'song')}` : ''}.` : `${G.seans} seans, ${yer.length} yer${sl.length ? `, ${sl.length} şarkı` : ''}.`, his: c('Hepsi burada duruyor. Sen unutsan da.', 'It’s all here. Even if you forget.') });
    k.push({ sahne: ilk.yer, ust: c('Hep buraya döndün', 'You always came back here'), buyuk: ilk.ad, alt: `${sure(ilk.sn)}.`, his: his.yer(ilk.yer) });
    if (yer.length > 1) k.push({ sahne: yer[1].yer, ust: c('En çok kaldığın yerler', 'Where you stayed the most'), liste: yer.slice(0, 5).map(y => [y.ad, sure(y.sn)]) });
    if (sl.length) { const [ad, v] = sl[0], p = ad.split(' · '), y = enYer(v); k.push({ sahne: id(y), ust: c('En çok bunu dinledin', 'You played this the most'), buyuk: p.slice(1).join(' · ') || ad, alt: `${p.length > 1 ? p[0] + '. ' : ''}${y}, ${sure(v.sn)}.`, his: his.sarki(v.sn, Tur.bul(ad, v.ses)) }); }
    if (sl.length > 1) k.push({ sahne: id(enYer(sl[1][1])), ust: c('Şarkıların', 'Your songs'), liste: sl.slice(0, 5).map(([ad, v]) => [ad, `${enYer(v)}, ${sure(v.sn)}`]) });
    k.push({ sahne: ilk.yer, ust: c('Bir şey soracağım', 'Let me ask you something'), ...his.soru(turu(G.sarki, G.sn), ilk.yer) });
    if (baglar.length) k.push({ sahne: baglar[0].m, ust: c('Şarkılar hep bir yerlere aittir zaten', 'Songs always belong somewhere'), liste: baglar.slice(0, 6).map(x => [x.s, x.not ? `${x.ad}. “${x.not}”` : x.ad]) });
    return k; }
  const sure = sn => { const dk = Math.max(1, Math.round(sn / 60)), h = Math.floor(dk / 60), k = dk % 60; if (root.Dil?.en) return [h && say(h, 'hour'), k && say(k, 'minute')].filter(Boolean).join(' '); return !h ? `${k} dakika` : k ? `${h} saat ${k} dakika` : `${h} saat`; };
  // Özet kartları: ust küçük satır, buyuk ana söz, alt açıklama, liste; sahne arkada görünen yer
  function ozetle(s, baglar = [], kapanis = false, simdi = new Date()) {
    if (s.sn < EN_AZ) return []; const k = [], yol = [], top = {}; // yarım dakikadan kısa uğramalar yoldan sayılmaz
    for (const y of s.yol) { (top[y.yer] ||= { yer: y.yer, ad: y.ad, sn: 0 }).sn += y.sn; if (y.sn < 30) continue; const u = yol.at(-1); if (u?.yer === y.yer) u.sn += y.sn; else yol.push({ ...y }); }
    const yer = Object.values(top).sort((a, b) => b.sn - a.sn), ilk = yer[0], n = new Set(yol.map(y => y.yer)).size || 1, sl = Object.entries(s.sarki).filter(q => q[1].sn >= 30).sort((a, b) => b[1].sn - a[1].sn);
    k.push({ sahne: yol[0]?.yer || ilk.yer, ust: c(`${saat(new Date(s.ilk))} ile ${saat(new Date(s.son))} arası`, `From ${saat(new Date(s.ilk))} to ${saat(new Date(s.son))}`), buyuk: sure(s.sn), alt: c(`${n > 1 ? `${n} ayrı yerdeydin` : `${ilk.ad}, başka hiçbir yer`}${sl.length ? `, ${sl.length} şarkı dinledin` : ''}.`, `${n > 1 ? `You were in ${n} different places` : `${ilk.ad}, nowhere else`}${sl.length && say ? `, ${say(sl.length, 'song')}` : ''}.`), his: his.sure(s.sn) });
    if (n > 1) { k.push({ sahne: ilk.yer, ust: c('En çok burada kaldın', 'You stayed here the most'), buyuk: ilk.ad, alt: `${sure(ilk.sn)}.`, his: his.yer(ilk.yer) }); const g = yol.length > 6 ? yol.slice(-6) : yol; k.push({ sahne: yol.at(-1).yer, ust: yol.length > 6 ? c('Son altı durağın', 'Your last six stops') : c('Yolun', 'Your route'), liste: g.map(y => [y.ad, sure(y.sn)]), his: simdi.getHours() >= 20 || simdi.getHours() < 6 ? his.yol : his.yolGunduz }); }
    if (sl.length) { const [ad, v] = sl[0], p = ad.split(' · '), y = Object.entries(v.yer).sort((a, b) => b[1] - a[1])[0][0], q = yer.find(x => x.ad === y); k.push({ sahne: q?.yer || ilk.yer, ust: c('Bu seansın şarkısı', 'The song of this session'), buyuk: p.slice(1).join(' · ') || ad, alt: `${p.length > 1 ? p[0] + '. ' : ''}${y}, ${sure(v.sn)}.`, his: his.sarki(v.sn, Tur.bul(ad, v.ses)) }); }
    { const tur = turu(s.sarki, s.sn) || Tur.ses(s.ses); k.push({ sahne: ilk.yer, ust: c('Bir şey soracağım', 'Let me ask you something'), ...his.soru(tur, ilk.yer) }); }
    const b = baglar.filter(x => x.t >= s.ilk); if (b.length) k.push({ sahne: b[0].m, ust: c('Şarkılar hep bir yerlere aittir zaten', 'Songs always belong somewhere'), liste: b.slice(0, 6).map(x => [x.s, x.not ? `${x.ad}. “${x.not}”` : x.ad]) });
    if (kapanis) { const y = yer.find(q => UZUN[q.yer]); if (y) k.push({ sahne: y.yer, siir: (l => l[Math.floor(Math.random() * l.length)])(y.yer === 'bosev' ? UZUN.bosev.slice(1) : UZUN[y.yer]) }); }
    if (kapanis) { const h = simdi.getHours(), gece = h >= 21 || h < 5; k.push({ sahne: yol.at(-1)?.yer || ilk.yer, ust: c(`Saat ${saat(simdi)}`, saat(simdi)), buyuk: gece ? c('İyi geceler.', 'Good night.') : h < 11 ? c('Günaydın.', 'Good morning.') : c('Görüşürüz.', 'See you.'), alt: `${yol.at(-1)?.ad || ilk.ad} ${c('seni bekler', 'will wait for you')}.`, his: his.kapanis(gece, h >= 5 && h < 11) }); }
    return k; }
  root.Hatira = { anahtar, bos, ekle, ozetle, bosGenel, ekleGenel, ozetleGenel, sure, saat, EN_AZ, ARA }; if (typeof module !== 'undefined') module.exports = root.Hatira;
})(typeof self !== 'undefined' ? self : globalThis);
