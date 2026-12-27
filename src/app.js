const $ = s => document.querySelector(s), WIN = kopru.platform === 'win32', MAC = kopru.platform === 'darwin';
const motor = Object.assign(new Motor(), { rahat: kopru.platform === 'win32' }), plan = new Plan($('#plan'));
let kayit = {}; try { kayit = JSON.parse(localStorage.mekan || '{}'); } catch {}
const D = { mekan: 'kulup', yer: {}, yanki: 100, bas: 50, ses: 100, ortam: 50, kulaklik: '', kablo: false, ...kayit };
if (kayit.mekan && !kayit.s) { D.yanki = Math.max(100, D.yanki); D.ses = Math.max(100, D.ses); delete D.yer.yanoda; } // eski ayarları yeni seviyelere taşı
D.s = 2;
const sakla = () => { try { localStorage.mekan = JSON.stringify(D); } catch {} };
let gez, acik = false, sessizlik = 0, V;
motor.mod = MAC ? 'tam' : 'katman';

const tr = (x, n) => x.toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n });
function uyar(m, dugme, is) { const u = $('#uyari'); u.hidden = !m; if (!m) return; u.querySelector('span').textContent = m; const b = u.querySelector('button'); b.textContent = dugme || 'Tamam'; b.onclick = () => { u.hidden = true; is?.(); }; }
function bilgi() {
  const li = MekanIR.listener(V, D.yer[V.id] || V.pos), dis = V.duvar && li.y >= V.duvar, d = Math.hypot(V.W / 2 - li.x, V.spk.y - li.y);
  const bogar = motor.mod === 'katman' ? 'Boğukluk için tam mod gerekiyor.' : '';
  $('#bilgi').textContent = V.kapali ? `Arabaya ${tr(d, 1)} metre. Kapılar kapalı. ${bogar || 'Müzik içeride kaldı.'}` : dis ? `Kapıya ${tr(Math.hypot(V.kapi - li.x, V.duvar - li.y), 1)} metre. ${bogar || 'Yaklaştıkça ses açılır.'}`
    : `${V.hedef || (V.grup ? 'Hoparlöre' : 'Sahneye')} ${tr(d, d < 10 ? 1 : 0)} metre. Yankı ${tr((V.rt[1] + V.rt[2]) / 2, 1)} saniyede sönüyor.`;
  if (tur) $('#bilgi').textContent = `${tur.t.ad}, durak ${tur.i + 1}/${tur.t.durak.length}: ${V.ad}. ${tur.t.durak[tur.i].soz}`; else if (ruh) $('#bilgi').textContent = `${V.ad}. ${$('#bilgi').textContent}`;
  $('#baska').hidden = !ruh || !!tur; $('#cikar').hidden = !ruh?.agir || !!tur; $('#sonraki').hidden = $('#turBitir').hidden = !tur; $('#turAc').hidden = !!tur;
  $('#izleAc').hidden = !Sahne.var(V.id); sahneYer(li);
  for (const k of [$('#kapi'), $('#izleKapi')]) { k.hidden = !(V.duvar || V.es) || !!tur; k.textContent = V.gec || (dis ? 'Kapıdan gir' : 'Dışarı çık'); }
}
// İzle: mekânın tam ekran sahnesi. Turda sahnesi olmayan durağa gelince plana döner, sonrakinde kendisi açılır.
const sahne = new Sahne($('#sahne'), WIN); let izliyor = false, izT;
function sahneYer(li) { if (V.duvar) sahne.yakin = li.y < V.duvar ? 1 : Math.max(0.12, 0.8 - Math.hypot(V.kapi - li.x, V.duvar - li.y) / 9); }
function sahneGoster() { const v = izliyor && Sahne.var(V.id); $('#izle').hidden = !v; if (v) { $('#sahne').setAttribute('aria-label', V.ad); sahne.ac(V.id); } else sahne.kapat(); }
const izUyar = () => { $('#izle').classList.remove('sakin'); clearTimeout(izT); izT = setTimeout(() => $('#izle').classList.add('sakin'), 3000); };
function izle(a) { if (a === izliyor) return; izliyor = a; sahneGoster(); kopru.calan(a); if (a) { izUyar(); document.activeElement?.blur(); document.documentElement.requestFullscreen().catch(() => {}); } else { if (document.fullscreenElement) document.exitFullscreen(); $('#izleAc').focus(); } }
$('#izleAc').onclick = () => izle(true); $('#izle').onclick = () => izle(false); $('#izle').onmousemove = izUyar; $('#izleKapi').onclick = e => { e.stopPropagation(); e.currentTarget.blur(); $('#kapi').click(); };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) izle(false); });
document.addEventListener('keydown', e => { if (!izliyor || $('#izle').hidden) return; const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Escape') izle(false); else if (e.key === ' ') { e.preventDefault(); if (!$('#kapi').hidden) $('#kapi').click(); } else if (y) { e.preventDefault(); const l = VENUES.filter(v => Sahne.var(v.id) && !v.gizli), n = l.length; turDur(); ruh = null; sec(l[(l.indexOf(ana(V)) + y + n) % n].id); } });
kopru.sarki(s => sahne.ad(s));
let gorunum = null, ruh = null, tur = null;
const ana = v => v.gizli ? VENUES.find(x => x.id === v.es) : v; // listede görünen karşılığı
function sec(id) {
  clearInterval(gez);
  V = VENUES.find(v => v.id === id) || VENUES[0]; D.mekan = V.id; sakla();
  const g = V.grup || 'k', gor = gorunum || g; for (const b of $('#grup').children) b.setAttribute('aria-pressed', b.dataset.g === gor);
  $('#liste').hidden = gor === 'r'; $('#ruhlar').hidden = gor !== 'r';
  for (const b of $('#ruhlar').children) { const s = b.dataset.id === ruh?.id; b.setAttribute('aria-checked', s); b.tabIndex = s || !ruh ? 0 : -1; }
  $('#ortamK').hidden = !V.ortam; 
  for (const b of $('#liste').children) { b.hidden = b.dataset.g !== g; const s = b.dataset.id === ana(V).id; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; }
  const k = document.documentElement.style; k.setProperty('--bg', V.renk.bg); k.setProperty('--ink', V.renk.ink); k.setProperty('--isik', V.renk.isik); kopru.renk(V.renk);
  const p = D.yer[V.id] || V.pos; plan.ayar(V, p); motor.mekan(V, p); bilgi(); sahneGoster();
}
for (const v of VENUES) { if (v.gizli) continue; const b = document.createElement('button'); b.textContent = v.ad; b.dataset.id = v.id; b.dataset.g = v.grup || 'k'; b.type = 'button'; b.setAttribute('role', 'radio'); b.onclick = () => { turDur(); ruh = null; sec(v.id); }; $('#liste').append(b); }
$('#liste').onkeydown = e => { const y = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!y) return; e.preventDefault(); const l = VENUES.filter(v => v.grup === V.grup && !v.gizli), n = l.length; turDur(); sec(l[(l.indexOf(ana(V)) + y + n) % n].id); $('#liste [aria-checked=true]').focus(); };
for (const b of $('#grup').children) b.onclick = () => { const g = b.dataset.g; if (g === 'r') { gorunum = 'r'; return sec(V.id); } const onceki = gorunum; gorunum = null; if (onceki && (V.grup || 'k') === g) return sec(V.id); turDur(); ruh = null; if ((V.grup || 'k') !== g) { D['son' + (V.grup || 'k')] = V.id; sec(D['son' + g] || VENUES.find(v => (v.grup || 'k') === g).id); } };
// Kapıdan yürüyerek gir ya da çık
$('#kapi').onclick = () => {
  if (V.es) { motor.kapiSesi(); return sec(V.es); }
  clearInterval(gez); const li = MekanIR.listener(V, motor.pos), dis = li.y >= V.duvar, yol = [[V.kapi, V.duvar + (dis ? 1.2 : -1.2)], [V.kapi, V.duvar + (dis ? -1.2 : 1.2)], dis ? [V.W / 2, 7] : [V.kapi, V.duvar + 5]]; let { x, y } = li;
  gez = setInterval(() => { const [a, b] = yol[0], d = Math.hypot(a - x, b - y), m = Math.min(d, 0.16); if (d < 0.05) { yol.shift(); if (!yol.length) clearInterval(gez); return; }
    x += (a - x) / d * m; y += (b - y) / d * m; tasi([(x - li.m) / (V.W - 2 * li.m), (y - li.y0) / (V.L - li.m - li.y0)]); }, 50);
};
plan.tasi = p => { clearInterval(gez); if (tur) tur.yol = null; tasi(MekanIR.yuru(V, motor.pos, p)); };
const tasi = p => { D.yer[V.id] = p; plan.ayar(V, p); bilgi(); motor.mekan(V, p); sakla(); };

for (const k of ['yanki', 'bas', 'ses', 'ortam']) { const i = $('#' + k), y = () => { D[k] = +i.value; motor[k] = D[k] / 100; if (k === 'ortam') sahne.ortam = D.ortam / 100; i.style.setProperty('--d', (i.value / i.max * 100) + '%'); i.parentElement.querySelector('output').textContent = `%${i.value}`; motor.uygula(); }; i.value = D[k]; i.oninput = () => { y(); sakla(); }; y(); }

// Ruh hâli: mekânı ve kaydırıcıları birlikte ayarlar. Aynı hâle tekrar basınca sıradaki öneriye geçer.
function kaydir(a) { for (const [k, v] of Object.entries({ yanki: a.y, bas: a.b, ortam: a.o })) { const i = $('#' + k); i.value = v; i.dispatchEvent(new Event('input')); } }
function ruhSec(h) {
  turDur(); gorunum = 'r'; ruh = h; D.ruhSira ||= {}; const n = D.ruhSira[h.id] = ((D.ruhSira[h.id] ?? -1) + 1) % h.yer.length, [m, a] = h.yer[n];
  motor.yavas = true; kaydir(a); sec(m);
}
for (const h of RUH) { const b = document.createElement('button'); b.type = 'button'; b.textContent = h.ad; b.dataset.id = h.id; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', false); b.onclick = () => ruhSec(h); $('#ruhlar').append(b); }
$('#ruhlar').onkeydown = e => { const y = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!y) return; e.preventDefault(); const l = $('#ruhlar').children; l[([...l].indexOf(document.activeElement) + y + l.length) % l.length].focus(); };
$('#baska').onclick = () => ruh && ruhSec(ruh);

// Turlar: durakları sırayla gezer, konumu kendisi yürütür. Mekân seçmek ya da durdurmak turu bitirir.
let turHiz = 1;
function turDur() { if (!tur) return; clearInterval(tur.z); D.yer = { ...tur.yedek, [V.id]: motor.pos }; tur = null; sakla(); if (V) bilgi(); }
async function turBasla(ad) {
  turDur(); if (!acik) { await baslat(); if (!acik) return; }
  tur = { t: TUR[ad], i: -1, yedek: { ...D.yer } }; durakGit(0); tur.z = setInterval(turAdim, 100);
}
function durakGit(i) {
  const d = tur.t.durak[i]; if (!d) { const ad = tur.t.ad; turDur(); uyar(`${ad} bitti. İstediğin kadar burada kal.`); return; }
  const v = VENUES.find(x => x.id === d.m), li = MekanIR.listener(v, [0, 0]), kon = (x, y) => [(x - li.m) / (v.W - 2 * li.m), (y - li.y0) / (v.L - li.m - li.y0)];
  Object.assign(tur, { i, gecen: 0, sonSes: 0, yol: d.kapi ? [kon(v.kapi - 5, v.L - 2), kon(v.kapi, v.duvar + 1.2), kon(v.kapi, v.duvar - 1.2), kon(v.W / 2, 8)] : d.yol });
  D.yer[d.m] = tur.yol[0]; motor.yavas = true; sec(d.m);
}
function turAdim() {
  if (!tur) return; const d = tur.t.durak[tur.i]; tur.gecen += 0.1 * turHiz;
  if (tur.gecen >= d.sn) return durakGit(tur.i + 1);
  if (!tur.yol || tur.yol.length < 2) return;
  const u = Math.min(1, tur.gecen / (d.sn * 0.7)) * (tur.yol.length - 1), k = Math.min(tur.yol.length - 2, Math.floor(u)), f = u - k, p = [0, 1].map(j => tur.yol[k][j] + (tur.yol[k + 1][j] - tur.yol[k][j]) * f);
  D.yer[V.id] = p; plan.ayar(V, p);
  if (tur.gecen - tur.sonSes > 0.7 && (p[0] !== motor.pos[0] || p[1] !== motor.pos[1])) { tur.sonSes = tur.gecen; motor.mekan(V, p); }
}
$('#turAc').onclick = () => { ruh = null; turBasla('gece'); }; $('#cikar').onclick = () => turBasla('cik'); $('#sonraki').onclick = () => tur && durakGit(tur.i + 1); $('#turBitir').onclick = turDur;

const ori = $('#orijinal'), oriAyar = v => { motor.orijinal = v; ori.classList.toggle('basili', v); motor.uygula(); };
ori.onpointerdown = e => { ori.setPointerCapture(e.pointerId); oriAyar(true); }; ori.onpointerup = ori.onpointercancel = ori.onblur = () => oriAyar(false);
ori.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); oriAyar(true); } }; ori.onkeyup = () => oriAyar(false);
$('#alkis').onclick = async () => { await motor.kur(); try { await uyandir(); } catch (e) { return uyar('Alkış çalınamadı: ' + e.message); } if (!motor.aktif) await new Promise(r => { motor.hazir = r; }); motor.alkis(); plan.vurus(0.8); };

