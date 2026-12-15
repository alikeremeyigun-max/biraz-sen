import { ALANLAR, GECILDI, hesapla, guvenlikIsaretiVar } from "../engine/puanlama.js";
import { sonucMetni, haberMetni, paylas } from "../engine/paylas.js";
import { epostaGonder, epostaHazir } from "../engine/eposta.js";
import { kediOturan, bahceKur, kediYuruyusu, yaprakSac, kalpYagmuru, dagit } from "./piksel.js";

const paylasimSonucu = (r) => ({
  paylasildi: "Paylaşıldı. 💛",
  kopyalandi: "Metin kopyalandı. WhatsApp ya da mesaj kutusuna yapıştırıp partnerine gönderebilirsin.",
  vazgecildi: "",
})[r];

// Kartların gösterim sırası: daha hafif alanlardan başlayıp en hassasa doğru.
const SIRA = ["ice_atma_ve_kacinma", "utanc_ve_gorunurluk", "mod_dususu_ve_isteksizlik", "aile_ve_gecmis_yuku"];

const sahne = document.getElementById("sahne");
const durum = { desteler: {}, ipuclari: {}, destek: {}, akis: [], sira: 0, cevaplar: {} };

const h = (etiket, ozellik = {}, ...cocuklar) => {
  const el = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik)) {
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of cocuklar.flat()) if (c != null && c !== false) el.append(c);
  return el;
};

const goster = (...dugumler) => {
  sahne.replaceChildren(...dugumler);
  window.scrollTo({ top: 0, behavior: "smooth" });
  sahne.querySelector("h1, h2")?.setAttribute("tabindex", "-1");
  sahne.querySelector("h1, h2")?.focus({ preventScroll: true });
};

async function yukle() {
  const al = (yol) => fetch(yol).then((r) => { if (!r.ok) throw new Error(yol); return r.json(); });
  const desteler = await Promise.all(ALANLAR.map((a) => al(`../data/kartlar/${a}.json`)));
  ALANLAR.forEach((a, i) => { durum.desteler[a] = desteler[i]; });
  durum.ipuclari = await al("../data/ipuclari.json");
  durum.destek = await al("../data/destek.json");
  durum.akis = SIRA.flatMap((alan) => durum.desteler[alan].kartlar.map((kart) => ({ alan, kart })));
  dagit(document.getElementById("dagitik"));
  bahceKur(document.getElementById("bahce"));
  kediYuruyusu(document.getElementById("yuruyen"));
}

/** Kartın sağ üst köşesinden bakan kedi. */
const kartKedisi = () => h("div", { class: "kart-kedisi", "aria-hidden": "true" }, kediOturan());

// ---------- Ekranlar ----------

/** Güvenlik ekranında hareketli süsleri durdurur. */
function sakinMod(acik) {
  document.body.classList.toggle("sakin", acik);
}

function girisEkrani() {
  durum.sira = 0;
  durum.cevaplar = {};
  sakinMod(false);
  goster(h("section", { class: "kart" },
    kartKedisi(),
    h("h1", {}, "Merhaba 🌿"),
    h("p", {}, "Bu birkaç dakikalık küçük bir şey. Seni sınamak ya da bir şeye karar vermek için değil; sadece seni biraz daha iyi anlamak için."),
    h("p", {}, "Uzun yazı yok. Her kartta sana en yakın gelene dokunman yeterli. İstemediğin soruyu geçebilirsin, istediğin an bırakabilirsin."),
    h("p", { class: "soluk" }, "Sonunda neyi paylaşacağına sen karar vereceksin. İstersen hiçbir şey kimseye gitmez."),
    h("button", { class: "dugme ana", onclick: () => kartEkrani() }, "Hazırım"),
  ));
}

