// Piksel süsler: kediler, çiçekler, yapraklar, kalpler.
// Her çizim bir karakter ızgarasından üretilir ('.' boş piksel).

const RENK = {
  k: "#5a4a42", // dış çizgi
  o: "#e8a96b", // turuncu tüy
  O: "#d48d4f", // koyu turuncu
  s: "#b9b0a6", // gri tüy
  S: "#968c82", // koyu gri
  w: "#fffaf2", // beyaz
  p: "#f2a6a6", // pembe
  e: "#3b302b", // göz
  g: "#7fa37a", // yeşil
  G: "#5f8a5c", // koyu yeşil
  r: "#ec9fa4", // lale pembesi
  R: "#d97f87",
  l: "#b7a6d9", // lavanta
  L: "#9b88c4",
  y: "#f2cf6b", // sarı
  b: "#a9c3cf", // mavi
};

// ---- Çizimler ----

const KEDI_OTURAN = [
  ".k.......k....",
  "kok.....kok...",
  "kopkkkkkpok...",
  "koooooooook...",
  "kooeoooeook...",
  "kooeoooeook...",
  "koooopoooook..",
  ".koowwwook....",
  ".koooooook..k.",
  "koowwwwwook.kk",
  "koowwwwwook..k",
  "kooowwwoook.k.",
  ".kowkkkwokkk..",
  "..kk...kk.....",
];
const KEDI_OTURAN_GOZ_KAPALI = KEDI_OTURAN.map((s, i) =>
  i === 4 ? "koooooooook..." : i === 5 ? "kookkoookkok..".slice(0, 14) : s);
const KEDI_OTURAN_KUYRUK = KEDI_OTURAN.map((s, i) =>
  ({ 8: ".koooooook....", 9: "koowwwwwook...", 10: "koowwwwwook..k", 11: "kooowwwoook.kk", 12: ".kowkkkwokkk.." })[i] ?? s);

const KEDI_YURUYEN_A = [
  "............k.k.",
  "...........kokok",
  "k..........koooo",
  "ok.........koeop",
  ".ok........kooook",
  "..kkkkkkkkkoooo.",
  "..kssssssssssk..",
  "..ksswwwwwwssk..",
  "..kssssssssssk..",
  "...k.k....k.k...",
  "...k.k....k.k...",
];
const KEDI_YURUYEN_B = KEDI_YURUYEN_A.map((s, i) =>
  i === 9 ? "..k...k..k...k.." : i === 10 ? "..k...k..k...k.." : s);
// Yürüyen kedi gri olsun: o -> s
const griYap = (satirlar) => satirlar.map((s) => s.replaceAll("o", "s"));

const CICEKLER = {
  papatya: [
    "..w.w..",
    ".wwyww.",
    "wwyyyww",
    ".wwyww.",
    "..w.w..",
    "...g...",
    "...g.gg",
    "gg.gG..",
    ".gGg...",
    "...g...",
    "...g...",
  ],
  lale: [
    ".r.r.r.",
    ".rrrrr.",
    ".rRrRr.",
    "..rrr..",
    "...g...",
    "...g...",
    "g..g..g",
    "gg.g.gg",
    ".gggGg.",
    "...g...",
    "...g...",
  ],
  lavanta: [
    "...l...",
    "..lLl..",
    "...l...",
    "..lLl..",
    "...l...",
    "..lLl..",
    "...g...",
    "...g...",
    ".g.g.g.",
    "..ggg..",
    "...g...",
  ],
  mavi: [
    "..b.b..",
    ".bbybb.",
    "..bbb..",
    "...g...",
    "...g...",
    "...gg..",
    "..gg...",
    "...g...",
  ],
};

const YAPRAK = [".pp", "ppp", "pp."];
const KALP = [".rr.rr.", "rRrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."];
const OT = ["....g.....g......g..", "g..gg.g..ggg.g..ggg.", "gGggGgggGgGgggGggGgg"];

// ---- Çizim aracı ----

const onbellek = new Map();

/** Izgarayı PNG veri adresine çevirir (önbellekli). */
function resim(satirlar, renkler = RENK) {
  const anahtar = satirlar.join("|");
  if (onbellek.has(anahtar)) return onbellek.get(anahtar);
  const gen = Math.max(...satirlar.map((s) => s.length));
  const c = document.createElement("canvas");
  c.width = gen;
  c.height = satirlar.length;
  const x = c.getContext("2d");
  satirlar.forEach((s, y) => [...s].forEach((ch, i) => {
    if (renkler[ch]) { x.fillStyle = renkler[ch]; x.fillRect(i, y, 1, 1); }
  }));
  const url = c.toDataURL();
  onbellek.set(anahtar, url);
  return url;
}

