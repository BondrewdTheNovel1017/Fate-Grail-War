/* ---- things that break, and the docks (2.0 update 26): street lamps (lit at night, their pools of light in the darkness),
   vending machines and crates drawn whole, struck or broken; the debris when they go; a cargo ship moored at the quay and
   small boats tied up along the river ---- */
function nightLamps() { var out = []; (MAP.brk || []).forEach(function (o, i) { if (o.kind === 'lamp' && !(G.brkGone && G.brkGone[i])) out.push([o.x, o.y]); }); return out; }
function brkDraw(g, o, i) {
  var gone = G.brkGone && G.brkGone[i], hurt = G.brkHp && G.brkHp[i] !== undefined, x = o.x, y = o.y;
  if (o.kind === 'lamp') {
    if (gone) { g.fillStyle = '#3a3c40'; g.beginPath(); g.arc(x, y, 5, 0, 6.283); g.fill(); g.strokeStyle = '#55585e'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y + 14); g.stroke(); g.fillStyle = 'rgba(220,235,245,.6)'; for (var k = 0; k < 6; k++) g.fillRect(x + 20 + (k * 7) % 17, y + 6 + (k * 5) % 13, 2, 2); return; }
    var night = clockOn() && darkness() > 0.2;
    if (night) { var lg = g.createRadialGradient(x, y, 2, x, y, 130); lg.addColorStop(0, 'rgba(255,214,140,.28)'); lg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = lg; g.fillRect(x - 130, y - 130, 260, 260); }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + 3, y + 4, 7, 0, 6.283); g.fill();
    g.fillStyle = '#4a4d54'; g.beginPath(); g.arc(x, y, 6.5, 0, 6.283); g.fill(); g.strokeStyle = '#2a2c30'; g.lineWidth = 1; g.stroke();
    g.fillStyle = night ? '#fff2c0' : '#d8dce0'; g.beginPath(); g.arc(x, y, 3.2, 0, 6.283); g.fill();
    if (hurt) { g.strokeStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.moveTo(x - 5, y - 3); g.lineTo(x + 4, y + 4); g.stroke(); }
    return;
  }
  if (o.kind === 'vend') {
    g.save(); g.translate(x, y);
    if (gone) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-15, -9, 32, 22); g.fillStyle = '#7a2a2a'; g.fillRect(-17, -11, 30, 20); g.fillStyle = '#2a2c30'; g.fillRect(-12, -7, 18, 10); var cc = ['#d84a3a', '#3a8ad8', '#e8c040', '#5ab05a']; for (var c = 0; c < 8; c++) { g.fillStyle = cc[c % 4]; g.fillRect(-26 + (c * 13) % 52, 12 + (c * 7) % 14, 5, 3); } g.restore(); return; }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-14, -9, 34, 24);
    g.fillStyle = '#e8e6e0'; g.fillRect(-17, -12, 34, 24); g.strokeStyle = '#2a2c30'; g.lineWidth = 1; g.strokeRect(-17, -12, 34, 24);
    g.fillStyle = '#c83a32'; g.fillRect(-17, -12, 34, 6);
    var lit = clockOn() && darkness() > 0.2; g.fillStyle = lit ? '#bfe4ff' : '#8ab0c8'; g.fillRect(-14, -4, 28, 9);
    for (var d = 0; d < 6; d++) { g.fillStyle = ['#d84a3a', '#3a8ad8', '#e8c040'][d % 3]; g.fillRect(-12 + d * 4.4, -2, 3, 5); }
    if (lit) { var vg = g.createRadialGradient(0, 14, 2, 0, 14, 60); vg.addColorStop(0, 'rgba(190,228,255,.25)'); vg.addColorStop(1, 'rgba(190,228,255,0)'); g.fillStyle = vg; g.fillRect(-60, -46, 120, 120); }
    if (hurt) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.moveTo(-10, -4); g.lineTo(-2, 3); g.lineTo(6, -2); g.stroke(); }
    g.restore(); return;
  }
  if (o.kind === 'crate') {
    g.save(); g.translate(x, y); g.rotate(((i * 37) % 30 - 15) * 0.01);
    if (gone) { g.strokeStyle = '#8a6a44'; g.lineWidth = 4; for (var s = 0; s < 6; s++) { var a = s * 1.1; g.beginPath(); g.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); g.lineTo(Math.cos(a) * (16 + s % 3 * 5), Math.sin(a) * (16 + s % 3 * 5)); g.stroke(); } g.restore(); return; }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-13, -12, 30, 30);
    g.fillStyle = '#a8804e'; g.fillRect(-16, -16, 32, 32); g.strokeStyle = '#5a4026'; g.lineWidth = 1.5; g.strokeRect(-16, -16, 32, 32);
    g.strokeStyle = 'rgba(70,48,26,.6)'; g.lineWidth = 1; for (var pl = -8; pl <= 8; pl += 8) { g.beginPath(); g.moveTo(-16, pl); g.lineTo(16, pl); g.stroke(); }
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-14, -14); g.lineTo(14, 14); g.moveTo(14, -14); g.lineTo(-14, 14); g.stroke();
    if (hurt) { g.strokeStyle = 'rgba(30,20,10,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -16); g.lineTo(0, -4); g.stroke(); }
    g.restore();
  }
}
var drawGroundFxB0 = drawGroundFx;
drawGroundFx = function (g) {
  drawGroundFxB0.apply(this, arguments);
  if (!G || !MAP.brk || G.mode !== 'war') return; brkSync();
  var vz = VIEW.zoom || 1, hx = VW / 2 / vz + 150, hy = VH / 2 / vz + 150;
  MAP.brk.forEach(function (o, i) { if (Math.abs(o.x - VIEW.cx) < hx && Math.abs(o.y - VIEW.cy) < hy) brkDraw(g, o, i); });
};
var fxBrk0 = FX.fx;
FX.fx = function (name, x, y, d) {
  if (name !== 'brk' && name !== 'brkHit') return fxBrk0.apply(this, arguments);
  var k = d && d.kind, col = k === 'lamp' ? '#dde8f0' : k === 'vend' ? '#e05040' : '#b08a56';
  if (name === 'brkHit') { FX.spark(x, y, col, 4); return; }
  FX.spark(x, y, col, 16); FX.spark(x, y, '#ffffff', 6); if (FX.shake) FX.shake(k === 'crate' ? 3 : 5);
  FX.snd(k === 'lamp' ? 'rhoCrack' : 'boom', { x: x, y: y, idx: -1 });
};
/* the docks: a cargo ship moored along the quay, and small boats tied up on the river (cached map items) */
function nfShip(g, cx, cy, ux, uy, L, B) {
  var nx = -uy, ny = ux, P = function (s, o) { return [cx + ux * s + nx * o, cy + uy * s + ny * o]; };
  var hull = [P(-L / 2, -B / 2), P(L / 2 - B, -B / 2), P(L / 2, 0), P(L / 2 - B, B / 2), P(-L / 2, B / 2)];
  nfPath(g, hull.map(function (p) { return [p[0] + 14, p[1] + 18]; }), true); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
  nfPath(g, hull, true); g.fillStyle = '#7a2a26'; g.fill(); g.strokeStyle = '#2a1210'; g.lineWidth = 2; g.stroke();
  var deck = [P(-L / 2 + 10, -B / 2 + 10), P(L / 2 - B, -B / 2 + 10), P(L / 2 - 16, 0), P(L / 2 - B, B / 2 - 10), P(-L / 2 + 10, B / 2 - 10)];
  nfPath(g, deck, true); g.fillStyle = '#5a6268'; g.fill();
  // containers in rows, three wide
  var CC = ['#a84030', '#3a6a9a', '#c89030', '#4a7a4a', '#7a7e84', '#d8d4c8'];
  for (var s = -L / 2 + 190, n = 0; s < L / 2 - B - 40; s += 66) for (var r = -1; r <= 1; r++, n++) { var q = P(s, r * (B / 3 - 6)); g.save(); g.translate(q[0], q[1]); g.rotate(Math.atan2(uy, ux)); g.fillStyle = CC[(n * 7 + r) % CC.length]; g.fillRect(-30, -B / 6 + 6, 60, B / 3 - 14); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.strokeRect(-30, -B / 6 + 6, 60, B / 3 - 14); g.restore(); }
  // the bridge at the stern, its funnel
  var br = P(-L / 2 + 90, 0); g.save(); g.translate(br[0], br[1]); g.rotate(Math.atan2(uy, ux)); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-48, -B / 2 + 18, 110, B - 24); g.fillStyle = '#ecebe6'; g.fillRect(-55, -B / 2 + 12, 110, B - 24); g.strokeStyle = '#3a3c40'; g.strokeRect(-55, -B / 2 + 12, 110, B - 24);
  g.fillStyle = '#2a3846'; for (var w = -46; w < 50; w += 14) g.fillRect(w, -B / 2 + 16, 8, 6); g.fillStyle = '#c84030'; g.fillRect(-40, -14, 26, 28); g.fillStyle = '#1a1a1a'; g.fillRect(-36, -10, 18, 20); g.restore();
  // mooring lines to the quay
  g.strokeStyle = '#d8ccaa'; g.lineWidth = 2; [-L / 2 + 40, L / 2 - 80].forEach(function (s) { var a = P(s, B / 2), b = P(s - 30, B / 2 + 110); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
}
function nfBoat(g, x, y, a, col) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(4, 6, 46, 15, 0, 0, 6.283); g.fill();
  g.beginPath(); g.moveTo(-44, -13); g.lineTo(30, -13); g.quadraticCurveTo(50, 0, 30, 13); g.lineTo(-44, 13); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = '#1e2226'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = '#e8e4da'; g.fillRect(-30, -8, 34, 16); g.fillStyle = '#5a4a3a'; g.fillRect(-40, -10, 8, 20); g.restore();
}
var nfItemsS0 = nfItems;
nfItems = function (D) {
  var it = nfItemsS0(D), q = D.ground && D.ground.coast && D.ground.coast.filter(function (c) { return c.kind === 'quay'; })[0];
  if (q && q.pts.length > 40) {
    var k = Math.floor(q.pts.length * 0.3), a = q.pts[k], b = q.pts[k + 20], ux = b[0] - a[0], uy = b[1] - a[1], l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
    var cx = a[0] - a[2] * 190, cy = a[1] - a[3] * 190, L = 1100, Bm = 190;
    it.push({ L: 2.6, bb: [cx - L, cy - L, cx + L, cy + L], f: function (g) { nfShip(g, cx, cy, ux, uy, L, Bm); } });
  }
  if (D.river && D.river.line) { var RL = D.river.line, w = D.river.w;
    [0.22, 0.47, 0.71].forEach(function (t, n) { var i = Math.floor(RL.length * t), p = RL[i], p2 = RL[Math.min(RL.length - 1, i + 1)], ang = Math.atan2(p2[1] - p[1], p2[0] - p[0]), side = n % 2 ? 1 : -1, ox = -Math.sin(ang) * (w / 2 - 34) * side, oy = Math.cos(ang) * (w / 2 - 34) * side;
      it.push({ L: 3.6, bb: [p[0] + ox - 60, p[1] + oy - 60, p[0] + ox + 60, p[1] + oy + 60], f: function (g) { nfBoat(g, p[0] + ox, p[1] + oy, ang, ['#2f5a7a', '#e8e4dc', '#8a3a2a'][n]); } }); });
  }
  it.sort(function (a2, b2) { return a2.L - b2.L; });
  return it;
};
/* small street life (cached): a post box where each house path meets the street, bicycles by some front doors, and blue
   street-name signs at junctions with crossings */
