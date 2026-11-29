/* ---- Jack the Ripper (Fate/strange Fake): A Thousand Faces, From Hell and Natural Born Killers ----
   A Thousand Faces (skill 'disguise'): in the Grail War he takes the shape of someone he has seen, a passer-by by day (rival AI
   and auto-aim pass him by, and no one learns where he is) or a rival servant (rivals' War Boards record that servant instead).
   Striking, being struck, casting, spirit form, an enemy within DISG.near, Caren's stigmata or a level-3 field end it; the first
   blow from it lands DISG.ambush harder and breaks a guard. In the Arena (and the Quick Grail War) he becomes his opponent and
   borrows their light attack for tune('fh').mimic seconds (f.mimic).
   From Hell (NP 'fromhell'): a pseudo-marble laid over the world (G.fh), spreading from where he stood to tune('fh').R over
   .grow s and lasting .life s. Not a separate layer: anyone can walk out of it. Inside it he is a demon (f.demon: .dmg dealt,
   .taken taken, .reach on melee) and rivals are slowed (.slow). His own NP does not charge there; instead the bar fills toward
   Natural Born Killers (per second inside, .rate, and from momentum, .mom). A true reality marble, Rule Breaker, or his death
   end it; the charge is lost if it fades unused.
   Natural Born Killers (A.nbk, fired by the NP button inside From Hell with a full bar): a grab; the one he holds is bound for
   .hold s while demons of his shape ring them and pour light in, then they burst (G.nbk). A master dies outright. Ends From
   Hell. A miss leaves half the bar. Jack is armored while he holds them. */
