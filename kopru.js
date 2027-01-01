// Her yayıncı: site-adresi/?user=kullaniciadi   (deneme: ?user=demo)
const http = require("http"), fs = require("fs");
const PORT = process.env.PORT || 8080, SINIR = Number(process.env.SINIR) || 5;
const odalar = new Map(); // kullanıcı adı -> { izleyiciler, kapat }

function odaAc(ad) {
  const izleyiciler = new Set();
  const gonder = e => izleyiciler.forEach(r => r.write("data: " + JSON.stringify(e) + "\n\n"));
  const nabiz = setInterval(() => gonder({ type: "nabiz" }), 3000);
  const oda = { izleyiciler };
  let kapali = false, t = null, sayac = null, demo = null;
  oda.kapat = () => { kapali = true; clearInterval(nabiz); clearInterval(demo); clearTimeout(sayac); try { t?.disconnect(); } catch (e) {} odalar.delete(ad); };
  if (ad === "demo") {
    const sec = a => a[Math.random() * a.length | 0];
    demo = setInterval(() => {
      const user = "izleyici" + (Math.random() * 15 | 0), r = Math.random();
      if (r < .35) gonder({ type: "chat", user, text: sec(["fb", "gs", "bjk", "ts"]) });
      else if (r < .85) gonder({ type: "like", user, count: 5 });
      else gonder({ type: "gift", user, gift: "Deneme", coins: sec([1, 5, 10, 30, 99]), count: 1 });
    }, 500);
    return oda;
  }
  const { TikTokLiveConnection, WebcastEvent: E } = require("tiktok-live-connector");
  t = new TikTokLiveConnection(ad);
  const ilk = x => x?.urlList?.[0] || x?.urls?.[0] || x?.url?.[0];
  const bilgi = d => {
    const user = d.user?.uniqueId || d.user?.displayId || d.uniqueId || d.user?.nickname || "izleyici";
    return { user, name: d.user?.nickname || d.nickname || user,
      foto: ilk(d.user?.avatarThumb) || ilk(d.user?.profilePicture) || ilk(d.user?.avatarMedium) || d.profilePictureUrl || "" };
  };
  t.on(E.CHAT, d => gonder({ type: "chat", ...bilgi(d), text: d.comment || d.content || "" }));
  t.on(E.LIKE, d => gonder({ type: "like", ...bilgi(d), count: Number(d.likeCount || d.count) || 1 }));
  t.on(E.FOLLOW, d => gonder({ type: "follow", ...bilgi(d) }));
  t.on(E.SHARE, d => gonder({ type: "share", ...bilgi(d) }));
  t.on(E.GIFT, d => {
    const g = d.giftDetails || d.gift || {};
    if ((g.giftType ?? g.type) === 1 && !d.repeatEnd) return;
    gonder({ type: "gift", ...bilgi(d), gift: g.giftName || g.name || "Hediye",
      coins: Number(g.diamondCount) || 1, count: Number(d.repeatCount) || 1 });
  });
  const tekrar = () => { if (kapali) return; clearTimeout(sayac); sayac = setTimeout(baglan, 15000); };
  const baglan = () => t.connect()
    .then(() => { if (kapali) t.disconnect(); else console.log(ad, "TikTok bağlandı"); })
    .catch(e => { console.log(ad, "Bağlanamadı:", e.message); tekrar(); });
  t.on("disconnected", tekrar);
  t.on("error", e => console.log(ad, "uyarı:", e?.info || e?.message || e));
  baglan();
  return oda;
}

const IKON = { 192: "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",
  512: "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" };
const UYGULAMA = JSON.stringify({ name: "@ardabeyy16 Oyunları", short_name: "Oyunlarım", start_url: "/", scope: "/",
  display: "fullscreen", orientation: "portrait", background_color: "#070d2a", theme_color: "#070d2a",
  icons: [192, 512].map(n => ({ src: "/ikon-" + n + ".png", sizes: n + "x" + n, type: "image/png", purpose: "any" })) });
const BAS = `<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/ikon-192.png"><meta name="theme-color" content="#070d2a"><script>navigator.serviceWorker?.register("/sw.js")</script>`;

// Yeni oyun eklemek için: buraya bir satır ekle, html dosyasını depoya yükle.
const OYUNLAR = {
  takim: { ad: "Takım Oyunu", ikon: "⚽", dosya: "oyun.html", bilgi: "Takımını yaz, hediyelerle şampiyon yap" },
  denge: { ad: "Denge Yarışı", ikon: "🤸", dosya: "denge.html", bilgi: "Parkurdan düşmeden bitişe ulaş (deneme sürümü)" },
};

