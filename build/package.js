// npm run paket  → dist/ altına Mac (Apple Silicon) zip'i ve Windows kurulumu üretir.
// Kaldırma programı ve Windows kurulumu için makensis gerekir (Mac: brew install makensis).
const fs = require('fs'), path = require('path'), { execFileSync: x, spawnSync } = require('child_process');
const K = path.join(__dirname, '..'), D = path.join(K, 'dist'), var_ = c => !spawnSync(process.platform === 'win32' ? 'where' : 'which', [c]).status;
const YEREL = { darwin: ['darwin-arm64', '0.3.1'], win32: ['win32-x64', '0.3.3'] };
// Sabit imza koşulu: güncellemeden sonra Mac'in ses izni yeniden istenmesin (ikili: designated => identifier "...")
function kosul(ad) { const n = Buffer.from(ad), d = Buffer.alloc(Math.ceil(n.length / 4) * 4); n.copy(d); const b = Buffer.alloc(20); [0xfade0c00, 20 + d.length, 1, 2, n.length].forEach((v, i) => b.writeUInt32BE(v, i * 4)); return Buffer.concat([b, d]); }
(async () => {
  const { packager } = await import('@electron/packager');
  fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D);
  const pj = JSON.parse(fs.readFileSync(path.join(K, 'package.json')));
  for (const [platform, arch] of [['darwin', 'arm64'], ['win32', 'x64']]) {
    const S = path.join(D, 'hazirlik-' + platform), nm = path.join(S, 'node_modules');
    fs.cpSync(path.join(K, 'src'), path.join(S, 'src'), { recursive: true });
    fs.cpSync(path.join(K, 'node_modules/native-audio-node'), path.join(nm, 'native-audio-node'), { recursive: true });
    const [ad, sur] = YEREL[platform], h = path.join(nm, '@native-audio-node', ad); fs.mkdirSync(h, { recursive: true });
    const tgz = x('npm', ['pack', `@native-audio-node/${ad}@${sur}`, '--silent', '--pack-destination', D], { cwd: K, shell: process.platform === 'win32' }).toString().trim().split('\n').pop();
    x('tar', ['xzf', path.join(D, tgz), '-C', h, '--strip-components=1']); fs.rmSync(path.join(D, tgz));
    if (platform === 'darwin') { fs.mkdirSync(path.join(S, 'native')); fs.copyFileSync(path.join(K, 'native/airpods.node'), path.join(S, 'native/airpods.node')); }
    const { devDependencies, scripts, ...temiz } = pj; fs.writeFileSync(path.join(S, 'package.json'), JSON.stringify(temiz));
    const [out] = await packager({ dir: S, out: D, name: 'Mekan', platform, arch, electronVersion: pj.devDependencies.electron, overwrite: true, prune: false,
      asar: { unpack: '**/*.node' }, icon: path.join(__dirname, 'icon'), appBundleId: 'com.yagizcumen.mekan', appCategoryType: 'public.app-category.music',
      extendInfo: { NSMicrophoneUsageDescription: 'Mekân, kendi yerinin yankısını ölçerken 11 saniye mikrofonu dinler. Kayıt bilgisayarından çıkmaz.', NSAppleEventsUsageDescription: 'Mekân, izleme sahnesinde çalan şarkının adını göstermek için Spotify ya da Müzik\'e ne çaldığını sorar.', NSAudioCaptureUsageDescription: 'Mekân, çalan müziğe seçtiğin mekânın akustiğini eklemek için sistem sesini dinler. Hiçbir şey kaydedilmez.', NSMotionUsageDescription: 'AirPods takibini açarsan başını çevirdiğinde ve yürüdüğünde ses de seninle hareket eder.', LSMinimumSystemVersion: '14.2' },
      win32metadata: { CompanyName: 'Yağız Çümen', FileDescription: 'Mekan', ProductName: 'Mekan' } });
    fs.rmSync(S, { recursive: true });
    for (const f of fs.readdirSync(platform === 'darwin' ? path.join(out, 'Mekan.app/Contents/Resources') : path.join(out, 'locales')))
      if (platform === 'win32' && !/^(tr|en-US)\.pak$/.test(f)) fs.rmSync(path.join(out, 'locales', f));
    if (platform === 'darwin') {
      const app = path.join(out, 'Mekan.app');
      if (var_('codesign')) { x('codesign', ['--force', '--deep', '-s', '-', app], { stdio: 'inherit' }); x('codesign', ['--force', '-s', '-', '-r=designated => identifier "com.yagizcumen.mekan"', app], { stdio: 'inherit' }); }
      else if (var_('rcodesign')) { const q = path.join(D, 'kosul.bin'); fs.writeFileSync(q, kosul('com.yagizcumen.mekan')); x('rcodesign', ['sign', '--code-requirements-file', q, app], { stdio: 'ignore' }); fs.rmSync(q); }
      else console.warn('UYARI: imza aracı yok, paket Apple Silicon Mac\'te açılmaz.');
      x('zip', ['-qry9', path.join(D, 'Mekan-Mac.zip'), 'Mekan.app'], { cwd: out });
    } else if (var_('makensis')) x('makensis', ['-V2', `-DSRC=${out}`, `-DSURUM=${pj.version}`, `-DOUT=${path.join(D, 'Mekan-Windows-Kurulum.exe')}`, path.join(__dirname, 'installer.nsi')], { stdio: 'inherit' });
    else console.warn('makensis yok: Windows klasörü hazır, kurulum dosyası üretilmedi.');
  }
  for (const f of fs.readdirSync(D)) if (/\.(zip|exe)$/.test(f)) console.log(f, (fs.statSync(path.join(D, f)).size / 1e6).toFixed(0) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
