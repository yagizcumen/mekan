// Sensör örneklerinden baş yönü ve adım çıkarır. Mutlak konum yoktur: adım sayıp baktığın yöne ilerletir.
(function (root) {
  class Izci {
    constructor() { this.sifirla(); }
    sifirla() { this.ref = null; this.yon = 0; this.lp = 0; this.hp = 0; this.son = 0; this.sonAdim = -9; this.aday = 0; this.tepe = -9; this.dip = 9; this.artiyor = false; this.t0 = null; this.donme = 0; }
    ortala() { this.ref = null; }
    // d: [t, qx,qy,qz,qw, ax,ay,az, gx,gy,gz, rx,ry,rz]; dönüş { yon (rad, sola +), adimlar: metre }
    isle(d) {
      const [t, x, y, z, w, ax, ay, az, gx, gy, gz, rx, ry, rz] = d;
      const yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
      if (this.ref === null) this.ref = yaw;
      let f = yaw - this.ref; f = Math.atan2(Math.sin(f), Math.cos(f)); this.yon = f;
      const dt = this.t0 === null ? 0.02 : Math.min(0.1, Math.max(0.001, t - this.t0)); this.t0 = t;
      const dik = -(ax * gx + ay * gy + az * gz) * 9.81, don = Math.hypot(rx, ry, rz); // yukarı ivme, m/s²
      this.lp += (1 - Math.exp(-2 * Math.PI * 3 * dt)) * (dik - this.lp);
      this.donme += (1 - Math.exp(-dt / 0.6)) * (don - this.donme); // baş çevirmek adım değildir
      if (this.donme > 0.9) this.aday = 0;
      const v = this.lp; let adim = 0;
      this.tepe = Math.max(this.tepe, v); this.dip = Math.min(this.dip, v);
      if (this.artiyor && v < this.tepe - 0.35) { // bir tepe tamamlandı
        this.artiyor = false; const g = this.tepe - this.dip, ara = t - this.sonAdim;
        if (g > 0.9 && don < 2.2 && this.donme < 0.9 && ara > 0.28) {
          this.aday = ara < 1.1 ? this.aday + 1 : 1; this.sonAdim = t;
          const boy = Math.min(0.9, 0.42 * Math.sqrt(Math.sqrt(g))); // Weinberg adım boyu
          if (this.aday === 3) adim = boy * 3; else if (this.aday > 3) adim = boy; // ilk 3 ardışık adıma kadar bekle
        }
        this.dip = v;
      } else if (!this.artiyor && v > this.dip + 0.35) { this.artiyor = true; this.tepe = v; }
      return { yon: f, adim };
    }
  }
  root.Izci = Izci; if (typeof module !== 'undefined') module.exports = Izci;
})(typeof self !== 'undefined' ? self : globalThis);
