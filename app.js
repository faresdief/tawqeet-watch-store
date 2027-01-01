/* TAWQEET — store logic: catalog, filters, favourites, cart, order, product page */
const WA = "201282083162";
const SHIP_FEE = 50; /* التوصيل تحت ٢٠٠٠ جنيه */
const FREE_OVER = 2000; /* من صفحة الأسئلة: الشحن مجاني فوق ٢٠٠٠ جنيه */

const P = [
  { id:1, n:"كلاسيك روز جولد", b:"Rose Gold", t:"كلاسيك", mv:"كوارتز", p:4200, o:5200, i:"p3",
    d:["مينا كرونوغراف","استيك جلد طبيعي","مقاوم للماء ٥٠م","زجاج سفير"],
    sp:{ glass:"زجاج سفير", strap:"جلد طبيعي", water:"٥٠ م", case:"", dia:"", thick:"", sw:"", box:"" } },
  { id:2, n:"أوبسيديان ستيل", b:"Obsidian", t:"سبورت", mv:"أوتوماتيك", p:5800, o:6900, i:"p2",
    d:["علبة ستانلس ستيل","حركة أوتوماتيك","مقاوم للماء ١٠٠م","احتياطي طاقة ٤٠ ساعة"],
    sp:{ case:"ستانلس ستيل", water:"١٠٠ م", strap:"", glass:"", dia:"", thick:"", sw:"", box:"" } },
  { id:3, n:"مينيمال سكاي", b:"Minimal", t:"كلاسيك", mv:"كوارتز", p:2600, o:3100, i:"p1",
    d:["تصميم بسيط ٣٨ مم","استيك جلد","حركة كوارتز يابانية","وزن خفيف"],
    sp:{ dia:"٣٨ مم", strap:"جلد", case:"", glass:"", water:"", thick:"", sw:"", box:"" } },
  { id:4, n:"نايت دايفر", b:"Night Diver", t:"سبورت", mv:"أوتوماتيك", p:7400, o:null, i:"p8",
    d:["حلقة سيراميك","مقاوم للماء ٢٠٠م","ستانلس 316L","مينا مضيئة"],
    sp:{ case:"ستانلس 316L", water:"٢٠٠ م", strap:"", glass:"", dia:"", thick:"", sw:"", box:"" } },
  { id:5, n:"كريم كرونو", b:"Cream Chrono", t:"كلاسيك", mv:"كوارتز", p:3300, o:3900, i:"p5",
    d:["مينا كريمي","استيك بني","٣ عدادات كرونو","علبة ٤٢ مم"],
    sp:{ dia:"٤٢ مم", strap:"جلد بني", case:"", glass:"", water:"", thick:"", sw:"", box:"" } },
  { id:6, n:"بلاك ماتريكس", b:"Black Matrix", t:"عصري", mv:"كوارتز", p:2100, o:2500, i:"p4",
    d:["استيك ميش معدن","مينا أسود","كوارتز","علبة ٤٠ مم"],
    sp:{ dia:"٤٠ مم", strap:"ميش معدن", case:"", glass:"", water:"", thick:"", sw:"", box:"" } },
  { id:7, n:"ستون كرونو", b:"Stone Chrono", t:"عصري", mv:"كوارتز", p:6200, o:7300, i:"p6",
    d:["كرونوغراف رياضي","زجاج مقاوم للخدش","علبة تيتانيوم","مقاوم للماء ١٠٠م"],
    sp:{ case:"تيتانيوم", glass:"مقاوم للخدش", water:"١٠٠ م", dia:"", strap:"", thick:"", sw:"", box:"" } },
  { id:8, n:"ترايل أدفنتشر", b:"Trail", t:"سبورت", mv:"كوارتز", p:1650, o:null, i:"p7",
    d:["استيك جلد برتقالي","مقاوم للصدمات","مقاوم للماء ٥٠م","علبة ٤٤ مم"],
    sp:{ dia:"٤٤ مم", strap:"جلد برتقالي", water:"٥٠ م", case:"", glass:"", thick:"", sw:"", box:"" } }
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const ar = n => Number(n).toLocaleString("ar-EG");
const money = n => ar(n) + " ج.م";
const byId = id => P.find(x => x.id === +id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
};

/* ---------- cart ---------- */
let cart = store.get("tw_cart_v2", {});
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartTotal = () => Object.keys(cart).reduce((t, id) => t + (byId(id)?.p || 0) * cart[id], 0);
const saveCart = () => store.set("tw_cart_v2", cart);

/* ---------- favourites ---------- */
let favs = store.get("tw_fav_v1", []);
const isFav = id => favs.includes(+id);
const saveFavs = () => store.set("tw_fav_v1", favs);

/* ---------- shipping (real rule from the FAQ, unknown fee below the free threshold) ---------- */
const ship = total => (total >= FREE_OVER ? 0 : null);

/* ---------- toast ---------- */
let toastT;
function toast(msg, linkText, linkHref) {
  const t = $("#toast");
  if (!t) return;
  t.innerHTML = `<span>${esc(msg)}</span>${linkText ? `<a href="${linkHref}">${esc(linkText)}</a>` : ""}`;
  t.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("on"), 4200);
}

