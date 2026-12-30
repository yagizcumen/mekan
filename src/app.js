const $ = s => document.querySelector(s), WIN = kopru.platform === 'win32', MAC = kopru.platform === 'darwin';
const motor = Object.assign(new Motor(), { rahat: kopru.platform === 'win32' }), plan = new Plan($('#plan'));
let kayit = {}; try { kayit = JSON.parse(localStorage.mekan || '{}'); } catch {}
const D = { mekan: 'kulup', yer: {}, yanki: 100, bas: 50, ses: 100, ortam: 50, kulaklik: '', kablo: false, ...kayit };
for (const k of ['mekan', 'sonk']) if (D[k] === 'cami') D[k] = 'tapinak'; // 1.7'de adı ve planı değişti
delete D.yer.cami;
if (kayit.mekan && !kayit.s) { D.yanki = Math.max(100, D.yanki); D.ses = Math.max(100, D.ses); delete D.yer.yanoda; } // eski ayarları yeni seviyelere taşı
D.s = 2;
const sakla = () => { try { localStorage.mekan = JSON.stringify(D); } catch {} };
Dil.yerler(VENUES, RUH, TUR);
let gez, acik = false, sessizlik = 0, V;
motor.mod = MAC ? 'tam' : 'katman';

const { T, c } = Dil, tr = (x, n) => x.toLocaleString(Dil.bolge, { minimumFractionDigits: n, maximumFractionDigits: n });
function uyar(m, dugme, is) { const u = $('#uyari'); u.hidden = !m; if (!m) return; u.querySelector('span').textContent = m; const b = u.querySelector('button'); b.textContent = dugme || T('Tamam'); b.onclick = () => { u.hidden = true; is?.(); }; }
function bilgi() {
  const li = MekanIR.listener(V, D.yer[V.id] || V.pos), dis = V.duvar && li.y >= V.duvar, d = Math.hypot(V.W / 2 - li.x, V.spk.y - li.y);
  const bogar = motor.mod === 'katman' ? T('Boğukluk için tam mod gerekiyor.') : '';
  $('#bilgi').textContent = V.kapali ? c(`${V.hedef} ${tr(d, 1)} metre.`, `${tr(d, 1)} m to ${V.hedef}.`) + ` ${bogar || V.soz}` : V.benim ? c(`${V.ad}. Ölçülen yankı ${tr((V.rt[1] + V.rt[2]) / 2, 1)} saniyede sönüyor.`, `${V.ad}. The measured echo fades in ${tr((V.rt[1] + V.rt[2]) / 2, 1)} seconds.`) : dis ? c(`Kapıya ${tr(Math.hypot(V.kapi - li.x, V.duvar - li.y), 1)} metre.`, `${tr(Math.hypot(V.kapi - li.x, V.duvar - li.y), 1)} m to the door.`) + ` ${bogar || T('Yaklaştıkça ses açılır.')}`
    : c(`${V.hedef || (V.grup ? 'Hoparlöre' : 'Sahneye')} ${tr(d, d < 10 ? 1 : 0)} metre. Yankı ${tr((V.rt[1] + V.rt[2]) / 2, 1)} saniyede sönüyor.`, `${tr(d, d < 10 ? 1 : 0)} m to ${V.hedef || (V.grup ? 'the speakers' : 'the stage')}. The echo fades in ${tr((V.rt[1] + V.rt[2]) / 2, 1)} seconds.`);
  if (tur) $('#bilgi').textContent = `${tur.t.ad}, ${c('durak', 'stop')} ${tur.i + 1}/${tur.t.durak.length}: ${V.ad}. ${tur.t.durak[tur.i].soz}`; else if (ruh) $('#bilgi').textContent = `${V.ad}. ${$('#bilgi').textContent}`;
  { const b = bagi(); if (!tur && b && b.m === V.id) $('#bilgi').textContent = b.not ? `“${b.not}”` : `${b.s} ${c('buraya ait', 'belongs here')}.`; }
  $('#baska').hidden = !ruh || !!tur; $('#cikar').hidden = !ruh?.agir || !!tur; $('#sonraki').hidden = $('#turBitir').hidden = !tur; $('#turAc').hidden = !!tur;
  $('#izleAc').hidden = !Sahne.var(V); $('#silYer').hidden = !V.benim || !!tur; $('#izleOlay').hidden = !OLAY[V.id]; sahneYer(li);
  for (const k of [$('#kapi'), $('#izleKapi')]) { k.hidden = !(V.duvar || V.es) || !!tur; k.textContent = V.gec || (dis ? T('Kapıdan gir') : T('Dışarı çık')); }
}
// İzle: mekânın tam ekran sahnesi. Turda sahnesi olmayan durağa gelince plana döner, sonrakinde kendisi açılır.
const sahne = new Sahne($('#sahne'), WIN); let izliyor = false, izT;
function sahneYer(li) { if (V.duvar) sahne.yakin = li.y < V.duvar ? 1 : Math.max(0.12, 0.8 - Math.hypot(V.kapi - li.x, V.duvar - li.y) / 9); }
function sahneGoster() { const v = izliyor && Sahne.var(V); $('#izle').hidden = !v; if (v) { $('#sahne').setAttribute('aria-label', V.ad); sahne.ac(V); } else sahne.kapat(); }
const izUyar = () => { $('#izle').classList.remove('sakin'); clearTimeout(izT); izT = setTimeout(() => $('#izle').classList.add('sakin'), 3000); };
function izle(a) { if (a === izliyor) return; izliyor = a; sahneGoster(); sozKur(); ervaSus(); calanAyar(a); kopru.ekran(a && !uyku); if (!a && uyku?.bitti) uykuBirak(); if (a) { izUyar(); document.activeElement?.blur(); document.documentElement.requestFullscreen().catch(() => {}); } else { if (document.fullscreenElement) document.exitFullscreen(); $('#izleAc').focus(); } }
$('#izleAc').onclick = () => izle(true); $('#izle').onclick = e => { if (yildizda(e)) return ervaSoyle(); izle(false); }; const yildizda = e => { const y = sahne.yildiz(); return !!y && Math.hypot(y[0] - e.clientX, y[1] - e.clientY) < 34; }; $('#izle').onmousemove = e => { izUyar(e); $('#sahne').style.cursor = yildizda(e) ? 'pointer' : ''; }; $('#izleOlay').onclick = e => { e.stopPropagation(); e.currentTarget.blur(); olayTetik(); }; $('#izleKapi').onclick = e => { e.stopPropagation(); e.currentTarget.blur(); $('#kapi').click(); };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) izle(false); });
document.addEventListener('keydown', e => { if (!izliyor || $('#izle').hidden || document.querySelector('dialog[open]')) return; const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Escape') izle(false); else if (e.key === ' ') { e.preventDefault(); if (!$('#kapi').hidden) $('#kapi').click(); } else if (y) { e.preventDefault(); const l = VENUES.filter(v => Sahne.var(v) && !v.gizli), n = l.length; turDur(); ruh = null; sec(l[(l.indexOf(ana(V)) + y + n) % n].id); } });
// Şarkılar hep bir yerlere aittir zaten: şarkı bir yere bağlanır, yeniden çalınca Mekân oraya döner, bitince eski yere
let calan = '', sonSarki = '', donus = null, B = {}; try { B = JSON.parse(localStorage.mekanBag || '{}'); } catch {}
const bagSakla = () => { try { localStorage.mekanBag = JSON.stringify(B); } catch {} }, bagi = () => calan ? B[Hatira.anahtar(calan)] : null;
const calanAyar = sor => { kopru.calan(acik || izliyor, !!sor); bagGoster(); };
function bagGoster() { const b = bagi(), burada = b && b.m === V?.id; sahne.ad(calan, burada ? b.not : ''); for (const k of [$('#bagla'), $('#izleBagla')]) { k.setAttribute('aria-pressed', !!burada); k.textContent = burada ? T('Buraya ait, düzenle') : T('Buraya ait'); } $('#bagla').hidden = !(acik || izliyor) || !!tur; }
kopru.sarki(s => {
  if (s === calan) return; calan = s; const yeni = s && s !== sonSarki; if (s) sonSarki = s; const b = bagi();
  if (yeni && (acik || izliyor) && !tur && D.gotur !== false && !(uyku && sahne.uyku > 0)) {
    if (b && b.m !== V.id && VENUES.some(v => v.id === b.m)) { const nerede = donus && V.id === donus.m ? donus.once : V.id; ruh = null; gorunum = null; motor.yavas = true; sec(b.m); donus = { m: b.m, once: nerede }; }
    else if (!b && donus) { const d = donus; donus = null; if (V.id === d.m && VENUES.some(v => v.id === d.once)) { gorunum = null; motor.yavas = true; sec(d.once); } }
  }
  bagGoster(); bilgi();
});
function bagAc() {
  if (!calan) { calanAyar(true); return uyar(MAC ? T('Şarkının adı henüz okunamadı. Spotify ya da Müzik çalarken, bir sonraki şarkıda yeniden dene.') : T('Şarkının adı henüz okunamadı. Birkaç saniye sonra yeniden dene.')); }
  const b = bagi(), burada = b?.m === V.id; $('#bagSoz').textContent = `${calan}, ${V.ad}`; $('#bagNot').value = b?.not || ''; $('#bagSil').hidden = !burada; $('#bag').dataset.s = calan; $('#bag').dataset.m = V.id; $('#bag').showModal(); $('#bagNot').focus(); }
$('#bagla').onclick = bagAc; $('#izleBagla').onclick = e => { e.stopPropagation(); e.currentTarget.blur(); bagAc(); };
$('#bagKaydet').onclick = () => { const { s, m } = $('#bag').dataset, v = VENUES.find(x => x.id === m); B[Hatira.anahtar(s)] = { s, m, ad: v.ad, not: $('#bagNot').value.trim(), t: Date.now() }; bagSakla(); $('#bag').close(); bagGoster(); bilgi(); };
$('#bagNot').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#bagKaydet').click(); } };
$('#bagSil').onclick = () => { delete B[Hatira.anahtar($('#bag').dataset.s)]; bagSakla(); $('#bag').close(); bagGoster(); bilgi(); };
const baglar = () => Object.values(B).sort((a, b) => b.t - a.t);
function sarkiListe() {
  const l = baglar(), u = $('#sarkiListe'); $('#sarkiBos').hidden = !!l.length; u.replaceChildren(...l.map(b => { const li = document.createElement('li'), y = document.createElement('div'), a = document.createElement('b'), n = document.createElement('span'), g = document.createElement('button'), k = document.createElement('button'), v = VENUES.find(x => x.id === b.m);
    a.textContent = b.s; n.textContent = (v ? v.ad : b.ad) + (b.not ? `. “${b.not}”` : ''); y.append(a, n); g.type = k.type = 'button'; g.textContent = T('Git'); g.disabled = !v; g.onclick = () => { $('#sarkilar').close(); turDur(); ruh = null; gorunum = null; sec(b.m); }; k.textContent = T('Kaldır'); k.onclick = () => { delete B[Hatira.anahtar(b.s)]; bagSakla(); sarkiListe(); bagGoster(); bilgi(); }; li.append(y, g, k); return li; })); }
$('#sarkiAc').onclick = () => { sarkiListe(); $('#gotur').checked = D.gotur !== false; $('#sarkilar').showModal(); };
const ayarlarAc = () => { for (const r of document.querySelectorAll('[name=dil]')) r.checked = r.value === (Dil.en ? 'en' : 'tr'); $('#kapanis').checked = D.kapanis !== false; $('#sozler').checked = D.sozler !== false; sozAyarYaz(); $('#ayarlar').showModal(); }; $('#ayarlarAc').onclick = ayarlarAc;
// Dil değişince sayfa yeniden açılır, seans ve ayarlar durur
for (const r of document.querySelectorAll('[name=dil]')) r.onchange = async () => { D.dil = r.value; sakla(); seansYaz(); if (acik) await durdur(); try { sessionStorage.ayarlar = 1; } catch {} kopru.yenile(); };
 $('#gotur').onchange = e => { D.gotur = e.target.checked; sakla(); }; $('#kapanis').onchange = e => { D.kapanis = e.target.checked; sakla(); ozetliAyar(); }; { let e = 0; $('#kayitSil').onclick = () => { const k = $('#kayitSil'); if (Date.now() - e > 4000) { e = Date.now(); k.textContent = T('Silinsin mi? Geri gelmez'); setTimeout(() => { if (k.textContent !== T('Silindi')) k.textContent = T('Özet kaydını sil'); }, 4000); return; } e = 0; seans = Hatira.bos(); Object.assign(genel, Hatira.bosGenel()); yazilmadi = 0; delete localStorage.mekanSeans; delete localStorage.mekanGenel; ozetliAyar(); k.textContent = T('Silindi'); setTimeout(() => { k.textContent = T('Özet kaydını sil'); }, 2500); }; } const sozAyarYaz = () => { $('#sozAra').value = D.sozAra ?? 10; $('#sozSure').value = D.sozSure ?? 100; for (const i of [$('#sozAra'), $('#sozSure')]) i.style.setProperty('--d', (i.value - i.min) / (i.max - i.min) * 100 + '%'); $('#sozAraO').textContent = `${$('#sozAra').value} ${c('saniye', 'seconds')}`; $('#sozSureO').textContent = `${tr(8 * $('#sozSure').value / 100, 0)} ${c('saniye', 'seconds')}`; };
for (const k of ['sozAra', 'sozSure']) { $('#' + k).oninput = e => { D[k] = +e.target.value; sozAyarYaz(); }; $('#' + k).onchange = () => { sakla(); sozPlan(); }; }
$('#sozler').onchange = e => { D.sozler = e.target.checked; sakla(); sozPlan(); sozKur(); };

// Seans: yalnızca ses gerçekten gelirken işler, beş saniyede bir. Uygulama kapansa da üç saat içinde açılırsa seans kaldığı yerden sürer.
let sonSes = 0, sayT = Date.now(); const vur = { n: 0, ort: 0, son: 0 }; const okuK = (k, d) => { try { return JSON.parse(localStorage[k] || 'null') || d; } catch { return d; } }, genel = okuK('mekanGenel', Hatira.bosGenel()); let seans = okuK('mekanSeans', Hatira.bos()), buAcilis = 0, yazilmadi = 0; if (Date.now() - seans.son > Hatira.ARA) seans = Hatira.bos();
const seansYaz = () => { if (!yazilmadi) return; try { localStorage.mekanSeans = JSON.stringify(seans); localStorage.mekanGenel = JSON.stringify(genel); yazilmadi = 0; } catch (e) { kopru.gunluk('ozet yazilamadi: ' + e.message); } }; addEventListener('pagehide', seansYaz); Dil.kayit(seans, genel, B);
 for (const k of Object.keys(localStorage)) if (k.startsWith('mekanAy.')) localStorage.removeItem(k); // 1.8.0'ın aylık sayacı
setInterval(() => { const n = Date.now(), g = Math.min(10, (n - sayT) / 1000); sayT = n; if (!acik || !V || n - sonSes > 6000) return seansYaz(); const y = ana(V); const ses = { v: vur.n / g, p: motor.tayf() }, yeni = !seans.son || n - seans.son > Hatira.ARA; Hatira.ekle(seans, g, n, y.id, y.ad, calan, ses); Hatira.ekleGenel(genel, g, n, y.id, y.ad, calan, ses, yeni); vur.n = 0; buAcilis += g; if ((yazilmadi += g) >= 20) seansYaz(); ozetliAyar(); }, 5000);
let ozetli = false; const ozetliAyar = () => { const v = D.kapanis !== false && seans.sn >= Hatira.EN_AZ && buAcilis >= 60; if (v !== ozetli) kopru.ozetli(ozetli = v); }; // ana süreç kapatmadan önce buna bakar

// Özet: kartların arkasında o yerin sahnesi yaşar
document.fonts.load('italic 600 40px Soz', 'aşğıİ'); const ozSahne = new Sahne($('#ozetCv'), WIN); let oz = null;
function satirla(g, s, w) { const o = []; let r = ''; for (const k of s.split(' ')) { const d = r ? r + ' ' + k : k; if (g.measureText(d).width > w && r) { o.push(r); r = k; } else r = d; } o.push(r); return o; }
const kisalt = (g, s, w) => { if (g.measureText(s).width <= w) return s; while (s.length > 1 && g.measureText(s + '…').width > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };
ozSahne.ust = (g, W, H, t) => {
  const k = oz?.kart[oz.i]; if (!k) return; const x = W * 0.08, w = W * 0.84, v = VENUES.find(q => q.id === k.sahne), f = (a, s) => { const u = Math.min(1, Math.max(0, (t - a) / (s || 0.6))); return u * u * (3 - 2 * u); };
  const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(4,6,14,.62)'); q.addColorStop(0.5, 'rgba(4,6,14,.72)'); q.addColorStop(1, 'rgba(4,6,14,.9)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = '700 34px Metin,sans-serif'; g.fillStyle = '#fff'; g.globalAlpha = 0.9; g.fillText('Mekân', x, 92); g.textAlign = 'right'; g.font = '500 28px Metin,sans-serif'; g.fillText(`${oz.i + 1}/${oz.kart.length}`, x + w, 92); g.textAlign = 'left'; g.globalAlpha = 1;
  if (k.siir) { g.font = 'italic 600 62px Soz,serif'; g.fillStyle = '#fff'; const u = k.siir.map(s => satirla(g, s, w * 0.9)), n = u.flat().length; let y = Math.max(190, (H - n * 66 - (u.length - 1) * 30) / 2 + 30); u.forEach((l, i) => { g.globalAlpha = f(0.5 + i * 2.1, 1.6); if (i === u.length - 1) g.fillStyle = '#ffd9a0'; for (const s of l) { g.fillText(s, x, y); y += 66; } y += 30; }); g.globalAlpha = 1; return; }
  g.fillStyle = '#ffd9a0'; g.globalAlpha = f(0.1);
  if (k.liste) { g.font = '800 62px Afis,sans-serif'; const u = satirla(g, k.ust, w); u.forEach((s, i) => g.fillText(s, x, 218 + i * 64)); let y = 218 + u.length * 64 + 26; if (k.his) { g.globalAlpha = f(1.2, 1.2); g.font = 'italic 600 42px Soz,serif'; g.fillText(kisalt(g, k.his, w), x, y - 20); y += 58; } const ad = Math.min(100, (H - 95 - y) / k.liste.length); k.liste.forEach(([a, b], i) => { g.globalAlpha = f(0.4 + i * 0.25); g.fillStyle = '#fff'; g.font = '700 36px Metin,sans-serif'; g.fillText(kisalt(g, a, w), x, y); g.globalAlpha *= 0.82; g.font = '400 27px Metin,sans-serif'; g.fillText(kisalt(g, b, w), x, y + 38); y += ad; }); }
  else { g.font = '600 38px Metin,sans-serif'; g.fillText(kisalt(g, k.ust, w), x, 230); let b = 168, u; do { g.font = `900 ${b}px Afis,sans-serif`; u = satirla(g, k.buyuk, w); b -= 10; } while (b > 56 && (u.length > 2 || u.some(s => g.measureText(s).width > w))); b += 10; g.fillStyle = '#fff'; g.globalAlpha = f(0.35, 0.8); u.slice(0, 4).forEach((s, i) => g.fillText(kisalt(g, s, w), x, 260 + b * 0.88 + i * b * 0.98)); const y = 260 + b * 0.88 + (Math.min(4, u.length) - 1) * b * 0.98 + 74; g.globalAlpha = f(0.9); g.font = '500 36px Metin,sans-serif'; const al = satirla(g, k.alt, w); al.forEach((s, i) => g.fillText(s, x, y + i * 46)); if (k.his) { g.globalAlpha = f(1.7, 1.4); g.fillStyle = '#ffd9a0'; g.font = 'italic 600 58px Soz,serif'; satirla(g, k.his, w * 0.86).forEach((s, i) => g.fillText(s, x, y + al.length * 46 + 52 + i * 62)); } }
  g.globalAlpha = 1; };
let cikZ = 0; const cik = () => { seansYaz(); kopru.cik(); }, oyala = () => { clearTimeout(cikZ); if (oz?.kapanis) cikZ = setTimeout(cik, 120000); }; // başında kimse yoksa iki dakika sonra kendisi kapanır
function ozetAc(kapanis, genelMi) { // seans kısaysa genel kayıt açılır
  const a = Hatira.ozetle(seans, baglar(), kapanis), b = Hatira.ozetleGenel(genel, baglar()); if (!a.length) genelMi = true; const kart = genelMi ? b : a;
  if (!kart.length) return kapanis ? cik() : uyar(T('Henüz bir kayıt yok. Bir dakika dinleyince burada olacak.'));
  oz = { kart, i: 0, kapanis }; $('#ozTur').hidden = !a.length || !b.length; $('#ozTur').textContent = genelMi ? T('Bu seans') : T('Genel özet'); $('#ozTur').onclick = () => ozetAc(kapanis, !genelMi); $('#ozVazgec').hidden = !kapanis; $('#ozet').hidden = false; ozGoster(); oyala(); (kapanis ? $('#ozKapat') : $('#ozIleri')).focus(); }
kopru.kapaniyor(() => { if (izliyor) izle(false); for (const d of document.querySelectorAll('dialog[open]')) if (!olcuyor) d.close(); $('#uyari').hidden = true; ozetAc(true); });
function ozGoster() { const k = oz.kart[oz.i], v = VENUES.find(x => x.id === k.sahne && Sahne.var(x)) || VENUES.find(x => x.id === 'vapur'); ozSahne.yakin = 0.5; ozSahne.ad(' '); /* tabelalar boş kalsın, yazının arkasında saat görünmesin */ ozSahne.ac(v); ozSahne.ustT = 0; $('#ozGeri').disabled = !oz.i; $('#ozIleri').disabled = oz.i === oz.kart.length - 1; $('#ozetCv').setAttribute('aria-label', [k.ust, k.buyuk, k.alt, k.his, ...(k.siir || []), ...(k.liste || []).map(q => q.join(', '))].filter(Boolean).join('. ')); }
const ozGit = n => { if (!oz) return; oyala(); const i = oz.i + n; if (i < 0 || i >= oz.kart.length) return; oz.i = i; ozGoster(); }, ozBirak = () => { const k = oz?.kapanis; oz = null; clearTimeout(cikZ); if (k) kopru.vazgec(); $('#ozet').hidden = true; ozSahne.kapat(); $('#ozetAc').focus(); };
$('#ozetAc').onclick = () => ozetAc(false); $('#ozIleri').onclick = $('#ozetCv').onclick = () => ozGit(1); $('#ozGeri').onclick = () => ozGit(-1); $('#ozKapat').onclick = () => oz?.kapanis ? cik() : ozBirak(); $('#ozVazgec').onclick = ozBirak;
$('#ozKaydet').onclick = () => { ozSahne.ustT = 30; setTimeout(() => $('#ozetCv').toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${c('mekan-ozet', 'mekan-recap')}-${new Date().toLocaleDateString('sv')}-${(oz?.i || 0) + 1}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }), 150); };
document.addEventListener('keydown', e => { if (!oz) return; if (e.key === 'Escape') ozBirak(); else if (e.key === 'ArrowRight') ozGit(1); else if (e.key === 'ArrowLeft') ozGit(-1); });
// Beklenmedik anlar: ilki 1-2,5 dakikada, sonra 3-7 dakikada bir. Ortam sıfırsa ve uyku kuruluyken olmaz.
let olayZ, olayS, olayda = false;
function olayKur(ilk) { clearTimeout(olayZ); if (OLAY[V.id]) olayZ = setTimeout(() => { if ((acik || izliyor) && D.ortam > 0 && !uyku) olayTetik(); olayKur(); }, (ilk ? 60 + 90 * Math.random() : 180 + 240 * Math.random()) * 1000); }
function olayTetik() { const o = OLAY[V.id]; if (!o || olayda) return; olayda = true; clearTimeout(olayS); olayS = setTimeout(() => { olayda = false; }, o.sn * 1000 + 500); const y = V, bas = () => { sahne.olayBas(o.ad, o.sn); const m = Sozler.OLAY_SOZ[o.ad]; if (m && Sozler.SOZ[y.id]) { setTimeout(() => { if (V === y && sahne.olay?.ad === o.ad) sozAraya([m]); }, Math.min(9500, o.sn * 450)); } }; if (acik && D.ortam > 0) motor.olay(V.id, bas); else bas(); }
// Sözler: overthink yerlerinde planın altında bir cümle durur, izlerken arada bir belirir ve gider. Hepsi görülmeden aynısı gelmez.
let sozZ; const sozTorba = {};
function sozCek() { const l = Sozler.SOZ[V.id]; if (!l || D.sozler === false) return ''; const h = new Date().getHours(); if (h >= 1 && h < 5 && Math.random() < 0.15) return Sozler.GEC[Math.floor(Math.random() * Sozler.GEC.length)];
  if (Math.random() < 0.22) { const a = Sozler.TUR[Tur.bul(calan, seans.sarki[calan]?.ses)]?.ara; if (a?.length && calan) return a[Math.floor(Math.random() * a.length)]; } // çalan şarkının türüne göre
  let t = sozTorba[V.id]; if (!t?.length) { const son = sozTorba['_' + V.id]; t = sozTorba[V.id] = l.filter(x => x !== son).sort(() => Math.random() - 0.5); } return sozTorba['_' + V.id] = t.pop(); }
// Erva'nın adı yıldızın içinden çıkar
let ervaS; const ervaSus = () => { clearTimeout(ervaS); $('#ervaSoz').classList.add('yok'); };
// Yalnızca yıldıza basınca açılır, 8 saniye sonra söner
function ervaSoyle() { const y = sahne.yildiz(), k = $('#ervaSoz'); if (!y || !izliyor) return false; const g = k.offsetWidth / 2 + 16; k.style.left = Math.min(innerWidth - g, Math.max(g, y[0])) + 'px'; k.style.top = y[1] + 'px'; k.style.setProperty('--dx', y[0] - parseFloat(k.style.left) + 'px'); void k.offsetWidth; k.classList.remove('yok'); clearTimeout(ervaS); ervaS = setTimeout(ervaSus, 8000); sozOnce = Sozler.ERVA; if (sozBos) { sozBekle(4000); } return true; }
// Tek sıra: söz gelir, okunacak kadar durur, ayarlanan ara kadar boş kalır, sonraki gelir. Her üçüncüsü satır satır açılır.
// Araya giren (tren, yıldız) sıradakinin yerine geçer, ekrandakini yarıda kesmez.
const ARA = () => (D.sozAra ?? 10) * 1000, KAT = () => (D.sozSure ?? 100) / 100;
let sozNo = 0, sozOnce = null, sozBos = true; const sozSus = () => $('#izleSoz').classList.add('yok');
const sozKapali = () => !izliyor || $('#izle').hidden || (D.sozler === false && !hikaye); let hikaye = false; if (D.anneanne === undefined) { D.anneanne = kayit.mekan ? Date.now() : 0; sakla(); } // anneanne: hikâyesi en son ne zaman kendiliğinden geldi
const anneanneVakti = () => V.id === 'bosev' && Date.now() - (D.anneanne || 0) > 7 * 864e5;
function sozBekle(ms) { clearTimeout(sozZ); sozBos = true; if (!sozKapali() && (sozOnce || Sozler.SOZ[V.id])) sozZ = setTimeout(sozSonraki, ms); }
function sozSonraki() {
  if (sahne.uyku > 0.3) return sozBekle(10000); let l = sozOnce; sozOnce = null;
  if (!l) { sozNo++; l = (anneanneVakti() ? Sozler.UZUN.bosev[0] : sozNo % 3 === 0 && diziCek(true)) || [sozCek()]; }
  if (l[0]) sozSatir(l, 0); else sozBekle(ARA()); }
function sozSatir(l, i) {
  if (sozKapali()) return sozSus(); sozBos = false; const k = $('#izleSoz'), son = i === l.length - 1; k.textContent = l[i]; k.classList.remove('yok'); if (l === Sozler.UZUN.bosev[0]) { if (!i) { D.anneanne = Date.now(); sakla(); } sahne.resimAc(i); }
  sozZ = setTimeout(() => { sozSus(); if (son) { hikaye = false; setTimeout(() => sahne.resimBirak(), 2500); } if (son) sozBekle(1800 + (sozOnce ? 700 : ARA())); else sozZ = setTimeout(() => sozSatir(l, i + 1), 2000); }, 1800 + (2400 + l[i].length * 65 + (son && l.length > 1 ? 1500 : 0)) * KAT()); }
function sozAraya(l) { if (sozKapali()) return; sozOnce = l; if (sozBos) sozBekle(300); }
function hikayeAnlat() { const l = diziCek(); if (!l) return; clearTimeout(sozZ); sozSus(); sozOnce = null; hikaye = true; sozBos = false; sahne.resimBirak(); sozZ = setTimeout(() => sozSatir(l, 0), 1500); }
$('#izleHikaye').onclick = e => { e.stopPropagation(); e.currentTarget.blur(); hikayeAnlat(); };
// Söyleyemediğin: yazılan cümle bir süre durur, harfleri göğe dağılır. Hiçbir yere kaydedilmez.
let soyZ; const soyKapat = () => { $('#soyle').hidden = true; $('#soyleM').value = ''; };
function soyBitir() { clearTimeout(soyZ); soyKapat(); $('#soylenen').replaceChildren(); $('#soylenen').className = ''; }
$('#izleSoyle').onclick = e => { e.stopPropagation(); soyBitir(); clearTimeout(sozZ); sozSus(); hikaye = sozBos = false; sozOnce = null; sahne.resimBirak(); $('#soyle').hidden = false; $('#soyleM').focus(); };
$('#soyle').onclick = e => e.stopPropagation(); $('#soyleM').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); soyKapat(); sozBekle(3000); } };
$('#soyle').onsubmit = e => { e.preventDefault(); const m = $('#soyleM').value.trim(); soyKapat(); $('#soyleM').blur(); if (!m) return sozBekle(3000); const k = $('#soylenen');
  k.replaceChildren(...m.split(/\s+/).flatMap((w, i) => { const s = document.createElement('span'); s.append(...[...w].map(h => { const q = document.createElement('i'); q.textContent = h; q.style.cssText = `--x:${Math.round(Math.random() * 260 - 90)}px;--y:${Math.round(-180 - Math.random() * 320)}px;--r:${Math.round(Math.random() * 80 - 40)}deg;--g:${(Math.random() * 2.6).toFixed(2)}s`; return q; })); return i ? [' ', s] : [s]; })); void k.offsetWidth; k.className = 'var';
  soyZ = setTimeout(() => { k.className = 'var git'; soyZ = setTimeout(() => { soyBitir(); if (!izliyor) return; hikaye = true; sozSatir([Sozler.SOYLENDI[Math.floor(Math.random() * Sozler.SOYLENDI.length)]], 0); }, 6800); }, 3200 + m.length * 45); };
