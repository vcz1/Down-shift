// Downshift storefront. Edit config.js for Supabase, WhatsApp and Google Form.
const cfg = window.DOWNSHIFT_CONFIG || {};
const dbReady = cfg.SUPABASE_URL?.startsWith("https://") && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.startsWith("PASTE_");
const db = dbReady ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
const $ = s => document.querySelector(s);
let products = [], cart = JSON.parse(localStorage.getItem("downshift-cart") || "[]"), lang = localStorage.getItem("downshift-lang") || "en";
const words = {
 en:{shop:"Shop",about:"About",contact:"Contact",cart:"Cart",eyebrow:"THE RIGHT PART. THE RIGHT FIT.",heroTitle:"Find the part.<br><em>Feel the difference.</em>",heroText:"Quality automotive parts, from brand-new components to carefully selected imported parts.",explore:"Explore parts",catalog:"THE CATALOG",shopParts:"Shop parts",catalogText:"Browse our selection and find what your car needs.",search:"Search parts...",allConditions:"All conditions",new:"New",imported:"Imported / Used",newest:"Newest",priceLow:"Price: low to high",priceHigh:"Price: high to low",aboutUs:"ABOUT DOWNSHIFT",aboutTitle:"Parts that keep<br>you moving.",aboutText:"A curated destination for automotive parts. We offer new and carefully selected imported components, with clear details and direct communication before every order.",needHelp:"NEED HELP?",contactTitle:"Let’s find your<br>right part.",contactText:"Not sure about fitment? Send us your question and car details.",contactForm:"Open contact form",rights:"ALL RIGHTS RESERVED.",backTop:"Back to top ↑",yourSelection:"YOUR SELECTION",yourCart:"Your cart",estimatedTotal:"Estimated total",whatsappNote:"Your order will be prepared in WhatsApp for confirmation.",completeOrder:"Complete order on WhatsApp",add:"Add to cart",details:"View details",out:"Out of stock",available:"Available",empty:"No products found. Check back soon.",emptyCart:"Your cart is empty.",conditionNew:"New",conditionImported:"Imported / Used",compatibility:"Compatibility",description:"Description",remove:"Remove",added:"Added to cart"},
 ar:{shop:"المتجر",about:"عن Downshift",contact:"تواصل معنا",cart:"السلة",eyebrow:"القطعة الصح. والاختيار الصح.",heroTitle:"دَوّر على قطعتك.<br><em>واختار الأفضل.</em>",heroText:"قطع غيار سيارات متنوعة، من القطع الجديدة إلى قطع الاستيراد المختارة بعناية.",explore:"تصفح القطع",catalog:"كتالوج المنتجات",shopParts:"تسوق قطع الغيار",catalogText:"اكتشف منتجاتنا واعثر على القطعة المناسبة لسيارتك.",search:"ابحث عن قطعة...",allConditions:"كل الحالات",new:"جديد",imported:"استيراد / مستعمل",newest:"الأحدث",priceLow:"السعر: من الأقل للأعلى",priceHigh:"السعر: من الأعلى للأقل",aboutUs:"عن DOWNSHIFT",aboutTitle:"قطع غيار تخليك<br>على الطريق.",aboutText:"وجهتك لقطع غيار السيارات. نوفر قطعًا جديدة وقطع استيراد مختارة بعناية، مع تفاصيل واضحة وتواصل مباشر قبل كل طلب.",needHelp:"محتاج مساعدة؟",contactTitle:"نساعدك تلاقي<br>القطعة المناسبة.",contactText:"مش متأكد من توافق القطعة؟ ابعت لنا سؤالك وبيانات عربيتك.",contactForm:"افتح نموذج التواصل",rights:"جميع الحقوق محفوظة.",backTop:"للأعلى ↑",yourSelection:"اختياراتك",yourCart:"سلة المشتريات",estimatedTotal:"الإجمالي التقديري",whatsappNote:"سيتم تجهيز طلبك على واتساب لتأكيد التفاصيل.",completeOrder:"إكمال الطلب عبر واتساب",add:"أضف إلى السلة",details:"عرض التفاصيل",out:"غير متوفر",available:"متوفر",empty:"لا توجد منتجات حاليًا. تفقد المتجر قريبًا.",emptyCart:"السلة فارغة.",conditionNew:"جديد",conditionImported:"استيراد / مستعمل",compatibility:"التوافق",description:"الوصف",remove:"حذف",added:"تمت الإضافة للسلة"}
};
function t(k){return words[lang][k]||k}
function money(n){return Number(n||0).toLocaleString(lang==="ar"?"ar-EG":"en-EG")+" EGP"}
function safe(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function productName(p){return lang==="ar" && p.name_ar ? p.name_ar : p.name}
function image(p){return p.image_url || ""}
function applyLang(){
 document.documentElement.lang=lang; document.documentElement.dir=lang==="ar"?"rtl":"ltr"; $("#langBtn").textContent=lang==="ar"?"EN":"عربي";
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(words[lang][k])el.innerHTML=words[lang][k]});
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));
 renderProducts(); renderCart();
}
$("#langBtn").addEventListener("click",()=>{lang=lang==="en"?"ar":"en";localStorage.setItem("downshift-lang",lang);applyLang()});
$("#formLink").href=cfg.GOOGLE_FORM_URL?.startsWith("http")?cfg.GOOGLE_FORM_URL:"#";
async function loadProducts(){
 if(!db){products=demoProducts;renderProducts();return}
 const {data,error}=await db.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false});
 if(error){console.error(error);products=demoProducts;$("#productGrid").insertAdjacentHTML("afterbegin",'<p class="setup-hint">Connect Supabase and run setup.sql to load your live catalog.</p>')}else products=data||[];
 renderProducts();
}
const demoProducts=[
{id:"demo1",name:"Performance Air Filter",description:"High-flow replacement air filter. Confirm fitment before ordering.",price:850,stock:5,condition:"new",category:"Engine",compatibility:"Check your vehicle model",image_url:"",is_active:true},
{id:"demo2",name:"OEM Headlight Assembly",description:"Carefully selected imported part in excellent condition.",price:1800,stock:2,condition:"imported",category:"Lighting",compatibility:"Vehicle fitment on request",image_url:"",is_active:true},
{id:"demo3",name:"Front Brake Disc",description:"New replacement brake disc. Sold individually.",price:1250,stock:8,condition:"new",category:"Brakes",compatibility:"Check dimensions and model",image_url:"",is_active:true}
];
function renderProducts(){
 const q=($("#searchInput")?.value||"").toLowerCase(), condition=$("#conditionFilter")?.value||"all", sort=$("#sortFilter")?.value||"newest";
 let list=products.filter(p=>(condition==="all"||p.condition===condition)&&[p.name,p.description,p.category,p.compatibility].join(" ").toLowerCase().includes(q));
 if(sort==="price-low")list.sort((a,b)=>a.price-b.price);if(sort==="price-high")list.sort((a,b)=>b.price-a.price);
 $("#productGrid").innerHTML=list.length?list.map(p=>`<article class="product-card"><button class="product-image" data-detail="${p.id}">${image(p)?`<img src="${safe(image(p))}" alt="${safe(p.name)}">`:`<span class="image-placeholder">D/S<small>${safe(p.category||"AUTO PARTS")}</small></span>`}<span class="condition-tag">${p.condition==="new"?t("conditionNew"):t("conditionImported")}</span></button><div class="product-info"><div><p class="product-category">${safe(p.category||"AUTOMOTIVE")}</p><h3>${safe(productName(p))}</h3></div><div class="product-bottom"><strong>${money(p.price)}</strong><button class="add-btn" data-add="${p.id}" ${p.stock<=0?"disabled":""}>${p.stock<=0?t("out"):"+"}</button></div></div></article>`).join(""):`<div class="empty-state">${t("empty")}</div>`;
}
$("#productGrid").addEventListener("click",e=>{const add=e.target.closest("[data-add]");const detail=e.target.closest("[data-detail]");if(add)addToCart(add.dataset.add);if(detail)showDetail(detail.dataset.detail)});
["searchInput","conditionFilter","sortFilter"].forEach(id=>$("#"+id).addEventListener(id==="searchInput"?"input":"change",renderProducts));
function addToCart(id){const p=products.find(x=>String(x.id)===String(id));if(!p||p.stock<1)return;const item=cart.find(x=>String(x.id)===String(id));if(item){if(item.qty>=p.stock)return;item.qty++}else cart.push({id:p.id,qty:1});saveCart();renderCart()}
function saveCart(){localStorage.setItem("downshift-cart",JSON.stringify(cart))}
function renderCart(){
 $("#cartCount").textContent=cart.reduce((n,x)=>n+x.qty,0);
 const lines=cart.map(x=>({...x,p:products.find(p=>String(p.id)===String(x.id))||demoProducts.find(p=>p.id===x.id)})).filter(x=>x.p);
 $("#cartItems").innerHTML=lines.length?lines.map(x=>`<div class="cart-line"><div class="cart-thumb">${x.p.image_url?`<img src="${safe(x.p.image_url)}">`:"D/S"}</div><div class="cart-line-info"><strong>${safe(productName(x.p))}</strong><small>${money(x.p.price)}</small><div class="qty"><button data-qty="${x.id}" data-delta="-1">−</button><span>${x.qty}</span><button data-qty="${x.id}" data-delta="1">+</button><button class="remove-btn" data-remove="${x.id}">${t("remove")}</button></div></div><strong>${money(x.p.price*x.qty)}</strong></div>`).join(""):`<div class="empty-state">${t("emptyCart")}</div>`;
 $("#cartTotal").textContent=money(lines.reduce((n,x)=>n+x.p.price*x.qty,0));
}
$("#cartItems").addEventListener("click",e=>{const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");if(q){const x=cart.find(a=>String(a.id)===q.dataset.qty);const p=products.find(a=>String(a.id)===q.dataset.qty);x.qty+=Number(q.dataset.delta);if(x.qty<1)cart=cart.filter(a=>a!==x);else if(p&&x.qty>p.stock)x.qty=p.stock;saveCart();renderCart()}if(r){cart=cart.filter(a=>String(a.id)!==r.dataset.remove);saveCart();renderCart()}});
function openCart(){document.body.classList.add("cart-open")}function closeCart(){document.body.classList.remove("cart-open")}
$("#cartOpen").onclick=openCart;$("#cartClose").onclick=closeCart;$("#cartOverlay").onclick=closeCart;
$("#checkoutBtn").onclick=()=>{
 const lines=cart.map(x=>({...x,p:products.find(p=>String(p.id)===String(x.id))||demoProducts.find(p=>p.id===x.id)})).filter(x=>x.p);
 if(!lines.length)return;
 const total=lines.reduce((n,x)=>n+x.p.price*x.qty,0);
 const base=location.href.split("#")[0].split("?")[0];
 const items=lines.map(x=>`- ${productName(x.p)} | Qty: ${x.qty} | ${money(x.p.price*x.qty)}${x.p.condition==="imported"?" (Imported)":""}\n  Product: ${base}?product=${encodeURIComponent(x.p.id)}`).join("\n");
 const msg=`Hello Downshift, I'd like to place an order:\n\n${items}\n\nEstimated total: ${money(total)}\n\nStore link: ${base}\nPlease confirm availability and delivery details.`;
 const url=`https://wa.me/${cfg.WHATSAPP_NUMBER||"201501024944"}?text=${encodeURIComponent(msg)}`;
 window.open(url,"_blank","noopener");
};
function showDetail(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;$("#productDetail").innerHTML=`<div class="detail-layout"><div class="detail-image">${p.image_url?`<img src="${safe(p.image_url)}">`:"D/S"}</div><div><p class="eyebrow">${safe(p.category||"AUTOMOTIVE PART")}</p><h2>${safe(productName(p))}</h2><h3 class="detail-price">${money(p.price)}</h3><p>${safe(p.description||"")}</p><p><b>${t("conditionNew")=== "New" ? "Condition" : "الحالة"}:</b> ${p.condition==="new"?t("conditionNew"):t("conditionImported")}</p><p><b>${t("compatibility")}:</b> ${safe(p.compatibility||"Please contact us to confirm fitment.")}</p><button class="primary-btn full" id="detailAdd" ${p.stock<1?"disabled":""}>${p.stock<1?t("out"):t("add")} ↗</button></div></div>`;$("#detailAdd").onclick=()=>{addToCart(id);$("#productModal").classList.remove("show");openCart()};$("#productModal").classList.add("show")}
$("#productClose").onclick=()=>$("#productModal").classList.remove("show");$("#productModal").addEventListener("click",e=>{if(e.target.id==="productModal")e.currentTarget.classList.remove("show")});
applyLang();loadProducts().then(()=>{const pid=new URLSearchParams(location.search).get("product");if(pid)showDetail(pid)});
