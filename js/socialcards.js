/* Social & Profile carousel cards that animate on their own:
   Weekly picks (a tile grows into a pill and the grid reflows around it) and Favorites (a stack of album art shuffles forward). */
(function () {
  var D = 591; // design width of the cards, everything below is in those units
  var SHARE = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 8l4-4 4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
  function vis(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0 && getComputedStyle(el.closest(".pg") || el).opacity !== "0"; }

  /* ---------- Weekly picks ---------- */
  var WP = [
    { img: "wk-arctic", bd: "#060d0e" }, { img: "wk-man", bd: "#3b4a50" }, { img: "wk-dark", bd: "#050505" },
    { img: "wk-metallica", bd: "#3a2c86", t: "Fade To Black", a: "Metallica", w: 310 },
    { img: "wk-sum41", bd: "#3f4548", t: "Fat Lip", a: "Sum 41", w: 262 },
    { img: "wk-offspring", bd: "#d9bb00" },
    { img: "wk-chair", bd: "#17331a", t: "DtMF", a: "Bad Bunny", w: 270 },
    { img: "wk-portrait", bd: "#6c6c6c" }
  ];
  // item indexes per row; "open" is the pill. Items that are in no row are hidden (the portrait only joins in the last state).
  var WS = [
    { rows: [[0, 1, 2], [3, 4], [5, 6]], open: 3 },
    { rows: [[0, 1, 2], [3, 4], [5, 6]], open: 4 },
    { rows: [[0, 1, 2], [3, 4, 5], [7, 6]], open: 6 }
  ];
  function initWeekly(root) {
    root.innerHTML = '<div class="lvHead"><b>Weekly picks</b><i class="lvShare">' + SHARE + '</i></div><div class="wpArea"></div>';
    var area = root.querySelector(".wpArea"), els = [], rowOf = {};
    WP.forEach(function (it, i) {
      var e = document.createElement("div"); e.className = "wpItem";
      e.innerHTML = '<img src="assets/touchtunes-cards/wp/' + it.img + '.png" alt="">' + (it.t ? '<span class="wpTxt"><b>' + it.t + '</b><em>' + it.a + '</em></span>' : "");
      area.appendChild(e); els.push(e);
    });
    var st = 0, TILE = 122, GAP = 18, firstRun = true, prevRow = {};
    function plan(s) {
      var S = WS[s], out = {}, rows = S.rows.length, rh = rows * TILE + (rows - 1) * GAP, top0 = (440 - rh) / 2;
      S.rows.forEach(function (row, r) {
        var total = 0; row.forEach(function (idx, n) { total += (idx === S.open ? WP[idx].w : TILE) + (n ? GAP : 0); });
        var x = (D - total) / 2;
        row.forEach(function (idx) {
          var w = idx === S.open ? WP[idx].w : TILE;
          out[idx] = { x: x, y: top0 + r * (TILE + GAP), w: w, row: r, open: idx === S.open };
          x += w + GAP;
        });
      });
      return out;
    }
    function layout(s, animate) {
      var P = plan(s), k = root.clientWidth / D;
      els.forEach(function (e, i) {
        var it = WP[i], p = P[i], tx = e.querySelector(".wpTxt"), was = prevRow[i];
        gsap.killTweensOf(e); if (tx) gsap.killTweensOf(tx);
        if (!p) { // not in this state
          if (!animate) gsap.set(e, { opacity: 0 }); else gsap.to(e, { opacity: 0, duration: 0.2, ease: "power1.out" });
          prevRow[i] = undefined; return;
        }
        var props = { x: p.x * k, y: p.y * k, width: p.w * k, height: TILE * k, backgroundColor: it.bd, boxShadow: p.open ? "0 calc(var(--u) * 0px) 0 0 rgba(0,0,0,0)" : "0 0 0 0 rgba(0,0,0,0)" };
        props.boxShadow = p.open ? (14 * k) + "px " + (22 * k) + "px " + (44 * k) + "px rgba(5,2,25,.55)" : "0px 0px 0px rgba(5,2,25,0)";
        if (!animate) { gsap.set(e, Object.assign({ opacity: 1 }, props)); }
        else if (was === undefined || was !== p.row) {
          // joins from nowhere or changes row: it fades out where it was, then fades in at its new place once the others have made room
          gsap.timeline().to(e, { opacity: 0, duration: 0.18, ease: "power1.out" }).set(e, props).to(e, { opacity: 1, duration: 0.32, ease: "power2.out" }, 0.62);
        } else {
          gsap.to(e, Object.assign({ duration: 0.8, ease: "power3.inOut", opacity: 1 }, props));
        }
        if (tx) {
          if (!animate) gsap.set(tx, { opacity: p.open ? 1 : 0, x: p.open ? 0 : -10 });
          else gsap.to(tx, { opacity: p.open ? 1 : 0, x: p.open ? 0 : -10, duration: p.open ? 0.4 : 0.15, delay: p.open ? 0.45 : 0, ease: "power2.out" });
        }
        prevRow[i] = p.row;
      });
    }
    layout(0, false);
    new ResizeObserver(function () { layout(st, false); }).observe(root);
    function tick() { if (vis(root)) { st = (st + 1) % WS.length; layout(st, true); } setTimeout(tick, 2300); }
    setTimeout(tick, 2300);
  }

  /* ---------- Top Plays ---------- */
  var TP = [
    { img: "tp-kids", t: "Kids", a: "MGMT", n: "36", c: "#4a7be0" },
    { img: "tp-sky", t: "Look at The Sky", a: "Porter Robinson", n: "14", c: "#5aa86a" },
    { img: "tp-dracula", t: "Dracula", a: "Tame Impala", n: "12", c: "#b0b0b0" },
    { img: "tp-tangk", t: "POP POP POP", a: "IDLES", n: "8", c: "#e8873a" },
    { img: "tp-m83", t: "Raconte Moi Une Histoire", a: "M83", n: "2", c: "#c0607f", s: 1 }
  ];
  function initTop(root) {
    var CH = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="#a8a8a8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
    var h = '<div class="lvHead"><b>Top Plays</b><i class="lvShare">' + SHARE + '</i></div><div class="tpTabs"><span>7 days</span><span class="on">30 days</span><span>Year</span></div>';
    TP.forEach(function (r, i) {
      h += '<div class="tpRow" style="top:calc(var(--u) * ' + (234 + 137 * i) + ')"><em>' + (i + 1) + '</em><img src="assets/touchtunes-cards/wp/' + r.img + '.png" alt=""><div class="tpTxt' + (r.s ? " sm" : "") + '"><b>' + r.t + '</b><i>' + r.a + '</i><p><strong style="color:' + r.c + '">' + r.n + '</strong> plays</p></div><span class="tpChev">' + CH + '</span></div>';
    });
    root.innerHTML = h;
  }

  /* ---------- Favorites ---------- */
  var FV = [
    { img: "fav-porter", bd: "rgba(81,155,80,.12)", t: "Get Your Wish", a: "Porter Robinson", p: "13 plays" },
    { img: "fav-mgmt", bd: "rgba(120,69,135,.12)", t: "Kids", a: "MGMT", p: "36 plays" },
    { img: "fav-tame", bd: "rgba(92,75,56,.12)", t: "Dracula", a: "Tame Impala", p: "12 plays" },
    { img: "fav-m83", bd: "rgba(63,47,64,.12)", t: "Raconte Moi Une Histoire", a: "M83", p: "2 plays" }
  ];
  function initFav(root) {
    root.innerHTML = '<div class="lvHead"><b>Favorites</b><i class="lvShare">' + SHARE + '</i></div>' +
      '<div class="fvStack"></div>' +
      '<div class="fvTxt"><b></b><em></em><u></u></div>';
    var stack = root.querySelector(".fvStack"), txt = root.querySelector(".fvTxt"), arts = [], dots = [], cur = 0, n = FV.length;
    FV.forEach(function (f) {
      var im = document.createElement("img"); im.src = "assets/touchtunes-cards/wp/" + f.img + ".png"; im.alt = ""; im.style.borderColor = f.bd; stack.appendChild(im); arts.push(im);
    });
    function words(i) { var f = FV[i]; txt.children[0].textContent = f.t; txt.children[0].style.fontSize = "calc(var(--u) * " + (f.t.length > 16 ? 40 : f.t.length > 12 ? 62 : 72) + ")"; txt.children[1].textContent = f.a; txt.children[2].textContent = f.p; }
    var SLOT = [ { x: 0, y: 0, r: -2, s: 1 }, { x: 22, y: -10, r: 7, s: 0.97 }, { x: -20, y: -18, r: -8, s: 0.94 }, { x: 14, y: -30, r: 12, s: 0.91 } ];
    function pose(p, k) { var s = SLOT[Math.min(p, SLOT.length - 1)]; return { x: s.x * k, y: s.y * k, rotation: s.r, scale: s.s, opacity: 1, zIndex: 10 - p }; }
    function place(animate, dir) {
      var k = root.clientWidth / D;
      arts.forEach(function (im, i) {
        var p = (i - cur + n) % n, ps = pose(p, k);
        if (!animate) { gsap.set(im, ps); return; }
        gsap.killTweensOf(im);
        if (p === n - 1) { // the top card flicks off the pile, then drops in at the back
          var tl = gsap.timeline();
          tl.set(im, { zIndex: 20 }, 0)
            .to(im, { x: 150 * k, y: -26 * k, rotation: 24, duration: 0.22, ease: "power2.out" }, 0)
            .set(im, { zIndex: ps.zIndex }, 0.22)
            .to(im, { x: ps.x, y: ps.y, rotation: ps.rotation, scale: ps.scale, duration: 0.38, ease: "power3.inOut" }, 0.22);
        } else {
          gsap.set(im, { zIndex: ps.zIndex });
          gsap.to(im, { x: ps.x, y: ps.y, rotation: ps.rotation, scale: ps.scale, duration: 0.5, ease: "power3.inOut", delay: 0.04 });
        }
      });
      dots.forEach(function (d, i) { gsap.to(d, { width: (i === cur ? 34 : 18) * k, backgroundColor: i === cur ? "#e6e6e6" : "#6c6c6c", duration: 0.7, ease: "power3.inOut" }); });
      if (animate) {
        var lines = [].slice.call(txt.children);
        gsap.killTweensOf(lines);
        gsap.to(lines, { opacity: 0, y: -10 * k, filter: "blur(4px)", duration: 0.14, ease: "power2.in", stagger: 0.015, onComplete: function () {
          words(cur);
          gsap.fromTo(lines, { opacity: 0, y: 22 * k, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.75, ease: "expo.out", stagger: 0.07, clearProps: "filter" });
        } });
      } else words(cur);
    }
    place(false, 1); gsap.set(txt, { opacity: 1 });
    dots.forEach(function (d, i) { gsap.set(d, { width: (i === cur ? 34 : 18) * root.clientWidth / D, backgroundColor: i === cur ? "#e6e6e6" : "#6c6c6c" }); });
    new ResizeObserver(function () { place(false, 1); }).observe(root);
    function tick() { if (vis(root)) { cur = (cur + 1) % n; place(true, 1); } setTimeout(tick, 2100); }
    setTimeout(tick, 2100);
  }


  /* ---------- Musical Match ---------- */
  function initMatch(root) {
    var reel = function (n, cyc) { var h = ""; for (var i = 0; i < n; i++) h += "<i>" + (cyc ? i % 10 : i) + "</i>"; return h; };
    root.innerHTML = '<div class="mmTitle">Musical Match</div><div class="mmPair"><img src="assets/gift/avatar-roconn.png" alt="Roconn"><img src="assets/gift/avatar-treblemaker.png" alt="Spinnin\u2019Sam"></div><div class="mmTrack"><i class="mmFill"></i></div><div class="mmNum"><b><span class="dg dgT"><s><i></i>' + reel(9).slice(reel(1).length) + '</s></span><span class="dg dgO"><s>' + reel(90, true) + '</s></span><u>%</u></b></div>';
    var fill = root.querySelector(".mmFill"), T = root.querySelector(".dgT"), O = root.querySelector(".dgO"), TARGET = 0.72, st = { p: 0 }, started = false;
    var Ts = T.firstChild, Os = O.firstChild, lastV = 0;
    function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    // the digits are wheels turned directly by the progress: ones spin continuously, tens click over as ones passes 9
    function paint() {
      var v = st.p * 100, f = st.p / TARGET;
      fill.style.width = (st.p * 100) + "%";
      fill.style.opacity = Math.min(1, 0.3 + st.p * 10);
      var tens = Math.floor(v / 10) + sm((v % 10 - 7.5) / 2.5);
      Os.style.transform = "translateY(calc(0em - " + v.toFixed(3) + "em))";
      Ts.style.transform = "translateY(calc(0em - " + tens.toFixed(3) + "em))";
      T.style.width = (0.6 * sm((v - 8.5) / 1.8)).toFixed(3) + "em";
      var sp = Math.abs(v - lastV); lastV = v;
      var bl = Math.min(1.6, sp * 3.2).toFixed(2);
      Os.style.filter = "blur(" + bl + "px)"; Ts.style.filter = "blur(" + (bl * 0.6).toFixed(2) + "px)";
    }
    // one smooth bezier drives bar and number together: quick start, long anticipatory glide into 72
    function bez(x1, y1, x2, y2) { return function (x) { var lo = 0, hi = 1, t = x; for (var k = 0; k < 28; k++) { t = (lo + hi) / 2; var cx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t; if (cx < x) lo = t; else hi = t; } return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t; }; }
    var curve = bez(0.3, 0.05, 0.12, 1), clock = { t: 0 }, body = [root.querySelector(".mmTrack"), root.querySelector(".mmNum")];
    var numB = root.querySelector(".mmNum b");
    function play() {
      gsap.killTweensOf(clock); gsap.killTweensOf(body); gsap.killTweensOf(numB);
      st.p = 0; clock.t = 0; lastV = 0; gsap.set(numB, { filter: "none" }); paint();
      gsap.timeline()
        .set(body, { opacity: 0 })
        .to(body, { opacity: 1, duration: 0.3, ease: "power2.out" })
        .to(clock, { t: 1, duration: 2.5, ease: "none", onUpdate: function () { st.p = TARGET * curve(clock.t); paint(); } }, 0.25)
        .fromTo(numB, { filter: "drop-shadow(0 0 0px rgba(210,160,255,0))" }, { filter: "drop-shadow(0 0 9px rgba(215,170,255,.95)) drop-shadow(0 0 24px rgba(168,92,255,.75))", duration: 0.7, ease: "power2.out" }, 2.55)
        .to(body, { opacity: 0, duration: 0.4, ease: "power2.inOut" }, 3.55);
      started = true;
    }
    paint();
    function tick() { if (vis(root)) play(); setTimeout(tick, 4300); }
    setTimeout(tick, 400);
  }

  function scan() {
    if (!window.gsap) return;
    [].forEach.call(document.querySelectorAll(".crLive"), function (r) {
      if (r.__lv) return; r.__lv = 1; r.dataset.kind === "weekly" ? initWeekly(r) : r.dataset.kind === "top" ? initTop(r) : r.dataset.kind === "match" ? initMatch(r) : initFav(r);
    });
  }
  // the feed cards glide in from the right each time their page comes into view, then step right to left one card at a time,
  // each card setting off a beat after the one ahead of it
  function carStart(row) {
    var strip = row.querySelector(".actStrip"); if (!strip || !window.gsap || row.__car) return;
    // every card's offset is a number of card slots (CSS var --k); CSS turns it into a distance from the live card width + gap,
    // so a resize or a late layout can never leave the cards at the wrong spacing
    var figs = [].slice.call(strip.children), n = figs.length, st = { t: 0, on: true };
    figs.forEach(function (f) { f._k = 0; gsap.set(f, { "--k": 0 }); });
    if (row.classList.contains("vert")) {
      // vertical column: every gap is the same. All cards shift together by (height of the card leaving the top + one gap), in the card's own "u" units, so spacing never changes
      var G = 12, H = [], nat = [], tot = 0;
      figs.forEach(function (f, i) { var h = parseFloat(f.style.getPropertyValue("--ch")) || 314; H.push(h); nat.push(tot); tot += h + G; gsap.set(f, { "--Y": 0 }); f._Y = 0; });
      var ycur = function (i) { return nat[i] - figs[i]._Y; };
      var stepV = function () {
        if (!st.on) return;
        figs.forEach(function (f) { gsap.killTweensOf(f); gsap.set(f, { "--Y": f._Y }); }); // land any unfinished slide exactly where it was heading, so nothing is left behind or doubled
        var top = -1, ty = 1e9; figs.forEach(function (f, i) { var y = ycur(i); if (y > -10 && y < ty) { ty = y; top = i; } });
        var D = H[top] + G;
        var order = figs.map(function (f, i) { return i; }).filter(function (i) { return ycur(i) < 1250; }).sort(function (a2, b2) { return ycur(a2) - ycur(b2); });
        figs.forEach(function (f, i) { if (order.indexOf(i) < 0) { f._Y += D; gsap.set(f, { "--Y": f._Y }); } });
        order.forEach(function (i, r) { var f = figs[i]; f._Y += D; gsap.to(f, { "--Y": f._Y, duration: 1.15, ease: "power2.inOut", delay: r * 0.09, overwrite: true }); });
        st.t = setTimeout(function () { if (!st.on) return; figs.forEach(function (f, i) { if (ycur(i) + H[i] < -20) { f._Y -= tot; gsap.killTweensOf(f); gsap.set(f, { "--Y": f._Y }); } }); stepV(); }, 1150 + order.length * 90 + 1300);
      };
      row.__car = st; st.t = setTimeout(stepV, 1900); return;
    }
    var V = row.classList.contains("vert"), LO = V ? -1.2 : 1.9, HI = V ? 3.4 : 9.1, WR = V ? -1.5 : 1.5;
    function pos(i) { return i - figs[i]._k; }
    function step() {
      if (!st.on) return;
      figs.forEach(function (f) { gsap.killTweensOf(f); gsap.set(f, { "--k": f._k }); });
      var order = figs.map(function (f, i) { return i; }).filter(function (i) { var p = pos(i); return p >= LO && p <= HI; }).sort(function (x, y) { return pos(x) - pos(y); });
      figs.forEach(function (f, i) { if (order.indexOf(i) < 0) { f._k += 1; gsap.set(f, { "--k": f._k }); } });
      order.forEach(function (i, r) { var f = figs[i]; f._k += 1; gsap.to(f, { "--k": f._k, duration: 1.15, ease: "power2.inOut", delay: r * 0.09, overwrite: true }); });
      st.t = setTimeout(function () { if (!st.on) return; figs.forEach(function (f, i) { if (pos(i) < WR) { f._k -= n; gsap.killTweensOf(f); gsap.set(f, { "--k": f._k }); } }); step(); }, 1150 + order.length * 90 + 1300);
    }
    row.__car = st; st.t = setTimeout(step, 1900);
  }
  function carStop(row) {
    var st = row.__car; if (!st) return; st.on = false; clearTimeout(st.t); row.__car = null;
    [].forEach.call(row.querySelectorAll(".actPng"), function (f) { gsap.killTweensOf(f); gsap.set(f, { "--k": 0, "--Y": 0 }); f._Y = 0; });
  }
  setInterval(function () { [].forEach.call(document.querySelectorAll(".actRow"), function (r) { var on = vis(r); if (on && !r.classList.contains("in")) { r.classList.add("in"); carStart(r); } else if (!on && r.classList.contains("in")) { r.classList.remove("in"); carStop(r); } }); }, 250);
  document.addEventListener("DOMContentLoaded", scan); window.addEventListener("load", scan); setInterval(scan, 1200);
})();
