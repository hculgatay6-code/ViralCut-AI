<p align="center">
  <img src="public/viralcut.svg" width="80" height="80" alt="ViralCut AI logo">
</p>

# ViralCut AI Desktop

**v26.0.0 Creative Motion & Template Studio · Windows x64 · Türkçe / English**

Yerel video düzenleme, otomatik altyazı ve dikey video hazırlama uygulaması.

A local video editor for cutting footage, generating captions, and preparing vertical clips.

[Türkçe](#türkçe) · [English](#english) · [Ekran görüntüleri / Screenshots](#ekran-görüntüleri--screenshots) · [Sürümler / Releases](https://github.com/hculgatay6-code/ViralCut-AI/releases) · [Değişiklik günlüğü / Changelog](CHANGELOG.md)

## v26.0.0 · Creative Motion & Template Studio

**Profesyonel Editör → Medya** bölümünden PNG, JPEG ve statik WebP içe aktar. Görseli bir video katmanına sürükle. **Yaratıcı Stüdyo** ile başlık, şekil ve maske ekle veya on özgün şablondan birini uygula. Düzenlenen grafikler güvenli bir JSON dosyası olarak kaydedilebilir. Katman önizlemesi ve MP4 aynı FFmpeg işleme zincirini kullanır.

Import a still image into the **Professional Editor → Media** panel, then drag it to a video track. Use **Creative Studio** to edit titles, shapes and masks, or add an editable template. Add a template to an approved AI Shorts cut in the same timeline.

[Kullanım kılavuzu](V26_KULLANIM_KILAVUZU.md) · [Test raporu](V26_TEST_RAPORU.md) · [Performans raporu](V26_PERFORMANCE_RAPORU.md)

## v25.0.0 · Professional Audio & Color Grading Studio

Profesyonel Editör’de video klibi seçerek renk tekerleklerini, RGB eğrilerini ve 3B `.cube` LUT’u aç. **Stüdyo karşılaştırması** aynı aralıkta renk ve ses filtreleri kapalı veya bölünmüş renk önizlemesi oluşturur. İşlenmiş kareden histogram, waveform ve vectorscope ölçülür.

Use **Audio Mixer** for independent track level, balance, mute and solo. Add and reorder clip filters, enable master loudness and true-peak measurements, or convert caption speech ranges into editable ducking keyframes. Export uses the layered FFmpeg render path.

[Kullanım kılavuzu](V25_KULLANIM_KILAVUZU.md) · [Test raporu](V25_TEST_RAPORU.md) · [Performans raporu](V25_PERFORMANCE_RAPORU.md)

## v24.0.0 · AI Auto Editor

**AI Stüdyo → Tek Tıkla Shorts** bölümünde yerel analiz başlat. Önerilen kliplerin gerekçelerini incele, kesimleri, sessizlikleri ve altyazı metnini düzenle. Onay düğmesi seçilen kurguyu Profesyonel Editör’e ayrı video, ses ve altyazı katmanları olarak ekler. Tek adımla geri alınabilir. Adaylar ayrı MP4 dosyaları olarak da kaydedilebilir.

Open **AI Studio → One-click Shorts** to analyze local media. Review the candidate scores and edit cut boundaries, pause removal and captions before approving. Approved clips become separate video, audio and caption tracks with one undo step. Individual or batch exports support portrait, square and landscape MP4.

[Kullanım kılavuzu](V24_KULLANIM_KILAVUZU.md) · [Test raporu](V24_TEST_RAPORU.md) · [Performans raporu](V24_PERFORMANCE_RAPORU.md)

## v23.0.0 · Professional UI & Workflow Studio

**Projeler** menüsünden son projelerini ara, dosya aç veya 16:9, 9:16 ve 1:1 proje başlat. Üstteki **Panel düzeni** menüsünden tema ve görünür panelleri değiştir. Panel ayırıcıları fareyle veya ok tuşlarıyla ayarlanır. Tercihler bu Windows profilinde saklanır.

**Open Projects** to search recent edits or choose the aspect ratio for a new project. Resize panels with the pointer or arrow keys on the divider. **Panel layout** controls visibility and theme. In the multitrack timeline, **F** fits the project, **+** and **−** zoom, and arrow keys move the playhead by one frame.

| Profesyonel Editör / Professional Editor | Proje Merkezi / Project Hub |
| --- | --- |
| ![ViralCut AI v23 çok katmanlı editör](docs/screenshots/v23-editor.png) | ![ViralCut AI v23 son projeler](docs/screenshots/v23-project-hub.png) |

Görseller, yerel Windows uygulamasından sentetik video örneğiyle alındı. [Doğrulama raporu](V23_TEST_RAPORU.md) · [Performans raporu](V23_PERFORMANCE_RAPORU.md)

## v22.0.0 · Performance & AI Studio

- **Kolay Editör**, kaynak düzenleme, altyazı, sessizlik ve MP4 araçlarını bir arada tutar. **Profesyonel Editör**, çok katmanlı düzeni açar. **AI Stüdyo**, Shorts ve otomatik kurgu araçlarına geçer.
- Medya panelinde 360p, 540p veya 720p proxy hazırla. Profesyonel düzenleyicide **Önizleme kaynağı** listesinden hazır proxy’leri kullanabilirsin. Son MP4 özgün kaynaklardan üretilir.
- 2, 4 veya 8 saniyelik önizleme seç. Aynı aralığa geri dönüldüğünde doğrulanmış geçici çıktı yeniden kullanılabilir. **Ses Stüdyosu**, seçili aralığın LUFS ve dBTP değerlerini ölçer.
- Türkçe ayrıntılar [kullanım kılavuzunda](V22_KULLANIM_KILAVUZU.md), [test raporunda](V22_TEST_RAPORU.md) ve [performans raporunda](V22_PERFORMANCE_RAPORU.md) yer alır.

Use **Easy Editor** for source edits and **Professional Editor** for the multitrack timeline. **AI Studio** opens the Shorts tools and lets you send approved cuts to Easy Editor. Generate 360p, 540p or 720p editing proxies, switch the preview source, and reuse a rendered timeline range. Final MP4 export reads original media. The download links below point to the published v18.1 Beta.

## v21.0.0 · Effects & Transitions Studio

1. **Katmanlı düzen** içinde bir video klibi seç. Üstteki **Efektler** sekmesi soldaki kütüphaneyi açar. Sağdaki **Efekt stüdyosu** zinciri düzenler.
2. Kütüphaneden bir efekt ekle veya hazır paketi seç. Bir klipte sekiz efekti sıralayabilir, kapatabilir veya silebilirsin. Başlangıç ve bitiş karelerini ayarla. İmleçte yoğunluk anahtar karesi ekleyip eğriyi seç.
3. Aynı izde önceki klibe bitişik bir klibi seçip **Giriş geçişi** ekle. Süresini ve başlangıç karesini düzenle veya zaman çizelgesindeki geçiş şeridini sürükle. Geçiş giriş klibinin içinde gerçekleşir ve ses yolunun zamanını değiştirmez.
4. **Buradan 8 sn önizle** ve **Katmanları MP4 hazırla** aynı FFmpeg işlemesini kullanır. Özel paketler uygulama profilinde tutulabilir ve JSON olarak aktarılabilir.

Select a video clip in **Multitrack editor**. Open **Effects** for the library and edit the stack in **Effects Studio**. Effects can have a frame range and an animated strength envelope. Adjacent clips on the same track support incoming transitions. Use the same composite engine for an eight-second preview or the MP4 export. Projects with effects or transitions save as v4. See the [v21 validation report](V21_TEST_RAPORU.md) for compatibility, measurements and limits.

## v20.0.0

v20, çok katmanlı zaman çizelgesine kare tabanlı animasyon ekledi. Dağıtım ve ölçüm durumu [v20 Türkçe test raporunda](V20_TEST_RAPORU.md) yer alır. Aşağıdaki indirme bağlantıları yayımlanmış v18.1 Beta paketlerine aittir.

v20 added frame-addressed animation to the multitrack timeline. See the [v20 validation report](V20_TEST_RAPORU.md). The download links below point to the published v18.1 Beta packages.

### Animasyon stüdyosu / Animation Studio

1. **Katmanlı düzen** içinde bir klip seç. Sağdaki **Animasyon stüdyosu** bölümünde kanalı seç.
2. İmleci istediğin kareye götür ve **+ Anahtar kare** düğmesini kullan. Değeri ve sonraki kareye uygulanacak eğriyi düzenle. **Cubic Bézier** seçildiğinde grafikte iki tutamaç sürüklenebilir.
3. Zaman çizelgesindeki elmasları sürükleyerek zamanlarını değiştir. Panelde Ctrl veya Shift ile birden çok kare seçebilirsin. Hareket şablonları düzenlenebilir anahtar kareler oluşturur.
4. **Buradan 8 sn önizle** ile birleşik görüntüyü kontrol et. Hazır bölüm içinde imleci değiştirip düğmeye yeniden basmak mevcut önizlemeyi kullanır. **Katmanları MP4 hazırla** aynı kompozisyonu işler.
5. Animasyon eklenen projeler v3 olarak kaydedilir. v1 ve v2 dosyaları açılabilir.

Select a clip in **Multitrack editor**, then choose a channel in **Animation Studio**. Add keyframes at the playhead and choose an outgoing curve. Drag the handles for **Cubic Bézier** or move diamond markers on the timeline. Motion presets generate ordinary editable keyframes. Video, text and captions have position, scale, rotation and opacity channels. Text and captions can reveal graphemes, and audio clips have a gain envelope. **Preview 8 s from playhead** and MP4 export share the compositor. Projects with animation save as v3.

## v19.0.0

Önceki sürümün katmanlı düzenleme ve ölçüm ayrıntıları [v19 test raporunda](V19_TEST_RAPORU.md) yer alır.

See the [v19 test report](V19_TEST_RAPORU.md) for the original multitrack validation.

## Türkçe

### Neler yapabilirsin?

| Özellik | Kullanım |
| --- | --- |
| Çoklu klip düzenleme | MP4 ve WebM aç, önizle, klipleri kes, sırala veya birleştir. |
| Otomatik altyazı | Yerel Whisper ile konuşmayı yazıya dök, metni düzelt, SRT/VTT kaydet veya altyazıyı MP4’e işle. |
| Sessizlik ve ses | Sessizlikleri bul, seçtiğin aralıkları kaldır ve konuşma sesini düzenle. |
| Dikey video | Kadrajı düzenle, Shorts adaylarını incele ve YouTube Shorts, TikTok veya Instagram Reels için ayrı yerel 9:16 paketler oluştur. |
| Dışa aktarma | MP4 olarak kaydet. Uyumlu NVIDIA donanımında NVENC, diğer durumlarda CPU kullanılabilir. |
| Proje ve kurtarma | Projeyi kaydet, yeniden aç, otomatik kayıt aralığını değiştir ve beklenmeyen kapanış sonrası kurtarma kaydını yükle. |

### Professional Timeline 2.0

1. **Projeye video ekle** veya **Proje aç** ile başla. **Katmanlı düzen** seçeneği V1, A1 ve CC1 kanallarını oluşturur.
2. Medyayı sol panelden uyumlu bir katmana sürükle veya medyayı seçip **İmlece ekle**. Bağımsız WAV, MP3 ve M4A dosyaları için **Ses dosyası ekle** seçeneğini kullan.
3. Aynı katmanda klipler çakışamaz. Üstte görünen video katmanları alttakilerin üzerine bindirilir. Klip kenarlarını sürükleyerek kırp. Sağ panelden kare konumunu, ölçeği, opaklığı veya katman sesini ayarla.
4. Ctrl veya Shift ile klipleri birlikte seç. Ctrl+C/V/D kopyalar, yapıştırır ve çoğaltır. S imleçte böler. Delete siler. Ok tuşları imleci bir kare oynatır. Ripple modu aynı katmanda silme ve bitiş kırpma sonrası gelen klipleri kaydırır.
5. **Buradan 8 sn önizle** aynı FFmpeg kompozisyonunun kısa bir bölümünü üretir. **Katmanları MP4 hazırla** ile kompozisyonu bütünüyle dışa aktar.

v1 dosyaları doğrudan açılır. Katmanlı düzeni etkinleştirip kaydedince dosya v2 olur. Önceki klipler, kaynak altyazılar, efektler ve geçişler **Eski düzen** görünümünde saklanır. Katmanlı düzen başlangıçta kareye hizalanmış kesimleri ve düz altyazı bloklarını alır. Eski ve katmanlı düzen bağımsız kurgulardır. Rapor; önizleme, eşzamanlı katman ve sürüm sınırlarını açıklar.

### Yayımlanmış v18.1 Beta paketleri

| Paket | Kullanım |
| --- | --- |
| [Setup EXE](https://github.com/hculgatay6-code/ViralCut-AI/releases/download/v18.1-beta/ViralCut-AI-v18.1-beta-Setup.exe) | Kurulum, masaüstü ve Başlat menüsü kısayolları ve Windows üzerinden kaldırma. |
| [Portable ZIP](https://github.com/hculgatay6-code/ViralCut-AI/releases/download/v18.1-beta/ViralCut-AI-v18.1-beta-Portable.zip) | ZIP’in tamamını klasöre çıkar ve içindeki EXE’yi çalıştır. |
| [SHA-256](https://github.com/hculgatay6-code/ViralCut-AI/releases/download/v18.1-beta/SHA256SUMS-v18.1-beta.txt) | Setup EXE’yi veya ZIP’ten çıkarılan Portable EXE’yi doğrula. |

Windows 10/11 x64 hedeflenir. Windows 11 ve yaklaşık 16 GB RAM ile doğrulandı. Windows 10/8 GB testi bekliyor. Diskte video ve geçici dışa aktarma dosyaları için alan ayır. Node.js ve npm son kullanıcı için gerekmez. Whisper, x64 Visual C++ çalışma zamanına ihtiyaç duyabilir.

1. Setup’ı çalıştır veya Portable EXE’yi aç. İndirdiğin dosyanın SHA-256 değerini doğrula.
2. **Video aç** veya **Projeye video ekle** ile bir dosya seç. Projeyi özgün videolarla birlikte sakla.
3. Otomatik altyazıda **Altyazı** bölümünden doğrulanmış Whisper Base Q5 modelini seç. Görsel ve semantik modeller de ayrı kurulur.
4. **Projeyi dışa aktar** ile MP4 kaydet. Platform paketleri için **Yayın** sekmesini aç.

### Beta ve gizlilik

- Paketler imzasızdır. Yayımlanan 18.1 Beta’nın paketli medya araçları ve dağıtım lisans kapsamı için [güvenlik raporunu](SECURITY_AUDIT.md) ve [üçüncü taraf bildirimlerini](THIRD_PARTY_NOTICES.md) incele. Bilinmeyen kaynaklardan gelen medya dosyalarını bu sürümde açma.
- Yerel düzenleme ve analiz videoyu bir bulut hizmetine göndermez. Proje ve kurtarma dosyaları kaynak yolları ile altyazı metinleri içerebilir. Dışa aktarılan tanılama raporu sınırlı işlem ve hata bilgisi içerir. Uygulama raporu kendiliğinden göndermez.
- Güncelleme kontrolü istek üzerine GitHub’a bağlanır ve kurulum yapmaz. YouTube’a gönderme ayrı OAuth bağlantısı ve açık onay gerektirir. Canlı yayın akışı doğrulanmadı. TikTok ve Instagram’a yükleme elle yapılır. Takvim, uygulama kapalıyken yayın başlatmaz.

## English

### Professional Timeline 2.0

From a project, open **Multitrack editor**. Add video, audio, caption or text tracks. Drag media from the library onto a compatible track or use **Add at playhead**. Higher video tracks composite over lower tracks. Audio tracks have independent volume, mute and solo controls. Drag clip edges to trim, or use frame positions in the inspector. Overlaps within a track are rejected. **Preview 8 s from playhead** and **Render layers to MP4** use the same composition engine.

Version 1 projects remain readable. Saving the multitrack edit creates a version 2 project with the original sequence, effects and captions available in **Legacy sequence**. The layered copy starts from cuts and plain caption blocks. The two edits have independent clip state.

### What you can do

| Feature | Use |
| --- | --- |
| Multi-clip editing | Open and preview MP4 or WebM, trim, split, reorder, and join clips. |
| Automatic captions | Transcribe speech locally with Whisper. Edit captions, save SRT/VTT, or burn captions into MP4. |
| Silence and audio | Detect silence, remove selected intervals, and apply speech audio processing. |
| Vertical clips | Adjust framing, review Shorts candidates, and export separate local 9:16 packages for YouTube Shorts, TikTok, and Instagram Reels. |
| MP4 export | Export with NVENC on supported NVIDIA hardware or use the CPU encoding path. |
| Projects and recovery | Save and reopen projects, configure autosave, and recover after an unexpected exit. |

### Install and use

Windows 10/11 x64 is the target. Windows 11 with about 16 GB of RAM was tested. Windows 10 with 8 GB is pending. Leave free disk space for media and temporary exports. Node.js and npm are unnecessary for the packaged app. Whisper may require the x64 Visual C++ runtime.

1. Run [Setup](https://github.com/hculgatay6-code/ViralCut-AI/releases/download/v18.1-beta/ViralCut-AI-v18.1-beta-Setup.exe) for shortcuts and uninstall support. For a portable copy, extract the [Portable ZIP](https://github.com/hculgatay6-code/ViralCut-AI/releases/download/v18.1-beta/ViralCut-AI-v18.1-beta-Portable.zip) and run the EXE. The [checksums](https://github.com/hculgatay6-code/ViralCut-AI/releases/download/v18.1-beta/SHA256SUMS-v18.1-beta.txt) cover the installer and the extracted portable EXE.
2. Open a video or add videos to a project, then edit in the timeline. Keep the original media accessible.
3. Choose a verified local Whisper Base Q5 file in **Subtitles** for transcription. Visual and semantic models are separate.
4. Export your project to MP4 or use **Publishing** to create platform packages.

### Beta and privacy

- The Windows packages are unsigned. See the [security audit](SECURITY_AUDIT.md) and [third-party notices](THIRD_PARTY_NOTICES.md) for the published build’s media-tool review and distribution status. Use trusted media inputs with this version.
- Local editing and analysis run on the device. Projects and recovery files can contain media paths and caption text. Diagnostic exports contain limited event and error data. The app does not send reports automatically.
- Version checks contact GitHub on demand and never install updates. YouTube upload requires a separate OAuth connection and final confirmation. Live publishing is unverified. TikTok and Instagram uploads are manual. The calendar does not publish when the app is closed.

## Ekran görüntüleri / Screenshots

Gerçek Windows v18.1 Beta arayüzünden, test videosuyla alınmıştır.

Captured from the Windows v18.1 Beta app with a test video.

| Editör / Editor | Yayın Stüdyosu / Publishing Studio |
| --- | --- |
| ![ViralCut AI editor with two clips in the timeline](docs/screenshots/viralcut-editor.png) | ![Publishing Studio with three platform profiles](docs/screenshots/viralcut-publishing.png) |

## Hata bildirimi ve katkı / Issues and contributions

Tekrar üretilebilen kullanım hataları için Windows sürümünü, uygulama sürümünü, beklenen sonucu ve kısa adımları yaz. Katkı önerisini önce bir Issue’da tartış; bir PR açarken yapılan değişikliğin testini paylaş. Videoları, proje dosyalarını, erişim anahtarlarını ve kişisel bilgileri Issue’lara ekleme. Güvenlik bulguları için [özel bildirim politikasını](SECURITY.md) kullan.

For normal bugs, include Windows and app versions, the expected result, and short reproduction steps. Discuss contributions in an issue first and include test results in your PR. Keep media files, projects, keys, and personal information out of issues. Use the [private disclosure policy](SECURITY.md) for security findings.

[GitHub Issues](https://github.com/hculgatay6-code/ViralCut-AI/issues) · [Kurulum ve geliştirme / Development](docs/DEVELOPMENT.md) · [Test raporu / Test report](V18_1_BETA_TEST_RAPORU.md)

## Lisans / License

ViralCut AI’ın uygulama kodu için [beta lisansı](LICENSE), üçüncü taraf bileşenler için [kendi lisansları](THIRD_PARTY_NOTICES.md) geçerlidir.

The [beta license](LICENSE) covers the application. Bundled dependencies follow their [own licenses](THIRD_PARTY_NOTICES.md).
