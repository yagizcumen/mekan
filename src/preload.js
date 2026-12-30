const { contextBridge, ipcRenderer } = require('electron');
const dinle = k => f => ipcRenderer.on(k, (_, v) => f(v));
contextBridge.exposeInMainWorld('kopru', {
  platform: process.platform, dil: en => ipcRenderer.send('dil', !!en), yenile: () => ipcRenderer.send('yenile'),
  baslat: () => ipcRenderer.invoke('baslat'), durdur: () => ipcRenderer.invoke('durdur'),
  renk: c => ipcRenderer.invoke('renk', c), ac: k => ipcRenderer.invoke('ac', k),
  takip: a => ipcRenderer.invoke('takip', a), hareket: dinle('hareket'),
  gunluk: m => ipcRenderer.send('gunluk', String(m).slice(0, 300)), koru: dinle('koru'),
  calan: (a, sor) => ipcRenderer.invoke('calan', a, sor), sarki: dinle('sarki'), kapaniyor: dinle('kapaniyor'), ozetli: a => ipcRenderer.send('ozetli', !!a), cik: () => ipcRenderer.send('cik'), vazgec: () => ipcRenderer.send('vazgec'), duraklat: () => ipcRenderer.invoke('duraklat'), ekran: a => ipcRenderer.invoke('ekran', a), mikrofon: () => ipcRenderer.invoke('mikrofon'),
  guncel: { durum: () => ipcRenderer.invoke('guncel'), bak: () => ipcRenderer.invoke('guncel-bak'), kur: () => ipcRenderer.invoke('guncel-kur'), var: dinle('guncel'), ilerleme: dinle('guncel-ilerleme') },
  pcm: dinle('pcm'), yeniden: dinle('yeniden'), hata: dinle('yakalama-hata')
});
