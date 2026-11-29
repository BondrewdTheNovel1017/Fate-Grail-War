/* ---- drawing the new Fuyuki (2.0 update 21, step 4a) ----
   The baked city (MAP.data) is drawn once into chunk canvases (NFD.chunk world units square, at a scale that follows
   the camera's zoom) and the chunks on screen are pasted each frame; nothing static is redrawn while you play.
   Every drawable is an item { L: layer, bb: [x0, y0, x1, y1], f: draw(g) } in a grid index; a chunk draws the items
   whose box meets it, layer by layer. The looks follow tools/towndraw.js (the review drawings). */
var NFD = { chunk: 1024, cell: 512, max: 28, items: null, grid: null, cache: {}, order: [], scale: 1, data: null };
var NF_MAT = { concrete: '#86847e', urban: '#76796a', earth: '#6c7354', lawn: '#5c7846', field: '#687a48', grass: '#61794a', moss: '#3f5a38' };
var NF_RC = { av: '#4a4c50', st: '#505256', ln: '#5c5a56', arcade: '#a89878', track: '#6a5a44', path: '#b9a98a', stair: '#cdbb92' };
var NF_ROOF = { shingle: ['#4e403e', '#66544f'], castle: ['#6a6c72', '#8a8c92'], office: ['#6a6e74', '#8a8e94'], tower: ['#4a5868', '#6a7a8c'], warehouse: ['#a8aeb2', '#c2c8cc'], apt: ['#b8b0a2', '#d0c8ba'], school: ['#c8c0ae', '#ddd6c6'], gym: ['#4a7a6a', '#5e927e'], station: ['#7a7e84', '#9a9ea4'], canopy: ['#8aa0b0', '#a8bccc'], chapel: ['#3e4a5a', '#56647a'], slate: ['#3e4654', '#566072'], gothic: ['#2e2a34', '#443e4c'], glass: ['#9ac8d8', '#c8e4ee'], western: ['#7a3a32', '#9a5244'], corridor: ['#3e4652', '#566070'], kawara: ['#3e4652', '#566070'], flat: ['#9a968c', '#b4b0a6'], dojo: ['#5a4a3a', '#6e5c48'], kura: ['#e2ddd2', '#c8c2b4'], shrine: ['#3e6a5e', '#5a8a7a'], machiya: ['#4a4440', '#625a52'] };
var NF_MODERN = [['#5a6068', '#767c84'], ['#34445e', '#4a5c78'], ['#5e4a3c', '#7a604e'], ['#8a4a36', '#a8604a'], ['#3a3c40', '#54565c']];
var NF_FENCE = { iron: ['#2a2c30', 2], wall: ['#b8b0a0', 3], hedge: ['#3e6a34', 5], fence: ['#7a6a52', 2], tsuiji: ['#e6ddc8', 7], stone: ['#9a968c', 4], tamagaki: ['#c8463a', 2.5] };
function nfPath(g, pts, close) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); }
function nfStroke(g, pts, col, w, cap, dash) { if (!pts || pts.length < 2) return; nfPath(g, pts); g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap || 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.stroke(); if (dash) g.setLineDash([]); }
function nfRect(g, x0, y0, x1, y1, fill, stroke, lw) { if (fill) { g.fillStyle = fill; g.fillRect(x0, y0, x1 - x0, y1 - y0); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.strokeRect(x0, y0, x1 - x0, y1 - y0); } }
function nfCirc(g, x, y, r, fill, stroke, lw) { g.beginPath(); g.arc(x, y, Math.max(0.5, r), 0, 6.2832); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); } }
function nfLine(g, x0, y0, x1, y1, col, w) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
function nfBB(pts, pad) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(function (p) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }); pad = pad || 0; return [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; }
function nfOff(line, k) { return line.map(function (p, i) { var q = line[Math.min(i + 1, line.length - 1)], r = line[Math.max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * k, p[1] + dx / L * k]; }); }
// the items: everything the review drawing draws, as layered, boxed draw calls
function nfItems(D) {
  var it = [], add = function (L, bb, f) { it.push({ L: L, bb: bb, f: f }); };
  var R = function (q) { return q.r || [q.x0, q.y0, q.x1, q.y1]; };
  // 0 sea and shallows; 1 the land by district
  add(0, nfBB(D.ground.sea), function (g) { nfPath(g, D.ground.sea, true); g.fillStyle = '#163a56'; g.fill(); });
  var coastLine = D.outline.slice(12, 21);
  add(0, nfBB(coastLine, 220), function (g) { nfStroke(g, coastLine, 'rgba(42,106,134,.55)', 220); nfStroke(g, coastLine, 'rgba(58,128,152,.55)', 90); });
  add(1, nfBB(D.outline), function (g) { nfPath(g, D.outline, true); g.fillStyle = '#4a5a3c'; g.fill(); });
  D.districts.forEach(function (d, i) { var mat = (D.ground.mats[i] || {}).mat; add(1, nfBB(d.poly), function (g) { nfPath(g, d.poly, true); g.fillStyle = NF_MAT[mat] || '#5a6a48'; g.fill(); }); });
  // 2 the coast: beach, cliffs, quay apron, sea walls; wave blocks, rocks, piers, bollards
  D.ground.coast.forEach(function (Rn) {
    if (Rn.kind === 'mouth') return;
    var shore = Rn.pts.map(function (p) { return [p[0], p[1]]; }), inner = Rn.pts.map(function (p) { return [p[0] + p[2] * p[4], p[1] + p[3] * p[4]]; }).reverse();
    var fill = { beach: '#dccb9c', cliff: '#7a7062', quay: '#a6a29a', seawall: '#a29e94' }[Rn.kind];
    add(2, nfBB(shore.concat(inner), 30), function (g) {
      nfPath(g, shore.concat(inner), true); g.fillStyle = fill; g.fill();
      if (Rn.kind === 'beach') { nfStroke(g, shore, '#c4b486', 40); nfStroke(g, Rn.pts.map(function (p) { return [p[0] - p[2] * 14, p[1] - p[3] * 14]; }), 'rgba(232,240,240,.8)', 6, 'butt', [60, 25]); nfStroke(g, inner, '#8e8a80', 14); }
      if (Rn.kind === 'cliff') { nfStroke(g, inner, '#4e463c', 10); nfStroke(g, shore, '#3a342c', 16); }
      if (Rn.kind === 'quay') { nfStroke(g, shore, '#5e5a54', 14); nfStroke(g, Rn.pts.map(function (p) { return [p[0] + p[2] * 24, p[1] + p[3] * 24]; }), '#e0c040', 4); }
      if (Rn.kind === 'seawall') nfStroke(g, shore, '#6e6a62', 16);
    });
  });
  D.ground.blocks.forEach(function (b) { add(2, [b.x - 30, b.y - 30, b.x + 30, b.y + 30], function (g) { for (var k = 0; k < 3; k++) { var a = b.a + k * 2.094; nfCirc(g, b.x + Math.cos(a) * b.r * 0.6, b.y + Math.sin(a) * b.r * 0.6, b.r * 0.55, '#b4b0a6', '#5a5852', 0.8); } }); });
  D.ground.rocks.forEach(function (b) { add(2, [b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r], function (g) { nfCirc(g, b.x, b.y, b.r, b.lake ? '#8a8678' : '#5e574c', '#2e2a24', 1); }); });
  D.ground.piers.forEach(function (q) { add(2, nfBB(q.pts, q.w), function (g) { nfStroke(g, q.pts, q.wood ? '#7a5a3a' : '#9e9a92', q.w); }); });
  D.ground.bollards.forEach(function (b) { add(2, [b[0] - 8, b[1] - 8, b[0] + 8, b[1] + 8], function (g) { nfCirc(g, b[0], b[1], 7, '#2a2a2e'); }); });
  // 3 the river between its stone walls: low banks, water, walls, the promenade and its steps; the lake's pebble shore
  var RL = D.river.line, rw = D.river.w;
  add(3, nfBB(RL, rw), function (g) { nfStroke(g, RL, '#78845e', rw, 'butt'); nfStroke(g, RL, '#2a5878', rw - 100, 'butt'); });
  D.ground.banks.forEach(function (bk) { add(3, nfBB(bk.pts, 20), function (g) { nfStroke(g, bk.pts, '#6e685c', 22, 'butt'); nfStroke(g, bk.pts, '#a49c8a', 16, 'butt', [22, 3]); }); });
  D.ground.proms.forEach(function (p) { add(3, nfBB(p.pts, 40), function (g) { nfStroke(g, p.pts, '#c9bfa6', 60, 'butt'); nfStroke(g, nfOff(p.pts, -p.side * 25), '#5a5650', 3, 'butt'); }); });
  D.ground.steps.forEach(function (st) { add(3, [st.x - 50, st.y - 50, st.x + 50, st.y + 50], function (g) { var hw = st.w / 2, hl = st.len / 2, q = function (a, b) { return [st.x + st.tx * a + st.nx * b, st.y + st.ty * a + st.ny * b]; }; nfPath(g, [q(-hw, -hl), q(hw, -hl), q(hw, hl), q(-hw, hl)], true); g.fillStyle = '#bab2a0'; g.fill(); g.strokeStyle = '#6a645a'; g.lineWidth = 1; g.stroke(); for (var k = -hl + 8; k < hl; k += 9) { nfPath(g, [q(-hw, k), q(hw, k)]); g.strokeStyle = '#7a7466'; g.stroke(); } }); });
  (function () { var L = D.ground.shore; add(3, [L.x - L.rx - 60, L.y - L.ry - 60, L.x + L.rx + 60, L.y + L.ry + 60], function (g) { g.beginPath(); g.ellipse(L.x, L.y, L.rx + L.w, L.ry + L.w, 0, 0, 6.2832); g.fillStyle = '#a39e8e'; g.fill(); g.beginPath(); g.ellipse(L.x, L.y, L.rx + 8, L.ry + 8, 0, 0, 6.2832); g.fillStyle = '#3a7090'; g.fill(); g.beginPath(); g.ellipse(L.x, L.y, L.rx - 30, L.ry - 30, 0, 0, 6.2832); g.fillStyle = '#2a5878'; g.fill(); }); })();
  // 4 open ground: parks, aprons, plazas, forecourt paving, lawns, streams, sandpits, loading docks, bunds
  D.feats.forEach(function (q) {
    if (q.kind === 'park') { var fill = { clearing: '#58784a', paddy: '#8a7a52', cemetery: '#6a8a52' }[q.style] || '#6c9652'; add(4, nfBB(q.poly, 10), function (g) { nfPath(g, q.poly, true); g.fillStyle = fill; g.fill(); g.strokeStyle = q.style === 'paddy' ? '#7a6a48' : '#4a6a38'; g.lineWidth = 10; g.stroke(); if (q.style !== 'paddy' && q.style !== 'clearing') { nfPath(g, q.poly.map(function (p) { return [q.x + (p[0] - q.x) * 0.55, q.y + (p[1] - q.y) * 0.55]; }), true); g.fillStyle = 'rgba(121,163,92,.55)'; g.fill(); } }); if (q.stream) { var st = q.stream; add(4, nfBB(st.pts, 120), function (g) { nfStroke(g, st.pts, '#8a8676', st.w + 14); nfStroke(g, st.pts, '#3f7898', st.w); g.beginPath(); g.ellipse(st.pond.x, st.pond.y, st.pond.rx + 10, st.pond.ry + 10, 0, 0, 6.2832); g.fillStyle = '#8a8676'; g.fill(); g.beginPath(); g.ellipse(st.pond.x, st.pond.y, st.pond.rx, st.pond.ry, 0, 0, 6.2832); g.fillStyle = '#3f7898'; g.fill(); }); } return; }
    if (q.kind === 'stream') { add(4, nfBB(q.pts, 120), function (g) { nfStroke(g, q.pts, '#6e6a5c', q.w + 16); nfStroke(g, q.pts, '#3f7898', q.w); if (q.pond) { g.beginPath(); g.ellipse(q.pond.x, q.pond.y, q.pond.rx + 10, q.pond.ry + 10, 0, 0, 6.2832); g.fillStyle = '#6e6a5c'; g.fill(); g.beginPath(); g.ellipse(q.pond.x, q.pond.y, q.pond.rx, q.pond.ry, 0, 0, 6.2832); g.fillStyle = '#3f7898'; g.fill(); } }); return; }
    var bb = [q.x0, q.y0, q.x1, q.y1];
    if (q.kind === 'apron') add(4, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#9c9a94'); g.strokeStyle = '#8a8882'; g.lineWidth = 1; for (var x = q.x0; x < q.x1; x += 120) nfLine(g, x, q.y0, x, q.y1, '#8a8882', 1); for (var y = q.y0; y < q.y1; y += 120) nfLine(g, q.x0, y, q.x1, y, '#8a8882', 1); });
    if (q.kind === 'bund') add(4, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#8e8c84'); });
    if (q.kind === 'yard') add(4, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#a6a39a'); g.setLineDash([30, 20]); nfRect(g, q.x0 + 12, q.y0 + 12, q.x1 - 12, q.y1 - 12, null, '#e0c040', 4); g.setLineDash([]); });
    if (q.kind === 'plaza') add(4, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#b4aea2'); for (var x = q.x0 + 40; x < q.x1; x += 40) nfLine(g, x, q.y0, x, q.y1, '#a49e92', 1); for (var y = q.y0 + 40; y < q.y1; y += 40) nfLine(g, q.x0, y, q.x1, y, '#a49e92', 1); });
    if (q.kind === 'flagstone') add(4, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#c4baa4'); for (var y = q.y0 + 26; y < q.y1; y += 26) nfLine(g, q.x0, y, q.x1, y, '#ab9f88', 1); });
    if (q.kind === 'lawn') add(q.lot !== undefined ? 7 : 4, bb, function (g) { if (q.lot !== undefined) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#6d9a4e', '#5c7a44', 3); g.globalAlpha = 0.06; for (var x = q.x0; x < q.x1; x += 28) nfRect(g, x, q.y0, Math.min(q.x1, x + 14), q.y1, '#c8e8a0'); g.globalAlpha = 1; } else nfRect(g, q.x0, q.y0, q.x1, q.y1, '#6f9a52', '#5a5448', 5); });
    if (q.kind === 'sandpit') add(4, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#e0d0a0', '#8a7a5a', 1); });
    if (q.kind === 'dock') add(4, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#4a4c50'); });
  });
  // 5 gardens: kitchen plots, paddies, car parks
  D.gardens.forEach(function (G2) {
    var r = R(G2); add(5, r, function (g) {
      if (G2.parking) { nfRect(g, r[0], r[1], r[2], r[3], '#56585c', '#3e4044', 1); if (G2.lanes === 'v') for (var k = r[1] + 10; k < r[3] - 8; k += 26) { nfLine(g, r[0] + 6, k, r[0] + 40, k, '#d8d4c8', 1); nfLine(g, r[2] - 40, k, r[2] - 6, k, '#d8d4c8', 1); } else for (var k2 = r[0] + 10; k2 < r[2] - 8; k2 += 26) { nfLine(g, k2, r[1] + 6, k2, r[1] + 40, '#d8d4c8', 1); nfLine(g, k2, r[3] - 40, k2, r[3] - 6, '#d8d4c8', 1); } return; }
      if (G2.paddy) { nfRect(g, r[0], r[1], r[2], r[3], '#7d9c6a', '#8a7a52', 7); nfRect(g, r[0] + 6, r[1] + 6, r[2] - 6, r[3] - 6, 'rgba(154,184,176,.35)'); g.setLineDash([4, 6]); for (var k3 = r[1] + 12; k3 < r[3] - 6; k3 += 12) nfLine(g, r[0] + 8, k3, r[2] - 8, k3, '#5f8a48', 4); g.setLineDash([]); return; }
      nfRect(g, r[0], r[1], r[2], r[3], '#6b5a3a'); var h = G2.rows === 'h'; for (var k4 = 14; k4 < (h ? r[3] - r[1] : r[2] - r[0]) - 8; k4 += 18) if (h) nfLine(g, r[0] + 8, r[1] + k4, r[2] - 8, r[1] + k4, '#7d9a4e', 8); else nfLine(g, r[0] + k4, r[1] + 8, r[0] + k4, r[3] - 8, '#7d9a4e', 8);
    });
  });
  // 6 lots (yards); lot lawns on 7
  var lotMat = function (L) { var cx = (L.r[0] + L.r[2]) / 2, cy = (L.r[1] + L.r[3]) / 2; for (var i = 0; i < D.districts.length; i++) if (plInPoly(cx, cy, D.districts[i].poly)) return (D.ground.mats[i] || {}).mat; return ''; };
  D.lots.forEach(function (L) { var m = lotMat(L), col = (m === 'concrete' || (m === 'urban' && L.shop)) ? '#9e9a92' : L.shop ? '#8a8478' : L.site ? '#7d8a5c' : m === 'earth' ? '#6c8050' : '#6f8456'; add(6, L.r, function (g) { nfRect(g, L.r[0], L.r[1], L.r[2], L.r[3], col); }); });
  // 8 roads: verges, bridge decks, sidewalks and kerbs, asphalt by class (lanes under streets under avenues), markings
  var RORD = { path: 0, stair: 0, track: 1, ln: 2, arcade: 3, st: 4, av: 5 }, roads = D.roads.filter(function (r) { return !r.hidden; }), W = { av: 180, st: 120, ln: 80, track: 90, path: 40, stair: 70, arcade: 100 };
  roads.forEach(function (r) { if (r.c === 'path' || r.c === 'stair' || r.c === 'track') return; add(8.0, nfBB(r.line, (2 * r.hw) / 2 + 20), function (g) { nfStroke(g, r.line, '#7c7a70', (2 * r.hw) + 24); }); });
  D.ground.decks.forEach(function (d) { var w = 2 * d.hw + (d.walk ? 60 : 0) + 24; add(8.1, nfBB(d.pts, w), function (g) { nfStroke(g, d.pts.map(function (p) { return [p[0] + 14, p[1] + 14]; }), 'rgba(0,0,0,.33)', w, 'butt'); nfStroke(g, d.pts, d.rail ? '#4e545c' : '#8e8a82', w, 'butt'); }); });
  D.ground.walks.forEach(function (w) { add(8.2, nfBB(w.pts, w.hw + 40), function (g) { nfStroke(g, w.pts, '#b6b2a8', 2 * w.hw + 60, 'butt'); nfStroke(g, w.pts, '#5e5c56', 2 * w.hw + 8, 'butt'); }); });
  roads.slice().sort(function (a, b) { return RORD[a.c] - RORD[b.c]; }).forEach(function (r, i) { add(8.3 + RORD[r.c] * 0.01, nfBB(r.line, (2 * r.hw)), function (g) { nfStroke(g, r.line, NF_RC[r.c], (2 * r.hw), r.c === 'arcade' ? 'butt' : 'round'); if (r.c === 'stair') nfStroke(g, r.line, '#8a7a5a', (2 * r.hw) - 10, 'butt', [4, 12]); }); });
  D.roads.filter(function (r) { return r.hidden; }).forEach(function (r) { add(9, nfBB(r.line, 40), function (g) { nfStroke(g, r.line, 'rgba(110,98,72,.8)', (2 * r.hw)); }); });
  roads.forEach(function (r) { if (r.c === 'av' || r.c === 'st') add(8.4, nfBB(r.line, 10), function (g) { nfStroke(g, r.line, 'rgba(216,208,176,.7)', 2, 'butt', [16, 16]); }); if (r.c === 'av') add(8.4, nfBB(r.line, 100), function (g) { [-1, 1].forEach(function (k) { nfStroke(g, nfOff(r.line, k * (r.hw - 10)), 'rgba(232,228,216,.7)', 3, 'butt'); }); }); });
  // turning circles where a lane ends at nothing in particular
  roads.forEach(function (r) { if (r.c !== 'ln' || !r.ends) return; [0, 1].forEach(function (k) { if (r.ends[k] !== 'site') return; var e = r.line[k ? r.line.length - 1 : 0]; if (D.sites.some(function (s) { return Math.abs(e[0] - s.x) < s.w / 2 + 120 && Math.abs(e[1] - s.y) < s.h / 2 + 120; }) || D.open.some(function (o) { return o.rect && Math.abs(e[0] - o.x) < o.rect[0] / 2 + 140 && Math.abs(e[1] - o.y) < o.rect[1] / 2 + 140; })) return; add(8.35, [e[0] - r.hw * 2.6, e[1] - r.hw * 2.6, e[0] + r.hw * 2.6, e[1] + r.hw * 2.6], function (g) { nfCirc(g, e[0], e[1], r.hw * 2.5, '#7c7a70'); nfCirc(g, e[0], e[1], r.hw * 1.75, NF_RC.ln); }); }); });
  D.ground.xwalks.forEach(function (z) { add(8.5, [z.x - 80, z.y - 80, z.x + 80, z.y + 80], function (g) { var nx = -z.ty, ny = z.tx; for (var k = -z.w / 2 + 6; k <= z.w / 2 - 4; k += 16) nfLine(g, z.x + nx * k - z.tx * z.d / 2, z.y + ny * k - z.ty * z.d / 2, z.x + nx * k + z.tx * z.d / 2, z.y + ny * k + z.ty * z.d / 2, '#ece8dc', 9); }); });
  D.ground.stops.forEach(function (z) { add(8.5, [Math.min(z.x0, z.x1) - 6, Math.min(z.y0, z.y1) - 6, Math.max(z.x0, z.x1) + 6, Math.max(z.y0, z.y1) + 6], function (g) { nfLine(g, z.x0, z.y0, z.x1, z.y1, '#ece8dc', 6); }); });
  D.ground.decks.forEach(function (d) { add(8.6, nfBB(d.pts, d.hw + 60), function (g) { [-1, 1].forEach(function (k) { nfStroke(g, nfOff(d.pts, k * (d.hw + (d.walk ? 30 : 0) + (d.rail ? 4 : 6))), d.rail ? '#5a6068' : '#cfcabe', d.rail ? 8 : 10, 'butt'); }); }); });
  // the railway: ballast, sleepers and two rails
  add(8.45, nfBB(D.rail, 40), function (g) { nfStroke(g, D.rail, '#6a645a', 60, 'butt'); nfStroke(g, D.rail, '#4a3a2a', 44, 'butt', [6, 10]); [-11, 11].forEach(function (k) { nfStroke(g, nfOff(D.rail, k), '#b8bcc0', 3, 'butt'); }); });
  // 9 ground features in lots: gravel, courts, paved, schoolyards, the cave; trails, footbridges; paths; decks, patios, pools, ponds
  D.feats.forEach(function (q) {
    var bb = [q.x0, q.y0, q.x1, q.y1];
    if (q.kind === 'turf') add(8.88, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#7fb257'); g.globalAlpha = 0.25; for (var y = q.y0; y < q.y1; y += 24) nfRect(g, q.x0, y, q.x1, y + 12, '#9ccc6c'); g.globalAlpha = 1; });
    if (q.kind === 'earth') add(8.9, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#a8916c'); g.globalAlpha = 0.18; for (var k = 0; k < 40; k++) { var hx = Math.sin((q.x0 + k * 37) * 12.99) * 43758.5; hx -= Math.floor(hx); var hy = Math.sin((q.y0 + k * 53) * 78.23) * 43758.5; hy -= Math.floor(hy); nfCirc(g, q.x0 + hx * (q.x1 - q.x0), q.y0 + hy * (q.y1 - q.y0), 6 + (k % 4) * 3, '#7a6448'); } g.globalAlpha = 1; });
    if (q.kind === 'gravel') add(9, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#cfc7b4'); });
    if (q.kind === 'paved') add(9, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#a8a49c'); });
    if (q.kind === 'court' && !q.roof) add(9, bb, function (g) { nfCourt(g, q); });
    if (q.kind === 'schoolyard') add(9, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#b89a72'); var cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2, rx = (q.x1 - q.x0) / 2 - 30, ry = (q.y1 - q.y0) / 2 - 30; g.strokeStyle = '#f0e8d8'; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); g.stroke(); g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, rx - 30, ry - 30, 0, 0, 6.2832); g.stroke(); });
    if (q.kind === 'cave') add(9, [q.x - 140, q.y - 140, q.x + 140, q.y + 140], function (g) { [[-90, -20, 60], [80, -30, 55], [0, -70, 70], [-40, 40, 40], [60, 40, 38]].forEach(function (c) { nfCirc(g, q.x + c[0], q.y + c[1], c[2], '#6a665e', '#3a3832', 1); }); g.beginPath(); g.ellipse(q.x, q.y, 48, 30, 0, 0, 6.2832); g.fillStyle = '#0c0c0e'; g.fill(); });
    if (q.kind === 'patio') add(9.3, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#cfc6b2', '#8a8270', 1); });
    if (q.kind === 'pool') add(9.4, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#5ab4d8', '#e8eef0', 4); nfRect(g, q.x0 + 6, q.y0 + 6, q.x1 - 6, q.y0 + (q.y1 - q.y0) * 0.35, 'rgba(138,208,234,.5)'); });
    if (q.kind === 'pond') add(9.4, bb, function (g) { var cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2; g.beginPath(); g.ellipse(cx, cy, (q.x1 - q.x0) / 2, (q.y1 - q.y0) / 2, 0, 0, 6.2832); g.fillStyle = '#8a8678'; g.fill(); g.beginPath(); g.ellipse(cx, cy, (q.x1 - q.x0) / 2 - 7, (q.y1 - q.y0) / 2 - 7, 0, 0, 6.2832); g.fillStyle = '#3f7898'; g.fill(); nfCirc(g, cx - 12, cy + 4, 4, '#e87a40'); nfCirc(g, cx + 14, cy - 6, 4, '#f0f0e8'); });
    if (q.kind === 'deck') add(9.3, bb, function (g) { nfRect(g, q.x0, q.y0, q.x1, q.y1, '#9a7448', '#5a4028', 1); for (var x = q.x0 + 8; x < q.x1; x += 8) nfLine(g, x, q.y0, x, q.y1, '#7a5838', 0.6); });
  });
  D.trails.forEach(function (q) { add(9.1, nfBB(q.pts, q.w), function (g) { nfStroke(g, q.pts, q.paved ? '#a8a49c' : '#cdbf9e', q.w); }); });
  D.feats.forEach(function (q) { if (q.kind !== 'park' || !q.bridges) return; q.bridges.forEach(function (b) { add(9.2, [b.x - 60, b.y - 60, b.x + 60, b.y + 60], function (g) { var nx = -b.ty, ny = b.tx, hl = b.len / 2, hw = b.w / 2, pt = function (a, c) { return [b.x + b.tx * a + nx * c, b.y + b.ty * a + ny * c]; }; nfPath(g, [pt(-hl, -hw), pt(hl, -hw), pt(hl, hw), pt(-hl, hw)], true); g.fillStyle = '#9a7448'; g.fill(); g.strokeStyle = '#5a4028'; g.lineWidth = 1; g.stroke(); [-hw, hw].forEach(function (c) { nfStroke(g, [pt(-hl, c), pt(hl, c)], '#6a4a2a', 5, 'butt'); }); }); }); });
  D.paths.forEach(function (p) { add(p.under ? 8.95 : 9.2, p.r, function (g) { nfRect(g, p.r[0], p.r[1], p.r[2], p.r[3], p.pad ? '#a29d92' : p.stone ? '#e2dac6' : '#b8ae98'); }); });
  // 10 walls and fences
  D.fences.forEach(function (z) { if (z.roof) return; var fc = NF_FENCE[z.kind] || ['#888', 2], r = z.r; add(10, [r[0] - 16, r[1] - 16, r[2] + 16, r[3] + 16], function (g) { g.lineCap = 'square'; if (z.kind === 'tsuiji') { nfLine(g, r[0] + 5, r[1] + 5, r[2] + 5, r[3] + 5, 'rgba(0,0,0,.3)', 30); nfLine(g, r[0], r[1], r[2], r[3], '#e6ddc8', 30); nfLine(g, r[0], r[1], r[2], r[3], '#4a5462', 24); g.setLineDash([2, 5]); nfLine(g, r[0], r[1], r[2], r[3], '#5e6a7a', 18); g.setLineDash([]); nfLine(g, r[0], r[1], r[2], r[3], '#343c48', 4); } else nfLine(g, r[0], r[1], r[2], r[3], fc[0], fc[1] * 4); g.lineCap = 'round'; }); });
  // 11 buildings
  // round towers stand engaged in the walls they belong to: drawn over the body they overlap
  D.bld.forEach(function (B, i) { add(B.round ? 11.5 : 11, [B.r[0] - 10, B.r[1] - 10, B.r[2] + 12, B.r[3] + 12], function (g) { nfBuilding(g, B, i); }); });
  // 12 the roof garden and its walls
  D.feats.forEach(function (q) { if (q.kind === 'court' && q.roof) add(12, [q.x0, q.y0, q.x1, q.y1], function (g) { nfCourt(g, q); }); if (q.kind === 'rdoor') add(12.2, [q.x - 60, q.y - 60, q.x + 60, q.y + 60], function (g) { if (q.horiz) nfRect(g, q.x - q.w / 2, q.y - 10, q.x + q.w / 2, q.y + 10, '#3a2a1c', '#c8a050', 1); else nfRect(g, q.x - 10, q.y - q.w / 2, q.x + 10, q.y + q.w / 2, '#3a2a1c', '#c8a050', 1); }); });
  D.fences.forEach(function (z) { if (!z.roof) return; var r = z.r, hz = r[2] - r[0] > r[3] - r[1], t = 16, Rr = [r[0] - t / 2, r[1] - t / 2, r[2] + t / 2, r[3] + t / 2]; add(12.1, [Rr[0] - 6, Rr[1] - 6, Rr[2] + 6, Rr[3] + 6], function (g) { nfRect(g, Rr[0] + 4, Rr[1] + 4, Rr[2] + 4, Rr[3] + 4, 'rgba(0,0,0,.3)'); nfRect(g, Rr[0], Rr[1], Rr[2], Rr[3], '#8e9096', '#2a2c30', 1); g.fillStyle = '#6a6c72'; if (hz) for (var k = Rr[0] + 4; k < Rr[2] - 8; k += 22) g.fillRect(k, Rr[1] + 4, 10, Rr[3] - Rr[1] - 8); else for (var k2 = Rr[1] + 4; k2 < Rr[3] - 8; k2 += 22) g.fillRect(Rr[0] + 4, k2, Rr[2] - Rr[0] - 8, 10); }); });
  // 13 doors on houses
  D.lots.forEach(function (L) { if (L.site) return; });
  // 14 props
  D.props.forEach(function (p) { var bb = p.x0 !== undefined ? [p.x0 - 6, p.y0 - 6, p.x1 + 10, p.y1 + 10] : [p.x - (p.r || 10) - 80, p.y - (p.r || 10) - 80, p.x + (p.r || 10) + 80, p.y + (p.r || 10) + 80]; add(p.kind === 'pot' || p.kind === 'bike' || p.kind === 'vending' ? 14.5 : 14, bb, function (g) { nfProp(g, p); }); });
  // 15 trees
  D.trees.forEach(function (t) { add(15, [t[0] - t[2] - 6, t[1] - t[2] - 6, t[0] + t[2] + 6, t[1] + t[2] + 6], function (g) { nfTree(g, t); }); });
  // 16 torii, gates, gantry cranes, terminal gates
  D.feats.forEach(function (q) {
    if (q.kind === 'torii') add(16, [q.x - 70, q.y - 70, q.x + 70, q.y + 70], function (g) { var c = Math.cos(q.ang), s = Math.sin(q.ang), px = -s * 52, py = c * 52; g.lineCap = 'square'; nfLine(g, q.x - px, q.y - py, q.x + px, q.y + py, '#c8322a', 12); nfLine(g, q.x - px * 0.8 + c * 14, q.y - py * 0.8 + s * 14, q.x + px * 0.8 + c * 14, q.y + py * 0.8 + s * 14, '#a8261e', 6); g.lineCap = 'round'; [-0.72, 0.72].forEach(function (k) { nfCirc(g, q.x + px * k, q.y + py * k, 8, '#2a2a2a'); }); });
    if (q.kind === 'gate') add(16, [q.x - q.w / 2 - 30, q.y - q.w / 2 - 30, q.x + q.w / 2 + 30, q.y + q.w / 2 + 30], function (g) { var dx = q.horiz ? q.w / 2 : 0, dy = q.horiz ? 0 : q.w / 2; if (q.roofed) { var Rg = q.horiz ? [q.x - q.w / 2 - 10, q.y - 22, q.x + q.w / 2 + 10, q.y + 22] : [q.x - 22, q.y - q.w / 2 - 10, q.x + 22, q.y + q.w / 2 + 10]; nfRect(g, Rg[0] + 4, Rg[1] + 4, Rg[2] + 4, Rg[3] + 4, 'rgba(0,0,0,.25)'); nfRect(g, Rg[0], Rg[1], Rg[2], Rg[3], '#3e4652', '#1a1e24', 1); if (q.horiz) nfLine(g, Rg[0], q.y, Rg[2], q.y, '#1a1e24', 1.2); else nfLine(g, q.x, Rg[1], q.x, Rg[3], '#1a1e24', 1.2); } else nfLine(g, q.x - dx, q.y - dy, q.x + dx, q.y + dy, '#4a3a2a', 12); });
    if (q.kind === 'crane') add(16, [q.x0 - 40, q.y0 - 80, q.x1 + 40, q.y1 + 220], function (g) { var cx = (q.x0 + q.x1) / 2; nfRect(g, q.x0 + 8, q.y0 + 8, q.x1 + 8, q.y1 + 8, 'rgba(0,0,0,.19)'); nfRect(g, q.x0, q.y0, q.x1, q.y0 + 16, '#d8b030', '#3a3020', 1); nfRect(g, q.x0, q.y1 - 16, q.x1, q.y1, '#d8b030', '#3a3020', 1); nfRect(g, cx - 14, q.y0 - 60, cx + 14, q.y1 + 200, '#e0b838', '#3a3020', 1); nfRect(g, cx - 22, q.y0 + 30, cx + 22, q.y0 + 70, '#5a5c62'); });
    if (q.kind === 'tgate') add(16, [q.x - q.w / 2 - 20, q.y - q.w / 2 - 20, q.x + q.w / 2 + 20, q.y + q.w / 2 + 20], function (g) { var dx = q.horiz ? q.w / 2 : 0, dy = q.horiz ? 0 : q.w / 2; [-1, 1].forEach(function (k) { nfRect(g, q.x + k * dx - 10, q.y + k * dy - 10, q.x + k * dx + 10, q.y + k * dy + 10, '#3a3c40'); }); g.setLineDash([14, 10]); nfLine(g, q.x - dx, q.y - dy, q.x, q.y, '#e8e4dc', 6); g.setLineDash([]); });
  });
  // 17 poles and wires
  D.poles.forEach(function (p) { add(17, [Math.min(p[0], p[2] === null ? p[0] : p[2]) - 8, Math.min(p[1], p[3] === null ? p[1] : p[3]) - 8, Math.max(p[0], p[2] === null ? p[0] : p[2]) + 8, Math.max(p[1], p[3] === null ? p[1] : p[3]) + 8], function (g) { if (p[2] !== null) nfLine(g, p[2], p[3], p[0], p[1], 'rgba(26,26,26,.6)', 1); nfCirc(g, p[0], p[1], 7, '#6a5a48', '#2a2a2a', 1); }); });
  it.sort(function (a, b) { return a.L - b.L; });
  return it;
}
// the banquet garden's look (also used on the ground): stone paving, four even lawns of pale blue flowers, a stone cross, the round plaza
function nfCourt(g, z) {
  var P2 = 32, X2 = 46, cx = (z.x0 + z.x1) / 2, cy = (z.y0 + z.y1) / 2, R = Math.round((z.x1 - z.x0) * 0.18);
  nfRect(g, z.x0, z.y0, z.x1, z.y1, '#a7a49c'); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1;
  for (var x = z.x0 + 28; x < z.x1; x += 28) nfLine(g, x, z.y0, x, z.y1, 'rgba(0,0,0,.12)', 1); for (var y = z.y0 + 28; y < z.y1; y += 28) nfLine(g, z.x0, y, z.x1, y, 'rgba(0,0,0,.12)', 1);
  [[z.x0 + P2, z.y0 + P2, cx - X2 / 2, cy - X2 / 2], [cx + X2 / 2, z.y0 + P2, z.x1 - P2, cy - X2 / 2], [z.x0 + P2, cy + X2 / 2, cx - X2 / 2, z.y1 - P2], [cx + X2 / 2, cy + X2 / 2, z.x1 - P2, z.y1 - P2]].forEach(function (q, qi) {
    nfRect(g, q[0], q[1], q[2], q[3], '#2f4a30');
    var SP = 7.5, n = 0; for (var fy = q[1] + 7; fy < q[3] - 3; fy += SP) { for (var fx = q[0] + 7 + ((n++ % 2) * SP / 2); fx < q[2] - 3; fx += SP) { var h = Math.sin(fx * 12.9898 + fy * 78.233 + qi) * 43758.5453; h -= Math.floor(h); var r = 2.4 + h * 0.8; g.fillStyle = h < 0.4 ? '#bcd8ff' : h < 0.75 ? '#c4dcff' : '#b2d0fb'; for (var p5 = 0; p5 < 5; p5++) { var pa = p5 * 1.2566 + h * 6; g.beginPath(); g.arc(fx + Math.cos(pa) * r, fy + Math.sin(pa) * r, r * 0.75, 0, 6.283); g.fill(); } g.fillStyle = '#fff8d8'; g.beginPath(); g.arc(fx, fy, r * 0.45, 0, 6.283); g.fill(); } }
    nfRect(g, q[0], q[1], q[2], q[3], null, '#6e6a60', 3);
  });
  nfCirc(g, cx, cy, R + 15, '#a7a49c'); nfCirc(g, cx, cy, R, '#b4b0a6'); nfCirc(g, cx, cy, R + 14, null, '#6e6a60', 3); nfCirc(g, cx, cy, R * 0.55, null, 'rgba(0,0,0,.15)', 2);
  for (var k = 0; k < 16; k++) { var a = k * 0.3927; nfLine(g, cx + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.55, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 'rgba(0,0,0,.15)', 2); }
  if (z.stair) { var st = z.stair, v = z.face === 'n' || z.face === 's'; nfRect(g, st[0], st[1], st[2], st[3], '#5e5a52'); for (var s2 = 1; s2 < 6; s2++) { if (v) nfLine(g, st[0], st[1] + (st[3] - st[1]) * s2 / 6, st[2], st[1] + (st[3] - st[1]) * s2 / 6, 'rgba(0,0,0,.4)', 1); else nfLine(g, st[0] + (st[2] - st[0]) * s2 / 6, st[1], st[0] + (st[2] - st[0]) * s2 / 6, st[3], 'rgba(0,0,0,.4)', 1); } }
}
function nfTree(g, t) {
  var x = t[0], y = t[1], r = t[2], fl = t[3];
  nfCirc(g, x + 5, y + 5, r, 'rgba(0,0,0,.25)');
  if (fl & 1) { for (var k = 0; k < 5; k++) { var a = k * 1.256; nfCirc(g, x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.55, '#24452a'); } nfCirc(g, x, y, r * 0.35, '#3a6440'); return; }
  nfCirc(g, x, y, r, (fl & 2) ? '#1e3324' : (fl & 4) ? '#2f5a2c' : '#3d6e34'); nfCirc(g, x - r * 0.3, y - r * 0.3, r * 0.5, 'rgba(90,140,72,.7)');
  if (fl & 64) { for (var fk = 0; fk < 9; fk++) { var fa = fk * 2.4, fr = r * (0.3 + (fk % 3) * 0.2); nfCirc(g, x + Math.cos(fa) * fr, y + Math.sin(fa) * fr, 3.5, '#e8822a', '#8a4410', 0.6); } }
  if (fl & 8) { g.setLineDash([3, 3]); nfCirc(g, x, y, r * 0.55, null, '#f0ead8', 4); g.setLineDash([]); }
}
function nfProp(g, p) {
  var k = p.kind;
  if (k === 'car') { var C = ['#c8ccd2', '#2a2e36', '#8a2a2a', '#3a5a8a', '#e8e4dc'][p.col || 0]; nfRect(g, p.x0, p.y0, p.x1, p.y1, C, '#111', 1); var v = p.along === 'y'; if (v) nfRect(g, p.x0 + 4, p.y0 + (p.y1 - p.y0) * 0.3, p.x1 - 4, p.y0 + (p.y1 - p.y0) * 0.65, '#33404c'); else nfRect(g, p.x0 + (p.x1 - p.x0) * 0.3, p.y0 + 4, p.x0 + (p.x1 - p.x0) * 0.65, p.y1 - 4, '#33404c'); return; }
  if (k === 'container') { var C2 = ['#a84030', '#3a6a9a', '#c89030', '#4a7a4a', '#7a7e84'][p.col || 0], st = p.stack || 1; nfRect(g, p.x0 + 3 * st, p.y0 + 3 * st, p.x1 + 3 * st, p.y1 + 3 * st, 'rgba(0,0,0,.3)'); nfRect(g, p.x0, p.y0, p.x1, p.y1, C2, '#1a1a1a', 1); var lx = p.x1 - p.x0 > p.y1 - p.y0; for (var i = 1; i < 8; i++) { if (lx) nfLine(g, p.x0 + (p.x1 - p.x0) * i / 8, p.y0 + 2, p.x0 + (p.x1 - p.x0) * i / 8, p.y1 - 2, 'rgba(0,0,0,.19)', 1); else nfLine(g, p.x0 + 2, p.y0 + (p.y1 - p.y0) * i / 8, p.x1 - 2, p.y0 + (p.y1 - p.y0) * i / 8, 'rgba(0,0,0,.19)', 1); } if (st > 1) nfRect(g, p.x0, p.y0, p.x1, p.y1, 'rgba(255,255,255,' + 0.06 * st + ')'); return; }
  if (k === 'fountain') { nfCirc(g, p.x, p.y, p.r, '#d8d2c4'); nfCirc(g, p.x, p.y, p.r - 6, '#5a8ab0'); return; }
  if (k === 'bench') { if (p.horiz) nfRect(g, p.x - 18, p.y - 6, p.x + 18, p.y + 6, '#7a5a3a'); else nfRect(g, p.x - 6, p.y - 18, p.x + 6, p.y + 18, '#7a5a3a'); return; }
  if (k === 'grave') { nfRect(g, p.x - 10, p.y - 6, p.x + 10, p.y + 6, '#b8b4aa', '#5a5850', 1); return; }
  if (k === 'ac') { nfRect(g, p.x0, p.y0, p.x1, p.y1, '#d8d8d4', '#555', 1); return; }
  if (k === 'laundry') { nfRect(g, p.x0, p.y0, p.x1, p.y1, '#e8e8f0'); return; }
  if (k === 'lantern') { nfCirc(g, p.x, p.y, p.r, '#9a968c', '#5a5650', 1); nfCirc(g, p.x, p.y, 3, '#f0d890'); return; }
  if (k === 'komainu') { nfCirc(g, p.x, p.y, p.r, '#8a8478', '#3a3630', 1); return; }
  if (k === 'offering') { nfRect(g, p.x - 12, p.y - 7, p.x + 12, p.y + 7, '#6a4a2a'); return; }
  if (k === 'craneLeg') { nfRect(g, p.x0, p.y0, p.x1, p.y1, '#c8a020', '#3a3020', 1); return; }
  if (k === 'light') { nfCirc(g, p.x, p.y, 70, 'rgba(255,242,176,.12)'); nfCirc(g, p.x, p.y, p.r, '#3a3c40'); return; }
  if (k === 'lamp') { nfCirc(g, p.x, p.y, 6, '#2e3034'); nfCirc(g, p.x, p.y, 3, '#f4e4a0'); return; }
  if (k === 'flowers') { var FC = [['#d8607a', '#f0a0b0'], ['#e0c040', '#f4e08a'], ['#8a6ad0', '#c0a8f0']][p.col || 0]; g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.7, 0, 0, 6.2832); g.fillStyle = '#4f7a3a'; g.fill(); g.strokeStyle = '#7a6a52'; g.lineWidth = 1; g.stroke(); for (var j = 0; j < 7; j++) nfCirc(g, p.x + Math.cos(j * 0.9) * p.r * 0.55, p.y + Math.sin(j * 0.9) * p.r * 0.38, 4, FC[j % 2]); return; }
  if (k === 'statue') { nfRect(g, p.x - 26, p.y - 26, p.x + 26, p.y + 26, '#b8b2a4', '#6a665c', 1); nfCirc(g, p.x, p.y, 14, '#e8e4da', '#8a867c', 1); return; }
  if (k === 'planter') { nfRect(g, p.x0, p.y0, p.x1, p.y1, '#8a8478', '#5a564e', 1); return; }
  if (k === 'log') { nfRect(g, p.x0, p.y0, p.x1, p.y1, '#6a4a2e', '#3a2818', 1); return; }
  if (k === 'stump') { nfCirc(g, p.x, p.y, p.r, '#8a6a44', '#4a3420', 1); return; }
  if (k === 'swings') { nfRect(g, p.x0, p.y0, p.x1, p.y1, null, '#c83a3a', 4); return; }
  if (k === 'slide') { nfRect(g, p.x0, p.y0, p.x1, p.y1, '#3a7ac8', '#1a3a6a', 1); return; }
  if (k === 'climber') { nfCirc(g, p.x, p.y, p.r, null, '#e0a030', 4); return; }
  if (k === 'bush') { nfCirc(g, p.x, p.y, p.r, '#2e4a2c'); nfCirc(g, p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.5, '#40603a'); return; }
  if (k === 'fern') { nfCirc(g, p.x, p.y, p.r, 'rgba(90,122,62,.85)'); return; }
  if (k === 'boulder') { nfCirc(g, p.x + 3, p.y + 3, p.r, 'rgba(0,0,0,.25)'); nfCirc(g, p.x, p.y, p.r, '#7a766a', '#3a3830', 1); return; }
  if (k === 'dormer') { var dr = p.r; nfRect(g, p.x - dr + 3, p.y - dr * 0.7 + 3, p.x + dr + 3, p.y + dr * 0.7 + 3, 'rgba(0,0,0,.3)'); nfRect(g, p.x - dr, p.y - dr * 0.7, p.x + dr, p.y + dr * 0.7, '#525c6e', '#1a1e24', 1); nfLine(g, p.x, p.y - dr * 0.7, p.x, p.y + dr * 0.7, '#1a1e24', 1); nfRect(g, p.x - dr * 0.5, p.y + dr * 0.45, p.x + dr * 0.5, p.y + dr * 0.7, '#e8d8a8'); return; }
  if (k === 'chimney') { nfRect(g, p.x - p.r + 5, p.y - p.r + 5, p.x + p.r + 5, p.y + p.r + 5, 'rgba(0,0,0,.3)'); nfRect(g, p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r, '#6e6258', '#2a2420', 1); nfRect(g, p.x - p.r * 0.5, p.y - p.r * 0.5, p.x + p.r * 0.5, p.y + p.r * 0.5, '#1e1a18'); return; }
  if (k === 'step') { g.beginPath(); g.ellipse(p.x + 2, p.y + 2, p.r, p.r * 0.8, 0.4, 0, 6.2832); g.fillStyle = 'rgba(0,0,0,.22)'; g.fill(); g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.8, 0.4, 0, 6.2832); g.fillStyle = '#a8a49a'; g.fill(); g.strokeStyle = '#6a665e'; g.lineWidth = 1; g.stroke(); return; }
  if (k === 'woodpile') { nfRect(g, p.x - p.r, p.y - p.r * 0.75, p.x + p.r, p.y + p.r * 0.75, '#4a3420'); for (var wy = -2; wy <= 2; wy++) for (var wx = -3; wx <= 3; wx++) { var cx3 = p.x + wx * p.r * 0.3, cy3 = p.y + wy * p.r * 0.3; if (Math.abs(cx3 - p.x) < p.r - 4 && Math.abs(cy3 - p.y) < p.r * 0.75 - 4) nfCirc(g, cx3, cy3, p.r * 0.14, '#c89a68', '#6a4a2a', 1); } return; }
  if (k === 'clothesline') { nfLine(g, p.x - p.r, p.y, p.x + p.r, p.y, '#d8d4cc', 1.5); nfCirc(g, p.x - p.r, p.y, 3, '#5a5650'); nfCirc(g, p.x + p.r, p.y, 3, '#5a5650'); [['#e8e8f0', -0.6], ['#c8a040', -0.15], ['#e8e8f0', 0.3]].forEach(function (c) { nfRect(g, p.x + p.r * c[1] - 8, p.y - 1, p.x + p.r * c[1] + 8, p.y + 12, c[0]); }); return; }
  if (k === 'pot') { nfCirc(g, p.x, p.y, p.r, '#4f8a3e'); return; }
  if (k === 'bike') { nfRect(g, p.x0, p.y0, p.x1, p.y1, '#2c3440'); return; }
  if (k === 'vending') { nfRect(g, p.x0, p.y0, p.x1, p.y1, '#c83a3a', '#fff', 1); return; }
}
function nfBuilding(g, B, i) {
  var r = B.r, x0 = r[0], y0 = r[1], x1 = r[2], y1 = r[3], w = x1 - x0, h = y1 - y0, roof = B.roof;
  var shadow = function (d) { nfRect(g, x0 + d, y0 + d, x1 + d, y1 + d, 'rgba(0,0,0,.25)'); };
  if (roof === 'konbini') { shadow(6); nfRect(g, x0, y0, x1, y1, '#ecece8', '#1a1e24', 1); var hz = w >= h; if (hz) { nfRect(g, x0, y0 + 6, x1, y0 + 14, '#2a9a5a'); nfRect(g, x0, y0 + 14, x1, y0 + 20, '#e07a2a'); } else { nfRect(g, x0 + 6, y0, x0 + 14, y1, '#2a9a5a'); nfRect(g, x0 + 14, y0, x0 + 20, y1, '#e07a2a'); } nfRect(g, (x0 + x1) / 2 - 16, (y0 + y1) / 2 - 10, (x0 + x1) / 2 + 16, (y0 + y1) / 2 + 10, '#a8aaae', '#6a6c70', 1); return; }
  if (roof === 'greenhouse') { nfRect(g, x0, y0, x1, y1, '#cfe6e0', '#7a9a90', 1); var hz2 = w >= h; for (var k = 1; k < 8; k++) { if (hz2) nfLine(g, x0 + w * k / 8, y0, x0 + w * k / 8, y1, '#9ab8b0', 1); else nfLine(g, x0, y0 + h * k / 8, x1, y0 + h * k / 8, '#9ab8b0', 1); } return; }
  if (roof === 'shed') { shadow(4); nfRect(g, x0, y0, x1, y1, '#8a6a48', '#3a2a1a', 1); for (var k2 = x0 + 8; k2 < x1; k2 += 8) nfLine(g, k2, y0, k2, y1, '#6a4e34', 0.6); return; }
  if (roof === 'tank') { var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rr = w / 2; nfCirc(g, cx + 6, cy + 6, rr, 'rgba(0,0,0,.25)'); nfCirc(g, cx, cy, rr, '#d8dadc', '#5a5c60', 1); nfCirc(g, cx, cy, rr * 0.7, null, '#a8aaae', 3); nfCirc(g, cx, cy, rr * 0.12, '#8a8c90'); return; }
  if (B.round) { var cx2 = (x0 + x1) / 2, cy2 = (y0 + y1) / 2, r2 = w / 2, cc = roof === 'gothic' ? ['#2e2a34', '#4a4452'] : roof === 'glass' ? ['#9fc8c4', '#d4ece8'] : roof === 'slate' ? ['#38404e', '#525c6e'] : ['#3a4a6a', '#5a6e94']; nfCirc(g, cx2 + 6, cy2 + 6, r2, 'rgba(0,0,0,.25)'); nfCirc(g, cx2, cy2, r2, cc[0], '#1a1e24', 1); for (var k3 = 0; k3 < 8; k3++) { var a = k3 * Math.PI / 4; nfLine(g, cx2, cy2, cx2 + Math.cos(a) * r2, cy2 + Math.sin(a) * r2, '#1a1e24', 0.8); } g.beginPath(); g.moveTo(cx2, cy2); g.arc(cx2, cy2, r2, Math.PI, Math.PI * 1.5); g.closePath(); g.fillStyle = 'rgba(' + (roof === 'gothic' ? '74,68,82' : roof === 'glass' ? '230,246,244' : '90,110,148') + ',.6)'; g.fill(); nfCirc(g, cx2, cy2, 5, '#c8b070'); return; }
  if (roof === 'terrace') { shadow(6); nfRect(g, x0, y0, x1, y1, '#8a8c92', '#1a1e24', 1); g.fillStyle = '#5a5c62'; for (var k4 = x0; k4 < x1; k4 += 24) { g.fillRect(k4, y0, 12, 10); g.fillRect(k4, y1 - 10, 12, 10); } return; }
  if (roof === 'garage') { shadow(6); nfRect(g, x0, y0, x1, y1, '#7e8084', '#1a1e24', 1); nfRect(g, x0 + 8, y0 + 8, x1 - 8, y1 - 8, '#6a6c70'); if (B.horiz) { for (var k5 = x0 + 60; k5 < x1 - 14; k5 += 24) { nfLine(g, k5, y0 + 10, k5, y0 + 48, '#e8e4d8', 1); nfLine(g, k5, y1 - 48, k5, y1 - 10, '#e8e4d8', 1); } nfRect(g, x0 + 10, (y0 + y1) / 2 - 30, x0 + 52, (y0 + y1) / 2 + 30, '#5a5c60', '#e0c040', 1); } else { for (var k6 = y0 + 60; k6 < y1 - 14; k6 += 24) { nfLine(g, x0 + 10, k6, x0 + 48, k6, '#e8e4d8', 1); nfLine(g, x1 - 48, k6, x1 - 10, k6, '#e8e4d8', 1); } nfRect(g, (x0 + x1) / 2 - 30, y0 + 10, (x0 + x1) / 2 + 30, y0 + 52, '#5a5c60', '#e0c040', 1); } nfRect(g, x1 - 40, y1 - 40, x1 - 10, y1 - 10, '#9a9ca2', '#3a3c40', 1); g.fillStyle = '#e8f0ff'; g.font = '700 18px sans-serif'; g.textAlign = 'center'; g.fillText('P', x1 - 25, y1 - 18); return; }
  var c = roof === 'modern' ? NF_MODERN[B.rc || 0] : (NF_ROOF[roof] || NF_ROOF.kawara), c1 = c[0], c2 = c[1];
  shadow(6); nfRect(g, x0, y0, x1, y1, c1, '#1a1e24', 1);
  if (['office', 'tower', 'warehouse', 'apt', 'school', 'station', 'canopy', 'gym'].indexOf(roof) >= 0) {
    nfRect(g, x0 + 6, y0 + 6, x1 - 6, y1 - 6, c2);
    if (roof === 'warehouse' || roof === 'canopy' || roof === 'gym') { var lx3 = w >= h; for (var k7 = 14; k7 < (lx3 ? w : h) - 6; k7 += 14) { if (lx3) nfLine(g, x0 + k7, y0 + 4, x0 + k7, y1 - 4, c1, 1); else nfLine(g, x0 + 4, y0 + k7, x1 - 4, y0 + k7, c1, 1); } }
    else { var n = Math.max(1, Math.floor(w * h / 18000)); for (var k8 = 0; k8 < n; k8++) { var ux = x0 + 16 + ((k8 * 73 + (B.rv || 0) * 31) % Math.max(1, w - 50)), uy = y0 + 16 + ((k8 * 47 + (B.rv || 0) * 17) % Math.max(1, h - 44)); nfRect(g, ux, uy, ux + 26, uy + 18, '#7c7e80', '#4a4c4e', 1); } }
    return;
  }
  if (roof === 'castle') { nfRect(g, x0 + 8, y0 + 8, x1 - 8, y1 - 8, c2); g.fillStyle = '#4a4c52'; for (var k9 = x0; k9 < x1; k9 += 24) { g.fillRect(k9, y0, 12, 8); g.fillRect(k9, y1 - 8, 12, 8); } for (var k10 = y0; k10 < y1; k10 += 24) { g.fillRect(x0, k10, 8, 12); g.fillRect(x1 - 8, k10, 8, 12); } if (B.spire) { var sx = (x0 + x1) / 2, sy = (y0 + y1) / 2; nfCirc(g, sx, sy, 46, '#3a4a6a', '#1a1e24', 1); for (var k11 = 0; k11 < 8; k11++) { var a2 = k11 * Math.PI / 4; nfLine(g, sx, sy, sx + Math.cos(a2) * 46, sy + Math.sin(a2) * 46, '#1a1e24', 0.8); } } return; }
  if (roof === 'chapel') { nfRect(g, x0 + 4, y0 + 4, x1 - 4, y1 - 4, c2); var ccx = (x0 + x1) / 2, ccy = (y0 + y1) / 2; nfLine(g, ccx, y0 + 6, ccx, y1 - 6, '#1a1e24', 1.2); if (B.name === 'bell tower') { nfLine(g, ccx - 12, ccy, ccx + 12, ccy, '#e8d890', 2); nfLine(g, ccx, ccy - 16, ccx, ccy + 16, '#e8d890', 2); } return; }
  if (roof === 'flat') { nfRect(g, x0 + 8, y0 + 8, x1 - 8, y1 - 8, c2); nfRect(g, x0 + w * 0.6, y0 + h * 0.3, x0 + w * 0.6 + 22, y0 + h * 0.3 + 16, '#7a7a76'); return; }
  // tiled roofs: a gable (one ridge, two slopes) or a hip (ridge along the long side, hips to the corners)
  g.save(); g.globalAlpha = 0.12; for (var ty = y0 + 3; ty < y1; ty += 6) nfLine(g, x0, ty, x1, ty, '#000', 1); g.restore();
  if (B.rs === 'gable' || roof === 'corridor') { var lx2 = w >= h; if (lx2) nfRect(g, x0, y0, x1, (y0 + y1) / 2, 'rgba(255,255,255,.12)'); else nfRect(g, x0, y0, (x0 + x1) / 2, y1, 'rgba(255,255,255,.12)'); if (lx2) nfLine(g, x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, '#1a1e24', 1.2); else nfLine(g, (x0 + x1) / 2, y0, (x0 + x1) / 2, y1, '#1a1e24', 1.2); if (B.balc) nfBalcony(g, B); return; }
  var lx = w >= h, m = Math.min(w, h) / 2, A = lx ? [x0 + m, (y0 + y1) / 2, x1 - m, (y0 + y1) / 2] : [(x0 + x1) / 2, y0 + m, (x0 + x1) / 2, y1 - m];
  g.beginPath(); if (lx) { g.moveTo(x0, y0); g.lineTo(A[0], A[1]); g.lineTo(A[2], A[3]); g.lineTo(x1, y0); } else { g.moveTo(x0, y0); g.lineTo(A[0], A[1]); g.lineTo(A[2], A[3]); g.lineTo(x0, y1); } g.closePath(); g.fillStyle = c2; g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1;
  g.beginPath(); if (lx) { g.moveTo(x0, y0); g.lineTo(A[0], A[1]); g.lineTo(x0, y1); g.moveTo(x1, y0); g.lineTo(A[2], A[3]); g.lineTo(x1, y1); } else { g.moveTo(x0, y0); g.lineTo(A[0], A[1]); g.lineTo(x1, y0); g.moveTo(x0, y1); g.lineTo(A[2], A[3]); g.lineTo(x1, y1); } g.moveTo(A[0], A[1]); g.lineTo(A[2], A[3]); g.strokeStyle = '#1a1e24'; g.lineWidth = 1.2; g.stroke();
  if (B.balc) nfBalcony(g, B);
}
function nfBalcony(g, B) { var r = B.r, f = B.face, d = 16; var Q = f === 'n' ? [r[0] + 14, r[1], r[2] - 14, r[1] + d] : f === 's' ? [r[0] + 14, r[3] - d, r[2] - 14, r[3]] : f === 'w' ? [r[0], r[1] + 14, r[0] + d, r[3] - 14] : [r[2] - d, r[1] + 14, r[2], r[3] - 14]; nfRect(g, Q[0], Q[1], Q[2], Q[3], '#c8c4ba', '#6a6a66', 1); }
// the index and the chunk cache
function nfIndex(D) {
  if (NFD.data === D && NFD.items) return;
  NFD.data = D; NFD.items = nfItems(D); NFD.grid = {}; NFD.cache = {}; NFD.order = [];
  NFD.items.forEach(function (it, i) { it.i = i; for (var gx = Math.floor(it.bb[0] / NFD.cell); gx <= Math.floor(it.bb[2] / NFD.cell); gx++) for (var gy = Math.floor(it.bb[1] / NFD.cell); gy <= Math.floor(it.bb[3] / NFD.cell); gy++) { var k = gx + ',' + gy; (NFD.grid[k] = NFD.grid[k] || []).push(it); } });
}
function nfChunk(cx, cy, sc) {
  var key = cx + ',' + cy + ',' + sc, c = NFD.cache[key]; if (c) return c;
  var S = NFD.chunk, px = Math.max(16, Math.round(S * sc)); c = document.createElement('canvas'); c.width = c.height = px; var g = c.getContext('2d');
  g.setTransform(px / S, 0, 0, px / S, -cx * S * px / S, -cy * S * px / S);
  g.fillStyle = '#1d2b20'; g.fillRect(cx * S, cy * S, S, S);
  g.save(); g.beginPath(); g.rect(cx * S, cy * S, S, S); g.clip();
  var seen = {}, list = [];
  for (var gx = Math.floor(cx * S / NFD.cell); gx <= Math.floor((cx * S + S - 1) / NFD.cell); gx++) for (var gy = Math.floor(cy * S / NFD.cell); gy <= Math.floor((cy * S + S - 1) / NFD.cell); gy++) (NFD.grid[gx + ',' + gy] || []).forEach(function (it) { if (seen[it.i]) return; seen[it.i] = 1; if (it.bb[2] < cx * S || it.bb[0] > cx * S + S || it.bb[3] < cy * S || it.bb[1] > cy * S + S) return; list.push(it); });
  list.sort(function (a, b) { return a.L - b.L || a.i - b.i; });
  list.forEach(function (it) { try { it.f(g); } catch (e) { } });
  g.restore();
  NFD.cache[key] = c; NFD.order.push(key);
  while (NFD.order.length > NFD.max) { delete NFD.cache[NFD.order.shift()]; }
  return c;
}
// the frame: paste the chunks on screen, then the interiors and the war's own overlays (as drawCity does)
function drawNF(g, m) {
  var D = m.data, vr = VIEWR || { x0: 0, y0: 0, x1: m.cityW, y1: m.h }, t = G ? G.time : 0; nfIndex(D);
  var z = (typeof VIEW !== 'undefined' && VIEW.zoom) || 1, sc = z > 1.05 ? 1.25 : z > 0.8 ? 1 : z > 0.55 ? 0.75 : 0.5, S = NFD.chunk;
  g.fillStyle = '#050608'; g.fillRect(vr.x0, vr.y0, vr.x1 - vr.x0, vr.y1 - vr.y0);
  if (vr.x0 < m.cityW) for (var cx = Math.max(0, Math.floor(vr.x0 / S)); cx <= Math.floor(Math.min(vr.x1, m.cityW) / S); cx++) for (var cy = Math.max(0, Math.floor(vr.y0 / S)); cy <= Math.floor(vr.y1 / S); cy++) g.drawImage(nfChunk(cx, cy, sc), cx * S, cy * S, S, S);
  m.rooms.forEach(function (rm) { if (vis(vr, rm.x0, rm.y0, rm.x1, rm.y1)) drawRoom(g, rm, t); });
  // the King's table in the roof garden while the Banquet runs: wine and golden cups
  if (G && m === MAP && G.tasks && G.tasks.some(function (q) { return q.kind === 'banquet'; })) { var bx = EVT.banquet.x, by = EVT.banquet.y; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(bx - 124, by - 36, 260, 84); g.fillStyle = '#5a3a22'; g.fillRect(bx - 130, by - 42, 260, 84); g.fillStyle = '#e8dfc8'; g.fillRect(bx - 122, by - 34, 244, 68); for (var cu = 0; cu < 8; cu++) { g.fillStyle = '#e0b04a'; g.beginPath(); g.arc(bx - 100 + cu * 28.5, by + (cu % 2 ? 14 : -14), 7, 0, 6.283); g.fill(); g.fillStyle = '#7a1424'; g.beginPath(); g.arc(bx - 100 + cu * 28.5, by + (cu % 2 ? 14 : -14), 4, 0, 6.283); g.fill(); } g.fillStyle = '#3a1a10'; g.beginPath(); g.ellipse(bx, by, 18, 26, 0, 0, 6.283); g.fill(); }
  if (G && m === MAP) { drawCircles(g, vr, t); drawFields(g, vr, t); drawTasks(g, vr, t); drawEventsGround(g, vr, t); drawEvents2Ground(g, vr, t); }
  if (m.labels) { g.save(); g.textAlign = 'center'; g.font = '700 58px "Barlow Condensed", sans-serif'; g.fillStyle = 'rgba(233,228,211,.10)'; m.labels.forEach(function (lb) { if (vis(vr, lb[1] - 600, lb[2] - 70, lb[1] + 600, lb[2] + 20)) g.fillText(lb[0].toUpperCase(), lb[1], lb[2]); }); g.restore(); }
}
// the minimap: the whole city drawn small once (land, water, roads, buildings)
function nfMiniMap(mw, mh) {
  var D = MAP.data, c = document.createElement('canvas'), sc = 2; c.width = Math.round(mw * sc); c.height = Math.round(mh * sc); var g = c.getContext('2d'), k = c.width / MAP.cityW;
  g.scale(k, k); g.fillStyle = '#1d2b20'; g.fillRect(0, 0, MAP.cityW, MAP.h);
  nfPath(g, D.ground.sea, true); g.fillStyle = '#25507a'; g.fill();
  D.districts.forEach(function (d, i) { nfPath(g, d.poly, true); g.fillStyle = NF_MAT[(D.ground.mats[i] || {}).mat] || '#4a5a3c'; g.fill(); });
  nfStroke(g, D.river.line, '#25507a', D.river.w);
  g.beginPath(); g.ellipse(D.lake.x, D.lake.y, D.lake.rx, D.lake.ry, 0, 0, 6.2832); g.fillStyle = '#25507a'; g.fill();
  D.roads.forEach(function (r) { if (r.hidden) return; nfStroke(g, r.line, r.c === 'av' ? '#8a8e94' : r.c === 'track' || r.c === 'path' || r.c === 'stair' ? '#6e6a5a' : '#6a6e74', Math.max(90, r.hw * 2)); });
  D.bld.forEach(function (B) { g.fillStyle = B.site ? '#c9c3b0' : '#4a5058'; g.fillRect(B.r[0], B.r[1], B.r[2] - B.r[0], B.r[3] - B.r[1]); });
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(233,228,211,.6)'; g.font = '600 ' + Math.round(9 * sc) + 'px "Barlow Condensed", sans-serif'; g.textAlign = 'center';
  [['TEMPLE', 1800, 700], ['TOHSAKA', 4100, 2000], ['MATOU', 6350, 2000], ['CHURCH', 1250, 6800], ['ACADEMY', 8150, 6000], ['EMIYA', 4830, 4780], ['STATION', 9300, 3700], ['CASTLE', 12950, 1550], ['DOCKS', 12290, 7250], ['HYATT', 9300, 2500]].forEach(function (l) { g.fillText(l[0], l[1] * (D.S || 1) * k, l[2] * (D.S || 1) * k); });
  return c;
}
(function () {
  var df = drawFloor; drawFloor = function (g, m) { if (m.theme === 'nf') { drawNF(g, m); return; } return df(g, m); };
  var db = drawBlock; drawBlock = function (g, b, i, m) { if ((m || MAP).theme === 'nf') { if (b.hide) return; return drawCityBlock(g, b, i); } return db(g, b, i, m); };
  var mm = miniMap; miniMap = function (mw, mh) { if (MAP.theme === 'nf') { var key = MAP.id + ':' + mw; if (MINI.id === key) return MINI.c; MINI.c = nfMiniMap(mw, mh); MINI.id = key; return MINI.c; } return mm(mw, mh); };
})();

// an overhead render of any part of the city, without the war on top (review pictures: __duel.nfRender)
function nfRender(x0, y0, x1, y1, px) {
  var D = MAPS.nf && MAPS.nf.data; if (!D) return null; nfIndex(D);
  var c = document.createElement('canvas'), k = px / (x1 - x0); c.width = Math.round(px); c.height = Math.round((y1 - y0) * k); var g = c.getContext('2d');
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.fillStyle = '#1d2b20'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  NFD.items.forEach(function (it) { if (it.bb[2] < x0 || it.bb[0] > x1 || it.bb[3] < y0 || it.bb[1] > y1) return; try { it.f(g); } catch (e) { } });
  return c.toDataURL('image/png');
}
