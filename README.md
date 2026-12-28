# LiftForce — Gym & Weight Tracker

Mobil öncelikli, karanlık temalı, çevrimdışı çalışabilen ve tüm verileri tarayıcıda (`LocalStorage`) saklayan kişisel spor, antrenman ve vücut ağırlığı takip PWA uygulaması.

## Özellikler

- **Esnek Haftalık Program:** Pazartesi–Pazar arası sınırsız gün ekleme, düzenleme, sıralama, hazır şablonlar (PPL, Upper/Lower, Full Body) ve isteğe bağlı antrenman sonu kardiyo kaydı.
- **Aktif Antrenman Modu:** Tek elle kullanım için büyük `+ / -` butonları, ayarlanabilir ağırlık artışı (`±1 / ±1.25 / ±2.5 / ±5 kg`), ısınma seti (`W`) ayrımı, otomatik **PR (Yeni Rekor)** rozeti, **Bir Önceki Antrenman** ipucu, hareket notları, **Wake Lock** ve ses/titreşimli **Dinlenme Sayacı**.
- **Yardımcı Araçlar:** Kas grubu filtreli egzersiz kütüphanesi + özel hareket ekleme, **Barbell Plaka Hesaplayıcı**, canlı kronometre ve yarıda kalan antrenmanı kurtarma (auto-save).
- **İlerleme & Analiz:** Aylık takvim ve gün özetleri, aylık hacim/seri istatistikleri, kas grubu dağılımı grafiği ve **Epley 1RM** dahil hareket bazlı gelişim grafiği.
- **Kilo & Ölçüm Takibi:** Hedef kilo ilerleme çubuğu, haftalık/aylık değişim ve ortalama trend grafiği, isteğe bağlı vücut ölçümleri.
- **Yedekleme & PWA:** JSON Export/Import, Zümrüt Yeşili / Kehribar Turuncu tema vurgusu, `manifest.json` ve Workbox Service Worker ile çevrimdışı kurulum.

## Geliştirme

```bash
npm install
npm run dev
npm test
npm run build
```
