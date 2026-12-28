/* All animation lives here. It reads classes and data attributes only, so the same file
   works unchanged on Liquid markup. With reduced motion, or if GSAP fails, the page is static and complete. */
window.Motion=(()=>{
const root=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
if(!root.classList.contains("mo")||!window.gsap||!window.ScrollTrigger||!window.SplitText){root.classList.remove("mo","intro");return{on:false}}
gsap.registerPlugin(ScrollTrigger,SplitText);gsap.defaults({ease:"power3.out",duration:.9});ScrollTrigger.config({ignoreMobileResize:true});
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
let ctx,lenis,heroTl,floatTw,ro;

/* smooth scrolling, mouse and trackpad only: touch keeps its native feel */
if(fine&&window.Lenis){lenis=new Lenis({lerp:.13,prevent:n=>n.closest?.(".dr,.srch,.drop-p")});lenis.on("scroll",ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
document.addEventListener("load",e=>e.target.tagName==="IMG"&&e.target.classList.add("in"),true);

const lines=(el,o={})=>SplitText.create(el,{type:"lines",mask:"lines",linesClass:"ln",autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:115,duration:1.05,stagger:.09,ease:"expo.out",...o})});

/* ---- hero ---- */
const slide=sl=>{if(!sl||root.classList.contains("intro"))return;heroTl?.revert();floatTw?.kill();
 const h=$(".ht",sl),obj=$(".float",sl),duo=$(".duo",sl);gsap.set($$(".duo,.one"),{y:0});
 heroTl=gsap.context(()=>{lines(h,{delay:.1});
 gsap.from($$(".tx>p,.tx>.cta",sl),{y:34,autoAlpha:0,stagger:.1,delay:.35});
 gsap.from(obj,{rotationY:-58,z:-420,xPercent:22,autoAlpha:0,transformPerspective:1300,transformOrigin:"50% 80%",duration:1.7,ease:"expo.out"});
 if(duo){gsap.from($(".d-box",duo),{xPercent:-42,rotation:-9,duration:1.7,ease:"expo.out"});gsap.from($(".d-btl",duo),{xPercent:78,yPercent:-14,rotation:17,duration:1.9,ease:"expo.out"})}});
 floatTw=gsap.to($(".duo,.one",sl),{y:-13,duration:2.8,ease:"sine.inOut",yoyo:true,repeat:-1,delay:1.6})};
const hero=()=>{const h=$(".hero");if(!h)return;slide($(".sl.on"));
 gsap.timeline({scrollTrigger:{trigger:h,start:"top top",end:"bottom top",scrub:true,onToggle:s=>s.isActive?floatTw?.play():floatTw?.pause()},defaults:{ease:"none"}})
 .to(".hero-in",{scale:.9,yPercent:9,borderRadius:44},0).to(".hero .tx",{y:-150,opacity:0,duration:.45},0).to(".hero .stage",{y:-70,scale:1.14},0).to(".hctl",{opacity:0,duration:.2},0);
 if(fine)h.addEventListener("pointermove",e=>gsap.to($(".sl.on .tilt",h),{rotationY:(e.clientX/innerWidth-.5)*22,rotationX:(.5-e.clientY/innerHeight)*11,x:(e.clientX/innerWidth-.5)*26,transformPerspective:1100,duration:1.1,overwrite:"auto"}))};

/* ---- opening ---- */
const intro=go=>{const el=$("#intro"),L=$(".in-logo"),im=$("img",L),t=$(".logo .lw").getBoundingClientRect(),c=$$("circle",el);gsap.set(".bar .logo",{autoAlpha:0});
 const f=im.getBoundingClientRect();const end=()=>{root.classList.remove("intro");el.remove();gsap.set(".bar .logo",{clearProps:"all"});["pointerdown","keydown","wheel"].forEach(x=>removeEventListener(x,skip))};
 const tl=gsap.timeline({onComplete:end});const skip=()=>tl.timeScale(4);["pointerdown","keydown","wheel"].forEach(x=>addEventListener(x,skip,{passive:true}));
 tl.from(c,{scale:0,transformOrigin:"50% 50%",duration:1.3,stagger:.1,ease:"expo.out"},0)
 .fromTo(im,{clipPath:"inset(0% 100% 0% 0%)",x:-18},{clipPath:"inset(0% 0% 0% 0%)",x:0,duration:.95,ease:"expo.inOut"},.15)
 .to(c,{scale:3.4,opacity:0,transformOrigin:"50% 50%",duration:1.1,stagger:.05,ease:"power2.in"},1.05)
 .to(L,{x:t.left+t.width/2-(f.left+f.width/2),y:t.top+t.height/2-(f.top+f.height/2),scale:t.width/f.width,duration:.95,ease:"expo.inOut"},1.2)
 .to(el,{backgroundColor:"rgba(4,48,31,0)",duration:.6,ease:"power1.inOut"},1.5)
 .add(()=>{root.classList.remove("intro");el.classList.add("out");go()},1.55)};

/* ---- sticky product story ---- */
const show=()=>{const s=$("[data-show]");if(!s)return;const ch=$$(".show-ch",s),bg=$$(".show-bgs i",s),orb=$$(".show-orb li",s),box=$(".show .d-box"),btl=$(".show .d-btl"),drop=$(".drop",s),dots=$$(".show-dots i",s);
 const small=()=>innerWidth<821;gsap.set(ch.slice(1),{autoAlpha:0,y:60});gsap.set(bg.slice(1),{opacity:0});gsap.set(orb,{autoAlpha:0,scale:.2});gsap.set(drop,{autoAlpha:0});
 const cx=(i,el)=>{const p=el.offsetParent;return p.offsetWidth/2-el.offsetLeft-el.offsetWidth/2},cy=(i,el)=>{const p=el.offsetParent;return p.offsetHeight/2-el.offsetTop-el.offsetHeight/2};
 const t=gsap.timeline({defaults:{ease:"power2.inOut",duration:.45},scrollTrigger:{trigger:s,start:"top top",end:"bottom bottom",scrub:.5,invalidateOnRefresh:true}});
 const turn=(a,at)=>t.to(ch[a],{autoAlpha:0,y:-60,duration:.22,ease:"power2.in"},at).to(ch[a+1],{autoAlpha:1,y:0,duration:.3,ease:"power2.out"},at+.24).to(bg[a+1],{opacity:1,duration:.4,ease:"none"},at+.04);
 turn(0,.6);t.to(box,{xPercent:-120,rotationY:-80,rotation:-6,autoAlpha:0,transformPerspective:900},.6).to(btl,{xPercent:-62.7,yPercent:-15,scale:1.1,rotation:8},.66).to(btl,{rotation:0,duration:.3},1.1)
 .fromTo(orb,{x:cx,y:cy,scale:.2,autoAlpha:0,rotation:-50},{x:0,y:0,scale:1,autoAlpha:1,rotation:0,stagger:.06,duration:.42,ease:"power3.out"},.98);
 turn(1,1.72);t.to(orb,{x:cx,y:cy,scale:.2,autoAlpha:0,stagger:.03,duration:.25},1.7).to(btl,{xPercent:()=>small()?-112:-132,rotation:-15,scale:.92},1.8)
 .fromTo(drop,{autoAlpha:0,y:-190,scale:.25},{autoAlpha:1,y:0,scale:1,duration:.5,ease:"power2.in"},1.92).to(drop,{scaleY:.86,scaleX:1.1,transformOrigin:"50% 100%",duration:.08},2.42).to(drop,{scaleY:1,scaleX:1,duration:.12},2.5);
 turn(2,2.78);t.to(drop,{autoAlpha:0,y:150,scale:.4,duration:.28},2.74).to(btl,{xPercent:0,yPercent:0,rotation:0,scale:1},2.84).to(box,{xPercent:0,rotationY:0,rotation:0,autoAlpha:1},2.86).to({},{duration:.4},3.6);
 dots.forEach((d,i)=>t.fromTo(d,{"--p":0},{"--p":1,duration:1,ease:"none"},i));
 gsap.from($(".show-txt",s),{y:90,scrollTrigger:{trigger:s,start:"top 80%",end:"top top",scrub:true},ease:"none"});gsap.from($(".show .tilt"),{y:220,scale:.8,scrollTrigger:{trigger:s,start:"top bottom",end:"top top",scrub:true},ease:"none"});
 if(fine)s.addEventListener("pointermove",e=>gsap.to($(".show .tilt"),{rotationY:(e.clientX/innerWidth-.5)*20,rotationX:(.5-e.clientY/innerHeight)*9,transformPerspective:1100,duration:1,overwrite:"auto"}))};
const size=ml=>{const k=gsap.utils.clamp(.6,1,.6+.4*Math.log(ml/3)/Math.log(56/3));gsap.timeline().to(".show-sz",{scale:k,duration:.75,ease:"back.out(2)"}).fromTo("#show-pr",{yPercent:60,opacity:0},{yPercent:0,opacity:1,duration:.4},0)};

/* ---- scroll reveals, shared by every page ---- */
const REVEAL={".tile":{y:110,scale:.93,rotationX:-9},".card":{y:90,rotationX:-14},".of":{y:100,scale:.95},".rc":{y:80,rotationY:-16},".num":{yPercent:32},".jc":{y:80},".dt":{y:80,scale:.97},".team li":{y:60},".gl button":{y:90,scale:.94},".facts li":{x:50},".tl li":{y:40},".pts,.info,.phs,.flt,form.f":{y:60},"details,.perks li":{y:26}};
const reveals=()=>{for(const [sel,v] of Object.entries(REVEAL)){const els=$$(sel,$("#main"));if(!els.length)continue;gsap.set(els,{autoAlpha:0,transformPerspective:1000,transformOrigin:"50% 100%",...v});
  ScrollTrigger.batch(els,{start:sel===".num"?"top 100%":"top 93%",once:true,onEnter:b=>gsap.to(b,{autoAlpha:1,x:0,y:0,yPercent:0,scale:1,rotationX:0,rotationY:0,duration:1.05,stagger:.08,ease:"expo.out",overwrite:"auto",onComplete:()=>gsap.set(b,{clearProps:"visibility,opacity"})})})}
 $$("#main h1,#main h2,#foot h2").forEach(h=>{if(h.closest(".hero,.show,.info,.st-cap,.dt,.prose"))return;const top=h.getBoundingClientRect().top<innerHeight;SplitText.create(h,{type:"lines",mask:"lines",linesClass:"ln",autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:115,duration:1.1,stagger:.1,ease:"expo.out",scrollTrigger:top?null:{trigger:h,start:"top 90%",once:true}})})});
 $$("[data-par]").forEach(e=>+e.dataset.par&&gsap.fromTo(e,{y:+e.dataset.par},{y:-e.dataset.par,ease:"none",scrollTrigger:{trigger:e.parentNode,start:"top bottom",end:"bottom top",scrub:true}}));
 $$("[data-count]").forEach(e=>{const n=+e.dataset.count,o={v:n>1000?n-60:0};gsap.to(o,{v:n,duration:1.7,ease:"power3.out",scrollTrigger:{trigger:e,start:"top 92%",once:true},onStart:()=>e.textContent=Math.round(o.v),onUpdate:()=>e.textContent=Math.round(o.v),onComplete:()=>e.textContent=n})});
 $$(".draw").forEach(s=>$$("path,circle",s).forEach(p=>{const l=p.getTotalLength()+1;gsap.fromTo(p,{strokeDasharray:l,strokeDashoffset:l},{strokeDashoffset:0,duration:1.4,ease:"power2.inOut",scrollTrigger:{trigger:s,start:"top 88%",once:true}})}));
 $$("[data-rise]").forEach(s=>gsap.fromTo(s,{clipPath:"inset(0% 5% 0% 5% round 56px 56px 0px 0px)"},{clipPath:"inset(0% 0% 0% 0% round 0px 0px 0px 0px)",ease:"none",scrollTrigger:{trigger:s,start:"top bottom",end:"top 35%",scrub:true}}));
 const mq=$(".mq-t");mq&&gsap.fromTo(mq,{xPercent:0},{xPercent:-30,ease:"none",scrollTrigger:{trigger:mq,start:"top bottom",end:"bottom top",scrub:.6}});
 $$("[data-words]").forEach(q=>SplitText.create(q,{type:"words",autoSplit:true,onSplit:s=>gsap.fromTo(s.words,{opacity:.16},{opacity:1,stagger:.1,ease:"none",scrollTrigger:{trigger:q,start:"top 82%",end:"bottom 48%",scrub:true}})}));
 $$("[data-expand]").forEach(x=>{const i=$(".st-img",x);gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:x,start:"top 60%",end:"bottom bottom",scrub:true}}).fromTo(i,{clipPath:"inset(16% 30% 16% 30% round 28px)"},{clipPath:"inset(0% 0% 0% 0% round 0px)",duration:.7},0).fromTo($("img",i),{scale:1.35},{scale:1.02,duration:1},0).fromTo($(".st-cap",x).children,{y:60,autoAlpha:0},{y:0,autoAlpha:1,stagger:.06,duration:.18},.66)});
 const tl=$(".tl");tl&&gsap.fromTo(tl,{"--l":0},{"--l":1,ease:"none",scrollTrigger:{trigger:tl,start:"top 90%",end:"top 45%",scrub:true}});
 const ft=$(".ft .fg");ft&&gsap.fromTo(ft,{y:-70,opacity:.3},{y:0,opacity:1,ease:"none",scrollTrigger:{trigger:".ft",start:"top bottom",end:"bottom bottom",scrub:true}})};