function sozKur() { clearTimeout(sozZ); sozSus(); hikaye = false; soyBitir(); sahne.resimBirak(); $('#izleHikaye').hidden = $('#izleSoyle').hidden = !Sozler.UZUN[V?.id]; sozNo = 0; sozOnce = null; sozBekle(4000); } // yer değişince ya da izle açılınca baştan
function diziCek(kendi) { const l = Sozler.UZUN[V.id]; if (!l) return null; const a = '~' + V.id; let i = ((sozTorba[a] ?? (V.id === 'bosev' ? 0 : Math.floor(Math.random() * l.length) - 1)) + 1) % l.length; if (kendi && V.id === 'bosev' && !i) i = 1; sozTorba[a] = i; return l[i]; } // kendi: düğmeyle değil kendiliğinden; anneanneninki sırayla değil, vakti gelince
let sozP; function sozPlan() { clearInterval(sozP); const k = $('#soz'); k.classList.remove('yok'); k.textContent = tur ? '' : sozCek(); // planda da yarım dakikada bir değişir
  if (k.textContent) sozP = setInterval(() => { if (izliyor || oz || document.hidden || document.querySelector('dialog[open]')) return; k.classList.add('yok'); setTimeout(() => { k.textContent = tur ? '' : sozCek(); k.classList.remove('yok'); }, 1300); }, 1300 + 8000 * KAT() + ARA()); }
