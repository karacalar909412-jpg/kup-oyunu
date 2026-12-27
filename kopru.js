// Kullanım: node kopru.js kullaniciadi   |   node kopru.js demo
const http = require("http");
const fs = require("fs");
const crypto = require("crypto");

const VARSAYILAN_AD = String(process.env.TIKTOK_USER || process.argv[2] || "").trim().replace(/^@+/, "");
const PORT = Number(process.env.PORT) || 8080;
const HESAP_DOSYASI = __dirname + "/hesaplar.json";

let hesapVeritabani = { kullanicilar: {}, oturumlar: {} };
try {
  if (fs.existsSync(HESAP_DOSYASI)) {
    const okunan = JSON.parse(fs.readFileSync(HESAP_DOSYASI, "utf8"));
    hesapVeritabani = {
      kullanicilar: okunan.kullanicilar || {},
      oturumlar: okunan.oturumlar || {}
    };
  }
} catch (e) {}

const veritabaniKaydet = () => {
  try {
    fs.writeFileSync(HESAP_DOSYASI, JSON.stringify(hesapVeritabani, null, 2));
  } catch (e) {}
};

const sifreHashle = (sifre, tuz) => crypto.scryptSync(sifre, tuz, 64).toString("hex");
const CEREZ_ADI = "ts_oturum_cerez";
const IMZA_GIZLI = process.env.SESSION_SECRET || crypto.createHash("sha256").update(__dirname + "_ts_gizli").digest("hex");

const imzala = deger => {
  const sig = crypto.createHmac("sha256", IMZA_GIZLI).update(deger).digest("hex");
  return `${deger}.${sig}`;
};

const dogrula = imzali => {
  if (!imzali || typeof imzali !== "string") return null;
  const parcalar = imzali.split(".");
  if (parcalar.length !== 2) return null;
  const [deger, sig] = parcalar;
  const beklenen = crypto.createHmac("sha256", IMZA_GIZLI).update(deger).digest("hex");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(beklenen, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return deger;
};

const cerezleriAyikla = req => {
  const ham = String(req.headers.cookie || "");
  const liste = {};
  ham.split(";").forEach(kisim => {
    const idx = kisim.indexOf("=");
    if (idx > 0) {
      const anahtar = kisim.slice(0, idx).trim();
      const deger = decodeURIComponent(kisim.slice(idx + 1).trim());
      liste[anahtar] = deger;
    }
  });
  return liste;
};

const cerezAyarla = (res, token, maxAgeSaniye = 60 * 60 * 24 * 30) => {
  const imzali = encodeURIComponent(imzala(token));
  const bayraklar = [`${CEREZ_ADI}=${imzali}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAgeSaniye}`];
  if (process.env.NODE_ENV === "production" || process.env.RENDER) bayraklar.push("Secure");
  res.setHeader("Set-Cookie", bayraklar.join("; "));
};

const cerezSil = res => {
  const bayraklar = [`${CEREZ_ADI}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (process.env.NODE_ENV === "production" || process.env.RENDER) bayraklar.push("Secure");
  res.setHeader("Set-Cookie", bayraklar.join("; "));
};

const temelUrlAl = req => {
  const proto = String(req.headers["x-forwarded-proto"] || "http").split(",")[0].trim();
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || `localhost:${PORT}`).split(",")[0].trim();
  return `${proto}://${host}`;
};

const jsonYanit = (res, durum, veri) => {
  res.writeHead(durum, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, x-oturum-token"
  });
  res.end(JSON.stringify(veri));
};

const govdeOku = req => new Promise(resolve => {
  let ham = "";
  req.on("data", parca => {
    ham += parca;
    if (ham.length > 1e5) req.destroy();
  });
  req.on("end", () => {
    try { resolve(JSON.parse(ham || "{}")); } catch (e) { resolve({}); }
  });
});

const oturumGetir = req => {
  const cerezler = cerezleriAyikla(req);
  const cerezToken = dogrula(cerezler[CEREZ_ADI] || "");
  const baslikToken = String(req.headers["x-oturum-token"] || "").trim();
  const token = cerezToken || baslikToken;
  if (!token || !hesapVeritabani.oturumlar[token]) return null;
  const kayit = hesapVeritabani.oturumlar[token];
  const kullanici = hesapVeritabani.kullanicilar[kayit.anahtar];
  if (!kullanici) return null;
  return { token, anahtar: kayit.anahtar, kullanici };
};

const formPostJson = (urlStr, formVerisi) => new Promise((resolve, reject) => {
  try {
    const hedef = new URL(urlStr);
    const govde = new URLSearchParams(formVerisi).toString();
    const istek = (hedef.protocol === "https:" ? require("https") : http).request({
      hostname: hedef.hostname,
      port: hedef.port || (hedef.protocol === "https:" ? 443 : 80),
      path: hedef.pathname + hedef.search,
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Content-Length": Buffer.byteLength(govde)
      }
    }, yanit => {
      let veri = "";
      yanit.on("data", c => { veri += c; });
      yanit.on("end", () => {
        try { resolve(JSON.parse(veri || "{}")); } catch (e) { reject(e); }
      });
    });
    istek.on("error", reject);
    istek.write(govde);
    istek.end();
  } catch (e) { reject(e); }
});

