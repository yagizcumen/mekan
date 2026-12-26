// Ruh hâlleri: her biri birkaç mekân önerir. y: yankı, b: bas, o: ortam (kaydırıcı değerleri)
const RUH = [
  { id: 'kirgin', ad: 'Kırgınım', agir: true, yer: [['cati', { y: 110, b: 45, o: 65 }], ['karli', { y: 120, b: 40, o: 60 }], ['bosev', { y: 100, b: 35, o: 45 }]] },
  { id: 'aglamakli', ad: 'Ağlamaklıyım', agir: true, yer: [['araba', { y: 110, b: 50, o: 75 }], ['havuz', { y: 130, b: 45, o: 55 }], ['cati', { y: 130, b: 40, o: 75 }]] },
  { id: 'ozlem', ad: 'Özlüyorum', agir: true, yer: [['vapur', { y: 115, b: 45, o: 60 }], ['koridor', { y: 115, b: 40, o: 45 }], ['sahil', { y: 120, b: 45, o: 60 }]] },
  { id: 'yalniz', ad: 'Yalnızım', agir: true, yer: [['metro', { y: 120, b: 50, o: 55 }], ['karli', { y: 120, b: 45, o: 55 }], ['merdiven', { y: 105, b: 45, o: 50 }]] },
  { id: 'dolu', ad: 'Kafam dolu', agir: true, yer: [['otobus', { y: 100, b: 50, o: 65 }], ['araba', { y: 90, b: 45, o: 70 }], ['bosluk', { y: 110, b: 40, o: 45 }]] },
  { id: 'huzur', ad: 'Huzurluyum', yer: [['sahil', { y: 100, b: 45, o: 60 }], ['vapur', { y: 95, b: 45, o: 50 }], ['caz', { y: 90, b: 45, o: 50 }]] },
  { id: 'asik', ad: 'Âşığım', yer: [['caz', { y: 110, b: 50, o: 50 }], ['konser', { y: 110, b: 50, o: 50 }], ['sahil', { y: 115, b: 50, o: 45 }]] },
  { id: 'keyif', ad: 'Keyfim yerinde', yer: [['taverna', { y: 100, b: 55, o: 60 }], ['turku', { y: 100, b: 55, o: 60 }], ['festival', { y: 110, b: 65, o: 50 }]] },
  { id: 'cosku', ad: 'Coşkuluyum', yer: [['stadyum', { y: 115, b: 75, o: 50 }], ['kulup', { y: 110, b: 85, o: 50 }], ['arena', { y: 115, b: 75, o: 50 }]] },
  { id: 'ofke', ad: 'Öfkeliyim', yer: [['depo', { y: 110, b: 95, o: 50 }], ['kulup', { y: 100, b: 100, o: 50 }], ['arena', { y: 110, b: 90, o: 50 }]] }
];
// Turlar: duraklar sırayla gezilir. yol: plandaki konumlar (0-1), sn: süre
const TUR = {
  gece: { ad: 'Gece turu', durak: [
    { m: 'yanoda', kapi: true, sn: 100, soz: 'Bas dışarıdan duyuluyor. Kapıya yürüyorsun.' },
    { m: 'kulup', yol: [[0.62, 0.75], [0.5, 0.3]], sn: 170, soz: 'Kalabalığın içinden pistin önüne.' },
    { m: 'karli', yol: [[0.5, 0.12], [0.45, 0.85]], sn: 100, soz: 'Çıktın. Kar bütün sesi yutuyor.' },
    { m: 'taverna', yol: [[0.8, 0.9], [0.3, 0.45]], sn: 150, soz: 'Bir masa daha, son masa.' },
    { m: 'metro', yol: [[0.4, 0.75], [0.4, 0.2]], sn: 100, soz: 'Peron bomboş.' },
    { m: 'otobus', yol: [[0.08, 0.5]], sn: 140, soz: 'Cam kenarı. Şehir geride kalıyor.' },
    { m: 'merdiven', yol: [[0.5, 0.95], [0.5, 0.35]], sn: 60, soz: 'Asansör yine bozuk.' },
    { m: 'cati', yol: [[0.5, 0.55]], sn: 180, soz: 'Evdesin. Yağmur başladı.' }] },
  cik: { ad: 'Yavaşça çıkış', durak: [
    { m: 'sahil', yol: [[0.42, 0.8], [0.42, 0.3]], sn: 210, soz: 'Önce biraz hava al.' },
    { m: 'vapur', yol: [[0.12, 0.7], [0.12, 0.3]], sn: 180, soz: 'Karşıya geçiyorsun.' },
    { m: 'caz', yol: [[0.7, 0.95], [0.45, 0.45]], sn: 180, soz: 'Sıcak ve küçük bir yer.' },
    { m: 'turku', yol: [[0.8, 0.9], [0.5, 0.35]], sn: 180, soz: 'Etrafta insanlar var.' },
    { m: 'festival', yol: [[0.5, 0.8], [0.5, 0.25]], sn: 180, soz: 'Açık hava, müzik, kalabalık.' }] }
};
if (typeof module !== 'undefined') module.exports = { RUH, TUR };
