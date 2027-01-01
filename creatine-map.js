/* Creatine map page: a conceptual drawing of how creatine could move from oligodendrocytes to neurons. It is a hypothesis drawn from the expression data, not a measurement. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var sv = function (tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  var h = document.querySelector('[data-chart="creatine-model"]'); if (!h) return;
  var W = 560, H = 230, Y = 100;
  var svg = sv("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Conceptual drawing: arginine and glycine enter an oligodendrocyte, AGAT and GAMT make creatine, a candidate efflux transporter releases it, and CRT1 imports it into a neuron where creatine kinase uses it." });
  svg.style.width = "100%"; svg.style.height = "auto"; svg.style.display = "block"; svg.style.maxWidth = "760px"; svg.style.margin = "0 auto";
  function text(x, y, t, o) { o = o || {}; var e = sv("text", { x: x, y: y, "text-anchor": o.a || "middle", "font-size": o.s || 13, "font-weight": o.w || 500, fill: o.c || "var(--muted)" }, svg); e.textContent = t; return e; }
  sv("ellipse", { cx: 215, cy: Y, rx: 125, ry: 78, fill: "color-mix(in srgb, #e8590c 12%, var(--surface))", stroke: "#e8590c", "stroke-width": 2 }, svg);
  text(215, Y - 50, "Oligodendrocyte", { c: "var(--fg)", w: 700, s: 14 });
  sv("circle", { cx: 490, cy: Y, r: 62, fill: "color-mix(in srgb, #1d5bd8 10%, var(--surface))", stroke: "#1d5bd8", "stroke-width": 2 }, svg);
  text(490, Y - 36, "Neuron", { c: "var(--fg)", w: 700, s: 14 });
  text(494, Y + 32, "creatine kinase", { s: 11.5 }); text(494, Y + 46, "buffers ATP", { s: 11.5 });
  text(386, Y - 40, "extracellular", { s: 12 });
  var dg = sv("g", {}, svg);
  function tag(x, label, dashed) { sv("rect", { x: x - 33, y: Y - 15, width: 66, height: 30, rx: 7, fill: "var(--surface)", stroke: "var(--muted)", "stroke-width": 1.5, "stroke-dasharray": dashed ? "4 3" : "" }, svg); text(x, Y + 5, label, { c: "var(--fg)", w: 700, s: 12.5 }); }
  var XA = 165, XG = 265, XE = 340, XC = 432;
  tag(XA, "AGAT"); tag(XG, "GAMT"); tag(XE, "SLC22A15", true); tag(XC, "CRT1");
  text(XE + 8, Y + 34, "candidate efflux", { a: "start", s: 11.5 });
  text(8, Y - 30, "arginine +", { a: "start", s: 11.5 }); text(8, Y - 16, "glycine", { a: "start", s: 11.5 });
  var key = [["var(--accent)", "arginine, glycine"], ["var(--warn)", "guanidinoacetate"], ["var(--fold)", "creatine"]];
  key.forEach(function (k, i) { var x = 70 + i * 150; sv("circle", { cx: x, cy: 206, r: 6, fill: k[0] }, svg); text(x + 12, 210, k[1], { a: "start", s: 12.5 }); });
  var N = 16, ds = [], i;
  for (i = 0; i < N; i++) ds.push({ x: 10 + i * (490 / N), e: sv("circle", { r: 6, cy: Y, cx: 0 }, dg) });
  function colour(x) { return x < XA ? "var(--accent)" : x < XG ? "var(--warn)" : "var(--fold)"; }
  function draw() { ds.forEach(function (d, k) { d.e.setAttribute("cx", d.x); d.e.setAttribute("cy", Y + Math.sin(d.x / 22 + k) * 4); d.e.setAttribute("fill", colour(d.x)); d.e.setAttribute("opacity", d.x > 470 ? Math.max(0, (492 - d.x) / 22) : Math.min(1, d.x / 20)); }); }
  var running = false;
  function loop() { if (!running) return; ds.forEach(function (d) { d.x += 0.8; if (d.x > 492) d.x = 8; }); draw(); requestAnimationFrame(loop); }
  h.appendChild(svg);
  var fine = document.createElement("p"); fine.className = "fine"; fine.textContent = "Conceptual drawing. It is a model suggested by where the genes are expressed. Whether oligodendrocytes release creatine or guanidinoacetate to neurons has not been shown in the human brain."; h.appendChild(fine);
  draw();
  if (!reduce && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { var was = running; running = e.isIntersecting; if (running && !was) loop(); }); }, { threshold: 0.15 }).observe(svg);
  }
})();
