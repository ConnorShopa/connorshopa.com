/* Hyper Pass "Building & Handoff" gallery: a grid of tiles (.hpGal > .hpTile), each holding a picture or a little animation.
   This file builds the two animated kinds: the Hyper Pass button (the hero's button, scaled to its tile) and the drawer that opens and closes.
   Add a tile by adding <div class="hpTile w3"> ... </div> to the grid (w1-w6 = how many of the 6 columns it spans, h1-h3 = rows). */
(function () {
  var IMG = "assets/hpscreen/";
  function spring(duration, bounce) {
    var z = 1 - bounce, w = 2 * Math.PI / duration, wd = w * Math.sqrt(1 - z * z), settle = Math.min(6.9 / (z * w), duration * 4), n = 40, pts = [];
    for (var i = 0; i <= n; i++) { var t = settle * i / n, x = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); pts.push(i === n ? 1 : +x.toFixed(4)); }
    return { easing: "linear(" + pts.join(",") + ")", duration: Math.round(settle * 1000) };
  }
  var SHEET = spring(0.62, 0.22), POP = spring(0.45, 0.4);
  var CLOCK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var HTML = '<div class="dStage"><div class="dBack"><i style="left:20px;top:22px;width:110px;height:14px"></i><i style="left:20px;top:56px;width:335px;height:150px"></i><i style="left:20px;top:222px;width:160px;height:92px"></i><i style="left:195px;top:222px;width:160px;height:92px"></i><i style="left:20px;top:330px;width:335px;height:34px"></i><i style="left:20px;top:374px;width:335px;height:34px"></i></div>' +
    '<div class="dDim"></div>' +
    '<div class="dSheet"><span class="dGrab"></span>' +
      '<img class="dIcon" src="' + IMG + 'hyperpass_icon.svg" alt="">' +
      '<b class="dTitle">Hyper Pass</b><span class="dPill">Play next</span>' +
      '<div class="dRow r1"><em>1<sup>st</sup></em><span>Moves your song to the front of the Queue</span></div>' +
      '<div class="dRow r2"><em>' + CLOCK + '</em><span>Available to everyone, once per hour</span></div>' +
      '<div class="dBtn got">Got it</div><div class="dBtn more">Learn more</div></div></div>';

  function drawer(hero) {
    if (hero.getAttribute("data-ready")) return; hero.setAttribute("data-ready", "1");
    hero.innerHTML = HTML;
    var $ = function (s) { return hero.querySelector(s); }, st = $(".dStage");
    function fit() { hero.style.setProperty("--gs", (hero.clientWidth / 375) || 1); }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(hero);
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gen = 0, shown = false;
    var T = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    function an(el, kf, o) { var a = el.animate(kf, { duration: o.duration, easing: o.easing || "ease", fill: "forwards", delay: o.delay || 0 }); return a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {}); }
    var parts = [".dIcon", ".dTitle", ".dPill", ".r1", ".r2", ".got", ".more"];
    function reset() {
      st.querySelectorAll("*").forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); e.removeAttribute("style"); });
      st.getAnimations().forEach(function (a) { a.cancel(); }); st.removeAttribute("style");
      $(".dSheet").style.transform = "translateY(105%)"; $(".dDim").style.opacity = 0;
      parts.forEach(function (q) { $(q).style.opacity = 0; });
    }
    reset();
    async function loop() {
      var my = ++gen, alive = function () { return my === gen && hero.isConnected; };
      while (alive()) {
        reset(); an(st, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 }); await T(700); if (!alive()) return;
        an($(".dDim"), [{ opacity: 0 }, { opacity: 1 }], { duration: 350 });                                  // the screen dims, the drawer rises with a bounce
        an($(".dSheet"), [{ transform: "translateY(105%)" }, { transform: "translateY(0)" }], SHEET);
        parts.forEach(function (q, i) { an($(q), [{ opacity: 0, transform: "translateY(14px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: POP.duration, easing: POP.easing, delay: 260 + i * 80 }); });
        await T(3100); if (!alive()) return;
        an($(".got"), [{ transform: "scale(1)" }, { transform: "scale(.95)" }, { transform: "scale(1)" }], { duration: 300, easing: "ease-in-out" });   // Got it is pressed...
        await T(380); if (!alive()) return;
        an($(".dSheet"), [{ transform: "translateY(0)" }, { transform: "translateY(105%)" }], { duration: 480, easing: "cubic-bezier(.5,0,.8,.4)" });   // ...and the drawer drops away
        an($(".dDim"), [{ opacity: 1 }, { opacity: 0 }], { duration: 420 });
        await T(1500); if (!alive()) return;
      }
    }
    if (reduce) { $(".dSheet").style.transform = "none"; $(".dDim").style.opacity = 1; parts.forEach(function (q) { $(q).style.opacity = 1; }); return; }
    document.addEventListener("giftdeep:open", function () { shown = false; gen++; });
    setInterval(function () {
      if (!hero.isConnected) return;
      var pg = hero.closest(".pg") || hero, cs = getComputedStyle(hero), r = hero.getBoundingClientRect();
      var vis = cs.visibility !== "hidden" && r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && parseFloat(getComputedStyle(hero.closest(".hpTile") || hero).opacity) > 0.9 && getComputedStyle(pg).visibility !== "hidden";
      if (vis && !shown) { shown = true; loop(); } else if (!vis && shown) { shown = false; gen++; reset(); }
    }, 200);
  }

  // the hero's Hyper Pass button (live stroke and glow), scaled to fill its tile
  function button(box) {
    var tile = box.closest(".hpTile") || box.parentNode;
    function fit() { var w = tile.clientWidth; if (w > 0) { box.style.setProperty("--hp-w", w + "px"); box.style.setProperty("--hp-s", w / 343); } }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(tile);
  }


  // the charging timer: the bar fills while the countdown runs down, then it starts over
  function timer(box) {
    if (box._on) return; box._on = 1;
    var fill = box.querySelector(".tFill"), txt = box.querySelector(".tT"), top = box.querySelector(".tTop"), bar = box.querySelector(".tBar"), pill = box.querySelector(".tPill"), gen = 0, raf = 0, shown = false;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var OPEN = spring(0.62, 0.2);
    var T = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    function an(el, kf, o) { var a = el.animate(kf, { duration: o.duration, easing: o.easing || "ease", fill: "forwards", delay: o.delay || 0 }); return a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {}); }
    function draw(p) { fill.style.width = (p * 100).toFixed(2) + "%"; var s = Math.max(0, Math.round(3560 * (1 - p))); txt.textContent = Math.floor(s / 60) + "m " + (s % 60 < 10 ? "0" : "") + (s % 60) + "s"; }
    function reset() { [top, bar, fill, pill].forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); e.removeAttribute("style"); }); box.getAnimations().forEach(function (a) { a.cancel(); }); box.style.opacity = 1; draw(0.08); }
    draw(0.08); if (reduce) return;
    var RUN = 11000;
    async function finish(my) {   // the full bar springs open into the "ready" pill, holds, then everything fades and starts over
      var alive = function () { return my === gen && box.isConnected; };
      await T(250); if (!alive()) return;
      an(top, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-0.8cqw)" }], { duration: 260, easing: "ease-in" });
      an(fill, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 80 });
      an(bar, [{ top: "8.9cqw", height: "1.6cqw", borderRadius: "1cqw" }, { top: "0cqw", height: "13cqw", borderRadius: "6.5cqw" }], { duration: OPEN.duration, easing: OPEN.easing });
      an(pill, [{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 170, easing: "ease-out" });
      await T(2800); if (!alive()) return;
      await an(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: "ease-in-out" }); if (!alive()) return;
      await T(150); if (!alive()) return;
      play();
    }
    function play() {
      var my = ++gen, t0 = performance.now();
      cancelAnimationFrame(raf); reset();
      (function step(t) {
        if (my !== gen || !box.isConnected) return;
        var q = Math.min(1, (t - t0) / RUN); draw(0.08 + 0.92 * Math.pow(q, 1.35));
        if (q < 1) raf = requestAnimationFrame(step); else finish(my);
      })(t0);
    }
    document.addEventListener("giftdeep:open", function () { shown = false; gen++; });
    setInterval(function () {
      if (!box.isConnected) return;
      var r = box.getBoundingClientRect(), tile = box.closest(".hpTile") || box;
      var vis = r.width > 0 && r.right > 0 && r.left < innerWidth && parseFloat(getComputedStyle(tile).opacity) > 0.9 && getComputedStyle(box.closest(".pg") || box).visibility !== "hidden";
      if (vis && !shown) { shown = true; play(); } else if (!vis && shown) { shown = false; gen++; cancelAnimationFrame(raf); reset(); }
    }, 200);
  }

  // the "Hyper Pass used" phone: the beam of light under the song drains away, the Hyper Pass mark pops in with a ring and the confirmation rises. Then the beam surges back and it starts over.
  function used(box) {
    if (box._on) return; box._on = 1;
    var lead = box.getAttribute("data-lead") === "button" && !!window.hpScreens;
    box.innerHTML =
      '<div class="uStage">' +
        '<div class="uBg"></div>' + (lead ? '<div class="uBgG"></div>' : '') +
        
        '<div class="uBeam"><div class="uBeamW"></div><div class="uBeamC"></div></div>' +
        '<div class="uArtW"><div class="uGlow"></div><img class="uArt" src="assets/hpscreen/album_art.png" alt=""></div>' +
        '<b class="uTitle">Song Title</b><span class="uArtist">Artist Name</span><span class="uTime">25:35</span>' +
        '<div class="uRing"></div><div class="uRing r2"></div>' +
        '<img class="uIcon" src="' + IMG + 'hyperpass_icon.svg" alt="">' +
        '<b class="uUsed">Hyper Pass used</b><span class="uSub">Your song will play next</span>' +
        (lead ? '<div class="uBtns">' + window.hpScreens.hyper +
          '<div class="hpBtn fast"><span class="ic"><img src="' + IMG + 'action_icon.svg" alt=""></span><span class="tx"><span class="tt">Fast Pass</span><span class="st">Play 7th</span></span><span class="pr">2.0' + window.hpScreens.coin() + '</span></div>' +
          '<div class="hpBtn queue"><span class="ic"><img src="' + IMG + 'queue_icon.svg" alt=""></span><span class="tx"><span class="tt">Queue song</span></span><span class="pr">1.0' + window.hpScreens.coin() + '</span></div></div>' : "") +
      '</div>';
    var $ = function (s) { return box.querySelector(s); }, st = $(".uStage");
    if (lead) window.hpScreens.ring($(".uBtns .hpBtn.hyper"));
    function fit() { box.style.setProperty("--gs", (box.clientWidth / 375) || 1); }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(box);
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gen = 0, shown = false, SPR = spring(0.7, 0.3), POPS = spring(0.55, 0.45);
    var T = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    function an(el, kf, o) { var a = el.animate(kf, { duration: o.duration, easing: o.easing || "ease", fill: "forwards", delay: o.delay || 0 }); return a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {}); }
    var txt = [".uIcon", ".uUsed", ".uSub"];
    function state(beam) {   // beam = true: the beam is up; false: "used"
      st.querySelectorAll("*").forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); e.style.removeProperty("opacity"); e.style.removeProperty("transform"); });
      $(".uBeam").style.opacity = beam ? 1 : 0; $(".uBeam").style.transform = beam ? "none" : "translateY(30%) scaleY(.4)";
      txt.forEach(function (q) { $(q).style.opacity = beam ? 0 : 1; });
      if (lead && beam) { $(".uBgG").style.opacity = 1; $(".uBtns").style.opacity = 1; $(".uBeam").style.opacity = 0; }
      $(".uTime").style.opacity = beam ? 1 : 0.5; $(".uRing").style.opacity = 0; $(".uRing.r2").style.opacity = 0;
    }
    state(true);
    async function loop() {
      var my = ++gen, alive = function () { return my === gen && box.isConnected; };
      state(true);
      an(st, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      while (alive()) {
        if (lead) {
          // the song stays on screen; the glowing Hyper Pass button is pressed, the buttons drop away and a beam of light rises to the art
          var btn = $(".uBtns"), art = $(".uArtW"), hy = $(".uBtns .hpBtn.hyper");
          $(".uBeam").style.opacity = 0; $(".uTime").style.opacity = 1; hy.style.transform = "none"; $(".uGlow").style.opacity = 0;
          await an(btn, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "ease-out" }); if (!alive()) return;
          await T(1800); if (!alive()) return;
          await an(hy, [{ transform: "none" }, { transform: "scale(.95)" }], { duration: 140 }); if (!alive()) return;
          an(btn, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(40px)" }], { duration: 420, easing: "ease-in" }).then(function () { hy.style.transform = "none"; });
          an($(".uBgG"), [{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: "ease-in-out" });
          await T(200); if (!alive()) return;
          an($(".uBeam"), [{ opacity: 0, transform: "translateY(34%) scaleY(.35)" }, { opacity: 1, transform: "none" }], { duration: 800, easing: "cubic-bezier(.4,0,.3,1)" });
          await T(620); if (!alive()) return;
          // the light reaches the art: it flares
          an(art, [{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(1.04)", filter: "brightness(1.15)", offset: 0.4 }, { transform: "scale(1)", filter: "brightness(1)" }], { duration: 900, easing: "ease-out" });
          an($(".uGlow"), [{ opacity: 0, transform: "scale(.92)" }, { opacity: 0.5, transform: "scale(1.08)", offset: 0.45 }, { opacity: 0.32, transform: "scale(1)" }], { duration: 1100, easing: "ease-out" });
          await T(150); if (!alive()) return;
        }
        // the beam breathes under the song
        var br = $(".uBeamC").animate([{ opacity: 0.75, transform: "scaleX(.92)" }, { opacity: 1, transform: "scaleX(1.08)" }, { opacity: 0.75, transform: "scaleX(.92)" }], { duration: 2200, iterations: 2, easing: "ease-in-out" });
        var gl = lead ? { cancel: function () {} } : $(".uGlow").animate([{ opacity: 0.85, transform: "scale(1)" }, { opacity: 1, transform: "scale(1.06)" }, { opacity: 0.85, transform: "scale(1)" }], { duration: 2200, iterations: 2, easing: "ease-in-out" });
        await T(lead ? 0 : 3600); if (!alive()) return; br.cancel(); gl.cancel();
        // Hyper Pass is used: the beam drains down, the song dims a touch and the mark pops in with a ring
        an($(".uBeam"), [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(34%) scaleY(.35)" }], { duration: 750, easing: "cubic-bezier(.55,0,.75,.35)" });
        an($(".uTime"), [{ opacity: 1 }, { opacity: 0.5 }], { duration: 500 });
        await T(lead ? 220 : 520); if (!alive()) return;
        an($(".uIcon"), [{ opacity: 0, transform: "scale(.3) rotate(-120deg)" }, { opacity: 1, transform: "scale(1) rotate(0deg)" }], { duration: POPS.duration, easing: POPS.easing });
        an($(".uRing"), [{ opacity: 0.9, transform: "translate(-50%,-50%) scale(.25)" }, { opacity: 0, transform: "translate(-50%,-50%) scale(2.6)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.3,1)" });
        an($(".uRing.r2"), [{ opacity: 0.6, transform: "translate(-50%,-50%) scale(.25)" }, { opacity: 0, transform: "translate(-50%,-50%) scale(3.6)" }], { duration: 1200, delay: 140, easing: "cubic-bezier(.2,.7,.3,1)" });
        an($(".uUsed"), [{ opacity: 0, transform: "translateY(16px) scale(.94)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: POPS.duration, easing: POPS.easing, delay: 160 });
        an($(".uSub"), [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "ease-out", delay: 380 });
        await T(3400); if (!alive()) return;
        // and back: the words lift away and the beam surges up again
        txt.forEach(function (q, i) { an($(q), [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-12px) scale(.96)" }], { duration: 320, delay: i * 50, easing: "ease-in" }); });
        await T(420); if (!alive()) return;
        if (lead) { an($(".uBeam"), [{ opacity: 1 }, { opacity: 0 }], { duration: 500 }); an($(".uBgG"), [{ opacity: 0 }, { opacity: 1 }], { duration: 700 }); an($(".uGlow"), [{ opacity: 0.32 }, { opacity: 0 }], { duration: 600 }); await T(750); if (!alive()) return; continue; }
        an($(".uTime"), [{ opacity: 0.5 }, { opacity: 1 }], { duration: 500 });
        an($(".uBeam"), [{ opacity: 0, transform: "translateY(34%) scaleY(.35)" }, { opacity: 1, transform: "none" }], { duration: SPR.duration, easing: SPR.easing });
        await T(900); if (!alive()) return;
      }
    }
    if (reduce) { state(false); return; }
    document.addEventListener("giftdeep:open", function () { shown = false; gen++; });
    setInterval(function () {
      if (!box.isConnected) return;
      var r = box.getBoundingClientRect(), tile = box.closest(".hpTile") || box;
      var vis = r.width > 0 && r.right > 0 && r.left < innerWidth && parseFloat(getComputedStyle(tile).opacity) > 0.9 && getComputedStyle(box.closest(".pg") || box).visibility !== "hidden";
      if (vis && !shown) { shown = true; loop(); } else if (!vis && shown) { shown = false; gen++; state(true); }
    }, 200);
  }

  function init(root) {
    root = root || document;
    Array.prototype.forEach.call(root.querySelectorAll(".hpDrawer"), drawer);
    Array.prototype.forEach.call(root.querySelectorAll(".hpTimer"), timer);
    Array.prototype.forEach.call(root.querySelectorAll(".hpUsedAnim"), used);
    Array.prototype.forEach.call(root.querySelectorAll(".hpTile [data-hpscreen=button]"), function (b) { if (!b._fit) { b._fit = 1; button(b); } });
  }
  window.hpGal = { init: init };
})();
