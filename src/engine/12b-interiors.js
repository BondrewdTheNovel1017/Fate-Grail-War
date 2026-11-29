/* ---- interiors, second pass (2.0 update 22) ----
   Rebuilds the canon interiors of MAPS.city in more detail and closer to the story (owner, Nov 29: "more detailed across
   the board and more accurate"); MAPS.nf copies them like the rest. A rebuilt room is cleared (its old walls, furniture,
   trees and parts) and laid out again with the helpers below, all in coordinates relative to the room's corner. Parts are
   floor decoration (walkable); B blocks collide; T circles collide (posts, pillars). Rooms get `v2: true` and are drawn by
   src/ui/81e-rooms2.js. Keep the room grid in mind (nodes every 170 from x0 + 90 / y0 + 90, see buildNav): every corridor
   and band needs a row or column of free nodes, and furniture stays off the doorways. */
var IN2 = { ix: 12400 };
(function () {
  var M = MAPS.city; if (!M) return;
  var IX = IN2.ix;
  function within(r, x, y) { return x >= r.x0 - 2 && x <= r.x1 + 2 && y >= r.y0 - 2 && y <= r.y1 + 2; }
  function keep(arr, fn) { var k = arr.filter(fn); arr.length = 0; k.forEach(function (q) { arr.push(q); }); }
  function clear(id) {
    var r = M.rooms.filter(function (q) { return q.id === id; })[0]; if (!r) return;
    keep(M.b, function (q) { return !within(r, q.x, q.y); }); keep(M.o, function (q) { return !within(r, q.x, q.y); });
    keep(M.rooms, function (q) { return q !== r; });
  }
  function room(id, name, x0, y0, w, h, floor, wk) {
    var r = { id: id, name: name, x0: x0, y0: y0, x1: x0 + w, y1: y0 + h, floor: floor, parts: [], gaps: [], v2: true }; M.rooms.push(r);
    wk = wk || 'iwall';
    M.b.push({ x: x0 + w / 2, y: y0 + 12, w: w, h: 24, k: wk }, { x: x0 + w / 2, y: y0 + h - 12, w: w, h: 24, k: wk }, { x: x0 + 12, y: y0 + h / 2, w: 24, h: h, k: wk }, { x: x0 + w - 12, y: y0 + h / 2, w: 24, h: h, k: wk });
    return r;
  }
  function B(r, x, y, w, h, k, o2) { var q = { x: r.x0 + x, y: r.y0 + y, w: w, h: h, k: k }; if (o2) for (var key in o2) q[key] = o2[key]; M.b.push(q); return q; }
  function T(r, x, y, rad, k) { M.o.push({ x: r.x0 + x, y: r.y0 + y, r: rad, k: k || 'post' }); }
  function P(r, kind, x0, y0, x1, y1, o2) { var q = { kind: kind, x0: r.x0 + x0, y0: r.y0 + y0, x1: r.x0 + x1, y1: r.y0 + y1 }; if (o2) for (var key in o2) q[key] = o2[key]; r.parts.push(q); return q; }
  // walls with doorways (gaps [from, to] along the wall, relative); a doorway leaves three waypoints across it
  function wallV(r, x, y0, y1, gaps, wk) {
    var cur = y0; (gaps || []).concat([[y1, y1]]).forEach(function (g) { if (g[0] - cur > 4) M.b.push({ x: r.x0 + x, y: r.y0 + (cur + g[0]) / 2, w: 24, h: g[0] - cur, k: wk || 'iwall' }); cur = g[1]; });
    (gaps || []).forEach(function (g) { r.gaps.push({ x: r.x0 + x, y: r.y0 + (g[0] + g[1]) / 2, v: true }); });
  }
  function wallH(r, y, x0, x1, gaps, wk) {
    var cur = x0; (gaps || []).concat([[x1, x1]]).forEach(function (g) { if (g[0] - cur > 4) M.b.push({ x: r.x0 + (cur + g[0]) / 2, y: r.y0 + y, w: g[0] - cur, h: 24, k: wk || 'iwall' }); cur = g[1]; });
    (gaps || []).forEach(function (g) { r.gaps.push({ x: r.x0 + (g[0] + g[1]) / 2, y: r.y0 + y, v: false }); });
  }
  function doorIn(id, r, x, y, nx, ny) { var d = M.doors.filter(function (q) { return q.id === id; })[0]; if (d) d.in = { x: r.x0 + x, y: r.y0 + y, nx: nx, ny: ny }; return d; }

  /* ---------- the Emiya residence ----------
     A single-storey Japanese house (2000 x 1340): the genkan at the front with its step up and shoe cupboard; the bath and
     the utility room to its left, Kiritsugu's old room (the family altar) and the guest room to its right; the long corridor;
     then the living room where everyone eats round the low table, open to the kitchen; Shirou's bare room and the room
     Saber took beside it; and the engawa along the yard side, whose glass doors open on the back yard. Shoji partitions. */
  clear('emiya');
  var E = room('emiya', 'Emiya Residence', IX + 5600, 1500, 2000, 1340, 'boards');
  var SJ = 'shoji';
  // the front: genkan (x 820-1080) open to the corridor; the north rooms behind shoji
  wallV(E, 820, 24, 360, [], SJ); wallV(E, 1080, 24, 360, [], SJ); wallV(E, 420, 24, 360, [], SJ); wallV(E, 1500, 24, 360, [], SJ);
  wallH(E, 360, 24, 820, [[160, 290], [560, 690]], SJ); wallH(E, 360, 1080, 1976, [[1230, 1360], [1680, 1810]], SJ);
  P(E, 'genkan', 832, 24, 1068, 250); P(E, 'step', 832, 250, 1068, 268); P(E, 'boards', 832, 268, 1068, 360);
  B(E, 1048, 140, 30, 150, 'shoebox');
  P(E, 'tile', 24, 24, 420, 348); B(E, 210, 130, 230, 130, 'bathtub'); B(E, 380, 290, 50, 60, 'basin');
  P(E, 'boards', 432, 24, 808, 348); B(E, 490, 80, 80, 80, 'washer'); B(E, 690, 50, 210, 34, 'shelf');
  P(E, 'tatami', 1092, 24, 1488, 348); B(E, 1290, 50, 130, 40, 'butsudan'); B(E, 1170, 230, 110, 60, 'lowdesk'); P(E, 'zabuton', 1150, 140, 1200, 190);
  P(E, 'tatami', 1512, 24, 1976, 348); P(E, 'tokonoma', 1880, 40, 1964, 200); P(E, 'futon', 1560, 60, 1680, 260);
  // the corridor (y 360-500) runs the length of the house
  P(E, 'boards', 24, 372, 1976, 488, { dir: 'h' });
  wallH(E, 500, 24, 1976, [[280, 600], [1000, 1110], [1430, 1540], [1770, 1880]], SJ);
  // the living room (open to the kitchen through a wide opening), the kitchen, Shirou's room, Saber's room
  wallV(E, 900, 500, 1180, [[700, 900]], SJ); wallV(E, 1320, 500, 1180, [], SJ); wallV(E, 1650, 500, 1180, [], SJ);
  P(E, 'tatami', 24, 512, 888, 1168);
  B(E, 460, 840, 300, 170, 'chabudai'); [[290, 840], [630, 840], [400, 725], [520, 725], [400, 955], [520, 955]].forEach(function (z) { P(E, 'zabuton', z[0] - 30, z[1] - 30, z[0] + 30, z[1] + 30); });
  B(E, 60, 840, 50, 200, 'tv'); B(E, 70, 1090, 70, 110, 'shelf');
  P(E, 'kitchen', 912, 512, 1308, 1168); B(E, 1285, 760, 50, 520, 'counter'); B(E, 1280, 1100, 60, 80, 'fridge'); B(E, 1000, 1050, 40, 140, 'counter');
  P(E, 'tatami', 1332, 512, 1638, 1168); P(E, 'futon', 1420, 700, 1540, 900); B(E, 1590, 560, 70, 50, 'lowdesk');
  P(E, 'tatami', 1662, 512, 1976, 1168); P(E, 'futon', 1760, 800, 1880, 1000); P(E, 'tokonoma', 1890, 520, 1964, 680);
  // the engawa along the yard (y 1180-1316), glass doors on the yard
  wallH(E, 1180, 24, 1976, [[160, 800], [1040, 1180], [1420, 1550], [1760, 1880]], SJ);
  P(E, 'engawa', 24, 1192, 1976, 1316);
  doorIn('emiya', E, 950, 60, 0, -1);
  M.doors.push({ id: 'emiya_yard', room: 'emiya', out: { x: 2000, y: 5150, nx: 0, ny: 1 }, in: { x: E.x0 + 600, y: E.y1 - 40, nx: 0, ny: 1 } });

  /* ---------- the Emiya dojo ----------
     A plain wooden hall where Shirou trains (and is thrown about by Saber): polished boards, the kamidana on the far wall
     with a scroll, the rack of shinai and bokken, cushions along the side; the door faces the house across the yard. */
  var DJ = room('dojo', 'Emiya Dojo', IX + 5600, 3050, 1100, 700, 'dojo');
  B(DJ, 550, 44, 220, 36, 'kamidana'); P(DJ, 'scroll', 790, 30, 850, 140);
  B(DJ, 1052, 340, 40, 300, 'swordrack'); B(DJ, 48, 340, 40, 240, 'swordrack');
  [[200, 620], [300, 620], [800, 620], [900, 620]].forEach(function (z) { P(DJ, 'zabuton', z[0] - 28, z[1] - 28, z[0] + 28, z[1] + 28); });
  M.doors.push({ id: 'dojo', room: 'dojo', out: { x: 2620, y: 5165, nx: 0, ny: -1 }, in: { x: DJ.x0 + 550, y: DJ.y1 - 50, nx: 0, ny: 1 } });

  /* ---------- the Emiya storehouse ----------
     Cramped and cluttered: shelves of junk, crates, a broken stove and pipes Shirou practises on, his workbench and tools,
     and on the floor the circle where his Servant appeared (the summoning spot, unchanged). */
  var shOld = M.rooms.filter(function (q) { return q.id === 'shed'; })[0], shx = shOld.x0, shy = shOld.y0; clear('shed');
  var SH = room('shed', 'Emiya Storehouse', shx, shy, 620, 460, 'earthen');
  P(SH, 'circle', 230, 150, 390, 310);
  B(SH, 560, 140, 70, 200, 'shelf'); B(SH, 70, 330, 90, 160, 'workbench'); B(SH, 110, 90, 90, 80, 'crate'); B(SH, 560, 370, 80, 80, 'crate');
  B(SH, 200, 60, 70, 50, 'stove'); P(SH, 'junk', 380, 380, 470, 436); P(SH, 'junk', 36, 160, 110, 230); P(SH, 'mat', 250, 330, 370, 420);

  /* ---------- the Einzbern castle ----------
     The grand hall (the owner's reference): a floor of black and white marble in diamonds, the grand staircase straight
     ahead under its red carpet climbing to the doors of the roof garden, galleries with gilded railings along both sides
     above, busts on dark pedestals, gilded console tables, chandeliers and wall lamps. The wings: the dining hall (long
     table, fireplace) and the chapel on the left, the library and the armoury on the right. */
  var cOld = M.rooms.filter(function (q) { return q.id === 'einzbern'; })[0], cx = cOld.x0, cy = cOld.y0; clear('einzbern');
  var C = room('einzbern', 'Einzbern Castle', cx, cy, 2600, 1900, 'marble');
  wallV(C, 900, 24, 1876, [[500, 660], [1150, 1300]]); wallV(C, 1700, 24, 1876, [[500, 660], [1150, 1300]]);
  wallH(C, 1110, 24, 900, [[380, 540]]); wallH(C, 1110, 1700, 2576, [[2060, 2220]]);
  P(C, 'checker', 912, 24, 1688, 1876);
  P(C, 'gallery', 912, 24, 1010, 1876); P(C, 'gallery', 1590, 24, 1688, 1876, { side: 1 });
  P(C, 'grandstair', 1040, 110, 1560, 540);
  P(C, 'runner', 1225, 540, 1375, 1876);
  [700, 900, 1450, 1700].forEach(function (y) { B(C, 945, y, 44, 44, 'bust'); B(C, 1655, y, 44, 44, 'bust'); });
  B(C, 950, 1000, 50, 120, 'console'); B(C, 1650, 1000, 50, 120, 'console');
  [[1300, 760], [1300, 1400]].forEach(function (z) { P(C, 'chandelier', z[0] - 70, z[1] - 70, z[0] + 70, z[1] + 70); });
  [[925, 380], [1675, 380], [925, 1570], [1675, 1570]].forEach(function (z) { P(C, 'sconce', z[0] - 20, z[1] - 20, z[0] + 20, z[1] + 20); });
  // dining hall (top left)
  P(C, 'parquet', 24, 24, 888, 1098); P(C, 'carpet', 160, 360, 760, 760);
  B(C, 460, 560, 520, 90, 'table'); for (var ch = 0; ch < 6; ch++) { T(C, 240 + ch * 90, 480, 12, 'chair'); T(C, 240 + ch * 90, 640, 12, 'chair'); }
  B(C, 48, 560, 40, 180, 'fireplace'); P(C, 'chandelier', 390, 490, 530, 630);
  // chapel (bottom left)
  P(C, 'stone', 24, 1122, 888, 1876); for (var pw = 0; pw < 4; pw++) B(C, 330, 1300 + pw * 130, 380, 40, 'pew'); B(C, 330, 1800, 200, 50, 'altar'); P(C, 'runner', 680, 1140, 760, 1860);
  // library (top right)
  P(C, 'parquet', 1712, 24, 2576, 1098); for (var bs = 0; bs < 4; bs++) B(C, 1900 + bs * 170, 300, 110, 330, 'shelf'); B(C, 2560 - 20, 300, 30, 400, 'shelf'); P(C, 'carpet', 1960, 700, 2340, 940); B(C, 2150, 820, 360, 60, 'table');
  // armoury (bottom right)
  P(C, 'stone', 1712, 1122, 2576, 1876); for (var ar = 0; ar < 3; ar++) B(C, 2140, 1300 + ar * 200, 500, 60, 'armory');
  doorIn('einzbern', C, 1300, 1820, 0, 1); doorIn('court', C, 1300, 175, 0, -1);

  /* ---------- Kotomine Church ----------
     The nave (the owner's reference): white walls and pointed windows, light boards, a red runner up the centre aisle
     between two blocks of dark pews, wooden posts at the chancel corners and down the side aisles; the chancel raised a
     step under a red carpet, the altar under its white cloth with the two small draped stands, the chair behind; the pulpit
     on the left, the organ on the right, a cross on the wall. The summoning spot is before the altar. */
  var kOld = M.rooms.filter(function (q) { return q.id === 'church'; })[0], kx = kOld.x0, ky = kOld.y0; clear('church');
  var K = room('church', 'Fuyuki Church', kx, ky, 1100, 1300, 'boards', 'cwall');
  P(K, 'dais', 240, 24, 860, 300); P(K, 'runner', 515, 300, 585, 1276);
  B(K, 550, 190, 200, 60, 'altar'); B(K, 400, 190, 44, 44, 'drape'); B(K, 700, 190, 44, 44, 'drape'); B(K, 550, 90, 50, 40, 'chairb');
  B(K, 160, 250, 80, 80, 'pulpit'); B(K, 950, 190, 140, 60, 'organ'); P(K, 'wcross', 60, 120, 120, 200);
  T(K, 240, 320, 18, 'wpost'); T(K, 860, 320, 18, 'wpost');
  [620, 920].forEach(function (y) { T(K, 240, y, 16, 'wpost'); T(K, 860, y, 16, 'wpost'); });
  for (var pr = 0; pr < 6; pr++) { B(K, 395, 480 + pr * 115, 230, 40, 'pew'); B(K, 705, 480 + pr * 115, 230, 40, 'pew'); }
  [450, 750, 1050].forEach(function (y) { P(K, 'window', 24, y - 60, 40, y + 60); P(K, 'window', 1060, y - 60, 1076, y + 60); });
  P(K, 'window', 490, 24, 610, 40, { top: 1 });
  doorIn('church', K, 550, 1225, 0, 1);

  /* ---------- the Tohsaka mansion ----------
     An old Western house kept by a family of mages: the entrance hall with its carpeted stair and a tall clock; the
     parlour on the left (sofas round a low table before the fireplace, armchairs, a rug) and the dining room below it;
     Tokiomi's study on the right (desk, shelves, a globe); and below it the workshop, stone-floored, where the circle is
     drawn (the summoning spot), with cabinets of jewels, the worktable and stacks of books. */
  function rect0(id) { var r = M.rooms.filter(function (q) { return q.id === id; })[0]; return r ? { x: r.x0, y: r.y0 } : null; }
  var to = rect0('tohsaka'); clear('tohsaka');
  var TO = room('tohsaka', 'Tohsaka Mansion', to.x, to.y, 1500, 1050, 'parquet');
  wallV(TO, 540, 24, 1026, [[380, 520], [780, 920]]); wallV(TO, 960, 24, 1026, [[380, 520], [780, 920]]);
  wallH(TO, 680, 24, 540, [[200, 340]]); wallH(TO, 680, 960, 1476, [[1120, 1260]]);
  P(TO, 'marblefloor', 552, 24, 948, 1026); P(TO, 'runner', 705, 300, 795, 1026); P(TO, 'stairs2', 600, 30, 900, 280);
  B(TO, 600, 600, 40, 40, 'grandclock'); B(TO, 900, 640, 40, 80, 'plant');
  P(TO, 'rug', 90, 160, 470, 560); B(TO, 270, 230, 240, 70, 'sofa'); B(TO, 270, 470, 240, 70, 'sofa'); B(TO, 270, 350, 140, 70, 'coffeetable');
  B(TO, 43, 350, 30, 180, 'fireplace'); B(TO, 470, 190, 60, 60, 'armchair'); B(TO, 300, 50, 300, 34, 'shelf');
  B(TO, 280, 860, 300, 90, 'table'); for (var c1 = 0; c1 < 4; c1++) { T(TO, 175 + c1 * 70, 790, 12, 'chair'); T(TO, 175 + c1 * 70, 930, 12, 'chair'); } B(TO, 280, 1000, 220, 34, 'sideboard');
  B(TO, 1220, 45, 300, 34, 'shelf'); B(TO, 1420, 120, 70, 70, 'globe'); B(TO, 1330, 330, 180, 70, 'desk'); T(TO, 1330, 400, 16, 'chair'); P(TO, 'rug', 1050, 450, 1400, 620);
  P(TO, 'stone', 972, 692, 1476, 1026); P(TO, 'circle', 1165, 810, 1285, 930); B(TO, 1440, 860, 40, 200, 'jewelcase'); B(TO, 1060, 980, 150, 40, 'worktable'); P(TO, 'books', 1000, 720, 1060, 780);
  doorIn('tohsaka', TO, 750, 975, 0, 1); M.spots.tohsaka = { x: TO.x0 + 1225, y: TO.y0 + 870, name: 'The workshop, Tohsaka mansion' };

  /* ---------- the Matou house ----------
     Dark wood and dust: the entrance hall and its stair at the front, a cold drawing room (a sheeted piano, a dead
     fireplace) and a dining room where no one eats; at the back, stone steps down into the worm pit, where the old
     man keeps his familiars (the summoning spot). */
  var mt = rect0('matou'); clear('matou');
  var MT = room('matou', 'Matou Residence', mt.x, mt.y, 1500, 1050, 'darkwood');
  wallV(MT, 750, 24, 1026, [[300, 440], [700, 840]]); wallH(MT, 520, 24, 750, [[300, 440]]); wallH(MT, 520, 750, 1476, [[1000, 1140]]);
  P(MT, 'rug', 100, 120, 650, 440, { dark: 1 }); B(MT, 48, 280, 40, 180, 'fireplace', { cold: true }); B(MT, 380, 200, 220, 70, 'sofa', { dark: true }); B(MT, 560, 380, 120, 90, 'piano'); B(MT, 380, 50, 300, 34, 'shelf');
  P(MT, 'stairs2', 80, 560, 280, 760); P(MT, 'runner', 520, 532, 600, 1026, { dark: 1 }); B(MT, 700, 1000, 60, 34, 'sideboard');
  P(MT, 'stone', 762, 24, 1476, 508); P(MT, 'pitsteps', 780, 40, 900, 200); P(MT, 'wormpit2', 975, 120, 1275, 420);
  B(MT, 1110, 800, 420, 90, 'table', { dark: true }); for (var c2 = 0; c2 < 5; c2++) { T(MT, 950 + c2 * 80, 730, 12, 'chair'); T(MT, 950 + c2 * 80, 870, 12, 'chair'); }
  doorIn('matou', MT, 560, 975, 0, 1); M.spots.matou = { x: MT.x0 + 1125, y: MT.y0 + 270, name: 'The worm pit, Matou residence' };

  /* ---------- the Hyatt suite ----------
     Kayneth's top-floor suite: the lounge with the city at night beyond its windows (sofas, a glass table, the bar, a
     dining table), the bedroom, and the room he turned into a workshop: the circle, the flask of mercury, his books. */
  var hy = rect0('hyatt'); clear('hyatt');
  var HY = room('hyatt', 'Hyatt Hotel Suite', hy.x, hy.y, 1500, 1000, 'marble');
  wallV(HY, 900, 24, 976, [[380, 520]]); wallH(HY, 560, 900, 1476, [[1120, 1260]]);
  P(HY, 'citywin', 24, 24, 888, 50); P(HY, 'carpet', 80, 140, 820, 700); B(HY, 300, 280, 280, 70, 'sofa', { cream: true }); B(HY, 300, 520, 280, 70, 'sofa', { cream: true }); B(HY, 300, 400, 160, 80, 'coffeetable', { glass: true });
  B(HY, 820, 260, 60, 240, 'bar'); B(HY, 600, 840, 260, 90, 'table'); for (var c3 = 0; c3 < 3; c3++) { T(HY, 520 + c3 * 80, 770, 12, 'chair'); T(HY, 520 + c3 * 80, 910, 12, 'chair'); } B(HY, 100, 880, 60, 60, 'plant');
  P(HY, 'citywin', 912, 24, 1476, 50); B(HY, 1200, 220, 220, 260, 'bed'); B(HY, 1060, 130, 50, 50, 'nightstand'); B(HY, 1340, 130, 50, 50, 'nightstand'); B(HY, 1440, 380, 40, 200, 'wardrobe');
  P(HY, 'stone', 912, 572, 1476, 976); P(HY, 'circle', 1125, 700, 1265, 840); B(HY, 1390, 650, 60, 60, 'mercury'); B(HY, 1440, 880, 40, 160, 'shelf'); B(HY, 1000, 940, 150, 40, 'worktable');
  doorIn('hyatt', HY, 450, 925, 0, 1); M.spots.hyatt = { x: HY.x0 + 1195, y: HY.y0 + 770, name: 'The workshop, Hyatt Hotel suite' };

  /* ---------- the Mackenzie house ----------
     The old couple's living room (armchairs, a sofa, the low table, a television, family photographs) and, through the
     door, the room upstairs that Waver rents: a narrow bed, a desk buried in books and maps, his trunk, and the circle
     he drew on the floor (the summoning spot). */
  var mk = rect0('mackenzie'); clear('mackenzie');
  var MK = room('mackenzie', 'Mackenzie House', mk.x, mk.y, 1100, 800, 'wood');
  wallV(MK, 600, 24, 776, [[300, 440]]);
  P(MK, 'rug', 80, 120, 540, 600); B(MK, 300, 200, 180, 70, 'sofa', { floral: true }); B(MK, 300, 380, 140, 70, 'coffeetable'); B(MK, 500, 130, 60, 60, 'armchair');
  B(MK, 50, 380, 30, 140, 'tv'); P(MK, 'photos', 100, 30, 300, 44); B(MK, 560, 700, 60, 60, 'plant');
  P(MK, 'boards', 612, 24, 1076, 776); B(MK, 1000, 200, 110, 220, 'bed', { single: true }); B(MK, 760, 90, 220, 70, 'desk', { books: true }); T(MK, 760, 160, 14, 'chair'); B(MK, 1040, 680, 80, 60, 'trunk'); P(MK, 'books', 640, 600, 720, 680);
  P(MK, 'circle', 780, 470, 920, 610);
  doorIn('mackenzie', MK, 300, 725, 0, 1); M.spots.mackenzie = { x: MK.x0 + 850, y: MK.y0 + 540, name: 'The upstairs room, Mackenzie House' };

  /* ---------- Homurahara Academy ----------
     Three classrooms over the long corridor: blackboards and the teacher's desk at the front, rows of desks between the
     aisles, windows down the yard side; the corridor with its shoe lockers by the front doors and the stairs at the end. */
  var sc = rect0('school'); clear('school');
  var SC = room('school', 'Homurahara Academy', sc.x, sc.y, 1800, 1150, 'wood');
  wallH(SC, 760, 24, 1776, [[260, 400], [860, 1000], [1440, 1580]]); wallV(SC, 600, 24, 760, []); wallV(SC, 1200, 24, 760, []);
  P(SC, 'lino', 24, 772, 1776, 1126); P(SC, 'stairs', 1560, 800, 1760, 1110);
  [0, 1, 2].forEach(function (cr) { var x = cr * 600; B(SC, x + 24 + 290, 38, 320, 24, 'blackboard'); B(SC, x + 24 + 290, 115, 120, 46, 'tdesk'); P(SC, 'citywin', x + 30, 736, x + 590, 748, { day: 1 }); });
  for (var dj = 0; dj < 10; dj++) { var dx = 175 + dj * 170; if (Math.abs(dx - 600) < 70 || Math.abs(dx - 1200) < 70 || dx > 1720) continue; [345, 515].forEach(function (dy) { B(SC, dx, dy, 70, 40, 'sdesk'); }); }
  for (var lk = 0; lk < 6; lk++) B(SC, 120 + lk * 70, 1106, 60, 30, 'lockers');
  doorIn('school', SC, 900, 1100, 0, 1);

  /* ---------- Ryuudou Temple: the main hall ----------
     The hondo: dark boards and wooden pillars, the altar platform at the back with the seated Buddha, candles and
     offerings, the great drum on its stand, rows of cushions for the monks; the doors open on the gravel court. */
  var TE = room('temple', 'Ryuudou Temple', IX + 5600, 4000, 1600, 1000, 'darkboards');
  P(TE, 'dais', 400, 24, 1200, 280, { gold: 1 }); B(TE, 800, 130, 160, 120, 'buddha'); B(TE, 640, 200, 60, 40, 'candles'); B(TE, 960, 200, 60, 40, 'candles'); B(TE, 800, 245, 140, 34, 'offering2');
  B(TE, 1400, 200, 90, 90, 'drum'); B(TE, 200, 120, 80, 80, 'bell2');
  [[300, 360], [1300, 360], [300, 700], [1300, 700]].forEach(function (z) { T(TE, z[0], z[1], 22, 'wpost'); });
  for (var zr = 0; zr < 3; zr++) for (var zc = 0; zc < 6; zc++) { var zx = 525 + zc * 110, zy = 430 + zr * 130; P(TE, 'zabuton', zx - 26, zy - 26, zx + 26, zy + 26); }
  M.doors.push({ id: 'temple', room: 'temple', out: { x: 1500, y: 790, nx: 0, ny: 1 }, in: { x: TE.x0 + 800, y: TE.y1 - 50, nx: 0, ny: 1 } });

  /* ---------- safehouses (est0-est3) ----------
     The rooms a master without a family seat takes (or flees to): a lived-in front room (rug, sofa, a low table, a lamp,
     a plant) and the back room turned into a workshop round the circle (shelves, a desk, a crate of supplies). Same
     furniture places as before, so the waypoints and the circle stay put. */
  for (var ei = 0; ei < 4; ei++) {
    var eo = rect0('est' + ei); if (!eo) continue; clear('est' + ei);
    var ER = room('est' + ei, 'Safehouse', eo.x, eo.y, 1000, 750, ei % 2 ? 'stone' : 'wood');
    wallV(ER, 560, 24, 726, [[260, 400]]);
    P(ER, 'rug', 60, 60, 520, 690, ei % 2 ? { dark: 1 } : null); B(ER, 280, 200, 220, 90, 'coffeetable'); B(ER, 160, 520, 160, 70, 'sofa', ei % 2 ? { dark: true } : null);
    B(ER, 900, 140, 120, 160, 'shelf'); B(ER, 880, 600, 90, 90, 'crate'); P(ER, 'books', 620, 560, 700, 640); P(ER, 'circle', 710, 300, 850, 440);
  }
})();
