{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const im=n=>window.IMG?.[n]||`img/${n}.webp`;
const sm=n=>window.IMG?.[n]||`img/s/${n}.webp`;
const set=n=>window.IMG?"":` srcset="${sm(n)} 640w, ${im(n)} 1100w" sizes="(max-width:620px) 46vw, 24vw"`;
const MO=()=>window.Motion?.on;
const by=h=>P.find(p=>p.h===h);
const rs=n=>"₹"+n.toLocaleString("en-IN",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const IC={search:'<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.500 4-6 8-6s7 1.500 8 6"/>',bag:'<path d="M5 8h14l1 13H4z"/><path d="M8.500 10V7a3.500 3.500 0 017 0v3"/>',menu:'<path d="M3 8h18M3 16h18"/>',x:'<path d="M5 5l14 14M19 5L5 19"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',r:'<path d="M4 12h16M14 6l6 6-6 6"/>',l:'<path d="M20 12H4M10 6l-6 6 6 6"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="M8 5l11 7-11 7z"/>',truck:'<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',seal:'<circle cx="12" cy="10" r="7"/><path d="M9 10l2 2 4-4M8 16l-1 6 5-3 5 3-1-6"/>',lock:'<path d="M5 11h14v10H5zM8 11V7a4 4 0 018 0v4"/>',chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.500h8M8 12.500h5"/>',down:'<path d="M6 9l6 6 6-6"/>',gift:'<path d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-5 0-6-6-3-6 2 0 3 3 3 6zm0 0c5 0 6-6 3-6-2 0-3 3-3 6z"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const rings=s=>`<span class="rings" aria-hidden="true"><i style="--s:${s}"></i><i style="--s:${s}"></i><i style="--s:${s}"></i></span>`;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---- pricing helpers ---- */
const live=p=>p.sizes.some(s=>s[3]);
const pct=s=>s[2]>s[1]?Math.round((1-s[1]/s[2])*100):0;
const first=p=>{const i=p.sizes.findIndex(s=>s[3]);return i<0?0:i};
const price=s=>`<span class="pr">${rs(s[1])}${s[2]>s[1]?` <s><span class="skip">Regular price </span>${rs(s[2])}</s>`:""}</span>`;
const from=p=>{const l=[...p.sizes].sort((a,b)=>a[1]-b[1])[0];return p.sizes.length>1?`<span class="pr">From ${rs(l[1])}</span>`:price(l)};
const save=p=>{const m=Math.max(0,...p.sizes.filter(s=>s[3]).map(pct));return m?(p.sizes.length>1?"Save up to ":"Save ")+m+"%":""};
const rate=p=>p.rate?`<span class="rt"><span class="stars" role="img" aria-label="Rated ${p.rate[0]} out of 5" style="--p:${p.rate[0]*20}%"></span><span><span class="of5">${p.rate[0].toFixed(1)} </span>(${p.rate[1]})</span></span>`:"";
const th=p=>`<span class="th ${p.photo?"ph":""}" style="--t:${p.tint}"><img src="${sm(p.img)}" alt="" loading="lazy"></span>`;

/* second photo shown on hover */
const ALT={"axe-oil":"axe5","siddhalepa-balm-pain-relief":"sid4s","gold-medal-oil":"gold4","pearl-biomaculate-soap-skin-lightening-fade-dark-spots":"pearl4","ammeltz-yoko-yoko":"yoko2","poy-sian-pim-saen-cotton-balm-oil-herbal-inhaler":"poy1","radian-massage-cream":"rad4","luminex-nutrient-rich-glow-serum-nanocosmetic-formulation":"lum2","zen-moiz-xl-deep-hydration-formula-galactomyces-shea-butter":"zen2","nano-zenblock-light-anti-hairfall-solution":"nano2","immortalix-advanced-peptide-formula-anti-aging-serum-axeon-marketing-india":"imm2"};
const card=p=>`<article class="card" style="--t:${p.tint};--g:${p.glow}">
<div class="pic ${p.photo?"ph":""}" data-tilt="7"><a href="#/product/${p.h}" data-prod aria-label="${esc(p.n)}"><img class="p1" src="${im(p.img)}"${set(p.img)} alt="${esc(p.n)}" loading="lazy">${ALT[p.h]?`<img class="p2" data-src="${sm(ALT[p.h])}" alt="">`:""}</a>
${!live(p)?'<span class="tag so">Sold out</span>':save(p)?`<span class="tag">${save(p)}</span>`:""}
${live(p)?(p.sizes.length>1?`<div class="pop" id="pop-${p.h}">${p.sizes.map((s,i)=>`<button data-add="${p.h}|${i}" ${s[3]?"":"disabled"}>${s[0]}</button>`).join("")}</div><button class="add" data-pop="${p.h}" aria-expanded="false" aria-label="Choose a size of ${esc(p.n)}">${ic("plus")}</button>`:`<button class="add" data-add="${p.h}|0" aria-label="Add ${esc(p.n)} to cart">${ic("plus")}</button>`):""}</div>
<div class="t"><h3><a href="#/product/${p.h}" data-prod>${p.n}</a></h3><p>${p.sub}</p>${from(p)}${rate(p)}</div></article>`;
const arrows=id=>`<div class="arr"><button data-roll="${id}|-1" aria-label="Previous">${ic("l")}</button><button data-roll="${id}|1" aria-label="Next">${ic("r")}</button></div>`;

/* ---- cart ---- */
let cart=store.get("axeon-cart",[]).filter(l=>by(l.h)?.sizes[l.i]);
const count=()=>cart.reduce((a,l)=>a+l.q,0),total=()=>cart.reduce((a,l)=>a+l.q*by(l.h).sizes[l.i][1],0);
const srcImg=t=>{const b=t.closest(".card,.of,.pd,.show,main");return b&&(b.matches(".show")?$(".d-btl",b):$(".p1,.pkg,.main>img:last-of-type",b))};
const flyAdd=(t,h,i,q=1)=>{if(!MO()||!t)return add(h,i,q);if(t.dataset.st)return;t.dataset.st="busy";Motion.fly(srcImg(t)||t,()=>{add(h,i,q,1);t.dataset.st="done";setTimeout(()=>{delete t.dataset.st;open("cart")},520)})};
const add=(h,i,q=1,quiet)=>{const l=cart.find(l=>l.h===h&&l.i===i);l?l.q=Math.min(20,l.q+q):cart.push({h,i,q});sync(1);if(!quiet)open("cart")};
const lines=()=>cart.map((l,k)=>{const p=by(l.h),s=p.sizes[l.i];return`<div class="li"><a href="#/product/${p.h}" tabindex="-1" aria-hidden="true">${th(p)}</a><div><h3><a href="#/product/${p.h}">${p.n}</a></h3>${s[0]?`<p>${s[0]}</p>`:""}<div class="qty"><button data-q="${k}|-1" aria-label="One fewer">${ic("minus")}</button><output>${l.q}</output><button data-q="${k}|1" aria-label="One more">${ic("plus")}</button></div></div><div class="e">${rs(s[1]*l.q)}<button class="rm" data-q="${k}|0">Remove</button></div></div>`}).join("");
const ship=()=>{const t=total(),d=499-t;return`<div class="ship" style="--w:${Math.min(100,t/4.99)}%">${d>0?`Add ${rs(d)} more for free priority shipping on prepaid orders`:"Free priority shipping unlocked on prepaid orders"}<i></i></div>`};
const none=`<div class="empty"><h3>Your cart is empty</h3><p>Start with a bottle for the medicine cabinet.</p><a class="btn" href="#/shop">Shop all products</a></div>`;
const sync=pop=>{store.set("axeon-cart",cart);const n=$(".tools .n");if(n){n.textContent=count()||"";if(pop){n.classList.remove("pop");void n.offsetWidth;n.classList.add("pop")}}
 $("#cart .bd").innerHTML=cart.length?ship()+lines():none;
 $("#cart>footer").hidden=!cart.length;$("#cart>footer").style.display=cart.length?"":"none";$("#cart .sum b").textContent=rs(total());
 const pg=$("#cartpage");if(pg)pg.innerHTML=cartBody()};
const cartBody=()=>cart.length?`<div class="cartg"><div>${lines()}</div><div class="info"><div>${ship()}</div><p class="sum"><span>Subtotal</span><b>${rs(total())}</b></p><p>You would earn ${Math.round(total()*5).toLocaleString("en-IN")} loyalty points. Shipping is worked out at checkout.</p><a class="btn" href="#/checkout">Checkout</a></div></div>`:none;

/* ---- layers ---- */
let opener;
const close=()=>{$$(".dr.on,.srch.on,.sh.on,.lb0.on").forEach(e=>e.classList.remove("on"));document.body.classList.remove("lock");window.Motion?.lock?.(false);opener?.isConnected&&opener.focus({preventScroll:true});opener=null};
const open=id=>{const o=document.activeElement;$$(".dr.on,.srch.on").forEach(e=>e.classList.remove("on"));opener??=o;$("#"+id).classList.add("on");if(id!=="box")$(".sh").classList.add("on");document.body.classList.add("lock");drop(null);window.Motion?.lock?.(true);MO()&&Motion.layer(id);setTimeout(()=>($("#"+id+" input")||$("#"+id+" button")).focus({preventScroll:true}),60)};
let tt;const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),3200)};
const find=q=>{q=q.trim().toLowerCase();const w=q.split(/\s+/);return ORDER.map(by).filter(p=>{const t=[p.n,p.sub,p.brand,p.maker,p.lead,CATS[p.cat][0],...(p.ing||[]),...p.needs.map(n=>NEEDS[n].join(" "))].join(" ").toLowerCase();return w.every(x=>t.includes(x))})};
const results=q=>{const r=q?find(q):ORDER.slice(0,4).map(by);$(".srch .res").innerHTML=r.map((p,i)=>`<a href="#/product/${p.h}" style="--i:${i}">${th(p)}<span><h3>${p.n}</h3><p>${p.sub}</p>${from(p)}</span></a>`).join("")||`<p>Nothing matches “${esc(q)}”. Try an ache, a brand or an ingredient.</p>`};

