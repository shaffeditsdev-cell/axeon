/* Axeon theme behaviour: header, cart, search, product page, filters. Animation is in motion.js. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MO=()=>window.Motion?.on,A=window.axeon;
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const parse=h=>new DOMParser().parseFromString(h,"text/html");
const toastEl=$("#toast");
let tt;const toast=m=>{toastEl.textContent=m;toastEl.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove("on"),3200)};

/* ---- layers ---- */
let opener;
const close=()=>{$$(".dr.on,.srch.on,.sh.on,.lb0.on").forEach(e=>e.classList.remove("on"));document.body.classList.remove("lock");window.Motion?.lock?.(false);opener?.isConnected&&opener.focus({preventScroll:true});opener=null};
const open=id=>{const o=document.activeElement;$$(".dr.on,.srch.on").forEach(e=>e.classList.remove("on"));opener??=o;$("#"+id).classList.add("on");if(id!=="box")$(".sh").classList.add("on");document.body.classList.add("lock");drop(null);window.Motion?.lock?.(true);MO()&&Motion.layer(id);setTimeout(()=>($("#"+id+" input:not([type=hidden])")||$("#"+id+" button")).focus({preventScroll:true}),60)};

/* ---- cart: Shopify's cart API, with the drawer and cart page rendered by Liquid ---- */
const cartPage=()=>$("#cartpage");
const wanted=()=>["cart-drawer",cartPage()?.dataset.section].filter(Boolean).join(",");
const paint=(sections,pop)=>{
 const d=parse(sections["cart-drawer"]),fresh=$("#cart",d),now=$("#cart");
 if(fresh){now.dataset.count=fresh.dataset.count;now.replaceChildren(...fresh.childNodes)}
 const pg=cartPage();if(pg&&sections[pg.dataset.section])pg.innerHTML=$("#cartpage",parse(sections[pg.dataset.section])).innerHTML;
 const n=$(".tools .n"),c=+now.dataset.count;n.textContent=c||"";if(pop){n.classList.remove("pop");void n.offsetWidth;n.classList.add("pop")}
};
const post=async(url,body)=>{const r=await fetch(url+".js",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({...body,sections:wanted(),sections_url:location.pathname})}),j=await r.json();if(!r.ok)throw Error(j.description||j.message||toastEl.dataset.error);return j};
const add=async(id,q=1)=>paint((await post(A.add,{items:[{id:+id,quantity:q}]})).sections,1);
const srcImg=t=>{const b=t.closest(".card,.of,.pd,.show,.h3,main");return b&&(b.matches(".show")?$(".d-btl",b):b.matches(".h3")?($(".h3-tabs [aria-pressed=true] img",b)||$(".h3-still",b)):$(".p1,.pkg,.main>img:last-of-type",b))};
const flyAdd=(t,id,q=1)=>{if(t.dataset.st)return;t.dataset.st="busy";
 const job=add(id,q),fail=e=>{delete t.dataset.st;toast(e.message)};
 if(!MO())return job.then(()=>{delete t.dataset.st;open("cart")},fail);
 const flown=new Promise(r=>Motion.fly(srcImg(t)||t,r));
 return Promise.all([job,flown]).then(()=>{t.dataset.st="done";setTimeout(()=>{delete t.dataset.st;open("cart")},520)},fail)};
const change=async(id,quantity)=>{try{paint((await post(A.change,{id,quantity})).sections,1)}catch(e){toast(e.message)}};

/* ---- search ---- */
let st,sc;const start=$("#results")?.innerHTML;
const suggest=q=>{clearTimeout(st);sc?.abort();q=q.trim();if(!q){$("#results").innerHTML=start;return}
 st=setTimeout(async()=>{sc=new AbortController;try{const u=`${A.suggest}?q=${encodeURIComponent(q)}&resources[type]=product&resources[limit]=10&resources[options][unavailable_products]=last&resources[options][fields]=title,product_type,variants.title,vendor,tag,body&section_id=predictive-search`;
  const r=await fetch(u,{signal:sc.signal});if(r.ok)$("#results").innerHTML=$(".res",parse(await r.text())).outerHTML}catch(e){if(e.name!=="AbortError")toast(toastEl.dataset.error)}},180)};

