/* ---- city navigation, doors, zones and homes ----
   AI routes along a road graph (intersections, junctions, door approaches and interior waypoints) with A*.
   Doors join the city to the walk-in interiors east of it; walking into a doorway steps through. */
function rectLos(ax, ay, bx, by, pad) {
  var L = rectsIn(ax, ay, bx, by);
  for (var i = 0; i < L.length; i++) { var r = L[i]; if (r.nb && pad === undefined) continue; if (segRect(ax, ay, bx, by, r, pad || 0)) return false; }
  return true;
}
function roomAt(x, y) { if (!MAP.rooms || x < MAP.cityW) return null; for (var i = 0; i < MAP.rooms.length; i++) { var r = MAP.rooms[i]; if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) return r; } return null; }
function zoneOf(f) { if (!MAP.cityW || f.x < MAP.cityW) return 'city'; var r = roomAt(f.x, f.y); return r ? r.id : 'void'; }
function sameZone(a, b) { return !MAP.cityW || zoneOf(a) === zoneOf(b); }

// roads as centre lines (the new Fuyuki): a node every NF.navGap along each, shared nodes where two roads meet
function navLines(M, node, link) {
  var L = M.lines.filter(function (r) { return r.c !== 'rail'; }), lists = L.map(function () { return []; });
  function cum(line) { var c = [0]; for (var i = 1; i < line.length; i++) c.push(c[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return c; }
  function along(line, cs, x, y) { var best = 1e9, bs = 0; for (var i = 0; i < line.length - 1; i++) { var a = line[i], b = line[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)) : 0, d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); if (d < best) { best = d; bs = cs[i] + t * Math.sqrt(l2); } } return { d: best, s: bs }; }
  function at(line, cs, s) { for (var i = 1; i < line.length; i++) if (s <= cs[i] || i === line.length - 1) { var a = line[i - 1], b = line[i], t = Math.max(0, Math.min(1, (s - cs[i - 1]) / ((cs[i] - cs[i - 1]) || 1))); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } }
  var C = L.map(function (r) { return cum(r.line); });
  // junctions: an end of one road on another, or two roads crossing
  for (var i = 0; i < L.length; i++) for (var j = 0; j < L.length; j++) {
    if (i === j) continue; var A = L[i], B = L[j];
    [A.line[0], A.line[A.line.length - 1]].forEach(function (e) { var q = along(B.line, C[j], e[0], e[1]); if (q.d <= B.hw + 12) { var p = at(B.line, C[j], q.s), n = node(p[0], p[1], 'x'); lists[j].push([q.s, n]); var qa = along(A.line, C[i], e[0], e[1]); lists[i].push([qa.s, n]); } });
    if (j > i) for (var a = 0; a < A.line.length - 1; a++) for (var b = 0; b < B.line.length - 1; b++) {
      var p1 = A.line[a], p2 = A.line[a + 1], p3 = B.line[b], p4 = B.line[b + 1], den = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]); if (!den) continue;
      var t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / den, u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      var x = p1[0] + (p2[0] - p1[0]) * t, y = p1[1] + (p2[1] - p1[1]) * t, nn = node(x, y, 'x');
      lists[i].push([C[i][a] + t * (C[i][a + 1] - C[i][a]), nn]); lists[j].push([C[j][b] + u * (C[j][b + 1] - C[j][b]), nn]);
    }
  }
  L.forEach(function (r, i) {
    var cs = C[i], tot = cs[cs.length - 1], lst = lists[i];
    lst.push([0, node(r.line[0][0], r.line[0][1], 'end')]); lst.push([tot, node(r.line[r.line.length - 1][0], r.line[r.line.length - 1][1], 'end')]);
    for (var s = NF.navGap; s < tot - NF.navGap / 2; s += NF.navGap) { var p = at(r.line, cs, s); lst.push([s, node(p[0], p[1], 'mid')]); }
    lst.sort(function (p, q) { return p[0] - q[0]; });
    // a curving road between two nodes: the cost is the distance along the road
    for (var k = 1; k < lst.length; k++) if (lst[k][1] !== lst[k - 1][1]) link(lst[k - 1][1], lst[k][1], Math.max(1, lst[k][0] - lst[k - 1][0]));
  });
}
function buildNav(M) {
  var nodes = [];
  function node(x, y, tag) { for (var i = 0; i < nodes.length; i++) if (Math.abs(nodes[i].x - x) < 24 && Math.abs(nodes[i].y - y) < 24) return nodes[i]; var n = { id: nodes.length, x: x, y: y, adj: [], tag: tag }; nodes.push(n); return n; }
  function link(a, b, cost, door) { if (a === b) return; if (a.adj.some(function (e) { return e.to === b.id; })) return; a.adj.push({ to: b.id, cost: cost || Math.hypot(a.x - b.x, a.y - b.y), door: door }); b.adj.push({ to: a.id, cost: cost || Math.hypot(a.x - b.x, a.y - b.y), door: door }); }
  if (M.lines) navLines(M, node, link);
  var roads = M.roads; roads.forEach(function (r) { r.pts = []; });
  for (var i = 0; i < roads.length; i++) for (var j = 0; j < roads.length; j++) {
    var h = roads[i], v = roads[j]; if (!h.h || v.h) continue;
    var ix = v.x0, iy = h.y0; if (ix >= h.x0 - 1 && ix <= h.x1 + 1 && iy >= v.y0 - 1 && iy <= v.y1 + 1) { var n = node(ix, iy, 'x'); h.pts.push(n); v.pts.push(n); }
  }
  roads.forEach(function (r) {
    r.pts.push(node(r.x0, r.y0, 'end')); r.pts.push(node(r.h ? r.x1 : r.x0, r.h ? r.y0 : r.y1, 'end'));
    var len = r.h ? r.x1 - r.x0 : r.y1 - r.y0; for (var t = 700; t < len - 300; t += 700) r.pts.push(node(r.h ? r.x0 + t : r.x0, r.h ? r.y0 : r.y0 + t, 'mid'));
    r.pts.sort(function (a, b) { return r.h ? a.x - b.x : a.y - b.y; });
    for (var k = 1; k < r.pts.length; k++) link(r.pts[k - 1], r.pts[k]);
  });
  // footpaths through walled yards: a chain of waypoints whose ends join the nearest road
  (M.walks || []).forEach(function (ch) { var prev = null; ch.forEach(function (p) { var n = node(p[0], p[1], 'walk'); if (prev) link(prev, n); prev = n; }); });
  var walkNodes = nodes.filter(function (n) { return n.tag === 'walk'; });
  walkNodes.forEach(function (n) { if (n.adj.length > 1) return; var best = null, bd = 1e9; nodes.forEach(function (q) { if (q.tag === 'walk') return; var d = Math.hypot(q.x - n.x, q.y - n.y); if (d < bd && d < (M.walkJoin || 600) && rectLos(n.x, n.y, q.x, q.y, 16)) { bd = d; best = q; } }); if (best) link(n, best); });
  var roadNodes = nodes.slice();
  function nearestReach(x, y, pool, maxD) {
    var c = pool.map(function (n) { return [n, Math.hypot(n.x - x, n.y - y)]; }).filter(function (q) { return q[1] < (maxD || 1e9); }).sort(function (a, b) { return a[1] - b[1]; });
    var out = []; for (var i2 = 0; i2 < c.length && out.length < 2; i2++) if (rectLos(x, y, c[i2][0].x, c[i2][0].y, 16)) out.push(c[i2][0]);
    if (!out.length && c.length) out.push(c[0][0]); return out;
  }
  // interiors: a loose grid of waypoints in each room, linked where the way is clear
  (M.rooms || []).forEach(function (rm) {
    var pts = [];
    for (var x = rm.x0 + 90; x < rm.x1 - 50; x += 170) for (var y = rm.y0 + 90; y < rm.y1 - 50; y += 170) {
      if (rectsIn(x - 30, y - 30, x + 30, y + 30).some(function (r) { return inRect(r, x, y, 30); })) continue;
      pts.push(node(x, y, rm.id));
    }
    (rm.gaps || []).forEach(function (gp) { pts.push(node(gp.x, gp.y, rm.id)); pts.push(node(gp.x + (gp.v ? -90 : 0), gp.y + (gp.v ? 0 : -90), rm.id)); pts.push(node(gp.x + (gp.v ? 90 : 0), gp.y + (gp.v ? 0 : 90), rm.id)); });
    rm.nodes = pts;
    for (var a = 0; a < pts.length; a++) for (var b2 = a + 1; b2 < pts.length; b2++) { var d = Math.hypot(pts[a].x - pts[b2].x, pts[a].y - pts[b2].y); if (d < 400 && rectLos(pts[a].x, pts[a].y, pts[b2].x, pts[b2].y, 18)) link(pts[a], pts[b2], d); }
  });
  (M.doors || []).forEach(function (d) {
    var o = node(d.out.x + d.out.nx * 70, d.out.y + d.out.ny * 70, 'door'), inn = node(d.in.x - d.in.nx * 70, d.in.y - d.in.ny * 70, 'door');
    d.outNode = o.id; d.inNode = inn.id;
    if (!d.court) nearestReach(o.x, o.y, roadNodes, 900).forEach(function (n) { link(o, n); }); // the courtyard is walled in: only its stair leads there
    var rm = (M.rooms || []).find(function (r) { return r.id === d.room; });
    nearestReach(inn.x, inn.y, rm ? rm.nodes : [], 600).forEach(function (n) { link(inn, n); });
    link(o, inn, 80, d);
  });
  M.nav = { nodes: nodes, roadNodes: roadNodes };
}
function navAttach(x, y) {
  var N = MAP.nav, rm = roomAt(x, y), pool = rm ? rm.nodes.concat(N.nodes.filter(function (n) { return n.tag === 'door' && Math.hypot(n.x - x, n.y - y) < 600; })) : N.roadNodes.concat(N.nodes.filter(function (n) { return n.tag === 'door' && n.x < MAP.cityW; }));
  var best = null, bd = 1e9, cands = [];
  pool.forEach(function (n) { var d = Math.hypot(n.x - x, n.y - y); cands.push([n, d]); });
  cands.sort(function (a, b) { return a[1] - b[1]; });
  for (var i = 0; i < Math.min(6, cands.length); i++) if (rectLos(x, y, cands[i][0].x, cands[i][0].y, 14)) return cands[i][0];
  return cands.length ? cands[0][0] : null;
}
function navPath(sx, sy, tx, ty) {
  var N = MAP.nav; if (!N) return null;
  var a = navAttach(sx, sy), z = navAttach(tx, ty); if (!a || !z) return null;
  var open = [a.id], g = {}, f = {}, from = {}, closed = {}; g[a.id] = 0; f[a.id] = Math.hypot(a.x - z.x, a.y - z.y);
  var guard = 0;
  while (open.length && guard++ < 4000) {
    var bi = 0; for (var i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i;
    var cur = open.splice(bi, 1)[0]; if (cur === z.id) break; closed[cur] = true;
    var cn = N.nodes[cur];
    for (var k = 0; k < cn.adj.length; k++) {
      var e = cn.adj[k]; if (closed[e.to]) continue; var ng = g[cur] + e.cost;
      if (g[e.to] === undefined || ng < g[e.to]) { g[e.to] = ng; from[e.to] = { n: cur, door: e.door }; var tn = N.nodes[e.to]; f[e.to] = ng + Math.hypot(tn.x - z.x, tn.y - z.y); if (open.indexOf(e.to) < 0) open.push(e.to); }
    }
  }
  if (g[z.id] === undefined) return null;
  var path = [], c = z.id;
  while (c !== a.id) { var st = from[c], n2 = N.nodes[c]; if (st.door) { var dd = st.door, goingIn = c === dd.inNode; path.unshift({ x: n2.x, y: n2.y }); path.unshift(goingIn ? { x: dd.out.x - dd.out.nx * 40, y: dd.out.y - dd.out.ny * 40, door: dd } : { x: dd.in.x + dd.in.nx * 40, y: dd.in.y + dd.in.ny * 40, door: dd }); } else path.unshift({ x: n2.x, y: n2.y }); c = st.n; }
  path.unshift({ x: a.x, y: a.y });
  return path;
}
// where should f head next on its way to (tx, ty)?
function cityNav(f, tx, ty) {
  var tz = (!MAP.cityW || tx < MAP.cityW) ? 'city' : ((roomAt(tx, ty) || {}).id || 'void'), fz = zoneOf(f);
  if (fz === tz && rectLos(f.x, f.y, tx, ty, FR - 4)) { f.nav = null; return [tx, ty]; }
  var N = f.nav;
  if (!N || Math.hypot(N.gx - tx, N.gy - ty) > 280 || G.time > N.t || N.zone !== fz) { N = f.nav = { gx: tx, gy: ty, t: G.time + 3, zone: fz, path: navPath(f.x, f.y, tx, ty), i: 0 }; }
  var P = N.path; if (!P || !P.length) return [tx, ty];
  while (N.i < P.length - 1) {
    var p = P[N.i]; if (p.door) break;
    var nx = P[N.i + 1];
    if (Math.hypot(p.x - f.x, p.y - f.y) < 90 || (!nx.door && rectLos(f.x, f.y, nx.x, nx.y, FR))) N.i++; else break;
  }
  var w = P[N.i]; if (N.i >= P.length - 1 && Math.hypot(w.x - f.x, w.y - f.y) < 90) return [tx, ty];
  return [w.x, w.y];
}
/* ---- doors: walking into a doorway steps through it ---- */
function doorTick(f, dt) {
  if (!MAP.doors || f.st === 'dead' || f.inM || f.spirit === 1 || f.spirit === 3) return;
  if (f.doorT > 0) { f.doorT -= dt; return; }
  var mx = f.inp.mx, my = f.inp.my; if (Math.hypot(mx, my) < 0.2) return;
  for (var i = 0; i < MAP.doors.length; i++) {
    var d = MAP.doors[i];
    // a street door's outside is in the city; a stair between two rooms (inner) has both sides indoors
    if ((f.x < MAP.cityW || d.inner) && !d.ruined && Math.hypot(f.x - d.out.x, f.y - d.out.y) < 52 && (mx * -d.out.nx + my * -d.out.ny) > 0.3) { if (schoolBars(f, d)) return; stepDoor(f, d.in.x - d.in.nx * 60, d.in.y - d.in.ny * 60, d, true); return; }
    if (f.x >= MAP.cityW && Math.hypot(f.x - d.in.x, f.y - d.in.y) < 52 && (mx * d.in.nx + my * d.in.ny) > 0.3) { if (schoolHolds(f, d)) return; stepDoor(f, d.out.x + d.out.nx * 60, d.out.y + d.out.ny * 60, d, false); return; }
  }
}
function stepDoor(f, x, y, d, entering) {
  f.x = x; f.y = y; f.kx = f.ky = 0; f.doorT = 0.9; f.nav = null;
  FX.fx('door', x, y, f); FX.snd('whiff', f);
  if (f === G.f[0] || entering) FX.text(f, entering ? d.room === 'einzbern' ? 'EINZBERN CASTLE' : (MAP.rooms.find(function (r) { return r.id === d.room; }) || {}).name.toUpperCase() : 'OUTSIDE');
  G.f.forEach(function (o) { if (o.foe === f || o.lock === f) o.nav = null; });
}
/* ---- homes: each master starts at their family seat; a second member of the same family gets a new estate ---- */
var MASTER_HOME = { ayaka: null, bazett: null, ryuunosuke: null, caren: 'church', rin: 'tohsaka', sakura: 'matou', kariya: 'matou', illya: 'einzbern', irisviel: 'einzbern', kirei: 'church', kayneth: 'hyatt', waver: 'mackenzie', shirou: 'emiya', kiritsugu: null, tokiomi: 'tohsaka', kuzuki: null };
var ESTATE_STYLE = { tohsaka: ['mansion_w', 'Tohsaka villa'], matou: ['mansion_d', 'Matou house'], einzbern: ['villa_e', 'Einzbern villa'], church: ['chapel', 'Church annex'], hyatt: ['hotel_s', 'Hotel suite'], mackenzie: ['house_w', 'Rented house'], emiya: ['house_jpL', 'Emiya house'], safe: ['safehouse', 'Safehouse'] };
var PLOT_ORDER = null;
function assignHomes(teams, rnd, plots) {
  rnd = rnd || Math.random;
  MAP.b = MAP.b.filter(function (q) { return !q.gen; });
  var gd = (MAP.doors || []).filter(function (d) { return d.gen; }).length; MAP.doors = (MAP.doors || []).filter(function (d) { return !d.gen; });
  (MAP.doors || []).forEach(function (d) { d.ruined = false; });
  var used = {}, freePlots = plots ? plots.slice() : shuffled(MAP.plots.map(function (p, i) { return i; }), rnd), out = [], est = (MAP.estates || []).slice(); PLOT_ORDER = freePlots.slice();
  // family seats first, in team order; Kiritsugu takes the Einzbern castle when no Einzbern does
  var key = teams.map(function (t) { return MASTER_HOME[t.master.id]; });
  teams.forEach(function (t, ti) { var k = key[ti]; if (k && MAP.homes[k] && !used[k]) { used[k] = true; key[ti] = { canon: k }; } });
  teams.forEach(function (t, ti) { if (t.master.id === 'kiritsugu' && !used.einzbern && MAP.homes.einzbern) { used.einzbern = true; key[ti] = { canon: 'einzbern' }; } });
  // family seats are fixed; each estate then takes the free plot farthest from every base already placed (a little
  // randomness among the best few keeps wars varied). A guest rebuilding the host's war gets the plots in order.
  var taken = teams.map(function (t, ti) { var k = key[ti]; return k && k.canon ? MAP.homes[k.canon] : null; }).filter(Boolean), chosen = [];
  function farPlot() {
    if (plots) return freePlots.shift();
    var sc = freePlots.map(function (pi) { var p = MAP.plots[pi], m = 1e9; taken.forEach(function (h) { m = Math.min(m, Math.hypot(h.x - p[0], h.y - p[1] - 120)); }); return { pi: pi, m: m }; });
    var best = Math.max.apply(null, sc.map(function (q) { return q.m; })), ok = sc.filter(function (q) { return q.m >= best * 0.85; }), pick = ok[Math.floor(rnd() * ok.length)] || sc[0];
    freePlots.splice(freePlots.indexOf(pick.pi), 1); return pick.pi;
  }
  teams.forEach(function (t, ti) {
    var k = key[ti];
    if (k && k.canon) { var H0 = MAP.homes[k.canon]; out.push({ team: ti, key: k.canon, name: H0.name, x: H0.x, y: H0.y, canon: true }); return; }
    var pi = farPlot(), p = MAP.plots[pi === undefined ? 0 : pi], st = ESTATE_STYLE[k || 'safe'], PI = MAP.plotInfo && MAP.plotInfo[pi === undefined ? 0 : pi]; chosen.push(pi); taken.push({ x: p[0], y: p[1] + 120 });
    // the new Fuyuki's plots are already built (a house, a door): only the old map raises a building on an empty plot
    if (!PI) MAP.b.push({ x: p[0], y: p[1] - 30, w: 300, h: 210, k: st[0], gen: true, name: st[1] });
    var h = { team: ti, key: k || 'safe', name: st[1], x: p[0], y: p[1] + 120, canon: false };
    if (PI) giveEstate(h, PI.door.x, PI.door.y, st[1], est, PI.door); else giveEstate(h, p[0], p[1] + 100, st[1], est); out.push(h);
  });
  if (!plots) PLOT_ORDER = chosen.concat(freePlots); // the order a guest must replay
  RECTS = []; MAP.b.forEach(function (b) { if (!b.walk) RECTS.push({ x0: b.x - b.w / 2, y0: b.y - b.h / 2, x1: b.x + b.w / 2, y1: b.y + b.h / 2, nb: !!b.nb, b: b }); }); buildRectGrid();
  if (gd || MAP.doors.some(function (d) { return d.gen; })) { MAP.nav = null; buildNav(MAP); }
  return out;
}
// an estate without a family seat still has rooms inside: one of the spare interiors, with a door on its plot
function giveEstate(h, dx, dy, name, pool, dn) {
  var takenIds = (MAP.doors || []).filter(function (d) { return d.gen; }).map(function (d) { return d.room; });
  var E = (pool || MAP.estates || []).filter(function (e) { return takenIds.indexOf(e.id) < 0; })[0]; if (!E) return null;
  if (pool) pool.splice(pool.indexOf(E), 1);
  var rm = MAP.rooms.find(function (r) { return r.id === E.id; }); if (rm) rm.name = name;
  MAP.doors.push({ id: E.id, room: E.id, gen: true, out: { x: dx, y: dy, nx: dn ? dn.nx : 0, ny: dn ? dn.ny : 1 }, in: { x: E.in.x, y: E.in.y, nx: E.in.nx, ny: E.in.ny } });
  h.room = E.id; h.spot = { x: E.spot.x, y: E.spot.y, name: 'The summoning circle, ' + name };
  return E;
}
function summonSpot(h) {
  if (h.canon && MAP.spots && MAP.spots[h.key]) return MAP.spots[h.key];
  if (h.spot) return h.spot;
  return { x: h.x, y: h.y - 20, name: h.name };
}