const jsonGet = (urlStr, basliklar = {}) => new Promise((resolve, reject) => {
  try {
    const hedef = new URL(urlStr);
    const istek = (hedef.protocol === "https:" ? require("https") : http).get({
      hostname: hedef.hostname,
      port: hedef.port || (hedef.protocol === "https:" ? 443 : 80),
      path: hedef.pathname + hedef.search,
      headers: basliklar
    }, yanit => {
      let veri = "";
      yanit.on("data", c => { veri += c; });
      yanit.on("end", () => {
        try { resolve(JSON.parse(veri || "{}")); } catch (e) { reject(e); }
      });
    });
    istek.on("error", reject);
  } catch (e) { reject(e); }
});

const kanalNormalize = k => String(k || "")
  .toLocaleLowerCase("tr")
  .replace(/ı/g, "i").replace(/ç/g, "c").replace(/ş/g, "s")
  .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o")
  .replace(/^@+/, "")
  .replace(/[^a-z0-9._-]/g, "");

const oauthDurumlar = new Map();

const sosyalOturumAc = (res, saglayici, hamAd, istenenKanal = "") => {
  const kanalAdi = kanalNormalize(istenenKanal) || kanalNormalize(hamAd) || `${saglayici.toLowerCase()}_${crypto.randomBytes(3).toString("hex")}`;
  const anahtar = `${saglayici.toLocaleLowerCase("tr")}_${kanalAdi}`;
  if (!hesapVeritabani.kullanicilar[anahtar]) {
    hesapVeritabani.kullanicilar[anahtar] = { ad: kanalAdi, saglayici, profil: { tur: 1, kullanici: kanalAdi } };
  }
  const token = crypto.randomBytes(24).toString("hex");
  hesapVeritabani.oturumlar[token] = { anahtar };
  veritabaniKaydet();
  cerezAyarla(res, token);
  res.writeHead(302, { Location: `/?auth=ok&provider=${encodeURIComponent(saglayici)}&user=${encodeURIComponent(kanalAdi)}` });
  res.end();
};

