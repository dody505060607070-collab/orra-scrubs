(() => {
const D = window.ORRA, IMG = "img/", $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => n.toLocaleString("en-US") + " EGP";
const q = new URLSearchParams(location.search);
const page = document.body.dataset.page;
const firstImg = p => p.imgs[p.colors[0]][0];

/* ---------- cart (shared across pages) ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem("orra-cart") || "[]"); } catch {}
const save = () => { try { localStorage.setItem("orra-cart", JSON.stringify(cart)); } catch {} badge(); };
const count = () => cart.reduce((a, l) => a + l.q, 0);
const subtotal = () => cart.reduce((a, l) => a + l.price * l.q, 0);
function badge() { const b = $("#badge"); if (!b) return; b.textContent = count(); b.classList.toggle("on", count() > 0); }
function add(line, open = true) {
  const k = line.id + line.color + line.size, ex = cart.find(l => l.k === k);
  ex ? ex.q++ : cart.push({ ...line, k, q: 1 }); save();
  if (open) { drawCart(); openEl($("#drawer")); } else toast("اتضاف للسلة");
}
badge();

/* ---------- overlays ---------- */
const scrim = $("#scrim"); let lastFocus = null;
function openEl(el) { lastFocus = document.activeElement; el.classList.add("on"); el.setAttribute("aria-hidden", "false"); scrim.classList.add("on"); document.body.style.overflow = "hidden"; setTimeout(() => el.querySelector("button,a,input")?.focus(), 60); }
function closeAll() { $$(".drawer,.mnav").forEach(e => { e.classList.remove("on"); e.setAttribute("aria-hidden", "true"); }); scrim.classList.remove("on"); document.body.style.overflow = ""; lastFocus?.focus?.(); }
scrim.onclick = closeAll;
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
document.addEventListener("click", e => {
  if (e.target.closest("[data-close]")) closeAll();
  if (e.target.closest("[data-add=bundle]")) add({ id: D.bundle.id, name: D.bundle.name, price: D.bundle.price, img: D.bundle.img, color: "", size: "" });
  if (e.target.closest("[data-wa]")) { e.preventDefault(); toast("واتساب هيتفعّل مع رقم ORRA"); }
});
$("#cartBtn").onclick = () => { drawCart(); openEl($("#drawer")); };
const mnav = $("#mnav"); $("#menuBtn").onclick = () => mnav.classList.contains("on") ? closeAll() : openEl(mnav);

function lineHTML(l, k) {
  return `<div class="line"><img src="${IMG + l.img}" alt="">
    <div><b>${l.name}</b><small>${[l.color, l.size].filter(Boolean).join(" · ")}</small><br>
      <span class="qty"><button data-q="${k}" data-d="1" aria-label="زيادة">+</button><span>${l.q}</span><button data-q="${k}" data-d="-1" aria-label="تقليل">−</button></span></div>
    <div style="text-align:left"><span class="price" style="font-size:15px">${fmt(l.price * l.q)}</span><br><button class="rm" data-rm="${k}">حذف</button></div></div>`;
}
function bindLines(root, redraw) {
  root.onclick = e => {
    const qb = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]");
    if (qb) { const l = cart[+qb.dataset.q]; l.q += +qb.dataset.d; if (l.q < 1) cart.splice(+qb.dataset.q, 1); save(); redraw(); }
    if (r) { cart.splice(+r.dataset.rm, 1); save(); redraw(); }
  };
}
function drawCart() {
  const body = $("#drBody"), ft = $("#drFt");
  if (!cart.length) { body.innerHTML = `<div class="empty"><svg><use href="#i-bag"/></svg>السلة فاضية<br><a href="shop.html" style="color:var(--blue)">ابدأ التسوق</a></div>`; ft.innerHTML = ""; return; }
  body.innerHTML = cart.map(lineHTML).join(""); bindLines(body, drawCart);
  ft.innerHTML = `<div class="sum"><span>المجموع</span><span class="en">${fmt(subtotal())}</span></div>
    <a class="btn primary block" href="checkout.html">إتمام الطلب</a><button class="btn block" style="background:var(--paper)" data-close>كمّل تسوق</button>`;
}

/* ---------- toast ---------- */
let tt; function toast(m) { const t = $("#toast"); t.querySelector("span").textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); }

