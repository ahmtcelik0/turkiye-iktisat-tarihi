#!/usr/bin/env python3
"""Makroekonomik göstergeleri kaynaklarından çeker ve data.js içindeki MAK bölümünü yeniler.

  python guncelle.py            yalnız farkları gösterir, dosyaya dokunmaz
  python guncelle.py --yaz      farkları data.js'e yazar
  python guncelle.py --bugun    sitedeki "bugün" tarihini de bugüne çeker (--yaz ile birlikte)

Eski yıllar veri/tarihi.json dosyasında sabittir; yeni yıllar Dünya Bankası, IMF ve TCMB EVDS'ten gelir.
Ek paket gerekmez. Ayrıntı: GUNCELLEME.md
"""
import datetime, json, os, re, ssl, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

KOK = Path(__file__).resolve().parent
BUGUN = datetime.date.today()
SON = BUGUN.year - 1  # yalnız tamamlanmış yıllar yazılır


# ---------- kaynaklar ----------
def indir(url, basliklar=None, eski_tls=False):
    ctx = ssl.create_default_context()
    if eski_tls:  # EVDS sunucusu eski TLS yeniden bağlanmasını istiyor; sertifika denetimi açık kalır
        ctx.options |= getattr(ssl, "OP_LEGACY_SERVER_CONNECT", 4)
    son_hata = None
    for _ in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=basliklar or {}), timeout=40, context=ctx) as r:
                return json.loads(r.read())
        except Exception as h:
            son_hata = h
    raise son_hata


def db(kod, bolen=1):
    """Dünya Bankası göstergesi, Türkiye, yıllık."""
    s = indir(f"https://api.worldbank.org/v2/country/TUR/indicator/{kod}?format=json&per_page=300")[1]
    return {int(x["date"]): x["value"] / bolen for x in s if x["value"] is not None}


def imf(kod):
    """IMF World Economic Outlook, Türkiye, yıllık (son yıl tahmin olabilir)."""
    s = indir(f"https://www.imf.org/external/datamapper/api/v1/{kod}/TUR")["values"][kod]["TUR"]
    return {int(y): v for y, v in s.items() if v is not None}


def evds_anahtari():
    k = os.environ.get("EVDS_API_KEY")
    dosya = KOK.parent / "celikezor" / ".env"
    if not k and dosya.exists():
        m = re.search(r'^EVDS_API_KEY=["\']?([^"\'\r\n]+)', dosya.read_text(encoding="utf-8"), re.M)
        k = m and m.group(1)
    if not k:
        raise RuntimeError("EVDS anahtarı yok (EVDS_API_KEY ortam değişkeni)")
    return k.strip()


def evds(kod, islem, ilk):
    """TCMB EVDS serisi, yıllık: islem avg (ortalama) ya da last (yıl sonu)."""
    u = (f"https://evds3.tcmb.gov.tr/igmevdsms-dis/series={kod}&startDate=01-01-{ilk}&endDate=31-12-{SON}"
         f"&type=json&frequency=8&aggregationTypes={islem}")
    a = kod.replace(".", "_")
    return {int(x["Tarih"]): float(x[a]) for x in indir(u, {"key": evds_anahtari()}, True)["items"] if x.get(a)}


# ---------- göstergeler ----------
DBL = "https://data.worldbank.org/indicator/%s?locations=TR"
OSM = "https://www.nbs.rs/export/sites/NBS_site/documents/publikacije/konferencije/seemhn_dctf/IV._OTTOMAN.pdf"
TUR = "https://www.nbs.rs/export/sites/NBS_site/documents/publikacije/konferencije/seemhn_dctf/IX._TURKEY.pdf"
SBB = "https://www.sbb.gov.tr/ekonomik-ve-sosyal-gostergeler/"
TUIK = "https://web.archive.org/web/20200126005740/http://www.tuik.gov.tr/PreIstatistikTablo.do?istab_id=621"
IFS = "https://db.nomics.world/IMF/IFS"
FPP = "https://www.imf.org/external/datamapper/datasets/FPP"
WEO = "https://www.imf.org/external/datamapper/%s/TUR"
EVDS = "https://evds3.tcmb.gov.tr/"
OSMK = "Güneydoğu Avrupa merkez bankaları ortak veri cildi (SEEMHN), Tunçer ve Pamuk"
TURK = "SEEMHN, TCMB'den Görmez ve Yiğit"

