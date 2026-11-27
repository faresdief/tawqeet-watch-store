const IM={p1:"p1",p2:"p2",p3:"p3",p4:"p4",p5:"p5",p6:"p6",p7:"p7",p8:"p8"};
const WA="201282083162";
const P=[
{id:1,n:"كلاسيك روز جولد",b:"Rose Gold",t:"كلاسيك",p:4200,o:5200,r:4.9,i:"p3",d:["مينا كرونوغراف","استيك جلد طبيعي","مقاوم للماء 50م","زجاج سفير"]},
{id:2,n:"أوبسيديان ستيل",b:"Obsidian",t:"سبورت",p:5800,o:6900,r:4.8,i:"p2",d:["علبة ستانلس ستيل","حركة أوتوماتيك","مقاوم للماء 100م","احتياطي طاقة 40 ساعة"]},
{id:3,n:"مينيمال سكاي",b:"Minimal",t:"كلاسيك",p:2600,o:3100,r:4.7,i:"p1",d:["تصميم بسيط 38 مم","استيك جلد","حركة كوارتز يابانية","وزن خفيف"]},
{id:4,n:"نايت دايفر",b:"Night Diver",t:"سبورت",p:7400,o:null,r:4.9,i:"p8",d:["حلقة سيراميك","مقاوم للماء 200م","ستانلس 316L","مينا مضيئة"]},
{id:5,n:"كريم كرونو",b:"Cream Chrono",t:"كلاسيك",p:3300,o:3900,r:4.6,i:"p5",d:["مينا كريمي","استيك بني","3 عدادات كرونو","علبة 42 مم"]},
{id:6,n:"بلاك ماتريكس",b:"Black Matrix",t:"عصري",p:2100,o:2500,r:4.5,i:"p4",d:["استيك ميش معدن","مينا أسود","كوارتز","علبة 40 مم"]},
{id:7,n:"ستون كرونو",b:"Stone Chrono",t:"عصري",p:6200,o:7300,r:4.8,i:"p6",d:["كرونوغراف رياضي","زجاج مقاوم للخدش","علبة تيتانيوم","مقاوم للماء 100م"]},
{id:8,n:"ترايل أدفنتشر",b:"Trail",t:"سبورت",p:1650,o:null,r:4.4,i:"p7",d:["استيك جلد برتقالي","مقاوم للصدمات","مقاوم للماء 50م","علبة 44 مم"]}];
const $=s=>document.querySelector(s),f=n=>n.toLocaleString("ar-EG")+" ج.م";
let cat="الكل",cart=JSON.parse(localStorage.tw||"{}");
const cats=["الكل",...new Set(P.map(x=>x.t))];
$("#chips").innerHTML=cats.map(c=>`<button class="chip${c==cat?" on":""}">${c}</button>`).join("");
$("#chips").onclick=e=>{if(e.target.className.startsWith("chip")){cat=e.target.textContent;[...$("#chips").children].forEach(c=>c.classList.toggle("on",c.textContent==cat));draw()}};
$("#sort").onchange=draw;$("#q").oninput=draw;
function draw(){let l=P.filter(x=>(cat=="الكل"||x.t==cat)&&(x.n+x.b).toLowerCase().includes($("#q").value.trim().toLowerCase()));
const s=$("#sort").value;if(s=="asc")l.sort((a,b)=>a.p-b.p);if(s=="desc")l.sort((a,b)=>b.p-a.p);if(s=="rate")l.sort((a,b)=>b.r-a.r);
$("#count").textContent=l.length+" ساعة";$("#empty").hidden=l.length>0;
$("#grid").innerHTML=l.map((x,k)=>`<article class="card" data-id="${x.id}" style="animation-delay:${k*50}ms"><div class="im"><img loading="lazy" src="./${IM[x.i]}.webp" alt="${x.n}">${x.o?`<span class="tag">-${Math.round((1-x.p/x.o)*100)}%</span>`:""}</div><div class="in"><small>${x.b} · ★ ${x.r}</small><h3>${x.n}</h3><div class="pr"><b>${f(x.p)}</b>${x.o?`<s>${f(x.o)}</s>`:""}</div><button class="add" data-add="${x.id}">أضف للسلة</button></div></article>`).join("")}
$("#grid").onclick=e=>{const a=e.target.closest("[data-add]");if(a){add(+a.dataset.add);e.stopPropagation();return}const c=e.target.closest(".card");if(c)quick(+c.dataset.id)};
function quick(id){const x=P.find(y=>y.id==id);$("#mbody").innerHTML=`<div class="mv"><img src="./${IM[x.i]}.webp" alt="${x.n}"><div class="t"><small>${x.b} · ★ ${x.r}</small><h3>${x.n}</h3><div class="pr"><b>${f(x.p)}</b>${x.o?`<s>${f(x.o)}</s>`:""}</div><ul>${x.d.map(d=>`<li>${d}</li>`).join("")}</ul><button class="btn gold" id="ma">أضف للسلة</button><a class="btn ghost" style="color:#0F1012;border-color:#0004;text-align:center" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent("عايز أطلب: "+x.n+" بسعر "+x.p+" ج.م")}">اطلب هذه الساعة الآن</a></div></div>`;$("#modal").hidden=false;$("#ma").onclick=()=>{add(id);$("#modal").hidden=true}}
$("#mx").onclick=()=>$("#modal").hidden=true;$("#modal").onclick=e=>{if(e.target.id=="modal")$("#modal").hidden=true};
function save(){localStorage.tw=JSON.stringify(cart);const n=Object.values(cart).reduce((a,b)=>a+b,0);$("#cnt").textContent=n;$("#cnt").classList.remove("bump");void $("#cnt").offsetWidth;$("#cnt").classList.add("bump");
let t=0;const el=$("#items");const ids=Object.keys(cart);
el.innerHTML=ids.length?ids.map(i=>{const x=P.find(y=>y.id==i),q=cart[i];t+=x.p*q;return`<div class="it"><img src="./${IM[x.i]}.webp" alt=""><div><b>${x.n}</b><div class="q"><button data-m="${i}">-</button>${q}<button data-p="${i}">+</button></div></div><b>${f(x.p*q)}</b></div>`}).join(""):'<p class="noitems">السلة فاضية</p>';
$("#tot").textContent=f(t);const msg="طلب جديد من موقع توقيت:\n"+ids.map(i=>{const x=P.find(y=>y.id==i);return`- ${x.n} × ${cart[i]} = ${x.p*cart[i]} ج.م`}).join("\n")+"\nالإجمالي: "+t+" ج.م";
$("#order").href=ids.length?`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`:"#"}
function add(id){cart[id]=(cart[id]||0)+1;save();open(true)}
$("#items").onclick=e=>{const m=e.target.dataset.m,p=e.target.dataset.p;if(m){cart[m]--;if(cart[m]<1)delete cart[m]}if(p)cart[p]++;if(m||p)save()};
function open(o){$("#drawer").classList.toggle("on",o);$("#ov").classList.toggle("on",o);$("#drawer").setAttribute("aria-hidden",!o)}
$("#cartBtn").onclick=()=>open(true);$("#dx").onclick=$("#ov").onclick=()=>open(false);
$("#waTop").href=$("#waBot").href=`https://wa.me/${WA}?text=${encodeURIComponent("السلام عليكم، عايز أسأل عن الساعات")}`;
addEventListener("scroll",()=>$("#hd").classList.toggle("s",scrollY>40),{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}}),{threshold:.15});document.querySelectorAll(".rv").forEach((e,i)=>{e.style.transitionDelay=(i%4)*90+"ms";io.observe(e)});
const so=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;so.unobserve(e.target);document.querySelectorAll(".stats b").forEach(b=>{const n=+b.dataset.n,d=n%1;let s=0;const iv=setInterval(()=>{s+=n/40;if(s>=n){s=n;clearInterval(iv)}b.textContent=(d?s.toFixed(1):Math.round(s)).toLocaleString("ar-EG")+(n==1200?"+":"")},30)})}),{threshold:.5});so.observe($(".stats"));
draw();save();

