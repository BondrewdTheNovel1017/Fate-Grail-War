/* ---- Jack the Ripper, drawn and heard (engine in 75-jack) ----
   The demon he becomes inside From Hell is its own sprite ('jack_demon', swapped in while f.demon so the animation layer moves
   it like anyone else). A disguise is drawn for rivals as the face they see (a passer-by, or the servant he copied) and for his
   own side as Jack with a shimmer; the Arena's borrowed shape is drawn for everyone. From Hell is a spreading ground of black
   rock veined with burning blood; Natural Born Killers rings its prey with demons of his shape that pour red light in. The hell
   opens with a woman's wail rising from below (SND.fromHell), and moans while it stands. ---- */
var JK = { fade: null, lastR: 0, moanT: 0, told: false, veinKey: '', veins: null };
function jkGrad(id, a, b) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
function jkRnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
/* ---- the demon: hulking, horned, black with red cracks, claws for hands ---- */
var JACK_DEMON = {
  body: function () {
    return '<defs>' + jkGrad('jdm', '#5e1c24', '#100407') + '</defs><g transform="scale(1.3)" stroke="#4a0a12" stroke-width="2" stroke-linejoin="round">' +
      '<path d="M-4 -30 Q-34 -34 -50 -18 Q-40 -10 -48 -4 Q-38 0 -48 4 Q-40 10 -50 18 Q-34 34 -4 30Z" fill="#14070a"/>' +
      '<path d="M-14 -16 L-36 -24 L-20 -9Z M-18 -3 L-42 0 L-18 3Z M-14 16 L-36 24 L-20 9Z" fill="#2a0c11"/>' +
      '<path d="M2 -25 L30 -17 L31 -8 L0 -12Z" fill="#1a080c"/><path d="M2 25 L30 17 L31 8 L0 12Z" fill="#1a080c"/>' +
      '<circle cx="31" cy="-12.5" r="5" fill="#1a080c"/><circle cx="31" cy="12.5" r="5" fill="#1a080c"/>' +
      '<ellipse cx="0" cy="0" rx="18" ry="28" fill="url(#jdm)"/>' +
      '<path d="M-6 -30 L6 -23 L-8 -19Z M-6 30 L6 23 L-8 19Z" fill="#2a0c11"/>' +
      '<ellipse cx="0" cy="-22" rx="10" ry="7" fill="#1e090d"/><ellipse cx="0" cy="22" rx="10" ry="7" fill="#1e090d"/>' +
      '<path d="M-9 -17 L-3 -7 L-8 2 L-1 10 L-5 19 M7 -13 L11 -3 L6 7 L9 14" stroke="#ff3a24" stroke-width="1.7" fill="none"/>' +
      '<path d="M-9 -17 L-3 -7 L-8 2 L-1 10 L-5 19 M7 -13 L11 -3 L6 7 L9 14" stroke="#ffd08a" stroke-width=".6" fill="none"/>' +
      '<path d="M0 -7 Q-14 -16 -28 -24 Q-17 -9 -3 -3Z" fill="#6a2a2e"/><path d="M0 7 Q-14 16 -28 24 Q-17 9 -3 3Z" fill="#6a2a2e"/>' +
      '<circle cx="3" cy="0" r="10.5" fill="#2a0a10"/><path d="M5 -9 Q14 -6 15 0 Q14 6 5 9" fill="#1c080d"/>' +
      '<path d="M9 -4.4 L13.6 -3 M9 4.4 L13.6 3" stroke="#ff4a30" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M9 -4.4 L13.6 -3 M9 4.4 L13.6 3" stroke="#ffe0a0" stroke-width=".9" fill="none" stroke-linecap="round"/></g>';
  },
  weapon: function () {
    return '<defs>' + jkGrad('jcl', '#f2e8e6', '#7a6a6c') + '</defs><g stroke="#050203" stroke-width="1.6" stroke-linejoin="round">' +
      '<path d="M-2 -4 Q16 -13 36 -10 Q18 -6 0 -1Z" fill="url(#jcl)"/><path d="M-2 -1 Q18 -3 42 0 Q18 3 -2 1Z" fill="url(#jcl)"/><path d="M-2 4 Q16 13 36 10 Q18 6 0 1Z" fill="url(#jcl)"/>' +
      '<path d="M2 -6 L4 6" stroke="#1a080c" stroke-width="5"/></g>';
  },
  wvb: '-6 -14 50 28'
};
IMG.jack_demon = { body: mkImg(JACK_DEMON.body(), '-66 -66 132 132'), weapon: mkImg(JACK_DEMON.weapon(), JACK_DEMON.wvb) };
GRIP.jack_demon = { x: 36, y: 16, k: 1.35, twin: true };
function jkDemonDef(d) { if (!d._demon) { d._demon = Object.create(d); d._demon.id = 'jack_demon'; } return d._demon; }
/* ---- a passer-by, for rivals who see Jack in the crowd ---- */
function jkCiv(g, f) {
  var now = G.time, mv = Math.hypot(f.inp ? f.inp.mx : 0, f.inp ? f.inp.my : 0) > 0.2, a = f.face, id = (f.disg.look || 0) + 3, bob = mv ? Math.sin(now * 9 + id) * 1.2 : 0;
  var sh = CIV_SHIRT[id % CIV_SHIRT.length], sk = CIV_SKIN[id % CIV_SKIN.length], sw = mv ? Math.sin(now * 8 + id) * 4 : 0;
  g.save(); g.translate(f.x, f.y);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(3, 5, 13, 10, 0, 0, 6.283); g.fill();
  g.rotate(a); g.strokeStyle = '#0b121a'; g.lineWidth = 1.6;
  g.fillStyle = sh; g.beginPath(); g.moveTo(2, -10); g.lineTo(14 + sw * 0.6, -9); g.lineTo(14 + sw * 0.6, -5); g.lineTo(2, -6); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(2, 10); g.lineTo(14 - sw * 0.6, 9); g.lineTo(14 - sw * 0.6, 5); g.lineTo(2, 6); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = sk; g.beginPath(); g.arc(15 + sw * 0.6, -7, 2.6, 0, 6.283); g.arc(15 - sw * 0.6, 7, 2.6, 0, 6.283); g.fill();
  g.fillStyle = sh; g.beginPath(); g.ellipse(bob * 0.3, 0, 10, 16, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(bob * 0.3 + 2, 0, 6, 11, 0, 0, 6.283); g.fill();
  g.fillStyle = sk; g.beginPath(); g.ellipse(7, 0, 4, 5.4, 0, 0, 6.283); g.fill();
  g.fillStyle = CIV_HAIR[(id * 7) % CIV_HAIR.length]; g.beginPath(); g.arc(0.5, 0, 7.6, 0, 6.283); g.fill(); g.stroke();
  g.restore();
}
var drawFighterJ0 = drawFighter;
drawFighter = function (f) {
  var me = G && G.f[MEI], ally = !!(me && (f.team === me.team || pactTeams(f.team, me.team)));
  if (f.disg && f.disg.civ && !ally && f.st !== 'dead') { jkCiv(ctx, f); return; }
  var d0 = f.def, sw = null;
  if (f.demon && f.st !== 'dead') sw = jkDemonDef(d0);
  else if (f.mimic && G.f[f.mimic.idx]) sw = G.f[f.mimic.idx].def;
  else if (f.disg && !f.disg.civ && !ally && G.f[f.disg.as]) sw = G.f[f.disg.as].def;
  if (sw) { f.def = sw; try { drawFighterJ0.apply(this, arguments); } finally { f.def = d0; } }
  else drawFighterJ0.apply(this, arguments);
  // his own side sees through it: a faint shimmer, and the face he wears
  if (f.disg && ally && f.st !== 'dead') {
    ctx.save(); ctx.globalAlpha = 0.45 + 0.25 * Math.sin(G.time * 5); ctx.strokeStyle = '#d9c8e8'; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.lineDashOffset = -G.time * 18;
    ctx.beginPath(); ctx.arc(f.x, f.y, FR + 9, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    if (f === me) { ctx.font = '700 12px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#e6d8f2'; ctx.fillText('AS ' + (f.disg.civ ? 'A PASSER-BY' : (G.f[f.disg.as] ? G.f[f.disg.as].def.name.split(' ')[0].toUpperCase() : 'SOMEONE')) + ' · ' + Math.max(0, Math.ceil(f.disg.until - G.time)), f.x, f.y - FR - 34); }
    ctx.restore();
  }
  if (f.mimic && f.st !== 'dead') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.2 * Math.sin(G.time * 13); ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x + (Math.random() - 0.5) * 3, f.y + (Math.random() - 0.5) * 3, FR + 3, 0, 6.283); ctx.stroke(); ctx.restore(); }
};
/* ---- From Hell on the ground ---- */
function jkVeins(h) {
  var key = Math.round(h.x) + ',' + Math.round(h.y); if (JK.veinKey === key && JK.veins) return JK.veins;
  var V = [], s = Math.round(h.x * 7 + h.y * 13);
  for (var i = 0; i < 15; i++) {
    var a = i * 0.419 + jkRnd(s + i) * 0.35, pts = [[0, 0]], r = 0, aa = a;
    while (r < h.R) { r += 40 + jkRnd(s + i * 31 + r) * 60; aa += (jkRnd(s + i * 17 + r) - 0.5) * 0.5; pts.push([Math.cos(aa) * r, Math.sin(aa) * r]); }
    V.push({ pts: pts, w: 1 + jkRnd(s + i * 3) * 1.6 });
    if (jkRnd(s + i * 5) < 0.7) { var bi = 2 + Math.floor(jkRnd(s + i * 9) * (pts.length - 3)), b0 = pts[Math.min(bi, pts.length - 1)], ba = aa + (jkRnd(s + i) < 0.5 ? 0.8 : -0.8), bp = [b0.slice()], br = Math.hypot(b0[0], b0[1]); for (var k = 0; k < 3; k++) { br += 40; bp.push([b0[0] + Math.cos(ba) * 50 * (k + 1), b0[1] + Math.sin(ba) * 50 * (k + 1)]); } V.push({ pts: bp, w: 0.8 }); }
  }
  JK.veinKey = key; JK.veins = V; return V;
}
function jkHell(g, h, r, life, al) {
  var x = h.x, y = h.y, t = G.time, V = jkVeins(h);
  g.save(); g.globalAlpha = al;
  g.beginPath(); for (var i = 0; i <= 72; i++) { var a = i / 72 * 6.283, rr = r * (1 + 0.035 * Math.sin(a * 7 + t * 0.8) + 0.02 * Math.sin(a * 13 - t)); if (i) g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(6,1,2,.94)'); gr.addColorStop(0.65, 'rgba(22,4,7,.9)'); gr.addColorStop(0.92, 'rgba(70,6,14,.85)'); gr.addColorStop(1, 'rgba(120,12,20,.5)');
  g.fillStyle = gr; g.fill(); g.save(); g.clip();
  // pools of molten blood
  for (var p = 0; p < 9; p++) { var pa = jkRnd(p * 3 + x) * 6.283, pd = jkRnd(p * 7 + y) * h.R * 0.85; if (pd > r - 20) continue; var px = x + Math.cos(pa) * pd, py = y + Math.sin(pa) * pd, pr = 18 + jkRnd(p) * 26, pg = g.createRadialGradient(px, py, 1, px, py, pr); pg.addColorStop(0, 'rgba(255,140,60,' + (0.55 + 0.25 * Math.sin(t * 2 + p)) + ')'); pg.addColorStop(0.5, 'rgba(190,20,24,.5)'); pg.addColorStop(1, 'rgba(90,0,10,0)'); g.fillStyle = pg; g.beginPath(); g.ellipse(px, py, pr, pr * 0.7, pa, 0, 6.283); g.fill(); }
  // the veins: a dim red bed and a burning core, pulsing outward
  g.lineCap = 'round'; g.lineJoin = 'round';
  V.forEach(function (v, vi) {
    g.beginPath(); var any = false; for (var k = 0; k < v.pts.length; k++) { var q = v.pts[k]; if (Math.hypot(q[0], q[1]) > r) break; if (k) g.lineTo(x + q[0], y + q[1]); else g.moveTo(x + q[0], y + q[1]); any = true; }
    if (!any) return; var pu = 0.55 + 0.45 * Math.sin(t * 3 - vi * 0.7);
    g.strokeStyle = 'rgba(150,10,20,' + (0.38 * pu) + ')'; g.lineWidth = 7 * v.w; g.stroke();
    g.strokeStyle = 'rgba(255,70,30,' + (0.62 * pu) + ')'; g.lineWidth = 2.2 * v.w; g.stroke();
    g.strokeStyle = 'rgba(255,210,140,' + (0.6 * pu) + ')'; g.lineWidth = 0.8; g.stroke();
  });
  // embers drifting up
  g.globalCompositeOperation = 'lighter';
  for (var e = 0; e < 40; e++) { var ea = jkRnd(e * 11 + 5) * 6.283, ed = Math.sqrt(jkRnd(e * 13 + 1)) * r, ph = (t * (0.25 + jkRnd(e) * 0.3) + jkRnd(e * 2)) % 1, ex = x + Math.cos(ea) * ed + Math.sin(t + e) * 6, ey = y + Math.sin(ea) * ed - ph * 60; g.fillStyle = 'rgba(255,' + (90 + Math.round(jkRnd(e) * 100)) + ',40,' + (0.8 * (1 - ph)) + ')'; g.beginPath(); g.arc(ex, ey, 1.4 + jkRnd(e * 3) * 1.8, 0, 6.283); g.fill(); }
  g.restore();
  // the edge: burning while it spreads, a slow red pulse after
  var grow = h.t < h.grow; g.globalCompositeOperation = 'lighter';
  g.strokeStyle = grow ? 'rgba(255,60,30,.75)' : 'rgba(170,20,30,' + (0.35 + 0.2 * Math.sin(t * 2.5)) + ')'; g.lineWidth = grow ? 12 : 4;
  g.beginPath(); g.arc(x, y, r, 0, 6.283); g.stroke();
  if (grow) { g.strokeStyle = 'rgba(255,200,120,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 3, 0, 6.283); g.stroke(); }
  g.restore();
  if (grow && Math.random() < 0.6) { var sa = Math.random() * 6.283; puffAt(x + Math.cos(sa) * r, y + Math.sin(sa) * r, '20,6,8', 22, 0.9, Math.cos(sa) * 40, Math.sin(sa) * 40 - 10, 0.5); }
  else if (!grow && Math.random() < 0.12) { var sb = Math.random() * 6.283; puffAt(x + Math.cos(sb) * r, y + Math.sin(sb) * r, '18,6,8', 18, 1.4, 0, -14, 0.35); }
}
var drawGroundFxJ0 = drawGroundFx;
drawGroundFx = function (g) {
  drawGroundFxJ0.apply(this, arguments);
  var h = G && G.fh;
  if (h) { JK.lastR = h.r; JK.lastH = { x: h.x, y: h.y, R: h.R, t: h.t, grow: h.grow }; var lf = h.life - h.t, al = lf < 1.2 ? Math.max(0, lf / 1.2) : 1; jkHell(g, h, Math.max(4, h.r), h.life, al);
    // the hell moans while it stands, to anyone near
    var me = G.f[MEI]; if (me && Math.hypot(me.x - h.x, me.y - h.y) < h.R + 500 && performance.now() > JK.moanT) { JK.moanT = performance.now() + 4200 + Math.random() * 2600; FX.snd('fhMoan', { x: h.x, y: h.y, idx: -3 }); } }
  else if (JK.fade) { var p = (performance.now() - JK.fade.t0) / 1400; if (p >= 1) JK.fade = null; else jkHell(g, JK.fade.h, JK.fade.r * (1 - p * 0.15), 1, 1 - p); }
};
/* ---- the demons of Natural Born Killers, ringing the one he holds ---- */
function jkGhosts(g, N) {
  var o = N.o, f = N.f, n = 7, p = N.t / N.hold, fin = clamp(p / 0.35, 0, 1), I = IMG.jack_demon && IMG.jack_demon.body, t = G.time;
  g.save();
  for (var i = 0; i < n; i++) {
    var a = i / n * 6.283 + t * 0.35, gx = o.x + Math.cos(a) * 125, gy = o.y + Math.sin(a) * 125, fa = Math.atan2(o.y - gy, o.x - gx);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.55 * fin;
    var hg = g.createRadialGradient(gx, gy, 2, gx, gy, 46); hg.addColorStop(0, 'rgba(255,40,40,.75)'); hg.addColorStop(1, 'rgba(120,0,10,0)'); g.fillStyle = hg; g.beginPath(); g.arc(gx, gy, 46, 0, 6.283); g.fill();
    if (I && weaponOK(I)) { g.save(); g.translate(gx, gy); g.rotate(fa); g.globalAlpha = 0.75 * fin; g.drawImage(I.im, I.x * 0.9, I.y * 0.9, I.w * 0.9, I.h * 0.9); g.restore(); }
    if (p > 0.35) { // the beams: thin and flickering, then a burning line
      var bp = clamp((p - 0.35) / 0.65, 0, 1), fl = 0.7 + 0.3 * Math.random(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,30,40,' + (0.35 + 0.45 * bp) * fl + ')'; g.lineWidth = 2 + 9 * bp; g.beginPath(); g.moveTo(gx + Math.cos(fa) * 20, gy + Math.sin(fa) * 20); g.lineTo(o.x, o.y); g.stroke();
      g.strokeStyle = 'rgba(255,230,200,' + (0.25 + 0.6 * bp) * fl + ')'; g.lineWidth = 1 + 3 * bp; g.stroke();
    }
  }
  if (p > 0.35) { var cp = clamp((p - 0.35) / 0.65, 0, 1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; var cg = g.createRadialGradient(o.x, o.y, 2, o.x, o.y, 30 + 40 * cp); cg.addColorStop(0, 'rgba(255,240,220,' + (0.5 + 0.5 * cp) + ')'); cg.addColorStop(0.4, 'rgba(255,60,40,' + 0.6 * cp + ')'); cg.addColorStop(1, 'rgba(160,0,20,0)'); g.fillStyle = cg; g.beginPath(); g.arc(o.x, o.y, 30 + 40 * cp, 0, 6.283); g.fill(); }
  g.restore();
}
var drawFighterFxJ0 = drawFighterFx;
drawFighterFx = function (g, f) {
  drawFighterFxJ0.apply(this, arguments);
  if (f.demon && f.st !== 'dead') { // a red heat around the demon, and smoke curling off it
    g.save(); g.globalCompositeOperation = 'lighter'; var dg = g.createRadialGradient(f.x, f.y, 10, f.x, f.y, 62); dg.addColorStop(0, 'rgba(180,20,24,.28)'); dg.addColorStop(1, 'rgba(120,0,10,0)'); g.fillStyle = dg; g.beginPath(); g.arc(f.x, f.y, 62, 0, 6.283); g.fill(); g.restore();
    if (Math.random() < 0.25) puffAt(f.x + (Math.random() - 0.5) * 40, f.y + (Math.random() - 0.5) * 40, '16,4,6', 12, 0.8, 0, -18, 0.4);
  }
  if (G.nbk && G.nbk.o === f) jkGhosts(g, G.nbk);
};
/* ---- moments ---- */
var fxJ0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name === 'fromHell') { ringFx(x, y, 10, 260, '#ff3a24', 0.7, 8); ringFx(x, y, 10, 420, '#7a0a14', 1.1, 5, 0.12); burst(x, y, 30, '#ff5a30', 260, 0.8); for (var i = 0; i < 14; i++) { var a = i * 0.449; puffAt(x + Math.cos(a) * 30, y + Math.sin(a) * 30, '18,4,6', 30, 1.2, Math.cos(a) * 120, Math.sin(a) * 120, 0.6); }
    vfx(0.5, function (g, p) { g.save(); g.globalCompositeOperation = 'lighter'; var fg = g.createRadialGradient(x, y, 4, x, y, 180); fg.addColorStop(0, 'rgba(255,80,50,' + 0.7 * (1 - p) + ')'); fg.addColorStop(1, 'rgba(120,0,10,0)'); g.fillStyle = fg; g.beginPath(); g.arc(x, y, 180, 0, 6.283); g.fill(); g.restore(); });
    if (f && f === G.f[MEI] && !JK.told) { JK.told = true; setTimeout(function () { if (G && G.fh) FX.banner('Natural Born Killers', 'Fight inside the hell to fill your bar again, then press NP to grab', f); }, 1400); }
    return; }
  if (name === 'fromHellEnd') { if (JK.lastH) JK.fade = { h: JK.lastH, r: JK.lastR, t0: performance.now() }; ringFx(x, y, JK.lastR * 0.9, JK.lastR * 1.05, '#7a0a14', 0.8, 4); return; }
  if (name === 'nbk') { var N = G.nbk; if (N) for (var j = 0; j < 7; j++) { var ga = j / 7 * 6.283; puffAt(x + Math.cos(ga) * 125, y + Math.sin(ga) * 125, '30,6,10', 26, 0.9, 0, -10, 0.55); } return; }
  if (name === 'nbkBlast') { ringFx(x, y, 10, 230, '#fff0e0', 0.35, 10); ringFx(x, y, 10, 300, '#ff3a24', 0.6, 7, 0.05); ringFx(x, y, 10, 380, '#7a0a14', 0.9, 4, 0.12); burst(x, y, 44, '#ff6a30', 380, 0.9); burst(x, y, 20, '#fff0d0', 240, 0.5);
    if (typeof rocks === 'function') rocks(x, y, 14, 300, '#2a1014', 6); decal('crater', x, y, { life: 12, r: 70 }); decal('scorch', x, y, { life: 12, r: 110 });
    vfx(0.4, function (g, p) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,235,220,' + (0.85 * (1 - p)) + ')'; g.beginPath(); g.arc(x, y, 90 + 80 * p, 0, 6.283); g.fill(); g.restore(); });
    for (var k = 0; k < 10; k++) { var ka = k * 0.628; puffAt(x + Math.cos(ka) * 40, y + Math.sin(ka) * 40, '26,8,10', 34, 1.4, Math.cos(ka) * 160, Math.sin(ka) * 160, 0.6); } return; }
  if (name === 'nbkBreak') { for (var b = 0; b < 7; b++) { var bb = b / 7 * 6.283; puffAt(x + Math.cos(bb) * 125, y + Math.sin(bb) * 125, '30,6,10', 20, 0.6, Math.cos(bb) * 60, Math.sin(bb) * 60, 0.5); } return; }
  if (name === 'disguise') { for (var d = 0; d < 12; d++) { var da = d * 0.524; puffAt(x + Math.cos(da) * 18, y + Math.sin(da) * 18, '24,20,30', 20, 0.9, Math.cos(da + 1.2) * 70, Math.sin(da + 1.2) * 70, 0.55); } burst(x, y, 8, '#a3242f', 90, 0.5); return; }
  if (name === 'unmask') { slashFx(x, y, 0.8, 70, 0, '200,30,40', 0.35, 4); slashFx(x, y, -0.8, 70, 0, '200,30,40', 0.35, 4); for (var u = 0; u < 8; u++) puffAt(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 30, '24,20,30', 16, 0.6, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80, 0.5); return; }
  return fxJ0.apply(this, arguments);
};
/* ---- his strings' finisher look, and wind-ups ---- */
FIN2.jack = {
  w: function (g, f, p) { if (Math.random() < 0.5) puffAt(f.x + (Math.random() - 0.5) * 40, f.y + (Math.random() - 0.5) * 40, '40,38,46', 14 + 10 * p, 0.6, 0, -6, 0.35); g.save(); g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 2; i++) { var s = i ? 1 : -1, tip = { x: f.x + Math.cos(f.face + s * 0.4) * 46, y: f.y + Math.sin(f.face + s * 0.4) * 46 }; g.fillStyle = 'rgba(255,90,90,' + 0.7 * p + ')'; g.beginPath(); g.arc(tip.x, tip.y, 2 + 3 * p, 0, 6.283); g.fill(); } g.restore(); },
  s: function (f, x, y, c, s) { var cx = x + c * 90, cy = y + s * 90; for (var i = 0; i < 5; i++) (function (i) { setTimeout(function () { if (G) slashFx(cx + (Math.random() - 0.5) * 20, cy + (Math.random() - 0.5) * 20, f.face + (i % 2 ? 1 : -1) * (0.6 + Math.random() * 0.5), 120, 0, '210,30,44', 0.3, 5); }, i * 75); })(i); decal('blood', cx, cy, { life: 8 }); }
};
AN.jack = {
  sw: function (g, f, p) { if (Math.random() < 0.5) { var a = Math.random() * 6.283; puffAt(f.x + Math.cos(a) * 26, f.y + Math.sin(a) * 26, '24,20,30', 14, 0.5, Math.cos(a + 1.5) * 50, Math.sin(a + 1.5) * 50, 0.45); } },
  nw: function (g, f, p) {
    if (f.act && f.act.kind === 'nbk') { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,40,40,' + 0.6 * p + ')'; g.lineWidth = 3; for (var i = -1; i <= 1; i++) { g.beginPath(); g.arc(f.x, f.y, 40 + 30 * p, f.face + i * 0.3 - 0.12, f.face + i * 0.3 + 0.12); g.stroke(); } g.restore(); return; }
    // the hell gathers under him before it spreads: darkness, the first cracks, embers rising
    g.save(); var r = 30 + 70 * p, dg = g.createRadialGradient(f.x, f.y, 4, f.x, f.y, r); dg.addColorStop(0, 'rgba(6,1,2,' + 0.8 * p + ')'); dg.addColorStop(1, 'rgba(60,4,10,0)'); g.fillStyle = dg; g.beginPath(); g.arc(f.x, f.y, r, 0, 6.283); g.fill();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,60,30,' + 0.8 * p + ')'; g.lineWidth = 2; for (var k = 0; k < 6; k++) { var a = k * 1.047 + 0.3; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(a) * r * 0.9, f.y + Math.sin(a) * r * 0.9); g.stroke(); } g.restore();
    if (Math.random() < 0.8) burst(f.x + (Math.random() - 0.5) * r, f.y + (Math.random() - 0.5) * r, 1, '#ff5a30', 40, 0.7);
  }
};
// the NP button names what it will do now
var hudJ0 = hud;
hud = function () {
  hudJ0.apply(this, arguments);
  var a = G && G.f[MEI]; if (!a || !a.A || !a.A.nbk) return;
  var np = document.querySelector('.b[data-b="np"]'); if (!np) return;
  if (jackFH(a)) np.firstChild.textContent = a.mom >= 100 ? 'NBK' : 'Hell';
};
/* ---- sounds ---- */
HEAR.unshift([/^(fromHell|fhMoan|nbkBlast|nbkRise)/, 3000]);
// a voice: a bright tone through a woman's vowel formants ('ah' sliding to 'oo'), with a slow vibrato that widens as it wails
function jkVoice(o, out, wet, t, f0, f1, f2, dur, peak, vib) {
  var ac = o.ac, os = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
  os.type = 'sawtooth'; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.24); os.frequency.setValueAtTime(f1, t + dur * 0.4); os.frequency.exponentialRampToValueAtTime(f2, t + dur);
  lfo.type = 'sine'; lfo.frequency.setValueAtTime(4.4, t); lfo.frequency.linearRampToValueAtTime(6.4, t + dur); lg.gain.setValueAtTime(f1 * 0.004, t); lg.gain.linearRampToValueAtTime(f1 * vib, t + dur * 0.55); lfo.connect(lg); lg.connect(os.frequency);
  [[880, 400, 1, 8], [1250, 820, 0.6, 10], [2900, 2350, 0.3, 14], [3600, 3100, 0.12, 16]].forEach(function (F) {
    var bp = ac.createBiquadFilter(), fg = ac.createGain(); bp.type = 'bandpass'; bp.Q.value = F[3]; bp.frequency.setValueAtTime(F[0], t); bp.frequency.setValueAtTime(F[0], t + dur * 0.35); bp.frequency.exponentialRampToValueAtTime(F[1], t + dur);
    fg.gain.value = F[2] * 4; os.connect(bp); bp.connect(fg); fg.connect(g);
  });
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.2); g.gain.setValueAtTime(peak, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out); if (wet) g.connect(wet); os.start(t); lfo.start(t); os.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
// a hall of echoes for the voices: a delay that feeds back through a dark filter and dies away after the cry
function jkHall(o, out, t, dur, fbk) {
  var ac = o.ac, d = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(), wet = ac.createGain();
  d.delayTime.value = 0.23; lp.type = 'lowpass'; lp.frequency.value = 2000; fb.gain.setValueAtTime(fbk || 0.46, t); fb.gain.setValueAtTime(fbk || 0.46, t + dur); fb.gain.linearRampToValueAtTime(0, t + dur + 1.6);
  wet.gain.value = 0.55; d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(out); return d;
}
// a scream: a sawtooth driven through a soft clipper (the rasp of a torn throat), then bright 'eh' to 'ee' formants; it shrieks up
// fast, holds with a wide, quick vibrato, and breaks downward
var JK_CLIP = null;
function jkClip(ac) { if (JK_CLIP) return JK_CLIP; var n = 1024, c = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * 3.2); } JK_CLIP = c; return c; }
function jkScream(o, out, wet, t, f0, f1, f2, dur, peak, det) {
  var ac = o.ac, os = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), ws = ac.createWaveShaper(), pre = ac.createGain(), g = ac.createGain();
  os.type = 'sawtooth'; os.detune.value = det || 0;
  os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.12); os.frequency.setValueAtTime(f1, t + dur * 0.45); os.frequency.exponentialRampToValueAtTime(f2, t + dur);
  lfo.frequency.setValueAtTime(7.5, t); lfo.frequency.linearRampToValueAtTime(9.5, t + dur); lg.gain.setValueAtTime(f1 * 0.012, t); lg.gain.linearRampToValueAtTime(f1 * 0.045, t + dur * 0.4); lfo.connect(lg); lg.connect(os.frequency);
  pre.gain.value = 2.2; ws.curve = jkClip(ac); ws.oversample = '2x'; os.connect(pre); pre.connect(ws);
  [[650, 520, 1, 6], [2300, 2700, 0.9, 9], [3200, 3500, 0.55, 12], [4400, 4600, 0.25, 14]].forEach(function (F) {
    var bp = ac.createBiquadFilter(), fg = ac.createGain(); bp.type = 'bandpass'; bp.Q.value = F[3]; bp.frequency.setValueAtTime(F[0], t); bp.frequency.linearRampToValueAtTime(F[1], t + dur * 0.5);
    fg.gain.value = F[2] * 3; ws.connect(bp); bp.connect(fg); fg.connect(g);
  });
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.06); g.gain.setValueAtTime(peak, t + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out); if (wet) g.connect(wet); os.start(t); lfo.start(t); os.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
// a shriek, measured from the owner's reference (Nov 29): not a buzzing vowel but a near-pure, piercing high tone (the second
// harmonic some 18 dB down) that swoops into its pitch in a tenth of a second, then holds almost still with a slight 4.5 Hz waver
// (about half a percent) and a slow droop, a breath of rasp riding at its own pitch
var JK_SHRIEK = null;
function jkWave(ac, h2) { var k = Math.round((h2 || 0.13) * 100); JK_SHRIEK = JK_SHRIEK && JK_SHRIEK.ac === ac ? JK_SHRIEK : { ac: ac }; if (JK_SHRIEK[k]) return JK_SHRIEK[k]; var re = new Float32Array([0, 0, 0, 0, 0, 0]), im = new Float32Array([0, 1, k / 100, k / 200, k / 400, k / 700]); return (JK_SHRIEK[k] = ac.createPeriodicWave(re, im)); }
function jkShriek(o, out, wet, t, f0, fA, fB, dur, peak, rasp, h2) {
  var ac = o.ac, os = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), trm = ac.createOscillator(), tg = ac.createGain(), g = ac.createGain(), am = ac.createGain();
  os.setPeriodicWave(jkWave(ac, h2));
  os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(fA, t + 0.13); os.frequency.exponentialRampToValueAtTime(fB, t + dur);
  lfo.frequency.value = 4.3 + Math.random() * 0.5; lg.gain.value = fA * 0.005; lfo.connect(lg); lg.connect(os.frequency);
  trm.frequency.value = 5.1 + Math.random(); tg.gain.value = 0.12; am.gain.value = 0.88; trm.connect(tg); tg.connect(am.gain); // a faint throb in loudness
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.09); g.gain.setValueAtTime(peak, t + dur - 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  os.connect(am); am.connect(g); g.connect(out); if (wet) g.connect(wet);
  os.start(t); lfo.start(t); trm.start(t); os.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05); trm.stop(t + dur + 0.05);
  if (rasp) { var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 9; bp.frequency.setValueAtTime(fA, t); bp.frequency.exponentialRampToValueAtTime(fB, t + dur); noiseThrough(o, bp, out, t, dur, peak * rasp); }
}
// a stretch of white noise through a given filter (the rasp under each voice)
function noiseThrough(o, filt, out, t, dur, peak) {
  var ac = o.ac, n = Math.ceil(ac.sampleRate * Math.min(dur + 0.1, 10)), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  var src = ac.createBufferSource(), g = ac.createGain(); src.buffer = b; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.1); g.gain.setValueAtTime(peak, t + dur - 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  var fs = [].concat(filt), lp = o.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; fs.push(lp); src.connect(fs[0]); for (var k = 1; k < fs.length; k++) fs[k - 1].connect(fs[k]); fs[fs.length - 1].connect(g); g.connect(out); src.start(t); src.stop(t + dur + 0.05);
}
// From Hell, after the owner's reference: a blow of breath and stone, then a chorus of shrieking women rising one over another
// for some eight seconds, each a steady piercing note in a dissonant cluster (about 1330, 2110, 2400 and 1930 Hz: a minor sixth,
// a minor seventh and a tritone over the lowest), entering in turn and overlapping, over a hiss of torn breath and a low rumble
SND.fromHell = function (o, out, t) {
  var wet = jkHall(o, out, t, 8.6, 0.3); wet.delayTime.value = 0.11;
  // the opening blow: a burst of breath and grit across the whole range, a second long
  noise(o, out, t, 'bandpass', 700, 2600, 1.0, 0.36, 0.01, 0.45); noise(o, out, t, 'highpass', 3000, 5000, 0.6, 0.05, 0.01, 0.7); noise(o, out, t, 'lowpass', 600, 120, 0.9, 0.34, 0.01, 1); bass(o, out, t, 70, 30, 1.2, 0.5, 1.2);
  jkShriek(o, out, wet, t + 0.95, 1270, 1335, 1322, 7.9, 0.085, 0.9, 0.08);
  jkShriek(o, out, wet, t + 1.15, 2010, 2128, 2088, 3.6, 0.13, 0.9, 0.3);
  jkShriek(o, out, wet, t + 4.6, 2310, 2480, 2402, 3.3, 0.12, 0.9, 0.04);
  jkShriek(o, out, wet, t + 7.0, 1790, 1935, 1945, 1.9, 0.08, 0.8, 0.1);
  // torn breath under the chorus, thick from 300 Hz up to 3 kHz
  var hb = o.ac.createBiquadFilter(); hb.type = 'bandpass'; hb.frequency.value = 600; hb.Q.value = 0.5; noiseThrough(o, hb, out, t + 0.3, 8.4, 0.3);
  var hb2 = o.ac.createBiquadFilter(); hb2.type = 'bandpass'; hb2.frequency.value = 1900; hb2.Q.value = 0.9; noiseThrough(o, hb2, out, t + 0.3, 8.4, 0.06);
  noise(o, out, t + 0.2, 'lowpass', 280, 90, 8.6, 0.13, 0.6, 1); bass(o, out, t + 0.4, 46, 36, 8.2, 0.12, 1.1); // the ground's rumble
};
// while it stands: a softer moan from below
SND.fhMoan = function (o, out, t) { var wet = jkHall(o, out, t, 1.6, 0.25); wet.delayTime.value = 0.12; jkScream(o, out, wet, t, 700, 1050, 520, 1.6, 0.06, 0); noise(o, out, t, 'lowpass', 300, 60, 2, 0.08, 0.5, 1); };
// the cast: a heartbeat quickening under a drone, and the first breath of the wail; Natural Born Killers' wind-up is a hiss of claws
NPC.jack = function (o, out, t, w, a) {
  if (a && a.kind === 'nbk') { noise(o, out, t, 'highpass', 2000, 6000, w, 0.18, 0, 1, true); tone(o, out, t, 'sawtooth', 90, 60, w, 0.08, 0.05); return; }
  thumps(o, out, t, 6, w, 70, 40, 0.5, true); toneUp(o, out, t, 'sawtooth', 45, 70, w, 0.1); noise(o, out, t, 'bandpass', 600, 1800, w, 0.08, 0, 4, true);
};
SND['npfire:jack'] = function (o, out, t, P) { if (P && P.a && P.a.kind === 'nbk') { noise(o, out, t, 'bandpass', 1200, 300, 0.25, 0.4, 0.004, 2); SB.dark(o, out, t, 1.2); } };
// the demons rise: whispers all round, a whine rising toward the burst
SND.nbkRise = function (o, out, t) {
  var wet = jkHall(o, out, t, 1.6, 0.35);
  for (var i = 0; i < 7; i++) { var tt = t + i * 0.09, fq = 900 + i * 260; noise(o, wet, tt, 'bandpass', fq, fq * 1.4, 0.5, 0.09, 0.08, 6); noise(o, out, tt, 'bandpass', fq * 1.2, fq, 0.4, 0.05, 0.05, 8); }
  toneUp(o, out, t + 0.4, 'sine', 300, 1900, 1.1, 0.12); toneUp(o, out, t + 0.4, 'sawtooth', 150, 950, 1.1, 0.05);
  jkVoice(o, out, wet, t + 0.3, 520, 700, 650, 1.2, 0.04, 0.02);
};
SND.nbkBlast = function (o, out, t) { SB.quake(o, out, t, 1.1); bass(o, out, t, 70, 22, 1.4, 0.9, 1.3); noise(o, out, t, 'highpass', 1500, 6000, 0.3, 0.6, 0.002, 1); shatter(o, out, t + 0.05, 0.3); noise(o, out, t + 0.1, 'lowpass', 2200, 100, 1.4, 0.5, 0.01, 0.8); };
// A Thousand Faces: a coat swept round, a breath of fog; the face tearing away
SND['skill:jack'] = function (o, out, t) { noise(o, out, t, 'bandpass', 2600, 500, 0.45, 0.7, 0.02, 1.4); noise(o, out, t + 0.1, 'lowpass', 900, 200, 0.5, 0.4, 0.08, 1); tone(o, out, t + 0.05, 'sine', 180, 120, 0.4, 0.12, 0.08); };
SND.unmask = function (o, out, t) { noise(o, out, t, 'highpass', 3000, 7000, 0.12, 0.45, 0.002, 1); tone(o, out, t, 'sawtooth', 300, 90, 0.25, 0.12, 0.004); };
SND['fin:jack'] = function (o, out, t) { for (var i = 0; i < 5; i++) { noise(o, out, t + i * 0.075, 'highpass', 3200, 9000, 0.07, 0.35, 0.002, 0.8); ringS(o, out, t + i * 0.075, [2400 + i * 120, 3600], 0.25, 0.05); } noise(o, out, t + 0.35, 'bandpass', 600, 200, 0.4, 0.2, 0.01, 1.5); };
/* ---- his voice (original lines), the pairs that answer him, and the King's table ---- */
LINES.jack = { summon: ['Berserker. Or so the Grail calls me. Which face would you like me to wear, Master?', 'Good evening. I am the answer to a question nobody ever settled. Shall we begin?'],
  engage: ['Have we met? You have, you just did not know it was me.', 'Hush. The fog is listening.', 'Every story ends in Whitechapel.', 'Good evening. Do forgive the knife.', 'You looked so sure of yourself. I envy that.'],
  kill: ['Another letter for the papers.', 'From hell, with my regards.', 'Quietly now.', 'They will write about you. Badly, I expect.'],
  np: ['Down we go. From Hell!', 'Mother of us all, open up.', 'Let the street remember what it was.'],
  low: ['Not yet. I still don\u2019t know who I am.', 'This body is borrowed. I would rather not return it broken.'],
  masterdown: ['Master...? Then whose story am I now?', 'Gone. And I never learned your real face either.'],
  contract: ['A new hand on the leash. Very well, I will be your story now.', 'Another name to serve. Show me who you are, and I will show you who I could be.'],
  plan_hunt: ['I know which way they went. I would have gone the same way.', 'Their trail is warm. Let us cool it.'], plan_invade: ['Their door is unguarded. How trusting.', 'A house with its guardian away. I know this story.'],
  plan_watch: ['We wait by the lamp. Everyone walks under a lamp eventually.', 'Patience. The fog does half the work.'], plan_defend: ['Let them come into the dark. I live here.'] };
