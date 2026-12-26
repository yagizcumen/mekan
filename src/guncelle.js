// Uygulama içi güncelleme: GitHub'daki son sürüme bakar, indirir, özetini doğrular, kurar, yeniden açar.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn, execFileSync } = require('child_process');
const DEPO = 'yagizcumen/mekan', SAYFA = `https://github.com/${DEPO}/releases/latest`;
const DOSYA = { darwin: 'Mekan-Mac.zip', win32: 'Mekan-Windows-Kurulum.exe' };

function yeniMi(a, b) { // a, b'den yeni mi
  const p = s => String(s).replace(/^v/, '').split('.').map(x => parseInt(x, 10) || 0), x = p(a), y = p(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

async function bak(getir, surum, platform) {
  const r = await getir(`https://api.github.com/repos/${DEPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Mekan' } });
  if (r.status === 404) return null; // henüz yayın yok
  if (!r.ok) throw new Error(r.status === 403 || r.status === 429 ? 'GitHub şu an çok istek aldı, biraz sonra tekrar dene' : 'GitHub yanıtı ' + r.status);
  const j = await r.json(); if (!yeniMi(j.tag_name, surum)) return null;
  const a = (j.assets || []).find(x => x.name === DOSYA[platform] && x.state === 'uploaded');
  if (!a || !/^sha256:[0-9a-f]{64}$/.test(a.digest || '') || !a.browser_download_url.startsWith(`https://github.com/${DEPO}/releases/download/`)) return null;
  return { surum: j.tag_name.replace(/^v/, ''), not: String(j.body || '').split('\n').map(s => s.replace(/^[#*\-\s]+/, '').trim()).find(Boolean) || '', url: a.browser_download_url, boyut: a.size, ozet: a.digest.slice(7), dosya: a.name };
}

async function indir(getir, g, klasor, ilerle = () => {}) {
  fs.rmSync(klasor, { recursive: true, force: true }); fs.mkdirSync(klasor, { recursive: true });
  const hedef = path.join(klasor, g.dosya), r = await getir(g.url); if (!r.ok) throw new Error('İndirme yanıtı ' + r.status);
  const h = crypto.createHash('sha256'), f = await fs.promises.open(hedef, 'w'); let n = 0;
  try { for await (const p of r.body) { const b = Buffer.from(p); h.update(b); await f.writeFile(b); n += b.length; ilerle(Math.min(1, n / g.boyut)); } } finally { await f.close(); }
  if (h.digest('hex') !== g.ozet) { fs.rmSync(hedef, { force: true }); throw new Error('İndirilen dosya bozuk çıktı'); }
  return hedef;
}

// Mac: uygulama kapanınca paketi değiştir; başarısız olursa eskisini geri koy
const DEGISTIR = `for i in $(seq 1 150); do kill -0 "$1" 2>/dev/null || break; sleep 0.2; done
kill -0 "$1" 2>/dev/null && exit 1
rm -rf "$3.eski"
if mv "$3" "$3.eski"; then
  if mv "$2" "$3"; then rm -rf "$3.eski"; else rm -rf "$3"; mv "$3.eski" "$3"; fi
fi
open "$3"`;
function macHazirla(zip, exe, calistir = execFileSync) {
  const app = exe.slice(0, exe.indexOf('.app/') + 4);
  if (app.includes('/AppTranslocation/')) throw new Error('Mekan.app\'i önce Uygulamalar klasörüne taşı, sonra oradan açıp güncelle');
  fs.accessSync(path.dirname(app), fs.constants.W_OK);
  const k = path.join(path.dirname(zip), 'yeni'); fs.mkdirSync(k);
  calistir('/usr/bin/ditto', ['-xk', zip, k]); const yeni = path.join(k, 'Mekan.app');
  calistir('/usr/bin/codesign', ['--verify', '--deep', '--strict', '-R=identifier "com.yagizcumen.mekan"', yeni]);
  return { app, yeni };
}
const kopuk = (c, a) => spawn(c, a, { detached: true, stdio: 'ignore' }).unref();
function kur(dosya, platform, exe, pid) {
  if (platform === 'win32') return kopuk(dosya, ['/S', '/GUNCELLEME']);
  const { app, yeni } = macHazirla(dosya, exe); kopuk('/bin/bash', ['-c', DEGISTIR, 'mekan', String(pid), yeni, app]);
}
module.exports = { bak, indir, kur, yeniMi, macHazirla, DEGISTIR, SAYFA };
