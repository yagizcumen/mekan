// AirPods hareket sensörü köprüsü (CMHeadphoneMotionManager, macOS 14+).
// Objective-C çalışma zamanına doğrudan C'den bağlanır, Xcode SDK'sı gerekmez.
#include <dlfcn.h>
#include <stddef.h>
#define NAPI_VERSION 8
#include "node_api.h"
typedef void *id; typedef void *SEL;
typedef struct { double x, y, z, w; } Quat; typedef struct { double x, y, z; } V3;
static id (*getClass)(const char *); static SEL (*sel)(const char *); static void *msg; static id mgr; static double sonT;
#define M(R, ...) ((R (*)(id, SEL, ##__VA_ARGS__))msg)
static int hazirla(void) {
  if (mgr) return 1;
  void *o = dlopen("/usr/lib/libobjc.A.dylib", RTLD_NOW);
  if (!o || !dlopen("/System/Library/Frameworks/CoreMotion.framework/CoreMotion", RTLD_NOW)) return 0;
  getClass = dlsym(o, "objc_getClass"); sel = dlsym(o, "sel_registerName"); msg = dlsym(o, "objc_msgSend");
  id c = getClass("CMHeadphoneMotionManager"); if (!c) return 0;
  mgr = M(id)(M(id)(c, sel("alloc")), sel("init"));
  return mgr != 0;
}
static napi_value sayi(napi_env e, int v) { napi_value r; napi_create_int32(e, v, &r); return r; }
// 0: başladı, 1: desteklenmiyor, 2: izin reddedilmiş
static napi_value baslat(napi_env e, napi_callback_info i) {
  if (!hazirla()) return sayi(e, 1);
  long izin = M(long)(getClass("CMHeadphoneMotionManager"), sel("authorizationStatus"));
  if (izin == 1 || izin == 2) return sayi(e, 2);
  if (!(M(long)(mgr, sel("isDeviceMotionAvailable")) & 0xff)) return sayi(e, 1);
  M(void)(mgr, sel("startDeviceMotionUpdates")); sonT = 0; return sayi(e, 0);
}
static napi_value durdur(napi_env e, napi_callback_info i) { if (mgr) M(void)(mgr, sel("stopDeviceMotionUpdates")); return sayi(e, 0); }
// Yeni örnek varsa [t, qx,qy,qz,qw, ax,ay,az, gx,gy,gz, rx,ry,rz], yoksa null
static napi_value oku(napi_env e, napi_callback_info i) {
  napi_value r; napi_get_null(e, &r); if (!mgr) return r;
  id havuz = M(id)(M(id)(getClass("NSAutoreleasePool"), sel("alloc")), sel("init"));
  id d = M(id)(mgr, sel("deviceMotion"));
  if (d) {
    double t = M(double)(d, sel("timestamp"));
    if (t != sonT) {
      sonT = t; Quat q = M(Quat)(M(id)(d, sel("attitude")), sel("quaternion"));
      V3 a = M(V3)(d, sel("userAcceleration")), g = M(V3)(d, sel("gravity")), w = M(V3)(d, sel("rotationRate"));
      double v[14] = { t, q.x, q.y, q.z, q.w, a.x, a.y, a.z, g.x, g.y, g.z, w.x, w.y, w.z };
      napi_create_array_with_length(e, 14, &r);
      for (int k = 0; k < 14; k++) { napi_value n; napi_create_double(e, v[k], &n); napi_set_element(e, r, k, n); }
    }
  }
  M(void)(havuz, sel("drain")); return r;
}
NAPI_MODULE_INIT() {
  struct { const char *ad; napi_callback f; } F[] = { { "baslat", baslat }, { "durdur", durdur }, { "oku", oku } };
  for (int k = 0; k < 3; k++) { napi_value f; napi_create_function(env, F[k].ad, NAPI_AUTO_LENGTH, F[k].f, NULL, &f); napi_set_named_property(env, exports, F[k].ad, f); }
  return exports;
}