PACT_LINES.jack = { offer: 'A gentlemen\u2019s agreement, until the sun comes up?', yes: 'Charming. I shall keep my knife in my pocket.', no: 'Pity. I do so prefer company.', brk: 'You knew what I was when you shook my hand.' };
TRUCE_PAIRS['hassan|jack'] = ['jack', 'Two men without faces at the same table. How fitting.', 'Keep your hands where I can see them.'];
TRUCE_PAIRS['caren|jack'] = ['caren', 'My wounds will not stop bleeding while you stand there.', 'Then I shall stand a little further away, Sister.'];
// downtime: Jack talks with any master
DOWN_PAIRS['*|jack'] = [[['s', 'Master, which face do you prefer? I could be anyone tonight.'], ['m', 'Just be the one who wins.'], ['s', 'Ah. That one is the hardest to find.']],
  [['m', 'Were you really him? The one from Whitechapel?'], ['s', 'I am every answer anyone ever gave to that question.'], ['s', 'Some of them are rather unkind.']],
  [['s', 'Listen. The fog is coming in.'], ['m', 'There is no fog.'], ['s', 'There will be.']],
  [['m', 'Why do you want to know who you were?'], ['s', 'Because everyone else decided for me.']],
  [['s', 'You hold your shoulders like a soldier, Master. Or like someone hiding a soldier.'], ['m', 'Stop reading me.'], ['s', 'Forgive me. Old habit. Many old habits.']]];
