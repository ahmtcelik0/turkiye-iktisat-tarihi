# Türkiye İktisat Tarihi (1838–2026)

Türkiye iktisat tarihi için çalışma sitesi: dönemler, yatay çizelge, kişiler ve partiler, tablolar, hocanın soruları ve test.

Canlı adres: https://turkiye-iktisat-tarihi.celik.dev

## Dosyalar

- `index.html`, `style.css`, `app.js`: sayfa, görünüm ve davranış.
- `data.js`: bütün içerik (`window.D`). Dönemler, olaylar, hükümetler, cumhurbaşkanları, bakanlar, Merkez Bankası başkanları, planlar, seçimler, partiler, sözlük ve sorular burada.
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
