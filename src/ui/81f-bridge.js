/* ---- Fuyuki Bridge, the city's landmark: a great red steel arch over the Mion (where Rider's chariot met the
   golden ship). Seen from above, its two arch ribs run along the deck on either side, widest at the crown, which is
   nearest the eye, and casting long shadows on the deck and the water; hangers drop from them to the deck, and
   high over the road the lateral bracing crosses between the ribs (drawn over the fighters, fading as they pass
   beneath). The ribs spring from stone piers on the river banks. ---- */
var FBR = { col: '#b8282e', hi: '#e8564a', dark: '#5e1216', gap: 34, wMin: 22, wMax: 46, brace: 0.68, every: 150 };
function fbGeom(D) {
  if (D._fb !== undefined) return D._fb; D._fb = null;
  var B = PLAN && PLAN.bridges && PLAN.bridges.filter(function (b) { return b.name === 'Fuyuki Bridge'; })[0]; if (!B || !D.ground || !D.river) return null;
  var S = D.S || 1, bx = B.x * S, by = B.y * S, best = null, bd = 1e9;
  D.ground.decks.forEach(function (d) { if (d.rail) return; for (var i = 1; i < d.pts.length; i++) { var a = d.pts[i - 1], b = d.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = Math.max(0, Math.min(1, ((bx - a[0]) * dx + (by - a[1]) * dy) / (l * l))), px = a[0] + dx * u, py = a[1] + dy * u, q = Math.hypot(px - bx, py - by); if (q < bd) { bd = q; best = { d: d, tx: dx / l, ty: dy / l, px: px, py: py }; } } });
  if (!best || bd > 600) return null;
  // the river's centre line where the deck crosses it
  var L = D.river.line, cx = best.px, cy = best.py, rd = 1e9;
  L.forEach(function (p) { var q = Math.abs((p[0] - best.px) * best.ty - (p[1] - best.py) * best.tx); if (q < rd && Math.abs((p[0] - best.px) * best.tx + (p[1] - best.py) * best.ty) < D.river.w * 2) { rd = q; cx = p[0]; cy = p[1]; } });
  var s0 = (cx - best.px) * best.tx + (cy - best.py) * best.ty; cx = best.px + best.tx * s0; cy = best.py + best.ty * s0;
  var o = best.d.hw + (best.d.walk ? 60 : 0) + FBR.gap;
  return (D._fb = { x: cx, y: cy, tx: best.tx, ty: best.ty, nx: -best.ty, ny: best.tx, L: D.river.w / 2 + 170, o: o });
}
function fbPt(F, s, o) { return [F.x + F.tx * s + F.nx * o, F.y + F.ty * s + F.ny * o]; }
function fbW(F, s) { var u = s / F.L; return FBR.wMin + (FBR.wMax - FBR.wMin) * (1 - u * u); }
function fbH(F, s) { var u = s / F.L; return 1 - u * u; }
function fbPoly(g, pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
// one arch rib on side k (-1 or 1): a box-truss arch drawn as two chords with diagonals between
function fbRib(g, F, k, shadow) {
  var N = 48, inner = [], outer = [], sh = 120;
  for (var i = 0; i <= N; i++) { var s = -F.L + 2 * F.L * i / N, w = fbW(F, s), h = shadow ? fbH(F, s) * sh : 0, a = fbPt(F, s, k * (F.o - w / 2)), b = fbPt(F, s, k * (F.o + w / 2)); inner.push([a[0] + h * 0.55, a[1] + h]); outer.push([b[0] + h * 0.55, b[1] + h]); }
  if (shadow) { fbPoly(g, inner.concat(outer.slice().reverse())); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill(); return; }
  fbPoly(g, inner.concat(outer.slice().reverse()));
  var c0 = fbPt(F, 0, k * (F.o - FBR.wMax / 2)), c1 = fbPt(F, 0, k * (F.o + FBR.wMax / 2)), gr = g.createLinearGradient(c0[0], c0[1], c1[0], c1[1]);
  gr.addColorStop(0, k < 0 ? FBR.hi : FBR.col); gr.addColorStop(0.5, FBR.col); gr.addColorStop(1, k < 0 ? FBR.col : FBR.dark); g.fillStyle = gr; g.fill();
  g.strokeStyle = FBR.dark; g.lineWidth = 3; g.stroke();
  // the truss: chords and diagonals
  var mid = function (s, f) { var w = fbW(F, s); return fbPt(F, s, k * (F.o - w / 2 + w * f)); };
  g.strokeStyle = 'rgba(70,10,14,.75)'; g.lineWidth = 2.2;
  [0.22, 0.78].forEach(function (f) { g.beginPath(); for (var i = 0; i <= N; i++) { var p = mid(-F.L + 2 * F.L * i / N, f); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.stroke(); });
  g.beginPath(); var st = 34, n = Math.floor(2 * F.L / st);
  for (var j = 0; j < n; j++) { var sa = -F.L + j * st, sb = sa + st, p0 = mid(sa, j % 2 ? 0.22 : 0.78), p1 = mid(sb, j % 2 ? 0.78 : 0.22); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); }
  g.stroke();
  // the light catching its top edge, brightest at the crown
  g.strokeStyle = 'rgba(255,170,150,.55)'; g.lineWidth = 2; g.beginPath();
  for (var q = 0; q <= N; q++) { var s2 = -F.L + 2 * F.L * q / N, w2 = fbW(F, s2), p2 = fbPt(F, s2, k * (F.o - w2 / 2 + 3)); if (q) g.lineTo(p2[0], p2[1]); else g.moveTo(p2[0], p2[1]); }
  g.stroke();
}
function fbPier(g, F, s) {
  var w = FBR.wMin + 34, h = 110, d = s < 0 ? -1 : 1;
  [-1, 1].forEach(function (k) {
    var c = [fbPt(F, s - d * h * 0.2, k * F.o), 0];
    var p = [fbPt(F, s - d * h * 0.5, k * (F.o - w / 2)), fbPt(F, s + d * h * 0.5, k * (F.o - w / 2)), fbPt(F, s + d * h * 0.5, k * (F.o + w / 2)), fbPt(F, s - d * h * 0.5, k * (F.o + w / 2))];
    fbPoly(g, p.map(function (q) { return [q[0] + 10, q[1] + 14]; })); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill();
    fbPoly(g, p); g.fillStyle = '#a7a296'; g.fill(); g.strokeStyle = '#5f5b52'; g.lineWidth = 3; g.stroke();
    var b = fbPt(F, s, k * F.o); g.fillStyle = '#7d7a70'; g.beginPath(); g.arc(b[0], b[1], w * 0.32, 0, 6.283); g.fill();
    void c;
  });
}
function fbHangers(g, F) {
  g.fillStyle = '#3a0c10';
  for (var s = -F.L * 0.86; s <= F.L * 0.86; s += 46) [-1, 1].forEach(function (k) { var w = fbW(F, s), p = fbPt(F, s, k * (F.o - w / 2 - 4)); g.beginPath(); g.arc(p[0], p[1], 3.2, 0, 6.283); g.fill(); });
}
// the overhead bracing: struts across between the ribs, and diagonals crossing between them
function fbBrace(g, F, a) {
  var lim = F.L * FBR.brace, n = Math.round(2 * lim / FBR.every), st = 2 * lim / n;
  g.save(); g.globalAlpha = a; g.lineCap = 'round';
  var at = function (s, k) { return fbPt(F, s, k * F.o); };
  for (var pass = 0; pass < 2; pass++) {
    g.strokeStyle = pass ? FBR.col : 'rgba(0,0,0,.35)'; g.lineWidth = pass ? 7 : 9;
    var off = pass ? 0 : 6;
    g.beginPath();
    for (var i = 0; i <= n; i++) { var s = -lim + i * st, p = at(s, -1), q = at(s, 1); g.moveTo(p[0] + off, p[1] + off); g.lineTo(q[0] + off, q[1] + off); }
    for (var j = 0; j < n; j++) { var sa = -lim + j * st, sb = sa + st, p1 = at(sa, -1), q1 = at(sb, 1), p2 = at(sa, 1), q2 = at(sb, -1); g.moveTo(p1[0] + off, p1[1] + off); g.lineTo(q1[0] + off, q1[1] + off); g.moveTo(p2[0] + off, p2[1] + off); g.lineTo(q2[0] + off, q2[1] + off); }
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,160,140,.5)'; g.lineWidth = 2.5; g.beginPath();
  for (var r = 0; r <= n; r++) { var s3 = -lim + r * st, p3 = at(s3, -1), q3 = at(s3, 1); g.moveTo(p3[0], p3[1] - 3); g.lineTo(q3[0], q3[1] - 3); }
  g.stroke();
  // the ribs pass over the bracing ends: redraw their crown so the joints sit right
  g.restore();
}
var nfItems0 = nfItems;
nfItems = function (D) {
  var it = nfItems0(D), F = fbGeom(D); if (!F) return it;
  var r = F.L + 200, bb = [F.x - r, F.y - r, F.x + r, F.y + r];
  it.push({ L: 8.65, bb: bb, f: function (g) { fbRib(g, F, -1, true); fbRib(g, F, 1, true); } });
  it.push({ L: 8.7, bb: bb, f: function (g) { fbPier(g, F, -F.L); fbPier(g, F, F.L); fbRib(g, F, -1); fbRib(g, F, 1); fbHangers(g, F); } });
  it.push({ L: 8.75, bb: bb, f: function (g) { if (!G) fbBrace(g, F, 1); } }); // map pictures with no war running show the bracing too
  it.sort(function (a, b) { return a.L - b.L; });
  return it;
};
var drawOverhead0 = drawOverhead;
drawOverhead = function (g) {
  drawOverhead0(g);
  if (!G || !MAPS.nf || MAP !== MAPS.nf) return; var F = fbGeom(MAP.data); if (!F) return;
  var vz = VIEW.zoom || 1; if (Math.abs(VIEW.cx - F.x) > VW / 2 / vz + F.L + 200 || Math.abs(VIEW.cy - F.y) > VH / 2 / vz + F.L + 200) return;
  var lim = F.L * FBR.brace, under = G.f.some(function (f) { if (f.st === 'dead' || !visL(f)) return false; var s = (f.x - F.x) * F.tx + (f.y - F.y) * F.ty, o = (f.x - F.x) * F.nx + (f.y - F.y) * F.ny; return Math.abs(s) < lim + 40 && Math.abs(o) < F.o + 30; });
  F._a = F._a === undefined ? 1 : F._a + ((under ? 0.4 : 1) - F._a) * 0.12;
  fbBrace(g, F, F._a);
};