# id, n: ad, u: birim (yoksa %), ul: satır adındaki birim, o: dönem özetinde öne çıkan uç, dp: ondalık,
# bas: canlı kaynağın ilk yılı, cek: canlı kaynak, kop: ölçümün değiştiği yıllar, d: tanım, x: not, k: [yıllar, kurum, tablo, bağlantı]
GOSTERGELER = [
 dict(id="enf", n="Enflasyon", o="max", dp=1, bas=1960, cek=lambda: db("FP.CPI.TOTL.ZG"), kop=[1924, 1951, 1954],
  d="Tüketici fiyatlarının bir önceki yıla göre ortalama artışı.",
  x="Yıllık ortalamadır; haberlerde geçen oran çoğu kez yıl sonu değeridir (2022'de ortalama %72,3, yıl sonu %64,3). 1914'e kadarki ve 1951–53'teki değerler yalnız İstanbul'un fiyatlarıdır. 1915–23 ve 1948–50 için aynı ölçüde bir seri bulunamadı; Birinci Dünya Savaşı enflasyonu bu yüzden grafikte yok. Ders kitapları çoğu kez toptan eşya fiyatlarını (TEFE) kullandığı için rakamları farklı olabilir.",
  k=[["1841–1914", OSMK, "Tablo OE5, İstanbul tüketici fiyatları", OSM], ["1924–1947", TURK, "Tablo TR5, tüketici fiyat endeksi", TUR],
     ["1951–1953", "Strateji ve Bütçe Başkanlığı", "Tablo 6.1, İstanbul geçinme endeksi", SBB], ["1954–1959", "IMF, International Financial Statistics", "Tüketici fiyatları, DBnomics üzerinden", IFS],
     ["1960–", "Dünya Bankası", "FP.CPI.TOTL.ZG", DBL % "FP.CPI.TOTL.ZG"]]),
 dict(id="buy", n="Büyüme", o="min", dp=1, bas=1961, cek=lambda: db("NY.GDP.MKTP.KD.ZG"), kop=[1961],
  d="Enflasyondan arındırılmış milli gelirin (reel GSYH) bir önceki yıla göre değişimi.",
  x="1924–60 değerleri TÜİK'in eski milli gelir serisidir. Maddison Projesi aynı yıllar için ortalama 1,8 puan farklı sonuç verir (1929 burada %21,5, Maddison'da %16,0). Kitaplardaki GSMH serisiyle de fark edebilir: 1994 burada -%4,7, Boratav'da -%6,1; 2001 burada -%5,5, Boratav'da -%5,7.",
  k=[["1924–1960", "TÜİK, Strateji ve Bütçe Başkanlığı üzerinden", "Tablo 1.10, GSYH büyüme hızları", SBB], ["1961–", "Dünya Bankası", "NY.GDP.MKTP.KD.ZG", DBL % "NY.GDP.MKTP.KD.ZG"]]),
 dict(id="kur", n="Dolar kuru", u="TL", o="uc", dp=None, log=1, bas=1950, cek=lambda: {y: v * 1e6 for y, v in evds("TP.DK.USD.A.YTL", "avg", 1950).items()},
  d="Bir ABD dolarının yıllık ortalama fiyatı.",
  x="2005'te paradan altı sıfır atıldı. 2004 ve öncesi eski lirayla yazılır; grafikte bütün yıllar aynı birime çevrilmiştir. Ölçek logaritmiktir: her ana çizgi bir öncekinin yüz katıdır, yoksa 1980 öncesi düz bir çizgi görünürdü. 1948 ve 1949 için yıllık değer bulunamadı.",
  k=[["1923–1947", TURK, "Tablo TR3, döviz kurları", TUR], ["1950–", "TCMB EVDS", "TP.DK.USD.A.YTL, döviz alış, yıllık ortalama", EVDS]]),
 dict(id="iss", n="İşsizlik", o="max", dp=1, bas=1988, cek=lambda: db("SL.UEM.TOTL.NE.ZS"), kop=[1988],
  d="İş arayıp bulamayanların işgücüne oranı.",
  x="Düzenli işgücü anketi 1988'de başladı; önceki yıllar kurum tahminidir ve kaynaklar arasında birkaç puan oynar (1983 burada %8,2, Dünya Bankası'nda %12,1). İş aramaktan vazgeçenler sayılmaz; geniş tanımlı işsizlik daha yüksektir (Boratav: 2008–15 ortalaması dar %10,8, geniş %17,3).",
  k=[["1980–1987", "Strateji ve Bütçe Başkanlığı", "Tablo 8.7, istihdam göstergeleri", SBB], ["1988–", "Dünya Bankası, TÜİK işgücü anketinden", "SL.UEM.TOTL.NE.ZS", DBL % "SL.UEM.TOTL.NE.ZS"]]),
 dict(id="but", n="Bütçe dengesi", o="min", dp=1, bas=2000, cek=lambda: imf("GGXCNL_NGDP"), kop=[1936, 2000],
  d="Devletin geliri ile gideri arasındaki farkın milli gelire oranı. Eksi değer bütçe açığıdır.",
  x="Üç bölümün kapsamı farklıdır, birebir karşılaştırılamaz; 1924–35 konsolide bütçenin milli gelire (GSMH) oranıdır. Boratav ile Kazgan'ın kullandığı KKBG, KİT'leri de kapsar ve daha yüksektir (1993'te %12,1). 1936–47 arasında bazı yıllar için veri yok.",
  k=[["1924–1935", "Strateji ve Bütçe Başkanlığı", "Tablo 5.7 (bütçe) ve 1.13 (GSMH)", SBB], ["1936–1999", "IMF, Public Finances in Modern History", "Gelir ile gider farkı", FPP], ["2000–", "IMF, World Economic Outlook", "GGXCNL_NGDP, son yıl tahmin olabilir", WEO % "GGXCNL_NGDP"]]),
 dict(id="car", n="Cari denge", o="min", dp=1, bas=1974, cek=lambda: db("BN.CAB.XOKA.GD.ZS"), kop=[1974],
  d="Dış ticaret, turizm, faiz ve benzeri işlemlerde ülkeye giren ile çıkan dövizin farkının milli gelire oranı. Eksi değer cari açıktır ve dış borç ya da yabancı sermayeyle kapatılır.",
  x="1960–73, TCMB'nin dolar cinsinden cari dengesinin Dünya Bankası GSYH'sine bölünmesiyle bulundu. Kriz yıllarında ithalat düştüğü için denge çoğu kez artıya geçer (1994, 1998, 2001, 2019).",
  k=[["1960–1973", "TCMB, Strateji ve Bütçe Başkanlığı üzerinden", "Tablo 3.9, ödemeler dengesi", SBB], ["1974–", "Dünya Bankası", "BN.CAB.XOKA.GD.ZS", DBL % "BN.CAB.XOKA.GD.ZS"]]),
 dict(id="fai", n="Merkez Bankası faizi", o="max", dp=1, bas=2002, cek=lambda: evds("TP.BISPOLFAIZ.TUR", "last", 2002), kop=[1964, 2002],
  d="Merkez Bankası'nın bankalara uyguladığı temel faiz: 2001'e kadar reeskont (iskonto) oranı, sonra politika faizi.",
  x="Yıl sonu değeridir. Reeskont oranı 1980'den sonra piyasa faizinin gerisinde kalabiliyordu; iki bölüm aynı araç değildir. 1948–63 için veri bulunamadı.",
  k=[["1932–1947", TURK, "Tablo TR2, resmî iskonto oranı", TUR], ["1964–2001", "IMF, International Financial Statistics", "İskonto oranı, DBnomics üzerinden", IFS], ["2002–", "TCMB EVDS (BIS politika faizi serisi)", "TP.BISPOLFAIZ.TUR", EVDS]]),
 dict(id="kbo", n="Kamu borcu", o="max", dp=1, bas=2000, cek=lambda: imf("GGXWDG_NGDP"), kop=[1948, 2000],
  d="Devletin iç ve dış borcunun milli gelire oranı.",
  x="1934–47 iç ve dış borcun GSMH'ye oranıdır; IMF aynı yıllar için daha yüksek değer verir (1943 burada %14,3, IMF'de %25,3). 1951–53 için veri yok.",
  k=[["1934–1947", TURK, "Tablo TR4 (borç) ve TR6 (GSMH)", TUR], ["1948–1999", "IMF, Public Finances in Modern History", "Kamu borcu", FPP], ["2000–", "IMF, World Economic Outlook", "GGXWDG_NGDP, son yıl tahmin olabilir", WEO % "GGXWDG_NGDP"]]),
 dict(id="dbo", n="Dış borç", o="max", dp=1, bas=1970, cek=lambda: db("DT.DOD.DECT.GN.ZS"),
  d="Devletin ve özel sektörün yurt dışına toplam borcunun milli gelire oranı.",
  x="Kamu borcundan farklıdır: özel sektörün dış borcunu da sayar, devletin iç borcunu saymaz.",
  k=[["1970–", "Dünya Bankası, International Debt Statistics", "DT.DOD.DECT.GN.ZS", DBL % "DT.DOD.DECT.GN.ZS"]]),
 dict(id="odb", n="Osmanlı dış borcu", u="mn £", o="uc", dp=1,
  d="Osmanlı Devleti'nin dış borç stoku, milyon İngiliz sterlini.",
  x="1875 moratoryumundan sonra borç 1881 Muharrem Kararnamesi'yle yaklaşık 201 milyondan 125 milyon sterline indirildi; düşüş geri ödemeden değil bu anlaşmadan gelir.",
  k=[["1854–1914", OSMK, "Tablo OE4, dış borç", OSM]]),
 dict(id="rez", n="Döviz rezervi", u="mlr $", o="uc", dp=3, bas=1960, cek=lambda: db("FI.RES.XGLD.CD", 1e9),
  d="Merkez Bankası'nın yıl sonundaki brüt döviz rezervi, milyar dolar (altın hariç).",
  x="Brüt rezervin bir bölümü bankalara ve başka merkez bankalarına borçtur; bu borçlar düşülünce kalan net rezerv daha azdır. Altın da eklenince 2025 sonu toplamı 185,6 milyar dolardır.",
  k=[["1950–1959", "IMF, International Financial Statistics", "Rezervler, DBnomics üzerinden", IFS], ["1960–", "Dünya Bankası", "FI.RES.XGLD.CD", "https://data.worldbank.org/indicator/FI.RES.XGLD.CD"]]),
 dict(id="kar", n="İhracatın ithalatı karşılama oranı", o="min", dp=1, hesap=lambda T: {y: T["ihr"][y] / T["ith"][y] * 100 for y in T["ihr"] if y in T["ith"]}, kop=[1923],
  d="İhracat gelirinin ithalat faturasının yüzde kaçını karşıladığı. 100'ün altı dış ticaret açığı, üstü fazla demektir.",
  x="1914–22 için veri yok. 1913'e kadarki değerler imparatorluk sınırlarına aittir.",
  k=[["1838–1913", OSMK, "Tablo OE6, ihracat ve ithalat", OSM], ["1923–", "TÜİK ve Dünya Bankası", "Bu sitedeki ihracat ve ithalat satırlarından hesaplandı", TUIK]]),
 dict(id="ihr", n="İhracat", u="mlr $", o="uc", dp=3, bas=2013, cek=lambda: db("TX.VAL.MRCH.CD.WT", 1e9), kop=[2013],
  d="Yurt dışına satılan malların değeri, milyar dolar.",
  x="2013'ten sonrası genel ticaret sistemine göredir, serbest bölgeleri de kapsar; 2013'te bu değişiklik ihracatı yaklaşık 10 milyar dolar artırır. Hizmet geliri (turizm gibi) dahil değildir.",
  k=[["1923–2012", "TÜİK", "Yıllara göre dış ticaret, 1923–2018 (arşiv kopyası)", TUIK], ["2013–", "Dünya Bankası, Dünya Ticaret Örgütü'nden", "TX.VAL.MRCH.CD.WT", "https://data.worldbank.org/indicator/TX.VAL.MRCH.CD.WT"]]),
 dict(id="ith", n="İthalat", u="mlr $", o="uc", dp=3, bas=2013, cek=lambda: db("TM.VAL.MRCH.CD.WT", 1e9), kop=[2013],
  d="Yurt dışından alınan malların değeri, milyar dolar.",
  x="2013'ten sonrası genel ticaret sistemine göredir, serbest bölgeleri de kapsar.",
  k=[["1923–2012", "TÜİK", "Yıllara göre dış ticaret, 1923–2018 (arşiv kopyası)", TUIK], ["2013–", "Dünya Bankası, Dünya Ticaret Örgütü'nden", "TM.VAL.MRCH.CD.WT", DBL % "TM.VAL.MRCH.CD.WT"]]),
 dict(id="kis", n="Kişi başına gelir", u="$", ul="2011 doları", o="uc", dp=0,
  d="Kişi başına reel milli gelir, fiyat farklarından arındırılmış 2011 doları.",
  x="Yıllar ve ülkeler arasında karşılaştırma için düzeltilmiştir; gazetelerdeki cari dolar rakamıyla aynı değildir. 1923 öncesinde yalnız 1870 ve 1913 tahmini var. Seri 2022'de biter, yeni sürüm çıkınca elle yenilenir.",
  k=[["1870–2022", "Maddison Projesi, Our World in Data üzerinden", "GDP per capita (2023 sürümü)", "https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database?country=~TUR"]]),
 dict(id="tar", n="Tarımın payı", o="uc", dp=1, bas=2018, cek=lambda: db("NV.AGR.TOTL.ZS"), kop=[1948, 1968, 1998],
  d="Tarımın milli gelir içindeki payı.",
  x="Milli gelir serisi 1948, 1968 ve 1998'de yenilendiği için bu yıllardaki sıçramalar ölçüm değişikliğidir. Dünya Bankası 1960–97 için daha yüksek pay verir (1963 burada %36, orada %53).",
  k=[["1923–2017", "TÜİK, Strateji ve Bütçe Başkanlığı üzerinden", "Tablo 1.14, 1.19, 1.24 ve 1.34", SBB], ["2018–", "Dünya Bankası", "NV.AGR.TOTL.ZS", DBL % "NV.AGR.TOTL.ZS"]]),
 dict(id="san", n="İmalat sanayisinin payı", o="uc", dp=1, bas=2018, cek=lambda: db("NV.IND.MANF.ZS"), kop=[1948, 1968, 1998],
  d="Fabrika ve atölye üretiminin (imalat) milli gelir içindeki payı.",
  x="Madencilik, enerji ve inşaat dahil değildir. Milli gelir serisi 1948, 1968 ve 1998'de yenilendiği için bu yıllardaki sıçramalar ölçüm değişikliğidir.",
  k=[["1923–2017", "TÜİK, Strateji ve Bütçe Başkanlığı üzerinden", "Tablo 1.14, 1.19, 1.24 ve 1.34", SBB], ["2018–", "Dünya Bankası", "NV.IND.MANF.ZS", DBL % "NV.IND.MANF.ZS"]]),
]


