# ViralCut AI v25 test raporu

Başlangıç dalı `feature/v24-ai-auto-editor`. Başlangıç commit’i `6e017bfb1c75c90a3017c29fac4836e00f9a0349`. Değişiklik öncesi v24 otomasyonu **111/111** geçti, başarısız ve atlanan test bulunmadı.

Son v25 otomatik koşusu **119/119** geçti. Başarısız 0, atlanan 0. TypeScript, Vite üretim derlemesi ve lint geçti. Vite ana paket boyutu uyarısı verdi. Klip düzeninde 1366×768 ve 1920×1080 için renk ve ses paneli taşma kontrolleri geçti.

Satır sayımı `src`, `server`, `desktop`, `scripts`, `tests` ve `.github` altındaki izlenen kod ve iş akışı dosyalarındadır. **151 dosya, 20.320 satır**. Uygulamanın `src`, `server` ve `desktop` bölümleri 15.152 satır. Başlangıca göre bu kapsamda +1.202 / −45 satır, net **+1.157**. Bağımlılıklar, paket kilidi, derlenmiş çıktılar ve belgeler sayımın dışındadır.

## Yeni doğrulamalar

| Alan | Denenen davranış |
| --- | --- |
| Renk | Pozlama ve ton kontrolleri, Lift/Gamma/Gain, dört kanal eğri şeması, gerçek kare farkı, önce/sonra ve bölünmüş görüntü |
| LUT | Geçersiz dosya reddi, doğrulanmış verinin projeye gömülmesi, kaydetme/açma ve FFmpeg render |
| Ses | Gain, EQ, kompresör, limiter, gürültü azaltma ve geçiren filtrelerin gerçek FFmpeg’de çalışması, LUFS/dBTP ölçümü |
| Miks | Stereo denge, tek kanal önizleme ölçümü, düzenlenebilir ducking ve başka kanaldaki sesin korunması |
| Önizleme | Değişen klip aralığında yeniden render, ilgisiz aralıkta önbellek isabeti, gerçek histogram/waveform/vectorscope analizi |
| Proje | Önceki proje şemaları, kaydetme/açma/kurtarma, geri alma, kaynak dosyanın bayt düzeyinde korunması |
| AI | Altyazı kelime sürelerinin kesim sonrası taşınması, güvenli toplu dosya adı, önceki AI ve proxy regresyonları |

İlk toplu v25 testinde, bölünen eski klibe gereksiz boş kelime alanı eklenmesi karşılaştırma testini bozdu. Alanın kaldırılmasıyla etkilenen zaman çizelgesi ve stüdyo testleri yeniden geçti.

## Windows paketleri

Son Setup EXE ve Portable ZIP arşiv bütünlüğü kontrolünden geçti. Setup ile kurulum, renk ve miks ayarları, MP4 kaydetme, projeyi kapatıp yeniden açma, kaldırma ve yeniden kurulum doğrulandı. Paket içindeki uygulama ve son kurulumun uygulama arşivleri aynı SHA-256 değerini verdi. Masaüstü kısayolu oluştu. Portable ZIP ayrı bir dizine çıkarıldı ve Node.js içermeyen PATH ile renklendirme, EQ, ducking, kayıt ve yeniden açma testi geçti.

İki paket de kontrollü video ile 1280×720, 120 H.264 karesi ve AAC ses içeren MP4 oluşturdu. Akış süreleri arasındaki fark 0 ms idi. Son Setup ve Portable imzasızdır. Dosya kontrol toplamları teslimat klasöründeki `SHA256SUMS.txt` dosyasındadır.

Gerçek beş dakikalık arşiv konuşması üzerinde geliştirme çalıştırıcısı ve son kurulu v25 ayrı ayrı test edildi. AI analizini iptal edip yeniden başlatma, planı onaylama, renk ve EQ ekleme, MP4 kaydetme ve projeyi yeniden açma geçti. Sonuç 1080×1920, 28,7 saniye, 861 kare ve 0 ms akış süresi farkıydı. Paket üzerinde ilk denemelerde yerel servis hatası ve eşzamanlı kurulum sırasında kapanan test penceresi görüldü. Kurulum tamamlandıktan sonra tek başına çalıştırılan son senaryo geçti.

## Güvenlik ve dağıtım

Electron bağlam yalıtımı, sandbox ve süreç sınırı korundu. Kullanıcı LUT yolu FFmpeg’e gönderilmez. Yerel doğrulanmış sayılar render çalışma dizininde geçici küp oluşturmak için kullanılır. Renk ve miks ayarları izinli filtreler ve sınırlandırılmış sayılar üzerinden render edilir. Yeni npm bağımlılığı, model veya ücretli servis eklenmedi.

Windows yerel paketleri, önceden belgelenmiş Gyan FFmpeg 9.0.2 Essentials GPLv3 statik derlemesini kullanır. Bağlı bileşenler, yamalar ve yapım betiklerinin eksiksiz *Corresponding Source* olarak sunulması henüz doğrulanmadı. Kurulum ve taşınabilir arşiv yerel doğrulama içindir. [Üçüncü taraf bildirimleri](THIRD_PARTY_NOTICES.md)

## Bilinen eksikler ve v26 öncelikleri

- Tam kaynak boyunca, henüz onaylanmamış AI planını saklayan bağımsız belge, kesim başına açıklama ve genişletilmiş Copilot kapsamı.
- Tam zamanlı canlı miks ölçeri ve farklı başlangıç aralıklarında durum tutan ses filtrelerinin örnek düzeyinde eşitliği. Mevcut ölçüm işlenen aralıkla sınırlıdır.
- HDR, geniş gamut ve 33’ten büyük veya 0–1 dışı .cube desteği. Mevcut panel işlenmiş SDR önizleme karesini ölçer.
- Fiziksel Windows 10 / 8 GB testi, daha uzun bir miks dayanıklılık testi ve dağıtım için uygun FFmpeg kaynak seti.
