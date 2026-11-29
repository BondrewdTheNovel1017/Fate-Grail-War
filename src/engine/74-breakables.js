/* ---- Things that break (2.0 update 26): on the new map, street lamps along the avenues and streets, vending machines by
   the shops and convenience stores, and crates at the docks are solid until struck hard enough. Each is a circle in
   the map's pillars (`brk` = its index in MAP.brk), so it blocks movement, shots and sight like a tree trunk; blows,
   shots and blasts wear it down (`brkHit`), and once broken it stops blocking (`gone`, `nb`), leaves a wreck, makes a
   little noise and, by day, may be seen. A broken lamp leaves its stretch of street dark. State per war: `G.brkHp`
   (damaged ones only) and `G.brkGone` (broken ones), both sparse so they travel online cheaply. ---- */
var BRK = {
  lamp: { r: 9, hp: 40, noise: 600 },
  vend: { r: 17, hp: 70, noise: 700 },
  crate: { r: 17, hp: 26, noise: 450 },
  lampGap: 560, lampOff: 34
};
function brkBuild(D, M) {
  var out = [], roads = D.roads.filter(function (r) { return !r.hidden; }), S = D.S || 1;
  var rects = M.b.filter(function (b) { return !b.walk; });
  var blocked = function (x, y, r) { for (var i = 0; i < rects.length; i++) { var b = rects[i]; if (x > b.x - r && x < b.x + b.w + r && y > b.y - r && y < b.y + b.h + r) return true; } return false; };
  var onRoad = function (x, y, pad) { return roads.some(function (q) { return plLineD(x, y, q.line) < q.hw + pad; }); };
  var near = function (x, y, d) { return out.some(function (o) { return Math.abs(o.x - x) < d && Math.abs(o.y - y) < d; }); };
  var add = function (kind, x, y) { if (blocked(x, y, BRK[kind].r + 6) || near(x, y, BRK[kind].r * 2 + 10)) return false; out.push({ kind: kind, x: Math.round(x), y: Math.round(y), r: BRK[kind].r }); return true; };
  // street lamps: along avenues and streets, at the outer edge of the sidewalk, alternating sides
  roads.forEach(function (q) {
    if (q.c !== 'av' && q.c !== 'st') return; var L = q.line, acc = 0, side = 1, next = BRK.lampGap / 2;
    for (var i = 1; i < L.length; i++) { var a = L[i - 1], b = L[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!len) continue; var ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
      while (acc + len > next) { var t = next - acc, o = (q.hw + (q.c === 'av' ? 60 : 30) + BRK.lampOff) * side, x = a[0] + ux * t - uy * o, y = a[1] + uy * t + ux * o;
        if (!onRoad(x, y, 10)) add('lamp', x, y); side = -side; next += BRK.lampGap / 2; }
      acc += len; }
  });
  // vending machines: beside every convenience store and some shop fronts, on the road side
  D.bld.forEach(function (B, i) {
    if (B.roof !== 'konbini' && !(B.roof === 'machiya' && i % 4 === 0) && !(B.roof === 'office' && i % 6 === 0) && B.roof !== 'station') return;
    var r = B.r, f = B.face || 's', c = [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], x, y;
    if (f === 'n') { x = r[2] - 30; y = r[1] - 24; } else if (f === 's') { x = r[0] + 30; y = r[3] + 24; } else if (f === 'w') { x = r[0] - 24; y = r[3] - 30; } else { x = r[2] + 24; y = r[1] + 30; }
    if (!onRoad(x, y, 12)) add('vend', x, y); void c;
  });
  // crates: round the container yard, and by the warehouses' doors
  var cy = D.pois && D.pois.filter(function (p) { return /Container/.test(p.name || ''); })[0];
  D.bld.forEach(function (B, i) {
    if (B.roof !== 'warehouse' || i % 2) return; var r = B.r, f = B.face || 's', x = (r[0] + r[2]) / 2 + 60, y = f === 'n' ? r[1] - 30 : f === 's' ? r[3] + 30 : (r[1] + r[3]) / 2;
    if (f === 'w') x = r[0] - 30; else if (f === 'e') x = r[2] + 30;
    for (var k = 0; k < 3; k++) if (!onRoad(x + k * 38, y, 8)) add('crate', x + k * 38, y);
  });
  if (cy) for (var a = 0; a < 10; a++) { var an = a * 0.63, rr = 260 + (a % 3) * 60, x2 = cy.x * S + Math.cos(an) * rr, y2 = cy.y * S + Math.sin(an) * rr; if (!onRoad(x2, y2, 8)) add('crate', x2, y2); }
  return out;
}
if (MAPS.nf && typeof FUYUKI_DATA !== 'undefined') {
  MAPS.nf.brk = brkBuild(FUYUKI_DATA, MAPS.nf);
  MAPS.nf.brk.forEach(function (o, i) { o.p = { x: o.x, y: o.y, r: o.r, brk: i }; MAPS.nf.o.push(o.p); });
}
// a new war: everything stands again
function brkReset() { G.brkHp = {}; G.brkGone = {}; (MAP.brk || []).forEach(function (o) { o.p.gone = false; o.p.nb = false; }); }
function brkHit(i, dmg, by) {
  var o = MAP.brk && MAP.brk[i]; if (!o || G.brkGone[i] || !(dmg > 0)) return;
  var hp = (G.brkHp[i] === undefined ? BRK[o.kind].hp : G.brkHp[i]) - dmg;
  if (hp > 0) { G.brkHp[i] = hp; FX.fx('brkHit', o.x, o.y, { kind: o.kind }); return; }
  delete G.brkHp[i]; G.brkGone[i] = 1; o.p.gone = true; o.p.nb = true;
  FX.fx('brk', o.x, o.y, { kind: o.kind });
  if (by && clockOn()) { fightNoise(o.x, o.y, BRK[o.kind].noise); if (isDay()) witness(o.x, o.y, [by.team], 0.5); }
}
// keep the pillars in step with the war's state (guests get G.brkGone from the host)
function brkSync() { if (!MAP.brk || !G || !G.brkGone) return; MAP.brk.forEach(function (o, i) { var g = !!G.brkGone[i]; if (o.p.gone !== g) { o.p.gone = g; o.p.nb = g; } }); }
// blows: everything breakable in the arc in front of the striker
function brkArc(f, a, mult) {
  if (!MAP.brk || !G.brkGone || f.inM || f.x > MAP.cityW) return;
  var R = (a.reach || 60) + 20, half = (a.arc || 1.2) / 2 + 0.3, PL = pillarsIn(f.x - R, f.y - R, f.x + R, f.y + R);
  PL.forEach(function (p) { if (p.brk === undefined || p.gone) return; var d = Math.hypot(p.x - f.x, p.y - f.y); if (d > R + p.r) return; var an = Math.atan2(p.y - f.y, p.x - f.x) - f.face; an = Math.atan2(Math.sin(an), Math.cos(an)); if (Math.abs(an) > half) return; brkHit(p.brk, (a.dmg || 6) * (mult || 1) * (f.def.dmg || 1), f); });
}
// blasts: everything breakable inside the radius
function brkAt(x, y, r, dmg, by) {
  if (!MAP.brk || !G.brkGone) return;
  pillarsIn(x - r, y - r, x + r, y + r).forEach(function (p) { if (p.brk !== undefined && !p.gone && Math.hypot(p.x - x, p.y - y) < r + p.r) brkHit(p.brk, dmg, by); });
}
