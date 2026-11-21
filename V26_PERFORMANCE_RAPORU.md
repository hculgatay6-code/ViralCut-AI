# ViralCut AI v26 performans raporu

## Test koşulları

Windows 11 Home Insider Preview (derleme 26340), AMD Ryzen 5 5600, 16 GB sistem RAM’i (16.310 MiB işletim sistemine görünür), RTX 4060 (8.188 MiB) ve NVIDIA 610.88 sürücüsü. Medya işleme FFmpeg 9.0.2 Essentials; masaüstü paketleri Electron 45.3.2. Ölçümler yerel bilgisayarda yürütüldü. Fiziksel Windows 10 / 8 GB testi yapılmadı.

Sistem CPU ortalaması örnek aralığındaki tüm işlemcileri, sistem RAM tepe değeri tüm süreçleri kapsar. Node RSS yalnız servis işleminin yerleşik belleğidir. NVIDIA sensörleri tüm GPU kullanımı ve ayrılmış VRAM’i örnekler. NVENC son H.264 kodlayıcısıdır. Grafik filtreleri ve ASS kompozisyonu ağırlıklı olarak CPU’da yürütülür.

## v25 ve v26 ortak iş yükü

Aynı kontrollü kaynaklar, 720p/30 FPS profili, iki video katmanı, bir ses katmanı ve beş efekt kullanıldı. İlk önizleme sekiz saniye, farklı aralık dört saniye, MP4 dışa aktarma 12 saniyedir. İlk aralığa geri dönüşte iki sürüm de önbellekten çıktı verdi. Tabloda başarılı denemelerin medyanı ve örnek sayısı yer alır.

| İşlem | v25 | v26 |
| --- | ---: | ---: |
| 1080p / 5 dk kaynağında ilk önizleme | 6,219 sn (3) | 6,287 sn (3) |
| 1080p / 5 dk, farklı aralık | 3,528 sn (3) | 3,462 sn (3) |
| 1080p / 5 dk, ilk aralığa önbellekten dönüş | 46 ms (3) | 51 ms (3) |
| 1080p / 5 dk, özgün kaynaktan MP4 | 8,951 sn (3) | 8,970 sn (3) |
| İlk 360p proxy üretimi, CPU | 18,511 sn (1) | 20,406 sn (1) |
| 360p proxy ile sekiz saniyelik bileşik önizleme | 5,622 sn (3) | 5,695 sn (3) |
| 1080p / 30 dk kaynağında ilk önizleme | 6,144 sn (3) | 6,183 sn (3) |
| 4K / 5 dk kaynağında ilk önizleme | 7,998 sn (2) | 7,889 sn (3) |

İlk v25 koşusunda 30 dakikalık kaynağın ikinci aralığı `missingProjectMedia` ile durdu. Aynı kaynakla sonraki iki koşu ve v26 koşuları geçti. İlk koşunun başarıyla tamamlanan işleri tabloda kaldı. Bu çalışma genel hızlanma iddiasını desteklemiyor.

| İlk önizleme | v25 CPU medyanı | v26 CPU medyanı | v25 sistem RAM tepesi | v26 sistem RAM tepesi | v25 / v26 Node RSS tepesi | v25 / v26 GPU tepesi |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1080p / 5 dk | %56 | %50 | 13.709 MiB | 13.597 MiB | 79 / 82 MiB | %2 / %16 |
| 1080p / 30 dk | %47 | %59 | 14.319 MiB | 13.710 MiB | 87 / 91 MiB | %15 / %2 |
| 4K / 5 dk | %58,5 | %54 | 13.819 MiB | 13.653 MiB | 90 / 94 MiB | %9 / %10 |

Ortak iş yükünde ilk önizlemeler NVENC ile kodlandı. Her üç senaryoda ölçülen tepe VRAM her iki sürümde 806 MiB idi. Bu sistem geneli değerleri masaüstü ve diğer açık süreçleri de kapsar. Küçük zaman farkları kontrol edilemeyen sistem yükünden etkilenebilir.

