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

  function scan() {
    if (!window.gsap) return;
    [].forEach.call(document.querySelectorAll(".crLive"), function (r) {
      if (r.__lv) return; r.__lv = 1; r.dataset.kind === "weekly" ? initWeekly(r) : r.dataset.kind === "top" ? initTop(r) : initFav(r);
    });
  }
  document.addEventListener("DOMContentLoaded", scan); window.addEventListener("load", scan); setInterval(scan, 1200);
})();
