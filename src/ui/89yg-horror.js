/* ---- the Horror in the River, redrawn (owner, Nov 29: "more accurate, with animations and sound, and targetable"):
   Gilles' summoned abomination as in the story, a colossal heaving mass of flesh rising from the Mion, ringed by
   writhing tentacles with pale suckers, dozens of small yellow eyes blinking across it, and at its heart the open maw
   where Gilles sits with the spellbook glowing green. The river churns round it: a dark stain of ichor, rings of ripples
   and foam. A slam is a tentacle that rears over its target (its shadow growing on the ground), then crashes down in a
   splash; wounds flash and spit black ichor; it roars now and then; dying, it sinks into the river. ---- */
var HOR = { fx: [], roarT: 0, dead: [] };
function horRnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
// a tapered, writhing tentacle from (x, y) along angle a, length L, base width w; t the time, ph its phase
function horTentacle(g, x, y, a, L, w, t, ph, lift) {
  var N = 16, pts = [];
  for (var i = 0; i <= N; i++) { var s = i / N, sw = Math.sin(t * 2.1 + ph + s * 4.2) * 0.42 * s + Math.sin(t * 1.3 + ph * 2 + s * 7) * 0.12 * s, an = a + sw; var px = i ? pts[i - 1][0] + Math.cos(an) * L / N : x, py = i ? pts[i - 1][1] + Math.sin(an) * L / N : y; pts.push([px, py, w * (1 - s * 0.85) + 1.5]); }
  var sh = lift || 0;
  if (sh) { g.fillStyle = 'rgba(0,0,0,' + Math.min(0.35, 0.12 + sh * 0.01) + ')'; pts.forEach(function (p) { g.beginPath(); g.arc(p[0] + sh * 0.6, p[1] + sh, p[2], 0, 6.283); g.fill(); }); }
  g.fillStyle = '#1e0a1c'; pts.forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], p[2] + 2, 0, 6.283); g.fill(); });
  pts.forEach(function (p, i) { var k = i / N; g.fillStyle = 'rgb(' + Math.round(122 - k * 30) + ',' + Math.round(62 - k * 18) + ',' + Math.round(98 - k * 20) + ')'; g.beginPath(); g.arc(p[0], p[1], p[2], 0, 6.283); g.fill(); });
  // the glistening upper edge and the pale suckers underneath
  g.strokeStyle = 'rgba(236,180,214,.35)'; g.lineWidth = 2; g.beginPath(); pts.forEach(function (p, i) { var q = pts[Math.min(N, i + 1)], an = Math.atan2(q[1] - p[1], q[0] - p[0]) - 1.57, ox = Math.cos(an) * p[2] * 0.55, oy = Math.sin(an) * p[2] * 0.55; if (i) g.lineTo(p[0] + ox, p[1] + oy); else g.moveTo(p[0] + ox, p[1] + oy); }); g.stroke();
  for (var j = 2; j < N - 1; j += 2) { var p = pts[j], q = pts[j + 1], an2 = Math.atan2(q[1] - p[1], q[0] - p[0]) + 1.57; g.fillStyle = 'rgba(240,214,222,.7)'; g.beginPath(); g.arc(p[0] + Math.cos(an2) * p[2] * 0.5, p[1] + Math.sin(an2) * p[2] * 0.5, Math.max(1.5, p[2] * 0.28), 0, 6.283); g.fill(); }
  return pts[N];
}
drawHorror = function (g, E, t) {
  var m = E.boss; if (!m || m.dead) return;
  var R = m.r, x = m.x, y = m.y, hurtA = HOR.hurt && performance.now() - HOR.hurt < 160 ? 1 - (performance.now() - HOR.hurt) / 160 : 0, beat = 1 + Math.sin(t * 2.4) * 0.04;
  g.save();
  // the river churns: a stain of ichor, rings of ripples, foam
  var st = g.createRadialGradient(x, y, R * 0.6, x, y, R * 2.4); st.addColorStop(0, 'rgba(30,6,26,.55)'); st.addColorStop(1, 'rgba(30,6,26,0)'); g.fillStyle = st; g.beginPath(); g.arc(x, y, R * 2.4, 0, 6.283); g.fill();
  for (var r = 0; r < 4; r++) { var ph = ((t * 0.35 + r / 4) % 1), rr = R * (1.1 + ph * 1.6); g.strokeStyle = 'rgba(200,225,240,' + (0.22 * (1 - ph)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, rr, 0, 6.283); g.stroke(); }
  g.fillStyle = 'rgba(235,240,245,.5)'; for (var f = 0; f < 26; f++) { var fa = f * 0.24 + t * 0.2 + horRnd(f) * 0.3, fr = R * (1.05 + horRnd(f + 9) * 0.35); g.beginPath(); g.arc(x + Math.cos(fa) * fr, y + Math.sin(fa) * fr * 0.95, 2 + horRnd(f + 3) * 3, 0, 6.283); g.fill(); }
  // the slams: the target's shadow grows as a tentacle rears over it
  m.slams.forEach(function (s) { var p = Math.min(1, s.t / 0.9); g.globalAlpha = s.hit ? Math.max(0, 1 - (s.t - 0.9) / 0.5) : 0.2 + 0.5 * p; g.fillStyle = 'rgba(10,0,10,' + (0.25 + 0.3 * p) + ')'; g.beginPath(); g.arc(s.x, s.y, EVT.horror.slamR * (0.5 + 0.5 * p), 0, 6.283); g.fill(); g.strokeStyle = '#ff4a6a'; g.lineWidth = 3; g.setLineDash([12, 8]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(s.x, s.y, EVT.horror.slamR, 0, 6.283); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; });
  // the tentacles in the water round it
  var NT = 14; for (var i = 0; i < NT; i++) { var a = i * 6.283 / NT + Math.sin(t * 0.4 + i) * 0.12, L = R * (1.3 + horRnd(i) * 0.9) * (1 + Math.sin(t * 0.9 + i * 1.7) * 0.08); horTentacle(g, x + Math.cos(a) * R * 0.75, y + Math.sin(a) * R * 0.7, a, L, R * 0.2, t, i * 1.9, 0); }
  // the body: a heaving heap of flesh
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 16, y + 22, R * 1.05, R * 0.9, 0, 0, 6.283); g.fill();
  for (var b = 0; b < 11; b++) { var ba = b * 0.571 + horRnd(b + 20) * 0.4, bd = b ? R * (0.42 + horRnd(b) * 0.22) : 0, br = R * (b ? 0.42 + horRnd(b + 40) * 0.18 : 0.62) * (1 + Math.sin(t * 2 + b) * 0.05) * beat, bx = x + Math.cos(ba) * bd, by = y + Math.sin(ba) * bd * 0.88;
    var bg = g.createRadialGradient(bx - br * 0.35, by - br * 0.4, br * 0.1, bx, by, br); bg.addColorStop(0, '#a8627f'); bg.addColorStop(0.55, '#6e2f55'); bg.addColorStop(1, '#2c0c26'); g.fillStyle = bg; g.beginPath(); g.arc(bx, by, br, 0, 6.283); g.fill(); }
  // folds and veins
  g.strokeStyle = 'rgba(30,6,24,.6)'; g.lineWidth = 3; for (var v = 0; v < 8; v++) { var va = v * 0.785 + 0.3; g.beginPath(); g.arc(x + Math.cos(va) * R * 0.5, y + Math.sin(va) * R * 0.45, R * 0.28, va + 0.6, va + 2.2); g.stroke(); }
  g.strokeStyle = 'rgba(190,60,110,.35)'; g.lineWidth = 1.5; for (var w = 0; w < 10; w++) { var wa = w * 0.628; g.beginPath(); g.moveTo(x + Math.cos(wa) * R * 0.3, y + Math.sin(wa) * R * 0.28); g.quadraticCurveTo(x + Math.cos(wa + 0.4) * R * 0.6, y + Math.sin(wa + 0.4) * R * 0.55, x + Math.cos(wa + 0.2) * R * 0.9, y + Math.sin(wa + 0.2) * R * 0.8); g.stroke(); }
  // the eyes, blinking
  for (var e = 0; e < 22; e++) { var ea = horRnd(e + 60) * 6.283, ed = R * (0.25 + horRnd(e + 80) * 0.6), ex = x + Math.cos(ea) * ed, ey = y + Math.sin(ea) * ed * 0.88, blink = Math.sin(t * (1.5 + horRnd(e) * 2) + e * 3) > 0.92, er = 3 + horRnd(e + 5) * 4;
    g.fillStyle = '#1a0612'; g.beginPath(); g.ellipse(ex, ey, er + 1.5, (er + 1.5) * 0.75, ea, 0, 6.283); g.fill(); if (!blink) { g.fillStyle = '#ffd23a'; g.beginPath(); g.ellipse(ex, ey, er, er * 0.7, ea, 0, 6.283); g.fill(); g.fillStyle = '#1a0612'; g.beginPath(); g.ellipse(ex, ey, er * 0.25, er * 0.6, ea, 0, 6.283); g.fill(); } }
  // the maw at its heart, Gilles within, the spellbook's green light
  g.fillStyle = '#12040f'; g.beginPath(); g.ellipse(x, y - R * 0.05, R * 0.3, R * 0.24, 0, 0, 6.283); g.fill();
  for (var tth = 0; tth < 12; tth++) { var ta = tth * 0.524; g.fillStyle = '#e8dccb'; g.beginPath(); g.moveTo(x + Math.cos(ta) * R * 0.3, y - R * 0.05 + Math.sin(ta) * R * 0.24); g.lineTo(x + Math.cos(ta + 0.13) * R * 0.22, y - R * 0.05 + Math.sin(ta + 0.13) * R * 0.17); g.lineTo(x + Math.cos(ta + 0.26) * R * 0.3, y - R * 0.05 + Math.sin(ta + 0.26) * R * 0.24); g.fill(); }
  var gl = g.createRadialGradient(x, y - R * 0.05, 2, x, y - R * 0.05, R * 0.3); gl.addColorStop(0, 'rgba(120,255,140,' + (0.55 + 0.25 * Math.sin(t * 5)) + ')'); gl.addColorStop(1, 'rgba(120,255,140,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y - R * 0.05, R * 0.3, 0, 6.283); g.fill();
  g.fillStyle = '#3a1a5a'; g.beginPath(); g.arc(x, y - R * 0.05, 11, 0, 6.283); g.fill(); g.fillStyle = '#e8e0d0'; g.beginPath(); g.arc(x + 3, y - R * 0.05 - 2, 5, 0, 6.283); g.fill(); g.fillStyle = '#7dff8a'; g.fillRect(x - 9, y - R * 0.05 + 3, 8, 6);
  // front tentacles over its edge, and the rearing ones for each slam
  for (var k = 0; k < 6; k++) { var ka = k * 1.047 + 0.5 + Math.sin(t * 0.7 + k) * 0.2; horTentacle(g, x + Math.cos(ka) * R * 0.55, y + Math.sin(ka) * R * 0.5, ka, R * (0.8 + horRnd(k + 30) * 0.4), R * 0.24, t * 1.2, k * 2.7, 0); }
  m.slams.forEach(function (s, si) { var p = s.t / 0.9, a2 = Math.atan2(s.y - y, s.x - x), dd = Math.hypot(s.x - x, s.y - y) - R * 0.6, reach = s.hit ? Math.max(0, 1 - (s.t - 0.9) / 0.5) : Math.min(1, p * 1.15), lift = s.hit ? 0 : 60 * Math.sin(Math.min(1, p) * 3.14) + 10;
    if (reach <= 0) return; horTentacle(g, x + Math.cos(a2) * R * 0.6, y + Math.sin(a2) * R * 0.6, a2, Math.max(40, dd * reach + 30), R * 0.34, t * 0.4, si * 1.3, lift); });
  // a wound: the flesh flashes
  if (hurtA > 0) { g.globalAlpha = hurtA * 0.5; g.fillStyle = '#ffe0f0'; g.beginPath(); g.ellipse(x, y, R * 1.05, R * 0.92, 0, 0, 6.283); g.fill(); g.globalAlpha = 1; }
  // the aim reticle when the Horror is your target
  var me = G.f[MEI]; if (me && me.st !== 'dead' && !aimFoe(me) && aimMob(me) === m) { g.strokeStyle = '#ffd36b'; g.lineWidth = 3; g.globalAlpha = 0.8; for (var q = 0; q < 4; q++) { var qa = q * 1.571 + t * 0.8; g.beginPath(); g.arc(x, y, R * 1.25, qa, qa + 0.9); g.stroke(); } g.globalAlpha = 1; }
  // its health
  var bw = 260, hp = Math.max(0, m.hp / m.max); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - bw / 2, y - R * 1.35 - 26, bw, 14); g.fillStyle = '#b06ad0'; g.fillRect(x - bw / 2, y - R * 1.35 - 26, bw * hp, 14); g.strokeStyle = '#0b0610'; g.lineWidth = 2; g.strokeRect(x - bw / 2, y - R * 1.35 - 26, bw, 14);
  g.font = '700 13px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#f0d8f8'; g.fillText('THE HORROR', x, y - R * 1.35 - 32);
  g.restore();
  // now and then it roars, when it is near
  if (performance.now() > HOR.roarT) { HOR.roarT = performance.now() + 7000 + Math.random() * 5000; FX.snd('horrorRoar', { x: x, y: y, idx: -2 }); }
};
// slams, wounds and the death throes
var fxHor0 = FX.fx;
FX.fx = function (name, x, y, d) {
  if (name === 'horrorSlam0') { FX.snd('horrorRise', { x: x, y: y, idx: -2 }); return; }
  if (name === 'horrorSlam') { FX.snd('horrorSlam', { x: x, y: y, idx: -2 }); if (FX.shake && viewDist(x, y) < 900) FX.shake(7); FX.spark(x, y, '#cfe6f0', 18); FX.spark(x, y, '#6e2f55', 10); return; }
  if (name === 'horrorHurt') { HOR.hurt = performance.now(); FX.snd('horrorHurt', { x: x, y: y, idx: -2 }); FX.spark(x + (Math.random() - 0.5) * 120, y + (Math.random() - 0.5) * 100, '#2a0a20', 8); return; }
  if (name === 'bossDie') { FX.snd('horrorDie', { x: x, y: y, idx: -2 }); HOR.dead.push({ x: x, y: y, t0: performance.now() }); }
  return fxHor0.apply(this, arguments);
};
// it sinks: a collapsing heap and widening rings for a few seconds after it falls
var drawGroundFxH0 = drawGroundFx;
drawGroundFx = function (g) {
  drawGroundFxH0.apply(this, arguments);
  HOR.dead = HOR.dead.filter(function (D) { return performance.now() - D.t0 < 4000; });
  HOR.dead.forEach(function (D) { var p = (performance.now() - D.t0) / 4000, R = EVT.horror.r * (1 - p); g.save(); g.globalAlpha = 1 - p;
    for (var r = 0; r < 3; r++) { g.strokeStyle = 'rgba(210,230,240,.4)'; g.lineWidth = 4; g.beginPath(); g.arc(D.x, D.y, EVT.horror.r * (1 + p * 2 + r * 0.4), 0, 6.283); g.stroke(); }
    if (R > 4) { g.fillStyle = '#4a1a3c'; g.beginPath(); g.ellipse(D.x, D.y, R, R * 0.85, 0, 0, 6.283); g.fill(); }
    g.restore(); });
};
// its voice
SND.horrorRoar = function (o, out, t) { SB.roar(o, out, t, 0.5); SB.dark(o, out, t + 0.2, 0.7); noise(o, out, t, 'bandpass', 180, 600, 1.6, 0.35, 0.2, 2); };
SND.horrorRise = function (o, out, t) { noise(o, out, t, 'bandpass', 300, 1400, 0.8, 0.35, 0.3, 1.5, true); tone(o, out, t, 'sawtooth', 70, 110, 0.8, 0.12, 0.2); };
SND.horrorSlam = function (o, out, t) { SB.quake(o, out, t, 0.8); noise(o, out, t + 0.02, 'highpass', 1800, 6000, 0.5, 0.45, 0.003, 1.5); noise(o, out, t + 0.1, 'bandpass', 600, 2400, 0.6, 0.3, 0.02, 2); };
SND.horrorHurt = function (o, out, t) { noise(o, out, t, 'bandpass', 500, 220, 0.25, 0.4, 0.005, 3); tone(o, out, t, 'sawtooth', 160, 90, 0.3, 0.12, 0.01); };
SND.horrorDie = function (o, out, t) { SB.roar(o, out, t, 0.4); SB.dark(o, out, t + 0.4, 0.5); noise(o, out, t + 0.3, 'lowpass', 1200, 100, 2.5, 0.6, 0.1, 1); bass(o, out, t + 0.5, 50, 20, 2, 0.9, 1.1); };