const cihazlar = async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.deviceId !== 'communications');
const kabloGirisi = l => l.find(d => d.kind === 'audioinput' && /cable output/i.test(d.label) && d.deviceId !== 'default');
const dugme = () => { motor.calisiyor = acik; motor.uygula(); $('#ac').textContent = acik ? 'Durdur' : 'Başlat'; $('#ac').setAttribute('aria-pressed', acik); $('#ac').disabled = false; };

const uyandir = () => Promise.race([motor.ctx.resume(), new Promise((_, r) => setTimeout(() => r(new Error('ses çıkışı yanıt vermiyor. Kulaklığın bağlı mı?')), 4000))]);
async function baslat() {
  $('#ac').disabled = true; uyar(null); sessizlik = 0;
  try {
    await motor.kur(); await uyandir();
    if (WIN && D.kablo) {
      const l = await cihazlar(), g = kabloGirisi(l), c = l.find(d => d.kind === 'audiooutput' && d.deviceId === D.kulaklik);
      if (g && c) { motor.mod = 'tam'; motor.gecikme = 0; await motor.kablo(g.deviceId, c.deviceId); acik = true; motor.mekan(V, motor.pos); bilgi(); cikisImza = await imza(); return; }
      D.kablo = false; sakla(); uyar('Sanal kablo veya kulaklık bulunamadı, katman moduna dönüldü.', 'Tam mod ayarları', () => ayarAc());
    }
    await motor.kabloKapat(); motor.mod = MAC ? 'tam' : 'katman';
    motor.sifirla(MAC ? 0.03 : 0.045); motor.mekan(V, motor.pos); bilgi();
    motor.kilit = true; motor.uygula();
    const s = await kopru.baslat(); if (s.iptal) return;
    if (s.tamam && await motor.geriBeslemeVarMi()) { await kopru.durdur(); acik = false; uyar('Mekân kendi sesini yakalıyor, ötmesin diye durduruldu. Sanal ses aygıtı kullanan başka bir uygulama varsa kapatıp tekrar başlat.'); return; }
    motor.kilit = false; motor.uygula(); cikisImza = await imza();
    acik = !!s.tamam; if (s.hata) uyar(s.hata, MAC ? 'İzinleri aç' : 'Tamam', () => MAC && kopru.ac('izin'));
  } catch (e) { acik = false; await kopru.durdur(); uyar('Ses başlatılamadı: ' + e.message); }
  finally { motor.kilit = false; dugme(); }
}
async function durdur() { acik = false; turDur(); await kopru.durdur(); await motor.kabloKapat(); motor.kaynak?.port.postMessage({ sifirla: true, hedef: 0.035 }); uyar(null); dugme(); }
$('#ac').onclick = () => acik ? durdur() : baslat();

