/* ---- finisher looks, batch 1 (2.0 update 15): King Arthur, EMIYA, Heracles, Kiritsugu, Kirei.
   Each finisher has a wind-up you can read (drawn every frame from the fighter's state) and a strike drawn once from
   FX.fx('strfire'). The other strings keep the shared looks until batches 2-6. ---- */
function finWind(f, id) { return f.def.id === id && f.st === 'wind' && f.act && f.act.str === 'f' ? clamp(f.t / (f.windTotal || f.curWind || 0.5), 0, 1) : -1; }
var finFfx0 = drawFighterFx;
drawFighterFx = function (g, f) {
  finFfx0(g, f);
  if (f.st === 'dead' || (G.mode === 'war' && typeof visL === 'function' && !visL(f))) return;
  var t = G.time, c = Math.cos(f.face), s = Math.sin(f.face), p;
  // King Arthur: the wind around the hidden blade spirals in and tightens before it bursts
  if ((p = finWind(f, 'caerwyn')) >= 0) {
    g.save(); g.lineCap = 'round';
    for (var i = 0; i < 5; i++) { var a0 = t * (6 + 6 * p) + i * 1.257, r = 70 - 40 * p; g.beginPath(); g.arc(f.x, f.y, r, a0, a0 + 1.1); g.strokeStyle = 'rgba(236,244,252,' + (0.25 + 0.5 * p) + ')'; g.lineWidth = 2 + 2 * p; g.stroke(); }
    if (p > 0.6) { var tip = locOf(f, 70, 9); g.globalAlpha = (p - 0.6) / 0.4; g.strokeStyle = '#ffd36b'; g.lineWidth = 3; g.beginPath(); g.moveTo(f.x + c * 20, f.y + s * 20); g.lineTo(tip.x, tip.y); g.stroke(); }
    g.restore();
  }
  // EMIYA: two thrown falchions arc out to either side, traced in cyan, ready to swing back in
  if ((p = finWind(f, 'emiya')) >= 0) {
    g.save();
    [-1, 1].forEach(function (sd) {
      var ang = f.face + sd * (0.4 + 1.6 * p), rr = 40 + 70 * p, x = f.x + Math.cos(ang) * rr, y = f.y + Math.sin(ang) * rr;
      g.save(); g.translate(x, y); g.rotate(ang + sd * t * 14); g.fillStyle = sd < 0 ? '#1d1f26' : '#eef0f2'; g.strokeStyle = '#7fe8ff'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(-12, -3); g.quadraticCurveTo(4, -7, 16, 0); g.quadraticCurveTo(4, 3, -12, 3); g.closePath(); g.fill(); g.stroke(); g.restore();
      g.strokeStyle = 'rgba(127,232,255,' + (0.35 * p) + ')'; g.lineWidth = 1.2; g.setLineDash([4, 5]); g.beginPath(); g.arc(f.x, f.y, rr, f.face, ang, sd < 0); g.stroke(); g.setLineDash([]);
    });
    g.restore();
  }
  // Heracles: cracks race out across the ground under him as he raises the slab
  if ((p = finWind(f, 'heracles')) >= 0) {
    g.save(); var R = (f.act.r || 190) * p;
    g.strokeStyle = 'rgba(40,28,20,' + (0.5 + 0.3 * p) + ')'; g.lineWidth = 2.4;
    for (var k = 0; k < 9; k++) { var ca = k * 0.698 + 0.3, x0 = f.x, y0 = f.y; g.beginPath(); g.moveTo(x0, y0); for (var j = 1; j <= 4; j++) { var rr2 = R * j / 4, jit = (drng(k * 7 + j) - 0.5) * 0.5; g.lineTo(f.x + Math.cos(ca + jit) * rr2, f.y + Math.sin(ca + jit) * rr2); } g.stroke(); }
    g.beginPath(); g.arc(f.x, f.y, f.act.r || 190, 0, 6.283); g.strokeStyle = 'rgba(226,81,92,' + (0.2 + 0.4 * p) + ')'; g.lineWidth = 3; g.setLineDash([12, 10]); g.stroke(); g.setLineDash([]);
    g.restore();
  }
  // Kiritsugu: the kick, a boot swinging at the foe before he pushes off it
  if ((p = finWind(f, 'kiritsugu')) >= 0 && p < 0.45) {
    var kq = p / 0.45, kx = f.x + c * (14 + 30 * Math.sin(kq * 3.14)), ky = f.y + s * (14 + 30 * Math.sin(kq * 3.14)) + -s * 0 + c * 6;
    g.save(); g.fillStyle = '#22252b'; g.strokeStyle = '#0b121a'; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, 8, 5, f.face, 0, 6.283); g.fill(); g.stroke(); g.restore();
  }
  // Kirei: Black Keys fan out between his fingers, three in each hand
  if ((p = finWind(f, 'kirei')) >= 0) {
    g.save(); g.lineCap = 'round';
    [-1, 1].forEach(function (sd) { var h = locOf(f, 24, 8 * sd); for (var b = 0; b < 3; b++) { var ang = f.face + sd * (0.25 + b * 0.22) * p; g.strokeStyle = '#0b121a'; g.lineWidth = 4; g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(h.x + Math.cos(ang) * 30 * p, h.y + Math.sin(ang) * 30 * p); g.stroke(); g.strokeStyle = '#e6ecf2'; g.lineWidth = 2; g.stroke(); } });
    g.restore();
  }
};
var finFx0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name !== 'strfire' || !f || !f.act || f.act.str !== 'f') return finFx0.apply(this, arguments);
  if (!FX.near(x, y)) return;
  var id = f.def.id, c = Math.cos(f.face), s = Math.sin(f.face);
  if (id === 'caerwyn') { flashFx('#fff2c4', 0.18, 0.15); for (var i = 0; i < 9; i++) { var a = f.face + (i - 4) * 0.09; puffs.push({ x: x + c * 30, y: y + s * 30, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, r: 12, t: 0, life: 0.42, rgb: '236,244,252', a: 0.42 }); } slashFx(x + c * 60, y + s * 60, f.face + 1.5708, 120, 0, '255,211,107', 0.35, 8); }
  else if (id === 'emiya') { [-1, 0, 1].forEach(function (k, i) { var o = f.face + k * 1.2; setTimeout(function () { if (G) slashFx(f.x + Math.cos(f.face) * 50, f.y + Math.sin(f.face) * 50, o + 1.5708, 150, 18 * (k || 1), k < 0 ? '60,64,80' : '230,236,244', 0.3, 9); }, i * 90); }); traceLines(f, 14); }
  else if (id === 'heracles') { decal('crater', x, y, { r: 70, life: 8 }); rocks(x, y, 14, 260, '#6f6a66', 7); dustRing(x, y, 200, '150,140,120', 0.6); ringFx(x, y, 30, f.act.r || 190, '#e2515c', 0.45, 8); FX.shake(9); }
  else if (id === 'kiritsugu') { puffs.push({ x: x + c * 40, y: y + s * 40, vx: c * 60, vy: s * 60, r: 14, t: 0, life: 0.4, rgb: '160,150,130', a: 0.4 }); for (var j = 0; j < 6; j++) parts.push({ x: x - s * 10, y: y + c * 10, vx: -s * (80 + Math.random() * 60) - c * 30, vy: c * (80 + Math.random() * 60) - s * 30, t: 0, life: 0.5, col: '#d9b45a' }); }
  else if (id === 'kirei') { for (var m = 0; m < 5; m++) { var aa = f.face + (m - 2) * 0.16; parts.push({ x: x + Math.cos(aa) * 26, y: y + Math.sin(aa) * 26, vx: Math.cos(aa) * 200, vy: Math.sin(aa) * 200, t: 0, life: 0.18, col: '#e6ecf2' }); } }
};
