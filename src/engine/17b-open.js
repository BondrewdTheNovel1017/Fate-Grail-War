/* ---- the new Fuyuki, second pass: open ground with shapes of its own (2.0 update 21).
   Parks are no longer circles: each grows a natural outline into the free ground around the plan's circle (lobes of
   different sizes, held back from roads, lots and water), with a winding loop path round an open lawn (the place to
   fight), entrance paths to the nearest roads, clumps of trees between the loop and the edge, flower beds, benches and
   lamps. Each has its own touch: the Ravine park a spring pond and a stream with footbridges, Midori park a playground,
   the cemetery graves in rows among cypresses, the rice fields paddies with dikes, Waver's clearing fallen logs.
   The Station plaza is a paved square with a fountain and planters. The Container terminal is laid out like a real one:
   warehouses along the land side, container stacks in blocks with lanes between and one open yard, gantry cranes on the
   quay, light towers. The Church forecourt is stone paving with lawns, a statue and lamps before the chapel.
   Everything that collides is still a rectangle or a circle; outlines, paths, streams and lawns are ground. ---- */
var TWO = { trail: 34, lawnKeep: 0.45, maxGrow: 1.5, edgePad: 30, loop: 0.7 };
function twK(R, kind) { R.kind = kind; return R; }
function twRectD(R, x, y) { var dx = Math.max(0, R.x0 - x, x - R.x1), dy = Math.max(0, R.y0 - y, y - R.y1); return Math.hypot(dx, dy); }
function twSegHit(a, b, c, d) {
  var den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (!den) return null;
  var t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: b[0] - a[0], ty: b[1] - a[1] } : null;
}
function twTrailD(trails, x, y) { var m = 1e9; for (var i = 0; i < trails.length; i++) { var q = trails[i]; if (x < q.bb[0] - 200 || x > q.bb[2] + 200 || y < q.bb[1] - 200 || y > q.bb[3] + 200) continue; m = Math.min(m, plLineD(x, y, q.pts) - q.w / 2); } return m; }
function twBB(pts) { var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }); return [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)]; }
function twOpen(P, T, C) {
  (P.open || []).filter(function (o) { return o.d === C.did; }).forEach(function (o) {
    if (o.rect && /Shrine/.test(o.name)) return; // the shrine precinct is built in buildTown
    if (o.plaza) return twPlaza(P, T, C, o);
    if (o.terminal) return twTerminal(P, T, C, o);
    if (o.forecourt) return twForecourt(P, T, C, o);
    if (!o.rect) twPark(P, T, C, o);
  });
}
// a rectangle of open ground in its own frame: u from the entrance side inward, v across
function twFrame(o, side) {
  var W2 = o.rect[0] / 2, H2 = o.rect[1] / 2;
  var f = {
    side: side, depth: (side === 'w' || side === 'e') ? 2 * W2 : 2 * H2, half: (side === 'w' || side === 'e') ? H2 : W2,
    sp: function (u, v) { if (side === 'w') return [o.x - W2 + u, o.y + v]; if (side === 'e') return [o.x + W2 - u, o.y - v]; if (side === 'n') return [o.x - v, o.y - H2 + u]; return [o.x + v, o.y + H2 - u]; }
  };
  f.sr = function (u0, u1, v0, v1) { var a = f.sp(u0, v0), b = f.sp(u1, v1); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; };
  return f;
}
function twNearSide(o, blockers) {
  var W2 = o.rect[0] / 2, H2 = o.rect[1] / 2, best = null;
  [['w', o.x - W2, o.y], ['e', o.x + W2, o.y], ['n', o.x, o.y - H2], ['s', o.x, o.y + H2]].forEach(function (q) { blockers.forEach(function (rd) { var dd = plLineD(q[1], q[2], rd.line) - rd.hw; if (!best || dd < best.d) best = { d: dd, side: q[0] }; }); });
  return best.side;
}
// a paved path from a point straight out to the nearest road (stops at its edge); null if a lot is in the way
function twReach(C, T, x, y, dx, dy, w, maxL) {
  var L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  for (var e = 0; e < (maxL || 500); e += 8) {
    var px = x + dx * e, py = y + dy * e;
    if (C.blockers.some(function (rd) { return plLineD(px, py, rd.line) < rd.hw + 2; })) return [[x, y], [px, py]];
    if (e > 20 && T.lots.concat(C.shared ? C.shared.lots : []).some(function (Lt) { return twRectD(Lt, px, py) < w / 2; })) return null;
  }
  return null;
}
/* ---------- parks ---------- */
function twPark(P, T, C, o) {
  var r = C.r, forest = !!C.K.forest, style = /Ravine/.test(o.name) ? 'ravine' : /Midori/.test(o.name) ? 'play' : /Cemetery/.test(o.name) ? 'cemetery' : o.paddy ? 'paddy' : o.clearing ? 'clearing' : 'park';
  var N = 48, ph = [r() * 6.28, r() * 6.28, r() * 6.28], maxR = o.r * (forest ? 1.25 : TWO.maxGrow), rw = P.river.w / 2;
  var lots = T.lots.concat(C.shared ? C.shared.lots : []), others = (C.shared ? C.shared.parks : []).concat(T.parks);
  var sites = P.sites.map(function (s) { return { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2 }; });
  function free(x, y) {
    if (!plInPoly(x, y, P.outline) || plPolyEdgeD(x, y, P.outline) < 80) return false;
    if (plLineD(x, y, P.riverLine) < rw + TW.bank) return false;
    if (C.railL && plLineD(x, y, C.railL) < TW.rail + 20) return false;
    if (P.lake && plInLake(P, x, y, 60)) return false;
    for (var j = 0; j < C.blockers.length; j++) if (C.nearBlk(x, y, C.blockers[j], C.blockers[j].hw + TWO.edgePad)) return false;
    for (var k = 0; k < lots.length; k++) if (twRectD(lots[k], x, y) < TWO.edgePad) return false;
    for (var k2 = 0; k2 < sites.length; k2++) if (twRectD(sites[k2], x, y) < TWO.edgePad) return false;
    for (var k3 = 0; k3 < T.bld.length; k3++) if (twRectD(T.bld[k3], x, y) < TWO.edgePad) return false;
    if ((P.open || []).some(function (q) { return q !== o && q.rect && plOpenGap(q, { x0: x, x1: x, y0: y, y1: y }) < TWO.edgePad; })) return false;
    if (others.some(function (pk) { return plInPoly(x, y, pk.poly); })) return false;
    if (!forest && !C.d.free && !plInPoly(x, y, C.d.poly)) return false;
    return true;
  }
  // 1. the outline: lobes of three sizes, grown out from the centre until something built is in the way, then smoothed
  var lim = [], rad = [];
  for (var i = 0; i < N; i++) {
    var th = i / N * 6.2832, want = o.r * (1.12 + 0.28 * Math.sin(2 * th + ph[0]) + 0.16 * Math.sin(3 * th + ph[1]) + 0.08 * Math.sin(5 * th + ph[2])), e = o.r * 0.5;
    want = Math.min(want, maxR);
    while (e < want && free(o.x + Math.cos(th) * (e + 12), o.y + Math.sin(th) * (e + 12))) e += 12;
    lim.push(Math.max(o.r * 0.55, e)); rad.push(lim[i]);
  }
  for (var pass = 0; pass < 3; pass++) rad = rad.map(function (v, k) { return Math.min(lim[k], (rad[(k + N - 1) % N] + 2 * v + rad[(k + 1) % N]) / 4); });
  var poly = rad.map(function (v, k) { var th = k / N * 6.2832; return [o.x + Math.cos(th) * v, o.y + Math.sin(th) * v]; });
  var PK = { kind: 'park', style: style, name: o.name, poly: poly, x: o.x, y: o.y, r: o.r, bb: twBB(poly) };
  T.feats.push(PK); T.parks.push(PK); if (C.shared) C.shared.parks.push(PK);
  var own = function (q) { q.feature = o.name; return q; };
  function ptAt(k, f) { var th = k / N * 6.2832; return [o.x + Math.cos(th) * rad[k] * f, o.y + Math.sin(th) * rad[k] * f]; }
  function addTrail(pts, w) { var q = own({ pts: pts, w: w || TWO.trail, bb: twBB(pts) }); T.trails.push(q); if (C.shared) C.shared.trails.push(q); return q; }
  // 2. the loop path round the lawn (not in a clearing or the paddies), wandering a little
  var loop = null, lf = [];
  if (style !== 'clearing' && style !== 'paddy') {
    for (var k = 0; k < N; k++) lf.push(TWO.loop + 0.05 * Math.sin(3 * k / N * 6.2832 + ph[1]));
    if (style === 'play') {
      // the playground goes in the widest lobe, and the loop path bends inward to pass it
      var kb = 0; for (var k5 = 1; k5 < N; k5++) if (rad[k5] > rad[kb]) kb = k5;
      var pcp = ptAt(kb, 1 - 70 / rad[kb]); PK.play = { x0: pcp[0] - 60, x1: pcp[0] + 60, y0: pcp[1] - 42, y1: pcp[1] + 42 };
      for (var k6 = 0; k6 < N; k6++) while (lf[k6] > 0.3 && twRectD(PK.play, ptAt(k6, lf[k6])[0], ptAt(k6, lf[k6])[1]) < TWO.trail / 2 + 16) lf[k6] -= 0.02;
      for (var pass2 = 0; pass2 < 2; pass2++) lf = lf.map(function (v, k7) { return Math.min(v, (lf[(k7 + N - 1) % N] + 2 * v + lf[(k7 + 1) % N]) / 4 + 0.01); });
    }
    var lp = []; for (var k1 = 0; k1 <= N; k1++) lp.push(ptAt(k1 % N, lf[k1 % N]));
    loop = addTrail(lp); loop.loop = true; PK.loop = lp;
  }
  // 3. entrance paths to the nearest roads (one, a second when another road is close on a different side)
  var cands = [];
  for (var k2 = 0; k2 < N; k2++) { var op = ptAt(k2, 1); C.blockers.forEach(function (rd) { if (rd.c === 'path' || rd.c === 'stair') return; var dd = plLineD(op[0], op[1], rd.line) - rd.hw; cands.push({ k: k2, d: dd, rd: rd }); }); }
  cands.sort(function (a, b) { return a.d - b.d; });
  var ents = [];
  cands.forEach(function (c) {
    if (ents.length >= 2 || c.d > (style === 'paddy' ? 700 : 260)) return;
    if (ents.some(function (e2) { var dk = Math.abs(e2.k - c.k); return Math.min(dk, N - dk) < (e2.rd === c.rd ? N / 3 : N / 5); })) return;
    var op = ptAt(c.k, 1), q = c.rd.line.reduce(function (m, p) { var dd = Math.hypot(p[0] - op[0], p[1] - op[1]); return !m || dd < m.d ? { d: dd, p: p } : m; }, null).p;
    var out = twReach(C, T, op[0], op[1], q[0] - op[0], q[1] - op[1], TWO.trail, c.d + 80); if (!out) return;
    var inner = loop ? ptAt(c.k, lf[c.k]) : ptAt(c.k, 0.55), mid = ptAt((c.k + 1) % N, (loop ? lf[c.k] : 0.55) / 2 + 0.5);
    addTrail([inner, mid, op, out[1]]); ents.push(c);
  });
  PK.entrances = ents.length;
  var trails = T.trails.filter(function (q) { return q.feature === o.name; });
  function onTrail(x, y, pad) { return twTrailD(trails, x, y) < pad; }
  function inside(x, y, m) { return plInPoly(x, y, poly) && plPolyEdgeD(x, y, poly) >= m; }
  // 4. the park's own touch
  var stream = null;
  if (style === 'ravine') {
    // a spring pond near the edge, a stream winding out across the park, footbridges where paths cross it
    var ks = Math.floor(r() * N), pond = ptAt(ks, 0.82), ke = (ks + Math.floor(N / 2) + 4) % N, end = ptAt(ke, 1.02);
    var c1 = [o.x + (pond[0] - o.x) * 0.3 + (r() - 0.5) * 80, o.y + (pond[1] - o.y) * 0.3 + (r() - 0.5) * 80], c2 = [o.x + (end[0] - o.x) * 0.45 + (r() - 0.5) * 90, o.y + (end[1] - o.y) * 0.45 + (r() - 0.5) * 90];
    stream = { pts: plSmooth([pond, c1, c2, end], true), w: 34, pond: { x: pond[0], y: pond[1], rx: 70, ry: 46 } };
    PK.stream = stream; PK.bridges = [];
    trails.forEach(function (q) { for (var a = 0; a < q.pts.length - 1; a++) for (var b = 0; b < stream.pts.length - 1; b++) { var h = twSegHit(q.pts[a], q.pts[a + 1], stream.pts[b], stream.pts[b + 1]); if (h) { var L = Math.hypot(h.tx, h.ty); PK.bridges.push({ x: h.x, y: h.y, tx: h.tx / L, ty: h.ty / L, len: 74, w: TWO.trail + 12 }); } } });
  }
  if (style === 'play') {
    var PG = PK.play;
    if (PG) {
      T.feats.push(own({ kind: 'sandpit', x0: PG.x0 + 8, x1: PG.x0 + 70, y0: PG.y0 + 8, y1: PG.y1 - 8 }));
      T.feats[T.feats.length - 1].x1 = PG.x0 + 52;
      T.props.push(own({ kind: 'swings', x0: PG.x0 + 62, x1: PG.x1 - 6, y0: PG.y0 + 6, y1: PG.y0 + 20 }));
      T.props.push(own({ kind: 'slide', x0: PG.x0 + 66, x1: PG.x0 + 84, y0: PG.y1 - 40, y1: PG.y1 - 6 }));
      T.props.push(own({ kind: 'climber', x: PG.x1 - 18, y: PG.y1 - 22, r: 12 }));
    }
  }
  if (style === 'cemetery') {
    // graves in rows on the lawn inside the loop, a cross-shaped aisle left open, cypresses along the loop
    var gx0 = o.x - o.r, gy0 = o.y - o.r;
    for (var gy = gy0; gy < o.y + o.r; gy += 56) for (var gx = gx0; gx < o.x + o.r; gx += 46) {
      if (Math.abs(gx - o.x) < 40 || Math.abs(gy - o.y) < 44) continue;
      var dc = Math.hypot(gx - o.x, gy - o.y), kk2 = Math.round((Math.atan2(gy - o.y, gx - o.x) + 6.2832) % 6.2832 / 6.2832 * N) % N;
      if (dc > rad[kk2] * lf[kk2] - 34 || onTrail(gx, gy, 22)) continue;
      T.props.push(own({ kind: 'grave', x: gx + (r() - 0.5) * 4, y: gy, r: 8 }));
    }
  }
  if (style === 'paddy') {
    // paddies: a patchwork of flooded fields with raised dikes between them, inside the outline
    var cw = 130, chh = 96, dike = 14;
    function okCell(G) { return twRectPts(G, 16).every(function (p) { return inside(p[0], p[1], 8) && !onTrail(p[0], p[1], 6); }); }
    for (var py = o.y - maxR + 7; py < o.y + maxR; py += chh + dike) for (var px = o.x - maxR; px < o.x + maxR; px += cw + dike) {
      // a cell that pokes out of the outline is trimmed from either side (fields follow the land), down to half its size
      var G = null, fr = [[0, 0], [0.25, 0], [0, 0.25], [0.5, 0], [0, 0.5], [0.25, 0.25]];
      for (var t = 0; t < fr.length && !G; t++) { var c = { x0: px + cw * fr[t][0], x1: px + cw * (1 - fr[t][1]), y0: py, y1: py + chh }; if (okCell(c)) G = c; }
      if (!G) continue;
      G.paddy = true; G.rows = 'h'; G.feature = o.name; T.gardens.push(G);
    }
  }
  if (style === 'clearing') {
    // Waver's clearing: grass ringed by the forest, a couple of fallen logs and a stump
    [[0.55, 0.2, 'h'], [0.6, 3.3, 'v']].forEach(function (q) { var x = o.x + Math.cos(q[1]) * o.r * q[0], y = o.y + Math.sin(q[1]) * o.r * q[0]; T.props.push(own(q[2] === 'h' ? { kind: 'log', x0: x - 60, x1: x + 60, y0: y - 12, y1: y + 12 } : { kind: 'log', x0: x - 12, x1: x + 12, y0: y - 55, y1: y + 55 })); });
    T.props.push(own({ kind: 'stump', x: o.x + o.r * 0.4, y: o.y - o.r * 0.45, r: 14 }));
  }
  // 5. trees in clumps between the loop and the edge (cypresses at the cemetery), never on a path, the stream or the playground
  var lawnR = o.r * TWO.lawnKeep;
  if (style !== 'clearing') for (var at = 0; at < (style === 'paddy' ? 24 : 70); at++) {
    var kc = Math.floor(r() * N), f0 = loop ? lf[kc] + 0.08 : (style === 'paddy' ? 0.95 : 0.6), f1 = 0.96, fc = f0 + r() * Math.max(0, f1 - f0), cc = ptAt(kc, fc), n2 = style === 'paddy' ? 1 : 2 + Math.floor(r() * 4);
    for (var m = 0; m < n2; m++) {
      var tr = style === 'cemetery' ? 16 + r() * 6 : 20 + r() * 14, tx = cc[0] + (r() - 0.5) * 90, ty = cc[1] + (r() - 0.5) * 90;
      if (!inside(tx, ty, tr * 0.6) || Math.hypot(tx - o.x, ty - o.y) < lawnR + tr) continue;
      if (onTrail(tx, ty, tr + 6) || (stream && (plLineD(tx, ty, stream.pts) < stream.w / 2 + tr + 8 || Math.pow((tx - stream.pond.x) / (stream.pond.rx + tr + 10), 2) + Math.pow((ty - stream.pond.y) / (stream.pond.ry + tr + 10), 2) < 1))) continue;
      if (PK.play && twRectD(PK.play, tx, ty) < tr + 10) continue;
      if (T.gardens.some(function (g) { return twRectD(g, tx, ty) < tr + 4; }) || T.props.some(function (p) { return p.feature === o.name && (p.x0 !== undefined ? twRectD(p, tx, ty) : Math.hypot(p.x - tx, p.y - ty) - p.r) < tr + 6; })) continue;
      if (T.trees.some(function (t) { return Math.hypot(t.x - tx, t.y - ty) < t.r + tr - 6; })) continue;
      T.trees.push(own({ x: tx, y: ty, r: tr, grove: true, pine: style === 'cemetery' }));
    }
  }
  // 6. benches and lamps along the loop, flower beds where the entrance paths meet it
  if (loop) {
    for (var b2 = 0; b2 < N; b2 += 8) {
      var p0 = ptAt(b2, lf[b2]), p1 = ptAt((b2 + 1) % N, lf[(b2 + 1) % N]), tx2 = p1[0] - p0[0], ty2 = p1[1] - p0[1], tl = Math.hypot(tx2, ty2) || 1, nx = (p0[0] - o.x), ny = (p0[1] - o.y), nl = Math.hypot(nx, ny) || 1;
      var bx = p0[0] + nx / nl * (TWO.trail / 2 + 14), by = p0[1] + ny / nl * (TWO.trail / 2 + 14);
      if (!onTrail(bx, by, 10) && !T.trees.some(function (t) { return Math.hypot(t.x - bx, t.y - by) < t.r + 14; })) T.props.push(own({ kind: 'bench', x: bx, y: by, r: 10, horiz: Math.abs(tx2 / tl) > Math.abs(ty2 / tl) }));
      var lp2 = ptAt((b2 + 4) % N, lf[(b2 + 4) % N]), lx = lp2[0] - (lp2[0] - o.x) / Math.hypot(lp2[0] - o.x, lp2[1] - o.y) * (TWO.trail / 2 + 10), ly = lp2[1] - (lp2[1] - o.y) / Math.hypot(lp2[0] - o.x, lp2[1] - o.y) * (TWO.trail / 2 + 10);
      if (!onTrail(lx, ly, 6) && style !== 'cemetery') T.props.push(own({ kind: 'lamp', x: lx, y: ly, r: 5 }));
    }
    ents.forEach(function (c) { [-3, 3].forEach(function (dk) { var kk = (c.k + dk + N) % N, q = ptAt(kk, lf[kk] + 0.12); if (!onTrail(q[0], q[1], 26) && !T.trees.some(function (t) { return Math.hypot(t.x - q[0], t.y - q[1]) < t.r + 26; })) T.props.push(own({ kind: 'flowers', x: q[0], y: q[1], r: 20, col: Math.floor(r() * 3) })); }); });
  }
}
/* ---------- the station plaza ---------- */
function twPlaza(P, T, C, o) {
  var F = twFrame(o, twNearSide(o, C.blockers)), own = function (q) { q.feature = o.name; return q; }, D = F.depth, H = F.half;
  T.feats.push(own(twK(F.sr(0, D, -H, H), 'plaza')));
  var c = F.sp(D / 2, 0); T.props.push(own({ kind: 'fountain', x: c[0], y: c[1], r: 56 }));
  // planters with a tree in each at the four corners, benches facing in, lamps along the sides
  [[90, -H + 90], [90, H - 90], [D - 90, -H + 90], [D - 90, H - 90]].forEach(function (q) { var p = F.sp(q[0], q[1]); T.props.push(own({ kind: 'planter', x0: p[0] - 40, x1: p[0] + 40, y0: p[1] - 40, y1: p[1] + 40 })); T.trees.push(own({ x: p[0], y: p[1], r: 30, planter: true })); });
  [[D / 2, -H + 70], [D / 2, H - 70]].forEach(function (q) { var p = F.sp(q[0], q[1]); T.props.push(own({ kind: 'bench', x: p[0], y: p[1], r: 10, horiz: F.side === 'w' || F.side === 'e' })); });
  [[30, -H + 30], [30, H - 30], [D - 30, -H + 30], [D - 30, H - 30], [D / 2, -H + 30], [D / 2, H - 30]].forEach(function (q) { var p = F.sp(q[0], q[1]); T.props.push(own({ kind: 'lamp', x: p[0], y: p[1], r: 5 })); });
}
/* ---------- the container terminal (the docks of the first night) ----------
   Laid out from the land side (u = 0, north) to the quay (u = depth, the sea): warehouses along the land side, container
   blocks in rows with lanes between, one open yard among them, gantry cranes on the quay. The gate is on whichever land
   edge comes nearest a road; a lane runs straight in from it and nothing is stacked on it. */
