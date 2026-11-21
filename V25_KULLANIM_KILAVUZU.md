# ViralCut AI v25 kullanım kılavuzu

## Renk

1. **Profesyonel Editör**’ü aç ve zaman çizelgesinden bir video klibi seç.
2. Sağdaki **Renk Stüdyosu** bölümünü aç. Pozlama, ton ve renk tekerleklerini ayarla. Tekerlekleri işaretçiyle veya RGB sayısal girişleriyle düzenleyebilirsin.
3. **RGB eğrileri** içinde Master, Red, Green veya Blue kanalını seç. Grafikte ya da sayısal alanlarda nokta ekle ve taşı. Render, noktalar arasında PCHIP kübik enterpolasyon kullanır.
4. **3B LUT** bölümünde kendi `.cube` dosyanı seç. Desteklenen boyut 2–33 ve giriş/çıkış değerleri 0–1’dir. Yoğunluğu sıfıra çekerek LUT’u geçici olarak devre dışı bırak. Doğrulanmış LUT değerleri projeye gömülür ve özgün LUT taşınsa bile proje açılır.
5. Aynı imleç konumunda **Stüdyo karşılaştırması** seçeneğini değiştir ve önizleme al. Bölünmüş görünümün sol yarısında renk filtresi öncesi, sağ yarısında işlenmiş renk vardır. Ölçümler açıkken histogram, waveform ve vectorscope o anki işlenmiş önizleme karesinden hesaplanır. Proxy kullanıldığında renk farkları olabilir.

Renk ayarını başka klibe kopyalamak için ilk klipte **Rengi kopyala**, hedef klipte **Rengi yapıştır** seç. **Rengi sıfırla** ve geri al/yinele proje düzenlemesi olarak çalışır.

## Ses

1. **Ses Miksajı** içinde her ses katmanının seviyesini ve stereo dengesini ayarla. **Mute** ve **Solo** bağımsızdır.
2. Bir ses klibi seç ve klip filtrelerini ekle. EQ, kompresör, sınırlayıcı, gain, gürültü azaltma, yüksek/alçak geçiren ve LUFS normalizasyonu sıralanabilir ve geçici kapatılabilir.
3. Müzik klibini seç. **Ducking uygula** görünür altyazı katmanlarındaki konuşma aralıklarından düzenlenebilir ses anahtar kareleri oluşturur. Attack ve release saniye cinsindendir. Önceki otomasyon varsa düğme değiştirme işlemini açıkça belirtir. Geri al düğmesi önceki otomasyonu geri getirir.
4. **Master ölçümünü aç** ile miksin seviyesini, sınırlayıcısını ve render sonrası LUFS/dBTP ölçümlerini kullan. **Önizleme ses kanalı** seçerek bir katmanı tek başına dinleyip çıktısının seviyesini ölçebilirsin. Ölçüm işlenmiş aralığın sonucudur.

## AI ve çıktı

- **AI Stüdyo**’da onaylanan kurgunun güvenilir kelime zamanları profesyonel altyazıya taşınır. Metin veya klip uzunluğu değiştirilirse güvenilirliği korumak için o satır cümle zamanına döner.
- Shorts toplu çıktısında `Eğitim-{index}-{ratio}` gibi bir dosya adı şablonu yazılabilir. Bir dosyanın üzerine yazılmasını önlemek için benzersiz bir son ek korunur.
- Profesyonel MP4 dışa aktarma özgün medyayı okur. Renk ve ses önizlemeleri kısa aralıklar halinde işlenir. Tek klipte derin ses filtresi kullanıldığında aralık başlangıcındaki dinamik tepki, tam render’dan farklı olabilir.
