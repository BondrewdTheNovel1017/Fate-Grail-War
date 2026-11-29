/* ---- the new Fuyuki, detail pass (owner, Nov 29: "the walls and fences feel flat; more detail in what is already there").
   Walls and fences drawn as what they are, with height (a cast shadow and a lit top edge): block walls with capping and
   joints, stone walls coursed in blocks, wooden fences of boards between posts, iron railings of pickets between
   square posts, hedges as clipped bushes, the tile-capped tsuiji with its ridge and end tiles, the shrine's red fence.
   Trees get lobed crowns lit from the top left; grass gets tufts and speckle; sidewalks paving joints and a kerb;
   streets manhole covers and patched asphalt. All drawn once into the cached map chunks. ---- */
function nfSeg(z) { var r = z.r, x0 = r[0], y0 = r[1], x1 = r[2], y1 = r[3], L = Math.hypot(x1 - x0, y1 - y0) || 1; return { x0: x0, y0: y0, x1: x1, y1: y1, L: L, ux: (x1 - x0) / L, uy: (y1 - y0) / L, nx: -(y1 - y0) / L, ny: (x1 - x0) / L }; }
// a band along the segment, half-width w, shifted by (dx, dy)
function nfBand(g, s, w, fill, dx, dy, ext) {
  var e = ext || 0, ax = s.x0 - s.ux * e + (dx || 0), ay = s.y0 - s.uy * e + (dy || 0), bx = s.x1 + s.ux * e + (dx || 0), by = s.y1 + s.uy * e + (dy || 0);
  g.beginPath(); g.moveTo(ax + s.nx * w, ay + s.ny * w); g.lineTo(bx + s.nx * w, by + s.ny * w); g.lineTo(bx - s.nx * w, by - s.ny * w); g.lineTo(ax - s.nx * w, ay - s.ny * w); g.closePath(); g.fillStyle = fill; g.fill();
}
// short marks across the band every `step` (joints, pickets, boards), starting at `from`
function nfTicks(g, s, w, step, col, lw, from, off) {
  g.beginPath(); for (var d = from || step / 2; d < s.L; d += step) { var x = s.x0 + s.ux * d + s.nx * (off || 0), y = s.y0 + s.uy * d + s.ny * (off || 0); g.moveTo(x + s.nx * w, y + s.ny * w); g.lineTo(x - s.nx * w, y - s.ny * w); }
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'butt'; g.stroke();
}
function nfPosts(g, s, step, size, fill, cap, capSize) {
  var n = Math.max(1, Math.round(s.L / step)), st = s.L / n;
  for (var i = 0; i <= n; i++) { var x = s.x0 + s.ux * st * i, y = s.y0 + s.uy * st * i; nfRect(g, x - size + 3, y - size + 4, x + size + 3, y + size + 4, 'rgba(0,0,0,.28)'); nfRect(g, x - size, y - size, x + size, y + size, fill, 'rgba(0,0,0,.45)', 1); if (cap) nfRect(g, x - capSize, y - capSize, x + capSize, y + capSize, cap); }
}
function nfEdge(g, s, w, col, lw) { var k = (s.nx < 0 || s.ny < 0) ? 1 : -1; nfLine(g, s.x0 + s.nx * w * k, s.y0 + s.ny * w * k, s.x1 + s.nx * w * k, s.y1 + s.ny * w * k, col, lw); }
function nfFence(g, z) {
  var s = nfSeg(z), k = z.kind;
  if (k === 'tsuiji') {
    // the earthen wall's white plaster shows either side of its roof of tiles; the ridge runs down the middle
    nfBand(g, s, 17, 'rgba(0,0,0,.3)', 7, 9, 4); nfBand(g, s, 16, '#ece4d2', 0, 0, 3); nfBand(g, s, 12, '#46505e', 0, 0, 5);
    nfTicks(g, s, 12, 7, '#5f6b7c', 3.2, 3.5); nfTicks(g, s, 12, 7, '#323a46', 1, 7);
    nfBand(g, s, 3.2, '#2c333e', 0, 0, 6); nfLine(g, s.x0 - s.nx * 1.5, s.y0 - s.ny * 1.5, s.x1 - s.nx * 1.5, s.y1 - s.ny * 1.5, 'rgba(160,172,188,.6)', 1.2);
    nfEdge(g, s, 12, 'rgba(190,200,214,.55)', 1.5);
    [[s.x0, s.y0], [s.x1, s.y1]].forEach(function (p) { nfRect(g, p[0] - 7, p[1] - 7, p[0] + 7, p[1] + 7, '#2c333e', '#151a20', 1); nfCirc(g, p[0], p[1], 3, '#6a7584'); });
    return;
  }
  if (k === 'wall') {
    nfBand(g, s, 7, 'rgba(0,0,0,.28)', 6, 8, 2); nfBand(g, s, 7, '#a9a292', 0, 0, 1); nfBand(g, s, 5, '#c9c2b2');
    nfTicks(g, s, 5, 24, 'rgba(96,90,78,.5)', 1, 12); nfLine(g, s.x0, s.y0, s.x1, s.y1, 'rgba(110,104,92,.35)', 0.8);
    nfEdge(g, s, 6, 'rgba(236,232,222,.8)', 1.4); return;
  }
  if (k === 'stone') {
    nfBand(g, s, 10, 'rgba(0,0,0,.3)', 7, 9, 3); nfBand(g, s, 10, '#8c887e', 0, 0, 2);
    // two courses of blocks, joints staggered
    nfTicks(g, s, 4.5, 26, 'rgba(58,54,48,.65)', 1.3, 13, 5); nfTicks(g, s, 4.5, 26, 'rgba(58,54,48,.65)', 1.3, 26, -5);
    nfLine(g, s.x0, s.y0, s.x1, s.y1, 'rgba(58,54,48,.55)', 1.2);
    nfBand(g, s, 2, 'rgba(170,166,156,.35)', -s.nx * 6, -s.ny * 6); nfEdge(g, s, 9.5, 'rgba(206,202,192,.7)', 1.6);
    nfPosts(g, s, 400, 11, '#a19d92', '#bdb9ae', 7); return;
  }
  if (k === 'iron') {
    nfBand(g, s, 1.5, 'rgba(0,0,0,.22)', 5, 7); nfTicks(g, s, 4, 9, 'rgba(0,0,0,.18)', 2, 4.5);
    nfLine(g, s.x0, s.y0, s.x1, s.y1, '#26282c', 2.2);
    nfTicks(g, s, 3.5, 9, '#2a2c32', 1.6, 4.5);
    g.fillStyle = '#9a9ca4'; for (var d = 4.5; d < s.L; d += 9) { var x = s.x0 + s.ux * d, y = s.y0 + s.uy * d; g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6); }
    nfPosts(g, s, 110, 5.5, '#34363c', '#8e9098', 2.5); return;
  }
  if (k === 'fence') {
    nfBand(g, s, 4, 'rgba(0,0,0,.25)', 5, 7, 1); nfBand(g, s, 4, '#8f7a58', 0, 0, 1);
    nfTicks(g, s, 4, 8, 'rgba(70,54,34,.6)', 1, 8); nfEdge(g, s, 3.5, 'rgba(206,184,146,.6)', 1);
    nfPosts(g, s, 70, 5.5, '#5e4b34', '#7a6446', 3); return;
  }
  if (k === 'hedge') {
    nfBand(g, s, 14, 'rgba(0,0,0,.22)', 6, 8, 4); nfBand(g, s, 12, '#30552a', 0, 0, 4);
    var h = (Math.round(s.x0 * 7 + s.y0 * 13) % 97 + 97) % 97;
    for (var d2 = 0; d2 <= s.L; d2 += 11) { var j = ((h + d2 * 3.7) % 9) - 4.5, x2 = s.x0 + s.ux * d2 + s.nx * j * 0.6, y2 = s.y0 + s.uy * d2 + s.ny * j * 0.6, rr = 9 + ((h + d2) % 4); nfCirc(g, x2, y2, rr, ((h + d2) % 3) ? '#3e6a34' : '#38612f'); }
    for (var d3 = 4; d3 <= s.L; d3 += 11) { var x3 = s.x0 + s.ux * d3 - s.nx * 4 - 3, y3 = s.y0 + s.uy * d3 - s.ny * 4 - 3; nfCirc(g, x3, y3, 4, 'rgba(110,156,84,.55)'); }
    return;
  }
  if (k === 'tamagaki') {
    nfBand(g, s, 2, 'rgba(0,0,0,.22)', 4, 6); nfLine(g, s.x0, s.y0, s.x1, s.y1, '#b83a30', 4);
    nfPosts(g, s, 36, 4.5, '#c8463a', '#2a2422', 2.5); return;
  }
  var fc = NF_FENCE[k] || ['#888', 2]; nfLine(g, s.x0, s.y0, s.x1, s.y1, fc[0], fc[1] * 4);
}
// trees: a lobed crown lit from the top left; pines a layered star; the flags keep their meaning (1 pine, 2 dark, 4 young, 8 roped, 64 fruit)
var nfTree0 = nfTree;
nfTree = function (g, t) {
  var x = t[0], y = t[1], r = t[2], fl = t[3], h = ((Math.round(x * 3 + y * 7) % 360) + 360) % 360;
  if (fl & 1) {
    nfCirc(g, x + 6, y + 7, r * 0.95, 'rgba(0,0,0,.25)');
    for (var ring = 0; ring < 3; ring++) { var rr = r * (1 - ring * 0.28), col = ['#1f3d26', '#2a4e30', '#3a663c'][ring], n = 9 - ring * 2; g.beginPath(); for (var i = 0; i <= n * 2; i++) { var a = i * Math.PI / n + h * 0.01 + ring * 0.3, q = i % 2 ? rr * 0.62 : rr; g.lineTo(x + Math.cos(a) * q - ring * 1.5, y + Math.sin(a) * q - ring * 1.5); } g.closePath(); g.fillStyle = col; g.fill(); }
    nfCirc(g, x - 1, y - 1, r * 0.12, '#5a3c22'); return;
  }
  var base = (fl & 2) ? ['#16281b', '#1e3324', '#2c4a32'] : (fl & 4) ? ['#24461f', '#2f5a2c', '#4a7c3c'] : ['#2c5426', '#3d6e34', '#5a8a46'];
  nfCirc(g, x + r * 0.22, y + r * 0.3, r * 1.02, 'rgba(0,0,0,.26)');
  var lobes = 6 + (h % 3);
  for (var k = 0; k < lobes; k++) { var a2 = k * 6.283 / lobes + h * 0.017, lr = r * (0.42 + ((h + k * 37) % 5) * 0.04), lo = r * (0.6 + ((h + k * 13) % 3) * 0.05); nfCirc(g, x + Math.cos(a2) * lo, y + Math.sin(a2) * lo, lr, base[0]); }
  nfCirc(g, x, y, r * 0.72, base[1]);
  for (var k2 = 0; k2 < lobes; k2++) { var a3 = k2 * 6.283 / lobes + h * 0.017; if (Math.cos(a3 - 3.93) < 0.2) continue; nfCirc(g, x + Math.cos(a3) * r * 0.42, y + Math.sin(a3) * r * 0.42, r * 0.34, base[1]); }
  nfCirc(g, x - r * 0.28, y - r * 0.3, r * 0.42, base[2]); nfCirc(g, x - r * 0.38, y - r * 0.4, r * 0.18, 'rgba(160,200,120,.35)');
  for (var k3 = 0; k3 < 4; k3++) { var a4 = h * 0.05 + k3 * 1.7; nfCirc(g, x + Math.cos(a4) * r * 0.55, y + Math.sin(a4) * r * 0.55, r * 0.09, 'rgba(10,24,12,.35)'); }
  if (fl & 64) { for (var fk = 0; fk < 9; fk++) { var fa = fk * 2.4, fr = r * (0.3 + (fk % 3) * 0.2); nfCirc(g, x + Math.cos(fa) * fr, y + Math.sin(fa) * fr, 3.5, '#e8822a', '#8a4410', 0.6); } }
  if (fl & 8) { g.setLineDash([3, 3]); nfCirc(g, x, y, r * 0.55, null, '#f0ead8', 4); g.setLineDash([]); }
};
// a small seeded random for texture placement
function nfRnd(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
var NF_GRASSY = { lawn: 1, field: 1, grass: 1, moss: 1, earth: 1 };
var nfItemsD0 = nfItems;
nfItems = function (D) {
  var it = nfItemsD0(D), TILE = 600;
  // grass: tufts and speckle over the grassy districts, clipped to each district (layer 1.5, under everything built)
  D.districts.forEach(function (d, i) {
    var mat = (D.ground.mats[i] || {}).mat; if (!NF_GRASSY[mat]) return; var bb = nfBB(d.poly);
    for (var tx = Math.floor(bb[0] / TILE) * TILE; tx < bb[2]; tx += TILE) for (var ty = Math.floor(bb[1] / TILE) * TILE; ty < bb[3]; ty += TILE) (function (tx, ty) {
      var inn = [[tx, ty], [tx + TILE, ty], [tx, ty + TILE], [tx + TILE, ty + TILE], [tx + TILE / 2, ty + TILE / 2]].map(function (q) { return plInPoly(q[0], q[1], d.poly); });
      if (!inn.some(Boolean)) return; var whole = inn.every(Boolean);
      it.push({ L: 1.5, bb: [tx, ty, tx + TILE, ty + TILE], f: function (g) {
        g.save(); if (!whole) { nfPath(g, d.poly, true); g.clip(); }
        var R = nfRnd(tx * 31 + ty * 17 + i), dk = new Path2D(), lt = new Path2D();
        for (var n = 0; n < 70; n++) { var x = tx + R() * TILE, y = ty + R() * TILE, a = -1.57 + (R() - 0.5) * 0.8, P2 = R() < 0.5 ? dk : lt; for (var b = -1; b <= 1; b++) { P2.moveTo(x + b * 2, y); P2.lineTo(x + b * 2 + Math.cos(a + b * 0.35) * 6, y + Math.sin(a + b * 0.35) * 6); } }
        g.lineWidth = 1.2; g.strokeStyle = mat === 'moss' ? 'rgba(20,40,22,.35)' : 'rgba(40,58,30,.32)'; g.stroke(dk); g.strokeStyle = mat === 'earth' ? 'rgba(150,140,100,.22)' : 'rgba(140,170,100,.22)'; g.stroke(lt);
        for (var m = 0; m < 26; m++) nfCirc(g, tx + R() * TILE, ty + R() * TILE, 6 + R() * 16, R() < 0.5 ? 'rgba(30,50,26,.08)' : 'rgba(150,170,110,.07)');
        g.restore(); } });
    })(tx, ty);
  });
  // lot lawns and yards: a little texture too (house lots only)
  D.lots.forEach(function (L, li) { if (L.shop) return; var w = L.r[2] - L.r[0], h = L.r[3] - L.r[1]; if (w * h > 4e6) return;
    it.push({ L: 6.5, bb: L.r, f: function (g) { var R = nfRnd(li * 97 + 5), n = Math.min(60, Math.round(w * h / 9000)); g.lineWidth = 1.1; for (var k = 0; k < n; k++) { var x = L.r[0] + 8 + R() * (w - 16), y = L.r[1] + 8 + R() * (h - 16), a = -1.2 - R() * 0.7; g.strokeStyle = R() < 0.6 ? 'rgba(40,60,30,.28)' : 'rgba(150,180,110,.25)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.moveTo(x + 2, y); g.lineTo(x + 2 + Math.cos(a + 0.5) * 4, y + Math.sin(a + 0.5) * 4); g.stroke(); } } });
  });
  // sidewalks: paving joints across them and a bright kerb at the road's edge
  D.ground.walks.forEach(function (w) { it.push({ L: 8.25, bb: nfBB(w.pts, w.hw + 40), f: function (g) { [-1, 1].forEach(function (k) {
    nfStroke(g, nfOff(w.pts, k * (w.hw + 18)), 'rgba(110,106,96,.45)', 24, 'butt', [1.4, 22]);
    nfStroke(g, nfOff(w.pts, k * (w.hw + 5)), '#cfcbc0', 3, 'butt'); nfStroke(g, nfOff(w.pts, k * (w.hw + 30)), 'rgba(90,86,78,.4)', 1.2, 'butt'); }); } }); });
  // streets: manhole covers and patched asphalt
  D.roads.forEach(function (r, ri) { if (r.hidden || !(r.c === 'av' || r.c === 'st' || r.c === 'ln')) return; var pts = r.line, R = nfRnd(ri * 131 + 7), acc = 0, next = 200 + R() * 300;
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!L) continue; var ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      while (acc + L > next) { var t = next - acc, side = (R() < 0.5 ? -1 : 1) * r.hw * 0.45, x = a[0] + ux * t - uy * side, y = a[1] + uy * t + ux * side, kind = R(); (function (x, y, kind, ang) {
          it.push({ L: 8.42, bb: [x - 60, y - 60, x + 60, y + 60], f: function (g) { if (kind >= 0.55 && kind < 0.75) return;
            if (kind < 0.55) { nfCirc(g, x, y, 11, '#3a3c40', '#2a2c30', 1.5); g.strokeStyle = 'rgba(120,122,126,.5)'; g.lineWidth = 1; for (var q = -6; q <= 6; q += 4) { g.beginPath(); g.moveTo(x - 8, y + q); g.lineTo(x + 8, y + q); g.stroke(); } }
            else { g.save(); g.translate(x, y); g.rotate(ang); nfRect(g, -38, -20, 38, 20, 'rgba(30,32,36,.18)'); nfRect(g, -24, 6, 30, 16, 'rgba(70,72,76,.14)'); g.restore(); } } }); })(x, y, kind, Math.atan2(uy, ux));
        next += 350 + R() * 500; }
      acc += L; } });
  it.sort(function (a, b) { return a.L - b.L; });
  return it;
};
// tiled roofs with depth: each slope shaded by the light from the top left, tile courses running along each slope's eave,
// a ridge cap and hip ridges; modern roofs smoother, some with solar panels on the sunny slope
var NF_ROOF_SPECIAL = { konbini: 1, greenhouse: 1, shed: 1, tank: 1, terrace: 1, garage: 1, office: 1, tower: 1, warehouse: 1, apt: 1, school: 1, station: 1, canopy: 1, gym: 1, castle: 1, chapel: 1, flat: 1 };
function nfMix(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g2 = (n >> 8) & 255, b = n & 255, t = k > 0 ? 255 : 0, a = Math.abs(k); return 'rgb(' + Math.round(r + (t - r) * a) + ',' + Math.round(g2 + (t - g2) * a) + ',' + Math.round(b + (t - b) * a) + ')'; }
var nfBuilding0 = nfBuilding;
nfBuilding = function (g, B, i) {
  var roof = B.roof; if (B.round || NF_ROOF_SPECIAL[roof]) return nfBuilding0(g, B, i);
  var r = B.r, x0 = r[0], y0 = r[1], x1 = r[2], y1 = r[3], w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  var c = roof === 'modern' ? NF_MODERN[B.rc || 0] : (NF_ROOF[roof] || NF_ROOF.kawara), base = c[0].charAt(0) === '#' && c[0].length === 7 ? c[0] : '#4a5262';
  var tiled = roof !== 'modern', step = tiled ? 6 : 9, lx = w >= h, gable = B.rs === 'gable' || roof === 'corridor', m = Math.min(w, h) / 2;
  nfRect(g, x0 + 7, y0 + 9, x1 + 7, y1 + 9, 'rgba(0,0,0,.28)');
  var A = gable ? (lx ? [x0, cy, x1, cy] : [cx, y0, cx, y1]) : (lx ? [x0 + m, cy, x1 - m, cy] : [cx, y0 + m, cx, y1 - m]);
  // faces: [polygon, light, eave direction ('h' courses run horizontally, 'v' vertically)]
  var F = lx ? [[[[x0, y0], [x1, y0], [A[2], A[3]], [A[0], A[1]]], 0.16, 'h'], [[[x0, y1], [x1, y1], [A[2], A[3]], [A[0], A[1]]], -0.22, 'h']]
             : [[[[x0, y0], [x0, y1], [A[2], A[3]], [A[0], A[1]]], 0.1, 'v'], [[[x1, y0], [x1, y1], [A[2], A[3]], [A[0], A[1]]], -0.2, 'v']];
  if (!gable) F = F.concat(lx ? [[[[x0, y0], [A[0], A[1]], [x0, y1]], 0.06, 'v'], [[[x1, y0], [A[2], A[3]], [x1, y1]], -0.14, 'v']]
                              : [[[[x0, y0], [A[0], A[1]], [x1, y0]], 0.2, 'h'], [[[x0, y1], [A[2], A[3]], [x1, y1]], -0.24, 'h']]);
  F.forEach(function (q) {
    g.save(); nfPath(g, q[0], true); g.fillStyle = nfMix(base, q[1]); g.fill(); g.clip();
    g.strokeStyle = tiled ? 'rgba(0,0,0,.22)' : 'rgba(0,0,0,.1)'; g.lineWidth = tiled ? 1.4 : 1; g.beginPath();
    if (q[2] === 'h') for (var y = y0 + step / 2; y < y1; y += step) { g.moveTo(x0, y); g.lineTo(x1, y); } else for (var x = x0 + step / 2; x < x1; x += step) { g.moveTo(x, y0); g.lineTo(x, y1); }
    g.stroke();
    if (tiled) { g.strokeStyle = 'rgba(255,255,255,.07)'; g.beginPath(); if (q[2] === 'h') for (var y2 = y0 + step / 2 + 2; y2 < y1; y2 += step) { g.moveTo(x0, y2); g.lineTo(x1, y2); } else for (var x2 = x0 + step / 2 + 2; x2 < x1; x2 += step) { g.moveTo(x2, y0); g.lineTo(x2, y1); } g.stroke();
      // the rows of round tiles: faint joints across the courses
      g.strokeStyle = 'rgba(0,0,0,.08)'; g.beginPath(); if (q[2] === 'h') for (var xx = x0 + 5; xx < x1; xx += 10) { g.moveTo(xx, y0); g.lineTo(xx, y1); } else for (var yy = y0 + 5; yy < y1; yy += 10) { g.moveTo(x0, yy); g.lineTo(x1, yy); } g.stroke(); }
    g.restore();
  });
  // solar panels on some modern roofs, on the sunny (lower) slope
  if (roof === 'modern' && ((B.rv || i) % 4 === 1) && w > 90 && h > 70) {
    var pw = lx ? Math.min(w * 0.5, 120) : (w / 2 - 14), ph = lx ? (h / 2 - 14) : Math.min(h * 0.5, 120), px = lx ? cx - pw / 2 : cx + 6, py = lx ? cy + 6 : cy - ph / 2;
    nfRect(g, px, py, px + pw, py + ph, '#24324a', '#8a94a4', 1); g.strokeStyle = 'rgba(140,160,190,.45)'; g.lineWidth = 0.8; g.beginPath(); for (var sx = px + 14; sx < px + pw; sx += 14) { g.moveTo(sx, py); g.lineTo(sx, py + ph); } for (var sy = py + 10; sy < py + ph; sy += 10) { g.moveTo(px, sy); g.lineTo(px + pw, sy); } g.stroke();
  }
  // ridges: the main ridge cap, then the hips
  g.lineCap = 'round';
  nfLine(g, A[0], A[1], A[2], A[3], '#15181e', tiled ? 5 : 3); nfLine(g, A[0], A[1] - 1, A[2], A[3] - 1, nfMix(base, 0.35), 1.4);
  if (!gable) [[x0, y0, A[0], A[1]], [x0, y1, A[0], A[1]], [x1, y0, A[2], A[3]], [x1, y1, A[2], A[3]]].forEach(function (q) { nfLine(g, q[0], q[1], q[2], q[3], '#15181e', tiled ? 3 : 2); nfLine(g, q[0] - 0.8, q[1] - 0.8, q[2] - 0.8, q[3] - 0.8, nfMix(base, 0.25), 0.8); });
  if (tiled && roof === 'kawara') [[A[0], A[1]], [A[2], A[3]]].forEach(function (p) { nfCirc(g, p[0], p[1], 4.5, '#15181e'); nfCirc(g, p[0] - 1, p[1] - 1, 2, nfMix(base, 0.3)); });
  g.strokeStyle = '#14171c'; g.lineWidth = 1.4; g.strokeRect(x0, y0, w, h);
  nfLine(g, x0 + 1, y0 + 1, x1 - 1, y0 + 1, 'rgba(255,255,255,.18)', 1.2); nfLine(g, x0 + 1, y0 + 1, x0 + 1, y1 - 1, 'rgba(255,255,255,.12)', 1.2);
  if (B.balc) nfBalcony(g, B);
};
// cars: a shadow, a rounded body, windscreen and rear window, a lighter roof, mirrors
var nfProp0 = nfProp;
nfProp = function (g, p) {
  if (p.kind !== 'car') return nfProp0(g, p);
  var C = ['#c8ccd2', '#2a2e36', '#8a2a2a', '#3a5a8a', '#e8e4dc'][p.col || 0], v = p.along === 'y', x0 = p.x0, y0 = p.y0, x1 = p.x1, y1 = p.y1, w = x1 - x0, h = y1 - y0;
  g.save(); g.translate((x0 + x1) / 2, (y0 + y1) / 2); if (v) g.rotate(Math.PI / 2); var L = v ? h : w, W2 = v ? w : h;
  var rr = function (x, y, a, b, rad, fill) { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + a, y, x + a, y + b, rad); g.arcTo(x + a, y + b, x, y + b, rad); g.arcTo(x, y + b, x, y, rad); g.arcTo(x, y, x + a, y, rad); g.closePath(); g.fillStyle = fill; g.fill(); };
  rr(-L / 2 + 3, -W2 / 2 + 4, L, W2, 6, 'rgba(0,0,0,.3)');
  rr(-L / 2, -W2 / 2, L, W2, 6, C); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.stroke();
  rr(-L * 0.18, -W2 / 2 + 3, L * 0.36, W2 - 6, 3, nfMix(C.length === 7 ? C : '#888888', 0.18));
  g.fillStyle = '#2c3846'; g.fillRect(L * 0.18, -W2 / 2 + 3, L * 0.12, W2 - 6); g.fillRect(-L * 0.3, -W2 / 2 + 4, L * 0.1, W2 - 8);
  g.fillStyle = 'rgba(200,220,240,.35)'; g.fillRect(L * 0.19, -W2 / 2 + 4, L * 0.04, W2 * 0.4);
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(L * 0.12, -W2 / 2 - 2, 3, 2); g.fillRect(L * 0.12, W2 / 2, 3, 2);
  g.fillStyle = '#f0e8c0'; g.fillRect(L / 2 - 2, -W2 / 2 + 2, 2, 4); g.fillRect(L / 2 - 2, W2 / 2 - 6, 2, 4);
  g.fillStyle = '#a02020'; g.fillRect(-L / 2, -W2 / 2 + 2, 2, 4); g.fillRect(-L / 2, W2 / 2 - 6, 2, 4);
  g.restore();
};
// flat roofs (offices, towers, flats, schools, the station): a parapet with a lit inner edge, drains and seams
var nfBuildingF = nfBuilding;
nfBuilding = function (g, B, i) {
  nfBuildingF(g, B, i);
  var roof = B.roof; if (B.round || !{ office: 1, tower: 1, apt: 1, school: 1, station: 1, flat: 1 }[roof]) return;
  var r = B.r, x0 = r[0], y0 = r[1], x1 = r[2], y1 = r[3], w = x1 - x0, h = y1 - y0, p = roof === 'flat' ? 8 : 6;
  nfLine(g, x0 + p, y0 + p, x1 - p, y0 + p, 'rgba(0,0,0,.35)', 2); nfLine(g, x0 + p, y0 + p, x0 + p, y1 - p, 'rgba(0,0,0,.3)', 2);
  nfLine(g, x0 + p, y1 - p, x1 - p, y1 - p, 'rgba(255,255,255,.16)', 1.5); nfLine(g, x1 - p, y0 + p, x1 - p, y1 - p, 'rgba(255,255,255,.12)', 1.5);
  g.strokeStyle = 'rgba(0,0,0,.07)'; g.lineWidth = 1; g.beginPath(); if (w >= h) for (var x = x0 + 40; x < x1 - 10; x += 40) { g.moveTo(x, y0 + p); g.lineTo(x, y1 - p); } else for (var y = y0 + 40; y < y1 - 10; y += 40) { g.moveTo(x0 + p, y); g.lineTo(x1 - p, y); } g.stroke();
  [[x0 + p + 8, y0 + p + 8], [x1 - p - 8, y1 - p - 8]].forEach(function (q) { nfCirc(g, q[0], q[1], 3, '#3a3c40'); });
};
// the river and the lake: slow ripples and a sheen along the current
var nfItemsW0 = nfItems;
nfItems = function (D) {
  var it = nfItemsW0(D);
  if (D.river && D.river.line) { var L = D.river.line, w = D.river.w;
    it.push({ L: 3.5, bb: nfBB(L, w), f: function (g) { [-0.32, -0.12, 0.08, 0.27].forEach(function (k, n) { nfStroke(g, nfOff(L, k * w), 'rgba(200,226,240,.09)', 3, 'butt', [40 + n * 13, 110 + n * 29]); nfStroke(g, nfOff(L, k * w + 14), 'rgba(10,30,50,.12)', 3, 'butt', [70 + n * 9, 150 + n * 17]); }); nfStroke(g, nfOff(L, -0.2 * w), 'rgba(170,210,235,.06)', w * 0.25, 'butt'); } });
  }
  it.sort(function (a, b) { return a.L - b.L; });
  return it;
};
