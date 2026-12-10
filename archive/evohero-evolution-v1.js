/* TouchTunes Mobile card hero: the old app icon (white tile, ring, a play triangle of 15 dots) evolves into the new one (black tile, 6 big glowing dots).
   Glassy tile, springy morph and a glow that changes colour, in the spirit of the pill micro-interactions. Loops there and back. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, parent) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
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
    if (host._evo) return; host._evo = true;
    if (!window.gsap) return;
    if ((host.getAttribute("data-v") === "2" || /[?&]hero=2\b/.test(location.search)) && window.evoHero2) return window.evoHero2.start(host);
    var svg = el("svg", { viewBox: "0 0 320 320", "aria-hidden": "true" }, host); svg.style.overflow = "visible";
    var defs = el("defs", {}, svg);
    var ringG = el("linearGradient", { id: "evoRing", x1: "40", y1: "40", x2: "280", y2: "280", gradientUnits: "userSpaceOnUse" }, defs);
    el("stop", { offset: "0", "stop-color": "#A435C4" }, ringG); el("stop", { offset: "1", "stop-color": "#5B7DE8" }, ringG);
    var dg = el("linearGradient", { id: "evoDots", x1: "124", y1: "92", x2: "241", y2: "228", gradientUnits: "userSpaceOnUse" }, defs);
    var s0 = el("stop", { offset: "0", "stop-color": "#A435C4" }, dg), s1 = el("stop", { offset: "1", "stop-color": "#5B7DE8" }, dg);
    var gloss = el("linearGradient", { id: "evoGloss", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    el("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": "0.9" }, gloss); el("stop", { offset: "0.5", "stop-color": "#fff", "stop-opacity": "0.08" }, gloss); el("stop", { offset: "1", "stop-color": "#fff", "stop-opacity": "0" }, gloss);
    var blur = el("filter", { id: "evoBlur", x: "-60%", y: "-60%", width: "220%", height: "220%" }, defs); el("feGaussianBlur", { stdDeviation: "34" }, blur);
    var sh = el("filter", { id: "evoShadow", x: "-80%", y: "-80%", width: "260%", height: "260%" }, defs); el("feGaussianBlur", { stdDeviation: "30" }, sh);
    var clip = el("clipPath", { id: "evoClip" }, defs); var clipR = el("path", { d: sq(320, 14, SM).d }, clip);

    var root = el("g", {}, svg);                                          // the camera
    var inner = el("g", {}, root);
    var glow = el("ellipse", { cx: "156", cy: "174", rx: "96", ry: "88", fill: "#5B7DE8", opacity: "0.35", filter: "url(#evoBlur)" }, inner);
    var tile = el("path", { d: sq(320, 14, SM).d, fill: "#FFFFFF" }, inner);
    var clipped = el("g", { "clip-path": "url(#evoClip)" }, inner);
    var ring = el("circle", { cx: "160", cy: "160", r: "118", fill: "none", stroke: "url(#evoRing)", "stroke-width": "14", "stroke-linecap": "round", transform: "rotate(-90 160 160)" }, clipped);
    var C = 2 * Math.PI * 118; ring.setAttribute("stroke-dasharray", C); ring.setAttribute("stroke-dashoffset", 0);
    // the new icon's purple drop shadow (the tile casts it to the left, behind it); it arrives once the camera has pulled back
    var shadow = el("g", { transform: "translate(-10 8)", filter: "url(#evoShadow)", opacity: "0" }); inner.insertBefore(shadow, tile);   // a real drop shadow: behind the tile
    var shRect = el("path", { d: sq(320, RR, SM).d, fill: "#A74FEF" }, shadow);
    var dots = el("g", { fill: "url(#evoDots)" }, inner);
    var X = [124, 153.25, 182.5, 211.75, 241], cols = [[-68, -34, 0, 34, 68], [-51, -17, 17, 51], [-34, 0, 34], [-17, 17], [0]];
    var keep = [], fade = [];
    cols.forEach(function (ys, ci) { ys.forEach(function (dy, ri) {
      var c = el("circle", { cx: X[ci], cy: 160 + dy, r: 11 }, dots), tgt = null;
      if (ci === 0 && (dy === -68 || dy === 0 || dy === 68)) tgt = { x: 105, y: 160 + dy };
      else if (ci === 1 && dy === -17) tgt = { x: 162.8, y: 125 };
      else if (ci === 1 && dy === 17) tgt = { x: 162.8, y: 193 };
      else if (ci === 4) tgt = { x: 220, y: 160 };
      if (tgt) keep.push({ c: c, t: tgt }); else fade.push({ c: c, x: X[ci], y: 160 + dy });
    }); });
    var sheen = el("rect", { width: "320", height: "160", fill: "url(#evoGloss)", opacity: "0.55" }, clipped);
    var edge = el("path", { d: sq(318, 13, SM, 1).d, fill: "none", stroke: "#fff", "stroke-opacity": "0.5", "stroke-width": "2" }, inner);

    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var g = window.gsap, ease = "power3.inOut";
    var cam = { s: 1, fx: 160, fy: 160 };
    function apply() { root.setAttribute("transform", "translate(160 160) scale(" + cam.s + ") translate(" + (-cam.fx) + " " + (-cam.fy) + ")"); }
    apply();
    var tl = g.timeline({ paused: true, repeat: -1 });
    function move(t, d, s, fx, fy, e) { tl.to(cam, { s: s, fx: fx, fy: fy, duration: d, ease: e || ease, onUpdate: apply }, t); }
    // 0: the old icon springs in, then the camera dives to its corners
    tl.fromTo(cam, { s: 0.5, fx: 160, fy: 160 }, { s: 1, fx: 160, fy: 160, duration: 1, ease: "back.out(1.7)", onUpdate: apply }, 0)
      .fromTo(svg, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "none" }, 0);
    // the camera dives into the top left corner, and the corner radius is the star: square at first, then it swells to the new icon's roundness
    move(1.3, 1.0, 4.2, 34, 36);
    var rr = { r: 14 };   // the corner radius morphs to the iOS value; every shape that carries it is rebuilt as it goes
    tl.to(rr, { r: RR, duration: 1.5, ease: "power2.inOut", onUpdate: function () { var d = sq(320, rr.r, SM).d; tile.setAttribute("d", d); clipR.setAttribute("d", d); edge.setAttribute("d", sq(318, rr.r - 1, SM, 1).d); } }, 2.4);
    move(2.4, 1.5, 4.6, 40, 42, "power1.inOut");   // pushes in a little further while it rounds
    move(4.1, 1.1, 1.2, 160, 160, "power3.inOut");   // one corner dive only, then back out far enough to watch the interior change
    // the evolution, while the camera is on the dots
    var T = 5.2;
    tl.to(ring, { attr: { "stroke-dashoffset": C }, duration: 0.9, ease: "power2.in" }, T)
      .to(tile, { attr: { fill: "#000000" }, duration: 1.1, ease: "power2.inOut" }, T + 0.15)
      .to(sheen, { attr: { opacity: 0.16 }, duration: 1.1 }, T + 0.15)
      .to(edge, { attr: { "stroke-opacity": 0.16 }, duration: 1.1 }, T + 0.15)
      .to(glow, { attr: { fill: "#A649EF", opacity: 1, rx: 128, ry: 118, cx: 156, cy: 176 }, duration: 1.4, ease: ease }, T + 0.2)
      .to(s0, { attr: { "stop-color": "#F049FF" }, duration: 1.2 }, T + 0.3).to(s1, { attr: { "stop-color": "#7B1CFF" }, duration: 1.2 }, T + 0.3)
      .to(dg, { attr: { x1: 0, y1: 70, x2: 0, y2: 250 }, duration: 1.2 }, T + 0.3);
    fade.forEach(function (f, i) { tl.to(f.c, { attr: { r: 0, cx: f.x + (f.x < 150 ? 8 : 16), cy: f.y * 0.7 + 160 * 0.3 }, opacity: 0, duration: 0.7, ease: "power2.in" }, T + 0.1 + i * 0.045); });
    keep.forEach(function (k, i) { tl.to(k.c, { attr: { cx: k.t.x, cy: k.t.y, r: 22 }, duration: 1.15, ease: "back.out(1.5)" }, T + 0.55 + i * 0.07); });
    // out to the finished icon, a beat to look at it, then it fades before it all starts again
    move(7.4, 0.9, 1.04, 160, 160, "power3.inOut");
    tl.to(shadow, { attr: { opacity: 0.95 }, duration: 1.1, ease: "power2.out" }, 7.9);
    tl.to(svg, { opacity: 0, duration: 0.7, ease: "power1.in" }, 10.3);
    tl.to({}, { duration: 0.5 }, 11.0);
    if (reduce) { cam.s = 1; apply(); tl.progress(0.5).pause(); return; }
    var started = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { started = true; tl.play(); } else if (started) tl.pause();
    }).observe(host); else tl.play();
  }
  window.evoHero = { init: function (root) { (root || document).querySelectorAll(".evoHero").forEach(start); } };
})();
