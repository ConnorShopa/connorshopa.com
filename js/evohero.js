/* TouchTunes Mobile card hero, only the new icon. It is drafted in fine line first (construction lines, the tile outline with
   overshooting strokes, corner radius arcs, the play triangle, sketched dot circles), then the elements stagger into their finished,
   pixel-perfect form: the tile fills, the dots pop in one by one, and the purple shadow arrives. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, parent) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var R = 71.6, W = 320, DOTS = [[105, 92], [105, 160], [105, 228], [162.8, 125], [162.8, 193], [220, 160]];
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; }
  // iOS app icon shape: radius 22.37% of the width with continuous ("squircle") corners, the 60% smoothing Apple's mask uses
  function sq(W, r, s, ox) {
    ox = ox || 0; var p = (1 + s) * r; if (p > W / 2) { s = Math.min(s, W / 2 / r - 1); p = W / 2; }
    var rad = Math.PI / 180, am = 90 * (1 - s), arc = Math.sin(am / 2 * rad) * r * Math.SQRT2, al = (90 - am) / 2, p34 = r * Math.tan(al / 2 * rad), be = 45 * s,
        c = p34 * Math.cos(be * rad), d = c * Math.tan(be * rad), b = (p - arc - c - d) / 3, a = 2 * b;
    var TR = [[W - p, 0], [W - p + a, 0], [W - p + a + b, 0], [W - p + a + b + c, d], [W - d, p - a - b - c], [W, p - a - b], [W, p - a], [W, p]];
    function rot(pt, k) { for (var i = 0; i < k; i++) pt = [W - pt[1], pt[0]]; return [pt[0] + ox, pt[1] + ox]; }
    function f(pt) { return pt[0].toFixed(2) + " " + pt[1].toFixed(2); }
    function corner(k, first) { var q = TR.map(function (pt) { return rot(pt, k); });
      return (first ? "M" : "L") + f(q[0]) + " C" + f(q[1]) + "," + f(q[2]) + "," + f(q[3]) + " A" + r + " " + r + " 0 0 1 " + f(q[4]) + " C" + f(q[5]) + "," + f(q[6]) + "," + f(q[7]); }
    return { p: p, corner: corner, d: corner(0, 1) + corner(1) + corner(2) + corner(3) + "Z" };
  }
  var RR = 0.2237 * 320, SM = 0.6, R0 = 0.6;   // the icon starts as a square (R0) and rounds off to the iOS radius (RR)
  function start(host) {
    if (host._evo2) return; host._evo2 = true;
    if (!window.gsap) return;
    var g = window.gsap;
    var svg = el("svg", { viewBox: "0 0 320 320", "aria-hidden": "true" }, host); svg.style.overflow = "visible";
    var defs = el("defs", {}, svg);
    // graphite: wobble the line a touch and break it up with paper grain
    var pf = el("filter", { id: "e2Pencil", filterUnits: "userSpaceOnUse", x: "-90", y: "-90", width: "500", height: "500" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.07", numOctaves: "2", seed: "4", result: "w" }, pf);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "w", scale: "3.2", xChannelSelector: "R", yChannelSelector: "G", result: "d" }, pf);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "1.3", numOctaves: "1", seed: "9", result: "g" }, pf);
    el("feColorMatrix", { in: "g", type: "matrix", values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.2 0 0 0 -0.7", result: "ga" }, pf);
    el("feComposite", { in: "d", in2: "ga", operator: "in" }, pf);
    var blur = el("filter", { id: "e2Blur", x: "-60%", y: "-60%", width: "220%", height: "220%" }, defs); el("feGaussianBlur", { stdDeviation: "34" }, blur);
    var rb = el("filter", { id: "e2RingBlur", filterUnits: "userSpaceOnUse", x: "-60", y: "-60", width: "440", height: "440" }, defs); el("feGaussianBlur", { stdDeviation: "4" }, rb);
    var sh = el("filter", { id: "e2Shadow", x: "-80%", y: "-80%", width: "260%", height: "260%" }, defs); el("feGaussianBlur", { stdDeviation: "36" }, sh);
    var dg = el("linearGradient", { id: "e2Dots", x1: "0", y1: "70", x2: "0", y2: "250", gradientUnits: "userSpaceOnUse" }, defs);
    el("stop", { offset: "0", "stop-color": "#F049FF" }, dg); el("stop", { offset: "1", "stop-color": "#7B1CFF" }, dg);
    var gloss = el("linearGradient", { id: "e2Gloss", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    el("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": "0.9" }, gloss); el("stop", { offset: "0.5", "stop-color": "#fff", "stop-opacity": "0.08" }, gloss); el("stop", { offset: "1", "stop-color": "#fff", "stop-opacity": "0" }, gloss);
    var tg = el("linearGradient", { id: "e2Tile", x1: "0", y1: "0", x2: "0", y2: "320", gradientUnits: "userSpaceOnUse" }, defs);   // dark purple at the top falling to black
    el("stop", { offset: "0", "stop-color": "#2A0A5E" }, tg); el("stop", { offset: "0.55", "stop-color": "#0F0524" }, tg); el("stop", { offset: "1", "stop-color": "#000000" }, tg);
    // the glow behind the icon is a purple-to-white gradient that drifts slowly round behind it
    var gg = el("linearGradient", { id: "e2GlowGrad", x1: "-20", y1: "-20", x2: "340", y2: "340", gradientUnits: "userSpaceOnUse" }, defs);
    [["0", "#A74FEF"], ["0.38", "#C07AFF"], ["0.5", "#FFFFFF"], ["0.62", "#C07AFF"], ["1", "#A74FEF"]].forEach(function (s) { el("stop", { offset: s[0], "stop-color": s[1] }, gg); });
    var dsf = el("filter", { id: "e2DotShadow", x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs); el("feGaussianBlur", { stdDeviation: "7" }, dsf);
    // embossed dots: a soft glow round the inside of the rim, a shadow inside the lower right and a highlight inside the upper left
    var em = el("filter", { id: "e2Emboss", filterUnits: "userSpaceOnUse", x: "-20", y: "-20", width: "360", height: "360" }, defs);
    el("feGaussianBlur", { in: "SourceAlpha", stdDeviation: "5", result: "gb" }, em);
    el("feComposite", { in: "SourceAlpha", in2: "gb", operator: "out", result: "gi" }, em);
    el("feFlood", { "flood-color": "#FFC4FF", "flood-opacity": "0.2", result: "gc" }, em); el("feComposite", { in: "gc", in2: "gi", operator: "in", result: "glow" }, em);
    el("feOffset", { in: "SourceAlpha", dx: "-1.5", dy: "-4", result: "so" }, em); el("feGaussianBlur", { in: "so", stdDeviation: "3", result: "sb" }, em);
    el("feComposite", { in: "SourceAlpha", in2: "sb", operator: "out", result: "si" }, em);
    el("feFlood", { "flood-color": "#2A0058", "flood-opacity": "0.3", result: "sc" }, em); el("feComposite", { in: "sc", in2: "si", operator: "in", result: "shade" }, em);
    el("feOffset", { in: "SourceAlpha", dx: "1.5", dy: "3", result: "ho" }, em); el("feGaussianBlur", { in: "ho", stdDeviation: "2", result: "hb" }, em);
    el("feComposite", { in: "SourceAlpha", in2: "hb", operator: "out", result: "hi" }, em);
    el("feFlood", { "flood-color": "#FFFFFF", "flood-opacity": "0.2", result: "hc" }, em); el("feComposite", { in: "hc", in2: "hi", operator: "in", result: "light" }, em);
    var emm = el("feMerge", {}, em); ["SourceGraphic", "glow", "shade", "light"].forEach(function (n) { el("feMergeNode", { in: n }, emm); });
    var clip = el("clipPath", { id: "e2Clip" }, defs), clipPathEl = el("path", { d: sq(320, R0, SM).d }, clip);
    var reveal = el("clipPath", { id: "e2Reveal" }, defs); var revR = el("rect", { x: "-20", y: "-20", width: "360", height: "360" }, reveal);

    // ---- the finished icon (hidden until the sketch hands over) ----
    var root = el("g", {}, svg), iconG = el("g", {}, root), fin = el("g", {}, iconG);
    var glow = el("ellipse", { cx: "156", cy: "176", rx: "158", ry: "146", fill: "url(#e2GlowGrad)", opacity: "0", filter: "url(#e2Blur)" }, fin);
    var tileG = el("g", { "clip-path": "url(#e2Reveal)", opacity: "0" }, fin);
    var tilePath = el("path", { d: sq(320, R0, SM).d, fill: "url(#e2Tile)" }, tileG);
    var clipped = el("g", { "clip-path": "url(#e2Clip)" }, tileG);
    var shadow = el("g", { transform: "translate(-12 14)", filter: "url(#e2Shadow)", opacity: "0" }); fin.insertBefore(shadow, tileG);   // behind the tile
    var shPath = el("path", { d: sq(320, R0, SM).d, fill: "url(#e2GlowGrad)", stroke: "url(#e2GlowGrad)", "stroke-width": "30", "stroke-linejoin": "round" }, shadow);
    var sheen = el("rect", { width: "320", height: "160", fill: "url(#e2Gloss)", opacity: "0.16" }, clipped);
    var edgePath = el("path", { d: sq(318, 0.5, SM, 1).d, fill: "none", stroke: "#fff", "stroke-opacity": "0.16", "stroke-width": "2" }, tileG);
    // each dot casts its own soft purple drop shadow onto the tile, behind it
    var dsClip = el("g", { "clip-path": "url(#e2Clip)" }, fin), dsG = el("g", { filter: "url(#e2DotShadow)", transform: "translate(-2 5)" }, dsClip);
    var dotSh = DOTS.map(function (p) { return el("circle", { cx: p[0], cy: p[1], r: "0", fill: "#B44CFF", opacity: "0" }, dsG); });
    var dotGrp = el("g", { filter: "url(#e2Emboss)" }, fin);
    var dotEls = DOTS.map(function (p) { return el("circle", { cx: p[0], cy: p[1], r: "22", fill: "url(#e2Dots)", opacity: "0" }, dotGrp); });

    // ---- the ring light: a white-hot head with a tapering purple tail circling the icon, after the Hyper Pass button ring ----
    var ringG = el("g", { opacity: "0", fill: "none", "stroke-linecap": "round" }, fin), ringPath = el("path", { d: sq(328, RR + 4, SM, -4).d, fill: "none" }, ringG);
    ringPath.setAttribute("stroke", "rgba(214,176,255,0.38)"); ringPath.setAttribute("stroke-width", "1.5");
    var RN = 420, NK = 12, rptsK = [], K = 64, ST = 2, rpts, kk, ri;
    for (kk = 0; kk <= NK; kk++) {   // the ring's path for each radius between square and round, so it can follow the corners as they form
      ringPath.setAttribute("d", sq(328, R0 + (RR - R0) * kk / NK + 4, SM, -4).d);
      var rtot = ringPath.getTotalLength(), arr = [];
      for (ri = 0; ri < RN; ri++) { var rq = ringPath.getPointAtLength(rtot * ri / RN); arr.push([rq.x, rq.y]); }
      var best = 0, bd = 1e9;   // start every ring at the top left, so index 0 is the same spot on every shape and the head runs clockwise into the top right corner
      arr.forEach(function (q, qi) { var dd = Math.abs(q[0] - 40) + Math.abs(q[1] + 4) * 3; if (dd < bd) { bd = dd; best = qi; } });
      rptsK.push(arr.slice(best).concat(arr.slice(0, best)));
    }
    rpts = rptsK[0]; ringPath.setAttribute("d", sq(328, R0 + 4, SM, -4).d);
    function setRingM(m) { var k = Math.max(0, Math.min(NK, m * NK)), a = Math.min(NK - 1, Math.floor(k)), f = k - a, A = rptsK[a], B = rptsK[a + 1], out = [];
      for (var q = 0; q < RN; q++) out.push([A[q][0] + (B[q][0] - A[q][0]) * f, A[q][1] + (B[q][1] - A[q][1]) * f]); rpts = out; }
    function rpt(v) { v = ((v % RN) + RN) % RN; var a = Math.floor(v), f = v - a, p0 = rpts[a % RN], p1 = rpts[(a + 1) % RN]; return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]; }
    // Hyper Pass pacing: the light runs CORNERS times faster round the corners than along the sides, with the change of speed blended smoothly
    var CORNERS = 2.4, sm = [], cum = [0], bi, bk, bs, bp, bmax = 0, fp = rptsK[NK];
    for (bi = 0; bi < RN; bi++) { var pa = fp[(bi - 1 + RN) % RN], pb = fp[bi], pc = fp[(bi + 1) % RN], d1 = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), d2 = Math.atan2(pc[1] - pb[1], pc[0] - pb[0]), dd = Math.abs(Math.atan2(Math.sin(d2 - d1), Math.cos(d2 - d1))); sm.push(dd); if (dd > bmax) bmax = dd; }
    sm = sm.map(function (v) { return Math.min(1, v / (bmax * 0.6)); });
    for (bp = 0; bp < 2; bp++) { var nx = []; for (bi = 0; bi < RN; bi++) { bs = 0; for (bk = -26; bk <= 26; bk++) bs += sm[(bi + bk + RN * 4) % RN]; nx.push(bs / 53); } sm = nx; }
    for (bi = 0; bi < RN; bi++) cum.push(cum[bi] + 1 / (1 + (CORNERS - 1) * sm[bi]));
    function headAt(p) { var T = cum[RN] * (p - Math.floor(p)), lo = 0, hi = RN; while (lo < hi) { var m = (lo + hi) >> 1; if (cum[m + 1] < T) lo = m + 1; else hi = m; } return lo + (T - cum[lo]) / (cum[lo + 1] - cum[lo] || 1); }
    // when the light is at 3/4 of the top edge and at 1/4 of the way down the right edge: the corner rounds off in exactly the time it takes to glide across that stretch
    function nearIdx(x, y) { var bi2 = 0, bd2 = 1e9; fp.forEach(function (q, qi) { var dd = Math.abs(q[0] - x) + Math.abs(q[1] - y); if (dd < bd2) { bd2 = dd; bi2 = qi; } }); return bi2; }
    var cA = cum[nearIdx(W * 0.75, -4)] / cum[RN], cB = cum[nearIdx(W + 4, W * 0.25)] / cum[RN];
    var haloG = el("g", { filter: "url(#e2RingBlur)" }, ringG), tailG = el("g", {}, ringG), hs = [], ts = [];
    for (var ki = 0; ki < K; ki++) {
      var kt = 1 - ki / K, ka = Math.pow(kt, 1.7), kc = kt > 0.8 ? "255,255,255" : kt > 0.45 ? "225,190,255" : "167,79,239";
      hs.push(el("line", { "stroke-linecap": "butt", stroke: "rgba(167,79,239," + (0.9 * ka).toFixed(3) + ")", "stroke-width": (13 * (0.08 + 0.92 * Math.pow(kt, 1.3))).toFixed(2) }, haloG));
      ts.push(el("line", { "stroke-linecap": "butt", stroke: "rgba(" + kc + "," + ka.toFixed(3) + ")", "stroke-width": (4.8 * (0.08 + 0.92 * Math.pow(kt, 1.3))).toFixed(2) }, tailG));
    }
    function ringAt(head) {
      for (var k = 0; k < K; k++) { var a = rpt(head - (k + 1) * ST), b = rpt(head - k * ST);
        [hs[k], ts[k]].forEach(function (l) { l.setAttribute("x1", a[0].toFixed(1)); l.setAttribute("y1", a[1].toFixed(1)); l.setAttribute("x2", b[0].toFixed(1)); l.setAttribute("y2", b[1].toFixed(1)); }); }
    }
    ringAt(0);

    // ---- the drafted linework ----
    var ink = "#EDE6FF";
    var sk = el("g", { fill: "none", stroke: ink, "stroke-linecap": "round", "stroke-linejoin": "round" }, iconG);
    var strokes = [];
    function len0(p) { return p.getTotalLength(); }
    function path(d, w, o, dash) { var p = el("path", { d: d, "stroke-width": w, "stroke-opacity": o }, sk); if (dash) p.setAttribute("data-dash", dash); strokes.push(p); return p; }
    function j(n) { return (rnd() * n * 0.06).toFixed(2); }   // draughtsman: lines are true, just a hair of play
    function line(x1, y1, x2, y2, w, o, jit) { jit = jit == null ? 1.4 : jit;
      return path("M" + (x1 + +j(jit)) + " " + (y1 + +j(jit)) + " L" + (x2 + +j(jit)) + " " + (y2 + +j(jit)), w, o); }
    function circ(cx, cy, r, w, o) { var a = -Math.PI / 2, e = 1, x = cx + +j(1.6), y = cy + +j(1.6), rr = r + +j(1.4);
      // a hand-drawn loop: starts at an angle, overshoots slightly past closing
      var s = a, n = 72, d = "";
      for (var i = 0; i <= n; i++) { var t = s + (i / n) * Math.PI * 2, k = rr * 1;
        d += (i ? "L" : "M") + (x + Math.cos(t) * k * e).toFixed(1) + " " + (y + Math.sin(t) * k / e).toFixed(1); }
      return path(d, w, o); }

    var cons = [];   // light construction lines (they draw first and fade first)
    cons.push(line(-34, 160, 354, 160, 1, 0.38, 1.2), line(160, -34, 160, 354, 1, 0.38, 1.2));
    cons.push(line(-34, -34, 354, 354, 1, 0.2, 1.4), line(354, -34, -34, 354, 1, 0.2, 1.4));
    cons.push(line(-34, 0, 354, 0, 1, 0.22, 1), line(-34, 320, 354, 320, 1, 0.22, 1), line(0, -34, 0, 354, 1, 0.22, 1), line(320, -34, 320, 354, 1, 0.22, 1));
    // dimension line above the tile
    var dims = [];   // (the width dimension arrow was removed)
    // the tile outline in the iOS shape: four straight strokes that overshoot a touch, four continuous corners, then a second lighter pass
    var S = sq(W, R0, SM), main = [], second = [];
    // the whole outline is ONE stroke, round the continuous corners without lifting; a lighter second pass follows it round
    var outline = path(S.d, 1.9, 0.95), S2 = sq(W + 5, R0, SM, -2.5);
    main.push(outline); second.push(path(S2.d, 1.1, 0.5));
    // the play triangle the dots sit on, then each dot as a hand-drawn circle with a centre cross
    var tri = [line(105, 92, 105, 228, 1.2, 0.6, 1), line(105, 92, 220, 160, 1.2, 0.6, 1), line(105, 228, 220, 160, 1.2, 0.6, 1), line(105, 160, 220, 160, 1, 0.4, 1)];
    var dots = [], crosses = [];
    DOTS.forEach(function (p) {
      dots.push(circ(p[0], p[1], 22, 1.8, 0.95), circ(p[0], p[1], 22.8, 1, 0.45));
    });

    // the app label, set under the finished icon like a home screen icon
    var label = el("text", { x: "160", y: "372", "text-anchor": "middle", fill: "#FFFFFF", opacity: "0", "font-size": "40", "font-weight": "600", "letter-spacing": "0.4" }, root);
    label.setAttribute("font-family", "'Proxima Nova', 'ProximaNova', -apple-system, 'SF Pro Text', system-ui, sans-serif"); label.textContent = "TouchTunes";
    var ic = { s: 1, dy: 0 };
    function placeIcon() { iconG.setAttribute("transform", "translate(0 " + ic.dy.toFixed(2) + ") translate(160 160) scale(" + ic.s.toFixed(4) + ") translate(-160 -160)"); }
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tl = g.timeline({ paused: true, repeat: -1 });
    var len = new Map();
    strokes.forEach(function (p) { var L = p.getTotalLength(); len.set(p, L); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    // every drawn line uses one bezier: a soft start, a quick middle and a very long, slow settle at the end, like butter
    var BUTTER = "expo.out", SMOOTH = "power2.out", MORPH = "sine.inOut";
    try { if (window.CustomEase) { g.registerPlugin(window.CustomEase); window.CustomEase.create("e2Butter", "M0,0 C0.28,0 0.06,1 1,1"); window.CustomEase.create("e2Smooth", "M0,0 C0.36,0 0.12,1 1,1"); window.CustomEase.create("e2Morph", "M0,0 C0.42,0 0.18,1 1,1"); BUTTER = "e2Butter"; SMOOTH = "e2Smooth"; MORPH = "e2Morph"; } } catch (e) {}
    // one continuous take: no camera moves and no cuts, the icon stays centred
    function draw(p, t, d, ease) {
      var L = len.get(p), o = { v: 0 };
      tl.fromTo(o, { v: 0 }, { v: 1, duration: d, ease: ease || BUTTER, immediateRender: false, onUpdate: function () { p.style.strokeDashoffset = L * (1 - o.v); } }, t);
    }
    var mo = { m: 0 };
    function shapeAt(r) {   // every shape that carries the corner radius, rebuilt for radius r
      var d0 = sq(320, r, SM).d;
      clipPathEl.setAttribute("d", d0); tilePath.setAttribute("d", d0); shPath.setAttribute("d", d0);
      edgePath.setAttribute("d", sq(318, Math.max(0.5, r - 1), SM, 1).d);
      ringPath.setAttribute("d", sq(328, r + 4, SM, -4).d);
      outline.setAttribute("d", sq(W, r, SM).d); second[0].setAttribute("d", sq(W + 5, r, SM, -2.5).d);
    }
    function resetStrokes() {
      mo.m = 0; shapeAt(R0); setRingM(0);
      strokes.forEach(function (p) { p.style.strokeDasharray = len.get(p); p.style.strokeDashoffset = len.get(p); p.style.opacity = 1; });
    }
    tl.call(resetStrokes, null, 0);

    // 1) the layout guides, then the square outline in one smooth stroke, the triangle and the dots overlapping from the bottom left up
    cons.forEach(function (p, i) { draw(p, 0.2 + i * 0.14, 0.9); });
    var OD = 3.4, t0 = 1.6;
    draw(outline, t0, OD, SMOOTH); draw(second[0], t0 + 0.5, OD, SMOOTH);
    tri.forEach(function (p, i) { draw(p, t0 + OD - 0.4 + i * 0.14, 0.3); });
    var ds = t0 + OD + 0.2, order = [2, 4, 1, 5, 3, 0];
    order.forEach(function (di, n) { var s0 = ds + n * 0.13; draw(dots[di * 2], s0, 0.6); draw(dots[di * 2 + 1], s0 + 0.1, 0.45); });
    // 2) the hand-over: the fill fades in and the ring light starts, and at the same moment the square icon rounds off into the iOS shape
    var H = ds + order.length * 0.13 + 0.4, LAP = 4.8, out = H + 10.6;
    tl.call(function () { outline.style.strokeDasharray = "none"; second[0].style.strokeDasharray = "none"; outline.style.strokeDashoffset = 0; second[0].style.strokeDashoffset = 0; }, null, H + 0.3 + LAP * cA - 0.3);
    tl.fromTo(mo, { m: 0 }, { m: 1, duration: LAP * (cB - cA) + 0.5, ease: MORPH, immediateRender: false, onUpdate: function () { shapeAt(R0 + (RR - R0) * mo.m); setRingM(mo.m); } }, H + 0.3 + LAP * cA - 0.25);   // the corners round off, on a soft bezier centred on the light's glide over the corner just as the light zips round the top right one
    tl.to(ringG, { opacity: 0, duration: 1.0, ease: "sine.inOut" }, H + 0.3 + LAP * cB + 0.3);   // once the corner has rounded off, the ring light fades away
    tl.to(tileG, { opacity: 1, duration: 3.2, ease: "sine.inOut" }, H);
    tl.to(ringG, { opacity: 1, duration: 0.4, ease: "sine.inOut" }, H + 0.3);
    var rp = { v: 0 }; tl.fromTo(rp, { v: 0 }, { v: (out - H - 0.3) / LAP * RN, duration: out - H - 0.3, ease: "none", immediateRender: false, onUpdate: function () { ringAt(headAt(rp.v / RN)); } }, H + 0.3);
    tl.to(cons.concat(tri), { opacity: 0, duration: 2.4, ease: "sine.inOut" }, H + 0.2);
    tl.to(main.concat(second), { opacity: 0, duration: 2.4, ease: "sine.inOut" }, H + 0.9);
    dots.forEach(function (p, i) { tl.to(p, { opacity: 0, duration: 0.8, ease: "sine.inOut" }, H + 3.6 + Math.floor(i / 2) * 0.15); });
    dotEls.forEach(function (c, i) {
      tl.fromTo(c, { opacity: 0, attr: { r: 0 } }, { opacity: 1, attr: { r: 22 }, duration: 1.0, ease: "back.out(1.6)", immediateRender: false }, H + 4.0 + i * 0.15);
      tl.fromTo(dotSh[i], { opacity: 0, attr: { r: 0 } }, { opacity: 0.38, attr: { r: 21 }, duration: 1.3, ease: "power2.out", immediateRender: false }, H + 4.2 + i * 0.15);
    });
    tl.to(glow, { opacity: 1, duration: 2.4, ease: "power2.out" }, H + 2.6);
    var ga = { a: 0 }; tl.fromTo(ga, { a: 0 }, { a: 360 * (out - H - 2.6) / 8, duration: out - H - 2.6, ease: "none", immediateRender: false, onUpdate: function () { gg.setAttribute("gradientTransform", "rotate(" + ga.a.toFixed(1) + " 160 160)"); } }, H + 2.6);
    tl.to(shadow, { attr: { opacity: 1 }, duration: 1.8, ease: "power2.out" }, H + 5.4);
    // once it has finished building, the icon slides up and grows a touch, and its name settles in underneath
    tl.fromTo(ic, { s: 1, dy: 0 }, { s: 1.1, dy: -30, duration: 1.4, ease: SMOOTH, immediateRender: false, onUpdate: placeIcon }, H + 7.3);
    tl.fromTo(label, { opacity: 0, attr: { y: 382 } }, { opacity: 1, attr: { y: 372 }, duration: 1.1, ease: SMOOTH, immediateRender: false }, H + 8.0);
    // a beat to look at it, then fade and begin again
    tl.to(svg, { opacity: 0, duration: 1.2, ease: "sine.inOut" }, out);
    tl.set(svg, { opacity: 1 }, out + 1.3);
    tl.call(function () { ic.s = 1; ic.dy = 0; placeIcon(); g.set(label, { opacity: 0 }); g.set(tileG, { opacity: 0 }); g.set(ringG, { opacity: 0 }); ringAt(0); g.set([glow, shadow], { opacity: 0 }); g.set(dotEls, { opacity: 0, attr: { r: 0 } }); g.set(dotSh, { opacity: 0, attr: { r: 0 } }); resetStrokes(); }, null, out + 1.25);
    tl.to({}, { duration: 0.5 }, out + 1.4);

    if (reduce) { tl.progress((H + 5) / tl.duration()).pause(); return; }
    var started = false;
    if (host.closest(".ttStory")) { tl.pause(0); host._tl2 = tl; return; }   // in the story, the page it sits on starts it each time it is arrived at
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { started = true; tl.play(); } else if (started) tl.pause();
    }).observe(host); else tl.play();
    host._tl2 = tl;
  }
  window.evoHero = { init: function (root) { (root || document).querySelectorAll(".evoHero").forEach(start); } };
})();