function olayBitir() { clearTimeout(olayS); olayda = false; motor.olayDur(); sahne.olay = null; }

// Uyku: son bölümde müzik uzaklaşır, sahnenin ışıkları tek tek söner, sonunda çalan şarkı duraklatılır
let uyku = null; const UYKU = [15, 30, 45, 60];
$('#uykuAc').onclick = () => { if (uyku?.bitti) return uykuBirak(); const i = uyku ? UYKU.indexOf(uyku.dk) + 1 : 0; if (i >= UYKU.length) return uykuBirak(); clearInterval(uyku?.z); uyku = { dk: UYKU[i], son: Date.now() + UYKU[i] * 60000, z: setInterval(uykuAdim, 1000) }; kopru.ekran(false); uykuAdim(); };
function uykuBirak() { clearInterval(uyku?.z); uyku = null; motor.uyku(0); sahne.uyku = 0; $('#uykuAc').textContent = T('Uyku'); $('#uykuAc').classList.remove('acik'); if (izliyor) kopru.ekran(true); }
function uykuAdim() {
  const k = uyku.son - Date.now(), b = Math.min(12, uyku.dk / 2) * 60000, u = Math.min(1, Math.max(0, 1 - k / b)); motor.uyku(u); sahne.uyku = u;
  $('#uykuAc').classList.add('acik'); $('#uykuAc').textContent = c(`Uyku ${Math.max(0, Math.ceil(k / 60000))} dk`, `Sleep ${Math.max(0, Math.ceil(k / 60000))} min`); if (k > 0) return;
  clearInterval(uyku.z); uyku.bitti = Date.now(); $('#uykuAc').textContent = T('Uyku bitti'); kopru.duraklat(); if (tur) turDur();
}
function uykuDinle(tepe) { // sustuysa yakalamayı bırak; susmadıysa Mekân müziği kısık tutar ki bir anda bağırmasın
  if (!uyku?.bitti || uyku.tamam) return; if (tepe > 1e-4) uyku.sessiz = 0; else uyku.sessiz ||= Date.now();
  if (uyku.sessiz && Date.now() - uyku.sessiz > 5000) { uyku.tamam = true; durdur(); } else if (Date.now() - uyku.bitti > 25000 && !uyku.dedi) { uyku.dedi = true; uyar(T('Uyku bitti ama müzik hâlâ çalıyor. Mekân onu susturuyor.'), T('Sesi aç'), uykuBirak); } }