var nfItemsP0 = nfItems;
nfItems = function (D) {
  var it = nfItemsP0(D), roads = D.roads.filter(function (r) { return !r.hidden; });
  var rd = function (x, y) { var b = 1e9; roads.forEach(function (q) { if (Math.abs(x - (q.bb ? 0 : 0)) >= 0) { var d = plLineD(x, y, q.line) - q.hw; if (d < b) b = d; } }); return b; };
  (D.paths || []).forEach(function (P, i) {
    var r = P.r, w = r[2] - r[0], h = r[3] - r[1], vert = h >= w, a = vert ? [(r[0] + r[2]) / 2, r[1]] : [r[0], (r[1] + r[3]) / 2], b = vert ? [(r[0] + r[2]) / 2, r[3]] : [r[2], (r[1] + r[3]) / 2];
    var da = rd(a[0], a[1]), db = rd(b[0], b[1]); if (Math.min(da, db) > 60) return; var st = da < db ? a : b, hs = da < db ? b : a, sx = vert ? 1 : 0, sy = vert ? 0 : 1, side = i % 2 ? 1 : -1;
    var mx = st[0] + sx * side * ((vert ? w : h) / 2 + 12), my = st[1] + sy * side * ((vert ? w : h) / 2 + 12);
    it.push({ L: 14.2, bb: [mx - 12, my - 12, mx + 12, my + 12], f: function (g) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(mx - 4, my - 3, 11, 9); g.fillStyle = i % 3 ? '#c8322a' : '#3a3c42'; g.fillRect(mx - 6, my - 5, 11, 9); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(mx - 5, my - 4, 9, 2); } });
    if (i % 3 === 0) { var bx = hs[0] - sx * side * ((vert ? w : h) / 2 + 22), by = hs[1] - sy * side * ((vert ? w : h) / 2 + 22) + (vert ? (st[1] > hs[1] ? 20 : -20) : 0), ang = vert ? 1.57 : 0, col = ['#2a6ab0', '#c03a30', '#e8e4dc', '#2a8a5a'][i % 4];
      it.push({ L: 14.2, bb: [bx - 24, by - 24, bx + 24, by + 24], f: function (g) { g.save(); g.translate(bx, by); g.rotate(ang); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, 3); g.lineTo(16, 3); g.stroke(); g.strokeStyle = '#1e2024'; g.lineWidth = 2.5; g.beginPath(); g.arc(-11, 0, 6, 0, 6.283); g.arc(11, 0, 6, 0, 6.283); g.stroke(); g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-11, 0); g.lineTo(-2, -1); g.lineTo(11, 0); g.moveTo(-2, -1); g.lineTo(5, -6); g.stroke(); g.fillStyle = '#2a2a2a'; g.fillRect(3, -8, 6, 2); g.restore(); } }); }
  });
  var seen = [];
  (D.ground.xwalks || []).forEach(function (z, i) {
    if (seen.some(function (s) { return Math.abs(s[0] - z.x) < 350 && Math.abs(s[1] - z.y) < 350; })) return; seen.push([z.x, z.y]);
    var nx = -z.ty, ny = z.tx, sx = z.x + nx * (z.w / 2 + 34) + z.tx * (z.d / 2 + 26), sy = z.y + ny * (z.w / 2 + 34) + z.ty * (z.d / 2 + 26);
    if (rd(sx, sy) < 8) return;
    it.push({ L: 14.3, bb: [sx - 40, sy - 40, sx + 40, sy + 40], f: function (g) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(sx + 3, sy + 4, 4, 0, 6.283); g.fill(); g.fillStyle = '#6a6e74'; g.beginPath(); g.arc(sx, sy, 3.5, 0, 6.283); g.fill(); g.fillStyle = '#1f4f9a'; g.fillRect(sx - 18, sy - 18, 36, 11); g.strokeStyle = '#e8eef8'; g.lineWidth = 1; g.strokeRect(sx - 17, sy - 17, 34, 9); g.fillStyle = '#e8eef8'; g.fillRect(sx - 12, sy - 14, 24, 1.5); } });
  });
  it.sort(function (a2, b2) { return a2.L - b2.L; });
  return it;
};
