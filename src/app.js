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
  $('#bilgi').textContent = dis ? `Kapıya ${tr(Math.hypot(V.kapi - li.x, V.duvar - li.y), 1)} metre. ${motor.mod === 'katman' ? 'Boğukluk için tam mod gerekiyor.' : 'Yaklaştıkça ses açılır.'}`
    : `${V.hedef || (V.grup ? 'Hoparlöre' : 'Sahneye')} ${tr(d, d < 10 ? 1 : 0)} metre. Yankı ${tr((V.rt[1] + V.rt[2]) / 2, 1)} saniyede sönüyor.`;
  $('#kapi').hidden = !V.duvar; $('#kapi').textContent = dis ? 'Kapıdan gir' : 'Dışarı çık';
}
function sec(id) {
  clearInterval(gez);
  V = VENUES.find(v => v.id === id) || VENUES[0]; D.mekan = V.id; sakla();
  const g = V.grup || 'k'; for (const b of $('#grup').children) b.setAttribute('aria-pressed', b.dataset.g === g);
  $('#ortamK').hidden = !V.ortam; $('#liste').classList.toggle('az', g === 'o');
  for (const b of $('#liste').children) { b.hidden = b.dataset.g !== g; const s = b.dataset.id === V.id; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; }
  const k = document.documentElement.style; k.setProperty('--bg', V.renk.bg); k.setProperty('--ink', V.renk.ink); k.setProperty('--isik', V.renk.isik); kopru.renk(V.renk);
  const p = D.yer[V.id] || V.pos; plan.ayar(V, p); motor.mekan(V, p); bilgi();
}
for (const v of VENUES) { const b = document.createElement('button'); b.textContent = v.ad; b.dataset.id = v.id; b.dataset.g = v.grup || 'k'; b.type = 'button'; b.setAttribute('role', 'radio'); b.onclick = () => sec(v.id); $('#liste').append(b); }
$('#liste').onkeydown = e => { const y = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!y) return; e.preventDefault(); const l = VENUES.filter(v => v.grup === V.grup), n = l.length; sec(l[(l.indexOf(V) + y + n) % n].id); $('#liste [aria-checked=true]').focus(); };
for (const b of $('#grup').children) b.onclick = () => { const g = b.dataset.g; if ((V.grup || 'k') !== g) { D['son' + (V.grup || 'k')] = V.id; sec(D['son' + g] || VENUES.find(v => (v.grup || 'k') === g).id); } };
// Kapıdan yürüyerek gir ya da çık
$('#kapi').onclick = () => {
  clearInterval(gez); const li = MekanIR.listener(V, motor.pos), dis = li.y >= V.duvar, yol = [[V.kapi, V.duvar + (dis ? 1.2 : -1.2)], [V.kapi, V.duvar + (dis ? -1.2 : 1.2)], dis ? [V.W / 2, 7] : [V.kapi, V.duvar + 5]]; let { x, y } = li;
  gez = setInterval(() => { const [a, b] = yol[0], d = Math.hypot(a - x, b - y), m = Math.min(d, 0.16); if (d < 0.05) { yol.shift(); if (!yol.length) clearInterval(gez); return; }
    x += (a - x) / d * m; y += (b - y) / d * m; tasi([(x - li.m) / (V.W - 2 * li.m), (y - li.y0) / (V.L - li.m - li.y0)]); }, 50);
};
plan.tasi = p => { clearInterval(gez); tasi(MekanIR.yuru(V, motor.pos, p)); };
const tasi = p => { D.yer[V.id] = p; plan.ayar(V, p); bilgi(); motor.mekan(V, p); sakla(); };

for (const k of ['yanki', 'bas', 'ses', 'ortam']) { const i = $('#' + k), y = () => { D[k] = +i.value; motor[k] = D[k] / 100; i.style.setProperty('--d', (i.value / i.max * 100) + '%'); i.parentElement.querySelector('output').textContent = `%${i.value}`; motor.uygula(); }; i.value = D[k]; i.oninput = () => { y(); sakla(); }; y(); }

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
async function durdur() { acik = false; await kopru.durdur(); await motor.kabloKapat(); motor.kaynak?.port.postMessage({ sifirla: true, hedef: 0.035 }); uyar(null); dugme(); }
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
  plan.vurus(m.tepe);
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
