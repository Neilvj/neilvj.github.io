/* Language switch for privacy.html and terms.html. Uses js/i18n.js: Swedish by default, English with #en.
   Nothing is stored in the browser. */
(function () {
  var secs = { en: document.getElementById("en"), sv: document.getElementById("sv") };
  var btns = document.querySelectorAll(".legal-lang button");
  function show() {
    var l = I18N.lang;
    ["en", "sv"].forEach(function (k) { secs[k].hidden = k !== l; });
    btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === l)); });
    document.title = secs[l].dataset.title;
  }
  btns.forEach(function (b) { b.addEventListener("click", function () { I18N.set(b.dataset.lang); }); });
  document.addEventListener("langchange", show);
  show();
})();