/* ---------- product card ---------- */
function card(p) {
  return `<article class="card">
    <a class="card-img" href="product.html?id=${p.id}" aria-label="${p.name}">
      <img src="${IMG + firstImg(p)}" alt="${p.name}" loading="lazy">
      ${p.tag ? `<span class="tag${p.old ? " sale" : ""}">${p.tag}</span>` : ""}
    </a>
    <div class="card-b">
      <small class="en">${p.en}</small>
      <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <div class="sw">${p.colors.map(c => `<i style="background:${D.colors[c].h}" title="${D.colors[c].n}"></i>`).join("")}</div>
      <div class="card-f">
        <span class="price">${fmt(p.price)}${p.old ? `<s>${fmt(p.old)}</s>` : ""}</span>
        <a class="add" href="product.html?id=${p.id}" aria-label="اختار مقاس ${p.name}"><svg><use href="#i-plus"/></svg></a>
      </div>
    </div></article>`;
}

/* ---------- pages ---------- */
const strip = $("#strip");
if (strip) { const w = ["LIGHTWEIGHT", "BREATHABLE", "LONG LASTING", "UNISEX DESIGN", "PREMIUM FABRIC", "BUILT FOR YOUR SHIFT"]; const one = w.map(x => `<span>${x}<svg><use href="#i-ecg"/></svg></span>`).join(""); strip.innerHTML = one.repeat(4); }

if (page === "index") $("#featured").innerHTML = D.products.filter(p => p.featured).map(card).join("");

if (page === "shop") {
  let c = q.get("c") || "all", col = q.get("color") || "all", sort = "";
  const draw = () => {
    let list = D.products.filter(p => (c === "all" || p.cat === c) && (col === "all" || p.colors.includes(col)));
    if (sort === "low") list.sort((a, b) => a.price - b.price); if (sort === "high") list.sort((a, b) => b.price - a.price);
    $("#grid").innerHTML = list.length ? list.map(card).join("") : `<div class="empty" style="grid-column:1/-1">مفيش منتجات بالاختيار ده. <a href="shop.html" style="color:var(--blue)">اعرض الكل</a></div>`;
    $("#countTxt").textContent = `${list.length} منتج`;
    $$("#cats button").forEach(b => b.classList.toggle("on", b.dataset.c === c));
    $$("#colors button").forEach(b => b.classList.toggle("on", b.dataset.col === col));
    const u = new URL(location); c === "all" ? u.searchParams.delete("c") : u.searchParams.set("c", c); col === "all" ? u.searchParams.delete("color") : u.searchParams.set("color", col); history.replaceState(null, "", u);
  };
  $("#cats").onclick = e => { const b = e.target.closest("button"); if (b) { c = b.dataset.c; draw(); } };
  $("#colors").onclick = e => { const b = e.target.closest("button"); if (b) { col = b.dataset.col; draw(); } };
  $("#sort").onchange = e => { sort = e.target.value; draw(); };
  draw();
}

