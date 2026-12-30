# Mekân

Bilgisayarda çalan her şeyi (Spotify, YouTube, oyun) seçtiğin mekânda çalıyormuş gibi duyurur. Kulaklıkla kullan.

**İndir:** [Mac (M serisi)](https://github.com/yagizcumen/mekan/releases/latest/download/Mekan-Mac.zip) veya [Windows 10/11](https://github.com/yagizcumen/mekan/releases/latest/download/Mekan-Windows-Kurulum.exe)

![Kulüp planında dinleyici ve ses ışınları](docs/kulup.png)

## Kurulum

**Mac** (M serisi, macOS 14.2+): Zip'i aç, `Mekan.app`'i Uygulamalar'a taşı. Uygulama Apple'a kayıtlı bir geliştirici hesabıyla imzalanmadığı için ilk açılışta engellenir. Sistem Ayarları > Gizlilik ve Güvenlik'in altında "Yine de Aç"a bas. "Hasarlı" derse Terminal'de: `xattr -cr /Applications/Mekan.app`. İlk Başlat'ta sistem sesi kaydı izni ister, izin ver.

**Windows** (10 sürüm 2004+ veya 11, 64 bit): Kurulum dosyasını çalıştır. SmartScreen çıkarsa "Ek bilgi" > "Yine de çalıştır".

## Güncelleme

Uygulama açılışta ve 4 saatte bir yeni sürüme bakar. Yeni sürüm varsa bildirim gösterir. Üstteki düğme indirir, kurar ve uygulamayı yeniden açar. (1.3 ve öncesinde bu özellik yok, bir kez elle kurmak gerekir.)

## Kullanım

Başlat'a bas, mekân seç, plandaki kafanı sürükle. "Orijinali dinle"yi basılı tutarak karşılaştır. "Alkışla" odayı tek vuruşla duyurur.

**Gece turu** kulüp kapısından eve kadar sekiz durağı kendi gezdirir (yaklaşık 17 dakika). **Ruh hâlim** sekmesinde nasıl hissettiğini seç, aynı seçeneğe tekrar basınca başka bir yer önerir.

**Overthink** grubundaki mekânlarda yağmur, dalga, saat tıkırtısı gibi arka plan sesleri var, "Ortam" ile ayarlanır. **Kapının ardı**nda "Kapıdan gir"e bas ya da kafanı kapıdan içeri sürükle. **Yağmurda araba**da "Arabadan çık" seni kapıları kapalı arabanın dışına koyar. Efekt az gelirse Yankı ve Ses %200'e kadar çıkar.

**İzle:** Her mekânda tam ekran, hareketli bir sahne açar. Çalan şarkının adı sahnenin içinde görünür. Sağ ve sol ok yer değiştirir, Esc çıkar. Şarkı adı Mac'te Spotify ve Müzik'ten, Windows'ta medya tuşlarına yanıt veren her uygulamadan gelir. Mac ilk seferde izin sorar, vermezsen sahne saati gösterir.

![Yağmurda araba sahnesi, teypte çalan şarkının adı](docs/araba.png)

**Beklenmedik anlar:** Çoğu yerde birkaç dakikada bir bir şey olur: tren gelir, tünele girilir, gök gürler. İzlerken "Bir şey olsun" ile hemen çağırabilirsin. "Ortam" sıfırdaysa ya da uyku kuruluysa olmaz.

**Şarkılar hep bir yerlere aittir zaten:** Bir şarkı çalarken "Buraya ait"e bas, istersen bir cümle yaz. Şarkı yeniden çalınca Mekân oraya geçer, bitince eski yerine döner. Cümlen sahnede şarkının adıyla dönüşümlü görünür. Hepsini üstteki "Şarkılar"dan görür, kaldırır ya da otomatik geçişi kapatırsın.

**Özet:** Beş dakikadan uzun dinlediysen Mekân'ı kapatırken o seansın özeti açılır: ne kadar kaldın, hangi yollardan geçtin, hangi şarkıyla. "Kapat" ya da ikinci kez kapatmak uygulamayı kapatır, "Dinlemeye dön" geri götürür. Üstteki "Özet" o ana kadarkini gösterir. Üç saat içinde yeniden açarsan seans sürer. "Genel özet" bütün seansların toplamıdır, bu bilgisayarda durur, "Ayarlar"dan silinir. Kapanışta görmek istemezsen "Ayarlar"dan kapat.

**Sözler:** Overthink yerlerinde planın altında bir cümle durur ve değişir, izlerken de düzenli aralıklarla belirip kaybolur. Aralığı ve ekranda kalma süresini "Ayarlar"dan ayarlarsın. Tren gelince, gök gürleyince o ana özel olanı çıkar. "Ayarlar"dan kapatabilirsin. Hepsi `src/sozler.js` içinde, İngilizcesi `src/sozler-en.js` içinde. Tür, sanatçının adından `src/tur.js` içindeki listeyle, bulunamazsa yalnızca sakinliği sesinden anlaşılır, internete sorulmaz.

**Hikâyeler:** Overthink yerlerinde izlerken "Hikâyesini anlat" o yerin hikâyesini satır satır getirir. Taşınmış ev'de duvardaki boş ize bir mutfağın resmi geri gelir. "Söyleyemediğin"e yazdığın cümle harf harf göğe dağılır ve hiçbir yere kaydedilmez.

**Erva için:** Gökyüzü görünen her sahnede aynı yıldız durur. Uyku bütün ışıkları söndürür, onu söndürmez. Yıldıza basınca adı kısa süreliğine belirir.

**Dil / Language:** "Ayarlar" > English switches the whole app to English, lines and stories included.

**Uyku:** Üstteki "Uyku" düğmesi 15, 30, 45 ve 60 dakika arasında geçer. Son bölümde müzik uzaklaşır, sonunda çalan şarkı duraklatılır. Duraklatılamazsa Mekân onu susturmaya devam eder. Windows katman modunda müzik kısılmaz, yalnızca sonunda durur.

**Kendi yerim:** Kulaklığı çıkar, hoparlörü aç. Mekân 7 saniyelik bir süpürme çalar, mikrofonla dinler ve odanın dürtü yanıtını hesaplar. Kayıt bilgisayarında kalır. Sessiz bir ortamda, hoparlörden bir iki metre uzakta daha iyi sonuç verir.

**AirPods takibi** (isteğe bağlı, yalnızca Mac): Başını çevirince sahne yerinde kalır, yürüyünce mekânda ilerlersin. Sahne yönü kayarsa "Sahneye bakıyorum"a bas. Denetim Merkezi'ndeki Uzamsal Ses'i kapat, iki efekt üst üste binmesin.

## Windows'ta iki mod

- **Katman modu** (varsayılan): Windows bir uygulamanın diğerlerini susturmasına izin vermediği için yankı, orijinal müziğin üstüne eklenir.
- **Tam mod**: Ücretsiz VB-CABLE sürücüsüyle müziğin tamamı mekândan geçer. Uygulamadaki "Tam mod" düğmesi adımları gösterir.

## Sorun olursa

Mekân 5 saniyede bir kendi işlemci ve bellek kullanımını denetler, bilgisayarı yorarsa kendini durdurur. Olay günlüğü (ses içermez) Windows'ta `%APPDATA%\Mekan\gunluk.txt`, Mac'te `~/Library/Application Support/Mekan/gunluk.txt`.

## Yeni sürüm yayınlamak

1. `package.json` içindeki `version` değerini artır (örneğin `1.5.0`).
2. `SURUMLER.md`'nin üstüne `## 1.5.0` başlığıyla yenilikleri yaz. İlk satır kullanıcıya giden bildirimde görünür.
3. `main` dalına gönder. GitHub paketleri üretip yayınlar, açık uygulamalar en geç 4 saat içinde haber verir.

## Yapan

Yağız Çümen: [GitHub](https://github.com/yagizcumen), [LinkedIn](https://www.linkedin.com/in/yagizcumen)

## Geliştirme

`npm install`, `npm start`, `npm test`, `npm run paket`. Yeni mekân eklemek için `src/venues.js`'e bir satır ekle: ölçüler, frekansa göre sönüm süreleri, yüzey yansıtma katsayıları.

| Dosya | İş |
|---|---|
| `src/ir.js` | Oda dürtü yanıtı: görüntü kaynak yöntemi, küresel kafa modeli, sönümlenen kuyruk |
| `src/engine.js`, `src/worklets.js` | Canlı ses zinciri, tampon, sınırlayıcı, baş takibi |
| `src/tracker.js`, `native/airpods.c` | Sensör okuma, adım algılama |
| `src/main.js` | Sistem sesini yakalama |
| `src/sahne.js` | İzleme sahneleri |
| `src/calan.js` | Çalan şarkının adı, uyku sonunda duraklatma |
| `src/hatira.js` | Şarkı bağları, seans ve özet kartları |
| `src/tur.js` | Şarkının türü |
| `src/sozler.js` | Overthink yerlerinin ve özetin sözleri |
| `src/olay.js` | Beklenmedik anların sesleri |
| `src/olcum.js` | Yankı ölçümü: süpürme, ters evrişim, sönüm süresi |

`native/airpods.node`'u yeniden derlemek için: `clang -bundle -undefined dynamic_lookup -Inative/napi native/airpods.c -o native/airpods.node`
