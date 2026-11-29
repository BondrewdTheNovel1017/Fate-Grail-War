/* ---- Home invasions, lures, bait and fair sabotage (2.0 update 25, docs/ai-plans.md).
   More reasons to invade, all from what a team has really seen: it wounded a rival's servant and saw it go home
   (`G.wounds`), a canon rival lives there, or it is the last night before the Grail and a rival's wards are worth
   breaking. Two plays: the lure (the servant shows itself at a rival door and draws the defender out; the master slips
   in for the rival master) and the bait (the master walks into the open near a rival, the servant shadowing in spirit
   form and striking whoever comes for it). Sabotage is fair and anyone can do it, human or AI: stand at the heart of a
   rival's bounded field, unopposed, for `SAB.time` s and the ward stones break (field -1 level) and a Healing Spring is
   fouled until the owner fortifies again; the field still warns its owner as always, the deed leaves a mark and a sign
   on the owner's War Board, and each field can be sabotaged once a phase. ---- */
var SAB = { time: 8, r: 230, guard: 700, quiet: 3 };
var TP_RIVAL = [['kiritsugu', 'kayneth'], ['kariya', 'tokiomi'], ['kirei', 'kiritsugu'], ['waver', 'kayneth'], ['iskandar', 'gilgamesh'], ['diarmuid', 'kayneth']];
var TP_TASTE2 = { kiritsugu: { lure: 30, bait: 5 }, kirei: { lure: 15, bait: 20 }, kuzuki: { lure: 15 }, ryuunosuke: { lure: 10 }, tokiomi: { bait: 5 }, hassan: { lure: 10 }, medusa: { lure: 10 }, iskandar: { lure: -40, bait: -20 } };
function tpTaste2(t, k) { var s = 0; G.f.forEach(function (f) { if (f.team === t && f.st !== 'dead') { var q = TP_TASTE2[f.def.id]; if (q && q[k]) s += q[k]; } }); return s; }
function tpCanon(t, r) { var a = G.f.filter(function (f) { return f.team === t; }).map(function (f) { return f.def.id; }), b = G.f.filter(function (f) { return f.team === r; }).map(function (f) { return f.def.id; }); return TP_RIVAL.some(function (p) { return (a.indexOf(p[0]) >= 0 && b.indexOf(p[1]) >= 0) || (a.indexOf(p[1]) >= 0 && b.indexOf(p[0]) >= 0); }); }
// a team that drives a rival servant under half health remembers it (it saw the blow land)
function woundNote(att, def) { if (!att || !def || def.def.isMaster || att.team === def.team || !G.plans || def.hp > def.def.hp * 0.5) return; G.wounds = G.wounds || {}; G.wounds[att.team + '>' + def.team] = G.time; }
function tpWounded(t, r) { var w = G.wounds && G.wounds[t + '>' + r]; return w !== undefined && G.time - w < 150; }
// the extra plans, scored like the others (called from tpScore)
function tpScore2(t, me, strong, take, rivals) {
  var ms = G.f.filter(function (f) { return f.team === t && f.def.isMaster && f.st !== 'dead'; })[0];
  var eve = G.clock && G.clock.n === G.clock.nights - 1 && !isDay();
  rivals.forEach(function (r) {
    var I = tpIntel(t, r), rh = tpDoor(r), fl = G.fields && G.fields[r] ? G.fields[r].lvl : 0, d = function (p) { return Math.hypot(me.x - p.x, me.y - p.y) / (400 * (MAP.travelK || 1)); };
    if (!rh || I.mDead || G.clock.n < 2 || isDay()) return;
    // more reasons to invade: a servant it wounded went home, a canon rival, the eve of the Grail (break their wards first)
    var why = (tpWounded(t, r) ? 30 : 0) + (tpCanon(t, r) ? 12 : 0) + (eve && fl > 0 ? 18 : 0);
    if (why) take({ kind: 'invade', tgt: r, x: rh.x, y: rh.y, score: 22 + why + tpTaste(t, 'invade') - fl * 6 + (strong - 0.7) * 30 - d(rh) });
    // the lure: needs a master fit to slip in
    if (ms && ms.hp > ms.def.hp * 0.85 && !I.svDead) take({ kind: 'lure', tgt: r, x: rh.x, y: rh.y, score: 26 + tpTaste2(t, 'lure') + (tpCanon(t, r) ? 8 : 0) - fl * 5 - d(rh) });
    // the bait: the master walks out near a rival that was seen, the servant shadowing unseen
    var p = I.sv || I.m;
    if (p && ms && ms.hp > ms.def.hp * 0.9 && me.def.cls !== 'Berserker') take({ kind: 'bait', tgt: r, x: p.x, y: p.y, score: 28 + tpTaste2(t, 'bait') - p.age / 4 - d(p) });
  });
}
// where a team's master goes under its plan (null: the usual following of its servant)
function tpMasterPoint(m) {
  if (!G.plans || !m.def.isMaster) return null; var P = G.plans[m.team]; if (!P) return null;
  if (P.kind === 'bait') return { x: P.x, y: P.y, k: 0.6 };
  if (P.kind !== 'lure' || P.stage !== 'act') return null;
  // slip in once the defender's servant is drawn away from its master
  var rs = G.f.filter(function (f) { return f.team === P.tgt && !f.def.isMaster && f.st !== 'dead'; })[0], rm = G.f.filter(function (f) { return f.team === P.tgt && f.def.isMaster && f.st !== 'dead'; })[0];
  if (!rm) return null;
  var drawn = !rs || Math.hypot(rs.x - rm.x, rs.y - rm.y) > 650;
  if (!drawn && !P.slip) return { x: P.wx, y: P.wy, k: 0.8, hold: true };
  if (!P.slip) { P.slip = G.time; G.planLog.slip = (G.planLog.slip || 0) + 1; FX.say(m, 'plan_slip'); }
  return { x: P.ix, y: P.iy, k: 1, strike: rm };
}
// the servant's part in the two plays (called from tpPoint)
function tpPoint2(f, P) {
  if (P.kind === 'lure') { var d = Math.hypot(f.x - P.x, f.y - P.y); return { x: P.lx, y: P.ly, hold: d < 200, k: 0.9 }; }
  if (P.kind === 'bait') return { spirit: true, follow: true };
  return null;
}
function tpStart2(P, c) {
  if (c.kind === 'lure') {
    var dr = tpDoor(c.tgt), F = G.fields && G.fields[c.tgt], ox = dr.x - (F ? F.x : dr.ix), oy = dr.y - (F ? F.y : dr.iy), L = Math.hypot(ox, oy) || 1;
    // the servant stands out in the street before the door, the master waits off to one side
    P.lx = dr.x + ox / L * 380; P.ly = dr.y + oy / L * 380; P.wx = dr.x + oy / L * 700 + ox / L * 300; P.wy = dr.y - ox / L * 700 + oy / L * 300;
    P.x = P.lx; P.y = P.ly; P.ix = dr.ix; P.iy = dr.iy; P.room = dr.room;
  }
}
/* sabotage: anyone at the heart of a rival field, unopposed and out of a fight, breaks the wards */
function sabTick(dt) {
  if (!G.fields || !G.clock || G.mode !== 'war' || finalNight()) return;
  var ph = G.clock.phase + G.clock.n;
  G.f.forEach(function (f) {
    if (f.st === 'dead' || f.spirit === 2 || f.resc || G.time - (f.lastHitT || -99) < SAB.quiet || G.time - (f.lastDealT || -99) < SAB.quiet) { if (f.sab) f.sab = null; return; }
    var hit = null;
    for (var k in G.fields) { var F = G.fields[k], t = +k; if (t === f.team || F.lvl <= 0 || pactTeams(t, f.team) || F.sabPh === ph) continue; if (f.x < MAP.cityW && Math.hypot(f.x - F.x, f.y - F.y) < SAB.r) { hit = F; break; } }
    if (!hit) { if (f.sab) f.sab = null; return; }
    var guard = G.f.some(function (o) { return o.team === hit.team && o.st !== 'dead' && o.spirit !== 2 && Math.hypot(o.x - f.x, o.y - f.y) < SAB.guard && !!(o.x > MAP.cityW) === !!(f.x > MAP.cityW); });
    if (guard) { if (f.sab) f.sab.p = Math.max(0, f.sab.p - dt); return; }
    if (!f.sab || f.sab.team !== hit.team) f.sab = { team: hit.team, p: 0 };
    f.sab.p += dt;
    if (f.sab.p >= SAB.time) { sabotage(hit, f, ph); f.sab = null; }
  });
}
function sabotage(F, f, ph) {
  F.lvl = Math.max(0, F.lvl - 1); F.sabPh = ph; F.fouled = upg(F.team, 'spring') > 0 ? true : F.fouled;
  F.sabMark = { x: f.x, y: f.y, t: G.time, by: f.team };
  if (G.board && G.board[F.team]) boardSet(F.team, f, 1, BSRC.site, f.x, f.y);
  G.planLog = G.planLog || { start: {}, done: 0, abort: 0, reached: 0 }; G.planLog.sab = (G.planLog.sab || 0) + 1;
  FX.event('sabotage', { team: F.team, by: f.team, x: f.x, y: f.y, lvl: F.lvl, fouled: !!F.fouled });
}
