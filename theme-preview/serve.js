/* Preview of the Shopify theme in this repo, without a Shopify login. Also runs on Vercel, through ../api/index.js.
   Run:  node theme-preview/serve.js   then open http://localhost:4321/
   Products and articles come from ../old-preview/data.js and content.js. The cart is pretend; checkout, accounts and forms need Shopify. */
const { Liquid } = require("./liquid.node.js"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, ".."), DATA = path.join(R, "old-preview"), PORT = +process.env.PORT || 4321;
const read = f => fs.readFileSync(path.join(R, f), "utf8"), json = f => JSON.parse(read(f));
const load = (f, names) => new Function(fs.readFileSync(path.join(DATA, f), "utf8") + `;return{${names}}`)();
const D = load("data.js", "P,ORDER"), K = load("content.js", "ARTICLES,POLICIES"), L = json("locales/en.default.json");
const slug = v => String(v ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---- shop data, in Shopify's shapes ---- */
let ids = 1000;
const NEED = { head: "Headache", nose: "Blocked nose", muscle: "Aching muscles", travel: "Motion sickness", bites: "Insect bites", dry: "Dry skin", glow: "Dull skin", hair: "Hair fall" };
const image = n => ({ id: ids++, src: `/img/${n}.webp`, width: 1100, height: 1100, alt: null });
const P = D.ORDER.map(h => D.P.find(p => p.h === h)).map(p => {
  const images = [p.img, ...p.gal].map(image);
  const variants = p.sizes.map(([t, price, was, ok]) => ({ id: ids++, title: t || "Default Title", options: [t || "Default Title"], price: Math.round(price * 100), compare_at_price: was ? Math.round(was * 100) : null, available: !!ok, featured_image: null }));
  const prices = variants.map(v => v.price), first = variants.find(v => v.available) || variants[0];
  const x = { object_type: "product", id: ids++, handle: p.h, title: p.n, url: "/products/" + p.h, vendor: p.brand, type: p.sub, tags: p.needs.map(n => NEED[n]).filter(Boolean), description: `<p>${p.lead}</p>`, images, featured_image: images[0], variants, available: variants.some(v => v.available),
    price: Math.min(...prices), price_min: Math.min(...prices), price_max: Math.max(...prices), price_varies: new Set(prices).size > 1, has_only_default_variant: !p.sizes[0][0], selected_or_first_available_variant: first, first_available_variant: first,
    options: [p.sizes[0][0] ? "Size" : "Title"], options_with_values: [{ name: "Size", position: 1, values: variants.map(v => v.title), selected_value: first.title }],
    metafields: { custom: {}, reviews: p.rate ? { rating: { value: { rating: "" + p.rate[0], scale_max: "5.0" } }, rating_count: { value: p.rate[1] } } : {} } };
  Object.defineProperty(x, "src", { value: p }); variants.forEach(v => Object.defineProperty(v, "product", { value: x })); return x;
});
const by = h => P.find(p => p.handle === h), C = {};
const sale = p => p.variants.some(v => v.available && v.compare_at_price > v.price);
for (const [h, t, d, f] of [
  ["all", "Products", "", () => 1], ["best-sellers", "Best sellers", "", p => P.indexOf(p) < 8],
  ["medicated-oils", "Medicated oils", "", p => p.src.cat === "oils"], ["balms-inhalers", "Balms & inhalers", "", p => p.src.cat === "balms"], ["beauty-skincare", "Beauty & skincare", "", p => p.src.cat === "beauty"],
  ["axe-brand", "Axe Brand", "Medicated oils from Leung Kai Fook, Singapore.", p => p.vendor === "Axe Brand"], ["offers", "Offers", "", sale]]) {
  const products = P.filter(f); C[h] = { handle: h, title: t, url: "/collections/" + h, description: d, products, products_count: products.length };
}
P.forEach(p => p.collections = ["medicated-oils", "balms-inhalers", "beauty-skincare", "axe-brand", "offers"].map(h => C[h]).filter(c => c.products.includes(p)));
const blog = { id: 1, title: "Health & Wellness", url: "/blogs/health-wellness", handle: "health-wellness" };
blog.articles = K.ARTICLES.map(a => ({ object_type: "article", id: ids++, title: a.t, url: "/blogs/health-wellness/" + a.s, handle: a.s, published_at: a.date, content: a.b, author: "Axeon", metafields: { custom: {} }, blog, comments: [] }));
blog.articles_count = blog.articles.length;
const pages = {}, TPL = { "about-us": ["About us", "page.about"], "our-team": ["Our team", "page.team"], gallery: ["Gallery", "page.gallery"], faq: ["FAQ", "page.faq"], "contact-us": ["Contact us", "page.contact"], rewards: ["Rewards", "page.rewards"], partner: ["Partner with us", "page.partner"] };
for (const [h, [t]] of Object.entries(TPL)) pages[h] = { handle: h, title: t, url: "/pages/" + h, content: "" };
for (const [h, v] of Object.entries(K.POLICIES)) pages[h] = { handle: h, title: v[0], url: "/pages/" + h, content: v[1] };

/* ---- pretend cart, kept in a cookie as variant.quantity pairs ---- */
const variantBy = id => P.flatMap(p => p.variants).find(v => v.id === +id);
const cartOf = lines => { const items = lines.map(l => { const v = variantBy(l.id); return { key: v.id + ":x", variant: v, product: v.product, title: v.product.title, url: `${v.product.url}?variant=${v.id}`, quantity: l.q, final_line_price: v.price * l.q, image: v.product.featured_image, properties: [] } });
  return { items, item_count: items.reduce((a, x) => a + x.quantity, 0), total_price: items.reduce((a, x) => a + x.final_line_price, 0), currency: { iso_code: "INR" }, cart_level_discount_applications: [] } };

/* ---- the parts of Liquid that only Shopify has ---- */
const e = new Liquid({ root: [R + "/snippets"], partials: [R + "/snippets"], extname: ".liquid", strictFilters: true, relativeReference: false, cache: false });
const F = (n, f) => e.registerFilter(n, f), money = c => (c / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
F("asset_url", v => "/assets/" + v); F("stylesheet_tag", v => `<link rel="stylesheet" href="${v}">`); F("preload_tag", v => `<link rel="preload" href="${v}" as="font" type="font/woff2" crossorigin>`);
F("image_url", v => v?.src || ""); F("money", c => "₹" + money(c)); F("money_without_currency", money); F("handleize", slug); F("handle", slug);
F("default_errors", () => ""); F("structured_data", v => JSON.stringify({ "@context": "https://schema.org", "@type": v.object_type === "article" ? "Article" : "Product", name: v.title }).replace(/</g, "\\u003c")); F("format_code", v => v);
F("t", function (k, ...a) { let v = k.split(".").reduce((o, x) => o?.[x], L); const o = Object.fromEntries(a.filter(Array.isArray)); if (v === undefined) throw Error("Missing text: " + k); if (typeof v === "object") v = o.count === 1 ? v.one : v.other; return v.replace(/\{\{ *(\w+) *\}\}/g, (_, x) => o[x] ?? "") });
const ignore = n => e.registerTag(n, { parse(t, rem) { while (rem.length) if (rem.shift().name === "end" + n) return; throw Error(n + " not closed") }, render: () => "" });
ignore("schema"); ignore("doc"); e.registerTag("layout", { parse() { }, render: () => "" });
const block = (name, render) => e.registerTag(name, { parse(t, rem) { this.args = t.args; this.tpl = []; const s = this.liquid.parser.parseStream(rem).on("tag:end" + name, () => s.stop()).on("template", x => this.tpl.push(x)).on("end", () => { throw Error(name + " not closed") }); s.start() }, render });
block("form", function* (ctx, em) { const g = n => (this.args.match(new RegExp(`(?:^|[ ,])${n}: *'([^']*)'`)) || [])[1], kind = this.args.match(/'(\w+)'/)[1], at = ["id", "class"].filter(g).map(n => ` ${n}="${g(n)}"`).join("");
  ctx.push({ form: {} }); em.write(`<form method="post" action="${kind === "product" ? "/cart/add" : "/needs-shopify"}"${at}>`); yield this.liquid.renderer.renderTemplates(this.tpl, ctx, em); em.write("</form>"); ctx.pop() });
block("paginate", function* (ctx, em) { ctx.push({ paginate: { pages: 1, current_page: 1, parts: [] } }); yield this.liquid.renderer.renderTemplates(this.tpl, ctx, em); ctx.pop() });

/* ---- sections, groups, pages ---- */
const value = (d, v) => { v ??= d.default ?? null; if (v === null) return null; switch (d.type) { case "product": return by(v) || null; case "collection": return C[v] || null; case "product_list": return v.map(by).filter(Boolean); case "blog": return blog; case "page": return pages[v] || null; case "article": return blog.articles.find(a => a.handle === String(v).split("/").pop()) || null; default: return v } };
const values = (defs, v) => Object.fromEntries((defs || []).filter(d => d.id).map(d => [d.id, value(d, v?.[d.id])]));
const section = async (type, id, x, g) => { const src = read(`sections/${type}.liquid`), s = JSON.parse((src.match(/{%-? *schema *-?%}([\s\S]*?){%-? *endschema/) || [, "{}"])[1]);
  const blocks = (x.block_order || Object.keys(x.blocks || {})).filter(b => !x.blocks[b].disabled).map(b => ({ id: `${id}-${b}`, type: x.blocks[b].type, settings: values(s.blocks?.find(q => q.type === x.blocks[b].type)?.settings, x.blocks[b].settings), shopify_attributes: "" }));
  const scope = { ...g, section: { id, settings: values(s.settings, x.settings), blocks } };
  return `<div id="shopify-section-${id}" class="shopify-section ${s.class || ""}">${await e.parseAndRender(src, scope, { globals: g })}</div>` };
const list = async (j, g) => (await Promise.all(j.order.filter(k => !j.sections[k].disabled).map(k => section(j.sections[k].type, k, j.sections[k], g)))).join("\n");
const globals = (u, lines, o) => { const saved = json("config/settings_data.json").current; return {
  settings: values(json("config/settings_schema.json").flatMap(x => x.settings || []), saved), shop: { name: "Axeon Marketing India", url: "", customer_accounts_enabled: true }, cart: cartOf(lines),
  routes: { root_url: "/", cart_url: "/cart", cart_add_url: "/cart/add", cart_change_url: "/cart/change", predictive_search_url: "/search/suggest", search_url: "/search", account_url: "/account", account_login_url: "/account/login", all_products_collection_url: "/collections/all", product_recommendations_url: "/recommendations/products" },
  request: { path: u.pathname, locale: { iso_code: "en" }, page_type: o.template.name, design_mode: false }, collections: Object.assign(Object.values(C), C), all_products: Object.fromEntries(P.map(p => [p.handle, p])), pages, blogs: { "health-wellness": blog }, canonical_url: u.pathname, content_for_header: '<meta name="robots" content="noindex">', ...o } };
const hits = q => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return w.length ? P.filter(p => { const t = [p.title, p.vendor, p.type, ...p.tags, p.src.lead].join(" ").toLowerCase(); return w.every(x => t.includes(x)) }) : [] };
const route = u => { const s = u.pathname.split("/").filter(Boolean).map(decodeURIComponent), q = u.searchParams, T = (name, title, o = {}, file = name) => ({ name, file, o: { template: { name }, page_title: title, ...o } }), no = () => T("404", "Page not found");
  if (!s.length) return T("index", "Axeon Marketing India");
  if (s[0] === "products") { const p = by(s[1]); if (!p) return no(); const v = p.variants.find(v => v.id === +q.get("variant")); return T("product", p.title, { product: v ? Object.assign(Object.create(p), { selected_or_first_available_variant: v, options_with_values: p.options_with_values.map(o => ({ ...o, selected_value: v.title })) }) : p }) }
  if (s[0] === "collections") { if (!s[1]) return T("list-collections", "Collections"); const c = C[s[1]]; if (!c) return no(); let l = [...c.products], tag;
    if (s[2]) { tag = Object.values(NEED).find(n => slug(n) === s[2]); if (!tag) return no(); l = l.filter(p => p.tags.includes(tag)) }
    const brands = [...new Set(l.map(p => p.vendor))], av = q.getAll("filter.v.availability"), ve = q.get("filter.p.vendor"), sort = q.get("sort_by");
    if (av.length === 1) l = l.filter(p => p.available === (av[0] === "1")); if (ve) l = l.filter(p => p.vendor === ve); if (sort === "price-ascending") l.sort((a, b) => a.price - b.price); if (sort === "price-descending") l.sort((a, b) => b.price - a.price);
    return T("collection", c.title, { current_tags: tag ? [tag] : null, collection: { ...c, products: l, sort_by: sort, default_sort_by: "manual", sort_options: [["manual", "Featured"], ["price-ascending", "Price, low to high"], ["price-descending", "Price, high to low"]].map(([value, name]) => ({ value, name })),
      filters: [{ type: "list", label: "Availability", param_name: "filter.v.availability", values: [["1", "In stock"], ["0", "Out of stock"]].map(([value, label]) => ({ param_name: "filter.v.availability", value, label, active: av.includes(value) })) }, { type: "list", label: "Brand", param_name: "filter.p.vendor", values: brands.map(b => ({ param_name: "filter.p.vendor", value: b, label: b, active: b === ve })) }] } }) }
  if (s[0] === "pages") { const p = pages[s[1]]; return p ? T("page", p.title, { page: p }, TPL[s[1]]?.[1] || "page") : no() }
  if (s[0] === "blogs") { if (s[1] !== blog.handle) return no(); if (!s[2]) return T("blog", blog.title, { blog }); const a = blog.articles.find(a => a.handle === s[2]); return a ? T("article", a.title, { blog, article: a }) : no() }
  if (s[0] === "cart") return T("cart", "Cart"); if (s[0] === "search") { const w = q.get("q") || "", r = hits(w); return T("search", "Search", { search: { performed: !!w, terms: w, results: r, results_count: r.length } }) }
  return no() };
const one = async (id, u, lines, r = route(u), x = {}) => { const g = globals(u, lines, { ...r.o, ...x }); if (["cart-drawer", "predictive-search"].includes(id)) return section(id, id, {}, g); const j = json(`templates/${r.file}.json`); if (!j.sections[id]) throw Error("No section " + id); return section(j.sections[id].type, id, j.sections[id], g) };
const page = async (u, lines) => { const r = route(u), g = globals(u, lines, r.o), parts = { body: await list(json(`templates/${r.file}.json`), g), cart: await section("cart-drawer", "cart-drawer", {}, g), head: await list(json("sections/header-group.json"), g), foot: await list(json("sections/footer-group.json"), g) };
  parts.find = await section("predictive-search", "predictive-search", {}, g);
  const l = read("layout/theme.liquid").replace(/{% section 'cart-drawer' %}/, "@@cart@@").replace(/{% section 'predictive-search' %}/, "@@find@@").replace(/{% sections 'header-group' %}/, "@@head@@").replace(/{% sections 'footer-group' %}/, "@@foot@@"), scope = { ...g, content_for_layout: "@@body@@" };
  return [r.name === "404" ? 404 : 200, (await e.parseAndRender(l, scope, { globals: scope })).replace(/@@(body|cart|head|foot|find)@@/g, (_, k) => parts[k])] };

/* ---- server ---- */
const MT = { ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".woff2": "font/woff2" }, JS = "application/json";
const note = '<!doctype html><meta name="viewport" content="width=device-width"><title>Needs Shopify</title><body style="font:20px/1.5 system-ui;max-width:34em;margin:15vh auto;padding:0 24px"><h1>This part needs Shopify</h1><p>Checkout, customer accounts and forms run on Shopify, so they do not work in this preview. Nothing was sent.</p><p><a href="/">Back to the site</a></p>';
const handler = async (q, a) => {
  const u = new URL(q.url, "http://localhost"), out = (c, b, t = "text/html; charset=utf-8", h = {}) => { a.writeHead(c, { "content-type": t, "cache-control": "no-store", ...h }); a.end(b) };
  try {
    const file = u.pathname.match(/^\/(assets|img)\/([\w./-]+)$/);
    if (file) { const base = file[1] === "assets" ? path.join(R, "assets") : path.join(DATA, "img"), f = path.join(base, file[2]); return f.startsWith(base + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile() ? out(200, fs.readFileSync(f), MT[path.extname(f)] || "application/octet-stream") : out(404, "") }
    if (u.pathname === "/favicon.ico") return out(204, "");
    const lines = ((q.headers.cookie || "").match(/(?:^|; )axeon_cart=([\d.-]*)/)?.[1] || "").split("-").map(x => x.split(".").map(Number)).filter(([id, n]) => variantBy(id) && n > 0).slice(0, 50).map(([id, n]) => ({ id, q: Math.min(n, 999) }));
    const keep = () => a.setHeader("set-cookie", `axeon_cart=${lines.map(l => l.id + "." + l.q).join("-")}; Path=/; HttpOnly; SameSite=Lax`);
    if (/^\/(needs-shopify|account)/.test(u.pathname)) return out(200, note);
    if (q.method === "POST") { let body = q.body ?? ""; if (q.body === undefined) for await (const c of q) { body += c; if (body.length > 1e5) return out(413, "") } if (u.pathname === "/cart") return out(200, note);
      const m = u.pathname.match(/^\/cart\/(add|change)(\.js)?$/); if (!m) return out(404, ""); const f = typeof body === "object" && !Buffer.isBuffer(body) ? body : /json/.test(q.headers["content-type"]) ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(String(body)));
      if (m[1] === "add") for (const i of f.items || [f]) { const v = variantBy(i.id); if (!v?.available) return out(422, JSON.stringify({ description: L.product.sold_out }), JS); const l = lines.find(l => l.id === v.id), n = Math.max(1, +i.quantity || 1); l ? l.q += n : lines.unshift({ id: v.id, q: n }) }
      else { const i = lines.findIndex(l => l.id === parseInt(f.id)); if (i > -1) +f.quantity > 0 ? lines[i].q = Math.floor(+f.quantity) : lines.splice(i, 1) }
      keep(); if (!m[2]) return out(302, "", undefined, { location: "/cart" }); const at = new URL(f.sections_url || "/", "http://localhost"), S = {}; for (const id of String(f.sections || "").split(",").filter(Boolean)) S[id] = await one(id, at, lines); return out(200, JSON.stringify({ sections: S }), JS) }
    if (u.pathname === "/search/suggest") { const w = u.searchParams.get("q") || ""; return out(200, await one("predictive-search", u, lines, route(new URL("/", u)), { predictive_search: { performed: true, terms: w, resources: { products: hits(w).slice(0, 10) } } })) }
    if (u.pathname === "/recommendations/products") { const p = P.find(p => p.id === +u.searchParams.get("product_id")), id = u.searchParams.get("section_id"); if (!p) return out(404, ""); const l = P.filter(x => x !== p && x.available).sort((x, y) => (y.src.cat === p.src.cat) - (x.src.cat === p.src.cat)).slice(0, 4); return out(200, await one(id, u, lines, route(new URL(p.url, u)), { recommendations: { performed: true, products: l, products_count: l.length } })) }
    if (u.searchParams.has("sections")) { const S = {}; for (const id of u.searchParams.get("sections").split(",")) S[id] = await one(id, u, lines); return out(200, JSON.stringify(S), JS) }
    if (u.searchParams.has("section_id")) return out(200, await one(u.searchParams.get("section_id"), u, lines));
    const [c, h] = await page(u, lines); out(c, h);
  } catch (x) { console.error(u.pathname, x.message); out(500, "Preview error: " + x.message.replace(/</g, "&lt;"), "text/plain; charset=utf-8") }
};
if (require.main === module) http.createServer(handler).listen(PORT, "127.0.0.1", () => console.log(`Axeon theme preview: http://localhost:${PORT}/`));
module.exports = handler;
