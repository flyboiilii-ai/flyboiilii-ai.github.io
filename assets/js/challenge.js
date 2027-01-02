/* The $50,000 challenge: a shelf of Day 1 and the newest three websites, and the full list under it.
   A day shows from 6 PM Cairo time on its own date (CHALLENGE_NEXT in challenge-data.js), so new ones arrive by themselves.
   One site is open at a time; its page scrolls inside the window as you move, drag or use the slider.
   Reads window.CHALLENGE (challenge-data.js). Loads before site.js, so the page's scroll positions are measured with it. */
(function () {
  "use strict";
  var d = document, shelf = d.querySelector("[data-shelf]"), all = d.getElementById("challenge-all"), data = window.CHALLENGE;
  if (!shelf || !data || !data.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var small = window.matchMedia("(max-width: 860px)"), tiny = window.matchMedia("(max-width: 560px)");
  /* phones show the phone version, tablets the desktop one, computers both */
  function shown(kind) { return tiny.matches ? kind === "phone" : small.matches ? kind === "desktop" : true; }
  var DIR = "assets/img/challenge/day-";
  function el(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  /* ---------- the last day that is out, in Cairo time whatever the visitor's clock says ---------- */
  function lastDay() {
    var n = window.CHALLENGE_NEXT; if (!n) return Infinity;
    var p = {};
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric" })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    } catch (e) { var c = new Date(Date.now() + 72e5); p = { year: c.getUTCFullYear(), month: c.getUTCMonth() + 1, day: c.getUTCDate(), hour: c.getUTCHours() }; }
    var at = n.date.split("-"), gone = Math.round((Date.UTC(p.year, p.month - 1, p.day) - Date.UTC(at[0], at[1] - 1, at[2])) / 864e5);
    if (p.hour < n.hour) gone--;
    return n.day - 1 + Math.max(0, gone + 1);
  }

  /* ---------- build the shelf: Day 1 always first, then the newest three ---------- */
  var last = lastDay();
  var list = data.filter(function (s) { return s.day <= last; }).sort(function (a, b) { return a.day - b.day; });
  if (!list.length) return;
  var sites = list.slice(0, 1).concat(list.slice(1).slice(-3).reverse()).map(function (s, i) {
    var art = el("article", "site"); art.style.setProperty("--c", s.color); art.style.setProperty("--i", s.ink); art.style.setProperty("--n", i);
    var tab = el("button", "site-tab"); tab.type = "button"; tab.setAttribute("aria-controls", "site-" + s.day);
    tab.setAttribute("aria-label", "Day " + s.day + ", " + s.name + ", " + s.city);
    tab.appendChild(el("span", "site-spine", s.name));
    var num = el("span", "site-num", s.day); num.setAttribute("aria-hidden", "true");
    var body = el("div", "site-body"); body.id = "site-" + s.day;
    var info = el("div", "site-info");
    var line = el("p", "mono", "Day " + s.day), tag = i === 0 ? "Where it started" : i === 1 ? "The newest" : "";
    line.appendChild(el("span", tag ? "site-city" : "", " · " + s.city));
    if (tag) line.appendChild(el("span", "site-tag", tag));
    info.appendChild(line);
    info.appendChild(el("h3", "", s.name));
    var go = el("a", "btn small", "Open the site "); go.href = s.url; go.target = "_blank"; go.rel = "noopener";
    go.appendChild(el("span", "sr", "of " + s.name + ", in a new tab ")); var arr = el("span", "arr", "↗"); arr.setAttribute("aria-hidden", "true"); go.appendChild(arr);
    info.appendChild(go);
    var views = el("div", "site-views");
    var wins = ["desktop", "phone"].map(function (k) {
      var w = el("div", "win win-" + k), img = el("img"); img.alt = k === "desktop" ? "The " + s.name + " website on a computer" : "The same website on a phone"; img.decoding = "async"; img.draggable = false;
      w.appendChild(img); views.appendChild(w); return { box: w, img: img, kind: k };
    });
    var range = el("input", "site-range"); range.type = "range"; range.min = 0; range.max = 100; range.value = 0; range.setAttribute("aria-label", "Scroll the " + s.name + " website");
    body.appendChild(info); body.appendChild(views); body.appendChild(range);
    art.appendChild(num); art.appendChild(tab); art.appendChild(body); shelf.appendChild(art);
    return { s: s, art: art, tab: tab, body: body, views: views, wins: wins, range: range, pos: 0, to: 0, loaded: {} };
  });
  shelf.style.setProperty("--count", sites.length);

  /* ---------- pictures load only for the open site ---------- */
  function load(o) {
    o.wins.forEach(function (w) {
      if (o.loaded[w.kind] || !shown(w.kind)) return;
      o.loaded[w.kind] = true;
      var src = DIR + o.s.day + "-" + w.kind;
      w.img.onload = function () { w.box.classList.add("in"); paint(o); };
      w.img.onerror = function () { w.img.onerror = null; w.img.src = src + ".webp"; };
      w.img.src = src + ".avif";
    });
  }

  /* ---------- scrolling inside the open site ---------- */
  var open = null, raf = 0, glide = null, visible = false;
  function paint(o) {
    o.wins.forEach(function (w) {
      var room = w.img.offsetHeight - w.box.clientHeight;
      if (room > 0) w.img.style.transform = "translate3d(0," + (-room * o.pos).toFixed(1) + "px,0)";
    });
    o.range.style.setProperty("--p", o.pos.toFixed(3));
    if (d.activeElement !== o.range) o.range.value = Math.round(o.pos * 100);
  }
  function frame(now) {
    raf = 0; if (!open) return;
    if (glide) {
      var k = (now - glide) / 5200;
      if (k >= 1) { glide = null; open.to = 0; } else if (k > 0) open.to = 0.5 - 0.5 * Math.cos(Math.PI * 2 * k);
    }
    open.pos += (open.to - open.pos) * (reduce ? 1 : 0.11);
    if (Math.abs(open.to - open.pos) < 0.0006) open.pos = open.to;
    paint(open);
    if (visible && (glide || open.pos !== open.to)) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function seek(v) { glide = null; open.to = clamp(v); kick(); }

  function show(o, play) {
    if (o === open) return;
    sites.forEach(function (x) {
      var on = x === o; x.art.classList.toggle("open", on); x.tab.setAttribute("aria-expanded", on ? "true" : "false");
      if (on) x.body.removeAttribute("inert"); else x.body.setAttribute("inert", "");
    });
    open = o; o.pos = o.to = 0; if (visible) load(o); paint(o);
    glide = play && !reduce ? performance.now() + 900 : null; kick();
  }

  sites.forEach(function (o, i) {
    var t;
    o.tab.addEventListener("click", function () { clearTimeout(t); show(o, true); });
    if (hover) {
      o.art.addEventListener("pointerenter", function () { load(o); t = setTimeout(function () { show(o, false); }, 110); });
      o.art.addEventListener("pointerleave", function () { clearTimeout(t); });
      o.views.addEventListener("pointermove", function (e) {
        if (o !== open || e.pointerType === "touch") return;
        var r = o.views.getBoundingClientRect(); seek(((e.clientY - r.top) / r.height - 0.12) / 0.76);
      });
    }
    o.tab.addEventListener("keydown", function (e) {
      var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return;
      e.preventDefault(); var n = sites[(i + step + sites.length) % sites.length]; n.tab.focus(); show(n, false);
    });
    o.range.addEventListener("input", function () { seek(o.range.value / 100); });
    /* touch: drag sideways to scroll the site; up and down still scrolls the page */
    var x0 = null, p0 = 0;
    o.views.addEventListener("pointerdown", function (e) { if (e.pointerType === "touch" && o === open) { x0 = e.clientX; p0 = o.to; } });
    o.views.addEventListener("pointermove", function (e) { if (x0 !== null) seek(p0 - (e.clientX - x0) / (o.views.clientWidth * 0.9)); });
    ["pointerup", "pointercancel"].forEach(function (n) { o.views.addEventListener(n, function () { x0 = null; }); });
  });

  function measure() {
    var gap = parseFloat(getComputedStyle(shelf).columnGap) || 0, spine = parseFloat(getComputedStyle(shelf).getPropertyValue("--spine")) || 92;
    shelf.style.setProperty("--openw", (small.matches ? shelf.clientWidth : shelf.clientWidth - (sites.length - 1) * (spine + gap)) + "px");
    if (open) { if (visible) load(open); paint(open); }
  }
  measure();
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(shelf); else window.addEventListener("resize", measure);
  show(sites[0], false);
  shelf.classList.add("ready");

  if ("IntersectionObserver" in window) {
    /* fetch a little before it comes into view, play once it is in view */
    new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible) { load(open); kick(); } }, { rootMargin: "300px 0px" }).observe(shelf);
    var io = new IntersectionObserver(function (es) {
      /* the last entry is the newest: a link straight to the section queues "not yet" and "in view" together */
      var e = es[es.length - 1];
      if (!e.isIntersecting) return; shelf.classList.add("seen");
      if (e.intersectionRatio < 0.4) return;
      io.disconnect(); if (!reduce && !open.to) { glide = performance.now() + 1100; kick(); }
    }, { threshold: [0.05, 0.4] }); io.observe(shelf);
  } else { visible = true; load(open); shelf.classList.add("seen"); }

  /* ---------- every website so far, by kind of business ---------- */
  var more = d.querySelector("[data-more]"), into = all && all.querySelector("[data-all]");
  if (!more || !into) return;
  var fields = [];
  list.slice().reverse().forEach(function (s) { if (fields.indexOf(s.field) < 0) fields.push(s.field); });
  fields.forEach(function (f) {
    var rows = list.filter(function (s) { return s.field === f; }).reverse();
    var g = el("div", "all-group"), h = el("h4", "mono", f + " "); h.appendChild(el("b", "", rows.length)); g.appendChild(h);
    var ul = el("ul", "all-list");
    rows.forEach(function (s) {
      var li = el("li"), a = el("a", "all-row"); a.href = s.url; a.target = "_blank"; a.rel = "noopener"; a.style.setProperty("--c", s.color); a.style.setProperty("--i", s.ink);
      a.appendChild(el("span", "all-day mono", "Day " + s.day));
      var im = el("img"); im.loading = "lazy"; im.alt = ""; im.width = 320; im.height = 200; im.src = DIR + s.day + "-thumb.avif"; a.appendChild(im);
      a.appendChild(el("span", "all-name", s.name)); a.appendChild(el("span", "all-city", s.city));
      var ar = el("span", "all-go", "↗"); ar.setAttribute("aria-hidden", "true"); a.appendChild(ar);
      li.appendChild(a); ul.appendChild(li);
    });
    g.appendChild(ul); into.appendChild(g);
  });
  function toggle(on) {
    all.hidden = !on; more.setAttribute("aria-expanded", on ? "true" : "false"); more.firstChild.textContent = on ? "Show less " : "View more ";
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  /* "#challenge-all" opens the list wherever the link comes from, before the page scrolls to it */
  window.__openHash = function (h) { if (h === "#challenge-all" && all.hidden) toggle(true); };
  more.addEventListener("click", function () {
    var on = all.hidden; toggle(on);
    var to = on ? all : d.getElementById("challenge");
    if (window.__lenis) window.__lenis.scrollTo(to, { offset: on ? -96 : 0, duration: 1.2 }); else to.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    if (history.replaceState) history.replaceState(null, "", on ? "#challenge-all" : "#challenge");
  });
  more.hidden = false;
})();
