/* Builds the page from config.js and the project lists in data/ (see projects.js), plus menu and scroll effects. */

/* Text and pictures changed in the admin app are saved in data/site.js. They are laid over config.js here,
   so a setting that is listed in data/site.js wins over the same setting in config.js. */
(function overlay(to, from) {
  Object.keys(from || {}).forEach((k) => {
    const v = from[k];
    if (v && typeof v === "object" && !Array.isArray(v) && to[k] && typeof to[k] === "object" && !Array.isArray(to[k])) overlay(to[k], v);
    else to[k] = v;
  });
})(SITE, typeof SITE_EDITS === "object" && SITE_EDITS ? SITE_EDITS : {});

const $ = (sel) => document.querySelector(sel);
const T = (key, vars) => I18N.t(key, vars);
/* A setting in the current language (Swedish texts are in SITE.sv); falls back to the English one */
const S = (key) => { const l = I18N.lang; return (l !== "en" && SITE[l] && SITE[l][key] != null && SITE[l][key] !== "") ? SITE[l][key] : SITE[key]; };
/* A project in the current language: p.sv / p.en can override title and text */
const loc = (p) => { const o = p[I18N.lang]; return o && typeof o === "object" ? Object.assign({}, p, o) : p; };

/* Visitor statistics: counts a click as an "event" in GoatCounter (the script is loaded at the bottom of index.html).
   Does nothing if the statistics script is blocked or has not loaded. */
function track(name, title) {
  try {
    if (window.goatcounter && typeof window.goatcounter.count === "function") window.goatcounter.count({ path: name, title: title || name, event: true });
  } catch (err) { /* statistics must never break the page */ }
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

/* ---------- Hero ---------- */
const logoEl = $("#brand-logo");
logoEl.alt = SITE.name + " – back to top";   /* name is not shown next to the logo, but screen readers still get it */
if (SITE.logo) logoEl.src = "images/" + SITE.logo;
else logoEl.remove();
$("#hello").setAttribute("aria-label", S("hello"));
$("#hello").innerHTML = [...S("hello")].map((c, i) => `<span class="hl" aria-hidden="true" style="--i:${i}">${esc(c)}</span>`).join("");
$("#role").textContent = S("role") + " – " + S("tagline");
$("#subtitle").textContent = S("subtitle");
const statLabel = (s, i) => (I18N.lang !== "en" && SITE[I18N.lang] && SITE[I18N.lang].stats && SITE[I18N.lang].stats[i]) || s.label;
$("#stats").innerHTML = SITE.stats
  .map((s, i) => `<div class="stat"><strong>${esc(s.number)}</strong><span>${esc(statLabel(s, i))}</span></div>`)
  .join("");

/* Count-up: numbers in the hero count up once when they scroll into view (skipped for reduced motion) */
(function () {
  const nums = document.querySelectorAll(".stat strong");
  if (!nums.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const COUNT_MS = 1400;   // how long the count takes
  const watcher = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    watcher.unobserve(en.target);
    const el = en.target, end = parseInt(el.dataset.end, 10), t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / COUNT_MS);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));   // eases out
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  nums.forEach((el) => {
    const end = parseInt(el.textContent, 10);
    if (isNaN(end)) return;                       // only plain numbers, e.g. "7"
    el.dataset.end = end;
    el.setAttribute("aria-label", String(end));   // screen readers get the final number straight away
    el.textContent = "0";
    watcher.observe(el);
  });
})();

const heroImg = $("#hero-image");
if (SITE.heroImage) {
  heroImg.innerHTML = `<img src="images/${esc(SITE.heroImage)}" alt="${esc(SITE.heroImageAlt || "")}">`;
} else {
  heroImg.classList.add("empty");
  $(".hero-inner").classList.add("no-image");
}

/* ---------- Big background word: 3D outline on grid paper ----------
   Looks are set in css/theme.css (section 6), the word in config.js.
   The word starts under one letter of "Hello" and runs to the right edge of the content,
   so it is measured and redrawn whenever the window changes size. */
/* Hotend drawing: one markup, used big inside the gap in the word and small under the stats on phones.
   Elements with class "dr" draw themselves in, "fd" fade in (see style.css, section "Hotend"). */