let gorunum = null, ruh = null, tur = null;
const ana = v => v.gizli ? VENUES.find(x => x.id === v.es) : v; // listede görünen karşılığı
function sec(id) {
  clearInterval(gez); olayBitir();
  V = VENUES.find(v => v.id === id) || VENUES[0]; D.mekan = V.id; sakla();
  const g = V.grup || 'k', gor = gorunum || g, lg = gor === 'r' ? g : gor; for (const b of $('#grup').children) b.setAttribute('aria-pressed', b.dataset.g === gor);
  $('#liste').hidden = gor === 'r'; $('#ruhlar').hidden = gor !== 'r';
  for (const b of $('#ruhlar').children) { const s = b.dataset.id === ruh?.id; b.setAttribute('aria-checked', s); b.tabIndex = s || !ruh ? 0 : -1; }
  $('#yeni').hidden = gor !== 'b'; $('#liste').classList.toggle('kisa', gor === 'b'); $('#ortamK').hidden = !V.ortam && !OLAY[V.id];
  for (const b of $('#liste').children) { b.hidden = b.dataset.g !== lg; const s = b.dataset.id === ana(V).id; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; }
  const k = document.documentElement.style; k.setProperty('--bg', V.renk.bg); k.setProperty('--ink', V.renk.ink); k.setProperty('--isik', V.renk.isik); kopru.renk(V.renk);
  const p = D.yer[V.id] || V.pos; plan.ayar(V, p); motor.mekan(V, p); bilgi(); bagGoster(); sahneGoster(); olayKur(true); sozPlan(); sozKur(); ervaSus();
}
function yerDugmesi(v) { const b = document.createElement('button'); b.textContent = v.ad; b.dataset.id = v.id; b.dataset.g = v.grup || 'k'; b.type = 'button'; b.setAttribute('role', 'radio'); b.onclick = () => { turDur(); ruh = null; sec(v.id); }; $('#liste').append(b); }
for (const v of VENUES) if (!v.gizli) yerDugmesi(v);
$('#liste').onkeydown = e => { const y = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!y) return; e.preventDefault(); const l = VENUES.filter(v => v.grup === V.grup && !v.gizli), n = l.length; turDur(); sec(l[(l.indexOf(ana(V)) + y + n) % n].id); $('#liste [aria-checked=true]').focus(); };
for (const b of $('#grup').children) b.onclick = () => { const g = b.dataset.g; if (g === 'r' || (g === 'b' && !VENUES.some(v => v.benim))) { gorunum = g; return sec(V.id); } const onceki = gorunum; gorunum = null; if (onceki && (V.grup || 'k') === g) return sec(V.id); turDur(); ruh = null; if ((V.grup || 'k') !== g) { D['son' + (V.grup || 'k')] = V.id; sec((VENUES.find(v => v.id === D['son' + g]) || VENUES.find(v => (v.grup || 'k') === g)).id); } };
// Kapıdan yürüyerek gir ya da çık
$('#kapi').onclick = () => {
  if (V.es) { motor.gecisSesi(V.gecSes); return sec(V.es); }
  clearInterval(gez); const li = MekanIR.listener(V, motor.pos), dis = li.y >= V.duvar, yol = [[V.kapi, V.duvar + (dis ? 1.2 : -1.2)], [V.kapi, V.duvar + (dis ? -1.2 : 1.2)], dis ? [V.W / 2, 7] : [V.kapi, V.duvar + 5]]; let { x, y } = li;
  gez = setInterval(() => { const [a, b] = yol[0], d = Math.hypot(a - x, b - y), m = Math.min(d, 0.16); if (d < 0.05) { yol.shift(); if (!yol.length) clearInterval(gez); return; }
    x += (a - x) / d * m; y += (b - y) / d * m; tasi([(x - li.m) / (V.W - 2 * li.m), (y - li.y0) / (V.L - li.m - li.y0)]); }, 50);
};
plan.tasi = p => { clearInterval(gez); if (tur) tur.yol = null; tasi(MekanIR.yuru(V, motor.pos, p)); };
const tasi = p => { D.yer[V.id] = p; plan.ayar(V, p); bilgi(); motor.mekan(V, p); sakla(); };

