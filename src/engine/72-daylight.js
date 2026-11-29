/* ---- Alleys, witnesses who must see, and the daylight rules (2.0 update 24, docs/map-overhaul.md §5).
   Alleys are the narrow passages between the backs and sides of commercial buildings (shop rows, offices, warehouses,
   flats): dark even by day, never walked by civilians. A civilian only witnesses what it can see: buildings and walls
   block the view (rectLos), so a fight in an alley, a walled yard or indoors goes unseen, though its noise still carries.
   By day an AI fighter never starts a fight in the open: it fights back when struck, and otherwise only engages when
   both it and its target are out of every civilian's sight (`unwatched`). ---- */
var DAYL = { aggr: 10, cache: 0.5, alleyMin: 40, alleyMax: 170, alleyLen: 150 };
var ALLEY_ROOF = { office: 1, tower: 1, apt: 1, flat: 1, warehouse: 1, machiya: 1, garage: 1, station: 1, konbini: 1 };
function nfAlleys(D) {
  var B = D.bld.filter(function (b) { return !b.round && ALLEY_ROOF[b.roof]; }), out = [];
  var roads = D.roads.filter(function (r) { return !r.hidden; });
  var clearOfRoads = function (q) { var cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2; return !roads.some(function (r) { return plLineD(cx, cy, r.line) < r.hw + 30; }); };
  for (var i = 0; i < B.length; i++) for (var j = 0; j < B.length; j++) {
    if (i === j) continue; var a = B[i].r, b = B[j].r, q = null;
    var gx = b[0] - a[2], oy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
    if (gx >= DAYL.alleyMin && gx <= DAYL.alleyMax && oy >= DAYL.alleyLen) q = { x0: a[2], x1: b[0], y0: Math.max(a[1], b[1]), y1: Math.min(a[3], b[3]) };
    var gy = b[1] - a[3], ox = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
    if (!q && gy >= DAYL.alleyMin && gy <= DAYL.alleyMax && ox >= DAYL.alleyLen) q = { x0: Math.max(a[0], b[0]), x1: Math.min(a[2], b[2]), y0: a[3], y1: b[1] };
    if (q && clearOfRoads(q)) out.push(q);
  }
  return out;
}
if (MAPS.nf && typeof FUYUKI_DATA !== 'undefined') MAPS.nf.alleys = nfAlleys(FUYUKI_DATA);
function inAlley(x, y) { var A = MAP.alleys; if (!A) return false; for (var i = 0; i < A.length; i++) { var q = A[i]; if (x > q.x0 - 10 && x < q.x1 + 10 && y > q.y0 - 10 && y < q.y1 + 10) return true; } return false; }
// can civilian c see the point? (close enough and nothing built in between)
function civSees(c, x, y, R) { return c.on && Math.abs(c.x - x) <= R && Math.abs(c.y - y) <= R && Math.hypot(c.x - x, c.y - y) <= R && rectLos(c.x, c.y, x, y); }
// out of every civilian's sight: indoors, in an alley, or simply where no one is looking (cached briefly per fighter)
function unwatched(f) {
  if (!clockOn() || f.x > MAP.cityW) return true;
  if (f._uwT > G.time) return f._uw;
  var R = isDay() ? CIV.seeD : CIV.seeN, v = inAlley(f.x, f.y) || !(G.civ || []).some(function (c) { return civSees(c, f.x, f.y, R); });
  f._uw = v; f._uwT = G.time + DAYL.cache; return v;
}
// the daylight rule for the AI: may f open a fight with e right now?
function dayHold(f, e) {
  if (!clockOn() || !isDay() || finalNight() || G.mode !== 'war') return false;
  if (G.aggr && G.aggr[e.team + '>' + f.team] !== undefined && G.time - G.aggr[e.team + '>' + f.team] < DAYL.aggr) return false; // struck: fight back
  if (G.event && (G.event.kind === 'school' || G.event.kind === 'festival')) { if (f.x > MAP.cityW && e.x > MAP.cityW) return false; }
  return !(unwatched(f) && unwatched(e));
}
