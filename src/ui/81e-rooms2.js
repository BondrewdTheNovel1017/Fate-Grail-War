/* ---- drawing the second-pass interiors (2.0 update 22, rooms built by src/engine/12b-interiors.js) ----
   Rooms with `v2` are drawn here whole: their floor, then their parts (walkable decoration) in order, then the same soft
   vignette as the other rooms. Their furniture and walls are blocks drawn by the wrapped drawCityBlock (R2B below) and
   their posts by the wrapped drawObs. Everything is seen from above, lit from the top left. */
function r2Rect(g, x0, y0, x1, y1, fill, stroke, lw) { if (fill) { g.fillStyle = fill; g.fillRect(x0, y0, x1 - x0, y1 - y0); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.strokeRect(x0, y0, x1 - x0, y1 - y0); } }
function r2Lines(g, x0, y0, x1, y1, step, col, lw, vert) { if (!(step > 0)) return; g.strokeStyle = col; g.lineWidth = lw || 1; g.beginPath(); if (vert) for (var x = x0 + step; x < x1; x += step) { g.moveTo(x, y0); g.lineTo(x, y1); } else for (var y = y0 + step; y < y1; y += step) { g.moveTo(x0, y); g.lineTo(x1, y); } g.stroke(); }
function r2Hash(a, b) { var h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return h - Math.floor(h); }
// floors: base colour and pattern
function r2Floor(g, kind, x0, y0, x1, y1) {
  if (kind === 'wood' || kind === 'boards' || kind === 'dojo' || kind === 'parquet') {
    var c = { wood: ['#6a4c32', '#5e422a'], boards: ['#c9b494', '#b8a282'], dojo: ['#b88a56', '#a87a48'], parquet: ['#6e4a2c', '#5a3c22'] }[kind];
    r2Rect(g, x0, y0, x1, y1, c[0]);
    if (kind === 'parquet') { for (var px = x0; px < x1; px += 60) for (var py = y0; py < y1; py += 60) { var a = ((px - x0) / 60 + (py - y0) / 60) % 2; g.fillStyle = a ? c[1] : c[0]; g.fillRect(px, py, Math.min(60, x1 - px), Math.min(60, y1 - py)); r2Lines(g, px, py, Math.min(px + 60, x1), Math.min(py + 60, y1), 15, 'rgba(0,0,0,.18)', 1, !a); } return; }
    var bw = kind === 'dojo' ? 30 : 22; for (var by = y0; by < y1; by += bw) { var off = r2Hash(by, x0) * 300; g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, by); g.lineTo(x1, by); g.stroke(); for (var bx = x0 - off; bx < x1; bx += 300) if (bx > x0) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx, by + bw); g.stroke(); } }
    if (kind === 'dojo') { g.fillStyle = 'rgba(255,240,210,.08)'; g.fillRect(x0, y0, x1 - x0, (y1 - y0) * 0.5); }
    return;
  }
  if (kind === 'marble') { r2Rect(g, x0, y0, x1, y1, '#8e8a82'); return; }
  if (kind === 'earthen') { r2Rect(g, x0, y0, x1, y1, '#5a5046'); for (var k = 0; k < 60; k++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.arc(x0 + r2Hash(k, x0) * (x1 - x0), y0 + r2Hash(x0, k) * (y1 - y0), 6 + (k % 5) * 3, 0, 6.283); g.fill(); } return; }
  if (kind === 'stone') { r2Rect(g, x0, y0, x1, y1, '#5e5b55'); for (var sy = y0; sy < y1; sy += 70) { var so = ((sy - y0) / 70 % 2) * 60; g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, sy); g.lineTo(x1, sy); for (var sx = x0 + so; sx < x1; sx += 120) { g.moveTo(sx, sy); g.lineTo(sx, Math.min(sy + 70, y1)); } g.stroke(); } return; }
  r2Rect(g, x0, y0, x1, y1, '#4a4640');
}
function r2Tatami(g, x0, y0, x1, y1) {
  r2Rect(g, x0, y0, x1, y1, '#9a9a62');
  // mats of 180 x 90 laid in a running pattern, each with its dark cloth border and faint weave
  for (var my = y0, row = 0; my < y1; my += 90, row++) for (var mx = x0 - (row % 2) * 90; mx < x1; mx += 180) {
    var a = Math.max(mx, x0), b = Math.min(mx + 180, x1), c = Math.min(my + 90, y1); if (b - a < 4) continue;
    g.fillStyle = (row + Math.round(mx / 180)) % 2 ? '#a3a36a' : '#97975e'; g.fillRect(a, my, b - a, c - my);
    r2Lines(g, a, my, b, c, 5, 'rgba(70,70,30,.18)', 1, true);
    g.strokeStyle = '#2e3a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(a, my + 2); g.lineTo(b, my + 2); g.moveTo(a, c - 2); g.lineTo(b, c - 2); g.stroke();
    g.strokeStyle = 'rgba(40,40,20,.5)'; g.lineWidth = 1.5; g.strokeRect(a, my, b - a, c - my);
  }
}
function r2Part(g, p, t, rm) {
  var x0 = p.x0, y0 = p.y0, x1 = p.x1, y1 = p.y1, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = p.kind;
  if (k === 'tatami') return r2Tatami(g, x0, y0, x1, y1);
  if (k === 'boards' || k === 'parquet' || k === 'stone') { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); r2Floor(g, k, x0, y0, x1, y1); g.restore(); return; }
  if (k === 'genkan') { r2Rect(g, x0, y0, x1, y1, '#6e6a62'); for (var gy = y0; gy < y1; gy += 40) for (var gx = x0 + ((gy - y0) / 40 % 2) * 30; gx < x1; gx += 60) r2Rect(g, gx + 2, gy + 2, Math.min(gx + 58, x1), Math.min(gy + 38, y1), '#7a766c'); return; }
  if (k === 'step') { r2Rect(g, x0, y0, x1, y1, '#8a6a46', '#3a2a1a', 1.5); return; }
  if (k === 'tile') { r2Rect(g, x0, y0, x1, y1, '#b8c4c4'); r2Lines(g, x0, y0, x1, y1, 30, 'rgba(60,80,80,.35)', 1); r2Lines(g, x0, y0, x1, y1, 30, 'rgba(60,80,80,.35)', 1, true); return; }
  if (k === 'kitchen') { r2Rect(g, x0, y0, x1, y1, '#b0a690'); r2Lines(g, x0, y0, x1, y1, 40, 'rgba(0,0,0,.12)', 1); r2Lines(g, x0, y0, x1, y1, 40, 'rgba(0,0,0,.12)', 1, true); return; }
  if (k === 'engawa') { r2Rect(g, x0, y0, x1, y1, '#8a6a44'); r2Lines(g, x0, y0, x1, y1, 24, 'rgba(0,0,0,.25)', 1.5, true); r2Rect(g, x0, y1 - 8, x1, y1, '#c8d8e0'); for (var gx2 = x0; gx2 < x1; gx2 += 90) r2Rect(g, gx2, y1 - 10, gx2 + 4, y1, '#4a3a2a'); return; }
  if (k === 'zabuton') { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0 + 3, y0 + 4, w, h); r2Rect(g, x0, y0, x1, y1, '#7a2e3a', '#3a1418', 1.5); r2Rect(g, x0 + 8, y0 + 8, x1 - 8, y1 - 8, '#8e3a46'); return; }
  if (k === 'futon') { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x0 + 4, y0 + 5, w, h); r2Rect(g, x0, y0, x1, y1, '#e8e4da', '#8a8478', 1.5); var v = h > w; if (v) { r2Rect(g, x0 + 6, y0 + h * 0.28, x1 - 6, y1 - 6, '#6a86a8'); r2Rect(g, x0 + w * 0.2, y0 + 8, x1 - w * 0.2, y0 + h * 0.2, '#f4f0e8', '#a8a294', 1); } else { r2Rect(g, x0 + w * 0.28, y0 + 6, x1 - 6, y1 - 6, '#6a86a8'); r2Rect(g, x0 + 8, y0 + h * 0.2, x0 + w * 0.2, y1 - h * 0.2, '#f4f0e8', '#a8a294', 1); } return; }
  if (k === 'tokonoma') { r2Rect(g, x0, y0, x1, y1, '#5a4430', '#2a1e14', 2); r2Rect(g, cx - 10, y0 + 8, cx + 10, y0 + h * 0.6, '#e8e0cc', '#6a5a44', 1); g.fillStyle = '#4a6a3a'; g.beginPath(); g.arc(cx, y1 - 22, 10, 0, 6.283); g.fill(); return; }
  if (k === 'scroll') { r2Rect(g, x0 + w * 0.25, y0, x1 - w * 0.25, y1, '#efe6d0', '#6a5a44', 1.5); g.strokeStyle = '#2a2420'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, y0 + 20); g.lineTo(cx, y1 - 20); g.stroke(); return; }
  if (k === 'junk') { for (var j = 0; j < 9; j++) { var jx = x0 + r2Hash(j, x0) * w, jy = y0 + r2Hash(x0, j) * h; g.fillStyle = ['#6a5e50', '#8a7a62', '#4a4e54', '#7a5a3a'][j % 4]; g.save(); g.translate(jx, jy); g.rotate(j); g.fillRect(-12, -5, 24, 10); g.restore(); } return; }
  if (k === 'mat') { r2Rect(g, x0, y0, x1, y1, '#8a7a5a', '#4a3e2a', 2); r2Lines(g, x0, y0, x1, y1, 8, 'rgba(0,0,0,.15)', 1, true); return; }
  if (k === 'carpet') { r2Rect(g, x0, y0, x1, y1, '#5a1a1e'); g.strokeStyle = '#c9a43a'; g.lineWidth = 4; g.strokeRect(x0 + 10, y0 + 10, w - 20, h - 20); g.strokeStyle = 'rgba(201,164,58,.4)'; g.lineWidth = 2; g.strokeRect(x0 + 22, y0 + 22, w - 44, h - 44); return; }
  if (k === 'runner') { r2Rect(g, x0, y0, x1, y1, '#7a1e22'); g.fillStyle = '#c9a43a'; g.fillRect(x0 + 5, y0, 3, h); g.fillRect(x1 - 8, y0, 3, h); return; }
  if (k === 'checker') {
    // black and white marble laid as diamonds, a dark border round the hall
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); r2Rect(g, x0, y0, x1, y1, '#e6e0d4'); var D = 56;
    g.fillStyle = '#26242a'; for (var dy = y0 - D; dy < y1 + D; dy += D) for (var dx = x0 + (((dy - y0) / D) % 2 ? D / 2 : 0) - D; dx < x1 + D; dx += D) { g.beginPath(); g.moveTo(dx, dy - D / 2 * 0.55); g.lineTo(dx + D / 2 * 0.55, dy); g.lineTo(dx, dy + D / 2 * 0.55); g.lineTo(dx - D / 2 * 0.55, dy); g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1; for (var lx = x0; lx < x1; lx += D / 2) { g.beginPath(); g.moveTo(lx, y0); g.lineTo(lx + h, y1); g.stroke(); g.beginPath(); g.moveTo(lx, y0); g.lineTo(lx - h, y1); g.stroke(); }
    g.restore(); r2Rect(g, x0 + 6, y0 + 6, x1 - 6, y1 - 6, null, '#3a3434', 12); return;
  }
  if (k === 'gallery') { var sd = p.side ? -1 : 1, ex = p.side ? x0 : x1; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x0, y0, w, h); g.strokeStyle = '#c9a43a'; g.lineWidth = 4; g.beginPath(); g.moveTo(ex, y0 + 30); g.lineTo(ex, y1 - 30); g.stroke(); g.lineWidth = 1.5; for (var gy3 = y0 + 40; gy3 < y1 - 30; gy3 += 22) { g.beginPath(); g.moveTo(ex, gy3); g.lineTo(ex - sd * 10, gy3 + 8); g.stroke(); } return; }
  if (k === 'grandstair') {
    // marble steps climbing away from the hall, the red carpet up the middle, gilded balustrades on both sides
    var n = 14; for (var s = 0; s < n; s++) { var sy0 = y1 - (s + 1) * h / n, sh = h / n, l = 0.55 + 0.35 * s / n; g.fillStyle = 'rgb(' + Math.round(200 * l + 30) + ',' + Math.round(194 * l + 28) + ',' + Math.round(182 * l + 26) + ')'; g.fillRect(x0, sy0, w, sh); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0, sy0 + sh - 3, w, 3); }
    var cw = w * 0.42; r2Rect(g, cx - cw / 2, y0, cx + cw / 2, y1, '#8e2228'); for (var s2 = 0; s2 < n; s2++) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(cx - cw / 2, y1 - (s2 + 1) * h / n + h / n - 3, cw, 3); }
    g.fillStyle = '#c9a43a'; g.fillRect(cx - cw / 2 + 4, y0, 3, h); g.fillRect(cx + cw / 2 - 7, y0, 3, h);
    [x0, x1].forEach(function (bx) { r2Rect(g, bx - 10, y0, bx + 10, y1, '#6a5020', '#2a1e08', 1.5); g.fillStyle = '#e0c060'; for (var by = y0 + 10; by < y1; by += 26) g.fillRect(bx - 6, by, 12, 6); r2Rect(g, bx - 18, y1 - 34, bx + 18, y1, '#c9a43a', '#4a3a10', 2); });
    r2Rect(g, x0, y0, x1, y0 + 34, '#d8d2c6', '#6a645a', 2); return;
  }
  if (k === 'chandelier' || k === 'sconce') {
    var big = k === 'chandelier', R = Math.min(w, h) / 2, gl = g.createRadialGradient(cx, cy, 2, cx, cy, R * (big ? 2.4 : 3));
    gl.addColorStop(0, 'rgba(255,226,160,.35)'); gl.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * (big ? 2.4 : 3), 0, 6.283); g.fill();
    if (big) { g.strokeStyle = '#c9a43a'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R * 0.6, 0, 6.283); g.stroke(); for (var a2 = 0; a2 < 8; a2++) { var aa = a2 * 0.785; g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(cx + Math.cos(aa) * R * 0.6, cy + Math.sin(aa) * R * 0.6, 5, 0, 6.283); g.fill(); } g.fillStyle = '#f4e8c0'; g.beginPath(); g.arc(cx, cy, 10, 0, 6.283); g.fill(); }
    else { g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(cx, cy, 6, 0, 6.283); g.fill(); }
    return;
  }
  if (k === 'dais') { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0 + 4, y1 - 2, w, 8); r2Rect(g, x0, y0, x1, y1, '#8a2a30'); r2Rect(g, x0, y1 - 16, x1, y1, '#b8a282', '#5a4a36', 1.5); g.strokeStyle = 'rgba(201,164,58,.5)'; g.lineWidth = 2; g.strokeRect(x0 + 12, y0 + 12, w - 24, h - 34); return; }
  if (k === 'window') { var lit = 'rgba(120,150,210,.55)'; r2Rect(g, x0, y0, x1, y1, '#2a3a5a', '#e8e4dc', 2); g.fillStyle = lit; if (h > w) { g.fillRect(x0 + 3, y0 + 8, w - 6, h - 16); g.fillStyle = 'rgba(160,190,240,.12)'; g.fillRect(p.x0 < (rm.x0 + rm.x1) / 2 ? x1 : x0 - 90, y0 - 10, 90, h + 20); } else { g.fillRect(x0 + 8, y0 + 3, w - 16, h - 6); g.fillStyle = 'rgba(160,190,240,.12)'; g.fillRect(x0 - 10, y1, w + 20, 120); } return; }
  if (k === 'wcross') { r2Rect(g, x0, y0, x1, y1, '#c9a43a', '#6a5420', 2); g.fillStyle = '#7a1e22'; g.fillRect(cx - 4, y0 + 10, 8, h - 20); g.fillRect(x0 + 10, y0 + h * 0.35, w - 20, 8); return; }
  if (k === 'circle') { runeCircle(g, cx, cy, w / 2, rm.id === 'shed' || rm.id === 'emiya' ? '#7fc4ee' : '#e04a5a', t * 0.4, 0.75); return; }
  if (k === 'wood') { r2Rect(g, x0, y0, x1, y1, '#4f3826'); return; }
  if (k === 'stairs') { r2Rect(g, x0, y0, x1, y1, '#6e6a62'); r2Lines(g, x0, y0, x1, y1, 20, 'rgba(0,0,0,.35)', 3); return; }
}
var R2B = {
  shoji: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#2a2018'); r2Rect(g, x0 + 4, y0 + 4, x0 + w - 4, y0 + h - 4, '#ece6d4'); var hz = w > h; g.strokeStyle = '#6a5038'; g.lineWidth = 1.5; g.beginPath(); for (var k = 30; k < (hz ? w : h); k += 30) { if (hz) { g.moveTo(x0 + k, y0 + 4); g.lineTo(x0 + k, y0 + h - 4); } else { g.moveTo(x0 + 4, y0 + k); g.lineTo(x0 + w - 4, y0 + k); } } g.stroke(); },
  cwall: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#8a8680'); r2Rect(g, x0 + 3, y0 + 3, x0 + w - 3, y0 + h - 3, '#f0ece4'); },
  shoebox: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#7a5a3a', '#2a1a0e', 1.5); r2Lines(g, x0, y0, x0 + w, y0 + h, h / 4, 'rgba(0,0,0,.35)', 1); },
  bathtub: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#d8dcd8', '#5a6060', 2); r2Rect(g, x0 + 12, y0 + 12, x0 + w - 12, y0 + h - 12, '#7ab4c8'); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x0 + 16, y0 + 16, (w - 32) * 0.5, 8); },
  basin: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#e8ece8', '#5a6060', 1.5); g.fillStyle = '#9ab8c4'; g.beginPath(); g.ellipse(x0 + w / 2, y0 + h / 2, w * 0.3, h * 0.3, 0, 0, 6.283); g.fill(); },
  washer: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#e8e8e4', '#4a4a48', 2); g.strokeStyle = '#6a6a68'; g.lineWidth = 3; g.beginPath(); g.arc(x0 + w / 2, y0 + h / 2 + 4, w * 0.3, 0, 6.283); g.stroke(); },
  butsudan: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#2a1a12', '#c9a43a', 2); g.fillStyle = '#c9a43a'; g.fillRect(x0 + w / 2 - 6, y0 + 6, 12, h - 12); g.fillStyle = '#f4e0a0'; [x0 + 18, x0 + w - 18].forEach(function (cx) { g.beginPath(); g.arc(cx, y0 + h / 2, 4, 0, 6.283); g.fill(); }); },
  lowdesk: function (g, x0, y0, w, h) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 + 4, y0 + 5, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#6a4a2c', '#2a1a0e', 1.5); r2Rect(g, x0 + 10, y0 + 8, x0 + 34, y0 + 26, '#e8e2d2'); },
  chabudai: function (g, x0, y0, w, h) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 + 6, y0 + 8, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#7a5634', '#2a1a0e', 2); r2Rect(g, x0 + 6, y0 + 6, x0 + w - 6, y0 + h - 6, null, 'rgba(255,220,170,.25)', 2);
    // dinner for the household: rice bowls, a pot in the middle, tea
    var cx = x0 + w / 2, cy = y0 + h / 2; g.fillStyle = '#3a3a3a'; g.beginPath(); g.arc(cx, cy, 22, 0, 6.283); g.fill(); g.fillStyle = '#c8a070'; g.beginPath(); g.arc(cx, cy, 16, 0, 6.283); g.fill();
    [[-0.38, -0.3], [0.38, -0.3], [-0.38, 0.3], [0.38, 0.3], [0, -0.36], [0, 0.36]].forEach(function (q) { var bx = cx + q[0] * w, by = cy + q[1] * h; g.fillStyle = '#f0ece4'; g.beginPath(); g.arc(bx, by, 9, 0, 6.283); g.fill(); g.strokeStyle = '#3a4a6a'; g.lineWidth = 2; g.stroke(); }); },
  tv: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#4a3a2a', '#1a120a', 1.5); r2Rect(g, x0 + w * 0.3, y0 + 10, x0 + w * 0.7, y0 + h - 10, '#141418'); },
  counter: function (g, x0, y0, w, h, b) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 + 4, y0 + 5, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#d8d4cc', '#4a4844', 1.5); var v = h > w, L = v ? h : w;
    // a sink and a two-ring stove along the run
    var sp = function (f) { return v ? [x0 + w / 2, y0 + L * f] : [x0 + L * f, y0 + h / 2]; }, s1 = sp(0.3), s2 = sp(0.7);
    g.fillStyle = '#9aa4aa'; g.fillRect(s1[0] - 16, s1[1] - 14, 32, 28); g.strokeStyle = '#4a5054'; g.lineWidth = 1; g.strokeRect(s1[0] - 16, s1[1] - 14, 32, 28);
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 3; [-9, 9].forEach(function (o) { g.beginPath(); g.arc(s2[0] + (v ? 0 : o), s2[1] + (v ? o : 0), 7, 0, 6.283); g.stroke(); }); },
  fridge: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#eceae4', '#4a4844', 2); g.fillStyle = '#8a8a88'; g.fillRect(x0 + 6, y0 + h * 0.4, w - 12, 3); },
  kamidana: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#c8b490', '#5a4a30', 2); g.fillStyle = '#e8dcc0'; g.fillRect(x0 + w / 2 - 22, y0 + 4, 44, h - 8); g.strokeStyle = '#c8322a'; g.lineWidth = 2; g.strokeRect(x0 + w / 2 - 22, y0 + 4, 44, h - 8); g.strokeStyle = '#f0ece0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 8, y0 + h); g.lineTo(x0 + w - 8, y0 + h); g.stroke(); },
  swordrack: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#5a3e28', '#2a1a0e', 1.5); var v = h > w; g.lineWidth = 4; for (var k = 18; k < (v ? h : w) - 8; k += 26) { g.strokeStyle = k % 52 < 26 ? '#d8c08a' : '#8a6a40'; g.beginPath(); if (v) { g.moveTo(x0 + 4, y0 + k); g.lineTo(x0 + w - 4, y0 + k); } else { g.moveTo(x0 + k, y0 + 4); g.lineTo(x0 + k, y0 + h - 4); } g.stroke(); } },
  workbench: function (g, x0, y0, w, h) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 + 4, y0 + 5, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#7a5a36', '#2a1a0e', 1.5); g.fillStyle = '#8a8e94'; g.fillRect(x0 + 12, y0 + 20, 26, 8); g.fillRect(x0 + 50, y0 + 60, 8, 30); g.fillStyle = '#b8a070'; g.fillRect(x0 + 20, y0 + 100, 40, 12); },
  stove: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#4a4440', '#1a1614', 2); g.fillStyle = '#7a3a22'; g.beginPath(); g.arc(x0 + w / 2, y0 + h / 2, Math.min(w, h) * 0.3, 0, 6.283); g.fill(); },
  bust: function (g, x0, y0, w, h) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 + 5, y0 + 6, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#3a3638', '#141214', 2); g.fillStyle = '#d8d2c4'; g.beginPath(); g.arc(x0 + w / 2, y0 + h / 2, w * 0.3, 0, 6.283); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(x0 + w / 2 + 3, y0 + h / 2 + 3, w * 0.18, 0, 6.283); g.fill(); },
  console: function (g, x0, y0, w, h) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 + 5, y0 + 6, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#2a2020', '#c9a43a', 3); g.fillStyle = '#c9a43a'; g.fillRect(x0 + w / 2 - 6, y0 + h / 2 - 14, 12, 28); },
  fireplace: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#d8d2c6', '#6a645a', 2); r2Rect(g, x0 + 8, y0 + h * 0.25, x0 + w - 4, y0 + h * 0.75, '#1a1210'); var gl = g.createRadialGradient(x0 + w, y0 + h / 2, 2, x0 + w, y0 + h / 2, 90); gl.addColorStop(0, 'rgba(255,150,60,.4)'); gl.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gl; g.fillRect(x0 + w, y0 + h / 2 - 90, 90, 180); g.fillStyle = '#e8862a'; g.beginPath(); g.arc(x0 + w - 12, y0 + h / 2, 8, 0, 6.283); g.fill(); },
  drape: function (g, x0, y0, w, h) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0 + 4, y0 + 5, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#f4f0e8', '#8a8478', 1.5); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; for (var k = 8; k < w; k += 8) { g.beginPath(); g.moveTo(x0 + k, y0); g.lineTo(x0 + k, y0 + h); g.stroke(); } },
  chairb: function (g, x0, y0, w, h) { r2Rect(g, x0, y0, x0 + w, y0 + h, '#8a6a44', '#3a2a1a', 1.5); r2Rect(g, x0 + 6, y0 + 6, x0 + w - 6, y0 + h - 6, '#a03038'); },
  pulpit: function (g, x0, y0, w, h) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 + 5, y0 + 6, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#c8a878', '#5a4228', 2); r2Rect(g, x0 + 10, y0 + 10, x0 + w - 10, y0 + h - 10, null, '#8a6a44', 2); },
  organ: function (g, x0, y0, w, h) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 + 5, y0 + 6, w, h); r2Rect(g, x0, y0, x0 + w, y0 + h, '#3a2418', '#1a0e08', 2); r2Rect(g, x0 + 8, y0 + h - 18, x0 + w - 8, y0 + h - 6, '#f0ece4'); g.fillStyle = '#1a1a1a'; for (var k = x0 + 12; k < x0 + w - 10; k += 10) g.fillRect(k, y0 + h - 18, 4, 7); }
};
(function () {
  var dr = drawRoom; drawRoom = function (g, rm, t) {
    if (!rm.v2) return dr(g, rm, t);
    var w = rm.x1 - rm.x0, h = rm.y1 - rm.y0;
    r2Floor(g, rm.floor, rm.x0, rm.y0, rm.x1, rm.y1);
    rm.parts.forEach(function (p) { r2Part(g, p, t, rm); });
    var vg = g.createRadialGradient((rm.x0 + rm.x1) / 2, (rm.y0 + rm.y1) / 2, Math.min(w, h) * 0.25, (rm.x0 + rm.x1) / 2, (rm.y0 + rm.y1) / 2, Math.max(w, h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vg; g.fillRect(rm.x0, rm.y0, w, h);
  };
  var db = drawCityBlock; drawCityBlock = function (g, b, i) { var f = R2B[b.k]; if (f) return f(g, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, b); return db(g, b, i); };
  var dob = drawObs; drawObs = function (g, p) {
    if (p.k === 'wpost') { if (p.h) return; g.beginPath(); g.arc(p.x + 4, p.y + 6, p.r, 0, 6.283); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill(); g.fillStyle = p.k === 'wpost' ? '#9a6a3c' : '#6a6460'; g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); g.strokeStyle = '#3a2412'; g.lineWidth = 2; g.strokeRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); g.fillStyle = 'rgba(255,230,190,.25)'; g.fillRect(p.x - p.r, p.y - p.r, p.r * 0.7, p.r * 2); return; }
    return dob(g, p);
  };
})();