for (const k of ['yanki', 'bas', 'ses', 'ortam']) { const i = $('#' + k), y = () => { D[k] = +i.value; motor[k] = D[k] / 100; if (k === 'ortam') sahne.ortam = D.ortam / 100; i.style.setProperty('--d', (i.value / i.max * 100) + '%'); i.parentElement.querySelector('output').textContent = c(`%${i.value}`, `${i.value}%`); motor.uygula(); }; i.value = D[k]; i.oninput = () => { y(); sakla(); }; y(); }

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
  const d = tur.t.durak[i]; if (!d) { const ad = tur.t.ad; turDur(); uyar(c(`${ad} bitti. İstediğin kadar burada kal.`, `${ad} is over. Stay here as long as you like.`)); return; }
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
$('#alkis').onclick = async () => { await motor.kur(); try { await uyandir(); } catch (e) { return uyar(c('Alkış çalınamadı: ', 'Couldn’t play the clap: ') + e.message); } if (!motor.aktif) await new Promise(r => { motor.hazir = r; }); motor.alkis(); plan.vurus(0.8); };

const cihazlar = async () => (await navigator.mediaDevices.enumerateDevices()).filter(d => d.deviceId !== 'communications');
const kabloGirisi = l => l.find(d => d.kind === 'audioinput' && /cable output/i.test(d.label) && d.deviceId !== 'default');
const dugme = () => { motor.calisiyor = acik; motor.uygula(); calanAyar(); $('#ac').textContent = acik ? T('Durdur') : T('Başlat'); $('#ac').setAttribute('aria-pressed', acik); $('#ac').disabled = false; };

