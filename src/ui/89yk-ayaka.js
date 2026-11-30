/* ---- Ayaka Sajyou: looks, sounds and voice (engine in 78-ayaka) ----
   Black feathers for her magecraft; the girl in the red hood who rises between her and whoever closes on her (a flickering,
   blood-dark apparition, a red shock and a stain on the ground) and the terror it leaves (the victims tremble, a red hood hangs
   over them); her resolve (black feathers bursting white and gold, a thread of light to her servant, a glow on its weapon). */
var AY = { gold: '255,214,120', red: '200,24,36' };
// a black feather in flight, its vane catching a violet sheen
var drawProjXAY0 = drawProjX;
drawProjX = function (g, p, a) {
  if (p.a.shape !== 'feather') return drawProjXAY0.apply(this, arguments);
  var sz = (p.a.size || 4) / 4, fl = Math.sin(G.time * 40 + p.x * 0.05) * 0.12, gold = p.owner && p.owner.resN > 0;
  g.save(); g.translate(p.x, p.y); g.rotate(a + fl); g.scale(sz, sz);
  g.strokeStyle = gold ? 'rgba(' + AY.gold + ',.35)' : 'rgba(40,20,60,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, 0); g.lineTo(-12, 0); g.stroke();
  g.fillStyle = '#16121c'; g.strokeStyle = '#05040a'; g.lineWidth = 0.8;
  g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(2, -5.5, -12, -3); g.lineTo(-14, 0); g.lineTo(-12, 3); g.quadraticCurveTo(2, 5.5, 8, 0); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = gold ? 'rgba(' + AY.gold + ',.9)' : 'rgba(150,110,200,.7)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-16, 0); g.lineTo(9, 0); g.stroke();
  g.strokeStyle = 'rgba(120,90,170,.45)'; g.lineWidth = 0.6; for (var i = -2; i <= 2; i++) { if (!i) continue; g.beginPath(); g.moveTo(-8 + Math.abs(i) * 2, 0); g.lineTo(-11 + Math.abs(i) * 3, i * 1.4); g.stroke(); }
  g.restore();
  if (Math.random() < 0.25) parts.push({ x: p.x, y: p.y, vx: -p.vx * 0.04 + (Math.random() - 0.5) * 30, vy: -p.vy * 0.04 + (Math.random() - 0.5) * 30, t: 0, life: 0.4, col: gold ? '#ffd67a' : '#2a1e38' });
  return true;
};
/* the girl in the red hood, seen from above: a hooded red cloak, pale hands, a trail of blood; she flickers */
function ayGirl(g, x, y, face, a, tt) {
  if (a <= 0) return; var jx = (Math.random() - 0.5) * 4 * (tt < 0.25 ? 1 : 0.4), jy = (Math.random() - 0.5) * 4 * (tt < 0.25 ? 1 : 0.4);
  if (Math.random() < 0.12) return; // a flicker where she is simply not there
  g.save(); g.globalAlpha = a; g.translate(x + jx, y + jy); g.rotate(face);
  var sh = g.createRadialGradient(0, 0, 4, 0, 0, 46); sh.addColorStop(0, 'rgba(60,0,6,.55)'); sh.addColorStop(1, 'rgba(60,0,6,0)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, 46, 0, 6.283); g.fill();
  // the cloak spreading behind, ragged at the hem
  g.fillStyle = '#9c0f1c'; g.strokeStyle = '#3a0408'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(4, -9);
  for (var i = 0; i <= 8; i++) { var an = -1.25 + i * (2.5 / 8), r = 20 + (i % 2 ? 4 : 0) + Math.sin(tt * 9 + i) * 1.5; g.lineTo(-Math.cos(an) * r * 0.9 - 4, Math.sin(an) * r); }
  g.lineTo(4, 9); g.closePath(); g.fill(); g.stroke();
  // the hood, drawn up, the face hidden in its shadow
  var hg = g.createRadialGradient(2, -2, 1, 0, 0, 10); hg.addColorStop(0, '#c4202e'); hg.addColorStop(1, '#6a0812'); g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, 10, 9, 0, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#0a0204'; g.beginPath(); g.ellipse(6.5, 0, 3.4, 5.4, 0, 0, 6.283); g.fill();
  g.fillStyle = 'rgba(255,40,40,.85)'; g.beginPath(); g.arc(7.6, -1.8, 0.9, 0, 6.283); g.arc(7.6, 1.8, 0.9, 0, 6.283); g.fill(); // two points of light where eyes should be
  // pale little hands reaching out, blood on them
  g.fillStyle = '#efe6e0'; g.beginPath(); g.arc(13, -7, 2.6, 0, 6.283); g.arc(13, 7, 2.6, 0, 6.283); g.fill(); g.fillStyle = '#8a0a14'; g.beginPath(); g.arc(14, -6.4, 1.1, 0, 6.283); g.arc(14.2, 7.6, 1.1, 0, 6.283); g.fill();
  g.restore();
}
var drawFighterAY0 = drawFighter;
drawFighter = function (f) {
  if (f.fearT > 0 && f.st !== 'dead') { var k = Math.min(1, f.fearT / 0.6) * 2.4; ctx.save(); ctx.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k); var r = drawFighterAY0.apply(this, arguments); ctx.restore(); return r; }
  return drawFighterAY0.apply(this, arguments);
};
var drawFighterFxAY0 = drawFighterFx;
drawFighterFx = function (g, f) {
  drawFighterFxAY0.apply(this, arguments);
  if (f.st === 'dead' || !visL(f)) return;
  // terror: a cold red ring, trembling lines, and the hood hanging over them, fading
  if (f.fearT > 0) { var q = Math.min(1, f.fearT / 0.8);
    g.save(); g.strokeStyle = 'rgba(' + AY.red + ',' + 0.5 * q + ')'; g.lineWidth = 2; g.setLineDash([3, 5]); g.beginPath(); g.arc(f.x, f.y, 30 + Math.sin(G.time * 30) * 2, 0, 6.283); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,230,230,' + 0.6 * q + ')'; g.lineWidth = 1.3; for (var i = 0; i < 4; i++) { var an = i * 1.57 + 0.4, j = Math.sin(G.time * 50 + i) * 2; g.beginPath(); g.moveTo(f.x + Math.cos(an) * (34 + j), f.y + Math.sin(an) * (34 + j)); g.lineTo(f.x + Math.cos(an) * (42 + j), f.y + Math.sin(an) * (42 + j)); g.stroke(); }
    g.restore();
    if (f.fearT > 0.5) { var by = G.f[f.fearBy], ba = by ? angTo(f, by) : f.face; ayGirl(g, f.x - Math.cos(ba) * 2 - Math.sin(ba) * 30, f.y - Math.sin(ba) * 2 + Math.cos(ba) * 30, ba + Math.PI, 0.35 * q, G.time); }
  }
  // her resolve: a pale gold aura and feathers turning to light round her; her servant's weapon burns with it
  if (f.resN > 0) { var hand = locOf(f, 22, 12), pulse = 0.5 + 0.5 * Math.sin(G.time * 6);
    g.save(); g.globalCompositeOperation = 'lighter'; var ag = g.createRadialGradient(f.x, f.y, 10, f.x, f.y, 50); ag.addColorStop(0, 'rgba(' + AY.gold + ',' + (0.18 + 0.1 * pulse) + ')'); ag.addColorStop(1, 'rgba(' + AY.gold + ',0)'); g.fillStyle = ag; g.beginPath(); g.arc(f.x, f.y, 50, 0, 6.283); g.fill();
    if (f.resServ) { g.strokeStyle = 'rgba(' + AY.gold + ',' + (0.5 + 0.3 * pulse) + ')'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(hand.x, hand.y); g.lineTo(hand.x + Math.cos(f.face) * 60, hand.y + Math.sin(f.face) * 60); g.stroke(); }
    g.restore();
    for (var n = 0; n < f.resN; n++) { var oa = G.time * 2 + n * 6.283 / Math.max(1, f.resN), ox = f.x + Math.cos(oa) * 34, oy = f.y + Math.sin(oa) * 34; g.save(); g.translate(ox, oy); g.rotate(oa + 1.57); g.fillStyle = f.resServ ? '#ffd67a' : '#fff4d0'; g.strokeStyle = '#5a4012'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(5, 0); g.quadraticCurveTo(0, -3, -6, -1.5); g.lineTo(-7, 0); g.lineTo(-6, 1.5); g.quadraticCurveTo(0, 3, 5, 0); g.fill(); g.stroke(); g.restore(); }
  }
};
var fxAY0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name === 'redHood' && f && f.def) {
    var foes = G.f.filter(function (e) { return e.fearT > 0 && e.fearBy === f.idx; }), tx = f.x + Math.cos(f.face) * 70, ty = f.y + Math.sin(f.face) * 70;
    if (foes.length) { var near = foes.reduce(function (b, e) { return dist(f, e) < dist(f, b) ? e : b; }); tx = (f.x + near.x) / 2; ty = (f.y + near.y) / 2; }
    var fa = Math.atan2(ty - f.y, tx - f.x), gx = tx, gy = ty;
    vfx(1.7, function (g, p, tt) { var a = tt < 0.08 ? tt / 0.08 : tt < 1.1 ? 1 : Math.max(0, 1 - (tt - 1.1) / 0.6); ayGirl(g, gx, gy, fa, a * 0.95, tt);
      if (tt < 0.5) { g.save(); g.strokeStyle = 'rgba(' + AY.red + ',' + (0.6 * (1 - tt / 0.5)) + ')'; g.lineWidth = 3; for (var i = 0; i < 9; i++) { var an = i * 0.698 + tt * 2, r0 = 20 + tt * 300; g.beginPath(); g.moveTo(gx + Math.cos(an) * r0, gy + Math.sin(an) * r0); g.lineTo(gx + Math.cos(an) * (r0 + 26), gy + Math.sin(an) * (r0 + 26)); g.stroke(); } g.restore(); } });
    ringFx(gx, gy, 10, RH.blast, '#8a0a14', 0.55, 6); ringFx(gx, gy, 6, RH.blast * 0.7, '#ff3040', 0.35, 2, 0.05);
    for (var b = 0; b < 7; b++) decal('blood', gx + (Math.random() - 0.5) * 50, gy + (Math.random() - 0.5) * 50, { r: 6 + Math.random() * 10 });
    if (MEI !== undefined && G.f[MEI] && (G.f[MEI].fearT > 0 || G.f[MEI] === f)) { flashFx('#5a0008', 0.28, 0.5); FX.shake(5); }
  }
  else if (name === 'resolve' && f && f.def) {
    ringFx(x, y, 8, 120, '#ffd67a', 0.5, 5); ringFx(x, y, 4, 70, '#ffffff', 0.35, 3, 0.06);
    for (var i = 0; i < 18; i++) { var an = Math.random() * 6.283, sp = 120 + Math.random() * 200; parts.push({ x: x, y: y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, t: 0, life: 0.7, col: i % 3 ? '#1c1622' : '#ffe39a' }); }
    var s = f.partner; if (s && s.st !== 'dead') { var sx = s.x, sy = s.y; lineFx(x, y, sx, sy, AY.gold, 0.5, 3); ringFx(sx, sy, 6, 70, '#ffd67a', 0.4, 4, 0.12); }
  }
  else if (name === 'resolveHit' && f) { burst(x, y, 10, '#ffd67a', 200, 0.35); ringFx(x, y, 4, 40, '#fff2c0', 0.25, 3); }
  return fxAY0.apply(this, arguments);
};
// Black Feathers: feathers gather in her hand, then fly; Murder of Crows: a storm of them circling her
AN.ayaka = {
  sw: function (g, f, p) { var h = locOf(f, 20, 10); for (var i = 0; i < 6; i++) { var an = G.time * 5 + i * 1.047, r = (1 - p) * 40 + 8; g.save(); g.translate(h.x + Math.cos(an) * r, h.y + Math.sin(an) * r); g.rotate(an + 1.57); g.fillStyle = '#16121c'; g.beginPath(); g.ellipse(0, 0, 6, 2, 0, 0, 6.283); g.fill(); g.restore(); } },
  ss: function (f, x, y, c, s) { for (var i = 0; i < 10; i++) { var an = f.face + (Math.random() - 0.5) * 0.9, sp = 150 + Math.random() * 200; parts.push({ x: x + c * 26, y: y + s * 26, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, t: 0, life: 0.4, col: '#2a1e38' }); } }
};
FIN2.ayaka = {
  w: function (g, f, p) { for (var i = 0; i < 9; i++) { var an = G.time * 7 + i * 0.698, r = 30 + 14 * p; g.save(); g.translate(f.x + Math.cos(an) * r, f.y + Math.sin(an) * r); g.rotate(an + 1.57); g.fillStyle = '#16121c'; g.beginPath(); g.ellipse(0, 0, 7, 2.2, 0, 0, 6.283); g.fill(); g.restore(); } },
  s: function (f, x, y, c, s) { burst(x + c * 30, y + s * 30, 20, '#241a30', 260, 0.5); ringFx(x, y, 10, 90, '#3a2a50', 0.35, 4); }
};
/* sounds */
// the Red Hood: a child's music-box tune running backwards, a cold breath, a heartbeat, and a thin whisper close to the ear
SND.redHood = function (o, out, t) {
  var notes = [1568, 1318, 1175, 988, 1046, 784]; notes.forEach(function (fq, i) { tone(o, out, t + 0.05 + i * 0.13, 'sine', fq, fq * 0.985, 0.5, 0.07, 0.005); tone(o, out, t + 0.05 + i * 0.13, 'triangle', fq * 2.01, fq * 1.98, 0.18, 0.015, 0.002); });
  noise(o, out, t, 'bandpass', 4000, 1200, 0.7, 0.22, 0.25, 3, true); // a breath drawn in
  bass(o, out, t + 0.02, 62, 40, 0.2, 0.6, 1.1); bass(o, out, t + 0.3, 58, 36, 0.2, 0.5, 1.1);
  noise(o, out, t + 0.55, 'bandpass', 6000, 3000, 0.6, 0.08, 0.05, 6); tone(o, out, t + 0.02, 'sawtooth', 110, 55, 0.9, 0.05, 0.2);
};
SND.resolve = function (o, out, t) { bass(o, out, t, 70, 60, 0.25, 0.5, 1.1); pad(o, out, t + 0.1, 0.9, [392, 494, 587, 784], 0.08, 0.2, 0.5, 'triangle', 800, 3000); ringS(o, out, t + 0.35, [784, 1175, 1568], 1.2, 0.07); noise(o, out, t, 'highpass', 2000, 6000, 0.4, 0.15, 0.1, 1, true); };
SND['skill:ayaka'] = function (o, out, t) { for (var i = 0; i < 5; i++) noise(o, out, t + i * 0.03, 'bandpass', 1800 + i * 300, 900, 0.18, 0.22, 0.004, 3); };
SND['fin:ayaka'] = function (o, out, t) { for (var i = 0; i < 8; i++) noise(o, out, t + i * 0.025, 'bandpass', 1400 + i * 200, 700, 0.22, 0.2, 0.004, 3); bass(o, out, t, 120, 60, 0.2, 0.3, 1); };
HEAR.unshift([/^(redHood)/, 1600]);
/* her voice (original lines) */
LINES.ayaka = { summon: ['W-wait, that actually worked? ...I’m Ayaka. Ayaka Sajyou. I didn’t ask for any of this.', 'So you’re a Servant. Fine. Just... don’t expect me to be good at this.'],
  engage: ['Stay back! I mean it!', 'I don’t want to fight. But I will.', 'Don’t come any closer.', 'I can’t run forever. So I won’t.'],
  kill: ['...It’s over. It’s over, right?', 'I didn’t want that.', 'Don’t look at me like that.'],
  low: ['I’m fine. I’m fine...', 'Not yet. Not here.', 'Is she watching? She’s always watching.'],
  servantdown: ['No... you idiot, you weren’t supposed to go first.', 'I’m on my own again.'],
  contract: ['Another one. All right. I choose this, this time.', 'Fine. But we do it my way.'],
  plan_hunt: ['If we have to do this, let’s end it quickly.'], plan_invade: ['Their servant’s gone. This is our chance... right?'],
  plan_watch: ['We just wait here? ...Okay. Waiting I can do.'], plan_defend: ['Let them come. I’m tired of running.'], plan_slip: ['Their master’s alone. I’ll go. Don’t argue.'] };
