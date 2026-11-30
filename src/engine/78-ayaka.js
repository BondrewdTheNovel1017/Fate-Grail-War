/* ---- Ayaka Sajyou (Fate/strange Fake), master 16: a Fledgling mage with a strangely deep well of mana ----
   Edge, Red Hood: the girl in the red hood who haunts her. The first enemy who closes on her (or swings at her up close) each night
   (each phase of the clock in the war; every RH.cdArena s off the clock) calls the apparition up between them: everyone hostile near
   her recoils in terror (pushed back and reeling, `fearT` for the looks) and she is quick on her feet for a moment to fall back.
   Cost: the vision shakes her too, so for RH.shake s she cannot attack. Skill: Black Feathers (a fan of feather darts that pin).
   Signature, I'll Choose to Fight: her resolve carries into the next blows: her own next RES.self attacks hit harder and stagger,
   and her servant's next RES.serv blows cannot be blocked and land harder. */
var RH = { r: 150, swing: 220, blast: 280, push: 330, stag: 0.85, fear: 1.5, run: 1.35, runT: 1.8, shake: 0.4, cdArena: 26 };
var RES = { self: 4, serv: 3, selfMul: 1.6, servMul: 1.2, life: 14 };
function isAyaka(f) { return f && f.def && f.def.id === 'ayaka'; }
function rhKey() { return G.clock ? G.clock.phase + G.clock.n : null; }
function rhReady(f) { var k = rhKey(); return k ? f.rhUsed !== k : G.time >= (f.rhAt || 0); }
function redHood(f) {
  var k = rhKey(); if (k) f.rhUsed = k; else f.rhAt = G.time + RH.cdArena;
  f.rhRunT = RH.runT; f.rhShakeT = RH.shake; f.rhFx = { t: G.time, x: f.x, y: f.y };
  enemiesOf(f).forEach(function (e) {
    if (e.st === 'dead' || e.spirit === 2 || !sameLayer(e, f) || dist(e, f) > RH.blast) return;
    var an = angTo(f, e); e.fearT = RH.fear; e.fearBy = f.idx;
    if (!armored(e)) { setStag(e, RH.stag); e.kx = Math.cos(an) * RH.push; e.ky = Math.sin(an) * RH.push; }
    FX.text(e, 'TERRIFIED');
  });
  FX.fx('redHood', f.x, f.y, f); FX.snd('redHood', f); FX.text(f, 'RED HOOD');
}
// called every step from simStep
function ayakaTick(dt) {
  G.f.forEach(function (f) {
    if (f.rhRunT > 0) f.rhRunT -= dt; if (f.rhShakeT > 0) f.rhShakeT -= dt; if (f.fearT > 0) f.fearT -= dt;
    if (f.resT > 0) { f.resT -= dt; if (f.resT <= 0) { f.resN = 0; } }
    if (!isAyaka(f) || f.st === 'dead' || f.resc || !rhReady(f)) return;
    var hit = enemiesOf(f).some(function (e) {
      if (e.st === 'dead' || e.spirit === 2 || !sameLayer(e, f)) return false; var d = dist(e, f);
      if (d < RH.r + FR) return true;
      return d < RH.swing && (e.st === 'wind' || e.st === 'act') && e.act && e.act.kind === 'melee' && Math.abs(angDiff(e.face, angTo(e, f))) < 0.8;
    });
    if (hit) redHood(f);
  });
}
// the cost: shaken, she can only move or dodge
var startActA0 = startAct;
startAct = function (f, key) { if (f.rhShakeT > 0 && key !== 'dodge') return false; return startActA0.apply(this, arguments); };
// I'll Choose to Fight
var strikeInitA0 = strikeInit;
strikeInit = function (f) {
  var a = f.act;
  if (a && a.kind === 'resolve' && f.key === 'np') {
    f.resN = RES.self; f.resT = RES.life; var s = livePartner(f) ? f.partner : null;
    if (s) { s.resN = RES.serv; s.resT = RES.life; s.resServ = true; FX.text(s, 'RESOLVE'); }
    FX.fx('resolve', f.x, f.y, f); FX.snd('resolve', f); FX.text(f, 'I’LL CHOOSE TO FIGHT');
    return;
  }
  strikeInitA0.apply(this, arguments);
};
var hurtA0 = hurt;
hurt = function (att, def, a, mult, src) {
  if (att && att.resN > 0 && a && a.dmg > 0 && (a.key === 'light' || a.key === 'heavy' || a.key === 'skill' || a.str) && att.team !== def.team) {
    var serv = !!att.resServ, b = Object.assign({}, a, serv ? { unblock: true } : { stag: Math.max(a.stag || 0, 0.6), power: Math.max(a.power || 1, 2) });
    var r = hurtA0.call(this, att, def, b, (mult || 1) * (serv ? RES.servMul : RES.selfMul), src);
    if (r !== 'none') { att.resN--; FX.fx('resolveHit', def.x, def.y, att); if (att.resN <= 0) { att.resT = 0; att.resServ = false; } }
    return r;
  }
  return hurtA0.apply(this, arguments);
};