/* ---- shell ---- */
const NAV=[["#/shop","Shop all"],["#/shop/oils","Medicated oils"],["#/shop/balms","Balms & inhalers"],["#/shop/beauty","Beauty & skincare"],["#/shop/offers","Offers"],["#/about","Our story"],["#/journal","Journal"]];
const PEEK=[["#/shop/oils","Medicated oils","c-gold1","#f3e2ae"],["#/shop/balms","Balms & inhalers","c-sid1","#fbe7a1"],["#/shop/beauty","Beauty & skincare","c-pearl2","#dbe6cd"],["#/shop/axe","Axe Brand","c-axe1","#d5ecdd"],["#/shop/offers","Offers","c-poy2","#cfeadb"],["#/shop","Shop all","c-red1","#f7d9cd"]];
const DROP={shop:`<div class="wrap mg"><ul class="mg-c">${PEEK.map((x,i)=>`<li style="--i:${i}"><a href="${x[0]}" data-peek="${i}">${x[1]}${ic("r")}</a></li>`).join("")}</ul><div class="mg-n" style="--i:3"><h3>Shop by need</h3><ul>${Object.entries(NEEDS).map(([k,n])=>`<li><a href="#/shop/need-${k}">${n[0]}</a></li>`).join("")}</ul></div><div class="mg-p" aria-hidden="true">${PEEK.map((x,i)=>`<span class="${i?"":"on"}" style="--t:${x[3]}"><img src="${sm(x[2])}" alt="" loading="lazy"></span>`).join("")}</div></div>`,
company:`<div class="wrap mc"><ul>${[["#/about","Our story","Established in Chennai in 2007"],["#/about/team","Our team","Twelve people across the regions"],["#/gallery","Gallery","Promotions, expos and campaigns"],["#/partner","Become a partner","Retail, distribution and wholesale"],["#/contact","Contact us","Call, write or visit"]].map((x,i)=>`<li style="--i:${i}"><a href="${x[0]}"><b>${x[1]}</b>${x[2]}</a></li>`).join("")}</ul></div>`};
const logo=`<a class="logo" href="#/" aria-label="Axeon Marketing India, home"><img class="ld" src="${im("logo2")}" alt="" width="130" height="44"><img class="lw" src="${im("logow")}" alt="" width="130" height="44"></a>`;
const ANN=["Free priority shipping on prepaid orders above ₹499","The authorised official Axe Brand partner in India","Earn 5 loyalty points for every ₹1 you spend"];
$("#top").innerHTML=`<div class="ann">${ANN.map((a,i)=>`<p class="${i?"":"on"}">${a}</p>`).join("")}</div>
<header class="bar"><div class="wrap"><button class="ico menu" data-open="nav" aria-label="Menu">${ic("menu")}</button><nav aria-label="Main">${[["shop","Shop"],["company","Company"]].map(d=>`<button class="nb" data-drop="${d[0]}" aria-expanded="false" aria-controls="d-${d[0]}">${d[1]}${ic("down")}</button>`).join("")}<a href="#/journal">Journal</a><a href="#/rewards">Rewards</a></nav>${logo}
<div class="tools"><button class="ico" data-open="search" aria-label="Search">${ic("search")}</button><a class="ico acc" href="#/account" aria-label="Account">${ic("user")}</a><button class="ico" data-open="cart" aria-label="Cart">${ic("bag")}<span class="n"></span></button></div></div>${Object.entries(DROP).map(([k,v])=>`<div class="drop-p" id="d-${k}">${v}</div>`).join("")}</header>`;
$("#layers").innerHTML=`<div class="sh" data-close></div>
<aside class="dr" id="cart" role="dialog" aria-label="Cart"><header><h2>Your cart</h2><button class="ico" data-close aria-label="Close">${ic("x")}</button></header><div class="bd"></div><footer><p class="sum"><span>Subtotal</span><b></b></p><a class="btn" href="#/checkout">Checkout</a><a class="btn o" href="#/cart">View cart</a></footer></aside>
<aside class="dr l" id="nav" role="dialog" aria-label="Menu"><header><h2>Menu</h2><button class="ico" data-close aria-label="Close">${ic("x")}</button></header><div class="bd">${NAV.map((n,i)=>`<a href="${n[0]}" style="--i:${i}">${n[1]}</a>`).join("")}<br>${[["account","Account"],["rewards","Rewards"],["faq","FAQ"],["contact","Contact"],["partner","Become a partner"]].map((n,i)=>`<a class="s" style="--i:${i+7}" href="#/${n[0]}">${n[1]}</a>`).join("")}</div></aside>
<div class="srch" id="search" role="dialog" aria-label="Search"><div class="wrap"><div class="in">${ic("search")}<input id="q" type="search" placeholder="What are you looking for?" aria-label="Search products" autocomplete="off"><button class="ico" data-close aria-label="Close">${ic("x")}</button></div><div class="hint">${["Headache","Blocked nose","Menthol","Bioqur","Dry skin"].map(t=>`<button class="chip" data-hint="${t}">${t}</button>`).join("")}</div><div class="res"></div></div></div>
<div class="lb0" id="box" role="dialog" aria-label="Photo"><button class="ico" data-close aria-label="Close">${ic("x")}</button><img alt=""></div>`;
const news=`<section class="news">${rings("min(150vw,1500px)")}<div class="wrap"><h2>New arrivals and offers, by email.</h2><div><form class="nform" data-form="news"><input type="email" id="nl" required placeholder="Your email" aria-label="Your email"><button class="btn" data-magnet>Subscribe</button></form><small>Only store news. Unsubscribe at any time.</small></div></div></section>`;
$("#foot").innerHTML=`${news}<footer class="ft"><div class="wrap"><div class="fg"><div><a class="logo" href="#/" aria-label="Home"><img src="${im("logow")}" alt="Axeon Marketing India"></a><p>Established in 2007. The officially authorised importer and distributor of Axe Brand medicated oil products in India, imported directly from LKF Medical, Singapore.</p></div>
<div class="ct"><h3>Visit or call</h3><p>Second Floor, Old No.120, New No.249, Vikas Mantra Tower, Ramakrishna Mutt Rd, Mandaveli, Chennai, Tamil Nadu 600028</p><a href="tel:+914424610717">+91 044 2461 0717</a><br><a href="mailto:admin@axeonindia.com">admin@axeonindia.com</a></div>
${[["Shop",[["shop","All products"],["shop/oils","Medicated oils"],["shop/balms","Balms & inhalers"],["shop/beauty","Beauty & skincare"],["shop/offers","Offers"]]],["Company",[["about","About us"],["about/team","Our team"],["gallery","Gallery"],["journal","Journal"],["partner","Become a partner"]]],["Help",[["faq","FAQ"],["contact","Contact us"],["rewards","Rewards"],["policy/refunds-cancellations","Refunds & cancellation"],["policy/privacy-policy","Privacy policy"],["policy/terms-conditions","Terms & conditions"]]]].map(c=>`<div><h3>${c[0]}</h3><ul>${c[1].map(l=>`<li><a href="#/${l[0]}">${l[1]}</a></li>`).join("")}</ul></div>`).join("")}</div>
<div class="end"><span>© 2026 Axeon Marketing India</span><span>Design preview. Not connected to the live store.</span></div></div></footer>`;