const HOTEND = `<defs><pattern id="hx" patternUnits="userSpaceOnUse" width="14" height="14"><path d="M-2 16L16 -2M-2 -2L16 16" fill="none" style="stroke:var(--color-text);opacity:.5" stroke-width="1.8"/></pattern><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" style="fill:var(--dims-color)" stroke="none"/></marker></defs>
<g class="hd-ink" style="opacity:var(--hero-drawing-opacity);stroke:var(--color-text)" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path class="fd" style="--d:0" d="M180 8V376" stroke-width="1.8" stroke-dasharray="28 8 4 8" opacity=".7"/><path class="dr" pathLength="1" style="--d:0.0" d="M177 8V50"/><path class="dr" pathLength="1" style="--d:0.03" d="M183 8V50"/><rect class="dr" pathLength="1" style="--d:0.1" x="158" y="50" width="44" height="26" rx="3"/><path class="dr" pathLength="1" style="--d:0.21" d="M158 62H202" stroke-width="2"/><rect class="dr" pathLength="1" style="--d:0.24" x="166" y="76" width="28" height="12" rx="0"/><rect class="dr" pathLength="1" style="--d:0.32" x="128" y="88" width="104" height="7" rx="2"/><rect class="dr" pathLength="1" style="--d:0.37" x="128" y="103" width="104" height="7" rx="2"/><rect class="dr" pathLength="1" style="--d:0.43" x="128" y="118" width="104" height="7" rx="2"/><rect class="dr" pathLength="1" style="--d:0.48" x="128" y="133" width="104" height="7" rx="2"/><rect class="dr" pathLength="1" style="--d:0.54" x="128" y="148" width="104" height="7" rx="2"/><rect class="dr" pathLength="1" style="--d:0.59" x="128" y="163" width="104" height="7" rx="2"/><rect class="dr" pathLength="1" style="--d:0.65" x="128" y="178" width="104" height="7" rx="2"/><path class="dr" pathLength="1" style="--d:0.7" d="M166 95V103M166 110V118M166 125V133M166 140V148M166 155V163M166 170V178" stroke-width="2"/><path class="dr" pathLength="1" style="--d:0.7" d="M194 95V103M194 110V118M194 125V133M194 140V148M194 155V163M194 170V178" stroke-width="2"/><rect class="dr" pathLength="1" style="--d:0.73" x="172" y="185" width="16" height="42" rx="0"/><path class="dr" pathLength="1" style="--d:0.84" d="M172 200H188M172 212H188" stroke-width="2"/><rect class="fd" pathLength="1" style="--d:1.05" x="138" y="227" width="86" height="52" rx="3" fill="url(#hx)" stroke="none"/><rect class="dr" pathLength="1" style="--d:0.91" x="138" y="227" width="86" height="52" rx="3"/><rect class="fd" pathLength="1" style="--d:1.12" x="150" y="244" width="62" height="18" rx="9" stroke-dasharray="10 6" stroke-width="2"/><rect class="fd" pathLength="1" style="--d:1.26" x="160" y="279" width="40" height="18" rx="0" fill="url(#hx)" stroke="none"/><rect class="dr" pathLength="1" style="--d:1.12" x="160" y="279" width="40" height="18" rx="0"/><path class="fd" style="--d:1.33" d="M164 297L176.5 336H183.5L196 297Z" fill="url(#hx)" stroke="none"/><path class="dr" pathLength="1" style="--d:1.19" d="M164 297L176.5 336H183.5L196 297Z"/><path class="dr" pathLength="1" style="--d:1.33" d="M96 370H264" stroke-width="4"/></g>
<g class="hd-dims" style="opacity:var(--hero-drawing-opacity);stroke:var(--dims-color);fill:var(--dims-color)" stroke-width="2" stroke-linecap="round"><path class="fd" style="--d:1.4" d="M100 76V336" fill="none" marker-start="url(#ar)" marker-end="url(#ar)"/><path class="fd" style="--d:1.4" d="M92 76H156M92 336H172" fill="none" stroke-dasharray="6 6"/><path class="dr" pathLength="1" style="--d:1.47" d="M200 316H224L244 296H278" fill="none"/><text class="fd" style="--d:1.54" x="66" y="206" font-size="29" letter-spacing="1.5" stroke="none" transform="rotate(-90 66 206)" text-anchor="middle">52.0</text><text class="fd" style="--d:1.54" x="284" y="304" font-size="29" letter-spacing="1.5" stroke="none">Ø0.4</text></g>
<g class="hd-yellow" style="opacity:var(--hero-yellow-opacity)" fill="none" stroke="#F5C518" stroke-width="4.5" stroke-linecap="round"><circle class="fd" style="--d:1.33" cx="180" cy="339" r="6" fill="#F5C518" stroke="none"/><path class="dr" pathLength="1" style="--d:1.4" d="M180 339V356" stroke-width="4"/><path class="dr" pathLength="1" style="--d:1.68" d="M122 356H238" stroke-width="3.2"/><path class="dr" pathLength="1" style="--d:1.54" d="M114 364H246" stroke-width="3.2"/></g>`;
const hotendSvg = (suffix) => `<svg class="hd" viewBox="0 8 360 362" aria-hidden="true" focusable="false">${suffix ? HOTEND.replace(/id="hx"/g, `id="hx${suffix}"`).replace(/url\(#hx\)/g, `url(#hx${suffix})`).replace(/id="ar"/g, `id="ar${suffix}"`).replace(/url\(#ar\)/g, `url(#ar${suffix})`) : HOTEND}</svg>`;
$("#hotend").innerHTML = hotendSvg("");
$("#hero-hotend").innerHTML = hotendSvg("m");

function drawBgWord() {
  const hero = $(".hero"), svg = $("#bgword"), grid = $("#hero-grid"), h1 = $("#hello");
  const word = (SITE.bgWord || "").trim();
  if (!word || !h1.firstChild) { svg.innerHTML = ""; grid.style.opacity = "0"; return; }

  const cs = getComputedStyle(hero);
  const num = (name, fb) => { const v = parseFloat(cs.getPropertyValue(name)); return isNaN(v) ? fb : v; };
  const opacity = num("--bgword-opacity", 0.06), fadeLeft = num("--bgword-fade-left", 0.3);
  const strokeMax = num("--bgword-stroke-width", 5), depthShare = num("--bgword-depth", 0.12);
  const gap = num("--bgword-gap", 14), weight = num("--bgword-weight", 500);
  const small = Math.max(2, num("--grid-small", 12)), large = Math.max(small, num("--grid-large", 60));
  const dimsOpacity = num("--dims-opacity", 0.5);
  const hatch = Math.max(3, num("--bgword-hatch-gap", 5)), hatchWidth = num("--bgword-hatch-width", 0.8);

  /* Where the chosen letter of "Hello" starts, and the line the letters stand on */
  const hr = hero.getBoundingClientRect();
  const letters = h1.querySelectorAll(".hl");
  const idx = Math.max(0, Math.min(letters.length - 1, (SITE.bgWordStartLetter || 1) - 1));
  const x0 = letters[idx].getBoundingClientRect().left - hr.left;
  const probe = document.createElement("span");
  probe.style.cssText = "display:inline-block;width:0;height:0";
  h1.appendChild(probe);
  const helloBase = probe.getBoundingClientRect().bottom - hr.top;
  probe.remove();
  const inner = $(".hero-inner");
  const x1 = inner.getBoundingClientRect().right - parseFloat(getComputedStyle(inner).paddingRight) - hr.left;
  const width = x1 - x0;
  if (width < 40) { svg.innerHTML = ""; grid.style.opacity = "0"; return; }

  /* Letter size that makes the word exactly fill that width */
  const family = getComputedStyle(svg).fontFamily;
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = weight + " 100px " + family;
  /* Optional gap in the word (between M and E) that holds the hotend drawing; the word is resized so it still fills the width */
  const split = SITE.bgWordSplit | 0;
  const useGap = split > 0 && split < word.length && SITE.heroDrawing !== false && window.innerWidth > 800;
  const GAP_K = 0.8;                                    /* gap width as a share of the letter size */
  const m1 = useGap ? ctx.measureText(word.slice(0, split)).width / 100 : 0;
  const total = useGap ? m1 + ctx.measureText(word.slice(split)).width / 100 + GAP_K : ctx.measureText(word).width / 100;
  const fontSize = width / total;
  const gapPx = useGap ? GAP_K * fontSize : 0;
  const capH = (ctx.measureText("H").actualBoundingBoxAscent / 100) * fontSize;
  const top = helloBase + gap, base = top + capH;
  const depth = depthShare * fontSize, steps = Math.max(1, Math.ceil(depth / 1.5));
  const stroke = Math.min(strokeMax, fontSize * 0.03);   /* thinner outline when the word is small (phones) */
  const f = (n) => n.toFixed(1);
  const parts = useGap ? [[word.slice(0, split), 0], [word.slice(split), m1 * fontSize + gapPx]] : [[word, 0]];
  const wt = (x, y, attrs) => parts.map(([t, o]) => `<text x="${f(x + o)}" y="${f(y)}" ${attrs}>${esc(t)}</text>`).join("");

  /* The same grid as the paper, used to fill the front of the letters */
  let pat = `<rect width="${large}" height="${large}" style="fill:var(--color-bg-soft)"/>`;
  for (let k = small; k < large; k += small) {
    pat += `<rect x="${k}" width="1" height="${large}" style="fill:var(--grid-line-small)"/><rect y="${k}" width="${large}" height="1" style="fill:var(--grid-line-small)"/>`;
  }
  pat += `<rect width="1" height="${large}" style="fill:var(--grid-line-large)"/><rect width="${large}" height="1" style="fill:var(--grid-line-large)"/>`;

  /* 3D look: outlines stacked down to the right, grey sides on top of them, then the front face */
  let outlines = "", sides = "";
  for (let i = steps; i >= 1; i--) {
    const x = x0 + (depth / 2) * (i / steps), y = base + depth * (i / steps);
    outlines += wt(x, y, 'fill="none"');
    sides += wt(x, y, 'stroke="none" style="fill:url(#bgword-hatch)"');
  }
  const front = wt(x0, base, 'style="fill:url(#bgword-paper) transparent;paint-order:stroke fill"');

  /* Dimension lines: width under the word, height to the right of it */
  let dims = "";
  const textBottom = $(".hero-text").getBoundingClientRect().bottom - hr.top;
  const dimY = Math.max(base + depth + 44, textBottom + 30), dimX = Math.min(x1 + depth / 2 + 24, hr.width - 14);
  if (dimsOpacity > 0 && dimY + 20 < hr.height) {
    const line = (xa, ya, xb, yb) => `<line x1="${f(xa)}" y1="${f(ya)}" x2="${f(xb)}" y2="${f(yb)}"/>`;
    const label = (x, y, text, turn) => {
      const box = turn ? `<rect x="${f(x - 10)}" y="${f(y - 20)}" width="20" height="40"/>` : `<rect x="${f(x - 32)}" y="${f(y - 10)}" width="64" height="20"/>`;
      const t = turn ? ` transform="rotate(-90 ${f(x)} ${f(y)})"` : "";
      return `<g class="dim-label" stroke="none">${box}<text x="${f(x)}" y="${f(y)}" dy=".35em" text-anchor="middle"${t}>${text}</text></g>`;
    };
    const mid = (x0 + x1) / 2, midY = (top + base) / 2;
    dims = `<g class="bgword-dims" opacity="${dimsOpacity}" style="stroke:var(--dims-color);stroke-width:1">` +
      line(x0, Math.max(base + depth + 14, textBottom + 8), x0, dimY + 10) + line(x1, base + depth + 14, x1, dimY + 10) + line(x0, dimY, x1, dimY) +
      `<polygon points="${f(x0)},${f(dimY)} ${f(x0 + 14)},${f(dimY - 4.5)} ${f(x0 + 14)},${f(dimY + 4.5)}" stroke="none" style="fill:var(--dims-color)"/>` +
      `<polygon points="${f(x1)},${f(dimY)} ${f(x1 - 14)},${f(dimY - 4.5)} ${f(x1 - 14)},${f(dimY + 4.5)}" stroke="none" style="fill:var(--dims-color)"/>` +
      label(mid, dimY, Math.round(width), false) +
      line(dimX, top, dimX, base) +
      `<polygon points="${f(dimX)},${f(top)} ${f(dimX - 4.5)},${f(top + 14)} ${f(dimX + 4.5)},${f(top + 14)}" stroke="none" style="fill:var(--dims-color)"/>` +
      `<polygon points="${f(dimX)},${f(base)} ${f(dimX - 4.5)},${f(base - 14)} ${f(dimX + 4.5)},${f(base - 14)}" stroke="none" style="fill:var(--dims-color)"/>` +
      label(dimX, midY, Math.round(capH), true) + `</g>`;
  }

  /* Hotend drawing: same height as the letters, centred in the gap */
  const hd = $("#hotend");
  if (useGap) {
    const cx = x0 + m1 * fontSize + gapPx / 2;
    hd.style.cssText = `display:block;left:${f(cx - capH * 360 / 362 / 2)}px;top:${f(top)}px;width:${f(capH * 360 / 362)}px;height:${f(capH)}px`;
  } else {
    hd.style.display = "none";
  }

  svg.innerHTML =
    `<defs><pattern id="bgword-paper" patternUnits="userSpaceOnUse" width="${large}" height="${large}">${pat}</pattern>` +
    `<pattern id="bgword-hatch" patternUnits="userSpaceOnUse" width="${hatch}" height="${hatch}"><rect width="${hatch}" height="${hatch}" style="fill:var(--bgword-side-color)"/>` +
    `<path d="M-1 ${hatch + 1}L${hatch + 1} -1M-1 -1L${hatch + 1} ${hatch + 1}" fill="none" style="stroke:var(--bgword-hatch-color);stroke-width:${hatchWidth}"/></pattern></defs>` +
    `<g opacity="${opacity}" font-size="${f(fontSize)}" stroke-linejoin="miter" stroke-miterlimit="3" style="stroke:var(--bgword-stroke-color);stroke-width:${stroke * 2}px">${outlines}${sides}${front}</g>` +
    dims;
  svg.querySelectorAll(".dim-label rect").forEach((r) => (r.style.fill = "var(--color-bg-soft)"));

  /* Word and dimension lines fade in from the left; the grid fades out around the word */
  const fade = `linear-gradient(to right, rgba(0,0,0,${fadeLeft}) ${f(x0)}px, #000 ${f(x0 + width * 0.85)}px)`;
  svg.style.webkitMaskImage = fade; svg.style.maskImage = fade;
  const gridFade = `radial-gradient(ellipse ${f(width * 0.6)}px ${f((capH + depth) * 1.4)}px at ${f((x0 + x1) / 2)}px ${f(top + (capH + depth) / 2)}px, #000 var(--grid-fade-start), transparent 100%)`;
  grid.style.webkitMaskImage = gridFade; grid.style.maskImage = gridFade;
  grid.style.opacity = "1";
}
drawBgWord();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawBgWord);   /* redraw once Inter Tight has loaded */
window.addEventListener("load", drawBgWord);
let bgWordTimer;
window.addEventListener("resize", () => { clearTimeout(bgWordTimer); bgWordTimer = setTimeout(drawBgWord, 100); });