const GIRIS = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>@ardabeyy16 Takım Savaşları</title>${BAS}<style>
*{box-sizing:border-box}html{background:#070d2a}body{margin:0;min-height:100vh;font-family:system-ui;color:#fff;text-align:center;display:flex;align-items:center;justify-content:center;padding:20px;
background:#070d2a}
main{width:100%;max-width:380px;background:#070d2ad9;border:2px solid #ffd50066;border-radius:24px;padding:28px 20px}
h1{margin:6px 0;color:#ffd500;font-size:30px;text-shadow:0 3px 0 #000}.top{font-size:54px}
input,button{width:100%;font-size:18px;padding:14px;border:0;border-radius:14px;margin-top:10px;text-align:center}
button{background:linear-gradient(#ffe45c,#ffb800);color:#1a1200;font-weight:800}a{color:#ffd500}.takip{display:inline-block;background:#fe2c55;color:#fff;text-decoration:none;font-weight:800;padding:10px 26px;border-radius:30px;margin:6px 0}small{display:block;margin-top:14px;opacity:.75}
</style></head><body><main><div class="top">⚽🏆</div>
<h1>@ardabeyy16<br>Takım Savaşları</h1><a class="takip" href="https://www.tiktok.com/@ardabeyy16" target="_blank" rel="noopener">➕ Takip et</a><p>TikTok kullanıcı adını yaz (@ olmadan)</p>
<form id="f"><select id="n" style="width:100%;font-size:18px;padding:14px;border-radius:14px;margin-top:10px;text-align:center"><option value="1">1 Tur</option><option value="3" selected>3 Tur</option><option value="5">5 Tur</option></select>
<select id="o" style="width:100%;font-size:18px;padding:14px;border-radius:14px;margin-top:10px;text-align:center"><option value="takim">⚽ Takım Oyunu</option><option value="denge">🤸 Denge Yarışı</option></select>
<input id="u" placeholder="kullaniciadi" required autocapitalize="off" autocorrect="off">
<button>Başlat</button></form><p id="m" style="color:#ffd500"></p><p><a style="color:#ffd500" href="?user=demo" onclick="this.href='?user=demo&tur='+n.value+'&oyun='+o.value">Demo</a></p>
<script>
f.onsubmit=async e=>{e.preventDefault();const ad=u.value.trim().replace(/^@/,"").toLowerCase();
 if(!/^[a-z0-9._]{2,24}$/.test(ad)){m.textContent="Kullanıcı adını kontrol et (görünen isim değil).";return}
 m.textContent="Kontrol ediliyor...";const git=()=>location.search="?user="+ad+"&tur="+n.value+"&oyun="+o.value;
 try{const j=await(await fetch("/kontrol?user="+ad)).json();
  if(j.yayinda===true)return git();
  if(j.yayinda===false)return m.textContent="Bu kullanıcı şu anda canlı yayında değil.";
  m.textContent="Kontrol edilemedi. Yayındaysan yine de başlatabilirsin.";
  const b=document.createElement("button");b.type="button";b.textContent="Yine de başlat";b.onclick=git;m.append(b);
 }catch(x){m.textContent="Sunucuya ulaşılamadı, tekrar dene."}};
</script><small>Bu site @ardabeyy16 tarafından yapıldı 💚🤍</small></main></body></html>`;

process.on("uncaughtException", e => console.log("Hata:", e.message));
process.on("unhandledRejection", e => console.log("Hata:", e?.message || e));

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const ad = (url.searchParams.get("user") || "").replace("@", "").trim().toLowerCase();
  const gecerli = /^[a-z0-9._]{2,24}$/.test(ad);
  const bitir = (kod, tur, veri) => { res.writeHead(kod, { "Content-Type": tur }); res.end(veri); };
  if (url.pathname === "/ping") return bitir(200, "text/plain", "ok");
  if (url.pathname === "/manifest.webmanifest") return bitir(200, "application/manifest+json", UYGULAMA);
  if (url.pathname === "/ikon-192.png") return bitir(200, "image/png", Buffer.from(IKON[192], "base64"));
  if (url.pathname === "/ikon-512.png") return bitir(200, "image/png", Buffer.from(IKON[512], "base64"));
  if (url.pathname === "/sw.js") return bitir(200, "text/javascript", 'self.addEventListener("fetch", () => {});');
  if (url.pathname === "/kontrol") {
    const cevap = v => bitir(200, "application/json", JSON.stringify({ yayinda: v }));
    if (!gecerli) return cevap(null);
    Promise.resolve()
      .then(() => new (require("tiktok-live-connector").TikTokLiveConnection)(ad).fetchIsLive())
      .then(v => cevap(!!v))
      .catch(e => { console.log(ad, "kontrol hatası:", e.message); cevap(null); });
    return;
  }
  if (url.pathname === "/olaylar") {
    if (!gecerli || (!odalar.has(ad) && odalar.size >= SINIR)) return bitir(503, "text/plain", "dolu");
    if (!odalar.has(ad)) odalar.set(ad, odaAc(ad));
    const oda = odalar.get(ad);
    clearTimeout(oda.bos);
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
    oda.izleyiciler.add(res);
    req.on("close", () => {
      oda.izleyiciler.delete(res);
      if (!oda.izleyiciler.size) oda.bos = setTimeout(oda.kapat, 60000);
    });
    return;
  }
  if (url.pathname.startsWith("/logo/")) {
    const istek = url.pathname.slice(6).toUpperCase(), dir = __dirname + "/logos";
    const f = fs.existsSync(dir) && fs.readdirSync(dir).find(f => f.replace(/\.(png|jpe?g|webp)$/i, "").toUpperCase() === istek);
    if (!f) return bitir(404, "text/plain", "");
    return bitir(200, "image/" + (/png$/i.test(f) ? "png" : /webp$/i.test(f) ? "webp" : "jpeg"), fs.readFileSync(dir + "/" + f));
  }
  const kod = url.searchParams.get("oyun") || (gecerli ? "takim" : "");
  const oyun = Object.prototype.hasOwnProperty.call(OYUNLAR, kod) ? OYUNLAR[kod] : null;
  if (!oyun) {
    const kartlar = Object.entries(OYUNLAR).map(([k, o]) => `<a href="?oyun=${k}"><i>${o.ikon}</i>${o.ad}</a>`).join("")
      + '<div><i>🔒</i>Yakında</div>'.repeat(6);
    const menu = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>@ardabeyy16 Oyunları</title>${BAS}<style>
*{box-sizing:border-box;margin:0}body{background:#070d2a;color:#fff;font-family:system-ui;text-align:center}
section{display:none;padding:24px 16px 90px;max-width:420px;margin:auto}#ana{display:block}
section:target{display:block}#oyunlar:target~#ana{display:none}
h1{color:#ffd500;margin:8vh 0 32px}h2{color:#ffd500;margin-bottom:16px}
.btn{display:block;background:#ffd500;color:#111;font-weight:800;font-size:20px;padding:18px;border-radius:14px;margin:14px 0;text-decoration:none}
.k{background:#fe2c55;color:#fff}.g{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.g>*{background:#16204a;border-radius:16px;padding:18px 6px;color:#fff;text-decoration:none;font-weight:800}.g div{opacity:.45}.g i{display:block;font-size:38px;font-style:normal;margin-bottom:6px}
nav{position:fixed;left:0;right:0;bottom:0;display:flex;background:#101a3d}nav a{flex:1;padding:18px;color:#fff;text-decoration:none;font-weight:800}
small{display:block;margin-top:28px;opacity:.6}</style>
<section id="oyunlar"><h2>Oyunlar</h2><div class="g">${kartlar}</div></section>
<section id="ana"><h1>@ardabeyy16<br>Oyunları</h1><a class="btn" href="#oyunlar">🎮 Oyunlar</a>
<a class="btn k" href="https://www.tiktok.com/@ardabeyy16" target="_blank" rel="noopener">➕ Takip et</a><small>Bu site @ardabeyy16 tarafından yapıldı 💚🤍</small></section>
<nav><a href="#ana">🏠 Ana Menü</a><a href="#oyunlar">🎮 Oyunlar</a></nav></html>`;
    return bitir(200, "text/html; charset=utf-8", menu);
  }
  if (!gecerli) return bitir(200, "text/html; charset=utf-8", GIRIS
    .replace("Takım Savaşları</h1>", oyun.ad + "</h1>")
    .replace('<option value="' + kod + '"', '<option selected value="' + kod + '"')
    .replace('<select id="o" style="', '<select id="o" hidden style="display:none;')
    .replace("<form id=\"f\">", '<a href="/#oyunlar">← Oyunlar</a><form id="f">'));
  const sayfa = fs.readFileSync(__dirname + "/" + oyun.dosya, "utf8")
    .replace("</title>", "</title>" + BAS)
    .replace('new EventSource("/olaylar")', 'new EventSource("/olaylar"+location.search)')
    .replace("</script></html>", 'setInterval(()=>fetch("/ping"),240000);\n</script></html>');
  bitir(200, "text/html; charset=utf-8", sayfa);
}).listen(PORT, "0.0.0.0", () => console.log("Site açık, port " + PORT));