/* ---- home ---- */
const artP=a=>/ammeltz/i.test(a.t)?"ammeltz-yoko-yoko":/pearl|skin/i.test(a.t)?"pearl-biomaculate-soap-skin-lightening-fade-dark-spots":/gold/i.test(a.t)?"gold-medal-oil":/hong thai/i.test(a.t)?"poy-sian-pim-saen-cotton-balm-oil-herbal-inhaler":/joint/i.test(a.t)?"axe-brand-red-flower-oil":/headache/i.test(a.t)?"siddhalepa-balm-pain-relief":"axe-oil";
const jcard=a=>{const p=by(artP(a));return`<a class="jc" href="#/journal/${a.s}"><div class="pic" style="--t:${p.tint}"><img src="${sm(p.img)}" alt="" loading="lazy"></div><h3>${a.t}</h3><time>${a.date}</time></a>`};
const rcard=r=>{const p=by(r[1]);return`<figure class="rc"><span class="stars" role="img" aria-label="${r[3]} out of 5 stars" style="--p:${r[3]*20}%"></span><blockquote>${esc(r[2])}</blockquote><footer>${th(p)}<div><b>${esc(r[0])}</b><a href="#/product/${p.h}">${p.n}</a><br>Verified buyer, ${r[4]}</div></footer></figure>`};
let need="head";
const needPanel=()=>{const l=ORDER.map(by).filter(p=>p.needs.includes(need));return`<div class="np ${l.length>4?"many":l.length<3?"few":""}">${l.map(p=>`<a href="#/product/${p.h}">${th(p)}<span><h3>${p.n}</h3><p>${p.sub}</p></span>${from(p)}</a>`).join("")}</div>`};
const needButtons=()=>Object.entries(NEEDS).map(([k,n])=>`<button data-need="${k}" aria-pressed="${k===need}">${n[0]}<span>${n[1]}</span></button>`).join("");
const H={im,by,ic,rs,rings,card,arrows,price,pct,first,rcard,jcard,needPanel,needButtons,order:ORDER};
const section=(id,over={})=>{const s=TEMPLATE_INDEX.sections[id];return SECTIONS[s.type]({...s.settings,...over},s.blocks||[],H)};
const home=()=>TEMPLATE_INDEX.order.map(id=>section(id)).join("\n");