const anahtarEksikSayfasi = (res, platform, degiskenAdlari, anaSayfaUrl) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${platform} Giriş</title><body style="margin:0;background:#070d2a;color:#fff;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:20px;text-align:center"><div style="max-width:340px;background:#111c52;border:2px solid #ffd500;border-radius:18px;padding:20px;display:flex;flex-direction:column;gap:12px"><div style="font-size:18px;font-weight:900;color:#ffd500">${platform} Girişi Hazırlanıyor</div><div style="font-size:13px;line-height:1.45;color:rgba(255,255,255,.88)">Gerçek ${platform} hesabıyla giriş yapıp çerezle oturum açmak için sunucuda <b>${degiskenAdlari}</b> tanımlanmalıdır.</div><a href="${anaSayfaUrl}" style="background:#fe2c55;color:#fff;text-decoration:none;padding:10px 14px;border-radius:12px;font-weight:800;font-size:13px">${platform} Sayfasına Git</a><a href="/" style="background:rgba(255,255,255,.1);color:#ffd500;text-decoration:none;padding:9px 14px;border-radius:12px;font-weight:800;font-size:12px">Oyuna Geri Dön</a></div></body></html>`);
};

const izleyiciler = new Set();
const gonder = (e, hedefKanal = null) => {
  try {
    const satir = "data: " + JSON.stringify(e) + "\n\n";
    izleyiciler.forEach(istemci => {
      try {
        if (!hedefKanal || istemci.kanal === hedefKanal) istemci.res.write(satir);
      } catch (err) {
        izleyiciler.delete(istemci);
      }
    });
  } catch (err) {}
};

const aktifYayinlar = new Map();
const { TikTokLiveConnection, WebcastEvent: E } = require("tiktok-live-connector");

function yayinBaglantisiSagla(hamKullanici) {
  const anahtar = kanalNormalize(hamKullanici);
  if (!anahtar) return "";
  if (anahtar === "demo") return "demo";
  if (aktifYayinlar.has(anahtar)) {
    const kayit = aktifYayinlar.get(anahtar);
    kayit.sonKullanim = Date.now();
    return anahtar;
  }
  const baglanti = new TikTokLiveConnection(anahtar);
  const kayit = { ad: anahtar, baglanti, sonKullanim: Date.now() };
  aktifYayinlar.set(anahtar, kayit);

  const kim = d => d.user?.uniqueId || d.user?.displayId || d.uniqueId || d.user?.nickname || "izleyici";
  const ilk = x => x?.urlList?.[0] || x?.urls?.[0] || x?.url?.[0] || x?.urlListList?.[0];
  const ara = (o, derin = 0) => {
    for (const [k, v] of Object.entries(o || {})) {
      if (typeof v === "string" && /^https?:/.test(v) && derin) return v;
      if (v && typeof v === "object" && (derin || /avatar|picture/i.test(k))) {
        const b = ara(v, derin + 1);
        if (b) return b;
      }
    }
  };
  const bilgi = d => ({
    user: kim(d),
    name: d.user?.nickname || d.nickname || kim(d),
    foto: ilk(d.user?.avatarThumb) || ilk(d.user?.profilePicture) || ilk(d.user?.avatarMedium) || d.profilePictureUrl || ara(d.user) || ""
  });

  baglanti.on(E.CHAT, d => gonder({ type: "chat", ...bilgi(d), text: d.comment || d.content || "" }, anahtar));
  baglanti.on(E.LIKE, d => gonder({ type: "like", ...bilgi(d), count: Number(d.likeCount || d.count) || 1 }, anahtar));
  baglanti.on(E.FOLLOW, d => {
    const b = bilgi(d);
    console.log(`TAKİP (${anahtar}):`, b.name, "@" + b.user);
    gonder({ type: "follow", ...b }, anahtar);
  });
  baglanti.on(E.SHARE, d => gonder({ type: "share", ...bilgi(d) }, anahtar));
  baglanti.on(E.GIFT, d => {
    const g = d.giftDetails || d.gift || {};
    if ((g.giftType ?? g.type) === 1 && !d.repeatEnd) return;
    gonder({
      type: "gift",
      ...bilgi(d),
      gift: g.giftName || g.name || "Hediye",
      coins: Number(g.diamondCount) || 1,
      count: Number(d.repeatCount) || 1
    }, anahtar);
  });

  const baglan = () => {
    if (!aktifYayinlar.has(anahtar)) return;
    baglanti.connect()
      .then(() => console.log("TikTok bağlandı:", anahtar))
      .catch(e => {
        console.log(`Bağlanamadı (${anahtar}):`, e.message);
        if (aktifYayinlar.has(anahtar)) setTimeout(baglan, 15000);
      });
  };
  baglanti.on("error", e => console.log(`TikTok uyarısı (${anahtar}):`, e?.info || e?.message || e));
  baglanti.on("disconnected", () => {
    if (aktifYayinlar.has(anahtar)) setTimeout(baglan, 15000);
  });
  baglan();
  return anahtar;
}

setInterval(() => {
  const simdi = Date.now();
  for (const [anahtar, kayit] of aktifYayinlar.entries()) {
    const aktifIzleyiciVar = [...izleyiciler].some(i => i.kanal === anahtar);
    if (!aktifIzleyiciVar && simdi - kayit.sonKullanim > 120000) {
      try { kayit.baglanti.disconnect(); } catch (e) {}
      aktifYayinlar.delete(anahtar);
    }
  }
}, 60000);

http.createServer(async (req, res) => {
  const tamUrl = new URL(req.url || "/", temelUrlAl(req));
  const yol = tamUrl.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-oturum-token"
    });
    return res.end();
  }

  if (req.method === "GET" && yol === "/auth/google") {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const istenenKanal = kanalNormalize(tamUrl.searchParams.get("kanal") || "");
    if (!clientId) {
      return anahtarEksikSayfasi(res, "Google", "GOOGLE_CLIENT_ID ve GOOGLE_CLIENT_SECRET", "https://accounts.google.com/");
    }
    const state = crypto.randomBytes(16).toString("hex");
    oauthDurumlar.set(state, { son: Date.now() + 600000, kanal: istenenKanal });
    const redirectUri = `${temelUrlAl(req)}/auth/google/callback`;
    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", clientId);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", "openid profile email");
    authUrl.searchParams.set("state", state);
    res.writeHead(302, { Location: authUrl.toString() });
    return res.end();
  }

  if (req.method === "GET" && yol === "/auth/google/callback") {
    const code = tamUrl.searchParams.get("code");
    const state = tamUrl.searchParams.get("state");
    const durumKaydi = oauthDurumlar.get(state);
    if (!code || !state || !durumKaydi) {
      res.writeHead(302, { Location: "/?auth=hata&provider=Google" });
      return res.end();
    }
    oauthDurumlar.delete(state);
    try {
      const tokenVeri = await formPostJson("https://oauth2.googleapis.com/token", {
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: `${temelUrlAl(req)}/auth/google/callback`,
        grant_type: "authorization_code"
      });
      const profil = tokenVeri.access_token ? await jsonGet("https://www.googleapis.com/oauth2/v2/userinfo", { Authorization: `Bearer ${tokenVeri.access_token}` }) : {};
      const adSecimi = profil.name || (profil.email ? profil.email.split("@")[0] : "") || "";
      return sosyalOturumAc(res, "Google", adSecimi, durumKaydi.kanal);
    } catch (e) {
      res.writeHead(302, { Location: "/?auth=hata&provider=Google" });
      return res.end();
    }
  }

  if (req.method === "GET" && yol === "/auth/tiktok") {
    const clientKey = process.env.TIKTOK_CLIENT_KEY;
    const istenenKanal = kanalNormalize(tamUrl.searchParams.get("kanal") || "");
    if (!clientKey) {
      return anahtarEksikSayfasi(res, "TikTok", "TIKTOK_CLIENT_KEY ve TIKTOK_CLIENT_SECRET", "https://www.tiktok.com/");
    }
    const state = crypto.randomBytes(16).toString("hex");
    oauthDurumlar.set(state, { son: Date.now() + 600000, kanal: istenenKanal });
    const redirectUri = `${temelUrlAl(req)}/auth/tiktok/callback`;
    const authUrl = new URL("https://www.tiktok.com/v2/auth/authorize/");
    authUrl.searchParams.set("client_key", clientKey);
    authUrl.searchParams.set("scope", "user.info.basic");
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("state", state);
    res.writeHead(302, { Location: authUrl.toString() });
    return res.end();
  }

  if (req.method === "GET" && yol === "/auth/tiktok/callback") {
    const code = tamUrl.searchParams.get("code");
    const state = tamUrl.searchParams.get("state");
    const durumKaydi = oauthDurumlar.get(state);
    if (!code || !state || !durumKaydi) {
      res.writeHead(302, { Location: "/?auth=hata&provider=TikTok" });
      return res.end();
    }
    oauthDurumlar.delete(state);
    try {
      const tokenVeri = await formPostJson("https://open.tiktokapis.com/v2/oauth/token/", {
        client_key: process.env.TIKTOK_CLIENT_KEY,
        client_secret: process.env.TIKTOK_CLIENT_SECRET || "",
        code,
        grant_type: "authorization_code",
        redirect_uri: `${temelUrlAl(req)}/auth/tiktok/callback`
      });
      const kullaniciVeri = tokenVeri.access_token ? await jsonGet("https://open.tiktokapis.com/v2/user/info/?fields=display_name,username", { Authorization: `Bearer ${tokenVeri.access_token}` }) : {};
      const u = kullaniciVeri?.data?.user || {};
      return sosyalOturumAc(res, "TikTok", u.username || u.display_name || "", durumKaydi.kanal);
    } catch (e) {
      res.writeHead(302, { Location: "/?auth=hata&provider=TikTok" });
      return res.end();
    }
  }

  if (req.method === "GET" && yol === "/auth/facebook") {
    const appId = process.env.FACEBOOK_APP_ID;
    const istenenKanal = kanalNormalize(tamUrl.searchParams.get("kanal") || "");
    if (!appId) {
      return anahtarEksikSayfasi(res, "Facebook", "FACEBOOK_APP_ID ve FACEBOOK_APP_SECRET", "https://www.facebook.com/");
    }
    const state = crypto.randomBytes(16).toString("hex");
    oauthDurumlar.set(state, { son: Date.now() + 600000, kanal: istenenKanal });
    const redirectUri = `${temelUrlAl(req)}/auth/facebook/callback`;
    const authUrl = new URL("https://www.facebook.com/v19.0/dialog/oauth");
    authUrl.searchParams.set("client_id", appId);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("state", state);
    authUrl.searchParams.set("scope", "public_profile");
    res.writeHead(302, { Location: authUrl.toString() });
    return res.end();
  }

  if (req.method === "GET" && yol === "/auth/facebook/callback") {
    const code = tamUrl.searchParams.get("code");
    const state = tamUrl.searchParams.get("state");
    const durumKaydi = oauthDurumlar.get(state);
    if (!code || !state || !durumKaydi) {
      res.writeHead(302, { Location: "/?auth=hata&provider=Facebook" });
      return res.end();
    }
    oauthDurumlar.delete(state);
    try {
      const tokenUrl = new URL("https://graph.facebook.com/v19.0/oauth/access_token");
      tokenUrl.searchParams.set("client_id", process.env.FACEBOOK_APP_ID);
      tokenUrl.searchParams.set("client_secret", process.env.FACEBOOK_APP_SECRET || "");
      tokenUrl.searchParams.set("redirect_uri", `${temelUrlAl(req)}/auth/facebook/callback`);
      tokenUrl.searchParams.set("code", code);
      const tokenVeri = await jsonGet(tokenUrl.toString());
      const profil = tokenVeri.access_token ? await jsonGet(`https://graph.facebook.com/me?fields=id,name&access_token=${encodeURIComponent(tokenVeri.access_token)}`) : {};
      return sosyalOturumAc(res, "Facebook", profil.name || "", durumKaydi.kanal);
    } catch (e) {
      res.writeHead(302, { Location: "/?auth=hata&provider=Facebook" });
      return res.end();
    }
  }

  if (req.method === "POST" && yol === "/api/kayit") {
    const g = await govdeOku(req);
    const hamAd = kanalNormalize(g.kullaniciAdi);
    const sifre = String(g.sifre || "");
    if (!hamAd) return jsonYanit(res, 400, { ok: false, hata: "Kullanıcı adı gerekli." });
    if (sifre.length < 4) return jsonYanit(res, 400, { ok: false, hata: "Şifre en az 4 karakter olmalı." });
    const anahtar = "hesap_" + hamAd;
    if (hesapVeritabani.kullanicilar[anahtar]) return jsonYanit(res, 409, { ok: false, hata: "Bu kullanıcı adı zaten kayıtlı." });
    const tuz = crypto.randomBytes(16).toString("hex");
    const tur = [1, 3, 5].includes(Number(g.tur)) ? Number(g.tur) : 1;
    hesapVeritabani.kullanicilar[anahtar] = {
      ad: hamAd,
      saglayici: "Hesap",
      tuz,
      hash: sifreHashle(sifre, tuz),
      profil: { tur, kullanici: hamAd }
    };
    const token = crypto.randomBytes(24).toString("hex");
    hesapVeritabani.oturumlar[token] = { anahtar };
    veritabaniKaydet();
    cerezAyarla(res, token);
    return jsonYanit(res, 200, { ok: true, token, hesap: { saglayici: "Hesap", ad: hamAd }, profil: { tur, kullanici: hamAd } });
  }

  if (req.method === "POST" && yol === "/api/giris") {
    const g = await govdeOku(req);
    const hamAd = kanalNormalize(g.kullaniciAdi);
    const sifre = String(g.sifre || "");
    const anahtar = "hesap_" + hamAd;
    const kayit = hesapVeritabani.kullanicilar[anahtar];
    if (!kayit || !kayit.hash || !kayit.tuz) return jsonYanit(res, 401, { ok: false, hata: "Kullanıcı adı veya şifre hatalı." });
    const gelenHash = Buffer.from(sifreHashle(sifre, kayit.tuz), "hex");
    const kayitliHash = Buffer.from(kayit.hash, "hex");
    if (gelenHash.length !== kayitliHash.length || !crypto.timingSafeEqual(gelenHash, kayitliHash)) {
      return jsonYanit(res, 401, { ok: false, hata: "Kullanıcı adı veya şifre hatalı." });
    }
    const token = crypto.randomBytes(24).toString("hex");
    hesapVeritabani.oturumlar[token] = { anahtar };
    veritabaniKaydet();
    cerezAyarla(res, token);
    return jsonYanit(res, 200, { ok: true, token, hesap: { saglayici: kayit.saglayici || "Hesap", ad: kayit.ad }, profil: kayit.profil || { tur: 1, kullanici: kayit.ad } });
  }

  if (req.method === "POST" && yol === "/api/sosyal-giris") {
    const g = await govdeOku(req);
    const saglayici = ["Google", "TikTok", "Facebook"].includes(g.saglayici) ? g.saglayici : "Hesap";
    const hamAd = kanalNormalize(g.kullaniciAdi) || `${saglayici.toLowerCase()}_${crypto.randomBytes(3).toString("hex")}`;
    const anahtar = `${saglayici.toLocaleLowerCase("tr")}_${hamAd}`;
    if (!hesapVeritabani.kullanicilar[anahtar]) {
      hesapVeritabani.kullanicilar[anahtar] = { ad: hamAd, saglayici, profil: { tur: 1, kullanici: hamAd } };
    }
    const kayit = hesapVeritabani.kullanicilar[anahtar];
    const token = crypto.randomBytes(24).toString("hex");
    hesapVeritabani.oturumlar[token] = { anahtar };
    veritabaniKaydet();
    return jsonYanit(res, 200, { ok: true, token, hesap: { saglayici, ad: kayit.ad }, profil: kayit.profil });
  }

  if (req.method === "GET" && yol === "/api/oturum") {
    const ot = oturumGetir(req);
    if (!ot) return jsonYanit(res, 401, { ok: false });
    return jsonYanit(res, 200, {
      ok: true,
      hesap: { saglayici: ot.kullanici.saglayici || "Hesap", ad: ot.kullanici.ad },
      profil: ot.kullanici.profil || { tur: 1, kullanici: ot.kullanici.ad }
    });
  }

  if (req.method === "POST" && yol === "/api/profil-kaydet") {
    const ot = oturumGetir(req);
    if (!ot) return jsonYanit(res, 401, { ok: false });
    const g = await govdeOku(req);
    const tur = [1, 3, 5].includes(Number(g.tur)) ? Number(g.tur) : (ot.kullanici.profil?.tur || 1);
    const kullanici = kanalNormalize(g.kullanici) || ot.kullanici.ad;
    ot.kullanici.profil = { tur, kullanici };
    veritabaniKaydet();
    return jsonYanit(res, 200, { ok: true, profil: ot.kullanici.profil });
  }

  if (req.method === "POST" && yol === "/api/cikis") {
    const ot = oturumGetir(req);
    if (ot && hesapVeritabani.oturumlar[ot.token]) {
      delete hesapVeritabani.oturumlar[ot.token];
      veritabaniKaydet();
    }
    cerezSil(res);
    return jsonYanit(res, 200, { ok: true });
  }

  // Yalnızca istenen kanala ("demo" veya kullanıcının kendi kanal adına) bağlanır
  if (req.url.startsWith("/olaylar")) {
    const istenenKanal = kanalNormalize(tamUrl.searchParams.get("kanal") || tamUrl.searchParams.get("user") || "");
    const aktifKanal = yayinBaglantisiSagla(istenenKanal);
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
      "Access-Control-Allow-Origin": "*"
    });
    res.write("data: " + JSON.stringify({ type: "nabiz", kanal: aktifKanal || "beklemede" }) + "\n\n");
    if (!aktifKanal) {
      return;
    }
    const istemci = { res, kanal: aktifKanal };
    izleyiciler.add(istemci);
    req.on("close", () => izleyiciler.delete(istemci));
    return;
  }

  if (req.url.startsWith("/logo/")) {
    const logoAd = req.url.slice(6).toUpperCase();
    const dir = __dirname + "/logos";
    const f = fs.existsSync(dir) && fs.readdirSync(dir).find(dosya => dosya.replace(/\.(png|jpe?g|webp)$/i, "").toUpperCase() === logoAd);
    if (!f) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": "image/" + (/png$/i.test(f) ? "png" : /webp$/i.test(f) ? "webp" : "jpeg") });
    return res.end(fs.readFileSync(dir + "/" + f));
  }

  if (req.url.startsWith("/sesler/")) {
    const sesAd = decodeURIComponent(req.url.slice(8).split("?")[0]).toLowerCase();
    const dir = __dirname + "/sesler";
    if (!sesAd || sesAd.includes("..") || !fs.existsSync(dir)) { res.writeHead(404); return res.end(); }
    const f = fs.readdirSync(dir).find(dosya => dosya.toLowerCase() === sesAd || dosya.replace(/\.(mp3|ogg|wav|m4a)$/i, "").toLowerCase() === sesAd);
    if (!f) { res.writeHead(404); return res.end(); }
    const uzanti = f.split(".").pop().toLowerCase();
    const tur = uzanti === "ogg" ? "audio/ogg" : uzanti === "wav" ? "audio/wav" : uzanti === "m4a" ? "audio/mp4" : "audio/mpeg";
    res.writeHead(200, { "Content-Type": tur, "Cache-Control": "public, max-age=3600" });
    return res.end(fs.readFileSync(dir + "/" + f));
  }

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(fs.readFileSync(__dirname + "/oyun.html"));
}).listen(PORT, "0.0.0.0", () => {
  console.log("Oyun çalışıyor, Port:", PORT, "| Varsayılan:", VARSAYILAN_AD || "yok (kullanıcı adına göre)");
});