## v26 yaratıcı iş akışı

| İşlem | Dışa aktarma | Önizleme | Aynı karede ortalama mutlak RGB farkı |
| --- | ---: | ---: | ---: |
| Şeffaf PNG, konum, döndürme | 2,367 sn | 1,011 sn | 0,0344 / 255 |
| Onaylı AI kurgusunda şekil, başlık, kelime animasyonu | 1,411 sn | 0,664 sn | 0,0488 / 255 |
| İki saniyelik hareketli elips maske | — | 5,233 sn | Ayrı karelerde maske konumu doğrulandı |

Satırlar hedefli koşudaki tekil CPU ölçümleridir. İlk iki satır dört saniyelik kontrollü kurgu ve aynı anı içeren kısa önizleme kullanır. Şeffaf PNG testi 120 H.264 karesi ve AAC sesi doğruladı. Ses ve görüntü akış süreleri eşleşti. Küçük renk farkı, dosya çözülüp 160×90 RGB örneklerine indirgenerek hesaplandı.

Paketli uygulamada PNG, başlık, Light Flash ve Blur geçişi içeren dört saniyelik 1920×1080 kurgu işlendi. Portable önizleme 26,96 sn, çıktı 25,68 sn. Kurulu sürüm önizleme 26,40 sn, çıktı 26,22 sn. Sonuçlar 120 H.264 kare ve AAC ses içeriyordu. İki pakette de süre farkı 0 ms idi. Bu karşılaştırma paket kullanımına ait tekil ölçümdür. Paketleme ve diğer testler ölçüm döneminde de çalışmıştır.

Gerçek beş dakikalık arşiv konuşmasında kurulu v26 ile AI analizi 47,85 sn, sekiz saniyelik önizleme 9,47 sn ve 28,7 saniyelik 1080×1920 MP4 kaydı 30,16 sn sürdü. Çıktı renk ayarı, EQ, dokuz altyazı klibi ve iki şablon grafiği içerdi. 861 karede ses/görüntü akış süresi farkı 0 ms. Şablon eklenmiş bu iş akışı v25 ile eşdeğer iş yükü oluşturmadığı için hız farkı hesaplanmadı.

## 20 katman ve 500 klip

Kurulu v25 ve v26 aynı otomasyonla birer kez çalıştı. Bir proje açılışı ve 45 kaydırma örneği ölçüldü. Aynı koşudaki önceki efekt akışı ayrıca her iki sürümde sekiz saniye, 1280×720, 240 H.264 kare ve AAC ses üretti.

| İşlem | Kurulu v25 | Kurulu v26 |
| --- | ---: | ---: |
| Projeyi açma ve 20. katmanı gösterme | 137,2 ms | 96,5 ms |
| Kaydırma medyanı | 12,1 ms | 12,1 ms |
| Ölçülen en yavaş kaydırma | 13,1 ms | 13,5 ms |
| Kaydırma boyunca Electron CPU süresi | 0,822 sn | 0,944 sn |
| Kaydırma sonunda renderer çalışma kümesi | 157,9 MiB | 155,9 MiB |
| Önceki efekt akışının sekiz saniyelik önizlemesi | 12,00 sn | 15,80 sn |

Bu tekil masaüstü ölçümü, senaryolar arasındaki sistem yükünü ve render varyansını ayıracak tekrar sayısına sahip değildir.

## Sınırlar

Kısa aralık render önizlemesi kullanılır. Sürekli canlı kompozisyon, oynatma FPS ve düşen kare sayısı ölçülmedi. Kaynak süresi 30 dakika olan örnekte paylaşılan benchmark yalnız seçilen kısa aralığı işler. Otuz dakikanın tamamı için render iddiası yoktur. Beş animasyonlu klip, ayrı animasyonlu altyazı uzun süre testi ve gerçek 8 GB makinede baskı senaryosu için bağımsız ölçüm bulunmuyor.
