# Siteyi güncelleme kılavuzu

Yılda birkaç kez yapmak yeter. En verimli zaman mart sonudur: bir önceki yılın büyüme, enflasyon ve işsizlik rakamları o tarihe kadar yayımlanmış olur.

## 1. Göstergeleri yenile

```
python guncelle.py
```

Bu komut hiçbir şeyi değiştirmez; kaynaklardaki yeni değerlerle sitedekiler arasındaki farkları listeler. Liste makulse yaz:

```
python guncelle.py --yaz
```

- Python 3.9 ya da yenisi yeter, ek paket kurmak gerekmez.
- Dolar kuru ile Merkez Bankası faizi TCMB EVDS'ten gelir ve anahtar ister. Betik anahtarı `EVDS_API_KEY` ortam değişkeninden, yoksa yan klasördeki `../celikezor/.env` dosyasından okur. Anahtarı bu klasöre koyma: depo herkese açıktır.
- Bir kaynak açılmazsa o göstergenin eski değerleri korunur ve `DİKKAT` satırı çıkar. Sonra yeniden çalıştırmak yeter.
- `büyük değişiklik` uyarısı kaynağın geçmişi yeniden hesapladığını gösterir. Uyarıdaki yılı kaynağın sayfasından kontrol etmeden yazma.
- Yalnız tamamlanmış yıllar yazılır; içinde bulunulan yıl gelmez.

Yeni gösterge eklemek için `guncelle.py` içindeki `GOSTERGELER` listesine bir satır ekle. Eski yıllar ayrı bir kaynaktan geliyorsa değerleri `veri/tarihi.json` dosyasına yaz. Satır, tablo, dönem özeti ve kaynak listesi kendiliğinden oluşur; yeni satır çizelgede kapalı başlar.

## 2. Tarihi ve görevdekileri yenile

```
python guncelle.py --yaz --bugun
```

Bu komut "bugün" tarihini ilerletir; görevdeki kişilerin ve süren dönemlerin bitişi de bu tarihtir. Önce şunların değişip değişmediğine bak: cumhurbaşkanı, Hazine ve Maliye bakanı, Merkez Bankası başkanı. Değiştiyse `data.js` içinde:

- `F` (bakanlar) ya da `MB` (Merkez Bankası başkanları) listesinde son kişinin bitiş tarihini yaz,
- altına yeni kişiyi ekle: ad, başlangıç, bitiş (bugünün tarihi). `F` listesinde parti de yazılır.

## 3. Yeni olay ekle

`data.js` içindeki `EV` listesine şu biçimde eklenir:

```
["2027-01-15","Olayın adı","Bir iki cümlelik açıklama.","","kriz"]
```

Dördüncü alan tarihin kesinliğidir (`""` gün, `"m"` ay, `"y"` yıl). Beşinci alan krizlerde `"kriz"`, ötekilerde `""` olur. Sona `"d"` eklenen olay yalnız dönem sayfasında ve kronolojide görünür, çizelgeye girmez. Neden, ne oldu, sonucu ayrıntısı `DET` bölümüne aynı başlıkla yazılır; başlıklar harfi harfine aynı olmalıdır.

`data.js` tek satırlık bir dosyadır. Elle düzenlerken bir virgül bile siteyi bozabilir; bu yüzden olay ve kişi eklemeyi Claude'a yaptırmak daha güvenlidir.

## 4. Bak, sonra yayınla

```
python -m http.server 8765
```

`http://localhost:8765` adresinde Çizelge ve Tablolar bölümlerine bak. Sonra:

```
sh bump.sh
npx --no-install wrangler deploy
git add -A
git commit -m "Veriler güncellendi"
git push origin main
```

`bump.sh` tarayıcıların eski dosyayı göstermemesi içindir, atlanmamalı.
