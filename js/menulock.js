/* keeps the menu of a scrolling page (Onboarding) fixed while the page content scrolls under it */
(function () {
  function bind(pg) {
    if (pg.__lock) return; pg.__lock = 1;
    var f = function () { pg.style.setProperty("--sy", pg.scrollTop + "px"); };
    pg.addEventListener("scroll", f, { passive: true }); f();
  }
  function scan() { [].forEach.call(document.querySelectorAll("#view-touchtunes .pg.split"), function (pg) { if (pg.querySelector(".obLocPhone")) bind(pg); }); }
  window.addEventListener("load", scan); setInterval(scan, 1000);
})();
/* the half phone under the two map screens is exactly as wide as the two map screens */
(function () {
  function fit(b) {
    var row = b.querySelector(".plRow"); if (!row) return;
    var set = function () { refit(b); };
    if (window.ResizeObserver) new ResizeObserver(set).observe(row); set();
  }
  function refit(b) { var row = b.querySelector(".plRow"); if (!row) return; var w = row.getBoundingClientRect().width; if (w > 0) b.style.setProperty("--cz", (w / 480).toFixed(4));
    // the pair sits on the same vertical axis as the Evolution phone above it
    var blank = document.querySelector("#view-touchtunes .obBlankFig .obBlank") || document.querySelector("#view-touchtunes .obBlankFig");
    if (blank) { var a = blank.getBoundingClientRect(), k = b.getBoundingClientRect(); if (a.width > 0 && k.width > 0) { var d = (a.left + a.width / 2) - (k.left + k.width / 2); if (Math.abs(d) > 0.5) b.style.left = ((parseFloat(b.style.left) || 0) + d).toFixed(1) + "px"; } }
  }
  function scan() { [].forEach.call(document.querySelectorAll(".plBlock"), function (b) { if (!b.__fit) { b.__fit = 1; b.style.left = "0px"; fit(b); } refit(b); }); }
  window.addEventListener("load", scan); setInterval(scan, 1000);
})();
/* the Evolution note sits where the words sit on the other deep views (just right of the menu line, centred on the menu)
   and wraps before it reaches the landing phone */
(function () {
  function place() {
    var note = document.querySelector("#view-touchtunes .obStage .obNote"); if (!note) return;
    var pg = note.closest(".pg"), stage = note.closest(".obStage"); if (!pg || !stage) return;
    var rule = pg.querySelector(".ttRule"), tabs = pg.querySelector(".ttTabs"), blank = stage.querySelector(".obBlankFig .obBlank");
    if (!rule || !tabs || !blank) return;
    var rr = rule.getBoundingClientRect(), tr = tabs.getBoundingClientRect(), sr = stage.getBoundingClientRect(), br = blank.getBoundingClientRect();
    if (!rr.width && !rr.height) return;
    var view = document.getElementById("view-touchtunes"), vw = view ? view.getBoundingClientRect().width : window.innerWidth;
    var left = rr.right + 0.015 * vw;                         // the same gap the words have from the line elsewhere
    var phoneLeft = br.left + br.width / 2 - (br.width * 1.3) / 2; // the phone grows to 1.3x when it lands
    var maxW = Math.max(200, phoneLeft - 36 - left);
    var topAtZero = sr.top + pg.scrollTop;
    note.style.left = (left - sr.left) + "px"; note.style.right = "auto";
    note.style.top = (tr.top + tr.height / 2 - topAtZero) + "px"; note.style.translate = "0 -50%";
    note.style.width = "max-content"; note.style.maxWidth = maxW + "px"; note.style.justifyContent = "flex-start";
  }
  window.addEventListener("load", place); window.addEventListener("resize", place); setInterval(place, 600);
})();

/* the Social & Profile text starts where the other deep views start their words (just right of the menu line) */
(function () {
  function tx() {
    var pg = document.querySelector("#view-touchtunes .pg.split:has(.giftStack)"); if (!pg) return;
    var rule = pg.querySelector(".ttRule"); if (!rule) return;
    var rr = rule.getBoundingClientRect(), pr = pg.getBoundingClientRect(); if (!rr.height) return;
    var view = document.getElementById("view-touchtunes"), vw = view ? view.getBoundingClientRect().width : window.innerWidth;
    pg.style.setProperty("--tx", Math.round(rr.right + 0.015 * vw - pr.left) + "px");
  }
  window.addEventListener("load", tx); window.addEventListener("resize", tx); setInterval(tx, 600);
})();

/* the reaction-tiles grid is scaled to the same media width the Hyper Pass screens use */
(function () {
  function lz() {
    var pg = document.querySelector("#view-touchtunes .pg.split:has(.giftStack)"); if (!pg) return;
    var g = pg.querySelector(".lotSec .lotGrid"); if (!g) return;
    var sw = pg.clientWidth; if (!sw) return;
    var cur = parseFloat(g.style.zoom) || parseFloat(getComputedStyle(g).zoom) || 0.45;
    var w = g.getBoundingClientRect().width; if (!w) return;
    var natural = w / cur, z = (0.34 * sw) / natural;
    if (Math.abs(z - cur) > 0.004) g.style.zoom = z.toFixed(4);
  }
  window.addEventListener("load", lz); window.addEventListener("resize", lz); setInterval(lz, 700);
})();