const uyandir = () => Promise.race([motor.ctx.resume(), new Promise((_, r) => setTimeout(() => r(new Error(T('ses çıkışı yanıt vermiyor. Kulaklığın bağlı mı?'))), 4000))]);
async function baslat() {
  $('#ac').disabled = true; uyar(null); sessizlik = 0; if (uyku?.bitti) uykuBirak();
  try {
    await motor.kur(); await uyandir();
    if (WIN && D.kablo) {
      const l = await cihazlar(), g = kabloGirisi(l), c = l.find(d => d.kind === 'audiooutput' && d.deviceId === D.kulaklik);
      if (g && c) { motor.mod = 'tam'; motor.gecikme = 0; await motor.kablo(g.deviceId, c.deviceId); acik = true; motor.mekan(V, motor.pos); bilgi(); cikisImza = await imza(); return; }
      D.kablo = false; sakla(); uyar(T('Sanal kablo veya kulaklık bulunamadı, katman moduna dönüldü.'), T('Tam mod ayarları'), () => ayarAc());
    }
    await motor.kabloKapat(); motor.mod = MAC ? 'tam' : 'katman';
    motor.sifirla(MAC ? 0.03 : 0.045); motor.mekan(V, motor.pos); bilgi();
    motor.kilit = true; motor.uygula();
    const s = await kopru.baslat(); if (s.iptal) return;
    if (s.tamam && await motor.geriBeslemeVarMi()) { await kopru.durdur(); acik = false; uyar(T('Mekân kendi sesini yakalıyor, ötmesin diye durduruldu. Sanal ses aygıtı kullanan başka bir uygulama varsa kapatıp tekrar başlat.')); return; }
    motor.kilit = false; motor.uygula(); cikisImza = await imza();
    acik = !!s.tamam; if (s.hata) uyar(s.hata, MAC ? T('İzinleri aç') : T('Tamam'), () => MAC && kopru.ac('izin'));
  } catch (e) { acik = false; await kopru.durdur(); uyar(c('Ses başlatılamadı: ', 'Couldn’t start the audio: ') + e.message); }
  finally { motor.kilit = false; dugme(); }
}
async function durdur() { acik = false; turDur(); olayBitir(); await kopru.durdur(); await motor.kabloKapat(); motor.kaynak?.port.postMessage({ sifirla: true, hedef: 0.035 }); uyar(null); dugme(); }
$('#ac').onclick = () => acik ? durdur() : baslat();

