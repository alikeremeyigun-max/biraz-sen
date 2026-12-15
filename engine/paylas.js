// Paylaşma: gidecek metni hazırlar. Hesap veya anahtar gerekmez.
// Telefonda sistemin paylaş menüsünü açar (WhatsApp, Mesajlar, E-posta…);
// bilgisayarda metni panoya kopyalar.

const tarih = () =>
  new Date().toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short" });

/** Sonuç metni. Ham cevaplar değil, yalnız özet gider. */
export function sonucMetni(sonuc, desteler, ipuclari) {
  const satirlar = [];
  satirlar.push(`🌿 Kartları doldurdum ve sonuçları seninle paylaşmak istedim (${tarih()}).`);
  satirlar.push("");
  satirlar.push("Şu sıralar bana en çok yük olan alanlar:");
  for (const alan of sonuc.siralama) {
    satirlar.push(`• ${desteler[alan].baslik}: %${sonuc.alanlar[alan].yuzde}`);
  }
  if (sonuc.baskin.length) {
    satirlar.push("");
    for (const alan of sonuc.baskin) satirlar.push(ipuclari[alan].sonuc_metni);
  }

  if (sonuc.tetikleyiciler.length) {
    satirlar.push("");
    satirlar.push("İşaretlediğim şeyler:");
    for (const t of sonuc.tetikleyiciler) satirlar.push(`• ${t.metin}`);
  }

  if (sonuc.tercih) {
    satirlar.push("");
    satirlar.push(`Bana en kolay gelen paylaşma yolu: ${sonuc.tercih}`);
  }

  const ipucuAlanlari = sonuc.baskin.length ? sonuc.baskin : sonuc.siralama.slice(0, 1);
  satirlar.push("");
  satirlar.push("Sana yol gösterebilecek küçük şeyler:");
  for (const alan of ipucuAlanlari) {
    for (const ip of ipuclari[alan].ipuclari) satirlar.push(`• ${ip}`);
  }

  satirlar.push("");
  satirlar.push("Bu bir teşhis değil; sadece beni biraz daha iyi anlaman için küçük bir pencere. 💛");
  return { konu: "Kart sonuçlarım", mesaj: satirlar.join("\n") };
}

/** Güvenlik ekranındaki "Partnerime haber ver" metni. Puan ya da cevap içermez. */
export function haberMetni() {
  return {
    konu: "Şu an yanımda olur musun?",
    mesaj: "Şu an biraz zor bir an yaşıyorum ve yanımda olmana ihtiyacım var. Beni arayabilir ya da yanıma gelebilir misin? 💛",
  };
}

/**
 * Paylaşır. Dönen değer: "paylasildi" | "kopyalandi" | "vazgecildi".
 * Paylaşım menüsü yoksa ya da açılamazsa panoya kopyalar.
 */
export async function paylas({ konu, mesaj }) {
  if (navigator.share) {
    try {
      await navigator.share({ title: konu, text: mesaj });
      return "paylasildi";
    } catch (e) {
      if (e?.name === "AbortError") return "vazgecildi";
    }
  }
  await navigator.clipboard.writeText(mesaj);
  return "kopyalandi";
}
