# ViralCut AI v26 test raporu

Başlangıç `b14e793b0e7d50de9bd6e71e0fd47ae06e2cec16` ve dal `feature/v26-creative-motion-studio`. Geliştirme ayrı Git çalışma ağacında yapıldı. v25 kaynak ağacı ve önceki paketler korundu.

| Kontrol | Geçen | Başarısız | Atlanan |
| --- | ---: | ---: | ---: |
| Değişiklik öncesi v25 | 119 | 0 | 0 |
| v26 tam otomatik koşu | 125 | 0 | 0 |
| v26 yaratıcı stüdyo hedefli koşu | 6 | 0 | 0 |

TypeScript, lint, Vite üretim derlemesi ve Git diff denetimi geçti. Vite ana paket boyutu uyarısı verdi. İlk hedefli koşuda statik WebP yerine hareketli WebP üreten test komutu düzeltildi ve altı test yeniden geçti.

## Medya ve proje doğrulamaları

- PNG, JPEG ve statik WebP içe aktarıldı. Bozuk dosya, yanlış içe aktarma yolu ve kayıp görsel kontrol edildi. Kayıp görsel yeniden bağlandı. Kaynak PNG’nin baytları değişmedi.
- Şeffaf PNG’nin altında ana video görüldü. Konum, döndürme, uzun süreli gösterim ve yeniden açma sınandı. Önizleme ve MP4 karşılaştırmaları çözülmüş FFmpeg kareleri üzerinden yapıldı.
- Şekil ve hareketli başlık onaylanmış AI zaman çizelgesine uygulandı. Altyazı kelime zamanları korundu. Opaklık ve harf açılma animasyonları gerçek MP4’te kareler arasında değişti.
- Elips maskenin anahtar kareyle hareketi iki ayrı gerçek karede piksel değerleriyle doğrulandı. Klip bölündüğünde maske animasyonu yeni klibin başlangıcına taşındı.
- On yerleşik şablon JSON’a dönüştürülüp şemadan geçti. Geçersiz komut alanı, medya yolu ve biçim dışı renk reddedildi. Şablonun FPS dönüşümü, geri alma ve yineleme doğrulandı.
- Eski timeline, renk/LUT, ses miksajı, bağlantılı ses, proxy, geçiş, altyazı, proje kaydetme ve kurtarma regresyonları tam otomatik koşuda geçti. Yerel Türkçe/İngilizce Whisper ve çok dilli E5 çalıştı. CPU ve NVENC yolları gerçek çıktı üretti.
- Windows masaüstü akışı Playwright ile çalıştırıldı. Video ve PNG içe aktarma, fareyle katmana taşıma, Light Flash ve bulanık geçiş, şablon JSON’u kaydetme/açma, başlık girdisi, proje kaydetme ve yeniden açma kontrol edildi. 1366×768 ve 1920×1080 boyutlarında yatay taşma ölçüldü. Dosya diyaloglarında test dosyalarının yolları otomasyonla seçildi.

## Windows paketleri

Setup EXE ve Portable ZIP 7-Zip bütünlük kontrolünden geçti. Portable ZIP ayrı klasöre çıkarıldı. Her iki paketle video/PNG içe aktarma, katmana sürükleme, efekt, geçiş, şablon ve proje düzenleme yapıldı. Paketli süreçlerin PATH’inden Node.js ve FFmpeg geliştirme yolları çıkarıldı. Uygulama kendi FFmpeg kopyasıyla 1920×1080, 30 FPS, 120 H.264 kare ve AAC ses içeren dört saniyelik MP4 üretti. İki pakette de akış süreleri arasındaki fark 0 ms. Proje kapatılıp yeniden açıldı.

Setup kurulumu, masaüstü kısayolu, kaldırma ve yeniden kurulum geçti. Kurulu ASAR ile paketleme çıktısının SHA-256 değerleri eşleşti. Setup imza durumu `NotSigned`. Portable arşiv de yerel doğrulama dosyasıdır. İki teslimatın SHA-256 değerleri yerel `SHA256SUMS.txt` dosyasındadır.

Kurulu v26 ile beş dakikalık gerçek İngilizce konuşma kaynağında AI analizi iptal edildi ve tekrar başlatıldı. Bir Shorts adayı onaylandı, geri alındı ve yinelendi. Renk pozlaması, ses EQ’su ve iki grafik katmanlı şablon uygulandı. Proje yeniden açıldı. FFprobe 1080×1920, 28,7 sn, 861 H.264 kare ve AAC ses bildirdi. Akış süreleri arasındaki fark 0 ms.

## Kod satırları

