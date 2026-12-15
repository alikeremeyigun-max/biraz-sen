// Sonuçları Web3Forms ile e-postaya gönderir. Hesap ya da şifre gerekmez.
// ERISIM_ANAHTARI, Web3Forms panelinde oluşturulan herkese açık form anahtarıdır;
// tarayıcıda kullanılmak üzere tasarlanmıştır ve e-posta adresini kodda göstermez.
export const ERISIM_ANAHTARI = "5881fd00-b9ee-4d08-8325-24d9e6b701e5";

export const epostaHazir = () => ERISIM_ANAHTARI.length > 0;

/** E-postayı gönderir; başarısızlıkta hata fırlatır. */
export async function epostaGonder({ konu, mesaj }) {
  if (!epostaHazir()) throw new Error("E-posta henüz kurulmadı");
  const yanit = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: ERISIM_ANAHTARI,
      subject: konu,
      from_name: "Biraz sen",
      message: mesaj,
    }),
  });
  const veri = await yanit.json().catch(() => ({}));
  if (!yanit.ok || veri.success !== true) {
    throw new Error(veri.message || `Web3Forms ${yanit.status}`);
  }
}
