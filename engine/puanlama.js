// Puanlama motoru: cevaplardan her alanın yoğunluğunu ve baskınlık yüzdesini çıkarır.
// Saf fonksiyonlar; tarayıcıda da Node'da da çalışır.

export const ALANLAR = [
  "aile_ve_gecmis_yuku",
  "utanc_ve_gorunurluk",
  "mod_dususu_ve_isteksizlik",
  "ice_atma_ve_kacinma",
];

export const GECILDI = "gecildi";

/** Bir kartta alınabilecek en yüksek puan (güvenlik seçenekleri hariç). */
export function kartMax(kart) {
  return Math.max(0, ...kart.secenekler.filter((s) => !s.guvenlik).map((s) => s.puan ?? 0));
}

/** Seçilen seçenekler arasında güvenlik işareti var mı? */
export function guvenlikIsaretiVar(cevaplar) {
  return Object.values(cevaplar).some((c) => c && c !== GECILDI && c.secenek?.guvenlik);
}

/** Yüzdeleri toplamı tam 100 olacak şekilde yuvarlar (en büyük kalan yöntemi). */
function yuvarla100(degerler) {
  const toplam = degerler.reduce((a, b) => a + b, 0);
  if (toplam === 0) return degerler.map(() => 0);
  const ham = degerler.map((d) => (d / toplam) * 100);
  const taban = ham.map(Math.floor);
  let kalan = 100 - taban.reduce((a, b) => a + b, 0);
  ham
    .map((h, i) => ({ i, k: h - Math.floor(h) }))
    .sort((a, b) => b.k - a.k)
    .forEach(({ i }) => { if (kalan-- > 0) taban[i]++; });
  return taban;
}

/**
 * @param {Object<string, {kartlar: Array}>} desteler  alan -> deste
 * @param {Object<string, {alan:string, secenek:Object} | "gecildi">} cevaplar  kartId -> cevap
 */
export function hesapla(desteler, cevaplar) {
  if (guvenlikIsaretiVar(cevaplar)) return { durduruldu: true };

  const alanlar = {};
  const tetikleyiciler = [];
  let tercih = null;
  let cevaplanan = 0;
  let gecilen = 0;

  for (const alan of ALANLAR) {
    let puan = 0;
    let max = 0;
    for (const kart of desteler[alan]?.kartlar ?? []) {
      const c = cevaplar[kart.id];
      if (!c) continue;
      if (c === GECILDI) { gecilen++; continue; }
      cevaplanan++;
      puan += c.secenek.puan ?? 0;
      max += kartMax(kart);
      if (c.secenek.tetikleyici) tetikleyiciler.push({ alan, metin: c.secenek.tetikleyici });
      if (c.secenek.tercih) tercih = c.secenek.tercih;
    }
    alanlar[alan] = { puan, max, yogunluk: max ? puan / max : 0 };
  }

  const yuzdeler = yuvarla100(ALANLAR.map((a) => alanlar[a].yogunluk));
  ALANLAR.forEach((a, i) => { alanlar[a].yuzde = yuzdeler[i]; });

  const siralama = [...ALANLAR].sort((a, b) => alanlar[b].yogunluk - alanlar[a].yogunluk);
  // Baskın alanlar: yoğunluğu belirgin (>= %34) olanlardan en fazla ikisi.
  const baskin = siralama.filter((a) => alanlar[a].yogunluk >= 0.34).slice(0, 2);

  return { durduruldu: false, alanlar, siralama, baskin, tetikleyiciler, tercih, cevaplanan, gecilen };
}
