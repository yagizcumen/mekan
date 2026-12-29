// Şarkının türü: önce sanatçının adından (liste bu dosyada, internete sorulmaz), bilinmiyorsa sesin kendisinden kabaca: sakin, hareketli, sert
(function (root) {
  const LISTE = {
    arabesk: 'müslüm gürses,orhan gencebay,ferdi tayfur,bergen,ibrahim tatlıses,azer bülbül,hakkı bulut,cengiz kurtoğlu,ümit besen,kibariye,ebru gündeş,hakan altun,güllü,selami şahin',
    rap: 'stabil,wegh,sagopa kajmer,ceza,ezhel,şanışer,gazapizm,no.1,norm ender,uzi,motive,lvbel c5,ati242,murda,khontkar,kamufle,hidra,allame,joker,şehinşah,contra,heijan,muti,batuflex,çakal,reckol,sefo,organize,defkhan,killa hakan,patron,saian,eminem,drake,kendrick lamar,travis scott,kanye west,50 cent,2pac,dr. dre,snoop dogg,j. cole,future,playboi carti',
    turku: 'neşet ertaş,aşık veysel,musa eroğlu,arif sağ,erdal erzincan,sabahat akkiraz,selda bağcan,ruhi su,muharrem ertaş,belkıs akkale,yavuz bingöl,kardeş türküler,volkan konak,kazım koyuncu,ahmet kaya,zülfü livaneli',
    rock: 'duman,mor ve ötesi,şebnem ferah,teoman,pinhani,manga,kurban,pentagram,yüksek sadakat,athena,barış manço,cem karaca,erkin koray,moğollar,hayko cepkin,adamlar,yüzyüzeyken konuşuruz,son feci bisiklet,büyük ev ablukada,redd,gripin,model,seksendört,radiohead,pink floyd,nirvana,metallica,linkin park,arctic monkeys,the cure,queen,led zeppelin,coldplay',
    pop: 'sezen aksu,tarkan,sertab erener,kenan doğulu,mabel matiz,sıla,mustafa ceceli,edis,simge,hadise,yalın,göksel,nilüfer,ajda pekkan,levent yüksel,candan erçetin,gülşen,murat boz,buray,melike şahin,kalben,the weeknd,taylor swift,adele,billie eilish,lana del rey,dua lipa',
    elektronik: 'daft punk,deadmau5,tiësto,david guetta,calvin harris,avicii,boris brejcha,mahmut orhan,burak yeter,kraftwerk,aphex twin,the chemical brothers,disclosure,fred again..',
    caz: 'miles davis,chet baker,john coltrane,bill evans,nina simone,billie holiday,louis armstrong,ella fitzgerald,kerem görsev,ilhan erşahin,karsu',
    klasik: 'chopin,frédéric chopin,beethoven,ludwig van beethoven,mozart,wolfgang amadeus mozart,bach,johann sebastian bach,claude debussy,vivaldi,antonio vivaldi,erik satie,ludovico einaudi,fazıl say,max richter,yiruma'
  };
  const kucuk = s => s.toLocaleLowerCase('tr').replace(/i̇/g, 'i').trim(), duz = s => kucuk(s).replace(/ı/g, 'i'), M = new Map(); for (const k in LISTE) for (const a of LISTE[k].split(',')) M.set(duz(a), k);
  const ad = sarki => { const p = String(sarki || '').split(' · '); if (p.length < 2) return ''; if (M.has(duz(p[0]))) return M.get(duz(p[0])); for (const a of p[0].split(/,|&|;| x | feat\.? | ft\.? /i)) if (M.has(duz(a))) return M.get(duz(a)); return ''; };
  // v: saniyedeki vuruş, p: tayfın ağırlık merkezi (Hz)
  const ses = q => !q || !(q.n >= 6) ? '' : q.v / q.n < 0.9 && q.p / q.n < 1700 ? 'sakin' : q.v / q.n > 1.8 && q.p / q.n > 2800 ? 'sert' : q.v / q.n > 1.8 ? 'hareketli' : '';
  root.Tur = { ad, ses, bul: (s, q) => ad(s) || ses(q) }; if (typeof module !== 'undefined') module.exports = root.Tur;
})(typeof self !== 'undefined' ? self : globalThis);