kopru.pcm(d => { if (motor.kaynak) motor.ver(d); });
kopru.hata(m => { if (acik) { durdur(); uyar(c('Yakalama durdu: ', 'Capture stopped: ') + m, T('Yeniden başlat'), baslat); } });
// Yalnızca varsayılan çıkış gerçekten değiştiyse yeniden başlat (yakalamanın kendisi de aygıt olayı üretebilir)
let cikisImza = '';
const imza = async () => (await cihazlar()).filter(d => d.kind === 'audiooutput' && d.deviceId === 'default').map(d => d.label + d.groupId).join();
const yenile = () => { if (acik && !yenile.t) yenile.t = setTimeout(() => { yenile.t = 0; if (!acik) return;
  const n = Date.now(); yenile.z = (yenile.z || []).filter(x => n - x < 60000); yenile.z.push(n);
  if (yenile.z.length > 3) { yenile.z = []; durdur().then(() => uyar(T('Ses aygıtı sürekli değişiyor, Mekân kendini durdurdu. Kulaklığın sabitlenince tekrar başlat.'))); return; }
  kopru.gunluk('yeniden baslatiliyor'); baslat(); }, 700); };
// Bilgisayar yetişemiyorsa kendini durdur: kilitlemektense susmak iyidir
let yuk = [];
function yetisiyorMu(b) { const n = Date.now(); if (yetisiyorMu.b !== undefined && b > yetisiyorMu.b) yuk.push(n); yetisiyorMu.b = b; yuk = yuk.filter(x => n - x < 10000);
  if (yuk.length > 25) { yuk = []; kopru.gunluk('yetisemedi, durduruldu'); durdur().then(() => uyar(T('Bilgisayar sese yetişemiyor, Mekân kendini durdurdu. Ağır programları kapatıp tekrar başlat.'))); } }
kopru.koru(m => { durdur().then(() => uyar(T(m))); });
kopru.yeniden(yenile); navigator.mediaDevices.addEventListener('devicechange', async () => { if (acik && await imza() !== cikisImza) yenile(); });
motor.olcum = m => {
  if (!acik) return; yetisiyorMu(m.bosalma); uykuDinle(m.tepe); if (m.tepe > 1e-4) sonSes = Date.now(); vur.ort += (m.tepe - vur.ort) * 0.08; if (m.tepe > vur.ort * 1.3 && Date.now() - vur.son > 190) { vur.son = Date.now(); vur.n++; } ozSahne.vurus(m.tepe);
  if (motor.an) { const x = new Float32Array(1024); motor.an.getFloatTimeDomainData(x); m.tepe = Math.max(...x.map(Math.abs)); }
  plan.vurus(m.tepe); sahne.vurus(m.tepe);
  if (m.tepe > 1e-5) { if (sessizlik > 1) uyar(null); sessizlik = -1e9; } else sessizlik += 12 * 128 / motor.ctx.sampleRate;
  if (MAC && sessizlik > 8) { sessizlik = -1e9; uyar(T('Hiç ses gelmiyor. Bir şey çalıyorsa Mekan\'a sistem sesi kaydı izni ver, sonra uygulamayı yeniden aç.'), T('İzinleri aç'), () => kopru.ac('izin')); }
};

// AirPods takibi (isteğe bağlı, yalnızca Mac): baş dönüşü sesi döndürür, yürüdükçe mekânda ilerletir
const izci = new Izci(); let takipte = false, sonHareket = 0, takipT;
async function takipAyar(a) {
  clearInterval(takipT); const k = await kopru.takip(a); takipte = a && k === 0; motor.takip = takipte; izci.sifirla();
  $('#takip').setAttribute('aria-pressed', takipte); $('#ortala').hidden = !takipte; motor.yon(0); plan.bak(0); motor.mekan(V, motor.pos);
  if (a && k) uyar(k === 2 ? T('Hareket izni kapalı. Mekan\'a "Hareket ve Fitness" izni ver, sonra tekrar dene.') : T('Bu kulaklık veya macOS sürümü hareket verisi vermiyor. Mekân takipsiz çalışmaya devam ediyor.'), k === 2 ? T('İzinleri aç') : T('Tamam'), () => k === 2 && kopru.ac('hareket'));
  if (takipte) { sonHareket = Date.now(); let dedi = false; takipT = setInterval(() => { if (!dedi && Date.now() - sonHareket > 6000) { dedi = true; uyar(T('AirPods\'tan hareket verisi gelmiyor. Kulağında ve bu Mac\'e bağlı olduğundan emin ol.')); } }, 1000); }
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
kopru.guncel.durum().then(d => { surumNo = d.surum; if (!yeniS) surumYaz(`${c('Sürüm', 'Version')} ${d.surum}`);
  if (d.yeni) guncelVar(d.yeni); if (d.kuruldu) uyar(c(`Mekân ${d.kuruldu} sürümüne güncellendi.`, `Mekân was updated to ${d.kuruldu}.`)); if (d.basarisiz) uyar(c(`${d.basarisiz} güncellemesi kurulamadı. İndirme sayfasından elle kurabilirsin.`, `The ${d.basarisiz} update couldn’t be installed. You can install it from the download page.`), T('İndirme sayfasını aç'), () => kopru.ac('indir')); });
const guncelVar = g => { const ilk = !yeniS; yeniS = g; surumYaz(c(`${g.surum} sürümüne güncelle`, `Update to ${g.surum}`), true); if (ilk) uyar(c(`Mekân ${g.surum} çıktı. ${g.not}`, `Mekân ${g.surum} is out.`), T('Güncelle'), guncelle); }; kopru.guncel.var(guncelVar);
kopru.guncel.ilerleme(y => surumYaz(y < 100 ? c(`İndiriliyor %${y}`, `Downloading ${y}%`) : T('Kuruluyor, birazdan yeniden açılacak'), true));
async function guncelle() { surum.disabled = true; surumYaz(c('İndiriliyor %0', 'Downloading 0%'), true); const s = await kopru.guncel.kur();
  if (s.hata) { surum.disabled = false; surumYaz(c(`${yeniS.surum} sürümüne güncelle`, `Update to ${yeniS.surum}`), true); uyar(`${c('Güncellenemedi', 'Couldn’t update')}: ${T(s.hata)}.`, T('İndirme sayfasını aç'), () => kopru.ac('indir')); } }
surum.onclick = async () => { if (yeniS) return guncelle(); surum.disabled = true; surumYaz(T('Denetleniyor')); const s = await kopru.guncel.bak(); surum.disabled = false; if (s.yeni) return;
  surumYaz(s.hata ? T('Denetlenemedi') : T('En yeni sürüm sende')); if (s.hata) uyar(`${c('Güncelleme denetlenemedi', 'Couldn’t check for updates')}: ${T(s.hata)}.`); setTimeout(() => { if (!yeniS) surumYaz(`${c('Sürüm', 'Version')} ${surumNo}`); }, 3000); };

async function ayarAc() {
  const l = await cihazlar(), g = kabloGirisi(l), s = $('#cihaz'); s.replaceChildren(...l.filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && !/cable/i.test(d.label)).map(d => new Option(d.label || T('Çıkış'), d.deviceId))); if (D.kulaklik) s.value = D.kulaklik;
  $('#kabloDurum').textContent = g ? T('VB-CABLE bulundu.') : T('VB-CABLE henüz kurulu değil.'); $('#kabloAc').disabled = !D.kablo && !g; $('#kabloAc').textContent = D.kablo ? T('Katman moduna dön') : T('Tam moda geç');
  if (!$('#kablo').open) $('#kablo').showModal();
}
$('#ayar').hidden = !WIN; $('#ayar').onclick = ayarAc;
$('#kabloAc').onclick = async () => { D.kablo = !D.kablo; D.kulaklik = $('#cihaz').value; sakla(); $('#kablo').close(); if (acik) await durdur(); if (!D.kablo) uyar(T('Windows ses çıkışını yeniden kulaklığına al.'), T('Ses ayarlarını aç'), () => kopru.ac('ses')); else baslat(); };
document.querySelectorAll('[data-ac]').forEach(b => { b.onclick = () => kopru.ac(b.dataset.ac); });
// Kendi yerlerin: ölçülen yankılar bu bilgisayarda, tarayıcı veritabanında durur
const depo = new Promise((r, x) => { const q = indexedDB.open('mekan', 1); q.onupgradeneeded = () => q.result.createObjectStore('yer', { keyPath: 'id' }); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error); });
const depoIs = async (tur, is) => { const t = (await depo).transaction('yer', tur), q = is(t.objectStore('yer')); return new Promise((r, x) => { t.oncomplete = () => r(q.result); t.onerror = t.onabort = () => x(t.error); }); };
const yerSoz = () => { const n = VENUES.filter(v => v.benim).length; $('#yeniSoz').textContent = n ? '' : T('Odanın, okulun amfisinin, bir merdivenin yankısını kaydet. Müziğin orada çalsın.'); };
Dil.sayfa(document); kopru.dil(Dil.en); try { if (sessionStorage.ayarlar) { delete sessionStorage.ayarlar; setTimeout(ayarlarAc, 300); } } catch {}
const ilkMekan = D.mekan; sec(D.mekan); yerSoz();
depoIs('readonly', s => s.getAll()).then(l => { for (const k of l) { const v = Olcum.yer(k.ad, k, k.id); VENUES.push(v); yerDugmesi(v); } yerSoz(); sec(V.id === VENUES[0].id && VENUES.some(v => v.id === ilkMekan) ? ilkMekan : V.id); }).catch(e => kopru.gunluk('yerler okunamadi: ' + e?.message));
$('#silYer').onclick = async () => { const v = V, b = $('#silYer'); if (b.dataset.id !== v.id) { b.dataset.id = v.id; b.textContent = T('Silinsin mi? Geri gelmez'); setTimeout(() => { b.dataset.id = ''; b.textContent = T('Bu yeri sil'); }, 4000); return; }
  await depoIs('readwrite', s => s.delete(v.id)); VENUES.splice(VENUES.indexOf(v), 1); $(`#liste [data-id="${v.id}"]`).remove(); delete D.yer[v.id]; for (const k in B) if (B[k].m === v.id) delete B[k]; bagSakla(); b.dataset.id = ''; b.textContent = T('Bu yeri sil'); yerSoz(); const n = VENUES.find(x => x.benim); if (!n) gorunum = 'b'; sec((n || VENUES[0]).id); };
