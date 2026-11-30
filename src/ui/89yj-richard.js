/* ---- Richard the Lionheart, 2.0: looks and sounds (engine in 77-richard) ----
   Excalibur in gold whatever he holds: a wrenched-up lamp post (a long lance), a torn bough (a fan), or his own sword; each
   with a lion's roar. The retinue of Rounds of Lionheart rises black out of his shadow with a rim of gold: Pierre Basile with
   his crossbow at his left, the shieldbearer at his back, the standard-bearer with the red banner and gold lions at his right;
   when the time is up each weapon lights gold and four Excaliburs go together. Arrows from his shadow stop a blow from behind. */
var RJ = { gold: '255,206,90', pale: '255,240,190' };
function rjGlow(g, x0, y0, x1, y1, w, a) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.strokeStyle = 'rgba(' + RJ.gold + ',' + 0.35 * a + ')'; g.lineWidth = w * 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = 'rgba(' + RJ.pale + ',' + 0.9 * a + ')'; g.lineWidth = w; g.stroke(); g.restore();
}
// what he holds during the wind-up
function rjHeld(g, f, p) {
  var k = f.excalK || 'sword', c = Math.cos(f.face), s = Math.sin(f.face), h = locOf(f, 22, 12);
  if (k === 'lamp') {
    var L = 120, tx = h.x + c * L, ty = h.y + s * L;
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#3a4048'; g.lineWidth = 7; g.beginPath(); g.moveTo(h.x - c * 30, h.y - s * 30); g.lineTo(tx, ty); g.stroke();
    g.strokeStyle = '#6b7480'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#2b3036'; g.beginPath(); g.arc(tx, ty, 8, 0, 6.283); g.fill(); g.restore();
    rjGlow(g, h.x, h.y, tx, ty, 3 + 3 * p, 0.3 + 0.7 * p);
  } else if (k === 'branch') {
    var L2 = 90, bx = h.x + c * L2, by = h.y + s * L2;
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#4a3420'; g.lineWidth = 5; g.beginPath(); g.moveTo(h.x, h.y); g.quadraticCurveTo(h.x + c * 50 - s * 10, h.y + s * 50 + c * 10, bx, by); g.stroke();
    for (var i = 0; i < 6; i++) { var t = 0.35 + i * 0.12, lx = h.x + c * L2 * t + (i % 2 ? -s : s) * 12, ly = h.y + s * L2 * t + (i % 2 ? c : -c) * 12; g.fillStyle = i % 2 ? '#3f7a3a' : '#2f6a30'; g.beginPath(); g.ellipse(lx, ly, 9, 5, f.face + (i % 2 ? 0.6 : -0.6), 0, 6.283); g.fill(); }
    g.restore(); rjGlow(g, h.x, h.y, bx, by, 2 + 3 * p, 0.25 + 0.7 * p);
  } else rjGlow(g, h.x, h.y, h.x + c * 70, h.y + s * 70, 2 + 3 * p, 0.3 + 0.7 * p);
  // gold motes drawn in
  g.save(); g.globalCompositeOperation = 'lighter';
  for (var m = 0; m < 10; m++) { var an = G.time * 3 + m * 0.628, r = (1 - ((G.time * 1.4 + m * 0.1) % 1)) * 70 + 10; g.fillStyle = 'rgba(' + RJ.gold + ',' + (0.6 * p) + ')'; g.beginPath(); g.arc(h.x + Math.cos(an) * r, h.y + Math.sin(an) * r, 2.2, 0, 6.283); g.fill(); }
  g.restore();
}
// the roar: arcs thrown forward, and a breath of gold
function rjRoar(x, y, ang, big) {
  for (var i = 0; i < 3; i++) (function (i) { vfx(0.55, function (g, p, tt) { var q = Math.max(0, p * 1.2 - i * 0.15); if (q <= 0) return; var R = 40 + q * (big ? 300 : 210);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(' + RJ.gold + ',' + 0.55 * (1 - q) + ')'; g.lineWidth = 6 * (1 - q) + 1; g.beginPath(); g.arc(x, y, R, ang - 0.75, ang + 0.75); g.stroke(); g.restore(); }); })(i);
  flashFx('#ffd36b', big ? 0.1 : 0.07, 0.2);
}
function rjStrike(f, k) {
  var c = Math.cos(f.face), s = Math.sin(f.face), x = f.x + c * 40, y = f.y + s * 40;
  rjRoar(f.x, f.y, f.face, k === 'lamp'); ringFx(x, y, 8, 70, '#ffd36b', 0.35, 5); burst(x, y, 18, '#ffe08a', 260, 0.45); FX.shake(k === 'lamp' ? 9 : 6);
  if (k === 'lamp') { FX.spark(x, y, '#9aa4ae', 14); for (var i = 0; i < 6; i++) puffAt(f.x + c * (60 + i * 30), f.y + s * (60 + i * 30), '255,220,140', 18, 0.5, c * 60, s * 60, 0.5); }
  if (k === 'branch') for (var j = 0; j < 14; j++) { var an = f.face + (Math.random() - 0.5) * 1.2, sp = 150 + Math.random() * 250; parts.push({ x: x, y: y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, t: 0, life: 0.7, col: Math.random() < 0.5 ? '#4f8a3f' : '#ffd36b' }); }
  if (k === 'sword') { FX.spark(x, y, '#cfd8de', 10); }
}
/* the retinue */
function rjFigure(g, x, y, face, a, kind, raise, f) {
  var c = Math.cos(face), s = Math.sin(face);
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 3, y + 5, 20, 13, 0, 0, 6.283); g.fill();
  g.translate(x, y); g.rotate(face); g.scale(1.3, 1.3);
  // body: a dark mantle over mail, a great helm with a gold rim
  g.fillStyle = '#1c1410'; g.strokeStyle = 'rgba(' + RJ.gold + ',' + (0.5 + 0.45 * raise) + ')'; g.lineWidth = 1.4;
  g.beginPath(); g.ellipse(-2, 0, 12, 18, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#4a1612'; g.beginPath(); g.ellipse(-6, 0, 7, 15, 0, 0, 6.283); g.fill(); // the red mantle's fall
  g.fillStyle = '#3a3a40'; g.beginPath(); g.arc(1, 0, 8.5, 0, 6.283); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(' + RJ.gold + ',.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(9, 0); g.lineTo(3, 0); g.moveTo(5, -5); g.lineTo(5, 5); g.stroke(); // the cross on the helm
  g.fillStyle = '#26201c'; g.beginPath(); g.arc(7, -12, 3.5, 0, 6.283); g.arc(7, 12, 3.5, 0, 6.283); g.fill(); // hands
  if (kind === 'pierre') { // the crossbow held forward
    g.strokeStyle = '#3b2a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 4); g.lineTo(34, 4); g.stroke();
    g.strokeStyle = '#6b5a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, -10); g.quadraticCurveTo(26, 4, 30, 18); g.stroke();
    g.strokeStyle = 'rgba(220,220,220,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(30, -10); g.lineTo(18, 4); g.lineTo(30, 18); g.stroke();
    if (raise > 0) rjGlow(g, 6, 4, 40, 4, 2 + 3 * raise, raise);
  } else if (kind === 'shield') { // a kite shield at the back, a short sword
    g.fillStyle = '#e8e2d2'; g.strokeStyle = '#2a2420'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(16, -14); g.lineTo(20, 0); g.lineTo(16, 14); g.lineTo(10, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#b8262a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(15, -11); g.lineTo(15, 11); g.moveTo(11, 0); g.lineTo(19, 0); g.stroke();
    if (raise > 0) rjGlow(g, 0, -12, 30, -12, 2 + 3 * raise, raise);
  } else { // the standard: a pole and a red banner with gold lions
    g.strokeStyle = '#4a3420'; g.lineWidth = 3; g.beginPath(); g.moveTo(-2, 10); g.lineTo(36, 10); g.stroke();
    var wv = Math.sin(G.time * 6) * 3; g.fillStyle = '#a8202a'; g.beginPath(); g.moveTo(34, 10); g.lineTo(36 + wv * 0.4, 34); g.lineTo(14 + wv, 36); g.lineTo(12, 12); g.closePath(); g.fill();
    g.fillStyle = '#f2c14e'; for (var i = 0; i < 3; i++) { g.beginPath(); g.ellipse(24 + wv * 0.6 * (i / 3), 17 + i * 6, 6, 2, 0, 0, 6.283); g.fill(); }
    if (raise > 0) rjGlow(g, -2, 10, 40, 10, 2 + 3 * raise, raise);
  }
  g.restore();
}
var drawGroundFxRJ0 = drawGroundFx;
drawGroundFx = function (g) {
  var R = G && G.rounds; if (R && R.f && visL(R.f)) { var f = R.f, a = Math.min(1, R.t / 0.5) * (R.fired ? Math.max(0, 1 - (R.t - R.dur) / (RICH.raise + 0.3)) * 0.5 + 0.5 : 1);
    var gr = g.createRadialGradient(f.x, f.y, 10, f.x, f.y, 110); gr.addColorStop(0, 'rgba(0,0,0,' + 0.55 * a + ')'); gr.addColorStop(0.7, 'rgba(20,6,0,' + 0.3 * a + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, 110, 0, 6.283); g.fill();
    g.save(); g.strokeStyle = 'rgba(' + RJ.gold + ',' + 0.35 * a + ')'; g.lineWidth = 1.5; g.setLineDash([6, 8]); g.beginPath(); g.arc(f.x, f.y, 96, G.time * 0.6, G.time * 0.6 + 6.283); g.stroke(); g.setLineDash([]); g.restore();
  }
  return drawGroundFxRJ0.apply(this, arguments);
};
var drawFighterFxRJ0 = drawFighterFx;
drawFighterFx = function (g, f) {
  drawFighterFxRJ0.apply(this, arguments);
  var R = G && G.rounds; if (!R || R.f !== f || f.st === 'dead' || !visL(f)) return;
  var rise = Math.min(1, R.t / 0.5), raise = R.fired ? Math.min(1, (R.t - R.dur) / RICH.raise) : 0, o = f.foe;
  ['pierre', 'shield', 'banner'].forEach(function (k, i) {
    var p = retPos(f, k), face = k === 'shield' ? f.face + Math.PI : o && k === 'pierre' ? Math.atan2(o.y - p.y, o.x - p.x) : f.face;
    if (raise > 0) face = o ? Math.atan2(o.y - p.y, o.x - p.x) : f.face;
    rjFigure(g, p.x, p.y + (1 - rise) * 10, face, rise * 0.92, k, raise, f);
    if (rise < 1 && Math.random() < 0.5) parts.push({ x: p.x + (Math.random() - 0.5) * 24, y: p.y + (Math.random() - 0.5) * 24, vx: 0, vy: -50, t: 0, life: 0.5, col: Math.random() < 0.6 ? '#120a06' : '#f2c14e' });
  });
  if (raise > 0) { var h = locOf(f, 22, 12); rjGlow(g, h.x, h.y, h.x + Math.cos(f.face) * 70, h.y + Math.sin(f.face) * 70, 2 + 4 * raise, raise); }
};
// gold beams: his Excaliburs and the retinue's volley
var drawProjXRJ0 = drawProjX;
drawProjX = function (g, p, a) {
  if (!p.a.excal) return drawProjXRJ0.apply(this, arguments);
  var lamp = p.a.obj === 'lamp', br = p.a.obj === 'branch', L = lamp ? 260 : br ? 120 : 190, bs = p.a.bw || 0.45;
  g.save(); g.translate(p.x, p.y); g.rotate(a); g.globalCompositeOperation = 'lighter';
  var gr = g.createLinearGradient(-L, 0, 0, 0); gr.addColorStop(0, 'rgba(' + RJ.gold + ',0)'); gr.addColorStop(0.7, 'rgba(' + RJ.gold + ',.7)'); gr.addColorStop(1, 'rgba(' + RJ.pale + ',1)');
  g.fillStyle = gr;
  if (br) { g.beginPath(); g.moveTo(-L, -34 * bs); g.quadraticCurveTo(6, -40 * bs, 14, 0); g.quadraticCurveTo(6, 40 * bs, -L, 34 * bs); g.quadraticCurveTo(-L * 0.4, 0, -L, -34 * bs); g.fill(); }
  else { g.fillRect(-L, -26 * bs, L, 52 * bs); g.fillStyle = 'rgba(255,255,245,.9)'; g.fillRect(-L * 0.6, -8 * bs, L * 0.6, 16 * bs); }
  g.beginPath(); g.arc(0, 0, 30 * bs + 6, 0, 6.283); g.fillStyle = 'rgba(' + RJ.pale + ',.5)'; g.fill();
  if (p.a.key === 'np') { g.strokeStyle = 'rgba(200,40,30,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-L, -30 * bs); g.lineTo(0, -30 * bs); g.moveTo(-L, 30 * bs); g.lineTo(0, 30 * bs); g.stroke(); }
  g.restore(); return true;
};
var fxRJ0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (f && f.def && name.indexOf('excalR_') === 0) rjStrike(f, name.slice(7));
  else if (f && f.def && name.indexOf('excalTake_') === 0) { var k = name.slice(10); if (k !== 'sword') { FX.spark(f.x + Math.cos(f.face) * 30, f.y + Math.sin(f.face) * 30, k === 'lamp' ? '#9aa4ae' : '#6b5a3a', 10); FX.shake(3); } }
  else if (name === 'roundsRise' && f) { ringFx(f.x, f.y, 110, 20, '#2a1a10', 0.6, 10); ringFx(f.x, f.y, 10, 120, '#f2c14e', 0.6, 3, 0.25); puffFx(f.x, f.y, 26, '20,10,6', 90, 22, 1.1); FX.shake(6); }
  else if (name === 'roundsRaise' && f) { ['pierre', 'shield', 'banner'].forEach(function (k) { var p = retPos(f, k); ringFx(p.x, p.y, 4, 40, '#ffd36b', 0.4, 3); }); }
  else if (name === 'roundsFire' && f) { flashFx('#ffd36b', 0.12, 0.25); rjRoar(f.x, f.y, f.face, true); ringFx(f.x, f.y, 20, 180, '#ffd36b', 0.5, 8); burst(f.x, f.y, 30, '#ffe08a', 320, 0.6); }
  else if ((name === 'shadowArrow' || name === 'retShield') && f && f.guardFx) {
    var G0 = f.guardFx, an = Math.atan2(G0.y - f.y, G0.x - f.x);
    if (name === 'shadowArrow') for (var i = 0; i < 3; i++) { var a0 = an + (i - 1) * 0.18, x0 = f.x + Math.cos(an) * 10, y0 = f.y + Math.sin(an) * 10; lineFx(x0, y0, x0 + Math.cos(a0) * 150, y0 + Math.sin(a0) * 150, '255,210,120', 0.3, 2); }
    else { ringFx(f.x + Math.cos(an) * 40, f.y + Math.sin(an) * 40, 6, 60, '#e8e2d2', 0.35, 5); }
    puffFx(f.x, f.y, 10, '15,8,4', 50, 14, 0.6); FX.spark(f.x + Math.cos(an) * 34, f.y + Math.sin(an) * 34, '#ffd36b', 10);
  }
  return fxRJ0.apply(this, arguments);
};
AN.richard = {
  sw: function (g, f, p) { rjHeld(g, f, p); },
  nw: function (g, f, p) { g.save(); var gr = g.createRadialGradient(f.x, f.y, 6, f.x, f.y, 40 + 70 * p); gr.addColorStop(0, 'rgba(0,0,0,' + 0.5 * p + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, 40 + 70 * p, 0, 6.283); g.fill(); g.restore();
    if (Math.random() < 0.7) { var an = Math.random() * 6.283, r = 30 + Math.random() * 60 * p; parts.push({ x: f.x + Math.cos(an) * r, y: f.y + Math.sin(an) * r, vx: 0, vy: -60, t: 0, life: 0.6, col: Math.random() < 0.7 ? '#0f0806' : '#f2c14e' }); } }
};
/* sounds */
SND.lionRoar = function (o, out, t) {
  SB.roar(o, out, t, 0.85); SB.roar(o, out, t + 0.07, 1.2); bass(o, out, t, 70, 30, 1.4, 0.7, 1.2);
  noise(o, out, t + 0.03, 'bandpass', 1800, 400, 0.9, 0.3, 0.02, 1.2); // the light's rush
  ringS(o, out, t + 0.05, [523, 784, 1046, 1568], 1.6, 0.08);
};
SND.xbow = function (o, out, t) { tone(o, out, t, 'triangle', 820, 260, 0.09, 0.22, 0.002); noise(o, out, t, 'highpass', 3000, 6000, 0.06, 0.2, 0.001, 1); noise(o, out, t + 0.02, 'bandpass', 2400, 900, 0.18, 0.12, 0.01, 2); };
SND.roundsRise = function (o, out, t) {
  SB.dark(o, out, t, 0.8); noise(o, out, t, 'lowpass', 300, 900, 1.2, 0.3, 0.3, 1, true);
  pad(o, out, t + 0.3, 2.2, [98, 147, 196, 247], 0.18, 0.5, 0.8, 'sawtooth', 400, 1800); // horns of the host
  ringS(o, out, t + 0.6, [392, 587, 784], 2.2, 0.06);
};
SND.roundsRaise = function (o, out, t) { toneUp(o, out, t, 'sine', 196, 784, 0.55, 0.12); ringS(o, out, t + 0.5, [784, 1175, 1568], 1, 0.08); };
SND.roundsFire = function (o, out, t) {
  for (var i = 0; i < 4; i++) SB.roar(o, out, t + i * 0.045, 0.8 + i * 0.15);
  bass(o, out, t, 64, 26, 1.8, 0.95, 1.3); noise(o, out, t, 'bandpass', 2400, 300, 1.3, 0.5, 0.01, 0.9);
  ringS(o, out, t + 0.05, [523, 659, 784, 1046, 1568], 2.4, 0.1);
};
NPC.richard = function (o, out, t, w) { noise(o, out, t, 'lowpass', 200, 700, w, 0.28, 0.2, 0.8, true); pad(o, out, t + w * 0.3, w * 0.8, [98, 147, 196], 0.12, w * 0.5, 0.2, 'sawtooth', 300, 1400); };
SND['npfire:richard'] = function () {};
HEAR.unshift([/^(lionRoar|roundsFire|roundsRise)/, 2600]);
