/* The Hyper Pass song screen: fills every [data-hpscreen] element with the screen, fits it to the element's height,
   draws the running stroke round the Hyper Pass button; the screen is display only (nothing is tappable). */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var IMG = "assets/hpscreen/";
  function coin() { return '<img class="hpCoin" src="' + IMG + 'credit_icon.svg" alt="" draggable="false">'; }
  var HYPER = '<div class="hpBtn hyper" data-price="9.9"><canvas class="hpRing halo" aria-hidden="true"></canvas><canvas class="hpRing" aria-hidden="true"></canvas>' +
      '<span class="ic"><img src="' + IMG + 'hyperpass_icon.svg" alt="" draggable="false"></span>' +
      '<span class="tx"><span class="tt">Hyper Pass</span><span class="st">Play Next · Pass 6 songs</span></span><span class="pr">9.9' + coin() + "</span></div>";
  var HTML =
    '<div class="hpScreen">' +
    '<i class="abs hpStatus" style="left:24px"></i><i class="abs hpStatus" style="right:24px"></i>' +
    '<div class="abs hpBack" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg></div>' +
    '<div class="abs hpBal"><span class="hpBalNum">24</span>' + coin() + "</div>" +
    '<img class="abs hpArt" src="' + IMG + 'mirror.jpg" alt="Mirror, Porter Robinson" draggable="false">' +
    '<div class="abs hpDots"><i></i><i></i><i></i></div>' +
    HYPER +
    '<div class="hpBtn fast" data-price="2.0"><span class="ic"><img src="' + IMG + 'action_icon.svg" alt="" draggable="false"></span>' +
      '<span class="tx"><span class="tt">Fast Pass</span><span class="st">Play 7th</span></span><span class="pr">2.0' + coin() + "</span></div>" +
    '<div class="hpBtn queue" data-price="1.0"><span class="ic"><img src="' + IMG + 'queue_icon.svg" alt="" draggable="false"></span>' +
      '<span class="tx"><span class="tt">Queue song</span></span><span class="pr">1.0' + coin() + "</span></div>" +
    '<div class="abs hpFoot">© 2001 Label Name</div></div>';

  // the stroke: a bright head with a smooth fading tail, drawn on a canvas along the button's rounded rectangle.
  // One loop takes LOOP ms.
  var LOOP = 3600, CORNER = 2.4, TAIL = 0.3; // CORNER: how many times faster the stroke is round the corners than along the sides (1 = even)
  function ring(box, rad, wOver) {
    var gen = box._rg = (box._rg || 0) + 1; // a redraw (the chip changed width) stops the previous loop
    var cvs = box.querySelectorAll("canvas.hpRing"), p = box.parentNode || box;
    var w = wOver || box.offsetWidth || 343, h = box.offsetHeight || 72, r = rad || 20, pad = 4, Q = 3, W = w + pad * 2, H = h + pad * 2;
    // sample the outline evenly (arc length), clockwise from the top-left corner's end
    var pts = [], per = 2 * (w - 2 * r) + 2 * (h - 2 * r) + 2 * Math.PI * r, N = Math.round(per), segs = [
      [r, 0, w - r, 0, 0], [w - r, r, 0, 0, -1], [w, r, w, h - r, 0], [w - r, h - r, 0, 0, 0], [w - r, h, r, h, 0], [r, h - r, 0, 0, 1], [0, h - r, 0, r, 0], [r, r, 0, 0, 2]];
    (function () {
      var a = [], k;
      function line(x1, y1, x2, y2) { var l = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(l)); for (k = 0; k < n; k++) a.push([x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n, 0]); }
      function arc(cx, cy, a0) { var n = Math.max(6, Math.round(Math.PI * r / 2)); for (k = 0; k < n; k++) { var t = a0 + (Math.PI / 2) * k / n; a.push([cx + r * Math.cos(t), cy + r * Math.sin(t), 1]); } }
      line(r, 0, w - r, 0); arc(w - r, r, -Math.PI / 2); line(w, r, w, h - r); arc(w - r, h - r, 0); line(w - r, h, r, h); arc(r, h - r, Math.PI / 2); line(0, h - r, 0, r); arc(r, r, Math.PI);
      pts = a;
    })();
    N = pts.length;
    // speed along the outline: CORNER times faster round the corners than on the straight sides, blended smoothly
    var cum = [0], sm = [], B = 36, i0, k0, s0, pass;
    for (i0 = 0; i0 < N; i0++) sm.push(pts[i0][2]);
    for (pass = 0; pass < 2; pass++) { var nx = []; for (i0 = 0; i0 < N; i0++) { s0 = 0; for (k0 = -B; k0 <= B; k0++) s0 += sm[(i0 + k0 + N * 4) % N]; nx.push(s0 / (2 * B + 1)); } sm = nx; }
    for (i0 = 0; i0 < N; i0++) cum.push(cum[i0] + 1 / (1 + (CORNER - 1) * sm[i0]));
    // head position (a fractional index along the outline) for loop progress p in 0..1
    function headAt(p) { var T = cum[N] * p, lo = 0, hi = N; while (lo < hi) { var m = (lo + hi) >> 1; if (cum[m + 1] < T) lo = m + 1; else hi = m; } return lo + (T - cum[lo]) / (cum[lo + 1] - cum[lo] || 1); }
    function pt(v) { v = ((v % N) + N) % N; var a = Math.floor(v), f = v - a, p0 = pts[a % N], p1 = pts[(a + 1) % N]; return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]; }
    var ctxs = [].map.call(cvs, function (c) { c.width = W * Q; c.height = H * Q; var x = c.getContext("2d"); x.scale(Q, Q); x.translate(pad, pad); x.lineCap = "round"; x.lineJoin = "round"; return x; });
    function draw(x, halo, head) {
      x.clearRect(-pad, -pad, W, H);
      if (!halo) { x.strokeStyle = "rgba(176,170,255,0.4)"; x.lineWidth = 1.5; x.beginPath(); x.roundRect ? x.roundRect(0, 0, w, h, r) : x.rect(0, 0, w, h); x.stroke(); }
      var len = Math.round(N * TAIL), i, t, a, c;
      for (i = 0; i < len; i++) {
        t = 1 - i / len; a = Math.pow(t, 1.7);
        var p0 = pt(head - i - 1), p1 = pt(head - i);
        c = t > 0.8 ? "255,255,255" : t > 0.45 ? "207,202,255" : "140,130,255";
        x.strokeStyle = "rgba(" + (halo ? "143,134,255" : c) + "," + (halo ? 0.9 * a : a).toFixed(3) + ")";
        x.lineWidth = (halo ? 6 : 2.6) * (0.08 + 0.92 * Math.pow(t, 1.3)); // tapers to a point at the tail
        x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke();
      }
    }
    function frame(now) {
      if (!cvs[0].isConnected || box._rg !== gen) return;
      var head = headAt((now % LOOP) / LOOP);
      draw(ctxs[0], true, head); draw(ctxs[1], false, head);
      requestAnimationFrame(frame);
    }
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(ctxs[0], true, Math.floor(N * 0.3)); draw(ctxs[1], false, Math.floor(N * 0.3)); }
    else requestAnimationFrame(frame);
  }

  // the animated hero: just the chip and the buttons (no phone frame, art or song details), flipping between two states on a loop (nothing is tappable).
  // A: Fast Pass and Queue song, with a "Hyper Pass ready" chip.  B: the Hyper Pass button, with a "Cancel" chip.
  var SHOW_CHARGING = false; // the charging state (bar + countdown, then the bar morphs into the chip) is switched off for now: set to true to bring it back
  var HOLD = 2600, CHARGE = 4600, MORPH = 520, TAP = 750, USED = 3600; // TAP: the Hyper Pass button gets pressed; USED: the album art and song details light up // ms: each of the two toggle states stays this long; the charging state runs this long
  var TOGGLE =
    '<div class="hpScreen hpToggle">' +
    '<div class="abs hpCharge"><div class="chTop"><img src="' + IMG + 'hyperpass_icon.svg" alt="" draggable="false"><span>Hyper Pass charging · <b class="chT">59m 20s</b></span>' +
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="8" cy="8" r="6.6"/><path d="M8 7.2v4M8 4.7v.1"/></svg></div>' +
      '<div class="chBar"><i class="chFill"></i></div></div>' +
    '<div class="abs hpChip"><canvas class="hpRing halo" aria-hidden="true"></canvas><canvas class="hpRing" aria-hidden="true"></canvas><div class="chipClip">' +
      '<div class="chipA"><img src="' + IMG + 'hyperpass_icon.svg" alt="" draggable="false"><span>Hyper Pass ready</span></div>' +
      '<div class="chipB"><i class="x"><svg viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M3 3l6 6M9 3l-6 6"/></svg></i><span>Cancel</span></div></div></div>' +
    '<div class="hpBtn fast"><span class="ic"><img src="' + IMG + 'action_icon.svg" alt="" draggable="false"></span>' +
      '<span class="tx"><span class="tt">Fast Pass</span><span class="st"><span class="sw"><i class="s1">Queue 3rd</i><i class="s2">Play 6th</i></span></span></span>' +
      '<span class="pr"><span class="sw r"><i class="s1">3</i><i class="s2">2.0</i></span>' + coin() + "</span></div>" +
    '<div class="hpBtn queue"><span class="ic"><img src="' + IMG + 'queue_icon.svg" alt="" draggable="false"></span>' +
      '<span class="tx"><span class="tt">Queue song</span></span><span class="pr"><span class="sw r"><i class="s1">2</i><i class="s2">1.0</i></span>' + coin() + "</span></div>" +
    '<div class="abs hpUsed"><div class="uBeam"><svg viewBox="0 0 300 160" width="300" height="160" aria-hidden="true"><defs><filter id="hpBlurA" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter><filter id="hpBlurB" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<linearGradient id="hpBeamA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4c7ff" stop-opacity="0"/><stop offset="0.28" stop-color="#b3b6ff" stop-opacity="0.7"/><stop offset="0.62" stop-color="#9a9ff8" stop-opacity="0.95"/><stop offset="1" stop-color="#ffffff" stop-opacity="1"/></linearGradient>' +
      '<linearGradient id="hpBeamB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.45"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient></defs>' +
      '<path filter="url(#hpBlurA)" fill="url(#hpBeamA)" d="M115 0 L185 0 L185 62 C188 102 262 126 300 160 L0 160 C38 126 112 102 115 62 Z"/>' +
      '<path filter="url(#hpBlurB)" fill="url(#hpBeamB)" d="M139 36 L161 36 L161 100 C163 128 215 146 236 160 L64 160 C85 146 137 128 139 100 Z"/></svg></div><div class="uSource"></div><div class="uLift"><div class="uBlast"></div><div class="uGlow"></div><img class="uArt" src="' + IMG + 'mirror.jpg" alt="" draggable="false">' +
      '<div class="uTitle">Mirror</div><div class="uArtist">Porter Robinson</div><div class="uTime">3:13</div></div></div>' +
    '<div class="hpBtn hyper"><canvas class="hpRing halo" aria-hidden="true"></canvas><canvas class="hpRing" aria-hidden="true"></canvas>' +
      '<span class="ic"><img src="' + IMG + 'hyperpass_icon.svg" alt="" draggable="false"></span>' +
      '<span class="tx"><span class="tt">Hyper Pass</span><span class="st">Play Next</span></span><span class="pr">9' + coin() + "</span></div>" +
    "</div>";

  function build(box) {
    box.setAttribute("data-ready", "1"); box.classList.add("hpScreenBox");
    var btnOnly = box.getAttribute("data-hpscreen") === "button";
    box.classList.toggle("btnOnly", btnOnly);
    var isToggle = box.getAttribute("data-hpscreen") === "toggle";
    if (isToggle) { btnOnly = true; box.classList.add("btnOnly", "tgl"); }
    box.innerHTML = isToggle ? TOGGLE : btnOnly ? '<div class="hpScreen hpBtnOnly">' + HYPER + "</div>" : HTML;
    var scr = box.firstChild;
    ring(scr.querySelector(".hpBtn.hyper"));
    // the chip is as wide as its words in each state (icon + gap + text + padding), measured, so a different font or a late-loading one never clips or crowds it
    function fitChip() {
      var chip = scr.querySelector(".hpChip"); if (!chip) return;
      var a = chip.querySelector(".chipA span"), b = chip.querySelector(".chipB span"); if (!a || !b || !a.offsetWidth) return;
      var wA = Math.ceil(a.offsetWidth + 20 + 7 + 36);
      chip.style.setProperty("--wA", wA + "px");
      // the light is drawn at the chip's real size (stretching a canvas squashes the round ends into ovals)
      if (chip._ringW !== wA) { chip._ringW = wA; ring(chip, 18, wA); } chip.style.setProperty("--wB", Math.ceil(b.offsetWidth + 20 + 7 + 36) + "px");
    }
    if (isToggle) { fitChip(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitChip); if (window.ResizeObserver) new ResizeObserver(fitChip).observe(box); window.addEventListener("load", fitChip); }
    if (isToggle && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      // charging (the bar fills, the countdown runs down fast) -> the bar morphs into the chip -> ready (Fast Pass / Queue + chip) -> Hyper Pass button + Cancel -> the button is tapped -> the album art and song details light up -> back to ready
      var fill = scr.querySelector(".chFill"), txt = scr.querySelector(".chT"), order = SHOW_CHARGING ? ["c", "m", "a", "b"] : (box.getAttribute("data-seq") === "full" ? ["a", "b", "t", "u"] : ["a", "b"]), idx = 0, t0 = 0, raf = 0;
      function draw(p) { fill.style.width = (p * 100).toFixed(1) + "%"; var s = Math.max(0, Math.round(3560 * (1 - p))); txt.textContent = Math.floor(s / 60) + "m " + (s % 60 < 10 ? "0" : "") + (s % 60) + "s"; }
      function enter(i) {
        var st = order[i]; cancelAnimationFrame(raf); fitChip();
        if (st === "c") { draw(0.08); t0 = performance.now(); (function step(t) { if (!box.isConnected) return; var q = Math.min(1, (t - t0) / CHARGE); draw(0.08 + 0.92 * Math.pow(q, 1.35)); if (q < 1) raf = requestAnimationFrame(step); })(t0); }
        scr.classList.toggle("isC", st === "c" || st === "m"); scr.classList.toggle("isM", st !== "c"); scr.classList.toggle("isB", st === "b" || st === "t"); scr.classList.toggle("isT", st === "t"); scr.classList.toggle("isU", st === "u");
        setTimeout(function () { if (box.isConnected) { idx = (i + 1) % order.length; enter(idx); } }, st === "c" ? CHARGE : st === "m" ? MORPH : st === "t" ? TAP : st === "u" ? USED : HOLD);
      }
      enter(0);
    }
  }
  function init(root) { Array.prototype.forEach.call((root || document).querySelectorAll("[data-hpscreen]:not([data-ready])"), build); }
  window.hpScreens = { init: init, ring: ring, hyper: HYPER, coin: coin };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(); }); else init();
})();
