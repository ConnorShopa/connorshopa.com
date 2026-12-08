/* Gifting Credits hero: the iOS send-a-gift screen. Taps on + add coins, the button is held and fills purple, "Sending" shows while a gift box wraps the recipient and coins, closes, dips and flies away, then Done. Loops.
   Coordinates are iOS points (375 wide); the stage is the screen cropped to y 120-770. */
(function () {
  var A = "assets/gift/", W = 375, EASE = "cubic-bezier(.4,0,.2,1)", POP = "cubic-bezier(.34,1.5,.64,1)";
  var PLUS = '<svg viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M10 3v14M3 10h14"/></svg>';
  var MINUS = '<svg viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M3 10h14"/></svg>';
  var SPIN = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11" stroke="rgba(255,255,255,.22)" stroke-width="3"/><path d="M16 5a11 11 0 0 1 11 11" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" width="32" height="32" style="position:static;display:block"><path fill-rule="evenodd" clip-rule="evenodd" d="M21.7132 5.27959C22.0956 5.65238 22.0956 6.25679 21.7132 6.62958L9.30968 18.7204C8.92725 19.0932 8.30721 19.0932 7.92478 18.7204L2.28682 13.2246C1.90439 12.8518 1.90439 12.2474 2.28682 11.8746C2.66925 11.5018 3.28929 11.5018 3.67172 11.8746L8.61723 16.6954L20.3283 5.27959C20.7107 4.9068 21.3307 4.9068 21.7132 5.27959Z" fill="white"/></svg>';
  var HEAD = '<div class="gBg"></div><div class="gHead"><div class="gRound"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></div><div class="gTitle">Gift credits</div><div class="gPill"><span>23.9</span><img src="' + A + 'coin@3x.png" alt=""></div></div><div class="gIsland"></div>';
  var HTML = '<div class="gStage">' + '%HEAD%' +
    '<div class="gContent"><div class="gUser"><img src="' + A + 'avatar-treblemaker.png" alt=""><b>TrebleMaker</b></div>' +
    '<div class="gCoins"><div class="gRow"><img class="ph" src="' + A + 'coin@3x.png" alt=""></div></div></div>' +
    '<div class="gGift"><div class="gPart gBox"><img src="' + A + 'gift-bottom@3x.png" alt=""></div><div class="gPart gLid"><img src="' + A + 'gift-lid@3x.png" alt=""></div></div>' +
    '<div class="gAmt"><div class="gStep minus off">' + MINUS + '</div><div class="gNum"><span>0</span></div><div class="gStep plus">' + PLUS + '</div></div>' +
    '<div class="gHoldTxt">Hold to gift 5 credits</div>' +
    '<div class="gBtn"><div class="gWhite"></div><div class="gGlow"></div><div class="gClip"><div class="gFill"></div></div><div class="gLabel">Tap &amp; hold to gift credits</div></div>' +
    '<div class="gBlob"></div><div class="gStatus">Sending</div><div class="gSpin">' + SPIN + '</div><div class="gCheckClip"><div class="gCheck">' + CHECK + '</div></div></div>';

  function start(hero) {
    if (hero.getAttribute("data-gift")) return; hero.setAttribute("data-gift", "1");
    var full = hero.classList.contains("full");
    hero.innerHTML = HTML.replace("%HEAD%", full ? HEAD : "");
    var $ = function (s) { return hero.querySelector(s); };
    var stage = $(".gStage"), content = $(".gContent"), row = $(".gRow"), ph = $(".ph"), amt = $(".gAmt");
    var minus = $(".minus"), plus = $(".plus"), num = $(".gNum"), btn = $(".gBtn"), fill = $(".gFill"), glow = $(".gGlow"), white = $(".gWhite");
    var lbl = $(".gLabel"), holdTxt = $(".gHoldTxt"), status = $(".gStatus"), spin = $(".gSpin"), blob = $(".gBlob"), check = $(".gCheck");
    var gift = $(".gGift"), box = $(".gBox"), lid = $(".gLid"), bg = $(".gBg"), head = $(".gHead");
    var host = hero.closest(".pgMedia") || hero.parentNode;
    var AY = full ? 185 : 65, UY0 = full ? 152 : 32, CY0 = full ? 210 : 90;
    function fit() { hero.style.setProperty("--gs", (hero.clientWidth / W) || 1); }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(hero);
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var T = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var alive = function () { return hero.isConnected; };
    function an(el, kf, ms, ease) { var a = el.animate(kf, { duration: ms, easing: ease || EASE, fill: "forwards" }); return a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {}); }
    var tr = function (x, y, s, r) { return "translate(" + x + "px," + y + "px) scale(" + s + ") rotate(" + (r || 0) + "deg)"; };


    // the handoff file's gift poses (GiftAnimationView) and SwiftUI .bouncy spring
    var BOUNCE = 0.3, LID_H = 53.67, BOX_H = 64.67, HALF = 50, UserEl = $(".gUser"), coinsEl = $(".gCoins");
    var GP = {
      appearing: { duration: 0.5, extra: 0, rotation: 10, scale: 0.9, offset: 0 },
      opening: { duration: 0.6, extra: 0, rotation: 10, scale: 0.8, offset: 5 },
      closing: { duration: 0.2, extra: 0.2, rotation: 0, scale: 1, offset: -10 },
      sending: { duration: 1.0, extra: 0, rotation: 0, scale: 0.9, offset: -12 },
      sent: { duration: 0.5, extra: 0, rotation: 0, scale: 2, offset: 8 }
    };
    function spring(duration, bounce) {
      var z = 1 - bounce, w = 2 * Math.PI / duration, wd = w * Math.sqrt(1 - z * z), settle = Math.min(6.9 / (z * w), duration * 4), n = 40, pts = [];
      for (var k = 0; k <= n; k++) { var t = settle * k / n, x = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); pts.push(k === n ? 1 : +x.toFixed(4)); }
      return { easing: "linear(" + pts.join(",") + ")", duration: settle };
    }
    function sp(el, props, d, extra) { var q = spring(d, BOUNCE + (extra || 0)); var a = el.animate([{}, props].map(function (p, i) { return i ? p : {}; }), { duration: q.duration * 1000, easing: q.easing, fill: "forwards" }); return a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {}); }
    function pose(el, name, joined, first) {
      var p = GP[name], isLid = el === lid, q = spring(p.duration, BOUNCE + p.extra);
      var rest = isLid ? (joined ? -BOX_H / 2 : -(HALF + LID_H / 2)) : (joined ? LID_H / 2 : HALF + BOX_H / 2);
      var y = isLid ? rest - p.offset : rest + p.offset, r = isLid ? p.rotation : -p.rotation;
      var to = { opacity: 1, transform: "translateY(" + y + "px) rotate(" + r + "deg) scale(" + p.scale + ")" };
      var from = first ? { opacity: 0, transform: "translateY(" + y + "px) rotate(" + r + "deg) scale(0)" } : {};
      var a = el.animate([from, to], { duration: q.duration * 1000, easing: q.easing, fill: "forwards" });
      a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {});
    }
    function wrap(on) { pitch = on ? 16 : 24; layout(200, "linear"); }
    var n = 0, pitch = 24;
    function setNum(v) {
      var old = num.lastElementChild, nw = document.createElement("span"); nw.textContent = v; num.appendChild(nw);
      an(nw, [{ transform: "translateY(44px)", opacity: 0, filter: "blur(6px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], 350);
      if (old) an(old, [{ transform: "none", opacity: 1 }, { transform: "translateY(-44px)", opacity: 0, filter: "blur(6px)" }], 350).then(function () { if (old.parentNode) old.parentNode.removeChild(old); });
    }
    // coins are placed relative to the row's centre, so adding or collapsing coins always grows and shrinks the row from its middle
    function layout(ms, ease) {
      var imgs = row.querySelectorAll("img:not(.ph)");
      imgs.forEach(function (c, i) { c.style.transition = "translate " + (ms || 350) + "ms " + (ease || "ease-in-out"); c.style.translate = ((i - (imgs.length - 1) / 2) * pitch - 24) + "px 0"; });
    }
    function addCoin() {
      var c = document.createElement("img"); c.src = A + "coin@3x.png"; c.alt = ""; c.style.left = "0px"; c.style.transition = "none";
      c.style.translate = (((n - 1) - (n - 1) / 2) * pitch - 24) + "px 0"; row.appendChild(c); void c.offsetWidth;   // the new coin appears at its own slot, then everything re-centres
      if (n === 1) an(ph, [{ transform: "scale(1)", opacity: 0.5 }, { transform: "scale(0)", opacity: 0 }], 350);
      an(c, [{ transform: "scale(0)" }, { transform: "scale(1)" }], 350); layout();
    }
    function resetAll() {
      n = 0; pitch = 24; row.classList.remove("wrapped"); num.innerHTML = "<span>0</span>"; row.querySelectorAll("img:not(.ph)").forEach(function (e) { e.remove(); });
      [content, status, spin, blob, check, gift, box, lid, minus, plus, num, amt, holdTxt, btn, fill, glow, white, lbl, row, ph, $(".gUser"), $(".gCoins"), bg, head].filter(Boolean).forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); e.removeAttribute("style"); });
      minus.classList.add("off"); lbl.textContent = "Tap & hold to gift credits"; btn.style.opacity = 0.5; layout();
      an(stage, [{ opacity: 0 }, { opacity: 1 }], 500);
    }
    function still() { n = 5; for (var i = 1; i <= 5; i++) { var c = document.createElement("img"); c.src = A + "coin@3x.png"; c.alt = ""; c.style.left = "0px"; row.appendChild(c); } ph.style.opacity = 0; layout(0); num.innerHTML = "<span>5</span>"; minus.classList.remove("off"); lbl.textContent = "Tap & hold to gift 5 credits"; }
    if (reduce) { still(); return; }

    var HOLD_EASE = "cubic-bezier(.67,.69,.38,.96)";
    var gen = 0;
    async function loop() {
      var my = ++gen, alive = function () { return hero.isConnected && my === gen; };
      while (alive()) {
        resetAll(); await T(700); if (!alive()) return;
        // adding credits: tap + five times
        for (var i = 1; i <= 5; i++) {
          plus.classList.add("dn"); setTimeout(function () { plus.classList.remove("dn"); }, 130);
          n = i; setNum(String(i)); addCoin(); minus.classList.remove("off");
          lbl.textContent = "Tap & hold to gift " + i + (i === 1 ? " credit" : " credits");
          if (i === 1) an(btn, [{ opacity: 0.5 }, { opacity: 1 }], 250);
          await T(380); if (!alive()) return;
        }
        await T(550); if (!alive()) return;
        // press: toggle fades, button shrinks 56 -> 48, label fades, "Hold to gift 5 credits" slides up above the button
        an(btn, [{ transform: "none" }, { transform: "scale(0.857)" }], 250);
        an(lbl, [{ opacity: 1 }, { opacity: 0 }], 200);
        an(holdTxt, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], 300);
        await T(300);
        an(fill, [{ width: "0px" }, { width: "343px" }], 1200, HOLD_EASE);
        an(glow, [{ width: "0px", opacity: 1 }, { width: "343px", opacity: 1 }], 1200, HOLD_EASE);
        await T(1250); if (!alive()) return;
        // holding complete: "Sending", the amount row clears, the button gives way to a spinner
        an(holdTxt, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-10px)" }], 160);   // "Hold to gift" clears first (it sits where "Sending" lands), so the two never show on top of each other
        an(btn, [{ opacity: 1 }, { opacity: 0 }], 400);
        an(amt, [{ opacity: 1 }, { opacity: 0 }], 350);
        await T(170); if (!alive()) return;
        an(status, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], 350);
        an(spin, [{ opacity: 0, transform: "scale(0.4)" }, { opacity: 1, transform: "none" }], 400);
        an(blob, [{ opacity: 0 }, { opacity: 0.5 }], 300, "linear");
        if (full) { an(bg, [{ opacity: 0 }, { opacity: 1 }], 450); an(head, [{ opacity: 1 }, { opacity: 0 }], 350); }
        await T(450);
        // processing: the gift appears around the recipient and coins (lid above, box below, tilted); recipient and coins tighten up
        pose(lid, "appearing", false, true); pose(box, "appearing", false, true);
        an(UserEl, [{ top: UY0 + "px" }, { top: (UY0 + 7) + "px" }], 200, "linear"); an(coinsEl, [{ top: CY0 + "px" }, { top: (CY0 - 9) + "px" }], 200, "linear");
        row.classList.add("wrapped"); wrap(true);
        await T(800); if (!alive()) return;
        // opening: recipient and coins shrink into the box, the pieces move 5 apart
        pose(lid, "opening", false); pose(box, "opening", false);
        sp(content, { transform: "translate(75px," + (AY * 0.4) + "px) scale(0.6)" }, GP.opening.duration);
        await T(1400); if (!alive()) return;        // the request takes 2.2 s in all: the gift waits open
        // closing: content vanishes, lid drops onto the box
        var cs = spring(GP.closing.duration, BOUNCE + GP.closing.extra);
        an(content, [{ transform: "translate(75px," + (AY * 0.4) + "px) scale(0.6)", opacity: 1 }, { transform: "translate(187.5px," + AY + "px) scale(0)", opacity: 0 }], cs.duration * 1000, cs.easing);
        pose(lid, "closing", true); pose(box, "closing", true);
        await T(500); if (!alive()) return;
        // sending: the closed gift dips 50 and squeezes to 0.9
        pose(lid, "sending", true); pose(box, "sending", true); sp(gift, { transform: "translateY(50px)" }, GP.sending.duration);
        await T(1000); if (!alive()) return;
        // sent: the gift scales to 2 and shoots 500 up
        pose(lid, "sent", true); pose(box, "sent", true); sp(gift, { transform: "translateY(-500px)" }, GP.sent.duration);
        an(spin, [{ opacity: 1 }, { opacity: 0 }], 300);
        status.textContent = "Gift sent"; an(status, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], 400);
        an(check, [{ transform: "translateY(32px)", opacity: 1 }, { transform: "translateY(0)", opacity: 1 }], 300, "linear");
        host.dispatchEvent(new CustomEvent("gift:sent"));       // the receiving phone starts here
        await T(full ? 5600 : 2400); if (!alive()) return;
        host.dispatchEvent(new CustomEvent("gift:reset"));
        an(stage, [{ opacity: 1 }, { opacity: 0 }], 400); await T(450);
        status.textContent = "Sending";
      }
    }
    if (full) {
      // the deep-view phone plays only while it is on screen (scrolled to), and starts over from the top each time it comes back
      var shown = false;
      document.addEventListener("giftdeep:open", function () { shown = false; gen++; });
      setInterval(function () {
        if (!hero.isConnected) return;
        var ph = hero.closest(".phoneBlank") || hero, cs = getComputedStyle(ph), r = ph.getBoundingClientRect();
        var vis = cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0.9 && r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
        if (vis && !shown) { shown = true; host.dispatchEvent(new CustomEvent("gift:reset")); loop(); }
        else if (!vis && shown) { shown = false; gen++; host.dispatchEvent(new CustomEvent("gift:reset")); resetAll(); }
      }, 200);
    } else loop();
  }
  window.giftHero = { init: function (root) { (root || document).querySelectorAll(".giftHero").forEach(start); } };
})();