def yuvarla(g, v):
    v = float(f"{v:.4g}") if g["dp"] is None else round(v, g["dp"])
    return int(v) if v == int(v) else v


def oku():
    ham = (KOK / "data.js").read_bytes().decode("utf-8")
    m = re.fullmatch(r"window\.D=(.*);(\s*)", ham, re.S)
    if not m:
        sys.exit("data.js beklenen biçimde değil (window.D={...};). Dosyaya dokunulmadı.")
    return ham, json.loads(m.group(1)), m.group(2)


def yazi(D, son):
    return "window.D=" + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";" + son


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    bilinmeyen = set(sys.argv[1:]) - {"--yaz", "--bugun"}
    if bilinmeyen:
        sys.exit(f"Bilinmeyen seçenek: {' '.join(bilinmeyen)}\n{__doc__}")
    ham, D, son = oku()
    if yazi(D, son) != ham:
        sys.exit("data.js okunup aynen geri yazılamıyor (elle değiştirilmiş biçim olabilir). Dosyaya dokunulmadı.")
    tarihi = {k: {int(y): v for y, v in s.items()} for k, s in json.loads((KOK / "veri" / "tarihi.json").read_text(encoding="utf-8")).items()}
    eski = {m["id"]: {m["b"] + i: v for i, v in enumerate(m["v"]) if v is not None} for m in D.get("MAK", [])}

    def cek(g):
        try:
            return g["cek"](), None
        except Exception as h:
            return {}, f"{type(h).__name__}: {str(h)[:90]}"
    canli = [g for g in GOSTERGELER if "cek" in g]
    with ThreadPoolExecutor(8) as ex:
        sonuc = dict(zip([g["id"] for g in canli], ex.map(cek, canli)))

    T, uyari, fark = {}, [], 0
    for g in sorted(GOSTERGELER, key=lambda g: "hesap" in g):
        i = g["id"]
        yeni = dict(tarihi.get(i, {}))
        if "hesap" in g:
            yeni.update(g["hesap"](T))
        if i in sonuc:
            v, hata = sonuc[i]
            yeni.update({y: x for y, x in v.items() if g["bas"] <= y <= SON})
            if hata:
                uyari.append(f"{g['n']}: kaynak okunamadı, eldeki değerler korundu ({hata})")
            # kaynak boş ya da eksik dönerse sitedeki değer silinmez
            korunan = [y for y in eski.get(i, {}) if g["bas"] <= y <= SON and y not in yeni]
            yeni.update({y: eski[i][y] for y in korunan})
            if korunan and not hata:
                uyari.append(f"{g['n']}: kaynak {min(korunan)}–{max(korunan)} arasında {len(korunan)} yılı vermedi, eldekiler korundu")
        T[i] = {y: yuvarla(g, v) for y, v in yeni.items()}
        e = eski.get(i, {})
        L = [(y, e.get(y), T[i].get(y)) for y in sorted(set(e) | set(T[i])) if e.get(y) != T[i].get(y)]
        if L:
            fark += len(L)
            print(f"{g['n']}: {len(L)} fark · " + ", ".join(f"{y}: {'yok' if a is None else a} → {'yok' if b is None else b}" for y, a, b in L[-6:]) + (" (son 6)" if len(L) > 6 else ""))
            buyuk = [y for y, a, b in L if a and b is not None and abs(b - a) > max(3, abs(a) * .1)]
            if buyuk:
                uyari.append(f"{g['n']}: büyük değişiklik, elle bakın: {', '.join(map(str, buyuk[-10:]))}")
        if not T[i]:
            sys.exit(f"{g['n']}: hiç değer yok. Dosyaya dokunulmadı.")
    MAK = []
    for g in GOSTERGELER:
        s = T[g["id"]]
        a, b = min(s), max(s)
        m = {k: g[k] for k in ("id", "n") } | {"b": a} | {k: g[k] for k in ("o", "u", "ul", "log", "kop", "d", "x", "k") if k in g}
        MAK.append(m | {"v": [s.get(y) for y in range(a, b + 1)]})
    for u in uyari:
        print("DİKKAT ·", u)
    D["MAK"] = MAK
    cikti = yazi(D, son)
    if "--bugun" in sys.argv:
        cikti = cikti.replace(D["TODAY"], BUGUN.isoformat())
        print(f"Bugün: {D['TODAY']} → {BUGUN}. Görevdekilerin (cumhurbaşkanı, bakan, TCMB başkanı) hâlâ aynı olduğunu kontrol edin.")
    if cikti == ham:
        print("Değişiklik yok; site güncel.")
    elif "--yaz" in sys.argv:
        gecici = KOK / "data.js.yeni"
        gecici.write_bytes(cikti.encode("utf-8"))
        os.replace(gecici, KOK / "data.js")
        print(f"data.js yazıldı ({fark} değer). Sonraki adım: siteyi yerelde açıp bakın, sonra GUNCELLEME.md'deki yayın adımları.")
    else:
        print(f"{fark} değer farklı. Yazmak için: python guncelle.py --yaz")


if __name__ == "__main__":
    main()
