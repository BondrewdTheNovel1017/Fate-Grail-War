/* ---- the new Fuyuki as a war map (2.0 update 21, step 4a) ----
   MAPS.nf is built at load from the baked city (FUYUKI_DATA, written by tools/bake.js) with the same interface as the
   old MAPS.city: buildings, walls, fences and collidable props are rectangles (b), trees and posts circles (o; a tree
   collides at its trunk, NF.trunk of its crown), water is blocks that stop feet but not shots (nb), the roads are
   centre lines (lines) the nav graph follows, and the interiors are the old city's rooms moved east of NF.IX, with new
   doors on the new homes. Everything is drawn by src/ui/81c-nf-draw.js from FUYUKI_DATA itself (blocks are `hide`). */
var NF = { IX: 14400, gap: 200, trunk: 0.38, fence: { wall: 14, tsuiji: 16, stone: 14, iron: 8, fence: 8, hedge: 16, tamagaki: 8, castle: 18 }, band: 60, navGap: 340, walkPad: 26 };
// the rectangles a polygon covers, in horizontal bands (a scanline fill), each band's spans merged
function nfPolyRects(poly, band, y0, y1) {
  var out = [];
  for (var y = y0; y < y1; y += band) {
    var yc = y + band / 2, xs = [];
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort(function (p, q) { return p - q; });
    for (var k = 0; k + 1 < xs.length; k += 2) if (xs[k + 1] - xs[k] > 4) out.push([xs[k], y, xs[k + 1], y + band]);
  }
  return out;
}
function nfOffset(line, k) { return line.map(function (p, i) { var q = line[Math.min(i + 1, line.length - 1)], r = line[Math.max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * k, p[1] + dx / L * k]; }); }
MAPS.nf = (function () {
  var D = typeof FUYUKI_DATA !== 'undefined' ? FUYUKI_DATA : null; if (!D) return null;
  NF.IX = Math.max(14400, Math.round(D.w + 400)); NF.S = D.S || 1;
  var old = MAPS.city, dx = NF.IX - old.cityW - 400, CW = D.w, b = [], o = [];
  function rect(x0, y0, x1, y1, k, extra) { var q = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: Math.max(2, x1 - x0), h: Math.max(2, y1 - y0), k: k, hide: true }; if (extra) for (var key in extra) q[key] = extra[key]; b.push(q); return q; }
  // buildings (the castle's garden block is only a rim: its roof garden is open ground walled on the roof)
  D.bld.forEach(function (B) {
    var r = B.r;
    if (B.roof === 'terrace') { var t = 20; rect(r[0], r[1], r[2], r[1] + t, 'nfb'); rect(r[0], r[3] - t, r[2], r[3], 'nfb'); rect(r[0], r[1], r[0] + t, r[3], 'nfb'); rect(r[2] - t, r[1], r[2], r[3], 'nfb'); return; }
    rect(r[0], r[1], r[2], r[3], 'nfb', { name: B.name || '', site: B.site || '' });
  });
  // walls, fences and hedges: thin rectangles along each run (gates are the gaps the town left)
  D.fences.forEach(function (z) {
    var r = z.r, t = (NF.fence[z.kind] || 10) / 2, hz = r[2] - r[0] >= r[3] - r[1];
    if (z.roof) { rect(r[0] - t, r[1] - t, r[2] + t, r[3] + t, 'nfw', { roof: true }); return; }
    rect(hz ? r[0] : r[0] - t, hz ? r[1] - t : r[1], hz ? r[2] : r[2] + t, hz ? r[3] + t : r[3], 'nfw');
  });
  // props that stand in the way
  var SOLID = { container: 1, craneLeg: 1, car: 1, vending: 1, log: 1, planter: 1, grave: 1, offering: 1, swings: 1, slide: 1, bike: 0 };
  var ROUND = { woodpile: 1, lantern: 1, komainu: 1, statue: 1, fountain: 1, boulder: 1, stump: 1, light: 1, climber: 1 };
  D.props.forEach(function (p) {
    if (SOLID[p.kind] && p.x0 !== undefined) rect(p.x0, p.y0, p.x1, p.y1, 'nfp');
    else if (p.kind === 'grave') rect(p.x - 10, p.y - 6, p.x + 10, p.y + 6, 'nfp');
    else if (ROUND[p.kind]) o.push({ x: p.x, y: p.y, r: p.r || 10, k: 'post', h: true });
  });
  D.trees.forEach(function (t) { o.push({ x: t[0], y: t[1], r: Math.max(7, Math.round(t[2] * NF.trunk)), k: 'tree', h: true }); });
  D.poles.forEach(function (p) { o.push({ x: p[0], y: p[1], r: 6, k: 'post', h: true }); });
  // water stops feet but not shots: the river (its low banks stay walkable) except under the road bridges, the sea,
  // the temple lake, park ponds, yard pools; the gap between city and interiors is solid
  var rw = D.river.w / 2, wet = rw - 50, L = nfOffset(D.river.line, -wet), R2 = nfOffset(D.river.line, wet), rpoly = L.concat(R2.slice().reverse());
  var decks = D.ground.decks.filter(function (d) { return !d.rail; }).map(function (d) { var ys = d.pts.map(function (p) { return p[1]; }); return [Math.min.apply(null, ys) - d.hw - (d.walk ? 30 : 0), Math.max.apply(null, ys) + d.hw + (d.walk ? 30 : 0)]; });
  nfPolyRects(rpoly, NF.band, 0, D.h + 200).forEach(function (q) { if (decks.some(function (y) { return q[3] > y[0] && q[1] < y[1]; })) return; rect(q[0], q[1], q[2], q[3], 'water', { nb: true }); });
  nfPolyRects(D.ground.sea, NF.band, 5400 * NF.S, D.h + 260).forEach(function (q) { rect(Math.max(-200, q[0]), q[1], Math.min(CW + 200, q[2]), q[3], 'water', { nb: true }); });
  var lk = D.lake, lp = []; for (var a = 0; a < 6.283; a += 0.2) lp.push([lk.x + Math.cos(a) * lk.rx, lk.y + Math.sin(a) * lk.ry]);
  nfPolyRects(lp, 40, lk.y - lk.ry, lk.y + lk.ry).forEach(function (q) { rect(q[0], q[1], q[2], q[3], 'water', { nb: true }); });
  D.feats.forEach(function (q) {
    if (q.kind === 'pool') rect(q.x0, q.y0, q.x1, q.y1, 'water', { nb: true });
    if (q.kind === 'pond') rect(q.x0 + 8, q.y0 + 8, q.x1 - 8, q.y1 - 8, 'water', { nb: true });
    if (q.kind === 'park' && q.stream && q.stream.pond) { var pd = q.stream.pond; rect(pd.x - pd.rx * 0.8, pd.y - pd.ry * 0.8, pd.x + pd.rx * 0.8, pd.y + pd.ry * 0.8, 'water', { nb: true }); }
    if (q.kind === 'stream' && q.pond) { var pd2 = q.pond; rect(pd2.x - pd2.rx * 0.8, pd2.y - pd2.ry * 0.8, pd2.x + pd2.rx * 0.8, pd2.y + pd2.ry * 0.8, 'water', { nb: true }); }
  });
  rect(CW + 50, 0, NF.IX - 50, D.h + 400, 'void');
  rect(-400, -400, CW + 50, -60, 'void'); rect(-400, -400, -60, D.h + 400, 'void');
  // beyond the outline where there is no sea: the map stops at the forest and hills (outside the land, in bands)
  for (var by = -60; by < D.h + 200; by += NF.band) {
    var yc = by + NF.band / 2, xs = [];
    for (var i = 0, j = D.outline.length - 1; i < D.outline.length; j = i++) { var p = D.outline[i], q = D.outline[j]; if ((p[1] > yc) !== (q[1] > yc)) xs.push(p[0] + (yc - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
    xs.sort(function (u, v) { return u - v; }); var cur = -400;
    for (var k2 = 0; k2 + 1 < xs.length; k2 += 2) { if (xs[k2] - cur > 4) rect(cur, by, xs[k2], by + NF.band, 'void', { nb: true }); cur = xs[k2 + 1]; }
    if (CW + 50 - cur > 4) rect(cur, by, CW + 50, by + NF.band, 'void', { nb: true });
  }
  // the interiors: the old city's rooms and everything inside them, moved east
  var rooms = old.rooms.map(function (r) { var q = {}; for (var k in r) q[k] = r[k]; q.x0 += dx; q.x1 += dx; q.parts = r.parts.map(function (p) { var c = {}; for (var pk in p) c[pk] = p[pk]; c.x0 += dx; c.x1 += dx; return c; }); q.gaps = (r.gaps || []).map(function (g) { return { x: g.x + dx, y: g.y, v: g.v }; }); return q; });
  old.b.forEach(function (q) { if (q.x < old.cityW) return; var c = {}; for (var k in q) c[k] = q[k]; c.x += dx; b.push(c); });
  old.o.forEach(function (p) { if (p.x < old.cityW) return; o.push({ x: p.x + dx, y: p.y, r: p.r, k: p.k }); });
  var shiftP = function (p) { return { x: p.x + dx, y: p.y, nx: p.nx, ny: p.ny }; };
  // doors on the new homes: the main building's face toward its gate leads into that family's rooms
  var siteRect = function (id) { return D.sites.filter(function (s) { return s.id === id; })[0]; };
  var lots = D.lots, doors = [], homes = {}, walks = [], plots = [], plotInfo = [];
  function faceOf(lotIdx) { return lots[lotIdx] ? lots[lotIdx].face : 's'; }
  var N4 = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
  function frontDoor(B, face) { var r = B.r, n = N4[face] || [0, 1], cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2; return { x: n[0] ? (n[0] > 0 ? r[2] : r[0]) : cx, y: n[1] ? (n[1] > 0 ? r[3] : r[1]) : cy, nx: n[0], ny: n[1] }; }
  function gateOf(id) { return D.feats.filter(function (q) { return q.kind === 'gate' && q.site === id && !q.side && !q.closed; })[0]; }
  function siteMain(id) { var bs = D.bld.filter(function (B) { return B.site === id; }); return bs.filter(function (B) { return B.door; })[0] || bs.filter(function (B) { return /hall|house|mansion|church|keep|main/.test(B.name || ''); })[0] || bs.sort(function (p, q) { return (q.r[2] - q.r[0]) * (q.r[3] - q.r[1]) - (p.r[2] - p.r[0]) * (p.r[3] - p.r[1]); })[0]; }
  // a footpath from a door out through the gate to the road, so the nav graph can walk in
  function walkFrom(d, id) {
    var gt = gateOf(id), out = [d.x + d.nx * 70, d.y + d.ny * 70], ch = [out];
    if (gt) { var face = siteRect(id) ? faceOf(lots.findIndex(function (L) { return L.site === id; })) : 's', n = N4[face] || [0, 1]; ch.push([gt.x - n[0] * 40, gt.y - n[1] * 40]); ch.push([gt.x + n[0] * 90, gt.y + n[1] * 90]); }
    walks.push(ch); return ch[ch.length - 1];
  }
  var OLDDOOR = {}; old.doors.forEach(function (d) { OLDDOOR[d.id] = d; });
  ['emiya', 'tohsaka', 'matou', 'einzbern', 'church', 'hyatt', 'mackenzie'].forEach(function (id) {
    var s = siteRect(id), od = OLDDOOR[id]; if (!s || !od) return;
    var li = lots.findIndex(function (L) { return L.site === id; }), face = faceOf(li), B = siteMain(id); if (!B) return;
    var d = frontDoor(B, face), end = walkFrom(d, id);
    doors.push({ id: id, room: od.room, out: d, in: shiftP(od.in) });
    homes[id] = { name: (old.homes[id] || {}).name || s.name, x: Math.round(end[0]), y: Math.round(end[1]), style: (old.homes[id] || {}).style };
  });
  // the Emiya storehouse has its own door into its own room (the summoning spot)
  (function () {
    var sh = D.bld.filter(function (B) { return B.site === 'emiya' && /storehouse/.test(B.name || ''); })[0], od = OLDDOOR.shed; if (!sh || !od) return;
    var hb = siteMain('emiya'), face = hb ? ((sh.r[1] + sh.r[3]) / 2 < (hb.r[1] + hb.r[3]) / 2 ? 's' : 'n') : 's', d = frontDoor(sh, face);
    doors.push({ id: 'shed', room: 'shed', out: d, in: shiftP(od.in) });
    var md = doors.filter(function (q) { return q.id === 'emiya'; })[0]; if (md) walks.push([[d.x + d.nx * 70, d.y + d.ny * 70], [md.out.x + md.out.nx * 70, md.out.y + md.out.ny * 70]]);
  })();
  // the Emiya dojo has its own door facing the house across the yard, and the main house a back door from the engawa
  (function () {
    var dj = D.bld.filter(function (B) { return B.site === 'emiya' && /dojo/.test(B.name || ''); })[0], hb = siteMain('emiya'), od = OLDDOOR.dojo, oy = OLDDOOR.emiya_yard; if (!hb) return;
    var hc = [(hb.r[0] + hb.r[2]) / 2, (hb.r[1] + hb.r[3]) / 2], md = doors.filter(function (q) { return q.id === 'emiya'; })[0];
    if (dj && od) { var dc = [(dj.r[0] + dj.r[2]) / 2, (dj.r[1] + dj.r[3]) / 2], dxh = hc[0] - dc[0], dyh = hc[1] - dc[1], f = Math.abs(dyh) > Math.abs(dxh) ? (dyh < 0 ? 'n' : 's') : (dxh < 0 ? 'w' : 'e'), d = frontDoor(dj, f);
      doors.push({ id: 'dojo', room: 'dojo', out: d, in: shiftP(od.in) }); }
    if (oy && md) { var back = { n: 's', s: 'n', w: 'e', e: 'w' }[faceOf(lots.findIndex(function (L) { return L.site === 'emiya'; }))], mh = D.bld.filter(function (B) { return B.site === 'emiya' && /main house/.test(B.name || ''); })[0] || hb, d2 = frontDoor(mh, back);
      doors.push({ id: 'emiya_yard', room: 'emiya', out: d2, in: shiftP(oy.in) }); }
  })();
  // Ryuudou Temple's main hall: a door on its front, with a walk to the gate (no team's home)
  (function () { var od = OLDDOOR.temple, li = lots.findIndex(function (L) { return L.site === 'temple'; }), B = siteMain('temple'); if (!od || !B) return; var d = frontDoor(B, faceOf(li)); walkFrom(d, 'temple'); doors.push({ id: 'temple', room: 'temple', out: d, in: shiftP(od.in) }); })();
  // the academy's front doors on the schoolyard
  (function () { var main = D.bld.filter(function (B) { return B.site === 'academy' && /main/.test(B.name || ''); })[0], od = OLDDOOR.school; if (!main || !od) return; var d = frontDoor(main, faceOf(lots.findIndex(function (L) { return L.site === 'academy'; }))); doors.push({ id: 'school', room: 'school', out: d, in: shiftP(od.in) }); walkFrom(d, 'academy'); })();
  // the Great Cavern's mouth on the hillside
  (function () { var cv = D.feats.filter(function (q) { return q.kind === 'cave'; })[0], od = OLDDOOR.cavern; if (!cv || !od) return; doors.push({ id: 'cavern', room: 'cavern', out: { x: cv.x, y: cv.y + 40, nx: 0, ny: 1 }, in: shiftP(od.in) }); })();
  // the banquet: the roof garden is a walled court reached only by the grand stair inside the castle
  (function () { var rd = D.feats.filter(function (q) { return q.kind === 'rdoor'; })[0], od = OLDDOOR.court; if (!rd || !od) return; var ct = D.feats.filter(function (q) { return q.kind === 'court' && q.roof; })[0], cy = ct ? (ct.y0 + ct.y1) / 2 : rd.y - 1, ny = rd.y > cy ? -1 : 1; doors.push({ id: 'court', room: 'einzbern', court: true, out: { x: rd.x, y: rd.y + ny * 40, nx: 0, ny: ny }, in: shiftP(od.in) }); })();
  // estates and safehouses: the plan's plots, already built; a team without a family seat takes one
  D.sites.forEach(function (s) {
    if (s.kind !== 'estate' && s.kind !== 'safe' && s.kind !== 'unique') return;
    var li = lots.findIndex(function (L) { return L.site === s.id; }), face = faceOf(li), B = D.bld.filter(function (q) { return q.site === s.id; })[0]; if (!B) return;
    var d = frontDoor(B, face), end = walkFrom(d, s.id); plots.push([Math.round(end[0]), Math.round(end[1]) - 120]); plotInfo.push({ id: s.id, door: d, name: s.name });
  });
  var spots = {}; for (var k in old.spots) spots[k] = { x: old.spots[k].x + dx, y: old.spots[k].y, name: old.spots[k].name };
  var estates = old.estates.map(function (e) { return { id: e.id, spot: { x: e.spot.x + dx, y: e.spot.y }, in: { x: e.in.x + dx, y: e.in.y, nx: e.in.nx, ny: e.in.ny } }; });
  var labels = D.districts.map(function (d) { var xs = d.poly.map(function (p) { return p[0]; }), ys = d.poly.map(function (p) { return p[1]; }); return [d.name, (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2]; });
  var lines = D.roads.map(function (r) { return { id: r.id, name: r.name, c: r.c, hw: r.hw, line: r.line, hidden: r.hidden }; });
  var spawnIds = ['emiya', 'tohsaka', 'einzbern', 'church', 'hyatt', 'mackenzie', 'matou'];
  return {
    id: 'nf', name: 'Fuyuki (new)', place: 'Miyama and Shinto across the Mion River', blurb: 'The new war map.', theme: 'nf', walkJoin: 1100, w: NF.IX + 8000, h: D.h + 200, cityW: CW + 100, rects: true,
    data: D, lines: lines, roads: [], zones: [], walks: walks, spots: spots, estates: estates, o: o, b: b, labels: labels, doors: doors, rooms: rooms, homes: homes, plots: plots, plotInfo: plotInfo,
    haven: homes.church ? { x: homes.church.x, y: homes.church.y, name: 'Kotomine Church' } : null, river: null,
    spawns: spawnIds.filter(function (id) { return homes[id]; }).map(function (id) { return [homes[id].x, homes[id].y]; })
  };
})();