kopru.pcm(d => { if (motor.kaynak) motor.ver(d); });
kopru.hata(m => { if (acik) { durdur(); uyar('Yakalama durdu: ' + m, 'Yeniden başlat', baslat); } });
// Yalnızca varsayılan çıkış gerçekten değiştiyse yeniden başlat (yakalamanın kendisi de aygıt olayı üretebilir)
let cikisImza = '';
const imza = async () => (await cihazlar()).filter(d => d.kind === 'audiooutput' && d.deviceId === 'default').map(d => d.label + d.groupId).join();
const yenile = () => { if (acik && !yenile.t) yenile.t = setTimeout(() => { yenile.t = 0; if (!acik) return;
  const n = Date.now(); yenile.z = (yenile.z || []).filter(x => n - x < 60000); yenile.z.push(n);
  if (yenile.z.length > 3) { yenile.z = []; durdur().then(() => uyar('Ses aygıtı sürekli değişiyor, Mekân kendini durdurdu. Kulaklığın sabitlenince tekrar başlat.')); return; }
  kopru.gunluk('yeniden baslatiliyor'); baslat(); }, 700); };
// Bilgisayar yetişemiyorsa kendini durdur: kilitlemektense susmak iyidir
let yuk = [];
function yetisiyorMu(b) { const n = Date.now(); if (yetisiyorMu.b !== undefined && b > yetisiyorMu.b) yuk.push(n); yetisiyorMu.b = b; yuk = yuk.filter(x => n - x < 10000);
  if (yuk.length > 25) { yuk = []; kopru.gunluk('yetisemedi, durduruldu'); durdur().then(() => uyar('Bilgisayar sese yetişemiyor, Mekân kendini durdurdu. Ağır programları kapatıp tekrar başlat.')); } }
