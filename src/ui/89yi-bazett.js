/* ---- Bazett, drawn and heard (engine in 76-masters2): Fragarach floats beside her as a small grey sphere, lights while the
   stance holds, and answers as a line of light that reaches the attacker first; Ansuz is a rune of fire thrown ahead. ---- */
var drawFighterFxB0 = drawFighterFx;
drawFighterFx = function (g, f) {
  drawFighterFxB0.apply(this, arguments);
  if (f.def.id !== 'bazett' || f.st === 'dead' || f.spirit === 2) return;
  var st = f.st === 'counter', t = G.time, bob = Math.sin(t * 2.2 + f.idx) * 3, side = locOf(f, -6 + bob * 0.3, -26 - bob);
  g.save();
  if (st) { // the stance: a ring of runes and the sphere drawn up before her
    var p = clamp(f.t / (f.dur || 1), 0, 1); side = locOf(f, 26, 0);
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,220,150,' + (0.7 - 0.4 * p) + ')'; g.lineWidth = 2; g.setLineDash([5, 7]); g.lineDashOffset = -t * 60; g.beginPath(); g.arc(f.x, f.y, FR + 16, 0, 6.283); g.stroke(); g.setLineDash([]);
    var sg = g.createRadialGradient(side.x, side.y, 1, side.x, side.y, 22); sg.addColorStop(0, 'rgba(255,240,200,.9)'); sg.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = sg; g.beginPath(); g.arc(side.x, side.y, 22, 0, 6.283); g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  var cd = f.sigCd > 0 ? 0.45 : 1; g.globalAlpha = cd;
  var bg = g.createRadialGradient(side.x - 1.5, side.y - 1.5, 0.5, side.x, side.y, 5.5); bg.addColorStop(0, '#f4f2ee'); bg.addColorStop(0.6, '#9a9ca2'); bg.addColorStop(1, '#4a4c52');
  g.fillStyle = bg; g.strokeStyle = '#0b121a'; g.lineWidth = 1.2; g.beginPath(); g.arc(side.x, side.y, 5.5, 0, 6.283); g.fill(); g.stroke();
  g.restore();
  // the answer: her dash, and the line of light to the attacker
  var F = f.fragFx; if (F && G.time - F.t < 0.6) {
    var q = (G.time - F.t) / 0.6; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    g.strokeStyle = 'rgba(178,58,90,' + 0.5 * (1 - q) + ')'; g.lineWidth = 16 * (1 - q); g.beginPath(); g.moveTo(F.x0, F.y0); g.lineTo(F.x1, F.y1); g.stroke();
    g.strokeStyle = 'rgba(255,230,170,' + (1 - q) + ')'; g.lineWidth = 7 * (1 - q) + 1; g.beginPath(); g.moveTo(F.x1, F.y1); g.lineTo(F.tx, F.ty); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + (1 - q) + ')'; g.lineWidth = 2; g.stroke();
    g.restore();
  }
};
var fxB0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name === 'fragarach' && f && f.fragFx) { var F = f.fragFx; ringFx(F.tx, F.ty, 6, 90, '#fff0c8', 0.4, 5); burst(F.tx, F.ty, 22, '#ffd98a', 260, 0.5); slashFx(F.tx, F.ty, f.face + 0.6, 90, 0, '255,230,170', 0.3, 5); for (var i = 0; i < 5; i++) puffAt(F.x0 + (F.x1 - F.x0) * i / 4, F.y0 + (F.y1 - F.y0) * i / 4, '178,58,90', 12, 0.4, 0, 0, 0.35); return fxB0.apply(this, arguments); }
  return fxB0.apply(this, arguments);
};
// Ansuz: the rune drawn in the air, then fire thrown ahead
AN.bazett = {
  sw: function (g, f, p) { var r = locOf(f, 34, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,150,60,' + (0.4 + 0.6 * p) + ')'; g.lineWidth = 3; g.lineCap = 'round'; g.translate(r.x, r.y); g.rotate(f.face + Math.PI / 2); g.beginPath(); g.moveTo(-4, 9); g.lineTo(-4, -9); g.moveTo(-4, -9); g.lineTo(5, -3); g.moveTo(-4, -2); g.lineTo(5, 4); g.stroke(); g.restore(); },
  ss: function (f, x, y, c, s) { for (var i = 0; i < 10; i++) { var a = f.face + (Math.random() - 0.5) * 1.1, sp = 160 + Math.random() * 200; puffAt(x + c * 40, y + s * 40, '255,' + (90 + Math.round(Math.random() * 80)) + ',40', 14, 0.45, Math.cos(a) * sp, Math.sin(a) * sp, 0.7); } burst(x + c * 70, y + s * 70, 14, '#ff9a3a', 220, 0.5); }
};
FIN2.bazett = {
  w: function (g, f, p) { var h = locOf(f, 24, 8); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,190,90,' + 0.8 * p + ')'; g.beginPath(); g.arc(h.x, h.y, 4 + 6 * p, 0, 6.283); g.fill(); g.restore(); },
  s: function (f, x, y, c, s) { ringFx(x + c * 70, y + s * 70, 6, 70, '#ffb060', 0.35, 4); burst(x + c * 70, y + s * 70, 16, '#ffd08a', 240, 0.45); lineFx(x + c * 40, y + s * 40, x + c * 150, y + s * 150, '255,200,120', 0.25, 8); }
};
/* sounds */
SND.fragarach = function (o, out, t) { noise(o, out, t, 'bandpass', 6000, 800, 0.12, 0.3, 0.002, 2, true); tone(o, out, t + 0.12, 'square', 1800, 300, 0.08, 0.12, 0.002); noise(o, out, t + 0.13, 'highpass', 2500, 9000, 0.15, 0.6, 0.002, 1); ringS(o, out, t + 0.13, [1320, 1980, 2640], 1.1, 0.12); bass(o, out, t + 0.13, 90, 40, 0.4, 0.5, 1.1); };
SND['sig:bazett'] = function (o, out, t) { toneUp(o, out, t, 'sine', 220, 660, 0.3, 0.1); ringS(o, out, t + 0.25, [880, 1320], 0.8, 0.06); };
SND['skill:bazett'] = function (o, out, t) { SB.magic(o, out, t, 1, 520); noise(o, out, t + 0.12, 'bandpass', 900, 3000, 0.4, 0.45, 0.01, 1, false); bass(o, out, t + 0.12, 80, 40, 0.3, 0.4, 1.1); };
SND['fin:bazett'] = function (o, out, t) { noise(o, out, t, 'lowpass', 2000, 300, 0.12, 0.6, 0.002, 1); bass(o, out, t, 110, 45, 0.35, 0.8, 1.3); ringS(o, out, t + 0.02, [660, 990], 0.5, 0.06); };
/* her voice (original lines) and the pairs that answer her */
LINES.bazett = { summon: ['Bazett Fraga McRemitz, of the Association. Servant, we have work to do.', 'Good. You\u2019re here. Let\u2019s not waste the night.'],
  engage: ['Don\u2019t bother explaining. I\u2019ll hit you either way.', 'Try me. I answer back.', 'Enforcer. You know what that means.', 'Hands up. That\u2019s not a request, it\u2019s a stance.'],
  kill: ['Job done.', 'Case closed.', 'Next name on the list.'],
  low: ['I\u2019ve had worse. Probably.', 'Ribs. Fine. I have more.', 'Still standing. That\u2019s the job.'],
  servantdown: ['...Then I\u2019ll finish this with my own hands.', 'Damn it. I\u2019m not losing another one.'],
  contract: ['Fine. You fight, I punch. We\u2019ll get along.', 'A new contract. I\u2019ll hold up my end.'],
  plan_hunt: ['Track them down. I\u2019ll handle the master.', 'They went this way. Move.'], plan_invade: ['Their servant\u2019s out. We breach now.', 'Door first, then whoever\u2019s behind it.'],
  plan_watch: ['Stakeout. Nobody moves until they come out.', 'We wait. I\u2019ve waited longer in worse places.'], plan_defend: ['We hold. Let them come to me.'], plan_slip: ['Their master\u2019s alone. My turn.'] };
PACT_LINES.bazett = { offer: 'Truce until dawn. Then we settle it properly.', yes: 'Deal. I keep my word.', no: 'Your loss. I\u2019ll be seeing you.', brk: 'Contract\u2019s void. You\u2019ll know why.' };
TRUCE_PAIRS['bazett|kirei'] = ['bazett', 'One step closer, priest, and the truce is the first thing I break.', 'Then I will stay exactly here.'];
TRUCE_PAIRS['bazett|cu'] = ['cu', 'Truce, huh. Feels like old times, almost.', 'Don\u2019t get sentimental, Lancer.'];
// downtime: Bazett talks with any servant, and she and Lancer have their own
DOWN_PAIRS['bazett|*'] = [[['m', 'Status?'], ['s', 'Quiet. For now.'], ['m', 'Good. Stay sharp anyway.']],
  [['s', 'You fight like a servant, Master.'], ['m', 'I fight like an Enforcer. Same thing, on a good day.']],
  [['m', 'If I go down, finish the job.'], ['s', 'Then don\u2019t go down.'], ['m', 'Working on it.']],
  [['s', 'That sphere at your shoulder. What is it?'], ['m', 'An answer. It waits for the question.']]];
DOWN_PAIRS['bazett|cu'] = [[['s', 'So the Enforcer gets me after all. Took you long enough.'], ['m', 'Don\u2019t make it weird, Lancer.'], ['s', 'Ha! Too late.']],
  [['m', 'Ready?'], ['s', 'Always am. You?'], ['m', 'I\u2019ve been ready since before you were summoned.']],
  [['s', 'You know, this is how it should\u2019ve gone the first time.'], ['m', '...Yeah. It should have.']]];
MORE_PAIRS['bazett>kirei'] = ['Kotomine. You owe me an arm.', 'Then come and take it back, if you can.'];
MORE_PAIRS['kirei>bazett'] = ['Still alive, Bazett? How persistent.', 'Persistent enough to put you in the ground.'];
MORE_PAIRS['bazett>cu'] = ['Lancer... that should have been my contract.', 'Yeah. I’d rather be fighting beside you, too.'];
MORE_PAIRS['bazett>kiritsugu'] = ['The Magus Killer. You’re on the Association’s list.', 'Then they should have sent more than one.'];
KILLQ['bazett>kirei'] = 'That was for the arm.';
KILLQ['kirei>bazett'] = 'You should have stayed in the hospital, Enforcer.';
HESIT['bazett>cu'] = ['...Damn it. Not you.', 'Hah. Soft, for an Enforcer.'];
