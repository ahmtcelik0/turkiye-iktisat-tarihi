# Türkiye İktisat Tarihi (1838–2026)

Türkiye iktisat tarihi için çalışma sitesi: dönemler, yatay çizelge, kişiler ve partiler, tablolar, hocanın soruları ve test.

Canlı adres: https://turkiye-iktisat-tarihi.celik.dev

## Dosyalar

- `index.html`, `style.css`, `app.js`: sayfa, görünüm ve davranış.
- `data.js`: bütün içerik (`window.D`). Dönemler, olaylar, hükümetler, cumhurbaşkanları, maliye bakanları, İktisat vekilleri (`IV`, 1923–1949), Merkez Bankası başkanları, planlar, seçimler, partiler ve sözlük burada.
  - `RQ`: hocanın tekrar soruları (`set` 1: Osmanlı–1929, `set` 2: 1930–1989). Her soruda sınavda yazılacak cevap (`exam`, kritik ifadeler `<u>` ile altı çizili), puan listesi (`marks`), Türkçe açıklama (`tr`), kısa cevap, anahtar kelimeler ve slayt/kitap notu var.
  - `RQSETS`: Çalış bölümündeki sınav setleri (Midterm 1, Midterm 2; final eklenince `{id:3,...}` ve `set:3` sorular yeter).
- `img/people/`: kişi fotoğrafları. Dosya adı kişinin adından türetilir (ör. `bulent-ecevit.jpg`); aynı adla üzerine yazmak fotoğrafı değiştirir.
- `img/parties/`: parti logoları (`KISALTMA.png`).
- `bump.sh`: CSS ve JS bağlantılarındaki sürüm numarasını yeniler (tarayıcı önbelleği için).
- `wrangler.jsonc`, `.assetsignore`: Cloudflare yayın ayarları.

## Güncelleme ve yayın

```
sh bump.sh
npx wrangler deploy
git add -A && git commit -m "güncelleme" && git push
```