kopru.koru(m => { durdur().then(() => uyar(m)); });
kopru.yeniden(yenile); navigator.mediaDevices.addEventListener('devicechange', async () => { if (acik && await imza() !== cikisImza) yenile(); });
motor.olcum = m => {
  if (!acik) return; yetisiyorMu(m.bosalma);
  if (motor.an) { const x = new Float32Array(1024); motor.an.getFloatTimeDomainData(x); m.tepe = Math.max(...x.map(Math.abs)); }
  plan.vurus(m.tepe); sahne.vurus(m.tepe);
  if (m.tepe > 1e-5) { if (sessizlik > 1) uyar(null); sessizlik = -1e9; } else sessizlik += 12 * 128 / motor.ctx.sampleRate;
  if (MAC && sessizlik > 8) { sessizlik = -1e9; uyar('Hiç ses gelmiyor. Bir şey çalıyorsa Mekan\'a sistem sesi kaydı izni ver, sonra uygulamayı yeniden aç.', 'İzinleri aç', () => kopru.ac('izin')); }
};

// AirPods takibi (isteğe bağlı, yalnızca Mac): baş dönüşü sesi döndürür, yürüdükçe mekânda ilerletir
const izci = new Izci(); let takipte = false, sonHareket = 0, takipT;
async function takipAyar(a) {
  clearInterval(takipT); const k = await kopru.takip(a); takipte = a && k === 0; motor.takip = takipte; izci.sifirla();
  $('#takip').setAttribute('aria-pressed', takipte); $('#ortala').hidden = !takipte; motor.yon(0); plan.bak(0); motor.mekan(V, motor.pos);
  if (a && k) uyar(k === 2 ? 'Hareket izni kapalı. Mekan\'a "Hareket ve Fitness" izni ver, sonra tekrar dene.' : 'Bu kulaklık veya macOS sürümü hareket verisi vermiyor. Mekân takipsiz çalışmaya devam ediyor.', k === 2 ? 'İzinleri aç' : 'Tamam', () => k === 2 && kopru.ac('hareket'));
  if (takipte) { sonHareket = Date.now(); let dedi = false; takipT = setInterval(() => { if (!dedi && Date.now() - sonHareket > 6000) { dedi = true; uyar('AirPods\'tan hareket verisi gelmiyor. Kulağında ve bu Mac\'e bağlı olduğundan emin ol.'); } }, 1000); }
}
kopru.hareket(d => {
  if (!takipte) return; sonHareket = Date.now();
  const { yon, adim } = izci.isle(d); motor.yon(yon); plan.bak(yon);
  if (adim) { // büyük mekânlarda adımlar uzar, yoksa stadyumu geçmek dakikalar sürer
    const m = adim * Math.max(1, V.L / 30), li = MekanIR.listener(V, [0, 0]), p = motor.pos, k = v => Math.max(0, Math.min(1, v));
    plan.tasi([k(p[0] - Math.sin(yon) * m / (V.W - 2 * li.m)), k(p[1] - Math.cos(yon) * m / (V.L - li.m - li.y0))]);
  }
});
$('#takip').hidden = !MAC; $('#takip').onclick = () => takipAyar(!takipte); $('#ortala').onclick = () => izci.ortala();