KILLQ['jack>caren'] = 'Your wounds saw me coming. They did not save you.';
KILLQ['jack>hassan'] = 'Two men without faces. Only one of us needed it.';
KILLQ['hassan>jack'] = 'You wore too many faces to keep one.';
MORE_PAIRS['jack>hassan'] = ['You gave your face away. I never had one.', 'Then neither of us will be mourned.'];
MORE_PAIRS['jack>caren'] = ['Your skin is bleeding, Sister. Is that for me?', 'It always bleeds for things like you.'];
MORE_PAIRS['caren>jack'] = ['Whatever face you wear, my wounds know you.', 'How rude, to look at a gentleman like that.'];
MORE_PAIRS['jack>emiya'] = ['Steel, steel, nothing but steel inside you.', 'And nothing at all inside you.'];
MORE_PAIRS['jack>gilgamesh'] = ['A king! Shall I wear your face for a while?', 'Try it, mongrel, and I will flay the borrowed skin off you.'];
MORE_PAIRS['jack>caerwyn'] = ['A girl pretending to be a king. How quaint.', 'And you pretend to be a man. Draw.'];
HESIT['jack>sakura'] = ['...You smell of something worse than me.', '...'];
BANQ_SCRIPTS.unshift({ need: ['iskandar', 'jack'], lines: [['iskandar', 'And you, the one in the coat. Come, drink. What is your wish?'], ['jack', 'To learn whose face is under mine, King.'], ['iskandar', 'Ha! A man who does not know himself is a man with every road still open.'], ['jack', 'Or none at all.']] });
TN_TIPS.jack = 'From Hell spreads round him and makes him a demon: walk out of the circle. With a full bar inside it he grabs: dodge the reach.';
/* ---- at his ease, a gentleman with a cane: the knife goes into the coat when he is calm (the same rule that lowers others'
   weapons) and a cane takes its place; held upright, from above it is only the silver knob and a sliver of shaft ---- */
