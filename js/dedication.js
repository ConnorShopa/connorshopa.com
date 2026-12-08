/* Song dedication phones: the "sending" and "received" celebrations from the iOS handoffs.
   Each plays the handoff's two envelope Lotties (behind / in front of the album art) frame by frame; the album art and the dedication bubble
   follow the per-frame tracks, exactly as the prototype does. Everything is placed on the Lottie's 375 x 812 canvas, scaled to the phone. */
(function () {
  var A = "assets/dedication/", FPS = 30;
  var cache = {};
  function load(name) { return cache[name] || (cache[name] = fetch(A + name).then(function (r) { return r.json(); })); }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var prog = function (x, a, b) { return clamp((x - a) / (b - a), 0, 1); };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  function at(arr, f) { f = clamp(f, 0, arr.length - 1); var i = Math.floor(f), j = Math.min(i + 1, arr.length - 1); return arr[i] + (arr[j] - arr[i]) * (f - i); }
  var CHECK = '<svg viewBox="0 0 24 24" width="32" height="32"><path d="M4 12.5l5.2 5.2L20 6.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var uid = 0;
  // one outline for body and tip, so there is no seam between them: rounded body, small rounded tip, fill and a stroke that fades from the top
  function shape(w, h) {
    var r = 30, b = h - 8, c = w / 2, id = "dbg" + (++uid), o = 0.5;
    var d = "M" + (r + o) + " " + o + "H" + (w - r - o) + "A" + (r - o) + " " + (r - o) + " 0 0 1 " + (w - o) + " " + (r + o) + "V" + (b - r - o) + "A" + (r - o) + " " + (r - o) + " 0 0 1 " + (w - r - o) + " " + (b - o) +
      "H" + (c + 10) + "L" + (c + 3) + " " + (b + 6) + "Q" + c + " " + (b + 9) + " " + (c - 3) + " " + (b + 6) + "L" + (c - 10) + " " + (b - o) + "H" + (r + o) + "A" + (r - o) + " " + (r - o) + " 0 0 1 " + o + " " + (b - r - o) + "V" + (r + o) + "A" + (r - o) + " " + (r - o) + " 0 0 1 " + (r + o) + " " + o + "Z";
    return '<svg class="dbShape" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><defs><linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".21"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="' + d + '" fill="url(#' + id + 'f)" stroke="url(#' + id + 's)" stroke-width="1"/></svg>';
  }
  function bubbleHTML(title, name, msg, wrap, av) {
    return '<div class="dbT">' + title + '</div><div class="dbN"><img src="assets/gift/' + (av || "avatar-treblemaker.png") + '" alt=""><span>' + name + '</span></div><div class="dbM' + (wrap ? " wrap" : "") + '">' + msg + '</div>';
  }

  function start(hero) {
    if (hero.getAttribute("data-ded")) return; hero.setAttribute("data-ded", "1");
    var recv = hero.getAttribute("data-mode") === "recv";
    hero.innerHTML =
      '<div class="dStage">' +
      (recv ? '<div class="dApp"><i style="left:16px;top:60px;width:150px;height:28px"></i><i style="left:16px;top:110px;width:343px;height:180px"></i><i style="left:16px;top:306px;width:164px;height:164px"></i><i style="left:195px;top:306px;width:164px;height:164px"></i><i style="left:16px;top:486px;width:343px;height:72px"></i><i style="left:16px;top:570px;width:343px;height:72px"></i><i style="left:16px;top:654px;width:343px;height:72px"></i></div>' : '') +
      '<div class="dBg"></div><div class="dBack"></div>' +
      '<div class="dLabels"><b>Mirror</b><span>Porter Robinson</span>' + (recv ? "" : "<em>5:06</em>") + '</div>' +
      '<img class="dArt" src="' + A + 'album.png" alt="">' +
      '<div class="dFront"></div>' +
      '<div class="dBubble">' + shape(236, 117) + (recv ? bubbleHTML("Dedicated to you by:", "Roconn", "&ldquo;Happy birthday &#127880;&rdquo;", false, "avatar-roconn.png") : bubbleHTML("Dedicated to:", "TrebleMaker", "&ldquo;Happy birthday &#127880;&rdquo;", false)) + '</div>' +
      (recv ? '' :
        '<div class="dConf"><div class="dGlow"></div><div class="dCheck">' + CHECK + '</div><div class="dSent">Dedication sent</div></div>') +
      '<div class="dIsland"></div></div>';
    var $ = function (s) { return hero.querySelector(s); };
    var stage = $(".dStage"), bg = $(".dBg"), art = $(".dArt"), labels = $(".dLabels"), bub = $(".dBubble"), app = $(".dApp");
    var conf = $(".dConf"), glow = $(".dGlow"), check = $(".dCheck"), sent = $(".dSent");
    function fit() { hero.style.setProperty("--gs", (hero.clientWidth / 375) || 1); }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(hero);
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gen = 0, running = false, lots = [], tracks = null;

    Promise.all([load(recv ? "recv-back.json" : "send-back.json"), load(recv ? "recv-front.json" : "send-front.json"), load(recv ? "recv-tracks.json" : "send-tracks.json")]).then(function (r) {
      var mk = function (el, data) { return window.lottie.loadAnimation({ container: el, renderer: "svg", loop: false, autoplay: false, animationData: JSON.parse(JSON.stringify(data)), rendererSettings: { preserveAspectRatio: "xMidYMid slice" } }); };
      lots = [mk($(".dBack"), r[0]), mk($(".dFront"), r[1])]; tracks = r[2];
      if (reduce) { render(recv ? 129 : 152, 99); return; }
      running = true; render(recv ? 0 : 22);
      // starts only once its phone is on screen (scrolled to), and starts over each time it comes back into view
      var shown = false;
      hero.reshow = function () { shown = false; gen++; };
      setInterval(function () {
        if (!hero.isConnected) return;
        var ph = hero.closest(".phoneBlank") || hero, cs = getComputedStyle(ph), r = ph.getBoundingClientRect();
        var vis = cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0.9 && r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
        if (vis && !shown) { shown = true; if (recv) { gen++; stage.style.opacity = 1; render(0); } else loop(); }
        else if (!vis && shown) { shown = false; gen++; stage.style.opacity = 1; render(recv ? 0 : 22); }
      }, 200);
    }).catch(function (e) { if (window.console) console.warn("dedication", e); });

    var BW = 236, BH = 117;
    // ---- sending: lottie frames 22 -> 152 ---------------------------------------------------------------------------
    function renderSend(f) {
      var T = tracks, lf = Math.min(f, 149.5);
      lots.forEach(function (l) { l.goToAndStop(lf, true); });
      // album art: starts on the Song screen's cover, shrinks to 110 and then follows the card track
      var cs = at(T.card.scale, f) / T.card.scale[0], travel = ease(prog(f, 22, 44));
      var lift = 12 * prog(cs, 0.5, 1), px = at(T.card.x, f), py = at(T.card.y, f) - lift;
      var base = 118, size = (base + (110 - base) * travel) * cs;
      var cx = 187.5 + (px - 187.5) * travel, cy = 357 + (py - 357) * travel;
      art.style.cssText = "width:" + size + "px;height:" + size + "px;left:" + (cx - size / 2) + "px;top:" + (cy - size / 2) + "px;transform:rotate(" + at(T.card.rotation, f) + "deg)";
      labels.style.opacity = 1 - prog(f, 22, 30);
      // bubble: its tip anchored on the track point, lifted 25, starts where the Song screen had it
      var bh = BH, bsx = at(T.bubble.scale, f) / T.bubble.scale[0], restBottom = at(T.bubble.y, f) - 25, startBottom = 281;
      var bottom = startBottom + (restBottom - startBottom) * travel;
      bub.style.cssText = "width:" + BW + "px;height:" + bh + "px;left:" + (187.5 - BW / 2) + "px;top:" + (bottom - bh) + "px;transform:scale(" + bsx + ");opacity:" + (at(T.bubble.opacity, f) / 100);
      var a = ease(prog(f, 107, 116));
      conf.style.opacity = a; check.style.transform = "translateY(" + (8 * (1 - a)) + "px)"; sent.style.transform = "translateY(" + (-8 * a) + "px)"; glow.style.opacity = 0.8 * a;
    }
    // ---- received: elapsed frames 0 -> ~140, lottie frame = elapsed - 8 -------------------------------------------------
    function renderRecv(el) {
      var T = tracks, f = clamp(el - 8, 0, 129), lf = Math.min(f, 129);
      lots.forEach(function (l) { l.goToAndStop(lf, true); });
      var g = ease(prog(el, 0, 12)), R = 812 * 1.15 / 2 * g;
      bg.style.opacity = 0.8; bg.style.clipPath = "circle(" + R + "px at 187.5px 406px)"; app.style.filter = "blur(" + (6 * prog(el, 6, 12)) + "px)";
      var restS = at(T.card.scale, 129), cs = at(T.card.scale, f) / restS, lift = 44 * prog(cs, 0.7, 1);
      var size = 96 * cs, cx = at(T.card.x, f), cy = at(T.card.y, f) - lift - 44;
      art.style.cssText = "width:" + size + "px;height:" + size + "px;left:" + (cx - size / 2) + "px;top:" + (cy - size / 2) + "px;transform:rotate(" + at(T.card.rotation, f) + "deg);opacity:" + (f > 0 ? 1 : 0);
      var la = ease(prog(f, 72, 82)); labels.style.opacity = la;
      var bh = BH, bs = at(T.bubble.scale, f) / at(T.bubble.scale, 129), bottom = at(T.bubble.y, f) - 50 - 44;
      bub.style.cssText = "width:" + BW + "px;height:" + bh + "px;left:" + (187.5 - BW / 2) + "px;top:" + (bottom - bh) + "px;transform:scale(" + bs + ");opacity:" + (at(T.bubble.opacity, f) / 100);
      // once the song is out, the opened envelope (and its title) falls away off the bottom of the screen
      // a small squash first, then it drops with gravity: it speeds up and stretches tall and thin as it goes (like the gift box leaving)
      var wind = ease(prog(el, 99, 104)), fall = prog(el, 104, 115), g = Math.pow(fall, 2.2);
      var fy = 10 * wind * (1 - fall) + g * 900, sy = 1 - 0.08 * wind * (1 - fall) + 0.45 * g, sx = 1 + 0.04 * wind * (1 - fall) - 0.22 * g;
      var ft = el > 99 ? "translateY(" + fy + "px) scale(" + sx + "," + sy + ")" : "none";
      $(".dBack").style.transform = ft; $(".dFront").style.transform = ft;
    }
    function render(el, _) { recv ? renderRecv(el) : renderSend(el); }
    function T(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function play(from, to, hostEvt) {
      return new Promise(function (res) { var t0 = performance.now(), my = gen; (function tick(now) {
        if (my !== gen || !hero.isConnected) return res(false);
        var f = from + (now - t0) / 1000 * FPS; if (f >= to) { render(to); return res(true); } render(f); requestAnimationFrame(tick); })(t0); });
    }
    var host = hero.closest(".pgMedia") || hero.parentNode;
    // paired playback, as the gifting phones: the sending phone loops; the received phone starts the moment the envelope launches
    // ("ded:sent") and is wiped when the sender starts over ("ded:reset")
    async function loop() {
      var my = ++gen, alive = function () { return my === gen && hero.isConnected; };
      while (alive()) {
        stage.style.opacity = 1; render(22); await T(1100); if (!alive()) return;
        if (!(await play(22, 107))) return;
        host.dispatchEvent(new CustomEvent("ded:sent"));
        if (!(await play(107, 152))) return;
        await T(4300); if (!alive()) return;
        host.dispatchEvent(new CustomEvent("ded:reset"));
        stage.style.transition = "opacity .4s"; stage.style.opacity = 0; await T(450); stage.style.transition = "";
      }
    }
    async function receive() {
      gen++; stage.style.opacity = 1; await play(0, 138);
    }
    function wipe() { gen++; stage.style.transition = "opacity .4s"; stage.style.opacity = 0; setTimeout(function () { render(0); stage.style.transition = ""; stage.style.opacity = 1; }, 450); }
    if (recv) { host.addEventListener("ded:sent", function () { if (running && !reduce) receive(); }); host.addEventListener("ded:reset", function () { if (running && !reduce) wipe(); }); }
    hero.renderAt = function (f) { gen++; render(f); };
    document.addEventListener("giftdeep:open", function () { if (hero.reshow) hero.reshow(); });

  }
  window.dedHero = { init: function (root) { (root || document).querySelectorAll(".dedHero").forEach(start); } };
})();
