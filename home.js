/* Home page drawings. Both are illustrations, not data: neurons regaining energy and firing, and a crowd in which a few people carry a variant. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function watch(el, on, off) { if (!("IntersectionObserver" in window)) { on(); return; } new IntersectionObserver(function (e) { e[e.length - 1].isIntersecting ? on() : off(); }).observe(el); }

  (function () {
    var cv = document.getElementById("spark"); if (!cv) return;
    var host = cv.parentElement, ctx = cv.getContext("2d"), W, H, dpr, cells, links, spikes, t, raf = 0, last = 0, seen = false;
    var COL = ["127,214,200", "255,178,92", "120,176,255"];
    function glow(c) { var s = document.createElement("canvas"); s.width = s.height = 64; var x = s.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.18, "rgba(" + c + ",.9)"); g.addColorStop(1, "rgba(" + c + ",0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s; }
    var GL = COL.map(glow);
    function tree(R, c, r) {
      var s = document.createElement("canvas"), S = R * 2; s.width = s.height = Math.ceil(S * dpr); var x = s.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, R * dpr, R * dpr); x.lineCap = "round"; x.strokeStyle = "rgb(" + c + ")";
      function branch(px, py, a, len, w, d) {
        var i, n = 7, nx, ny;
        for (i = 0; i < n; i++) { a += (r() - .5) * .42; nx = px + Math.cos(a) * len / n; ny = py + Math.sin(a) * len / n; x.globalAlpha = .35 + w / 8; x.lineWidth = w * (1 - i / n * .3); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; }
        if (d > 0) { branch(px, py, a + .25 + r() * .5, len * .72, w * .62, d - 1); branch(px, py, a - .25 - r() * .5, len * .72, w * .62, d - 1); }
      }
      var k = 5 + Math.floor(r() * 2), o = r() * 6.28, i;
      for (i = 0; i < k; i++) branch(0, 0, o + i * 6.283 / k + (r() - .5) * .5, R * .34, R * .03, 3);
      x.globalAlpha = 1; x.fillStyle = "rgb(" + c + ")"; x.beginPath(); for (i = 0; i <= 24; i++) { var q = i / 24 * 6.283, rr = R * (.065 + .014 * Math.sin(q * 3 + o)); x.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); } x.fill();
      return s;
    }
    function init() {
      var b = host.getBoundingClientRect(), r = rng(4242); W = cv.clientWidth; H = b.height; dpr = Math.min(W < 700 ? 1.5 : 2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var P = W < 700 ? [[.88, .07, .5], [.1, .97, .5], [.95, .5, .42], [.6, .9, .42]] : [[.74, .36, 1], [.93, .17, .72], [.9, .68, .82], [.62, .7, .6], [.58, .1, .5], [.99, .42, .5], [.78, .84, .5]];
      var B = W < 700 ? 230 : Math.min(330, W * .2);
      cells = P.map(function (p, i) { var R = B * p[2]; return { x: p[0] * W, y: p[1] * H, R: R, c: i % 3, e: 0, f: 0, img: tree(R, COL[i % 3], r) }; });
      links = []; cells.forEach(function (a, i) { cells.map(function (q, j) { return [j, Math.hypot(a.x - q.x, a.y - q.y)]; }).filter(function (q) { return q[0] !== i; }).sort(function (u, v) { return u[1] - v[1]; }).slice(0, 2).forEach(function (q) { var bb = cells[q[0]]; links.push({ a: i, b: q[0], d: q[1], mx: (a.x + bb.x) / 2 + (r() - .5) * 130, my: (a.y + bb.y) / 2 + (r() - .5) * 130 }); }); });
      spikes = []; t = 0;
    }
    function fire(i) { var c = cells[i]; c.f = 1; links.forEach(function (l, k) { if (l.a === i) spikes.push({ l: k, p: 0 }); }); }
    function draw(dt) {
      t += dt; ctx.clearRect(0, 0, W, H);
      cells.forEach(function (c, i) { var on = t > .7 + i * .42; if (on && c.e === 0) fire(i); if (on) c.e = Math.min(1, c.e + dt * .9); c.f = Math.max(0, c.f - dt * 1.3); });
      ctx.lineWidth = 1.2;
      links.forEach(function (l) { var a = cells[l.a], b = cells[l.b]; ctx.strokeStyle = "rgba(" + COL[a.c] + "," + (.07 + .2 * Math.min(a.e, b.e)) + ")"; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(l.mx, l.my, b.x, b.y); ctx.stroke(); });
      cells.forEach(function (c) {
        ctx.globalAlpha = .13 + .47 * c.e + .4 * c.f; ctx.drawImage(c.img, c.x - c.R, c.y - c.R, c.R * 2, c.R * 2);
        var g = c.R * (.24 + .24 * c.f) * c.e; if (g > 1) { ctx.globalAlpha = .4 * c.e + .4 * c.f; ctx.drawImage(GL[c.c], c.x - g, c.y - g, g * 2, g * 2); }
      });
      spikes = spikes.filter(function (s) { var l = links[s.l], a = cells[l.a], b = cells[l.b]; s.p += dt * 260 / l.d; if (s.p >= 1) { if (b.e > .5 && b.f < .2 && spikes.length < 26) fire(l.b); return false; }
        for (var k = 0; k < 6; k++) { var p = Math.max(0, s.p - k * .018), q = 1 - p, x = q * q * a.x + 2 * q * p * l.mx + p * p * b.x, y = q * q * a.y + 2 * q * p * l.my + p * p * b.y, z = 11 - k * 1.4; ctx.globalAlpha = .95 - k * .15; ctx.drawImage(GL[a.c], x - z, y - z, z * 2, z * 2); } return true; });
      ctx.globalAlpha = 1;
      if (t > 5 && spikes.length < 3) fire(Math.floor(Math.random() * cells.length));
    }
    function loop(n) { raf = 0; if (!seen) return; draw(last ? Math.min(.05, (n - last) / 1000) : .016); last = n; raf = requestAnimationFrame(loop); }
    function still() { cells.forEach(function (c) { c.e = 1; }); t = 1; draw(0); }
    init(); if (reduce) still();
    else watch(host, function () { seen = true; last = 0; if (!raf) raf = requestAnimationFrame(loop); }, function () { seen = false; });
    var w0 = window.innerWidth; window.addEventListener("resize", function () { if (window.innerWidth === w0) return; w0 = window.innerWidth; init(); if (reduce) still(); else { t = 9; cells.forEach(function (c) { c.e = 1; }); } });
    if (!reduce) host.addEventListener("pointermove", function (e) { var b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; cells.forEach(function (c, i) { if (c.e > .5 && c.f < .05 && Math.hypot(c.x - x, c.y - y) < c.R * .45) fire(i); }); });
  })();

  (function () {
    var cv = document.getElementById("crowd"); if (!cv) return; var ctx = cv.getContext("2d"), t = 0, last = 0, raf = 0, seen = false, W, H, pts;
    function init() { var d = Math.min(2, window.devicePixelRatio || 1), r = rng(77), x, y; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); pts = []; for (y = 9; y < H; y += 13) for (x = 9; x < W; x += 13) pts.push([x, y, r() < .018, r() * 6.28]); }
    function draw() { var s = reduce ? W : (t * 90) % (W + 260); ctx.clearRect(0, 0, W, H); pts.forEach(function (p) { var near = Math.max(0, 1 - Math.abs(p[0] - s) / 60); if (p[2]) { var k = reduce || p[0] < s ? 1 : near; ctx.fillStyle = "rgba(255,178,92," + (.3 + .7 * k) + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], 2.6 + 2.6 * k, 0, 6.3); ctx.fill(); } else { ctx.fillStyle = "rgba(127,214,200," + (.25 + .6 * near) + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], 2.2, 0, 6.3); ctx.fill(); } }); }
    function loop(n) { raf = 0; if (!seen) return; t += last ? Math.min(.05, (n - last) / 1000) : 0; last = n; draw(); raf = requestAnimationFrame(loop); }
    init(); draw(); window.addEventListener("resize", function () { init(); draw(); });
    if (!reduce) watch(cv, function () { seen = true; last = 0; if (!raf) raf = requestAnimationFrame(loop); }, function () { seen = false; });
  })();
})();
