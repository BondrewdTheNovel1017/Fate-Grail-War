/* ---- the new Fuyuki, second pass: the ground layer (2.0 update 21). buildGround(P, city) adds what the town stands on:
   each district's ground material, sidewalks along town streets, crosswalks and stop lines at junctions, bridge decks,
   the river's stone embankments (a low bank inside the walls, a promenade on top, steps between) and the coast:
   a quay wall with bollards and a breakwater at the harbour, a beach and sea walls with wave blocks at Miyama South,
   cliffs and sea rocks round the Church headland, a pebble shore and a jetty at the temple lake.
   Free shapes (bands, shores) are ground only; walls are lines the engine can turn into rectangles in step 4.
   groundCheck lists every broken rule; the tests require none. ---- */
var GR = { walk: 30, xw: 26, low: 50, wall: 16, prom: 60, stepGap: 650, stepW: 60, beach: 260, cliff: 150, quayApron: 220, bollard: 150, shore: 40, sample: 25 };
// the ground each kind of district stands on
var GR_MAT = { business: 'concrete', harbour: 'urban', oldtown: 'earth', suburb: 'lawn', manors: 'lawn', fields: 'field', headland: 'grass', forest: 'moss' };
// which road classes get sidewalks, by district kind (Japanese lanes have none: walls come to the road)
var GR_WALK = { business: ['av', 'st', 'ln'], harbour: ['av', 'st'], oldtown: ['av', 'st'], suburb: ['av', 'st'] };
// the coast, from the harbour's east end round the south to the headland's west side (outline points)
var GR_COAST = { from: 12, to: 20, beach: [4000, 5900], mouth: 300 };
function grDist(P, x, y) { for (var i = 0; i < P.districts.length; i++) if (plInPoly(x, y, P.districts[i].poly)) return P.districts[i]; return null; }
function grLen(line) { var s = [0]; for (var i = 1; i < line.length; i++) s.push(s[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return s; }
function grAt(line, cum, s) {
  for (var i = 1; i < line.length; i++) if (s <= cum[i] || i === line.length - 1) { var a = line[i - 1], b = line[i], L = cum[i] - cum[i - 1] || 1, t = Math.max(0, Math.min(1, (s - cum[i - 1]) / L)); return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / L, ty: (b[1] - a[1]) / L }; }
}
// arc length of the point on a line nearest (x, y)
function grProj(line, cum, x, y) {
  var best = 1e9, bs = 0;
  for (var i = 0; i < line.length - 1; i++) { var a = line[i], b = line[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0, d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); if (d < best) { best = d; bs = cum[i] + t * Math.sqrt(L); } }
  return bs;
}
function grRectD(R, x, y) { var dx = Math.max(0, R.x0 - x, x - R.x1), dy = Math.max(0, R.y0 - y, y - R.y1); return Math.hypot(dx, dy); }
// everything the town built, flattened, with a bounding test for speed
function grThings(city) {
  var o = { lots: [], bld: [], fences: [], gardens: [], paths: [], trees: [], feats: [] };
  Object.keys(city).forEach(function (k) { var T = city[k]; Object.keys(o).forEach(function (q) { (T[q] || []).forEach(function (v) { o[q].push(v); }); }); });
  return o;
}
function buildGround(P, city) {
  if (!P.riverLine) planCheck(P);
  var Gd = { mats: [], walks: [], xwalks: [], stops: [], decks: [], banks: [], lowbanks: [], proms: [], steps: [], coast: [], seaPoly: null, rocks: [], blocks: [], bollards: [], piers: [], shore: null, dropped: 0 };
  var TH = grThings(city), rw = P.river.w / 2, roads = P.roads.filter(function (r) { return !r.hidden; });
  P.districts.forEach(function (d) { Gd.mats.push({ d: d.id, mat: GR_MAT[d.kind] || 'grass' }); });
  function overWater(x, y) { return plLineD(x, y, P.riverLine) < rw + 4; }
  // 1. sidewalks: runs of a road inside districts whose kind walks that class, off the bridges
  roads.forEach(function (r) {
    var run = null;
    function close() { if (run && run.length > 1) Gd.walks.push({ road: r.id, pts: run, hw: r.hw }); run = null; }
    r.line.forEach(function (p) {
      var d = grDist(P, p[0], p[1]), ok = d && GR_WALK[d.kind] && GR_WALK[d.kind].indexOf(r.c) >= 0;
      // a bridge carries the sidewalk across the river
      if (!d && run && plLineD(p[0], p[1], P.riverLine) < rw + GR.prom) ok = true;
      if (ok) { (run = run || []).push(p); } else close();
    });
    close();
  });
  Gd.walks.forEach(function (w) { w.cum = grLen(w.pts); });
  function walked(r, x, y) { return Gd.walks.some(function (w) { return w.road === r.id && plLineD(x, y, w.pts) < 2; }); }
  // 2. junctions: where two roads cross or one ends on another
  var J = [];
  for (var i = 0; i < roads.length; i++) for (var j = i + 1; j < roads.length; j++) {
    var A = roads[i], B = roads[j];
    if (['path', 'stair', 'track'].indexOf(A.c) >= 0 && ['path', 'stair', 'track'].indexOf(B.c) >= 0) continue;
    for (var a = 0; a < A.line.length - 1; a++) for (var b = 0; b < B.line.length - 1; b++) {
      var p = A.line[a], q = A.line[a + 1], u = B.line[b], v = B.line[b + 1];
      if (!plSegX(p, q, u, v)) continue;
      var den = (q[0] - p[0]) * (v[1] - u[1]) - (q[1] - p[1]) * (v[0] - u[0]), t = ((u[0] - p[0]) * (v[1] - u[1]) - (u[1] - p[1]) * (v[0] - u[0])) / den;
      J.push({ x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, r: [A, B] });
    }
    [[A, B], [B, A]].forEach(function (pr) { [pr[0].line[0], pr[0].line[pr[0].line.length - 1]].forEach(function (e) { if (plLineD(e[0], e[1], pr[1].line) <= pr[1].hw + 8) J.push({ x: e[0], y: e[1], r: [pr[0], pr[1]], end: pr[0] }); }); });
  }
  var JJ = []; J.forEach(function (k) { if (!JJ.some(function (m) { return Math.hypot(m.x - k.x, m.y - k.y) < 40 && m.r[0] === k.r[0] && m.r[1] === k.r[1]; })) JJ.push(k); });
  Gd.junctions = JJ.length;
  JJ.forEach(function (k) {
    [[k.r[0], k.r[1]], [k.r[1], k.r[0]]].forEach(function (pr) {
      var r = pr[0], o = pr[1], cum = r.cum || (r.cum = grLen(r.line)), s = grProj(r.line, cum, k.x, k.y), tot = cum[cum.length - 1];
      [-1, 1].forEach(function (dir) {
        var off = o.hw + GR.walk + GR.xw / 2 + 6, s2 = s + dir * off; if (s2 < 10 || s2 > tot - 10) return;
        var at = grAt(r.line, cum, s2); if (overWater(at.x, at.y)) return;
        // keep clear of any third road's junction area
        if (roads.some(function (z) { return z !== r && z !== o && plLineD(at.x, at.y, z.line) < z.hw + GR.walk + 10; })) return;
        if (walked(r, at.x, at.y) && (walked(o, k.x, k.y) || r.c === 'av' || r.c === 'st')) Gd.xwalks.push({ x: at.x, y: at.y, tx: at.tx, ty: at.ty, w: r.hw * 2 - 12, d: GR.xw, road: r.id });
        else if ((r.c === 'ln' || r.c === 'st') && PL_W[o.c] > PL_W[r.c]) {
          // a stop line on the side driving toward the junction (Japan keeps left)
          var vx = -dir * at.tx, vy = -dir * at.ty, lx = vy, ly = -vx, back = GR.xw / 2 + 4;
          Gd.stops.push({ x0: at.x - vx * back, y0: at.y - vy * back, x1: at.x - vx * back + lx * (r.hw - 6), y1: at.y - vy * back + ly * (r.hw - 6), road: r.id });
        }
      });
    });
  });
  // 3. bridge decks: every stretch of road (and the railway) over the river
  roads.concat(P.rail ? [{ id: 'rail', line: TW.railLine || plSmooth(P.rail.pts, true), hw: 30, rail: true }] : []).forEach(function (r) {
    var run = null; r.line.forEach(function (p, i) {
      var w = plLineD(p[0], p[1], P.riverLine) < rw + GR.prom;
      if (w) (run = run || (i ? [r.line[i - 1]] : [])).push(p); else if (run) { run.push(p); Gd.decks.push({ road: r.id, pts: run, hw: r.hw, rail: !!r.rail, walk: !r.rail && walked(r, run[1][0], run[1][1]) }); run = null; }
    });
    if (run) Gd.decks.push({ road: r.id, pts: run, hw: r.hw, rail: !!r.rail, walk: false });
  });
  // 4. the river: stone walls on both banks, a low bank inside them, a promenade on top, steps down
  var RL = P.riverLine, rcum = grLen(RL), rtot = rcum[rcum.length - 1], near = function (list, pad) { return list.filter(function (v) { return plLineD((v.x0 !== undefined ? (v.x0 + v.x1) / 2 : v.x), (v.y0 !== undefined ? (v.y0 + v.y1) / 2 : v.y), RL) < rw + GR.prom + pad; }); };
  var rB = near(TH.bld, 300), rL = near(TH.lots, 400), rF = near(TH.fences, 300);
  function clearAt(x, y, pad, lists) { return !lists.some(function (L) { return L.some(function (R) { return grRectD(R, x, y) < pad; }); }); }
  [-1, 1].forEach(function (side) {
    var wall = [], low = [], prom = null, lastStep = -1e9, onLand = function (x, y) { return plInPoly(x, y, P.outline); };
    for (var s = 0; s <= rtot; s += GR.sample) {
      var at = grAt(RL, rcum, s), nx = -at.ty * side, ny = at.tx * side, bx = at.x + nx * rw, by = at.y + ny * rw;
      if (!onLand(bx, by)) { if (prom) { Gd.proms.push(prom); prom = null; } continue; }
      wall.push([bx, by]); low.push([at.x + nx * (rw - GR.low), at.y + ny * (rw - GR.low)]);
      var px = at.x + nx * (rw + GR.prom / 2), py = at.y + ny * (rw + GR.prom / 2);
      var onRoad = roads.some(function (r) { return plLineD(px, py, r.line) < r.hw + 4; }) || (TW.railLine && plLineD(px, py, TW.railLine) < TW.rail);
      var ok = onLand(at.x + nx * (rw + GR.prom), at.y + ny * (rw + GR.prom)) && !onRoad && clearAt(px, py, GR.prom / 2 + 4, [rB, rL, rF]);
      if (ok) {
        (prom = prom || { side: side, pts: [] }).pts.push([px, py]);
        if (s - lastStep > GR.stepGap && prom.pts.length > 4) { lastStep = s; Gd.steps.push({ x: at.x + nx * (rw - GR.low / 2), y: at.y + ny * (rw - GR.low / 2), nx: nx, ny: ny, tx: at.tx, ty: at.ty, w: GR.stepW, len: GR.low + GR.wall }); }
      } else if (prom) { if (prom.pts.length > 1) Gd.proms.push(prom); prom = null; }
    }
    if (prom && prom.pts.length > 1) Gd.proms.push(prom);
    Gd.banks.push({ side: side, pts: wall }); Gd.lowbanks.push({ side: side, pts: low });
  });
  // 5. the coast
  var C = P.outline.slice(GR_COAST.from, GR_COAST.to + 1), ccum = grLen(C), ctot = ccum[ccum.length - 1];
  Gd.seaPoly = C.concat([[0, 5500], [0, 8800], [14200, 8800], [14200, 8200]]);
  var cnear = function (list) { return list.filter(function (v) { var x = v.x0 !== undefined ? (v.x0 + v.x1) / 2 : v.x, y = v.y0 !== undefined ? (v.y0 + v.y1) / 2 : v.y; return plLineD(x, y, C) < 700; }); };
  var cB = cnear(TH.bld), cL = cnear(TH.lots), cF = cnear(TH.fences), cG = cnear(TH.gardens), cP = cnear(TH.paths), cFe = cnear(TH.feats).filter(function (q) { return q.x0 !== undefined; });
  var cPk = TH.feats.filter(function (q) { return q.kind === 'park'; });
  function coastClear(x, y, pad) { return clearAt(x, y, pad, [cB, cL, cF, cG, cP, cFe]) && !roads.some(function (r) { return plLineD(x, y, r.line) < r.hw + pad; }) && !cPk.some(function (pk) { return plInPoly(x, y, pk.poly) || plPolyEdgeD(x, y, pk.poly) < pad; }); }
  var runs = [], cur = null, rnd = twRng(911);
  for (var s2 = 0; s2 <= ctot; s2 += GR.sample) {
    // the normal from points either side, so corners turn smoothly instead of folding the band
    var c = grAt(C, ccum, s2), ca = grAt(C, ccum, Math.max(0, s2 - 60)), cb = grAt(C, ccum, Math.min(ctot, s2 + 60)), tl = Math.hypot(cb.x - ca.x, cb.y - ca.y) || 1, nx2 = -(cb.y - ca.y) / tl, ny2 = (cb.x - ca.x) / tl;
    if (!plInPoly(c.x + nx2 * 30, c.y + ny2 * 30, P.outline)) { nx2 = -nx2; ny2 = -ny2; }
    var dd = grDist(P, c.x + nx2 * 40, c.y + ny2 * 40), kind = !dd ? 'cliff' : dd.kind === 'harbour' ? 'quay' : dd.kind === 'suburb' ? (c.x >= GR_COAST.beach[0] && c.x <= GR_COAST.beach[1] ? 'beach' : 'seawall') : dd.kind === 'headland' ? 'cliff' : 'seawall';
    if (Math.abs(plLineD(c.x, c.y, P.riverLine)) < rw + GR_COAST.mouth) kind = 'mouth';
    var want = kind === 'beach' ? GR.beach : kind === 'cliff' ? GR.cliff * (0.75 + rnd() * 0.5) : kind === 'quay' ? GR.quayApron : kind === 'seawall' ? 40 : 0, dep = 0;
    while (dep < want && coastClear(c.x + nx2 * (dep + 10), c.y + ny2 * (dep + 10), 14)) dep += 10;
    var pt = { x: c.x, y: c.y, nx: nx2, ny: ny2, d: dep, s: s2 };
    if (!cur || cur.kind !== kind) { if (cur) { cur.pts.push(pt); runs.push(cur); } cur = { kind: kind, pts: [] }; }
    cur.pts.push(pt);
  }
  if (cur) runs.push(cur);
  Gd.coast = runs;
  runs.forEach(function (R) {
    R.pts.forEach(function (p, i) {
      var sx = p.x - p.nx, sy = p.y - p.ny; // seaward is -n
      if (R.kind === 'quay' && i % Math.round(GR.bollard / GR.sample) === 0) Gd.bollards.push({ x: p.x + p.nx * 14, y: p.y + p.ny * 14, r: 7 });
      if (R.kind === 'seawall' && i % 3 === 0) for (var k = 0; k < 2; k++) Gd.blocks.push({ x: p.x - p.nx * (30 + k * 32 + rnd() * 10) + p.ny * (rnd() - 0.5) * 20, y: p.y - p.ny * (30 + k * 32 + rnd() * 10) - p.nx * (rnd() - 0.5) * 20, r: 14, a: rnd() * 6.28 });
      if (R.kind === 'cliff' && rnd() < 0.22) Gd.rocks.push({ x: p.x - p.nx * (30 + rnd() * 140), y: p.y - p.ny * (30 + rnd() * 140), r: 14 + rnd() * 30 });
    });
  });
  // 6. the temple lake: a pebble shore, a few boulders, a small jetty toward the temple
  var LK = P.lake; Gd.shore = { x: LK.x, y: LK.y, rx: LK.rx, ry: LK.ry, w: GR.shore };
  for (var k2 = 0; k2 < 14; k2++) { var an = k2 / 14 * 6.283 + rnd() * 0.3, ex = 1 + (GR.shore * 0.6) / LK.rx; Gd.rocks.push({ x: LK.x + Math.cos(an) * LK.rx * ex, y: LK.y + Math.sin(an) * LK.ry * (1 + (GR.shore * 0.6) / LK.ry), r: 8 + rnd() * 10, lake: true }); }
  Gd.piers.push({ pts: [[LK.x + 120, LK.y + LK.ry + GR.shore - 6], [LK.x + 120, LK.y + LK.ry - 90]], w: 36, wood: true });
  // 7. trees that stood where the ground now has a promenade, a beach, a cliff edge or the lake shore make way
  Object.keys(city).forEach(function (id) {
    var T = city[id], n0 = T.trees.length;
    T.trees = T.trees.filter(function (t) { return !grTreeOff(P, Gd, t); });
    Gd.dropped += n0 - T.trees.length;
  });
  return Gd;
}
// does a tree stand on ground the second pass keeps clear?
function grTreeOff(P, Gd, t) {
  var rw = P.river.w / 2;
  if (Gd.proms.some(function (p) { return plLineD(t.x, t.y, p.pts) < GR.prom / 2 + t.r; })) return true;
  var dr = plLineD(t.x, t.y, P.riverLine); if (dr < rw + t.r) return true;
  if (grCoastBand(Gd, t.x, t.y, t.r)) return true;
  var L = Gd.shore; if (Math.pow((t.x - L.x) / (L.rx + L.w + t.r), 2) + Math.pow((t.y - L.y) / (L.ry + L.w + t.r), 2) < 1) return true;
  return false;
}
// is (x, y) within pad of a beach, cliff or seawall band (or seaward of the coast)?
function grCoastBand(Gd, x, y, pad) {
  for (var i = 0; i < Gd.coast.length; i++) { var R = Gd.coast[i]; for (var j = 0; j < R.pts.length; j++) { var p = R.pts[j]; if (Math.abs(p.x - x) > 400 || Math.abs(p.y - y) > 400) continue; var ax = x - p.x, ay = y - p.y, along = ax * p.ny - ay * p.nx, inw = ax * p.nx + ay * p.ny; if (Math.abs(along) <= GR.sample / 2 + 2 && inw < p.d + pad) return true; } }
  return false;
}
/* ---------- the ground's rules ---------- */
function groundCheck(P, city, Gd) {
  var bad = [], TH = grThings(city), rw = P.river.w / 2, roads = P.roads.filter(function (r) { return !r.hidden; });
  function no(rule, msg) { bad.push(rule + ': ' + msg); }
  var R2 = function (v) { return Math.round(v); };
  // sidewalks: nothing built on them (poles are fine: they stand in the verge)
  Gd.walks.forEach(function (w) {
    for (var s = 0; s < w.cum[w.cum.length - 1]; s += 40) { var a = grAt(w.pts, w.cum, s); [-1, 1].forEach(function (sd) { var x = a.x - a.ty * sd * (w.hw + GR.walk / 2), y = a.y + a.tx * sd * (w.hw + GR.walk / 2); TH.bld.forEach(function (B) { if (grRectD(B, x, y) < 1) no('walk', 'a building at ' + R2((B.x0 + B.x1) / 2) + ',' + R2((B.y0 + B.y1) / 2) + ' stands on the ' + w.road + ' sidewalk'); }); }); }
  });
  // crosswalks lie on their road, never over the water
  Gd.xwalks.forEach(function (z) { var r = roads.filter(function (q) { return q.id === z.road; })[0]; if (!r || plLineD(z.x, z.y, r.line) > 3) no('xwalk', 'crosswalk at ' + R2(z.x) + ',' + R2(z.y) + ' is off its road'); if (plLineD(z.x, z.y, P.riverLine) < rw) no('xwalk', 'crosswalk at ' + R2(z.x) + ',' + R2(z.y) + ' is over the river'); });
  // the promenade: clear of buildings, lots, fences and trees
  Gd.proms.forEach(function (p) { p.pts.forEach(function (q) {
    if (TH.bld.some(function (B) { return grRectD(B, q[0], q[1]) < GR.prom / 2; }) || TH.lots.some(function (L) { return grRectD(L, q[0], q[1]) < GR.prom / 2; })) no('promenade', 'the promenade at ' + q.map(R2) + ' runs into a lot');
    if (TH.trees.some(function (t) { return Math.hypot(t.x - q[0], t.y - q[1]) < GR.prom / 2 + t.r - 1; })) no('promenade', 'a tree stands on the promenade at ' + q.map(R2));
  }); });
  if (!Gd.proms.length) no('promenade', 'the river has no promenade');
  if (Gd.steps.length < 4) no('steps', 'only ' + Gd.steps.length + ' flights of steps down to the river');
  Gd.steps.forEach(function (st) { var d = plLineD(st.x, st.y, P.riverLine); if (d < rw - GR.low - 2 || d > rw + 2) no('steps', 'steps at ' + R2(st.x) + ',' + R2(st.y) + ' do not reach the low bank'); });
  // the coast: nothing built or grown on the beach, cliff edge or sea wall; every stretch has its edge
  TH.bld.concat(TH.lots).forEach(function (B) { var cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2; if (grCoastBand(Gd, cx, cy, -4) || twRectPts(B, 20).some(function (p) { return grCoastBand(Gd, p[0], p[1], 0); })) no('coast', 'a lot or building at ' + R2(cx) + ',' + R2(cy) + ' stands on the shore'); });
  TH.trees.forEach(function (t) { if (grCoastBand(Gd, t.x, t.y, t.r - 2)) no('coast', 'a tree at ' + R2(t.x) + ',' + R2(t.y) + ' grows on the shore'); });
  ['quay', 'beach', 'seawall', 'cliff'].forEach(function (k) { if (!Gd.coast.some(function (R) { return R.kind === k && R.pts.length > 4; })) no('coast', 'the coast has no ' + k); });
  var beach = Gd.coast.filter(function (R) { return R.kind === 'beach'; }).reduce(function (m, R) { return Math.max(m, R.pts.reduce(function (a, p) { return Math.max(a, p.d); }, 0)); }, 0);
  if (beach < 120) no('coast', 'the beach is only ' + beach + ' deep');
  openCheck(P, city).forEach(function (m) { bad.push(m); });
  return bad.filter(function (m, i) { return bad.indexOf(m) === i; });
}
