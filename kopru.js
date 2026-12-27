// Kullanım:  node kopru.js kullaniciadi   |   node kopru.js demo
const http = require("http"), fs = require("fs");
const ad = (process.argv[2] || process.env.TIKTOK_USER || "").replace("@", "").trim();
const PORT = process.env.PORT || 8080;
if (!ad) { console.log("Kullanıcı adı yaz: node kopru.js kullaniciadi"); process.exit(1); }
const izleyiciler = new Set();
const gonder = e => izleyiciler.forEach(r => r.write("data: " + JSON.stringify(e) + "\n\n"));

http.createServer((req, res) => {
  if (req.url === "/olaylar") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
    izleyiciler.add(res);
    req.on("close", () => izleyiciler.delete(res));
    return;
  }
  if (req.url.startsWith("/logo/")) {
    const ad = req.url.slice(6).toUpperCase(), dir = __dirname + "/logos";
    const f = fs.existsSync(dir) && fs.readdirSync(dir).find(f => f.replace(/\.(png|jpe?g|webp)$/i, "").toUpperCase() === ad);
    if (!f) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": "image/" + (/png$/i.test(f) ? "png" : /webp$/i.test(f) ? "webp" : "jpeg") });
    return res.end(fs.readFileSync(dir + "/" + f));
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(fs.readFileSync(__dirname + "/oyun.html"));
}).listen(PORT, "0.0.0.0", () => console.log("Oyun açıldı, port " + PORT + ", TikTok hesabı: " + ad));

setInterval(() => gonder({ type: "nabiz" }), 3000);

if (ad === "demo") {
  const sec = a => a[Math.random() * a.length | 0];
  setInterval(() => {
    const user = "izleyici" + (Math.random() * 15 | 0);
    const r = Math.random();
    if (r < .35) gonder({ type: "chat", user, text: sec(["fb", "gs", "bjk", "ts", "amed", "bursa"]) });
    else if (r < .8) gonder({ type: "like", user, count: 5 });
    else if (r < .85) gonder({ type: "follow", user });
    else { const [gift, coins] = sec([["Rose",1],["TikTok",1],["GG",1],["Ice Cream Cone",1],["Heart Me",1],["Finger Heart",5],["Rosa",10],["Friendship Necklace",10],["Perfume",20],["Doughnut",30],["Cap",99],["Hand Hearts",100],["Confetti",100]]); gonder({ type: "gift", user, gift, coins, count: 1 }); }
  }, 500);
} else {
  const { TikTokLiveConnection, WebcastEvent: E } = require("tiktok-live-connector");
  const t = new TikTokLiveConnection(ad);
  const kim = d => d.user?.uniqueId || d.user?.displayId || d.uniqueId || d.user?.nickname || "izleyici";
  const ilk = x => x?.urlList?.[0] || x?.urls?.[0] || x?.url?.[0] || x?.urlListList?.[0];
  const ara = (o, derin = 0) => {   // alan adı değişse de profil fotoğrafını bul
    for (const [k, v] of Object.entries(o || {})) {
      if (typeof v === "string" && /^https?:/.test(v) && derin) return v;
      if (v && typeof v === "object" && (derin || /avatar|picture/i.test(k))) { const b = ara(v, derin + 1); if (b) return b; }
    }
  };
  const bilgi = d => ({ user: kim(d), name: d.user?.nickname || d.nickname || kim(d),
    foto: ilk(d.user?.avatarThumb) || ilk(d.user?.profilePicture) || ilk(d.user?.avatarMedium) || d.profilePictureUrl || ara(d.user) || "" });
  t.on(E.CHAT, d => gonder({ type: "chat", ...bilgi(d), text: d.comment || d.content || "" }));
  t.on(E.LIKE, d => gonder({ type: "like", ...bilgi(d), count: Number(d.likeCount || d.count) || 1 }));
  t.on(E.FOLLOW, d => { const b = bilgi(d); console.log("TAKİP:", b.name, "@" + b.user, b.foto ? "(fotoğraf var)" : "(fotoğraf YOK)"); });
  t.on(E.FOLLOW, d => gonder({ type: "follow", ...bilgi(d) }));
  t.on(E.SHARE, d => gonder({ type: "share", ...bilgi(d) }));
  t.on(E.GIFT, d => {
    const g = d.giftDetails || d.gift || {};
    if ((g.giftType ?? g.type) === 1 && !d.repeatEnd) return;   // seri hediye bitince say
    console.log("HEDİYE:", g.giftName || g.name, "| jeton:", g.diamondCount);
    gonder({ type: "gift", ...bilgi(d), gift: g.giftName || g.name || "Hediye",
      coins: Number(g.diamondCount) || 1, count: Number(d.repeatCount) || 1 });
  });
  const baglan = () => t.connect().then(() => console.log("TikTok bağlandı"))
    .catch(e => { console.log("Bağlanamadı:", e.message); setTimeout(baglan, 15000); });
  t.on("error", e => console.log("TikTok uyarısı:", e?.info || e?.message || e));
  process.on("uncaughtException", e => console.log("Hata (köprü çalışmaya devam ediyor):", e.message));
  process.on("unhandledRejection", e => console.log("Hata (köprü çalışmaya devam ediyor):", e?.message || e));
  t.on("disconnected", () => setTimeout(baglan, 15000));
  baglan();
}
