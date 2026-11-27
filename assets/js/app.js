/* =========================================================
   VoltKart front-end demo
   Simulates WooCommerce: cart, mini cart, coupons, checkout,
   orders, account (login/register), wishlist, compare, tracking.
   Data is stored in localStorage – no backend.
   ========================================================= */
(function(){
"use strict";

/* ---------- Utilities ---------- */
const $ = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => Array.from(c.querySelectorAll(s));
const fmt = n => "₹" + Math.round(n).toLocaleString("en-IN");
const qs = k => new URLSearchParams(location.search).get(k);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mem = {};
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return k in mem ? mem[k] : d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){ mem[k] = v; } }
};
const P = window.VK_PRODUCTS, CATS = window.VK_CATS, COLORS = window.VK_COLORS;
const getP = sku => P.find(p => p.sku === sku);
const getCat = slug => CATS.find(c => c.slug === slug) || CATS[0];
const off = (price, mrp) => mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
const inStock = p => p.type === "variable" ? p.variations.some(v => v.stock > 0) : p.type === "external" || p.type === "grouped" || (p.stock || 0) > 0;
const firstColour = p => p.colour || (p.options && p.options.Colour ? p.options.Colour[0] : "Black");

/* ---------- Icons ---------- */
const I = (d, s=20, extra="") => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const ICON = {
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  compare:'<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>',
  eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  cart:'<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  tag:'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1"/>',
  truck:'<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  pin:'<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  box:'<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
  home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  gift:'<path d="M20 12v10H4V12"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
  shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  card:'<rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  filter:'<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'
};

/* ---------- Product art (SVG, no external images) ---------- */
function device(icon, c){
  const d = c === "#eef0f3" || c === "#c9ced6" ? "#9aa1ad" : "rgba(255,255,255,.18)";
  const lite = "rgba(255,255,255,.35)";
  switch(icon){
    case "earbuds": return `<rect x="58" y="92" width="84" height="58" rx="26" fill="${c}"/><rect x="58" y="92" width="84" height="20" rx="10" fill="${d}"/><circle cx="100" cy="132" r="4" fill="#9fcc12"/>
      <g><ellipse cx="78" cy="70" rx="17" ry="19" fill="${c}"/><rect x="72" y="76" width="11" height="30" rx="5.5" fill="${c}"/><ellipse cx="75" cy="66" rx="6" ry="7" fill="${lite}"/></g>
      <g><ellipse cx="124" cy="66" rx="17" ry="19" fill="${c}"/><rect x="118" y="72" width="11" height="30" rx="5.5" fill="${c}"/><ellipse cx="121" cy="62" rx="6" ry="7" fill="${lite}"/></g>`;
    case "neckband": return `<path d="M50 78 C50 150 150 150 150 78" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="40" y="66" width="22" height="34" rx="9" fill="${c}"/><rect x="138" y="66" width="22" height="34" rx="9" fill="${c}"/><path d="M51 66 L51 52" stroke="${c}" stroke-width="4"/><path d="M149 66 L149 52" stroke="${c}" stroke-width="4"/><circle cx="51" cy="46" r="10" fill="${c}"/><circle cx="149" cy="46" r="10" fill="${c}"/><circle cx="100" cy="133" r="4" fill="#9fcc12"/>`;
    case "headphones": return `<path d="M52 108 V96 a48 48 0 0 1 96 0 V108" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/><rect x="38" y="98" width="34" height="56" rx="15" fill="${c}"/><rect x="128" y="98" width="34" height="56" rx="15" fill="${c}"/><rect x="44" y="106" width="10" height="40" rx="5" fill="${lite}"/><rect x="146" y="106" width="10" height="40" rx="5" fill="${lite}"/>`;
    case "watch": return `<rect x="78" y="28" width="44" height="144" rx="18" fill="${c}"/><rect x="58" y="56" width="84" height="92" rx="24" fill="#16181d"/><rect x="64" y="62" width="72" height="80" rx="19" fill="url(#scr)"/><text x="100" y="106" text-anchor="middle" font-family="Arial" font-weight="700" font-size="22" fill="#fff">10:09</text><text x="100" y="124" text-anchor="middle" font-family="Arial" font-size="10" fill="#d9f99d">♥ 72 bpm</text><rect x="142" y="86" width="6" height="18" rx="3" fill="#555"/>`;
    case "speaker": return `<rect x="40" y="68" width="120" height="70" rx="35" fill="${c}"/><circle cx="76" cy="103" r="22" fill="${d}"/><circle cx="124" cy="103" r="22" fill="${d}"/><circle cx="76" cy="103" r="9" fill="${lite}"/><circle cx="124" cy="103" r="9" fill="${lite}"/><rect x="60" y="140" width="80" height="6" rx="3" fill="rgba(0,0,0,.25)"/>`;
    case "party": return `<rect x="62" y="32" width="76" height="136" rx="16" fill="${c}"/><circle cx="100" cy="74" r="22" fill="${d}"/><circle cx="100" cy="128" r="26" fill="${d}"/><circle cx="100" cy="128" r="31" fill="none" stroke="url(#rgb)" stroke-width="4"/><circle cx="100" cy="74" r="27" fill="none" stroke="url(#rgb)" stroke-width="3"/><rect x="144" y="70" width="10" height="64" rx="5" fill="#cfd3da"/><circle cx="149" cy="66" r="9" fill="#cfd3da"/>`;
    case "soundbar": return `<rect x="20" y="78" width="160" height="30" rx="14" fill="${c}"/><g fill="${d}">${[...Array(14)].map((_,i)=>`<circle cx="${34+i*10.5}" cy="93" r="3"/>`).join("")}</g><rect x="124" y="116" width="50" height="56" rx="10" fill="${c}"/><circle cx="149" cy="144" r="16" fill="${d}"/><circle cx="149" cy="144" r="6" fill="${lite}"/>`;
    case "powerbank": return `<rect x="60" y="34" width="80" height="132" rx="18" fill="${c}"/><rect x="72" y="50" width="56" height="24" rx="8" fill="#16181d"/><text x="100" y="67" text-anchor="middle" font-family="Arial" font-weight="700" font-size="13" fill="#9fcc12">86%</text><rect x="88" y="150" width="24" height="6" rx="3" fill="${d}"/><path d="M104 92 92 114h10l-4 18 14-24h-10z" fill="#ffc35c"/>`;
    case "charger": return `<rect x="58" y="62" width="84" height="84" rx="18" fill="${c}"/><rect x="78" y="44" width="8" height="22" rx="3" fill="#b5bac3"/><rect x="114" y="44" width="8" height="22" rx="3" fill="#b5bac3"/><rect x="74" y="108" width="22" height="9" rx="4" fill="#2a2e36"/><rect x="104" y="108" width="22" height="12" rx="3" fill="#2a2e36"/><text x="100" y="94" text-anchor="middle" font-family="Arial" font-weight="800" font-size="16" fill="#555b66">65W</text>`;
    case "cable": return `<path d="M52 56 C 150 40, 40 140, 148 146" stroke="${c==="#1d1f24"?"#2a2e36":c}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M52 56 C 150 40, 40 140, 148 146" stroke="rgba(255,255,255,.12)" stroke-width="9" stroke-dasharray="3 4" fill="none"/><rect x="34" y="44" width="26" height="22" rx="6" fill="#cfd3da"/><rect x="142" y="134" width="26" height="22" rx="6" fill="#cfd3da"/>`;
    case "dashcam": return `<rect x="40" y="70" width="120" height="70" rx="18" fill="${c}"/><circle cx="100" cy="105" r="26" fill="#0e1014"/><circle cx="100" cy="105" r="16" fill="url(#lens)"/><circle cx="94" cy="99" r="4" fill="rgba(255,255,255,.6)"/><rect x="86" y="46" width="28" height="26" rx="6" fill="${c}"/><circle cx="146" cy="82" r="4" fill="#9fcc12"/>`;
    case "trimmer": return `<rect x="80" y="54" width="40" height="120" rx="20" fill="${c}"/><rect x="74" y="28" width="52" height="30" rx="6" fill="#cfd3da"/><g stroke="#8c929c" stroke-width="2">${[...Array(8)].map((_,i)=>`<line x1="${78+i*6}" y1="28" x2="${78+i*6}" y2="36"/>`).join("")}</g><circle cx="100" cy="96" r="7" fill="#9fcc12"/>`;
    case "projector": return `<path d="M120 90 190 50 190 150 120 112z" fill="rgba(47,91,234,.14)"/><rect x="26" y="74" width="104" height="62" rx="14" fill="${c}"/><circle cx="112" cy="105" r="20" fill="#16181d"/><circle cx="112" cy="105" r="11" fill="url(#lens)"/><rect x="38" y="90" width="44" height="6" rx="3" fill="${d}"/><rect x="38" y="102" width="34" height="6" rx="3" fill="${d}"/>`;
    case "shield": return `<path d="M100 32 150 50v40c0 36-24 60-50 72-26-12-50-36-50-72V50z" fill="#0d1838"/><path d="m78 98 16 16 30-32" stroke="#c6f135" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "software": return `<rect x="34" y="48" width="132" height="100" rx="14" fill="#16181d"/><rect x="34" y="48" width="132" height="18" rx="9" fill="#2a2e36"/><circle cx="48" cy="57" r="3" fill="#9fcc12"/><circle cx="58" cy="57" r="3" fill="#ffc35c"/><circle cx="68" cy="57" r="3" fill="#9fcc12"/>${[30,52,40,64,46,58,36,50].map((h,i)=>`<rect x="${52+i*13}" y="${136-h}" width="8" height="${h}" rx="4" fill="url(#rgb)"/>`).join("")}`;
    case "kit": return `<rect x="46" y="72" width="108" height="86" rx="12" fill="#e9d8bf"/><path d="M46 92h108" stroke="#cdb796" stroke-width="3"/><rect x="92" y="72" width="16" height="86" fill="#2f5bea"/><path d="M100 72c-14-26-40-20-28-6 6 6 28 6 28 6zm0 0c14-26 40-20 28-6-6 6-28 6-28 6z" fill="#2f5bea"/>`;
    default: return `<circle cx="100" cy="100" r="50" fill="${c}"/>`;
  }
}
function art(icon, hue, colourName, v=0){
  const [r,g,b] = hue || [47,91,234];
  const c = COLORS[colourName] || colourName || "#1d1f24";
  const id = "g" + Math.random().toString(36).slice(2,8);
  const rot = [0,-8,8,0][v % 4], sc = [1,1.12,.92,1.05][v % 4];
  return `<svg class="art" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="${id}" cx="${[50,30,70,50][v%4]}%" cy="${[40,30,60,70][v%4]}%" r="80%"><stop offset="0" stop-color="rgb(${r},${g},${b})" stop-opacity=".22"/><stop offset=".6" stop-color="#eef2f9"/><stop offset="1" stop-color="#e3e9f5"/></radialGradient>
  <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14245a"/><stop offset="1" stop-color="#2f5bea"/></linearGradient>
  <linearGradient id="rgb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c6f135"/><stop offset=".5" stop-color="#7fd858"/><stop offset="1" stop-color="#2f5bea"/></linearGradient>
  <radialGradient id="lens"><stop offset="0" stop-color="#2f5bea"/><stop offset="1" stop-color="#101318"/></radialGradient></defs>
  <rect width="200" height="200" fill="url(#${id})"/>
  <circle cx="100" cy="100" r="74" fill="none" stroke="rgba(13,24,56,.06)" stroke-width="1"/>
  <ellipse cx="100" cy="178" rx="56" ry="7" fill="rgba(13,24,56,.13)"/>
  <g transform="translate(100 100) rotate(${rot}) scale(${sc}) translate(-100 -100)">${device(icon, c)}</g></svg>`;
}
const pArt = (p, v=0, colour) => art(p.icon, getCat(p.cat).hue, colour || firstColour(p), v);

/* ---------- Toast ---------- */
function toast(msg, icon="check"){
  let w = $(".toast-wrap"); if(!w){ w = document.createElement("div"); w.className = "toast-wrap"; document.body.appendChild(w); }
  const t = document.createElement("div"); t.className = "toast"; t.innerHTML = `<span class="ic">${I(ICON[icon],18)}</span>${msg}`;
  w.appendChild(t); setTimeout(() => { t.style.transition = ".4s"; t.style.opacity = 0; t.style.transform = "translateY(10px)"; }, 2400); setTimeout(() => t.remove(), 2900);
}

/* ---------- Wishlist & Compare ---------- */
const wish = { all:() => store.get("vk_wish", []), has:s => wish.all().includes(s),
  toggle(s){ let w = wish.all(); if(w.includes(s)){ w = w.filter(x=>x!==s); toast("Removed from wishlist","heart"); } else { w.push(s); toast("Added to wishlist","heart"); } store.set("vk_wish", w); counts(); return w.includes(s); } };
const cmp = { all:() => store.get("vk_compare", []), has:s => cmp.all().includes(s),
  toggle(s){ let c = cmp.all(); if(c.includes(s)){ c = c.filter(x=>x!==s); toast("Removed from compare","compare"); }
    else { if(c.length >= 4){ toast("Compare up to 4 products. Remove one first.","compare"); return false; } c.push(s); toast(`Added to compare · <a class="link" href="compare.html">View</a>`,"compare"); }
    store.set("vk_compare", c); counts(); return c.includes(s); } };

/* ---------- Cart ---------- */
const COUPONS = {
  VOLT10:{label:"10% off (min ₹999)", type:"percent", value:10, min:999},
  WELCOME200:{label:"₹200 off (min ₹1,499)", type:"fixed", value:200, min:1499},
  FREESHIP:{label:"Free shipping", type:"ship", value:0, min:0}
};
const cart = {
  items:() => store.get("vk_cart", []),
  save(i){ store.set("vk_cart", i); counts(); renderMini(); },
  add(item, open=true){
    const items = cart.items(); const ex = items.find(i => i.key === item.key);
    const p = getP(item.sku);
    if(ex){ if(p && p.sold_individually){ toast("This item can only be bought once per order","bag"); if(open) openMini(); return; } ex.qty += item.qty; }
    else items.push(item);
    cart.save(items); toast(`${esc(item.name)} added to cart`,"bag"); if(open) openMini();
  },
  setQty(key, q){ const items = cart.items(); const it = items.find(i => i.key === key); if(!it) return; it.qty = Math.max(1, Math.min(10, q)); cart.save(items); },
  remove(key){ cart.save(cart.items().filter(i => i.key !== key)); },
  clear(){ store.set("vk_cart", []); store.set("vk_coupon", null); counts(); renderMini(); },
  count:() => cart.items().reduce((a,i)=>a+i.qty,0),
  needsShipping:() => cart.items().some(i => !i.virtual),
  totals(method){
    const items = cart.items();
    const sub = items.reduce((a,i)=>a+i.price*i.qty,0);
    const mrp = items.reduce((a,i)=>a+(i.mrp||i.price)*i.qty,0);
    const code = store.get("vk_coupon", null); const cp = code && COUPONS[code];
    let disc = 0, freeShip = false;
    if(cp && sub >= cp.min){ if(cp.type==="percent") disc = Math.round(sub*cp.value/100); if(cp.type==="fixed") disc = cp.value; if(cp.type==="ship") freeShip = true; }
    method = method || store.get("vk_ship", "standard");
    let ship = 0;
    if(cart.needsShipping()){
      if(method === "express") ship = 99;
      else if(method === "pickup") ship = 0;
      else ship = (sub >= 999 || freeShip) ? 0 : 49;
      if(items.some(i=>i.bulky) && method !== "pickup") ship += 149;
    }
    const total = Math.max(0, sub - disc + ship);
    return {sub, mrp, save: mrp - sub, disc, ship, total, gst: Math.round(total*18/118), code: cp && sub >= cp.min ? code : null, coupon: cp, method};
  }
};
function itemFrom(p, variation, qty=1, addons=[]){
  const price = (variation ? variation.price : p.price) + addons.reduce((a,x)=>a+x.price,0);
  const label = variation ? Object.values(variation.attrs).join(" / ") : "";
  return { key:(variation ? variation.sku : p.sku) + (addons.length ? "+" + addons.map(a=>a.id).join("+") : ""),
    sku:p.sku, vsku: variation ? variation.sku : p.sku, name:p.name, variant:label, addons:addons.map(a=>a.name),
    colour: variation && variation.attrs.Colour ? variation.attrs.Colour : firstColour(p),
    price, mrp:(variation ? variation.mrp : p.mrp) + addons.reduce((a,x)=>a+x.price,0), qty,
    virtual: !!p.virtual, downloadable: !!p.downloadable, bulky: !!p.bulky };
}
function quickAdd(sku){
  const p = getP(sku); if(!p) return;
  if(p.type === "variable" || p.type === "grouped"){ location.href = "product.html?sku=" + sku; return; }
  if(p.type === "external"){ window.open(p.url, "_blank", "noopener"); return; }
  if(!inStock(p)){ location.href = "product.html?sku=" + sku; return; }
  cart.add(itemFrom(p, null, 1));
}

/* ---------- Header counts + mini cart ---------- */
function counts(){
  const set = (sel, n) => $$(sel).forEach(el => { if(el.textContent !== String(n)){ el.textContent = n; el.dataset.count = n; el.classList.remove("bump"); void el.offsetWidth; if(n) el.classList.add("bump"); } });
  set(".js-cart-count", cart.count()); set(".js-wish-count", wish.all().length); set(".js-compare-count", cmp.all().length);
}
function shipBar(sub){
  const left = 999 - sub, pct = Math.min(100, sub/999*100);
  return `<div class="ship-bar">${left > 0 ? `Add <b>${fmt(left)}</b> more for <b>FREE delivery</b>` : `🎉 You've unlocked <b>FREE delivery</b>`}<div class="progress"><i style="width:${pct}%"></i></div></div>`;
}
function renderMini(){
  const body = $("#mcBody"), foot = $("#mcFoot"); if(!body) return;
  const items = cart.items();
  $("#mcCount") && ($("#mcCount").textContent = `(${cart.count()})`);
  if(!items.length){
    body.innerHTML = `<div class="empty-state"><div class="ic">${I(ICON.bag,30)}</div><b>Your cart is empty</b><p class="small mt-8">Looks like you haven't added anything yet.</p><a href="shop.html" class="btn btn-primary btn-sm mt-16">Start shopping</a></div>`;
    foot.style.display = "none"; return;
  }
  foot.style.display = "";
  const t = cart.totals();
  body.innerHTML = shipBar(t.sub) + items.map(i => { const p = getP(i.sku); return `
    <div class="mc-item"><a href="product.html?sku=${i.sku}" class="thumb">${pArt(p,0,i.colour)}</a>
      <div><h4>${esc(i.name)}</h4><div class="meta">${[i.variant, ...(i.addons||[])].filter(Boolean).join(" · ")}</div>
        <div class="mt-8" style="display:flex;gap:10px;align-items:center">${qtyBox(i.key, i.qty, "mc")}<b>${fmt(i.price*i.qty)}</b></div></div>
      <button class="remove-x" data-remove="${i.key}" aria-label="Remove">${I(ICON.x,16)}</button></div>`; }).join("");
  $("#mcSub").textContent = fmt(t.sub);
}
function qtyBox(key, q, scope){ return `<div class="qty" data-key="${key}" data-scope="${scope}"><button data-q="-1" aria-label="Decrease">−</button><input value="${q}" inputmode="numeric" aria-label="Quantity"><button data-q="1" aria-label="Increase">+</button></div>`; }
function openMini(){ $("#miniCart")?.classList.add("open"); $("#overlay")?.classList.add("open"); }
function closeAll(){ $("#miniCart")?.classList.remove("open"); $("#overlay")?.classList.remove("open"); $("#mobileNav")?.classList.remove("open"); $("#qvModal")?.classList.remove("open"); }

