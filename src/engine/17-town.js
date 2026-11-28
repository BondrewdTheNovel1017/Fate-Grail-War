/* ---- the new Fuyuki, step 2 (2.0 update 21): building a district on the plan.
   buildTown(P, did, seed) cuts lots along the district's roads (each lot's front on its road, behind a verge for poles),
   puts a building on each (houses with a front yard, an L wing now and then; shops in rows on avenues and the arcade),
   a door on the side that faces the road and a path from it to the street, a fence, hedge or wall around the lot with a
   gate where the path leaves, trees in yards, props by the doors, poles along the lanes, and gardens and groves in the
   block interiors. Canon homes and plots get their own buildings (TW_SITE). Everything is an axis-aligned rectangle
   or circle so the engine's collision keeps working. townCheck(P, T) lists every broken rule. ---- */
var TW = { verge: 30, poleGap: 330, minDepth: 140, minShop: 110, minW: 150 };
var TW_KIND = {
  oldtown: { shopRoof: 'machiya', house: [200, 290], depth: [190, 250], shop: [130, 190], shopDepth: [150, 190], fy: [40, 70], side: [16, 32], lwing: 0.35, tree: 0.6, fence: ['wall', 'wall', 'hedge', 'fence'], roof: 'kawara' }
};
function twRng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function twBetween(r, a) { return a[0] + r() * (a[1] - a[0]); }
function twOverlap(a, b, pad) { pad = pad || 0; return a.x0 < b.x1 + pad && a.x1 > b.x0 - pad && a.y0 < b.y1 + pad && a.y1 > b.y0 - pad; }
function twRectPts(R, step) { var o = []; for (var x = R.x0; x <= R.x1 + 0.1; x += step) o.push([x, R.y0], [x, R.y1]); for (var y = R.y0; y <= R.y1 + 0.1; y += step) o.push([R.x0, y], [R.x1, y]); o.push([(R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2]); return o; }
// where a road's centre line crosses the vertical line x (or horizontal line y), nearest to `near`
function twRoadAt(line, v, axis, near) {
  var best = null;
  for (var i = 0; i < line.length - 1; i++) {
    var a = line[i], b = line[i + 1], u0 = axis ? a[1] : a[0], u1 = axis ? b[1] : b[0];
    if ((v < Math.min(u0, u1)) || (v > Math.max(u0, u1)) || u0 === u1) continue;
    var t = (v - u0) / (u1 - u0), w = axis ? a[0] + (b[0] - a[0]) * t : a[1] + (b[1] - a[1]) * t;
    if (best === null || Math.abs(w - near) < Math.abs(best - near)) best = w;
  }
  return best;
}
// canon homes and plots: hand-placed buildings inside their lot (offsets from the lot centre), gate side toward the front road
var TW_SITE = {
  emiya: { wall: 'wall', bld: [{ x: -60, y: 50, w: 280, h: 130, roof: 'kawara', door: true }, { x: -155, y: -70, w: 90, h: 110, roof: 'kawara', name: 'wing' }, { x: 175, y: -30, w: 150, h: 120, roof: 'dojo', name: 'dojo' }, { x: 225, y: -150, w: 70, h: 60, roof: 'kura', name: 'storehouse' }] }
};
function buildTown(P, did, seed) {
  if (!P.sites[0].front) planCheck(P);
  var d = P.districts.filter(function (q) { return q.id === did; })[0], K = TW_KIND[d.kind], r = twRng(seed || 7);
  var T = { did: did, lots: [], bld: [], paths: [], fences: [], trees: [], props: [], poles: [], gardens: [], feats: [] };
  // shops claim the street fronts first (arcade, avenues, streets), then the lanes fill with houses
  var ORD = { arcade: 0, av: 1, st: 2, ln: 3 };
  var roads = P.roads.filter(function (q) { return !q.hidden && ORD[q.c] !== undefined; }).sort(function (a, b) { return ORD[a.c] - ORD[b.c]; });
  var blockers = P.roads.filter(function (q) { return !q.hidden; });
  function landOK(R, pad, keepOpen) {
    var pts = twRectPts(R, 20);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (!plInPoly(p[0], p[1], d.poly) || !plInPoly(p[0], p[1], P.outline)) return false;
      if (plLineD(p[0], p[1], P.riverLine) < P.river.w / 2 + 40) return false;
      for (var j = 0; j < blockers.length; j++) if (plLineD(p[0], p[1], blockers[j].line) < blockers[j].hw + (pad === undefined ? TW.verge - 2 : pad)) return false;
    }
    if (P.sites.some(function (s) { return twOverlap(R, { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2 }, 20); })) return false;
    if (!keepOpen && (P.open || []).some(function (o) { var dx = Math.max(0, R.x0 - o.x, o.x - R.x1), dy = Math.max(0, R.y0 - o.y, o.y - R.y1); return Math.hypot(dx, dy) < o.r + 10; })) return false;
    return true;
  }
  function freeOfLots(R) { return !T.lots.some(function (L) { return twOverlap(R, L, -1); }); }
  // 1. lots along every road, both sides
  roads.forEach(function (rd) {
    var shop = rd.c === 'av' || rd.c === 'st' || rd.c === 'arcade', line = rd.line, total = 0, segs = [];
    for (var i = 0; i < line.length - 1; i++) { var L = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); segs.push([total, L, i]); total += L; }
    function at(s) { for (var k = 0; k < segs.length; k++) if (s <= segs[k][0] + segs[k][1] || k === segs.length - 1) { var g = segs[k], t = Math.min(1, (s - g[0]) / (g[1] || 1)), a = line[g[2]], b = line[g[2] + 1]; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / (g[1] || 1), ty: (b[1] - a[1]) / (g[1] || 1) }; } }
    [-1, 1].forEach(function (side) {
      var s = 20 + r() * 40;
      while (s < total - 40) {
        var p = at(s), horiz = Math.abs(p.tx) >= Math.abs(p.ty), w = Math.round(twBetween(r, shop ? K.shop : K.house)), D = Math.round(twBetween(r, shop ? K.shopDepth : K.depth));
        var dir = horiz ? (p.tx >= 0 ? 1 : -1) : (p.ty >= 0 ? 1 : -1), u0 = (horiz ? p.x : p.y), u1 = u0 + dir * w, lo = Math.min(u0, u1), hi = Math.max(u0, u1);
        // the road edge along the lot's front, on this side (side -1: left of travel)
        var nside = horiz ? (p.tx >= 0 ? -side : side) : (p.ty >= 0 ? side : -side), edge = null;
        for (var v = lo; v <= hi + 0.1; v += 20) { var c = twRoadAt(line, v, horiz ? 0 : 1, horiz ? p.y : p.x); if (c === null) { edge = null; break; } var e = c + nside * rd.hw; edge = edge === null ? e : (nside > 0 ? Math.max(edge, e) : Math.min(edge, e)); }
        var placed = false;
        if (edge !== null) {
          var f0 = edge + nside * (TW.verge + 8); // a little slack: a curving road comes closer to a lot's corner than to its middle
          for (var dd = D; dd >= (shop ? TW.minShop : TW.minDepth); dd -= 20) {
            var a0 = f0, a1 = f0 + nside * dd, R = horiz ? { x0: lo, x1: hi, y0: Math.min(a0, a1), y1: Math.max(a0, a1) } : { x0: Math.min(a0, a1), x1: Math.max(a0, a1), y0: lo, y1: hi };
            if (landOK(R) && freeOfLots(R)) { R.road = rd.id; R.face = horiz ? (nside > 0 ? 'n' : 's') : (nside > 0 ? 'w' : 'e'); R.shop = shop; R.w = R.x1 - R.x0; R.h = R.y1 - R.y0; T.lots.push(R); placed = true; break; }
          }
        }
        s += placed ? w : 40;
      }
    });
  });
  // 2. buildings, doors, paths, fences, trees and props on every lot
  T.lots.forEach(function (L) {
    var f = L.face, sideG = L.shop ? 0 : twBetween(r, K.side), fy = L.shop ? 12 : twBetween(r, K.fy), across = (f === 'n' || f === 's') ? L.w : L.h, deep = (f === 'n' || f === 's') ? L.h : L.w;
    var bw = across - 2 * sideG, bd = Math.min(deep - fy - (L.shop ? 10 : 34), L.shop ? deep - fy - 10 : twBetween(r, [140, 185]));
    function rect(off0, off1, a0, a1) { // offsets measured from the front edge (depth) and from the lot's left edge looking from the road (across)
      var R;
      if (f === 'n') R = { x0: L.x0 + a0, x1: L.x0 + a1, y0: L.y0 + off0, y1: L.y0 + off1 };
      else if (f === 's') R = { x0: L.x0 + a0, x1: L.x0 + a1, y0: L.y1 - off1, y1: L.y1 - off0 };
      else if (f === 'w') R = { x0: L.x0 + off0, x1: L.x0 + off1, y0: L.y0 + a0, y1: L.y0 + a1 };
      else R = { x0: L.x1 - off1, x1: L.x1 - off0, y0: L.y0 + a0, y1: L.y0 + a1 };
      return R;
    }
    L.wing = !L.shop && r() < K.lwing;
    var main = rect(fy, fy + (L.wing ? bd * 0.62 : bd), sideG, sideG + bw);
    main.roof = L.shop ? (K.shopRoof || 'flat') : K.roof; main.lot = L; main.face = f; T.bld.push(main); L.b = [main];
    if (L.wing) { var left = r() < 0.5, ww = bw * twBetween(r, [0.42, 0.55]); var wing = rect(fy + bd * 0.62, fy + bd, left ? sideG : sideG + bw - ww, left ? sideG + ww : sideG + bw); wing.roof = K.roof; wing.lot = L; wing.face = f; wing.wing = true; T.bld.push(wing); L.b.push(wing); }
    // door on the front face, path to the lot's front edge, gate in the fence
    var dc = across / 2 + (L.shop ? 0 : twBetween(r, [-bw * 0.22, bw * 0.22])), pw = L.shop ? 40 : 26;
    var door = rect(fy - 2, fy + 2, dc - pw / 2, dc + pw / 2); door.lot = L; L.door = door;
    if (!L.shop) { var path = rect(0, fy, dc - pw / 2, dc + pw / 2); path.lot = L; T.paths.push(path); L.path = path; }
    if (!L.shop) {
      var ft = K.fence[Math.floor(r() * K.fence.length)]; L.fence = ft;
      var gate = [dc - pw / 2 - 6, dc + pw / 2 + 6];
      // front edge in two pieces around the gate, then the sides and the back
      [[0, 0, 0, gate[0]], [0, 0, gate[1], across], [0, deep, 0, 0], [0, deep, across, across], [deep, deep, 0, across]].forEach(function (q) {
        var A = rect(q[0], q[1], q[2], q[3]); if (A.x1 - A.x0 < 1 && A.y1 - A.y0 < 1) return;
        T.fences.push({ x0: A.x0, y0: A.y0, x1: A.x1, y1: A.y1, kind: ft, lot: L });
      });
      // trees in the yard, clear of the house, the path and the fence
      var nt = r() < K.tree ? (r() < 0.4 ? 2 : 1) : 0;
      for (var k = 0, tries = 0; k < nt && tries < 30; tries++) {
        var tr = Math.round(twBetween(r, [16, 26])), tx = L.x0 + tr + 6 + r() * (L.w - 2 * tr - 12), ty = L.y0 + tr + 6 + r() * (L.h - 2 * tr - 12);
        if (L.b.some(function (b) { return twOverlap({ x0: tx, x1: tx, y0: ty, y1: ty }, b, tr + 10); }) || twOverlap({ x0: tx, x1: tx, y0: ty, y1: ty }, path, tr + 8)) continue;
        if (T.trees.some(function (o) { return Math.hypot(o.x - tx, o.y - ty) < o.r + tr + 4; })) continue;
        T.trees.push({ x: tx, y: ty, r: tr, lot: L }); k++;
      }
      // props by the door: potted plants, now and then a bicycle
      var c2 = rect(fy - 14, fy - 4, dc + pw / 2 + 4, dc + pw / 2 + 14); T.props.push({ kind: 'pot', x: (c2.x0 + c2.x1) / 2, y: (c2.y0 + c2.y1) / 2, r: 5, lot: L });
      if (r() < 0.3) { var bk = rect(fy - 16, fy - 6, dc - pw / 2 - 40, dc - pw / 2 - 8); T.props.push({ kind: 'bike', x0: bk.x0, y0: bk.y0, x1: bk.x1, y1: bk.y1, lot: L }); }
    } else if (L.road !== 'arcade' && r() < 0.08) {
      var vm = rect(-TW.verge + 4, -TW.verge + 20, across - 34, across - 8); T.props.push({ kind: 'vending', x0: vm.x0, y0: vm.y0, x1: vm.x1, y1: vm.y1, lot: L });
    }
  });
  // 3. canon homes and plots in this district: their own walls and buildings, the gate toward the front road
  P.sites.filter(function (s) { return s.d === did; }).forEach(function (s) {
    var L = { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2, w: s.w, h: s.h, site: s.id };
    var rd = P.roads.filter(function (q) { return q.id === s.front; })[0], cx = s.x, cy = s.y, best = 1e9;
    [['n', s.x, L.y0], ['s', s.x, L.y1], ['w', L.x0, s.y], ['e', L.x1, s.y]].forEach(function (q) { var dd = plLineD(q[1], q[2], rd.line); if (dd < best) { best = dd; L.face = q[0]; } });
    T.lots.push(L);
    var spec = TW_SITE[s.id] || { wall: 'wall', bld: [{ x: 0, y: 0, w: s.w - 90, h: s.h - 110, roof: K.roof, door: true }] }, flip = { n: [1, 1], s: [1, -1], w: [1, 1], e: [-1, 1] }[L.face];
    L.b = [];
    spec.bld.forEach(function (q) {
      var ox = q.x, oy = q.y, ww = q.w, hh = q.h;
      if (L.face === 'n') oy = -oy; // specs are drawn with the gate to the south; turn them to the front
      if (L.face === 'w' || L.face === 'e') { var t = ox; ox = (L.face === 'w' ? oy : -oy); oy = t; t = ww; ww = hh; hh = t; }
      var B = { x0: cx + ox - ww / 2, x1: cx + ox + ww / 2, y0: cy + oy - hh / 2, y1: cy + oy + hh / 2, roof: q.roof, name: q.name, lot: L, face: L.face, site: s.id };
      T.bld.push(B); L.b.push(B); if (q.door) L.main = B;
    });
    var m = L.main || L.b[0], gx = L.face === 'n' || L.face === 's' ? (m.x0 + m.x1) / 2 : (L.face === 'w' ? L.x0 : L.x1), gy = L.face === 'w' || L.face === 'e' ? (m.y0 + m.y1) / 2 : (L.face === 'n' ? L.y0 : L.y1), gw = 60;
    var P2 = L.face === 'n' ? { x0: gx - 20, x1: gx + 20, y0: L.y0, y1: m.y0 } : L.face === 's' ? { x0: gx - 20, x1: gx + 20, y0: m.y1, y1: L.y1 } : L.face === 'w' ? { x0: L.x0, x1: m.x0, y0: gy - 20, y1: gy + 20 } : { x0: m.x1, x1: L.x1, y0: gy - 20, y1: gy + 20 };
    P2.lot = L; T.paths.push(P2); L.path = P2; L.door = P2;
    var horizF = L.face === 'n' || L.face === 's', fy0 = L.face === 'n' ? L.y0 : L.y1, fx0 = L.face === 'w' ? L.x0 : L.x1;
    var segs = horizF ? [[L.x0, fy0, gx - gw / 2, fy0], [gx + gw / 2, fy0, L.x1, fy0], [L.x0, L.y0, L.x0, L.y1], [L.x1, L.y0, L.x1, L.y1], [L.x0, L.face === 'n' ? L.y1 : L.y0, L.x1, L.face === 'n' ? L.y1 : L.y0]]
      : [[fx0, L.y0, fx0, gy - gw / 2], [fx0, gy + gw / 2, fx0, L.y1], [L.x0, L.y0, L.x1, L.y0], [L.x0, L.y1, L.x1, L.y1], [L.face === 'w' ? L.x1 : L.x0, L.y0, L.face === 'w' ? L.x1 : L.x0, L.y1]];
    segs.forEach(function (q) { T.fences.push({ x0: Math.min(q[0], q[2]), y0: Math.min(q[1], q[3]), x1: Math.max(q[0], q[2]), y1: Math.max(q[1], q[3]), kind: spec.wall, lot: L }); });
    T.feats.push({ kind: 'gate', x: gx, y: gy, horiz: horizF, w: gw, site: s.id });
    // a few garden trees inside the walls
    for (var k = 0, tries = 0; k < 3 && tries < 40; tries++) {
      var tr = 22, tx = L.x0 + 40 + r() * (L.w - 80), ty = L.y0 + 40 + r() * (L.h - 80);
      if (L.b.some(function (b) { return twOverlap({ x0: tx, x1: tx, y0: ty, y1: ty }, b, tr + 12); }) || twOverlap({ x0: tx, x1: tx, y0: ty, y1: ty }, P2, tr + 10)) continue;
      T.trees.push({ x: tx, y: ty, r: tr, lot: L }); k++;
    }
  });
  // 4. open ground features: the shrine (hall at the far side, torii where its path meets the road)
  (P.open || []).filter(function (o) { return o.d === did; }).forEach(function (o) {
    if (/Shrine/.test(o.name)) {
      var best = null; blockers.forEach(function (rd) { var dd = plLineD(o.x, o.y, rd.line) - rd.hw; if (!best || dd < best.d) best = { d: dd, rd: rd }; });
      var ang = 0, bx = o.x, by = o.y; for (var a = 0; a < 6.283; a += 0.05) { var px = o.x + Math.cos(a) * (o.r + 10), py = o.y + Math.sin(a) * (o.r + 10), dd = plLineD(px, py, best.rd.line); if (dd < plLineD(bx, by, best.rd.line)) { bx = px; by = py; ang = a; } }
      var ex = o.x + Math.cos(ang) * (best.d + o.r * 0 + 0), hx = o.x - Math.cos(ang) * (o.r - 75), hy = o.y - Math.sin(ang) * (o.r - 75);
      T.bld.push({ x0: hx - 65, x1: hx + 65, y0: hy - 50, y1: hy + 50, roof: 'shrine', name: 'shrine hall', feature: o.name });
      var px0 = o.x + Math.cos(ang) * (o.r - 10), py0 = o.y + Math.sin(ang) * (o.r - 10), L2 = plLineD(px0, py0, best.rd.line) - best.rd.hw;
      var pe = { x: px0 + Math.cos(ang) * L2, y: py0 + Math.sin(ang) * L2 };
      T.paths.push({ x0: Math.min(hx, pe.x) - (Math.abs(Math.cos(ang)) > 0.5 ? 0 : 22), x1: Math.max(hx, pe.x) + (Math.abs(Math.cos(ang)) > 0.5 ? 0 : 22), y0: Math.min(hy, pe.y) - (Math.abs(Math.cos(ang)) > 0.5 ? 22 : 0), y1: Math.max(hy, pe.y) + (Math.abs(Math.cos(ang)) > 0.5 ? 22 : 0), stone: true, feature: o.name });
      // the shrine's grove: trees ringing the grounds, clear of roads, lots, its path and each other
      for (var ga = 0; ga < 6.283; ga += 0.32) {
        var gr = 26 + r() * 10, gd = o.r + gr + 8 + r() * 60, gx = o.x + Math.cos(ga) * gd, gy = o.y + Math.sin(ga) * gd, GR = { x0: gx - gr, x1: gx + gr, y0: gy - gr, y1: gy + gr };
        if (!landOK(GR, 30, true) || T.lots.some(function (L) { return twOverlap(GR, L, 6); }) || T.paths.some(function (pp) { return twOverlap(GR, pp, 8); }) || T.trees.some(function (t2) { return Math.hypot(t2.x - gx, t2.y - gy) < t2.r + gr + 4; })) continue;
        T.trees.push({ x: gx, y: gy, r: gr, grove: true });
      }
      T.feats.push({ kind: 'torii', x: o.x + Math.cos(ang) * (o.r - 30), y: o.y + Math.sin(ang) * (o.r - 30), ang: ang });
    }
  });
  // 5. poles along every lane and street, in the verge, a pole every TW.poleGap, wires between neighbours
  roads.forEach(function (rd) {
    if (rd.c === 'arcade') return;
    var line = rd.line, acc = 0, prev = null;
    for (var i = 0; i < line.length - 1; i++) {
      var a = line[i], b = line[i + 1], Ls = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / Ls, ty = (b[1] - a[1]) / Ls;
      for (var t = acc; t < Ls; t += TW.poleGap) {
        var px = a[0] + tx * t - ty * (rd.hw + 14), py = a[1] + ty * t + tx * (rd.hw + 14);
        if (!plInPoly(px, py, d.poly)) { prev = null; continue; }
        if (blockers.some(function (o) { return o !== rd && plLineD(px, py, o.line) < o.hw + 30; })) { prev = null; continue; }
        if (T.lots.some(function (L) { return twOverlap({ x0: px, x1: px, y0: py, y1: py }, L, 6); })) { prev = null; continue; }
        var pole = { x: px, y: py, prev: prev }; T.poles.push(pole); prev = pole;
      }
      acc = (acc - Ls) % TW.poleGap; if (acc < 0) acc += TW.poleGap;
    }
  });
  // 6. block interiors: what no lot reached becomes kitchen gardens and groves, never a stray house
  var xs = d.poly.map(function (p) { return p[0]; }), ys = d.poly.map(function (p) { return p[1]; });
  for (var gx2 = Math.min.apply(null, xs); gx2 < Math.max.apply(null, xs); gx2 += 120) for (var gy2 = Math.min.apply(null, ys); gy2 < Math.max.apply(null, ys); gy2 += 120) {
    var gw2 = 70 + r() * 70, gh2 = 60 + r() * 60, jx = (r() - 0.5) * 40, jy = (r() - 0.5) * 40;
    var G2 = { x0: gx2 + jx, y0: gy2 + jy, x1: gx2 + jx + gw2, y1: gy2 + jy + gh2 };
    if (!landOK(G2, 50) || T.lots.some(function (L) { return twOverlap(G2, L, 14); }) || T.gardens.some(function (o) { return twOverlap(G2, o, 12); })) continue;
    if (r() < 0.3) { G2.rows = gw2 > gh2 ? 'h' : 'v'; T.gardens.push(G2); continue; }
    if (r() < 0.25) continue;
    var tr2 = Math.round(twBetween(r, [24, 40])), cx2 = gx2 + 50 + (r() - 0.5) * 30, cy2 = gy2 + 50 + (r() - 0.5) * 30;
    T.trees.push({ x: cx2, y: cy2, r: tr2, grove: true });
  }
  return T;
}
/* ---------- the town's rules ---------- */
function townCheck(P, T) {
  var bad = [], d = P.districts.filter(function (q) { return q.id === T.did; })[0], blockers = P.roads.filter(function (q) { return !q.hidden; });
  function no(rule, msg) { bad.push(rule + ': ' + msg); }
  function nearRoad(R, pad) { var pts = twRectPts(R, 15); for (var i = 0; i < pts.length; i++) for (var j = 0; j < blockers.length; j++) if (plLineD(pts[i][0], pts[i][1], blockers[j].line) < blockers[j].hw + pad) return blockers[j]; return null; }
  function at(R) { return Math.round((R.x0 + R.x1) / 2) + ',' + Math.round((R.y0 + R.y1) / 2); }
  // every building: inside a lot (or a feature of open ground), off every road and the water, overlapping no other building
  T.bld.forEach(function (B, i) {
    if (!B.feature && !(B.lot && B.x0 >= B.lot.x0 - 0.5 && B.x1 <= B.lot.x1 + 0.5 && B.y0 >= B.lot.y0 - 0.5 && B.y1 <= B.lot.y1 + 0.5)) no('lot', 'building at ' + at(B) + ' is not inside a lot');
    var rr = nearRoad(B, 20); if (rr) no('road', 'building at ' + at(B) + ' is within 20 of ' + rr.name);
    if (plLineD((B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, P.riverLine) < P.river.w / 2 + 40) no('water', 'building at ' + at(B) + ' is at the river');
    T.bld.forEach(function (C, j) { if (j > i && twOverlap(B, C, 0) && !(B.lot && B.lot === C.lot && (B.wing || C.wing) && twOverlap(B, C, -1) === false)) { if (twOverlap(B, C, -1)) no('clip', 'buildings at ' + at(B) + ' and ' + at(C) + ' overlap'); } });
  });
  // every lot: has a building, its front on a road (within the verge and a little), a door facing that road and a path to it
  T.lots.forEach(function (L) {
    if (!L.b || !L.b.length) no('empty', 'lot at ' + at(L) + ' has no building');
    var fr = L.face === 'n' ? { x0: L.x0, x1: L.x1, y0: L.y0 - TW.verge - 10, y1: L.y0 } : L.face === 's' ? { x0: L.x0, x1: L.x1, y0: L.y1, y1: L.y1 + TW.verge + 10 } : L.face === 'w' ? { x0: L.x0 - TW.verge - 10, x1: L.x0, y0: L.y0, y1: L.y1 } : { x0: L.x1, x1: L.x1 + TW.verge + 10, y0: L.y0, y1: L.y1 };
    if (!L.site && !nearRoad(fr, 4)) no('frontage', 'lot at ' + at(L) + ' does not front a road on its ' + L.face + ' side');
    if (!L.shop && !L.path) no('path', 'lot at ' + at(L) + ' has no path to its door');
    if (L.path && (L.b || []).some(function (b) { return twOverlap(L.path, b, -1); })) no('path', 'the path at ' + at(L.path) + ' runs through a building');
    if (!L.site && L.b && L.b[0]) { var m = L.b[0], gap = L.face === 'n' ? m.y0 - L.y0 : L.face === 's' ? L.y1 - m.y1 : L.face === 'w' ? m.x0 - L.x0 : L.x1 - m.x1; if (gap > 90) no('setback', 'house at ' + at(m) + ' sits ' + Math.round(gap) + ' back from its street (max 90)'); }
    T.lots.forEach(function (M) { if (M !== L && twOverlap(L, M, -1)) no('clip', 'lots at ' + at(L) + ' and ' + at(M) + ' overlap'); });
  });
  // trees: clear of roads, paths, buildings, and each other
  T.trees.forEach(function (t) {
    var R = { x0: t.x - t.r, x1: t.x + t.r, y0: t.y - t.r, y1: t.y + t.r };
    var rr = nearRoad({ x0: t.x, x1: t.x, y0: t.y, y1: t.y }, t.r + 10); if (rr) no('tree', 'tree at ' + Math.round(t.x) + ',' + Math.round(t.y) + ' stands in ' + rr.name);
    if (T.paths.some(function (p) { return twOverlap(R, p, 4); })) no('tree', 'tree at ' + Math.round(t.x) + ',' + Math.round(t.y) + ' blocks a path');
    if (T.bld.some(function (b) { return twOverlap(R, b, 6); })) no('tree', 'tree at ' + Math.round(t.x) + ',' + Math.round(t.y) + ' grows into a building');
  });
  // fences never cross a path (gates are gaps), and never stand in a road
  T.fences.forEach(function (fz) {
    if (T.paths.some(function (p) { return p.lot && p.lot === fz.lot && twOverlap(fz, { x0: p.x0 + 3, x1: p.x1 - 3, y0: p.y0 + 3, y1: p.y1 - 3 }, 0); })) no('fence', 'fence at ' + at(fz) + ' blocks a path');
    var rr = nearRoad(fz, 2); if (rr) no('fence', 'fence at ' + at(fz) + ' stands in ' + rr.name);
  });
  // poles in the verge, never in the road
  T.poles.forEach(function (p) { var rr = nearRoad({ x0: p.x, x1: p.x, y0: p.y, y1: p.y }, 6); if (rr) no('pole', 'pole at ' + Math.round(p.x) + ',' + Math.round(p.y) + ' stands in ' + rr.name); });
  return bad.filter(function (m, i) { return bad.indexOf(m) === i; });
}