PACT_LINES.ayaka = { offer: 'Can we just... not, tonight? Truce until morning?', yes: 'Okay. Thank you. Really.', no: 'Then don’t come near me.', brk: 'I’m sorry. I can’t trust you anymore.' };
DOWN_PAIRS['ayaka|richard'] = [[['s', 'Master! A fine night for glory, is it not?'], ['m', 'It’s a fine night for staying inside.'], ['s', 'Ha! You wound me.']],
  [['m', 'Why do you even want to fight in this thing?'], ['s', 'Because a war without honor is no war at all. Someone must set it right.'], ['m', '...You really mean that.']],
  [['s', 'You have more courage than you let on.'], ['m', 'I have more fear than I let on.'], ['s', 'That is what courage is made of.']],
  [['m', 'If you see a girl in a red hood, don’t look at her.'], ['s', 'Then I shall look at you instead.'], ['m', '...That’s not helping.']]];
DOWN_PAIRS['ayaka|*'] = [[['m', 'Is this what every night is going to be like?'], ['s', 'Until it ends.'], ['m', 'Great.']],
  [['s', 'You keep looking over your shoulder.'], ['m', 'Old habit. Don’t ask.']],
  [['m', 'I can do this. I can do this.'], ['s', 'You can.']]];
TRUCE_PAIRS['ayaka|caren'] = ['caren', 'A lamb who wandered into the slaughterhouse. How sweet.', 'I don’t need your pity.'];
MORE_PAIRS['ayaka>richard'] = ['Not you too. Please, let’s not.', 'Ha! Then let us at least make it a good fight!'];
MORE_PAIRS['ryuunosuke>ayaka'] = ['Ooh, you’ve got a ghost following you. Can I see her?', 'Stay away from me!'];
KILLQ['ayaka>ryuunosuke'] = 'Nobody will tell stories about you.';
HESIT['ayaka>shirou'] = ['You’re... just a kid like me.', 'I don’t want to hurt anyone either.'];
