const G = require('../src/guncelle'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process'), assert = require('assert');
(async () => {
  assert(G.yeniMi('v1.10.0', '1.9.9')); assert(!G.yeniMi('v1.4.0', '1.4.0')); assert(!G.yeniMi('1.3.9', '1.4.0'));
  const veri = crypto.randomBytes(300000), ozet = crypto.createHash('sha256').update(veri).digest('hex');
  const cevap = (d, tag = 'v9.0.0') => async u => u.includes('api.github') ? new Response(JSON.stringify({ tag_name: tag, body: '## Yeni\n- taverna', assets: [{ name: 'Mekan-Mac.zip', state: 'uploaded', digest: 'sha256:' + d, size: veri.length, browser_download_url: 'https://github.com/yagizcumen/mekan/releases/download/v9.0.0/Mekan-Mac.zip' }] })) : new Response(veri);
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'gn')), k = path.join(T, 'i');
  const g = await G.bak(cevap(ozet), '1.4.0', 'darwin'); assert.equal(g.surum, '9.0.0'); assert.equal(await G.bak(cevap(ozet, 'v1.4.0'), '1.4.0', 'darwin'), null); assert.equal(await G.bak(cevap(ozet), '1.4.0', 'win32'), null);
  let son = 0; assert(fs.readFileSync(await G.indir(cevap(ozet), g, k, y => { son = y; })).equals(veri)); assert.equal(son, 1);
  await assert.rejects(G.indir(cevap(ozet), { ...g, ozet: '0'.repeat(64) }, k), /bozuk/);
  if (process.platform !== 'win32') { // paket değiştirme betiği: başarı ve geri alma
    const bin = path.join(T, 'bin'); fs.mkdirSync(bin); fs.writeFileSync(path.join(bin, 'open'), `#!/bin/sh\necho "$1" > ${T}/acilan`, { mode: 0o755 });
    const e = path.join(T, 'Mekan.app'), y = path.join(T, 'yeni.app'), yaz = (d, m) => { fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'v'), m); }, kos = () => spawnSync('/bin/bash', ['-c', G.DEGISTIR, 'm', '99999999', y, e], { env: { PATH: bin + ':' + process.env.PATH } });
    yaz(e, 'eski'); yaz(y, 'yeni'); kos(); assert.equal(fs.readFileSync(e + '/v', 'utf8'), 'yeni'); assert(!fs.existsSync(e + '.eski')); assert(fs.existsSync(T + '/acilan'));
    kos(); assert.equal(fs.readFileSync(e + '/v', 'utf8'), 'yeni', 'yeni paket yoksa eskisi geri gelmeli');
  }
  assert.throws(() => G.macHazirla('/x/a.zip', '/private/var/folders/a/AppTranslocation/b/d/Mekan.app/Contents/MacOS/Mekan'), /Uygulamalar/);
  console.log('güncelleme testleri tamam');
})().catch(e => { console.error(e); process.exit(1); });
