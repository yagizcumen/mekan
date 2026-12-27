// Mekân'ın hafızası: şarkıların bağlı olduğu yerler ve aylık sayaç. Hepsi bu bilgisayarda durur.
(function (root) {
  const anahtar = s => String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  const iki = n => String(n).padStart(2, '0'), tarih = d => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
  const geceye = d => { const g = new Date(d); g.setHours(g.getHours() - 6); return g; }; // sabah 6'ya kadar bir önceki gece sayılır
  const ayi = d => tarih(geceye(d)).slice(0, 7), bosAy = () => ({ sn: 0, yer: {}, sarki: {}, gece: {}, ad: {}, gec: null });
  function ekle(a, sn, d, yer, ad, sarki) {
    a.sn += sn; a.yer[yer] = (a.yer[yer] || 0) + sn; a.ad[yer] = ad; const g = tarih(geceye(d)); a.gece[g] = (a.gece[g] || 0) + sn;
    const dk = (d.getHours() * 60 + d.getMinutes() + 1080) % 1440; if (!a.gec || dk > a.gec.dk) a.gec = { dk, gece: g }; // 06.00'dan beri geçen dakika
    if (sarki) { const q = a.sarki[sarki] ||= { sn: 0, yer: {} }; q.sn += sn; q.yer[yer] = (q.yer[yer] || 0) + sn; const l = Object.keys(a.sarki); if (l.length > 1500) { l.sort((x, y) => a.sarki[x].sn - a.sarki[y].sn); for (const k of l.slice(0, 300)) if (k !== sarki) delete a.sarki[k]; } }
    return a; }
  const sure = sn => { const dk = Math.round(sn / 60), s = Math.floor(dk / 60), k = dk % 60; return !s ? `${k} dakika` : k ? `${s} saat ${k} dakika` : `${s} saat`; };
  const saat = dk => { const m = (dk + 360) % 1440; return `${iki(Math.floor(m / 60))}.${iki(m % 60)}`; };
  const gun = g => new Date(g + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }), ayAdi = a => new Date(a + '-15T12:00:00').toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const enler = (o, f = v => v) => Object.entries(o).sort((x, y) => f(y[1]) - f(x[1]));
  const EN_AZ = 600;
  // Özet kartları: ust küçük satır, buyuk ana söz, alt açıklama, liste; sahne arkada görünen yer
  function ozetle(ay, a, baglar = []) {
    if (!a || a.sn < EN_AZ) return []; const y = enler(a.yer), ilk = y[0], k = [], geceler = enler(a.gece);
    k.push({ sahne: ilk[0], ust: ayAdi(ay), buyuk: sure(a.sn), alt: geceler.length > 1 ? `${geceler.length} gece boyunca başka yerlerdeydin.` : 'Bir gecede bu kadar uzağa gittin.' });
    k.push({ sahne: ilk[0], ust: 'En çok burada kaldın', buyuk: a.ad[ilk[0]], alt: `${sure(ilk[1])}.${y[1] ? ` Ardından ${y.slice(1, 3).map(q => a.ad[q[0]]).join(' ve ')}.` : ''}` });
    const os = enler(a.sarki, v => v.yer[ilk[0]] || 0)[0]; if (os && (os[1].yer[ilk[0]] || 0) >= 60) k.push({ sahne: ilk[0], ust: `${a.ad[ilk[0]]} denince`, buyuk: os[0].split(' · ').slice(1).join(' · ') || os[0], alt: `${os[0].includes(' · ') ? os[0].split(' · ')[0] + '. ' : ''}Burada en çok bunu dinledin, ${sure(os[1].yer[ilk[0]])}.` });
    if (a.gec && a.gec.dk >= 1080) k.push({ sahne: 'cati', ust: 'En geç saatin', buyuk: saat(a.gec.dk), alt: `${gun(a.gec.gece)} gecesi. Hâlâ ayaktaydın.` });
    if (geceler.length > 1) k.push({ sahne: 'otobus', ust: 'En uzun gecen', buyuk: gun(geceler[0][0]), alt: `${sure(geceler[0][1])} dinledin.` });
    const sl = enler(a.sarki, v => v.sn).filter(q => q[1].sn >= 60).slice(0, 5); if (sl.length > 2) k.push({ sahne: (y[1] || ilk)[0], ust: 'Ayın şarkıları', liste: sl.map(([s, v]) => [s, a.ad[enler(v.yer)[0][0]]]) });
    if (baglar.length) k.push({ sahne: 'vapur', ust: 'Şarkılar hep bir yerlere aittir zaten', liste: baglar.slice(0, 5).map(b => [b.s, b.not ? `${b.ad}. “${b.not}”` : b.ad]) });
    return k; }
  root.Hatira = { anahtar, ayi, bosAy, ekle, ozetle, sure, saat, ayAdi, tarih, geceye, EN_AZ }; if (typeof module !== 'undefined') module.exports = root.Hatira;
})(typeof self !== 'undefined' ? self : globalThis);