var TERM = { cl: 110, cd: 44, long: 3, laneU: 46, laneV: 52, ware: [20, 150], quay: 170, gateW: 140 };
function twTerminal(P, T, C, o) {
  var F = twFrame(o, 'n'), D = F.depth, H = F.half, r = C.r, own = function (q) { q.feature = o.name; return q; };
  T.feats.push(own(twK(F.sr(0, D, -H, H), 'apron')));
  // the gate: the land-side edge point nearest a road (the north edge or either end)
  var best = null;
  function tryG(u, v, edge) { var p = F.sp(u, v); C.blockers.forEach(function (rd) { var dd = plLineD(p[0], p[1], rd.line) - rd.hw; if (!best || dd < best.d) best = { d: dd, u: u, v: v, edge: edge }; }); }
  for (var v = -H + 120; v <= H - 120; v += 20) tryG(0, v, 'n');
  for (var u = 200; u <= D - TERM.quay - 80; u += 20) { tryG(u, -H, 'a'); tryG(u, H, 'b'); }
  var gp = F.sp(best.u, best.v), out = best.edge === 'n' ? F.sp(-10, best.v) : F.sp(best.u, best.v + (best.edge === 'a' ? -10 : 10));
  var drive = twReach(C, T, gp[0], gp[1], out[0] - gp[0], out[1] - gp[1], TERM.gateW - 20, 400) || [[gp[0], gp[1]], [gp[0], gp[1]]];
  var dv = own({ pts: drive, w: TERM.gateW - 20, bb: twBB(drive), paved: true }); T.trails.push(dv); if (C.shared) C.shared.trails.push(dv);
  T.feats.push(own({ kind: 'tgate', x: gp[0], y: gp[1], horiz: best.edge === 'n' ? (F.side === 'n' || F.side === 's') : !(F.side === 'n' || F.side === 's'), w: TERM.gateW }));
  // the lane in from the gate: across the whole yard (north gate: along u; end gate: along v)
  var lane = best.edge === 'n' ? { u0: 0, u1: D, v0: best.v - TERM.gateW / 2, v1: best.v + TERM.gateW / 2 } : { u0: best.u - TERM.gateW / 2, u1: best.u + TERM.gateW / 2, v0: -H, v1: H };
  function onLane(u0, u1, v0, v1, pad) { return u0 < lane.u1 + pad && u1 > lane.u0 - pad && v0 < lane.v1 + pad && v1 > lane.v0 - pad; }
  // an iron fence on the land side and both ends, open at the gate; the sea side is open quay
  var c0 = F.sp(0, -H), c1 = F.sp(0, H), c2 = F.sp(D, H), c3 = F.sp(D, -H), sides = [[c0, c1, 'n'], [c1, c2, 'b'], [c3, c0, 'a']];
  sides.forEach(function (q) {
    var a = q[0], b = q[1];
    if (q[2] === best.edge) { var g0 = best.edge === 'n' ? F.sp(0, best.v - TERM.gateW / 2) : F.sp(best.u - TERM.gateW / 2, best.v), g1 = best.edge === 'n' ? F.sp(0, best.v + TERM.gateW / 2) : F.sp(best.u + TERM.gateW / 2, best.v); var d0 = Math.hypot(g0[0] - a[0], g0[1] - a[1]) < Math.hypot(g1[0] - a[0], g1[1] - a[1]); var n0 = d0 ? g0 : g1, n1 = d0 ? g1 : g0; [[a, n0], [n1, b]].forEach(function (z) { T.fences.push(own({ x0: Math.min(z[0][0], z[1][0]), y0: Math.min(z[0][1], z[1][1]), x1: Math.max(z[0][0], z[1][0]), y1: Math.max(z[0][1], z[1][1]), kind: 'iron' })); }); }
    else T.fences.push(own({ x0: Math.min(a[0], b[0]), y0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), y1: Math.max(a[1], b[1]), kind: 'iron' }));
  });
  // warehouses along the land side, loading doors toward the yard
  var w0 = TERM.ware[0], w1 = TERM.ware[1], spans = [], sv = -H + 20;
  if (best.edge === 'n') spans = [[-H + 20, lane.v0 - 10], [lane.v1 + 10, H - 20]]; else spans = [[-H + 20, H - 20]];
  spans.forEach(function (sg) {
    var len = sg[1] - sg[0]; if (len < 180) return; var n = Math.max(1, Math.round(len / 360)), w = (len - (n - 1) * 34) / n;
    for (var i = 0; i < n; i++) { var v0 = sg[0] + i * (w + 34); if (onLane(w0, w1, v0, v0 + w, 10)) continue; var B = F.sr(w0, w1, v0, v0 + w); B.roof = 'warehouse'; B.feature = o.name; B.face = F.side; B.name = T.bld.some(function (q) { return q.feature === o.name; }) ? '' : 'Warehouse 7'; T.bld.push(B);
      for (var dv2 = v0 + 34; dv2 < v0 + w - 40; dv2 += 74) { var d0 = F.sr(w1, w1 + 10, dv2, dv2 + 40); d0.kind = 'dock'; d0.feature = o.name; T.feats.push(d0); } }
  });
  // container blocks: two deep, TERM.long long; rows down from the warehouses to the quay; the lane and the yard kept clear
  var bu = 2 * TERM.cd + 4, bv = TERM.long * TERM.cl, rows = [], cols = [];
  for (var u2 = w1 + 25; u2 + bu <= D - TERM.quay; u2 += bu + TERM.laneU) { if (onLane(u2, u2 + bu, -1e9, 1e9, 10) && best.edge !== 'n') { u2 = lane.u1 + 10 - bu - TERM.laneU; continue; } rows.push(u2); }
  var nc = Math.floor((2 * H - 40 + TERM.laneV) / (bv + TERM.laneV)), cv0 = -(nc * bv + (nc - 1) * TERM.laneV) / 2;
  for (var c = 0; c < nc; c++) cols.push(cv0 + c * (bv + TERM.laneV));
  // the open yard: the two blocks of one column nearest the quay (with their lane), where the first fight of the war is staged
  var yc = cols[cols.length - 1], yr = rows.slice(-2), yard = { u0: yr[0] - 10, u1: yr[yr.length - 1] + bu + 10, v0: yc - 10, v1: yc + bv + 10 };
  var YR = own(twK(F.sr(yard.u0, yard.u1, yard.v0, yard.v1), 'yard')); T.feats.push(YR);
  rows.forEach(function (u3) { cols.forEach(function (v3) {
    if (onLane(u3, u3 + bu, v3, v3 + bv, 8)) return;
    if (u3 < yard.u1 && u3 + bu > yard.u0 && v3 < yard.v1 && v3 + bv > yard.v0) return;
    for (var row = 0; row < 2; row++) for (var k = 0; k < TERM.long; k++) {
      if (r() < 0.1) continue; // a gap here and there, as in any working yard
      var CB = F.sr(u3 + row * (TERM.cd + 4), u3 + row * (TERM.cd + 4) + TERM.cd, v3 + k * TERM.cl + 2, v3 + (k + 1) * TERM.cl - 2); CB.kind = 'container'; CB.col = Math.floor(r() * 5); CB.stack = 1 + Math.floor(r() * 3); CB.feature = o.name; T.props.push(CB);
    }
  }); });
  // gantry cranes straddling the quay, light towers at the corners of the open yard
  [-H * 0.45, H * 0.2].forEach(function (v) {
    var Cr = F.sr(D - TERM.quay + 20, D - 16, v - 64, v + 64); Cr.kind = 'crane'; Cr.feature = o.name; T.feats.push(Cr);
    [[D - TERM.quay + 20, v - 64], [D - TERM.quay + 20, v + 46], [D - 34, v - 64], [D - 34, v + 46]].forEach(function (q) { var Lg = F.sr(q[0], q[0] + 18, q[1], q[1] + 18); Lg.kind = 'craneLeg'; Lg.feature = o.name; T.props.push(Lg); });
  });
  [[yard.u0 - 18, yard.v0 - 18], [yard.u0 - 18, yard.v1 + 18], [yard.u1 + 18, yard.v0 - 18], [yard.u1 + 18, yard.v1 + 18]].forEach(function (q) { var p = F.sp(q[0], q[1]); if (!T.props.some(function (c2) { return (c2.kind === 'container' || c2.kind === 'craneLeg') && twRectD(c2, p[0], p[1]) < 14; })) T.props.push(own({ kind: 'light', x: p[0], y: p[1], r: 9 })); });
}
/* ---------- the church forecourt ---------- */
function twForecourt(P, T, C, o) {
  var F = twFrame(o, twNearSide(o, C.blockers)), D = F.depth, H = F.half, own = function (q) { q.feature = o.name; return q; };
  T.feats.push(own(twK(F.sr(0, D, -H, H), 'flagstone')));
  // two broad lawns either side of the central walk (a narrow cross walk through each), a statue on one, the wide paved
  // square before the chapel left open: the ground where Archer and Lancer met
  var lu1 = Math.round(D * 0.62);
  [[-H + 40, -70], [70, H - 40]].forEach(function (sd) { [[40, Math.round(lu1 * 0.45)], [Math.round(lu1 * 0.45) + 30, lu1]].forEach(function (q) { T.feats.push(own(twK(F.sr(q[0], q[1], sd[0], sd[1]), 'lawn'))); }); });
  var st = F.sp(Math.round(lu1 * 0.22) + 20, (H + 70) / 2 - 10); T.props.push(own({ kind: 'statue', x: st[0], y: st[1], r: 20 }));
  [70, Math.round(lu1 * 0.5), lu1 - 20].forEach(function (u) { [-84, 84].forEach(function (v) { var p = F.sp(u, v); T.props.push(own({ kind: 'lamp', x: p[0], y: p[1], r: 5 })); }); });
  [[lu1 + 40, -H + 60], [lu1 + 40, H - 60], [D - 40, -H + 60], [D - 40, H - 60]].forEach(function (q) { var p = F.sp(q[0], q[1]); T.props.push(own({ kind: 'bench', x: p[0], y: p[1], r: 10, horiz: F.side === 'w' || F.side === 'e' })); });
  [[70, -H + 70], [70, H - 70], [lu1 - 40, -H + 70], [lu1 - 40, H - 70]].forEach(function (q) { var p = F.sp(q[0], q[1]); T.trees.push(own({ x: p[0], y: p[1], r: 26, grove: true })); });
  // low stone walls on both sides, the front open wide to the road
  var c0 = F.sp(0, -H), c1 = F.sp(0, H), c2 = F.sp(D, H), c3 = F.sp(D, -H), e0 = F.sp(0, -110), e1 = F.sp(0, 110);
  [[c0, e0], [e1, c1], [c1, c2], [c3, c0]].forEach(function (q) { T.fences.push(own({ x0: Math.min(q[0][0], q[1][0]), y0: Math.min(q[0][1], q[1][1]), x1: Math.max(q[0][0], q[1][0]), y1: Math.max(q[0][1], q[1][1]), kind: 'stone' })); });
  // the walk out to the road where the forecourt opens
  var a = F.sp(0, 0), b = F.sp(-10, 0), out = twReach(C, T, a[0], a[1], b[0] - a[0], b[1] - a[1], 80, 300);
  if (out) { var w = own({ pts: out, w: 80, bb: twBB(out), paved: true }); T.trails.push(w); if (C.shared) C.shared.trails.push(w); }
  o.reached = !!out;
}
// after a district is built: no tree, garden or yard tree left inside someone else's park or on any park path
function twParkFilter(T, S) {
  var parks = S.parks || [], trails = (S.trails || []).concat(T.trails.filter(function (q) { return (S.trails || []).indexOf(q) < 0; }));
  T.trees = T.trees.filter(function (t) {
    if (t.planter) return true;
    if (parks.some(function (pk) { return pk.name !== t.feature && t.x > pk.bb[0] - 40 && t.x < pk.bb[2] + 40 && t.y > pk.bb[1] - 40 && t.y < pk.bb[3] + 40 && (plInPoly(t.x, t.y, pk.poly) || plPolyEdgeD(t.x, t.y, pk.poly) < t.r * 0.5); })) return false;
    return twTrailD(trails, t.x, t.y) >= t.r + 2;
  });
  T.gardens = T.gardens.filter(function (g) { return g.feature || !parks.some(function (pk) { return twRectPts(g, 30).some(function (p) { return plInPoly(p[0], p[1], pk.poly); }); }); });
}
/* ---------- rules for open ground (run on the whole city) ---------- */
function openCheck(P, city) {
  var bad = [], all = { lots: [], bld: [], trees: [], props: [], trails: [], feats: [], gardens: [] };
  Object.keys(city).forEach(function (k) { Object.keys(all).forEach(function (q) { (city[k][q] || []).forEach(function (v) { all[q].push(v); }); }); });
  function no(rule, msg) { bad.push(rule + ': ' + msg); }
  var R2 = Math.round, parks = all.feats.filter(function (q) { return q.kind === 'park'; });
  parks.forEach(function (pk) {
    var nm = pk.name, poly = pk.poly, rs = poly.map(function (p) { return Math.hypot(p[0] - pk.x, p[1] - pk.y); });
    // not a circle: the outline's radius varies by a quarter or more
    if (pk.style !== 'clearing' && (Math.max.apply(null, rs) - Math.min.apply(null, rs)) < pk.r * 0.25) no('park', nm + ' is still nearly a circle');
    all.lots.forEach(function (L) { if (twRectPts(L, 30).some(function (p) { return plInPoly(p[0], p[1], poly); })) no('park', 'a lot at ' + R2((L.x0 + L.x1) / 2) + ',' + R2((L.y0 + L.y1) / 2) + ' reaches into ' + nm); });
    all.bld.forEach(function (B) { if (B.feature !== nm && twRectPts(B, 30).some(function (p) { return plInPoly(p[0], p[1], poly); })) no('park', 'a building stands in ' + nm); });
    all.trees.forEach(function (t) { if (t.feature !== nm && plInPoly(t.x, t.y, poly)) no('park', 'a stray tree at ' + R2(t.x) + ',' + R2(t.y) + ' grows in ' + nm); });
    // an open lawn to fight on in the middle
    if (pk.style !== 'cemetery' && pk.style !== 'paddy') {
      var keep = pk.r * TWO.lawnKeep;
      all.trees.concat(all.props.filter(function (p) { return p.kind !== 'bench' && p.kind !== 'lamp' && p.kind !== 'flowers'; })).forEach(function (t) { var x = t.x !== undefined ? t.x : (t.x0 + t.x1) / 2, y = t.y !== undefined ? t.y : (t.y0 + t.y1) / 2; if (Math.hypot(x - pk.x, y - pk.y) < keep) no('park', nm + ' has something standing in its open lawn at ' + R2(x) + ',' + R2(y)); });
    }
    if (pk.style !== 'clearing' && !pk.entrances) no('park', nm + ' has no path in from a road');
    if (pk.style === 'ravine' && !(pk.bridges && pk.bridges.length)) no('park', nm + ' has a stream but no footbridge');
    if (pk.style === 'play' && !pk.play) no('park', nm + ' has no playground');
  });
  // trees never on a path; paths end at a road
  all.trees.forEach(function (t) { if (!t.planter && twTrailD(all.trails, t.x, t.y) < t.r) no('trail', 'a tree at ' + R2(t.x) + ',' + R2(t.y) + ' stands on a path'); });
  all.trails.forEach(function (q) { if (q.pts.length > 1 && q.feature && !/clearing/.test(q.feature)) { var e = q.pts[q.pts.length - 1], ok = q.loop || P.roads.some(function (rd) { return !rd.hidden && plLineD(e[0], e[1], rd.line) <= rd.hw + 4; }); if (!ok) no('trail', 'a path of ' + q.feature + ' ends at ' + e.map(R2) + ' without reaching a road'); } });
  // the terminal: containers in blocks that never overlap each other, a building or the open yard; cranes; warehouses
  var cont = all.props.filter(function (p) { return p.kind === 'container'; }), yard = all.feats.filter(function (q) { return q.kind === 'yard'; })[0];
  cont.forEach(function (a, i) { cont.slice(i + 1).forEach(function (b) { if (twOverlap(a, b, -1)) no('terminal', 'containers overlap at ' + R2(a.x0) + ',' + R2(a.y0)); }); if (all.bld.some(function (B) { return twOverlap(a, B, -1); })) no('terminal', 'a container stands in a building'); if (yard && twOverlap(a, yard, -1)) no('terminal', 'a container stands in the open yard'); });
  if (cont.length < 30) no('terminal', 'only ' + cont.length + ' containers');
  if (all.feats.filter(function (q) { return q.kind === 'crane'; }).length < 2) no('terminal', 'fewer than two gantry cranes');
  if (all.bld.filter(function (B) { return B.roof === 'warehouse' && /Container/.test(B.feature || ''); }).length < 2) no('terminal', 'fewer than two warehouses');
  // the church forecourt: lawns, a statue, the walk to the road, and the chapel's gate on it
  if (!all.props.some(function (p) { return p.kind === 'statue'; })) no('forecourt', 'the church forecourt has no statue');
  if (all.feats.filter(function (q) { return q.kind === 'lawn'; }).length < 4) no('forecourt', 'the church forecourt has no lawns');
  if (!all.trails.some(function (q) { return q.feature === 'Church forecourt'; })) no('forecourt', 'the forecourt has no walk to the road');
  return bad.filter(function (m, i) { return bad.indexOf(m) === i; });
}
/* ---------- the business core's block interiors ----------
   What no lot reached inside a block is cut into the largest free rectangles (a grid of INF.cell, greedy, largest first)
   and each becomes something a city centre has: a multi-storey car park (a `garage` building), a pocket plaza with
   planters and benches, a surface car park with a few cars, or a planted strip with a row of trees. Concrete everywhere
   else, never a lawn. */