/* ---------- About (English / Swedish) ---------- */
let aboutLang = I18N.lang;
function timeline(title, items, lang) {
  return `<div class="timeline"><h3>${esc(title)}</h3>${items
    .map((i, n) => {
      const t = (lang !== "en" && i[lang]) || {};
      return `<div class="t-item" style="--n:${n}"><div><strong>${esc(t.title || i.title)}</strong><span>${esc(i.place)}</span></div><span class="t-date">${esc(t.date || i.date)}</span></div>`;
    })
    .join("")}</div>`;
}
function renderAbout(lang) {
  aboutLang = lang;
  const t = SITE.aboutText[lang];
  $("#about-eyebrow").textContent = t.eyebrow;
  $("#about-title").textContent = t.heading;
  $("#about-text").innerHTML = t.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
  $("#timelines").innerHTML = timeline(t.experience, SITE.experience, lang) + timeline(t.education, SITE.education, lang);
  ["#about-eyebrow", "#about-title", "#about-text", "#timelines"].forEach((s) => $(s).setAttribute("lang", lang));
  document.querySelectorAll(".lang-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
}
/* ---------- Intern band (same language as About) ---------- */
function renderBand(lang) {
  const t = SITE.band[lang];
  $("#band-title").textContent = t.title;
  $("#band-lead").textContent = t.lead;
  $("#band-points").innerHTML = t.points.map((p) => `<li><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join("");
  $("#band-closing").textContent = t.closing;
  ["#band-title", "#band-lead", "#band-points", "#band-closing"].forEach((s) => $(s).setAttribute("lang", lang));
}

/* The SV / EN switch in the top menu changes the whole site (see applyLang at the end of this file) */
document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => I18N.set(b.dataset.lang)));

const photo = $("#about-photo");
if (SITE.aboutPhoto) {
  photo.innerHTML = `<img src="images/${esc(SITE.aboutPhoto)}" alt="${esc(SITE.name)}">`;
} else {
  photo.classList.add("empty");
}

const banner = $("#about-banner");
if (SITE.aboutBanner) {
  banner.innerHTML = `<img src="images/${esc(SITE.aboutBanner)}" alt="">`;
} else {
  banner.classList.add("empty");
}

/* ---------- Projects (pages of cards with arrows) ---------- */
/* 3D models (.glb in models/) are shown with Google's <model-viewer>. It is only loaded when a project uses one. */
const allProjects = (list) => list.flatMap((x) => (x && x.projects ? x.projects : [x]));
const tagTip = (t) => { const l = I18N.lang; return (l !== "en" && SITE[l] && SITE[l].tagInfo && SITE[l].tagInfo[t]) || (SITE.tagInfo || {})[t]; };
function loadModelViewer() {
  if (!(window.CONSENT && CONSENT.has("google"))) return;   // only after the visitor allows Google services
  if (document.querySelector("script[data-mv]")) return;
  const mv = document.createElement("script");
  mv.type = "module";
  mv.dataset.mv = "1";
  mv.src = "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";
  document.head.appendChild(mv);
}
/* File references can be a bare name ("propeller.jpg") or a path saved by Pages CMS ("/images/propeller.jpg").
   Both end up as a path relative to the site, e.g. "images/propeller.jpg". */
function filePath(folder, v) {
  if (!v) return "";
  v = String(v).trim().replace(/^\.?\//, "");
  return v.includes("/") ? v : folder + "/" + v;
}
const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => (x && typeof x === "object" ? x.image || x.src || "" : x)).filter(Boolean);

const ALLP = [];   /* every project, so the cards can change language without being rebuilt */
function cardHtml(src) {
  const pid = ALLP.push(src) - 1;
  const p = loc(src);
  const img = p.image ? `<img src="${esc(filePath("images", p.image))}" alt="${esc(p.title)}" loading="lazy">`
    : p.model ? `<model-viewer class="card-model" src="${esc(filePath("models", p.model))}" alt="${esc(p.title)}" loading="lazy" interaction-prompt="none" tabindex="-1" aria-hidden="true"></model-viewer>`
    : `<div class="ph"></div>`;
  const icon = p.link ? "↗" : p.video ? "▶" : p.model ? "3D" : p.image ? "+" : "";
  const arrow = icon ? `<span class="card-arrow">${icon}</span>` : "";
  const tags = (p.tags || []).map((t) => {
    const tip = tagTip(t);
    return `<span class="tag" data-tag="${esc(t)}"${tip ? ` data-tip="${esc(tip)}"` : ""}>${esc(t)}</span>`;
  }).join("");
  const camera = p.camera ? `<span class="tag" data-camera data-tip="${esc(T("cam_tip"))}">${esc(p.camera)}</span>` : "";
  const year = p.license ? String(p.licenseYear || new Date().getFullYear()) : "";
  const lic = year ? `<p class="card-license">${esc(T("lic_card", { y: year }))}</p>` : "";
  const inner = `<div class="card-img">${img}${arrow}</div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${lic}<div class="tags">${tags}${camera}</div>`;
  if (p.link) return `<a class="card reveal" data-pid="${pid}" href="${esc(p.link)}" target="_blank" rel="noopener">${inner}</a>`;
  if (p.image || p.video || p.model) {
    return `<button type="button" class="card card--open reveal" data-pid="${pid}" data-title="${esc(p.title)}" data-license="${esc(year)}" data-image="${esc(filePath("images", p.image))}" data-video="${esc(filePath("animation", p.video))}" data-model="${esc(filePath("models", p.model))}" data-gallery="${esc(asList(p.gallery).map((g) => filePath("images", g)).join("|"))}">${inner}</button>`;
  }
  return `<div class="card reveal" data-pid="${pid}">${inner}</div>`;
}

const CHEVRON_L = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEVRON_R = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* Builds one project section: pages of N cards (N = --page-size in theme.css),
   side arrows + dots, swipe/scroll sideways. Rebuilds itself when N changes (e.g. phone). */
function buildPager(el, list, label) {
  el.classList.add("pager");
  if (el._onResize) window.removeEventListener("resize", el._onResize);
  let size = 0;
  let current = 0;

  function pageSize() {
    return parseInt(getComputedStyle(el).getPropertyValue("--page-size"), 10) || 6;
  }

  function render(keepFirstItem) {
    size = pageSize();
    if (!list.length) {
      el.innerHTML = `<div class="grid"><div class="coming-soon reveal visible"><h3>${esc(S("comingSoon"))}</h3>${S("comingSoonText") ? `<p>${esc(S("comingSoonText"))}</p>` : ""}</div></div>`;
      return;
    }
    const pages = [];
    for (let i = 0; i < list.length; i += size) pages.push(list.slice(i, i + size));
    const multi = pages.length > 1;
    el.innerHTML =
      `<div class="pager-track" tabindex="0" role="region" aria-label="${esc(label)}">` +
      pages.map((pg) => `<div class="grid pager-page">${pg.map(cardHtml).join("")}</div>`).join("") +
      `</div>` +
      (multi
        ? `<div class="pager-controls">
             <button type="button" class="pager-btn pager-prev" aria-label="${esc(T("pg_prev"))}">${CHEVRON_L}</button>
             <div class="pager-dots">${pages.map((_, i) => `<button type="button" class="pager-dot" aria-label="${esc(T("pg_page", { i: i + 1, n: pages.length }))}"></button>`).join("")}</div>
             <button type="button" class="pager-btn pager-next" aria-label="${esc(T("pg_next"))}">${CHEVRON_R}</button>
           </div>`
        : "");
    if (keepFirstItem !== undefined) el.querySelectorAll(".reveal").forEach((n) => n.classList.add("visible"));
    if (!multi) return;

    const track = el.querySelector(".pager-track");
    const pageEls = [...el.querySelectorAll(".pager-page")];
    const prev = el.querySelector(".pager-prev");
    const next = el.querySelector(".pager-next");
    const dots = [...el.querySelectorAll(".pager-dot")];
    const padLeft = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;

    function goTo(i, instant) {
      i = Math.max(0, Math.min(pageEls.length - 1, i));
      track.scrollTo({ left: pageEls[i].offsetLeft - padLeft(), behavior: instant ? "instant" : "smooth" });
    }
    function update() {
      let idx = 0, best = Infinity;
      pageEls.forEach((p, i) => {
        const d = Math.abs(p.offsetLeft - padLeft() - track.scrollLeft);
        if (d < best) { best = d; idx = i; }
      });
      current = idx;
      dots.forEach((d, i) => (i === idx ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
      const focused = document.activeElement;
      prev.disabled = idx === 0;
      next.disabled = idx === pageEls.length - 1;
      if ((focused === prev && prev.disabled) || (focused === next && next.disabled)) track.focus({ preventScroll: true });
    }
    let ticking = false;
    track.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; update(); });
    });
    prev.addEventListener("click", () => goTo(current - 1));
    next.addEventListener("click", () => goTo(current + 1));
    dots.forEach((d, i) => d.addEventListener("click", () => goTo(i)));
    if (keepFirstItem !== undefined) goTo(Math.floor(keepFirstItem / size), true);
    update();
  }

  render();
  let resizeTimer;
  el._onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (pageSize() !== size) render(current * size);
    }, 150);
  };
  window.addEventListener("resize", el._onResize);
}
/* A section is either one plain list of projects, or a list of groups ({ group, projects }).
   Groups become text buttons (tabs) above the cards: the first group shows first,
   clicking another button slides its cards in. */
function buildSection(el, list, label) {
  if (!list.some((x) => x && x.projects)) return buildPager(el, list, label);
  const id = (i) => `${el.id}-tab-${i}`;
  el.innerHTML =
    `<div class="tabs reveal" role="tablist" aria-label="${esc(label)}">` +
    list.map((g, i) => `<button type="button" class="tab" role="tab" id="${id(i)}" data-group="${esc(g.group)}" aria-controls="${id(i)}-panel">${esc(I18N.group(g.group))}</button>`).join("") +
    `</div><div class="tabs-view"><div class="tabs-track">` +
    list.map((g, i) => `<div class="tab-panel" role="tabpanel" id="${id(i)}-panel" aria-labelledby="${id(i)}"><div class="sub-grid"></div></div>`).join("") +
    `</div></div>`;
  const view = el.querySelector(".tabs-view"), track = el.querySelector(".tabs-track");
  const tabs = [...el.querySelectorAll(".tab")], panels = [...el.querySelectorAll(".tab-panel")];
  panels.forEach((p, i) => buildPager(p.querySelector(".sub-grid"), list[i].projects || [], `${label}: ${list[i].group}`));

  let current = 0;
  const fit = () => { view.style.height = panels[current].offsetHeight + "px"; };   /* the box is as tall as the open group */
  function show(i) {
    current = i;
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.inert = k !== i; });                              /* hidden groups cannot be tabbed into */
    track.style.transform = `translateX(${-100 * i}%)`;
    fit();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(i));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      show(n);
      tabs[n].focus();
    });
  });
  if ("ResizeObserver" in window) { const ro = new ResizeObserver(fit); panels.forEach((p) => ro.observe(p)); }
  window.addEventListener("resize", fit);
  window.addEventListener("load", fit);
  show(0);
}
/* Projects are read from the JSON files listed in projects.js (edited in the admin app or Pages CMS). */
async function loadList(file) {
  try {
    const r = await fetch(file, { cache: "no-cache" });
    if (!r.ok) throw new Error(r.status);
    const list = await r.json();
    return (Array.isArray(list) ? list : []).filter((p) => p && p.title);
  } catch (err) {
    console.warn("Could not load " + file, err);
    return [];
  }
}
async function loadSection(groups) {
  const lists = await Promise.all(groups.map((g) => loadList(g.file)));
  if (groups.length === 1 && !groups[0].group) return lists[0];
  return groups.map((g, i) => ({ group: g.group, projects: lists[i] }));
}
(async function () {
  const [school, personal] = await Promise.all([loadSection(PROJECT_SECTIONS.school), loadSection(PROJECT_SECTIONS.personal)]);
  const hasModels = [...allProjects(school), ...allProjects(personal)].some((p) => p.model);
  if (hasModels) { loadModelViewer(); document.addEventListener("consentchange", loadModelViewer); }
  buildSection($("#school-grid"), school, T("lab_school"));
  buildSection($("#personal-grid"), personal, T("lab_personal"));
  relabel();
  document.querySelectorAll("#school-grid .reveal, #personal-grid .reveal").forEach((n) => io.observe(n));
})();

/* ---------- Viewer (click a card to enlarge the image, play the video or open the 3D model) ---------- */
const box = document.createElement("div");
box.className = "lightbox";
box.setAttribute("role", "dialog");
box.setAttribute("aria-modal", "true");
box.innerHTML = `<button type="button" class="lightbox-close" data-i18n-aria="lb_close" aria-label="${esc(T("lb_close"))}">×</button>
  <button type="button" class="lightbox-nav lightbox-prev" data-i18n-aria="lb_prev" aria-label="${esc(T("lb_prev"))}">${CHEVRON_L}</button>
  <div class="lightbox-body"></div>
  <button type="button" class="lightbox-nav lightbox-next" data-i18n-aria="lb_next" aria-label="${esc(T("lb_next"))}">${CHEVRON_R}</button>
  <div class="lightbox-caption"></div>`;
document.body.appendChild(box);
const boxBody = box.querySelector(".lightbox-body");
const boxCap = box.querySelector(".lightbox-caption");
let lastFocus = null;
let shots = [], shotAt = 0, shotTitle = "", shotLic = "";   /* everything in the open project: 3D model, video, card image and gallery pictures, in that order */

/* Caption under the picture; designs marked with a licence get the full licence notice under it */
function setCap(text) {
  boxCap.textContent = text;
  if (shotLic) {
    const n = document.createElement("p");
    n.className = "license-note";
    n.innerHTML = T("lic_full", { y: shotLic });
    boxCap.appendChild(n);
  }
}
function showShot(i) {
  shotAt = (i + shots.length) % shots.length;
  const s = shots[shotAt];
  if (s.t === "model") {
    boxBody.innerHTML = `<model-viewer class="lightbox-model" src="${esc(s.src)}" alt="${esc(shotTitle)}" camera-controls auto-rotate shadow-intensity="1" touch-action="none"></model-viewer>`;
  } else if (s.t === "video") {
    boxBody.innerHTML = `<video src="${esc(s.src)}" ${s.poster ? `poster="${esc(s.poster)}"` : ""} aria-label="${esc(shotTitle)}" controls autoplay loop playsinline></video>`;
  } else {
    boxBody.innerHTML = `<img src="${esc(s.src)}" alt="${esc(T("lb_img", { title: shotTitle, i: shotAt + 1, n: shots.length }))}">`;
  }
  setCap(shotTitle + (s.t === "model" ? T("lb_model") : "") + (shots.length > 1 ? ` – ${shotAt + 1} / ${shots.length}` : ""));
}
function openViewer(card) {
  const { title, image, video, model, gallery } = card.dataset;
  /* Every kind of media goes into one list, so the arrows reach all of it (a video no longer hides the pictures) */
  shots = [];
  if (model) shots.push({ t: "model", src: model });
  if (video) shots.push({ t: "video", src: video, poster: image });
  [image, ...(gallery ? gallery.split("|") : [])].filter(Boolean).forEach((src) => shots.push({ t: "img", src }));
  shotTitle = title;
  shotLic = card.dataset.license || "";
  box.classList.toggle("has-license", !!shotLic);
  box.classList.toggle("has-nav", shots.length > 1);
  showShot(0);
  track("project: " + title, "Opened project: " + title);
  lastFocus = card;
  box.classList.add("open");
  document.body.style.overflow = "hidden";
  box.querySelector(shots.length > 1 ? ".lightbox-next" : ".lightbox-close").focus();
}
/* Swipe left / right on a phone (not on the 3D model, where a swipe turns the model) */
let swipeX = null;
boxBody.addEventListener("touchstart", (e) => { swipeX = e.target.closest("model-viewer") ? null : e.touches[0].clientX; }, { passive: true });
boxBody.addEventListener("touchend", (e) => {
  if (swipeX === null || shots.length < 2) return;
  const dx = e.changedTouches[0].clientX - swipeX;
  swipeX = null;
  if (Math.abs(dx) > 50) showShot(shotAt + (dx < 0 ? 1 : -1));
}, { passive: true });
function closeViewer() {
  box.classList.remove("open");
  boxBody.innerHTML = "";          // also stops the video
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".tags")) { e.preventDefault(); return; }   /* the tool capsules are labels, not buttons */
  const card = e.target.closest(".card--open");
  if (card) return openViewer(card);
  if (!box.classList.contains("open")) return;
  if (e.target.closest(".license-note a[href=\"#contact\"]")) { closeViewer(); return; }   /* then the page jumps to Contact */
  if (e.target.closest(".lightbox-prev")) return showShot(shotAt - 1);
  if (e.target.closest(".lightbox-next")) return showShot(shotAt + 1);
  if (e.target === box || e.target.closest(".lightbox-close")) closeViewer();
});
document.addEventListener("keydown", (e) => {
  if (!box.classList.contains("open")) return;
  if (e.key === "Escape") closeViewer();
  else if (shots.length > 1 && e.key === "ArrowLeft") showShot(shotAt - 1);
  else if (shots.length > 1 && e.key === "ArrowRight") showShot(shotAt + 1);
});

/* ---------- Band and contact ---------- */
const hasMail = !!SITE.contact.email;
if (hasMail) $("#nav-cta").setAttribute("data-contact", "");   // opens the message popup

function buildLinks() {
const links = [];
if (hasMail) links.push(`<button type="button" class="btn btn--dark btn--glow" data-contact><span>${esc(T("btn_msg"))}</span></button>`);
if (SITE.contact.linkedin) links.push(`<a class="btn btn--line" href="${esc(SITE.contact.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>`);
const dc = (SITE.contact.discord || "").trim();
if (dc) {
  links.push(/^https?:\/\//i.test(dc)
    ? `<a class="btn btn--line" href="${esc(dc)}" target="_blank" rel="noopener">Discord ↗</a>`
    : `<button type="button" class="btn btn--line" data-copy="${esc(dc)}">Discord: ${esc(dc)}</button>`);
}
/* Extra buttons added in the admin app (label + web address), same look as LinkedIn */
(Array.isArray(SITE.contact.links) ? SITE.contact.links : []).forEach((l) => {
  if (l && l.label && /^https?:\/\//i.test(String(l.url || "").trim())) {
    links.push(`<a class="btn btn--line" href="${esc(String(l.url).trim())}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`);
  }
});
if (SITE.cv) {
  links.push(`<a class="btn btn--line" href="documents/${encodeURI(SITE.cv)}" download>${esc(S("cvLabel") || "Download CV")}</a>`);
}
$("#contact-list").innerHTML = links.join("");
}
buildLinks();
/* Ripple on the other contact buttons */
$("#contact-list").addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".btn--line");
  if (!b) return;
  const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2;
  const dot = document.createElement("span");
  dot.className = "ripple";
  dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
  b.appendChild(dot);
  dot.addEventListener("animationend", () => dot.remove());
});
/* Links wait a moment so the ripple can be seen before the new tab / download starts */
$("#contact-list").addEventListener("click", (e) => {
  const a = e.target.closest("a.btn--line");
  if (!a || a.dataset.go) return;
  if (a.hasAttribute("download")) track("cv-download", "Downloaded the CV");
  else { const name = a.textContent.replace("↗", "").trim(); track("contact: " + name, "Clicked contact button: " + name); }
  e.preventDefault();
  if (!a.querySelector(".ripple")) {
    const r = a.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2;
    const dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.cssText = `width:${size}px;height:${size}px;left:${r.width / 2 - size / 2}px;top:${r.height / 2 - size / 2}px`;
    a.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove());
  }
  setTimeout(() => {
    if (a.target === "_blank") window.open(a.href, "_blank", "noopener");
    else { a.dataset.go = "1"; a.click(); delete a.dataset.go; }
  }, 450);
});
$("#footer-text").innerHTML = "© " + new Date().getFullYear() + " " + esc(SITE.name) + ' · <a href="privacy.html" data-i18n="ft_privacy"></a> · <a href="terms.html" data-i18n="ft_terms"></a> · <button type="button" class="linklike" data-consent-open data-i18n="ft_cookie"></button>';