/* ---- pointer: tilt, magnet, button fill, photo zoom ---- */
if(fine){let tilt,mag;const rest=e=>gsap.to(e,{rotationX:0,rotationY:0,"--tx":"0px","--ty":"0px",duration:.8,overwrite:"auto"}),free=e=>gsap.to(e,{x:0,y:0,duration:.8,ease:"elastic.out(1,.45)",overwrite:"auto"});
 document.addEventListener("pointermove",e=>{const T=e.target.closest?.("[data-tilt]"),M=e.target.closest?.("[data-magnet]");
  if(tilt&&tilt!==T)rest(tilt);tilt=T;if(T){const r=T.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,k=+T.dataset.tilt;gsap.to(T,{rotationY:x*k*2,rotationX:-y*k*2,"--tx":x*22+"px","--ty":y*22+"px",transformPerspective:900,duration:.6,overwrite:"auto"});
   const z=$(".main.photo>img.full:last-of-type",T.parentNode);if(z)z.style.transformOrigin=`${(x+.5)*100}% ${(y+.5)*100}%`}
  if(mag&&mag!==M)free(mag);mag=M;if(M){const r=M.getBoundingClientRect();gsap.to(M,{x:(e.clientX-r.left-r.width/2)*.28,y:(e.clientY-r.top-r.height/2)*.38,duration:.5,overwrite:"auto"})}},{passive:true});
 document.addEventListener("pointerover",e=>{const b=e.target.closest?.(".btn");if(b&&!b.contains(e.relatedTarget)){const r=b.getBoundingClientRect();b.style.setProperty("--bx",e.clientX-r.left+"px");b.style.setProperty("--by",e.clientY-r.top+"px")}})}