/** Bir çizimi verilen piksel ölçeğiyle <img> olarak üretir. */
function sprite(satirlar, olcek, sinif = "") {
  const img = document.createElement("img");
  img.src = resim(satirlar);
  img.alt = "";
  img.className = "piksel " + sinif;
  img.width = Math.max(...satirlar.map((s) => s.length)) * olcek;
  img.height = satirlar.length * olcek;
  return img;
}

const hareketAzalt = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Kareleri sırayla değiştiren küçük animasyon. */
function kareAnimasyonu(img, kareler, sureler) {
  if (hareketAzalt()) return;
  let i = 0;
  const adim = () => {
    if (!img.isConnected) return;
    i = (i + 1) % kareler.length;
    img.src = resim(kareler[i]);
    setTimeout(adim, sureler[i]);
  };
  setTimeout(adim, sureler[0]);
}

// ---- Dışa açılanlar ----

/** Kartın köşesinden bakan, göz kırpan ve kuyruk sallayan kedi. */
export function kediOturan() {
  const img = sprite(KEDI_OTURAN, 5, "kedi-oturan");
  kareAnimasyonu(
    img,
    [KEDI_OTURAN, KEDI_OTURAN_GOZ_KAPALI, KEDI_OTURAN, KEDI_OTURAN_KUYRUK, KEDI_OTURAN, KEDI_OTURAN_KUYRUK],
    [2600, 160, 900, 380, 380, 380],
  );
  return img;
}

/** Sayfanın altına sallanan çiçekler ve ot dizer. */
export function bahceKur(kap) {
  if (!kap) return;
  const turler = ["papatya", "lale", "lavanta", "mavi", "papatya", "lale", "lavanta"];
  const adet = Math.max(7, Math.round(window.innerWidth / 70));
  const ot = document.createElement("div");
  ot.className = "ot";
  ot.style.backgroundImage = `url(${resim(OT)})`;
  kap.append(ot);
  for (let i = 0; i < adet; i++) {
    const tur = turler[(i * 3) % turler.length];
    const cicek = sprite(CICEKLER[tur], 5, "cicek");
    cicek.style.left = `${(i + 0.5) * (100 / adet) + (Math.sin(i * 7) * 3)}%`;
    cicek.style.animationDelay = `${-(i * 0.7) % 4}s`;
    cicek.style.animationDuration = `${3.5 + (i % 3) * 0.6}s`;
    kap.append(cicek);
  }
}

/** Ara sıra sayfanın altından geçen gri kedi. */
export function kediYuruyusu(kap) {
  if (!kap || hareketAzalt()) return;
  const A = griYap(KEDI_YURUYEN_A);
  const B = griYap(KEDI_YURUYEN_B);
  const img = sprite(A, 4, "kedi-yuruyen");
  kap.append(img);
  let kare = 0;
  setInterval(() => { kare ^= 1; img.src = resim(kare ? B : A); }, 220);
}

/** Seçilen seçeneğin üstünden birkaç pembe yaprak uçurur. */
export function yaprakSac(hedef) {
  if (hareketAzalt() || document.body.classList.contains("sakin")) return;
  const r = hedef.getBoundingClientRect();
  for (let i = 0; i < 5; i++) {
    const y = sprite(YAPRAK, 3, "ucan");
    y.style.left = `${r.left + r.width * (0.25 + Math.random() * 0.5)}px`;
    y.style.top = `${r.top + r.height / 2}px`;
    y.style.setProperty("--dx", `${(Math.random() - 0.5) * 80}px`);
    y.style.animationDelay = `${i * 40}ms`;
    document.body.append(y);
    setTimeout(() => y.remove(), 1400);
  }
}

/** Sonuç ekranında aşağıdan yukarı süzülen piksel kalpler. */
export function kalpYagmuru() {
  if (hareketAzalt()) return;
  for (let i = 0; i < 10; i++) {
    const k = sprite(KALP, 3 + (i % 2), "kalp");
    k.style.left = `${5 + Math.random() * 90}%`;
    k.style.animationDelay = `${i * 180}ms`;
    k.style.setProperty("--dx", `${(Math.random() - 0.5) * 60}px`);
    document.body.append(k);
    setTimeout(() => k.remove(), 4500);
  }
}