if (page === "product") {
  const p = D.products.find(x => x.id === q.get("id")) || D.products[0];
  document.title = `${p.name} | ORRA`;
  $("#crumb").textContent = p.name;
  let c = q.get("color") && p.colors.includes(q.get("color")) ? q.get("color") : p.colors[0], s = "", i = 0;
  const draw = () => {
    const imgs = p.imgs[c];
    $("#pd").innerHTML = `
      <div class="pd-gal">
        <div class="pd-main"><img src="${IMG + imgs[i]}" alt="${p.name} ${D.colors[c].n}">${p.tag ? `<span class="tag${p.old ? " sale" : ""}">${p.tag}</span>` : ""}</div>
        <div class="pd-thumbs">${imgs.map((m, k) => `<button class="${k === i ? "on" : ""}" data-i="${k}" aria-label="صورة ${k + 1}"><img src="${IMG + m}" alt=""></button>`).join("")}</div>
      </div>
      <div class="pd-info">
        <small class="en">${p.en}</small>
        <h1>${p.name}</h1>
        <span class="price big">${fmt(p.price)}${p.old ? `<s>${fmt(p.old)}</s>` : ""}</span>
        <p class="muted">${p.desc}</p>
        <div class="opt"><label>اللون: <em>${D.colors[c].n}</em></label><div class="opts c">${p.colors.map(k => `<button class="${k === c ? "on" : ""}" data-c="${k}" style="background:${D.colors[k].h}" aria-label="${D.colors[k].n}"></button>`).join("")}</div></div>
        <div class="opt"><label>المقاس: <em>${s || "اختار مقاسك"}</em><a href="size-guide.html" class="sg-link">دليل المقاسات</a></label><div class="opts" id="sizes">${p.sizes.map(k => `<button class="${k === s ? "on" : ""}" data-s="${k}">${k}</button>`).join("")}</div></div>
        <button class="btn dark block" data-buy>${s ? "أضف للسلة — " + fmt(p.price) : "اختار المقاس الأول"}</button>
        <div class="pd-perks"><span><svg><use href="#i-check"/></svg>شحن لكل المحافظات</span><span><svg><use href="#i-check"/></svg>استبدال خلال ١٤ يوم</span><span><svg><use href="#i-check"/></svg>الدفع عند الاستلام</span></div>
        <details open><summary>التفاصيل</summary><ul>${p.pts.map(t => `<li>${t}</li>`).join("")}</ul></details>
        <details><summary>العناية بالطقم</summary><p>غسيل على ٣٠ درجة بالمقلوب، من غير مبيّض، وكوي على حرارة متوسطة.</p></details>
      </div>`;
  };
  draw();
  $("#pd").onclick = e => {
    const t = e.target.closest("[data-c],[data-s],[data-i],[data-buy]"); if (!t) return;
    if (t.dataset.c) { c = t.dataset.c; i = 0; } if (t.dataset.s) s = t.dataset.s; if (t.dataset.i) i = +t.dataset.i;
    if (t.hasAttribute("data-buy")) {
      if (!s) { $("#sizes").animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 300 }); return; }
      add({ id: p.id, name: p.name, price: p.price, img: p.imgs[c][0], color: D.colors[c].n, size: s }); return;
    }
    draw();
  };
  $("#related").innerHTML = D.products.filter(x => x.id !== p.id).slice(0, 4).map(card).join("");
}

