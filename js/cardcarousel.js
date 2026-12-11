/* Social & Profile: Top Plays / Weekly picks / Favorites in a flat, looping, auto-advancing carousel.
   Cards sit in one row at the same size, the frame clips them at its edges so neighbours peek in, and every move is one smooth slide that settles the next card in the centre. */
(function () {
  var HOLD = 1500, SLIDE = 0.95, GAP = 0.07;
  // static row: Favorites, Top Plays, Weekly picks sit side by side, no movement
  function init(root) {
    if (root.__car) return; root.__car = true;
    var order = ["fav", "top", "weekly"];
    var cards = [].slice.call(root.querySelectorAll(".crCard")).sort(function (a, b) { return order.indexOf(a.getAttribute("data-kind")) - order.indexOf(b.getAttribute("data-kind")); });
    cards.forEach(function (c) { root.appendChild(c); });
    function place() {
      var w = cards[0].offsetWidth || 1, s = w * (1 + GAP);
      cards.forEach(function (c, i) { gsap.killTweensOf(c); gsap.set(c, { x: (i - 1) * s, yPercent: -50, opacity: 1, scale: 1 }); });
    }
    place();
    new ResizeObserver(place).observe(root);
  }
  function scan() { if (window.gsap) [].forEach.call(document.querySelectorAll(".cardCar"), init); }
  document.addEventListener("DOMContentLoaded", scan); window.addEventListener("load", scan); setInterval(scan, 1500);
})();