`src`, `server`, `desktop` ve `index.html` kapsamındaki uygulama kodu v25’te 15.255, v26’da 15.821 satır. +625 / −59, net +566. Testler, betikler, CI ve derleme yapılandırması da dâhil edildiğinde v25 156 dosyada 20.541, v26 163 dosyada 21.447 satır. Bu kapsamda +973 / −67, net +906. Her iki sürüm aynı yöntemle sayıldı. Electron preload ve kökteki uygulama giriş dosyaları da kapsama alındı. Paket JSON’ları, üçüncü taraf kodu, derlenmiş dosyalar, belgeler ve görseller hariçtir.

## Uyumluluk ve güvenlik

Yeni alanlar v4 proje şemasına isteğe bağlı eklendi. Eski projeler aynı giriş yollarını kullanır. Yeni alanları eski bir uygulama sürümünde yeniden kaydetmek grafik verilerini düşürebilir. Şablon JSON’u boyut, alan, veri ve zaman sınırlarını denetler. Grafik, maske ve animasyonlar doğrulanmış proje verisinden üretilir. Electron sandbox, context isolation ve yerel medya yetkileri korundu. Yeni bağımlılık, AI modeli ve harici medya eklenmedi. Npm üretim bağımlılığı denetimi 0 bildirim döndürdü. Paketli yerel ikililerin lisans ve güvenlik denetimi bu sorgunun kapsamı dışındadır.

Paketlerdeki Gyan FFmpeg 9.0.2 statik GPLv3 derlemesinin upstream kaynak arşivi, konfigürasyonu ve lisans bildirimi mevcut. İlgili bağlı bileşenlerin tam kaynak seti ve derleme materyalleri doğrulanmadı. Bu açık genel dağıtım öncesinde çözülmeli. [Üçüncü taraf bildirimleri](THIRD_PARTY_NOTICES.md)

## Açık kalanlar

- Kesintisiz canlı kompozisyon, motion blur, spin/zoom geçişleri ve maske geometrisinin tamamı için keyframe desteği.
- Şablon içeriğini AI toplu dışa aktarmaya doğrudan bağlama. Mevcut yol onaylanmış planı zaman çizelgesine alıp şablonu orada uygulamaktır.
- Tam renkli emoji garantisi, metin taşmasının tipografik kalite değerlendirmesi ve animasyonlu WebP.
- Fiziksel Windows 10 / 8 GB sistem testi ve tüm uzun yaratıcı iş yükleri için üç tekrarlı ölçüm.

## Değişikliklerin dosya dağılımı

| Alan | Dosyalar |
| --- | --- |
| Grafik ayarları ve zaman çizelgesi | `src/project/CreativeStudio.tsx`, `creative-templates.ts`, `LayeredTimeline.tsx`, `MediaLibrary.tsx`, `AnimationStudio.tsx`, `layer-model.ts`, `model.ts` |
| Katman render motoru, doğrulama ve önizleme | `server/layers.mjs`, `creative-document.mjs`, `creative-document.d.mts`, `creative-render.mjs`, `timeline-document.mjs`, `media.mjs`, `export.mjs`, `ass.mjs` |
| Efekt, altyazı ve AI onayı | `server/effect-document.mjs`, `effect-render.mjs`, `caption-design.mjs`, `caption-design.d.mts`, `src/editor/approved-shorts.ts`, `src/subtitles/CaptionPreview.tsx`, `CaptionStudio.tsx`, `model.ts` |
| Masaüstü, stil ve paket | `desktop/main.mjs`, `preload.cjs`, `projects.mjs`, `src/App.tsx`, `src/styles.css`, `package.json`, `package-lock.json`, `electron-builder.yml`, `.github/workflows/windows-beta.yml` |
| Test ve ölçüm | `tests/v26-creative.test.mjs`, `scripts/verify-v26-creative.mjs`, `verify-v24-auto-editor.mjs`, `verify-v25-studio.mjs`, `benchmark-v22.mjs` |
| Belgeler | `README.md`, `CHANGELOG.md`, `THIRD_PARTY_NOTICES.md` ve üç v26 rapor/kılavuz dosyası |

## v27 için öncelikler

1. Efektli 1080p önizleme ile hareketli maskenin CPU maliyetini düşür. 8 GB Windows 10 üzerinde uzun ve çok katmanlı medya projeleriyle tekrar ölç.
2. Şablonları AI toplu dışa aktarmaya bağla. Varlık seçimi ve katmanlı intro/outro süre düzenini projede sakla.
3. Metin taşma ölçümü, daha geniş altyazı animasyonları, maske ölçeği ve yeni geçişleri kare karşılaştırmalarıyla doğrula.
4. Kamuya açık Windows paketi için kullanılan FFmpeg derlemesinin eksiksiz kaynak setini ve derleme materyallerini erişilebilir kıl.
