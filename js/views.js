// Builds one card (.view) per project in window.PROJECTS (js/projects.js): the logo + title, a close
// button, the pages, chevrons to go between them and a row of dots. js/project.js opens and pages them.
(function () {
  var P = window.PROJECTS || {};
  var CHEVRON = function (dir) {
    return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="' +
      (dir === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") +
      '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  };

  // ---- password-protected projects ----
  var lockPage = function (proj) {
    return (
    '<div class="pg one is-on"><div class="pgText lockBox">' +
    '<p class="body soft">Under NDA. <a href="mailto:connorshopa@gmail.com">Email</a> or <a href="sms:+12063056525">text</a> me for the password</p>' +
    '<form class="lockForm"><input class="lockInput" type="password" placeholder="Password" autocomplete="current-password" aria-label="Password">' +
    '<button type="submit" class="lockBtn" disabled>Unlock</button></form>' +
    '<p class="lockMsg" role="alert"></p>' +
    (proj.appLinks ? '<p class="lockApp">Download the app: <a href="' + proj.appLinks.apple + '" target="_blank" rel="noopener">Apple</a> &middot; <a href="' + proj.appLinks.android + '" target="_blank" rel="noopener">Android</a></p>' : "") +
    '</div></div>'
    );
  };

  var unb64 = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };

  // fetch js/locked/<slug>.json and decrypt it in the browser; throws on a wrong password
  function decryptBundle(slug, password) {
    return fetch("js/locked/" + slug + ".json", { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("missing");
      return r.json();
    }).then(function (b) {
      return crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]).then(function (m) {
        return crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(b.salt), iterations: b.iter, hash: "SHA-256" }, m, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      }).then(function (key) {
        var open = function (o) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(o.iv) }, key, unb64(o.data)); };
        return open(b.main).then(function (buf) {
          var pages = JSON.parse(new TextDecoder().decode(buf));
          var names = Object.keys(b.files || {});
          return Promise.all(names.map(function (n) {
            return open(b.files[n]).then(function (f) { return URL.createObjectURL(new Blob([f], { type: b.files[n].type })); });
          })).then(function (urls) {
            names.forEach(function (n, i) {
              pages.forEach(function (p) { p.html = p.html.split("private:" + n).join(urls[i]); });
            });
            return pages;
          });
        });
      });
    });
  }

  // TouchTunes as a deck: the same card, but each page is a card of its own in a row that scrolls sideways (wheel, swipe, arrows, dots).
  // The first card starts in the middle of the project view; the card in the middle is full size, the others sit back a little.
  // A page with sub pages (Hyper Pass) is one card: opening it swaps the row for a second row of its sub pages, with a way back.
  function wireDeck(sec) {
    var body = sec.querySelector(".viewBody");
    var all = Array.prototype.slice.call(body.querySelectorAll(".pg"));
    var LIST = true; // the cards are a vertical list, with the sentence for the card in view on the left
    var SKIP_INTRO = true; // the Intro card is left out for now: set to false to bring it back
    // the Intro card is gone, but its sentence stays above the project cards, centred
    var introHead = all[0] && all[0].querySelector(".ttHead"), introHTML = introHead ? introHead.outerHTML : "";
    if (introHead && !sec.querySelector(".deckIntro")) { var intro = document.createElement("div"); intro.className = "deckIntro"; intro.setAttribute("data-fixed-size", ""); intro.appendChild(introHead.cloneNode(true)); sec.appendChild(intro); var selT = document.createElement("div"); selT.className = "deckSel"; selT.setAttribute("data-fixed-size", ""); selT.textContent = "Selected work"; sec.appendChild(selT); }
    if (SKIP_INTRO && all.length > 1) { all[0].parentNode.removeChild(all[0]); all.shift(); }
    var ONLY_MAIN = ["TouchTunes Mobile", "Hyper Pass", "Gifts & Dedications"]; // only these cards (and their own pages) are shown for now: set to [] to bring the other cards back
    if (ONLY_MAIN.length) all = all.filter(function (pg) {
      var l = pg.querySelector(".ttLabel"), nm = l ? l.textContent.trim() : "", par = l ? (l.getAttribute("data-parent") || "") : "";
      var keep = ONLY_MAIN.indexOf(nm) > -1 || ONLY_MAIN.indexOf(par) > -1;
      if (!keep && pg.parentNode) pg.parentNode.removeChild(pg);
      return keep;
    });
    sec.classList.add("ttDeck"); if (LIST) sec.classList.add("ttList");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function labelEl(pg) { return pg.querySelector(".ttLabel"); }
    function labelOf(pg) { var l = labelEl(pg); return l ? l.textContent.trim() : ""; }
    function parentOf(pg) { var l = labelEl(pg); return l ? (l.getAttribute("data-parent") || "") : ""; }
    var mainPgs = [], subGroups = {};
    all.forEach(function (pg) { var par = parentOf(pg); if (par) (subGroups[par] = subGroups[par] || []).push(pg); else mainPgs.push(pg); });

    var active = null, subOpen = null;
    function makeRow(pgs, off) {
      var row = { pgs: pgs, cur: -1, pillX: null, raf: 0 };
      var track = row.track = document.createElement("div"); track.className = "deckTrack" + (off ? " off" : "");
      pgs.forEach(function (pg, i) {
        pg.classList.add("deckCard"); pg.style.pointerEvents = "";
        var bg = pg.querySelector("[data-bg]"); if (bg) { pg.style.setProperty("--card-bg", bg.getAttribute("data-bg")); pg.classList.add("hasBg"); }
        var nm = labelOf(pg); if (nm) { var nameEl = document.createElement("span"); nameEl.className = "deckName"; var ttl = document.createElement("span"); ttl.className = "deckTitle"; ttl.textContent = nm; nameEl.appendChild(ttl); var sb = labelEl(pg).getAttribute("data-sub"); if (sb) { var sub = document.createElement("span"); sub.className = "deckSub"; sub.textContent = sb; nameEl.appendChild(sub); } pg.appendChild(nameEl); } // the card's name, bottom left
        track.appendChild(pg);
        if (pg.classList.contains("ttPh")) { var st = document.createElement("div"); st.className = "deckSelRow"; st.textContent = "Select work"; track.appendChild(st); }
        pg.addEventListener("click", function () { if (row.cur !== i) row.goTo(i); else if (pg._open) pg._open(); });
      });
      body.appendChild(track);
      var dots = row.dots = document.createElement("div"); dots.className = "deckDots" + (off ? " off" : "");
      row.dotEls = pgs.map(function (pg, i) {
        var b = document.createElement("button"); b.type = "button"; b.className = "deckDot"; b.setAttribute("aria-label", labelOf(pg) || "Page " + (i + 1));
        b.addEventListener("click", function () { row.goTo(i); }); dots.appendChild(b); return b;
      });
      sec.appendChild(dots);
      row.movePill = function () {}; // the active dot morphs into a bar by itself (CSS on .deckDot.on)
      row.vert = LIST && !off;
      row.centreOf = function (i) { var c = pgs[i]; return row.vert ? c.offsetTop + c.offsetHeight / 2 - track.clientHeight / 2 : c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2; };
      row.mark = function (instant) {
        var mid = row.vert ? track.scrollTop + track.clientHeight / 2 : track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
        pgs.forEach(function (c, i) { var d = Math.abs((row.vert ? c.offsetTop + c.offsetHeight / 2 : c.offsetLeft + c.offsetWidth / 2) - mid); if (d < bd) { bd = d; best = i; } });
        var changed = best !== row.cur; row.cur = best;
        pgs.forEach(function (c, i) { c.classList.toggle("isActive", i === best); });
        row.dotEls.forEach(function (b, i) { b.classList.toggle("on", i === best); });
        if (changed || instant) row.movePill(best, instant);
        if ((changed || instant) && row.onActive) row.onActive(best, !!instant);
      };
      row.goTo = function (i) {
        i = Math.max(0, Math.min(pgs.length - 1, i));
        track.scrollTo(row.vert ? { top: row.centreOf(i), behavior: reduce ? "auto" : "smooth" } : { left: row.centreOf(i), behavior: reduce ? "auto" : "smooth" });
      };
      track.addEventListener("scroll", function () { cancelAnimationFrame(row.raf); row.raf = requestAnimationFrame(function () { row.mark(); }); }, { passive: true });
      row.mark(true);
      requestAnimationFrame(function () { row.mark(true); });
      return row;
    }

    if (LIST) { var ph = document.createElement("div"); ph.className = "pg split ttPh"; ph.setAttribute("aria-hidden", "true"); ph.innerHTML = '<div class="lottieBox ttPhLot" data-lottie="assets/touchtunes-splash.json"></div>'; if (window.initLotties) window.initLotties(ph); mainPgs.unshift(ph); } // an empty first card: the sentence on the left belongs to it
    var mainRow = makeRow(mainPgs, false);
    // the sentence on the left follows the card in view: the old words lift away one after another, the new ones rise in
    var introEl = sec.querySelector(".deckIntro"), texts = mainPgs.map(function (pg, i) { var t = pg.querySelector("template.deckText"); return t ? t.innerHTML : (i === 0 ? introHTML : i === 1 ? '<p class="ttHead"><span class="ttLine">I design the mobile app, evolving it from a legacy jukebox remote control to the social music experience</span></p>' : ""); }), curTxt = -1, tgen = 0;
    function wrapWords(root) {
      var items = [];
      (function walk(n) {
        Array.prototype.slice.call(n.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function (t) { if (!t) return; if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(" ")); else { var w = document.createElement("span"); w.className = "w"; w.textContent = t; frag.appendChild(w); items.push(w); } });
            n.replaceChild(frag, c);
          } else if (c.nodeType === 1) { if (c.classList.contains("ttPill")) items.push(c); else walk(c); }
        });
      })(root);
      return items;
    }
    function showText(i, instant) {
      if (!introEl || i === curTxt) return; if (curTxt > -1 && texts[i] === texts[curTxt]) { curTxt = i; return; } curTxt = i; var my = ++tgen;
      var old = Array.prototype.slice.call(introEl.querySelectorAll(".w, .ttPill"));
      function enter() {
        if (my !== tgen) return; introEl.innerHTML = texts[i] || ""; var items = wrapWords(introEl);
        if (reduce || instant) return;
        items.forEach(function (el, k) { el.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: k * 28, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); });
      }
      if (instant || reduce || !old.length) { enter(); return; }
      old.forEach(function (el, k) { el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-14px)" }], { duration: 240, delay: Math.min(k * 9, 160), easing: "ease-in", fill: "forwards" }); });
      setTimeout(enter, 240 + Math.min(old.length * 9, 160));
    }
    if (LIST) mainRow.onActive = function (i, instant) { showText(i, instant); };
    mainRow.mark(true);
    if (window.initLotties) window.initLotties(sec);
    // "Selected work" sits exactly 16px above the cards, whatever size the view is
    var selEl = sec.querySelector(".deckSel");
    function placeSel() {
      if (LIST || !selEl || !mainRow.pgs.length) return;
      var card = mainRow.pgs[0], tr = mainRow.track;
      if (!card.offsetHeight) return;
      selEl.style.top = Math.round(tr.offsetTop + card.offsetTop - 16 - selEl.offsetHeight) + "px";
    }
    placeSel(); requestAnimationFrame(placeSel); setTimeout(placeSel, 400); setTimeout(placeSel, 1500);
    window.addEventListener("resize", placeSel);
    if (window.ResizeObserver) { var selRO = new ResizeObserver(placeSel); selRO.observe(sec); selRO.observe(mainRow.pgs[0]); }
    document.fonts && document.fonts.ready && document.fonts.ready.then(placeSel);
    var subRows = {};
    var back = document.createElement("button"); back.type = "button"; back.className = "deckBack"; sec.appendChild(back);
    // in a deep view the logo makes way for a back arrow (same cursor bubble as the close button)
    var arrow = document.createElement("button"); arrow.type = "button"; arrow.className = "viewBackArrow"; arrow.setAttribute("aria-label", "Back");
    arrow.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 5l-7 7 7 7"/></svg>';
    sec.appendChild(arrow);
    if (window.bindHover) window.bindHover(sec);   // the cursor bubble, same as the close button
    Object.keys(subGroups).forEach(function (name) {
      var sr = subRows[name] = makeRow(subGroups[name], true);
      subGroups[name].forEach(function (pg) { var l = labelEl(pg); if (l) l.removeAttribute("data-parent"); });
      var parentCard = mainPgs.filter(function (p) { return labelOf(p) === name; })[0];
      if (!parentCard) return;
      parentCard.classList.add("hasSub");
      var go = parentCard._open = function () { openSub(name); };
      var ob = document.createElement("button"); ob.type = "button"; ob.className = "deckOpen"; ob.innerHTML = "See more <span aria-hidden=\"true\">&rsaquo;</span>";
      ob.addEventListener("click", function (e) { e.stopPropagation(); if (parentCard.classList.contains("isActive")) go(); else mainRow.goTo(mainPgs.indexOf(parentCard)); });
      parentCard.appendChild(ob);
      if (window.bindHover) window.bindHover(parentCard);   // and on "See more"
    });
    active = mainRow;
    if (window.giftHero) window.giftHero.init(body); // the Gifting Credits card plays the send-a-gift animation
    if (window.onbHero) window.onbHero.init(body); if (window.evoHero) window.evoHero.init(body); // the Onboarding card plays its Lottie
    if (window.giftRecv) window.giftRecv.init(body);
    if (window.dedHero) window.dedHero.init(body);
    if (window.dedFlow) window.dedFlow.init(body);
    if (window.hpScreens) window.hpScreens.init(body); // the Hyper Pass card's hero is a live screen

    function swap(from, to, showBack, name) {
      [from.track, from.dots].forEach(function (e) { e.classList.add("off"); });
      [to.track, to.dots].forEach(function (e) { e.classList.remove("off"); });
      sec.classList.toggle("subOpen", showBack);
      if (name) back.innerHTML = "<span aria-hidden=\"true\">&lsaquo;</span> " + name;
      active = to;
      requestAnimationFrame(function () { to.mark(true); });
    }
    // a card with pages of its own (Hyper Pass) opens them as the original scrolling view: the words and pictures stay in place and come in one after another
    var stepCtl = null, stepsOn = false, deckBg = "";
    var stepCtls = {};
    function openSub(name) {
      var list = subGroups[name]; if (!list || !window.gsap) return;
      deckBg = sec.style.getPropertyValue("--view-bg");
      if (!stepCtls[name]) {
        list.forEach(function (pg) {
          pg.classList.remove("deckCard", "isActive", "hasBg"); pg.classList.add("is-on"); pg.setAttribute("data-grp", name);
          pg.style.removeProperty("--card-bg"); pg.style.pointerEvents = "";
          var nm = pg.querySelector(".deckName"); if (nm && nm.parentNode) nm.parentNode.removeChild(nm);
          body.appendChild(pg);
        });
        stepCtls[name] = wireSteps(sec, { group: name, clickOnly: true, pgs: list, enabled: function () { return stepsOn && subOpen === name; } });
      }
      stepCtl = stepCtls[name];
      // each group of sub pages has its own tabs and pages: only the open group shows
      Object.keys(subGroups).forEach(function (k) { subGroups[k].forEach(function (pg) { pg.style.display = k === name ? "" : "none"; }); });
      sec.querySelectorAll(".ttTabs").forEach(function (t) { t.style.display = t._grp === name ? "" : "none"; });
      subOpen = name; stepsOn = true; sec.classList.toggle("noMenu", name === "Gifts & Dedications");
      ["giftHero", "giftRecv", "dedHero", "dedFlow", "hpGal"].forEach(function (k) { if (window[k]) window[k].init(sec); });
      document.dispatchEvent(new CustomEvent("giftdeep:open"));   // restarts the paired phone animations from the top
      sec.classList.remove("ttDeck"); sec.classList.add("ttStepsOn", "subOpen");
      back.innerHTML = "<span aria-hidden=\"true\">&lsaquo;</span> " + name;
      arrow.setAttribute("aria-label", "Back to " + name);
      stepCtl.reset(true);
      fitGift();
    }
    // the Gifts & Dedications sections are each as tall as the page they scroll in, so every one sits centred when scrolled to
    function fitGift() {
      sec.querySelectorAll(".pg:has(.giftStack)").forEach(function (pg) { var h = pg.clientHeight; if (h > 0) { pg.style.setProperty("--sh", h + "px"); pg.style.setProperty("--sw", pg.clientWidth + "px"); } });
    }
    window.addEventListener("resize", fitGift);
    if (window.ResizeObserver) sec.querySelectorAll(".pg:has(.giftStack)").forEach(function (pg) { new ResizeObserver(fitGift).observe(pg); });
    if (window.ResizeObserver) sec.querySelectorAll(".pg:has(.giftStack)").forEach(function (pg) { new ResizeObserver(fitGift).observe(pg); });
    function closeSub() {
      if (!subOpen) return;
      subOpen = null; stepsOn = false;
      sec.classList.remove("ttStepsOn", "subOpen", "onShot", "noMenu"); sec.classList.add("ttDeck");
      sec.style.setProperty("--view-bg", deckBg);
    }
    back.addEventListener("click", closeSub);
    arrow.addEventListener("click", closeSub);

    window.addEventListener("resize", function () {
      [mainRow].concat(Object.keys(subRows).map(function (k) { return subRows[k]; })).forEach(function (r) { if (r.vert) r.track.scrollTop = r.centreOf(Math.max(r.cur, 0)); else r.track.scrollLeft = r.centreOf(Math.max(r.cur, 0)); r.movePill(Math.max(r.cur, 0), true); r.mark(); });
    });
    var lock = 0;
    sec.addEventListener("wheel", function (e) {
      if (stepsOn) return; // the pages inside Hyper Pass listen for themselves
      if (LIST) { if (!mainRow.track.contains(e.target) && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) { e.preventDefault(); mainRow.track.scrollTop += e.deltaY; } return; } // the list scrolls freely, from anywhere in the view
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // sideways swipes scroll the row themselves
      e.preventDefault();
      if (Math.abs(e.deltaY) < 12 || Date.now() < lock) return;
      lock = Date.now() + 450; active.goTo(active.cur + (e.deltaY > 0 ? 1 : -1));
    }, { passive: false });
    document.addEventListener("keydown", function (e) {
      if (sec.hidden || sec.style.visibility === "hidden") return;
      if (stepsOn && e.key !== "Escape") return;
      if (e.key === "Escape" && subOpen) { e.preventDefault(); e.stopPropagation(); closeSub(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); active.goTo(active.cur + 1); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); active.goTo(active.cur - 1); }
      else if ((e.key === "Enter") && !subOpen) { var c = mainRow.pgs[mainRow.cur]; if (c && c._open) { e.preventDefault(); c._open(); } }
    }, true);
  }


  // TouchTunes as one story told top to bottom: the left menu (Intro, Select work, then the TouchTunes Mobile and Hyper Pass groups),
  // each section's words on the left and its picture on the right. Scrolling steps from one section to the next and the menu follows.
  function wireStory(sec) {
    var body = sec.querySelector(".viewBody");
    var all = Array.prototype.slice.call(body.querySelectorAll(":scope > .pg"));
    function labelEl(pg) { return pg.querySelector(".ttLabel"); }
    function nameOf(pg) { var l = labelEl(pg); return l ? l.textContent.trim() : ""; }
    function parOf(pg) { var l = labelEl(pg); return l ? (l.getAttribute("data-parent") || "") : ""; }
    function find(name, par) { return all.filter(function (pg) { return nameOf(pg) === name && parOf(pg) === (par || ""); })[0]; }
    var intro = all[0], sel = find("TouchTunes Mobile"), hp = find("Hyper Pass");
    var mob = ["Onboarding", "Social & Profile"].map(function (n) { return find(n, "TouchTunes Mobile"); }).filter(Boolean);
    if (mob[0]) { var ol = labelEl(mob[0]); if (ol) ol.textContent = "Onboarding Improvements"; }
    var wf = find("Workflow", "TouchTunes Mobile");
    // Social & Profile is five sections in one scrolling page: each becomes a page of its own (a menu item each), picture above, words below
    var socPg = mob[1];
    if (socPg && socPg.querySelector(".giftStack")) {
      var tix, gsList = Array.prototype.slice.call(socPg.querySelectorAll(".giftSec")).sort(function (x, y) { return (y.classList.contains("crSec") ? 1 : 0) - (x.classList.contains("crSec") ? 1 : 0); }), lab0 = socPg.querySelector(".ttLabel"), made = [];
      gsList.forEach(function (gs) {
        var t = gs.querySelector(".gsText"), h3 = t && t.querySelector("h3"), pp = t && t.querySelector("p"), title = h3 ? h3.textContent.trim() : "Lorem ipsum";
        var two = gs.classList.contains("partTwo"); if (!two) tix = (typeof tix === "number" ? tix + 1 : 0);
        title = ["Profile Enrichment", "Playlists", "Social", "Gifting & Dedicating"][tix] || title;
        var np = socPg.cloneNode(false); np.removeAttribute("id"); np.classList.add("gsPg");
        var tx = document.createElement("div"); tx.className = "pgText";
        var lb = lab0.cloneNode(false); lb.textContent = title; tx.appendChild(lb);
        var hd = document.createElement("p"); hd.className = "ttHead";
        var ownLines = pp ? pp.querySelectorAll(":scope > .ttLine") : [];
        [(title === "Profile Enrichment" || title === "Social" || title === "Gifting & Dedicating" || title === "Playlists") ? "" : title, ownLines.length ? "" : (pp ? pp.textContent.trim() : "")].forEach(function (str) { if (!str) return; var ln = document.createElement("span"); ln.className = "ttLine"; ln.textContent = str; hd.appendChild(ln); });
        Array.prototype.forEach.call(ownLines, function (ln) { hd.appendChild(ln.cloneNode(true)); });
        tx.appendChild(hd);
        var md = document.createElement("div"); md.className = "pgMedia gsPage";
        if (t) t.parentNode.removeChild(t);
        md.appendChild(gs);
        np.appendChild(tx); np.appendChild(md);
        if (two) np.setAttribute("data-notab", "1"); socPg.parentNode.insertBefore(np, socPg); made.push(np);
      });
      socPg.parentNode.removeChild(socPg);
      mob = [mob[0]].concat(made);
    }
    var hpSub = all.filter(function (pg) { return parOf(pg) === "Hyper Pass"; });
    hpSub = hpSub.filter(function (pg) { var l = labelEl(pg); if (l && l.textContent.trim() === "Results") { if (pg.parentNode) pg.parentNode.removeChild(pg); return false; } return true; });
    if (!intro || !sel || !hp || !wf) return wireDeck(sec);
    // the Intro's picture: the TouchTunes dots animation that used to open the project
    var im = intro.querySelector(".pgMedia");
    if (im) { im.innerHTML = '<figure><div class="lottieBox ttPhLot" data-lottie="assets/touchtunes-splash.json"></div></figure>'; if (window.initLotties) window.initLotties(im); }
    // "Select work" is the TouchTunes Mobile opener: the sentence that used to sit beside its card, and its animation
    var sl = labelEl(sel); sl.textContent = "Selected work"; sl.removeAttribute("data-sub");
    var st = sel.querySelector(".pgText");
    if (st && !st.querySelector(".ttHead")) st.insertAdjacentHTML("beforeend", '<p class="ttHead"><span class="ttLine">I design the mobile app, evolving it from a legacy</span><span class="ttLine">jukebox remote control to the social music experience</span></p>');
    var ht = hp.querySelector("template.deckText");
    if (ht) { if (st) st.insertAdjacentHTML("beforeend", ht.innerHTML.replace('class="ttHead"', 'class="ttHead ttPara2"')); ht.parentNode.removeChild(ht); }
    hp.classList.add("stHero"); [intro, sel, hp].forEach(function (pg) { pg.classList.add("stHeroPg"); });
    if (hpSub[0] && labelEl(hpSub[0])) { labelEl(hpSub[0]).textContent = "Hyper Pass"; }
    var order = [intro, wf, sel].concat(mob, hpSub);
    all.forEach(function (pg) { if (order.indexOf(pg) < 0 && pg.parentNode) pg.parentNode.removeChild(pg); });
    var grpOf = function (pg) { return pg === intro ? "TouchTunes" : (pg === sel || pg === wf || mob.indexOf(pg) > -1) ? "TouchTunes Mobile" : "Hyper Pass"; };
    order.forEach(function (pg) {
      pg.classList.remove("deckCard", "isActive", "hasBg"); pg.classList.add("is-on"); pg.setAttribute("data-grp", grpOf(pg));
      pg.style.removeProperty("--card-bg"); body.appendChild(pg);
    });
    var menu = [{ page: 0 }, { page: 1 }, { page: 2 }];
    mob.forEach(function (pg, k) { if (pg.getAttribute("data-notab")) return; menu.push({ page: 3 + k, sub: true }); });
    hpSub.forEach(function (pg, k) { menu.push(k === 0 ? { page: 3 + mob.length } : { page: 3 + mob.length + k, sub: true }); });
    sec.classList.add("ttStory", "ttStepsOn");
    var ctl = wireSteps(sec, { group: "story", story: true, pgs: order, menu: menu, enabled: function () { return !sec.hidden && sec.style.visibility !== "hidden"; } });
    ["giftHero", "giftRecv", "dedHero", "dedFlow", "hpGal"].forEach(function (k) { if (window[k]) window[k].init(sec); });
    if (window.onbHero) window.onbHero.init(body); if (window.evoHero) window.evoHero.init(body); if (window.hpScreens) window.hpScreens.init(body);
    if (window.initLotties) window.initLotties(sec);
    document.dispatchEvent(new CustomEvent("giftdeep:open"));
    function fitGift() { sec.querySelectorAll(".pg:has(.giftStack)").forEach(function (pg) { var h = pg.clientHeight; if (h > 0) { pg.style.setProperty("--sh", h + "px"); pg.style.setProperty("--sw", pg.clientWidth + "px"); } }); }
    window.addEventListener("resize", fitGift); fitGift();
    if (window.ResizeObserver) sec.querySelectorAll(".pg:has(.giftStack)").forEach(function (pg) { new ResizeObserver(fitGift).observe(pg); });
    ctl.reset(true);
  }

  // "step" views (TouchTunes): the pages sit on top of each other and scroll / swipe / arrow keys / the tabs step between them.
  // Only the words animate (the next ones rise in); the phone and the tabs stay where they are. The coloured pills bounce in.
  // The tabs are made from each page's label (.ttLabel), so a new page gets its tab by being added to the project.
  function wireSteps(sec, opts) {
    if (sec.id === "view-touchtunes" && !opts) return wireStory(sec);
    var on = function () { return !opts || !opts.enabled || opts.enabled(); }; // the Hyper Pass pages share the TouchTunes view with the deck: they only listen while they are showing
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var d = reduce ? 0 : 0.8; // page transitions run at 0.8x duration (a quicker scroll between sections)
    var pgs = (opts && opts.pgs) || Array.prototype.slice.call(sec.querySelectorAll(".viewBody .pg"));
    var cur = 0, busy = false;
    sec.style.setProperty("--tt-n", pgs.length); // the nav list is this many rows tall; every page's text block is as tall, so the sentence sits level with the middle of the list

    // the plain words of each line get their own span, so they can move while the pills do something else
    pgs.forEach(function (pg) {
      pg.querySelectorAll(".ttLine").forEach(function (line) {
        Array.prototype.slice.call(line.childNodes).forEach(function (n) {
          if (n.nodeType === 3 && n.textContent.trim()) {
            var s = document.createElement("span"); s.className = "ttTxt"; s.textContent = n.textContent;
            line.replaceChild(s, n);
          }
        });
      });
    });
    var parts = function (pg) {
      var txt = Array.prototype.slice.call(pg.querySelectorAll(".ttTxt"));
      var shots = Array.prototype.slice.call(pg.querySelectorAll(".hpShot, .ttPhone, .phCap, .phTitle, .hpTile, .hpHero, .obStage, .ccScreen")); // case-study pictures (and their captions) come and go with their page, like the words
      // a page that isn't a TouchTunes sentence (Nanni): its blocks of text and its pictures are what move
      if (!txt.length) {
        Array.prototype.forEach.call(pg.children, function (c) {
          if (c.classList.contains("ttLabel")) return;
          if (c.classList.contains("pgText")) Array.prototype.forEach.call(c.children, function (k) { if (k.classList.contains("ttTabs") || k.classList.contains("ttRule")) return; txt.push(k); }); // the tab list and its rule stay put
          else txt.push(c);
        });
      }
      if (opts && opts.story && pg.classList.contains("gsPg")) shots = Array.prototype.slice.call(pg.querySelectorAll(":scope > .pgMedia"));
      else if (opts && opts.story && !shots.length) shots = Array.prototype.slice.call(pg.querySelectorAll(":scope > .pgMedia")).filter(function (m) { return txt.indexOf(m) < 0; });
      return { txt: txt.concat(shots), pills: Array.prototype.slice.call(pg.querySelectorAll(".ttPill")) };
    };

    // tabs, in the first page's text column, over the (invisible) labels that keep every page's sentence at the same height
    var labels = pgs.map(function (pg) { var l = pg.querySelector(".ttLabel"); return l ? l.textContent.trim() : ""; });
    // a page can belong to a parent tab (<p class="ttLabel" data-parent="Hyper Pass">): its tab is a sub item, shown under the parent while that group is open
    var parents = pgs.map(function (pg) { var l = pg.querySelector(".ttLabel"); return l ? (l.getAttribute("data-parent") || "") : ""; });
    sec.style.setProperty("--tt-n", parents.filter(function (p) { return !p; }).length);
    var tabs = null, btns = [], heads = [];
    if (!sec.classList.contains("noTabs") && labels.some(Boolean) && pgs[0].querySelector(".pgText")) {
      tabs = document.createElement("div"); tabs.className = "ttTabs"; tabs._grp = opts && opts.group; tabs.setAttribute("role", "tablist");
      var spec = opts && opts.menu;
      if (spec) { // a menu laid out by the caller: pages, plus group headings between them
        tabs.classList.add("ttStoryMenu");
        spec.forEach(function (it) {
          if (it.head) {
            var h = document.createElement("button"); h.type = "button"; h.className = "ttTab ttGroupTab ttGroupHead"; h.textContent = it.head; h._range = it.range; h.setAttribute("data-grp", "TouchTunes Mobile");
            h.addEventListener("click", function () { goTo(it.go || 0); }); heads.push(h); tabs.appendChild(h); return;
          }
          var b = document.createElement("button"); b.type = "button"; b.className = "ttTab" + (it.sub ? " ttStorySub" : "") + (it.group ? " ttGroupTab" : ""); b.textContent = labels[it.page] || "Page " + (it.page + 1);
          b.setAttribute("role", "tab"); b.setAttribute("data-grp", pgs[it.page].getAttribute("data-grp") || ""); b.addEventListener("click", function () { goTo(it.page); });
          btns[it.page] = b; tabs.appendChild(b);
        });
      } else labels.forEach(function (name, i) {
        var b = document.createElement("button"); b.type = "button"; b.className = "ttTab" + (parents[i] ? " ttSubTab" : ""); b.textContent = name || "Page " + (i + 1);
        b.setAttribute("role", "tab"); b.addEventListener("click", function () { goTo(i); });
        btns.push(b); tabs.appendChild(b);
      });
      var col = pgs[0].querySelector(".pgText");
      if (opts && opts.story) { col = document.createElement("div"); col.className = "ttNavWrap"; sec.querySelector(".viewBody").appendChild(col); }
      else if (sec.classList.contains("navSide")) { // the tab list sits on its own at the left of the card, whatever the page
        col = document.createElement("div"); col.className = "ttNavWrap";
        sec.querySelector(".viewBody").appendChild(col);
      }
      col.appendChild(tabs);
      if (window.bindHover) window.bindHover(tabs);   // the cursor bubble on every menu item
      var rule = document.createElement("span"); rule.className = "ttRule"; col.appendChild(rule); // the thin line between the tabs and the sentence
    }
    // the nav column is as wide as its longest label (so a long label never runs into the line beside it), and at least its share of the card
    function sizeNav() {
      var w = 0;
      if (tabs) tabs.classList.add("measuring"); // every sub item counts towards the width, open or not
      btns.concat(heads).forEach(function (b) { w = Math.max(w, b.offsetWidth); });
      if (tabs) tabs.classList.remove("measuring");
      if (w) sec.style.setProperty("--tt-nav-px", Math.ceil(w) + "px");
      if (tabs && opts && opts.menu && btns[0] && btns[0].offsetHeight) { // the sentence sits level with the middle of the menu, however tall it ended up
        var gap = parseFloat(getComputedStyle(tabs).rowGap) || 0, rh = btns[0].offsetHeight;
        sec.style.setProperty("--tt-n", (Math.round(((tabs.offsetHeight + gap) / (rh + gap)) * 100) / 100).toString());
      }
    }
    function markTab(animate) {
      var act = cur; while (act > 0 && pgs[act] && pgs[act].getAttribute("data-notab")) act--; // a continuation page keeps its section's tab lit
      var group = parents[cur] || labels[cur]; // the open group: the current page's parent, or the page itself
      btns.forEach(function (b, i) {
        if (!b) return;
        b.classList.toggle("on", i === act); b.setAttribute("aria-selected", i === act ? "true" : "false");
        if (parents[i]) b.classList.toggle("open", parents[i] === group);
        else b.classList.toggle("inGroup", i !== cur && labels[i] === parents[cur]); // the parent stays lit while one of its sub pages is showing
      });
      heads.forEach(function (h) { h.classList.toggle("inGroup", !!h._range && cur >= h._range[0] && cur <= h._range[1]); });      if (tabs && sec.classList.contains("ttNarrow") && btns[act]) { var bb = btns[act]; tabs.scrollTo({ left: Math.max(0, bb.offsetLeft - (tabs.clientWidth - bb.offsetWidth) / 2), behavior: animate ? "smooth" : "auto" }); }
    }

    // the scroll cue at the bottom centre: a mouse with a wheel that rolls; it goes away on the last page
    var cue = document.createElement("button");
    cue.type = "button"; cue.className = "ttScroll"; cue.setAttribute("aria-label", "Next page");
    cue.innerHTML = '<span class="ttMouse"><span class="ttWheel"></span></span><span class="ttScrollText">Scroll to see more</span>';
    cue.addEventListener("click", function () { go(1); });
    if (!(opts && opts.clickOnly)) sec.appendChild(cue); // click-only views have no "scroll to see more" cue
    var cueState = function () { cue.classList.toggle("gone", cur >= pgs.length - 1); };
    cueState();

    pgs.forEach(function (pg, i) {
      pg.style.pointerEvents = "none"; // the tabs set their own pointer-events
      if (i) { var p = parts(pg); gsap.set(p.txt, { autoAlpha: 0, y: 36 }); gsap.set(p.pills, { scale: 0.8, autoAlpha: 0 }); }
    });
    // pages can set the card's colour (<p class="ttLabel" data-bg="#1c3b8d">): the Hyper Pass pages take on the blue of their case study, and the card eases back to its own colour on the other pages
    var baseBg = sec.style.getPropertyValue("--view-bg");
    sec.classList.toggle("onShot", !!pgs[0].querySelector(".hpShot, .ttPhone")); // page 1 may carry its own pictures
    // a story's background is a gradient per part of the story: black for the intro, purple to black for TouchTunes Mobile, blue to black for Hyper Pass;
    // moving between parts dips through black on the way
    var SG = { "TouchTunes": ["#03070F", "#03070F"], "TouchTunes Mobile": ["#473580", "#070724"], "Hyper Pass": ["#2550C0", "#0A0A16"] }, sgNow = "";
    function storyBg(n, instant) {
      var g = pgs[n].getAttribute("data-grp") || "TouchTunes"; if (g === sgNow) return;
      var to = SG[g] || SG["TouchTunes"], prev = sgNow; sgNow = g; clearTimeout(sec._sgT);
      function apply() { sec.style.setProperty("--sg-top", to[0]); sec.style.setProperty("--sg-bot", to[1]); }
      if (instant || !prev || reduce) { apply(); return; }
      sec.style.setProperty("--sg-top", SG["TouchTunes"][0]); sec.style.setProperty("--sg-bot", SG["TouchTunes"][1]);
      sec._sgT = setTimeout(apply, 340);
    }
    function pageBg(n, instant) {
      if (opts && opts.story) { storyBg(n, instant); return; }
      var e = pgs[n].querySelector("[data-bg]"); sec.style.setProperty("--view-bg", e ? e.getAttribute("data-bg") : baseBg);
    }
    sizeNav(); markTab(false);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { sizeNav(); markTab(false); });
    window.addEventListener("resize", function () { sizeNav(); markTab(false); });
    if (window.ResizeObserver) new ResizeObserver(function () { sizeNav(); }).observe(sec); // a view built while hidden has no label widths until it opens

    // phone / tablet: each part's picture is laid out at a fixed design size and scaled down to the room left over, so the whole picture always fits above its words
    function hiddenIn(e, root) { // hidden by its own opacity / visibility / display, between the element and the picture (the page itself fading does not count)
      for (var n = e; n && n !== root; n = n.parentNode) { var c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || parseFloat(c.opacity) < 0.05) return true; }
      return false;
    }
    function fitStory(only) {
      if (!(opts && opts.story)) return;
      var narrow = sec.clientWidth > 0 && sec.clientWidth <= 1000; sec.classList.toggle("ttNarrow", narrow);
      pgs.forEach(function (pg) {
        if (only && pg !== only) return;
        var ms = [].slice.call(pg.querySelectorAll(":scope > .pgMedia")), t = pg.querySelector(":scope > .pgText"); if (!ms.length) return;
        if (!narrow) { ms.forEach(function (m) { ["--fit", "--fx", "--fy", "--dw", "--dh", "margin"].forEach(function (k) { m.style.removeProperty(k); }); }); return; }
        var cs = getComputedStyle(pg), padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
        var availW = pg.clientWidth - padX, info = [], boxes = [];
        ms.forEach(function (m) { m.style.removeProperty("margin"); m.style.setProperty("--fit", 1); m.style.setProperty("--fx", "0px"); m.style.setProperty("--fy", "0px"); m.style.setProperty("--dw", "1000px"); m.style.setProperty("--dh", "560px"); });
        ms.forEach(function (m) {
          var r = m.getBoundingClientRect(), L = 1e9, T = 1e9, R = -1e9, B = -1e9, ex = r.width * 0.25, ey = r.height * 0.25, any = false;
          m.querySelectorAll("*:not(svg *)").forEach(function (e) {
            if (hiddenIn(e, m)) return;
            var cs2 = getComputedStyle(e), boxy = (cs2.backgroundImage !== "none") || (cs2.backgroundColor !== "rgba(0, 0, 0, 0)" && cs2.backgroundColor !== "transparent") || parseFloat(cs2.borderTopWidth) > 0;
            if (e.children.length && !boxy && !/^(IMG|VIDEO|CANVAS)$/.test(e.tagName) && !(e.childNodes.length && [].some.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }))) return; // only the things you can see, not the empty boxes around them
            var bb = e.getBoundingClientRect(); if (bb.width < 2 || bb.height < 2) return;
            var cx = (bb.left + bb.right) / 2, cy = (bb.top + bb.bottom) / 2; if (cx < r.left - ex || cx > r.right + ex || cy < r.top - ey || cy > r.bottom + ey) return; // parked off to the side for another state
            any = true; L = Math.min(L, bb.left); T = Math.min(T, bb.top); R = Math.max(R, bb.right); B = Math.max(B, bb.bottom);
          });
          boxes.push(any ? { m: m, r: r, L: L, T: T, R: R, B: B, bw: R - L, bh: B - T } : { m: m, r: r, empty: true });
        });
        var full = boxes.filter(function (x) { return !x.empty; }), sumH = full.reduce(function (a, x) { return a + x.bh; }, 0);
        var availH = pg.clientHeight - padY - (t ? t.offsetHeight : 0) - 18 * (full.length + 1) - 24;
        boxes.forEach(function (x) {
          var m = x.m, k;
          if (x.empty) { k = 0.02; m.style.setProperty("--fit", k); m.style.setProperty("margin", ((k - 1) * 280).toFixed(1) + "px " + ((k - 1) * 500).toFixed(1) + "px", "important"); return; }
          k = Math.max(0.12, Math.min(availW / x.bw, availH / sumH, 2));
          m.style.setProperty("margin", ((k - 1) * 280).toFixed(1) + "px " + ((k - 1) * 500).toFixed(1) + "px", "important");
          m.style.setProperty("--fit", k.toFixed(4)); info.push([x.bw, x.bh, k].map(function (v) { return Math.round(v * 100) / 100; }).join("x"));
          m.style.setProperty("--fx", (((x.r.left + x.r.right) / 2 - (x.L + x.R) / 2) * k).toFixed(1) + "px"); m.style.setProperty("--fy", (((x.r.top + x.r.bottom) / 2 - (x.T + x.B) / 2) * k).toFixed(1) + "px");
        });
        pg.setAttribute("data-fit", info.join(" | ") + " avail " + Math.round(availW) + "x" + Math.round(availH));
      });
    }
    sec._fitStory = fitStory;
    fitStory(); setTimeout(function () { fitStory(); }, 400); setTimeout(function () { fitStory(); }, 1500);
    setInterval(function () { if (sec.classList.contains("ttNarrow") && sec.getClientRects().length) fitStory(); }, 900); // pictures change as they play (toggles, lotties, steps), so the page on show is re-fitted about once a second
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitStory(); });
    window.addEventListener("resize", function () { fitStory(); });
    if (window.ResizeObserver) new ResizeObserver(function () { fitStory(); }).observe(sec);
    function goTo(n) {
      if ((busy && !(opts && opts.story)) || n === cur || n < 0 || n >= pgs.length) return;
      busy = true;
      var dir = n > cur ? 1 : -1, out = parts(pgs[cur]), inn = parts(pgs[n]);
      if (opts && opts.story) pgs.forEach(function (q) { var pp = parts(q); gsap.killTweensOf(pp.txt); gsap.killTweensOf(pp.pills); }); // a quick second step must not fight the first one's tweens
      gsap.to(out.txt, { autoAlpha: 0, y: -36 * dir, duration: 0.35 * d, ease: "power2.in", stagger: 0.04 * d });
      gsap.to(out.pills, { scale: 0.8, autoAlpha: 0, duration: 0.25 * d, ease: "power2.in", stagger: 0.03 * d });
      gsap.fromTo(inn.txt, { autoAlpha: 0, y: 36 * dir }, { autoAlpha: 1, y: 0, duration: 0.6 * d, ease: "power3.out", stagger: 0.07 * d, delay: 0.3 * d });
      // the pills bounce in, one after the other, once their words are arriving
      gsap.fromTo(inn.pills, { scale: 0.8, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5 * d, ease: "back.out(0.6)", stagger: 0.12 * d, delay: 0.5 * d,
        onComplete: function () { busy = false; } });
      var leaving = pgs[cur]; cur = n;
      if (opts && opts.story) pgs.forEach(function (q, qi) { q.querySelectorAll(".evoHero").forEach(function (h) { var t = h._tl2; if (!t) return; if (qi === n) t.restart(); else t.pause(0); }); }); // the icon sketch begins from the start every time its page is reached
      // the page being left keeps its second state (the cards, the Places screen) until it has faded out, so the first state never flashes before the next section
      pgs.forEach(function (q) { q.scrollTop = 0; if (q === leaving && !reduce) return; q.classList.remove("onbPlaces"); q.classList.remove("profCards"); });
      if (leaving && !reduce) setTimeout(function () { if (pgs[cur] !== leaving) { leaving.classList.remove("onbPlaces"); leaving.classList.remove("profCards"); } }, 900);
      sec.classList.toggle("onShot", !!pgs[n].querySelector(".hpShot, .ttPhone"));
      pageBg(n); // the blank phone steps aside on pages that have their own picture
      markTab(true); setTimeout(function () { fitStory(); }, 60);
      cueState();
    }
    var go = function (delta) { goTo(cur + delta); };
    // back to the first page; with animate, its words, pictures and pills come in one after another
    function reset(animate) {
      cur = 0; busy = false; cueState();
      pgs.forEach(function (pg, i) {
        var p = parts(pg);
        gsap.killTweensOf(p.txt); gsap.killTweensOf(p.pills);
        gsap.set(p.txt, { autoAlpha: i ? 0 : 1, y: i ? 36 : 0 });
        gsap.set(p.pills, { scale: i ? 0.8 : 1, autoAlpha: i ? 0 : 1 });
      });
      sec.classList.toggle("onShot", !!pgs[0].querySelector(".hpShot, .ttPhone"));
      pageBg(0, true); sizeNav(); markTab(false);
      if (animate && !reduce) {
        var p0 = parts(pgs[0]);
        gsap.fromTo(p0.txt, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.56, ease: "power3.out", stagger: 0.072, delay: 0.2 });
        gsap.fromTo(p0.pills, { scale: 0.8, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(0.6)", stagger: 0.096, delay: 0.44 });
      }
    }

    var gone = function () { return sec.hidden || sec.style.visibility === "hidden"; };
    // a story moves one beat at a time: the Previous / Evolution switch, then a page's own sections one screen at a time, then on to the next page
    function storyStep(dir) {
      var pg = pgs[cur], sw = pg && pg.querySelector(".obToggle");
      if (pg && pg.querySelector(".prRow") && pg.querySelector(".cardCar")) { // Profile Enrichment: the phones, then the cards in their place (a cross-fade)
        var onC = pg.classList.contains("profCards");
        if (dir > 0 && !onC) { pg.classList.add("profCards"); return true; }
        if (dir < 0 && onC) { pg.classList.remove("profCards"); return true; }
        return false;
      }
      if (sw && pg.querySelector(".obLocPhone")) { // Onboarding: the switch, then the Places screen in place of the phone (a cross-fade, not a scroll)
        var onB = sw.getAttribute("aria-checked") === "true";
        if (pg.classList.contains("onbPlaces")) { if (dir < 0) { pg.classList.remove("onbPlaces"); return true; } return false; }
        if (dir > 0) { if (!onB) sw.click(); else pg.classList.add("onbPlaces"); return true; }
        if (dir < 0 && onB) { sw.click(); return true; }
        return false;
      }
      if (sw) {
        var onNow = sw.getAttribute("aria-checked") === "true";
        if ((dir > 0 && !onNow) || (dir < 0 && onNow && pg.scrollTop <= 1)) { sw.click(); return true; }
      }
      if (pg && pg.scrollHeight > pg.clientHeight + 2 && getComputedStyle(pg).overflowY !== "visible") {
        var mx = pg.scrollHeight - pg.clientHeight, step = pg.clientHeight, t = pg.scrollTop;
        if (dir > 0 && t < mx - 2) { pg.scrollTo({ top: Math.min(mx, (Math.floor((t + 2) / step) + 1) * step), behavior: reduce ? "auto" : "smooth" }); return true; }
        if (dir < 0 && t > 2) { pg.scrollTo({ top: Math.max(0, (Math.ceil((t - 2) / step) - 1) * step), behavior: reduce ? "auto" : "smooth" }); return true; }
      }
      return false;
    }
    function storyMove(dir) {
      if (Date.now() - (sec._storyAt || 0) < 950) return; // a trackpad's inertia must not skip a beat
      sec._storyAt = Date.now();
      if (!storyStep(dir)) go(dir);
    }
    sec.addEventListener("wheel", function (e) {
      if (!on()) return;
      if (opts && opts.story) { e.preventDefault(); if (Math.abs(e.deltaY) >= 12) storyMove(e.deltaY > 0 ? 1 : -1); return; }
      var pg = pgs[cur]; // a page taller than the card scrolls inside itself first, and only steps to the next page once it is at the end
      var sw = opts && (opts.clickOnly || opts.story) && pg && pg.querySelector(".obToggle"); // the Previous / Evolution switch answers to the wheel too
      if (sw) {
        var on2 = sw.getAttribute("aria-checked") === "true";
        if (!on2) { e.preventDefault(); if (e.deltaY >= 12 && Date.now() - (sw._wheelAt || 0) > 1500) { sw._wheelAt = Date.now(); sw.click(); } return; }
        if (e.deltaY <= -12 && pg.scrollTop <= 1) { e.preventDefault(); if (Date.now() - (sw._wheelAt || 0) > 1500) { sw._wheelAt = Date.now(); sw.click(); } return; }
      }
      if (pg && pg.scrollHeight > pg.clientHeight + 2 && getComputedStyle(pg).overflowY !== "visible") {
        var mx = pg.scrollHeight - pg.clientHeight;
        if ((e.deltaY > 0 && pg.scrollTop < mx - 1) || (e.deltaY < 0 && pg.scrollTop > 0)) { e.preventDefault(); pg.scrollTop = Math.max(0, Math.min(mx, pg.scrollTop + e.deltaY)); return; }
      }
      e.preventDefault();
      if (opts && opts.clickOnly) return; // sections change only from the menu links
      if (Math.abs(e.deltaY) < 12) return;
      if (opts && opts.story) { if (Date.now() - (sec._storyAt || 0) < 950) return; sec._storyAt = Date.now(); } // a trackpad's inertia must not skip sections
      go(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    var y0 = null;
    sec.addEventListener("touchstart", function (e) { y0 = e.touches[0] ? e.touches[0].clientY : null; }, { passive: true });
    sec.addEventListener("touchend", function (e) {
      if (y0 === null || !e.changedTouches[0] || !on()) return;
      var dy = e.changedTouches[0].clientY - y0; y0 = null;
      if (Math.abs(dy) > 50 && !(opts && opts.clickOnly)) { if (opts && opts.story) storyMove(dy < 0 ? 1 : -1); else go(dy < 0 ? 1 : -1); }
      else if (Math.abs(dy) > 50 && opts && opts.clickOnly) { var pg2 = pgs[cur], sw2 = pg2 && pg2.querySelector(".obToggle"); if (sw2) { var o2 = sw2.getAttribute("aria-checked") === "true"; if ((dy < 0 && !o2) || (dy > 0 && o2 && pg2.scrollTop <= 1)) sw2.click(); } }
    }, { passive: true });
    document.addEventListener("keydown", function (e) {
      if (gone() || !on() || (opts && opts.clickOnly)) return;
      var kd = (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") ? 1 : (e.key === "ArrowUp" || e.key === "PageUp") ? -1 : 0;
      if (!kd) return;
      if (opts && opts.story) { e.preventDefault(); storyMove(kd); } else go(kd);
    });
    return { reset: reset, go: go };
  }

  // put the decrypted pages into the view
  function showPages(sec, pages) {
        var body = sec.querySelector(".viewBody");
      body.innerHTML = pages.map(function (page, i) {
        return '<div class="pg ' + page.layout + (i === 0 ? " is-on" : "") + '">' + page.html + "</div>";
      }).join("");
      var many = pages.length > 1;
      sec.querySelectorAll(".viewNav").forEach(function (b) { b.hidden = !many; });
      var prev = sec.querySelector(".viewNav.prev");
      if (prev) prev.disabled = true;
      var next = sec.querySelector(".viewNav.next");
      if (next) next.disabled = !many;
      var dots = sec.querySelector(".viewDots");
      if (dots) {
        dots.hidden = !many;
        dots.innerHTML = pages.map(function (_, i) {
          return '<button type="button" class="viewDot" data-page="' + i + '" aria-label="Page ' + (i + 1) + " of " + pages.length + '"' + (i === 0 ? ' aria-current="true"' : "") + "></button>";
        }).join("");
      }
      sec._page = 0;
    if (sec.classList.contains("stepView") && pages.length > 1 && !sec._stepWired) { sec._stepWired = true; wireSteps(sec); }
  }

  // TEMPORARY (localhost only): the plain pages from private/<slug>/pages.json, so changes show without re-encrypting
  var isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  function loadPlain(slug) {
    return fetch("private/" + slug + "/pages.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (pages) {
      pages.forEach(function (p) { p.html = p.html.split("private:").join("private/" + slug + "/media/"); });
      return pages;
    });
  }

  function wireLock(slug, sec) {
    var form = sec.querySelector(".lockForm");
    var input = sec.querySelector(".lockInput");
    var msg = sec.querySelector(".lockMsg");
    var btn = sec.querySelector(".lockBtn");
    // Unlock stays disabled until at least one character has been typed
    input.addEventListener("input", function () {
      form.classList.remove("has-error");
      msg.textContent = "";
      btn.disabled = !input.value;
    });
    // TEMPORARY test button: only on localhost, skips the password by reading the plain pages in private/<slug>/ (git-ignored). Delete when done.
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
      var dev = document.createElement("button");
      dev.type = "button"; dev.className = "lockDev"; dev.textContent = "Skip (dev)";
      form.appendChild(dev);
      dev.addEventListener("click", function () {
        loadPlain(slug).then(function (pages) { showPages(sec, pages); }).catch(function () { msg.textContent = "No private/" + slug + "/pages.json found."; });
      });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!input.value) return;
      msg.textContent = "";
      form.classList.remove("has-error");
      decryptBundle(slug, input.value).then(function (pages) {
        // on localhost the right password opens the plain, unencrypted pages if they exist (so edits show before re-encrypting)
        return isLocal ? loadPlain(slug).catch(function () { return pages; }) : pages;
      }).then(function (pages) {
        showPages(sec, pages);
      }).catch(function (err) {
        msg.textContent = err && err.message === "missing" ? "Nothing has been added here yet." : "That password didn\u2019t work.";
        form.classList.remove("has-error");
        void form.offsetWidth; // restart the shake if it was already showing
        form.classList.add("has-error");
        input.select();
      });
    });
  }

  Object.keys(P).forEach(function (slug) {
    var proj = P[slug];
    var id = "view-" + slug;
    var locked = !!proj.locked; // the pages are encrypted (tools/lock.mjs) and open with a password
    // "legacy": the project keeps its original page (plunk.html, spotifyDreams.html) and shows it, unchanged, inside the card
    var pages = proj.legacy ? [{ layout: "legacy", html: '<iframe class="legacyFrame" data-src="' + proj.legacy + '" title="' + proj.title.replace(/"/g, "") + '"></iframe>' }] : proj.pages;
    var many = locked || pages.length > 1;

    var sec = document.createElement("section");
    sec.className = "view";
    sec.id = id;
    sec.setAttribute("role", "dialog");
    sec.setAttribute("aria-modal", "true");
    sec.setAttribute("aria-labelledby", id + "-title");
    sec.hidden = true;

    var html = '<div class="viewHead' + (proj.wordmark ? " stacked" : "") + (proj.keepLogo ? " keepLogo" : "") + '">';
    // an underline under the logo (Habbot) goes in a small column
    if (proj.headHtml) html += proj.headHtml;
    else if (proj.icon) html += '<span class="viewStack"><img class="viewLogo" src="' + proj.logo + '" alt=""><img class="viewIcon" src="' + proj.icon + '" alt=""></span>';
    else if (proj.logo) html += '<img class="viewLogo" src="' + proj.logo + '" alt="">';
    // a wordmark replaces the written title (which stays for screen readers) and sits under the icon
    if (proj.wordmark) html += '<img class="viewWordmark" src="' + proj.wordmark + '" alt="">';
    html += '<h2 id="' + id + '-title" class="viewTitle' + (proj.logoOnly || proj.wordmark ? " sr-only" : "") + '"></h2></div>';
    html += '<button type="button" class="viewClose" aria-label="Close"' + (proj.bgImage ? ' data-bubble="rgba(255,255,255,0.3)"' : "") + '>&times;</button>';
    html += '<div class="viewBody">';
    if (locked) html += lockPage(proj);
    else pages.forEach(function (page, i) {
      html += '<div class="pg ' + page.layout + (i === 0 ? " is-on" : "") + '">' + page.html + "</div>";
    });
    html += "</div>";
    if (proj.download) { html += '<button type="button" class="lockBtn viewDownload">Download the app</button>'; }
    if (many) {
      if (!proj.noNav) html += '<button type="button" class="viewNav prev" aria-label="Previous page" disabled' + (locked ? " hidden" : "") + ">" + CHEVRON("prev") + "</button>";
      if (!proj.noNav) html += '<button type="button" class="viewNav next" aria-label="Next page"' + (locked ? " hidden" : "") + ">" + CHEVRON("next") + "</button>";
      html += '<div class="viewDots"' + (locked ? " hidden" : "") + ">";
      (locked ? [] : pages).forEach(function (_, i) {
        html += '<button type="button" class="viewDot" data-page="' + i + '" aria-label="Page ' + (i + 1) + " of " + pages.length + '"' + (i === 0 ? ' aria-current="true"' : "") + "></button>";
      });
      html += "</div>";
    }
    sec.innerHTML = html;
    if (proj.download) sec.classList.add("hasDownload");
    sec.querySelector(".viewTitle").textContent = proj.title;
    if (proj.stepNav === "side") sec.classList.add("navSide");
    if (proj.stepNav === "none") sec.classList.add("noTabs");
    if (proj.stepText) sec.classList.add("stepView"); // pages step on scroll instead of scrolling as one long page
    if (!proj.noNav) sec.classList.add("scrollView"); // every project but Habbot: all the pages in one vertical scroll
    if (proj.noNav) sec.classList.add("vertical"); // pages move up and down (scroll or the chevron under the first page's button)
    if (proj.legacy) sec.classList.add("legacyView");
    if (proj.dark) sec.classList.add("dark");
    if (proj.accent) sec.style.setProperty("--accent", proj.accent);
    // the project's colour is the page behind the card; the card itself is a lighter tint of it
    if (proj.bg) {
      var rgb = proj.bg.replace("#", "").match(/../g).map(function (h) { return parseInt(h, 16); });
      var lifted = "#" + rgb.map(function (v) { return ("0" + Math.round(v + (255 - v) * 0.55).toString(16)).slice(-2); }).join("");
      sec.style.setProperty("--view-bg", lifted);
      sec.style.setProperty("--page-bg", proj.bg);
    } else sec.style.setProperty("--page-bg", "#E4E4E4");
    if (proj.cardBg) sec.style.setProperty("--view-bg", proj.cardBg); // an exact card colour (TouchTunes' near-black), instead of the lifted tint
    // url() inside a custom property resolves against the stylesheet, so it gets the full address
    if (proj.bgImage) { sec.style.setProperty("--view-img", 'url("' + new URL(proj.bgImage, document.baseURI).href + '")'); sec.classList.add("hasBgImage"); }
    if (proj.bgImageBlur) sec.style.setProperty("--view-img-blur", 'url("' + new URL(proj.bgImageBlur, document.baseURI).href + '")');
    document.body.appendChild(sec);
    if (locked) wireLock(slug, sec);
    // the hand-built navigation menu animation (Nanni) mounts into its box
    if (window.NanniNav) sec.querySelectorAll(".nnMount").forEach(function (m) { window.NanniNav.mount(m); });
    if (window.NanniOrb) sec.querySelectorAll(".nnOrbMount").forEach(function (m) { window.NanniOrb.mount(m); });
    if (window.NanniTranslate) sec.querySelectorAll(".ntMount").forEach(function (m) { window.NanniTranslate.mount(m); });
    // the original page inside its frame. It loads the first time the card opens (not at page load). Its own header, footer and cursor are
    // hidden (the card has its own close button) and it shows as soon as its content is parsed, without waiting for every picture and script
    sec.querySelectorAll(".legacyFrame").forEach(function (f) {
      var started = false, shown = false;
      // Hides the page's own header / footer / cursor and hands its mouse movement up to this page. A frame can get a NEW
      // document after the first one (it loads again), and the new one has no handler, so this runs for every document the
      // frame shows, not just the first: otherwise the follow-the-mouse bubble stops whenever the page loaded twice.
      function bindDoc(d) {
        if (!d || !d.head || d.URL === "about:blank" || f._boundDoc === d) return;
        f._boundDoc = d;
        if (!d.getElementById("legacyHide")) {
          var st = d.createElement("style");
          st.id = "legacyHide";
          st.textContent = ".headerBox, .mobileMenuScreen, .mobileMenuButton, #mouse-circle, .footerBox { display: none !important; } body { cursor: auto !important; }" +
            (proj.legacyBg ? " html, body { background-color: " + proj.legacyBg + " !important; }" : ""); // a framed page that takes its project's own colour
          d.head.appendChild(st);
        }
        if (proj.legacyBg) f.style.background = proj.legacyBg;
        // the mouse dot lives in this page, and a frame swallows the pointer, so the frame hands its movement up
        d.addEventListener("mousemove", function (e) {
          var r = f.getBoundingClientRect();
          window.dispatchEvent(new MouseEvent("mousemove", { clientX: e.clientX + r.left, clientY: e.clientY + r.top }));
        }, { passive: true });
      }
      function show() {
        var d; try { d = f.contentDocument; } catch (e) { d = null; }
        if (d && d.URL !== "about:blank") bindDoc(d);
        // opening the project again loads the page again (the card empties and refills its frame): treat the new document as new
        if (shown && d && f._shownFor && f._shownFor !== d && d.URL !== "about:blank") { shown = false; f._fit = false; }
        if (shown) return;
        if (d && d.URL === "about:blank") return; // the frame's empty starting page, before the real one arrives
        if (d && d.body && d.readyState !== "loading") {
          shown = true; f._shownFor = d; f.classList.add("ready");
          // text floor: nothing in the framed page is smaller than 14pt (18.67px)
          try {
            var MINPX = 14 * 4 / 3, fix = function () {
              Array.prototype.forEach.call(d.body.querySelectorAll("*"), function (el) {
                if (el.closest("svg, canvas, video, .headerBox, .footerBox")) return;
                var own = false; for (var c = el.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3 && c.nodeValue.trim()) { own = true; break; } }
                if (own && parseFloat(f.contentWindow.getComputedStyle(el).fontSize) < MINPX - 0.01) el.style.setProperty("font-size", MINPX + "px", "important");
              });
            };
            fix(); f.contentWindow.addEventListener("load", fix); f.contentWindow.addEventListener("resize", function () { setTimeout(fix, 50); });
          } catch (e) {}
        }
        // phones: iOS won't scroll a page inside a frame reliably, so the frame grows to the page's full height and the card scrolls instead
        if (shown && !f._fit && window.matchMedia("(max-width: 900px)").matches && d.body) {
          f._fit = true;
          var fit = function () {
            try {
              var b = d.body, r = b.getBoundingClientRect();
              f.style.height = Math.ceil(r.height + Math.max(0, r.top) + 2) + "px";
            } catch (e) {}
          };
          fit();
          if (window.ResizeObserver) new ResizeObserver(fit).observe(d.body);
          f.contentWindow.addEventListener("load", fit);
          window.addEventListener("resize", fit);
        }
      }
      function start() {
        if (started) return;
        started = true;
        f.addEventListener("load", show); // also re-binds when the frame loads a second document
        f.src = f.getAttribute("data-src");
        var n = 0, iv = setInterval(function () { show(); if (shown || ++n > 150) clearInterval(iv); }, 100);
        setTimeout(function () { f.classList.add("ready"); }, 4000); // never leave it blank
      }
      if (!sec.hidden) start();
      new MutationObserver(function () { if (!sec.hidden) start(); }).observe(sec, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
    });
    // an open (not locked) step view is wired straight away, on screens wide enough for it; narrower ones keep the one long scrolling page
    if (!locked && proj.stepText && pages.length > 1 && window.matchMedia("(min-width: 901px)").matches && window.gsap) { sec._stepWired = true; wireSteps(sec); }
  });
})();

