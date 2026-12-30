const { Notification, app, BrowserWindow, ipcMain, protocol, net, session, shell, powerSaveBlocker, powerMonitor, Menu } = require('electron');
const path = require('path'), os = require('os'), { pathToFileURL } = require('url');
const MAC = process.platform === 'darwin', WIN = process.platform === 'win32';
let ing = false; const c = (t, e) => ing ? e : t; // arayüzün dili
let win, rec = null, bekci = null, sonVeri = 0, istek = 0, uyku = null;

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{ scheme: 'mekan', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

// Windows'ta çizimi ekran kartına bırakma: sürücü kaynaklı kilitlenme ihtimalini tamamen eler
if (WIN) app.disableHardwareAcceleration();
// Ses hesabı Windows'un geri kalanını asla aç bırakmasın: gerçek zamanlı öncelik yerine normal yüksek öncelik
if (WIN) app.commandLine.appendSwitch('disable-features', 'AudioWorkletThreadRealtimePriority');
// Küçük olay günlüğü: donma olursa öncesinde ne olduğu görülebilsin. Ses kaydedilmez.
const fs = require('fs'), GUN = () => path.join(app.getPath('userData'), 'gunluk.txt');
function gunluk(m) { try { if (fs.existsSync(GUN()) && fs.statSync(GUN()).size > 200000) fs.renameSync(GUN(), GUN() + '.eski'); fs.appendFileSync(GUN(), `${new Date().toISOString()} ${m}\n`); } catch {} }
let tasma = 0;
function nobetci() { // 5 sn'de bir işlemci ve bellek denetimi
  const x = app.getAppMetrics(), mb = Math.round(x.reduce((a, p) => a + p.memory.workingSetSize, 0) / 1024), cpu = Math.round(x.reduce((a, p) => a + p.cpu.percentCPUUsage, 0));
  if (rec || mb > 900) gunluk(`cpu %${cpu} ram ${mb} MB bos ram ${Math.round(os.freemem() / 1048576)} MB`);
  tasma = mb > 1800 || cpu > 60 ? tasma + 1 : 0;
  if (tasma >= 3) { tasma = 0; gunluk('nobetci durdurdu'); durdur(); gonder('koru', 'Mekân bilgisayarı fazla yordu ve kendini durdurdu. Uygulamayı kapatıp yeniden aç.'); }
}

const gonder = (k, v) => { if (win && !win.isDestroyed()) win.webContents.send(k, v); };

function destek() {
  const [a, b, c] = os.release().split('.').map(Number);
  if (MAC && (a < 23 || (a === 23 && b < 2))) return c('Mekân için macOS 14.2 veya üstü gerekiyor. Sistem Ayarları > Genel > Yazılım Güncelleme bölümünden güncelle.', 'Mekân needs macOS 14.2 or later. Update it in System Settings > General > Software Update.');
  if (WIN && (a < 10 || c < 19041)) return c('Mekân için Windows 10 sürüm 2004 veya üstü gerekiyor. Ayarlar > Windows Update bölümünden güncelle.', 'Mekân needs Windows 10 version 2004 or later. Update it in Settings > Windows Update.');
  return null;
}

async function durdur() {
  istek++; clearInterval(bekci); bekci = null;
  const r = rec; rec = null;
  if (r) { r.removeAllListeners('data'); try { await r.stop(); } catch {} }
  if (uyku !== null) { powerSaveBlocker.stop(uyku); uyku = null; }
}

async function baslat() {
  await durdur();
  const no = istek, sorun = destek();
  if (sorun) return { hata: sorun };
  if (!MAC && !WIN) return { hata: c('Sistem sesini yakalama yalnızca macOS ve Windows sürümünde var.', 'Capturing system audio only works on macOS and Windows.') };
  const { SystemAudioRecorder } = await import('native-audio-node');
  let son;
  for (let i = 0; i < 8; i++) {
    if (no !== istek) return { iptal: true };
    // Kendi çıkışımızı yakalamanın dışında tut: yoksa yankı kendini besler.
    // Mac'te sesi ayrı bir yardımcı süreç çalar, Windows'ta ana süreç kimliği tüm alt süreçleri kapsar.
    const pid = MAC ? app.getAppMetrics().find(m => /audio/i.test(m.serviceName || '') || /audio service/i.test(m.name || ''))?.pid : process.pid;
    if (pid) try {
      const r = new SystemAudioRecorder({ chunkDurationMs: 10, stereo: true, mute: MAC, emitSilence: false, excludeProcesses: [pid] });
      let bicim = null;
      r.on('metadata', m => { bicim = m; });
      r.on('error', e => gonder('yakalama-hata', e.message));
      r.on('data', ({ data }) => {
        sonVeri = Date.now(); bicim ||= r.getMetadata(); if (!bicim) return;
        gonder('pcm', { b: data, hiz: bicim.sampleRate, kanal: bicim.channelsPerFrame, f: bicim.isFloat });
      });
      await r.start();
      if (no !== istek) { try { await r.stop(); } catch {} return { iptal: true }; }
      gunluk('yakalama basladi'); rec = r; sonVeri = Date.now(); uyku = powerSaveBlocker.start('prevent-app-suspension');
      // Mac sürekli veri yollar; kesildiyse çıkış cihazı değişmiştir
      if (MAC) bekci = setInterval(() => { if (Date.now() - sonVeri > 2500) { clearInterval(bekci); gonder('yeniden'); } }, 1000);
      return { tamam: true };
    } catch (e) { son = e; }
    await new Promise(r => setTimeout(r, 300));
  }
  return { hata: `${c('Sistem sesi yakalanamadı.', 'Couldn’t capture system audio.')} ${ing ? (MAC ? 'Allow Mekan in System Settings > Privacy & Security > Screen & System Audio Recording, then start again.' : 'Check that your output device is connected and start again.') : MAC ? 'Sistem Ayarları > Gizlilik ve Güvenlik > Ekran ve Sistem Sesi Kaydı bölümünde Mekan\'a izin ver, sonra tekrar başlat.' : 'Çıkış cihazının bağlı olduğunu kontrol edip tekrar başlat.'}${son ? ` (${son.message})` : ''}` };
}

// AirPods baş ve adım takibi: yalnızca kullanıcı açarsa yüklenir. 0 tamam, 1 desteklenmiyor, 2 izin yok
let ap = null, apT = null;
function takip(ac) {
  clearInterval(apT); apT = null;
  try {
    if (!ac) { ap?.durdur(); return 0; }
    if (!MAC) return 1;
    ap ||= require('../native/airpods.node');
    const k = ap.baslat(); if (k) return k;
    apT = setInterval(() => { const d = ap.oku(); if (d) gonder('hareket', d); }, 10);
    return 0;
  } catch (e) { console.error(e); return 1; }
}

// Güncelleme: açılışta ve 4 saatte bir bakar; indirme ve kurma yalnızca kullanıcı isterse
const calan = require('./calan'), G = require('./guncelle'), getir = (u, o) => net.fetch(u, o);
let yeni = null, haber = '', kuruluyor = false;
const ISARET = () => path.join(app.getPath('userData'), 'guncelleme.json');
async function guncelBak(elle) {
  if (kuruluyor) return {};
  try {
    yeni = await G.bak(getir, app.getVersion(), process.platform);
    if (yeni) { gonder('guncel', yeni);
      if (haber !== yeni.surum) { haber = yeni.surum; if (Notification.isSupported()) { const b = new Notification({ title: c(`Mekân ${yeni.surum} çıktı`, `Mekân ${yeni.surum} is out`), body: ing ? 'Click to update.' : yeni.not || 'Güncellemek için tıkla.' }); b.on('click', () => { win?.show(); win?.focus(); }); b.show(); } } }
    return { yeni };
  } catch (e) { gunluk('guncelleme denetimi: ' + e.message); return elle ? { hata: e.message } : {}; }
}
async function guncelKur() {
  if (!yeni || kuruluyor) return {}; kuruluyor = true;
  try {
    let son = -1; const d = await G.indir(getir, yeni, path.join(app.getPath('userData'), 'guncelleme'), o => { const y = Math.floor(o * 100); if (y !== son) { son = y; gonder('guncel-ilerleme', y); } });
    fs.writeFileSync(ISARET(), JSON.stringify({ surum: yeni.surum })); gunluk('guncelleme kuruluyor ' + yeni.surum);
    cikabilir = true; await durdur(); takip(false); G.kur(d, process.platform, app.getPath('exe'), process.pid);
    if (MAC) app.quit(); // Windows'ta kurulum programı uygulamayı kendisi kapatıp açar
    else setTimeout(() => app.quit(), 1500);
    return { tamam: true };
  } catch (e) { kuruluyor = cikabilir = false; fs.rmSync(ISARET(), { force: true }); gunluk('guncelleme: ' + e.message); return { hata: e.message }; }
}
function guncelSonuc() { // önceki güncelleme gerçekten kuruldu mu
  try { const { surum } = JSON.parse(fs.readFileSync(ISARET())); fs.rmSync(ISARET(), { force: true }); fs.rmSync(path.join(app.getPath('userData'), 'guncelleme'), { recursive: true, force: true });
    return G.yeniMi(surum, app.getVersion()) ? { basarisiz: surum } : { kuruldu: surum }; } catch { return {}; }
}
function winBildirim() { // Windows bildirim göstermek için Başlat kısayolunda kimlik ister
  app.setAppUserModelId('com.yagizcumen.mekan');
  const k = path.join(app.getPath('appData'), 'Microsoft\\Windows\\Start Menu\\Programs\\Mekan.lnk');
  try { if (app.isPackaged && fs.existsSync(k)) shell.writeShortcutLink(k, 'update', { target: process.execPath, appUserModelId: 'com.yagizcumen.mekan' }); } catch {}
}

// Kapatırken önce seansın özeti gösterilir. İkinci kez kapatmak, güncelleme ve bilgisayarın kapanması hiç bekletmez.
let ozetli = false, cikabilir = false;
function once(e) { if (cikabilir || !ozetli || !win || win.isDestroyed() || win.webContents.isCrashed()) return false; e.preventDefault(); cikabilir = true; if (win.isMinimized()) win.restore(); win.show(); gonder('kapaniyor'); return true; }

function pencere() {
  win = new BrowserWindow({
    width: 1080, height: 720, minWidth: 860, minHeight: 600, backgroundColor: '#3c0f4c', title: 'Mekân', show: false,
    titleBarStyle: 'hidden', trafficLightPosition: { x: 18, y: 18 },
    ...(MAC ? {} : { titleBarOverlay: { color: '#3c0f4c', symbolColor: '#fdeefa', height: 40 } }),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, contextIsolation: true, sandbox: true }
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.on('render-process-gone', () => { ozetli = cikabilir = false; durdur(); win.reload(); }); // susturulmuş halde kalma
  win.on('close', once); win.on('closed', () => { win = null; }); for (const o of ['query-session-end', 'session-end']) win.on(o, () => { cikabilir = true; });
  win.loadURL('mekan://app/index.html');
}

app.whenReady().then(() => {
  protocol.handle('mekan', req => {
    const f = path.normalize(path.join(__dirname, decodeURIComponent(new URL(req.url).pathname)));
    return f.startsWith(__dirname + path.sep) ? net.fetch(pathToFileURL(f).toString()) : new Response('', { status: 404 });
  });
  session.defaultSession.setPermissionRequestHandler((_, p, cb) => cb(['media', 'speaker-selection', 'fullscreen'].includes(p)));
  session.defaultSession.setPermissionCheckHandler((_, p) => ['media', 'speaker-selection', 'fullscreen'].includes(p));
  Menu.setApplicationMenu(MAC ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'windowMenu' }]) : null);
  ipcMain.handle('baslat', baslat);
  if (WIN) winBildirim();
  ipcMain.handle('durdur', durdur);
  ipcMain.handle('guncel', async () => ({ surum: app.getVersion(), yeni, ...guncelSonuc() })); ipcMain.handle('guncel-bak', () => guncelBak(true)); ipcMain.handle('guncel-kur', guncelKur);
  setTimeout(guncelBak, 6000); setInterval(guncelBak, 4 * 3600e3);
  calan.kur(s => gonder('sarki', s), gunluk); ipcMain.handle('calan', (_, a, sor) => calan.izle(!!a, !!sor)); ipcMain.handle('duraklat', () => calan.duraklat());
  let ekran = null; ipcMain.handle('ekran', (_, a) => { if (ekran !== null) { powerSaveBlocker.stop(ekran); ekran = null; } if (a) ekran = powerSaveBlocker.start('prevent-display-sleep'); }); // izlerken ekran kararmasın
  ipcMain.handle('mikrofon', () => MAC ? require('electron').systemPreferences.askForMediaAccess('microphone') : true);
  ipcMain.handle('takip', (_, a) => takip(a));
  ipcMain.handle('renk', (_, c) => { if (!win) return; win.setBackgroundColor(c.bg); if (!MAC) try { win.setTitleBarOverlay({ color: c.bg, symbolColor: c.ink, height: 40 }); } catch {} });
  const LINK = { github: 'https://github.com/yagizcumen', linkedin: 'https://www.linkedin.com/in/yagizcumen', indir: G.SAYFA, hareket: 'x-apple.systempreferences:com.apple.preference.security?Privacy_Motion', izin: 'x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture', ses: 'ms-settings:sound', mikrofon: MAC ? 'x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone' : 'ms-settings:privacy-microphone', kablo: 'https://vb-audio.com/Cable/' };
  ipcMain.handle('ac', (_, k) => LINK[k] && shell.openExternal(LINK[k]));
  ipcMain.on('dil', (_, a) => { ing = a; }); ipcMain.on('yenile', () => { ozetli = cikabilir = false; win?.reload(); });
  ipcMain.on('ozetli', (_, a) => { ozetli = a; }); ipcMain.on('cik', () => { cikabilir = true; app.quit(); }); ipcMain.on('vazgec', () => { cikabilir = false; });
  powerMonitor.on('shutdown', () => { cikabilir = true; app.quit(); });
  powerMonitor.on('resume', () => rec && gonder('yeniden'));
  ipcMain.on('gunluk', (_, m) => gunluk(m)); gunluk(`acildi ${app.getVersion()} ${process.platform} ${os.release()} ${os.cpus().length}x ${os.cpus()[0]?.model} ram ${Math.round(os.totalmem() / 1048576)} MB`); setInterval(nobetci, 5000);
  pencere();
  app.on('activate', () => { if (!win) pencere(); });
});
app.on('window-all-closed', () => app.quit());
app.on('before-quit', e => { if (once(e)) return; calan.izle(false); durdur(); takip(false); });