// Sürüm düğmesi: denetler, yeni sürüm varsa indirip kurar
const surum = $('#surum'); let surumNo = '', yeniS = null;
const surumYaz = (m, k) => { surum.textContent = m; surum.classList.toggle('yeni', !!k); };
kopru.guncel.durum().then(d => { surumNo = d.surum; if (!yeniS) surumYaz(`Sürüm ${d.surum}`);
  if (d.kuruldu) uyar(`Mekân ${d.kuruldu} sürümüne güncellendi.`); if (d.basarisiz) uyar(`${d.basarisiz} güncellemesi kurulamadı. İndirme sayfasından elle kurabilirsin.`, 'İndirme sayfasını aç', () => kopru.ac('indir')); });
kopru.guncel.var(g => { const ilk = !yeniS; yeniS = g; surumYaz(`${g.surum} sürümüne güncelle`, true); if (ilk) uyar(`Mekân ${g.surum} çıktı. ${g.not}`, 'Güncelle', guncelle); });
kopru.guncel.ilerleme(y => surumYaz(y < 100 ? `İndiriliyor %${y}` : 'Kuruluyor, birazdan yeniden açılacak', true));
async function guncelle() { surum.disabled = true; surumYaz('İndiriliyor %0', true); const s = await kopru.guncel.kur();
  if (s.hata) { surum.disabled = false; surumYaz(`${yeniS.surum} sürümüne güncelle`, true); uyar(`Güncellenemedi: ${s.hata}.`, 'İndirme sayfasını aç', () => kopru.ac('indir')); } }