/* ---- cart, gallery, layers ---- */
const fly=(src,done)=>{const bag=$('.tools [data-open="cart"]'),a=src.getBoundingClientRect(),b=bag.getBoundingClientRect();let g;if(src.tagName==="IMG"){g=src.cloneNode();g.removeAttribute("style");g.removeAttribute("class");g.removeAttribute("srcset");g.src=src.currentSrc||src.src}else{g=document.createElement("i")}
 g.className="fly";const w=Math.min(a.width,260),h=Math.min(a.height,300);Object.assign(g.style,{width:w+"px",height:h+"px",left:a.left+(a.width-w)/2+"px",top:a.top+(a.height-h)/2+"px"});document.body.append(g);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 gsap.timeline({onComplete:()=>{g.remove();done()}}).to(g,{y:-46,scale:1.06,duration:.24,ease:"power2.out"},0).to(g,{x:dx,duration:.62,ease:"power1.in"},.16).to(g,{y:dy,duration:.62,ease:"power3.in"},.2).to(g,{scale:.07,rotation:24,duration:.62,ease:"power2.in"},.18).to(g,{opacity:0,duration:.12},.72)
 .fromTo($("svg",bag),{scale:1},{keyframes:[{scale:1.35,rotation:-10,duration:.14},{scale:.92,rotation:6,duration:.13},{scale:1,rotation:0,duration:.2}]},.78)};
