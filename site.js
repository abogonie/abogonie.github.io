(function () {
  var root = document.documentElement;
  /* theme toggle */
  var save = function (v) { try { localStorage.setItem("theme", v); } catch (e) {} };
  document.getElementById("theme").addEventListener("click", function () {
    var explicit = root.getAttribute("data-theme");
    var dark = explicit ? explicit === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    var next = dark ? "light" : "dark";
    root.setAttribute("data-theme", next); save(next);
  });
  window.addEventListener("storage", function (e) { if (e.key === "theme" && e.newValue) root.setAttribute("data-theme", e.newValue); });

  /* card spotlight */
  document.querySelectorAll(".card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* dropdown navigation */
  var dds = document.querySelectorAll(".dd");
  var closeAll = function (except) { dds.forEach(function (d) { if (d !== except) { d.classList.remove("open"); d.querySelector(".dd-btn").setAttribute("aria-expanded", "false"); } }); };
  dds.forEach(function (d) {
    var b = d.querySelector(".dd-btn");
    b.addEventListener("click", function (e) { e.stopPropagation(); if (b.dataset.href && e.detail && window.matchMedia("(hover:hover) and (min-width:701px)").matches) { location.href = b.dataset.href; return; } var o = !d.classList.contains("open"); closeAll(d); d.classList.toggle("open", o); b.setAttribute("aria-expanded", o ? "true" : "false"); });
    d.addEventListener("mouseenter", function () { if (window.matchMedia("(hover:hover) and (min-width:701px)").matches) { closeAll(d); d.classList.add("open"); b.setAttribute("aria-expanded", "true"); } });
    d.addEventListener("mouseleave", function () { if (window.matchMedia("(hover:hover) and (min-width:701px)").matches) { d.classList.remove("open"); b.setAttribute("aria-expanded", "false"); } });
  });
  document.addEventListener("click", function () { closeAll(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeAll(); } });


  /* phones: hide the header while scrolling down, show it again when scrolling up */
  var phone = window.matchMedia("(max-width: 760px)"), lastY = Math.max(0, window.scrollY), acc = 0;
  window.addEventListener("scroll", function () {
    var max = root.scrollHeight - window.innerHeight, y = Math.min(Math.max(0, window.scrollY), max), d = y - lastY; lastY = y;
    if (!phone.matches || y < 80) { root.classList.remove("nav-away"); acc = 0; return; }
    if (!d) return;
    acc = (d > 0) === (acc > 0) ? acc + d : d;
    if (acc > 12) { closeAll(); root.classList.add("nav-away"); }
    else if (acc < -40) root.classList.remove("nav-away");
  }, { passive: true });
  phone.addEventListener("change", function () { root.classList.remove("nav-away"); });

  /* Browsers keep each page for 10 minutes, so after an update a visitor could see an old header on one page
     and the new one on the rest. Re-check the saved copy of every linked page once this one has loaded. */
  window.addEventListener("load", function () {
    if (!window.fetch || location.protocol === "file:") return;
    setTimeout(function () {
      var seen = {};
      document.querySelectorAll(".brand, .links a[href]").forEach(function (a) {
        var u = a.href.split("#")[0];
        if (seen[u] || a.origin !== location.origin) return;
        seen[u] = 1; fetch(u, { cache: "no-cache" }).catch(function () {});
      });
      if (/index\.html$|\/$/.test(location.pathname)) fetch("/", { cache: "no-cache" }).catch(function () {});
    }, 600);
  });
})();
