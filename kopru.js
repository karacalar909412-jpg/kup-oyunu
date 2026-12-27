// ... existing code ...
const oauthDurumlar = new Map();
const sosyalOturumAc = (res, saglayici, hamAd) => {
  const hamTemiz = String(hamAd || "").trim().replace(/^@+/, "");
  const temizAd = hamTemiz || `${saglayici.toLocaleLowerCase("tr")}_kullanici_${crypto.randomBytes(3).toString("hex")}`;
  const anahtar = `${saglayici.toLocaleLowerCase("tr")}_${temizAd.toLocaleLowerCase("tr")}`;
  if (!hesapVeritabani.kullanicilar[anahtar]) {
    hesapVeritabani.kullanicilar[anahtar] = { ad: temizAd, saglayici, profil: { tur: 1, kullanici: temizAd } };
  }
  const token = crypto.randomBytes(24).toString("hex");
  hesapVeritabani.oturumlar[token] = { anahtar };
  veritabaniKaydet();
  cerezAyarla(res, token);
  res.writeHead(302, { Location: `/?auth=ok&provider=${encodeURIComponent(saglayici)}` });
  res.end();
};
const anahtarEksikSayfasi = (res, platform, degiskenAdlari, anaSayfaUrl) => {
// ... existing code ...
const izleyiciler = new Set();
const gonder = (e, hedefKanal = null) => {
  const satir = "data: " + JSON.stringify(e) + "\n\n";
  izleyiciler.forEach(istemci => {
    try {
      if (!hedefKanal || istemci.kanal === hedefKanal) istemci.res.write(satir);
    } catch (err) {
      izleyiciler.delete(istemci);
    }
  });
};
const kanalNormalize = k => String(k || "").trim().replace(/^@+/, "").toLowerCase();
const aktifYayinlar = new Map();
const { TikTokLiveConnection, WebcastEvent: E } = require("tiktok-live-connector");
function yayinBaglantisiSagla(hamKullanici) {
  const temizAd = String(hamKullanici || "").trim().replace(/^@+/, "");
  const anahtar = temizAd.toLowerCase();
  if (!anahtar) return "";
  if (anahtar === "demo") return "demo";
  if (aktifYayinlar.has(anahtar)) {
    const kayit = aktifYayinlar.get(anahtar);
    kayit.sonKullanim = Date.now();
    return anahtar;
  }
  const baglanti = new TikTokLiveConnection(temizAd);
  const kayit = { ad: temizAd, baglanti, sonKullanim: Date.now() };
  aktifYayinlar.set(anahtar, kayit);
  if (req.method === "POST" && yol === "/api/sosyal-giris") {
    const g = await govdeOku(req);
    const saglayici = ["Google", "TikTok", "Facebook"].includes(g.saglayici) ? g.saglayici : "Hesap";
    const hamTemiz = String(g.kullaniciAdi || "").trim().replace(/^@+/, "");
    const hamAd = hamTemiz || `${saglayici.toLocaleLowerCase("tr")}_kullanici_${crypto.randomBytes(3).toString("hex")}`;
    const anahtar = `${saglayici.toLocaleLowerCase("tr")}_${hamAd.toLocaleLowerCase("tr")}`;
    if (!hesapVeritabani.kullanicilar[anahtar]) {
      hesapVeritabani.kullanicilar[anahtar] = { ad: hamAd, saglayici, profil: { tur: 1, kullanici: hamAd } };
    }
    const kayit = hesapVeritabani.kullanicilar[anahtar];
    const token = crypto.randomBytes(24).toString("hex");
    hesapVeritabani.oturumlar[token] = { anahtar };
    veritabaniKaydet();
    return jsonYanit(res, 200, { ok: true, token, hesap: { saglayici, ad: kayit.ad }, profil: kayit.profil });
  }
// ... existing code ...