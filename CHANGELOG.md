# Değişiklik günlüğü

## v26.0.0

- Bağımsız PNG, JPEG ve statik WebP klipleri, şeffaf PNG bindirmesi ve görsel yeniden bağlama.
- Düzenlenebilir, anahtar kareli başlıklar, dokuz şekil ve alt bantlar. Dikdörtgen ve elips maskelerde kenar yumuşatma ve konum animasyonu.
- On yerleşik yaratıcı şablon, yerel JSON içe/dışa aktarma ve onaylanmış AI Shorts için şablon uygulama.
- Güvenilir kelime zamanlarıyla aktif kelime yakınlaştırma, kenar parlaması, ışık parlaması ve bulanık geçiş.
- Katmanlı önizleme ve MP4’te ortak grafik işleme zinciri. Aralık önbelleği, güncellenen grafik ve maske verilerini dikkate alır.

## v25.0.0

- Klip bazlı renk araçları, Lift/Gamma/Gain, PCHIP RGB eğrileri ve projeye gömülü 3B LUT.
- Aynı aralığın işlenmiş, filtreleri kapalı ve bölünmüş renk önizlemeleri. Önizleme karesinden histogram, waveform ve vectorscope.
- Sıralanabilir ses filtreleri, bağımsız kanal dengesi, master sınırlayıcı, render sonrası LUFS/dBTP ölçümü ve altyazı tabanlı ducking.
- Güvenilir kelime zamanlarını profesyonel zaman çizelgesine taşıma ve ayrı MP4’ler için güvenli ad şablonu.

## v24.0.0

- Yerel Shorts analizinden gelen onaylı kesimleri ayrı video, ses ve altyazı katmanlarına dönüştür. Mevcut kurgunun sonuna ekleme ve tek adımda geri alma.
- Kaynak karelerine bağlı otomatik kadraj, elle kadraj düzeltme, düzenlenebilir yakınlaştırma anahtar kareleri ve ses filtrelerini geri alma.
- 15–60 saniye aralığında özel hedef süre, kaynak ve hedef çözünürlük gösterimi, 9:16/1:1/16:9 toplu dışa aktarma ve eksik çıktıları tekrar deneme.
- Yeni analiz tamamlanıncaya kadar önceki önerileri koru. v23 kurtarma kayıtlarına ve kurulu modellere erişimi sürdür.

## v23.0.0

- Kalıcı koyu/açık tema, panel boyut ve görünürlük tercihleri, klavyeyle boyutlandırma ve düzen sıfırlama.
- Proje Merkezi, aranabilir son proje listesi, üç proje oranı ve kaydedilmemiş değişikliklerde değiştirme onayı.
- Arama, tür filtresi, sıralama, sınırlı küçük resim önbelleği ve görünür satırlarla medya kütüphanesi.
- Zaman çizelgesine sığdırma ve yakınlaştırma kısayolları, katmanlı işleme süresi ve tahmini kalan süre.
- AI Stüdyo’da mevcut Shorts, Yönetmen, altyazı ve Copilot araçlarına ortak gezinme.

## v22.0.0

- Kalıcı 360p, 540p ve 720p düzenleme proxy’leri, disk alanı kontrolü, iptal, yeniden deneme, kaynak değişikliği doğrulaması ve özgün medyaya geri dönüş.
- Aynı aralığa dönüşte yeniden kullanılabilen katmanlı önizleme, 2/4/8 saniye seçimi, döngü ve imleç eşleme. MP4 dışa aktarma özgün medyayı kullanır.
- Proxy ve dalga formu işleri bellek sınırlarına ve öncelik kuyruğuna bağlandı. Performans Merkezi önbellek boyutlarını, etkin işlemleri ve donanım ölçümlerini gösterir.
- Kolay Editör, Profesyonel Editör ve AI Stüdyo geçişleri. Shorts ve Yönetmen planlarını onayla ve düzenlenebilir kesimler olarak Kolay Editör’e ekle.
- Seçili aralıkta LUFS ve true peak ölçümü, yüksek tepe uyarıları, konuşma filtreleri ve ses ayarlarını geri yükleme.
- [Test raporu](V22_TEST_RAPORU.md) · [Performans raporu](V22_PERFORMANCE_RAPORU.md) · [Kullanım kılavuzu](V22_KULLANIM_KILAVUZU.md)