/* ---------- header counts ---------- */
function paintCounts() {
  const c = $("#cnt"), f = $("#favCnt");
  if (c) { c.textContent = ar(cartCount()); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump") }
  if (f) { f.textContent = ar(favs.length); f.hidden = !favs.length }
}

/* ================= HOME: filters ================= */
const CATS = ["الكل", ...new Set(P.map(x => x.t))];
const MACHINES = [...new Set(P.map(x => x.mv))];
const SIZES = [...new Set(P.map(x => x.sp.dia).filter(Boolean))];
const PRICE_MIN = Math.min(...P.map(x => x.p)), PRICE_MAX = Math.max(...P.map(x => x.p));

const S = { cat:"الكل", mv:"", size:"", min:"", max:"", q:"", sort:"", fav:false };

function readURL() {
  const u = new URLSearchParams(location.search);
  ["cat","mv","size","min","max","q","sort"].forEach(k => { if (u.get(k)) S[k] = u.get(k) });
  S.fav = u.get("fav") === "1";
  if (S.cat === "") S.cat = "الكل";
}
function writeURL() {
  const u = new URLSearchParams();
  if (S.cat && S.cat !== "الكل") u.set("cat", S.cat);
  ["mv","size","min","max","q","sort"].forEach(k => { if (S[k]) u.set(k, S[k]) });
  if (S.fav) u.set("fav", "1");
  const qs = u.toString();
  history.replaceState(null, "", qs ? "?" + qs : location.pathname);
}

function matches(x) {
  if (S.cat !== "الكل" && x.t !== S.cat) return false;
  if (S.mv && x.mv !== S.mv) return false;
  if (S.size && x.sp.dia !== S.size) return false;
  if (S.min && x.p < +S.min) return false;
  if (S.max && x.p > +S.max) return false;
  if (S.fav && !isFav(x.id)) return false;
  if (S.q) {
    const hay = (x.n + " " + x.b + " " + x.t + " " + x.mv).toLowerCase();
    if (!hay.includes(S.q.trim().toLowerCase())) return false;
  }
  return true;
}

function visible() {
  let l = P.filter(matches);
  if (S.sort === "asc") l = l.slice().sort((a, b) => a.p - b.p);
  if (S.sort === "desc") l = l.slice().sort((a, b) => b.p - a.p);
  return l;
}

function specLine(x) {
  return [x.mv, x.sp.dia, x.sp.case, x.sp.glass].filter(Boolean).join(" · ");
}

function cardHTML(x, i) {
  const fav = isFav(x.id);
  return `<article class="card" data-id="${x.id}">
    <button class="fav${fav ? " on" : ""}" data-fav="${x.id}" aria-pressed="${fav}" aria-label="${fav ? "شيل من المفضلة" : "ضيف للمفضلة"}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3 4.6 13a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9A4.6 4.6 0 0 1 19.4 13z"/></svg>
    </button>
    <a class="card-link" href="product.html?id=${x.id}" aria-label="${esc(x.n)} — تفاصيل الساعة">
      <div class="im"><img src="${x.i}.webp" ${i === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="800" height="1000" alt="${esc(x.n)} — ${esc(x.b)}"></div>
      <div class="in">
        <h3>${esc(x.n)}</h3>
        <small>${esc(x.b)}</small>
        <p class="spec">${esc(specLine(x) || x.b)}</p>
      </div>
    </a>
    <div class="buy">
      <div class="pr"><b>${money(x.p)}</b>${x.o ? `<s>${money(x.o)}</s>` : ""}</div>
      <button class="add" data-add="${x.id}">أضف للسلة</button>
    </div>
  </article>`;
}

function renderGrid() {
  const grid = $("#grid");
  if (!grid) return;
  const l = visible();
  grid.innerHTML = l.map(cardHTML).join("");
  const c = $("#count");
  if (c) c.textContent = l.length ? `${ar(l.length)} ${l.length === 1 ? "ساعة" : "ساعة"}` : "";
  const e = $("#empty");
  if (e) e.hidden = l.length > 0;
  paintApplied();
  writeURL();
}

function renderChips() {
  const box = $("#chips");
  if (!box) return;
  box.innerHTML = CATS.map(c => `<button class="chip${c === S.cat ? " on" : ""}" data-cat="${esc(c)}" aria-pressed="${c === S.cat}">${esc(c)}</button>`).join("");
}

function paintApplied() {
  const box = $("#applied");
  if (!box) return;
  const items = [];
  if (S.cat !== "الكل") items.push(["cat", S.cat]);
  if (S.mv) items.push(["mv", S.mv]);
  if (S.size) items.push(["size", S.size]);
  if (S.min) items.push(["min", "من " + money(S.min)]);
  if (S.max) items.push(["max", "لـ " + money(S.max)]);
  if (S.q) items.push(["q", "بحث: " + S.q]);
  if (S.fav) items.push(["fav", "المفضلة"]);
  box.innerHTML = items.map(([k, v]) => `<button class="pill" data-clear="${k}">${esc(v)} <span aria-hidden="true">×</span></button>`).join("")
    + (items.length > 1 ? `<button class="pill ghost" data-clear="all">مسح الكل</button>` : "");
  box.hidden = !items.length;
  const n = visible().length;
  const sheetBtn = $("#sheetCount");
  if (sheetBtn) sheetBtn.textContent = `اعرض ${ar(n)} ساعة`;
}

function syncInputs() {
  if ($("#q")) $("#q").value = S.q || "";
  if ($("#sort")) $("#sort").value = S.sort || "";
  if ($("#min")) $("#min").value = S.min || "";
  if ($("#max")) $("#max").value = S.max || "";
  $$("[data-mv]").forEach(b => b.classList.toggle("on", b.dataset.mv === S.mv));
  $$("[data-size]").forEach(b => b.classList.toggle("on", b.dataset.size === S.size));
}

/* ================= CART UI ================= */
function renderCart() {
  const box = $("#items");
  if (!box) return;
  const ids = Object.keys(cart);
  box.innerHTML = ids.length ? ids.map(id => {
    const x = byId(id), q = cart[id];
    return `<div class="it">
      <img src="${x.i}.webp" alt="" loading="lazy" width="64" height="64">
      <div class="it-t">
        <a href="product.html?id=${x.id}">${esc(x.n)}</a>
        <div class="q"><button data-m="${id}" aria-label="تقليل الكمية">−</button><span>${ar(q)}</span><button data-p="${id}" aria-label="زيادة الكمية">+</button>
          <button class="rm" data-rm="${id}">حذف</button></div>
      </div>
      <b class="line">${money(x.p * q)}</b>
    </div>`;
  }).join("") : `<div class="cart-empty"><p>السلة فاضية.</p><a class="btn solid" href="index.html#shop">شوف المجموعة</a></div>`;

  const total = cartTotal();
  const fee = ship(total);
  $("#sumTotal").textContent = money(total);
  $("#sumShip").innerHTML = fee === 0 ? "مجاني" : (ids.length ? money(SHIP_FEE) : "—");
  $("#sumGrand").textContent = fee === 0 ? money(total) : (ids.length ? money(total) + " + التوصيل" : money(0));
  const order = $("#order");
  order.disabled = !ids.length;
  $("#cartTitleCount").textContent = ids.length ? `(${ar(cartCount())})` : "";
  const bar = $("#shipBar");
  if (bar) {
    if (!ids.length) {
      bar.hidden = true;
    } else {
      const left = Math.max(0, FREE_OVER - total);
      bar.hidden = false;
      bar.classList.toggle("is-free", left === 0);
      $("#shipBarText").innerHTML = left === 0
        ? "شحن مجاني ✓"
        : `باقي لك <b>${money(left)}</b> والشحن مجاني`;
      $("#shipBarFill").style.width = (left === 0 ? 100 : Math.min(100, Math.max(4, (total / FREE_OVER) * 100))) + "%";
    }
  }
}

function addToCart(id, silent) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart(); paintCounts(); renderCart();
  if (!silent) toast("اتضاف للسلة", "شوف السلة", "#cart");
}