var INF = { cell: 40, minSide: 140, big: 260, strip: 90, stripLen: 260, max: 70 };
function twInfill(P, T, C) {
  var d = C.d, r = C.r, xs = d.poly.map(function (p) { return p[0]; }), ys = d.poly.map(function (p) { return p[1]; });
  var X0 = Math.min.apply(null, xs), Y0 = Math.min.apply(null, ys), NX = Math.ceil((Math.max.apply(null, xs) - X0) / INF.cell), NY = Math.ceil((Math.max.apply(null, ys) - Y0) / INF.cell);
  var lots = T.lots.concat(C.shared ? C.shared.lots : []), trails = T.trails.concat(C.shared ? C.shared.trails : []), free = [];
  for (var j = 0; j < NY; j++) { free.push([]); for (var i = 0; i < NX; i++) {
    var R = { x0: X0 + i * INF.cell, y0: Y0 + j * INF.cell, x1: X0 + (i + 1) * INF.cell, y1: Y0 + (j + 1) * INF.cell }, ok = C.landOK(R, 40);
    if (ok && lots.some(function (L) { return twOverlap(R, L, 14); })) ok = false;
    if (ok && T.bld.some(function (b) { return twOverlap(R, b, 14); })) ok = false;
    if (ok && (T.paths.some(function (q) { return twOverlap(R, q, 8); }) || T.gardens.some(function (q) { return twOverlap(R, q, 8); }) || T.feats.some(function (q) { return q.x0 !== undefined && twOverlap(R, q, 8); }))) ok = false;
    if (ok && twTrailD(trails, (R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2) < 40) ok = false;
    if (ok && T.trees.some(function (t) { return twRectD(R, t.x, t.y) < t.r + 6; })) ok = false;
    free[j].push(ok ? 1 : 0);
  } }
  // the largest all-free rectangle in the grid (histogram method)
  function largest() {
    var h = [], best = null; for (var i2 = 0; i2 < NX; i2++) h.push(0);
    for (var j2 = 0; j2 < NY; j2++) {
      for (var i3 = 0; i3 < NX; i3++) h[i3] = free[j2][i3] ? h[i3] + 1 : 0;
      var st = []; for (var i4 = 0; i4 <= NX; i4++) { var hh = i4 < NX ? h[i4] : 0; while (st.length && h[st[st.length - 1]] >= hh) { var top = st.pop(), hv = h[top], left = st.length ? st[st.length - 1] + 1 : 0, w = i4 - left; if (hv && Math.min(w, hv) * INF.cell >= INF.strip && (!best || w * hv > best.a)) best = { a: w * hv, i0: left, i1: i4, j0: j2 - hv + 1, j1: j2 + 1 }; } st.push(i4); }
    }
    return best;
  }
  // the harbour only fills the ground near its warehouse roads, with port yards (its housing keeps its lawns)
  var port = !!C.K.yards, wroads = port ? P.roads.filter(function (q) { return C.K.roadStyle && C.K.roadStyle[q.id]; }) : [];
  if (port) for (var j5 = 0; j5 < NY; j5++) for (var i5 = 0; i5 < NX; i5++) if (free[j5][i5]) { var cx5 = X0 + (i5 + 0.5) * INF.cell, cy5 = Y0 + (j5 + 0.5) * INF.cell; if (!wroads.some(function (q) { return plLineD(cx5, cy5, q.line) < 650; })) free[j5][i5] = 0; }
  var own = function (q) { q.feature = 'infill'; return q; }, n = 0, bigN = 0;
  while (n++ < INF.max) {
    var b = largest(); if (!b) break;
    for (var jj = Math.max(0, b.j0 - 1); jj < Math.min(NY, b.j1 + 1); jj++) for (var ii = Math.max(0, b.i0 - 1); ii < Math.min(NX, b.i1 + 1); ii++) free[jj][ii] = 0;
    var Rr = { x0: X0 + b.i0 * INF.cell, y0: Y0 + b.j0 * INF.cell, x1: X0 + b.i1 * INF.cell, y1: Y0 + b.j1 * INF.cell }, w2 = Rr.x1 - Rr.x0, h2 = Rr.y1 - Rr.y0, mn = Math.min(w2, h2), mx = Math.max(w2, h2);
    var In = function (k) { return { x0: Rr.x0 + k, y0: Rr.y0 + k, x1: Rr.x1 - k, y1: Rr.y1 - k }; };
    if (port) { twPortYard(T, In, w2, h2, mn, mx, r, own); continue; }
    if (mn >= INF.big && (bigN++ % 2) === 0) {
      // a multi-storey car park: a deck of bays, a ramp at one end, a stair core
      var B = In(16); B.roof = 'garage'; B.feature = 'infill'; B.horiz = w2 >= h2; T.bld.push(B);
    } else if (mn >= INF.big || (mn >= 200 && !T.feats.some(function (q) { return q.kind === 'plaza' && q.feature === 'infill'; }))) {
      // a pocket plaza: paving, planters with trees at the corners, benches, a sculpture or fountain at its heart if it is big
      var Pz = own(twK(In(10), 'plaza')); T.feats.push(Pz);
      [[Pz.x0 + 50, Pz.y0 + 50], [Pz.x1 - 50, Pz.y0 + 50], [Pz.x0 + 50, Pz.y1 - 50], [Pz.x1 - 50, Pz.y1 - 50]].forEach(function (q) { T.props.push(own({ kind: 'planter', x0: q[0] - 30, x1: q[0] + 30, y0: q[1] - 30, y1: q[1] + 30 })); T.trees.push(own({ x: q[0], y: q[1], r: 24, planter: true })); });
      var cx = (Pz.x0 + Pz.x1) / 2, cy = (Pz.y0 + Pz.y1) / 2; T.props.push(own(mn >= 340 ? { kind: 'fountain', x: cx, y: cy, r: 44 } : { kind: 'statue', x: cx, y: cy, r: 18 }));
      T.props.push(own({ kind: 'bench', x: cx, y: Pz.y0 + 30, r: 10, horiz: true })); T.props.push(own({ kind: 'bench', x: cx, y: Pz.y1 - 30, r: 10, horiz: true }));
    } else if (mn >= INF.minSide) {
      // a surface car park: bays along both long sides of a driving lane, a few cars parked
      var G = In(10); G.parking = true; G.feature = 'infill'; G.lanes = w2 >= h2 ? 'h' : 'v'; T.gardens.push(G);
      var hz = w2 >= h2, len = hz ? G.x1 - G.x0 : G.y1 - G.y0;
      for (var s = 14; s < len - 30; s += 26) [0, 1].forEach(function (side) { if (r() > 0.45) return; var a = (hz ? G.x0 : G.y0) + s, c0 = side ? (hz ? G.y1 - 44 : G.x1 - 44) : (hz ? G.y0 + 4 : G.x0 + 4); T.props.push(own(hz ? { kind: 'car', x0: a + 3, x1: a + 21, y0: c0, y1: c0 + 40, col: Math.floor(r() * 5), along: 'y' } : { kind: 'car', x0: c0, x1: c0 + 40, y0: a + 3, y1: a + 21, col: Math.floor(r() * 5), along: 'x' })); });
    } else if (mn >= INF.strip && mx >= INF.stripLen) {
      // a planted strip: a lawn with a row of trees
      var S2 = own(twK(In(8), 'lawn')); S2.strip = true; T.feats.push(S2);
      var hz2 = w2 >= h2; for (var t2 = 50; t2 < mx - 40; t2 += 90) { var tx = hz2 ? S2.x0 + t2 : (S2.x0 + S2.x1) / 2, ty = hz2 ? (S2.y0 + S2.y1) / 2 : S2.y0 + t2; T.trees.push(own({ x: tx, y: ty, r: Math.min(26, mn / 2 - 14), planter: true })); }
    }
  }
}
// a port yard: storage tanks in a walled bund, a stack of containers, or a truck park
function twPortYard(T, In, w2, h2, mn, mx, r, own) {
  if (mn >= 240 && r() < 0.45) {
    // storage tanks in a low walled bund
    var Y = own(twK(In(12), 'bund')); T.feats.push(Y);
    var tr = Math.min(70, (mn - 60) / 4), step = 2 * tr + 30;
    for (var y = Y.y0 + 20 + tr; y + tr <= Y.y1 - 20; y += step) for (var x = Y.x0 + 20 + tr; x + tr <= Y.x1 - 20; x += step) { var B = { x0: x - tr, x1: x + tr, y0: y - tr, y1: y + tr, roof: 'tank', round: true, feature: 'infill' }; T.bld.push(B); }
    [[Y.x0, Y.y0, Y.x1, Y.y0], [Y.x0, Y.y1, Y.x1, Y.y1], [Y.x0, Y.y0, Y.x0, Y.y1], [Y.x1, Y.y0, Y.x1, Y.y1]].forEach(function (q) { T.fences.push(own({ x0: q[0], y0: q[1], x1: q[2], y1: q[3], kind: 'wall' })); });
  } else if (mn >= 140) {
    // containers stacked in rows along the long side, a lane between
    var G = In(14), hz = w2 >= h2, len = hz ? G.x1 - G.x0 : G.y1 - G.y0, dep = hz ? G.y1 - G.y0 : G.x1 - G.x0;
    T.feats.push(own(twK({ x0: G.x0, y0: G.y0, x1: G.x1, y1: G.y1 }, 'apron')));
    for (var row = 0; row * 110 + 44 <= dep; row++) for (var k = 0; k * 112 + 108 <= len; k++) { if (r() < 0.18) continue; var a = (hz ? G.x0 : G.y0) + k * 112, c = (hz ? G.y0 : G.x0) + row * 110; T.props.push(own(hz ? { kind: 'container', x0: a, x1: a + 108, y0: c, y1: c + 44, col: Math.floor(r() * 5), stack: 1 + Math.floor(r() * 3) } : { kind: 'container', x0: c, x1: c + 44, y0: a, y1: a + 108, col: Math.floor(r() * 5), stack: 1 + Math.floor(r() * 3) })); }
  } else if (mn >= 90 && mx >= 260) {
    var S2 = own(twK(In(8), 'lawn')); S2.strip = true; T.feats.push(S2);
    var hz2 = w2 >= h2; for (var t2 = 50; t2 < mx - 40; t2 += 90) T.trees.push(own({ x: hz2 ? S2.x0 + t2 : (S2.x0 + S2.x1) / 2, y: hz2 ? (S2.y0 + S2.y1) / 2 : S2.y0 + t2, r: Math.min(26, mn / 2 - 14), planter: true }));
  }
}
/* ---------- back yards ---------- */
// the strip behind a lot's main building, in the lot's own frame (null if the lot has no room)
function twBackYard(L) {
  var B0 = L.b && L.b[0]; if (!B0 || L.shop || L.site) return null;
  // the back edge of everything built on the lot (an L wing reaches further back than the house)
  var B = { x0: Math.min.apply(null, L.b.map(function (b) { return b.x0; })), x1: Math.max.apply(null, L.b.map(function (b) { return b.x1; })), y0: Math.min.apply(null, L.b.map(function (b) { return b.y0; })), y1: Math.max.apply(null, L.b.map(function (b) { return b.y1; })) };
  var R = L.face === 'n' ? { x0: L.x0 + 14, x1: L.x1 - 14, y0: B.y1 + 14, y1: L.y1 - 12 } : L.face === 's' ? { x0: L.x0 + 14, x1: L.x1 - 14, y0: L.y0 + 12, y1: B.y0 - 14 } : L.face === 'w' ? { x0: B.x1 + 14, x1: L.x1 - 12, y0: L.y0 + 14, y1: L.y1 - 14 } : { x0: L.x0 + 12, x1: B.x0 - 14, y0: L.y0 + 14, y1: L.y1 - 14 };
  return (R.x1 - R.x0 > 40 && R.y1 - R.y0 > 40) ? R : null;
}
function twYards(T, K, r) {
  T.lots.forEach(function (L) {
    if (!L.b || !L.b.length || L.shop || L.site) return;
    var Y = twBackYard(L); if (!Y && K.yard !== 'farm') return; Y = Y || { x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 };
    var W = Y.x1 - Y.x0, H = Y.y1 - Y.y0, hz = (L.face === 'n' || L.face === 's'), roll = r();
    // yard trees and the lot's own small props (laundry poles, air-conditioners) make way for what goes in the yard
    function clear(R, pad) { return !T.bld.some(function (b) { return twOverlap(R, b, pad); }) && !T.trees.some(function (t) { return t.lot !== L && twRectD(R, t.x, t.y) < t.r + pad; }) && !T.props.some(function (q) { return q.lot !== L && (q.x0 !== undefined ? twOverlap(R, q, pad) : twRectD(R, q.x, q.y) < (q.r || 6) + pad); }) && !T.paths.some(function (q) { return twOverlap(R, q, pad); }) && !T.feats.some(function (q) { return q.x0 !== undefined && twOverlap(R, q, pad); }); }
    function make(R, pad) { T.trees = T.trees.filter(function (t) { return t.lot !== L || twRectD(R, t.x, t.y) >= t.r + pad; }); T.props = T.props.filter(function (q) { return q.lot !== L || (q.x0 !== undefined ? !twOverlap(R, q, pad) : twRectD(R, q.x, q.y) >= (q.r || 6) + pad); }); }
    var slide = 0; function centred(w, h) { var cx = (Y.x0 + Y.x1) / 2, cy = (Y.y0 + Y.y1) / 2; if (hz) cx += slide * Math.max(0, (Y.x1 - Y.x0 - w) / 2); else cy += slide * Math.max(0, (Y.y1 - Y.y0 - h) / 2); return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 }; }
    if (K.yard === 'villa' || (K.yard === 'suburb' && roll < 0.1)) {
      // a swimming pool on a paved terrace (villas mostly), else a garden pond
      var pw = Math.min(hz ? 150 : 80, W - 20), ph = Math.min(hz ? 70 : 150, H - 18);
      if (K.yard === 'villa' && roll > 0.65 && W > 90 && H > 60) { var Pd = centred(Math.min(110, W - 20), Math.min(70, H - 14)); if (clear(Pd, 6)) { make(Pd, 6); Pd.kind = 'pond'; Pd.lot = L; T.feats.push(Pd); return; } }
      if (!hz) { var t0 = pw; pw = Math.min(80, W - 20); ph = Math.min(150, H - 20); }
      if (pw >= 60 && ph >= 34) [0, -1, 1].some(function (sl) { slide = sl; var Te = centred(pw + 14, ph + 14), Po = centred(pw, ph); if (!clear(Te, 4)) return false; make(Te, 4); Te.kind = 'patio'; Te.lot = L; T.feats.push(Te); Po.kind = 'pool'; Po.lot = L; T.feats.push(Po); return true; });
    } else if (K.yard === 'suburb' && roll < 0.5) {
      // a wooden deck against the back of the house
      var B = L.b[0], D = L.face === 'n' ? { x0: B.x0 + 10, x1: B.x1 - 10, y0: B.y1, y1: B.y1 + 34 } : L.face === 's' ? { x0: B.x0 + 10, x1: B.x1 - 10, y0: B.y0 - 34, y1: B.y0 } : L.face === 'w' ? { x0: B.x1, x1: B.x1 + 34, y0: B.y0 + 10, y1: B.y1 - 10 } : { x0: B.x0 - 34, x1: B.x0, y0: B.y0 + 10, y1: B.y1 - 10 };
      if (twOverlap(D, Y, -1) || true) { var inLot = D.x0 >= L.x0 && D.x1 <= L.x1 && D.y0 >= L.y0 && D.y1 <= L.y1; if (inLot && clear(D, 2)) { make(D, 2); D.kind = 'deck'; D.lot = L; T.feats.push(D); } }
    } else if (K.yard === 'farm') {
      // a tool shed in the farmyard: in a corner of the yard (front corners first: a farmhouse's yard is in front of it)
      var sw = 70, sh = 54, Ls = [[L.x0 + 14, L.y0 + 14], [L.x1 - 14 - sw, L.y0 + 14], [L.x0 + 14, L.y1 - 14 - sh], [L.x1 - 14 - sw, L.y1 - 14 - sh]];
      Ls.some(function (q) { var S = { x0: q[0], y0: q[1], x1: q[0] + sw, y1: q[1] + sh }; if (!clear(S, 10)) return false; make(S, 10); S.roof = 'shed'; S.lot = L; S.name = ''; T.bld.push(S); L.b.push(S); return true; });
    }
  });
}
/* ---------- the forests' own details ----------
   Stone lanterns in pairs up the Ryuudou stair; a stream (PLAN.streams) from the temple lake down the hillside to a pool;
   and undergrowth: bushes and ferns in the gaps between crowns, a few boulders and fallen trunks. Bushes and ferns are
   ground cover (they never collide); boulders and trunks do. */
