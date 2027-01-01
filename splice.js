/* PMOS page: animated drawing of RNA splicing. Conceptual; the proportions are illustrative and are not study results. */
(function () {
  var host = document.getElementById("splice"); if (!host) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches, risk = 0;
  var seg = document.createElement("div"); seg.className = "seg"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "DNA version");
  var note = document.createElement("p"); note.className = "callnote"; note.setAttribute("aria-live", "polite");
  var cv = document.createElement("canvas"); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "A DNA helix with three exons is copied into RNA. The introns loop out and the exons join, either with the middle exon or without it. Changing one DNA letter makes the cell skip the middle exon more often.");
  var NOTES = ["Most of the time the cell joins all three exons, and the full message is made.", "With one DNA letter changed near exon 2, the cell skips it more often. The gene is still active, but its message is different."];
  var btns = ["Without the variant", "With the variant"].map(function (n, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = n; b.setAttribute("aria-pressed", i ? "false" : "true"); b.addEventListener("click", function () { risk = i; btns.forEach(function (x, k) { x.setAttribute("aria-pressed", k === i ? "true" : "false"); }); reset(); }); seg.appendChild(b); return b; });
  host.appendChild(seg); host.appendChild(note); host.appendChild(cv);
  var ctx = cv.getContext("2d"), W, H, dpr, S, t = 0, last = 0, raf = 0, seen = false, mol = [], bins, count, spawnT, seq;
  var EX = ["#45d6c0", "#ffc247", "#b08cff"], PAT = [[0, 0, 0, 0, 1, 0, 0, 0, 0, 1], [1, 0, 1, 1, 0, 1, 1, 0, 1, 1]], DUR = 5.2, CAP = 10, FONT = "Inter, Arial, sans-serif";
  function size() { dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; S = W < 620; H = S ? 520 : 500; cv.style.height = H + "px"; cv.width = W * dpr; cv.height = H * dpr; }
  function reset() { mol = []; bins = [0, 0]; count = [0, 0]; spawnT = 0; seq = 0; note.textContent = NOTES[risk]; if (reduce) still(); }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function text(s, x, y, px, c, a, w) { ctx.font = (w || 600) + " " + px + "px " + FONT; ctx.fillStyle = c; ctx.textAlign = a || "center"; ctx.fillText(s, x, y); }
  function exon(i, x, y, w, h, a, lab) { ctx.globalAlpha = a; ctx.shadowColor = EX[i]; ctx.shadowBlur = 16; ctx.fillStyle = EX[i]; rr(x - w / 2, y - h / 2, w, h, h * .32); ctx.fill(); ctx.shadowBlur = 0; if (lab) text(S ? "" + (i + 1) : "exon " + (i + 1), x, y + 5, S ? 14 : 13, "#0a1730", "center", 700); ctx.globalAlpha = 1; }
  function geo() { var D = S ? W * .31 : Math.min(290, W * .27); return { cx: W / 2, D: D, w: S ? 46 : 92, h: 30, dna: S ? 66 : 72, mid: S ? 205 : 205 }; }
  function helix(g) {
    var amp = 20, x, k, step = S ? 9 : 11, sp = t * 1.5, vx = g.cx - g.w / 2 - (S ? 18 : 34);
    for (x = -10; x < W + 10; x += step) {
      var p = x / 30 + sp, y1 = Math.sin(p) * amp, d = Math.cos(p), c = "#54719f", i;
      for (i = 0; i < 3; i++) if (Math.abs(x - (g.cx + (i - 1) * g.D)) < g.w / 2 + 5) c = EX[i];
      ctx.globalAlpha = .35; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, g.dna + y1); ctx.lineTo(x, g.dna - y1); ctx.stroke();
      for (k = -1; k <= 1; k += 2) { ctx.globalAlpha = .5 + .5 * (d * k + 1) / 2; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, g.dna + y1 * k, 3 + 1.5 * (d * k + 1) / 2, 0, 6.3); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (risk) { var pu = 1 + .25 * Math.sin(t * 4), gr = ctx.createRadialGradient(vx, g.dna, 0, vx, g.dna, 34 * pu); gr.addColorStop(0, "rgba(255,110,90,.95)"); gr.addColorStop(1, "rgba(255,110,90,0)"); ctx.fillStyle = gr; ctx.fillRect(vx - 50, g.dna - 50, 100, 100); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(vx, g.dna, 5, 0, 6.3); ctx.fill(); text("DNA variant", vx, g.dna + 48, 13, "#ff9d8c"); }
    text("DNA", S ? 12 : 22, g.dna - 36, 13, "#9fb6da", "left");
  }
  function intron(x1, x2, y, sag, a, off) { ctx.globalAlpha = a; ctx.strokeStyle = "#8fa9d4"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y + off); var m = (x1 + x2) / 2, b = Math.max(10, sag * .55); ctx.bezierCurveTo(m - b, y + off + sag * 1.35, m + b, y + off + sag * 1.35, x2, y + off); ctx.stroke(); ctx.globalAlpha = 1; }
  function machine(x, y, a) { if (a <= 0) return; var g = ctx.createRadialGradient(x, y, 4, x, y, 54); g.addColorStop(0, "rgba(120,190,255," + .5 * a + ")"); g.addColorStop(1, "rgba(120,190,255,0)"); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120); for (var i = 0; i < 6; i++) { var q = t * 1.8 + i * 1.047; ctx.globalAlpha = .55 * a; ctx.fillStyle = "#9fd0ff"; ctx.beginPath(); ctx.arc(x + Math.cos(q) * 30, y + Math.sin(q) * 24, 6, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; }
  function slot(k, n) { var bw = S ? W * .44 : Math.min(380, W * .36), x = k ? W - bw / 2 - (S ? 8 : W * .07) : bw / 2 + (S ? 8 : W * .07), col = S ? 2 : 2, c = n % col, r = Math.floor(n / col); return [x + (c - .5) * bw * .47, H - 34 - r * 21, bw, x]; }
  function molecule(m, g) {
    var u = m.u * DUR, a = ease(u / .7), y = lerp(g.dna, g.mid, ease(u / 1.2)), j = ease((u - 1.3) / 1.4), cut = Math.max(0, (u - 2.75) / .9), mv = ease((u - 3.5) / 1.4), x0 = g.cx - g.D, x1 = g.cx, x2 = g.cx + g.D, y1 = y, w = g.w, sk = m.skip;
    x0 = lerp(x0, sk ? g.cx - w / 2 : g.cx - w, j); x2 = lerp(x2, sk ? g.cx + w / 2 : g.cx + w, j);
    var ia = a * (1 - cut), dr = cut * 46;
    if (u < 2.9) { machine(sk ? g.cx : g.cx - g.w * .8, y, Math.sin(Math.PI * Math.max(0, Math.min(1, (u - 1.2) / 1.7)))); if (!sk) machine(g.cx + g.w * .8, y, Math.sin(Math.PI * Math.max(0, Math.min(1, (u - 1.2) / 1.7)))); }
    if (!sk) { if (ia > 0) { intron(x0 + w / 2, x1 - w / 2, y, 8 + j * 74, ia, dr); intron(x1 + w / 2, x2 - w / 2, y, 8 + j * 74, ia, dr); } }
    else { y1 = y + j * 84; if (ia > 0) { ctx.globalAlpha = ia; ctx.strokeStyle = "#8fa9d4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + w / 2, y + dr); ctx.quadraticCurveTo(x1 - w * (.3 + .9 * j), y1 * .5 + y * .5 + dr, x1 - w / 2, y1 + dr); ctx.moveTo(x1 + w / 2, y1 + dr); ctx.quadraticCurveTo(x1 + w * (.3 + .9 * j), y1 * .5 + y * .5 + dr, x2 - w / 2, y + dr); ctx.stroke(); ctx.globalAlpha = 1; } if (ia > 0) exon(1, x1, y1 + dr, w, g.h, ia, 1); }
    if (u > 2.7 && u < 3.2) { var f = 1 - (u - 2.7) / .5; ctx.globalAlpha = f; ctx.fillStyle = "#fff"; (sk ? [g.cx] : [g.cx - w / 2, g.cx + w / 2]).forEach(function (q) { ctx.beginPath(); ctx.arc(q, y, 20 * (1 - f) + 5, 0, 6.3); ctx.fill(); }); ctx.globalAlpha = 1; }
    var to = slot(sk, m.n), ew = (S ? 20 : 42), sc = mv, cx = lerp(g.cx, to[0], sc), cy = lerp(y, to[1], sc * sc), ww = lerp(w, ew, sc), hh = lerp(g.h, 14, sc), arr = sk ? [0, 2] : [0, 1, 2];
    if (mv > 0) arr.forEach(function (i, k) { exon(i, cx + (k - (arr.length - 1) / 2) * ww, cy, ww, hh, 1, mv < .35); });
    else { exon(0, x0, y, w, g.h, a, 1); if (!sk) exon(1, x1, y, w, g.h, a, 1); exon(2, x2, y, w, g.h, a, 1); }
  }
  function tray(k) {
    var s = slot(k, 0), x = s[3], bw = s[2], i, e = S ? 20 : 42, arr = k ? [0, 2] : [0, 1, 2];
    ctx.fillStyle = "rgba(255,255,255,.05)"; rr(x - bw / 2, H - 138, bw, 124, 12); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = 1; ctx.stroke();
    text(k ? (S ? "Exon 2 skipped" : "Message without exon 2") : (S ? "Full message" : "Full message, with exon 2"), x, H - 148, S ? 13 : 14, "#e6eefb", "center", 700);
    for (i = 0; i < bins[k]; i++) { var q = slot(k, i); arr.forEach(function (v, n) { exon(v, q[0] + (n - (arr.length - 1) / 2) * e, q[1], e, 14, .95); }); }
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); var b = ctx.createLinearGradient(0, 0, W, H); b.addColorStop(0, "#081833"); b.addColorStop(.6, "#0d2b4f"); b.addColorStop(1, "#0b4650"); ctx.fillStyle = b; ctx.fillRect(0, 0, W, H);
    var g = geo(); helix(g); if (!S) { text("RNA", 22, g.mid + 4, 13, "#9fb6da", "left"); } tray(0); tray(1); mol.forEach(function (m) { molecule(m, g); });
  }
  function step(dt) {
    t += dt; dt *= 1.35; spawnT -= dt;
    if (spawnT <= 0) { if (bins[0] >= CAP || bins[1] >= CAP) { if (!mol.length) { bins = [0, 0]; count = [0, 0]; } } else { var k = PAT[risk][seq++ % 10]; if (count[k] < CAP) { mol.push({ u: 0, skip: k, n: count[k]++ }); spawnT = 3.7; } } }
    mol = mol.filter(function (m) { m.u += dt / DUR; if (m.u >= .95) { bins[m.skip]++; return false; } return true; });
  }
  function still() { bins = risk ? [3, 7] : [8, 2]; mol = [{ u: .42, skip: risk, n: bins[risk] }]; draw(); }
  function loop(n) { raf = 0; if (!seen) return; step(last ? Math.min(.05, (n - last) / 1000) : .016); last = n; draw(); raf = requestAnimationFrame(loop); }
  size(); reset(); if (!reduce) { bins = [0, 0]; } draw();
  window.addEventListener("resize", function () { if (cv.clientWidth === W) return; size(); reduce ? still() : draw(); });
  if (!reduce) new IntersectionObserver(function (e) { var s = e[e.length - 1].isIntersecting; if (s && !seen) { seen = true; last = 0; if (!raf) raf = requestAnimationFrame(loop); } else if (!s) seen = false; }, { threshold: .1 }).observe(cv);
})();