/* ---- hero ---- */
let hs=0,ht,paused=reduce;
const wait=()=>{clearTimeout(ht);if(!paused&&$(".hero"))ht=setTimeout(()=>slide(hs+1),($(".hero").dataset.hero||8)*1000)};
const slide=n=>{const s=$$(".sl");if(!s.length)return;hs=(n+s.length)%s.length;s.forEach((e,i)=>{e.classList.toggle("on",i===hs);e.inert=i!==hs});$$("[data-s]").forEach((b,i)=>i===hs?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current"));if(MO())Motion.slide(s[hs]);wait()};
const setPause=v=>{paused=v;$(".hero")?.classList.toggle("stop",v);const b=$("[data-pause]");if(b){$$("[data-i]",b).forEach(x=>x.hidden=(x.dataset.i==="pause")===v);b.setAttribute("aria-label",v?b.dataset.playLabel:b.dataset.pauseLabel)}wait()};

/* ---- product page ---- */
const S={k:0,q:1};
const setMain=k=>{const t=$$(".thb button"),n=(k+t.length)%t.length,dir=k>=S.k?1:-1;if(!t.length||n===S.k)return;S.k=n;
 const m=$(".main"),old=$(".main>img"),i=old.cloneNode();i.style.viewTransitionName="";i.style.cssText="";i.src=t[n].dataset.img;i.className=t[n].dataset.kind;
 $$(".main>img").slice(0,-1).forEach(x=>x.remove());m.append(i);m.classList.toggle("photo",!!n);
 if(MO())Motion.swap(old,i,dir);else old.remove();$("#gk").textContent=n+1;
 t.forEach((b,j)=>j===n?(b.setAttribute("aria-current","true"),b.scrollIntoView({block:"nearest",inline:"nearest"})):b.removeAttribute("aria-current"))};
const variant=()=>{const pick=$$("[data-opt][aria-pressed=true]").map(b=>b.dataset.value);return $$("template[data-variant]").find(v=>!pick.length||v.dataset.options===pick.join("¦"))};
const setVariant=()=>{const v=variant(),ok=v?.dataset.available==="true",root=$("[data-product]");
 $$("[data-when]").forEach(x=>x.hidden=(x.dataset.when==="in")!==ok);const sb=$(".stick .btn");if(sb)sb.disabled=!ok;
 if(!v)return;$("#bb").replaceChildren(v.content.cloneNode(true));$("#buy-form [name=id]").value=v.dataset.variant;if($("#sp"))$("#sp").textContent=v.dataset.price;
 const k=$$(".thb button").findIndex(b=>b.dataset.variantImage&&b.dataset.variantImage===v.dataset.image);if(k>-1)setMain(k);
 try{history.replaceState(history.state,"",root.dataset.url+"?variant="+v.dataset.variant)}catch{}};
const qty=n=>{S.q=Math.max(1,Math.min(20,n));$("#pq").textContent=S.q;$("#buy-form [name=quantity]").value=S.q};
const buy=(t,how)=>{const id=$("#buy-form [name=id]").value;if(how==="add")return flyAdd(t,id,S.q);
 t.dataset.st="busy";add(id,S.q).then(()=>$("#go-checkout").click(),e=>toast(e.message)).finally(()=>delete t.dataset.st)};

/* ---- collection filters ---- */
let fc;const filter=async()=>{const f=$("[data-filters]"),box=$("[data-collection]"),p=new URLSearchParams([...new FormData(f)].filter(([,v])=>v)),u=f.getAttribute("action")+(`${p}`?"?"+p:""),g=$("#grid");
 fc?.abort();fc=new AbortController;g.setAttribute("aria-busy","true");
 try{const r=await fetch(u+(u.includes("?")?"&":"?")+"section_id="+box.dataset.section,{signal:fc.signal});if(!r.ok)throw Error(toastEl.dataset.error);const d=parse(await r.text());g.innerHTML=$("#grid",d).innerHTML;$("#pages").innerHTML=$("#pages",d).innerHTML;try{history.replaceState(history.state,"",u)}catch{}}
 catch(e){if(e.name==="AbortError")return;toast(e.message)}g.removeAttribute("aria-busy")};

/* ---- rewards calculator ---- */
const calc=()=>{const c=$("#calc");if(!c)return;const v=Math.max(0,+c.value||0),r=+c.dataset.rate,f=n=>n.toLocaleString("en-IN",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});$("#calcout").innerHTML=c.dataset.text.replace("[p]",f(Math.floor(v*r))).replace("[m]","₹"+f(Math.floor(v*r)/100))};

/* ---- dropdowns ---- */
let dt;const drop=k=>{clearTimeout(dt);$$("[data-drop]").forEach(b=>b.setAttribute("aria-expanded",b.dataset.drop===k));$$(".drop-p").forEach(p=>p.classList.toggle("on",p.id==="d-"+k));document.body.classList.toggle("mega",!!k)};
const header=()=>{const bar=$("header.bar");if(!bar)return;
 $$("[data-drop]").forEach(b=>{b.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"&&(e.movementX||e.movementY)&&b.getAttribute("aria-expanded")!=="true"){clearTimeout(dt);dt=setTimeout(()=>drop(b.dataset.drop),90)}});b.addEventListener("pointerleave",()=>b.getAttribute("aria-expanded")!=="true"&&clearTimeout(dt))});
 bar.addEventListener("pointerleave",()=>{clearTimeout(dt);dt=setTimeout(()=>drop(null),220)});
 $$(".drop-p").forEach(p=>p.addEventListener("pointerenter",()=>clearTimeout(dt)));
 $$(".bar nav>a").forEach(l=>l.addEventListener("pointerenter",()=>{clearTimeout(dt);dt=setTimeout(()=>drop(null),120)}));
 bar.addEventListener("focusout",e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))drop(null)});
 $$("[data-peek]").forEach(l=>{const f=()=>$$(".mg-p span").forEach((s,i)=>s.classList.toggle("on",i===+l.dataset.peek));l.addEventListener("pointerenter",f);l.addEventListener("focus",f)})};

