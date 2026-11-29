/* ---- Bazett Fraga McRemitz (master 15), Enforcer of the Mages' Association ----
   Full damage to servants (fightsServants) and the best guard of any master. Ansuz (skill) is a short rune blast that staggers.
   Fragarach (signature, a counter stance of FRAG.win s): the first damaging attack aimed at her in the window, of any kind
   (light, heavy, shot, skill, Noble Phantasm), is cancelled; she dashes up to FRAG.dash toward the attacker and the Answerer
   strikes them alone, whatever the distance. A cancelled Noble Phantasm also staggers its caster and empties their bar, as if
   interrupted. The strike lands the same either way. The AI raises it when it sees a blow coming at her (bazettAi). */
var FRAG = { win: 1.0, dash: 450, stag: 1.1 };
// a dash toward the attacker that stops short of walls
function fragDash(f, tx, ty, max) {
  var d = Math.hypot(tx - f.x, ty - f.y), go = Math.min(max, Math.max(0, d - 70)); if (go <= 0) return;
  var ux = (tx - f.x) / d, uy = (ty - f.y) / d, x = f.x, y = f.y;
  for (var s = 20; s <= go; s += 20) { var nx = f.x + ux * s, ny = f.y + uy * s; if (rectsIn(nx - FR, ny - FR, nx + FR, ny + FR).some(function (r) { return !r.walk && !r.nb && inRect(r, nx, ny, FR); })) break; x = nx; y = ny; }
  f.x = clamp(x, FR, W - FR); f.y = clamp(y, FR, H - FR);
}
function fragarach(att, def, a, src) {
  if (src && src.vx !== undefined) src.dead = true;
  var x0 = def.x, y0 = def.y; fragDash(def, att.x, att.y, FRAG.dash); def.face = angTo(def, att);
  def.st = 'rec'; def.t = 0; def.recDur = 0.45; def.key = 'counter'; def.act = def.A.skill;
  def.fragFx = { x0: x0, y0: y0, x1: def.x, y1: def.y, tx: att.x, ty: att.y, t: G.time };
  FX.text(def, 'FRAGARACH'); FX.fx('fragarach', def.x, def.y, def); FX.snd('fragarach', def); FX.shake(9);
  if (a.key === 'np' && !att.def.isMaster) { att.mom = 0; setStag(att, FRAG.stag); FX.text(att, 'ANSWERED'); }
  hurt(def, att, { dmg: def.A.np.strike, power: 3, unblock: true, noParry: true, pierce: true, stag: 0.9, key: 'frag', arc: 1, kind: 'melee' }, 1);
  def.stat.parry++;
  return 'counter';
}
var hurtM2 = hurt;
hurt = function (att, def, a, mult, src) {
  if (att && def.st === 'counter' && def.act && def.act.fragarach && att.team !== def.team && (a.dmg > 0 || a.key === 'np') && !G.over && !(G.mode === 'war' && !!att.inM !== !!def.inM) && !pactTeams(att.team, def.team) && !truceStops(att, def)) return fragarach(att, def, a, src);
  return hurtM2.apply(this, arguments);
};
// the AI raises Fragarach when it sees a blow coming at her
function bazettAi(ai) {
  var f = ai.f; if (!f.def.isMaster || !f.A.np.fragarach || f.st !== 'idle' || f.sigCd > 0 || f.silenceT > 0) return false;
  if (G.mode === 'war' && !canPay(f, MANA.sigCost)) return false;
  var th = G.f.some(function (e) { if (e.team === f.team || e.st === 'dead' || e.foe !== f || !e.act || (e.st !== 'wind' && e.st !== 'act')) return false; var a = e.act, d = dist(e, f), reach = a.kind === 'proj' || a.kind === 'volley' || a.kind === 'barrage' ? (a.range || 600) : a.kind === 'charge' ? (a.dist || 400) + 60 : (a.reach || 100) + (a.lunge || 0) + 60; return d < reach && d < (e.key === 'np' ? 900 : 520) && e.t > (e.curWind || a.wind || 0.3) * 0.45; });
  if (th && Math.random() < 0.6) { press(f, 'np'); return true; }
  return false;
}
var aiWarM2 = aiWar;
aiWar = function (ai) { if (bazettAi(ai)) return; return aiWarM2.apply(this, arguments); };
var aiTickM2 = aiTick;
aiTick = function (ai) { if (bazettAi(ai)) return; return aiTickM2.apply(this, arguments); };
