/* ---- the war's event places, per map (2.0 update 21, step 4b) ----
   Events, day tasks, civilians and the Grail read their places from globals (EVT.challenge, EVT.school, EVT.banquet,
   EVT.summons, EVT.horror.path, EVT2.festival, GRAIL_SITES, LEY, BUSY, SCHOOL) written for the old city. setMap calls
   usePlaces(MAP): a map with `places` writes its own into those globals, any other map restores the old city's (kept
   from the first call). MAPS.nf.places is worked out from the baked city: the docks' container yard, the academy, the
   castle's roof garden, the Church forecourt, the river, the shopping arcade, the temple court, the parks. */
var PLACES0 = null;
function placesSnap() {
  return { challenge: [EVT.challenge.x, EVT.challenge.y, EVT.challenge.r], school: [EVT.school.x, EVT.school.y, EVT.school.r], banquet: [EVT.banquet.x, EVT.banquet.y, EVT.banquet.r],
    summons: [EVT.summons.x, EVT.summons.y, EVT.summons.r], horror: EVT.horror.path.map(function (p) { return p.slice(); }), festival: [EVT2.festival.x, EVT2.festival.y, EVT2.festival.r],
    grail: GRAIL_SITES.map(function (q) { return { x: q.x, y: q.y, name: q.name }; }), ley: LEY.map(function (q) { return { x: q.x, y: q.y, name: q.name }; }), busy: BUSY.map(function (p) { return p.slice(); }), schoolTask: [SCHOOL.x, SCHOOL.y] };
}
function usePlaces(m) {
  if (typeof EVT === 'undefined' || typeof EVT2 === 'undefined') return;
  if (!PLACES0) PLACES0 = placesSnap();
  var P = (m && m.places) || PLACES0, set = function (o, a) { o.x = a[0]; o.y = a[1]; if (a[2]) o.r = a[2]; }, fill = function (arr, src) { arr.length = 0; src.forEach(function (q) { arr.push(Array.isArray(q) ? q.slice() : { x: q.x, y: q.y, name: q.name }); }); };
  set(EVT.challenge, P.challenge); set(EVT.school, P.school); set(EVT.banquet, P.banquet); set(EVT.summons, P.summons); set(EVT2.festival, P.festival);
  fill(EVT.horror.path, P.horror); fill(GRAIL_SITES, P.grail); fill(LEY, P.ley); fill(BUSY, P.busy); SCHOOL.x = P.schoolTask[0]; SCHOOL.y = P.schoolTask[1];
}
function nfPlaces(M) {
  var D = M.data, S = D.S || 1, open = function (n) { return D.open.filter(function (o) { return o.name === n; })[0]; }, site = function (id) { return D.sites.filter(function (s) { return s.id === id; })[0]; };
  var lotOf = function (id) { return D.lots.filter(function (L) { return L.site === id; })[0]; };
  // a point in a site's own frame (spec offsets, gate to +y) turned to face its front road
  var atSite = function (id, x, y) { var s = site(id), L = lotOf(id), f = L ? L.face : 's', X = f === 's' ? x : f === 'n' ? -x : f === 'w' ? -y : y, Y = f === 's' ? y : f === 'n' ? -y : f === 'w' ? x : -x; return [Math.round(s.x + X * S), Math.round(s.y + Y * S)]; };
  var yard = D.feats.filter(function (q) { return q.kind === 'yard'; })[0], court = D.feats.filter(function (q) { return q.kind === 'court' && q.roof; })[0];
  var arcade = D.roads.filter(function (r) { return r.c === 'arcade'; })[0], mid = function (line, f) { return line[Math.min(line.length - 1, Math.floor(line.length * f))]; };
  var RL = D.river.line, horror = [0.36, 0.48, 0.6].map(function (f) { var p = mid(RL, f); return [p[0], p[1]]; });
  var arc = arcade ? mid(arcade.line, 0.5) : [D.w / 2, D.h / 2], cf = open('Church forecourt'), mp = open('Midori park'), rp = open('Ravine park'), sp = open('Station plaza'), sg = open('Shrine grounds');
  var temple = atSite('temple', 0, 180), academy = atSite('academy', -80, 230);
  var grail = [{ x: temple[0], y: temple[1], name: 'Ryuudou Temple' }, { x: Math.round(cf.x), y: Math.round(cf.y), name: 'the Kotomine Church forecourt' }, { x: Math.round(mp.x), y: Math.round(mp.y), name: 'Midori Park' }];
  return {
    challenge: [Math.round((yard.x0 + yard.x1) / 2), Math.round((yard.y0 + yard.y1) / 2), 720],
    school: [academy[0], academy[1], 900], schoolTask: academy,
    banquet: [Math.round((court.x0 + court.x1) / 2), Math.round((court.y0 + court.y1) / 2), 230],
    summons: [Math.round(cf.x), Math.round(cf.y), 360],
    horror: horror, festival: [arc[0], arc[1], 900], grail: grail, ley: grail,
    busy: [arc, [sp.x, sp.y], academy, [mp.x, mp.y], [rp.x, rp.y], [sg.x, sg.y], mid(RL, 0.5), [(yard.x0 + yard.x1) / 2, (yard.y0 + yard.y1) / 2]].map(function (p) { return [Math.round(p[0]), Math.round(p[1])]; })
  };
}
if (MAPS.nf) { MAPS.nf.places = nfPlaces(MAPS.nf); MAPS.nf.noiseK = 1.6; MAPS.nf.travelK = 1.7; }