setInterval(() => gonder({ type: "nabiz" }), 3000);

const sec = a => a[Math.random() * a.length | 0];
setInterval(() => {
  const demoIzleyiciVar = [...izleyiciler].some(i => i.kanal === "demo");
  if (!demoIzleyiciVar) return;
  const user = "izleyici" + (Math.random() * 15 | 0);
  const r = Math.random();
  if (r < 0.35) gonder({ type: "chat", user, text: sec(["fb", "gs", "bjk", "ts", "amed", "bursa"]) }, "demo");
  else if (r < 0.8) gonder({ type: "like", user, count: 5 }, "demo");
  else if (r < 0.85) gonder({ type: "follow", user }, "demo");
  else {
    const [gift, coins] = sec([
      ["Rose", 1], ["TikTok", 1], ["GG", 1], ["Ice Cream Cone", 1], ["Heart Me", 1],
      ["Finger Heart", 5], ["Rosa", 10], ["Friendship Necklace", 10], ["Perfume", 20],
      ["Doughnut", 30], ["Cap", 99], ["Hand Hearts", 100], ["Confetti", 100]
    ]);
    gonder({ type: "gift", user, gift, coins, count: 1 }, "demo");
  }
}, 500);

process.on("uncaughtException", e => console.log("Hata:", e?.message || e));
process.on("unhandledRejection", e => console.log("Hata:", e?.message || e));