const swap=(o,n,d)=>{gsap.killTweensOf([o,n]);gsap.to(o,{xPercent:-22*d,autoAlpha:0,duration:.6,ease:"power3.inOut",onComplete:()=>o.remove()});gsap.fromTo(n,{clipPath:d>0?"inset(0% 0% 0% 100%)":"inset(0% 100% 0% 0%)",xPercent:16*d},{clipPath:"inset(0% 0% 0% 0%)",xPercent:0,duration:.75,ease:"expo.inOut",clearProps:"clipPath,transform"})};
const layer=id=>{if(id==="cart")gsap.fromTo("#cart .li,#cart .ship,#cart>footer>*",{x:56,autoAlpha:0},{x:0,autoAlpha:1,stagger:.06,duration:.7,delay:.15,ease:"expo.out",clearProps:"transform,opacity,visibility"});if(id==="box")gsap.fromTo("#box img",{scale:.86,autoAlpha:0},{scale:1,autoAlpha:1,duration:.6,ease:"expo.out"})};
const collapse=(li,cb)=>gsap.timeline({onComplete:cb}).to(li,{x:70,autoAlpha:0,duration:.28,ease:"power2.in"}).to(li,{height:0,paddingBlock:0,duration:.28,ease:"power2.inOut"});

const leave=()=>{heroTl?.revert();heroTl=null;floatTw?.kill();ctx?.revert();ctx=null};
const enter=(r,boot)=>{const build=()=>{root.classList.add("rdy");ctx=gsap.context(()=>{show();reveals();const h=()=>hero();root.classList.contains("intro")?intro(h):h()});
  lenis&&(lenis.resize(),lenis.scrollTo(scrollY,{immediate:true,force:true}));ScrollTrigger.refresh();
  ro?.disconnect();let H=$("#main").offsetHeight,t;ro=new ResizeObserver(([e])=>{if(Math.abs(e.contentRect.height-H)<3)return;H=e.contentRect.height;clearTimeout(t);t=setTimeout(()=>ScrollTrigger.refresh(),160)});ro.observe($("#main"))};
 boot?Promise.race([document.fonts.load('600 40px "Anek Latin"'),new Promise(z=>setTimeout(z,900))]).then(build,build):build()};
return{on:true,slide,size,fly,swap,layer,collapse,leave,enter,lock:v=>lenis&&(v?lenis.stop():lenis.start())}
})();
