// İzleme sahneleri: her yer elle çizilir, dosya ya da video yok. Yükseklik hep 900 birim, genişlik ekrana göre değişir.
// Değişmeyen kısımlar bir kez çizilip saklanır (sabit), hareketliler her karede. Işıklar gerçekten çalan sesin şiddetiyle oynar (e).
(function (root) {
  const H = 900, T2 = Math.PI * 2;
  let g, W = 1440, t = 0, e = 0, S = null; // g: tuval, e: müziğin anlık gücü (0-1), S: etkin Sahne
  const kar = (a, b, k) => a + (b - a) * k, sinir = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const tohum = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const dik = (y0, y1, ...c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; };
  const kutu = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const yuv = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); };
  const cok = (p, c) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); };
  const top = (x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, T2); g.fillStyle = c; g.fill(); };
  const elips = (x, y, a, b, c, d = 0) => { g.beginPath(); g.ellipse(x, y, a, b, d, 0, T2); g.fillStyle = c; g.fill(); };
  const cizgi = (p, c, w = 3) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  // Parıltı: her renk için bir kez üretilen küçük görsel, sonra büyütülür (her karede geçiş hesaplamaktan ucuz)
  const par = {}, isik = (x, y, r, renk, a) => {
    let k = par[renk]; if (!k) { k = par[renk] = document.createElement('canvas'); k.width = k.height = 128; const c = k.getContext('2d'), q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${renk},1)`); q.addColorStop(0.35, `rgba(${renk},.38)`); q.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }
    const o = g.globalAlpha; g.globalAlpha = o * sinir(a); g.drawImage(k, x - r, y - r, 2 * r, 2 * r); g.globalAlpha = o; };
  const sabit = f => { // değişmeyen katman
    if (!S.kat) { const k = S.kat = document.createElement('canvas'), o = g; k.width = S.cv.width; k.height = S.cv.height; g = k.getContext('2d'); g.scale(S.olcek, S.olcek); f(); g = o; }
    g.drawImage(S.kat, 0, 0, W, H); };
  const saat = () => new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  // Şarkı adı: sığmıyorsa kayar. Ad bilinmiyorsa saati gösterir.
  function yazi(x, y, w, h, renk, boy = h * 0.6, font = '600') {
    const s = S.sarki || saat(); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.font = `${font} ${boy}px Metin,sans-serif`; g.textBaseline = 'middle'; g.fillStyle = renk;
    const m = g.measureText(s).width, orta = y + h / 2 + boy * 0.04;
    if (m <= w - 12) { g.textAlign = 'center'; g.fillText(s, x + w / 2, orta); }
    else { const tur = m + 90, k = Math.max(0, S.sarkiT - 2.5) * 46 % tur; g.textAlign = 'left'; g.fillText(s, x + 10 - k, orta); g.fillText(s, x + 10 - k + tur, orta); }
    g.restore(); }
  const pano = (x, y, w, h, bg, fg, r = 6) => { isik(x + w / 2, y + h / 2, w * 0.62, fg.p, 0.16 + 0.12 * e); yuv(x - 7, y - 7, w + 14, h + 14, r + 4, bg[0]); yuv(x, y, w, h, r, bg[1]); yazi(x, y, w, h, fg.c); };
  function radyo(x, y, w, c) { // taşınabilir radyo: hoparlörü müzikle atar
    const h = w * 0.52; elips(x + w / 2, y + h, w * 0.6, w * 0.05, 'rgba(0,0,0,.35)'); cizgi([[x + w * 0.86, y], [x + w * 1.08, y - w * 0.52]], c.kol, 3); top(x + w * 1.08, y - w * 0.52, 4, c.kol);
    g.lineWidth = 7; g.strokeStyle = c.kol; g.beginPath(); g.roundRect(x + w * 0.2, y - w * 0.09, w * 0.5, w * 0.16, 9); g.stroke();
    yuv(x, y, w, h, 14, c.govde); yuv(x, y + h * 0.86, w, h * 0.14, [0, 0, 14, 14], 'rgba(0,0,0,.22)');
    for (const k of [0.19, 0.81]) { top(x + w * k, y + h * 0.62, w * 0.135, c.ic); top(x + w * k, y + h * 0.62, w * (0.095 + 0.018 * e), c.govde); top(x + w * k, y + h * 0.62, w * (0.045 + 0.012 * e), c.ic); }
    yuv(x + w * 0.06, y + h * 0.09, w * 0.88, h * 0.23, 5, c.ekran); yazi(x + w * 0.07, y + h * 0.09, w * 0.86, h * 0.23, c.yazi, h * 0.155); isik(x + w / 2, y + h * 0.2, w * 0.45, c.p, 0.12 + 0.14 * e);
    for (let i = 0; i < 7; i++) { const b = sinir(e * 1.25 - i * 0.12 + 0.05 * Math.sin(t * 9 + i)) > 0.05; yuv(x + w * (0.37 + i * 0.038), y + h * 0.5, w * 0.024, h * 0.24, 2, b ? c.yazi : c.ic); } }
  const yildiz = (n, y1, c) => { for (let i = 0; i < n; i++) { g.globalAlpha = 0.25 + 0.6 * tohum(i + 9); top(tohum(i) * W, tohum(i + 400) * y1, 0.8 + tohum(i + 70) * 1.8, c); } g.globalAlpha = 1; };
  const ay = (x, y, r, c, p) => { isik(x, y, r * 5, p, 0.42); top(x, y, r, c); g.globalAlpha = 0.12; top(x - r * 0.3, y - r * 0.2, r * 0.22, '#000'); top(x + r * 0.3, y + r * 0.35, r * 0.15, '#000'); g.globalAlpha = 1; };
  const yagmur = (n, x0, x1, y0, y1, c, boy = 24, egim = 5) => { g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < n; i++) { const x = kar(x0, x1, tohum(i)), y = kar(y0 - boy, y1, (tohum(i + 500) + t * (0.8 + tohum(i + 90) * 0.5)) % 1); g.moveTo(x, y); g.lineTo(x - egim, y + boy); } g.stroke(); };
  const kadran = (x, y, r, c) => { const d = new Date(), k = (a, b, w) => cizgi([[x, y], [x + Math.sin(a) * b, y - Math.cos(a) * b]], c.ink, w); top(x + 5, y + 7, r * 1.08, 'rgba(0,0,0,.25)'); top(x, y, r * 1.08, c.ink); top(x, y, r, c.yuz);
    for (let i = 0; i < 12; i++) { const a = i * T2 / 12; cizgi([[x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82], [x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9]], c.ink, i % 3 ? 2 : 4); }
    k((d.getHours() % 12 + d.getMinutes() / 60) * T2 / 12, r * 0.5, 6); k(d.getMinutes() * T2 / 60, r * 0.75, 4); const s = d.getSeconds() * T2 / 60; cizgi([[x, y], [x + Math.sin(s) * r * 0.8, y - Math.cos(s) * r * 0.8]], c.san, 2); top(x, y, 5, c.san); };

  const R = {
    araba: {
      kur() { S.d = 0; S.dam = []; },
      ciz(dt) {
        const hz = H * 0.44, vx = W * 0.52, U = Math.min(W, H * 1.7), yg = 0.2 + 0.65 * S.ortam; S.d += dt * 1.9;
        sabit(() => { kutu(0, 0, W, H, dik(0, hz, '#0a2023', '#1e5355')); cok([[0, hz], [0, hz - 90], [W * 0.16, hz - 144], [W * 0.34, hz - 45], [W * 0.6, hz - 80], [W * 0.82, hz - 153], [W, hz - 72], [W, hz]], '#113436');
          for (let i = 0; i < 46; i++) { const x = tohum(i) * W; top(x, hz - 4 - tohum(i + 50) * 46, 1.6, tohum(i + 9) > 0.8 ? '#ff9a8e' : '#a9cfc0'); } kutu(0, hz, W, H - hz, '#0c2627'); cok([[vx - 2, hz], [vx + 2, hz], [vx + U * 1.15, H], [vx - U * 1.15, H]], dik(hz, H, '#1b3c3e', '#0f2729')); });
        for (let k = 11; k >= 0; k--) { const z = ((k - S.d) % 12 + 12) % 12 + 0.28, s = 1 / z, y = hz + s * H * 0.2, z2 = z + 0.35, y2 = hz + H * 0.2 / z2; cok([[vx - U * 0.012 * s, y], [vx + U * 0.012 * s, y], [vx + U * 0.012 / z2, y2], [vx - U * 0.012 / z2, y2]], '#b9d6cc');
          for (const d of [-1, 1]) { const x = vx + d * s * U * 0.55, u = hz - s * H * 0.34, lx = x - d * U * 0.07 * s; if (Math.abs(x - vx) > W) continue; kutu(x - 1.5 * s - 0.5, u, 3 * s + 1, y - u, '#24484a'); kutu(d < 0 ? x : x - U * 0.07 * s, u, U * 0.07 * s, 2.5 * s + 1, '#24484a'); isik(lx, u + 4 * s, U * 0.15 * s + 8, '222,255,236', 0.7); top(lx, u + 3 * s, 3 * s + 1, '#f0fff6'); } }
        const ax = vx + U * 0.035 + Math.sin(t * 0.3) * U * 0.008, ay_ = hz + 32; yuv(ax - U * 0.022, ay_ - 27, U * 0.044, 31, 4, '#0a1c1d'); for (const d of [-1, 1]) { isik(ax + d * U * 0.017, ay_ - 11, U * (0.03 + 0.016 * e), '255,90,76', 0.95); kutu(ax + d * U * 0.017 - 6, ay_ - 14, 12, 7, '#ff8a7e'); }
        const tb = H * 0.8, len = H * 0.62, f = t % 2.6 / 2.6, an = (1 - Math.cos(f * T2)) / 2, aci = -Math.PI * 0.04 - an * Math.PI * 0.78, piv = [[W * 0.16, tb], [W * 0.56, tb]];
        while (S.dam.length < yg * 260) S.dam.push({ x: Math.random(), y: Math.random() * 0.8, r: 1.4 + Math.random() * 4 });
        S.dam = S.dam.filter(d => { d.y += dt * (d.r > 4.4 ? 0.05 : 0.004); if (d.y > 0.82) return false; const X = d.x * W, Y = d.y * H; if (piv.some(([a, b]) => Math.hypot(X - a, Y - b) < len && Math.abs(Math.atan2(Y - b, X - a) - aci) < 0.1)) return false; top(X, Y, d.r, 'rgba(190,226,218,.34)'); kutu(X - d.r * 0.5, Y - d.r * 0.5, d.r * 0.55, d.r * 0.55, 'rgba(240,255,250,.8)'); return true; });
        for (const [a, b] of piv) cizgi([[a, b], [a + Math.cos(aci) * len, b + Math.sin(aci) * len]], '#061314', 8);
        g.beginPath(); g.moveTo(0, H * 0.8); g.quadraticCurveTo(W * 0.25, H * 0.7, W * 0.5, H * 0.765); g.quadraticCurveTo(W * 0.8, H * 0.79, W, H * 0.775); g.lineTo(W, H); g.lineTo(0, H); g.fillStyle = dik(H * 0.72, H, '#0f2a2b', '#061415'); g.fill();
        const rw = 440, rx = W * 0.6 - rw / 2, ry = H * 0.815; yuv(rx, ry, rw, 132, 10, '#040d0e'); yuv(rx + 16, ry + 14, rw - 32, 58, 5, '#2a0d0b'); isik(rx + rw / 2, ry + 42, rw * 0.55, '255,106,92', 0.14 + 0.16 * e); yazi(rx + 20, ry + 14, rw - 40, 58, '#ff8376', 31);
        for (const k of [0.08, 0.92]) { top(rx + rw * k, ry + 102, 18, '#17393a'); top(rx + rw * k, ry + 102, 12, '#0b2224'); } g.font = '600 22px Metin,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff8376'; g.fillText(saat(), rx + rw * 0.24, ry + 104);
        for (let i = 0; i < 14; i++) yuv(rx + rw * 0.36 + i * 15, ry + 92, 10, 22, 2, e * 14 > i + 0.4 ? (i > 10 ? '#ffd3cd' : '#ff6a5c') : '#16302f');
        const wx = W * 0.2, wy = H * 1.06, q = Math.min(W * 0.2, H * 0.34); g.lineWidth = q * 0.13; g.strokeStyle = '#040d0e'; g.beginPath(); g.arc(wx, wy, q, Math.PI, 0); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#2c5a5a'; g.beginPath(); g.arc(wx, wy, q * 1.05, Math.PI * 1.1, Math.PI * 1.75); g.stroke(); yuv(wx - q * 0.9, wy - q * 0.35, q * 1.8, q * 0.2, 12, '#040d0e');
      } },
    arabadis: { // kapıları kapalı arabanın dışı
      ciz() {
        const yr = H * 0.76, cx = W * 0.47, z = e * 2.2, L = -430;
        sabit(() => { kutu(0, 0, W, yr, dik(0, yr, '#071a1d', '#1e5053')); for (let i = 0; i < 11; i++) { const x = i * W / 10 - 60, h = 230 + tohum(i + 5) * 260; kutu(x, yr - h, W / 10 + 2, h, i % 2 ? '#0e2c2f' : '#123538'); for (let j = 0; j < 15; j++) if (tohum(i * 17 + j) > 0.8) kutu(x + 26 + j % 3 * 40, yr - h + 34 + (j / 3 | 0) * 52, 16, 22, tohum(i + j) > 0.7 ? '#ff9a8e' : '#a9cfc0'); }
          kutu(0, yr - 26, W, 20, '#27575a'); kutu(0, yr - 6, W, 8, '#0a1f21'); kutu(0, yr, W, H - yr, dik(yr, H, '#16393c', '#0a1c1e')); for (let x = 60; x < W; x += 330) kutu(x, H * 0.93, 170, 9, 'rgba(185,214,204,.4)'); });
        const lx = W * 0.83; kutu(lx, H * 0.16, 11, yr - H * 0.16, '#071618'); kutu(lx - 120, H * 0.16, 131, 9, '#071618'); isik(lx - 100, H * 0.19, 420, '222,255,236', 0.6); yuv(lx - 128, H * 0.165, 56, 15, 6, '#f0fff6'); isik(lx - 100, H * 0.9, 300, '222,255,236', 0.2);
        // ıslak yolda yansımalar
        for (const [x, r, c, a] of [[cx - 440, 170, '255,90,76', 0.55], [cx + 470, 260, '255,240,205', 0.42], [cx - 20, 300, '255,140,110', 0.16 + 0.24 * e]]) isik(x, yr + 92, r, c, a);
        cok([[cx + 432, yr - 118], [cx + 1050, yr - 210], [cx + 1050, yr + 60], [cx + 432, yr - 82]], 'rgba(255,244,214,.13)'); isik(cx + 438, yr - 100, 150, '255,244,214', 0.95);
        elips(cx, yr + 26, 470, 26, 'rgba(2,10,11,.6)'); g.save(); g.translate(cx, -z);
        // kabin
        const cam = [[-212, yr - 158], [-138, yr - 262], [104, yr - 262], [206, yr - 158]];
        cok([[-240, yr - 150], [-152, yr - 280], [116, yr - 280], [238, yr - 150]], '#8f332e'); g.save(); g.beginPath(); cam.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = '#26201f'; g.fill(); g.clip(); isik(40, yr - 180, 330, '255,150,110', 0.5 + 0.4 * e); yuv(-150, yr - 226, 48, 110, 16, '#1a1213'); yuv(28, yr - 226, 48, 110, 16, '#1a1213'); yazi(-190, yr - 212, 380, 50, '#ffd0c4', 27); // buğulu camın ardındaki teyp
        for (let i = 0; i < 46; i++) { const x = -205 + tohum(i) * 405, y = yr - 262 + (tohum(i + 60) + t * 0.05 * tohum(i + 9)) % 1 * 104; top(x, y, 1.5 + tohum(i + 30) * 2.4, 'rgba(225,245,238,.5)'); } g.restore(); kutu(-24, yr - 264, 13, 110, '#8f332e');
        // gövde
        g.beginPath(); g.moveTo(L, yr - 60); g.lineTo(L + 6, yr - 138); g.quadraticCurveTo(L + 12, yr - 158, L + 40, yr - 160); g.lineTo(236, yr - 158); g.lineTo(410, yr - 134); g.quadraticCurveTo(438, yr - 128, 440, yr - 100); g.lineTo(444, yr - 40); g.quadraticCurveTo(444, yr - 26, 426, yr - 26); g.lineTo(L + 20, yr - 26); g.quadraticCurveTo(L, yr - 28, L, yr - 60); g.closePath(); g.fillStyle = dik(yr - 160, yr - 26, '#b5443c', '#6d2421'); g.fill();
        cizgi([[L + 14, yr - 150], [236, yr - 150], [408, yr - 126]], 'rgba(255,205,190,.55)', 3); kutu(L, yr - 72, 872, 11, '#1b1112'); for (const x of [-216, -18, 192]) cizgi([[x, yr - 152], [x + (x > 100 ? 8 : 0), yr - 34]], '#5b1d1b', 3); for (const x of [-66, 134]) yuv(x, yr - 132, 38, 9, 4, '#3d1413');
        yuv(L - 3, yr - 134, 25, 40, 4, '#ff7a6c'); isik(L, yr - 114, 95, '255,90,76', 0.8); yuv(418, yr - 118, 26, 34, 5, '#fff6da'); yuv(L - 12, yr - 58, 60, 24, 6, '#241617'); yuv(404, yr - 58, 52, 24, 6, '#241617'); cizgi([[-160, yr - 280], [-218, yr - 372]], '#0a1517', 3);
        g.restore(); for (const x of [cx - 278, cx + 292]) { top(x, yr - 26, 72, '#0a1719'); top(x, yr - 24, 57, '#05090a'); top(x, yr - 24, 34, '#9fb8b0'); top(x, yr - 24, 25, '#3b5552'); for (let i = 0; i < 5; i++) { const a = i * T2 / 5 + 0.3; cizgi([[x, yr - 24], [x + Math.cos(a) * 27, yr - 24 + Math.sin(a) * 27]], '#9fb8b0', 6); } }
        // egzoz buharı, tavandan sıçrayan damlalar, su halkaları, yağmur
        for (let i = 0; i < 6; i++) { const p = (t * 0.24 + i / 6) % 1; isik(cx - 456 - p * 130, yr - 30 - p * 80, 24 + p * 70, '205,225,220', 0.3 * (1 - p)); }
        const y_ = 0.35 + 0.65 * S.ortam; g.strokeStyle = 'rgba(225,245,238,.6)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 60 * y_; i++) { const p = (t * 3.4 + tohum(i)) % 1, k = Math.floor(t * 3.4 + tohum(i)), u = tohum(i * 31 + k % 97), x = cx - 150 + u * 264, y = yr - 282 - z; g.moveTo(x, y); g.lineTo(x + (tohum(i + k) - 0.5) * 24 * p, y - Math.sin(p * Math.PI) * 13); } g.stroke();
        for (let i = 0; i < 44 * y_; i++) { const q = t * 1.3 + tohum(i), p = q % 1, k = Math.floor(q) % 91, x = tohum(i * 13 + k) * W, d = tohum(i * 7 + k), y = yr + 34 + d * (H - yr - 40); g.globalAlpha = 0.5 * (1 - p); g.strokeStyle = '#cfe8e0'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, p * (16 + d * 26), p * (5 + d * 9), 0, 0, T2); g.stroke(); } g.globalAlpha = 1;
        yagmur(230 * y_ | 0, -20, W + 40, -30, H, 'rgba(205,235,228,.3)', 40, 8); yagmur(60 * y_ | 0, -20, W + 60, -80, H, 'rgba(225,245,238,.42)', 84, 17);
      } },
    yanoda: {
      kur() { S.ac_ = 0.1; },
      ciz(dt) {
        const hedef = S.yakin; S.ac_ += (hedef - S.ac_) * Math.min(1, dt * 2.5); const a = S.ac_, fl = H * 0.8, sp = W * 0.42, dw = 330, dx = sp + (W - sp - dw) / 2, dh = H * 0.62, dy = fl - dh, op = dw * 0.86 * a, v = 0.45 + 0.55 * e;
        sabit(() => { kutu(0, 0, W, H, dik(0, H, '#0b2224', '#1d4c4f')); g.save(); g.beginPath(); g.rect(0, 0, sp, H); g.clip(); yildiz(90, H * 0.5, '#e2f1e8'); g.restore(); ay(sp * 0.6, H * 0.24, 44, '#e2f1e8', '226,241,232');
          for (let i = 0; i < 9; i++) { const x = i * sp / 8 - 10, h = 90 + tohum(i + 3) * 190; kutu(x, fl - h, sp / 8 + 1, h, i % 2 ? '#0d292b' : '#103133'); for (let j = 0; j < 12; j++) if (tohum(i * 13 + j) > 0.55) kutu(x + 14 + j % 3 * 20, fl - h + 16 + (j / 3 | 0) * 30, 8, 11, '#a9cfc0'); }
          kutu(sp, 0, W - sp, H, '#153a3c'); for (let x = sp + 70; x < W; x += 70) kutu(x, 0, 2, fl, '#12343600'); kutu(sp, 0, 16, H, '#0a1f21'); kutu(0, fl, W, H - fl, '#0a1e20'); kutu(sp + 16, fl - 14, W - sp, 14, '#0f2d2f'); });
        cok([[dx, fl], [dx + op, fl], [dx + op * 1.9 + 20, H], [dx - dw * 0.35 * a - 20, H]], `rgba(255,106,92,${0.6 * v})`); isik(dx + op / 2, dy + dh * 0.5, dh * (0.5 + 0.7 * a), '255,106,92', 0.5 * v);
        kutu(dx - 14, dy - 14, dw + 28, dh + 14, '#0a1f21'); kutu(dx, dy, dw, dh, '#ff6a5c'); kutu(dx, dy, dw, dh, `rgba(110,16,34,${0.85 * (1 - e)})`);
        g.save(); g.beginPath(); g.rect(dx, dy, op, dh); g.clip(); for (let i = 0; i < 7; i++) { const x = dx + (tohum(i + 7) * dw * 1.5 + t * (8 + tohum(i) * 26)) % (dw * 1.6) - dw * 0.25, b = Math.abs(Math.sin(t * 3.6 + i)) * 9 * (0.3 + e), q = dh * 0.055; top(x, dy + dh * (0.4 + tohum(i + 4) * 0.08) - b, q, '#4d1218'); yuv(x - q * 1.5, dy + dh * 0.51 - b, q * 3, dh * 0.6, q, '#4d1218'); } g.restore();
        cok([[dx + op, dy], [dx + dw, dy], [dx + dw, fl], [dx + op, fl + 30 * a]], dik(dy, fl, '#2c6263', '#1d4648')); if (dw - op > 90) { cok([[dx + op + 34, dy + 40], [dx + dw - 26, dy + 40], [dx + dw - 26, dy + dh * 0.44], [dx + op + 34, dy + dh * 0.44]], '#255557'); cok([[dx + op + 34, dy + dh * 0.62], [dx + dw - 26, dy + dh * 0.62], [dx + dw - 26, fl - 40], [dx + op + 34, fl - 34]], '#1f4c4e'); } top(dx + op + 16, dy + dh * 0.54, 7, '#e2f1e8');
        pano(dx - 40, dy - 104, dw + 80, 58, ['#071819', '#1c0d0d'], { c: '#ff8376', p: '255,106,92' });
        kutu(0, H * 0.62, sp, 10, '#061415'); for (let x = 10; x < sp; x += 34) kutu(x, H * 0.62, 6, H * 0.4, '#061415');
      } },
    vapur: {
      ciz() {
        const hz = H * 0.46, b = Math.sin(t * 0.6) * 7, mx = W * 0.7, kb = W * 0.17;
        kutu(0, 0, W, hz + 14, dik(0, hz, '#0a2023', '#2a6567')); if (!S.gok) { S.gok = Array.from({ length: 80 }, (_, i) => [tohum(i), tohum(i + 60) * H * 0.38, 0.8 + tohum(i + 5) * 1.8]); } for (const [x, y, r] of S.gok) kutu(x * W, y, r, r, 'rgba(226,241,232,.7)');
        ay(mx, H * 0.2, 48, '#e2f1e8', '226,241,232');
        for (let i = 0; i < 30; i++) { const x = i * W / 30, h = (26 + tohum(i + 13) * 74) * (1 + 0.6 * Math.sin(i * 0.35)); kutu(x, hz - h + b, W / 30 + 1, h + 14, i % 2 ? '#0f3032' : '#133a3c'); }
        kutu(0, hz + b + 6, W, H, dik(hz, H, '#174a4c', '#08191b'));
        for (let i = 0; i < 30; i++) for (let j = 0; j < 3; j++) if (tohum(i * 5 + j) > 0.4) { const x = i * W / 30 + 9 + j * 15, h = (26 + tohum(i + 13) * 74) * (1 + 0.6 * Math.sin(i * 0.35)), c = tohum(i + j) > 0.86 ? '255,138,126' : '211,236,221'; kutu(x, hz - h * tohum(j + i * 3) * 0.8 + b - 6, 5, 5, `rgb(${c})`); kutu(x + Math.sin(t * 1.4 + i) * 3, hz + 16 + b, 5, 60 * tohum(i + j * 7), `rgba(${c},.25)`); }
        g.strokeStyle = 'rgba(226,241,232,.42)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 110; i++) { const p = tohum(i) ** 1.6, y = hz + 16 + b + p * H * 0.42, u = (14 + p * 110) * (0.6 + 0.4 * Math.sin(t * 1.3 + i)), x = i < 50 ? mx + (tohum(i + 300) - 0.5) * W * (0.05 + p * 0.3) : tohum(i + 200) * W; g.moveTo(x - u / 2, y); g.lineTo(x + u / 2, y); } g.stroke();
        for (let i = 0; i < 3; i++) { const p = (t * (0.012 + i * 0.004) + i * 0.37) % 1.3 - 0.15, x = W * p, y = H * (0.17 + i * 0.07) + Math.sin(t * 0.7 + i) * 18, k = Math.sin(t * 5 + i * 2) * 10; g.strokeStyle = '#d5e8de'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 24, y - k); g.quadraticCurveTo(x - 9, y - 10, x, y); g.quadraticCurveTo(x + 9, y - 10, x + 24, y - k); g.stroke(); }
        const ry = H * 0.77; kutu(kb, ry, W, 14, '#e2f1e8'); kutu(kb, ry + 14, W, 6, '#84aba0'); for (let x = kb + 120; x < W; x += 230) kutu(x, ry, 11, H, '#cfe5da'); for (let i = 1; i < 4; i++) kutu(kb, ry + i * 58, W, 5, '#84aba0');
        g.fillStyle = dik(0, H, '#d3e5da', '#7fa398'); g.fillRect(0, 0, kb, H); kutu(kb, 0, 10, H, '#5f8a80'); kutu(0, H * 0.7, kb, 16, '#ff6a5c'); for (let y = 60; y < H; y += 120) for (const x of [18, kb - 22]) top(x, y, 4, '#8fb0a5');
        const pw = kb - 56, px = 28; top(px + pw / 2, H * 0.19, 62, '#5f8a80'); for (let r = 48; r > 6; r -= 13) top(px + pw / 2, H * 0.19, r * (1 + 0.07 * e), r / 13 % 2 | 0 ? '#23494a' : '#3a6a68'); pano(px, H * 0.32, pw, 54, ['#16393b', '#0a1c1d'], { c: '#ff8376', p: '255,106,92' });
        const q = 68, sx = px + pw / 2, sy = H * 0.54; g.lineCap = 'butt'; g.lineWidth = 30; g.strokeStyle = '#f3faf5'; g.beginPath(); g.arc(sx, sy, q, 0, 7); g.stroke(); g.strokeStyle = '#ff6a5c'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(sx, sy, q, i * Math.PI / 2 + 0.45, i * Math.PI / 2 + 1.12); g.stroke(); }
      } },
    bosev: {
      ciz() {
        const fl = H * 0.72, px = W * 0.12, pw = 340, py = H * 0.13, ph = 380, sal = Math.sin(t * 0.7) * 0.025;
        sabit(() => { kutu(0, 0, W, fl, dik(0, fl, '#6f6478', '#9a8d92')); cok([[W * 0.86, 0], [W, 0], [W, H], [W * 0.86, fl]], '#655a70'); kutu(0, fl, W, H - fl, '#5d4b50'); for (let i = 0; i < 6; i++) kutu(0, fl + 6 + i * i * 7.5, W, 2, '#4a3b42'); for (let i = 0; i < 22; i++) cizgi([[W * 0.45 + (i - 11) * 90, fl], [W * 0.45 + (i - 11) * 210, H]], '#4f4047', 2); cok([[W * 0.86, fl], [W, H], [W, H * 1.1], [W * 0.86, fl]], '#4a3b42'); kutu(0, fl - 22, W * 0.86, 22, '#b3a6a6');
          for (const [x, y, w, h] of [[0.42, 0.18, 210, 150], [0.6, 0.15, 120, 170], [0.7, 0.24, 100, 100]]) { kutu(W * x, H * y, w, h, '#ab9ea1'); top(W * x + w / 2, H * y - 8, 4, '#3d3143'); }
          kutu(px - 18, py - 18, pw + 36, ph + 36, '#c5b9b5'); kutu(px, py, pw, ph, dik(py, py + ph, '#1d2145', '#515a92')); g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); ay(px + pw * 0.66, py + 110, 34, '#f3ecff', '220,214,255'); for (let i = 0; i < 6; i++) { const h = 50 + tohum(i + 8) * 110; kutu(px + i * 60, py + ph - h, 62, h, i % 2 ? '#1a1c3a' : '#212447'); if (tohum(i) > 0.35) kutu(px + i * 60 + 20, py + ph - h + 18, 12, 15, '#ffce93'); } g.restore(); kutu(px + pw / 2 - 6, py, 12, ph, '#c5b9b5'); kutu(px, py + ph * 0.42, pw, 12, '#c5b9b5');
          const isk = (a, b) => { const x0 = kar(px + 40, px + pw + 40, a), x1 = kar(px + 230, px + pw + 330, a); return [kar(x0, x1, b), kar(fl + 14, H - 10, b)]; }; g.globalAlpha = 0.3; for (const [a, b, c, d] of [[0, 0.48, 0, 0.42], [0.52, 1, 0, 0.42], [0, 0.48, 0.47, 1], [0.52, 1, 0.47, 1]]) cok([isk(a, c), isk(b, c), isk(b, d), isk(a, d)], '#c9c4ff'); g.globalAlpha = 1;
          const koli = (x, y, w, h) => { elips(x + w / 2 + 14, y + h, w * 0.62, 14, 'rgba(20,12,24,.4)'); kutu(x, y, w, h, '#b58a62'); kutu(x + w * 0.76, y, w * 0.24, h, '#94694a'); kutu(x + w * 0.36, y, w * 0.12, h, '#d5b288'); cizgi([[x + 16, y + h - 26], [x + 52, y + h - 26]], '#7a5438', 4); }; koli(W * 0.68, fl - 60, 210, 170); koli(W * 0.705, fl - 176, 150, 116); koli(W * 0.8, fl + 26, 170, 130); });
        kadran(W * 0.53, H * 0.5, 52, { ink: '#2f2a3d', yuz: '#efe6df', san: '#d4543f' });
        g.save(); g.translate(W * 0.47, 0); g.rotate(sal); cizgi([[0, 0], [0, 96]], '#2f2a3d', 4); yuv(-11, 92, 22, 28, 4, '#2f2a3d'); isik(0, 142, 280 + 50 * e, '255,214,160', 0.42 + 0.16 * e); top(0, 140, 22, '#ffe6bd'); g.restore();
        radyo(W * 0.4, H * 0.76, 270, { govde: '#5b3f8c', ic: '#2f2150', kol: '#d8ccdf', ekran: '#231a3c', yazi: '#ffd9a8', p: '255,205,150' });
        for (let i = 0; i < 40; i++) { const x = px + 60 + tohum(i) * 560 + Math.sin(t * 0.2 + i) * 30, y = H * 0.2 + (tohum(i + 30) + t * 0.006) % 1 * H * 0.7; g.globalAlpha = 0.25 + 0.3 * Math.sin(t * 0.6 + i * 2); if (g.globalAlpha > 0) kutu(x, y, 3, 3, '#f5edff'); } g.globalAlpha = 1;
      } },
    metro: {
      ciz() {
        const dv = H * 0.15, pl = H * 0.66, ray = H * 0.84, m = 0.5 + 0.5 * Math.sin(t * 0.21), kisik = Math.sin(t * 1.7) + Math.sin(t * 4.3) + Math.sin(t * 11) > 2.2 ? 0.25 : 1;
        sabit(() => { kutu(0, 0, W, H, '#142624'); kutu(0, 0, W, dv, '#1b3330'); kutu(0, dv, W, pl - dv, '#3d6961'); for (let y = dv; y < pl; y += 36) for (let i = 0, x = -((y - dv) / 36 % 2) * 40; x < W; x += 80, i++) { kutu(x + 2, y + 2, 76, 32, `rgba(${tohum(i + y) > 0.5 ? '255,255,255,.045' : '0,0,0,.07'})`); } kutu(0, H * 0.33, W, 74, '#e8e27a'); kutu(0, H * 0.33 + 74, W, 8, '#26403c');
          kutu(0, pl, W, 14, '#dbe6d4'); kutu(0, pl + 14, W, ray - pl, '#22403c'); kutu(0, pl + 14, W, 34, '#17302d'); for (let x = 0; x < W; x += 120) kutu(x, pl + 48, 60, ray - pl, '#1d3834'); kutu(0, ray, W, H - ray, '#0c1716'); for (let x = 10; x < W; x += 78) kutu(x, ray + 22, 46, 26, '#1f2e2a'); for (const y of [16, 44]) { kutu(0, ray + y, W, 7, '#7d958c'); kutu(0, ray + y + 7, W, 5, '#2c3f3a'); }
          for (const k of [0, 1]) { g.save(); if (k) { g.translate(W, 0); g.scale(-1, 1); } g.beginPath(); g.moveTo(0, H); g.lineTo(0, dv + 20); g.quadraticCurveTo(W * 0.1, dv + 30, W * 0.12, pl - 60); g.lineTo(W * 0.12, H); g.fillStyle = '#0a1413'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#284843'; g.stroke(); g.restore(); }
          for (const k of [0.24, 0.66]) { const x = W * k; elips(x + 120, pl + 4, 150, 8, 'rgba(0,0,0,.3)'); kutu(x + 20, pl - 74, 12, 74, '#1a2f2b'); kutu(x + 208, pl - 74, 12, 74, '#1a2f2b'); yuv(x, pl - 86, 240, 18, 6, '#c9733f'); yuv(x, pl - 152, 240, 38, 6, '#c9733f'); } });
        isik(W * 0.03, pl + 60, 330, '255,240,190', 0.05 + 0.6 * m * m); for (const d of [0, 1]) top(W * 0.965, H * 0.47 + d * 30, 10, d ? '#1c3a30' : '#ff5f4e'); isik(W * 0.965, H * 0.47, 70, '255,95,78', 0.7);
        for (let i = 0; i < 5; i++) { const x = W * (0.12 + i * 0.19), a = i === 3 ? kisik : 1; yuv(x - 95, dv - 24, 190, 16, 6, a < 1 ? '#7f9189' : '#fbffe9'); isik(x, dv, 330, '240,255,220', 0.32 * a + 0.12 * e * a); }
        cizgi([[W * 0.37, 0], [W * 0.37, H * 0.21]], '#0c1716', 8); cizgi([[W * 0.63, 0], [W * 0.63, H * 0.21]], '#0c1716', 8); pano(W * 0.32, H * 0.2, W * 0.36, 82, ['#0c1716', '#14170c'], { c: '#ffd84f', p: '255,216,79' });
        for (const k of [0.255, 0.7]) { kutu(W * k, 0, 76, H, '#101f1d'); kutu(W * k, 0, 12, H, '#29463f'); }
        for (let i = 0; i < 9; i++) kutu(tohum(i) * W + t * (6 + i) % 60, ray + 4 + tohum(i + 4) * 12, 14, 3, 'rgba(219,230,212,.12)');
      } },
    merdiven: {
      kur() { S.dalga = []; S.damla = 0; },
      ciz(dt) {
        const cx = W * 0.54, cy = H * 0.5, n = 15; if (e > 0.62 && (S.dalga.at(-1) ?? 9) > 0.35) S.dalga.push(0); S.dalga = S.dalga.map(x => x + dt * 0.9).filter(x => x < 1.4);
        kutu(0, 0, W, H, '#0f0f18');
        for (let k = 0; k < n; k++) { const s = 1.5 * 0.79 ** k, a = s * W * 0.5, b = s * H * 0.56, a2 = a * 0.8, b2 = b * 0.8, dn = Math.sin(t * 0.07 + k * 0.5) * 7 * k / n, x = cx + dn, p = S.dalga.reduce((q, d) => q + Math.max(0, 1 - Math.abs(d * n - k) / 1.3), 0), l = sinir(0.92 - k * 0.062 + p * 0.28, 0.03), rk = (r, gg, bb) => `rgb(${r * l | 0},${gg * l | 0},${bb * l | 0})`;
          kutu(x - a, cy - b, 2 * a, 2 * b, rk(112, 110, 140)); cok([[x - a, cy - b], [x + a, cy - b], [x + a2, cy - b2], [x - a2, cy - b2]], rk(144, 138, 168)); cok([[x + a, cy - b], [x + a, cy + b], [x + a2, cy + b2], [x + a2, cy - b2]], rk(90, 88, 118)); cok([[x - a, cy + b], [x + a, cy + b], [x + a2, cy + b2], [x - a2, cy + b2]], rk(74, 72, 100));
          g.strokeStyle = rk(58, 56, 82); g.lineWidth = 3 * s + 0.6; g.beginPath(); for (let i = 1; i < 13; i++) { const f = i / 13, u = kar(-b, b, f), v = kar(-b2, b2, f); g.moveTo(x - a, cy + u); g.lineTo(x - a2, cy + v); g.moveTo(x + a, cy + u); g.lineTo(x + a2, cy + v); } g.stroke();
          kutu(x - a2, cy - b2, 2 * a2, 2 * b2, '#0f0f18'); g.strokeStyle = rk(255, 179, 161); g.lineWidth = 9 * s + 1; g.strokeRect(x - a2, cy - b2, 2 * a2, 2 * b2);
          if (k % 3 === 1) { isik(x - a * 0.9, cy - b * 0.9, 300 * s, '255,214,180', 0.7 * l); top(x - a * 0.9, cy - b * 0.9, 11 * s, '#fff0dc'); } }
        S.damla = (S.damla + dt * 0.34) % 1.6; const z = S.damla; if (z < 1) { const q = 0.03 + (1 - z) ** 2.4; top(cx + 150 * q * q, cy - 220 * q * q, 1.5 + 12 * q * q, '#dfe7ff'); } else { g.globalAlpha = 1 - (z - 1) / 0.6; g.strokeStyle = '#dfe7ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, (z - 1) * 60, (z - 1) * 38, 0, 0, T2); g.stroke(); g.globalAlpha = 1; }
        const px = 46, py = H * 0.16; yuv(px, py, 330, 350, 14, '#25253a'); yuv(px + 10, py + 10, 310, 330, 10, '#37374f'); pano(px + 30, py + 38, 270, 62, ['#15151f', '#1d0f12'], { c: '#ff8f7c', p: '255,143,124' }); for (let i = 0; i < 2; i++) { const y = py + 178 + i * 86; top(px + 165, y, 32, '#1b1b2a'); top(px + 165, y, 25, '#5d5d7a'); const d = i ? 1 : -1; cok([[px + 150, y - d * 6], [px + 180, y - d * 6], [px + 165, y + d * 11]], '#ffb3a1'); }
      } },
    havuz: {
      kur() { S.dalga = []; },
      ciz(dt) {
        const su = H * 0.5, vx = W * 0.5; if (e > 0.6 && (S.dalga.at(-1)?.t ?? 9) > 0.5) S.dalga.push({ t: 0, x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.6 }); S.dalga = S.dalga.filter(d => (d.t += dt) < 3.2);
        sabit(() => { kutu(0, 0, W, su, dik(0, su, '#062433', '#0e4a60')); for (let x = 0; x < W; x += 60) kutu(x, H * 0.36, 2, su - H * 0.36, '#0a3a4e'); for (let y = H * 0.36; y < su; y += 30) kutu(0, y, W, 2, '#0a3a4e');
          for (let i = 0; i < 6; i++) { const x = W * (0.045 + i * 0.158), w = W * 0.12; g.save(); g.beginPath(); g.moveTo(x, H * 0.33); g.lineTo(x, H * 0.12); g.quadraticCurveTo(x + w / 2, H * 0.03, x + w, H * 0.12); g.lineTo(x + w, H * 0.33); g.closePath(); g.fillStyle = dik(0, H * 0.33, '#143a63', '#4a83a5'); g.fill(); g.clip(); if (i === 4) ay(x + w * 0.5, H * 0.16, 34, '#effbff', '200,240,255'); for (let j = 0; j < 7; j++) top(x + tohum(i * 9 + j) * w, H * (0.06 + tohum(i + j * 5) * 0.2), 1.6, '#dff6ff'); g.restore(); kutu(x + w / 2 - 3, H * 0.08, 6, H * 0.25, '#06202d'); kutu(x, H * 0.2, w, 5, '#06202d'); }
          kutu(0, su - 26, W, 26, '#bfe3e6'); kutu(0, su - 6, W, 6, '#6fa9b3'); });
        g.fillStyle = dik(su, H, '#19a0b0', '#075069'); g.fillRect(0, su, W, H - su);
        for (let i = 0; i < 4; i++) isik(W * (0.14 + i * 0.24), su + 46, 260 + 90 * e, '170,255,245', 0.5 + 0.35 * e);
        g.strokeStyle = 'rgba(205,255,250,.3)'; g.lineWidth = 3; for (let r = 0; r < 13; r++) { const p = (r + 0.6) / 13, y = su + 10 + p ** 1.7 * (H - su), am = 2 + p * 13, d = 60 + p * 150; g.beginPath(); for (let x = -20; x <= W + 20; x += 26) { const Y = y + Math.sin(x / d + t * (0.9 + r * 0.05) + r * 2) * am + Math.sin(x / d * 2.3 - t * 0.7 + r) * am * 0.5; x < 0 ? g.moveTo(x, Y) : g.lineTo(x, Y); } g.globalAlpha = 0.35 + 0.5 * p; g.stroke(); } g.globalAlpha = 1;
        for (const k of [-1.5, -0.5, 0.5, 1.5]) for (let i = 0; i < 24; i++) { const p = (i / 24) ** 1.8, y = su + 8 + p * (H - su), x = vx + k * W * (0.17 + p * 0.3); elips(x, y + Math.sin(t * 1.3 + i * 0.6 + k) * (1 + p * 7), 5 + p * 17, 3 + p * 9, i % 4 < 2 ? '#ff8f6b' : '#f2ffff'); }
        g.strokeStyle = '#d8fffb'; for (const d of S.dalga) for (let j = 0; j < 2; j++) { const r = Math.max(0, d.t - j * 0.35) * 105; if (!r) continue; g.globalAlpha = 0.6 * (1 - d.t / 3.2); g.lineWidth = 3; g.beginPath(); g.ellipse(d.x * W, su + 70 + d.y * (H - su - 90), r, r * 0.32, 0, 0, T2); g.stroke(); } g.globalAlpha = 1;
        pano(W * 0.33, H * 0.375, W * 0.34, 62, ['#041821', '#08222d'], { c: '#7ff5ea', p: '116,230,224' });
        cizgi([[W * 0.9, su + 70], [W * 0.9, su - 90], [W * 0.925, su - 100], [W * 0.94, su - 40]], '#dff1f3', 9); cizgi([[W * 0.94, su + 70], [W * 0.94, su - 90], [W * 0.965, su - 100], [W * 0.98, su - 40]], '#dff1f3', 9); for (let i = 0; i < 4; i++) cizgi([[W * 0.9, su - 20 + i * 27], [W * 0.94, su - 20 + i * 27]], '#a9cdd3', 7);
      } },
    sahil: {
      ciz() {
        const hz = H * 0.42, mx = W * 0.64, ky = H * 0.7;
        sabit(() => { kutu(0, 0, W, hz, dik(0, hz, '#11143a', '#4d4b92')); yildiz(190, hz * 0.95, '#f0f1ff'); ay(mx, H * 0.17, 56, '#f6f0ff', '214,200,255'); cok([[0, hz], [0, hz - 70], [W * 0.1, hz - 96], [W * 0.22, hz - 34], [W * 0.34, hz]], '#1b1d4a'); for (let i = 0; i < 12; i++) top(W * tohum(i + 3) * 0.24, hz - 8 - tohum(i) * 26, 2.4, '#ffd9a0'); kutu(0, hz, W, H - hz, dik(hz, ky + 60, '#3a3d86', '#1c2056')); });
        g.strokeStyle = 'rgba(235,226,255,.5)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 100; i++) { const p = tohum(i) ** 1.5, y = hz + 6 + p * (ky - hz), u = (8 + p * 80) * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.7)), x = i < 70 ? mx + (tohum(i + 300) - 0.5) * W * (0.04 + p * 0.22) : tohum(i + 200) * W; g.moveTo(x - u / 2, y); g.lineTo(x + u / 2, y); } g.stroke();
        const kiyi = (y0, am, fz) => { g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 20; x += 30) g.lineTo(x, y0 + Math.sin(x * 0.006 + fz) * am + Math.sin(x * 0.017 - fz) * am * 0.4); g.lineTo(W + 20, H + 10); g.closePath(); };
        kiyi(ky + 34, 16, 1); g.fillStyle = dik(ky, H, '#6d638f', '#a08aa0'); g.fill();
        // dalgalar kuma tırmanıp geri çekilir
        for (let k = 0; k < 2; k++) { const u = (t / [9.3, 12.7][k] + k * 0.5) % 1, il = u < 0.35 ? (u / 0.35) ** 0.6 : 1 - (u - 0.35) / 0.65, y = ky - 40 + il * 128, f = t * 0.25 + k * 3; g.save(); g.globalAlpha = 0.85 * Math.min(1, il * 3); g.beginPath(); g.moveTo(-10, ky - 50); g.lineTo(W + 20, ky - 50); for (let x = W + 20; x >= -10; x -= 30) g.lineTo(x, y + Math.sin(x * 0.007 + f) * 17 + Math.sin(x * 0.021 - f) * 7); g.closePath(); g.fillStyle = dik(ky - 50, y, 'rgba(40,42,104,0)', 'rgba(88,88,160,.75)'); g.fill(); g.lineWidth = 9; g.strokeStyle = '#efe9ff'; g.beginPath(); for (let x = -10; x <= W + 20; x += 30) { const Y = y + Math.sin(x * 0.007 + f) * 17 + Math.sin(x * 0.021 - f) * 7; x < 0 ? g.moveTo(x, Y) : g.lineTo(x, Y); } g.stroke(); g.restore(); }
        for (let i = 0; i < 9; i++) { const p = i / 9; elips(W * (0.93 - p * 0.36) + (i % 2) * 30, H * (0.985 - p * 0.055), 15 - p * 5, 7 - p * 2, '#7a6888', -0.4); }
        const bx = W * 0.2, by = H * 0.93; isik(bx, by - 30, 280 + 90 * e, '255,170,110', 0.42 + 0.22 * e); for (const a of [-0.3, 0.3]) { g.save(); g.translate(bx, by); g.rotate(a); yuv(-62, -9, 124, 18, 8, '#4a2f3d'); g.restore(); } for (const [w, c, s] of [[36, '#ff7a4d', 1], [24, '#ffb15e', 1.3], [12, '#fff0b8', 1.7]]) { const h = w * 2.6 * (0.75 + 0.35 * e + 0.12 * Math.sin(t * 9 * s)), q = Math.sin(t * 5 * s) * w * 0.25; g.beginPath(); g.moveTo(bx - w, by - 8); g.quadraticCurveTo(bx - w, by - h * 0.5, bx + q, by - h); g.quadraticCurveTo(bx + w, by - h * 0.5, bx + w, by - 8); g.closePath(); g.fillStyle = c; g.fill(); }
        for (let i = 0; i < 12; i++) { const p = (t * 0.22 + tohum(i)) % 1; g.globalAlpha = 1 - p; kutu(bx + Math.sin(t + i * 2) * 26 * p + (tohum(i + 7) - 0.5) * 40, by - 70 - p * 230, 4, 4, '#ffc27a'); } g.globalAlpha = 1;
        radyo(W * 0.3, H * 0.81, 290, { govde: '#c65f5a', ic: '#54264a', kol: '#e9dff6', ekran: '#2b1738', yazi: '#ffdca6', p: '255,200,140' });
      } },
    cati: {
      kur() { S.iz = Array.from({ length: 34 }, (_, i) => ({ x: tohum(i), y: tohum(i + 40), v: 0.03 + tohum(i + 80) * 0.12, r: 2 + tohum(i + 9) * 4 })); },
      ciz(dt) {
        const fl = H * 0.8, A = [W * 0.36, H * 0.12], B = [W * 0.6, H * 0.12], C = [W * 0.66, H * 0.5], D = [W * 0.3, H * 0.5], ic = (u, v) => [kar(kar(A[0], B[0], u), kar(D[0], C[0], u), v), kar(A[1], D[1], v)];
        g.save(); g.beginPath(); [A, B, C, D].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip(); kutu(D[0], A[1], C[0] - D[0], D[1] - A[1], dik(A[1], D[1], '#141a3a', '#4a5488')); isik(W * 0.52, H * 0.22, 220, '216,210,255', 0.5); isik(W * 0.36, H * 0.5, 160, '255,150,120', 0.35); isik(W * 0.6, H * 0.47, 120, '255,220,160', 0.3); yagmur(30 + 90 * S.ortam | 0, D[0], C[0], A[1], D[1], 'rgba(220,226,255,.3)');
        for (const d of S.iz) { d.y += d.v * dt * (0.4 + S.ortam); if (d.y > 1.05) { d.y = -0.05; d.x = Math.random(); } const [x, y] = ic(d.x, d.y); cizgi([[x, y - 34], [x + 1, y]], 'rgba(220,226,255,.22)', d.r * 0.7); top(x, y, d.r, 'rgba(236,240,255,.75)'); } g.restore();
        sabit(() => { g.beginPath(); g.rect(0, 0, W, H); g.moveTo(...A); g.lineTo(...D); g.lineTo(...C); g.lineTo(...B); g.closePath(); g.save(); g.clip('evenodd'); kutu(0, 0, W, H, dik(0, fl, '#4b4366', '#6a5c7c')); for (let i = -9; i < 14; i++) cizgi([[W * 0.48 + i * 74, 0], [W * 0.48 + i * 150, fl * 0.8]], 'rgba(30,22,50,.28)', 3); cok([[0, H * 0.06], [W * 0.14, H * 0.3], [W * 0.14, fl], [0, H]], '#3a3352'); cok([[W, H * 0.06], [W * 0.86, H * 0.3], [W * 0.86, fl], [W, H]], '#332c4a'); kutu(W * 0.14, H * 0.6, W * 0.72, fl - H * 0.6, '#564b6b'); kutu(0, fl, W, H, '#3b2b3b'); for (let i = 0; i < 6; i++) kutu(0, fl + 4 + i * i * 6, W, 2, '#2c1f2f'); g.restore();
          g.lineWidth = 20; g.lineJoin = 'round'; g.strokeStyle = '#d9b48f'; g.beginPath(); [A, B, C, D].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); cizgi([ic(0.5, 0), ic(0.5, 1)], '#d9b48f', 11);
          const mx = W * 0.13, my = H * 0.66; kutu(mx, my, 520, 24, '#a8714c'); kutu(mx, my + 24, 520, 10, '#7a4d35'); for (const x of [18, 480]) kutu(mx + x, my + 34, 22, H * 0.94 - my, '#7a4d35'); [['#c65f5a', 78], ['#e0c08a', 92], ['#4e7a8c', 70], ['#8a6bb0', 86], ['#d98d5f', 74]].forEach(([c, h], i) => { kutu(mx + 26 + i * 25, my - h, 22, h, c); kutu(mx + 30 + i * 25, my - h + 12, 14, 4, 'rgba(255,255,255,.35)'); });
          const yx = W * 0.58; yuv(yx, H * 0.76, W * 0.4, 130, 18, '#6d4a5d'); yuv(yx - 14, H * 0.68, W * 0.42, 118, 34, '#d8c3cf'); yuv(yx + 90, H * 0.68, W * 0.35, 128, 28, '#8a5f86'); for (let i = 0; i < 5; i++) cizgi([[yx + 130 + i * 92, H * 0.69], [yx + 120 + i * 92, H * 0.815]], '#7a5078', 5); yuv(yx + 2, H * 0.645, 130, 66, 28, '#f3e7ee'); });
        const mx = W * 0.13, my = H * 0.66, lx = mx + 480, nf = Math.sin(t * 1.1) * 3; isik(lx - 40, my - 60, 420 + 60 * e, '255,190,120', 0.5 + 0.14 * e); cizgi([[lx + 6, my], [lx + 20, my - 92], [lx - 34, my - 150]], '#2b2038', 8); yuv(lx - 26, my - 9, 66, 9, 4, '#2b2038'); g.save(); g.translate(lx - 38, my - 146); g.rotate(0.5); cok([[-20, -14], [20, -14], [40, 28], [-40, 28]], '#ffc08a'); g.restore();
        radyo(mx + 182, my - 118, 226, { govde: '#3f6f77', ic: '#1b343c', kol: '#e9dfe8', ekran: '#14262c', yazi: '#ffd39c', p: '255,200,140' });
        const kx = W * 0.8, ky = H * 0.68; elips(kx, ky - 12, 84, 36 + nf, '#2b2038'); top(kx - 66, ky - 18, 29, '#2b2038'); cok([[kx - 92, ky - 34], [kx - 86, ky - 62], [kx - 68, ky - 44]], '#2b2038'); cok([[kx - 64, ky - 44], [kx - 46, ky - 62], [kx - 42, ky - 34]], '#2b2038'); g.lineWidth = 15; g.strokeStyle = '#2b2038'; g.lineCap = 'round'; g.beginPath(); g.moveTo(kx + 74, ky - 6); g.quadraticCurveTo(kx + 40, ky + 28, kx - 30 + Math.sin(t * 0.5) * 8, ky + 14); g.stroke(); cizgi([[kx - 80, ky - 18], [kx - 70, ky - 16]], '#ffc08a', 3); cizgi([[kx - 62, ky - 16], [kx - 52, ky - 18]], '#ffc08a', 3);
      } },
    otobus: {
      ciz() {
        const cx = W * 0.07, cy = H * 0.13, cw = W * 0.62, ch = H * 0.56, d = t * 150, sar = Math.sin(t * 2.3) * 1.4 + Math.sin(t * 0.9) * 2;
        g.save(); g.beginPath(); g.roundRect(cx, cy, cw, ch, 44); g.clip(); kutu(cx, cy, cw, ch, dik(cy, cy + ch, '#0d1230', '#3d4a80')); for (let i = 0; i < 60; i++) kutu(cx + tohum(i) * cw, cy + tohum(i + 90) * ch * 0.5, 2.4, 2.4, 'rgba(240,242,255,.7)'); ay(cx + cw * 0.74, cy + 110, 34, '#f0f2ff', '190,210,255');
        const sira = (hiz, ar, f) => { const o = d * hiz, i0 = Math.floor(o / ar) - 2, i1 = Math.ceil((o + cw) / ar) + 1; for (let i = i0; i <= i1; i++) f(cx + i * ar - o, i); };
        sira(0.06, 260, (x, i) => cok([[x - 60, cy + ch], [x + 130, cy + ch * (0.42 + tohum(i) * 0.18)], [x + 340, cy + ch]], '#222b58')); sira(0.22, 74, (x, i) => { const h = 34 + tohum(i) * 90; if (tohum(i + 5) > 0.3) { kutu(x, cy + ch * 0.8 - h, 66, h + 60, '#192045'); for (let j = 0; j < 4; j++) if (tohum(i * 7 + j) > 0.5) kutu(x + 12 + j % 2 * 26, cy + ch * 0.8 - h + 12 + (j >> 1) * 22, 10, 12, tohum(i + j) > 0.7 ? '#ffc98a' : '#a9c4ff'); } });
        kutu(cx, cy + ch * 0.86, cw, ch, '#121733'); sira(0.6, 210, (x, i) => { if (tohum(i + 2) > 0.45) { elips(x, cy + ch * 0.8, 52, 70 + tohum(i) * 30, '#0f1430'); kutu(x - 6, cy + ch * 0.8, 12, 70, '#0f1430'); } }); kutu(cx, cy + ch * 0.93, cw, 4, '#8fa0d8');
        sira(2.6, 620, x => { kutu(x, cy + 40, 11, ch, '#080b1d'); isik(x - 40, cy + 54, 210, '255,206,140', 0.9); kutu(x - 74, cy + 40, 78, 9, '#ffe2b0'); }); const ge = (d * 2.6 + 0.62 * cw) % 620 / 620; cok([[cx, cy], [cx + cw * 0.2, cy], [cx + cw * 0.02, cy + ch], [cx, cy + ch]], 'rgba(255,255,255,.05)'); g.restore();
        sabit(() => { g.beginPath(); g.rect(0, 0, W, H); g.roundRect(cx, cy, cw, ch, 44); g.save(); g.clip('evenodd'); kutu(0, 0, W, H, dik(0, H, '#2a2f4d', '#1c2038')); kutu(0, 0, W, H * 0.055, '#191d33'); kutu(0, H * 0.055, W, 5, '#48507c'); g.restore(); g.lineWidth = 18; g.strokeStyle = '#11142a'; g.beginPath(); g.roundRect(cx, cy, cw, ch, 44); g.stroke(); kutu(cx - 10, H * 0.72, cw + 40, 18, '#3c4470'); kutu(cx - 10, H * 0.72 + 18, cw + 40, 8, '#141830');
          for (let i = 0; i < 5; i++) yuv(cx - 26 + i * 21, cy - 26, 23, ch + 60, 10, i % 2 ? '#6e3d5c' : '#7f4a6a'); kutu(cx - 30, cy - 34, 130, 13, '#b98aa6'); });
        isik(W * 0.45, H * 0.75, 380, '255,206,140', 0.2 * Math.max(0, 1 - Math.abs(ge - 0.5) * 4)); g.save(); g.translate(0, sar);
        for (const [x, w, k] of [[W * 0.71, W * 0.19, 0], [W * 0.86, W * 0.24, 1]]) { const c = k ? ['#35518a', '#28406f', '#f0f2ff'] : ['#2b4272', '#213459', '#c9d2ee']; yuv(x, H * (0.36 + k * 0.05), w, H, 46, c[0]); yuv(x + w * 0.16, H * (0.36 + k * 0.05) + 26, w * 0.68, 150, 26, c[2]); for (let i = 1; i < 4; i++) cizgi([[x + w * i / 4, H * 0.62], [x + w * i / 4, H]], c[1], 6); yuv(x + w * 0.1, H * 0.86, w * 0.8, 200, 14, c[1]); }
        g.restore(); pano(W * 0.71, H * 0.12, W * 0.26, 66, ['#0b0e1f', '#140d12'], { c: '#ff9a6b', p: '255,154,107' }); for (let i = 0; i < 3; i++) { const x = W * (0.77 + i * 0.07); top(x, H * 0.27, 17, '#11142a'); top(x, H * 0.27, 11, i === 1 ? '#8fd0ff' : '#3c4470'); if (i === 1) isik(x, H * 0.27, 90, '143,208,255', 0.6); }
        const bx = cx + cw * 0.62, by = H * 0.72 + sar * 0.4; cok([[bx, by - 84], [bx + 62, by - 84], [bx + 52, by], [bx + 10, by]], '#f1e6da'); kutu(bx + 5, by - 58, 52, 24, '#c65f5a'); for (let i = 0; i < 2; i++) { g.strokeStyle = 'rgba(240,242,255,.28)'; g.lineWidth = 5; g.beginPath(); for (let j = 0; j < 9; j++) g.lineTo(bx + 22 + i * 18 + Math.sin(t * 1.4 + j * 0.7 + i * 2) * (3 + j), by - 94 - j * 11); g.stroke(); }
      } },
    koridor: {
      ciz() {
        const vx = W * 0.47, vy = H * 0.43, p = (u, v, z) => [vx + u * W * 0.62 / z, vy + v * H * 0.62 / z], kis = Math.sin(t * 2.1) + Math.sin(t * 5.7) + Math.sin(t * 13) > 2.15;
        sabit(() => { kutu(0, 0, W, H, '#2c2517'); cok([p(-1, -0.72, 0.55), p(1, -0.72, 0.55), p(1, -0.72, 9), p(-1, -0.72, 9)], '#8a7b55'); cok([p(-1, 0.95, 0.4), p(1, 0.95, 0.4), p(1, 0.95, 9), p(-1, 0.95, 9)], dik(vy, H, '#6d5a35', '#a58d56')); for (const k of [-1, 1]) cok([p(k, -0.72, 0.4), p(k, 0.95, 0.4), p(k, 0.95, 9), p(k, -0.72, 9)], k < 0 ? '#b7a272' : '#a18d60');
          for (let i = 0; i < 16; i++) { const z = 0.7 * 1.19 ** i; cizgi([p(-1, 0.95, z), p(1, 0.95, z)], 'rgba(50,38,16,.28)', 5 / z); } for (const k of [-0.5, 0, 0.5]) cizgi([p(k, 0.95, 0.5), p(k, 0.95, 9)], 'rgba(50,38,16,.2)', 3);
          for (const k of [-1, 1]) { for (let i = 0; i < 17; i++) { const z = 0.75 * 1.14 ** i, z2 = z * 1.125; if (i % 6 === 4) { cok([p(k, -0.4, z), p(k, 0.95, z), p(k, 0.95, z2), p(k, -0.4, z2)], '#5f3a22'); cok([p(k, -0.26, z * 1.03), p(k, 0.12, z * 1.03), p(k, 0.12, z2 * 0.97), p(k, -0.26, z2 * 0.97)], '#e8cf8c'); continue; } const c = [['#8a3a1d', '#a34a28'], ['#7a3118', '#8f3f21']][k < 0 ? 0 : 1][i % 2]; cok([p(k, -0.18, z), p(k, 0.92, z), p(k, 0.92, z2), p(k, -0.18, z2)], c); for (let j = 0; j < 3; j++) cizgi([p(k, -0.09 + j * 0.05, z * 1.025), p(k, -0.09 + j * 0.05, z2 * 0.975)], '#4f1f0f', 4 / z); const m = p(k, 0.36, z * 1.02); top(m[0], m[1], 6 / z, '#e6c684'); } cizgi([p(k, -0.24, 0.5), p(k, -0.24, 9)], '#efe0b4', 3); }
          const [x0, y0] = p(-1, -0.72, 9), [x1, y1] = p(1, 0.95, 9); kutu(x0, y0, x1 - x0, y1 - y0, '#54452a'); kutu(vx - 42, y1 - 98, 40, 98, '#24344a'); kutu(vx + 2, y1 - 98, 40, 98, '#24344a'); for (const k of [-34, 10]) kutu(vx + k, y1 - 86, 24, 46, '#a9c8ea'); });
        for (let i = 0; i < 7; i++) { const z = 0.9 * 1.42 ** i, z2 = z * 1.13, a = i === 2 && kis ? 0.25 : 1; cok([p(-0.24, -0.72, z), p(0.24, -0.72, z), p(0.24, -0.72, z2), p(-0.24, -0.72, z2)], a < 1 ? '#a3956c' : '#fff8dd'); const [x, y] = p(0, -0.7, z * 1.05); isik(x, y, 420 / z, '255,240,190', (0.38 + 0.2 * e) * a); g.save(); g.globalAlpha = 0.2 * a; cok([p(-0.2, 0.95, z), p(0.2, 0.95, z), p(0.23, 0.95, z2), p(-0.23, 0.95, z2)], '#fff4cc'); g.restore(); }
        const bx = W * 0.24, by = H * 0.17, bw = W * 0.4; for (const x of [bx + 60, bx + bw - 60]) cizgi([[x, 0], [x, by]], '#3a2c14', 5); yuv(bx - 13, by - 13, bw + 26, 118, 6, '#6b4322'); kutu(bx, by, bw, 92, '#23382e'); g.save(); g.globalAlpha = 0.12; for (let i = 0; i < 5; i++) cizgi([[bx + 30 + i * bw / 5, by + 20 + i * 9 % 40], [bx + 120 + i * bw / 5, by + 34]], '#fff', 14); g.restore(); yazi(bx + 10, by, bw - 20, 92, '#f3f1df', 42, '500'); kutu(bx + bw - 90, by + 88, 40, 7, '#f3f1df');
        kadran(W * 0.82, H * 0.17, 58, { ink: '#33301c', yuz: '#f7efd6', san: '#c2401c' }); isik(W * 0.47, H * 0.95, 500, '255,240,190', 0.08 + 0.1 * e);
      } },
    karli: {
      kur() { S.kr = Array.from({ length: 230 }, (_, i) => ({ x: tohum(i), y: tohum(i + 300), z: 0.25 + tohum(i + 600) ** 2 })); },
      ciz(dt) {
        const yer = H * 0.74, dk = W * 0.55, dg = W * 0.3;
        sabit(() => { kutu(0, 0, W, H, dik(0, yer, '#1a2747', '#5d729c')); for (let i = 0; i < 9; i++) { const x = i * W / 8 - 50, h = 260 + tohum(i + 21) * 140; kutu(x, yer - h, W / 8 + 2, h, i % 2 ? '#3a4d78' : '#42568a'); kutu(x - 3, yer - h - 9, W / 8 + 8, 13, '#c9d5e6'); for (let j = 0; j < 12; j++) if (tohum(i * 13 + j) > 0.72) kutu(x + 26 + j % 3 * 48, yer - h + 36 + (j / 3 | 0) * 58, 20, 28, '#f5cf94'); }
          const ev = (x, w, h, c, d) => { kutu(x, yer - h, w, h + 20, c); cok([[x - 22, yer - h], [x + w / 2, yer - h - 130], [x + w + 22, yer - h]], '#e6edf7'); cok([[x + 14, yer - h], [x + w / 2, yer - h - 96], [x + w - 14, yer - h]], d); for (let i = 0; i < 2; i++) { const a = x + w * (0.16 + i * 0.42), b = yer - h + 46; kutu(a - 7, b - 7, w * 0.26 + 14, 124, d); kutu(a, b, w * 0.26, 110, i ? '#ffd596' : '#2b3a5f'); kutu(a + w * 0.13 - 3, b, 6, 110, d); kutu(a - 12, b + 114, w * 0.26 + 24, 12, '#f0f5fb'); } }; ev(W * 0.03, 330, 370, '#8a4a3c', '#5b2f2b'); ev(W * 0.8, 340, 420, '#4d5f8c', '#33426a');
          const x = dk - dg / 2; kutu(x - 20, yer - 390, dg + 40, 400, '#2c3a5c'); kutu(x - 34, yer - 408, dg + 68, 24, '#eef3fa'); kutu(x, yer - 226, dg * 0.66, 190, dik(yer - 226, yer - 36, '#ffdf9f', '#f0a45e')); kutu(x + dg * 0.72, yer - 226, dg * 0.24, 232, '#5b2f2b'); kutu(x + dg * 0.755, yer - 200, dg * 0.17, 110, '#ffd596'); [['#9b4a24', 60, 90], ['#33426a', 90, 60], ['#7a3c56', 50, 110], ['#3f6f77', 80, 74]].forEach(([c, w, h], i) => kutu(x + 24 + i * dg * 0.155, yer - 40 - h, w * 0.75, h, c)); kutu(x - 10, yer - 38, dg * 0.68, 14, '#eef3fa');
          kutu(0, yer, W, H - yer, dik(yer, H, '#c3d0e6', '#eef4fc')); cok([[0, yer + 44], [W, yer + 30], [W, yer + 112], [0, yer + 132]], '#aebfdc'); for (let i = 0; i < 14; i++) elips(W * (0.12 + i * 0.058), H * 0.94 + i % 2 * 20 - i * 2, 15, 7, '#a9badb', -0.12);
          elips(W * 0.27, yer + 86, 170, 15, '#8fa3c8'); yuv(W * 0.27 - 160, yer + 6, 320, 66, 26, '#43547f'); yuv(W * 0.27 - 90, yer - 46, 180, 74, 28, '#43547f'); yuv(W * 0.27 - 76, yer - 26, 150, 34, 12, '#1f2c47'); for (const k of [-1, 1]) { top(W * 0.27 + k * 96, yer + 72, 26, '#1f2c47'); top(W * 0.27 + k * 96, yer + 72, 11, '#8fa3c8'); } yuv(W * 0.27 - 96, yer - 64, 192, 30, 15, '#f7fafe'); yuv(W * 0.27 - 164, yer - 4, 74, 20, 10, '#f7fafe'); yuv(W * 0.27 + 90, yer - 4, 74, 20, 10, '#f7fafe'); });
        const yan = 0.8 + 0.2 * e - (Math.sin(t * 7) + Math.sin(t * 17.3) > 1.88 ? 0.5 : 0); isik(dk - dg * 0.17, yer - 130, dg * 0.75, '255,200,130', 0.34 + 0.12 * e); isik(dk - dg * 0.17, yer + 60, dg * 0.6, '255,190,120', 0.4);
        g.save(); g.globalAlpha = yan; g.lineWidth = 5; g.strokeStyle = '#ff8f7c'; g.beginPath(); g.roundRect(dk - dg / 2, yer - 352, dg, 92, 18); g.stroke(); isik(dk, yer - 306, dg * 0.75, '255,120,110', 0.55 * yan + 0.25 * e); yazi(dk - dg / 2 + 14, yer - 352, dg - 28, 92, '#ffe9e2', 42); g.restore();
        for (const x of [W * 0.225, W * 0.765]) { kutu(x - 5, yer - 330, 10, 400, '#1f2c47'); yuv(x - 26, yer - 372, 52, 56, 8, '#1f2c47'); yuv(x - 18, yer - 364, 36, 42, 5, '#fff1cf'); yuv(x - 30, yer - 386, 60, 17, 8, '#f7fafe'); isik(x, yer - 342, 330, '255,226,170', 0.62); elips(x, yer + 72, 170, 24, 'rgba(255,236,196,.4)'); }
        for (const k of S.kr) { k.y += dt * (0.035 + 0.075 * k.z); k.x += dt * (0.012 * Math.sin(t * 0.31) * Math.sin(t * 0.17 + 1) + 0.004) * (1 + k.z); if (k.y > 1.02) { k.y = -0.02; k.x = Math.random(); } k.x = (k.x + 1) % 1; const r = 1.6 + k.z * 4.4, X = k.x * W + Math.sin(t * 0.8 + k.z * 40) * 9 * k.z; r < 3 ? kutu(X, k.y * H, r * 1.7, r * 1.7, 'rgba(255,255,255,.75)') : top(X, k.y * H, r, '#fff'); }
      } },
    bosluk: {
      kur() { S.tz = Array.from({ length: 170 }, (_, i) => ({ a: tohum(i) * T2, r: 0.1 + tohum(i + 200) * 1.1, z: tohum(i + 400) })); S.dalga = []; },
      ciz(dt) {
        const cx = W * 0.5, cy = H * 0.42, q = 196 + 20 * e + Math.sin(t * 0.4) * 6; if (e > 0.6 && (S.dalga.at(-1) ?? 9) > 0.8) S.dalga.push(0); S.dalga = S.dalga.map(d => d + dt).filter(d => d < 5);
        sabit(() => kutu(0, 0, W, H, dik(0, H, '#190c1c', '#4a2843'))); isik(cx, cy, 660 + 170 * e, '227,154,196', 0.42 + 0.3 * e);
        g.strokeStyle = '#e39ac4'; for (const d of S.dalga) { g.globalAlpha = 0.45 * (1 - d / 5); g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, q + d * 165, 0, T2); g.stroke(); } g.globalAlpha = 1;
        for (const p of S.tz) { p.a += dt * 0.025 / (0.3 + p.r); const x = cx + Math.cos(p.a) * p.r * W * 0.55, y = cy + Math.sin(p.a) * p.r * H * 0.75, r = 1.2 + p.z * 3; g.globalAlpha = 0.3 + 0.6 * p.z; kutu(x, y, r, r, p.z > 0.85 ? '#ffd9ec' : '#c78fb4'); } g.globalAlpha = 1;
        top(cx, cy, q, '#241022'); g.lineWidth = 7 + 11 * e; g.strokeStyle = '#ffd3e8'; g.beginPath(); g.arc(cx, cy, q, 0, T2); g.stroke();
        const y = H * 0.785 + Math.sin(t * 0.5) * 11, a = Math.sin(t * 0.33) * 0.05; g.save(); g.translate(cx, y); g.rotate(a); elips(0, 44, 190, 22, '#170a17'); cok([[-190, 44], [190, 44], [70, 116], [-40, 132], [-110, 96]], '#241022'); elips(0, 40, 186, 17, '#6d3f62'); elips(-14, 37, 120, 9, '#8f587f');
        g.fillStyle = '#170a17'; yuv(-26, -34, 46, 72, 18, '#170a17'); top(-2, -54, 21, '#170a17'); yuv(-4, 18, 60, 19, 9, '#170a17'); yuv(44, 18, 16, 26, 6, '#170a17'); g.lineWidth = 5; g.strokeStyle = '#ffd3e8'; g.beginPath(); g.arc(-2, -55, 24, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); for (const k of [-1, 1]) yuv(-2 + k * 24 - 5, -62, 10, 19, 5, '#ffd3e8'); g.restore();
        g.globalAlpha = 0.85; yazi(W * 0.25, H * 0.94, W * 0.5, 50, '#fdeff6', 27, '500'); g.globalAlpha = 1;
      } }
  };

  class Sahne {
    constructor(cv, dusuk) { // dusuk: ekran kartı kullanılmayan Windows'ta daha küçük ve seyrek çizim
      this.cv = cv; this.c = cv.getContext('2d', { alpha: false }); this.tavan = dusuk ? 600 : 1200; this.ara = dusuk ? 50 : 30; this.ortam = 0.5; this.yakin = 0.1; this.sarki = ''; this.sarkiT = 0; this.enc = 0.05; this.ham = 0;
      this.sakin = matchMedia('(prefers-reduced-motion:reduce)').matches; new ResizeObserver(() => this.#boy()).observe(cv);
    }
    static var(id) { return !!R[id]; }
    ac(id) { if (this.id === id) return; this.id = id; this.kat = this.gok = null; S = this; R[id].kur?.(); if (!this.acik) { this.acik = true; this.#boy(); this.son = performance.now(); requestAnimationFrame(x => this.#kare(x)); } }
    kapat() { this.acik = false; this.id = this.kat = null; }
    ad(s) { if (s !== this.sarki) { this.sarki = s; this.sarkiT = 0; } }
    vurus(p) { this.enc = Math.max(p, this.enc * 0.999, 0.02); this.ham = p / this.enc; }
    #boy() { const r = this.cv.getBoundingClientRect(); if (!r.height) return; const h = Math.min(r.height * devicePixelRatio, this.tavan); this.cv.height = h; this.cv.width = h * r.width / r.height; this.olcek = this.cv.height / H; W = this.cv.width / this.olcek; this.kat = null; }
    #kare(x) {
      if (!this.acik) return; requestAnimationFrame(y => this.#kare(y)); const f = x - this.son, ara = this.sakin ? 500 : this.ara; if (f < ara - 4 || document.hidden || !this.olcek) return; this.son = x; const dt = Math.min(0.1, f / 1000);
      if (!this.sakin) t += dt; this.sarkiT += this.sakin ? 0 : dt; const h = this.sakin ? 0.4 : sinir((this.ham - 0.25) / 0.7); e += (h - e) * (h > e ? 0.45 : 0.12); this.ham *= 0.9;
      S = this; g = this.c; g.setTransform(this.olcek, 0, 0, this.olcek, 0, 0); g.globalAlpha = 1; g.lineJoin = 'round'; R[this.id].ciz(this.sakin ? 0.001 : dt);
    }
  }
  root.Sahne = Sahne; root.SAHNELER = Object.keys(R);
})(typeof self !== 'undefined' ? self : globalThis);
