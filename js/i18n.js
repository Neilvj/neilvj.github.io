/* Site language: Swedish is the main language, English is the second one (SV / EN switch in the top menu).
   The chosen language is only kept while the page is open (nothing is stored in the browser).
   Open the site in English with ?lang=en; the privacy and terms pages use #sv / #en.
   Static texts in the HTML carry data-i18n="key" (Swedish is written in the HTML itself); the words are listed here. */
(function () {
  var D = {
    sv: {
      nav_about: "Om mig", nav_school: "Skolprojekt", nav_personal: "Egna projekt", nav_contact: "Kontakt",
      school_h: "Skolprojekt", school_p: "Kursarbeten och experiment.",
      personal_eb: "På min fritid", personal_h: "Egna projekt", personal_p: "Saker jag konstruerar och printar åt mig själv.",
      contact_eb: "Kontakt", contact_h: "Låt oss prata",
      lang_group: "Språk", lang_sv: "Svenska", lang_en: "English",
      btn_msg: "Skicka ett meddelande",
      f_aria: "Skicka ett meddelande", f_title: "Skicka ett meddelande till mig", f_to: "Till", f_name: "Ditt namn", f_email: "Din e-post", f_msg: "Meddelande", f_send: "Skicka", f_close: "Stäng",
      f_note: 'Ditt namn, din e-post och ditt meddelande skickas till mig så att jag kan svara. <a href="{priv}" target="_blank" rel="noopener">Integritet</a>',
      f_sending: "Skickar…", f_ok: "Tack! Ditt meddelande är skickat.", f_fail: "Det gick inte att skicka. Försök igen eller mejla {mail}.",
      copied: "Kopierat: ",
      lb_close: "Stäng", lb_prev: "Föregående bild", lb_next: "Nästa bild", lb_img: "{title}, bild {i} av {n}", lb_model: " – dra för att rotera, scrolla eller nyp för att zooma",
      pg_prev: "Föregående projekt", pg_next: "Nästa projekt", pg_page: "Sida {i} av {n}",
      lab_school: "Skolprojekt", lab_personal: "Egna projekt",
      ft_privacy: "Integritet och cookies", ft_terms: "Villkor", ft_cookie: "Cookie-inställningar",
      cam_tip: "Kameran som användes för skanningen.",
      lic_card: "© {y} Neil Ramnarine · CC BY-NC-ND 4.0",
      lic_full: '© {y} Neil Ramnarine. Licensierad under <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-ND 4.0</a>. Fri att ladda ner och printa för personligt, icke-kommersiellt bruk. Försäljning av prints, vidaredistribution av filer och annan kommersiell användning kräver en separat kommersiell licens – <a href="#contact">kontakta mig för licensfrågor</a> (<a href="mailto:neilvj.inbox@gmail.com">neilvj.inbox@gmail.com</a>).',
      doc_title: "Neil Ramnarine – student i 3D-printteknik | Portfolio"
    },
    en: {
      nav_about: "About", nav_school: "School Projects", nav_personal: "Personal Projects", nav_contact: "Contact",
      school_h: "School Projects", school_p: "Course work and experiments.",
      personal_eb: "On my own time", personal_h: "Personal Projects", personal_p: "Things I design and print for myself.",
      contact_eb: "Contact", contact_h: "Let's talk",
      lang_group: "Language", lang_sv: "Svenska", lang_en: "English",
      btn_msg: "Send me a message",
      f_aria: "Send a message", f_title: "Send me a message", f_to: "To", f_name: "Your name", f_email: "Your email", f_msg: "Message", f_send: "Send", f_close: "Close",
      f_note: 'Your name, email and message are sent to me to answer you. <a href="{priv}" target="_blank" rel="noopener">Privacy</a>',
      f_sending: "Sending…", f_ok: "Thanks! Your message was sent.", f_fail: "Could not send. Please try again or email {mail}.",
      copied: "Copied: ",
      lb_close: "Close", lb_prev: "Previous image", lb_next: "Next image", lb_img: "{title}, image {i} of {n}", lb_model: " – drag to rotate, scroll or pinch to zoom",
      pg_prev: "Previous projects", pg_next: "Next projects", pg_page: "Page {i} of {n}",
      lab_school: "School projects", lab_personal: "Personal projects",
      ft_privacy: "Privacy & cookies", ft_terms: "Terms", ft_cookie: "Cookie settings",
      cam_tip: "The camera used for this scan.",
      lic_card: "© {y} Neil Ramnarine · CC BY-NC-ND 4.0",
      lic_full: '© {y} Neil Ramnarine. Licensed under <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-ND 4.0</a>. Free to download and print for personal, non-commercial use only. Selling prints, redistributing files or any other commercial use requires a separate commercial license – <a href="#contact">contact me for licensing</a> (<a href="mailto:neilvj.inbox@gmail.com">neilvj.inbox@gmail.com</a>).',
      doc_title: "Neil Ramnarine – 3D printing technology student | Portfolio"
    }
  };
  var GROUPS = { sv: { Scanning: "Skanning" }, en: {} };
  var lang = "sv";
  try {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "sv") lang = q;
  } catch (e) {}
  if (location.hash === "#en" || location.hash === "#sv") lang = location.hash.slice(1);

  function t(key, vars) {
    var s = (D[lang] && D[lang][key]);
    if (s == null) s = D.en[key];
    if (s == null) s = key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (e) { e.textContent = t(e.dataset.i18n); });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (e) { e.setAttribute("aria-label", t(e.dataset.i18nAria)); });
    document.querySelectorAll("[data-i18n-html]").forEach(function (e) { e.innerHTML = t(e.dataset.i18nHtml, { priv: "privacy.html#" + lang }); });
    document.querySelectorAll('a[href^="privacy.html"], a[href^="terms.html"]').forEach(function (a) {
      a.setAttribute("href", a.getAttribute("href").split("#")[0] + "#" + lang);
    });
    document.querySelectorAll("a.legal-home").forEach(function (a) { a.setAttribute("href", "./" + (lang === "en" ? "?lang=en" : "")); });
    document.querySelectorAll(".lang-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    if (document.documentElement.dataset.titleKey) document.title = t(document.documentElement.dataset.titleKey);
  }
  window.I18N = {
    get lang() { return lang; },
    t: t,
    group: function (g) { return (GROUPS[lang] && GROUPS[lang][g]) || g; },
    apply: apply,
    set: function (l) {
      if (l !== "sv" && l !== "en") return;
      lang = l;
      apply();
      document.dispatchEvent(new CustomEvent("langchange"));
    }
  };
  apply();
})();