if (page === "size-guide") {
  const t = $("#sizeTbl");
  const draw = k => { t.innerHTML = `<thead><tr><th>المقاس</th><th>A صدر (سم)</th><th>B طول (سم)</th><th>C بنطلون (سم)</th><th>الوزن (كجم)</th></tr></thead><tbody>${D.sizes[k].map(r => `<tr>${r.map(v => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody>`; };
  draw("m");
  $("#sizeTabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; $$("#sizeTabs button").forEach(x => x.classList.toggle("on", x === b)); draw(b.dataset.t); };
}

if (page === "checkout") {
  const root = $("#co");
  const draw = () => {
    if (!cart.length) { root.innerHTML = `<div class="empty" style="grid-column:1/-1"><svg><use href="#i-bag"/></svg>السلة فاضية<br><a class="btn primary" href="shop.html" style="margin-top:16px">ابدأ التسوق</a></div>`; return; }
    root.innerHTML = `
      <form class="co" id="form" novalidate>
        <h2>بيانات التوصيل</h2>
        <div class="fld"><label for="n">الاسم</label><input id="n" autocomplete="name" required><div class="err">اكتب اسمك</div></div>
        <div class="fld"><label for="ph">رقم الموبايل</label><input id="ph" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx" required><div class="err">رقم موبايل مصري من 11 رقم</div></div>
        <div class="row2"><div class="fld"><label for="g">المحافظة</label><select id="g" required><option value="">اختار</option>${D.govs.map(g => `<option>${g}</option>`).join("")}</select><div class="err">اختار المحافظة</div></div>
        <div class="fld"><label for="city">المنطقة</label><input id="city" autocomplete="address-level2"></div></div>
        <div class="fld"><label for="ad">العنوان بالتفصيل</label><input id="ad" autocomplete="street-address" required><div class="err">اكتب العنوان</div></div>
        <div class="fld"><label for="nt">ملاحظات (اختياري)</label><textarea id="nt"></textarea></div>
        <h2>الدفع</h2>
        <div class="pay"><label><input type="radio" name="pay" value="cod" checked>كاش عند الاستلام</label><label><input type="radio" name="pay" value="instapay">InstaPay / فودافون كاش</label></div>
      </form>
      <aside class="co-sum">
        <h2>طلبك (${count()})</h2>
        <div id="lines">${cart.map(lineHTML).join("")}</div>
        <div class="promo"><input id="code" placeholder="كود خصم" aria-label="كود خصم"><button class="btn dark" id="apply" type="button">تطبيق</button></div>
        <div class="sum"><span>المجموع</span><span class="en">${fmt(subtotal())}</span></div>
        <div class="sum"><span>الشحن</span><span class="en">${fmt(D.ship)}</span></div>
        <div class="sum t"><span>الإجمالي</span><span class="en">${fmt(subtotal() + D.ship)}</span></div>
        <button class="btn primary block" id="place">تأكيد الطلب</button>
        <p class="muted" style="font-size:13px;text-align:center">كل أوردر بيدخل اسمك سحب يوم ١٣ 🎁</p>
      </aside>`;
    bindLines($("#lines"), draw);
    $("#apply").onclick = () => toast("الكود مش صالح");
    $("#place").onclick = () => {
      const f = { n: $("#n"), ph: $("#ph"), g: $("#g"), ad: $("#ad") }; let ok = true;
      const chk = (el, good) => { el.parentElement.classList.toggle("bad", !good); if (!good && ok) { el.focus(); ok = false; } };
      chk(f.n, f.n.value.trim().length > 1); chk(f.ph, /^01[0125]\d{8}$/.test(f.ph.value.replace(/\s/g, ""))); chk(f.g, !!f.g.value); chk(f.ad, f.ad.value.trim().length > 4);
      if (!ok) return;
      const num = "ORRA-" + Math.floor(1000 + Math.random() * 9000), total = subtotal() + D.ship;
      cart = []; save();
      root.innerHTML = `<div class="done" style="grid-column:1/-1"><div class="ok"><svg><use href="#i-check"/></svg></div><h3>شكرًا يا ${f.n.value.trim().split(" ")[0]}! طلبك وصل</h3><p>هنكلمك على ${f.ph.value} لتأكيد الأوردر والشحن.</p><span class="num">${num}</span><p>الإجمالي: <b class="en">${fmt(total)}</b><br>واسمك دخل سحب يوم ١٣ 🎁</p><a class="btn dark" href="shop.html" style="margin-top:18px">كمّل تسوق</a></div>`;
      scrollTo({ top: 0, behavior: "smooth" });
    };
  };
  draw();
}

/* ---------- giveaway countdown → next 13th 8pm ---------- */
const counts = $$("[data-count]");
if (counts.length) {
  const n = new Date(); let target = new Date(n.getFullYear(), n.getMonth(), 13, 20); if (target <= n) target = new Date(n.getFullYear(), n.getMonth() + 1, 13, 20);
  const tick = () => { let s = Math.max(0, (target - new Date()) / 1000 | 0); const v = [[s / 86400 | 0, "يوم"], [(s % 86400) / 3600 | 0, "ساعة"], [(s % 3600) / 60 | 0, "دقيقة"], [s % 60, "ثانية"]]; counts.forEach(c => c.innerHTML = v.map(([x, l]) => `<div><b>${String(x).padStart(2, "0")}</b><small>${l}</small></div>`).join("")); };
  tick(); setInterval(tick, 1000);
}

/* ---------- header + reveal ---------- */
const hd = $("#hd"); const onS = () => hd.classList.toggle("solid", scrollY > 30); onS(); addEventListener("scroll", onS, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
$$(".rv").forEach((el, k) => { el.style.transitionDelay = (k % 4) * 70 + "ms"; io.observe(el); });
const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
})();