/* ---- shop ---- */
const SETS={all:["All products","Medicated oils, herbal balms and skincare, imported and supplied by Axeon."],oils:CATS.oils,balms:CATS.balms,beauty:CATS.beauty,axe:["Axe Brand","Medicated oils from Leung Kai Fook, Singapore."],offers:["Offers","Everything currently below its regular price."]};
let F={brand:"",sort:"feat",stock:false};
Object.entries(NEEDS).forEach(([k,n])=>SETS["need-"+k]=[n[0],`Products whose own description mentions ${n[0].toLowerCase()}.`]);
const shopList=c=>{let l=ORDER.map(by).filter(p=>c==="all"||(c.startsWith("need-")&&p.needs.includes(c.slice(5)))||p.cat===c||(c==="axe"&&p.brand==="Axe Brand")||(c==="offers"&&save(p)));const min=p=>Math.min(...p.sizes.map(s=>s[1]));if(F.brand)l=l.filter(p=>p.brand===F.brand);if(F.stock)l=l.filter(live);if(F.sort==="low")l.sort((a,b)=>min(a)-min(b));if(F.sort==="high")l.sort((a,b)=>min(b)-min(a));if(F.sort==="rate")l.sort((a,b)=>(b.rate?.[1]||0)-(a.rate?.[1]||0));return l};
const gridHtml=c=>shopList(c).map(card).join("")||`<div class="empty" style="grid-column:1/-1"><h3>Nothing here with those filters</h3><button class="btn" data-clear>Clear filters</button></div>`;
const shop=c=>{c=SETS[c]?c:"all";F={brand:"",sort:"feat",stock:false};const brands=[...new Set(P.map(p=>p.brand))];return`<div class="wrap"><div class="ph1"><h1>${SETS[c][0]}</h1><p>${SETS[c][1]}</p></div><div class="flt" data-c="${c}">${Object.entries(SETS).filter(([k])=>!k.startsWith("need-")||k===c).map(([k,s])=>`<a class="chip" style="display:inline-flex;align-items:center" href="#/shop${k==="all"?"":"/"+k}" ${k===c?'aria-current="page"':""}>${k==="all"?"All":s[0]}</a>`).join("")}<div class="sp"><button class="chip" id="stk" aria-pressed="false">In stock</button><select id="fb" aria-label="Brand"><option value="">All brands</option>${brands.map(b=>`<option>${b}</option>`).join("")}</select><select id="fs" aria-label="Sort"><option value="feat">Featured</option><option value="rate">Most reviewed</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></div></div><div class="grid" id="grid">${gridHtml(c)}</div></div><div class="sec"></div>`};

/* ---- product ---- */
let S={},showI=0;
const buyBits=()=>{const p=S.p,s=p.sizes[S.i];return`${price(s).slice(0,-7)}${pct(s)?` <span class="sv">Save ${pct(s)}%</span>`:""}</span><p class="tx">Tax and shipping are worked out at checkout. Earn ${Math.round(s[1]*5).toLocaleString("en-IN")} points.</p>`};
const buyActs=()=>{const ok=S.p.sizes[S.i][3];return ok?`<div class="qty"><button data-pq="-1" aria-label="One fewer">${ic("minus")}</button><output id="pq">${S.q}</output><button data-pq="1" aria-label="One more">${ic("plus")}</button></div><button class="btn o" data-buy="add">Add to cart</button><button class="btn bn" data-magnet data-buy="now">Buy now</button>`:`<button class="btn bn" disabled>Sold out</button>`};
const setMain=k=>{const p=S.p,g=[p.img,...p.gal],n=(k+g.length)%g.length,dir=k>=(S.k||0)?1:-1;if(n===(S.k||0))return;S.k=n;const m=$(".main"),old=$(".main>img"),i=old.cloneNode();i.style.viewTransitionName="";i.style.cssText="";i.src=im(g[n]);i.alt=n?`${p.n}, photo ${n+1}`:p.n;i.className=n?"full":p.photo?"cover":"";$$(".main>img").slice(0,-1).forEach(x=>x.remove());m.append(i);m.classList.toggle("photo",!!n);
 if(MO())Motion.swap(old,i,dir);else old.remove();$("#gk").textContent=n+1;$$(".thb button").forEach((b,j)=>j===n?(b.setAttribute("aria-current","true"),b.scrollIntoView({block:"nearest",inline:"nearest"})):b.removeAttribute("aria-current"))};