var FOR = { lantern: 190, bushes: 0.6, boulders: 0.04 };
function twForestDetail(P, T, C) {
  var r = C.r, d = C.d, own = function (q) { q.feature = 'forest'; return q; };
  (P.roads || []).filter(function (q) { return q.c === 'stair' && plInPoly(q.line[Math.floor(q.line.length / 2)][0], q.line[Math.floor(q.line.length / 2)][1], d.poly); }).forEach(function (q) {
    var cum = [0]; for (var i = 1; i < q.line.length; i++) cum.push(cum[i - 1] + Math.hypot(q.line[i][0] - q.line[i - 1][0], q.line[i][1] - q.line[i - 1][1]));
    for (var s = 120; s < cum[cum.length - 1] - 120; s += FOR.lantern) {
      var k = 1; while (k < cum.length - 1 && cum[k] < s) k++; var a = q.line[k - 1], b = q.line[k], L = cum[k] - cum[k - 1] || 1, t = (s - cum[k - 1]) / L, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      [-1, 1].forEach(function (sd) { var lx = x - ty * sd * (q.hw + 20), ly = y + tx * sd * (q.hw + 20); T.trees = T.trees.filter(function (tr) { return Math.hypot(tr.x - lx, tr.y - ly) > tr.r + 14; }); T.props.push(own({ kind: 'lantern', x: lx, y: ly, r: 9 })); });
    }
  });
  (P.streams || []).filter(function (st) { return st.d === C.did; }).forEach(function (st) {
    var line = plSmooth(st.pts, true), S = own({ kind: 'stream', pts: line, w: st.w || 34, pond: st.pond, bb: twBB(line) }); T.feats.push(S);
    T.trees = T.trees.filter(function (tr) { return plLineD(tr.x, tr.y, line) > S.w / 2 + tr.r + 6 && (!st.pond || Math.hypot((tr.x - st.pond.x) / (st.pond.rx + tr.r + 8), (tr.y - st.pond.y) / (st.pond.ry + tr.r + 8)) > 1); });
  });
  // undergrowth in the gaps; boulders and fallen trunks here and there
  var xs = d.poly.map(function (p) { return p[0]; }), ys = d.poly.map(function (p) { return p[1]; }), X0 = Math.min.apply(null, xs), Y0 = Math.min.apply(null, ys), X1 = Math.max.apply(null, xs), Y1 = Math.max.apply(null, ys);
  var grid = {}; T.trees.forEach(function (t) { var k = Math.floor(t.x / 100) + ',' + Math.floor(t.y / 100); (grid[k] = grid[k] || []).push(t); });
  function nearTree(x, y, pad) { for (var gx = -1; gx <= 1; gx++) for (var gy = -1; gy <= 1; gy++) { var l = grid[(Math.floor(x / 100) + gx) + ',' + (Math.floor(y / 100) + gy)]; if (l && l.some(function (t) { return Math.hypot(t.x - x, t.y - y) < t.r + pad; })) return true; } return false; }
  var streams = T.feats.filter(function (q) { return q.kind === 'stream'; });
  function clearGround(x, y, pad) {
    if (!plInPoly(x, y, d.poly) || !plInPoly(x, y, P.outline)) return false;
    if (P.roads.some(function (q) { return plLineD(x, y, q.line) < q.hw + pad + 10; })) return false;
    if (P.lake && plInLake(P, x, y, pad + 50)) return false;
    if (streams.some(function (q) { return plLineD(x, y, q.pts) < q.w / 2 + pad + 6; })) return false;
    if (T.lots.some(function (L) { return twRectD(L, x, y) < pad + 10; }) || T.feats.some(function (q) { return q.kind === 'park' && plInPoly(x, y, q.poly); }) || T.feats.some(function (q) { return q.kind === 'cave' && Math.hypot(q.x - x, q.y - y) < 160; })) return false;
    return true;
  }
  var area = (X1 - X0) * (Y1 - Y0), nB = Math.round(area / 9000 * FOR.bushes);
  for (var n = 0; n < nB; n++) { var x = X0 + r() * (X1 - X0), y = Y0 + r() * (Y1 - Y0), br = 8 + r() * 10; if (nearTree(x, y, br * 0.4) || !clearGround(x, y, br)) continue; T.props.push(own({ kind: r() < 0.6 ? 'bush' : 'fern', x: x, y: y, r: br })); }
  var nR = Math.round(area / 90000 * FOR.boulders * 10);
  for (var m = 0; m < nR; m++) { var bx = X0 + r() * (X1 - X0), by = Y0 + r() * (Y1 - Y0), rr = 14 + r() * 16; if (nearTree(bx, by, rr + 4) || !clearGround(bx, by, rr + 20)) continue;
    if (r() < 0.5) T.props.push(own({ kind: 'boulder', x: bx, y: by, r: rr })); else { var hz = r() < 0.5, Lg = hz ? { x0: bx - 60, x1: bx + 60, y0: by - 11, y1: by + 11 } : { x0: bx - 11, x1: bx + 11, y0: by - 60, y1: by + 60 }; if (!nearTree(Lg.x0, Lg.y0, 10) && !nearTree(Lg.x1, Lg.y1, 10) && clearGround(Lg.x0, Lg.y0, 20) && clearGround(Lg.x1, Lg.y1, 20)) { Lg.kind = 'log'; T.props.push(own(Lg)); } } }
}
