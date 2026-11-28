/* ---- the War Board and the False Death (2.0 update 11) ----
   G.board[team][idx] = [st, src, t, x, y]: what that team believes about each rival fighter.
     st: 1 alive, 2 fallen. src: 0 unknown, 1 seen, 2 felt (a field or the stigmata), 3 ally (a pact partner), 4 Church notice, 5 rumor, 6 a battle site read.
   A death seen is known at once; everywhere else it reaches the board as a Church notice BOARD.notice[0]..[1] s later, and the
   False Death sends the very same notice. The AI is fooled the same way: a ghosted team is unknown to it (ghosted in knowsExact). */
var BOARD = { tick: 0.5, notice: [20, 60], seeDeath: 1300, rumor: 60 };
var FD = { hp: 0.55, witness: 900, hide: 12, near: 220, rest: 30 };
var BSRC = { unknown: 0, seen: 1, felt: 2, ally: 3, church: 4, rumor: 5, site: 6 };
function boardOn() { return !!(G && G.mode === 'war' && !G.quick && G.clock); }
function initBoard() {
  G.board = {}; G.boardQ = []; G.boardT = 0; G.fd = { used: false, team: -1, idx: -1, seen: {}, until: 0, rumorAt: 0 };
  G.f.forEach(function (f) { if (!G.board[f.team]) G.board[f.team] = {}; });
  for (var t in G.board) G.f.forEach(function (e) { if (e.team !== +t) G.board[t][e.idx] = [1, 0, 0, 0, 0]; });
}
function boardSet(t, e, st, src, x, y) { var B = G.board && G.board[t]; if (!B || e.team === t) return; B[e.idx] = [st, src, Math.round(G.time), Math.round(x === undefined ? e.x : x), Math.round(y === undefined ? e.y : y)]; }
function teamAlive(t) { return G.f.some(function (f) { return f.team === t && f.st !== 'dead'; }); }
function boardTick(dt) {
  if (!G.board) return;
  // Church notices and rumors come due
  for (var i = G.boardQ.length - 1; i >= 0; i--) { var q = G.boardQ[i]; if (G.time < q.at) continue; G.boardQ.splice(i, 1); boardNotice(q); }
  fdTick();
  G.boardT -= dt; if (G.boardT > 0) return; G.boardT = BOARD.tick;
  for (var t in G.board) {
    t = +t; if (!teamAlive(t)) continue; var me = G.f.filter(function (f) { return f.team === t && f.st !== 'dead'; });
    G.f.forEach(function (e) {
      if (e.team === t || e.st === 'dead' || e.spirit === 2 || e.resc) return;
      if (fdHidden(t, e) && me.some(function (m) { return sameZone(m, e) && dist(m, e) < FD.near; })) fdSeenBy(t, 'seen'); // seen alive up close
      var ent = G.board[t][e.idx]; if (ent && ent[0] === 2 && fdHidden(t, e)) return; // believed dead
      if (pactTeams(t, e.team)) { boardSet(t, e, 1, BSRC.ally); return; }
      if (!me.some(function (m) { return knowsExact(m, e); })) return;
      var felt = (G.seenBy && G.seenBy[t] && G.seenBy[t][e.idx] > G.time && !me.some(function (m) { return sameZone(m, e) && dist(m, e) < senseRange(); })) || stigSees(me[0], e) || (G.clock.final && !me.some(function (m) { return sameZone(m, e) && dist(m, e) < senseRange(); }));
      boardSet(t, e, 1, felt ? BSRC.felt : BSRC.seen);
    });
  }
}
function seesAt(t, x, y, z) { return G.f.some(function (m) { return m.team === t && m.st !== 'dead' && m.spirit !== 2 && Math.hypot(m.x - x, m.y - y) < BOARD.seeDeath && (!z || sameZone(m, z)); }); }
// a fighter died (or seemed to): witnesses know now, everyone else hears from the Church later
function boardDeath(f, fake) {
  if (!G.board) return; var told = [];
  for (var t in G.board) { t = +t; if (t === f.team) continue; if (seesAt(t, f.x, f.y, f)) { boardSet(t, f, 2, BSRC.seen); told.push(t); } }
  G.boardQ.push({ at: G.time + BOARD.notice[0] + rnd() * (BOARD.notice[1] - BOARD.notice[0]), kind: 'death', idx: f.idx, fake: !!fake, x: Math.round(f.x), y: Math.round(f.y) });
  return told;
}
function boardNotice(q) {
  var f = G.f[q.idx]; if (!f) return;
  if (q.kind === 'death') {
    if (q.fake && !(G.fd.until > G.time)) return; // the ruse was already seen through
    var teams = [];
    for (var t in G.board) { t = +t; if (t === f.team) continue; var ent = G.board[t][f.idx]; if (q.fake && G.fd.seen[t]) continue; if (!ent || ent[0] !== 2) { boardSet(t, f, 2, BSRC.church, q.x, q.y); teams.push(t); } }
    FX.event('notice', { f: f, teams: teams });
  } else if (q.kind === 'alive') { fdEnd('rumor'); }
}
/* ---- the False Death: an Assassin who takes a heavy blow before another team at night "dies" there ---- */
function fdTry(att, def, a) {
  if (!boardOn() || G.fd.used || def.def.isMaster || def.def.cls !== 'Assassin' || def.st === 'dead' || isDay() || G.clock.final) return false;
  if (!masterOf(def.team) || def.hp > def.def.hp * FD.hp || !(a.power >= 2 || a.key === 'np')) return false;
  var alive = {}; G.f.forEach(function (f) { if (f.st !== 'dead') alive[trueTeamOf(f)] = 1; }); if (Object.keys(alive).length < 3) return false;
  var wit = G.f.some(function (o) { return o.team !== def.team && o.st !== 'dead' && sameZone(o, def) && dist(o, def) < FD.witness; }); if (!wit) return false;
  falseDeath(def); return true;
}
function falseDeath(h) {
  var t = h.team, c = G.clock, until = G.time + (c.len - c.t) + CLOCK.day; // until the next dusk
  G.fd = { used: true, team: t, idx: h.idx, seen: {}, until: until, rumorAt: 0, x: Math.round(h.x), y: Math.round(h.y) };
  G.ghost = G.ghost || {}; G.ghost[t] = until; G.expo[t] = 0; G.reveal[t] = 0;
  for (var q in G.tn) if (+q !== t) delete G.tn[q][h.def.id];
  for (var s in G.seenBy) if (+s !== t) G.f.forEach(function (f) { if (f.team === t) delete G.seenBy[s][f.idx]; });
  G.f.forEach(function (f) { if (f.team !== t && f.lock && f.lock.team === t) f.lock = null; }); G.f.forEach(pickTarget);
  FX.fx('falseDeath', h.x, h.y, h); FX.chron('kill', { f: h, by: h.lastHit ? h.lastHit.by : null, cause: 'combat', np: '', fake: true });
  boardDeath(h, true);
  // the body dissolves where it fell; the Assassin slips away in spirit form
  h.st = 'idle'; h.act = null; h.spirit = 2; h.cnc = true; h.fdHideT = G.time + FD.hide; if (G.ai[h.idx]) { h.restUntil = G.time + FD.rest; h.recover = true; } // an AI Assassin slips home to rest, unseen h.iframes = Math.max(h.iframes || 0, 0.6);
  G.traces.push({ x: h.x, y: h.y, t: G.time, sv: [h.def.id], teams: [t], fd: t });
  FX.event('falsedeath', { team: t, f: h });
}
function fdHidden(t, e) { return !!(G.fd && G.fd.until > G.time && e.team === G.fd.team && !G.fd.seen[t]); }
// seen alive: striking someone gives it away to that team at once, and to everyone else by rumor a minute later
function fdSeenBy(t, how) {
  if (!(G.fd && G.fd.until > G.time) || t === G.fd.team || G.fd.seen[t]) return;
  G.fd.seen[t] = how || 'seen'; var h = G.f[G.fd.idx]; if (h && h.st !== 'dead') boardSet(t, h, 1, how === 'site' ? BSRC.site : BSRC.seen);
  if (!G.fd.rumorAt) { G.fd.rumorAt = G.time + BOARD.rumor; G.boardQ.push({ at: G.fd.rumorAt, kind: 'alive', idx: G.fd.idx }); }
  FX.event('fdSeen', { team: t, f: h, how: how || 'seen' });
}
function fdHit(att, def) { if (!(G.fd && G.fd.until > G.time) || !att || def.team === att.team) return; if (att.team === G.fd.team) fdSeenBy(def.team, 'seen'); else if (def.team === G.fd.team) fdSeenBy(att.team, 'seen'); }
function fdEnd(why) {
  if (!(G.fd && G.fd.until > G.time)) return; var h = G.f[G.fd.idx];
  G.fd.until = 0; if (G.ghost) G.ghost[G.fd.team] = 0;
  if (h && h.st !== 'dead') for (var t in G.board) { t = +t; if (t !== h.team && !G.fd.seen[t]) boardSet(t, h, 1, BSRC.rumor); }
  FX.event('fdEnd', { team: G.fd.team, f: h, why: why });
}
function fdTick() {
  if (!G.fd || !G.fd.until) return;
  var h = G.f[G.fd.idx];
  if (G.time >= G.fd.until || !h || h.st === 'dead') { fdEnd('dusk'); return; }
}
// the Einzbern vessel always knows how many servants the Grail still waits for
function grailWaits() { return Math.max(0, servantsAlive().length - 1); }
function einzbern(t) { return G.f.some(function (f) { return f.team === t && f.def.isMaster && (f.def.id === 'irisviel' || f.def.id === 'illya'); }); }
