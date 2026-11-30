/* ---- Richard the Lionheart, 2.0 (Fate/strange Fake) ----
   Excalibur (skill): every weapon he holds is Excalibur, and he uses what is at hand. Within RICH.reach of a street lamp he wrenches
   the post up and it becomes a long lance of light (the lamp is destroyed); beside a tree he tears off a bough and swings a fan of
   three; otherwise his own sword answers, and shatters for a moment (RICH.broken, much shorter than before). Each is gold and comes
   with a lion's roar. Shadow of the Retinue (passive): arrows loosed from his shadow stop the first attack from behind once every
   RICH.guardCd s. Rounds of Lionheart (NP, kind 'rounds', G.rounds): his retinue rises out of his shadow for RICH.dur s: Pierre
   Basile, the crossbowman who killed him, shoots at whoever he fights; a shieldbearer stops blows at his back; a standard-bearer
   keeps him from reeling. Then each of them raises a weapon, every one becomes Excalibur, and they loose together (RICH.volley). */
var RICH = { burstGap: 0.2, volleyGap: 0.2, roar: 340, reach: 120, broken: 0.5, guardCd: 30, behind: 1.9, bolt: { every: 0.75, dmg: 6 }, volley: { n: 4, spread: 0.05, dmg: 17 }, dur: { war: 7, arena: 5 }, raise: 0.55 };
function richOf(f) { return f.def.id === 'richard' || f.def.excalAny; }
// what is in reach: a street lamp, a tree, or nothing (his sword)
function excalObject(f) {
  var best = null, bd = 1e9;
  (MAP.o || []).forEach(function (p, i) {
    if (p.gone) return; var d = Math.hypot(p.x - f.x, p.y - f.y) - p.r; if (d > RICH.reach || d >= bd) return;
    var kind = p.brk !== undefined ? (MAP.brk[p.brk] && MAP.brk[p.brk].kind === 'lamp' ? 'lamp' : null) : (p.k === 'tree' || (MAP.cityW && !p.k)) ? 'branch' : null;
    if (!kind) return; best = { kind: kind, i: i, brk: p.brk, x: p.x, y: p.y }; bd = d;
  });
  return best;
}
function excalTables(A) {
  if (!A.excal) {
    var base = A.skill;
    A.excal = {
      sword: base,
      lamp: Object.assign({}, base, { name: 'Excalibur (lamp post)', range: 1050, bw: 0.32, speed: 2700, dmg: base.dmg * 1.15, breakT: 0, wind: base.wind * 1.1, obj: 'lamp' }),
      branch: Object.assign({}, base, { name: 'Excalibur (bough)', range: 620, wave: false, bw: 0.34, speed: 2400, dmg: base.dmg * 0.5, kb: 140, breakT: 0, obj: 'branch', burst: 3 })
    };
  }
  return A.excal;
}
function excalTable(f, kind) { var E = excalTables(f.A); return E[kind] || E.sword; }
var startActR0 = startAct;
startAct = function (f, key) {
  if (key === 'skill' && richOf(f) && f.A.skill.excal) {
    var ob = excalObject(f), t = excalTable(f, ob ? ob.kind : 'sword'), s0 = f.A.skill; f.A.skill = t;
    var r; try { r = startActR0.apply(this, arguments); } finally { f.A.skill = s0; }
    if (r) { f.excalObj = ob; f.excalK = ob ? ob.kind : 'sword'; FX.fx('excalTake_' + f.excalK, f.x, f.y, f); } return r;
  }
  return startActR0.apply(this, arguments);
};
var strikeInitR0 = strikeInit;
strikeInit = function (f) {
  var a = f.act;
  if (a && a.excal && f.key === 'skill') {
    var ob = f.excalObj; f.excalObj = null;
    if (ob && ob.brk !== undefined && !G.brkGone[ob.brk]) brkHit(ob.brk, 9999, f); // the lamp post goes with the light
    FX.fx('excalR_' + (ob ? ob.kind : 'sword'), f.x, f.y, f); FX.snd('lionRoar', f);
    strikeInitR0.apply(this, arguments);
    if (a.burst > 1) { G.rq = G.rq || []; for (var b = 1; b < a.burst; b++) G.rq.push({ f: f, a: a, at: G.time + b * RICH.burstGap, off: b === 1 ? 0.11 : -0.11, k: 'branch' }); }
    if (f.brokenT > 0) f.brokenT = RICH.broken + (a.rec || 0) * 0.5; // the shattered blade reforms quickly
    return;
  }
  strikeInitR0.apply(this, arguments);
  if (a && a.kind === 'rounds') roundsBegin(f, a);
  // the Lionheart's roar: everyone near him flinches, even beyond the blow
  if (a && a.str === 'f' && richOf(f)) enemiesOf(f).forEach(function (e) { var d = dist(f, e); if (d > (a.r || 0) + FR && d < RICH.roar && !armored(e) && e.st !== 'stag') setStag(e, 0.28); });
};
/* ---- Rounds of Lionheart ---- */
function roundsBegin(f, a) {
  G.rounds = { f: f, t: 0, dur: RICH.dur[tuneMode()], boltT: 0.4, fired: false, a: a };
  FX.fx('roundsRise', f.x, f.y, f); FX.snd('roundsRise', f); FX.text(f, 'ROUNDS OF LIONHEART');
}
// where each retainer stands round him: [side, back]
var RET = { pierre: [-66, -26], shield: [0, -64], banner: [66, -26] };
function retPos(f, k) { var o = RET[k], c = Math.cos(f.face), s = Math.sin(f.face); return { x: f.x + c * o[1] - s * o[0], y: f.y + s * o[1] + c * o[0] }; }
function roundsTick(dt) {
  var R = G.rounds; if (!R) return; var f = R.f;
  if (f.st === 'dead' || G.over) { G.rounds = null; return; }
  R.t += dt;
  var o = f.foe && f.foe.st !== 'dead' && f.foe.spirit !== 2 && enemiesOf(f).indexOf(f.foe) >= 0 ? f.foe : null;
  if (R.t < R.dur) {
    R.boltT -= dt;
    if (R.boltT <= 0 && o && dist(f, o) < 900) { R.boltT = RICH.bolt.every; var p = retPos(f, 'pierre'), an = Math.atan2(o.y - p.y, o.x - p.x);
      G.proj.push({ x: p.x, y: p.y, vx: Math.cos(an) * 1900, vy: Math.sin(an) * 1900, owner: f, a: f.A.rbolt, mult: 1, range: 900, trav: 0, dead: false }); FX.snd('xbow', f); }
    return;
  }
  if (!R.fired && R.t >= R.dur) { R.fired = true; R.vi = 0; R.fireAt = R.t + RICH.raise; FX.fx('roundsRaise', f.x, f.y, f); FX.snd('roundsRaise', f); }
  // then they loose one after another: Pierre, the shieldbearer, the standard-bearer, and the King last
  var order = ['pierre', 'shield', 'banner', 'me'];
  while (R.fired && R.vi < order.length && R.t >= R.fireAt + R.vi * RICH.volleyGap) {
    var k = order[R.vi], p = k === 'me' ? { x: f.x, y: f.y } : retPos(f, k), tx = o ? o.x : f.x + Math.cos(f.face) * 500, ty = o ? o.y : f.y + Math.sin(f.face) * 500, an = Math.atan2(ty - p.y, tx - p.x);
    G.proj.push({ x: p.x + Math.cos(an) * 24, y: p.y + Math.sin(an) * 24, vx: Math.cos(an) * 2400, vy: Math.sin(an) * 2400, owner: f, a: k === 'me' ? f.A.rvolleyK : f.A.rvolley, mult: 1, range: 1000, trav: 0, dead: false });
    FX.fx('retFire_' + k, p.x, p.y, f); FX.snd(k === 'me' ? 'roundsFire' : 'lionRoar', f); FX.shake(k === 'me' ? 14 : 6); R.vi++;
  }
  if (R.fired && R.vi >= order.length && R.t >= R.fireAt + order.length * RICH.volleyGap + 0.3) G.rounds = null;
}
// the bough's later swings
function richQTick() {
  for (var i = G.rq.length - 1; i >= 0; i--) { var q = G.rq[i]; if (G.time < q.at) continue; G.rq.splice(i, 1); var f = q.f;
    if (f.st === 'dead' || f.st === 'stag' || f.st === 'dodge') continue;
    var o = f.foe && f.foe.st !== 'dead' && enemiesOf(f).indexOf(f.foe) >= 0 ? f.foe : null; if (o) f.face = angTo(f, o);
    spawnProj(f, q.a, 1, f.face + q.off, 0); FX.fx('excalR_' + q.k, f.x, f.y, f); FX.snd('lionRoar', f); }
  if (!G.rq.length) G.rq = null;
}
/* ---- the shadow's guard, the shield at his back and the banner that keeps him standing ---- */
var hurtR0 = hurt;
hurt = function (att, def, a, mult, src) {
  if (att && richOf(def) && att.team !== def.team && a && a.dmg > 0 && def.st !== 'dead' && !def.resc && !G.over && !!att.inM === !!def.inM && !pactTeams(att.team, def.team)) {
    var from = src && src.vx !== undefined ? Math.atan2(-src.vy, -src.vx) : angTo(def, att), back = Math.abs(angDiff(def.face, from)) > RICH.behind;
    var R = G.rounds && G.rounds.f === def && G.rounds.t < G.rounds.dur + RICH.raise;
    if (back && (R || G.time >= (def.shadowCd || 0))) {
      if (truceStops(att, def)) return 'none';
      if (!R) def.shadowCd = G.time + RICH.guardCd;
      if (src && src.vx !== undefined) src.dead = true;
      if (!src && dist(att, def) < 400) setStag(att, 0.45);
      def.guardFx = { x: att.x, y: att.y, t: G.time, shield: !!R }; FX.fx(R ? 'retShield' : 'shadowArrow', def.x, def.y, def); FX.snd(R ? 'block' : 'xbow', def); FX.text(def, R ? 'THE SHIELD HOLDS' : 'FROM THE SHADOWS');
      return 'block';
    }
  }
  return hurtR0.apply(this, arguments);
};
var setStagR0 = setStag;
setStag = function (f, t) { if (G.rounds && G.rounds.f === f && f.st !== 'dead') return; return setStagR0.apply(this, arguments); };
