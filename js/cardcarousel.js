/* Social & Profile: Top Plays / Weekly picks / Favorites in a flat, looping, auto-advancing carousel.
   Cards sit in one row at the same size, the frame clips them at its edges so neighbours peek in, and every move is one smooth slide that settles the next card in the centre. */
(function () {
  var HOLD = 1500, SLIDE = 0.95, GAP = 0.07;
  function init(root) {
    if (root.__car) return; root.__car = true;
    var base = [].slice.call(root.querySelectorAll(".crCard")), n = base.length;
    base.forEach(function (c) { var k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); root.appendChild(k); }); // a second lap so the loop never has to jump into view
    var cards = [].slice.call(root.querySelectorAll(".crCard")), m = cards.length, cur = 0, timer = null;
    var dots = [].slice.call(root.parentNode.querySelectorAll(".crDot"));
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function off(i) { return ((i - cur + 2 + m) % m) - 2; } // -2 .. 3; -2 and 3 sit outside the frame
    function step() { var w = cards[0].offsetWidth || 1; return w * (1 + GAP); }
    function place(animate) {
      var s = step();
      cards.forEach(function (c, i) {
        var o = off(i), prev = c.__o;
        gsap.killTweensOf(c);
        var vis = 1; // the black frame clips whatever is outside it
        if (!animate || reduce || prev === undefined) { gsap.set(c, { x: o * s, yPercent: -50, opacity: vis }); }
        else {
          if (Math.abs(o - prev) > 2) gsap.set(c, { x: o * s, yPercent: -50, opacity: 1 }); // wrapped round outside the frame
          else gsap.to(c, { x: o * s, yPercent: -50, opacity: vis, duration: SLIDE, ease: "power3.inOut" });
        }
        c.__o = o;
      });
      dots.forEach(function (d, i) { d.classList.toggle("on", i === cur % n); });
    }
    function go(d) { cur = (cur + d + m) % m; place(true); }
    function arm() { clearTimeout(timer); if (reduce) return; timer = setTimeout(function () { if (visible()) go(1); arm(); }, HOLD); }
    function visible() { var r = root.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight && getComputedStyle(root.closest(".pg") || root).opacity !== "0"; }
    place(false);
    new ResizeObserver(function () { place(false); }).observe(root);
    root.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest(".crCard"); if (!c || root.__drag) return;
      var o = off(cards.indexOf(c)); if (o !== 0) { go(o); arm(); }
    });
    var sx = null;
    root.addEventListener("pointerdown", function (e) { sx = e.clientX; root.__drag = false; });
    root.addEventListener("pointerup", function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { root.__drag = true; go(dx < 0 ? 1 : -1); arm(); setTimeout(function () { root.__drag = false; }, 50); } });
    arm();
  }
  function scan() { if (window.gsap) [].forEach.call(document.querySelectorAll(".cardCar"), init); }
  document.addEventListener("DOMContentLoaded", scan); window.addEventListener("load", scan); setInterval(scan, 1500);
})();