var drawWeaponJ0 = drawWeapon;
drawWeapon = function (f) {
  if (f.def.id !== 'jack' || f.st === 'dead') return drawWeaponJ0.apply(this, arguments);
  var dt = Math.min(0.1, Math.max(0, performance.now() / 1000 - (f._jkT || performance.now() / 1000))); f._jkT = performance.now() / 1000;
  var busy = lookBusy(f); if (busy) f._lkBusy = G.time;
  var foe = f.foe && f.foe.st !== 'dead' && (G.mode !== 'war' || knowsExact(f, f.foe)) ? f.foe : null;
  var calm = !busy && f.st === 'idle' && G.time - (f._lkBusy || -99) > LOOK.calm && !(foe && dist(f, foe) < LOOK.near) && !(G.mode !== 'war' && foe);
  var was = f._jr || 0; f._jr = calm ? Math.min(1, was + dt * 2) : Math.max(0, was - dt * 9);
  if ((was < 0.5) !== (f._jr < 0.5)) { var hp0 = locOf(f, 24, 9); puffAt(hp0.x, hp0.y, '30,26,34', 9, 0.4, 0, -8, 0.4); }
  if (f._jr < 0.5) return drawWeaponJ0.apply(this, arguments);
  var h = locOf(f, 23, 9), tip = locOf(f, 31, 11), a0 = ctx.globalAlpha;
  ctx.save(); ctx.globalAlpha = a0;
  ctx.strokeStyle = '#0b0a0e'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#2a2026'; ctx.lineWidth = 3; ctx.stroke();
  var kg = ctx.createRadialGradient(h.x - 1.5, h.y - 1.5, 0.5, h.x, h.y, 5); kg.addColorStop(0, '#ffffff'); kg.addColorStop(0.5, '#c9d0d6'); kg.addColorStop(1, '#6e767e');
  ctx.fillStyle = kg; ctx.strokeStyle = '#0b121a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(h.x, h.y, 4.6, 0, 6.283); ctx.fill(); ctx.stroke();
  ctx.restore();
};
