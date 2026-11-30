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
/* ---- the beams: every Excalibur, his and his retinue's, is a column of gold light from the weapon to its head, not a ball ----
   Each shot gets its own effect the first time it is drawn: the beam grows from the weapon with the shot, waves at its edges,
   carries streaks of light outward along a white core and ends in a tapered point; when the shot ends it holds its length a
   moment and fades. The King's last beam is wider, the retinue's are fringed in crimson. */
function rjBeam(g, x0, y0, x1, y1, w, env, tt, np, king) {
  var L = Math.hypot(x1 - x0, y1 - y0); if (L < 4 || env <= 0) return; var an = Math.atan2(y1 - y0, x1 - x0);
  g.save(); g.translate(x0, y0); g.rotate(an); g.globalCompositeOperation = 'lighter';
  var hw = w * (0.85 + 0.15 * Math.sin(tt * 55)); // a quick shimmer in width
  // the haze round it
  var hz = g.createLinearGradient(0, -hw * 1.6, 0, hw * 1.6), hc = np ? '235,90,50' : '255,180,60';
  hz.addColorStop(0, 'rgba(' + hc + ',0)'); hz.addColorStop(0.5, 'rgba(' + hc + ',' + 0.28 * env + ')'); hz.addColorStop(1, 'rgba(' + hc + ',0)');
  g.fillStyle = hz; g.beginPath(); g.moveTo(0, 0); g.lineTo(18, -hw * 1.6); g.lineTo(L - 30, -hw * 1.4); g.lineTo(L + 30, 0); g.lineTo(L - 30, hw * 1.4); g.lineTo(18, hw * 1.6); g.closePath(); g.fill();
  // the body, its edges rippling
  var body = g.createLinearGradient(0, -hw, 0, hw);
  body.addColorStop(0, 'rgba(255,160,40,0)'); body.addColorStop(0.2, 'rgba(255,190,70,' + 0.75 * env + ')'); body.addColorStop(0.4, 'rgba(255,232,150,' + 0.95 * env + ')');
  body.addColorStop(0.5, 'rgba(255,255,240,' + env + ')'); body.addColorStop(0.6, 'rgba(255,232,150,' + 0.95 * env + ')'); body.addColorStop(0.8, 'rgba(255,190,70,' + 0.75 * env + ')'); body.addColorStop(1, 'rgba(255,160,40,0)');
  g.fillStyle = body; g.beginPath(); var st = 14, n = Math.max(2, Math.ceil(L / st)), x, y, taper;
  for (var i = 0; i <= n; i++) { x = Math.min(L, i * st); taper = Math.min(1, 0.35 + x / 40) * Math.min(1, (L + 12 - x) / 60); y = -hw * 0.5 * taper * (1 + 0.1 * Math.sin(x * 0.07 - tt * 42)); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.lineTo(L + 26, 0);
  for (i = n; i >= 0; i--) { x = Math.min(L, i * st); taper = Math.min(1, 0.35 + x / 40) * Math.min(1, (L + 12 - x) / 60); y = hw * 0.5 * taper * (1 + 0.1 * Math.sin(x * 0.07 + tt * 37 + 1.3)); g.lineTo(x, y); }
  g.closePath(); g.fill();
  // the white core and the streaks running out along it
  g.strokeStyle = 'rgba(255,255,250,' + env + ')'; g.lineWidth = Math.max(1.5, hw * 0.16); g.lineCap = 'round'; g.beginPath(); g.moveTo(6, 0); g.lineTo(L + 10, 0); g.stroke();
  g.lineWidth = 1.4; for (var k = 0; k < 16; k++) { var sx = (tt * 2600 + k * 97) % Math.max(40, L), sy = Math.sin(k * 3.7 + tt * 6) * hw * 0.32; g.strokeStyle = 'rgba(255,248,215,' + 0.75 * env + ')'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(Math.min(L, sx + 26 + (k % 3) * 8), sy); g.stroke(); }
  if (np) { g.strokeStyle = 'rgba(210,40,30,' + 0.45 * env + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, -hw * 0.62); g.lineTo(L - 20, -hw * 0.55); g.moveTo(20, hw * 0.62); g.lineTo(L - 20, hw * 0.55); g.stroke(); }
  // the point: a long, narrow flare, with thin rays thrown forward
  var fl = g.createRadialGradient(L, 0, 0, L, 0, hw * 1.2); fl.addColorStop(0, 'rgba(255,255,245,' + env + ')'); fl.addColorStop(1, 'rgba(255,200,90,0)');
  g.fillStyle = fl; g.save(); g.translate(L, 0); g.scale(2.2, 0.55); g.beginPath(); g.arc(0, 0, hw * 1.2, 0, 6.283); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,240,190,' + 0.7 * env + ')'; g.lineWidth = 1.2; for (var r = -1; r <= 1; r++) { g.beginPath(); g.moveTo(L, 0); g.lineTo(L + 40 + 20 * Math.abs(Math.sin(tt * 30 + r)), r * hw * 0.35); g.stroke(); }
  // at the weapon: a thin cross of light, never a ball
  g.strokeStyle = 'rgba(255,250,225,' + 0.85 * env + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(-16, 0); g.lineTo(28, 0); g.moveTo(4, -hw * (king ? 1.1 : 0.8)); g.lineTo(4, hw * (king ? 1.1 : 0.8)); g.stroke();
  g.restore();
}
function rjTrack(p) {
  var a0 = Math.atan2(p.vy, p.vx), x0 = p.x - Math.cos(a0) * p.trav, y0 = p.y - Math.sin(a0) * p.trav, np = p.a.key === 'np', king = !!p.a.king;
  var w = 70 * (p.a.bw || 0.45), born = G.time, gone = 0, hx = p.x, hy = p.y;
  vfx(3, function (g, q, tt) {
    if (!gone && (p.dead || G.proj.indexOf(p) < 0)) gone = tt; if (!gone) { hx = p.x; hy = p.y; }
    var env = Math.min(1, tt / 0.06) * (gone ? Math.max(0, 1 - (tt - gone) / 0.4) : 1); if (env <= 0) return;
    rjBeam(g, x0, y0, hx, hy, w * (gone ? 1 - (tt - gone) * 0.8 : 1), env, tt, np, king);
    if (!gone && Math.random() < 0.6) { var u = Math.random(); parts.push({ x: x0 + (hx - x0) * u, y: y0 + (hy - y0) * u, vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, t: 0, life: 0.45, col: Math.random() < 0.5 ? '#ffe9a8' : '#ffc24a' }); }
  });
}
var drawProjXRJ0 = drawProjX;
drawProjX = function (g, p, a) {
  if (!p.a.excal) return drawProjXRJ0.apply(this, arguments);
  if (!p._rj) { p._rj = 1; rjTrack(p); } return true; // drawn by its own effect, above everything
};
/* ---- the retinue: three knights out of his shadow who walk with him a beat behind, like men following their king ---- */
RJ.ret = null;
function rjFigure(g, x, y, face, a, kind, raise, bob, sway, fired) {
  g.save(); g.globalAlpha = a;
  // shadow and the smoke they rose from
  g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(x + 4, y + 6, 22, 15, 0, 0, 6.283); g.fill();
  var sm = g.createRadialGradient(x, y, 4, x, y, 34); sm.addColorStop(0, 'rgba(12,6,4,.55)'); sm.addColorStop(1, 'rgba(12,6,4,0)'); g.fillStyle = sm; g.beginPath(); g.arc(x, y, 34, 0, 6.283); g.fill();
  g.translate(x, y); g.rotate(face + sway); g.scale(1.25, 1.25);
  var rim = 'rgba(' + RJ.gold + ',' + (0.45 + 0.2 * Math.sin(G.time * 7 + x) + 0.35 * raise) + ')';
  // the cloak, trailing and swinging as he walks
  var cs = Math.sin(G.time * 5 + x * 0.01) * 2 + bob * 3;
  g.fillStyle = '#3a0f0c'; g.strokeStyle = '#1a0606'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(-2, -13); g.quadraticCurveTo(-26, -12 + cs, -30, cs * 0.5); g.quadraticCurveTo(-26, 12 + cs, -2, 13); g.closePath(); g.fill(); g.stroke();
  // mail, then the white surcoat with its red cross
  g.fillStyle = '#2c2a2e'; g.beginPath(); g.ellipse(0, 0, 9, 15, 0, 0, 6.283); g.fill(); g.strokeStyle = rim; g.lineWidth = 1.3; g.stroke();
  g.fillStyle = '#d6cfbf'; g.beginPath(); g.ellipse(-1, 0, 6.5, 9.5, 0, 0, 6.283); g.fill();
  g.strokeStyle = '#a3201f'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-6, 0); g.lineTo(4, 0); g.moveTo(-1, -6); g.lineTo(-1, 6); g.stroke();
  // pauldrons
  [-1, 1].forEach(function (sd) { var pg = g.createRadialGradient(-1, sd * 13 - 2, 1, 0, sd * 13, 6); pg.addColorStop(0, '#9aa0aa'); pg.addColorStop(1, '#43464e'); g.fillStyle = pg; g.beginPath(); g.arc(0, sd * 13, 5.5, 0, 6.283); g.fill(); g.strokeStyle = rim; g.lineWidth = 1; g.stroke(); });
  // the great helm seen from above, a ridge and the eye slit at the front
  var hg = g.createRadialGradient(-1, -3, 1, 1, 0, 8); hg.addColorStop(0, '#b8bec8'); hg.addColorStop(1, '#4a4e56'); g.fillStyle = hg; g.beginPath(); g.arc(1, 0, 7.5, 0, 6.283); g.fill(); g.strokeStyle = rim; g.lineWidth = 1.2; g.stroke();
  g.strokeStyle = 'rgba(30,30,36,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5, 0); g.lineTo(8, 0); g.stroke(); g.strokeStyle = '#0c0c10'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(7.2, -3.5); g.lineTo(7.2, 3.5); g.stroke();
  var rc = fired ? Math.max(0, 1 - fired / 0.25) * 4 : 0; // recoil when he looses
  if (kind === 'pierre') { // the crossbow, held to the shoulder
    g.translate(-rc, 0);
    g.strokeStyle = '#4a321c'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(2, 6); g.lineTo(30, 6); g.stroke();
    g.strokeStyle = '#7a6448'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(25, -9); g.quadraticCurveTo(31, 6, 25, 21); g.stroke();
    g.strokeStyle = 'rgba(225,225,215,.75)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(25, -9); g.lineTo(fired && fired < 0.6 ? 24 : 15, 6); g.lineTo(25, 21); g.stroke();
    if (!fired || fired > 0.6) { g.strokeStyle = '#cfc8b6'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(14, 6); g.lineTo(34, 6); g.stroke(); }
    g.fillStyle = '#26201c'; g.beginPath(); g.arc(9, 6, 3.2, 0, 6.283); g.arc(20, 7, 3, 0, 6.283); g.fill();
    if (raise > 0) rjGlow(g, 2, 6, 36, 6, 2 + 3 * raise, raise);
  } else if (kind === 'shield') { // the kite shield before him, a sword low at his side
    g.fillStyle = '#26201c'; g.beginPath(); g.arc(6, -10, 3.2, 0, 6.283); g.arc(7, 11, 3.2, 0, 6.283); g.fill();
    g.strokeStyle = '#b8bcc4'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(7, 11); g.lineTo(30, 15); g.stroke(); g.strokeStyle = '#8a6a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, 7); g.lineTo(8, 15); g.stroke();
    var sg = g.createLinearGradient(10, -18, 22, 6); sg.addColorStop(0, '#f2ede0'); sg.addColorStop(1, '#bdb6a6');
    g.fillStyle = sg; g.strokeStyle = '#2a2420'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, -19); g.quadraticCurveTo(20, -14, 21, -3); g.lineTo(14, 9); g.quadraticCurveTo(9, -4, 12, -19); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#b02522'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(15, -15); g.lineTo(16, 4); g.moveTo(11, -6); g.lineTo(20, -6); g.stroke();
    if (raise > 0) rjGlow(g, 7, 11, 34, 15, 2 + 3 * raise, raise);
  } else { // the standard: a short pole, the red banner with gold lions streaming behind
    g.fillStyle = '#26201c'; g.beginPath(); g.arc(7, 9, 3.2, 0, 6.283); g.fill();
    g.strokeStyle = '#5a3e22'; g.lineWidth = 3; g.beginPath(); g.moveTo(2, 8); g.lineTo(18, 13); g.stroke(); g.fillStyle = '#e8c25a'; g.beginPath(); g.arc(18.5, 13, 2.4, 0, 6.283); g.fill();
    var wv = Math.sin(G.time * 7) * 3, wv2 = Math.sin(G.time * 7 + 1.4) * 3;
    g.fillStyle = '#a01c24'; g.strokeStyle = '#5a0c10'; g.lineWidth = 1; g.beginPath(); g.moveTo(17, 11); g.quadraticCurveTo(2, 14 + wv, -16, 12 + wv2); g.lineTo(-18, 26 + wv2); g.quadraticCurveTo(0, 28 + wv, 16, 24); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f2c14e'; for (var i = 0; i < 3; i++) { var lx = 8 - i * 9, ly = 17 + (i === 1 ? wv : wv2) * 0.5; g.beginPath(); g.ellipse(lx, ly, 3.4, 1.6, 0, 0, 6.283); g.fill(); g.beginPath(); g.arc(lx + 3.4, ly - 1, 1.3, 0, 6.283); g.fill(); g.fillRect(lx - 5, ly - 0.4, 2, 0.8); }
    if (raise > 0) rjGlow(g, 2, 8, 34, 13, 2 + 3 * raise, raise);
  }
  if (fired && fired < 0.25) { g.globalCompositeOperation = 'lighter'; var fa = 1 - fired / 0.25; g.fillStyle = 'rgba(255,240,190,' + fa + ')'; g.save(); g.translate(34, 8); g.scale(2.4, 0.6); g.beginPath(); g.arc(0, 0, 8, 0, 6.283); g.fill(); g.restore(); }
  g.restore();
}
var drawGroundFxRJ0 = drawGroundFx;
drawGroundFx = function (g) {
  var R = G && G.rounds; if (R && R.f && visL(R.f)) { var f = R.f, a = Math.min(1, R.t / 0.5);
    var gr = g.createRadialGradient(f.x, f.y, 10, f.x, f.y, 90); gr.addColorStop(0, 'rgba(0,0,0,' + 0.5 * a + ')'); gr.addColorStop(0.7, 'rgba(20,6,0,' + 0.25 * a + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, 90, 0, 6.283); g.fill();
  }
  return drawGroundFxRJ0.apply(this, arguments);
};
var drawFighterFxRJ0 = drawFighterFx;
drawFighterFx = function (g, f) {
  drawFighterFxRJ0.apply(this, arguments);
  var R = G && G.rounds, S = RJ.ret, now = performance.now();
  if (R && R.f === f && f.st !== 'dead') {
    if (!S || S.idx !== f.idx || R.t < S.lastT - 0.05 || S.end) S = RJ.ret = { idx: f.idx, pos: {}, last: now, lastT: R.t, end: 0, fire: {} };
    var dt = Math.min(0.1, (now - S.last) / 1000); S.last = now; S.lastT = R.t;
    var rise = Math.min(1, R.t / 0.6), raise = R.fired ? Math.min(1, (R.t - R.dur) / RICH.raise) : 0, o = f.foe, k0 = 1 - Math.exp(-dt / 0.28);
    ['pierre', 'shield', 'banner'].forEach(function (k) {
      var tp = retPos(f, k), P = S.pos[k];
      if (!P) P = S.pos[k] = { x: f.x, y: f.y, a: f.face, ph: Math.random() * 6, sp: 0 }; // they rise out of his shadow and step out to their places
      var ox = P.x, oy = P.y; P.x += (tp.x - P.x) * k0; P.y += (tp.y - P.y) * k0;
      var v = Math.hypot(P.x - ox, P.y - oy) / Math.max(dt, 0.001); P.sp += (v - P.sp) * 0.2; P.ph += dt * (4 + P.sp * 0.04);
      var want = raise > 0 || (k === 'pierre' && o) ? (o ? Math.atan2(o.y - P.y, o.x - P.x) : f.face) : k === 'shield' ? f.face + Math.PI : (P.sp > 40 ? Math.atan2(P.y - oy, P.x - ox) : f.face);
      P.a += angDiff(P.a, want) * (1 - Math.exp(-dt / 0.18));
      var walk = Math.min(1, P.sp / 160), bob = Math.sin(P.ph * 2) * walk, sway = Math.sin(P.ph) * 0.09 * walk;
      var fired = S.fire[k] ? (now - S.fire[k]) / 1000 : 0;
      rjFigure(g, P.x, P.y + bob * 1.5, P.a, rise * 0.94, k, raise, bob, sway, fired);
      if (rise < 1 && Math.random() < 0.6) parts.push({ x: P.x + (Math.random() - 0.5) * 26, y: P.y + (Math.random() - 0.5) * 26, vx: 0, vy: -55, t: 0, life: 0.5, col: Math.random() < 0.65 ? '#120a06' : '#f2c14e' });
    });
    if (raise > 0) { var h = locOf(f, 22, 12); rjGlow(g, h.x, h.y, h.x + Math.cos(f.face) * 70, h.y + Math.sin(f.face) * 70, 2 + 4 * raise, raise); }
  } else if (S && S.idx === f.idx) { // the retinue fades back into his shadow as gold motes
    if (!S.end) S.end = now; var q = (now - S.end) / 700; if (q >= 1 || f.st === 'dead') { RJ.ret = null; return; }
    ['pierre', 'shield', 'banner'].forEach(function (k) { var P = S.pos[k]; if (!P) return; P.x += (f.x - P.x) * 0.04; P.y += (f.y - P.y) * 0.04;
      rjFigure(g, P.x, P.y, P.a, 0.94 * (1 - q), k, 1 - q, 0, 0, 0); if (Math.random() < 0.7) parts.push({ x: P.x + (Math.random() - 0.5) * 30, y: P.y + (Math.random() - 0.5) * 30, vx: (Math.random() - 0.5) * 40, vy: -70, t: 0, life: 0.6, col: Math.random() < 0.6 ? '#f2c14e' : '#ffe9a8' }); });
  }
};
var fxRJ0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name === 'miniBeam' && f && f.def && f.def.id === 'richard') return; // his beams draw themselves (rjTrack)
  if (name.indexOf('retFire_') === 0 && f) { var rk = name.slice(8); if (RJ.ret && RJ.ret.idx === f.idx && rk !== 'me') RJ.ret.fire[rk] = performance.now(); ringFx(x, y, 4, rk === 'me' ? 90 : 50, '#ffd36b', 0.35, rk === 'me' ? 6 : 3); if (rk === 'me') { rjRoar(f.x, f.y, f.face, true); flashFx('#ffd36b', 0.1, 0.2); } return fxRJ0.apply(this, arguments); }
  if (f && f.def && name.indexOf('excalR_') === 0) rjStrike(f, name.slice(7));
  else if (f && f.def && name.indexOf('excalTake_') === 0) { var k = name.slice(10); if (k !== 'sword') { FX.spark(f.x + Math.cos(f.face) * 30, f.y + Math.sin(f.face) * 30, k === 'lamp' ? '#9aa4ae' : '#6b5a3a', 10); FX.shake(3); } }
  else if (name === 'roundsRise' && f) { ringFx(f.x, f.y, 110, 20, '#2a1a10', 0.6, 10); ringFx(f.x, f.y, 10, 120, '#f2c14e', 0.6, 3, 0.25); puffFx(f.x, f.y, 26, '20,10,6', 90, 22, 1.1); FX.shake(6); }
  else if (name === 'roundsRaise' && f) { ['pierre', 'shield', 'banner'].forEach(function (k) { var P = RJ.ret && RJ.ret.pos[k], p = P || retPos(f, k); ringFx(p.x, p.y, 4, 40, '#ffd36b', 0.4, 3); }); }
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