## v21.0.0

- Gerçek FFmpeg renderına bağlı 28 video efekti, sekiz adımlı sıralanabilir zincir, etkinleştirme, kopyalama ve kare bazlı yoğunluk animasyonu.
- Çok katmanlı bileşime bağlı dokuz giriş geçişi, kare bazlı başlangıç ve süre, uygun geçişlerde yön ve yoğunluk.
- 35 hazır paket, kategori ve arama, favoriler, profil içinde özel paketler ve doğrulanmış JSON alışverişi.
- Copilot üzerinden seçili katman klibine sinematik, Gaming RGB, eski film ve çapraz çözünme uygulama.
- v4 proje belgeleri, v1/v2/v3 açma ve mevcut geri alma ile otomatik kayıt. [Test raporu](V21_TEST_RAPORU.md)

## v20.0.0

- Kare hassasiyetinde video/metin konumu, ölçek, döndürme ve opaklık, altyazıda aşamalı metin ve ses klibinde kazanç anahtar kareleri.
- Timeline elmasları, çoklu seçim, kopyala/yapıştır, geri alma ve doğrusal, bekle, Ease ve sürüklenebilir Bézier eğrileri.
- 23 hareket şablonu. Uygun konuşma zamanlarından gelen zoom önerisini düzenlenebilir ölçek karelerine aktarabilme.
- Aynı FFmpeg motoruyla animasyonlu önizleme ve MP4, hazır önizleme aralığında konum değiştirme. NVENC ve CPU kodlama.
- v1/v2 ile uyumlu v3 proje belgeleri, anahtar kare doğrulama ve geri yükleme. [Test raporu](V20_TEST_RAPORU.md)

## v19.0.0

- Kare tabanlı video, ses, altyazı ve metin yolları. Klip taşıma, kenardan kırpma, bölme, birleştirme, snap, ripple, boşluk düzenleme, kopyalama ve ortak geri alma/yineleme.
- Gerçek FFmpeg katman kompozisyonu, Picture-in-Picture, opaklık ve bağımsız ses karışımı. Kısa kompozisyon önizlemesi ile MP4 dışa aktarma aynı filtreleri kullanır.
- v2 proje kaydı, v1 açma ve eski düzeni koruma. Atomik otomatik kayıt, geri yükleme ve medya yeniden bağlama.
- Görünür aralıkla sınırlı çizim, küçük resim önbelleği ve isteğe bağlı ses dalga formu. Sürüm ayrı Windows uygulama kimliğiyle paketlenebilir.
- Testler ve dağıtım durumu için [v19 raporu](V19_TEST_RAPORU.md).

## v18.1-beta

- Otomatik kayıt 5, 15, 30 veya 60 saniyeye ayarlanabiliyor ve kapatılabiliyor.
- İki atomik proje kontrol noktası, v18 kaydından okunabilir geri dönüş ve eksik medya uyarısı eklendi.
- Beklenmedik kapanma işareti ve ayıklanmış yerel JSON tanılama raporu eklendi.
- Ayarlar ve Hakkında bölümü, isteğe bağlı GitHub sürüm kontrolü ve depo, sürümler, Issues kısayolları eklendi.
- Altyazı önizlemesi zaman dizini kullanıyor. Değişmeyen altyazılar oynatma sırasında tekrar dışa aktarma verisine dönüştürülmüyor.
- Açılış kontrolleri paralel çalışıyor. Efekt önizlemesi kısa süreli yerel iş çakışmalarında sınırlı yeniden deneme yapıyor. MP4 iptali temizleme sırasında durum gösteriyor.
- Windows x64 Setup, Portable, SHA-256 dosyası ve elle başlatılan GitHub Actions paketleme adımı hazırlandı.

## v18.0.0

- Yerel YouTube Shorts, TikTok ve Instagram Reels video paketleri, kapak düzenleme, başlık ve içerik taslakları.
- Yerel yayın takvimi ve koşullu YouTube OAuth/yükleme akışı.
