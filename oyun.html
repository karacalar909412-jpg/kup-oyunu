<!doctype html><html lang="tr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bayraklı Küp Kapışması</title>
<style>body{margin:0;background:#070d2a;overflow:hidden}canvas{display:block;margin:auto}</style>
<canvas></canvas>
<script>
const T=[["FB","#ffd500","#06205c","fener fenerbahce"],["GS","#fdb912","#a90432","cimbom galatasaray"],["BJK","#fff","#111","besiktas"],["TS","#7a1530","#55b5e5","trabzon trabzonspor"],["AS","#0a8a3a","#d71920","amed amedspor"],["BS","#fff","#078a3c","bursa bursaspor"],["SAM","#fff","#d71920","samsun samsunspor"],["ANK","#ffd200","#14245c","ankara ankaragucu"],["KAY","#ffd500","#d71920","kayseri kayserispor"],["SİV","#fff","#d71920","sivas sivasspor"],["İBFK","#f26522","#0b2a55","basaksehir ibfk"],["GÖZ","#ffd500","#d71920","goztepe goz"],["KON","#fff","#008a45","konya konyaspor"]]
.map(([k,a,b,al])=>({k,a,b,al,p:0,cup:0,x2:0,ice:0}));
T.forEach(t=>{const i=new Image();i.onload=()=>t.logo=i;i.src="/logo/"+t.k.replace("İ","I").replace("Ö","O")});
const norm=s=>s.toLocaleLowerCase("tr").replace(/ı/g,"i").replace(/ç/g,"c").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").trim();
const c=document.querySelector("canvas"),g=c.getContext("2d");
let W,H,U={},msg="Takımının adını yaz!",end=Date.now()+300000;
const bg=document.createElement("canvas");
function size(){W=Math.min(innerWidth,innerHeight*9/16);H=innerHeight;const d=Math.min(devicePixelRatio||1,1.5);
 for(const k of[c,bg]){k.width=W*d;k.height=H*d;k.getContext("2d").setTransform(d,0,0,d,0,0)}
 c.style.width=W+"px";c.style.height=H+"px";
 const b=bg.getContext("2d"),dolu=(c,x,y,w,h)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
 let l=b.createLinearGradient(0,0,0,H);l.addColorStop(0,"#050a24");l.addColorStop(.13,"#1b2a5c");l.addColorStop(1,"#070d2a");dolu(l,0,0,W,H);
 const renk=["#ffd500","#e0243a","#fff","#55b5e5","#0a8a3a","#f26522"];
 for(let i=0;i<700;i++)dolu(renk[i%6]+"88",(i*97.3)%W,H*.065+(i*53.7)%(H*.06),3,3);
 for(const x of[W*.06,W*.94]){const p=b.createRadialGradient(x,H*.02,0,x,H*.02,W*.45);p.addColorStop(0,"#fffc");p.addColorStop(.12,"#cfe0ff55");p.addColorStop(1,"#0000");dolu(p,0,0,W,H*.4)}
 for(let i=0;i<10;i++)dolu(i%2?"#1f7f45":"#19703c",W*.02,H*(.125+.0705*i),W*.96,H*.0705+1);
 b.strokeStyle="#fff5";b.lineWidth=2;b.strokeRect(W*.04,H*.13,W*.92,H*.69);
 b.beginPath();b.moveTo(W*.04,H*.475);b.lineTo(W*.96,H*.475);b.stroke();
 b.beginPath();b.arc(W/2,H*.475,W*.17,0,7);b.stroke();
 b.strokeRect(W*.28,H*.13,W*.44,H*.045);b.strokeRect(W*.28,H*.775,W*.44,H*.045);
 l=b.createRadialGradient(W/2,H*.45,W*.2,W/2,H*.45,H*.6);l.addColorStop(0,"#0000");l.addColorStop(1,"#0009");dolu(l,0,0,W,H)}
size();onresize=size;
const pos=i=>[W*(i==12?.5:.18+.32*(i%3)),H*(.185+.13*Math.floor(i/3))];
const lider=()=>[...T].sort((x,y)=>y.p-x.p)[0];
function add(t,n){if(Date.now()<t.ice)return;t.p+=n*(Date.now()<t.x2?2:1)}
function user(n){return U[n]||(U[n]={x:Math.random()*W,y:H*.9,t:null,big:0,jump:0,seen:0})}
let Q=[],K=null,B=[],gol=null,nabiz=Date.now();
function kart(e,alt){if(Q.length>8)return;const k={ad:(e.name||e.user)+(e.name&&e.name!=e.user?" @"+e.user:""),alt};if(e.foto){k.img=new Image();k.img.referrerPolicy="no-referrer";k.img.src=e.foto}Q.push(k)}
const rakipler=t=>T.filter(x=>x!=t).sort((x,y)=>y.p-x.p);
function cal(t,r,o){const s=Math.floor(r.p*o);r.p-=s;t.p+=s;return s}
function on(e){
 const u=user(e.user);u.seen=Date.now();
 if(e.type=="chat"){const w=norm(e.text),n=T.find(t=>norm(t.k)==w||t.al.split(" ").includes(w));if(n){u.t=n;msg=(e.name||e.user)+" → "+n.k+" (kayıtlı)";const b=u.bek||[];u.bek=[];b.forEach(on)}return}
 if(e.type=="follow"){kart(e,"TAKİP ETTİ!");if(u.t)add(u.t,50);return}
 if(e.type=="gift"&&!u.t){(u.bek=u.bek||[]).push(e);msg=(e.name||e.user)+": takımını yaz, hediyen bekliyor!";return}
 const t=u.t;if(!t)return;u.jump=Date.now()+1500;
 if(e.type=="like"){add(t,e.count);const once=t.like||0;t.like=once+e.count;if(Math.floor(t.like/100)>Math.floor(once/100)){add(t,100);gol={t,z:Date.now()};msg=t.k+" 100 beğeni! +100"}}
 if(e.type=="share")add(t,20);
 if(e.type=="gift"){
  const v=e.coins,n=e.count,puan=v>=99?200:v>=30?150:v>=10?100:v>=2?50:10;
  let m="+"+puan*n;add(t,puan*n);
  if(v>=1000){rakipler(t).forEach(r=>{cal(t,r,.1);r.ice=Date.now()+10000});m="FIRTINA! Herkes dondu"}
  else if(v>=499){const r=rakipler(t)[0];m="HIRSIZ! "+r.k+" takımından "+cal(t,r,.2)+" puan"}
  else if(v>=199){const r=rakipler(t)[0];r.ice=Date.now()+15000;m="BUZ! "+r.k+" 15 sn dondu"}
  if(v>=30)u.big=Date.now()+20000;
  if(v>=99)kart(e,t.k+": "+m);
  if(B.length<20)B.push({x:u.x,y:u.y,t,z:Date.now(),r:v>=30?2:1});
  msg=(e.name||e.user)+" ("+t.k+") "+m}
}
function efekt(now,s){
 if(gol&&now-gol.z<1800){const k=(now-gol.z)/1800,[x,y]=pos(T.indexOf(gol.t));
  for(let i=0;i<24;i++){g.fillStyle=i%2?gol.t.a:gol.t.b;const a=i*.262;g.fillRect(x+Math.cos(a)*k*s*(2+i%3),y+Math.sin(a)*k*s*(2+i%3)+k*k*s*2,6,9)}
  text("GOOOL! "+gol.t.k,W/2,H*.145,H*.034,"#ffe45c")}
 B=B.filter(b=>now-b.z<700);
 B.forEach(b=>{const k=(now-b.z)/700,[x,y]=pos(T.indexOf(b.t));text("⚽",b.x+(x-b.x)*k,b.y+(y-b.y)*k-Math.sin(k*3.14)*s*2,s*.35*b.r)});
 if(!K&&Q.length){K=Q.shift();K.z=now}
 if(!K)return;if(now-K.z>2000){K=null;return}
 const h=H*.058,y=H*.745,x=W*.12,r=h*.42,cx=x+h/2,cy=y+h/2;
 g.fillStyle="#000c";g.fillRect(x,y,W*.76,h);
 g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle="#555";g.fill();g.clip();
 if(K.img&&K.img.complete&&K.img.naturalWidth)g.drawImage(K.img,cx-r,cy-r,r*2,r*2);else text(K.ad[0].toLocaleUpperCase("tr"),cx,cy+r*.35,r);
 g.restore();
 const m=x+h+(W*.76-h)/2,f=(s,yy,boy,col)=>{g.font="900 "+boy+"px system-ui";g.fillStyle=col;g.textAlign="center";g.fillText(s,m,yy,W*.76-h-10)};
 f(K.ad,y+h*.45,h*.34,"#fff");f(K.alt,y+h*.82,h*.28,"#ffe45c")}
function text(s,x,y,f,col="#fff"){g.font="900 "+f+"px system-ui";g.textAlign="center";g.lineJoin="round";g.lineWidth=f/5;g.strokeStyle="#000";g.strokeText(s,x,y,W*.96);g.fillStyle=col;g.fillText(s,x,y,W*.96)}
function poly(col,p){g.fillStyle=col;g.beginPath();p.forEach(q=>g.lineTo(...q));g.fill()}
function frame(){
 const now=Date.now();
 if(now>end){const w=lider();if(w.p){w.cup++;msg="ŞAMPİYON "+w.k+" 🏆"}T.forEach(t=>t.p=t.x2=t.ice=t.like=0);end=now+300000}
 g.drawImage(bg,0,0,W,H);
 const s=Math.min(W*.2,H*.072),lead=lider();
 const left=Math.ceil((end-now)/1000);
 text("⏱ "+Math.floor(left/60)+":"+String(left%60).padStart(2,"0"),W/2,H*.05,H*.035);
 text(msg,W/2,H*.1,H*.022,"#ffe45c");
 T.forEach((t,i)=>{let[x,y]=pos(i);if(B.some(b=>b.t==t&&now-b.z>550))x+=Math.sin(now/20)*5;const h=s/2,d=s*.22;
  if(t==lead&&t.p){g.strokeStyle="#ffe45c";g.lineWidth=5;g.beginPath();g.ellipse(x,y+h,s*.9,s*.35,0,0,7);g.stroke()}
  g.fillStyle="#0005";g.beginPath();g.ellipse(x+d,y+h,s*.7,s*.18,0,0,7);g.fill();
  poly(t.b,[[x-h,y-h],[x-h+d,y-h-d],[x+h+d,y-h-d],[x+h,y-h]]);
  poly(t.b,[[x+h,y-h],[x+h+d,y-h-d],[x+h+d,y+h-d],[x+h,y+h]]);
  poly("#fff4",[[x-h,y-h],[x-h+d,y-h-d],[x+h+d,y-h-d],[x+h,y-h]]);
  poly("#0006",[[x+h,y-h],[x+h+d,y-h-d],[x+h+d,y+h-d],[x+h,y+h]]);
  g.fillStyle=t.a;g.fillRect(x-h,y-h,s,s);g.fillStyle=t.b;g.fillRect(x-h,y-h,s/3,s);g.fillRect(x+h-s/3,y-h,s/3,s);
  if(now<t.ice){g.fillStyle="#9fe8ffcc";g.fillRect(x-h,y-h,s,s)}
  if(t.logo){const m=s*.8/Math.max(t.logo.width,t.logo.height),lw=t.logo.width*m,lh=t.logo.height*m;g.drawImage(t.logo,x-lw/2,y-s*.1-lh/2,lw,lh);text(t.k,x,y+s*.48,s*.24)}else text(t.k,x,y+s*.12,s*.32);text(t.p+(now<t.x2?" ×2":""),x,y-h-d-3,s*.3);
  if(t.cup)text("🏆"+t.cup,x,y+h-3,s*.22)});
 Object.entries(U).filter(([,u])=>u.t).sort((a,b)=>b[1].seen-a[1].seen).slice(0,40).forEach(([n,u])=>{if(!u.t)return;if(now-u.seen>240000)return;
  const[x,y]=pos(T.indexOf(u.t));let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))%997;
  u.x+=(x+(h%100/100-.5)*s*1.6-u.x)*.04;u.y+=(y+s*.75+(h%7)*3-u.y)*.04;
  const r=s*(now<u.big?.28:.16),j=now<u.jump?Math.abs(Math.sin(now/120))*r*2:0;
  const fx=u.x-r/2,fy=u.y-r-j;g.fillStyle=u.t.b;g.fillRect(fx-r*.3,fy,r*1.6,r*.5);g.fillRect(fx,fy,r,r*1.4);g.fillStyle=u.t.a;g.fillRect(fx+r/3,fy,r/3,r*1.4);g.strokeStyle="#000a";g.lineWidth=1;g.strokeRect(fx,fy,r,r*1.4);
  g.fillStyle="#f1c27d";g.beginPath();g.arc(u.x,u.y-r*1.5-j,r*.6,0,7);g.fill();
  text(n.slice(0,10),u.x,u.y-r*2.4-j,Math.max(9,r*.8))});
 ["Önce takımını yaz, sonra hediye at!","Hediyeler: +10 +50 +100 +150 +200","100 beğeni = GOL +100 | Büyük hediye: Buz, Hırsız"].forEach((l,i)=>text(l,W/2,H*(.84+.033*i),H*.019));
 efekt(now,s);
 if(now-nabiz>8000)text("BAĞLANTI DONDU: Termux'u kontrol et",W/2,H*.5,H*.022,"#ff5555");
 }
let son=0;(function dongu(z){requestAnimationFrame(dongu);if(z-son>=32){son=z;frame()}})(100);
new EventSource("/olaylar").onmessage=m=>{nabiz=Date.now();const e=JSON.parse(m.data);if(e.type!="nabiz")on(e)};
</script></html>
