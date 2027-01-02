/* Arginase 1 page. Numbers are from the ARG1 manuscript (All of Us CDR v9 and gnomAD v4.1); the urea cycle drawing is conceptual. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var sv = function (tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  var fmt = function (n) { return n.toLocaleString("en-US"); };
  var host = function (n) { return document.querySelector('[data-chart="' + n + '"]'); };

  function seg(h, names, onPick, label) {
    var wrap = el("div", "seg"); wrap.setAttribute("role", "group"); wrap.setAttribute("aria-label", label || "View");
    var btns = names.map(function (n, i) {
      var b = el("button", "", n); b.type = "button"; b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", function () { btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); onPick(n, i); });
      wrap.appendChild(b); return b;
    });
    h.appendChild(wrap); return wrap;
  }
  function prow(o) {
    var r = el("div", "prow " + (o.cls || ""));
    r.innerHTML = '<div class="lab">' + o.lab + (o.sub ? "<small>" + o.sub + "</small>" : "") + '</div><div class="track"><div class="fill"></div></div><div class="val">' + o.val + (o.vsub ? "<small>" + o.vsub + "</small>" : "") + "</div>";
    r._set = function (pct) { r.querySelector(".fill").style.width = pct + "%"; };
    return r;
  }
  function whenVisible(node, fn) {
    if (reduce || !("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } }); }, { threshold: 0.25 });
    io.observe(node);
  }
  function grow(rs, visible) { if (visible) rs.forEach(function (x, i) { setTimeout(function () { x[0]._set(x[1]); }, reduce ? 0 : i * 90); }); }

  /* ---------- urea cycle animation ---------- */
  function ureaCycle(h) {
    var W = 480, H = 400;
    var X0 = 110, X1 = 370, Y0 = 80, Y1 = 300;
    var pts = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1], [X0, Y0]];        /* ornithine, citrulline, argininosuccinate, arginine, back to ornithine */
    var len = [X1 - X0, Y1 - Y0, X1 - X0, Y1 - Y0], P = len.reduce(function (a, b) { return a + b; }, 0);
    var S_ARG1 = len[0] + len[1] + len[2];                                  /* arginine node, start of the ARG1 edge */
    var mode = 0, N = 12, ps = [], urea = [], frame = 0, running = false, visible = false;
    var svg = sv("svg", { viewBox: "-46 4 532 416", role: "img", "aria-label": "The urea cycle drawn as a loop: ornithine to citrulline to argininosuccinate to arginine, and arginine back to ornithine with release of urea at the ARG1 step." });
    svg.style.width = "100%"; svg.style.height = "auto"; svg.setAttribute("class", "uc"); svg.style.maxWidth = "760px"; svg.style.display = "block"; svg.style.margin = "0 auto";
    function at(s) { s = ((s % P) + P) % P; var i = 0; while (s > len[i]) { s -= len[i]; i++; } var a = pts[i], b = pts[i + 1], f = s / len[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    var edge = { fill: "none", stroke: "var(--line)", "stroke-width": 3, "stroke-linejoin": "round" };
    sv("path", Object.assign({ d: "M" + X0 + " " + Y0 + "H" + X1 + "V" + Y1 + "H" + X0 + "Z" }, edge), svg);
    var arg1Edge = sv("path", { d: "M" + X0 + " " + Y1 + "V" + Y0, fill: "none", stroke: "var(--accent)", "stroke-width": 3 }, svg);
    var dg = sv("g", {}, svg);
    function node(x, y, w, t) { var g = sv("g", {}, svg); sv("rect", { x: x - w / 2, y: y - 17, width: w, height: 34, rx: 8, fill: "var(--surface)", stroke: "var(--muted)", "stroke-width": 1.5 }, g); var tx = sv("text", { x: x, y: y + 5, "text-anchor": "middle", "font-size": 16, "font-weight": 600, fill: "var(--fg)" }, g); tx.textContent = t; }
    node(X0, Y0, 96, "Ornithine"); node(X1, Y0, 96, "Citrulline"); node(X1, Y1, 158, "Argininosuccinate"); node(X0, Y1, 96, "Arginine");
    function lab(x, y, t, anchor, strong, parent) { var tx = sv("text", { x: x, y: y, "text-anchor": anchor || "middle", "font-size": 14, "font-weight": strong ? 700 : 500, fill: strong ? "var(--fg)" : "var(--muted)" }, parent || svg); tx.textContent = t; return tx; }
    function pill(x, y, t, main) { var w = t.length * 10 + 18; sv("rect", { x: x - w / 2, y: y - 14, width: w, height: 28, rx: 14, fill: main ? "var(--accent)" : "var(--surface-2, var(--surface))", stroke: main ? "var(--accent)" : "var(--line)", "stroke-width": 1.5 }, svg); var tx = sv("text", { x: x, y: y + 5, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: main ? "var(--surface)" : "var(--muted)" }, svg); tx.textContent = t; }
    function arrow(x1, y1, x2, y2, c, parent) { var a = Math.atan2(y2 - y1, x2 - x1), q = function (d) { return (x2 - 9 * Math.cos(a + d)) + " " + (y2 - 9 * Math.sin(a + d)); }; sv("path", { d: "M" + x1 + " " + y1 + "L" + x2 + " " + y2 + "M" + q(.55) + "L" + x2 + " " + y2 + "L" + q(-.55), fill: "none", stroke: c, "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round" }, parent || svg); }
    var YM = (Y0 + Y1) / 2, XM = (X0 + X1) / 2;
    arrow(300, Y0, 304, Y0, "var(--muted)"); arrow(X1, 248, X1, 252, "var(--muted)"); arrow(171, Y1, 167, Y1, "var(--muted)"); arrow(X0, 134, X0, 130, "var(--muted)");
    pill(XM, Y0, "OTC"); pill(X1, YM, "ASS1"); pill(XM, Y1, "ASL"); pill(X0, YM, "ARG1", true);
    /* nitrogen in */
    lab(175, 24, "Ammonia (as carbamoyl phosphate)", "middle", true); arrow(190, 33, 190, 70, "var(--muted)");
    lab(480, 132, "Aspartate", "end", true); arrow(470, 142, 382, 142, "var(--muted)");
    /* out */
    arrow(198, 310, 198, 334, "var(--muted)"); lab(198, 351, "Fumarate", "middle", true);
    var uG = sv("g", {}, svg);
    arrow(76, YM, 36, YM, "var(--fold)", uG);
    sv("rect", { x: -40, y: YM - 19, width: 70, height: 38, rx: 8, fill: "var(--fold)" }, uG);
    var ut = sv("text", { x: -5, y: YM + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "var(--surface)" }, uG); ut.textContent = "Urea";
    lab(-5, YM + 38, "leaves in", "middle", false, uG); lab(-5, YM + 55, "the urine", "middle", false, uG);
    var cross = sv("g", { style: "display:none" }, svg);
    sv("circle", { cx: 142, cy: YM - 15, r: 11, fill: "var(--warn)" }, cross); sv("path", { d: "M138 " + (YM - 19) + "l8 8m0 -8l-8 8", stroke: "#fff", "stroke-width": 2.6, "stroke-linecap": "round" }, cross);
    /* gauge */
    var gy = 396, gx = 90, gw = 300;
    var gt = sv("text", { x: gx, y: gy - 8, "font-size": 13, "font-weight": 600, fill: "var(--fg)" }, svg); gt.textContent = "Arginine in the blood";
    sv("rect", { x: gx, y: gy, width: gw, height: 12, rx: 6, fill: "none", stroke: "var(--line)", "stroke-width": 1.5 }, svg);
    var gf = sv("rect", { x: gx, y: gy, width: 0, height: 12, rx: 6, fill: "var(--accent)" }, svg);
    var gv = sv("text", { x: gx + gw, y: gy - 8, "text-anchor": "end", "font-size": 13, fill: "var(--muted)" }, svg);
    var dots = [], i;
    for (i = 0; i < N; i++) { ps.push({ s: i * P / N, pile: -1, px: 0, py: 0 }); dots.push(sv("circle", { r: 6.5, fill: "var(--accent)" }, dg)); }
    var ud = [];
    for (i = 0; i < 6; i++) { urea.push({ x: 0, y: 0, a: 0 }); ud.push(sv("circle", { r: 4.5, fill: "var(--fold)", opacity: 0 }, dg)); }
    var slots = []; for (i = 0; i < N; i++) { var ang = Math.PI * (0.18 + 0.64 * (i / (N - 1))); slots.push([X0 + 36 + 22 * (i % 3), Y1 - 24 - 20 * Math.floor(i / 3)]); }
    var mh = sv("g", { transform: "translate(228 150) scale(.95)" }, svg), mon = sv("g", { "class": "mon" }, mh); mon.innerHTML = '<g class="mon-body"><ellipse cx="38" cy="22" rx="7" ry="9" fill="#4fae5b"/><ellipse cx="82" cy="22" rx="7" ry="9" fill="#4fae5b"/><ellipse cx="60" cy="116" rx="12" ry="6" fill="#3f9a4b"/><ellipse cx="86" cy="116" rx="10" ry="5" fill="#3f9a4b"/><path d="M60 24c-22 0-34 18-34 42v34c0 14 10 20 34 20s34-6 34-20V66c0-24-12-42-34-42z" fill="#62c36d" stroke="#3f9a4b" stroke-width="2"/><g class="mon-eyes"><circle cx="48" cy="50" r="9" fill="#fff"/><circle cx="72" cy="50" r="9" fill="#fff"/><circle cx="46" cy="51" r="4.2" fill="#1b2a22"/><circle cx="70" cy="51" r="4.2" fill="#1b2a22"/></g><path class="mon-smile" d="M49 66q11 9 22 0" fill="none" stroke="#1b2a22" stroke-width="2.6" stroke-linecap="round"/><ellipse class="mon-o" cx="60" cy="69" rx="6" ry="7" fill="#1b2a22"/><rect x="30" y="82" width="60" height="32" rx="8" fill="#fff" stroke="#c9d1dd"/><text x="60" y="97" text-anchor="middle" font-size="13" font-weight="800" font-family="Inter, Arial, sans-serif" fill="#1b2230">Cure</text><text x="60" y="110" text-anchor="middle" font-size="12" font-weight="800" font-family="Inter, Arial, sans-serif" fill="#e0405a">ARG1-D</text></g><g class="mon-arm"><path d="M34 96L22 82" stroke="#62c36d" stroke-width="9" stroke-linecap="round"/><path d="M24 76L4 62V102L24 90Z" fill="#8a93a6" stroke="#5d6577" stroke-width="2" stroke-linejoin="round"/><ellipse cx="4" cy="82" rx="3.5" ry="20" fill="#3d4352"/></g>';
    var NZ = [232, 228], phase = 0, pt = 0;      /* 0 waiting, 1 arriving, 2 vacuuming, 3 leaving */
    function callVac() { if (phase === 0 && mode === 1 && piled > 0 && !reduce) { phase = 1; pt = 0; mon.classList.add("here"); } }
    svg.addEventListener("click", callVac);
    var note = el("p", "callnote");
    function reset() {
      ps.forEach(function (p, k) { p.s = k * (mode ? S_ARG1 : P) / N; p.pile = -1; p.wait = false; });   /* in deficiency nothing starts past ARG1 */
      urea.forEach(function (u) { u.a = 0; });
      piled = 0; phase = 0; pt = 0; mon.classList.remove("on"); mon.classList.toggle("here", !!(reduce && mode)); ps.forEach(function (p) { p.suck = 0; });
    }
    var piled = 0;
    function draw() {
      ps.forEach(function (p, k) {
        var xy = p.pile >= 0 || p.suck ? [p.px, p.py] : at(p.s); dots[k].setAttribute("r", p.suck ? Math.max(1.5, 6.5 * (1 - p.suck * .75)) : 6.5);
        dots[k].setAttribute("opacity", p.wait ? 0 : 1); dots[k].setAttribute("cx", xy[0]); dots[k].setAttribute("cy", xy[1]);
        dots[k].setAttribute("fill", p.pile >= 0 || p.suck ? "var(--warn)" : "var(--accent)");
      });
      urea.forEach(function (u, k) { ud[k].setAttribute("cx", u.x); ud[k].setAttribute("cy", u.y); ud[k].setAttribute("opacity", u.a > 0 ? Math.min(1, u.a) : 0); });
      var frac = mode === 0 ? 0.12 : 0.12 + 0.88 * (piled / N);
      gf.setAttribute("width", gw * frac); gf.setAttribute("fill", mode === 0 ? "var(--accent)" : "var(--warn)");
      gv.textContent = mode === 0 ? "in range" : phase >= 2 ? "falling" : piled > N * 0.6 ? "markedly high" : "rising";
    }
    function step() {
      frame++; pt++;
      if (mode === 1) {
        if (phase === 0 && piled === N) callVac();   /* wait until every molecule has piled up */
        else if (phase === 1 && pt > 45) { phase = 2; pt = 0; mon.classList.add("on"); }
        else if (phase === 2 && pt % 11 === 0) {
          var near = null; ps.forEach(function (p) { if (p.pile >= 0 && (!near || p.px > near.px || (p.px === near.px && p.py < near.py))) near = p; });
          if (near) { near.pile = -1; near.suck = .001; near.fx = near.px; near.fy = near.py; piled--; }
          else if (!ps.some(function (p) { return p.suck; })) { phase = 3; pt = 0; mon.classList.remove("on"); }
        } else if (phase === 3 && pt > 50) { phase = 0; mon.classList.remove("here"); }
      }
      ps.forEach(function (p, k) {
        if (p.suck) { p.suck += .035; if (p.suck >= 1) { p.suck = 0; p.s = 0; p.wait = true; return; } var z = p.suck * p.suck; p.px = p.fx + (NZ[0] - p.fx) * z; p.py = p.fy + (NZ[1] - p.fy) * z; return; }
        if (p.wait) { if (ps.every(function (q) { return q === p || q.wait || q.suck || q.pile >= 0 || q.s >= S_ARG1 / N; })) p.wait = false; else return; }   /* re-enter one at a time, evenly spaced */
        if (p.pile >= 0) { p.px += (slots[p.pile][0] - p.px) * 0.08; p.py += (slots[p.pile][1] - p.py) * 0.08; return; }
        var before = p.s; p.s = (p.s + 1.5) % P;
        if (mode === 1 && before < S_ARG1 && p.s >= S_ARG1) { p.s = S_ARG1; var xy = at(S_ARG1); var used = {}, f = 0; ps.forEach(function (q) { if (q.pile >= 0) used[q.pile] = 1; }); while (used[f]) f++; p.pile = f; p.px = xy[0]; p.py = xy[1]; piled++; return; }
        if (mode === 0 && before < S_ARG1 + len[3] / 2 && p.s >= S_ARG1 + len[3] / 2) {
          var u = urea.filter(function (q) { return q.a <= 0; })[0]; if (u) { u.x = X0 - 28; u.y = (Y0 + Y1) / 2; u.a = 1.4; }
        }
      });
      urea.forEach(function (u) { if (u.a > 0) { u.x -= 0.9; u.a -= 0.012; } });
      draw();
    }
    function loop() { if (!running) return; step(); requestAnimationFrame(loop); }
    function setMode(m) {
      mode = m; reset(); cross.style.display = m ? "" : "none";
      arg1Edge.setAttribute("stroke", m ? "var(--warn)" : "var(--accent)"); arg1Edge.setAttribute("stroke-dasharray", m ? "3 7" : "");
      uG.setAttribute("opacity", m ? 0.28 : 1);
      note.textContent = m ? "Without ARG1, arginine cannot be split. It builds up in the blood. The vacuum stands in for treatment, which has to be continued." : "ARG1 splits arginine into ornithine and urea. Ornithine goes back into the cycle, and urea leaves the body in the urine.";
      if (reduce) { if (m) { var k; for (k = 0; k < N; k++) { var p = ps[k]; p.pile = k; p.px = slots[k][0]; p.py = slots[k][1]; piled = N; } } draw(); }
    }
    seg(h, ["Normal ARG1", "ARG1 deficiency"], function (n, i) { setMode(i); }, "Enzyme state");
    h.appendChild(note); h.appendChild(svg);
    h.appendChild(el("div", "keyline", '<span><i style="--c:var(--accent)"></i>Molecules moving around the cycle</span><span><i style="--c:var(--fold)"></i>Urea</span><span><i style="--c:var(--warn)"></i>Arginine that cannot be split</span>'));
    h.appendChild(el("p", "fine", "Conceptual drawing. Nitrogen enters the cycle as ammonia and aspartate and leaves as urea. OTC, ASS1, ASL and ARG1 are the enzymes. In patients, plasma arginine is persistently elevated and ammonia is usually normal."));
    setMode(0); draw();
    if (!reduce) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var was = running; running = e.isIntersecting; if (running && !was) loop(); }); }, { threshold: 0.15 });
      io.observe(svg);
    }
  }

  /* ---------- carrier frequency by ancestry ---------- */
  var ANC = {
    "Established pathogenic": { note: "Established pathogenic variants alone: admixed American participants carry them 5.8 times as often as European participants.", rows: [["Admixed American (Latino)", 466], ["African", 1296], ["Other", 1202], ["European", 2712], ["All participants", 1229, 1]] },
    "All three tiers": { note: "Adding predicted variants narrows the difference, because European and African participants gain far more alleles than admixed American participants.", rows: [["Admixed American (Latino)", 360], ["African", 496], ["Other", 745], ["European", 956], ["All participants", 639, 1]] }
  };
  function ancestry(h) {
    var names = Object.keys(ANC), note = el("p", "callnote"), rows = el("div", "rows"), rs = [], visible = false;
    function render(name) {
      var d = ANC[name]; note.textContent = d.note; rows.innerHTML = ""; rs = [];
      d.rows.forEach(function (r) {
        var p = prow({ lab: r[0], val: "1 in " + fmt(r[1]), cls: r[2] ? "total c-pool" : "c-mis" });
        rows.appendChild(p); rs.push([p, 1000 / r[1] / 3 * 100]);
      });
      grow(rs, visible);
    }
    seg(h, names, render, "How strictly variants are classified"); h.appendChild(note); h.appendChild(rows);
    h.appendChild(el("p", "fine", "Bar length is carrier frequency (carriers per 1,000 participants). Ancestry groups are computed genetic ancestry, not self-reported race or ethnicity. 535,662 All of Us genomes."));
    render(names[0]);
    whenVisible(h, function () { visible = true; grow(rs, true); });
  }

  /* ---------- share of admixed American people ---------- */
  function share(h) {
    var data = [["gnomAD v4 (alleles)", 4, "about 4%"], ["All of Us", 18.2, "18.2%"], ["US births", 26.3, "26.3%"]], rows = el("div", "rows"), rs = [];
    data.forEach(function (d, i) { var p = prow({ lab: d[0], val: d[2], cls: i === 2 ? "total c-ctd" : "c-mis" }); rows.appendChild(p); rs.push([p, d[1] / 30 * 100]); });
    h.appendChild(rows);
    whenVisible(h, function () { grow(rs, true); });
  }

  /* ---------- predicted and observed cases ---------- */
  function cases(h) {
    var VIEWS = [
      { name: "Cohorts as sampled", bars: [["Established", 3.2], ["+ Predicted LoF", 4.3], ["All three tiers", 12.8]], note: "Applied to US births without weighting, the combined cohorts predict 3.2, 4.3 and 12.8 cases. Screening found 26 (observed/expected 8.15, 6.00 and 2.03)." },
      { name: "Weighted to US births", bars: [["Established", 10.3], ["All three tiers", 24.8]], note: "Weighted by the ancestry of US births, the most inclusive estimate predicts 24.8 cases against 26 observed (observed/expected 1.05, p = 0.86). Established variants alone predict about 10." }
    ];
    var W = 480, H = 300, L = 44, R = 16, T = 20, B = 56, MAXV = 28, ih = H - T - B, iw = W - L - R;
    var note = el("p", "callnote"), box = el("div"), svg = sv("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Bar chart of predicted cases among 29.1 million screened US births against the 26 cases observed." });
    svg.style.width = "100%"; svg.style.height = "auto"; svg.style.display = "block"; svg.style.maxWidth = "640px";
    var y = function (v) { return T + ih - v / MAXV * ih; };
    [0, 10, 20].forEach(function (t) { sv("line", { x1: L, x2: W - R, y1: y(t), y2: y(t), stroke: "var(--line)", "stroke-width": 1 }, svg); var tx = sv("text", { x: L - 8, y: y(t) + 4, "text-anchor": "end", "font-size": 12, fill: "var(--muted)" }, svg); tx.textContent = t; });
    var bars = sv("g", {}, svg);
    sv("line", { x1: L, x2: W - R, y1: y(26), y2: y(26), stroke: "var(--warn)", "stroke-width": 2, "stroke-dasharray": "6 5" }, svg);
    var ot = sv("text", { x: W - R, y: y(26) - 6, "text-anchor": "end", "font-size": 13, "font-weight": 700, fill: "var(--warn)" }, svg); ot.textContent = "26 observed by newborn screening";
    var visible = false, cur = 0;
    function render(i) {
      cur = i; var v = VIEWS[i]; note.textContent = v.note; while (bars.firstChild) bars.removeChild(bars.firstChild);
      var n = v.bars.length, slot = iw / 3, bw = Math.min(70, slot * 0.58);
      v.bars.forEach(function (b, k) {
        var cx = L + slot * (k + 0.5) + (3 - n) * slot / 2, hh = b[1] / MAXV * ih;
        var r = sv("rect", { x: cx - bw / 2, y: y(0) - 0, width: bw, height: 0, rx: 4, fill: "var(--accent)" }, bars);
        var vt = sv("text", { x: cx, y: y(b[1]) - 6, "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: "var(--fg)", opacity: 0 }, bars); vt.textContent = (i === 1 && k === 0 ? "about 10" : b[1]);
        var lt = sv("text", { x: cx, y: H - B + 20, "text-anchor": "middle", "font-size": 12.5, fill: "var(--muted)" }, bars); lt.textContent = b[0];
        var go = function () { r.style.transition = "y .8s cubic-bezier(.2,.7,.2,1), height .8s cubic-bezier(.2,.7,.2,1)"; r.setAttribute("y", y(b[1])); r.setAttribute("height", hh); vt.setAttribute("opacity", 1); };
        if (reduce) { r.setAttribute("y", y(b[1])); r.setAttribute("height", hh); vt.setAttribute("opacity", 1); }
        else if (visible) setTimeout(function () { requestAnimationFrame(go); }, 60 + k * 120);
        r._go = go; vt._go = null;
      });
      bars._pending = !visible;
    }
    seg(h, VIEWS.map(function (v) { return v.name; }), function (n, i) { render(i); }, "Estimate");
    h.appendChild(note); h.appendChild(svg);
    h.appendChild(el("p", "fine", "Expected cases among 29,107,011 US births screened from 1999 to 2015, from the combined All of Us and gnomAD v4 carrier frequencies. The weighted view uses the ancestry mix of US births. Weighted tier 1 plus 2 is not shown; it also fell below the observed count (p < 0.05)."));
    render(0);
    whenVisible(h, function () { visible = true; render(cur); });
  }

  /* ---------- recurrent variants ---------- */
  function variants(h) {
    var D = [["c.612C>A", "p.(Asp204Glu)", 43, "8.7%", "Almost only admixed American in gnomAD", "c-mis"],
             ["c.61C>T", "p.(Arg21Ter)", 42, "8.5%", "16 times more frequent in admixed American than European", "c-trunc"],
             ["c.892G>C", "p.(Ala298Pro)", 39, "7.8%", "Almost only admixed American in gnomAD", "c-mis"],
             ["c.466-1G>C", "splice acceptor", 31, "6.2%", "Almost only admixed American in gnomAD", "c-splice"],
             ["c.272dup", "p.(Arg92LysfsTer26)", 20, "4.0%", "African participants only in gnomAD", "c-trunc"]];
    var rows = el("div", "rows"), rs = [];
    D.forEach(function (d) { var p = prow({ lab: d[0] + " <span style=\"color:var(--muted);font-weight:400\">" + d[1] + "</span>", sub: d[4], val: d[2] + " carriers", vsub: d[3] + " of tier 1+2 alleles", cls: d[5] }); rows.appendChild(p); rs.push([p, d[2] / 45 * 100]); });
    h.appendChild(rows);
    h.appendChild(el("div", "keyline", '<span><i style="--c:var(--warn)"></i>Truncating</span><span><i style="--c:var(--accent)"></i>Missense</span><span><i style="--c:var(--fold)"></i>Splice</span>'));
    whenVisible(h, function () { grow(rs, true); });
  }

  /* ---------- BUN forest ---------- */
  function bun(h) {
    var D = [["Tier 1", -1.1, -4.9, 2.9], ["Tier 1+2", -1.5, -5.0, 2.3], ["Tier 1+2+3", -1.8, -4.5, 1.0]];
    var W = 480, H = 190, L = 96, R = 20, MIN = -8, MAX = 6, x = function (v) { return L + (v - MIN) / (MAX - MIN) * (W - L - R); };
    var svg = sv("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Forest plot of blood urea nitrogen difference in carriers: about minus 1 to minus 2 percent in each tier, with intervals that include zero." });
    svg.style.width = "100%"; svg.style.height = "auto"; svg.style.display = "block"; svg.style.maxWidth = "640px";
    [-8, -4, 0, 4].forEach(function (t) { sv("line", { x1: x(t), x2: x(t), y1: 12, y2: 132, stroke: t === 0 ? "var(--fg)" : "var(--line)", "stroke-width": t === 0 ? 1.5 : 1 }, svg); var tx = sv("text", { x: x(t), y: 152, "text-anchor": "middle", "font-size": 12, fill: "var(--muted)" }, svg); tx.textContent = (t > 0 ? "+" : "") + t + "%"; });
    var at = sv("text", { x: (x(MIN) + x(MAX)) / 2, y: 178, "text-anchor": "middle", "font-size": 12, fill: "var(--muted)" }, svg); at.textContent = "Difference in BUN, carriers vs non-carriers";
    var gs = [];
    D.forEach(function (d, k) {
      var cy = 36 + k * 40, g = sv("g", { opacity: 0 }, svg);
      var t = sv("text", { x: L - 10, y: cy + 4, "text-anchor": "end", "font-size": 13, "font-weight": 600, fill: "var(--fg)" }, g); t.textContent = d[0];
      sv("line", { x1: x(d[2]), x2: x(d[3]), y1: cy, y2: cy, stroke: "var(--accent)", "stroke-width": 3, "stroke-linecap": "round" }, g);
      sv("circle", { cx: x(d[1]), cy: cy, r: 6, fill: "var(--accent)" }, g);
      gs.push(g);
    });
    h.appendChild(svg);
    whenVisible(h, function () { gs.forEach(function (g, k) { setTimeout(function () { g.style.transition = "opacity .5s"; g.setAttribute("opacity", 1); }, reduce ? 0 : k * 150); }); });
  }

  [["ureacycle", ureaCycle], ["arg-ancestry", ancestry], ["arg-share", share], ["arg-cases", cases], ["arg-variants", variants], ["arg-bun", bun]].forEach(function (p) { var h = host(p[0]); if (h) p[1](h); });
})();
