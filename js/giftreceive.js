/* Gift credits, receiving phone (from the gift-credits-receiving handoff): a purple circle grows over the blurred app, the gift Lottie plays,
   then the amount rolls up with who sent it, and "Got it!" slides in. It starts when the sending phone next to it sends the gift. */
(function () {
  var A = "assets/gift/", cache;
  function lot() { return cache || (cache = fetch(A + "receiving-credits.json").then(function (r) { return r.json(); })); }
  var D = { background: 0.05, cross: 0.2, gift: 0.05, information: 2.15, amount: 0.15, done: 1.0 };
  function spring(duration, bounce) {
    var z = 1 - bounce, w = 2 * Math.PI / duration, wd = w * Math.sqrt(1 - z * z), settle = Math.min(6.9 / (z * w), duration * 4), n = 40, pts = [];
    for (var i = 0; i <= n; i++) { var t = settle * i / n, x = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); pts.push(i === n ? 1 : +x.toFixed(4)); }
    return { easing: "linear(" + pts.join(",") + ")", duration: settle };
  }
  function to(el, props, sec, easing) { var a = el.animate([props], { duration: Math.max(1, sec * 1000), easing: easing || "linear", fill: "forwards" }); a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {}); return a; }
  var CROSS = '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';

  function start(hero) {
    if (hero.getAttribute("data-grecv")) return; hero.setAttribute("data-grecv", "1");
    var host = hero.closest(".pgMedia") || hero.parentNode, run = 0, anim = null, data = null;
    function fit() { hero.style.setProperty("--gs", (hero.clientWidth / 375) || 1); }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(hero);
    lot().then(function (j) { data = j; });
    function build() {
      if (anim) { anim.destroy(); anim = null; }
      hero.innerHTML = '<div class="rStage"><div class="rApp"><i style="left:16px;top:60px;width:150px;height:28px"></i><i style="left:16px;top:110px;width:343px;height:180px"></i><i style="left:16px;top:306px;width:164px;height:164px"></i><i style="left:195px;top:306px;width:164px;height:164px"></i><i style="left:16px;top:486px;width:343px;height:72px"></i><i style="left:16px;top:570px;width:343px;height:72px"></i><i style="left:16px;top:654px;width:343px;height:72px"></i></div>' +
        '<div class="rCircle"></div><div class="rClose">' + CROSS + '</div><div class="rLottie"></div>' +
        '<div class="rInfo"><div class="rRow"><div class="rAmt"><span class="sizer">5</span><span>0</span></div><img src="' + A + 'coin@3x.png" alt=""></div><div class="rFrom">credits received from</div><div class="rUser"><img src="' + A + 'avatar-roconn.png" alt=""><span>Roconn</span></div></div>' +
        '<div class="rIsland"></div></div>';
    }
    build();
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function $(s) { return hero.querySelector(s); }
    function sleep(sec, tok) { return new Promise(function (ok, no) { setTimeout(function () { tok === run ? ok() : no("x"); }, sec * 1000); }); }
    async function play() {
      build(); var tok = ++run;
      try {
        for (var w = 0; !data && w < 100; w++) await new Promise(function (r) { setTimeout(r, 50); });
        setTimeout(function () { if (tok === run && $(".rApp")) $(".rApp").style.filter = "blur(6px)"; }, 200);
        await sleep(D.background, tok); to($(".rCircle"), { transform: "scale(1)" }, 0.15, "ease-out");
        await sleep(D.cross, tok); $(".rClose").style.opacity = 1;
        await sleep(D.gift, tok);
        anim = window.lottie.loadAnimation({ container: $(".rLottie"), renderer: "svg", loop: false, autoplay: true, animationData: JSON.parse(JSON.stringify(data)), rendererSettings: { preserveAspectRatio: "xMidYMid meet" } });
        await sleep(D.information, tok); var s = spring(0.3, 0.3); to($(".rInfo"), { transform: "translateY(-50%) scale(1)" }, s.duration, s.easing);
        await sleep(D.amount, tok);
        var box = $(".rAmt"), old = box.lastElementChild, sp = document.createElement("span"), bl = "blur(4px)";
        sp.textContent = "5"; sp.style.cssText = "opacity:0;transform:translateY(14px);filter:" + bl; box.appendChild(sp);
        to(old, { opacity: 0, transform: "translateY(-14px)", filter: bl }, 0.3); to(sp, { opacity: 1, transform: "translateY(0px)", filter: "blur(0px)" }, 0.3);
      } catch (e) { if (e !== "x") throw e; }
    }
    function reset() { run++; build(); }
    host.addEventListener("gift:sent", function () { if (!reduce) play(); });
    host.addEventListener("gift:reset", reset);
    if (reduce) { lot().then(function () { reset(); $(".rCircle").style.transform = "scale(1)"; $(".rInfo").style.transform = "translateY(-50%) scale(1)"; $(".rAmt").lastElementChild.textContent = "5"; }); }
    hero.restartGift = reset;
  }
  window.giftRecv = { init: function (root) { (root || document).querySelectorAll(".giftRecv").forEach(start); } };
})();
