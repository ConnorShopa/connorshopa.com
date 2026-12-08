/* "Dedicating": the fun of creating a dedication, rebuilt from the screen recording. No phone frame, header or queue buttons: just the bubbles.
   Pick a recipient (a sheet pops open, the card jellies when they land) -> add a message -> Attach: the card turns into the dedication bubble.
   375 x 812 stage scaled to its box; plays only while on screen and starts over from the top each time it comes back. */
(function () {
  var D = "assets/dedication/", G = "assets/gift/", uid = 0;
  function spring(duration, bounce) {
    var z = 1 - bounce, w = 2 * Math.PI / duration, wd = w * Math.sqrt(1 - z * z), settle = Math.min(6.9 / (z * w), duration * 4), n = 40, pts = [];
    for (var i = 0; i <= n; i++) { var t = settle * i / n, x = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); pts.push(i === n ? 1 : +x.toFixed(4)); }
    return { easing: "linear(" + pts.join(",") + ")", duration: Math.round(settle * 1000) };
  }
  var POP = spring(0.5, 0.42), SOFT = spring(0.45, 0.25), JELLY = spring(0.55, 0.55);
  // the dedication bubble outline: white fill fading .21 -> .15, a 1px white stroke that is strongest at the top and gone by half way down
  function shape(w, h, r, tip) {
    var id = "dfs" + (++uid), o = 0.5, b = tip ? h - 8 : h, c = w / 2;
    var d = "M" + (r + o) + " " + o + "H" + (w - r - o) + "A" + (r - o) + " " + (r - o) + " 0 0 1 " + (w - o) + " " + (r + o) + "V" + (b - r - o) + "A" + (r - o) + " " + (r - o) + " 0 0 1 " + (w - r - o) + " " + (b - o) +
      (tip ? "H" + (c + 10) + "L" + (c + 3) + " " + (b + 6) + "Q" + c + " " + (b + 9) + " " + (c - 3) + " " + (b + 6) + "L" + (c - 10) + " " + (b - o) : "") +
      "H" + (r + o) + "A" + (r - o) + " " + (r - o) + " 0 0 1 " + o + " " + (b - r - o) + "V" + (r + o) + "A" + (r - o) + " " + (r - o) + " 0 0 1 " + (r + o) + " " + o + "Z";
    return '<svg class="fShp" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><defs><linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".21"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="' + d + '" fill="url(#' + id + 'f)" stroke="url(#' + id + 's)" stroke-width="1"/></svg>';
  }
  var PERSON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M18 8v6M15 11h6"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  var MINUS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>';
  var SEARCH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#9a9a9a" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>';
  var SHUF = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';
  var USER = '<svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z"/></svg>';
  var VENUE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="6" r="2.4"/><path d="M12 9v9M6 14c0 3 3 5 6 5s6-2 6-5"/></svg>';
  function songCard(cls) { return '<div class="fSC ' + cls + '">' + shape(226, 84, 36, false) + '<img src="' + D + 'album.png" alt=""><div><b>Look at the Sky</b><span><u>E</u>Porter Robinson</span></div></div>'; }

  var HTML = '<div class="fStage">' +
    '<div class="fCard"><div class="fBg"><svg class="fTip" width="20" height="9" viewBox="0 0 20 9"><path d="M0 0L7 6Q10 9 13 6L20 0Z"/></svg></div>' +
      '<div class="cPick"><em>' + PERSON + '</em><b>Pick a recipient</b></div>' +
      '<div class="cWho"><img src="' + G + 'avatar-treblemaker.png" alt=""><b>Spinnin&rsquo;Sam</b></div>' +
      '<div class="cSub">They&rsquo;ll be notified of your dedication</div>' +
      '<div class="cAdd"><em>' + PLUS + '</em><b>Add a message</b></div><div class="cMsg"><em>' + MINUS + '</em><b>Love you! &#128156;</b></div>' +
      '<div class="bT">Dedicated to:</div><div class="bN"><img src="' + G + 'avatar-treblemaker.png" alt=""><span>Spinnin&rsquo;Sam</span></div><div class="bM">Love you! &#128156;</div></div>' +
    songCard("fSC2") +
    '<div class="fAttach"><span>Attach dedication</span></div>' +
    '<div class="fTap"></div></div>';

  function start(hero) {
    if (hero.getAttribute("data-fl")) return; hero.setAttribute("data-fl", "1");
    hero.innerHTML = HTML;
    var $ = function (s) { return hero.querySelector(s); };
    var st = $(".fStage");
    function fit() { hero.style.setProperty("--gs", (hero.clientWidth / 375) || 1); }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(hero);
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gen = 0, shown = false;
    var T = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    // one animation on an element, kept at its end state afterwards
    function an(el, kf, o) { var a = el.animate(kf, { duration: o.duration, easing: o.easing || "ease", fill: "forwards", delay: o.delay || 0 }); return a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {}); }
    function pop(el, from, o, extra) { var base = extra || ""; an(el, [{ opacity: 0, transform: base + " scale(" + from + ")" }, { opacity: 1, transform: base + " scale(1)" }], o || POP); }
    function jelly(el) { an(el, [{ transform: "scale(1)" }, { transform: "scale(1.05,.95)", offset: .16 }, { transform: "scale(.97,1.03)", offset: .4 }, { transform: "scale(1.015,.985)", offset: .66 }, { transform: "scale(1)" }], { duration: 560, easing: "ease-out" }); }
    function tap(x, y) { var t = $(".fTap"); t.style.left = x + "px"; t.style.top = y + "px"; an(t, [{ opacity: 0, transform: "translate(-50%,-50%) scale(.5)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: .3 }, { opacity: 0, transform: "translate(-50%,-50%) scale(1.15)" }], { duration: 420, easing: "ease-out" }); }
    function reset() {
      st.getAnimations().forEach(function (a) { a.cancel(); }); st.removeAttribute("style");
      st.querySelectorAll("*").forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); e.removeAttribute("style"); });
      st.dataset.c = "0"; st.dataset.en = "0"; st.dataset.done = "0";
    }
    reset();
    async function loop() {
      var my = ++gen, alive = function () { return my === gen && hero.isConnected; };
      while (alive()) {
        reset();
        pop($(".fCard"), 0.7, POP, ""); pop($(".fSC2"), 0.7, spring(0.5, 0.35)); an($(".fAttach"), [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
        await T(1500); if (!alive()) return;
        tap(187, 304); await T(260); if (!alive()) return;                                     // Pick a recipient: they pop onto the card
        st.dataset.c = "1"; st.dataset.en = "1";
        pop($(".cWho"), 0.4, POP); pop($(".cWho img"), 0.1, spring(0.5, 0.6)); jelly($(".fCard"));
        an($(".fAttach"), [{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-12px) scale(1.12)" }], spring(0.55, 0.45));   // the button wakes up: it grows and lifts a little
        await T(1700); if (!alive()) return;
        tap(187, 389); await T(260); if (!alive()) return;                                     // Add a message: it pops in
        st.dataset.c = "2"; pop($(".cMsg"), 0.45, POP); jelly($(".fCard"));
        await T(1700); if (!alive()) return;
        tap(187, 618); await T(280); if (!alive()) return;                                     // Attach: the same card shrinks into the bubble
        an($(".fAttach"), [{ opacity: 1, transform: "translateY(-12px) scale(1.12)" }, { opacity: 0, transform: "translateY(-12px) scale(.95)" }], { duration: 220 });
        var card = $(".fCard");
        an(card, [{ left: "57px", top: "256px", width: "262px", height: "180px" }, { left: "87px", top: "335px", width: "201px", height: "101px" }], spring(0.6, 0.42));   // one component: it morphs from building to attached
        [".cWho", ".cMsg", ".cSub"].forEach(function (q) { an($(q), [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }); });
        [".bT", ".bN", ".bM"].forEach(function (q, i) { an($(q), [{ opacity: 0, transform: "translateY(6px) scale(.92)" }, { opacity: 1, transform: "translateY(0) scale(1)" }], { duration: 480, delay: 130 + i * 50, easing: POP.easing }); });
        await T(3800); if (!alive()) return;
        an(st, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }); await T(480);
      }
    }
    if (reduce) { st.dataset.c = "2"; return; }
    document.addEventListener("giftdeep:open", function () { shown = false; gen++; });
    setInterval(function () {
      if (!hero.isConnected) return;
      var ph = hero.closest("figure") || hero, cs = getComputedStyle(hero), r = hero.getBoundingClientRect();
      var vis = cs.visibility !== "hidden" && r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && parseFloat(getComputedStyle(ph).opacity) > 0.9;
      if (vis && !shown) { shown = true; loop(); } else if (!vis && shown) { shown = false; gen++; reset(); }
    }, 200);
  }
  window.dedFlow = { init: function (root) { (root || document).querySelectorAll(".dedFlow").forEach(start); } };
})();