/* ---------- Hamburger menu ---------- */
const toggle = $("#menu-toggle");
const nav = $("#nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    nav.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", false);
  }
});

/* ---------- Timeline lines draw in when About scrolls into view ---------- */
(function () {
  const tl = $("#timelines");
  if (!tl || !("IntersectionObserver" in window)) { tl && tl.classList.add("drawn"); return; }
  const w = new IntersectionObserver((en) => { if (en[0].isIntersecting) { tl.classList.add("drawn"); w.disconnect(); } }, { threshold: 0.25 });
  w.observe(tl);
})();

/* ---------- Scroll reveal ---------- */
document.querySelectorAll(".section-head, .about-grid, .about-banner, .band .container, .contact-list").forEach((n) => n.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } }),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((n) => io.observe(n));

/* ---------- Message popup ---------- */
const MAIL = SITE.contact.email || "";
const modal = document.createElement("div");
modal.className = "contact-modal";
modal.setAttribute("role", "dialog");
modal.setAttribute("aria-modal", "true");
modal.setAttribute("data-i18n-aria", "f_aria");
modal.innerHTML = `
  <div class="contact-box">
    <button type="button" class="contact-close" data-i18n-aria="f_close" aria-label="Stäng">×</button>
    <h3 data-i18n="f_title">Skicka ett meddelande till mig</h3>
    <form id="contact-form">
      <label><span data-i18n="f_to">Till</span><input type="text" id="cf-to" value="${esc(MAIL)}" readonly></label>
      <label><span data-i18n="f_name">Ditt namn</span><input type="text" id="cf-name" autocomplete="name" required></label>
      <label><span data-i18n="f_email">Din e-post</span><input type="email" id="cf-email" autocomplete="email" required></label>
      <label><span data-i18n="f_msg">Meddelande</span><textarea id="cf-message" rows="6" required></textarea></label>
      <p class="cf-note" data-i18n-html="f_note"></p>
      <input type="text" id="cf-bot" class="cf-bot" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button type="submit" class="btn btn--dark" id="cf-send" data-i18n="f_send">Skicka</button>
      <p class="cf-status" id="cf-status" role="status"></p>
    </form>
  </div>`;