const product=h=>{const p=by(h);if(!p)return lost();S={p,i:first(p),q:1};const rv=REV.filter(r=>r[1]===h),rel=ORDER.map(by).filter(x=>x!==p&&live(x)).map(x=>[x,(x.cat===p.cat?2:0)+x.needs.filter(n=>p.needs.includes(n)).length]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);const im0=[p.img,...p.gal];
return`<div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="#/">Home</a>/<a href="#/shop/${p.cat}">${CATS[p.cat][0]}</a>/<span>${p.n}</span></nav><div class="pd" style="--t:${p.tint};--g:${p.glow}"><div class="gal"><div class="main" data-tilt="5">${p.photo?"":rings("min(110vw,900px)")}<img src="${im(p.img)}" alt="${esc(p.n)}" class="${p.photo?"cover":""}" style="view-transition-name:prod">${im0.length>1?`<div class="gnav"><button class="ico" data-g="-1" aria-label="Previous photo">${ic("l")}</button><span><b id="gk">1</b> / ${im0.length}</span><button class="ico" data-g="1" aria-label="Next photo">${ic("r")}</button></div>`:""}</div>${im0.length>1?`<div class="thb">${im0.map((n,k)=>`<button data-img="${k}" class="${n.startsWith("c-")?"c":""}" ${k?"":'aria-current="true"'} aria-label="Photo ${k+1}"><img src="${sm(n)}" alt=""></button>`).join("")}</div>`:""}</div>
<div class="buy"><h1>${p.n}</h1><p class="su">${p.sub}, by ${p.maker}</p>${rate(p)||'<span class="rt">No reviews yet</span>'}<div id="bb">${buyBits()}</div><p class="ld0">${p.lead}</p>
${p.sizes[0][0]?`<p class="lb" id="szl">Size</p><div class="szs" role="group" aria-labelledby="szl">${p.sizes.map((s,i)=>`<button class="chip sz" data-size="${i}" aria-pressed="${i===S.i}" ${s[3]||!live(p)?"":"disabled"}>${s[0]}</button>`).join("")}</div>`:""}
<div class="act" id="ba">${buyActs()}</div><ul class="perks"><li>${ic("truck")}Ships the same or next working day</li><li>${ic("seal")}${p.brand==="Axe Brand"?"Genuine Axe Brand, imported from Singapore":"Sourced from certified vendors"}</li><li>${ic("lock")}Secure payment powered by PhonePe</li></ul></div></div></div>
<section class="wrap sec"><div class="det" style="--t:${p.tint}"><div class="dt full t"><h2>What it does</h2><dl>${p.ben.map(b=>`<div><dt>${b[0]}</dt><dd>${b[1]}</dd></div>`).join("")}</dl></div>
${p.use?`<div class="dt"><h2>How to use it</h2><ol>${p.use.map(u=>`<li><span>${u}</span></li>`).join("")}</ol></div>`:""}
<div class="dt ${p.use?"":"full"}"><h2>${p.ing?"What’s inside":"Good to know"}</h2>${p.ing?`<ul class="ings">${p.ing.map(x=>`<li>${x}</li>`).join("")}</ul>${p.ingNote?`<p class="note">${p.ingNote}</p>`:""}`:p.care?"":"<p>The store does not list ingredients for this product. Please check the pack before use.</p>"}${p.care?`<ul class="care">${p.care.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}</div></div></section>
${rv.length?`<section class="rev sec"><div class="wrap head"><h2>What buyers say</h2>${rv.length>2?arrows("rv"):""}</div><div class="row rv-row" id="rv" tabindex="0" aria-label="Reviews">${rv.map(rcard).join("")}</div></section>`:""}
<section class="wrap sec"><div class="head"><h2>Goes well beside it</h2></div><div class="grid">${rel.map(card).join("")}</div></section>
${live(p)?`<div class="stick"><span><b id="sp">${rs(p.sizes[S.i][1])}</b></span><button class="btn" data-buy="add">Add to cart</button></div>`:""}`};

/* ---- other pages ---- */
const head=(t,p="")=>`<div class="wrap ph1"><h1>${t}</h1>${p?`<p>${p}</p>`:""}</div>`;
const lost=()=>`${head("We couldn’t find that page","It may have moved.")}<div class="wrap" style="padding-bottom:120px"><a class="btn" href="#/shop">Shop all products</a></div>`;
const contactInfo=`<div class="info"><div><b>Head office</b>Second Floor, Old No.120, New No.249, Vikas Mantra Tower, Ramakrishna Mutt Rd, Mandaveli, Chennai, Tamil Nadu 600028</div><div><b>Phone</b><a href="tel:+914424610717">+91 044 2461 0717</a></div><div><b>Email</b><a href="mailto:admin@axeonindia.com">admin@axeonindia.com</a></div><a class="lnk" style="justify-self:start" href="https://www.google.com/maps/search/?api=1&query=Vikas+Mantra+Tower+Ramakrishna+Mutt+Road+Mandaveli+Chennai" target="_blank" rel="noopener">Open in Maps</a></div>`;
const contact=(partner)=>`${partner?head("Become a partner","Retail, distribution and wholesale enquiries. Tell us where you sell and which products you’re interested in."):head("Contact us","Whether you have an inquiry, a collaboration idea, or just want to say hello, we’re here to listen.")}<div class="wrap two" style="padding-bottom:clamp(64px,8vw,128px)"><form class="f" data-form="contact"><label>Your name<input id="cn" required autocomplete="name"></label><label>Your email<input id="ce" type="email" required autocomplete="email"></label><label>Purpose<select id="cp">${["Order enquiry","Retail / distributor / wholesale enquiry","Product info"].map((o,i)=>`<option ${partner&&i===1?"selected":""}>${o}</option>`).join("")}</select></label><label>Your message<textarea id="cm" rows="6" required></textarea></label><button class="btn" style="justify-self:start">Send message</button></form>${contactInfo}</div>`;
const EV=[["ev1","Wedding event"],["ev4","Store promotions"],["ev6","FMCG expo"],["ev2s","Wedding event"],["ev5","Salvation Conference, Kerala"],["ev8","Chennai Mofussil Bus Terminus"],["ev7","FMCG expo"],["ev3","Store promotions"],["ev9","Chennai Mofussil Bus Terminus"],["ev10","Store promotions"]];
const about=()=>`${head("Trusted medicated products, brought to India since 2007","We import, supply and trade a broad range of medicated products, primarily Axe Brand oils.")}
<div class="wrap"><img src="${im("ev2s")}" alt="The Axeon team at an event" style="width:100%;height:min(62vw,640px);object-fit:cover;object-position:50% 70%;border-radius:var(--r)"></div>
<section class="wrap sec two"><h2>Sourced carefully, delivered on time</h2><div class="prose"><p>Our network of vendors is selected through rigorous criteria, and we follow a meticulous market research process to source products from certified vendors.</p><p>We place immense emphasis on prompt delivery. Using road, sea and cargo, we deliver consignments right to the client’s doorstep, with user manuals, on-site support and custom packaging options where they’re needed.</p><p>We are a collective of seasoned professionals with deep domain knowledge, committed to quality in medicated products.</p></div></section>
${section("story",{image:"ev8",image_heading:"On the road, store by store",button:"See the gallery",link:"#/gallery"})}
<section class="wrap sec" id="team"><div class="head"><div><h2>The real heroes</h2><p>The people who carry Axeon to stores and homes across the country.</p></div></div><ul class="team">${TEAM.map((t,i)=>`<li><div class="av"><img src="${im("t"+(i+1))}" alt="${t[0]}" loading="lazy"></div><h3>${t[0]}</h3><p>${t[1]}</p></li>`).join("")}</ul></section>`;
const gallery=()=>`${head("Gallery","Store promotions, expos and campaigns from the road.")}<div class="wrap gl" style="padding-bottom:clamp(64px,8vw,128px)">${EV.map(e=>`<button data-photo="${e[0]}" aria-label="Open photo: ${e[1]}"><img src="${im(e[0])}" alt="${e[1]}" loading="lazy"><span>${e[1]}</span></button>`).join("")}</div>`;
const faq=()=>`${head("Questions, answered")}<div class="wrap two" style="padding-bottom:clamp(64px,8vw,128px)"><div>${FAQ.map((g,k)=>`<h2 style="font-size:32px;margin:${k?"48px":"0"} 0 8px">${g[0]}</h2>${g[1].map((q,i)=>`<details ${!k&&!i?"open":""}><summary>${q[0]}${ic("plus")}</summary><p>${q[1]}</p></details>`).join("")}`).join("")}</div><div class="info"><h2 style="font-size:32px">Still need a hand?</h2><p>Contact us and we will get back to you as soon as possible.</p><a class="btn" style="justify-self:start" href="#/contact">Contact us</a><div><b>Customer support</b><a href="tel:+914424610717">+91 044 2461 0717</a></div></div></div>`;
const rewards=()=>`${head("Rewards for every order","Shop, earn points, and turn them into money off. Points are credited once your order is confirmed.")}<div class="wrap" style="padding-bottom:clamp(64px,8vw,128px)"><div class="pts" style="margin:0"><p><b>5 points per ₹1</b>on every purchase</p><p><b>100 points = ₹1</b>off any order, with no minimum</p><p><b>₹100 each</b>when you refer a friend</p></div><div class="det" style="margin-top:16px;--t:#fbe7a1"><div class="dt"><h2>Try the numbers</h2><form class="f"><label>If you spend (₹)<input id="calc" type="number" min="0" step="100" value="800" inputmode="numeric"></label></form><p id="calcout" style="font-size:22px;margin-top:20px"></p></div><div class="dt t"><h2>Refer a friend</h2><ol><li><span>Share your unique referral link.</span></li><li><span>Your friend gets ₹100 off a first order of ₹1,000 or more.</span></li><li><span>After their first purchase, you get ₹100 off your next order of ₹1,000 or more.</span></li></ol></div></div></div>`;
const calc=()=>{const c=$("#calc");if(c){const v=Math.max(0,+c.value||0);$("#calcout").innerHTML=`You earn <b>${Math.floor(v*5).toLocaleString("en-IN")} points</b>, worth <b>${rs(Math.floor(v*5)/100)}</b> off a later order.`}};
const account=()=>`${head("Your account","Track orders, save addresses and see your points.")}<div class="wrap two" style="padding-bottom:clamp(64px,8vw,128px)"><form class="f" data-form="acct"><label>Email<input id="ae" type="email" required autocomplete="email"></label><button class="btn" style="justify-self:start">Continue</button><p class="note">Sign-in will use the store’s existing Shopify customer accounts.</p></form><div class="info"><h2 style="font-size:32px">Members earn on every order</h2><p>5 points for every ₹1, and ₹100 when a friend you refer makes a first purchase.</p><a class="lnk" style="justify-self:start" href="#/rewards">See how rewards work</a></div></div>`;
const checkout=()=>`${head("Checkout")}<div class="wrap" style="padding-bottom:clamp(64px,8vw,128px)">${cart.length?`<div class="cartg"><div>${lines()}</div><div class="info"><p class="sum"><span>Subtotal</span><b>${rs(total())}</b></p><p><b>The preview stops here.</b>In the finished theme, this button opens Shopify’s secure checkout with the store’s own shipping rates and payments. No order is placed and no details are collected.</p><a class="btn" href="#/shop">Keep browsing</a></div></div>`:none}</div>`;
const journal=()=>`${head("Journal","Health and wellness reading from the Axeon team.")}<div class="wrap jg" style="padding-bottom:clamp(64px,8vw,128px)">${[...ARTICLES].sort((a,b)=>new Date(b.date)-new Date(a.date)).map(jcard).join("")}</div>`;
const article=s=>{const a=ARTICLES.find(a=>a.s===s);if(!a)return lost();const p=by(artP(a));return`<div class="wrap"><nav class="crumb"><a href="#/">Home</a>/<a href="#/journal">Journal</a></nav></div><div class="wrap two art" style="padding-bottom:clamp(64px,8vw,128px)"><article><h1 style="font-size:clamp(38px,4.6vw,70px)">${a.t}</h1><p style="color:var(--soft);margin:18px 0 36px">Haaris Ahmed, ${a.date}</p><div class="prose">${a.b}</div></article><aside>${card(p)}</aside></div>`};
const policy=s=>{const p=POLICIES[s];return p?`${head(p[0])}<div class="wrap two pol" style="padding-bottom:clamp(64px,8vw,128px)"><nav aria-label="Policies">${Object.entries(POLICIES).map(([k,v])=>`<a href="#/policy/${k}" ${k===s?'aria-current="page"':""}>${v[0]}</a>`).join("")}</nav><div class="prose">${p[1]}</div></div>`:lost()};

/* ---- router ---- */
const R={"":home,shop:a=>shop(a||"all"),product,cart:()=>`${head("Your cart")}<div class="wrap" id="cartpage" style="padding-bottom:clamp(64px,8vw,128px)">${cartBody()}</div>`,checkout,about,gallery,contact:()=>contact(),partner:()=>contact(1),faq,rewards,account,journal:a=>a?article(a):journal(),policy};
let hs=0,ht,paused=reduce,from0=null;
const slide=n=>{const s=$$(".sl");if(!s.length)return;hs=(n+s.length)%s.length;s.forEach((e,i)=>{e.classList.toggle("on",i===hs);e.inert=i!==hs});$$("[data-s]").forEach((b,i)=>i===hs?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current"));clearTimeout(ht);if(MO())Motion.slide(s[hs]);if(!paused)ht=setTimeout(()=>slide(hs+1),($(".hero").dataset.hero||8)*1000)};
const setPause=v=>{paused=v;$(".hero")?.classList.toggle("stop",v);const b=$("[data-pause]");if(b){b.innerHTML=ic(v?"play":"pause");b.setAttribute("aria-label",v?"Play slides":"Pause slides")}v?clearTimeout(ht):(clearTimeout(ht),ht=setTimeout(()=>slide(hs+1),($(".hero")?.dataset.hero||8)*1000))};
let io;const pos={};let cur="";
const render=(boot,back)=>{const [,r="",a]=location.hash.split("/");clearTimeout(ht);const fn=R[r]||lost;
 const go=()=>{window.Motion?.leave?.();$("#main").innerHTML=fn(a);document.body.classList.toggle("over",r==="");document.body.classList.toggle("home",r==="");showI=0;const h=$("#main h1");document.title=(r?(h?.textContent||"")+" | ":"")+"Axeon India redesign preview";
  $$(".bar nav a").forEach(l=>l.getAttribute("href")===location.hash?l.setAttribute("aria-current","page"):l.removeAttribute("aria-current"));
  if(!boot)scrollTo({top:back?pos[location.hash]||0:0,behavior:"instant"});sync();calc();
  if(r===""){hs=0;setPause(paused)}
  if(a==="team")$("#team").scrollIntoView();
  io?.disconnect();const st=$(".stick");if(st){io=new IntersectionObserver(([e])=>st.classList.toggle("on",!e.isIntersecting&&e.boundingClientRect.top<0));io.observe($("#ba"))}
  if(!boot)$("#main").focus({preventScroll:true});window.Motion?.enter?.(r,boot)};
 cur=location.hash;
 if(boot||reduce||!document.startViewTransition||document.hidden)return go();
 if(from0&&r==="product")from0.style.viewTransitionName="prod";else $$("[style*=view-transition-name]").forEach(e=>e.style.viewTransitionName="");
 from0=null;document.startViewTransition(go)};
let clicked=false;
addEventListener("hashchange",()=>{close();drop(null);render(false,!clicked);clicked=false});
history.scrollRestoration="manual";

/* ---- dropdowns ---- */
let dt;const drop=k=>{clearTimeout(dt);$$("[data-drop]").forEach(b=>b.setAttribute("aria-expanded",b.dataset.drop===k));$$(".drop-p").forEach(p=>p.classList.toggle("on",p.id==="d-"+k));document.body.classList.toggle("mega",!!k)};
$$("[data-drop]").forEach(b=>{b.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"&&(e.movementX||e.movementY)&&b.getAttribute("aria-expanded")!=="true"){clearTimeout(dt);dt=setTimeout(()=>drop(b.dataset.drop),90)}});b.addEventListener("pointerleave",()=>b.getAttribute("aria-expanded")!=="true"&&clearTimeout(dt))});
$("header.bar").addEventListener("pointerleave",()=>{clearTimeout(dt);dt=setTimeout(()=>drop(null),220)});
$$(".drop-p").forEach(p=>p.addEventListener("pointerenter",()=>clearTimeout(dt)));
$$(".bar nav>a").forEach(l=>l.addEventListener("pointerenter",()=>{clearTimeout(dt);dt=setTimeout(()=>drop(null),120)}));
$("header.bar").addEventListener("focusout",e=>{if(e.relatedTarget&&!$("header.bar").contains(e.relatedTarget))drop(null)});
$$("[data-peek]").forEach(l=>{const f=()=>$$(".mg-p span").forEach((s,i)=>s.classList.toggle("on",i===+l.dataset.peek));l.addEventListener("pointerenter",f);l.addEventListener("focus",f)});

/* ---- events ---- */
document.addEventListener("click",e=>{const t=e.target.closest("a,button,[data-close]");if(!t)return;const d=t.dataset;
 if(t.tagName==="A"){const h=t.getAttribute("href");if(h==="#main"){e.preventDefault();$("#main").focus();return}
  if(h?.startsWith("#/")){pos[cur]=scrollY;clicked=true;if(d.prod!==undefined)from0=$(".pic img",t.closest(".card"));if(h===location.hash||(h==="#/"&&!location.hash)){clicked=false;close();scrollTo({top:0})}}return}
 if("close" in d)return close();
 if(d.open){if(d.open==="search")results($("#q").value);return open(d.open)}
 if(d.add){const[h,i]=d.add.split("|");$$(".pop.on").forEach(x=>x.classList.remove("on"));$$(".add[aria-expanded=true]").forEach(x=>x.setAttribute("aria-expanded","false"));return flyAdd(d.pop===undefined&&t.closest(".pop")?$(".add",t.closest(".pic")):t,h,+i)}
 if(d.pop){const p=$(".pop",t.parentNode),o=p.classList.toggle("on");return t.setAttribute("aria-expanded",o)}
 if(d.roll){const[id,k]=d.roll.split("|"),r=$("#"+id);return r.scrollBy({left:k*r.firstElementChild.offsetWidth*2,behavior:reduce?"auto":"smooth"})}
 if(d.need){need=d.need;$$("[data-need]").forEach(b=>b.setAttribute("aria-pressed",b===t));$("#np").innerHTML=needPanel();t.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"});return}
 if(d.s){return slide(+d.s)}
 if("pause" in d)return setPause(!paused);
 if(d.q){const[k,v]=d.q.split("|").map(Number);if(v===0&&MO()&&t.closest(".li")&&!t.dataset.go){t.dataset.go=1;return Motion.collapse(t.closest(".li"),()=>{cart.splice(k,1);sync()})}v===0?cart.splice(k,1):(cart[k].q=Math.min(20,cart[k].q+v),cart[k].q<1&&cart.splice(k,1));sync();if(location.hash==="#/checkout")$("#main").innerHTML=checkout();return}
 if(d.img)return setMain(+d.img);
 if(d.size){S.i=+d.size;$$("[data-size]").forEach(b=>b.setAttribute("aria-pressed",b===t));$("#bb").innerHTML=buyBits();$("#ba").innerHTML=buyActs();if($("#sp"))$("#sp").textContent=rs(S.p.sizes[S.i][1]);return}
 if(d.pq){S.q=Math.max(1,Math.min(20,S.q+ +d.pq));return void($("#pq").textContent=S.q)}
 if(d.buy){if(d.buy==="now"){add(S.p.h,S.i,S.q,1);clicked=true;pos[cur]=scrollY;location.hash="#/checkout"}else flyAdd(t,S.p.h,S.i,S.q);return}
 if(d.g)return setMain((S.k||0)+ +d.g);
 if(d.showSize){showI=+d.showSize;const z=by("axe-oil").sizes[showI];$$("[data-show-size]").forEach(b=>b.setAttribute("aria-pressed",b===t));$("#show-pr").textContent=rs(z[1]);return MO()&&Motion.size(parseInt(z[0]))}
 if(d.showAdd)return flyAdd(t,d.showAdd,showI);
 if(d.drop)return drop(t.getAttribute("aria-expanded")==="true"?null:d.drop);
 if(d.hint){$("#q").value=d.hint;results(d.hint);return $("#q").focus()}
 if(d.photo){const i=$("#box img");i.src=im(d.photo);i.alt=$("img",t).alt;return open("box")}
 const c=$(".flt")?.dataset.c;
 if(t.id==="stk"){F.stock=!F.stock;t.setAttribute("aria-pressed",F.stock);$("#grid").innerHTML=gridHtml(c)}
 if("clear" in d){F={brand:"",sort:"feat",stock:false};$("#fb").value="";$("#fs").value="feat";$("#stk").setAttribute("aria-pressed","false");$("#grid").innerHTML=gridHtml(c)}
});
document.addEventListener("change",e=>{const c=$(".flt")?.dataset.c;if(e.target.id==="fb")F.brand=e.target.value;else if(e.target.id==="fs")F.sort=e.target.value;else return;$("#grid").innerHTML=gridHtml(c)});
document.addEventListener("input",e=>{if(e.target.id==="q")results(e.target.value);if(e.target.id==="calc")calc()});
document.addEventListener("submit",e=>{e.preventDefault();const k=e.target.dataset.form;if(!k)return;e.target.reset();toast("This is a design preview, so nothing was sent.")});
document.addEventListener("click",e=>{if(!e.target.closest("header.bar"))drop(null)});
document.addEventListener("pointerover",e=>{const c=e.pointerType==="mouse"&&e.target.closest(".card"),i=c&&$(".p2[data-src]",c);if(i){i.src=i.dataset.src;i.removeAttribute("data-src")}});
let gx;document.addEventListener("pointerdown",e=>{gx=e.target.closest(".main")?e.clientX:null});document.addEventListener("pointerup",e=>{if(gx!=null&&$(".gnav")&&Math.abs(e.clientX-gx)>45)setMain((S.k||0)+(e.clientX<gx?1:-1));gx=null});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$(".drop-p.on")){const b=$("[data-drop][aria-expanded=true]");drop(null);b.focus()}
const l=$(".dr.on,.srch.on,.lb0.on");if(!l)return;if(e.key==="Escape")return close();
 if(e.key==="Tab"){const f=$$("a[href],button:not([disabled]),input",l).filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
addEventListener("scroll",()=>{const s=scrollY>40;document.body.classList.toggle("scr",s);if(location.hash.split("/")[1]===undefined||location.hash==="#/")document.body.classList.toggle("over",!$(".hero")||scrollY<120)},{passive:true});
let an=0;if(!reduce)setInterval(()=>{const p=$$(".ann p");p.forEach(x=>x.classList.remove("gone"));p[an].classList.replace("on","gone");an=(an+1)%p.length;p[an].classList.add("on")},4500);
render(true);
}
