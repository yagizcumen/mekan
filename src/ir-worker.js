importScripts('ir.js', 'olay.js');
let ad = '', gec = null;
onmessage = ({ data: { venue, pos, opt, olay, sr } }) => {
  if (olay) { const ses = olayUret(olay, sr); return postMessage({ olay, ses }, ses.map(a => a.buffer)); }
  const k = venue.id + opt.sr + !!opt.takip, yeni = k !== ad; let gonder = null;
  if (yeni) { const g = MekanIR.makeLate(venue, opt); gonder = g.late; gec = { e: g.e, e0: g.e0 }; ad = k; }
  const r = MekanIR.makeNear(venue, pos, opt, gec);
  postMessage({ ...r, late: gonder }, [...r.direct, ...r.early, ...(gonder || [])].map(a => a.buffer));
};
