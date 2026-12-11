/* Consent popup. Nothing optional is loaded until the visitor says yes.
   Two choices: "stats" (GoatCounter visitor statistics) and "google" (Google Fonts font + Google's 3D viewer).
   The choice is saved in this browser (localStorage key "consent") for 12 months, so the popup is not shown again on every visit. */
(function () {
  var KEY = "consent", MAXAGE = 365 * 24 * 3600 * 1000;
  var TXT = {
    sv: { title: "Cookies och externa tjänster",
      text: "Sajten sätter inga cookies. Med ditt tillstånd använder jag anonym besöksstatistik (GoatCounter) och Google-tjänster för typsnittet och 3D-visaren. Då skickas din IP-adress till dessa leverantörer. Du kan ändra dig när som helst under Cookie-inställningar i sidfoten.",
      stats: "Besöksstatistik (GoatCounter)", google: "Google Fonts och 3D-visare",
      reject: "Avvisa alla", save: "Spara val", accept: "Godkänn alla", more: "Läs integritetspolicyn", link: "privacy.html#sv" },
    en: { title: "Cookies and external services",
      text: "This site sets no cookies. With your permission I use anonymous visitor statistics (GoatCounter) and Google services for the font and the 3D viewer. Your IP address is then sent to those providers. You can change your mind at any time under Cookie settings in the footer.",
      stats: "Visitor statistics (GoatCounter)", google: "Google Fonts and 3D viewer",
      reject: "Reject all", save: "Save choices", accept: "Accept all", more: "Read the privacy policy", link: "privacy.html#en" }
  };
  var T = TXT.sv;
  function pick() { T = TXT[(window.I18N && I18N.lang) === "en" ? "en" : "sv"]; }
  pick();

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && typeof v.stats === "boolean" && typeof v.google === "boolean" && Date.now() - v.t < MAXAGE) return v;
    } catch (e) {}
    return null;
  }
  var state = read();
  var loaded = { stats: false, google: false };
  window.CONSENT = { has: function (k) { return !!(state && state[k]); } };

  function loadStats() {
    if (loaded.stats) return; loaded.stats = true;
    var ref = "";
    try { ref = (new URLSearchParams(location.search).get("ref") || "").slice(0, 60); } catch (e) {}
    window.goatcounter = { path: location.pathname };
    if (ref) window.goatcounter.referrer = ref;
    var s = document.createElement("script");
    s.async = true; s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", "https://neilvj.goatcounter.com/count");
    document.head.appendChild(s);
  }
  function loadGoogle() {
    if (loaded.google) return; loaded.google = true;
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500&display=swap";
    document.head.appendChild(l);
  }
  function apply() {
    if (state && state.stats) loadStats();
    if (state && state.google) loadGoogle();
    document.dispatchEvent(new CustomEvent("consentchange"));
  }

  function save(stats, google) {
    var had = state && (state.stats || state.google);
    var withdrew = state && ((state.stats && !stats) || (state.google && !google));
    state = { stats: stats, google: google, t: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    close();
    if (withdrew) { location.reload(); return; }   // scripts already loaded cannot be unloaded
    apply();
  }

  var box = null, lastFocus = null, backdrop = null, blocked = [];
  /* First visit: the page behind the popup is dimmed, blurred and cannot be used until a choice is made.
     Not on the privacy and terms pages, so the policy can be read before choosing. */
  function block() {
    if (backdrop || document.body.classList.contains("legal-page")) return;
    backdrop = document.createElement("div");
    backdrop.className = "consent-backdrop";
    document.body.appendChild(backdrop);
    document.body.style.overflow = "hidden";
    blocked = [].filter.call(document.body.children, function (e) { return e !== backdrop && e !== box && e.tagName !== "SCRIPT" && !e.inert; });
    blocked.forEach(function (e) { e.inert = true; });
  }
  function unblock() {
    if (!backdrop) return;
    backdrop.remove(); backdrop = null;
    blocked.forEach(function (e) { e.inert = false; }); blocked = [];
    document.body.style.overflow = "";
  }
  function close() { if (box) { box.remove(); box = null; } unblock(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function open() {
    if (box) return;
    pick();
    lastFocus = document.activeElement;
    box = document.createElement("div");
    box.className = "consent";
    box.setAttribute("role", "dialog");
    if (!state) box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-labelledby", "consent-title");
    box.innerHTML =
      (window.I18N && !document.body.classList.contains("legal-page") ? '<div class="consent-lang" role="group" aria-label="Språk / Language"><button type="button" data-l="sv" lang="sv" aria-pressed="' + (I18N.lang === "sv") + '">SV</button><button type="button" data-l="en" lang="en" aria-pressed="' + (I18N.lang === "en") + '">EN</button></div>' : '') +
      '<h2 id="consent-title">' + T.title + '</h2><p>' + T.text + '</p>' +
      '<label><input type="checkbox" id="c-stats"> ' + T.stats + '</label>' +
      '<label><input type="checkbox" id="c-google"> ' + T.google + '</label>' +
      '<div class="consent-btns"><button type="button" data-c="reject">' + T.reject + '</button>' +
      '<button type="button" data-c="save">' + T.save + '</button>' +
      '<button type="button" data-c="accept">' + T.accept + '</button></div>' +
      '<a href="' + T.link + '">' + T.more + '</a>';
    box.querySelector("#c-stats").checked = !!(state && state.stats);
    box.querySelector("#c-google").checked = !!(state && state.google);
    box.addEventListener("click", function (e) {
      var lb = e.target.closest("button[data-l]");
      if (lb) { I18N.set(lb.dataset.l); return; }
      var b = e.target.closest("button[data-c]"); if (!b) return;
      var c = b.dataset.c;
      if (c === "accept") save(true, true);
      else if (c === "reject") save(false, false);
      else save(box.querySelector("#c-stats").checked, box.querySelector("#c-google").checked);
    });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && state) close(); });
    document.body.appendChild(box);
    if (!state) block();
    box.querySelector('[data-c="reject"]').focus();
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-consent-open]")) { e.preventDefault(); open(); }
  });

  document.addEventListener("langchange", function () {
    if (!box) return;
    var st = box.querySelector("#c-stats").checked, go = box.querySelector("#c-google").checked;
    var keep = backdrop; box.remove(); box = null; if (keep) { backdrop = null; blocked.forEach(function (e) { e.inert = false; }); blocked = []; keep.remove(); document.body.style.overflow = ""; } open();
    box.querySelector("#c-stats").checked = st; box.querySelector("#c-google").checked = go;
  });

  function start() { if (state) apply(); else open(); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
