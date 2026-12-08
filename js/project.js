// In-page project views. Clicking a gallery link marked data-view="name" opens #view-name:
// a card centred on the screen (where the gallery was) that zooms out of the middle of the screen,
// while the gallery shrinks and slides underneath it. The visitor never leaves the homepage.
(function () {
  if (typeof gsap === "undefined") return;

  var nav = document.querySelector(".hero > nav");
  var list = document.getElementById("projectList");
  var intro = document.querySelector(".hero > header");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var t = function (s) { return reduce ? 0 : s; };

  var MINI = 0.6;  // how small the gallery gets while a view is open (at most; it shrinks further to stay on one line)
  var curMini = MINI;
  var GAP = 28;    // space between the card and the minimised gallery
  var CARD_SCALE = 1.33; // how much bigger the card is than the space between the tabs and the gallery row
  var CARD_RATIO = 16 / 10; // the expanded card's width : height (a MacBook screen's shape)
  var INTRO_GAP = 16;  // the gap left above the filter chips once the about-me lines are gone
  var lockY = null; // the scroll position the page is pinned at while a project is open
  var introState = null; // the intro's full size while a project is open (restored on close)
  var SCREEN_PAD = 24; // desktop: the card fills the screen, this far from every edge
  var CARD_R = 48; // desktop: the card's corner radius (the hover bubble grows into it, and back)
  var VIEW_SCALE = 0.88; // desktop: how much of the room under the row the card takes (width and height)
  var ROW_TOP = 116;   // desktop: the card starts this far from the top, so the row of all the projects fits above it
  var BOTTOM_ROOM = 32; // space kept under the card (the gallery row now sits above it, between the intro and the card)

  var open = null; // { view, trigger, link }
  var holdRow = false; // while a project is open the gallery row stays hidden (it pops back in on close)
  var TABS_TOP = 48;   // the tabs sit this far from the top of the screen while a project is open
  var SIDE = 88;       // room left and right of the card for the previous / next project chevrons

  // the gallery items currently on screen
  function items() { return document.querySelectorAll("#projectList li:not(.is-hidden):not(.is-current):not(.row-break)"); }

  // no slash after the last item that is actually showing
  function fixSlashes() {
    if (!list.classList.contains("compact") && window.layoutGalleryRows) { window.layoutGalleryRows(); return; }
    var last = null;
    list.querySelectorAll("li:not(.row-break)").forEach(function (li) {
      li.classList.remove("no-slash");
      if (!li.classList.contains("is-hidden") && !li.classList.contains("is-current")) last = li;
    });
    if (last) last.classList.add("no-slash");
  }

  // Same pop out / pop in as the filter pills: items pop away, the gallery jumps to its new size
  // and place while they are invisible, then they pop back in.
  var popTl = null;
  var popIn = null;
  // origin (optional, viewport px): the spot the card grows from. The other links are pushed away from it
  // as if the growing card shoved them aside, instead of just shrinking in place.
  // pullIn: on close the links start out where the push would have left them and are drawn back to their places
  function popGallery(applyLayout, origin, pullIn, focusEl) {
    if (popTl) popTl.kill();
    if (popIn) popIn.kill();
    var current = items();
    gsap.killTweensOf(current);
    popTl = gsap.timeline();
    if (origin && !pullIn) {
      popTl.to(current, {
        x: function (i, el) { return push(el, origin).x; },
        y: function (i, el) { return push(el, origin).y; },
        scale: 0.55,
        opacity: 0,
        duration: t(0.3),
        ease: "power2.out",
        transformOrigin: "50% 50%",
      });
    } else if (pullIn) {
      // closing: the row under the card is out of the way at once, so the links can start falling back while
      // the bubble is still shrinking instead of after it
      popTl.to(current, { scale: 0, opacity: 0, duration: t(0.015), ease: "none", transformOrigin: "50% 50%" });
    } else {
      popTl.to(current, { scale: 0, opacity: 0, duration: t(0.12), ease: "power2.in", stagger: t(0.012), transformOrigin: "50% 50%" });
    }
    popTl.add(function () {
      applyLayout();
      var next = items();
      gsap.set(list.querySelectorAll("li"), { clearProps: "x,y" });
      if (origin && pullIn) {
        // the reverse of the push: start displaced away from the origin, small and faint...
        gsap.set(next, {
          x: function (i, el) { return push(el, origin, true).x; },
          y: function (i, el) { return push(el, origin, true).y; },
          scale: 0.8,
          opacity: 0,
          transformOrigin: "50% 50%",
        });
        // ...and get sucked back to their own spot
        var others = Array.prototype.filter.call(next, function (el) { return el !== focusEl; });
        // like gravity: the nearer a link is to the bubble the harder it is pulled, so it lands first;
        // the further away, the later and the slower it falls into place
        var tweens = [];
        others.forEach(function (el) {
          var r = el.getBoundingClientRect();
          var len = Math.hypot(r.left + r.width / 2 - origin.x - gsap.getProperty(el, "x"), r.top + r.height / 2 - origin.y - gsap.getProperty(el, "y"));
          var far = Math.min(len / 700, 1);
          var delay = t(0.14 * far);
          tweens.push(gsap.to(el, { scale: 1, opacity: 1, duration: t(0.16), delay: delay, ease: "power2.out" }));
          tweens.push(gsap.to(el, { x: 0, y: 0, duration: t(0.22 + 0.14 * far), delay: delay, ease: "power2.inOut" }));
        });
        popIn = gsap.timeline();
        tweens.forEach(function (tw) { popIn.add(tw, 0); });
        // the link that was open grows no sideways: it scales down from the centre of the bubble, in its own spot
        if (focusEl) {
          gsap.set(focusEl, { x: 0, y: 0, scale: 3, opacity: 0, transformOrigin: "50% 50%" });
          gsap.to(focusEl, { scale: 1, opacity: 1, duration: t(0.3), delay: t(0.05), ease: "power3.out" });
        }
      } else {
        gsap.set(next, { scale: 0, opacity: 0 });
        if (holdRow) return; // a project is open: the row stays away
        popIn = gsap.to(next, { scale: 1, opacity: 1, duration: t(0.2), ease: "power2.out", stagger: t(0.018) });
      }
    });
  }

  // how far, and which way, a link is shoved: straight away from the origin, the closer the harder
  function push(el, origin, soft) {
    var r = el.getBoundingClientRect();
    var dx = r.left + r.width / 2 - origin.x;
    var dy = r.top + r.height / 2 - origin.y;
    var len = Math.hypot(dx, dy) || 1;
    var dist = soft ? 16 + 40 * (1 - Math.min(len / 700, 1)) : 36 + 90 * (1 - Math.min(len / 700, 1));
    return { x: (dx / len) * dist, y: (dy / len) * dist };
  }

  // the hover bubble around a link, as a box on screen: the card starts as this and grows from it
  var dotEl = document.getElementById("mouse-circle");
  function bubbleOf(link) {
    var d = dotEl && dotEl.getBoundingClientRect();
    var r = link.getBoundingClientRect();
    var useDot = d && d.width > 40 && Math.abs(d.left + d.width / 2 - (r.left + r.width / 2)) < r.width && Math.abs(d.top + d.height / 2 - (r.top + r.height / 2)) < r.height;
    var b = useDot
      ? { w: d.width, h: d.height, cx: d.left + d.width / 2, cy: d.top + d.height / 2 }
      : { w: r.width + 64, h: r.height + 24, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    b.fill = (window.bubbleColourOf ? window.bubbleColourOf(link) : link.getAttribute("data-bubble")) || null; // a project's own bubble / card colour
    b.r = useDot ? parseFloat(getComputedStyle(dotEl).borderTopLeftRadius) || b.h / 2 : b.h / 2;
    return b;
  }

  // centre of a link on screen
  function centreOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  // ---- pages inside a view ----------------------------------------------------------------
  function pagesOf(view) { return view.querySelectorAll(".pg"); }

  // stop anything playing on a page that is being left (video, embedded player)
  function stopMedia(scope) {
    scope.querySelectorAll("video").forEach(function (v) { v.pause(); });
    scope.querySelectorAll("iframe").forEach(function (f) { f.removeAttribute("src"); });
  }

  // embedded players only load once their page is shown
  function startMedia(scope) {
    scope.querySelectorAll("iframe[data-src]").forEach(function (f) { f.setAttribute("src", f.getAttribute("data-src")); });
    // looping screen recordings (Habbot's phones) play from the start while their page is showing; videos with their own
    // controls (Plunk's) never start by themselves
    scope.querySelectorAll("video[loop]").forEach(function (v) { try { v.currentTime = 0; } catch (e) {} var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); });
  }

  // go to page n (dir: 1 = forward, -1 = back) with a short slide + fade; animate=false just swaps
  // Habbot: one phone stays put while the text scrolls past; each page only changes the recording playing on it (the phone keeps one angle, from the CSS).
  // The first time the view is paged, every page's phone is lifted out into one shared stage over the pages.
  function ensureShared(view) {
    if (view._shared !== undefined) return view._shared;
    view._shared = null;
    var vb = view.querySelector(".viewBody");
    var pgs = Array.prototype.slice.call(pagesOf(view));
    var clips = pgs.map(function (p) { var v = p.querySelector(".phone video"); return v ? v.getAttribute("src") : null; });
    if (!vb || !clips[0] || !view.classList.contains("vertical")) return null;
    var stage = document.createElement("div");
    stage.className = "sharedStage";
    var phone = pgs[0].querySelector(".phone");
    pgs.forEach(function (p, i) { var ph = p.querySelector(".phone"); if (ph && ph !== phone) ph.remove(); });
    stage.appendChild(phone);
    vb.appendChild(stage);
    view._shared = { phone: phone, video: phone.querySelector("video"), clips: clips, cur: -1 };
    return view._shared;
  }
  function syncShared(view, n) {
    var sh = ensureShared(view);
    if (!sh || !sh.clips[n]) return;
    var v = sh.video;
    var play = function () { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); };
    if (sh.cur === n) { play(); return; }
    var first = sh.cur === -1;
    sh.cur = n;
    if (first) { v.currentTime = 0; play(); return; }
    // the old recording fades out, the next one starts from its beginning
    gsap.killTweensOf(v);
    gsap.to(v, { opacity: 0, duration: reduce ? 0 : 0.2, ease: "power1.in", onComplete: function () {
      v.src = sh.clips[n];
      v.load();
      play();
      gsap.to(v, { opacity: 1, duration: reduce ? 0 : 0.3, ease: "power1.out" });
    } });
  }


  // ---- text floor: nothing readable in a project view is smaller than 14pt (18.67px). Mock-ups of an app's own screens
  // (the phones, the Nanni animations) are pictures of a product, so their small text stays as drawn ----
  var MIN_TEXT = 14 * 4 / 3;
  var MOCKUP = ".phone, .ntRoot, .nnPhone, .ntMount, .nnMount, .ohPit, .ohBub, svg, canvas, video, .lottieBox, .ccHero, .giftHero, .dedHero, .dedFlow, .hpScreen, .hpGal, #view-touchtunes .pgMedia, [data-fixed-size], .ttPill.quote";   // anything inside a TouchTunes pgMedia is a picture or an animation of the app: its text is part of the drawing. Add data-fixed-size to any other element that must never be resized
  function enforceMinText(view) {
    if (!view) return;
    (view._minForced || []).forEach(function (el) { el.style.removeProperty("font-size"); });
    var forced = [], all = view.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest(MOCKUP) && !el.matches("figcaption, .phCap")) continue;   // pictures and mock-ups keep the size they were drawn at; only real copy (and captions) is lifted to the floor
      var own = false;
      for (var c = el.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3 && c.nodeValue.trim()) { own = true; break; } }
      if (!own) continue;
      var fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs && fs < MIN_TEXT - 0.01) { el.style.setProperty("font-size", MIN_TEXT + "px", "important"); forced.push(el); }
    }
    view._minForced = forced;
  }
  window.addEventListener("resize", function () { if (open && open.view) enforceMinText(open.view); });

  function setPage(view, n, animate, dir) {
    var pages = pagesOf(view);
    if (!pages.length) return;
    requestAnimationFrame(function () { enforceMinText(view); });
    if (view.classList.contains("scrollView")) { // every page is on, one under the other: the card scrolls
      view._page = 0;
      pages.forEach(function (p) { p.classList.add("is-on"); startMedia(p); });
      return;
    }
    n = Math.max(0, Math.min(pages.length - 1, n));
    var from = view._page || 0;
    var old = pages[from];
    var next = pages[n];
    gsap.killTweensOf(pages);
    pages.forEach(function (p) { if (p !== next && p !== old) p.classList.remove("is-on"); gsap.set(p, { clearProps: "opacity,transform" }); });

    if (old !== next) stopMedia(old);
    next.classList.add("is-on");
    startMedia(next);
    syncShared(view, n);
    view._page = n;
    // a project's first page can carry a background image (proj.bgImage); in a vertical view it stays behind every page
    // (the pages scroll over it)
    var keepImg = view.classList.contains("vertical");
    // moving down the pages also moves down the "field": the grass behind scrolls slower than the pages (a parallax)
    if (keepImg) gsap.to(view, { "--gy": Math.min(100, n * 100 / Math.max(1, pages.length - 1)), duration: animate && !reduce ? 0.85 : 0, ease: "power3.inOut", overwrite: "auto" });
    view.classList.toggle("onFirst", keepImg || n === 0);
    view.classList.toggle("imgIn", keepImg || n === 0); // ...its own switch, so it can fade in slowly when the card opens

    if (animate && old !== next && !reduce) {
      var ax = view.classList.contains("vertical") ? "y" : "x"; // vertical views slide up and down
      var inFrom = { autoAlpha: 0 }, inTo = { autoAlpha: 1, duration: 0.28, ease: "power3.out" }, outTo = { autoAlpha: 0, duration: 0.14, ease: "power2.in", onComplete: null };
      inFrom[ax] = 48 * dir; inTo[ax] = 0; outTo[ax] = -48 * dir;
      if (ax === "y") { // a real scroll: the whole page travels the card's height, the next one rising in behind it (the card clips them)
        var H = view.getBoundingClientRect().height;
        inFrom[ax] = dir * H * 0.9; inFrom.autoAlpha = 1; inTo.duration = 0.85; inTo.ease = "power3.inOut";
        outTo[ax] = -dir * H * 0.9; outTo.autoAlpha = 1; outTo.duration = 0.85; outTo.ease = "power3.inOut";
      }
      gsap.fromTo(next, inFrom, inTo);
      outTo.onComplete = function () { old.classList.remove("is-on"); gsap.set(old, { clearProps: "opacity,visibility,transform" }); };
      gsap.to(old, outTo);
    } else if (old !== next) {
      old.classList.remove("is-on");
    }

    // chevrons and dots
    var prev = view.querySelector(".viewNav.prev");
    var nextBtn = view.querySelector(".viewNav.next");
    if (prev) prev.disabled = n === 0;
    if (nextBtn) nextBtn.disabled = n === pages.length - 1;
    view.querySelectorAll(".viewDot").forEach(function (d, i) {
      if (i === n) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
    });
  }

  // A view whose first page is a "scene" (Habbot: .coverReveal): before moving to the next page, scrolling or tapping the
  // chevron moves the logo and CTA up (the column is centred, so the text growing below pushes them), brings the text
  // in from below and updates the phone to another screen. Going back reverses it.
  function sceneTo(view, k, animate) {
    var wrap = view.querySelector(".coverReveal");
    if (!wrap) return;
    var txt = wrap.querySelector(".coverText"), alt = view.querySelector(".phoneAlt");
    view._step = k;
    gsap.killTweensOf([wrap, txt, alt]);
    var on = k === 1, d = animate && !reduce ? 0.8 : 0;
    gsap.to(wrap, { height: on ? "auto" : 0, marginTop: on ? 0 : -22, duration: d, ease: "power3.inOut" });
    gsap.to(txt, { opacity: on ? 1 : 0, y: on ? 0 : 40, duration: d, ease: "power3.out", delay: on ? d * 0.15 : 0 });
    if (alt) gsap.to(alt, { opacity: on ? 1 : 0, duration: d, ease: "power2.inOut" });
  }

  function step(delta) {
    if (!open) return;
    if (open.view.classList.contains("scrollView")) return;
    var view = open.view;
    if (view.querySelector(".coverReveal") && (view._page || 0) === 0) {
      var k = view._step || 0;
      if (delta > 0 && k === 0) { sceneTo(view, 1, true); return; }
      if (delta < 0 && k === 1) { sceneTo(view, 0, true); return; }
    }
    var count = pagesOf(view).length;
    var n = (view._page || 0) + delta;
    if (view.classList.contains("vertical")) n = (n + count) % count; // vertical views loop: past the last page is the first
    else if (n < 0 || n >= count) return;
    if (count < 2) return;
    setPage(view, n, true, delta);
  }

  // where every gallery link sits while the list is at rest, noted each time a project is opened from the gallery:
  // a project reached by the chevrons collapses back to its link's resting place (the open row has moved by then)
  var restSpots = {};
  function noteRestSpots() {
    if (list.classList.contains("compact")) return;
    Array.prototype.forEach.call(document.querySelectorAll("#projectList [data-view]"), function (l) {
      var r = l.getBoundingClientRect();
      restSpots[l.getAttribute("data-view")] = { w: r.width + 44, h: r.height + 20, cx: r.left + r.width / 2, cy: r.top + r.height / 2, r: (r.height + 20) / 2 };
    });
  }
  // Phones have no hover bubble (js/mouse.js is off there), so the card opens out of the project's own card in the
  // deck: the view is clipped to the deck card's box and the clip opens to the whole screen (and back on close)
  function clipOf(view, box, radius) {
    var cr = view.getBoundingClientRect();
    return "inset(" + (box.top - cr.top) + "px " + (cr.right - box.right) + "px " + (cr.bottom - box.bottom) + "px " + (box.left - cr.left) + "px round " + radius + "px)";
  }
  // the deck card's corner radius as it is drawn (the card is scaled)
  function cardRadius(li) { var r = li.getBoundingClientRect(); return (parseFloat(getComputedStyle(li).borderTopLeftRadius) || 22) * (li.offsetHeight ? r.height / li.offsetHeight : 1); }
  // ---- phones: a project is a sheet that slides up from the bottom (a strip of the page stays above it, dimmed) ----
  var SHEET_TOP = 56;
  var scrim = null;
  function getScrim() {
    if (scrim) return scrim;
    scrim = document.createElement("div");
    scrim.className = "sheetScrim";
    scrim.setAttribute("aria-hidden", "true");
    scrim.addEventListener("click", function () { if (open) hide(); });
    document.body.appendChild(scrim);
    gsap.set(scrim, { autoAlpha: 0 });
    return scrim;
  }
  function sheetUp(view, reveal) {
    var h = view.getBoundingClientRect().height;
    gsap.set(view, { y: h + 24 });
    if (view._head) gsap.set([view._head, view._close], { y: 0 });
    var sc = getScrim();
    gsap.killTweensOf(sc);
    gsap.to(sc, { autoAlpha: 1, duration: t(0.3), ease: "power1.out" });
    reveal();
    gsap.to(view, { y: 0, duration: t(0.42), ease: "power3.out" });
  }
  function sheetDown(view, finish) {
    var h = view.getBoundingClientRect().height;
    gsap.killTweensOf(view);
    gsap.to(view.children, { opacity: 0, duration: t(0.15), ease: "none" });
    var sc = getScrim();
    gsap.killTweensOf(sc);
    gsap.to(sc, { autoAlpha: 0, duration: t(0.3), ease: "power1.in" });
    gsap.to(view, { y: view._dragY ? Math.max(view._dragY, h + 24) : h + 24, duration: t(0.32), ease: "power3.in", onComplete: function () { gsap.set(view, { autoAlpha: 0, y: 0 }); view._dragY = 0; finish(); } });
  }
  // dragging the top strip of the sheet down closes it (and a short drag springs back)
  (function () {
    var startY = null, startT = 0, vw = null;
    document.addEventListener("touchstart", function (e) {
      if (!open || window.innerWidth > 700) return;
      var v = open.view, r = v.getBoundingClientRect(), y = e.touches[0].clientY;
      var inSheet = v.contains(e.target) || !!e.target.closest(".viewHead");
      if (y < r.top || y > r.top + 56 || !inSheet || e.target.closest(".viewClose")) { startY = null; return; }
      startY = y; startT = Date.now(); vw = v; v._dragY = 0;
      gsap.killTweensOf(v);
    }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      if (startY === null || !vw) return;
      var dy = Math.max(0, e.touches[0].clientY - startY);
      vw._dragY = dy;
      gsap.set(vw, { y: dy });
      if (vw._head) gsap.set([vw._head, vw._close], { y: dy });
      var sc = getScrim(); gsap.set(sc, { autoAlpha: Math.max(0, 1 - dy / 400) });
    }, { passive: true });
    document.addEventListener("touchend", function () {
      if (startY === null || !vw) return;
      var v = vw, dy = v._dragY || 0, fast = dy / Math.max(1, Date.now() - startT) > 0.6;
      startY = null; vw = null;
      if (dy > 110 || (fast && dy > 40)) { if (open) hide(); }
      else {
        gsap.to(v, { y: 0, duration: t(0.25), ease: "power3.out" });
        if (v._head) gsap.to([v._head, v._close], { y: 0, duration: t(0.25), ease: "power3.out" });
        gsap.to(getScrim(), { autoAlpha: 1, duration: t(0.25) });
        v._dragY = 0;
      }
    }, { passive: true });
  })();
  function phoneGrow(view, li, reveal) {
    if (!li) { reveal(); return; }
    var from = clipOf(view, li.getBoundingClientRect(), cardRadius(li));
    var cardBg = getComputedStyle(li).backgroundColor, viewBg = getComputedStyle(view).backgroundColor;
    gsap.set(view, { autoAlpha: 1, clipPath: from, backgroundColor: cardBg });
    gsap.to(view, { clipPath: "inset(0px 0px 0px 0px round 28px)", backgroundColor: viewBg, duration: t(0.5), ease: "power3.inOut", onComplete: function () { gsap.set(view, { clearProps: "clipPath,backgroundColor" }); } });
    gsap.delayedCall(t(0.22), reveal);
  }
  function phoneShrink(view, li, finish) {
    if (!li) { finish(); return; }
    document.documentElement.classList.remove("view-open"); // the deck shows again behind the closing card
    var cardBg = getComputedStyle(li).backgroundColor, viewBg = getComputedStyle(view).backgroundColor;
    gsap.set(view, { autoAlpha: 1, clipPath: "inset(0px 0px 0px 0px round 28px)", backgroundColor: viewBg });
    gsap.to(view, { clipPath: clipOf(view, li.getBoundingClientRect(), cardRadius(li)), backgroundColor: cardBg, duration: t(0.45), ease: "power3.inOut", onComplete: function () { gsap.set(view, { clearProps: "clipPath,backgroundColor" }); finish(); } });
  }

  function show(trigger, view, link) {
    if (open) return;
    var startY = window.pageYOffset || document.documentElement.scrollTop || 0; // where the page is scrolled to, read before anything below can move it
    noteRestSpots();
    open = { view: view, trigger: trigger, link: link || trigger };
    setPage(view, 0, false);
    var vbody = view.querySelector(".viewBody");
    if (vbody) vbody.scrollTop = 0;
    view.classList.remove("imgIn"); // the background image fades in after the bubble hands over (see reveal)
    sceneTo(view, 0, false);

    view.hidden = false;
    document.documentElement.style.overflow = "hidden";
    document.documentElement.classList.add("view-open");
    // pin the page where it is: a fixed body can't be scrolled by anything (wheel, touch, keys, drags, momentum)
    if (lockY === null) {
      lockY = startY;
      var bs = document.body.style;
      bs.position = "fixed"; bs.top = -lockY + "px"; bs.left = "0"; bs.right = "0"; bs.width = "100%";
    }
    gsap.set(view, { xPercent: -50, yPercent: -50 });

    // The card starts just under the intro (name, tagline, stat, chips) and runs down the screen,
    // leaving room at the bottom for the gallery row, which gets pushed down beneath it.
    // The "about me" part of the intro (name + tagline) is pushed away from the card like the gallery links, and the
    // filter chips rise into the room it leaves, so the card gets that room too: the card's top is worked out for
    // the risen chips.
    var introTop = intro && intro.querySelector(".introTop");
    var introFilters = intro && intro.querySelector(".filters");
    var narrow = window.innerWidth <= 700;
    // the project colour takes over the whole page
    // ...a lighter tint of it, so the card stands out against it
    // the page behind takes the project's own colour; the card (and the hover bubble that grows into it) is the lighter tint
    var pageBg = view.style.getPropertyValue("--page-bg") || "#E4E4E4";
    var tintBg = getComputedStyle(view).backgroundColor;
    if (!introState && introFilters) { // first open: the tabs rise to the top of the screen, the name and tagline fade
      introState = { restTop: introFilters.getBoundingClientRect().top, bg: getComputedStyle(document.body).backgroundColor };
    }
    var chipsH = introFilters ? introFilters.offsetHeight : 32;
    // (the name, tagline and tabs stay where they are on desktop; phones hide the header with CSS)
    // the close icon is white or black, whichever reads on this project's colour
    var cm = getComputedStyle(view).backgroundColor.match(/[\d.]+/g) || [255, 255, 255];
    var lum = (0.299 * cm[0] + 0.587 * cm[1] + 0.114 * cm[2]) / 255;
    view.style.setProperty("--closeInk", lum < 0.55 ? "#FFFFFF" : "#1A1A1A");
    view.style.setProperty("--tint", tintBg);
    var darkCard = lum < 0.55;
    // the card takes the rest of the screen: 24px under the tabs, with room either side for the chevrons
    var PAD = 8; // phones: the card takes the whole screen, with a small margin
    // desktop: the card starts just under the intro (name, tagline, tabs), keeps its 16:10 shape, and sits as near the
    // middle of the window as the tabs above and the gallery row below allow
    var minTop = narrow ? PAD : (intro ? intro.getBoundingClientRect().bottom + 24 : 80); // desktop: the card starts just under the intro (the gallery row is hidden while a view is open)
    var top = minTop;
    var fullW = narrow ? window.innerWidth - PAD * 2 : Math.min(window.innerWidth * 0.86, 1100);
    var height = narrow
      ? Math.max(300, window.innerHeight - PAD * 2)
      : Math.min(Math.max(300, window.innerHeight - minTop - BOTTOM_ROOM), fullW / CARD_RATIO);
    var cardW = narrow ? fullW : Math.min(fullW, height * CARD_RATIO);
    // desktop: the card is CARD_SCALE times bigger than what fits between the tabs and the gallery row, as large as the window allows
    // (the same shape), and centred above the gallery row, over the tabs
    var rowTop = ROW_TOP;
    if (!narrow) {
      // the row of the other projects wraps (centred) when it is wider than the screen, so measure how tall it will be
      // while compact (with this project left out) and keep the card below it
      document.documentElement.style.setProperty("--mini", MINI);
      var wasCompact = list.classList.contains("compact"), li0 = trigger && trigger.closest ? trigger.closest("li") : null, wasCur = li0 && li0.classList.contains("is-current");
      list.classList.add("compact"); if (li0) li0.classList.add("is-current");
      var rowHm = list.getBoundingClientRect().height;
      // one line that never wraps: shrink it just enough to fit the window
      var vis = Array.prototype.filter.call(list.children, function (li) { return li.offsetParent !== null && li.getBoundingClientRect().width > 0; });
      var rowW = vis.length ? vis[vis.length - 1].getBoundingClientRect().right - vis[0].getBoundingClientRect().left : list.scrollWidth;
      curMini = Math.min(MINI, (window.innerWidth - 48) / Math.max(1, rowW));
      if (!wasCompact) list.classList.remove("compact"); if (li0 && !wasCur) li0.classList.remove("is-current");
      rowTop = SCREEN_PAD; // no row of other projects above the card any more: it fills the screen
      // the card is the whole screen, SCREEN_PAD from every edge
      var bigW = window.innerWidth - SCREEN_PAD * 2, bigH = window.innerHeight - rowTop - SCREEN_PAD; // room left above the card for the row of every other project
      cardW = bigW * VIEW_SCALE; height = bigH * VIEW_SCALE; rowTop += (bigH - height) / 2; // smaller, centred in the room under the row
    }
    if (narrow) { cardW = window.innerWidth; height = window.innerHeight - SHEET_TOP; } // phones: a sheet from the bottom, full width, a strip of the page above it
    var side = (window.innerWidth - cardW) / 2;
    view.style.width = cardW + "px";
    view.style.height = height + "px";
    if (narrow) top = SHEET_TOP;
    else top = rowTop;
    view.style.top = top + height / 2 + "px"; // GSAP's yPercent -50 centres the card on this line
    var cardBottom = top + height;
    showProjNav(view, top, height, side, narrow, tintBg);
    showChrome(view, top, side, tintBg, narrow, darkCard);
    // the card IS the hover bubble: the bubble (js/mouse.js) grows to the card's size and shape, then the card
    // takes over and its contents fade in
    var b = bubbleOf(trigger);
    open.bubble = b;
    var currentLi = (open.link || trigger).closest("li");

    gsap.killTweensOf(view);
    gsap.killTweensOf(view.children);
    gsap.set(view, { autoAlpha: 0, scale: 1, x: 0, y: 0, xPercent: -50, yPercent: -50 });
    gsap.set(view.children, { opacity: 0 });
    var cr = view.getBoundingClientRect();
    var to = { cx: cr.left + cr.width / 2, cy: cr.top + cr.height / 2, w: cr.width, h: cr.height, r: window.innerWidth > 700 ? CARD_R : 32, fill: b.fill };
    var reveal = function () {
      if (!open || open.view !== view) return;
      gsap.set(view, { autoAlpha: 1 });
      enforceMinText(view);
      document.documentElement.classList.toggle("view-dark", view.classList.contains("dark")); // a dark card gets a white mouse dot
      if (window.bubble) window.bubble.handoff();
      var soft = view.classList.contains("hasBgImage");
      gsap.to(view.children, { opacity: 1, duration: t(soft ? 0.4 : 0.28), ease: "power1.out", clearProps: "opacity" });
      // the image layers fade in from the peach (a frame later, so the CSS transition has something to run from)
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (open && open.view === view && (view._page === 0 || view.classList.contains("vertical"))) view.classList.add("imgIn"); }); });
    };
    if (window.bubble && !narrow) {
      // desktop: a zoom. The card starts at the size and place of the project's link and scales up to full size (its contents
      // come with it), so it feels like moving in to the project; closing is the same thing in reverse
      var zs = Math.max(0.05, Math.min(0.6, b.w / cr.width));
      gsap.set(view, { transformOrigin: "50% 50%", x: b.cx - to.cx, y: b.cy - to.cy, scale: zs });
      reveal();
      gsap.to(view, { x: 0, y: 0, scale: 1, duration: t(0.45), ease: "power3.out" }); // (no clearProps: it would drop the -50% centring too)
    } else if (window.bubble) window.bubble.grow(to, b, 0.5, reveal); else if (narrow) sheetUp(view, reveal); else reveal();
    if (!narrow) popGallery(function () {
      // start from a clean slate: if an earlier open/close was interrupted halfway, the gallery may
      // still be shrunk or have a stale item hidden, which would throw the measurements below off
      gsap.set(nav, { clearProps: "transform" });
      list.querySelectorAll("li.is-current").forEach(function (li) { li.classList.remove("is-current"); });
      // the open project isn't repeated in the gallery, and the rest run in a single row
      if (currentLi) currentLi.classList.add("is-current");
      list.classList.add("compact");
      fixSlashes();
      // slide the (shrunken) row so it sits just under the card
      var n = nav.getBoundingClientRect();
      var rowH = list.getBoundingClientRect().height;
      // the row sits just above the card, under the intro
      var rowCentre = top - GAP - (rowH * curMini) / 2;
      var drop = rowCentre - (n.top + n.height / 2);
      gsap.set(nav, { scale: curMini, y: drop, transformOrigin: "50% 50%" });
    }, { x: b.cx, y: b.cy });

    var close = view._close || view.querySelector(".viewClose");
    if (close) gsap.delayedCall(t(0.2), function () { close.focus({ preventScroll: true }); });
  }

  // opening another project from the gallery row while one is open: the old card shrinks away (the
  // gallery isn't touched; show() below re-lays it out for the new project)
  function switchFrom(current) {
    var old = current.view;
    hideChrome(old);
    open = null;
    gsap.killTweensOf(old);
    gsap.to(old, {
      autoAlpha: 0,
      scale: 0.9,
      duration: t(0.22),
      ease: "power2.in",
      onComplete: function () { old.hidden = true; gsap.set(old, { scale: 1 }); stopMedia(old); gsap.set(old.children, { clearProps: "opacity" }); },
    });
  }

  // the about-me text (the tagline; the name stays put)
  function introEls() { return intro ? intro.querySelectorAll(".introTop .tagline .tl") : []; }

  // closing: the tabs drop back, the name and tagline return and the page goes back to its own colour
  function restoreIntro() {
    var introFilters = intro && intro.querySelector(".filters");
    var introTop = intro && intro.querySelector(".introTop");
    if (!introState) return;
    var bg = introState.bg;
    introState = null;
    if (introFilters) { gsap.killTweensOf(introFilters); gsap.to(introFilters, { y: 0, duration: t(0.4), ease: "power2.inOut", onComplete: function () { gsap.set(introFilters, { clearProps: "y" }); } }); }
    if (introTop) { gsap.killTweensOf(introTop); gsap.to(introTop, { autoAlpha: 1, duration: t(0.3), delay: t(0.1), ease: "power2.out", onComplete: function () { gsap.set(introTop, { clearProps: "opacity,visibility" }); } }); }
  }

  function hide() {
    if (typeof syncChips === "function") syncChips(null);
    if (!open) return;
    var view = open.view;
    holdRow = false;
    hideProjNav();
    document.documentElement.classList.remove("view-dark");
    hideChrome(view);
    restoreIntro();
    var trigger = open.trigger;
    var open_link = open.link;
    var b = open.bubble;
    // opened from a chevron: the card collapses back toward its own link in the gallery, not toward the chevron
    if (open_link && open_link !== trigger) {
      var rs = restSpots[open_link.getAttribute("data-view")];
      if (rs) b = { w: rs.w, h: rs.h, cx: rs.cx, cy: rs.cy, r: rs.r, fill: open_link.getAttribute("data-bubble") || null };
    }
    // wherever the list has moved to while the card was open, the card collapses into the link's real resting place:
    // put the row back as it is at rest (same rows as before the card opened), then measure the link there, minus
    // any shove the gallery animation has put on it
    var phoneMode = window.innerWidth <= 700 && !window.bubble; // phones: the deck is never moved while a project is open
    if (open_link && !phoneMode) {
      // the row under the card is shrunk and slid down (the nav is scaled); put it all back first, or the link would
      // be measured at its mini size
      gsap.killTweensOf(nav);
      gsap.set(nav, { clearProps: "transform" });
      var lis = list.querySelectorAll("li");
      gsap.killTweensOf(lis);
      list.classList.remove("compact");
      list.querySelectorAll("li.is-current").forEach(function (li) { li.classList.remove("is-current"); });
      if (window.layoutGalleryRows) window.layoutGalleryRows();
      var rest = open_link.getBoundingClientRect(), sc = +gsap.getProperty(open_link.closest("li"), "scale") || 1;
      if (rest.width > 0) {
        // (a link that is scaled about its centre keeps its centre; only the size is scaled)
        b = { w: rest.width / sc + 44, h: rest.height / sc + 20, cx: rest.left + rest.width / 2, cy: rest.top + rest.height / 2, r: (rest.height / sc + 20) / 2, fill: b.fill };
        // the links shoved aside by the card sit off their places: their own x/y are cleared in the layout step below,
        // so measure from a clean copy of the position
        var dxs = +gsap.getProperty(open_link.closest("li"), "x") || 0, dys = +gsap.getProperty(open_link.closest("li"), "y") || 0;
        b.cx -= dxs; b.cy -= dys;
      }
    }
    open = null;

    gsap.killTweensOf(view);
    var cr = view.getBoundingClientRect();
    var fromCard = { cx: cr.left + cr.width / 2, cy: cr.top + cr.height / 2, w: cr.width, h: cr.height, r: window.innerWidth > 700 ? CARD_R : 32, fill: b.fill, shadow: window.bubble && window.bubble.CARD_SHADOW };
    var finish = function () {
      view.hidden = true;
      document.documentElement.style.overflow = "";
      document.documentElement.classList.remove("view-open"); // first: while it is on, the page is only one screen tall and a scroll position would be clamped to the top
      if (lockY !== null) { // let the page scroll again, exactly where it was
        var y = lockY; lockY = null;
        var bs = document.body.style;
        bs.position = ""; bs.top = ""; bs.left = ""; bs.right = ""; bs.width = "";
        window.scrollTo(0, y);
        requestAnimationFrame(function () { if (Math.abs(window.pageYOffset - y) > 1) window.scrollTo(0, y); });
      }
      // the page scrollbar is back, so the gallery is a little narrower than when its rows were last worked out
      // (while the card was closing, the page had no scrollbar): lay the rows out again so the last link can't wrap
      if (window.layoutGalleryRows && !list.classList.contains("compact")) window.layoutGalleryRows();
      stopMedia(view);
      gsap.set(view.children, { clearProps: "opacity" });
    };
    if (phoneMode) {
      // the sheet slides back down
      sheetDown(view, finish);
      return;
    }
    if (window.bubble && window.innerWidth > 700) {
      // desktop: zoom back out, shrinking toward the project's link as the card fades
      var zs2 = Math.max(0.05, Math.min(0.6, b.w / cr.width));
      gsap.set(view, { transformOrigin: "50% 50%" });
      gsap.to(view, { x: b.cx - fromCard.cx, y: b.cy - fromCard.cy, scale: zs2, duration: t(0.34), ease: "power3.in" });
      gsap.to(view, { autoAlpha: 0, duration: t(0.14), delay: t(0.22), ease: "power1.in", onComplete: function () { gsap.set(view, { x: 0, y: 0, scale: 1 }); finish(); } });
      popGallery(function () {
        list.classList.remove("compact");
        list.querySelectorAll("li.is-current").forEach(function (li) { li.classList.remove("is-current"); });
        fixSlashes();
        gsap.set(nav, { clearProps: "transform" });
      }, { x: b.cx, y: b.cy }, true, (open_link || trigger).closest("li"));
      trigger.focus({ preventScroll: true });
      return;
    }
    // contents fade, then the card is swapped for the identical grey box, which shrinks into the bubble
    gsap.to(view.children, {
      opacity: 0,
      duration: t(0.05),
      onComplete: function () {
        gsap.set(view, { autoAlpha: 0 });
        if (window.bubble) window.bubble.shrink(fromCard, b, 0.2, finish); else finish();
      },
    });
    popGallery(function () {
      list.classList.remove("compact");
      list.querySelectorAll("li.is-current").forEach(function (li) { li.classList.remove("is-current"); });
      fixSlashes();
      gsap.set(nav, { clearProps: "transform" });
    }, { x: b.cx, y: b.cy }, true, (open_link || trigger).closest("li"));
    trigger.focus({ preventScroll: true });
  }

  // ---- previous / next project: chevrons outside the card, left and right ----
  var projNav = ["prev", "next"].map(function (dir) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "projNav " + dir;
    b.setAttribute("aria-label", dir === "prev" ? "Previous project" : "Next project");
    b.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="' + (dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.hidden = true;
    document.body.appendChild(b);
    b.addEventListener("click", function () { goProject(dir === "prev" ? -1 : 1); });
    return b;
  });
  if (window.bindHover) window.bindHover(document); // the chevrons join the site-wide hover bubble
  function showProjNav(view, top, height, side, narrow, tint) {
    if (narrow) return;
    // each chevron's hover bubble takes the colour of the project it leads to
    var links = Array.prototype.filter.call(document.querySelectorAll("#projectList [data-view]"), function (l) { return document.getElementById("view-" + l.getAttribute("data-view")); });
    var cur = links.findIndex(function (l) { return document.getElementById("view-" + l.getAttribute("data-view")) === view; });
    projNav.forEach(function (b, i) {
      b.hidden = false;
      var nb = cur < 0 ? null : links[(cur + (i === 0 ? -1 : 1) + links.length) % links.length].getAttribute("data-bubble");
      if (nb) b.setAttribute("data-bubble", nb); else b.removeAttribute("data-bubble");
      b.style.top = top + height / 2 + "px";
      b.style[i === 0 ? "left" : "right"] = (side >= 64 ? (side - 40) / 2 : side + 12) + "px"; // in the margin if there is room, else just inside the card's edge
      gsap.fromTo(b, { autoAlpha: 0 }, { autoAlpha: 1, duration: t(0.3), delay: t(0.15), overwrite: "auto" });
    });
  }
  // the logo and close button of a scrolling project float above everything (they live on the page, above the
  // cursor bubble), so the one site-wide bubble can sit behind them and change only colour and shape
  function showChrome(view, top, side, tint, narrow, dark) {
    if (!view.classList.contains("scrollView")) return;
    var head = view._head || (view._head = view.querySelector(".viewHead"));
    var close = view._close || (view._close = view.querySelector(".viewClose"));
    if (!head || !close) return;
    [head, close].forEach(function (el) {
      if (el.parentNode !== document.body) document.body.appendChild(el);
      el.classList.add("floating");
      el.classList.toggle("dark", dark);
      el.setAttribute("data-bubble", dark ? "rgba(255, 255, 255, 0.3)" : tint); // a dark card (TouchTunes) gets a 30% white bubble, not its own near-black tint
      el.hidden = false;
    });
    if (!head.__toTop) {
      head.__toTop = true;
      head.setAttribute("role", "button");
      head.setAttribute("tabindex", "0");
      head.setAttribute("aria-label", "Back to the top");
      var toTop = function () { var vb = view.querySelector(".viewBody"); if (vb) vb.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); };
      head.addEventListener("click", toTop);
      head.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toTop(); } });
    }
    var inset = narrow ? 20 : 52, drop = narrow ? 20 : 44;
    head.style.left = side + inset + "px";
    head.style.top = top + drop + "px";
    close.style.right = side + inset + "px";
    close.style.top = top + drop + "px";
    close.style.color = dark ? "#FFFFFF" : "#1A1A1A";
    gsap.fromTo([head, close], { autoAlpha: 0 }, { autoAlpha: 1, duration: t(0.3), delay: t(0.25), overwrite: "auto" });
  }
  function hideChrome(view) {
    [view._head, view._close].forEach(function (el) {
      if (el) gsap.to(el, { autoAlpha: 0, duration: t(0.15), overwrite: "auto", onComplete: function () { el.hidden = true; } });
    });
  }
  function hideProjNav() {
    projNav.forEach(function (b) { gsap.to(b, { autoAlpha: 0, duration: t(0.15), overwrite: "auto", onComplete: function () { b.hidden = true; } }); });
  }
  // the card collapses, the next (or previous) project's card grows out of the chevron
  function goProject(delta) {
    if (!open) return;
    var links = Array.prototype.filter.call(document.querySelectorAll("#projectList [data-view]"), function (l) { return document.getElementById("view-" + l.getAttribute("data-view")); });
    var i = links.findIndex(function (l) { return document.getElementById("view-" + l.getAttribute("data-view")) === open.view; });
    var link = links[(i + delta + links.length) % links.length];
    var view = document.getElementById("view-" + link.getAttribute("data-view"));
    var btn = projNav[delta < 0 ? 0 : 1];
    switchFrom(open);
    gsap.delayedCall(t(0.2), function () { show(btn, view, link); });
  }

  function bindViewLink(link) {
    var view = document.getElementById("view-" + link.getAttribute("data-view"));
    if (!view) return;
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // let modified clicks behave normally
      e.preventDefault();
      if (open && open.view === view) return; // already open
      if (open) switchFrom(open);             // another project is open: swap it out, then open this one
      show(link, view);
    });
  }
  // also called for links added later (the mobile card deck)
  window.bindProjectLinks = function (root) { (root || document).querySelectorAll("[data-view]").forEach(function (l) { if (!l.__viewBound) { l.__viewBound = true; bindViewLink(l); } }); };
  window.bindProjectLinks();

  // Work is the gallery itself: it is the lit chip whenever nothing is open, and clicking it closes whatever is
  var workChip = document.querySelector("[data-work]");
  var chips = document.querySelectorAll(".filters .pill");
  function syncChips(name) {
    chips.forEach(function (c) {
      var on = name ? c.getAttribute("data-panel") === name : c.hasAttribute("data-work");
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  document.querySelectorAll("[data-view]").forEach(function (l) {
    l.addEventListener("click", function () { syncChips(l.classList.contains("pill") ? l.getAttribute("data-view") : null); });
  });
  document.addEventListener("click", function (e) { if (e.target.closest(".viewClose, .view .viewBack")) syncChips(null); }, true);
  if (workChip) workChip.addEventListener("click", function () { if (open) hide(); syncChips(null); });

  document.querySelectorAll(".viewClose").forEach(function (b) { b.addEventListener("click", hide); });
  // vertical views (Habbot): scroll or click the chevron under the first page's button to move between pages
  // a scrolling project closes when you are at the bottom and scroll down again (a fresh scroll after a pause, so the momentum
  // that carried you to the bottom doesn't close it)
  var lastWheel = 0, bottomSince = 0;
  function scrollBody() { return open && open.view.classList.contains("scrollView") ? open.view.querySelector(".viewBody") : null; }
  function atBottom(vb) { return vb && vb.scrollHeight > vb.clientHeight + 24 && vb.scrollTop + vb.clientHeight >= vb.scrollHeight - 3; }
  function closeOpen() { var cb = open && (open.view._close || open.view.querySelector(".viewClose")); if (cb) cb.click(); }
  function closeAtBottomWheel(e) {
    var vb = scrollBody(), now = Date.now(), gap = now - lastWheel;
    lastWheel = now;
    if (!vb || !atBottom(vb) || e.deltaY <= 0) { if (!vb || !atBottom(vb)) bottomSince = 0; return false; }
    if (!bottomSince) { bottomSince = now; return false; }
    if (gap > 150 && now - bottomSince > 250) { bottomSince = 0; closeOpen(); return true; }
    return false;
  }
  var wheelLock = 0;
  // while a view is open nothing outside it may scroll: wheel, touch and the scrolling keys are all stopped (except
  // inside a text block that genuinely needs to scroll)
  function insideScroller(e) { return e.target && e.target.closest && e.target.closest(".pgText, .pgGallery, .pg, .viewBody"); }
  function onWheel(e) {
    if (!open) return;
    if (!insideScroller(e)) e.preventDefault(); // stops page scrolling and the elastic bounce
    if (e.__habbotSeen) return; // registered on two targets below; act once per event
    e.__habbotSeen = true;
    if (closeAtBottomWheel(e)) return;
    if (!open.view.classList.contains("vertical")) return;
    var now = Date.now();
    if (Math.abs(e.deltaY) < 12 || now - wheelLock < 750) return; // one page per scroll gesture
    wheelLock = now;
    step(e.deltaY > 0 ? 1 : -1);
  }
  // in the capture phase, on both the document and the window, so nothing can get in ahead of it
  document.addEventListener("wheel", onWheel, { passive: false, capture: true });
  window.addEventListener("wheel", onWheel, { passive: false, capture: true });
  // touch screens: swipe sideways to go between pages (up / down in the vertical Habbot view)
  var swipe = null;
  document.addEventListener("touchstart", function (e) {
    if (!open || !e.touches[0] || !e.target.closest(".view")) { swipe = null; return; }
    swipe = { x: e.touches[0].clientX, y: e.touches[0].clientY, bottom: atBottom(scrollBody()) };
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!swipe || !open || !e.changedTouches[0]) return;
    var dx = e.changedTouches[0].clientX - swipe.x, dy = e.changedTouches[0].clientY - swipe.y;
    var wasBottom = swipe.bottom; swipe = null;
    if (wasBottom && dy < -70 && Math.abs(dy) > Math.abs(dx) * 1.5 && atBottom(scrollBody())) { closeOpen(); return; } // swiped up while already at the bottom
    var vertical = open.view.classList.contains("vertical");
    var d = vertical ? dy : dx, o = vertical ? dx : dy;
    if (Math.abs(d) > 60 && Math.abs(d) > Math.abs(o) * 1.5) step(d < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener("touchmove", function (e) { if (open && !insideScroller(e)) e.preventDefault(); }, { passive: false });
  document.addEventListener("keydown", function (e) {
    if (!open || /^(input|textarea|select)$/i.test(e.target.tagName)) return;
    var down = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
    var up = e.key === "ArrowUp" || e.key === "PageUp";
    if (!down && !up && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault(); // no page scrolling behind the view
    if (open.view.classList.contains("vertical")) step(down ? 1 : up ? -1 : 0);
  });
  document.addEventListener("click", function (e) {
    var cue = e.target.closest && e.target.closest(".aboutBtn");
    if (cue && open) step(1);
  });


  // ?debug=1 on the page address shows a small readout (bottom left) of what moves when you scroll: send a screenshot of it
  if (/[?&]debug=1/.test(location.search)) {
    var hud = document.createElement("pre");
    hud.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99999;margin:0;padding:8px 10px;font:11px/1.4 monospace;background:rgba(0,0,0,.8);color:#9f9;border-radius:6px;pointer-events:none;white-space:pre";
    document.body.appendChild(hud);
    var chip = document.querySelector(".filters");
    var tick = function () {
      var vv = window.visualViewport;
      var v = open && open.view ? open.view.getBoundingClientRect() : null;
      hud.textContent =
        "open: " + !!open + "  lockY: " + lockY + "\n" +
        "scrollY: " + window.pageYOffset + "  html.scrollTop: " + document.documentElement.scrollTop + "  body.scrollTop: " + document.body.scrollTop + "\n" +
        "visualViewport top/left: " + (vv ? vv.offsetTop.toFixed(1) + " / " + vv.offsetLeft.toFixed(1) + "  scale " + vv.scale : "n/a") + "\n" +
        "body position/top: " + getComputedStyle(document.body).position + " / " + getComputedStyle(document.body).top + "\n" +
        "chips top: " + (chip ? chip.getBoundingClientRect().top.toFixed(1) : "-") + "\n" +
        "card top: " + (v ? v.top.toFixed(1) : "-") + "  page: " + (open ? open.view._page : "-");
      requestAnimationFrame(tick);
    };
    tick();
  }

  document.querySelectorAll(".viewNav.prev").forEach(function (b) { b.addEventListener("click", function () { step(-1); }); });
  document.querySelectorAll(".viewNav.next").forEach(function (b) { b.addEventListener("click", function () { step(1); }); });
  // dots are added after load for locked projects, so they are handled by delegation
  document.addEventListener("click", function (e) {
    var d = e.target.closest && e.target.closest(".viewDot");
    if (!d) return;
    var view = d.closest(".view");
    var n = parseInt(d.getAttribute("data-page"), 10);
    setPage(view, n, true, n > (view._page || 0) ? 1 : -1);
  });
  // a click anywhere outside the card closes it (links and chips keep doing their own thing; the click that
  // opened the card is a link click, so it is ignored here too)
  document.addEventListener("click", function (e) {
    if (!open) return;
    if (e.target.closest(".view, a, .pill")) return;
    hide();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hide();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  });
})();
