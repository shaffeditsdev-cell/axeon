/* Opening: letters rise, the X's long leg flies in and hits the target O, returns to the X, and the page opens from the bullseye.
   No libraries. Tap, key or wheel speeds it up.
   axeonIntro(element,{open(),done()}): open() fires as the page starts to show, done() once the overlay is gone. */
window.axeonIntro = (el, o = {}) => {
const root = document.documentElement;
if (!el || !el.animate) { root.classList.remove("intro"); el?.remove(); o.open?.(); o.done?.(); return }
const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)], W = innerWidth, H = innerHeight;
const mark = $(".i-mark"), box = mark.getBoundingClientRect(), u = box.width / 1500, cx = box.left + 1048 * u, cy = box.top + 160 * u;
const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 20;
/* the moments, in milliseconds */
const FLY = 330, HIT = 560, BACK = 760, HOME = 1010, OPEN = 1130, END = 1720;
let rate = 1, t = 0, last = 0, opened = false, hopped = false;
/* one clock drives every part, so a slow page can delay the opening but never put it out of step */
const all = [];
const an = (e, k, o) => { const a = e.animate(k, { fill: "both", ...o }); a.pause(); a.currentTime = 0; all.push([a, t]); return a };
const mv = (x, y, r = 0, s = 1) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
const pop = "cubic-bezier(.2,1.35,.35,1)", dart = "cubic-bezier(.5,0,1,.8)";
el.classList.add("run");
$(".i-fx").setAttribute("viewBox", `0 0 ${W} ${H}`);

/* letters and target */
$$(".i-l").forEach((g, i) => an(g, [{ transform: mv(0, 190), opacity: 0 }, { transform: mv(0, 0), opacity: 1 }], { delay: [0, 45, 90, 170][i], duration: 380, easing: pop }));
an($(".i-ring"), [{ transform: "scale(0)" }, { transform: "scale(1)" }], { delay: 120, duration: 360, easing: pop });
an($(".i-dot"), [{ transform: "scale(0)" }, { transform: "scale(1)" }], { delay: 230, duration: 300, easing: pop });

/* the leg flies in along its own line, tip on the bullseye, quivers, then makes one axe-like turn home */
const X = 563, Y = 144, n = Math.max(1500, H / u), leg = $(".i-leg"), trail = $(".i-trail"), away = mv(X - .537 * n, Y + .843 * n);
an(leg, [{ transform: away }, { transform: mv(X, Y) }], { delay: FLY, duration: HIT - FLY, easing: dart });
an(trail, [{ transform: away, opacity: .8 }, { transform: mv(X, Y), opacity: .8 }], { delay: FLY, duration: HIT - FLY, easing: dart });
an(trail, [{ opacity: .8 }, { opacity: 0 }], { delay: HIT, duration: 120, fill: "forwards" });
an($(".i-spin"), [0, 5, -4, 3, -1.5, 0].map(r => ({ transform: `rotate(${r}deg)` })), { delay: HIT, duration: BACK - HIT });
const hop = [...Array(13).keys()].map(i => { const k = i / 12, e = k * k * (3 - 2 * k); return { transform: mv(X * (1 - e), Y * (1 - e) - Math.sin(Math.PI * k) * 210, -360 * e) } });

/* the hit */
an($(".i-ring"), [{ transform: "scale(1)" }, { transform: "scale(.8)", offset: .14 }, { transform: "scale(1.2)", offset: .42 }, { transform: "scale(.96)", offset: .72 }, { transform: "scale(1)" }], { delay: HIT, duration: 340, fill: "forwards" });
an($(".i-dot"), [{ transform: "scale(1)", fill: "#d8ff6a" }, { transform: "scale(1.9)", fill: "#d8ff6a", offset: .2 }, { transform: "scale(1)", fill: "#0aa650" }], { delay: HIT, duration: 380, fill: "forwards" });
an(mark, [0, 1, -.6, .35, -.15, 0].map(k => ({ transform: mv(9 * k, -14 * k) })), { delay: HIT, duration: 240, fill: "forwards" });
$$(".i-wave").forEach((c, i) => an(c, [{ transform: mv(cx, cy, 0, 130 * u), opacity: .95 }, { transform: mv(cx, cy, 0, (330 + i * 210) * u), opacity: 0 }], { delay: HIT + i * 45, duration: 480, easing: "cubic-bezier(.1,.7,.3,1)", fill: "forwards" }));
an($(".i-sparks"), [{ transform: mv(cx, cy, 0, 170 * u), opacity: 1 }, { transform: mv(cx, cy, 14, 330 * u), opacity: 0 }], { delay: HIT, duration: 380, easing: "cubic-bezier(.1,.8,.3,1)", fill: "forwards" });
an($(".i-x"), [{ transform: mv(0, 0) }, { transform: mv(-14, 18, -3), offset: .3 }, { transform: mv(0, 0) }], { delay: HOME - 10, duration: 200, fill: "forwards" });
an($(".i-tag"), [{ transform: mv(-150, 0), opacity: 0 }, { transform: mv(0, 0), opacity: 1 }], { delay: HOME - 150, duration: 250, easing: "cubic-bezier(.2,.8,.2,1)" });

/* the page opens through the target, and the logo takes its place in the header */
const bg = $(".i-bg"), rings = $$(".i-open");
const hole = r => {
  bg.setAttribute("d", `M0 0H${W}V${H}H0z` + (r > 0 ? `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z` : ""));
  rings.forEach((c, i) => { const q = r * (1 - i * .17); c.style.display = r > 0 ? "block" : "none"; c.setAttribute("r", q); c.setAttribute("stroke-width", Math.min(26, q * .16) / (1 + i * .7)) });
};
rings.forEach(c => { c.setAttribute("cx", cx); c.setAttribute("cy", cy) });
hole(0);
const land = () => {
  opened = true; root.classList.add("landing"); root.classList.remove("intro"); o.open?.();
  const h = [...document.querySelectorAll(".bar .logo img")].find(i => i.offsetWidth);
  if (!h) return an(mark, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
  const b = h.getBoundingClientRect();
  an(mark, [{ transform: mv(0, 0) }, { transform: mv(b.left - box.left, b.top - box.top, 0, b.width / box.width) }], { duration: END - OPEN - 60, easing: "cubic-bezier(.7,0,.2,1)" });
};

const ends = ["pointerdown", "keydown", "wheel"];
const skip = () => { rate = 4 };
ends.forEach(x => addEventListener(x, skip, { passive: true }));
const done = () => { root.classList.remove("landing", "intro"); el.remove(); ends.forEach(x => removeEventListener(x, skip)); o.done?.() };
const tick = now => {
  t += Math.min(last ? now - last : 0, 50) * rate; last = now;
  if (t >= BACK && !hopped) { hopped = true; an(leg, hop, { duration: HOME - BACK }) }
  if (t >= OPEN) { if (!opened) land(); hole(41 * u + (far - 41 * u) * Math.pow(Math.min(1, (t - OPEN) / (END - OPEN)), 2.3)) }
  all.forEach(([a, from]) => a.currentTime = t - from);
  t < END + 40 ? requestAnimationFrame(tick) : done();
};
requestAnimationFrame(tick);
};