/* ---- 3D hero: fetched once the still picture has painted, and skipped on data saver ---- */
const hero3d=()=>{const h=$("[data-h3]");if(!h||navigator.connection?.saveData||!window.WebGL2RenderingContext)return;if(window.AxeonHero)return void AxeonHero(h);
 const get=()=>{if($("#hero3d-js"))return;window.heroPics={};[h.dataset.box,h.dataset.label,...$$("[data-tex]",h).flatMap(b=>Object.values(JSON.parse(b.dataset.tex)))].filter(Boolean).forEach(u=>heroPics[u]=fetch(u).then(r=>r.blob()));const s=document.createElement("script");s.id="hero3d-js";s.src=h.dataset.src;s.onload=()=>{const n=$("[data-h3]");n&&AxeonHero(n)};document.head.append(s)};
 const idle=()=>window.requestIdleCallback?requestIdleCallback(get,{timeout:400}):setTimeout(get,60),pic=$(".h3-still",h);!pic||pic.complete?idle():["load","error"].forEach(x=>pic.addEventListener(x,idle,{once:true}))};

/* ---- events ---- */
document.addEventListener("click",e=>{const t=e.target.closest("a,button,[data-close]");if(!t){if(!e.target.closest("header.bar"))drop(null);return}
 if(!t.closest("header.bar"))drop(null);const d=t.dataset;
 if(t.tagName==="A"){if(t.getAttribute("href")==="#main"){e.preventDefault();$("#main").focus();return}
  if("prod" in d&&!reduce){$$("[style*=view-transition-name]").forEach(x=>x.style.viewTransitionName="");const i=$(".pic img",t.closest(".card"));if(i)i.style.viewTransitionName="prod"}return}
 if("close" in d)return close();
 if(d.open)return open(d.open);
 if(d.add){$$(".pop.on").forEach(x=>x.classList.remove("on"));$$(".add[aria-expanded=true]").forEach(x=>x.setAttribute("aria-expanded","false"));return flyAdd(t.closest(".pop")?$(".add",t.closest(".pic")):t,d.add)}
 if("pop" in d){const p=$(".pop",t.parentNode),o=p.classList.toggle("on");return t.setAttribute("aria-expanded",o)}
 if(d.roll){const[id,k]=d.roll.split("|"),r=document.getElementById(id);return r.scrollBy({left:k*r.firstElementChild.offsetWidth*2,behavior:reduce?"auto":"smooth"})}
 if(d.need){$$("[data-need]").forEach(b=>b.setAttribute("aria-pressed",b===t));$$("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==d.need);return t.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}
 if(d.s)return slide(+d.s);
 if("pause" in d)return setPause(!paused);
 if(d.line){const go=()=>change(d.line,+d.to);if(d.to==="0"&&MO()&&t.closest(".li")){if(d.go)return;d.go=1;return Motion.collapse(t.closest(".li"),go)}return go()}
 if(d.img)return setMain($$(".thb button").indexOf(t));
 if(d.g)return setMain(S.k+ +d.g);
 if(d.opt){$$(`[data-opt="${d.opt}"]`).forEach(b=>b.setAttribute("aria-pressed",b===t));return setVariant()}
 if(d.pq)return qty(S.q+ +d.pq);
 if(d.buy){e.preventDefault();return buy(t,d.buy)}
 if(d.showSize){$$("[data-show-size]").forEach(b=>b.setAttribute("aria-pressed",b===t));$("#show-pr").textContent=d.price;$("#show-add").dataset.add=d.showSize;const ml=parseFloat(d.label);return MO()&&ml&&Motion.size(ml)}
 if(d.h3Size){const w=t.closest(".h3-buy");$$("[data-h3-size]",w).forEach(b=>b.setAttribute("aria-pressed",b===t));const b=$("[data-add]",w);b.dataset.add=d.h3Size;$(".pr",b).textContent=d.price;return}
 if(d.drop)return drop(t.getAttribute("aria-expanded")==="true"?null:d.drop);
 if(d.hint){$("#q").value=d.hint;suggest(d.hint);return $("#q").focus()}
 if("photo" in d){const i=$("#box img"),s=$("img",t);i.src=s.src;i.alt=s.alt;i.width=s.naturalWidth;i.height=s.naturalHeight;return open("box")}
 if("stock" in d){const on=t.getAttribute("aria-pressed")!=="true";t.setAttribute("aria-pressed",on);t.nextElementSibling.disabled=!on;return filter()}
});
document.addEventListener("change",e=>{if(e.target.closest("[data-filters]"))filter()});
document.addEventListener("input",e=>{if(e.target.id==="q")suggest(e.target.value);if(e.target.id==="calc")calc()});
document.addEventListener("submit",e=>{if(e.target.matches("[data-noop],[data-filters]"))e.preventDefault()});
document.addEventListener("pointerover",e=>{const c=e.pointerType==="mouse"&&e.target.closest(".card"),i=c&&$(".p2[data-src]",c);if(i){i.src=i.dataset.src;i.removeAttribute("data-src")}});
let gx;document.addEventListener("pointerdown",e=>{gx=e.target.closest(".main")?e.clientX:null});document.addEventListener("pointerup",e=>{if(gx!=null&&$(".gnav")&&Math.abs(e.clientX-gx)>45)setMain(S.k+(e.clientX<gx?1:-1));gx=null});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$(".drop-p.on")){const b=$("[data-drop][aria-expanded=true]");drop(null);b.focus()}
 const l=$(".dr.on,.srch.on,.lb0.on");if(!l)return;if(e.key==="Escape")return close();
 if(e.key==="Tab"){const f=$$("a[href],button:not([disabled]),input:not([type=hidden])",l).filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f.at(-1);if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
const home=()=>document.body.dataset.template==="index";
const scr=()=>{document.body.classList.toggle("scr",scrollY>40);if(home()&&$(".hero"))document.body.classList.toggle("over",scrollY<120)};
addEventListener("scroll",scr,{passive:true});
/* coming back with the browser's back button: the cart may have changed */
addEventListener("pageshow",e=>{if(e.persisted){close();fetch(`${location.pathname}?sections=${wanted()}`).then(r=>r.json()).then(s=>paint(s)).catch(()=>{})}});
let an=0;if(!reduce)setInterval(()=>{const p=$$(".ann p");if(p.length<2)return;an%=p.length;p.forEach(x=>x.classList.remove("gone"));p[an].classList.replace("on","gone");an=(an+1)%p.length;p[an].classList.add("on")},4500);

/* ---- start, and again whenever the theme editor changes a section ---- */
let io;const boot=first=>{
 if(home()&&!$(".hero"))document.body.classList.remove("home","over");
 hs=0;S.k=0;S.q=1;setPause(paused);calc();scr();
 io?.disconnect();const s=$(".stick");if(s&&$("#ba")){io=new IntersectionObserver(([e])=>s.classList.toggle("on",!e.isIntersecting&&e.boundingClientRect.top<0));io.observe($("#ba"))}
 $$("[data-toast]").forEach(x=>toast(x.textContent));
 window.Motion?.enter?.("",first);hero3d()};
const recs=()=>$$("[data-recommend]").forEach(async b=>{const r=await fetch(b.dataset.recommend).catch(()=>0);if(!r?.ok)return;const f=$("[data-recommend]",parse(await r.text()));if(f)b.innerHTML=f.innerHTML});
header();boot(true);recs();
if(window.Shopify?.designMode){
 const again=()=>{window.Motion?.leave?.();header();boot(false);recs()};
 ["shopify:section:load","shopify:section:reorder","shopify:section:unload"].forEach(x=>document.addEventListener(x,()=>setTimeout(again,50)));
 document.addEventListener("shopify:block:select",e=>{const s=$$(".sl").indexOf(e.target);if(s>-1){setPause(true);slide(s)}});
 document.addEventListener("shopify:section:select",e=>{if($("#cart",e.target))open("cart")});
}
}
