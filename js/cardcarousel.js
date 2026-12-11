/* Social & Profile: Top Plays / Weekly picks / Favorites in a flat, looping, auto-advancing carousel.
   Cards sit in one row at the same size, the frame clips them at its edges so neighbours peek in, and every move is one smooth slide that settles the next card in the centre. */
(function () {
  var HOLD = 1500, SLIDE = 0.95, GAP = 0.07;
  // static row: Favorites, Top Plays, Weekly picks sit side by side, no movement
  function init(root) {
    if (root.__car) return; root.__car = true;
    var order = ["fav", "top", "weekly", "match"];
    var cards = [].slice.call(root.querySelectorAll(".crCard")).sort(function (a, b) { return order.indexOf(a.getAttribute("data-kind")) - order.indexOf(b.getAttribute("data-kind")); });
    cards.forEach(function (c) { root.appendChild(c); });
    function place() {
      // Favorites, Top Plays and Weekly picks sit in a row; Musical Match sits under Weekly picks at its width,
      // the same gap below as the cards have between each other
      var row = cards.filter(function (c) { return c.getAttribute("data-kind") !== "match"; }), mc = cards.filter(function (c) { return c.getAttribute("data-kind") === "match"; })[0];
      var w0 = row[0].offsetWidth || 1, g = w0 * GAP, tot = 0, ws = row.map(function (c) { return c.offsetWidth || w0; });
      ws.forEach(function (w, i) { tot += w + (i ? g : 0); });
      var wk = row[row.length - 1], hw = wk.offsetHeight || w0, s = 1, hm = 0;
      if (mc) { s = (wk.offsetWidth || w0) / (mc.offsetWidth || 1); hm = (mc.offsetHeight || 0) * s; }
      var Hg = hw + (mc ? g + hm : 0), x = -tot / 2, wkx = 0;
      // Weekly picks + Musical Match are one item: centred together on the row's middle line
      row.forEach(function (c, i) { gsap.killTweensOf(c); gsap.set(c, { x: x + ws[i] / 2, y: c === wk ? -Hg / 2 + hw / 2 : 0, yPercent: -50, opacity: 1, scale: 1 }); if (c === wk) wkx = x + ws[i] / 2; x += ws[i] + g; });
      if (mc) { gsap.killTweensOf(mc); gsap.set(mc, { x: wkx, y: -Hg / 2 + hw + g + hm / 2, yPercent: -50, opacity: 1, scale: s, transformOrigin: "50% 50%" }); }
    }
    place();
    new ResizeObserver(place).observe(root);
  }
  function scan() { if (window.gsap) [].forEach.call(document.querySelectorAll(".cardCar"), init); }
  document.addEventListener("DOMContentLoaded", scan); window.addEventListener("load", scan); setInterval(scan, 1500);
})();