let olcuyor = false; const olcSoz = (m, y) => { $('#olcDurum').textContent = m; $('#olcYol').hidden = y === undefined; if (y !== undefined) $('#olcYol').value = y; };
const KULAK = /airpods|buds|headphone|headset|hands-free|kulakl|bluetooth/i, DAHILI = /built-in|macbook|dahili|internal|realtek|array|dizi/i, TUM = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
$('#yeniYer').onclick = async () => {
  if (acik) await durdur(); olcSoz(''); $('#olcAd').value = ''; $('#olcHazir').hidden = false; $('#olcBasla').disabled = true; $('#olc').showModal();
  try { if (!await kopru.mikrofon()) throw Object.assign(new Error(), { name: 'NotAllowedError' }); (await navigator.mediaDevices.getUserMedia({ audio: TUM })).getTracks().forEach(t => t.stop()); }
  catch (e) { if (e.name === 'NotAllowedError') { $('#olc').close(); return uyar(T('Mikrofon izni kapalı. Yankıyı ölçmek için gerekiyor.'), T('İzinleri aç'), () => kopru.ac('mikrofon')); } return olcSoz(T('Mikrofon bulunamadı. Bir mikrofon bağlayıp yeniden aç.')); }
  const l = await cihazlar(), doldur = (s, tur) => { const c = l.filter(d => d.kind === tur && d.deviceId !== 'default' && !/cable/i.test(d.label)); s.replaceChildren(...c.map(d => new Option(d.label || T('Aygıt'), d.deviceId))); s.value = (c.find(d => DAHILI.test(d.label) && !KULAK.test(d.label)) || c.find(d => !KULAK.test(d.label)) || c[0])?.deviceId ?? ''; };
  doldur($('#olcCikis'), 'audiooutput'); doldur($('#olcGiris'), 'audioinput'); $('#olcBasla').disabled = false; $('#olcAd').focus();
};
$('#olc').oncancel = e => { if (olcuyor) e.preventDefault(); };
$('#olcBasla').onclick = async () => {
  if (olcuyor) return; const ad = $('#olcAd').value.trim(); if (!ad) { olcSoz(T('Önce bir ad yaz.')); return $('#olcAd').focus(); }
  if (KULAK.test($('#olcCikis').selectedOptions[0]?.label || '') && !$('#olcBasla').dataset.emin) { $('#olcBasla').dataset.emin = 1; return olcSoz(T('Seçtiğin hoparlör kulaklığa benziyor, oda yankılanmaz. Yine de istiyorsan bir daha bas.')); }
  delete $('#olcBasla').dataset.emin; olcuyor = true; $('#olcHazir').hidden = true; $('#olcBasla').disabled = $('#olcKapat').disabled = true; let akis;
  try {
    await motor.kur(); const c = motor.ctx; if ($('#olcCikis').value) await c.setSinkId($('#olcCikis').value); await uyandir();
    akis = await navigator.mediaDevices.getUserMedia({ audio: { ...TUM, deviceId: $('#olcGiris').value ? { exact: $('#olcGiris').value } : undefined, channelCount: 1 } });
    olcSoz(T('Dinliyor, sessiz dur.'), 0); const k = c.createMediaStreamSource(akis), s = await Olcum.olc(c, k, y => { $('#olcYol').value = y; if (y > 0.99) olcSoz(T('Yankı hesaplanıyor.'), 1); }); k.disconnect();
    if (s.hata) throw new Error(s.hata);
    const kay = { id: 'benim-' + Date.now(), ad, ir: s.ir, sr: s.sr, rt: s.rt, oran: s.oran }; await depoIs('readwrite', d => d.put(kay)); const v = Olcum.yer(ad, kay, kay.id); VENUES.push(v); yerDugmesi(v); yerSoz(); gorunum = null; ruh = null; $('#olc').close(); sec(v.id);
    uyar(c(`${ad} kaydedildi. Yankısı ${tr((s.rt[1] + s.rt[2]) / 2, 1)} saniyede sönüyor. Kulaklığını tak, Başlat'a bas.`, `${ad} saved. Its echo fades in ${tr((s.rt[1] + s.rt[2]) / 2, 1)} seconds. Put on your headphones and press Start.`));
  } catch (e) { olcSoz(T(e.message) || T('Kayıt olmadı, tekrar dene.')); $('#olcHazir').hidden = false; }
  finally { akis?.getTracks().forEach(t => t.stop()); try { await motor.ctx?.setSinkId(''); } catch {} olcuyor = false; $('#olcBasla').disabled = $('#olcKapat').disabled = false; }
};
