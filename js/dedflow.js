/* Song dedication flow phone: the Song screen -> "Dedicate your song" -> pick a recipient (sheet) -> add a message (sheet) -> Attach dedication -> back on the
   Song screen with the dedication on it. Rebuilt from the screen recording, on a 375 x 812 canvas scaled to the phone. Plays while its phone is on screen. */
(function () {
  var H = "assets/hpscreen/", D = "assets/dedication/", G = "assets/gift/";
  var EASE = "cubic-bezier(.32,.72,0,1)";
  var COIN = '<img class="fCoin" src="' + H + 'credit_icon.svg" alt="">';
  var BACK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var PERSON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M18 8v6M15 11h6"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  var MINUS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>';
  var TRASH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';
  var PENCIL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="#fff"><path d="M3 17.3V21h3.7L18 9.7 14.3 6 3 17.3zM20.7 7c.4-.4.4-1 0-1.4l-2.3-2.3c-.4-.4-1-.4-1.4 0L15.2 5.1 18.9 8.8 20.7 7z"/></svg>';
  var SEARCH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#9a9a9a" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>';
  var SHUF = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';
  var USER = '<svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z"/></svg>';
  var VENUE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="6" r="2.4"/><path d="M12 9v9M6 14c0 3 3 5 6 5s6-2 6-5"/></svg>';
  var INFO = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#aaa" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>';
  function btn(cls, icon, t, s, p) { return '<div class="fBtn ' + cls + '"><img class="fIc" src="' + H + icon + '" alt=""><div class="fBt"><b>' + t + '</b><span>' + s + '</span></div><div class="fPr">' + p + COIN + '</div></div>'; }

  var HTML = '<div class="fStage">' +
    '<div class="fHdr"><div class="fBack">' + BACK + '</div><div class="fHT">Dedicate your song</div><div class="fCP">24' + COIN + '</div></div>' +
    '<div class="fEarn">Earn <b>35</b><i class="fGem"></i> per paid play ' + INFO + '</div>' +
    // song screen, before the dedication
    '<div class="fA"><div class="fPillD"><span>+</span> Dedicate your song<i class="fTip"></i><em class="fBadge"><svg viewBox="0 0 24 24" width="14" height="14" fill="#fff"><path d="M12 21s-7-4.6-9-9.2C1.700 8 4 5 7 5c2 0 3.400 1 5 3 1.600-2 3-3 5-3 3 0 5.300 3 4 6.800-2 4.600-9 9.200-9 9.200z"/></svg></em></div>' +
      '<img class="fArt" src="' + D + 'album.png" alt=""><div class="fDots"><i></i><i></i><i></i></div><div class="fCap"><i></i><img src="' + G + 'avatar-treblemaker.png" alt=""></div>' +
      '<div class="fSong"><b>Look at the Sky</b><span>Porter Robinson</span><em>3:35</em></div></div>' +
    // song screen, with it
    '<div class="fB"><div class="fBub"><i class="fTip"></i><div class="fBt1">Dedicated to:</div><div class="fBn"><img src="' + G + 'avatar-treblemaker.png" alt=""><span>Spinnin&rsquo;Sam</span></div><div class="fBm">Love you! &#128156;</div><em class="fPen">' + PENCIL + '</em></div>' +
      '<div class="fSC"><img src="' + D + 'album.png" alt=""><div><b>Look at the Sky</b><span><u>E</u>Porter Robinson</span></div></div></div>' +
    '<div class="fBtns">' + btn("hyper", "hyperpass_icon.svg", "Hyper Pass", '<i class="a">Play Next &middot; Pass 10 songs</i><i class="b">Dedicate next</i>', "15.0") +
      btn("fast", "action_icon.svg", "Fast Pass", '<i class="a">Queue 1st</i><i class="b">Dedicate 3rd</i>', '<i class="a">2.0</i><i class="b">6.0</i>') +
      btn("queue", "queue_icon.svg", "Queue song", "", '<i class="a">1.0</i><i class="b">4.0</i>') + '</div>' +
    '<div class="fFoot">Prices vary according to demand &middot; Why this price? ' + INFO + '<br><span>&copy; 2001 Label Name</span></div>' +
    // dedicate screen
    '<div class="fD"><div class="fCard"><i class="fTip"></i>' +
      '<div class="cPick"><em>' + PERSON + '</em><b>Pick a recipient</b></div>' +
      '<div class="cWho"><img src="' + G + 'avatar-treblemaker.png" alt=""><b>Spinnin&rsquo;Sam</b></div><div class="cTrash">' + TRASH + '</div>' +
      '<div class="cSub">They&rsquo;ll be notified of your dedication</div>' +
      '<div class="cAdd"><em>' + PLUS + '</em><b>Add a message</b></div><div class="cMsg"><em>' + MINUS + '</em><b>Love you! &#128156;</b></div></div>' +
      '<div class="fSC fSC2"><img src="' + D + 'album.png" alt=""><div><b>Look at the Sky</b><span><u>E</u>Porter Robinson</span></div></div>' +
      '<div class="fAttach"><span>Attach dedication</span></div></div>' +
    '<div class="fDim"></div>' +
    '<div class="fSheet s1"><i class="hd"></i><b class="st">Add a recipient</b><i class="dv"></i><div class="sf">' + SEARCH + '<span>Find a person</span></div>' +
      '<div class="r r1"><em class="av" style="background:#3b78f5">' + VENUE + '</em><b>This venue</b></div><i class="dv d2"></i><div class="hr">7 here</div>' +
      '<div class="r r2"><img class="av" src="' + G + 'avatar-treblemaker.png" alt=""><b>Spinnin&rsquo;Sam</b></div><div class="r r3"><em class="av" style="background:#c6e038">' + USER + '</em><b>EchoVibes</b></div>' +
      '<div class="r r4"><em class="av" style="background:#3b78f5">' + USER + '</em><b>BeatJammer</b></div><div class="r r5"><em class="av" style="background:#3b78f5">' + USER + '</em><b>RhythmRider</b></div></div>' +
    '<div class="fSheet s2"><i class="hd"></i><b class="st">Add a message</b>' +
      '<div class="ch c1">Happy Birthday! &#127874;</div><div class="ch c2">Happy anniversary &#10084;&#65039;</div><div class="ch c3">Congrats &#128536;</div><div class="ch c4">Holy moly guacamole &#129361;</div><div class="ch c5">Love you! &#128156;</div><div class="sh">' + SHUF + ' Shuffle</div></div>' +
    '<div class="fTap"></div></div>';

  function start(hero) {
    if (hero.getAttribute("data-fl")) return; hero.setAttribute("data-fl", "1");
    hero.innerHTML = HTML;
    var $ = function (s) { return hero.querySelector(s); };
    var st = $(".fStage");
    function fit() { hero.style.setProperty("--gs", (hero.clientWidth / 375) || 1); }
    fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(hero);
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gen = 0, shown = false;
    var T = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    function an(el, kf, ms, ease) { var a = el.animate(kf, { duration: ms, easing: ease || "ease", fill: "forwards" }); return a.finished.then(function () { try { a.commitStyles(); a.cancel(); } catch (e) {} }, function () {}); }
    function tap(x, y) { var t = $(".fTap"); t.style.left = x + "px"; t.style.top = y + "px"; an(t, [{ opacity: 0, transform: "translate(-50%,-50%) scale(.5)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.3 }, { opacity: 0, transform: "translate(-50%,-50%) scale(1.15)" }], 420, "ease-out"); }
    var cls = function (s, c, on) { $(s).classList.toggle(c, on); };
    function reset() {
      st.getAnimations && st.querySelectorAll("*").forEach(function (e) { e.getAnimations().forEach(function (a) { a.cancel(); }); e.removeAttribute("style"); });
      st.className = "fStage"; st.dataset.s = "A"; st.dataset.c = "0"; st.dataset.sh = ""; st.dataset.en = "0";
    }
    reset();
    async function loop() {
      var my = ++gen, alive = function () { return my === gen && hero.isConnected; };
      while (alive()) {
        reset(); an(st, [{ opacity: 0 }, { opacity: 1 }], 400); await T(1500); if (!alive()) return;
        tap(188, 171); await T(350); if (!alive()) return;                 // Dedicate your song
        st.dataset.s = "D"; await T(1300); if (!alive()) return;
        tap(187, 304); await T(250); if (!alive()) return;                 // Pick a recipient
        st.dataset.sh = "1"; an($(".s1"), [{ transform: "translateY(520px)" }, { transform: "none" }], 520, EASE); an($(".fDim"), [{ opacity: 0 }, { opacity: 1 }], 400);
        await T(2000); if (!alive()) return;
        tap(120, 581); await T(250); if (!alive()) return;                 // Spinnin'Sam
        an($(".s1"), [{ transform: "none" }, { transform: "translateY(520px)" }], 380, "cubic-bezier(.5,0,.8,.4)"); an($(".fDim"), [{ opacity: 1 }, { opacity: 0 }], 350);
        st.dataset.c = "1"; st.dataset.en = "1"; await T(400); st.dataset.sh = ""; await T(850); if (!alive()) return;
        tap(187, 392); await T(250); if (!alive()) return;                 // Add a message
        st.dataset.sh = "2"; an($(".s2"), [{ transform: "translateY(440px)" }, { transform: "none" }], 520, EASE); an($(".fDim"), [{ opacity: 0 }, { opacity: 1 }], 400);
        await T(1700); if (!alive()) return;
        tap(187, 637); await T(250); if (!alive()) return;                 // Love you!
        an($(".s2"), [{ transform: "none" }, { transform: "translateY(440px)" }], 380, "cubic-bezier(.5,0,.8,.4)"); an($(".fDim"), [{ opacity: 1 }, { opacity: 0 }], 350);
        st.dataset.c = "2"; await T(400); st.dataset.sh = ""; await T(1000); if (!alive()) return;
        tap(187, 735); await T(300); if (!alive()) return;                 // Attach dedication
        st.dataset.s = "B"; await T(3600); if (!alive()) return;
        an(st, [{ opacity: 1 }, { opacity: 0 }], 400); await T(450);
      }
    }
    if (reduce) { st.dataset.s = "B"; return; }
    // plays only while its phone is on screen, and starts over from the top each time it comes back
    document.addEventListener("giftdeep:open", function () { shown = false; gen++; });
    setInterval(function () {
      if (!hero.isConnected) return;
      var ph = hero.closest(".phoneBlank") || hero, cs = getComputedStyle(ph), r = ph.getBoundingClientRect();
      var vis = cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0.9 && r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      if (vis && !shown) { shown = true; loop(); } else if (!vis && shown) { shown = false; gen++; reset(); }
    }, 200);
  }
  window.dedFlow = { init: function (root) { (root || document).querySelectorAll(".dedFlow").forEach(start); } };
})();
