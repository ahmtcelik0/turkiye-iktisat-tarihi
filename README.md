# Türkiye İktisat Tarihi (1838–2026)

Türkiye iktisat tarihi için çalışma sitesi: dönemler, yatay çizelge, kişiler ve partiler, tablolar ve hocanın tekrar soruları.

Canlı adres: https://turkiye-iktisat-tarihi.celik.dev

## Dosyalar

- `index.html`, `style.css`, `app.js`: sayfa, görünüm ve davranış.
- `data.js`: bütün içerik (`window.D`). Dönemler, olaylar, hükümetler, cumhurbaşkanları, maliye bakanları, İktisat vekilleri (`IV`, 1923–1949), Merkez Bankası başkanları, planlar, seçimler, partiler ve sözlük burada.
  - `MAK`: makroekonomik göstergeler (en eskisi 1838'den). Bu bölümü `guncelle.py` üretir, elle düzenlenmez. `b` ilk yıl, `v` yıllık değerler (`null`: veri yok), `k` kaynaklar, `kop` ölçümün değiştiği yıllar. Her gösterge çizelgede ayrı satırdır; dönem özeti, tablo ve kaynak listesi de buradan üretilir.
  - `DET`: olayların ayrıntısı, `"olay başlığı": [neden, ne oldu, sonucu, kaynak]`. Başlık `K`, `EV` ya da dönemlerin (`ERAS`) `events` listesindeki başlıkla aynı olmalı; ayrıntısı olmayan olay yalnız kısa metniyle görünür.
  - `RQ`: hocanın tekrar soruları (`set` 1: Osmanlı–1929, `set` 2: 1930–1989). Her soruda sınavda yazılacak cevap (`exam`, kritik ifadeler `<u>` ile altı çizili), puan listesi (`marks`), Türkçe açıklama (`tr`), kısa cevap, anahtar kelimeler ve slayt/kitap notu var.
  - `RQSETS`: Çalış bölümündeki sınav setleri (Midterm 1, Midterm 2; final eklenince `{id:3,...}` ve `set:3` sorular yeter).
- `img/people/`: kişi fotoğrafları. Dosya adı kişinin adından türetilir (ör. `bulent-ecevit.jpg`); aynı adla üzerine yazmak fotoğrafı değiştirir.
- `img/parties/`: parti logoları (`KISALTMA.png`).
- `guncelle.py`: göstergeleri kaynaklarından çekip `data.js`'i yeniler. `veri/tarihi.json`: artık değişmeyen eski yılların değerleri.
- `GUNCELLEME.md`: siteyi güncelleme kılavuzu.
- `bump.sh`: CSS ve JS bağlantılarındaki sürüm numarasını yeniler (tarayıcı önbelleği için).
- `wrangler.jsonc`, `.assetsignore`: Cloudflare yayın ayarları.

## Görseller

Fotoğraf ve logoların sahibi, lisansı ve kaynağı `GORSELLER.md` dosyasında yazar. Canlı sitede görünen bazı görsellerin serbest lisansı ya da kaynak kaydı olmadığı için bunlar depoda yoktur; yerlerinde baş harfler görünür.

## Güncelleme ve yayın

Adımlar `GUNCELLEME.md` dosyasında.
