# Biraz sen

Partnerin duygusal olarak tıkandığı anları ve onları tetikleyen şeyleri yargılamadan anlamak için tek dokunuşla doldurulan kart uygulaması. Statik bir sitedir; backend gerektirmez.

## Çalıştırma
```
py -3 -m http.server 8771 --directory C:\Users\alike\Projects\anlasilmak
```
Sonra tarayıcıda http://localhost:8771 adresini aç. Dosyaları çift tıklayarak açma; tarayıcı JSON dosyalarını o şekilde yüklemez.

## Yapı
- `data/kartlar/*.json`: 4 alan, her birinde 6 kart. Seçeneklerde `puan` 0–3 arasıdır. `tetikleyici` alanı e-postada ve sonuç ekranında listelenir. `guvenlik: true` olan seçenek acil destek ekranını açar.
- `data/ipuclari.json`: Her alan için sonuç cümlesi ve partnere özel iletişim ipuçları.
- `data/destek.json`: Acil destek ekranının metinleri (112).
- `engine/puanlama.js`: Alan yoğunluğu (puan/en yüksek puan) ve baskınlık yüzdesi (toplamı 100). Geçilen kartlar hesaba katılmaz. Güvenlik işareti gelince `{durduruldu: true}` döner.
- `engine/eposta.js`: Sonuç özetini Web3Forms ile partnerin e-postasına gönderir (alıcı Web3Forms hesabında tanımlı; kodda yalnız herkese açık form anahtarı var).
- `engine/paylas.js`: Paylaşılacak özeti hazırlar; Web Share API ya da panoya kopyalama kullanır.
- `ui/piksel.js`: Piksel kediler, çiçekler, yapraklar ve kalpler (hareket azaltma ayarına uyar).
- `ui/`: Arayüz.

## Paylaşma
Ana yol e-postadır (Web3Forms; yalnızca tarayıcıdan ve alikeremeyigun-max.github.io alan adından çalışır). Yedek yol: "Sonuçları Partnerime Gönder" önce gidecek özeti gösterir. Telefonda sistemin paylaş menüsünü (WhatsApp, Mesajlar, E-posta…) açar, bilgisayarda metni panoya kopyalar. Ham cevaplar hiçbir yere gitmez ve hiçbir şey kaydedilmez.

## Yayınlama
Klasörü GitHub Pages'e koymak yeterli. `noindex` etiketi sayesinde arama motorları sayfayı listelemez.