var DISG = { near: 110, fieldLvl: 3, ambush: 1.3 };
function jackFH(f) { return G.fh && G.fh.owner === f ? G.fh : null; }
function inFH(o) { var h = G.fh; if (!h || !o || o.st === 'dead') return false; if (MAP.cityW && (o.x >= MAP.cityW) !== (h.x >= MAP.cityW)) return false; if (!!o.inM !== !!h.owner.inM) return false; return Math.hypot(o.x - h.x, o.y - h.y) <= h.r; }
function fhSlow(f) { var h = G.fh; return h && f.team !== h.owner.team && !pactTeams(f.team, h.owner.team) && inFH(f) ? tune('fh').slow : 1; }
function fromHell(f, a) {
  if (G.fh) endFH('again');
  var T = tune('fh');
  G.fh = { owner: f, x: f.x, y: f.y, r: 0, R: T.R, t: 0, life: T.life, grow: T.grow };
  f.mom = 0; f.demon = true;
  FX.fx('fromHell', f.x, f.y, f); FX.snd('fromHell', f); FX.shake(9); FX.text(f, 'FROM HELL');
}
function endFH(why) {
  var h = G.fh; if (!h) return; var o = h.owner; G.fh = null; o.demon = false;
  if (why !== 'nbk') o.mom = 0; // an unused Natural Born Killers is lost with the hell
  FX.fx('fromHellEnd', h.x, h.y, o); if (why !== 'nbk' && why !== 'again') FX.text(o, why === 'broken' ? 'HELL DISPELLED' : why === 'marble' ? 'HELL OVERWRITTEN' : 'HELL FADES');
}
function nbkGrab(f, a) {
  var o = f.foe;
  if (o && o.st !== 'dead' && dist(f, o) <= a.reach + FR && Math.abs(angDiff(f.face, angTo(f, o))) <= a.arc && !(o.iframes > 0) && roe(f, o) !== 'pact') {
    var hold = a.hold; setStag(o, hold + 0.25); o.rootT = Math.max(o.rootT || 0, hold + 0.25); o.rootBy = 'jack';
    G.nbk = { f: f, o: o, t: 0, hold: hold }; f.nbkNow = false;
    FX.fx('nbk', o.x, o.y, f); FX.snd('nbkRise', o); FX.text(o, 'SEIZED');
  } else {
    if (o && o.iframes > 0) hurt(f, o, a, 1); // shows the dodge
    f.mom = 50; f.nbkNow = false; FX.text(f, 'MISSED');
  }
}
function nbkTick(dt) {
  var N = G.nbk; if (!N) return; var f = N.f, o = N.o;
  if (f.st === 'dead' || f.st === 'stag' || o.st === 'dead') { G.nbk = null; if (f.st !== 'dead') { f.mom = 0; FX.text(f, 'THE DEMONS SCATTER'); } FX.fx('nbkBreak', o.x, o.y, f); return; }
  N.t += dt; o.rootT = Math.max(o.rootT || 0, 0.1);
  if (N.t < N.hold) return;
  G.nbk = null; var a = f.A.nbk;
  if (o.def.isMaster) { FX.text(o, 'TORN APART'); FX.fx('execute', o.x, o.y, o); o.hp = 0; f.stat.dealt += 30; f.stat.hits++; kill(o, true); }
  else hurt(f, o, a, 1);
  enemiesOf(f).forEach(function (e) { if (e !== o && Math.hypot(e.x - o.x, e.y - o.y) <= a.blastR + FR) hurt(f, e, { dmg: a.blastDmg, power: 2, stag: 0.5, unblock: true, key: 'nbkBlast', arc: 1 }, 1); });
  FX.fx('nbkBlast', o.x, o.y, f); FX.snd('nbkBlast', o); FX.shake(16);
  endFH('nbk');
}
function fhTick(dt) {
  var h = G.fh;
  if (h) {
    var o = h.owner; h.t += dt; var k = Math.min(1, h.t / h.grow); h.r = h.R * (1 - Math.pow(1 - k, 2));
    if (o.st === 'dead') endFH('dead');
    else if (h.t >= h.life && !(G.nbk && G.nbk.f === o)) endFH('fade');
    else { o.demon = inFH(o); if (o.demon && !(o.momLockT > G.time)) o.mom = Math.min(100, o.mom + tune('fh').rate * dt); }
  }
  nbkTick(dt);
  // disguises and borrowed shapes
  for (var i = 0; i < G.f.length; i++) {
    var f = G.f[i];
    if (f.mimic && (G.time > f.mimic.until || f.st === 'dead')) { f.mimic = null; FX.fx('unmask', f.x, f.y, f); }
    if (!f.disg) continue;
    if (f.st === 'dead' || G.time > f.disg.until || f.spirit) { unDisguise(f, 'fade'); continue; }
    if (disgSeen(f)) unDisguise(f, 'near');
  }
}
// what sees through the face: an enemy close by, Caren's stigmata, or a strong field he walks into
function disgSeen(f) {
  for (var i = 0; i < G.f.length; i++) { var e = G.f[i]; if (e.team === f.team || e.st === 'dead' || e.spirit === 2 || pactTeams(e.team, f.team)) continue; if (sameZone(e, f) && dist(e, f) < DISG.near) return true; if (stigSees(e, f)) return true; }
  if (G.fields) for (var t in G.fields) { var F = G.fields[t]; if (+t !== f.team && F.lvl >= DISG.fieldLvl && inHomeField(F, f)) return true; }
  return false;
}
function disguise(f, a) {
  var T = tune('fh');
  if (!T.disg || G.mode !== 'war' || G.quick) { // the Arena: he becomes his opponent and borrows their light attack
    var o = f.foe; if (!o || o.st === 'dead') return;
    f.mimic = { idx: o.idx, id: o.def.id, until: G.time + T.mimic }; FX.fx('disguise', f.x, f.y, f); FX.text(f, o.def.name.split(' ')[0].toUpperCase() + '?');
    return;
  }
  var civ = isDay() && G.civ && G.civ.some(function (c) { return c.on && !c.dead && Math.hypot(c.x - f.x, c.y - f.y) < 1600; });
  if (civ) { f.disg = { civ: true, as: -1, id: '', at: G.time, until: G.time + T.disg, look: Math.floor(rnd() * 6) }; }
  else {
    var B = G.board && G.board[f.team], pool = G.f.filter(function (e) { return e.team !== f.team && !e.def.isMaster && e.st !== 'dead' && !pactTeams(e.team, f.team) && (!B || (B[e.idx] && B[e.idx][1] > 0)); });
    if (!pool.length) { FX.text(f, 'NO FACE TO TAKE'); f.cd = 1; return; }
    var e = pool[Math.floor(rnd() * pool.length)];
    f.disg = { civ: false, as: e.idx, id: e.def.id, at: G.time, until: G.time + T.disg };
  }
  FX.fx('disguise', f.x, f.y, f);
}
function unDisguise(f, why) { if (!f.disg) return; f.disg = null; FX.fx('unmask', f.x, f.y, f); FX.snd('unmask', f); if (why !== 'fade') FX.text(f, why === 'near' ? 'SEEN THROUGH' : why === 'strike' ? 'THE RIPPER' : 'UNMASKED'); }
/* ---- hooks into the shared rules ---- */
var strikeInitJ0 = strikeInit;
strikeInit = function (f) { var a = f.act; strikeInitJ0.apply(this, arguments); if (!a) return; if (a.kind === 'fromhell') fromHell(f, a); else if (a.kind === 'nbk') nbkGrab(f, a); else if (a.kind === 'disguise') disguise(f, a); };
var startActJ0 = startAct;
startAct = function (f, key) {
  if (f.disg && (key === 'skill' || key === 'np')) { unDisguise(f, 'cast'); if (key === 'skill') return false; }
  if (key === 'np' && f.A.nbk && jackFH(f)) {
    if (f.mom < 100 || G.nbk) return false;
    var np0 = f.A.np; f.A.np = f.A.nbk; f.nbkNow = true; var r;
    try { r = startActJ0.apply(this, arguments); } finally { f.A.np = np0; }
    if (!r) f.nbkNow = false; return r;
  }
  if (key === 'light' && f.mimic && G.f[f.mimic.idx]) {
    var src = G.f[f.mimic.idx].A, lt = src.lightSeq ? src.lightSeq[0] : src.light;
    if (lt && !lt.ammo) { var L0 = f.A.light; f.A.light = lt; try { return startActJ0.apply(this, arguments); } finally { f.A.light = L0; } }
  }
  return startActJ0.apply(this, arguments);
};
var canNPJ0 = canNP;
canNP = function (s) { if (jackFH(s)) return true; return canNPJ0.apply(this, arguments); };
var spendNPJ0 = spendNP;
spendNP = function (s) { if (s.nbkNow) return; return spendNPJ0.apply(this, arguments); };
var gainMomJ0 = gainMom;
gainMom = function (f, v) {
  if (v > 0 && jackFH(f)) { if (f.demon && !(f.momLockT > G.time) && !G.nbk) f.mom = Math.min(100, f.mom + v * tune('fh').mom); return; }
  return gainMomJ0.apply(this, arguments);
};
var armoredJ0 = armored;
armored = function (f) { if (G.nbk && G.nbk.f === f) return true; return armoredJ0.apply(this, arguments); };
var setMarbleJ0 = setMarble;
setMarble = function () { if (G.fh) endFH('marble'); return setMarbleJ0.apply(this, arguments); };
var breakFieldJ0 = breakField;
breakField = function (f, why) { if (why === 'FIELD BROKEN' && jackFH(f)) endFH('broken'); return breakFieldJ0.apply(this, arguments); };
// AI rivals pass by a face in the crowd
var roeJ0 = roe;
roe = function (f, e) { var r = roeJ0.apply(this, arguments); if (r === 'foe' && e.disg && e.disg.civ && G.ai[f.idx] && !(sameZone(f, e) && dist(f, e) < DISG.near)) return 'disguised'; return r; };
// a rival's War Board writes down the face it saw
var boardSetJ0 = boardSet;
boardSet = function (t, e, st, src, x, y) {
  if (e && e.disg && st === 1 && !e.disg.civ && G.f[e.disg.as] && G.f[e.disg.as].team !== t) { var as = G.f[e.disg.as]; return boardSetJ0.call(this, t, as, st, src, x === undefined ? e.x : x, y === undefined ? e.y : y); }
  if (e && e.disg && e.disg.civ) return;
  return boardSetJ0.apply(this, arguments);
};
// the AI: Natural Born Killers when the bar is full and the prey is in reach; borrow a shape in the Arena; a face before the hunt in the war
function jackAi(ai, f, o, d) {
  if (f.st !== 'idle') return false;
  if (jackFH(f) && f.mom >= 100 && !G.nbk && d <= f.A.nbk.reach + FR + 10 && o.st !== 'dodge') { f.face = angTo(f, o); press(f, 'np'); ai.cool = 0.8; return true; }
  if ((!tune('fh').disg || G.mode !== 'war' || G.quick) && f.cd <= 0 && !f.mimic && d < 300 && Math.random() < 0.03) { press(f, 'skill'); ai.cool = 0.4; return true; }
  return false;
}
function jackWar(ai) {
  var f = ai.f; if (f.A.skill.kind !== 'disguise' || f.disg || f.cd > 0 || f.st !== 'idle' || f.isPlayerMate || !clockOn() || G.clock.final) return;
  if (G.f.some(function (e) { return e.team !== f.team && e.st !== 'dead' && e.spirit !== 2 && sameZone(e, f) && dist(e, f) < 700; })) return;
  if (f.spirit === 2) { if (G.time >= (f.spiritCd || 0) && Math.random() < 0.01) press(f, 'spirit'); return; }
  if (f.spirit === 0 && Math.random() < 0.03) press(f, 'skill');
}
var aiWarJ0 = aiWar;
aiWar = function (ai) { jackWar(ai); return aiWarJ0.apply(this, arguments); };
