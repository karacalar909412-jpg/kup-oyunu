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

const GIRIS = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>@ardabeyy16 Takım Savaşları</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;font-family:system-ui;color:#fff;text-align:center;display:flex;align-items:center;justify-content:center;padding:20px;
background:radial-gradient(circle at 8% 4%,#fff 0,#cfe0ff66 4%,transparent 30%),radial-gradient(circle at 92% 4%,#fff 0,#cfe0ff66 4%,transparent 30%),linear-gradient(#050a24 0,#1b2a5c 55%,#0d3b22 55.3%,#14662f 100%) fixed}
body:before{content:"";position:fixed;left:0;right:0;bottom:0;height:45%;z-index:-1;background:repeating-linear-gradient(#ffffff0d 0 34px,transparent 34px 68px)}
body:after{content:"";position:fixed;left:50%;top:78%;width:260px;height:110px;margin-left:-130px;border:3px solid #fff5;border-radius:50%;z-index:-1}
main{width:100%;max-width:380px;background:#070d2ad9;border:2px solid #ffd50066;border-radius:24px;padding:28px 20px;box-shadow:0 20px 50px #0009}
h1{margin:6px 0;color:#ffd500;font-size:30px;text-shadow:0 3px 0 #000}.top{font-size:54px}
input,button{width:100%;font-size:18px;padding:14px;border:0;border-radius:14px;margin-top:10px;text-align:center}
button{background:linear-gradient(#ffe45c,#ffb800);color:#1a1200;font-weight:800}a{color:#ffd500}.takip{display:inline-block;background:#fe2c55;color:#fff;text-decoration:none;font-weight:800;padding:10px 26px;border-radius:30px;margin:6px 0}small{display:block;margin-top:14px;opacity:.75}
</style></head><body><main><div class="top">⚽🏆</div>
<h1>@ardabeyy16<br>Takım Savaşları</h1><a class="takip" href="https://www.tiktok.com/@ardabeyy16" target="_blank" rel="noopener">➕ Takip et</a><p>TikTok kullanıcı adını yaz (@ olmadan)</p>
<form id="f"><select id="n" style="width:100%;font-size:18px;padding:14px;border-radius:14px;margin-top:10px;text-align:center"><option value="1">1 Tur</option><option value="3" selected>3 Tur</option><option value="5">5 Tur</option></select>
<input id="u" placeholder="kullaniciadi" required autocapitalize="off" autocorrect="off">
<button>Başlat</button></form><p id="m" style="color:#ffd500"></p><p><a style="color:#ffd500" href="?user=demo" onclick="this.href='?user=demo&tur='+n.value">Demo</a></p>
<script>
f.onsubmit=async e=>{e.preventDefault();const ad=u.value.trim().replace(/^@/,"").toLowerCase();
 if(!/^[a-z0-9._]{2,24}$/.test(ad)){m.textContent="Kullanıcı adını kontrol et (görünen isim değil).";return}
 m.textContent="Kontrol ediliyor...";const git=()=>location.search="?user="+ad+"&tur="+n.value;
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
  if (!gecerli) return bitir(200, "text/html; charset=utf-8", GIRIS);
  const sayfa = fs.readFileSync(__dirname + "/oyun.html", "utf8")
    .replace('new EventSource("/olaylar")', 'new EventSource("/olaylar"+location.search)')
    .replace("</script>", 'setInterval(()=>fetch("/ping"),240000);\n</script>');
  bitir(200, "text/html; charset=utf-8", sayfa);
}).listen(PORT, "0.0.0.0", () => console.log("Site açık, port " + PORT));
