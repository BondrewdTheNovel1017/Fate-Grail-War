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
})();