document.body.appendChild(modal);

const cForm = modal.querySelector("#contact-form");
const cStatus = modal.querySelector("#cf-status");
const cSend = modal.querySelector("#cf-send");
let cLastFocus = null;

const SUBJECT = "Message from your portfolio";
function openGmail(body) {
  const b = body ? "&body=" + encodeURIComponent(body) : "";
  const url = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(MAIL) + "&su=" + encodeURIComponent(SUBJECT) + b;
  const w = window.open(url, "composeMail", "popup=yes,width=760,height=720");
  if (!w) window.location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(SUBJECT) + b;
}
// Always ONE popup: with a form key it is our own message form,
// without one it is a Gmail compose window with your address already filled in.
function startContact() {
  track("message-opened", "Opened the message form");
  if (SITE.contact.formKey) openContact();
  else openGmail("");
}

function openContact() {
  cLastFocus = document.activeElement;
  cStatus.textContent = "";
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
  modal.querySelector("#cf-name").focus();
}
function closeContact() {
  modal.classList.remove("open");
  document.body.style.overflow = "";
  if (cLastFocus && cLastFocus.focus) cLastFocus.focus();
}

document.addEventListener("click", (e) => {
  const opener = e.target.closest("[data-contact]");
  if (opener) { e.preventDefault(); return startContact(); }
  if (modal.classList.contains("open") && (e.target === modal || e.target.closest(".contact-close"))) closeContact();

  const copy = e.target.closest("[data-copy]");
  if (copy) {
    const text = copy.dataset.copy, old = copy.textContent;
    const done = () => { copy.textContent = T("copied") + text; setTimeout(() => (copy.textContent = old), 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("open")) closeContact();
});

cForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (modal.querySelector("#cf-bot").value) return;            // spam trap
  const name = modal.querySelector("#cf-name").value.trim();
  const email = modal.querySelector("#cf-email").value.trim();
  const message = modal.querySelector("#cf-message").value.trim();
  const subject = "Message from your portfolio";

  if (SITE.contact.formKey) {
    // Sends straight to your inbox through web3forms.com
    cSend.disabled = true;
    cStatus.textContent = T("f_sending");
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: SITE.contact.formKey, subject, from_name: name, name, email, message })
      });
      const j = await r.json();
      if (!j.success) throw new Error(j.message || "failed");
      cStatus.textContent = T("f_ok");
      track("message-sent", "Sent a message");
      cForm.reset();
      setTimeout(closeContact, 2200);
    } catch (err) {
      cStatus.textContent = T("f_fail", { mail: MAIL });
    }
    cSend.disabled = false;
  } else {
    openGmail(message + "\n\n— " + name + " (" + email + ")");
    closeContact();
  }
});


