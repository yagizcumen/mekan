// Çalan şarkının adı. Yalnızca Mekân çalışırken ya da izlerken okunur, bu bilgisayardan çıkmaz.
// Mac: Spotify ve Müzik'in kendi yayınladığı bildirimler, ilk şarkı için bir kez doğrudan soru (macOS izin ister).
// Windows: sistemin medya denetimleri (kilit ekranında görünen bilgi), küçük bir PowerShell süreciyle.
const { spawn, execFile } = require('child_process');
let ver = () => {}, gunluk = () => {}, son = '', acik = false, ps = null, soruldu = false;
const birlestir = (ad, kim) => { ad = String(ad || '').replace(/\s+/g, ' ').trim().slice(0, 160); kim = String(kim || '').replace(/\s+/g, ' ').trim().slice(0, 100); return ad && kim ? `${kim} · ${ad}` : ad; };
const yaz = s => { son = s; if (acik) ver(s); };
const JXA = `(() => { for (const id of ['com.spotify.client', 'com.apple.Music']) { try { const a = Application(id); if (!a.running() || a.playerState() !== 'playing') continue; return JSON.stringify([a.currentTrack.name(), a.currentTrack.artist()]); } catch (e) {} } return '[]'; })()`;
const PS_BAS = `
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$T = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType=WindowsRuntime]
$P = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties, Windows.Media.Control, ContentType=WindowsRuntime]
$A = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' } | Select-Object -First 1
function Bekle($o, $t) { $k = $A.MakeGenericMethod($t).Invoke($null, @($o)); if ($k.Wait(3000)) { $k.Result } }
$yonetici = Bekle ($T::RequestAsync()) $T
`, PS = PS_BAS + `
$eski = $null
while ($true) {
  $j = '[]'
  try {
    $s = $yonetici.GetSessions() | Where-Object { $_.GetPlaybackInfo().PlaybackStatus -eq 'Playing' } | Select-Object -First 1
    if ($s) { $bilgi = Bekle ($s.TryGetMediaPropertiesAsync()) $P; if ($bilgi) { $j = ConvertTo-Json -Compress @([string]$bilgi.Title, [string]$bilgi.Artist) } }
  } catch {}
  if ($j -ne $eski) { $eski = $j; [Console]::Out.WriteLine($j); [Console]::Out.Flush() }
  Start-Sleep -Milliseconds 2500
}`;
const coz = s => { try { const [a, k] = JSON.parse(s); return birlestir(a, k); } catch { return null; } };
function kur(f, g) {
  ver = f; gunluk = g || gunluk; if (process.platform !== 'darwin') return;
  const { systemPreferences } = require('electron');
  for (const k of ['com.spotify.client.PlaybackStateChanged', 'com.apple.Music.playerInfo']) try {
    systemPreferences.subscribeNotification(k, (_, b) => { if (!b) return; if (b['Player State'] === 'Playing') yaz(birlestir(b.Name, b.Artist)); else yaz(''); });
  } catch (e) { gunluk('sarki bildirimi: ' + e.message); }
}
function izle(a, sor) { // sor: Mac'te izin penceresi çıkarabilecek doğrudan soruya yalnızca kullanıcı bir şey istediğinde izin ver
  acik = a; if (!a) { ps?.kill(); ps = null; if (process.platform === 'win32') son = ''; return; }
  ver(son);
  if (sor && process.platform === 'darwin' && !son && !soruldu) { soruldu = true; execFile('/usr/bin/osascript', ['-l', 'JavaScript', '-e', JXA], { timeout: 60000 }, (h, o) => { if (h) return gunluk('sarki sorusu: ' + h.message.slice(0, 200)); const s = coz(o); if (s && !son) yaz(s); if (!s) soruldu = false; }); }
  if (process.platform === 'win32' && !ps) {
    const p = ps = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(PS, 'utf16le').toString('base64')], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }); let b = '';
    p.stdout.setEncoding('utf8').on('data', d => { b += d; const l = b.split('\n'); b = l.pop(); for (const x of l) { const s = coz(x); if (s !== null) yaz(s); } });
    p.on('error', e => gunluk('sarki sureci: ' + e.message)); p.on('exit', () => { if (ps === p) ps = null; });
  }
}
// Uyku sonunda çalanı duraklatır. Başaramazsa Mekân müziği kendi susturmaya devam eder.
const DUR_JXA = `(() => { for (const id of ['com.spotify.client', 'com.apple.Music']) { try { const a = Application(id); if (a.running() && a.playerState() === 'playing') a.pause(); } catch (e) {} } })()`;
const DUR_PS = PS_BAS + `$yonetici.GetSessions() | Where-Object { $_.GetPlaybackInfo().PlaybackStatus -eq 'Playing' } | ForEach-Object { [void](Bekle ($_.TryPauseAsync()) ([bool])) }`;
const duraklat = () => new Promise(r => { const k = h => { if (h) gunluk('duraklatma: ' + h.message.slice(0, 200)); r(!h); };
  if (process.platform === 'darwin') execFile('/usr/bin/osascript', ['-l', 'JavaScript', '-e', DUR_JXA], { timeout: 20000 }, k);
  else if (process.platform === 'win32') execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(DUR_PS, 'utf16le').toString('base64')], { timeout: 20000, windowsHide: true }, k); else r(false); });
module.exports = { duraklat, kur, izle, birlestir, coz, PS, JXA };
