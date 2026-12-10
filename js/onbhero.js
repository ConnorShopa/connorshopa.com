/* Onboarding card hero: the onboarding Lottie (jitter watermark and gradient background removed) loops in a soft frame that hugs it, above the "You're closest to" check-in card, with the sign-up screen beside them */
(function () {
  var SRC = "assets/onboarding/onboarding-hero.json", SCREEN = "assets/onboarding/onboarding-screen.png";
  function start(hero) {
    if (hero.getAttribute("data-onb")) return; hero.setAttribute("data-onb", "1");
    // everything in the hero scales from its width: measured here (not with container units, which could briefly fall back to the window width and blow the card up)
    /* the card is drawn at 434px wide at most, however wide its box briefly is */
    function fit() { var w = hero.offsetWidth; if (w > 0) hero.style.setProperty("--hw", Math.min(w, 434) + "px"); }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(hero); window.addEventListener("resize", fit);
    // the Lottie and the sign-up screen are gone: the hero is just the check-in card
  }
  window.onbHero = { init: function (root) { (root || document).querySelectorAll(".ccHero").forEach(start); } };
})();