/* ---------- Keep keyboard focus inside an open popup ---------- */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Tab") return;
  const open = document.querySelector(".contact-modal.open, .lightbox.open");
  if (!open) return;
  const items = [...open.querySelectorAll("button, input, textarea, video[controls], model-viewer[camera-controls], a[href]")]
    .filter((el) => !el.disabled && el.tabIndex !== -1 && el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (!open.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
  else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});


/* ---------- Language: everything that is built by script changes here when the SV / EN switch is used ---------- */
function relabel() {
  [["#school-grid", "lab_school"], ["#personal-grid", "lab_personal"]].forEach(([sel, key]) => {
    const root = $(sel);
    if (!root) return;
    const base = T(key);
    const tl = root.querySelector(".tabs");
    if (tl) tl.setAttribute("aria-label", base);
    root.querySelectorAll(".pager-track").forEach((tr) => {
      const panel = tr.closest(".tab-panel");
      const tab = panel && root.querySelector("#" + panel.getAttribute("aria-labelledby"));
      tr.setAttribute("aria-label", tab ? base + ": " + tab.textContent : base);
    });
    root.querySelectorAll(".pager-prev").forEach((b) => b.setAttribute("aria-label", T("pg_prev")));
    root.querySelectorAll(".pager-next").forEach((b) => b.setAttribute("aria-label", T("pg_next")));
    root.querySelectorAll(".pager-dots").forEach((d) => {
      const dots = d.querySelectorAll(".pager-dot");
      dots.forEach((b, i) => b.setAttribute("aria-label", T("pg_page", { i: i + 1, n: dots.length })));
    });
    root.querySelectorAll(".coming-soon").forEach((c) => {
      c.querySelector("h3").textContent = S("comingSoon");
      const p = c.querySelector("p");
      if (p) p.textContent = S("comingSoonText");
    });
  });
}
function applyLang() {
  const lang = I18N.lang;
  I18N.apply();
  renderAbout(lang);
  renderBand(lang);
  /* hero */
  $("#hello").setAttribute("aria-label", S("hello"));
  $("#hello").innerHTML = [...S("hello")].map((c, i) => `<span class="hl" aria-hidden="true" style="--i:${i}">${esc(c)}</span>`).join("");
  $("#role").textContent = S("role") + " – " + S("tagline");
  $("#subtitle").textContent = S("subtitle");
  document.querySelectorAll("#stats .stat span").forEach((el, i) => { el.textContent = statLabel(SITE.stats[i], i); });
  ["#hello", "#role", "#subtitle", "#stats"].forEach((s) => $(s).setAttribute("lang", lang));
  drawBgWord();
  /* project cards */
  document.querySelectorAll("[data-pid]").forEach((card) => {
    const p = loc(ALLP[card.dataset.pid]);
    const h = card.querySelector("h3"), tx = card.querySelector("p"), im = card.querySelector("img");
    if (h) h.textContent = p.title;
    if (tx) tx.textContent = p.text;
    if (im) im.alt = p.title;
    if (card.dataset.title !== undefined) card.dataset.title = p.title;
    card.querySelectorAll(".tag[data-tag]").forEach((t) => { const tip = tagTip(t.dataset.tag); if (tip) t.dataset.tip = tip; });
    card.querySelectorAll(".tag[data-camera]").forEach((t) => { t.dataset.tip = T("cam_tip"); });
  });
  document.querySelectorAll(".tab[data-group]").forEach((t) => { t.textContent = I18N.group(t.dataset.group); });
  relabel();
  /* contact and footer */
  buildLinks();
  if (modal.classList.contains("open")) cStatus.textContent = "";
}
document.addEventListener("langchange", applyLang);
applyLang();
