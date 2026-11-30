/* ---- Team plans (2.0 update 23): before the final night, each AI team (no human in it) follows one plan at a time,
   chosen from its own War Board (what it has really seen, felt or been told: no cheating), its strength and its
   characters. Plans: hunt (go where a rival was last seen), invade (a rival home whose servant is away or fallen),
   watch (wait hidden near a rival door and strike a master who comes out alone), defend (hold home), scout (the old
   wandering hunt). Stages: approach, act, withdraw; a plan is dropped when the servant falls under half health, a
   third team shows up near the target, or its time runs out. The servant leads and the master follows as before;
   sneaking servants walk slowly (`f.sneak`), and a short line is spoken when a plan starts (FX.say 'plan_<kind>'). ---- */
var TPLAN = { every: 4, act: { hunt: 25, invade: 60, watch: 70, defend: 90, lure: 70, bait: 50 }, approachT: 110, abortHp: 0.5, third: 900, sneakR: 1100, seenAge: 90, homeAway: 1500 };
// each master's and servant's taste for a kind of plan (added to its score)
var TP_TASTE = {
  jack: { watch: 25, invade: 15, hunt: -10 }, bazett: { hunt: 20, invade: 10, watch: -10 }, ayaka: { defend: 15, watch: 10, hunt: -10, invade: -10 },
  kiritsugu: { invade: 30, watch: 20, hunt: -5 }, kirei: { watch: 30, hunt: 5 }, kayneth: { defend: 35, invade: -15 }, tokiomi: { defend: 20 }, ryuunosuke: { hunt: 15, defend: -20 },
  waver: { hunt: -5 }, irisviel: { defend: 10 }, illya: { hunt: 15 }, sakura: { defend: 10 }, kariya: { hunt: 20, defend: -10 }, caren: { watch: 10 }, kuzuki: { watch: 15 },
  iskandar: { hunt: 25, watch: -40 }, gilgamesh: { hunt: 15, watch: -40, defend: -20 }, hassan: { invade: 30, watch: 25 }, heracles: { hunt: 10, watch: -40 }, lancelot: { hunt: 10, watch: -30 },
  medea: { defend: 30, hunt: -10 }, gilles: { defend: 15, invade: 10 }, medusa: { watch: 10 }, kojirou: { defend: 25 }, cu: { hunt: 10 }, diarmuid: { hunt: 10 }, emiya: { watch: 15 }
};
function tpTaste(t, kind) {
  var s = 0; G.f.forEach(function (f) { if (f.team === t && f.st !== 'dead') { var q = TP_TASTE[f.def.id]; if (q && q[kind]) s += q[kind]; } });
  return s;
}
function tpOn() { return G.mode === 'war' && G.clock && MAP.cityW && !G.quick && !finalNight() && G.board; }
function tpTeamAI(t) { return G.f.some(function (f) { return f.team === t && f.st !== 'dead'; }) && G.f.every(function (f) { return f.team !== t || !!G.ai[f.idx]; }); }
function tpServant(t) { return G.f.filter(function (f) { return f.team === t && !f.def.isMaster && f.st !== 'dead'; })[0]; }
// a home's front door: outside (where an invader gathers and a watcher waits) and a point just inside
function tpDoor(t) {
  var h = (G.homes || []).filter(function (q) { return q.team === t; })[0]; if (!h) return null;
  var d = (MAP.doors || []).filter(function (q) { return q.room === (h.room || h.key) && !q.ruined && !q.court; })[0];
  if (!d) return { x: h.x, y: h.y, ix: h.x, iy: h.y };
  return { x: d.out.x + d.out.nx * 120, y: d.out.y + d.out.ny * 120, ix: d.in.x - d.in.nx * 220, iy: d.in.y - d.in.ny * 220, room: d.room };
}
function tpHome(t) { var h = (G.homes || []).filter(function (q) { return q.team === t; })[0]; return h ? { x: h.x, y: h.y } : null; }
// what team t's board says about rival r: freshest sighting of its servant and master, and whether its servant has fallen
function tpIntel(t, r) {
  var B = G.board[t] || {}, out = { sv: null, m: null, svDead: false, mDead: false };
  G.f.forEach(function (f) { if (f.team !== r) return; var e = B[f.idx]; if (!e) return; var age = G.time - e[2];
    if (e[0] === 2) { if (f.def.isMaster) out.mDead = true; else out.svDead = true; return; }
    if (e[0] === 1 && e[1] !== BSRC.unknown && age < TPLAN.seenAge) { var q = { x: e[3], y: e[4], age: age, inside: e[3] >= (MAP.cityW || 1e9) }; if (f.def.isMaster) out.m = q; else out.sv = q; } });
  return out;
}
function tpScore(t) {
  var me = tpServant(t), home = tpHome(t); if (!me) return null;
  var strong = me.hp / me.def.hp, best = { kind: 'scout', score: 10 + tpTaste(t, 'scout') }, rivals = [];
  G.f.forEach(function (f) { if (f.team !== t && f.st !== 'dead' && rivals.indexOf(f.team) < 0 && !pactTeams(t, f.team)) rivals.push(f.team); });
  var take = function (c) { if (c.score > best.score && !(c.x !== undefined && banqAvoid(c))) best = c; };
  if (home && G.clock.n < G.clock.nights) take({ kind: 'defend', score: tpTaste(t, 'defend') - 8, x: home.x, y: home.y }); // only the workshop-proud hold home, and never on the last night
  var ms = G.f.filter(function (f) { return f.team === t && f.def.isMaster && f.st !== 'dead'; })[0];
  if (ms && (ms.fleeing || ms.hp < ms.def.hp * 0.8)) strong = Math.min(strong, 0.5); // a hurt master runs home, and the servant covers it
  if (strong < 0.6) return null; // wounded: no plan; the usual retreat and rest take over
  rivals.forEach(function (r) {
    var I = tpIntel(t, r), rh = tpDoor(r), d = function (p) { return Math.hypot(me.x - p.x, me.y - p.y) / 400; };
    if (I.sv || I.m) { var p = I.sv || I.m; take({ kind: 'hunt', tgt: r, x: p.x, y: p.y, score: 40 - p.age / 3 + (strong - 0.7) * 40 + tpTaste(t, 'hunt') + (I.sv ? 0 : 12) - d(p) }); }
    if (rh && !I.mDead) {
      var away = I.svDead || (I.sv && !I.sv.inside && Math.hypot(I.sv.x - rh.x, I.sv.y - rh.y) > TPLAN.homeAway), fl = G.fields && G.fields[r] ? G.fields[r].lvl : 0;
      if (away && G.clock.n > 1) take({ kind: 'invade', tgt: r, x: rh.x, y: rh.y, score: 30 + (I.svDead ? 35 : 15) + tpTaste(t, 'invade') - fl * 8 + (strong - 0.7) * 30 - d(rh) - (isDay() ? 40 : 0) });
      if (tpTaste(t, 'watch') > 0) take({ kind: 'watch', tgt: r, x: rh.x, y: rh.y, score: 18 + tpTaste(t, 'watch') - fl * 4 - d(rh) });
    }
  });
  tpScore2(t, me, strong, take, rivals);
  return best;
}
function tpStart(t, c) {
  var dr = c.kind === 'invade' ? tpDoor(c.tgt) : null;
  G.plans[t] = { kind: c.kind, tgt: c.tgt === undefined ? -1 : c.tgt, x: c.x, y: c.y, ix: dr ? dr.ix : c.x, iy: dr ? dr.iy : c.y, room: dr ? dr.room : null, stage: 'approach', t0: G.time, actT: 0 };
  tpStart2(G.plans[t], c);
  G.planLog = G.planLog || { start: {}, done: 0, abort: 0, reached: 0 };
  G.planLog.start[c.kind] = (G.planLog.start[c.kind] || 0) + 1;
  if (c.kind !== 'scout') { var sv = tpServant(t), who = c.kind === 'watch' || c.kind === 'invade' ? G.f.filter(function (f) { return f.team === t && f.def.isMaster && f.st !== 'dead'; })[0] || sv : sv; if (who) FX.say(who, 'plan_' + c.kind); }
}
function tpEnd(t, how) { var P = G.plans[t]; if (!P) return; G.f.forEach(function (f) { if (f.team === t) f.sneak = false; }); G.planLog[how === 'abort' ? 'abort' : 'done']++; G.plans[t] = null; G.planNext = G.planNext || {}; G.planNext[t] = G.time + (how === 'abort' ? 12 : 4); }
function tpTick(dt) {
  if (!tpOn()) { if (G.plans) G.plans = {}; return; }
  G.plans = G.plans || {}; G.planT = (G.planT || 0) - dt; if (G.planT > 0) return; G.planT = 1;
  var teams = {}; G.f.forEach(function (f) { teams[f.team] = 1; });
  Object.keys(teams).forEach(function (k) {
    var t = +k, P = G.plans[t], sv = tpServant(t);
    if (!tpTeamAI(t) || !sv || isDay()) { if (P) tpEnd(t, 'done'); return; }
    if (P) {
      // abort: wounded, or a third team close to the target, or too long on the way
      var third = (P.kind === 'invade' || P.kind === 'watch') && P.tgt >= 0 && Object.keys(teams).some(function (k2) { var r = +k2; if (r === t || r === P.tgt || pactTeams(t, r)) return false; var I = tpIntel(t, r), q = I.sv || I.m; return q && q.age < 15 && Math.hypot(q.x - P.x, q.y - P.y) < TPLAN.third; });
      var why = P.kind !== 'defend' && sv.hp < sv.def.hp * TPLAN.abortHp ? 'hurt' : third ? 'third' : P.stage === 'approach' && G.time - P.t0 > TPLAN.approachT * (MAP.travelK || 1) ? 'slow' : null;
      if (why) { G.planLog.why = G.planLog.why || {}; G.planLog.why[why] = (G.planLog.why[why] || 0) + 1; tpEnd(t, 'abort'); return; }
      if (P.kind === 'hunt') { var I2 = tpIntel(t, P.tgt), q2 = I2.sv || I2.m; if (q2) { P.x = q2.x; P.y = q2.y; } }
      if (P.stage === 'approach' && Math.hypot(sv.x - P.x, sv.y - P.y) < (P.kind === 'hunt' ? 300 : 560)) { P.stage = 'act'; P.actT = G.time; if (P.kind === 'invade') G.planLog.reached++; }
      if (P.stage === 'act' && G.time - P.actT > (TPLAN.act[P.kind] || 20)) { tpEnd(t, 'done'); return; }
      if (P.kind === 'invade' && P.stage === 'act' && P.room && zoneOf(sv) === P.room && !G.f.some(function (f) { return f.team === P.tgt && f.st !== 'dead'; })) { tpEnd(t, 'done'); return; }
      return;
    }
    if (G.planNext && G.time < (G.planNext[t] || 0)) return;
    var c = tpScore(t); if (c) tpStart(t, c);
  });
}
// where a team's servant heads under its plan (null: no plan, fall back to the usual hunt)
function tpPoint(f) {
  if (!G.plans || f.def.isMaster) return null; var P = G.plans[f.team]; if (!P || P.kind === 'scout') { f.sneak = false; return null; }
  var d = Math.hypot(f.x - P.x, f.y - P.y);
  f.sneak = (P.kind === 'invade' || P.kind === 'watch') && d < TPLAN.sneakR;
  if (P.kind === 'watch' && P.stage === 'act') {
    // wait out of sight near the door: spirit form (an Assassin in concealment), a little off the door
    var a = Math.atan2(f.y - P.y, f.x - P.x); return { x: P.x + Math.cos(a) * 420, y: P.y + Math.sin(a) * 420, hold: true, spirit: true };
  }
  if (P.kind === 'lure' || P.kind === 'bait') { f.sneak = false; return tpPoint2(f, P); }
  if (P.kind === 'defend') return { x: P.x, y: P.y, hold: d < 260 };
  if (P.kind === 'invade' && P.stage === 'act') { var F = G.fields && G.fields[P.tgt], home = G.f.some(function (o) { return o.team === P.tgt && o.st !== 'dead' && inHomeField(F || {}, o) && F; }); if (F && F.lvl > 0 && !home) return { x: F.x, y: F.y, hold: Math.hypot(f.x - F.x, f.y - F.y) < 120, k: 0.8 }; return { x: P.ix, y: P.iy, k: 0.8 }; }
  return { x: P.x, y: P.y, k: f.sneak ? 0.55 : 0.9, go: P.kind === 'hunt' };
}
// a watcher strikes a master who comes out alone: the rival master counts as known while it is near the watched door
function tpWatchSees(f, e) {
  if (!G.plans) return false; var P = G.plans[f.team]; if (!P || P.kind !== 'watch' || P.stage !== 'act' || e.team !== P.tgt || !e.def.isMaster) return false;
  return Math.hypot(e.x - P.x, e.y - P.y) < 900 && !(e.partner && e.partner.st !== 'dead' && Math.hypot(e.partner.x - e.x, e.partner.y - e.y) < 500);
}
