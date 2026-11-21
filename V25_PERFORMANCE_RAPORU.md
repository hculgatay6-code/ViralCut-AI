# ViralCut AI v25 performans raporu

## Ölçüm yöntemi

Geliştirme ortamı Windows 11, Ryzen 5 5600, RTX 4060 ve 16 GB sistem RAM’i. Aynı kaynak ve ayarlarla yapılan karşılaştırmalar ile v25’e özgü işlem testleri ayrı değerlendirildi. FFmpeg filtreleri CPU’da, desteklenen koşullarda H.264 kodlama NVENC ile çalıştı. Proxy, özgün medya ve işlenmiş önizleme ayrımı korundu.

## v24 ve v25 ortak iş akışı

Her satır aynı sentetik kaynağın ve beş efektli 720p/30 FPS projenin tek birer denemesidir. Başka işlemler v24 koşusunda sistem kullanımını daha çok yükseltti. Süreler gözlemseldir ve sürüme atfedilebilir hızlanma yüzdesi hesaplanmadı. Özgün MP4 testi 12 saniyelik bir timeline aralığını kodladı.

| İşlem | v24 | v25 |
| --- | ---: | ---: |
| 1080p / 5 dk, ilk 8 sn önizleme | 7,41 sn | 11,24 sn |
| Aynı aralığın önbellekten açılması | 60 ms | 46 ms |
| 1080p / 5 dk, özgün kaynaktan MP4 | 12,28 sn | 9,21 sn |
| 1080p / 5 dk, 360p proxy üretimi | 41,25 sn | 18,57 sn |
| 1080p / 30 dk, ilk 8 sn önizleme | 11,57 sn | 6,14 sn |
| 4K / 5 dk, ilk 8 sn önizleme | 15,51 sn | 7,62 sn |

| v25 ilk önizleme | Ortalama sistem CPU | Tepe sistem RAM | Tepe Node RSS | Tepe GPU | Tepe VRAM |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1080p / 5 dk | %45 | 12.550 MiB | 85 MiB | %9 | 791 MiB |
| 1080p / 30 dk | %52 | 12.437 MiB | 91 MiB | %3 | 791 MiB |
| 4K / 5 dk | %42 | 12.227 MiB | 97 MiB | %2 | 791 MiB |

GPU/VRAM ve sistem RAM değerleri toplam sistem yükünü, Node RSS yalnızca servis işlemini kapsar. Bu satırlarda NVENC seçildi. 8 GB fiziksel sistem performansı bu ölçümden çıkarılamaz.

| 20 katman / 500 klip, 45 örnek | Paketli v24 | Kurulu v25 |
| --- | ---: | ---: |
| Projeyi açıp 20. katmanı gösterme | 135,4 ms | 81,9 ms |
| İki animasyon karesiyle kaydırma medyanı | 12,1 ms | 12,1 ms |
| Azami ölçülen kaydırma gecikmesi | 15,3 ms | 14,0 ms |
| Kaydırma boyunca Electron CPU süresi | 0,964 sn | 0,919 sn |
| Ölçüm sonu renderer çalışma kümesi | 153,0 MiB | 156,5 MiB |

Her sürüm bir kez koştu. v25’in ilk koşusu kurulum sırasında test penceresi kapandığı için tekrarlanarak yukarıdaki kayıt alındı.

## Renk ve ses işlemleri

Kontrollü gerçek FFmpeg çıktısı 1.280 × 720 H.264/AAC, 30 FPS, dört saniye ve 120 kareydi. Renk eğrisi, LUT ve master ses ayarları açıkken çıktı 981.112 bayttı. Aynı medya anında işlenmiş önizleme ile tam MP4 arasında ortalama **0,179/255 RGB kanal farkı** ölçüldü. İşlenmemiş ve işlenmiş kare arasında fark **225,53/255** idi. Test LUT’u bilerek renkleri ters çeviren uç bir örnektir. Ölçüm yaratıcı renk kalitesini veya HDR doğruluğunu değerlendirmez.

Müzik kanalının RMS genliği konuşma öncesinde 0,0628, konuşma sırasında 0,0123, sonrasında 0,0617 idi. Düşüş yaklaşık 14 dB. Diğer kanalın RMS genliği aynı aralıklarda 0,0628, 0,0620 ve 0,0617 idi. Ayrı master ölçümünde test tonu **−24,28 LUFS / −20,18 dBTP** çıktı. Kompresör, EQ ve limiter ayrıca çözülmüş PCM örneklerinde ölçüldü.

Son otomatik test koşusunda renk eğrisi, LUT ve master içeren dört saniyelik CPU çıktısı 6,79 sn, aynı görüntünün iki saniyelik önizlemesi 4,22 sn sürdü. Ducking ve miks testi 2,10 sn’de render edildi. Bu işlevler v24’te eşdeğer ayarlar bulunmadığından ayrı ölçüldü.

Son kurulu v25’te beş dakikalık gerçek arşiv konuşması 41,67 sn’de analiz edildi. Renk ve EQ eklendikten sonra 8 sn önizleme 8,04 sn, 28,7 sn 1080×1920 MP4 kaydetme 25,81 sn sürdü. Akış süreleri arasındaki fark 0 ms. Bu işlem için kontrollü v24 hız karşılaştırması yapılmadı.

## İşleme tanımları

- Pozlama, kodlanmış SDR RGB örneğine `2^EV` çarpanı uygular. Kontrast, orta nokta 0,5 çevresinde `1 + 0,6 × ayar` eğimidir. Parlaklık, aralık 0–1 üzerinde toplamsaldır.
- Gölgeler ve parlak bölgeler için ağırlıklar sırasıyla `(1−x)^2` ve `x^2`, siyah ve beyaz uçlar için altıncı kuvvettir. Lift ve Gain, bu gölge ve parlak bölgelere kanal bazında eklenir. Gamma, kanal üs değerini `2^(−ayar)` ile değiştirir.
- Sıcaklık kırmızı/maviyi ters yönde kaydırır. Tint, yeşil ve macenta dengesini değiştirir. Doygunluk FFmpeg YUV doygunluk çarpanıdır. RGB eğrileri monoton parçalı kübik, LUT tetrahedral enterpolasyon kullanır. LUT yoğunluğu küp düğümlerini özdeş eşleme ile doğrusal karıştırır.
- EQ parametrik merkez frekansı, dB ve Q kullanır. Kazanç ve dBFS eşikleri genliğe `10^(dB/20)` ile çevrilir. Stereo denge diğer kanalı zayıflatır. Ducking, konuşma sınırlarına bağlı doğrusal kazanç anahtar kareleri üretir. LUFS ve true peak işlenmiş AAC’den ölçülür.

FFmpeg belgeleri filtrelerin uygulanışını açıklar. [FFmpeg filtre belgeleri](https://ffmpeg.org/ffmpeg-filters.html)
