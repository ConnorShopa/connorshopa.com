/* Onboarding card hero: the onboarding Lottie (jitter watermark and gradient background removed) loops in a soft frame that hugs it, above the "You're closest to" check-in card, with the sign-up screen beside them */
(function () {
  var SRC = "assets/onboarding/onboarding-hero.json", SCREEN = "assets/onboarding/onboarding-screen.png";
  function start(hero) {
    if (hero.getAttribute("data-onb")) return; hero.setAttribute("data-onb", "1");
    var card = hero.querySelector(".closest-card");
    var col = document.createElement("div"); col.className = "ccCol";
    var frame = document.createElement("div"); frame.className = "ccFrame";
    var stage = document.createElement("div"); stage.className = "ccLot";
    frame.appendChild(stage); hero.insertBefore(col, card); col.appendChild(frame); col.appendChild(card);
    var scr = document.createElement("img"); scr.className = "ccScreen"; scr.src = SCREEN; scr.alt = ""; hero.appendChild(scr);
    if (!window.lottie) return;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var anim = lottie.loadAnimation({ container: stage, renderer: "svg", loop: !reduce, autoplay: !reduce, path: SRC,
      rendererSettings: { viewBoxOnly: true, viewBoxSize: "18 366 340 266", preserveAspectRatio: "xMidYMid meet" } });
    if (reduce) anim.addEventListener("DOMLoaded", function () { anim.goToAndStop(250, true); });
  }
  window.onbHero = { init: function (root) { (root || document).querySelectorAll(".ccHero").forEach(start); } };
})();
