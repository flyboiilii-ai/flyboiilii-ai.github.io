/* =====================================================================
   The CRMs section: a small booking calendar you can play with.
   Drag the new booking (or use the arrow keys). When it lands on nights that
   are already taken, the alert is written in English or in Arabic.
   Homes, dates and stays are made up.
   ===================================================================== */
(function () {
  "use strict";
  var cal = document.querySelector("[data-cal]");
  if (!cal) return;
  var DAYS = 12, FIRST = 10, NIGHTS = 3;
  var homes = [["Palm Studio", "بالم ستوديو"], ["Sea Loft", "سي لوفت"], ["Garden Flat", "جاردن فلات"], ["Courtyard", "كورت يارد"]];
  var stays = [[0, 0, 4], [0, 7, 4], [1, 3, 4], [2, 1, 3], [2, 8, 3], [3, 5, 5]];
  var grid = cal.querySelector("[data-cal-grid]"), box = cal.querySelector("[data-cal-alert]"), msg = box.querySelector(".cal-msg");
  var lang = "en", pos = { r: 2, d: 4 }, touched = false;

  var head = document.createElement("div");
  for (var i = 0; i < DAYS; i++) { var s = document.createElement("span"); s.textContent = FIRST + i; head.appendChild(s); }
  var days = cal.querySelector(".cal-days");
  days.appendChild(document.createElement("span")); days.appendChild(head);

  homes.forEach(function (n) { var r = document.createElement("div"), b = document.createElement("b"); r.className = "cal-row"; b.textContent = n[0]; r.appendChild(b); grid.appendChild(r); });
  var lane = document.createElement("div"); lane.className = "cal-lane"; grid.appendChild(lane);
  function bar(tag, r, d, n, text) {
    var e = document.createElement(tag); e.className = "stay"; e.textContent = text;
    e.style.setProperty("--r", r); e.style.setProperty("--d", d); e.style.setProperty("--n", n); lane.appendChild(e); return e;
  }
  var bars = stays.map(function (s) { return bar("div", s[0], s[1], s[2], "Airbnb"); });
  var mine = bar("button", pos.r, pos.d, NIGHTS, "New"); mine.type = "button"; mine.classList.add("new");

  function set(r, d) {
    pos.r = Math.max(0, Math.min(homes.length - 1, r)); pos.d = Math.max(0, Math.min(DAYS - NIGHTS, d));
    mine.style.setProperty("--r", pos.r); mine.style.setProperty("--d", pos.d); paint();
  }
  function paint() {
    var hit = null;
    stays.forEach(function (s, i) {
      var on = s[0] === pos.r && s[1] < pos.d + NIGHTS && pos.d < s[1] + s[2];
      bars[i].classList.toggle("hit", on);
      if (on && !hit) hit = [Math.max(s[1], pos.d), Math.min(s[1] + s[2], pos.d + NIGHTS)];
    });
    mine.classList.toggle("hit", !!hit); box.classList.toggle("bad", !!hit);
    var h = homes[pos.r], a = FIRST + (hit ? hit[0] : pos.d), b = FIRST + (hit ? hit[1] : pos.d + NIGHTS), t;
    if (lang === "ar") t = hit
      ? "تعارض في " + h[1] + " من " + a + " إلى " + b + " يناير: حجزان على نفس الليالي. راجعه قبل وصول الضيوف."
      : h[1] + " متاح من " + a + " إلى " + b + " يناير. لا يوجد تعارض.";
    else t = hit
      ? "Clash on " + h[0] + ", " + a + " to " + b + " January: two bookings share these nights. Fix it before the guests arrive."
      : h[0] + " is free, " + a + " to " + b + " January. No clash.";
    if (msg.textContent !== t) msg.textContent = t;
    msg.lang = lang; msg.dir = lang === "ar" ? "rtl" : "ltr";
    mine.setAttribute("aria-label", "New booking, " + h[0] + ", " + (FIRST + pos.d) + " to " + (FIRST + pos.d + NIGHTS) + " January. Move it with the arrow keys.");
  }

  cal.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.getAttribute("data-lang");
      cal.querySelectorAll("[data-lang]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      paint();
    });
  });
  mine.addEventListener("keydown", function (e) {
    var k = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!k) return;
    e.preventDefault(); touched = true; set(pos.r + k[0], pos.d + k[1]);
  });
  var grab = null;
  mine.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    touched = true; mine.setPointerCapture(e.pointerId); mine.classList.add("drag");
    var m = mine.getBoundingClientRect(); grab = { x: e.clientX - m.left, y: e.clientY - m.top };
  });
  mine.addEventListener("pointermove", function (e) {
    if (!grab) return;
    var l = lane.getBoundingClientRect(), w = l.width / DAYS, h = l.height / homes.length;
    set(Math.floor((e.clientY - l.top) / h), Math.round((e.clientX - grab.x - l.left) / w));
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { mine.addEventListener(n, function () { grab = null; mine.classList.remove("drag"); }); });

  paint();
  /* shows one clash by itself the first time the calendar is seen, unless someone has already moved the booking */
  function show() { if (!touched) set(1, 4); }
  if (!("IntersectionObserver" in window)) { show(); return; }
  var io = new IntersectionObserver(function (es) {
    if (!es[es.length - 1].isIntersecting) return;
    io.disconnect(); setTimeout(show, 900);
  }, { threshold: 0.6 });
  io.observe(cal);
})();