/* ================= DRAWER a11y ================= */
let lastFocus = null;
function openDrawer(open) {
  const d = $("#drawer"), ov = $("#ov");
  if (!d) return;
  d.classList.toggle("on", open); ov.classList.toggle("on", open);
  d.setAttribute("aria-hidden", !open);
  try { d.inert = !open } catch (e) {}
  document.body.classList.toggle("locked", open);
  if (open) {
    lastFocus = document.activeElement;
    renderCart();
    setTimeout(() => $("#drawerClose")?.focus(), 60);
  } else if (lastFocus) lastFocus.focus();
}
function trapFocus(e, root) {
  if (e.key !== "Tab") return;
  const f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', root).filter(el => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}

/* ================= ORDER ================= */
const GOVS = ["القاهرة","الجيزة","الإسكندرية","الدقهلية","الشرقية","المنوفية","القليوبية","البحيرة","الغربية","بورسعيد","دمياط","الإسماعيلية","السويس","كفر الشيخ","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح","شمال سيناء","جنوب سيناء"];

function orderNumber() {
  const y = new Date().getFullYear();
  let n = store.get("tw_ord_v1", 0) + 1;
  store.set("tw_ord_v1", n);
  return `TQ-${y}-${String(n).padStart(4, "0")}`;
}

function buildMessage(o) {
  const ids = Object.keys(cart);
  const total = cartTotal();
  const fee = ship(total);
  const lines = ids.map(id => { const x = byId(id); return `• ${x.n} × ${cart[id]} = ${x.p * cart[id]} ج.م` });
  return [
    "السلام عليكم، عايز أأكد طلب من موقع توقيت.",
    `رقم الطلب: ${o.no}`,
    "",
    ...lines,
    "",
    `المجموع: ${total} ج.م`,
    `رسوم التوصيل: ${fee === 0 ? "مجاني" : money(SHIP_FEE)}`,
    `الإجمالي: ${fee === 0 ? total + " ج.م" : total + " ج.م + التوصيل"}`,
    "",
    `الاسم: ${o.name}`,
    `الموبايل: ${o.phone}`,
    `المحافظة: ${o.gov}`,
    `المنطقة: ${o.area}`,
    `العنوان: ${o.addr}`,
    o.note ? `ملاحظة: ${o.note}` : "",
    "",
    "الدفع عند الاستلام.",
    "أرجو تأكيد الطلب."
  ].filter(Boolean).join("\n");
}

const waLink = txt => `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;

function showStep(step) {
  $$("[data-step]").forEach(s => { s.hidden = s.dataset.step !== step });
  if (step === "form") setTimeout(() => $("#fName")?.focus(), 60);
  if (step === "done") setTimeout(() => $("#orderDone")?.focus(), 60);
}

function openOrder() {
  const m = $("#orderModal");
  if (!m) return;
  lastFocus = document.activeElement;
  m.hidden = false;
  document.body.classList.add("locked");
  showStep("form");
  $("#orderNo").textContent = "—";
}

function closeOrder() {
  const m = $("#orderModal");
  if (!m) return;
  m.hidden = true;
  document.body.classList.remove("locked");
  lastFocus?.focus();
}

function setErr(id, msg) {
  const el = $("#" + id), box = $("#" + id + "Err");
  if (!el || !box) return;
  box.textContent = msg || "";
  box.hidden = !msg;
  el.setAttribute("aria-invalid", msg ? "true" : "false");
  if (msg) el.setAttribute("aria-describedby", id + "Err");
}

const RULES = {
  fName: v => (v.trim() ? "" : "اكتب اسمك"),
  fPhone: v => (/^01[0125][0-9]{8}$/.test(v.replace(/[\s-]/g, "")) ? "" : "اكتب رقم موبايل من ١١ رقم يبدأ بـ 010 أو 011 أو 012 أو 015"),
  fGov: v => (v ? "" : "اختار المحافظة"),
  fArea: v => (v.trim() ? "" : "اكتب المنطقة"),
  fAddr: v => (v.trim().length >= 8 ? "" : "اكتب العنوان بالتفصيل (شارع ورقم المبنى)")
};
function checkField(k) {
  const el = $("#" + k);
  if (!el) return "";
  const msg = RULES[k] ? RULES[k](el.value) : "";
  setErr(k, msg);
  return msg ? k : "";
}
function validate() {
  return Object.keys(RULES).map(checkField).filter(Boolean);
}

/* ================= PRODUCT PAGE ================= */
function renderProduct() {
  const root = $("#product");
  if (!root) return;
  const id = new URLSearchParams(location.search).get("id");
  const x = byId(id) || P[0];
  document.title = `${x.n} — توقيت TAWQEET`;
  $("#pName").textContent = x.n;
  $("#pBrand").textContent = x.b;
  $("#pSpecLine").textContent = specLine(x) || x.b;
  $("#pPrice").innerHTML = money(x.p) + (x.o ? ` <s>${money(x.o)}</s>` : "");
  $("#pCrumbs").innerHTML = `<a href="index.html">الرئيسية</a> / <a href="index.html#shop">المجموعة</a> / <span>${esc(x.n)}</span>`;

  $("#pGallery").innerHTML = `<img class="shot on" src="${x.i}.webp" width="800" height="1000" alt="${esc(x.n)} — ${esc(x.b)}" data-shot="0">`;
  $("#pThumbs").innerHTML = "";

  const rows = [
    ["نوع الماكينة", x.mv],
    ["قطر العلبة", x.sp.dia ? x.sp.dia + " (من غير التاج)" : ""],
    ["السمك", x.sp.thick || ""],
    ["عرض الأستيك", x.sp.sw || ""],
    ["نوع الزجاج", x.sp.glass || ""],
    ["خامة العلبة", x.sp.case || ""],
    ["خامة الأستيك", x.sp.strap || ""],
    ["مقاومة المياه", x.sp.water || ""],
    ["الضمان", "١٢ شهر على الماكينة، ومعاها الفاتورة وكارت الضمان"],
    
    ["المخزون", "متوفر"]
  ];
  $("#pSpecs").innerHTML = rows.filter(([, v]) => v).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");
  $("#pDetails").innerHTML = x.d.map(d => `<li>${esc(d)}</li>`).join("");

  const total = x.p;
  $("#buyPrice").textContent = money(total);
  $("#buyShip").innerHTML = total >= FREE_OVER ? "مجاني" : money(SHIP_FEE);
  $("#buyTotal").textContent = money(total >= FREE_OVER ? total : total + SHIP_FEE);
  $("#buyEta").textContent = "٢ إلى ٤ أيام عمل لكل المحافظات";
  $("#barPrice").textContent = money(x.p);

  $("#addBtn").onclick = () => addToCart(x.id);
  $("#buyBtn").onclick = () => { addToCart(x.id, true); openDrawer(true) };
  $("#barAdd").onclick = () => { addToCart(x.id, true); openDrawer(true) };
  $("#pFav").onclick = () => toggleFav(x.id);
  if ($("#waPdp")) $("#waPdp").href = waLink("السلام عليكم، عايز أسأل عن " + x.n);
  if ($("#sizeHelp")) $("#sizeHelp").onclick = () => window.open(waLink("السلام عليكم، عايز أعرف المقاس المناسب لـ " + x.n), "_blank", "noopener");
  if ($("#expertHelp")) $("#expertHelp").onclick = () => window.open(waLink("السلام عليكم، عايز أستشير خبير في " + x.n), "_blank", "noopener");
  paintFavBtn();

  const ld = {
    "@context": "https://schema.org", "@type": "Product",
    name: x.n, image: [location.origin + location.pathname.replace(/product\.html$/, "") + x.i + ".webp"],
    sku: "TWQ-" + String(x.id).padStart(3, "0"), brand: { "@type": "Brand", name: "Tawqeet" },
    description: `${x.n} من توقيت: ${specLine(x) || "ساعة أصلية"}، بضمان سنة.`,
    offers: { "@type": "Offer", price: String(x.p), priceCurrency: "EGP", availability: "https://schema.org/InStock", url: location.href }
  };
  const s = document.createElement("script");
  s.type = "application/ld+json"; s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);
}

function paintFavBtn() {
  const id = +new URLSearchParams(location.search).get("id") || 1;
  const b = $("#pFav");
  if (!b) return;
  const on = isFav(id);
  b.classList.toggle("on", on);
  b.setAttribute("aria-pressed", on);
  b.querySelector("span").textContent = on ? "في المفضلة" : "ضيف للمفضلة";
}

function toggleFav(id) {
  id = +id;
  if (isFav(id)) favs = favs.filter(f => f !== id); else favs.push(id);
  saveFavs(); paintCounts(); paintFavBtn();
  $$(`[data-fav="${id}"]`).forEach(b => {
    const on = isFav(id);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", on ? "شيل من المفضلة" : "ضيف للمفضلة");
  });
  if ($("#grid")) renderGrid();
}

/* ================= WIRING ================= */
function init() {
  readURL();
  paintCounts();

  if ($("#grid")) {
    if ($("#machines")) $("#machines").innerHTML = MACHINES.map(m => `<button class="chip" data-mv="${esc(m)}" aria-pressed="false">${esc(m)}</button>`).join("");
    if ($("#sizes")) $("#sizes").innerHTML = SIZES.map(z => `<button class="chip" data-size="${esc(z)}" aria-pressed="false">${esc(z)}</button>`).join("");
    renderChips(); syncInputs(); renderGrid();
    $("#chips")?.addEventListener("click", e => {
      const b = e.target.closest("[data-cat]"); if (!b) return;
      S.cat = b.dataset.cat; renderChips(); renderGrid();
    });
    $("#sort")?.addEventListener("change", e => { S.sort = e.target.value; renderGrid() });
    $("#q")?.addEventListener("input", e => { S.q = e.target.value; renderGrid() });
    $("#min")?.addEventListener("input", e => { S.min = e.target.value; renderGrid() });
    $("#max")?.addEventListener("input", e => { S.max = e.target.value; renderGrid() });
    $("#filters")?.addEventListener("click", e => {
      const mv = e.target.closest("[data-mv]"), sz = e.target.closest("[data-size]");
      if (mv) { S.mv = S.mv === mv.dataset.mv ? "" : mv.dataset.mv; syncInputs(); renderGrid() }
      if (sz) { S.size = S.size === sz.dataset.size ? "" : sz.dataset.size; syncInputs(); renderGrid() }
    });
    $("#applied")?.addEventListener("click", e => {
      const b = e.target.closest("[data-clear]"); if (!b) return;
      const k = b.dataset.clear;
      if (k === "all") { Object.assign(S, { cat:"الكل", mv:"", size:"", min:"", max:"", q:"", fav:false }) }
      else if (k === "fav") S.fav = false;
      else S[k] = "";
      syncInputs(); renderChips(); renderGrid();
    });
    $("#clearFilters")?.addEventListener("click", () => {
      Object.assign(S, { cat:"الكل", mv:"", size:"", min:"", max:"", q:"", sort:"", fav:false });
      syncInputs(); renderChips(); renderGrid();
    });
    $("#searchBtn")?.addEventListener("click", () => { location.hash = "#shop"; setTimeout(() => $("#q")?.focus(), 300) });
    $("#favBtn")?.addEventListener("click", e => { e.preventDefault(); S.fav = !S.fav; renderGrid(); location.hash = "#shop" });
    /* mobile filter sheet */
    const setSheet = on => {
      $("#filters")?.classList.toggle("on", on);
      $("#filterBtn")?.setAttribute("aria-expanded", String(on));
      $("#filters")?.setAttribute("aria-hidden", String(!on && innerWidth <= 860));
      if (innerWidth <= 860) $("#ov").classList.toggle("on", on);
    };
    $("#filterBtn")?.addEventListener("click", () => setSheet(!$("#filters").classList.contains("on")));
    $("#sheetDone")?.addEventListener("click", () => setSheet(false));

    $("#grid").addEventListener("click", e => {
      const fav = e.target.closest("[data-fav]");
      if (fav) { e.preventDefault(); toggleFav(fav.dataset.fav); return }
      const add = e.target.closest("[data-add]");
      if (add) { e.preventDefault(); addToCart(add.dataset.add); }
    });
  }

  if ($("#product")) {
    renderProduct();
    $("#pGallery").addEventListener("click", e => {
      const s = e.target.closest("[data-shot]"); if (!s) return;
      $$(".shot", $("#pGallery")).forEach(el => el.classList.toggle("on", el === s));
    });
    $("#pThumbs").addEventListener("click", e => {
      const t = e.target.closest("[data-th]"); if (!t) return;
      const i = t.dataset.th;
      $$(".th", $("#pThumbs")).forEach(el => el.classList.toggle("on", el === t));
      $$(".shot", $("#pGallery")).forEach(el => el.classList.toggle("on", el.dataset.shot === i));
    });
  }

  /* cart */
  const drawerEl = $("#drawer");
  if (drawerEl) { try { drawerEl.inert = true } catch (e) {} }
  renderCart();
  $("#cartBtn")?.addEventListener("click", () => openDrawer(true));
  $("#drawerClose")?.addEventListener("click", () => openDrawer(false));
  $("#ov")?.addEventListener("click", () => { openDrawer(false); $("#filters")?.classList.remove("on"); $("#filterBtn")?.setAttribute("aria-expanded", "false") });
  $("#continue")?.addEventListener("click", () => openDrawer(false));
  $("#items")?.addEventListener("click", e => {
    const m = e.target.closest("[data-m]"), p = e.target.closest("[data-p]"), r = e.target.closest("[data-rm]");
    if (m) { const id = m.dataset.m; cart[id]--; if (cart[id] < 1) delete cart[id] }
    if (p) cart[p.dataset.p]++;
    if (r) delete cart[r.dataset.rm];
    if (m || p || r) { saveCart(); paintCounts(); renderCart() }
  });

  /* order */
  $("#order")?.addEventListener("click", openOrder);
  $("#orderClose")?.addEventListener("click", closeOrder);
  $("#orderBack")?.addEventListener("click", closeOrder);
  ["fName","fPhone","fGov","fArea","fAddr"].forEach(k => {
    $("#" + k)?.addEventListener("blur", () => { if (($("#" + k).value || "").length) checkField(k) });
    $("#" + k)?.addEventListener("input", () => { const b = $("#" + k + "Err"); if (b && !b.hidden) checkField(k) });
  });
  $("#orderForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const errs = validate();
    if (errs.length) { $("#" + errs[0])?.focus(); return }
    const o = {
      no: orderNumber(),
      name: $("#fName").value.trim(), phone: $("#fPhone").value.trim().replace(/[\s-]/g, ""),
      gov: $("#fGov").value, area: $("#fArea").value.trim(),
      addr: $("#fAddr").value.trim(), note: $("#fNote").value.trim()
    };
    const msg = buildMessage(o);
    const url = waLink(msg);
    $("#orderNo").textContent = o.no;
    $("#confirmMsg").value = msg;
    $("#again").href = url;
    $("#doneText").textContent = `طلبك ${o.no} اتسجل على الجهاز. هنكلمك على ${o.phone} لتأكيد الطلب، والدفع عند الاستلام.`;
    window.open(url, "_blank", "noopener");
    showStep("done");
  });
  $("#copyMsg")?.addEventListener("click", async () => {
    const t = $("#confirmMsg");
    try { await navigator.clipboard.writeText(t.value); toast("اتنسخت الرسالة") }
    catch (e) { t.select(); document.execCommand("copy"); toast("اتنسخت الرسالة") }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!$("#orderModal")?.hidden) closeOrder();
      else if ($("#drawer")?.classList.contains("on")) openDrawer(false);
      else $("#filters")?.classList.remove("on");
    }
    if ($("#drawer")?.classList.contains("on")) trapFocus(e, $("#drawer"));
    else if (!$("#orderModal")?.hidden) trapFocus(e, $("#orderModal"));
  });
  /* static links + governorates */
  const ask = waLink("السلام عليكم، عايز أسأل عن الساعات");
  ["#waTop", "#waBot", "#waFt"].forEach(sel => { const a = $(sel); if (a) a.href = ask });
  const gov = $("#fGov");
  if (gov) GOVS.forEach(g => { const o = document.createElement("option"); o.value = g; o.textContent = g; gov.appendChild(o) });

  /* header shrink */
  addEventListener("scroll", () => $("#hd")?.classList.toggle("s", scrollY > 40), { passive: true });
}

document.addEventListener("DOMContentLoaded", init);

/* announcement bar: rotate one message at a time on mobile (soft fade, no motion under reduced-motion) */
(function () {
  var bar = document.querySelector(".bar");
  if (!bar) return;
  var items = Array.prototype.slice.call(bar.querySelectorAll("span"));
  if (items.length < 2) return;
  var mq = window.matchMedia("(max-width:767px)");
  var rm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var i = 0, timer = null, DWELL = 4500;
  function show(n) { items.forEach(function (s, k) { s.classList.toggle("on", k === n) }) }
  function clear() { if (timer) { clearInterval(timer); timer = null } }
  function stop() { clear(); bar.classList.remove("rot"); items.forEach(function (s) { s.classList.remove("on") }); i = 0 }
  function run() { clear(); timer = setInterval(function () { i = (i + 1) % items.length; show(i) }, DWELL) }
  function start() {
    stop();
    if (!mq.matches || rm.matches) return;
    bar.classList.add("rot"); show(0); run();
  }
  start();
  if (mq.addEventListener) { mq.addEventListener("change", start); rm.addEventListener("change", start) }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) clear();
    else if (bar.classList.contains("rot") && !timer) run();
  });
})();

/* ============ motion upgrades — existing elements only (2026-12-31) ============ */
(function () {
  if (window.__twMotion) return;
  window.__twMotion = true;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------
     2. destructive action: press and hold the cart "حذف" to confirm
     --------------------------------------------------------------- */
  var HOLD = 620, holdBtn = null, holdStart = 0, holdRAF = 0, armed = false, holdDone = false;

  function setHold(b, v) { if (b) b.style.setProperty('--hold', v.toFixed(3)) }

  function holdTick(t) {
    if (!holdBtn) return;
    var p = Math.min(1, (t - holdStart) / HOLD);
    setHold(holdBtn, p);
    if (p >= 1) { holdDone = true; holdBtn.classList.add('armed'); endHold(); return }
    holdRAF = requestAnimationFrame(holdTick);
  }

  function endHold() {
    var b = holdBtn;
    cancelAnimationFrame(holdRAF);
    holdBtn = null;
    if (!b) return;
    if (holdDone) { armed = true; b.click(); armed = false }
    b.classList.remove('holding', 'armed');
    setHold(b, 0);
    holdDone = false;
  }

  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.q .rm');
    if (!b || (e.button !== undefined && e.button !== 0)) return;
    holdBtn = b; holdStart = performance.now(); holdDone = false;
    b.classList.add('holding'); setHold(b, 0);
    holdRAF = requestAnimationFrame(holdTick);
  }, true);

  document.addEventListener('pointerup', function () { if (holdBtn && !holdDone) endHold() }, true);
  document.addEventListener('pointercancel', function () { if (holdBtn && !holdDone) endHold() }, true);

  /* a click that was not produced by a completed hold never reaches the cart */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.q .rm');
    if (!b || armed || e.detail === 0) return;   /* detail 0 = keyboard, keep it working */
    e.stopPropagation(); e.preventDefault();
  }, true);

  /* ---------------------------------------------------------------
     3. primary buttons lean a few pixels toward the cursor
     --------------------------------------------------------------- */
  if (!RM && !matchMedia('(pointer:coarse)').matches) {
    var MAG = '.btn.solid,.card .add';
    var magEl = null, magRaf = 0, mx = 0, my = 0, tx = 0, ty = 0, MAX = 5;

    function magLoop() {
      mx += (tx - mx) * 0.18; my += (ty - my) * 0.18;
      if (magEl) magEl.style.translate = mx.toFixed(2) + 'px ' + my.toFixed(2) + 'px';
      if (Math.abs(tx - mx) > 0.08 || Math.abs(ty - my) > 0.08 || tx || ty) {
        magRaf = requestAnimationFrame(magLoop);
      } else {
        magRaf = 0;
        if (magEl) { magEl.style.translate = ''; magEl = null }
      }
    }

    document.addEventListener('pointermove', function (e) {
      var el = e.target.closest ? e.target.closest(MAG) : null;
      if (el !== magEl) {
        if (magEl) magEl.style.translate = '';
        magEl = el; mx = my = tx = ty = 0;
      }
      if (!magEl) return;
      var r = magEl.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2))) * MAX;
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2))) * MAX;
      if (!magRaf) magRaf = requestAnimationFrame(magLoop);
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      if (magEl) magEl.style.translate = '';
      magEl = null; tx = ty = 0;
    }, true);
  }

  /* ---------------------------------------------------------------
     8. the search field grows out of the header search icon
     --------------------------------------------------------------- */
  var sb = document.getElementById('searchBtn'), q = document.getElementById('q');
  if (sb && q) {
    sb.addEventListener('click', function () {
      if (RM) return;
      var a = sb.getBoundingClientRect(), b = q.getBoundingClientRect();
      if (!b.width || !a.width) return;
      var dx = (a.left + a.width / 2) - (b.left + b.width / 2);
      var dy = (a.top + a.height / 2) - (b.top + b.height / 2);
      var sx = Math.max(0.1, a.width / b.width), sy = Math.max(0.45, a.height / b.height);
      var rad = getComputedStyle(q).borderRadius;
      q.animate([
        { transformOrigin: '50% 50%', transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')', opacity: 0.15, borderRadius: '999px' },
        { transformOrigin: '50% 50%', transform: 'translate(0,0) scale(1.015,1.015)', opacity: 1, borderRadius: rad, offset: 0.72 },
        { transformOrigin: '50% 50%', transform: 'none', opacity: 1, borderRadius: rad }
      ], { duration: 560, easing: 'cubic-bezier(.18,.9,.22,1.04)' });
    });
  }

  /* ---------------------------------------------------------------
     9. numbers tilt while the page is scrolling fast
     --------------------------------------------------------------- */
  if (!RM) {
    var NUM = '.stats b,.card .pr b,#sumTotal,#buyTotal';
    var lastY = window.scrollY || 0, lastT = performance.now(), vel = 0, nraf = 0, els = [], watch = 0;

    function numLoop() {
      vel *= 0.88;
      var deg = Math.max(-9, Math.min(9, vel * 1.6));
      if (Math.abs(deg) < 0.05) { deg = 0 }
      els.forEach(function (el) { el.style.rotate = deg ? deg.toFixed(2) + 'deg' : '' });
      if (deg !== 0 || Math.abs(vel) > 0.02) nraf = requestAnimationFrame(numLoop);
      else { nraf = 0; els.forEach(function (el) { el.style.rotate = '' }) }
    }

    addEventListener('scroll', function () {
      var y = window.scrollY || 0, t = performance.now();
      var dt = Math.max(8, t - lastT);
      vel = (y - lastY) / dt * 16;          /* px per frame, signed */
      lastY = y; lastT = t;
      if (!nraf) {
        els = Array.prototype.slice.call(document.querySelectorAll(NUM));
        if (!els.length) return;
        nraf = requestAnimationFrame(numLoop);
      }
      /* the numbers always come back upright shortly after the page stops */
      clearTimeout(watch);
      watch = setTimeout(function () {
        vel = 0;
        els.forEach(function (el) { el.style.rotate = '' });
      }, 620);
    }, { passive: true });
  }

  /* ---------------------------------------------------------------
     10. heart / favourite fills and wobbles
     --------------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.fav,#pFav');
    if (!b || RM) return;
    var id = b.dataset && b.dataset.fav;
    /* the grid is re-rendered on toggle, so pop the node that ends up on screen */
    requestAnimationFrame(function () {
      var t = id ? document.querySelector('.fav[data-fav="' + id + '"]') : b;
      if (!t || !t.isConnected) t = b;
      if (!t) return;
      t.classList.remove('tw-pop');
      void t.offsetWidth;
      t.classList.add('tw-pop');
    });
  }, true);

  document.addEventListener('animationend', function (e) {
    var b = e.target.closest && e.target.closest('.fav,#pFav');
    if (b) b.classList.remove('tw-pop');
  }, true);
})();
