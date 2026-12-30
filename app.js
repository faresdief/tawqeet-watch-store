const WA="201282083162";
const P=[
{id:1,n:"كلاسيك روز جولد",b:"Rose Gold",t:"كلاسيك",mv:"كوارتز",p:4200,o:5200,r:4.9,i:"p3",d:["مينا كرونوغراف","استيك جلد طبيعي","مقاوم للماء ٥٠م","زجاج سفير"]},
{id:2,n:"أوبسيديان ستيل",b:"Obsidian",t:"سبورت",mv:"أوتوماتيك",p:5800,o:6900,r:4.8,i:"p2",d:["علبة ستانلس ستيل","حركة أوتوماتيك","مقاوم للماء ١٠٠م","احتياطي طاقة ٤٠ ساعة"]},
{id:3,n:"مينيمال سكاي",b:"Minimal",t:"كلاسيك",mv:"كوارتز",p:2600,o:3100,r:4.7,i:"p1",d:["تصميم بسيط ٣٨ مم","استيك جلد","حركة كوارتز يابانية","وزن خفيف"]},
{id:4,n:"نايت دايفر",b:"Night Diver",t:"سبورت",mv:"أوتوماتيك",p:7400,o:null,r:4.9,i:"p8",d:["حلقة سيراميك","مقاوم للماء ٢٠٠م","ستانلس 316L","مينا مضيئة"]},
{id:5,n:"كريم كرونو",b:"Cream Chrono",t:"كلاسيك",mv:"كوارتز",p:3300,o:3900,r:4.6,i:"p5",d:["مينا كريمي","استيك بني","٣ عدادات كرونو","علبة ٤٢ مم"]},
{id:6,n:"بلاك ماتريكس",b:"Black Matrix",t:"عصري",mv:"كوارتز",p:2100,o:2500,r:4.5,i:"p4",d:["استيك ميش معدن","مينا أسود","كوارتز","علبة ٤٠ مم"]},
{id:7,n:"ستون كرونو",b:"Stone Chrono",t:"عصري",mv:"كوارتز",p:6200,o:7300,r:4.8,i:"p6",d:["كرونوغراف رياضي","زجاج مقاوم للخدش","علبة تيتانيوم","مقاوم للماء ١٠٠م"]},
{id:8,n:"ترايل أدفنتشر",b:"Trail",t:"سبورت",mv:"كوارتز",p:1650,o:null,r:4.4,i:"p7",d:["استيك جلد برتقالي","مقاوم للصدمات","مقاوم للماء ٥٠م","علبة ٤٤ مم"]}];
const $=s=>document.querySelector(s);
const ar=n=>Number(n).toLocaleString("ar-EG");
const f=n=>ar(n)+" ج.م";
function cnt(n){const d=n%100;if(n===1)return ar(1)+" ساعة";if(n===2)return ar(2)+" ساعتين";if(d>=3&&d<=10)return ar(n)+" ساعات";return ar(n)+" ساعة"}
let cat="الكل",cart=JSON.parse(localStorage.tw||"{}");
const cats=["الكل",...new Set(P.map(x=>x.t))];
$("#chips").innerHTML=cats.map(c=>`<button class="chip${c==cat?" on":""}">${c}</button>`).join("");
$("#chips").onclick=e=>{if(e.target.className.startsWith("chip")){cat=e.target.textContent;[...$("#chips").children].forEach(c=>c.classList.toggle("on",c.textContent==cat));draw()}};
$("#sort").onchange=draw;$("#q").oninput=draw;
function draw(){let l=P.filter(x=>(cat=="الكل"||x.t==cat)&&(x.n+x.b).toLowerCase().includes($("#q").value.trim().toLowerCase()));
const s=$("#sort").value;if(s=="asc")l.sort((a,b)=>a.p-b.p);if(s=="desc")l.sort((a,b)=>b.p-a.p);if(s=="rate")l.sort((a,b)=>b.r-a.r);
$("#count").textContent=cnt(l.length);$("#empty").hidden=l.length>0;
$("#grid").innerHTML=l.map(x=>`<article class="card" data-id="${x.id}"><div class="im"><img loading="lazy" decoding="async" src="./${x.i}.webp" alt="${x.n}"></div><div class="in"><h3>${x.n}</h3><small>${x.b}</small><div class="meta"><span class="mv">${x.mv}</span><span class="rate">★ ${ar(x.r)}</span></div><div class="pr"><b>${f(x.p)}</b></div><button class="add" data-add="${x.id}">أضف للسلة</button></div></article>`).join("")}
$("#grid").onclick=e=>{const a=e.target.closest("[data-add]");if(a){add(+a.dataset.add);e.stopPropagation();return}const c=e.target.closest(".card");if(c)quick(+c.dataset.id)};
function quick(id){const x=P.find(y=>y.id==id);$("#mbody").innerHTML=`<div class="mv"><img src="./${x.i}.webp" alt="${x.n}"><div class="t"><h3>${x.n}</h3><small>${x.b}</small><div class="meta"><span class="mvt">${x.mv}</span><span class="rate">★ ${ar(x.r)}</span></div><div class="pr"><b>${f(x.p)}</b></div><ul>${x.d.map(d=>`<li>${d}</li>`).join("")}</ul><button class="btn solid full" id="ma">أضف للسلة</button><a class="btn outline full" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent("عايز أطلب: "+x.n+" بسعر "+x.p+" ج.م")}">اطلب هذه الساعة الآن</a></div></div>`;$("#modal").hidden=false;$("#ma").onclick=()=>{add(id);$("#modal").hidden=true}}
$("#mx").onclick=()=>$("#modal").hidden=true;$("#modal").onclick=e=>{if(e.target.id=="modal")$("#modal").hidden=true};
function save(){localStorage.tw=JSON.stringify(cart);const n=Object.values(cart).reduce((a,b)=>a+b,0);$("#cnt").textContent=ar(n);$("#cnt").classList.remove("bump");void $("#cnt").offsetWidth;$("#cnt").classList.add("bump");
let t=0;const el=$("#items");const ids=Object.keys(cart);
el.innerHTML=ids.length?ids.map(i=>{const x=P.find(y=>y.id==i),q=cart[i];t+=x.p*q;return`<div class="it"><img src="./${x.i}.webp" alt="" loading="lazy"><div><b>${x.n}</b><div class="q"><button data-m="${i}" aria-label="تقليل">-</button>${ar(q)}<button data-p="${i}" aria-label="زيادة">+</button></div></div><b>${f(x.p*q)}</b></div>`}).join(""):'<p class="noitems">السلة فاضية</p>';
$("#tot").textContent=f(t);const msg="طلب جديد من موقع توقيت:\n"+ids.map(i=>{const x=P.find(y=>y.id==i);return`- ${x.n} × ${cart[i]} = ${x.p*cart[i]} ج.م`}).join("\n")+"\nالإجمالي: "+t+" ج.م";
$("#order").href=ids.length?`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`:"#"}
function add(id){cart[id]=(cart[id]||0)+1;save();open(true)}
$("#items").onclick=e=>{const m=e.target.dataset.m,p=e.target.dataset.p;if(m){cart[m]--;if(cart[m]<1)delete cart[m]}if(p)cart[p]++;if(m||p)save()};
function open(o){$("#drawer").classList.toggle("on",o);$("#ov").classList.toggle("on",o);$("#drawer").setAttribute("aria-hidden",!o)}
$("#cartBtn").onclick=()=>open(true);$("#dx").onclick=$("#ov").onclick=()=>open(false);
$("#waTop").href=$("#waBot").href=`https://wa.me/${WA}?text=${encodeURIComponent("السلام عليكم، عايز أسأل عن الساعات")}`;
addEventListener("scroll",()=>$("#hd").classList.toggle("s",scrollY>40),{passive:true});
draw();save();