/* ---------- Product card ---------- */
function stars(r){ const f = Math.round(r); return "★".repeat(f) + "☆".repeat(5-f); }
function priceHTML(p){
  if(p.type === "variable"){
    const ps = p.variations.map(v=>v.price), lo = Math.min(...ps), hi = Math.max(...ps);
    return `<div class="price-row"><span class="price">${lo===hi?fmt(lo):fmt(lo)+"+"}</span><span class="mrp">${fmt(p.mrp)}</span><span class="off">${off(lo,p.mrp)}% off</span></div>`;
  }
  return `<div class="price-row"><span class="price">${fmt(p.price)}</span>${p.mrp>p.price?`<span class="mrp">${fmt(p.mrp)}</span><span class="off">${off(p.price,p.mrp)}% off</span>`:""}</div>`;
}
function btnLabel(p){
  if(p.type==="variable") return "Select options";
  if(p.type==="grouped") return "View products";
  if(p.type==="external") return p.button;
  if(!inStock(p)) return "Notify me";
  return "Add to cart";
}
function card(p){
  const oos = !inStock(p);
  const tagCls = p.tag==="Flash Sale" ? "red" : p.tag==="New Launch" ? "green" : oos ? "grey" : "";
  const sw = p.options && p.options.Colour ? `<div class="swatches">${p.options.Colour.map(c=>`<span class="sw" title="${c}" style="background:${COLORS[c]}"></span>`).join("")}</div>` : "";
  return `<article class="card ${oos?"oos":""}" data-sku="${p.sku}">
    ${p.tag?`<span class="card-tag ${tagCls}">${p.tag}</span>`:""}
    <div class="card-tools">
      <button class="tool ${wish.has(p.sku)?"on":""}" data-wish="${p.sku}" title="Wishlist" aria-label="Add to wishlist">${I(ICON.heart,17)}</button>
      <button class="tool ${cmp.has(p.sku)?"on":""}" data-compare="${p.sku}" title="Compare" aria-label="Compare">${I(ICON.compare,17)}</button>
      <button class="tool" data-qv="${p.sku}" title="Quick view" aria-label="Quick view">${I(ICON.eye,17)}</button>
    </div>
    <a class="card-media" href="product.html?sku=${p.sku}">${pArt(p)}<span class="card-chip"><span class="star">★</span>${p.rating} <span class="muted">| ${p.reviews.toLocaleString("en-IN")}</span></span></a>
    <div class="card-body">
      <span class="card-brand">${p.brand}</span>
      <a class="card-title" href="product.html?sku=${p.sku}">${esc(p.name)}</a>
      <div class="card-feat">${p.points[0]}</div>
      ${sw}${priceHTML(p)}
      <button class="btn ${p.type==="simple"&&!oos?"btn-primary":"btn-ghost"} btn-sm btn-block" data-add="${p.sku}">${btnLabel(p)}</button>
    </div></article>`;
}

