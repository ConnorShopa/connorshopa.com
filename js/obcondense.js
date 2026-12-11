/* TouchTunes Mobile > Onboarding: the "Old flow / New flow" switch slams the row of phones together at the middle and swaps them for one blank screen
   (click again to spread them back out). The page markup is injected, so the click is handled on the document. */
(function () {
  "use strict";
  var busy = false;

  /* ---- the new flow: Lottie -> album art -> sign-in screen builds, types an email, slides to the map ---- */
  var flowTl = null, EMAIL = "john.doe@gmail.com", CODE = "48291";
  function parts(blank) {
    var s = blank.querySelector(".obBlank"), q = function (c) { return s.querySelector(c); };
    return { s: s, lot: q(".obNewLot"), art: q(".obArt"), tiles: [].slice.call(s.querySelectorAll(".obArt img")), email: q(".obEmail"), typed: q(".obTyped"), cont: q(".obCont"),
      digs: [].slice.call(s.querySelectorAll(".obDig")), ready: q(".obReadyTxt"),
      swap: [".obGoogle", ".obFb", ".obOr", ".obTabs", ".obEmail", ".obCont"].map(q), code: [".obCTitle", ".obCSub", ".obDigits", ".obVerify"].map(q), verify: q(".obVerify"),
      ui: [".obGoogle", ".obFb", ".obOr", ".obTabs", ".obEmail", ".obCont"].map(q) };
  }
  function lottieFor(lot) {
    if (lot._anim) return lot._anim;
    var L = window.lottie || window.bodymovin; if (!L) return null;
    var a = L.loadAnimation({ container: lot, renderer: "svg", loop: false, autoplay: false, path: lot.getAttribute("data-src") });
    a.addEventListener("DOMLoaded", function () { var sv = lot.querySelector("svg"); if (sv) { sv.setAttribute("viewBox", lot.getAttribute("data-vb")); sv.setAttribute("preserveAspectRatio", "xMidYMid slice"); } });
    lot._anim = a; return a;
  }
  function resetFlow(blank) {
    var g = window.gsap, P = parts(blank);
    if (flowTl) { flowTl.kill(); flowTl = null; }
    var a = lottieFor(P.lot); if (a) a.goToAndStop(0, true);
    P.s.setAttribute("data-step", "1");
    P.typed.textContent = ""; P.email.classList.remove("typing"); P.cont.classList.remove("ready");
    P.digs.forEach(function (d) { d.classList.remove("on"); d.querySelector("i").textContent = ""; });
    P.verify.classList.remove("ready");
    if (g) g.set(P.code, { opacity: 0, y: 14 });
    if (g) g.set(P.ready, { opacity: 0, scale: 0.9, filter: "blur(10px)" });
    if (g) { g.set(P.lot, { opacity: 1 }); g.set(P.art, { opacity: 1 }); g.set(P.tiles, { scale: 0 }); g.set(P.ui, { opacity: 1, y: 0, scale: 1 }); }
  }
  function showFlowEnd(blank) {
    var P = parts(blank); P.lot.style.opacity = 0; P.art.style.opacity = 1; P.tiles.forEach(function (t) { t.style.transform = "none"; });
    P.ui.forEach(function (e) { e.style.opacity = 1; e.style.transform = ""; });
    P.typed.textContent = EMAIL; P.email.classList.add("typing"); P.cont.classList.add("ready");
    P.digs.forEach(function (d, k) { d.querySelector("i").textContent = CODE[k]; });
    P.ready.style.opacity = 1; P.ready.style.filter = "none"; P.ready.style.transform = "none"; P.s.setAttribute("data-step", "3");
  }
  function playFlow(blank) {
    var g = window.gsap; resetFlow(blank);
    if (!g || reduced()) { showFlowEnd(blank); return; }
    var P = parts(blank), a = lottieFor(P.lot), dur = 6.4;
    flowTl = g.timeline();
    var tl = flowTl;
    tl.call(function () { if (a) a.goToAndPlay(0, true); }, null, 0.05);
    // the Lottie ends on the TouchTunes dots: it doesn't loop, the skewed album art takes its place
    tl.to(P.lot, { opacity: 0, duration: 0.45, ease: "power1.inOut" }, dur)
      .fromTo(P.tiles, { scale: 0 }, { scale: 1, duration: 0.55, ease: "back.out(2.2)", stagger: { each: 0.06, from: "random" } }, dur + 0.1);
    var tType = dur + 0.8, o = { n: 0 };
    tl.call(function () { P.email.classList.add("typing"); }, null, tType)
      .to(o, { n: EMAIL.length, duration: 0.8, ease: "none", onUpdate: function () { P.typed.textContent = EMAIL.slice(0, Math.round(o.n)); } }, tType)
      .call(function () { P.cont.classList.add("ready"); }, null, tType + 0.85)
      .to(P.cont, { scale: 0.94, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut" }, tType + 1.2)
      .call(function () { P.digs.forEach(function (x) { x.classList.remove("on"); }); }, null, tType + 1.5);
    // the sign-in options give way to the code boxes on the same screen
    var tSwap = tType + 1.5;
    tl.to(P.swap, { opacity: 0, y: -10, duration: 0.25, ease: "power1.in" }, tSwap)
      .to(P.code, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", stagger: 0.05 }, tSwap + 0.2);
    // five digits roll in one by one with a blur, like iOS, then it moves on to "Ready to play"
    var tCode = tSwap + 0.65;
    P.digs.forEach(function (d, k) {
      var t = tCode + k * 0.22, num = d.querySelector("i"), ghost = document.createElement("b");
      tl.call(function () {
        P.digs.forEach(function (x) { x.classList.remove("on"); }); d.classList.add("on");
        num.textContent = CODE[k]; ghost.textContent = String((+CODE[k] + 3 + k * 2) % 10); d.appendChild(ghost);
      }, null, t)
        .fromTo(num, { yPercent: 70, opacity: 0, filter: "blur(7px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.26, ease: "power3.out" }, t)
        .fromTo(ghost, { yPercent: 0, opacity: 0.9, filter: "blur(0px)" }, { yPercent: -80, opacity: 0, filter: "blur(7px)", duration: 0.22, ease: "power2.in", onComplete: function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); } }, t);
    });
    var tVer = tCode + 5 * 0.22 + 0.15;
    tl.call(function () { P.verify.classList.add("ready"); }, null, tVer)
      .to(P.verify, { scale: 0.94, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut" }, tVer + 0.3);
    var tDone = tVer + 0.6;
    tl.call(function () { P.digs.forEach(function (x) { x.classList.remove("on"); }); P.s.setAttribute("data-step", "3"); }, null, tDone)
      .to(P.ready, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.7, ease: "power3.out" }, tDone + 0.35);
  }

  function reduced() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function run(btn) {
    var wrap = btn.closest(".obShots");
    if (!wrap || busy) return;
    var flow = wrap.querySelector(".obFlow");
    var figs = [].slice.call(flow.querySelectorAll(":scope > figure:not(.obBlankFig)"));
    var arrows = [].slice.call(flow.querySelectorAll(":scope > .obArrow"));
    var blank = wrap.querySelector(".obBlankFig");
    var condensed = btn.getAttribute("aria-checked") === "true";
    var g = window.gsap;
    var br = blank.getBoundingClientRect(), cx = br.left + br.width / 2; /* the row slams onto the blank phone itself */

    function finish() { busy = false; }
    btn.setAttribute("aria-checked", condensed ? "false" : "true");
    busy = true;

    if (!g || reduced()) {
      figs.forEach(function (f) { f.style.opacity = condensed ? 1 : 0; f.style.transform = ""; });
      arrows.forEach(function (a) { a.style.opacity = condensed ? 1 : 0; });
      blank.style.opacity = condensed ? 0 : 1; blank.style.scale = condensed ? "1" : "1.3";
      if (condensed) resetFlow(blank); else playFlow(blank);
      finish();
      return;
    }

    var tl = g.timeline({ onComplete: finish });
    if (!condensed) {
      var dx = figs.map(function (f) { var r = f.getBoundingClientRect(); return cx - (r.left + r.width / 2); });
      figs.forEach(function (f, i) { f.style.zIndex = String(10 - Math.abs(i - (figs.length - 1) / 2) * 2); });
      tl.to(arrows, { opacity: 0, duration: 0.25, ease: "power1.out" }, 0)
        .to(figs, { x: function (i) { return dx[i]; }, duration: 0.55, ease: "power3.in" }, 0.05)
        .set(blank, { opacity: 1 }, 0.6)
        .set(figs, { opacity: 0 }, 0.6)
        .fromTo(blank, { scale: 1.0 }, { scale: 1.3, duration: 0.55, ease: "elastic.out(1, 0.6)" }, 0.6)
        .call(function () { playFlow(blank); }, null, 0.75);
    } else {
      tl.call(function () { resetFlow(blank); }, null, 0)
        .set(figs, { opacity: 1 }, 0)
        .set(blank, { opacity: 0, scale: 1 }, 0)
        .to(figs, { x: 0, duration: 0.6, ease: "power3.out" }, 0)
        .to(arrows, { opacity: 1, duration: 0.35, ease: "power1.out" }, 0.35);
    }
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".obBlank [data-go], .obBlank [data-tab], .obBlank [data-check]");
    if (!t) return;
    var scr = t.closest(".obBlank");
    if (t.hasAttribute("data-go")) scr.setAttribute("data-step", t.getAttribute("data-go"));
    else if (t.hasAttribute("data-tab")) { [].forEach.call(scr.querySelectorAll("[data-tab]"), function (b) { b.classList.toggle("on", b === t); }); }
    else if (t.hasAttribute("data-check")) t.setAttribute("aria-pressed", t.getAttribute("aria-pressed") === "true" ? "false" : "true");
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".obToggle");
    if (b) run(b);
  });
})();