(function(){const t=document.getElementById("ticks");let s="";for(let i=0;i<60;i++){const a=i*6,l=i%5?3:9,w=i%5?.6:1.8;s+=`<line x1="100" y1="${14}" x2="100" y2="${14+l}" stroke="${i%5?"#8a8578":"#F3EFE6"}" stroke-width="${w}" transform="rotate(${a} 100 100)"/>`}t.innerHTML=s;
const H=document.getElementById("hh"),M=document.getElementById("mh"),S=document.getElementById("sh");
function tick(){const d=new Date(),sec=d.getSeconds()+d.getMilliseconds()/1000,m=d.getMinutes()+sec/60,h=d.getHours()%12+m/60;H.setAttribute("transform",`rotate(${h*30} 100 100)`);M.setAttribute("transform",`rotate(${m*6} 100 100)`);S.setAttribute("transform",`rotate(${sec*6} 100 100)`);requestAnimationFrame(tick)}
if(matchMedia("(prefers-reduced-motion:reduce)").matches){const d=new Date();H.setAttribute("transform",`rotate(${(d.getHours()%12+d.getMinutes()/60)*30} 100 100)`);M.setAttribute("transform",`rotate(${d.getMinutes()*6} 100 100)`);S.setAttribute("transform","rotate(0 100 100)")}else tick()})();