/* ---------- Quick view ---------- */
function quickView(sku){
  const p = getP(sku); if(!p) return;
  let m = $("#qvModal");
  if(!m){ m = document.createElement("div"); m.id = "qvModal"; m.className = "modal"; document.body.appendChild(m);
    m.addEventListener("click", e => { if(e.target === m || e.target.closest(".modal-close")) m.classList.remove("open"); }); }
  m.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true" aria-label="Quick view">
    <div class="qv-media">${pArt(p)}</div>
    <div class="qv-body"><button class="icon-btn modal-close" aria-label="Close">${I(ICON.x)}</button>
      <span class="card-brand">${p.brand}</span><h2 class="h-md mt-8">${esc(p.name)}</h2>
      <div class="rating mt-8"><span class="stars">${stars(p.rating)}</span>${p.rating} · ${p.reviews.toLocaleString("en-IN")} reviews</div>
      <div class="mt-16">${priceHTML(p)}</div><p class="muted mt-16">${p.short}</p>
      <div class="feat-chips">${p.points.slice(0,3).map(x=>`<span class="chip">${x}</span>`).join("")}</div>
      <div class="buy-row"><button class="btn btn-primary" data-add="${p.sku}">${btnLabel(p)}</button><a class="btn btn-ghost" href="product.html?sku=${p.sku}">Full details</a></div>
    </div></div>`;
  requestAnimationFrame(() => m.classList.add("open"));
}

/* ---------- Global events ---------- */
document.addEventListener("click", e => {
  const t = e.target;
  const add = t.closest("[data-add]"); if(add){ e.preventDefault(); quickAdd(add.dataset.add); return; }
  const w = t.closest("[data-wish]"); if(w){ e.preventDefault(); const on = wish.toggle(w.dataset.wish); $$(`[data-wish="${w.dataset.wish}"]`).forEach(x=>x.classList.toggle("on", on)); if(document.body.dataset.page==="wishlist") pages.wishlist(); return; }
  const c = t.closest("[data-compare]"); if(c){ e.preventDefault(); const on = cmp.toggle(c.dataset.compare); $$(`[data-compare="${c.dataset.compare}"]`).forEach(x=>x.classList.toggle("on", on)); if(document.body.dataset.page==="compare") pages.compare(); return; }
  const q = t.closest("[data-qv]"); if(q){ e.preventDefault(); quickView(q.dataset.qv); return; }
  const r = t.closest("[data-remove]"); if(r){ e.preventDefault(); cart.remove(r.dataset.remove); toast("Item removed","x"); if(document.body.dataset.page==="cart") pages.cart(); if(document.body.dataset.page==="checkout") pages.checkout(true); return; }
  const qb = t.closest(".qty button"); if(qb){ const box = qb.closest(".qty"); const inp = $("input", box); const v = Math.max(1, Math.min(10, (+inp.value||1) + (+qb.dataset.q))); inp.value = v;
    if(box.dataset.key){ cart.setQty(box.dataset.key, v); if(document.body.dataset.page==="cart") pages.cart(); } return; }
  if(t.closest(".js-open-cart")){ e.preventDefault(); openMini(); return; }
  if(t.closest(".js-close") || t.id === "overlay"){ closeAll(); return; }
  if(t.closest(".js-menu")){ $("#mobileNav").classList.add("open"); $("#overlay").classList.add("open"); return; }
  const acc = t.closest(".acc-q"); if(acc){ acc.parentElement.classList.toggle("open"); return; }
});
document.addEventListener("keydown", e => { if(e.key === "Escape") closeAll(); });
document.addEventListener("input", e => { if(e.target.classList && e.target.classList.contains("err")) e.target.classList.remove("err"); });
document.addEventListener("change", e => { if(e.target.classList && e.target.classList.contains("err")) e.target.classList.remove("err"); });
document.addEventListener("submit", e => {
  const f = e.target;
  if(f.classList.contains("js-news")){ e.preventDefault(); const em = $("input", f); if(!/^\S+@\S+\.\S+$/.test(em.value)){ em.classList.add("err"); toast("Enter a valid email","x"); return; } em.classList.remove("err"); f.reset(); toast("Subscribed! Check your inbox for 10% off."); }
});

/* ---------- Header search ---------- */
function initSearch(){
  $$(".js-search").forEach(inp => {
    const box = inp.parentElement.querySelector(".search-results");
    inp.addEventListener("input", () => {
      const q = inp.value.trim().toLowerCase(); if(q.length < 2){ box.classList.remove("open"); return; }
      const res = P.filter(p => (p.name+" "+p.brand+" "+p.sku+" "+getCat(p.cat).name).toLowerCase().includes(q)).slice(0,5);
      box.innerHTML = res.length ? res.map(p=>`<a href="product.html?sku=${p.sku}"><span class="thumb">${pArt(p)}</span><span><span class="s-name">${esc(p.name)}</span><br><span class="s-price">${fmt(p.price)} · ${p.sku}</span></span></a>`).join("") + `<a href="shop.html?s=${encodeURIComponent(q)}" class="small link" style="justify-content:center">View all results</a>`
        : `<div class="small muted" style="padding:12px">No products found for "${esc(q)}"</div>`;
      box.classList.add("open");
    });
    inp.addEventListener("keydown", e => { if(e.key === "Enter") location.href = "shop.html?s=" + encodeURIComponent(inp.value.trim()); });
    document.addEventListener("click", e => { if(!inp.parentElement.contains(e.target)) box.classList.remove("open"); });
  });
}

/* ---------- Scroll reveal ---------- */
function initReveal(){
  const els = $$(".reveal,.stagger");
  if(!("IntersectionObserver" in window)){ els.forEach(e=>e.classList.add("in")); return; }
  const io = new IntersectionObserver(en => en.forEach(x => { if(x.isIntersecting){ x.target.classList.add("in"); io.unobserve(x.target); } }), {threshold:.12, rootMargin:"0px 0px -40px 0px"});
  els.forEach(e => io.observe(e));
}
function countdown(el, end){
  const tick = () => { let s = Math.max(0, Math.floor((end - Date.now())/1000)); const d = Math.floor(s/86400); s%=86400; const h = Math.floor(s/3600); s%=3600; const m = Math.floor(s/60); s%=60;
    el.innerHTML = [["Days",d],["Hrs",h],["Min",m],["Sec",s]].map(([l,v])=>`<div class="unit"><b>${String(v).padStart(2,"0")}</b><span>${l}</span></div>`).join(""); };
  tick(); setInterval(tick, 1000);
}

/* ---------- Users / orders ---------- */
const auth = {
  users:() => store.get("vk_users", []),
  me(){ const e = store.get("vk_session", null); return e ? auth.users().find(u=>u.email===e) || null : null; },
  login(email, pw){ const u = auth.users().find(u=>u.email===email.toLowerCase() && u.pw===pw); if(u){ store.set("vk_session", u.email); return u; } return null; },
  register(name, email, pw){ const us = auth.users(); email = email.toLowerCase(); if(us.some(u=>u.email===email)) return null;
    const u = {name, email, pw, billing:{}, created:Date.now()}; us.push(u); store.set("vk_users", us); store.set("vk_session", email); return u; },
  update(u){ store.set("vk_users", auth.users().map(x => x.email===u.email ? u : x)); },
  logout(){ store.set("vk_session", null); }
};
const orders = { all:() => store.get("vk_orders", []), get:id => orders.all().find(o=>o.id===id), add(o){ const a = orders.all(); a.unshift(o); store.set("vk_orders", a); } };
const DEMO_ORDER = {id:"VK1024", email:"demo@voltkart.in", date:Date.now()-2*864e5, status:"processing", step:3, courier:"Delhivery", awb:"DL7781203345",
  items:[{sku:"VK-TWS-141", name:"Pulse Pods 141 Gen 2 True Wireless Earbuds", variant:"Black", qty:1, price:1099, colour:"Black"}],
  totals:{sub:1099, disc:0, ship:0, total:1099, gst:168}, payment:"Cash on Delivery", billing:{first:"Demo", last:"User", city:"Ahmedabad", state:"Gujarat", pin:"380009", address:"Naranpura"}};

/* =========================================================
   Pages
   ========================================================= */
const pages = {};

/* ---------- Home ---------- */
pages.home = () => {
  const hero = getP("VK-TWS-701");
  $("#heroArt") && ($("#heroArt").innerHTML = pArt(hero, 0, "Black"));
  $("#catRow") && ($("#catRow").innerHTML = CATS.map(c => `<a class="cat-tile" href="shop.html?cat=${c.slug}"><div class="circle">${art(c.icon, c.hue, c.icon==="watch"?"Grey":"Black")}</div><b>${c.name}</b></a>`).join(""));
  const deals = $("#dealGrid");
  if(deals){
    const draw = cat => { const list = P.filter(p => p.type!=="grouped" && !p.virtual && (cat==="all" || p.cat===cat)).sort((a,b)=>off(b.price,b.mrp)-off(a.price,a.mrp)).slice(0,4);
      deals.classList.remove("in"); deals.innerHTML = list.map(card).join(""); requestAnimationFrame(()=>deals.classList.add("in")); };
    draw("all");
    $$("#dealTabs .tab").forEach(b => b.addEventListener("click", () => { $$("#dealTabs .tab").forEach(x=>x.classList.remove("active")); b.classList.add("active"); draw(b.dataset.cat); }));
  }
  const end = new Date(); end.setHours(23,59,59,0);
  $("#dealTimer") && countdown($("#dealTimer"), end.getTime());
  $("#bestGrid") && ($("#bestGrid").innerHTML = P.filter(p=>!p.virtual).sort((a,b)=>b.reviews-a.reviews).slice(0,8).map(card).join(""));
  $$(".life .bg").forEach(el => el.innerHTML = art(el.dataset.icon, el.dataset.hue.split(",").map(Number), el.dataset.colour || "Black", +el.dataset.v || 0));
};

/* ---------- Shop / listing ---------- */
pages.shop = () => {
  const state = { cat: qs("cat") ? [qs("cat")] : [], brand:[], colour:[], max:25000, stock:false, sale: qs("sale")==="1", rating:0, s:(qs("s")||"").toLowerCase(), sort:"popularity", shown:12 };
  const fEl = $("#filters");
  const countBy = fn => P.reduce((m,p)=>{ [].concat(fn(p)).forEach(k=>m[k]=(m[k]||0)+1); return m; },{});
  const catN = countBy(p=>p.cat), brandN = countBy(p=>p.brand);
  const colours = [...new Set(P.flatMap(p => p.options && p.options.Colour ? p.options.Colour : [p.colour]).filter(Boolean))];
  fEl.innerHTML = `
    <div class="f-group"><h4>Category</h4>${CATS.map(c=>`<label class="check"><input type="checkbox" data-f="cat" value="${c.slug}" ${state.cat.includes(c.slug)?"checked":""}>${c.name}<span class="n">${catN[c.slug]||0}</span></label>`).join("")}</div>
    <div class="f-group"><h4>Price <span class="muted small" id="maxLbl">Up to ${fmt(state.max)}</span></h4><input type="range" id="fMax" min="300" max="25000" step="100" value="${state.max}"></div>
    <div class="f-group"><h4>Brand</h4>${Object.keys(brandN).map(b=>`<label class="check"><input type="checkbox" data-f="brand" value="${b}">${b}<span class="n">${brandN[b]}</span></label>`).join("")}</div>
    <div class="f-group"><h4>Colour</h4><div class="f-colors">${colours.map(c=>`<button type="button" data-colour="${c}" title="${c}" aria-label="${c}" style="background:${COLORS[c]}"></button>`).join("")}</div></div>
    <div class="f-group"><h4>Customer rating</h4>${[4.5,4].map(r=>`<label class="check"><input type="radio" name="rt" data-f="rating" value="${r}">${r}★ & above</label>`).join("")}<label class="check"><input type="radio" name="rt" data-f="rating" value="0" checked>Any</label></div>
    <div class="f-group"><h4>Availability</h4><label class="check"><input type="checkbox" id="fStock">In stock only</label><label class="check"><input type="checkbox" id="fSale" ${state.sale?"checked":""}>On sale (40%+ off)</label></div>
    <button class="btn btn-ghost btn-sm" id="fReset">Clear all filters</button>`;
  const title = $("#shopTitle");
  if(state.cat.length === 1) title.textContent = getCat(state.cat[0]).name;
  if(state.s) title.textContent = `Search results for “${qs("s")}”`;
  if(state.sale) title.textContent = "Top Deals";
  const apply = () => {
    let list = P.filter(p =>
      (!state.cat.length || state.cat.includes(p.cat)) && (!state.brand.length || state.brand.includes(p.brand)) &&
      (!state.colour.length || state.colour.some(c => (p.options && p.options.Colour ? p.options.Colour : [p.colour]).includes(c))) &&
      p.price <= state.max && (!state.stock || inStock(p)) && (!state.sale || off(p.price,p.mrp) >= 40) && p.rating >= state.rating &&
      (!state.s || (p.name+" "+p.brand+" "+p.sku+" "+p.short).toLowerCase().includes(state.s)));
    const sorts = { popularity:(a,b)=>b.reviews-a.reviews, rating:(a,b)=>b.rating-a.rating, latest:(a,b)=>a.date-b.date, "price-asc":(a,b)=>a.price-b.price, "price-desc":(a,b)=>b.price-a.price, discount:(a,b)=>off(b.price,b.mrp)-off(a.price,a.mrp) };
    list.sort(sorts[state.sort]);
    $("#resultCount").textContent = `Showing ${Math.min(state.shown, list.length)} of ${list.length} products`;
    const g = $("#shopGrid");
    g.innerHTML = list.length ? list.slice(0, state.shown).map(card).join("") : `<div class="empty-state" style="grid-column:1/-1"><div class="ic">${I(ICON.filter,28)}</div><b>No products match these filters</b><p class="small mt-8">Try removing a filter.</p></div>`;
    g.classList.remove("in"); requestAnimationFrame(()=>g.classList.add("in"));
    $("#loadMore").style.display = list.length > state.shown ? "" : "none";
    const chips = [...state.cat.map(c=>["cat",c,getCat(c).name]), ...state.brand.map(b=>["brand",b,b]), ...state.colour.map(c=>["colour",c,c])];
    if(state.s) chips.push(["s","", `“${state.s}”`]); if(state.sale) chips.push(["sale","","On sale"]); if(state.stock) chips.push(["stock","","In stock"]);
    $("#activeFilters").innerHTML = chips.map(([k,v,l])=>`<span class="chip" data-rm="${k}" data-v="${v}">${esc(l)} ${I(ICON.x,12)}</span>`).join("");
  };
  fEl.addEventListener("change", e => {
    const t = e.target, f = t.dataset.f;
    if(f === "cat" || f === "brand"){ state[f] = $$(`[data-f="${f}"]:checked`).map(x=>x.value); }
    if(f === "rating") state.rating = +t.value;
    if(t.id === "fStock") state.stock = t.checked; if(t.id === "fSale") state.sale = t.checked;
    state.shown = 12; apply();
  });
  $("#fMax").addEventListener("input", e => { state.max = +e.target.value; $("#maxLbl").textContent = "Up to " + fmt(state.max); apply(); });
  fEl.addEventListener("click", e => { const b = e.target.closest("[data-colour]"); if(b){ const c = b.dataset.colour; state.colour = state.colour.includes(c) ? state.colour.filter(x=>x!==c) : [...state.colour, c]; b.classList.toggle("on"); apply(); }
    if(e.target.id === "fReset"){ location.href = "shop.html"; } });
  $("#activeFilters").addEventListener("click", e => { const ch = e.target.closest("[data-rm]"); if(!ch) return; const k = ch.dataset.rm, v = ch.dataset.v;
    if(k==="s"){ state.s=""; } else if(k==="sale"){ state.sale=false; $("#fSale").checked=false; } else if(k==="stock"){ state.stock=false; $("#fStock").checked=false; }
    else { state[k] = state[k].filter(x=>x!==v); const box = $(`[data-f="${k}"][value="${v}"]`); if(box) box.checked=false; const cb = $(`[data-colour="${v}"]`); if(k==="colour"&&cb) cb.classList.remove("on"); }
    apply(); });
  $("#sortBy").addEventListener("change", e => { state.sort = e.target.value; apply(); });
  $("#loadMore").addEventListener("click", () => { state.shown += 8; apply(); });
  $("#filterToggle").addEventListener("click", () => fEl.classList.toggle("open"));
  apply();
};

/* ---------- Single product ---------- */
pages.product = () => {
  const p = getP(qs("sku")) || P[0];
  document.title = p.name + " – VoltKart";
  const cat = getCat(p.cat);
  $("#crumbCat").textContent = cat.name; $("#crumbCat").href = "shop.html?cat=" + cat.slug; $("#crumbName").textContent = p.name;
  const sel = {}; if(p.options) Object.keys(p.options).forEach(k => sel[k] = p.variations.find(v=>v.stock>0)?.attrs[k] || p.options[k][0]);
  let img = 0;
  const curVar = () => p.type==="variable" ? p.variations.find(v => Object.keys(sel).every(k => v.attrs[k]===sel[k])) : null;
  const ADDONS = [{id:"care", name:"Care+ 1 Year Extended Warranty", price:299, desc:"Extra year of cover, free pickup & drop"},{id:"gift", name:"Gift wrap + message card", price:49, desc:"Premium box with your note"}];

  function render(){
    const v = curVar(); const price = v ? v.price : p.price, mrp = v ? v.mrp : p.mrp;
    const stock = v ? v.stock : p.stock;
    const colour = sel.Colour || firstColour(p);
    $("#mainImg").innerHTML = pArt(p, img, colour);
    $("#thumbs").innerHTML = [0,1,2,3].map(i=>`<button class="${i===img?"on":""}" data-img="${i}" aria-label="Image ${i+1}">${pArt(p,i,colour)}</button>`).join("");
    let stockHTML = "";
    if(p.type==="simple"||p.type==="variable"){
      if(!v && p.type==="variable") stockHTML = `<span class="stock out">This combination is unavailable</span>`;
      else if(stock <= 0) stockHTML = `<span class="stock out">● Out of stock</span>`;
      else if(stock <= 5) stockHTML = `<span class="stock low">● Only ${stock} left – order soon</span>`;
      else stockHTML = `<span class="stock in">● In stock${p.virtual?"":" · Ships in 24 hrs"}</span>`;
    }
    const opts = p.options ? Object.entries(p.options).map(([k, vals]) => `<div class="opt-label">${k}: <b>${sel[k]}</b></div><div class="swatch-row">${vals.map(val => {
        const test = {...sel, [k]:val}; const exists = p.variations.some(x => Object.keys(test).every(a => x.attrs[a]===test[a]));
        return `<button class="swatch ${COLORS[val]?"":"text"} ${sel[k]===val?"on":""} ${exists?"":"na"}" data-opt="${k}" data-val="${val}">${COLORS[val]&&k==="Colour"?`<span class="sw" style="background:${COLORS[val]}"></span>`:""}${val}</button>`; }).join("")}</div>`).join("") : "";
    let buy = "";
    const canBuy = (p.type==="simple" || p.type==="variable") && v !== undefined && (stock > 0);
    if(p.type==="external"){
      buy = `<div class="buy-row"><a class="btn btn-primary" href="${p.url}" target="_blank" rel="noopener">${p.button} ↗</a></div><p class="small muted mt-8">This product is sold by our partner store (WooCommerce External/Affiliate product).</p>`;
    } else if(p.type==="grouped"){
      buy = `<div class="mt-24 panel" style="padding:12px 16px">${p.grouped.map(s=>{ const c = getP(s); const cv = c.variations ? c.variations[0] : null; return `
        <div class="review-item"><span class="thumb">${pArt(c)}</span><div><a href="product.html?sku=${c.sku}" class="link" style="color:var(--text)">${esc(c.name)}</a><div class="small muted">${fmt(cv?cv.price:c.price)}${cv?" · "+Object.values(cv.attrs).join(" / "):""}</div></div>
        <div class="p">${qtyBoxPlain(s, s===p.grouped[0]?1:0)}</div></div>`; }).join("")}</div>
        <div class="buy-row"><button class="btn btn-primary" id="addGroup">${I(ICON.bag,18)} Add selected to cart</button></div>`;
    } else if(!canBuy){
      buy = `<div class="panel mt-24" style="padding:18px"><b>${I(ICON.bell,16,'style="display:inline;vertical-align:-3px"')} Get notified when it's back</b><p class="small muted mt-8">We'll email you as soon as this item is restocked (WooCommerce back-in-stock alert).</p>
        <form class="inline-form mt-16" id="notifyForm"><input class="input" type="email" placeholder="you@example.com" required><button class="btn btn-primary">Notify me</button></form></div>`;
    } else {
      buy = (p.virtual ? "" : `<div class="opt-label">Protect & personalise</div><div class="addons">${ADDONS.map(a=>`<label class="addon"><input type="checkbox" value="${a.id}"><div><b>${a.name}</b><br><span>${a.desc}</span></div><span class="p">+${fmt(a.price)}</span></label>`).join("")}</div>`) +
        `<div class="buy-row">${p.sold_individually?"":`<div class="qty lg" id="pdpQty"><button data-q="-1">−</button><input value="1" aria-label="Quantity"><button data-q="1">+</button></div>`}
          <button class="btn btn-primary" id="addBtn">${I(ICON.bag,18)} Add to cart</button><button class="btn btn-ghost" id="buyNow">Buy now</button></div>`;
    }
    $("#pdpInfo").innerHTML = `
      <span class="card-brand">${p.brand} · SKU: ${v ? v.sku : p.sku}</span>
      <h1>${esc(p.name)}</h1>
      <a href="#reviews" class="rating"><span class="stars">${stars(p.rating)}</span><b style="color:var(--text)">${p.rating}</b> · ${p.reviews.toLocaleString("en-IN")} reviews</a>
      <div class="pdp-price"><span class="price">${fmt(price)}</span>${mrp>price?`<span class="mrp">${fmt(mrp)}</span><span class="off">${off(price,mrp)}% off</span>`:""}</div>
      <div class="small muted">Inclusive of all taxes (18% GST)${p.virtual?"":" · Free delivery above ₹999"}</div>
      ${p.sale_end?`<div class="mt-16"><div class="small" style="color:var(--amber);font-weight:700;margin-bottom:8px">⚡ Flash sale ends in</div><div class="countdown" id="pdpTimer"></div></div>`:""}
      <p class="muted mt-16">${p.short}</p>
      ${opts}
      ${stockHTML?`<div>${stockHTML}</div>`:""}
      ${p.type!=="external" && price >= 1000 ? `<div class="offer-box">
        <div><span class="ic">${I(ICON.card,16)}</span><span><b>No-cost EMI</b> from <b>${fmt(Math.ceil(price/6))}/month</b> for 6 months on select cards</span></div>
        <div><span class="ic">${I(ICON.tag,16)}</span><span>Use code <b>VOLT10</b> for extra 10% off on orders above ₹999</span></div>
        <div><span class="ic">${I(ICON.gift,16)}</span><span>Extra 5% off on prepaid orders via UPI</span></div></div>` : ""}
      ${buy}
      <div class="pdp-tools"><button data-wish="${p.sku}" class="${wish.has(p.sku)?"on":""}">${I(ICON.heart,17)} Wishlist</button><button data-compare="${p.sku}" class="${cmp.has(p.sku)?"on":""}">${I(ICON.compare,17)} Compare</button></div>
      ${p.virtual||p.type==="external" ? "" : `<div class="opt-label">Check delivery</div><form class="pin-check" id="pinForm"><input class="input" maxlength="6" inputmode="numeric" placeholder="Enter 6-digit pincode" value="${store.get("vk_pin","")}"><button class="btn btn-ghost">Check</button></form><div class="pin-msg" id="pinMsg"></div>`}
      <div class="feat-chips">${["7-day replacement","GST invoice","1 year warranty"].map(x=>`<span class="chip">${I(ICON.check,13)} ${x}</span>`).join("")}</div>`;
    if(p.sale_end) countdown($("#pdpTimer"), new Date(p.sale_end).getTime());
    $("#stickyName").textContent = p.name; $("#stickyPrice").textContent = fmt(price);
    $("#stickyBuy").style.visibility = canBuy ? "" : "hidden";
  }
  function qtyBoxPlain(sku, q){ return `<div class="qty" data-gsku="${sku}"><button data-q="-1">−</button><input value="${q}" aria-label="Quantity"><button data-q="1">+</button></div>`; }
  function addCurrent(open=true){
    const v = curVar(); const q = $("#pdpQty input") ? +$("#pdpQty input").value || 1 : 1;
    const addons = $$(".addon input:checked").map(i => ADDONS.find(a=>a.id===i.value));
    cart.add(itemFrom(p, v, q, addons), open);
  }
  render();
  $(".gallery").addEventListener("click", e => { const b = e.target.closest("[data-img]"); if(b){ img = +b.dataset.img; render(); } });
  $("#pdpInfo").addEventListener("click", e => {
    const o = e.target.closest("[data-opt]");
    if(o){ sel[o.dataset.opt] = o.dataset.val;
      if(!curVar()){ const m = p.variations.find(v => v.attrs[o.dataset.opt]===o.dataset.val); if(m) Object.assign(sel, m.attrs); }
      render(); return; }
    if(e.target.closest("#addBtn")) addCurrent();
    if(e.target.closest("#buyNow")){ addCurrent(false); location.href = "checkout.html"; }
    if(e.target.closest("#addGroup")){ let n = 0; $$("[data-gsku]").forEach(b => { const q = +$("input",b).value; if(q>0){ const c = getP(b.dataset.gsku); cart.add(itemFrom(c, c.variations ? c.variations[0] : null, q), false); n++; } });
      n ? openMini() : toast("Choose a quantity for at least one product","x"); }
  });
  $("#pdpInfo").addEventListener("submit", e => {
    e.preventDefault();
    if(e.target.id === "pinForm"){ const pin = $("input", e.target).value.trim(); const msg = $("#pinMsg");
      if(!/^[1-9]\d{5}$/.test(pin)){ msg.innerHTML = `<span style="color:var(--danger)">Please enter a valid 6-digit pincode</span>`; return; }
      store.set("vk_pin", pin); const d = new Date(); d.setDate(d.getDate() + (pin.startsWith("380") ? 0 : p.bulky ? 5 : 3));
      msg.innerHTML = pin.startsWith("380") ? `<span style="color:var(--green)">${I(ICON.truck,15,'style="display:inline;vertical-align:-3px"')} Same-day delivery available in Ahmedabad · Store pickup available</span>`
        : `<span style="color:var(--green)">${I(ICON.truck,15,'style="display:inline;vertical-align:-3px"')} Delivery by <b>${d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}</b> · COD available</span>`; }
    if(e.target.id === "notifyForm"){ toast("We'll email you when it's back in stock","bell"); e.target.reset(); }
  });
  $("#stickyBuy").addEventListener("click", () => addCurrent());

  /* tabs */
  $("#tabDesc").innerHTML = `<div class="desc"><p class="muted">${p.short}</p><ul>${p.points.map(x=>`<li>${x}</li>`).join("")}</ul></div>`;
  $("#tabSpecs").innerHTML = `<table class="spec-table"><tbody><tr><th>Brand</th><td>${p.brand}</td></tr><tr><th>Category</th><td>${cat.name}</td></tr>${p.options?Object.entries(p.options).map(([k,v])=>`<tr><th>${k}</th><td>${v.join(", ")}</td></tr>`).join(""):""}${Object.entries(p.specs).map(([k,v])=>`<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</tbody></table>`;
  const reviews = store.get("vk_reviews_"+p.sku, [
    {n:"Rahul S.", r:5, t:"Great sound for the price", b:"Bass is punchy and battery easily lasts a week of commute.", d:"12 Nov 2026"},
    {n:"Priya M.", r:4, t:"Comfortable and clear calls", b:"Mic quality is good indoors. Slight wind noise outside.", d:"3 Nov 2026"},
    {n:"Aman K.", r:5, t:"Value for money", b:"Delivered in 2 days to Ahmedabad. Pairing was instant.", d:"28 Oct 2026"}]);
  const drawReviews = () => { const rv = store.get("vk_reviews_"+p.sku, reviews);
    $("#tabReviews").innerHTML = `<div class="rating-summary"><div><div class="big">${p.rating}</div><div class="stars" style="color:var(--amber)">${stars(p.rating)}</div><div class="small muted">${p.reviews.toLocaleString("en-IN")} ratings</div></div>
      <div>${[[5,68],[4,20],[3,7],[2,3],[1,2]].map(([s,pc])=>`<div class="bar-row"><span>${s}★</span><div class="progress" style="margin:0"><i style="width:${pc}%"></i></div><span>${pc}%</span></div>`).join("")}</div></div>
      ${rv.map(r=>`<div class="review"><div class="who"><span class="avatar">${r.n[0]}</span>${esc(r.n)} <span class="verified">✓ Verified buyer</span><span class="small muted" style="margin-left:auto">${r.d}</span></div><div class="mt-8"><span style="color:var(--amber)">${stars(r.r)}</span> <b>${esc(r.t)}</b></div><p class="muted small mt-8">${esc(r.b)}</p></div>`).join("")}
      <form class="panel mt-24" id="reviewForm"><h3>Write a review</h3><div class="row-2"><div class="field"><label>Your name <span class="req">*</span></label><input class="input" name="n" required></div><div class="field"><label>Rating</label><select class="input" name="r">${[5,4,3,2,1].map(x=>`<option>${x}</option>`).join("")}</select></div></div>
      <div class="field"><label>Title <span class="req">*</span></label><input class="input" name="t" required></div><div class="field"><label>Review</label><textarea class="input" name="b"></textarea></div><button class="btn btn-primary">Submit review</button></form>`;
    $("#reviewForm").addEventListener("submit", e => { e.preventDefault(); const f = new FormData(e.target); const list = store.get("vk_reviews_"+p.sku, reviews);
      list.unshift({n:f.get("n"), r:+f.get("r"), t:f.get("t"), b:f.get("b"), d:new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}); store.set("vk_reviews_"+p.sku, list); drawReviews(); toast("Thanks! Your review is awaiting approval."); });
  };
  drawReviews();
  $("#tabQA").innerHTML = `<div class="qa"><b>Q: Does it support fast charging?</b><span class="muted small">A: Yes, it supports Type-C fast charging. — VoltKart Support</span></div>
    <div class="qa"><b>Q: Is GST invoice provided?</b><span class="muted small">A: Yes, a GST invoice is emailed with every order. Add your GSTIN at checkout.</span></div>
    <div class="qa"><b>Q: Can I pick it up from a store?</b><span class="muted small">A: Yes, choose Store Pickup at checkout for our Ahmedabad stores.</span></div>
    <form class="inline-form mt-24" id="qaForm"><input class="input" placeholder="Ask a question about this product" required><button class="btn btn-ghost">Ask</button></form>`;
  $("#qaForm").addEventListener("submit", e => { e.preventDefault(); e.target.reset(); toast("Question submitted. We'll reply within 24 hours."); });
  $$(".pdp-tabs .tab").forEach(t => t.addEventListener("click", () => { $$(".pdp-tabs .tab").forEach(x=>x.classList.remove("active")); $$(".tab-panel").forEach(x=>x.classList.remove("active")); t.classList.add("active"); $("#"+t.dataset.tab).classList.add("active"); }));
  if(location.hash === "#reviews"){ $('[data-tab="tabReviews"]').click(); }
  $("a.rating", $("#pdpInfo"))?.addEventListener("click", () => $('[data-tab="tabReviews"]').click());

  /* frequently bought together */
  const fbt = (p.cross || []).map(getP).filter(x => x && x.type==="simple" && inStock(x)).slice(0,2);
  if(fbt.length && (p.type==="simple"||p.type==="variable")){
    const draw = () => { const checked = $$("#fbt input:checked").map(i=>i.value); const v = curVar(); const base = v ? v.price : p.price;
      const tot = base + fbt.filter(x=>checked.includes(x.sku)).reduce((a,x)=>a+x.price,0); $("#fbtTotal").textContent = fmt(tot); };
    $("#fbtWrap").innerHTML = `<div class="sec-head"><div><span class="eyebrow">Bundle & save</span><h2 class="h-lg mt-8">Frequently bought together</h2></div></div>
      <div class="panel fbt" id="fbt"><div class="fbt-items"><div class="fbt-item"><div class="thumb">${pArt(p)}</div><b>This item</b><br>${esc(p.name)}</div>
      ${fbt.map(x=>`<span class="fbt-plus">+</span><label class="fbt-item"><input type="checkbox" value="${x.sku}" checked><div class="thumb">${pArt(x)}</div><b>${fmt(x.price)}</b><br>${esc(x.name)}</label>`).join("")}</div>
      <div class="center"><div class="small muted">Total price</div><div class="price" id="fbtTotal" style="font-size:26px"></div><button class="btn btn-primary mt-16" id="fbtAdd">Add selected to cart</button></div></div>`;
    draw(); $("#fbt").addEventListener("change", draw);
    $("#fbtAdd").addEventListener("click", () => { const v = curVar(); if(p.type==="variable" && (!v || v.stock<=0)){ toast("Choose an available option first","x"); return; }
      cart.add(itemFrom(p, v, 1), false); $$("#fbt input:checked").forEach(i => cart.add(itemFrom(getP(i.value), null, 1), false)); openMini(); });
  } else $("#fbtWrap").remove();

  /* related */
  const rel = P.filter(x => x.sku!==p.sku && !x.virtual && (x.cat===p.cat || (p.up||[]).includes(x.sku))).concat(P.filter(x=>x.sku!==p.sku && !x.virtual && x.cat!==p.cat)).slice(0,4);
  $("#relatedGrid").innerHTML = rel.map(card).join("");

  /* sticky add to cart on mobile */
  const sb = $(".sticky-buy"); window.addEventListener("scroll", () => sb.classList.toggle("show", scrollY > 700));
};

/* ---------- Cart page ---------- */
pages.cart = () => {
  const items = cart.items(), wrap = $("#cartWrap");
  if(!items.length){ wrap.innerHTML = `<div class="panel empty-state"><div class="ic">${I(ICON.bag,32)}</div><h2 class="h-md">Your cart is currently empty</h2><p class="mt-8">Browse our bestsellers and find something you'll love.</p><a href="shop.html" class="btn btn-primary mt-24">Return to shop</a></div>`; $("#crossGrid").closest("section").style.display="none"; return; }
  const t = cart.totals();
  const ships = cart.needsShipping();
  wrap.innerHTML = `<div class="cart-layout"><div>
    ${shipBar(t.sub)}
    <div class="panel mt-16" style="padding:12px 18px"><table class="cart-table"><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead><tbody>
    ${items.map(i=>`<tr><td><div class="cart-prod"><a href="product.html?sku=${i.sku}" class="thumb">${pArt(getP(i.sku),0,i.colour)}</a><div><h4><a href="product.html?sku=${i.sku}">${esc(i.name)}</a></h4><div class="meta">${[i.variant,...(i.addons||[])].filter(Boolean).join(" · ")}${i.virtual?" · No shipping needed":""}</div></div></div></td>
      <td>${fmt(i.price)}${i.mrp>i.price?`<div class="mrp">${fmt(i.mrp)}</div>`:""}</td><td>${getP(i.sku).sold_individually?"1":qtyBox(i.key,i.qty,"cart")}</td><td><b>${fmt(i.price*i.qty)}</b></td>
      <td><button class="remove-x" data-remove="${i.key}" aria-label="Remove">${I(ICON.x,18)}</button></td></tr>`).join("")}
    </tbody></table></div>
    <div style="display:flex;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap"><a href="shop.html" class="btn btn-ghost btn-sm">← Continue shopping</a><button class="btn btn-ghost btn-sm" id="clearCart">Clear cart</button></div>
  </div>
  <aside class="summary panel"><h3>Cart totals</h3>
    <form class="coupon" id="couponForm"><input class="input" placeholder="Coupon code" value="${t.code||""}"><button class="btn btn-ghost">Apply</button></form>
    <div class="small muted" style="margin:-6px 0 10px">Try <b>VOLT10</b>, <b>WELCOME200</b> or <b>FREESHIP</b></div>
    <div id="couponMsg"></div>
    <div class="sum-row"><span>MRP total</span><b>${fmt(t.mrp)}</b></div>
    <div class="sum-row disc"><span>Discount on MRP</span><b>−${fmt(t.save)}</b></div>
    <div class="sum-row"><span>Subtotal</span><b>${fmt(t.sub)}</b></div>
    ${t.code?`<div class="sum-row disc"><span>Coupon (${t.code}) <a href="#" id="rmCoupon" class="link small">Remove</a></span><b>${t.disc?"−"+fmt(t.disc):"Free shipping"}</b></div>`:""}
    ${ships?`<div class="sum-row"><span>Shipping</span><b>${t.ship?fmt(t.ship):"Free"}</b></div>${items.some(i=>i.bulky)?`<div class="small muted">Includes ₹149 bulky item handling</div>`:""}`:`<div class="sum-row"><span>Shipping</span><b>Not required</b></div>`}
    <div class="sum-row total"><span>Total</span><span>${fmt(t.total)}</span></div>
    <div class="small muted" style="text-align:right">Includes ${fmt(t.gst)} GST</div>
    <a href="checkout.html" class="btn btn-primary btn-block mt-16">Proceed to checkout →</a>
    <div class="small muted center mt-16">${I(ICON.shield,14,'style="display:inline;vertical-align:-2px"')} 100% secure payments</div>
  </aside></div>`;
  $("#couponForm").addEventListener("submit", e => { e.preventDefault(); const code = $("input", e.target).value.trim().toUpperCase(); const cp = COUPONS[code];
    if(!cp){ $("#couponMsg").innerHTML = `<div class="notice err">Coupon "${esc(code)}" does not exist.</div>`; return; }
    if(t.sub < cp.min){ $("#couponMsg").innerHTML = `<div class="notice err">Minimum spend for ${code} is ${fmt(cp.min)}.</div>`; return; }
    store.set("vk_coupon", code); toast(`Coupon ${code} applied`,"tag"); pages.cart(); });
  $("#rmCoupon")?.addEventListener("click", e => { e.preventDefault(); store.set("vk_coupon", null); pages.cart(); });
  $("#clearCart").addEventListener("click", () => { cart.clear(); pages.cart(); });
  const inCart = items.map(i=>i.sku);
  const cross = [...new Set(items.flatMap(i => getP(i.sku).cross || []))].filter(s=>!inCart.includes(s)).map(getP);
  const fill = P.filter(p => !inCart.includes(p.sku) && !cross.includes(p) && !p.virtual);
  $("#crossGrid").innerHTML = cross.concat(fill).slice(0,4).map(card).join("");
};

/* ---------- Checkout ---------- */
pages.checkout = (rerender) => {
  const items = cart.items(), wrap = $("#checkoutWrap");
  if(!items.length){ wrap.innerHTML = `<div class="panel empty-state"><div class="ic">${I(ICON.bag,32)}</div><h2 class="h-md">Your cart is empty</h2><p class="mt-8">Add products to your cart before checking out.</p><a href="shop.html" class="btn btn-primary mt-24">Return to shop</a></div>`; return; }
  const me = auth.me(); const b = (me && me.billing) || {};
  const ships = cart.needsShipping();
  const virtualOnly = !ships;
  const saved = store.get("vk_checkout", {});
  const v = k => esc(saved[k] || b[k] || (k==="email" && me ? me.email : "") || (k==="first" && me ? me.name.split(" ")[0] : "") || "");
  const states = ["Gujarat","Maharashtra","Rajasthan","Delhi","Karnataka","Tamil Nadu","Telangana","Uttar Pradesh","West Bengal","Madhya Pradesh"];
  if(!rerender || !$("#coForm")){
    wrap.innerHTML = `<form id="coForm" class="cart-layout" novalidate><div>
      ${me?`<div class="notice info">${I(ICON.user,16)} Logged in as <b>${esc(me.email)}</b></div>`:`<div class="notice info">${I(ICON.user,16)} Returning customer? <a href="my-account.html?redirect=checkout" class="link">Click here to login</a></div>`}
      <div class="panel"><h3>Contact & billing details</h3>
        <div class="row-2"><div class="field"><label>First name <span class="req">*</span></label><input class="input" name="first" value="${v("first")}" required></div><div class="field"><label>Last name <span class="req">*</span></label><input class="input" name="last" value="${v("last")}" required></div></div>
        <div class="row-2"><div class="field"><label>Email address <span class="req">*</span></label><input class="input" type="email" name="email" value="${v("email")}" required></div><div class="field"><label>Phone <span class="req">*</span></label><input class="input" name="phone" value="${v("phone")}" placeholder="10-digit mobile" required></div></div>
        ${virtualOnly?"":`<div class="field"><label>Street address <span class="req">*</span></label><input class="input" name="address" value="${v("address")}" placeholder="House number and street name" required></div>
        <div class="row-2"><div class="field"><label>Town / City <span class="req">*</span></label><input class="input" name="city" value="${v("city")}" required></div><div class="field"><label>State <span class="req">*</span></label><select class="input" name="state" required><option value="">Select a state</option>${states.map(s=>`<option ${(saved.state||b.state)===s?"selected":""}>${s}</option>`).join("")}</select></div></div>
        <div class="row-2"><div class="field"><label>PIN code <span class="req">*</span></label><input class="input" name="pin" value="${v("pin") || esc(store.get("vk_pin",""))}" maxlength="6" required></div><div class="field"><label>Company name (optional)</label><input class="input" name="company" value="${v("company")}"></div></div>`}
        <div class="field"><label>GSTIN (optional, for business invoice)</label><input class="input" name="gstin" value="${v("gstin")}" placeholder="24ABCDE1234F1Z5" maxlength="15"></div>
        ${virtualOnly?"":`<label class="check mt-8"><input type="checkbox" id="shipDiff"> Ship to a different address?</label>
        <div id="shipFields" style="display:none" class="mt-16"><div class="row-2"><div class="field"><label>Recipient name</label><input class="input" name="s_name"></div><div class="field"><label>PIN code</label><input class="input" name="s_pin" maxlength="6"></div></div><div class="field"><label>Address</label><input class="input" name="s_address"></div></div>`}
        ${me?"":`<label class="check mt-16"><input type="checkbox" name="create" id="createAcc"> Create an account?</label><div id="accPw" style="display:none" class="field mt-16"><label>Create account password <span class="req">*</span></label><input class="input" type="password" name="pw" minlength="6"></div>`}
        <div class="field mt-16"><label>Order notes (optional)</label><textarea class="input" name="notes" placeholder="Notes about your order, e.g. special notes for delivery.">${v("notes")}</textarea></div>
      </div>
      ${ships?`<div class="panel mt-16"><h3>Shipping method</h3><div id="shipMethods"></div></div>`:""}
      <div class="panel mt-16"><h3>Payment</h3><div id="payMethods"></div></div>
    </div>
    <aside class="summary panel"><h3>Your order</h3><div id="coReview"></div>
      <label class="check mt-16 small"><input type="checkbox" name="terms" required><span>I have read and agree to the website <a href="policies.html#terms" class="link" target="_blank">terms and conditions</a> <span style="color:var(--danger)">*</span></span></label>
      <div id="coErr" class="mt-16"></div>
      <button class="btn btn-primary btn-block mt-16" id="placeOrder">${I(ICON.shield,18)} Place order</button>
      <p class="small muted center mt-16">Your personal data will be used to process your order, as described in our <a href="policies.html#privacy" class="link">privacy policy</a>.</p>
    </aside></form>`;
    const f = $("#coForm");
    $("#shipDiff")?.addEventListener("change", e => $("#shipFields").style.display = e.target.checked ? "" : "none");
    $("#createAcc")?.addEventListener("change", e => $("#accPw").style.display = e.target.checked ? "" : "none");
    f.addEventListener("input", () => { const d = Object.fromEntries(new FormData(f)); delete d.pw; store.set("vk_checkout", d); });
    f.addEventListener("change", e => { if(e.target.name === "ship"){ store.set("vk_ship", e.target.value); drawSide(); } if(e.target.name === "pay") drawSide(); });
    f.addEventListener("submit", placeOrder);
  }
  function drawSide(){
    const method = store.get("vk_ship","standard"); const t = cart.totals(method);
    if(ships) $("#shipMethods").innerHTML = [
      ["standard","Standard delivery (3–5 days)", t.sub>=999 || t.code==="FREESHIP" ? "Free" : "₹49"],
      ["express","Express delivery (1–2 days)","₹99"],
      ["pickup","Store pickup – VoltKart Naranpura, Ahmedabad","Free"]].map(([k,l,pr])=>`<label class="radio-card"><input type="radio" name="ship" value="${k}" ${method===k?"checked":""}><div><b>${l}</b><span>${pr}${k!=="pickup"&&items.some(i=>i.bulky)?" + ₹149 bulky handling":""}</span></div></label>`).join("");
    const pay = $("input[name=pay]:checked")?.value || "razorpay";
    const codOK = t.total <= 10000 && !items.some(i=>i.virtual);
    $("#payMethods").innerHTML = [
      ["razorpay","Razorpay – Cards, UPI, NetBanking, Wallets","Pay securely. EMI available on cards (test mode)."],
      ["upi","UPI (GPay, PhonePe, Paytm)","Extra 5% cashback on prepaid orders."],
      ["cod","Cash on Delivery", codOK ? "Pay with cash or UPI when your order arrives." : "Not available for orders above ₹10,000 or digital products."]]
      .map(([k,l,d])=>`<label class="radio-card" ${k==="cod"&&!codOK?'style="opacity:.5;pointer-events:none"':""}><input type="radio" name="pay" value="${k}" ${pay===k&&!(k==="cod"&&!codOK)?"checked":""} ${k==="cod"&&!codOK?"disabled":""}><div><b>${l}</b><span>${d}</span></div></label>`).join("");
    if(!$("input[name=pay]:checked")) $("input[name=pay]").checked = true;
    $("#coReview").innerHTML = items.map(i=>`<div class="review-item"><span class="thumb">${pArt(getP(i.sku),0,i.colour)}<span class="q">×${i.qty}</span></span><div><b>${esc(i.name)}</b><div class="small muted">${[i.variant,...(i.addons||[])].filter(Boolean).join(" · ")}</div></div><span class="p">${fmt(i.price*i.qty)}</span></div>`).join("") + `
      <div class="mt-16"><div class="sum-row"><span>Subtotal</span><b>${fmt(t.sub)}</b></div>
      ${t.code?`<div class="sum-row disc"><span>Coupon: ${t.code}</span><b>${t.disc?"−"+fmt(t.disc):"Free shipping"}</b></div>`:""}
      ${ships?`<div class="sum-row"><span>Shipping</span><b>${t.ship?fmt(t.ship):"Free"}</b></div>`:""}
      <div class="sum-row total"><span>Total</span><span>${fmt(t.total)}</span></div><div class="small muted" style="text-align:right">Includes ${fmt(t.gst)} GST</div></div>`;
  }
  function placeOrder(e){
    e.preventDefault(); const f = e.target; const err = []; $$(".input.err", f).forEach(x=>x.classList.remove("err"));
    $$("[required]", f).forEach(x => { if(x.type==="checkbox" ? !x.checked : !x.value.trim()){ x.classList.add("err"); if(x.name!=="terms") err.push((x.closest(".field")?.querySelector("label")?.textContent || x.name).replace("*","").trim() + " is required"); } });
    const d = Object.fromEntries(new FormData(f));
    if(d.email && !/^\S+@\S+\.\S+$/.test(d.email)){ err.push("Enter a valid email address"); f.email.classList.add("err"); }
    if(d.phone && !/^[6-9]\d{9}$/.test(d.phone.replace(/\D/g,"").slice(-10))){ err.push("Enter a valid 10-digit mobile number"); f.phone.classList.add("err"); }
    if(d.pin && !/^[1-9]\d{5}$/.test(d.pin)){ err.push("Enter a valid 6-digit PIN code"); f.pin.classList.add("err"); }
    if(d.create && (!d.pw || d.pw.length < 6)){ err.push("Account password must be at least 6 characters"); }
    if(!f.terms.checked) err.push("Please accept the terms and conditions");
    if(err.length){ $("#coErr").innerHTML = `<div class="notice err" style="display:block">${err.map(x=>"• "+esc(x)).join("<br>")}</div>`; $("#coErr").scrollIntoView({behavior:"smooth",block:"center"}); return; }
    let user = auth.me();
    if(d.create && !user){ user = auth.register(d.first+" "+d.last, d.email, d.pw); if(!user){ $("#coErr").innerHTML = `<div class="notice err">An account is already registered with this email. Please log in.</div>`; return; } }
    const btn = $("#placeOrder"); btn.disabled = true; btn.innerHTML = "Processing payment…";
    setTimeout(() => {
      const t = cart.totals(); const n = 1025 + orders.all().length;
      const pay = {razorpay:"Razorpay (Card/UPI/NetBanking)", upi:"UPI", cod:"Cash on Delivery"}[d.pay];
      const order = { id:"VK"+n, key:Math.random().toString(36).slice(2,10), email:d.email.toLowerCase(), date:Date.now(), status: d.pay==="cod" ? "processing" : (items.every(i=>i.virtual) ? "completed" : "processing"), step:1,
        items: cart.items(), totals:t, payment:pay, shipping: ships ? {standard:"Standard delivery", express:"Express delivery", pickup:"Store pickup – Naranpura"}[t.method] : "No shipping (digital/virtual)",
        billing:{first:d.first, last:d.last, phone:d.phone, address:d.address||"", city:d.city||"", state:d.state||"", pin:d.pin||"", gstin:d.gstin||"", company:d.company||""}, notes:d.notes||"" };
      orders.add(order);
      if(user){ user.billing = order.billing; auth.update(user); }
      cart.clear(); store.set("vk_checkout", {});
      location.href = `order-received.html?order=${order.id}&key=${order.key}`;
    }, 1100);
  }
  drawSide();
};

/* ---------- Order received ---------- */
pages.thankyou = () => {
  const o = orders.get(qs("order")); const w = $("#tyWrap");
  if(!o || o.key !== qs("key")){ w.innerHTML = `<div class="panel empty-state"><h2 class="h-md">Order not found</h2><p class="mt-8">Place an order from the checkout to see this page.</p><a href="shop.html" class="btn btn-primary mt-24">Go to shop</a></div>`; return; }
  const dl = o.items.filter(i=>i.downloadable);
  w.innerHTML = `<div class="center"><div class="success-ic">${I(ICON.check,40)}</div><span class="eyebrow">Order confirmed</span><h1 class="h-lg mt-8">Thank you, ${esc(o.billing.first)}! Your order has been received.</h1><p class="muted mt-8">A confirmation email with your GST invoice has been sent to <b>${esc(o.email)}</b>.</p></div>
    <div class="order-meta"><div><span>Order number</span><b>${o.id}</b></div><div><span>Date</span><b>${new Date(o.date).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</b></div><div><span>Total</span><b>${fmt(o.totals.total)}</b></div><div><span>Payment method</span><b>${o.payment}</b></div></div>
    ${dl.length?`<div class="panel mb"><h3>Downloads</h3>${dl.map(i=>`<div class="review-item"><span class="thumb">${pArt(getP(i.sku))}</span><div><b>${esc(i.name)}</b><div class="small muted">Downloads remaining: 5 · Expires in 365 days · Licence key: VK-${o.key.toUpperCase()}</div></div><a class="btn btn-ghost btn-sm p" href="#" onclick="return false">${I(ICON.download,16)} Download</a></div>`).join("")}</div>`:""}
    <div class="cart-layout mt-24"><div class="panel"><h3>Order details</h3><table class="table"><thead><tr><th>Product</th><th style="text-align:right">Total</th></tr></thead><tbody>
      ${o.items.map(i=>`<tr><td>${esc(i.name)} <b>× ${i.qty}</b><div class="small muted">${[i.variant,...(i.addons||[])].filter(Boolean).join(" · ")}</div></td><td style="text-align:right">${fmt(i.price*i.qty)}</td></tr>`).join("")}
      <tr><td>Subtotal</td><td style="text-align:right">${fmt(o.totals.sub)}</td></tr>${o.totals.disc?`<tr><td>Discount (${o.totals.code})</td><td style="text-align:right">−${fmt(o.totals.disc)}</td></tr>`:""}
      <tr><td>Shipping: ${o.shipping}</td><td style="text-align:right">${o.totals.ship?fmt(o.totals.ship):"Free"}</td></tr><tr><td><b>Total</b> <span class="small muted">(incl. ${fmt(o.totals.gst)} GST)</span></td><td style="text-align:right"><b>${fmt(o.totals.total)}</b></td></tr></tbody></table>
      ${o.notes?`<p class="small muted mt-16"><b>Note:</b> ${esc(o.notes)}</p>`:""}</div>
      <div class="panel"><h3>Billing address</h3><p class="muted">${esc(o.billing.first+" "+o.billing.last)}<br>${esc(o.billing.address)}<br>${esc(o.billing.city)} ${esc(o.billing.state)} ${esc(o.billing.pin)}<br>${esc(o.billing.phone)}<br>${esc(o.email)}${o.billing.gstin?"<br>GSTIN: "+esc(o.billing.gstin):""}</p>
      <div class="mt-24" style="display:grid;gap:10px"><a href="track-order.html?order=${o.id}&email=${encodeURIComponent(o.email)}" class="btn btn-primary">${I(ICON.truck,18)} Track this order</a><a href="shop.html" class="btn btn-ghost">Continue shopping</a></div></div></div>`;
};

/* ---------- My account ---------- */
pages.account = () => {
  const w = $("#acctWrap"); const me = auth.me();
  if(!me){
    w.innerHTML = `<div class="auth-wrap"><div class="auth-side"><div><span class="eyebrow">VoltKart account</span><h2 class="h-lg mt-8">Sign in for faster checkout & order tracking</h2></div>
      <ul>${["Track orders and download GST invoices","Save addresses for one-click checkout","Access digital downloads and licence keys","Wishlist synced across visits","Early access to flash sales"].map(x=>`<li>${I(ICON.check,18,'style="color:var(--green)"')}${x}</li>`).join("")}</ul>
      <p class="small muted">Demo only: accounts are saved in this browser.</p></div>
      <div class="auth-form"><div class="tabs" id="authTabs"><button class="tab active" data-t="login">Login</button><button class="tab" data-t="register">Register</button></div>
        <form id="loginForm" class="mt-24"><div id="authMsg"></div><div class="field"><label>Email address <span class="req">*</span></label><input class="input" type="email" name="email" required autocomplete="email"></div>
          <div class="field"><label>Password <span class="req">*</span></label><input class="input" type="password" name="pw" required autocomplete="current-password"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px"><label class="check small"><input type="checkbox" checked><span>Remember me</span></label><a href="lost-password.html" class="link small">Lost your password?</a></div>
          <button class="btn btn-primary btn-block">Log in</button></form>
        <form id="regForm" class="mt-24" style="display:none"><div class="field"><label>Full name <span class="req">*</span></label><input class="input" name="name" required></div>
          <div class="field"><label>Email address <span class="req">*</span></label><input class="input" type="email" name="email" required></div>
          <div class="field"><label>Password <span class="req">*</span></label><input class="input" type="password" name="pw" minlength="6" required><span class="small muted">At least 6 characters.</span></div>
          <label class="check small" style="margin-bottom:18px"><input type="checkbox" required><span>I agree to the <a href="policies.html#privacy" class="link">privacy policy</a></span></label>
          <button class="btn btn-primary btn-block">Create account</button></form></div></div>`;
    $("#authTabs").addEventListener("click", e => { const b = e.target.closest(".tab"); if(!b) return; $$("#authTabs .tab").forEach(x=>x.classList.toggle("active", x===b)); $("#loginForm").style.display = b.dataset.t==="login"?"":"none"; $("#regForm").style.display = b.dataset.t==="register"?"":"none"; });
    if(location.hash === "#register") $('[data-t="register"]').click();
    const after = () => location.href = qs("redirect")==="checkout" ? "checkout.html" : "my-account.html";
    $("#loginForm").addEventListener("submit", e => { e.preventDefault(); const f = e.target; if(auth.login(f.email.value, f.pw.value)){ toast("Welcome back!"); setTimeout(after,500); } else $("#authMsg").innerHTML = `<div class="notice err">Unknown email address or incorrect password. <a href="#register" class="link" onclick="document.querySelector('[data-t=register]').click()">Register</a></div>`; });
    $("#regForm").addEventListener("submit", e => { e.preventDefault(); const f = e.target; if(f.pw.value.length < 6){ toast("Password must be at least 6 characters","x"); return; }
      if(auth.register(f.name.value.trim(), f.email.value.trim(), f.pw.value)){ toast("Account created!"); setTimeout(after,500); } else toast("An account already exists with this email","x"); });
    return;
  }
  const myOrders = () => orders.all().filter(o => o.email === me.email);
  const sections = {
    dashboard: () => `<h2 class="h-md">Hello, ${esc(me.name.split(" ")[0])} 👋</h2><p class="muted mt-8">From your account dashboard you can view your recent orders, manage your shipping and billing addresses, and edit your password and account details.</p>
      <div class="stat-cards"><div class="stat"><b>${myOrders().length}</b><span>Orders placed</span></div><div class="stat"><b>${wish.all().length}</b><span>Wishlist items</span></div><div class="stat"><b>${Math.floor(myOrders().reduce((a,o)=>a+o.totals.total,0)/100)}</b><span>VoltKart points</span></div></div>
      ${myOrders()[0]?`<h3 class="mt-24" style="font-size:16px">Latest order</h3>${orderTable(myOrders().slice(0,1))}`:`<div class="notice info mt-16">No order has been made yet. <a href="shop.html" class="link">Browse products</a></div>`}`,
    orders: () => `<h2 class="h-md">Orders</h2>${myOrders().length ? orderTable(myOrders()) : `<div class="notice info mt-16">No order has been made yet. <a href="shop.html" class="link">Browse products</a></div>`}`,
    downloads: () => { const dl = myOrders().flatMap(o => o.items.filter(i=>i.downloadable).map(i=>({...i, o}))); return `<h2 class="h-md">Downloads</h2>` + (dl.length ? `<table class="table mt-16"><thead><tr><th>Product</th><th>Order</th><th>Remaining</th><th>Expires</th><th></th></tr></thead><tbody>${dl.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.o.id}</td><td>5</td><td>${new Date(x.o.date+365*864e5).toLocaleDateString("en-IN")}</td><td><a href="#" onclick="return false" class="btn btn-ghost btn-sm">${I(ICON.download,15)} Download</a></td></tr>`).join("")}</tbody></table>` : `<div class="notice info mt-16">No downloads available yet. Try buying <a class="link" href="product.html?sku=VK-SW-TUNER">SoundTuner Pro</a>.</div>`); },
    addresses: () => { const b = me.billing || {}; return `<h2 class="h-md">Addresses</h2><p class="muted mt-8">The following addresses will be used on the checkout page by default.</p>
      <form id="addrForm" class="panel mt-16" style="background:var(--bg-2)"><h3>Billing address</h3><div class="row-2"><div class="field"><label>First name</label><input class="input" name="first" value="${esc(b.first||me.name.split(" ")[0])}"></div><div class="field"><label>Last name</label><input class="input" name="last" value="${esc(b.last||"")}"></div></div>
      <div class="field"><label>Street address</label><input class="input" name="address" value="${esc(b.address||"")}"></div><div class="row-2"><div class="field"><label>City</label><input class="input" name="city" value="${esc(b.city||"")}"></div><div class="field"><label>State</label><input class="input" name="state" value="${esc(b.state||"")}"></div></div>
      <div class="row-2"><div class="field"><label>PIN code</label><input class="input" name="pin" value="${esc(b.pin||"")}"></div><div class="field"><label>Phone</label><input class="input" name="phone" value="${esc(b.phone||"")}"></div></div><button class="btn btn-primary">Save address</button></form>`; },
    details: () => `<h2 class="h-md">Account details</h2><form id="detForm" class="mt-16"><div class="field"><label>Display name <span class="req">*</span></label><input class="input" name="name" value="${esc(me.name)}" required></div><div class="field"><label>Email address</label><input class="input" value="${esc(me.email)}" disabled></div>
      <h3 class="mt-24" style="font-size:16px">Password change</h3><div class="field"><label>Current password</label><input class="input" type="password" name="cur"></div><div class="row-2"><div class="field"><label>New password</label><input class="input" type="password" name="np"></div><div class="field"><label>Confirm new password</label><input class="input" type="password" name="np2"></div></div><button class="btn btn-primary">Save changes</button></form>`
  };
  function orderTable(list){ return `<div class="scroll-x"><table class="table mt-16"><thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th><th>Actions</th></tr></thead><tbody>${list.map(o=>`<tr><td><b>#${o.id}</b></td><td>${new Date(o.date).toLocaleDateString("en-IN")}</td><td><span class="status ${o.status}">${o.status[0].toUpperCase()+o.status.slice(1)}</span></td><td>${fmt(o.totals.total)} for ${o.items.reduce((a,i)=>a+i.qty,0)} item(s)</td><td style="display:flex;gap:6px"><a class="btn btn-ghost btn-sm" href="order-received.html?order=${o.id}&key=${o.key}">View</a><a class="btn btn-ghost btn-sm" href="track-order.html?order=${o.id}&email=${encodeURIComponent(o.email)}">Track</a></td></tr>`).join("")}</tbody></table></div>`; }
  const navItems = [["dashboard","Dashboard",ICON.grid],["orders","Orders",ICON.box],["downloads","Downloads",ICON.download],["addresses","Addresses",ICON.pin],["details","Account details",ICON.user]];
  w.innerHTML = `<div class="acct"><nav class="acct-nav"><div class="me"><span class="avatar">${esc(me.name[0]||"U")}</span><div><b>${esc(me.name)}</b><div class="small muted">${esc(me.email)}</div></div></div>
    ${navItems.map(([k,l,ic])=>`<button data-sec="${k}">${I(ic,17)} ${l}</button>`).join("")}<a href="wishlist.html"><button>${I(ICON.heart,17)} Wishlist</button></a><button id="logout">${I(ICON.logout,17)} Log out</button></nav>
    <div class="panel" id="acctBody"></div></div>`;
  const show = k => { if(!sections[k]) k = "dashboard"; $$(".acct-nav [data-sec]").forEach(b=>b.classList.toggle("active", b.dataset.sec===k)); const body = $("#acctBody"); body.innerHTML = sections[k](); body.style.animation="none"; void body.offsetWidth; body.style.animation="fadeUp .4s var(--ease)"; history.replaceState(null,"","#"+k);
    $("#addrForm")?.addEventListener("submit", e => { e.preventDefault(); me.billing = {...me.billing, ...Object.fromEntries(new FormData(e.target))}; auth.update(me); toast("Address changed successfully."); });
    $("#detForm")?.addEventListener("submit", e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); if(d.np){ if(d.cur !== me.pw){ toast("Current password is incorrect","x"); return; } if(d.np.length<6 || d.np!==d.np2){ toast("New passwords must match (min 6 characters)","x"); return; } me.pw = d.np; } me.name = d.name; auth.update(me); toast("Account details changed successfully."); }); };
  $(".acct-nav").addEventListener("click", e => { const b = e.target.closest("[data-sec]"); if(b) show(b.dataset.sec); });
  $("#logout").addEventListener("click", () => { auth.logout(); toast("You have been logged out"); setTimeout(()=>location.href="my-account.html", 400); });
  show(location.hash.slice(1));
};

/* ---------- Lost password ---------- */
pages.lostpw = () => {
  $("#lpForm").addEventListener("submit", e => { e.preventDefault(); const em = e.target.email.value.trim();
    if(!/^\S+@\S+\.\S+$/.test(em)){ $("#lpMsg").innerHTML = `<div class="notice err">Enter a valid email address.</div>`; return; }
    $("#lpMsg").innerHTML = `<div class="notice ok">${I(ICON.check,16)} Password reset email has been sent. Check your inbox (demo – no email is actually sent).</div>`; e.target.reset(); });
};

/* ---------- Wishlist ---------- */
pages.wishlist = () => {
  const list = wish.all().map(getP).filter(Boolean); const g = $("#wishGrid");
  $("#wishCountTxt").textContent = `${list.length} item${list.length===1?"":"s"}`;
  g.innerHTML = list.length ? list.map(card).join("") : `<div class="panel empty-state" style="grid-column:1/-1"><div class="ic">${I(ICON.heart,30)}</div><b>Your wishlist is empty</b><p class="small mt-8">Tap the heart on any product to save it here.</p><a href="shop.html" class="btn btn-primary btn-sm mt-16">Explore products</a></div>`;
  g.classList.add("in");
  $("#wishAll").style.display = list.some(p=>p.type==="simple"&&inStock(p)) ? "" : "none";
  $("#wishAll").onclick = () => { list.filter(p=>p.type==="simple"&&inStock(p)&&!p.virtual).forEach(p => cart.add(itemFrom(p,null,1), false)); openMini(); };
};

/* ---------- Compare ---------- */
pages.compare = () => {
  const list = cmp.all().map(getP).filter(Boolean); const w = $("#compareWrap");
  if(!list.length){ w.innerHTML = `<div class="panel empty-state"><div class="ic">${I(ICON.compare,30)}</div><b>No products to compare</b><p class="small mt-8">Use the compare icon on product cards to add up to 4 products.</p><a href="shop.html" class="btn btn-primary btn-sm mt-16">Go to shop</a></div>`; return; }
  const keys = [...new Set(list.flatMap(p => Object.keys(p.specs)))];
  const row = (label, fn, diffCheck=true) => { const vals = list.map(fn); const diff = diffCheck && new Set(vals.map(String)).size > 1; return `<tr class="${diff?"diff":""}"><th>${label}</th>${vals.map(v=>`<td>${v}</td>`).join("")}</tr>`; };
  w.innerHTML = `<label class="check mb" style="margin-bottom:14px"><input type="checkbox" id="onlyDiff"> Highlight only differences</label><div class="panel scroll-x" style="padding:0"><table class="compare-table"><tbody>
    <tr><th></th>${list.map(p=>`<td style="min-width:200px"><div style="border-radius:14px;overflow:hidden;aspect-ratio:1;max-width:180px">${pArt(p)}</div><a href="product.html?sku=${p.sku}" class="card-title mt-8" style="display:block">${esc(p.name)}</a><button class="link small mt-8" data-compare="${p.sku}">Remove</button></td>`).join("")}</tr>
    ${row("Price", p=>`<b>${fmt(p.price)}</b> <span class="mrp">${fmt(p.mrp)}</span>`)}${row("Rating", p=>`★ ${p.rating} (${p.reviews})`)}${row("Brand", p=>p.brand)}${row("Category", p=>getCat(p.cat).name)}
    ${row("Availability", p=>inStock(p)?'<span style="color:var(--green)">In stock</span>':'<span style="color:var(--danger)">Out of stock</span>')}
    ${p0(list)}
    ${keys.map(k=>row(k, p=>p.specs[k]||"—")).join("")}
    <tr><th></th>${list.map(p=>`<td><button class="btn btn-primary btn-sm" data-add="${p.sku}">${btnLabel(p)}</button></td>`).join("")}</tr></tbody></table></div>`;
  function p0(l){ return row("Options", p => p.options ? Object.entries(p.options).map(([k,v])=>k+": "+v.join(", ")).join("<br>") : "—"); }
  $("#onlyDiff").addEventListener("change", e => $$(".compare-table tr").forEach((tr,i) => { if(i===0 || tr.querySelector(".btn")) return; tr.style.display = e.target.checked && !tr.classList.contains("diff") ? "none" : ""; }));
};

/* ---------- Track order ---------- */
pages.track = () => {
  const f = $("#trackForm"); if(qs("order")){ f.order.value = qs("order"); f.email.value = qs("email")||""; }
  const steps = ["Order placed","Confirmed","Packed","Shipped","Delivered"];
  const run = () => {
    const id = f.order.value.trim().toUpperCase().replace("#",""), em = f.email.value.trim().toLowerCase();
    const o = id===DEMO_ORDER.id && em===DEMO_ORDER.email ? DEMO_ORDER : orders.all().find(x => x.id===id && x.email===em);
    if(!o){ $("#trackResult").innerHTML = `<div class="notice err mt-24">Sorry, the order could not be found. Please check your order ID and billing email.</div>`; return; }
    const step = Math.max(o.step||1, Math.min(4, 1 + Math.floor((Date.now()-o.date)/864e5)));
    $("#trackResult").innerHTML = `<div class="panel mt-24 reveal in"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px"><div><span class="small muted">Order</span><h3 style="margin:0">#${o.id}</h3></div><div><span class="small muted">Placed on</span><b style="display:block">${new Date(o.date).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</b></div><div><span class="small muted">Total</span><b style="display:block">${fmt(o.totals.total)}</b></div><div><span class="small muted">Courier</span><b style="display:block">${o.courier||"Blue Dart"} · ${o.awb||"BD"+o.id.slice(2)+"4471"}</b></div></div>
      <div class="timeline">${steps.map((s,i)=>`<div class="tl ${i<=step?"done":""}"><div class="n">${i<=step?I(ICON.check,16):i+1}</div>${s}</div>`).join("")}</div>
      <div class="mt-24">${o.items.map(i=>`<div class="review-item"><span class="thumb">${pArt(getP(i.sku),0,i.colour)}</span><div><b>${esc(i.name)}</b><div class="small muted">${i.variant||""} × ${i.qty}</div></div><span class="p">${fmt(i.price*i.qty)}</span></div>`).join("")}</div></div>`;
  };
  f.addEventListener("submit", e => { e.preventDefault(); run(); });
  if(qs("order")) run();
};

/* ---------- Contact ---------- */
pages.contact = () => {
  $("#contactForm").addEventListener("submit", e => { e.preventDefault(); const f = e.target; let ok = true;
    $$("[required]", f).forEach(x => { const bad = !x.value.trim() || (x.type==="email" && !/^\S+@\S+\.\S+$/.test(x.value)); x.classList.toggle("err", bad); if(bad) ok = false; });
    if(!ok){ $("#contactMsg").innerHTML = `<div class="notice err">Please fill in the required fields correctly.</div>`; return; }
    $("#contactMsg").innerHTML = `<div class="notice ok">${I(ICON.check,16)} Thanks ${esc(f.name.value.split(" ")[0])}! Your message has been sent. Ticket #VK-${Math.floor(Math.random()*90000+10000)} – we reply within 24 hours.</div>`; f.reset(); });
};

/* ---------- About ---------- */
pages.about = () => {
  $("#aboutArt") && ($("#aboutArt").innerHTML = art("headphones",[47,91,234],"Black",1));
  const io = new IntersectionObserver(en => en.forEach(x => { if(!x.isIntersecting) return; const el = x.target, end = +el.dataset.to, suf = el.dataset.suf||""; let s = null;
    const step = t => { if(!s) s = t; const p = Math.min(1,(t-s)/1400); el.textContent = Math.floor(end*(1-Math.pow(1-p,3))).toLocaleString("en-IN") + suf; if(p<1) requestAnimationFrame(step); }; requestAnimationFrame(step); io.unobserve(el); }), {threshold:.5});
  $$("[data-to]").forEach(e => io.observe(e));
};

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  counts(); renderMini(); initSearch();
  $$(".js-mega-art").forEach(el => el.innerHTML = art(el.dataset.icon, [47,91,234], "Black"));
  const page = document.body.dataset.page; if(pages[page]) pages[page]();
  initReveal();
  const yr = $("#yr"); if(yr) yr.textContent = new Date().getFullYear();
});
window.addEventListener("storage", () => { counts(); renderMini(); });
})();
