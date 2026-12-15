/* TouchTunes Mobile card hero, version 2: only the new icon. It is drafted in fine line first (construction lines, the tile outline with
   overshooting strokes, corner radius arcs, the play triangle, sketched dot circles), then the elements stagger into their finished,
   pixel-perfect form: the tile fills, the dots pop in one by one, and the purple shadow arrives. Switch to it with ?hero=2 or data-v="2". */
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
  var RR = 0.2237 * 320, SM = 0.6;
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
    var sh = el("filter", { id: "e2Shadow", x: "-80%", y: "-80%", width: "260%", height: "260%" }, defs); el("feGaussianBlur", { stdDeviation: "30" }, sh);
    var dg = el("linearGradient", { id: "e2Dots", x1: "0", y1: "70", x2: "0", y2: "250", gradientUnits: "userSpaceOnUse" }, defs);
    el("stop", { offset: "0", "stop-color": "#F049FF" }, dg); el("stop", { offset: "1", "stop-color": "#7B1CFF" }, dg);
    var gloss = el("linearGradient", { id: "e2Gloss", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    el("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": "0.9" }, gloss); el("stop", { offset: "0.5", "stop-color": "#fff", "stop-opacity": "0.08" }, gloss); el("stop", { offset: "1", "stop-color": "#fff", "stop-opacity": "0" }, gloss);
    var clip = el("clipPath", { id: "e2Clip" }, defs); el("path", { d: sq(320, RR, SM).d }, clip);
    var reveal = el("clipPath", { id: "e2Reveal" }, defs); var revR = el("rect", { x: "-20", y: "-20", width: "360", height: "0" }, reveal);

    // ---- the finished icon (hidden until the sketch hands over) ----
    var root = el("g", {}, svg), fin = el("g", {}, root);
    var glow = el("ellipse", { cx: "156", cy: "176", rx: "128", ry: "118", fill: "#A649EF", opacity: "0", filter: "url(#e2Blur)" }, fin);
    var tileG = el("g", { "clip-path": "url(#e2Reveal)" }, fin);
    el("path", { d: sq(320, RR, SM).d, fill: "#000" }, tileG);
    var clipped = el("g", { "clip-path": "url(#e2Clip)" }, tileG);
    var shadow = el("g", { transform: "translate(-10 8)", filter: "url(#e2Shadow)", opacity: "0" }); fin.insertBefore(shadow, tileG);   // behind the tile
    el("path", { d: sq(320, RR, SM).d, fill: "#A74FEF" }, shadow);
    var sheen = el("rect", { width: "320", height: "160", fill: "url(#e2Gloss)", opacity: "0.16" }, clipped);
    el("path", { d: sq(318, RR - 1, SM, 1).d, fill: "none", stroke: "#fff", "stroke-opacity": "0.16", "stroke-width": "2" }, tileG);
    var dotEls = DOTS.map(function (p) { return el("circle", { cx: p[0], cy: p[1], r: "22", fill: "url(#e2Dots)", opacity: "0" }, fin); });

    // ---- the drafted linework ----
    var ink = "#EDE6FF";
    var sk = el("g", { fill: "none", stroke: ink, "stroke-linecap": "round", "stroke-linejoin": "round" }, root);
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
    var dims = [line(0, -22, 320, -22, 1.2, 0.55, 0.6), line(0, -29, 0, -15, 1.2, 0.55, 0.4), line(320, -29, 320, -15, 1.2, 0.55, 0.4),
                line(0, -22, 9, -26, 1.2, 0.55, 0.3), line(0, -22, 9, -18, 1.2, 0.55, 0.3), line(320, -22, 311, -26, 1.2, 0.55, 0.3), line(320, -22, 311, -18, 1.2, 0.55, 0.3)];
    // the tile outline in the iOS shape: four straight strokes that overshoot a touch, four continuous corners, then a second lighter pass
    var S = sq(W, RR, SM), main = [], second = [], rad = [];
    // the whole outline is ONE stroke, round the continuous corners without lifting; a lighter second pass follows it round
    var outline = path(S.d, 1.9, 0.95), S2 = sq(W + 5, RR, SM, -2.5);
    main.push(outline); second.push(path(S2.d, 1.1, 0.5));
    // corner radius construction: a centre mark at (r, r) and a spoke out to the middle of each curve
    var meas = el("path", { d: "" }, sk);
    [[RR, RR, 3], [W - RR, RR, 0], [W - RR, W - RR, 1], [RR, W - RR, 2]].forEach(function (c) {
      meas.setAttribute("d", S.corner(c[2], 1)); var m = meas.getPointAtLength(meas.getTotalLength() / 2);
      rad.push(line(c[0] - 7, c[1], c[0] + 7, c[1], 1.1, 0.6, 0.2), line(c[0], c[1] - 7, c[0], c[1] + 7, 1.1, 0.6, 0.2), line(c[0], c[1], m.x, m.y, 1, 0.5, 0.2));
    });
    sk.removeChild(meas);

    // the play triangle the dots sit on, then each dot as a hand-drawn circle with a centre cross
    var tri = [line(105, 92, 105, 228, 1.2, 0.6, 1), line(105, 92, 220, 160, 1.2, 0.6, 1), line(105, 228, 220, 160, 1.2, 0.6, 1), line(105, 160, 220, 160, 1, 0.4, 1)];
    var dots = [], crosses = [];
    DOTS.forEach(function (p) {
      dots.push(circ(p[0], p[1], 22, 1.8, 0.95), circ(p[0], p[1], 22.8, 1, 0.45));
      crosses.push(line(p[0] - 5, p[1], p[0] + 5, p[1], 1, 0.6, 0.4), line(p[0], p[1] - 5, p[0], p[1] + 5, 1, 0.6, 0.4));
    });

    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tl = g.timeline({ paused: true, repeat: -1 });
    var len = new Map();
    strokes.forEach(function (p) { var L = p.getTotalLength(); len.set(p, L); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    var cam = { s: 1, fx: 160, fy: 160 };
    function apply() { root.setAttribute("transform", "translate(160 160) scale(" + cam.s + ") translate(" + (-cam.fx) + " " + (-cam.fy) + ")"); }
    // draw a stroke; with follow, the camera rides along with the pen (kept part-way between the pen and the centre so it pans rather than snaps)
    function draw(p, t, d, follow, ease) {
      var L = len.get(p), o = { v: 0 };
      tl.fromTo(o, { v: 0 }, { v: 1, duration: d, ease: ease || "power2.inOut", immediateRender: false, onUpdate: function () {
        p.style.strokeDashoffset = L * (1 - o.v);
        if (follow) { var q = p.getPointAtLength(L * o.v); cam.fx = 160 + (q.x - 160) * follow; cam.fy = 160 + (q.y - 160) * follow; apply(); }
      } }, t);
    }
    function zoom(t, d, s, fx, fy, e) { tl.to(cam, { s: s, fx: fx, fy: fy, duration: d, ease: e || "power2.inOut", onUpdate: apply }, t); }
    // reset every stroke and the camera at the start of each loop
    tl.call(function () { strokes.forEach(function (p) { p.style.strokeDashoffset = len.get(p); p.style.opacity = 1; }); cam.s = 1; cam.fx = 160; cam.fy = 160; apply(); }, null, 0);

    // 1) construction lines
    var t = 0.15;
    cons.forEach(function (p, i) { draw(p, t + i * 0.06, 0.55, 0); });
    // 2) the outline in one stroke, the camera pushing in and travelling round with it
    t = 0.6; var OD = 2.0;
    tl.to(cam, { s: 1.9, duration: 0.7, ease: "power2.out", onUpdate: apply }, t - 0.05);
    draw(outline, t, OD, 0.8, "power1.inOut");
    draw(second[0], t + 0.35, OD, 0, "power1.inOut");
    rad.forEach(function (p, i) { draw(p, t + 0.5 + Math.floor(i / 3) * 0.28 + (i % 3) * 0.05, 0.3, 0); });
    dims.forEach(function (p, i) { draw(p, t + 1.3 + (i > 2 ? 0.25 + i * 0.03 : i * 0.08), 0.25, 0); });
    // 3) pull back, then the triangle and the dots one by one with the camera panning from dot to dot
    var tt = t + OD + 0.1;
    zoom(tt, 0.7, 1.5, 162, 160);
    tri.forEach(function (p, i) { draw(p, tt + 0.5 + i * 0.12, 0.24, 0); });
    var dt = tt + 0.9;
    DOTS.forEach(function (p, i) {
      tl.to(cam, { s: 2.3, fx: p[0] + 20, fy: p[1], duration: 0.3, ease: "power2.inOut", onUpdate: apply }, dt - 0.02);
      draw(dots[i * 2], dt, 0.26, 0); draw(dots[i * 2 + 1], dt + 0.12, 0.18, 0); draw(crosses[i * 2], dt + 0.22, 0.08, 0); draw(crosses[i * 2 + 1], dt + 0.27, 0.08, 0); dt += 0.28; });
    var tEnd = dt + 0.2;      // the sketch is done

    // 4) the hand-over: the sketch fades back, the tile fills top to bottom, the dots stagger into their pixel form
    var H = tEnd + 0.2;
    zoom(tEnd - 0.1, 0.9, 1, 160, 160);   // back out to the whole icon as it all fills in
    tl.to(cons.concat(dims, rad, second, tri, crosses), { opacity: 0, duration: 0.5, ease: "power1.in" }, H - 0.15);
    tl.to(revR, { attr: { height: 360 }, duration: 0.9, ease: "power2.inOut" }, H);
    tl.to(main, { opacity: 0, duration: 0.5 }, H + 0.6);
    dots.forEach(function (p, i) { tl.to(p, { opacity: 0, duration: 0.3 }, H + 0.55 + Math.floor(i / 2) * 0.12); });
    dotEls.forEach(function (c, i) {
      tl.fromTo(c, { opacity: 0, attr: { r: 0 } }, { opacity: 1, attr: { r: 22 }, duration: 0.7, ease: "back.out(2)", immediateRender: false }, H + 0.55 + i * 0.12);
    });
    tl.to(glow, { opacity: 1, duration: 1.2, ease: "power2.out" }, H + 0.5);
    tl.to(shadow, { attr: { opacity: 0.95 }, duration: 1.1, ease: "power2.out" }, H + 1.0);
    // a beat to look at it, then fade and begin again
    var out = H + 3.5;
    tl.to(svg, { opacity: 0, duration: 0.7, ease: "power1.in" }, out);
    tl.set(svg, { opacity: 1 }, out + 0.8);
    tl.call(function () { cam.s = 1; cam.fx = 160; cam.fy = 160; apply(); revR.setAttribute("height", 0); g.set([glow, shadow], { opacity: 0 }); g.set(dotEls, { opacity: 0, attr: { r: 0 } }); dots.concat(main).forEach(function (p) { p.style.opacity = 1; }); }, null, out + 0.8);
    tl.to({}, { duration: 0.4 }, out + 1.0);

    if (reduce) { tl.progress((H + 2.5) / tl.duration()).pause(); return; }
    var started = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { started = true; tl.play(); } else if (started) tl.pause();
    }).observe(host); else tl.play();
    host._tl2 = tl;
  }
  window.evoHero2 = { start: start };
})();
