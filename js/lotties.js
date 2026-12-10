/* live Lottie animations in project views: <div class="lottieBox" data-lottie="path.json">. They play while on screen. */
(function () {
  function init(root) {
    if (!window.lottie && !window.bodymovin) return;
    var L = window.lottie || window.bodymovin;
    (root || document).querySelectorAll(".lottieBox[data-lottie]").forEach(function (box) {
      if (box._lot) return; box._lot = true;
      var anim = L.loadAnimation({ container: box, renderer: "svg", loop: !box.hasAttribute("data-once"), autoplay: false, path: box.getAttribute("data-lottie") });
      var vb = box.getAttribute("data-vb");   // crop to the animation's exact bounds
      if (vb) anim.addEventListener("DOMLoaded", function () { var s = box.querySelector("svg"); if (s) { s.setAttribute("viewBox", vb); s.setAttribute("preserveAspectRatio", "xMidYMid slice"); } });
      if (box.hasAttribute("data-once")) {   // plays once when it scrolls into view, then again on hover
        var seen = false;
        if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting && !seen) { seen = true; anim.goToAndPlay(0, true); } }).observe(box);
        else anim.play();
        (box.closest(".lotTile") || box).addEventListener("mouseenter", function () { anim.goToAndPlay(0, true); });
        return;
      }
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) { es[0].isIntersecting ? anim.play() : anim.pause(); }).observe(box);
      } else anim.play();
    });
  }
  window.initLotties = init;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(); }); else init();
})();