function kartEkrani() {
  const { alan, kart } = durum.akis[durum.sira];
  const mevcut = durum.cevaplar[kart.id];
  const toplam = durum.akis.length;

  const sec = (secenek, buton) => {
    durum.cevaplar[kart.id] = { alan, secenek };
    sahne.querySelectorAll(".secenek").forEach((b) => b.classList.remove("secili"));
    buton.classList.add("secili");
    if (secenek.guvenlik || guvenlikIsaretiVar(durum.cevaplar)) {
      setTimeout(guvenlikEkrani, 250);
      return;
    }
    yaprakSac(buton);
    setTimeout(ilerle, 380);
  };

  goster(h("section", { class: "kart" },
    h("div", { class: "ust" },
      h("button", { class: "metin-dugme", disabled: durum.sira === 0, onclick: geri, "aria-label": "Önceki kart" }, "← Geri"),
      h("div", { class: "ilerleme", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": toplam, "aria-valuenow": durum.sira + 1 },
        h("span", { style: `width:${((durum.sira + 1) / toplam) * 100}%` })),
      h("span", { class: "soluk" }, `${durum.sira + 1}/${toplam}`),
    ),
    h("span", { class: "alan-etiketi" }, durum.desteler[alan].baslik),
    h("h2", {}, kart.soru),
    h("div", { class: "secenekler" },
      kart.secenekler.map((s) => {
        const b = h("button", { class: "secenek" + (mevcut !== GECILDI && mevcut?.secenek === s ? " secili" : "") }, s.metin);
        b.addEventListener("click", () => sec(s, b));
        return b;
      })),
    h("button", { class: "metin-dugme gec", onclick: () => { durum.cevaplar[kart.id] = GECILDI; ilerle(); } }, "Bu soruyu geç"),
  ));
}

function ilerle() {
  if (durum.sira < durum.akis.length - 1) { durum.sira++; kartEkrani(); }
  else sonucEkrani();
}

function geri() {
  if (durum.sira > 0) { durum.sira--; kartEkrani(); }
}

function guvenlikEkrani() {
  const d = durum.destek;
  sakinMod(true);
  const haberDugmesi = h("button", { class: "dugme ikincil" }, "Partnerime haber ver");
  const haberDurumu = h("p", { class: "soluk", role: "status" });
  haberDugmesi.addEventListener("click", async () => {
    if (epostaHazir()) {
      haberDugmesi.disabled = true;
      haberDurumu.textContent = "Gönderiliyor…";
      try {
        await epostaGonder(haberMetni());
        haberDurumu.textContent = "Partnerine haber verildi. Cevapların gitmedi, sadece yanında olmasını istediğin söylendi.";
        return;
      } catch {
        haberDugmesi.disabled = false;
      }
    }
    try {
      const r = await paylas(haberMetni());
      haberDurumu.textContent = r === "kopyalandi"
        ? "Kısa bir mesaj kopyalandı: \"Şu an yanımda olmana ihtiyacım var.\" Partnerine yapıştırıp gönderebilirsin. Cevapların gitmez."
        : paylasimSonucu(r);
    } catch {
      haberDurumu.textContent = "Şu an paylaşamadım. Lütfen ona doğrudan yaz ya da ara.";
    }
  });

  goster(h("section", { class: "kart guvenlik" },
    h("h1", {}, d.baslik),
    h("p", {}, d.mesaj),
    d.hatlar.map((hat) => h("div", { class: "hat" },
      h("div", {}, h("div", { class: "soluk" }, hat.ad), h("strong", {}, hat.numara), h("div", { class: "soluk" }, hat.not)),
      h("a", { class: "dugme ana", href: `tel:${hat.numara}` }, "Ara"),
    )),
    h("h3", {}, "Şu an yapabileceğin küçük şeyler"),
    h("ul", { class: "liste" }, d.adimlar.map((a) => h("li", {}, a))),
    h("div", { class: "bilgi-kutusu" }, "Kartlar burada durdu. Bu ekrandan sonra puan ya da sonuç gösterilmeyecek."),
    haberDugmesi,
    haberDurumu,
    h("button", { class: "metin-dugme gec", onclick: () => { durum.sira = Math.max(0, durum.sira); geriDonGuvenlik(); } }, "Yanlışlıkla seçtim, geri dön"),
  ));
}

function geriDonGuvenlik() {
  // Yanlış dokunuş için: güvenlik cevabını silip aynı karta geri dön.
  const { kart } = durum.akis[durum.sira];
  delete durum.cevaplar[kart.id];
  kartEkrani();
}

function sonucEkrani() {
  const sonuc = hesapla(durum.desteler, durum.cevaplar);
  if (sonuc.durduruldu) return guvenlikEkrani();
  durum.sonuc = sonuc;

  const bos = sonuc.cevaplanan === 0;
  const hicYukYok = !bos && sonuc.siralama.every((a) => sonuc.alanlar[a].yogunluk === 0);

  sakinMod(false);
  if (!bos) setTimeout(kalpYagmuru, 300);
  goster(h("section", { class: "kart" },
    kartKedisi(),
    h("h1", {}, "Teşekkür ederim 💛"),
    h("p", {}, bos
      ? "Hiçbir kartı cevaplamadın, bu da tamamen olur. Belki başka bir zaman."
      : hicYukYok
        ? "Şu sıralar hiçbir alan sana ağır gelmiyor gibi görünüyor. Bu çok güzel."
        : "Bunlar etiket değil; şu sıralar sana neyin daha ağır geldiğine dair küçük bir resim."),
    !bos && h("div", { class: "cubuklar" },
      sonuc.siralama.map((alan) => h("div", {},
        h("div", { class: "cubuk-baslik" }, h("span", {}, durum.desteler[alan].baslik), h("span", { class: "soluk" }, `%${sonuc.alanlar[alan].yuzde}`)),
        h("div", { class: "cubuk" }, h("span", { class: `renk-${ALANLAR.indexOf(alan)}`, style: `width:${sonuc.alanlar[alan].yuzde}%` })),
      ))),
    sonuc.baskin.map((a) => h("p", {}, durum.ipuclari[a].sonuc_metni)),
    sonuc.tetikleyiciler.length > 0 && [
      h("h3", {}, "İşaretlediğin şeyler"),
      h("ul", { class: "liste" }, sonuc.tetikleyiciler.map((t) => h("li", {}, t.metin))),
    ],
    sonuc.gecilen > 0 && h("p", { class: "soluk" }, `${sonuc.gecilen} kartı geçtin; onlar hesaba katılmadı.`),
    h("h3", {}, "Bunu ne yapalım?"),
    !bos && h("button", { class: "dugme ana", onclick: onizlemeEkrani }, "Sonuçları Partnerime Gönder"),
    h("button", { class: "dugme ikincil", onclick: bendeKalsin }, "Şimdilik Sadece Bende Kalsın"),
  ));
}

function onizlemeEkrani() {
  const eposta = sonucMetni(durum.sonuc, durum.desteler, durum.ipuclari);
  const bilgi = h("p", { class: "soluk", role: "status" });
  const epostaDugmesi = h("button", { class: "dugme ana" }, "Evet, partnerime e-postayla gönder");
  epostaDugmesi.addEventListener("click", async () => {
    epostaDugmesi.disabled = true;
    bilgi.textContent = "Gönderiliyor…";
    try {
      await epostaGonder(eposta);
      const yedek = h("button", { class: "dugme ana" }, "Bir de WhatsApp'tan gönder");
      const yedekBilgi = h("p", { class: "soluk", role: "status" });
      yedek.addEventListener("click", async () => {
        try {
          const r = await paylas(eposta);
          if (r !== "vazgecildi") yedekBilgi.textContent = paylasimSonucu(r);
        } catch {
          yedekBilgi.textContent = "Şu an paylaşamadım.";
        }
      });
      bitisEkrani("E-posta gönderildi. E-postalar bazen geç ulaşabiliyor; garanti olsun diye bir de WhatsApp'tan gönderebilirsin. Paylaştığın için teşekkür ederim; bu cesaret ister.", [yedek, yedekBilgi]);
    } catch {
      epostaDugmesi.disabled = false;
      bilgi.textContent = "E-posta şu an gitmedi. İnternetini kontrol edip tekrar deneyebilir ya da aşağıdan başka bir yolla paylaşabilirsin.";
    }
  });
  const gonderDugmesi = h("button", { class: epostaHazir() ? "dugme ikincil" : "dugme ana" }, epostaHazir() ? "Başka bir yolla paylaş (WhatsApp…)" : "Evet, paylaş");
  gonderDugmesi.addEventListener("click", async () => {
    try {
      const r = await paylas(eposta);
      if (r === "vazgecildi") return;
      bitisEkrani(r === "kopyalandi"
        ? "Metin kopyalandı. WhatsApp'a ya da mesaj kutusuna yapıştırıp partnerine gönderebilirsin. Paylaştığın için teşekkür ederim; bu cesaret ister."
        : "Paylaşıldı. Paylaştığın için teşekkür ederim; bu cesaret ister.");
    } catch {
      bilgi.textContent = "Şu an paylaşamadım. Aşağıdaki metni elle seçip kopyalayabilirsin.";
    }
  });
  goster(h("section", { class: "kart" },
    h("h2", {}, "Partnerine tam olarak bu gidecek"),
    h("p", { class: "soluk" }, "Kartlara verdiğin tek tek cevaplar gitmez; sadece bu özet gider."),
    h("div", { class: "onizleme" }, eposta.mesaj),
    epostaHazir() && epostaDugmesi,
    bilgi,
    gonderDugmesi,
    h("button", { class: "dugme ikincil", onclick: sonucEkrani }, "Vazgeç, geri dön"),
  ));
}

function bendeKalsin() {
  durum.cevaplar = {};
  durum.sonuc = null;
  bitisEkrani("Hiçbir şey gönderilmedi ve hiçbir yere kaydedilmedi. Sayfayı kapattığında hepsi silinir.");
}

function bitisEkrani(metin, ekler = []) {
  sakinMod(false);
  goster(h("section", { class: "kart" },
    kartKedisi(),
    h("h1", {}, "Tamam 🌿"),
    h("p", {}, metin),
    ekler,
    h("p", { class: "soluk" }, "Kendine iyi bak. Bugün küçük, sevdiğin bir şey yapmak iyi gelebilir."),
    h("button", { class: "dugme ikincil", onclick: girisEkrani }, "Başa dön"),
  ));
}

yukle().then(girisEkrani).catch(() => {
  goster(h("section", { class: "kart" },
    h("h1", {}, "Bir şeyler yüklenemedi"),
    h("p", {}, "Sayfayı yenilemeyi dener misin?"),
  ));
});
