// Ses grafiği: kaynak → bas → [doğrudan evrişim + yankı evrişimi] → ses → sınırlayıcı → kulaklık
class Motor {
  constructor() { this.mod = 'tam'; this.yanki = 1; this.ortam = 0.5; this.calisiyor = false; this.bas = 0.5; this.ses = 0.9; this.orijinal = false; this.gecikme = 0; }
  async kur() {
    if (this.ctx) return;
    this.ctx = new AudioContext({ latencyHint: this.rahat ? 0.02 : 'interactive' });
    await this.ctx.audioWorklet.addModule('worklets.js');
    const c = this.ctx, g = v => new GainNode(c, { gain: v });
    this.kaynak = new AudioWorkletNode(c, 'kaynak', { numberOfInputs: 0, outputChannelCount: [2] });
    this.kaynak.port.onmessage = e => { this.durum = e.data; this.olcum?.(e.data); };
    this.giris = g(1); this.basF = new BiquadFilterNode(c, { type: 'lowshelf', frequency: 95 });
    this.kuru = g(0); this.efekt = g(1); this.alkisKuru = g(0); this.cikis = g(this.ses);
    this.sinir = new AudioWorkletNode(c, 'sinirlayici', { outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit' });
    this.tay = new AnalyserNode(c, { fftSize: 2048, smoothingTimeConstant: 0.5 }); this.kaynak.connect(this.tay); this.kaynak.connect(this.giris); this.kaynak.connect(this.kuru); this.giris.connect(this.basF);
    this.yankiG = g(0); this.yankiG.connect(this.efekt); this.kap = [0, 1].map(() => new BiquadFilterNode(c, { type: 'lowpass', frequency: 21000, Q: -3 }));
    this.olG = g(1); this.ortK = g(1); this.olS = g(1); this.olY = g(1); this.olS.connect(this.cikis); this.olY.connect(this.giris); this.uyF = new BiquadFilterNode(c, { type: 'lowpass', frequency: 21000, Q: -3 }); this.uyG = g(1);
    this.efekt.connect(this.kap[0]).connect(this.kap[1]).connect(this.olG).connect(this.cikis); this.kuru.connect(this.cikis); this.alkisKuru.connect(this.cikis);
    this.tk = new AudioWorkletNode(c, 'takip', { numberOfInputs: 3, numberOfOutputs: 2, outputChannelCount: [2, 2], channelCount: 2, channelCountMode: 'explicit' });
    this.tkD = g(0); this.tkW = g(0); this.tk.connect(this.tkD, 0).connect(this.efekt); this.tk.connect(this.tkW, 1).connect(this.efekt);
    this.cikis.connect(this.uyF).connect(this.uyG).connect(this.sinir).connect(c.destination);
    this.ort = new AudioWorkletNode(c, 'ortam', { numberOfInputs: 0, numberOfOutputs: 2, outputChannelCount: [2, 2] });
    this.ortG = g(0); this.ortY = g(0); this.ort.connect(this.ortG, 0).connect(this.ortK).connect(this.cikis); this.ort.connect(this.ortY, 1).connect(this.giris);
    this.isci = new Worker('ir-worker.js');
    this.isci.onmessage = e => e.data.olay ? this.#olayCal(e.data.olay, e.data.ses) : this.#tak(e.data);
    if (this.venue) this.#uret();
  }
  mekan(v, pos) { this.venue = v; this.pos = pos; if (this.ctx) this.#uret(); }
  #uret() {
    if (this.mesgul) { this.bekleyen = true; return; }
    this.mesgul = true;
    this.isci.postMessage({ venue: this.venue, pos: this.pos, opt: { sr: this.ctx.sampleRate, overlay: this.mod === 'katman', latencyMs: this.gecikme, takip: this.takip } });
    this.uygula();
  }
  yon(a) { this.tk?.port.postMessage({ yon: a }); }
  #gecis(yeni, eski, sure) { // eski ile yeni arasında yumuşak geçiş, sonra eskiyi tamamen sök ki belleği bıraksın
    const t = this.ctx.currentTime;
    for (const s of yeni.son) { s.gain.setValueAtTime(0, t); s.gain.linearRampToValueAtTime(1, t + sure); }
    if (!eski) return;
    for (const s of eski.son) { s.gain.cancelScheduledValues(t); s.gain.setValueAtTime(s.gain.value, t); s.gain.linearRampToValueAtTime(0, t + sure); }
    setTimeout(() => { for (const k of eski.k) { this.basF.disconnect(k); k.disconnect(); k.buffer = null; } for (const s of eski.son) s.disconnect(); eski.k = eski.son = []; }, sure * 1000 + 80);
  }
  #tak({ direct, early, late, lateG, kesim, takip }) {
    const c = this.ctx, g = v => new GainNode(c, { gain: v }), T = !!takip;
    const cv = (ch, mono) => { const b = c.createBuffer(ch.length, ch[0].length, c.sampleRate); ch.forEach((x, i) => b.copyToChannel(x, i)); return new ConvolverNode(c, { disableNormalization: true, buffer: b, ...(mono ? { channelCount: 1, channelCountMode: 'explicit' } : {}) }); };
    if (T) { if (!this.tkBagli) { this.basF.connect(this.tk, 0, 0); this.tkBagli = true; } this.tk.port.postMessage(takip); }
    // Yakın kısım: her yer değişiminde yenilenir (kısa)
    const y = { k: [], son: [], takip: T };
    if (T) { const bos = new Float32Array(early[0].length); [[early[0], early[1], early[3], early[4]], [early[2], bos, early[5], bos]].forEach((ch, i) => { const k = cv(ch), s = g(0); this.basF.connect(k).connect(s).connect(this.tk, 0, i + 1); y.k.push(k); y.son.push(s); }); }
    else { const d = cv(direct), e = cv(early), s = g(0), w = g(0); this.basF.connect(d).connect(s).connect(this.efekt); this.basF.connect(e).connect(w).connect(this.yankiG); y.k.push(d, e); y.son.push(s, w); }
    const sure = !this.aktif ? 0.02 : late && this.yavas ? 2.5 : 0.18; // turda duraklar birbirine karışarak geçer
    if (late) this.yavas = false;
    this.#gecis(y, this.aktif, sure); this.aktif = y;
    // Uzun kuyruk: yalnızca mekân değişince
    if (late) {
      const z = { k: [], son: [] }, ekle = (ch, hedef, giris) => { const k = cv(ch, true), s = g(0); this.basF.connect(k).connect(s).connect(hedef, 0, giris); z.k.push(k); z.son.push(s); };
      const l = this.lateG = g(lateG * 2); // mono indirgeme yarıya böler
      if (T) { const l2 = this.lateG2 = g(lateG * 2); ekle([late[0], late[1]], l, 0); ekle([late[2]], l2, 0); l.connect(this.tk, 0, 1); l2.connect(this.tk, 0, 2); z.bit = [l, l2]; }
      else { this.lateG2 = null; ekle(late, l, 0); l.connect(this.yankiG); z.bit = [l]; }
      const eski = this.kuyruk; this.#gecis(z, eski, sure); if (eski) setTimeout(() => eski.bit.forEach(x => x.disconnect()), sure * 1000 + 120); this.kuyruk = z;
    } else for (const l of [this.lateG, this.lateG2]) l?.gain.setTargetAtTime(lateG * 2, c.currentTime, 0.06);
    const t = c.currentTime; this.kap[0].frequency.setTargetAtTime(kesim || 21000, t, 0.06); this.kap[1].frequency.setTargetAtTime(kesim ? Math.min(18000, kesim * 1.6) : 21000, t, 0.06);
    if (!T && this.tkBagli) { this.basF.disconnect(this.tk); this.tkBagli = false; }
    this.uygula();
    setTimeout(() => { this.mesgul = false; if (this.bekleyen) { this.bekleyen = false; this.#uret(); } }, sure * 1000 + 100);
    this.hazir?.();
  }
  #yg() { return this.yanki <= 0 ? 0 : 1.12 * this.yanki ** 1.3; }
  uygula() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, k = (p, v, s = 0.03) => p.setTargetAtTime(v, t, s), katman = this.mod === 'katman';
    k(this.basF.gain, this.venue ? this.venue.bas * this.bas * 2 : 0);
    const o = this.calisiyor && !this.orijinal && this.venue?.ortam ? (this.ortam * 2) ** 2 : 0; k(this.ortG.gain, o, 0.15); k(this.ortY.gain, o, 0.15);
    this.ort.port.postMessage({ tur: this.venue?.ortam || null });
    k(this.yankiG.gain, this.#yg());
    const tk = this.aktif?.takip ? 1 : 0; k(this.tkD.gain, tk, 0.05); k(this.tkW.gain, tk * this.#yg(), 0.05);
    k(this.efekt.gain, this.orijinal || this.kilit ? 0 : 1); k(this.kuru.gain, this.orijinal && !katman ? 1 : 0);
    k(this.alkisKuru.gain, katman || this.orijinal ? 0.8 : 0); k(this.cikis.gain, this.ses);
  }
  ver(d) {
    let x; const u = d.b;
    if (d.f) x = new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength));
    else { const s = new Int16Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength)); x = new Float32Array(s.length); for (let i = 0; i < s.length; i++) x[i] = s[i] / 32768; }
    const p = this.prob; if (p) { const w = 2 * Math.PI * p.F / d.hiz; for (let i = 0; i < x.length; i += d.kanal, p.n++) { p.a += x[i] * Math.cos(w * p.n); p.b += x[i] * Math.sin(w * p.n); } }
    this.kaynak.port.postMessage({ pcm: x, hiz: d.hiz, kanal: d.kanal }, [x.buffer]);
  }
  // Güvenlik: kendi çıkışımız yakalamaya geri dönüyorsa yankı kendini besler ve öter.
  // Efekt kapalıyken 17 kHz'de çok kısık (-44 dB) bir ton çalıp yakalanan seste arar.
  async geriBeslemeVarMi() {
    const c = this.ctx, F = 17000, bekle = ms => new Promise(r => setTimeout(r, ms));
    const olc = () => { const p = this.prob; this.prob = null; return p.n ? 2 * Math.hypot(p.a, p.b) / p.n : 0; };
    const dinle = () => { this.prob = { a: 0, b: 0, n: 0, F }; };
    for (let tur = 0; tur < 2; tur++) { // iki turda da duyulmadıkça alarm verme
      dinle(); await bekle(300); const once = olc();
      const o = new OscillatorNode(c, { frequency: F }), g = new GainNode(c, { gain: 0 }), t = c.currentTime;
      g.gain.linearRampToValueAtTime(0.006, t + 0.05); g.gain.setValueAtTime(0.006, t + 0.75); g.gain.linearRampToValueAtTime(0, t + 0.8);
      o.connect(g).connect(c.destination); o.start(); o.stop(t + 0.85);
      await bekle(280); dinle(); await bekle(400); const sonra = olc();
      if (!(sonra > 0.003 && sonra > once * 2.2)) return false;
      await bekle(350);
    }
    return true;
  }
  sifirla(hedef) { this.kaynak.port.postMessage({ sifirla: true, hedef }); this.gecikme = (hedef + (this.ctx.baseLatency || 0.01) + (this.ctx.outputLatency || 0.02)) * 1000; }
  async kablo(girisId, cikisId) { // Windows tam mod: sanal kablodan al, kulaklığa ver
    await this.kabloKapat();
    this.akis = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: { exact: girisId }, echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 2 } });
    await this.ctx.setSinkId(cikisId);
    this.kabloK = this.ctx.createMediaStreamSource(this.akis); this.kabloK.connect(this.giris); this.kabloK.connect(this.kuru);
    this.an = new AnalyserNode(this.ctx, { fftSize: 1024 }); this.kabloK.connect(this.an);
  }
  async kabloKapat() { if (!this.akis) return; this.akis.getTracks().forEach(t => t.stop()); this.kabloK.disconnect(); this.akis = this.an = null; await this.ctx.setSinkId(''); }
  // Beklenmedik an: sesi işçide üretilir, gelince müzik ve arka planla birlikte çalar
  olay(id, basladi) { this.olBekle = { id, basladi }; this.isci.postMessage({ olay: id, sr: this.ctx.sampleRate }); }
  #olayCal(id, [L, R]) {
    const w = this.olBekle; if (!w || w.id !== id || this.venue.id !== id || !this.calisiyor) return; this.olBekle = null;
    const c = this.ctx, t = c.currentTime + 0.05, o = OLAY[id], b = c.createBuffer(2, L.length, c.sampleRate); b.copyToChannel(L, 0); b.copyToChannel(R, 1);
    const s = this.olK = new AudioBufferSourceNode(c, { buffer: b }), v = Math.min(1.5, this.ortam * 2);
    this.olS.gain.setValueAtTime(v, t); this.olY.gain.setValueAtTime(v * o.yanki, t); s.connect(this.olS); s.connect(this.olY); s.onended = () => { s.disconnect(); if (this.olK === s) this.olK = null; };
    for (const [p, e] of [[this.olG.gain, o.muzik], [this.ortK.gain, o.ortam]]) { p.cancelScheduledValues(t); p.setValueAtTime(1, t); for (const [q, k] of e || []) if (q) p.linearRampToValueAtTime(k, t + q); }
    s.start(t); w.basladi(); }
  olayDur() {
    this.olBekle = null; const s = this.olK; this.olK = null; if (!this.ctx) return; const t = this.ctx.currentTime;
    for (const p of [this.olG.gain, this.ortK.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(1, t, 0.15); }
    if (s) { for (const p of [this.olS.gain, this.olY.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(0, t, 0.08); } s.stop(t + 0.5); } }
  tayf() { if (!this.tay) return 0; const b = this.tayB ||= new Float32Array(1024), h = this.ctx.sampleRate / 2048; this.tay.getFloatFrequencyData(b); let a = 0, t = 0; for (let i = 2; i * h < 12000; i++) { const g = 10 ** (b[i] / 20); a += g * i * h; t += g; } return t > 1e-6 ? a / t : 0; } // tayfın ağırlık merkezi, Hz
  uyku(k) { if (!this.ctx) return; const t = this.ctx.currentTime; this.uyG.gain.setTargetAtTime((1 - k) ** 2, t, 0.6); this.uyF.frequency.setTargetAtTime(21000 * (350 / 21000) ** k, t, 0.6); }
  gecisSesi(tur) { // pencere mandalı, demir kapı, otobüsün havalı kapısı
    if (tur === 'araba') return this.kapiSesi(); if (!this.ctx || !this.calisiyor || !tur) return; const c = this.ctx, sr = c.sampleRate, sn = { pencere: 0.5, demir: 0.9, hava: 1.5 }[tur], n = Math.ceil(sr * sn), b = c.createBuffer(1, n, sr), x = b.getChannelData(0); let l = 0, h = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, w = Math.random() * 2 - 1, v = (q, d) => t > q ? Math.exp(-(t - q) / d) : 0; l += 0.09 * (w - l); h += 0.5 * (w - h);
      x[i] = tur === 'pencere' ? (h - l) * 0.35 * (v(0, 0.004) + v(0.09, 0.006)) + l * 0.35 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.12) / 0.35))) + l * 1.1 * v(0.44, 0.012)
        : tur === 'demir' ? (h - l) * 0.3 * v(0, 0.006) + l * 1.8 * v(0.12, 0.05) + (Math.sin(2 * Math.PI * 187 * t) + 0.6 * Math.sin(2 * Math.PI * 431 * t) + 0.3 * Math.sin(2 * Math.PI * 903 * t)) * 0.13 * v(0.12, 0.16) : (h - l) * 0.3 * Math.min(1, t / 0.03) * Math.exp(-t * 2.4) + l * 1.5 * v(1.1, 0.04); }
    const s = new AudioBufferSourceNode(c, { buffer: b }), g = new GainNode(c, { gain: 0.5 }); s.connect(g).connect(this.cikis); s.onended = () => g.disconnect(); s.start(); }
  kapiSesi() { // araba kapısı: kilit tıkırtısı ve tok kapanış
    if (!this.ctx || !this.calisiyor) return; const c = this.ctx, sr = c.sampleRate, n = Math.ceil(sr * 0.4), b = c.createBuffer(1, n, sr), x = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, u = t - 0.05, w = Math.random() * 2 - 1; l += 0.05 * (w - l); x[i] = (t < 0.03 ? w * 0.12 * Math.exp(-t / 0.004) : 0) + (u > 0 ? Math.min(1, u / 0.002) * (0.6 * Math.sin(2 * Math.PI * (62 + 50 * Math.exp(-u / 0.02)) * u) * Math.exp(-u / 0.07) + 1.6 * l * Math.exp(-u / 0.045)) : 0); }
    const s = new AudioBufferSourceNode(c, { buffer: b }), g = new GainNode(c, { gain: 0.5 }); s.connect(g).connect(this.cikis); s.onended = () => g.disconnect(); s.start();
  }
  alkis() { // odayı tek vuruşla duyurur
    const c = this.ctx, n = Math.ceil(c.sampleRate * 0.09), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); let lp = 0, hp = 0;
    for (let i = 0; i < n; i++) { const t = i / c.sampleRate; let e = 0; for (const [o, a] of [[0, 0.7], [0.007, 0.8], [0.013, 1]]) if (t >= o) e += a * Math.exp(-(t - o) / (o === 0.013 ? 0.012 : 0.002));
      lp += 0.35 * ((Math.random() * 2 - 1) - lp); hp += 0.06 * (lp - hp); x[i] = (lp - hp) * e; }
    let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) x[i] *= 0.8 / m;
    const s = new AudioBufferSourceNode(c, { buffer: b }); s.connect(this.giris); s.connect(this.alkisKuru); s.start();
  }
}