surum.onclick = async () => { if (yeniS) return guncelle(); surum.disabled = true; surumYaz('Denetleniyor'); const s = await kopru.guncel.bak(); surum.disabled = false; if (s.yeni) return;
  surumYaz(s.hata ? 'Denetlenemedi' : 'En yeni sürüm sende'); if (s.hata) uyar(`Güncelleme denetlenemedi: ${s.hata}.`); setTimeout(() => { if (!yeniS) surumYaz(`Sürüm ${surumNo}`); }, 3000); };

async function ayarAc() {
  const l = await cihazlar(), g = kabloGirisi(l), s = $('#cihaz'); s.replaceChildren(...l.filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && !/cable/i.test(d.label)).map(d => new Option(d.label || 'Çıkış', d.deviceId))); if (D.kulaklik) s.value = D.kulaklik;
  $('#kabloDurum').textContent = g ? 'VB-CABLE bulundu.' : 'VB-CABLE henüz kurulu değil.'; $('#kabloAc').disabled = !D.kablo && !g; $('#kabloAc').textContent = D.kablo ? 'Katman moduna dön' : 'Tam moda geç';
  if (!$('#kablo').open) $('#kablo').showModal();
}
$('#ayar').hidden = !WIN; $('#ayar').onclick = ayarAc;
$('#kabloAc').onclick = async () => { D.kablo = !D.kablo; D.kulaklik = $('#cihaz').value; sakla(); $('#kablo').close(); if (acik) await durdur(); if (!D.kablo) uyar('Windows ses çıkışını yeniden kulaklığına al.', 'Ses ayarlarını aç', () => kopru.ac('ses')); else baslat(); };
document.querySelectorAll('[data-ac]').forEach(b => { b.onclick = () => kopru.ac(b.dataset.ac); });
sec(D.mekan);
