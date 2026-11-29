/* ---- events. At most one per night and one per day, each with a clear headline on screen.
   Each war shuffles a night deck and a day deck and never repeats an event. Lore first: if the canon
   character is in the war, they host or cause it and the event comes up sooner; if not, a stand-in does.
   Nights: the Challenge, the Church's Bounty, the Horror in the River, the Assassin's False Death,
   Berserker Unchained. Days (about 60%): the Sealed School, the King's Banquet, the Overseer's Summons.
   The final night: the Grail descends on one of Fuyuki's three ley lines, pure or corrupted. ---- */
var EVT = {
  nightAt: 45, dayAt: 35, dayChance: 1, quietChance: 0.35,
  challenge: { x: 9300, y: 6640, r: 620, dur: 170, accept: 0.65, acceptHp: 0.6 },
  school: { x: 4050, y: 3020, r: 760, dur: 200, circles: [[3520, 3010], [4580, 2960], [4050, 3380]], need: 9, drainM: 0.5, drainS: 1.0, floor: 10, mobMax: 12, mobEvery: 7, mobHp: 24, contest: 95, wave0: 6, waveEvery: 32, waveBase: 2, waveGrow: 1, waveCap: 5, guard: 1.5, harvest: 0.08 },
  banquet: { x: 11000, y: 1150, r: 300, need: 20 }, // the castle courtyard
  summons: { x: 1450, y: 3220, r: 280, need: 20 },
  horror: { hp: 1400, r: 110, path: [[6000, 4300], [6000, 2620]], spd: 70, slamEvery: 2.1, slamR: 125, slamDmg: 16, tent: 200, truceR: 1100 },
  berserk: { dur: 90, dmg: 1.3, drain: 0.01, floor: 0.25 },
  grail: { at: 0, hold: 15, r0: 2000, r1: 550, shrink: 80, dmg: 3, dmgC: 5, heal: 2, poolEvery: 3.5 }
};
var GRAIL_SITES = [{ x: 1500, y: 1060, name: 'Ryuudou Temple' }, { x: 1300, y: 3080, name: 'the Fuyuki Church hill' }, { x: 10450, y: 5050, name: 'the Fuyuki Civic Hall' }];
var NIGHT_DECK = { challenge: 'diarmuid', bounty: 'gilles', horror: 'gilles', berserk: ['heracles', 'lancelot'], demo: 'kiritsugu', shadow: null }, DAY_DECK = { school: 'medusa', banquet: 'iskandar', summons: 'caren', festival: null };
function eventsOn() { return clockOn() && !G.quick && MAP.cityW; }
function evAlive(id) { return G.f.filter(function (f) { return f.def.id === id && f.st !== 'dead'; })[0]; }
function loreHost(ids) { if (!ids) return null; ids = [].concat(ids); for (var i = 0; i < ids.length; i++) { var f = evAlive(ids[i]); if (f) return f; } return null; }
// event sets (war setup): random draws from every event; the Fourth and Fifth War sets keep to that war's events
var EVSETS = {
  fourth: { night: ['challenge', 'bounty', 'horror', 'berserk', 'demo'], day: ['banquet', 'summons'] },
  fifth: { night: ['shadow', 'berserk', 'challenge', 'bounty'], day: ['school', 'summons', 'festival'] }
};
function buildDecks() {
  var set = EVSETS[G.evSet];
  function deal(D, which) { return Object.keys(D).filter(function (k) { return !set || set[which].indexOf(k) >= 0; }).map(function (k) { return { k: k, s: rnd() + (loreHost(D[k]) ? 0.7 : 0) }; }).sort(function (a, b) { return b.s - a.s; }).map(function (q) { return q.k; }); }
  G.deck = { night: deal(NIGHT_DECK, 'night'), day: deal(DAY_DECK, 'day') };
  if (G.forceSchool) G.deck.day = ['school'].concat(G.deck.day.filter(function (k) { return k !== 'school'; }));
}
function grailSite() { if (!G.grailSite) { var cv = cavernSite(); G.grailSite = cv && rnd() < EVT2.cavern.chance ? cv : GRAIL_SITES[Math.floor(rnd() * GRAIL_SITES.length)]; } return G.grailSite; }
function servantsAlive() { return G.f.filter(function (f) { return f.st !== 'dead' && !f.def.isMaster; }); }
function canRun(k) {
  var sv = servantsAlive(), teams = {}; sv.forEach(function (f) { teams[f.team] = 1; }); var n = Object.keys(teams).length;
  if (k === 'bounty' || k === 'challenge') return n >= 3;
  if (k === 'shadow') return shadowOk();
  if (k === 'demo') return n >= 2 && G.fields && Object.keys(G.fields).some(function (t) { return G.fields[t].lvl > 0 && !G.fields[t].backup; });
  return n >= 2;
}
function eventsTick(dt) {
  if (!eventsOn()) return;
  var c = G.clock, E = G.event;
  if (!E && !c.evDone && c.pending) {
    if (c.phase === 'night' && c.final && c.t >= EVT.grail.at) startGrail();
    else if (c.phase === 'night' && !c.final && c.t >= EVT.nightAt) startNight(c.pending);
    else if (c.phase === 'day' && c.pending === 'school' && c.t >= EVT.dayAt) startSchool();
  }
  E = G.event; if (!E) return;
  E.t += dt;
  if (E.kind === 'challenge') challengeTick(E, dt);
  else if (E.kind === 'bounty' && !G.f.some(function (f) { return f.team === E.team && f.st !== 'dead' && !f.def.isMaster; })) endEvent(null);
  else if (E.kind === 'horror') horrorTick(E, dt);
  else if (E.kind === 'berserk') berserkTick(E, dt);
  else if (E.kind === 'demo') demoTick(E, dt);
  else if (E.kind === 'shadow') shadowTick(E, dt);
  else if (E.kind === 'school') schoolTick(E, dt);
  else if (E.kind === 'grail') grailTick(E, dt);
}
// a phase begins: the night or day draws its event from the deck
function newPhaseEvents() {
  var c = G.clock; if (!c) return; if (!G.deck) buildDecks();
  if (G.event && G.event.kind !== 'grail') { if (G.event.kind === 'horror') horrorDawn(G.event); if (G.event.kind === 'school') endSchool(G.event, false); else endEvent(null); }
  c.evDone = false; c.pending = null; G.festival = false;
  if (c.phase === 'night') {
    if (c.final) { c.pending = 'grail'; return; }
    // a long war may have one still night in the middle: a breather before the next storm
    if (c.nights >= 5 && c.n >= 2 && !c.hadQuiet && rnd() < EVT.quietChance) { c.hadQuiet = true; c.evDone = true; FX.event('quiet', {}); return; }
    c.pending = drawEvent('night'); return;
  }
  if (rnd() < EVT.dayChance || G.forceSchool) {
    var k = drawEvent('day'); if (!k) return;
    if (k === 'school') c.pending = 'school';
    else if (k === 'banquet') startBanquet();
    else if (k === 'summons') startSummons();
    else if (k === 'festival') startFestival();
  }
}
function drawEvent(which) { var D = G.deck[which]; for (var i = 0; i < D.length; i++) if (canRun(D[i])) return D.splice(i, 1)[0]; return null; }
function startNight(k) {
  if (k === 'challenge') startChallenge(); else if (k === 'bounty') startBounty(); else if (k === 'horror') startHorror(); else if (k === 'berserk') startBerserk(); else if (k === 'demo') startDemolition(); else if (k === 'shadow') startShadow();
  if (!G.event) G.clock.evDone = true;
}
function endEvent(msg) { var E = G.event; if (!E) return; G.event = null; if (G.clock) G.clock.evDone = true; G.mobs = (G.mobs || []).filter(function (m) { return m.exec || m.keep; }); if (E.kind === 'berserk' && E.f) { E.f.rampT = 0; E.f.alterT = 0; } FX.event('end', E, msg); }
function masterOf(team) { return G.f.filter(function (f) { return f.team === team && f.def.isMaster && f.st !== 'dead'; })[0]; }
function regainSeal(team) {
  var m = masterOf(team); if (!m) return false;
  if (sealsLeft(m) < SEALS) { m.seals = sealsLeft(m) + 1; FX.text(m, 'COMMAND SEAL RESTORED'); FX.fx('seal', m.x, m.y, m); }
  else { m.manaBonus = (m.manaBonus || 0) + 40; FX.text(m, 'MANA GRANTED'); }
  return true;
}
function teamKills(t) { return G.f.filter(function (f) { return f.st === 'dead' && f.killer && f.killer.team === t; }).length; }
/* ---- the Challenge: one servant calls out the others from the docks ---- */
function startChallenge() {
  var C = EVT.challenge, h = loreHost('diarmuid');
  if (!h) { var pool = servantsAlive().filter(function (f) { return masterOf(f.team); }), pref = pool.filter(function (f) { return /Saber|Lancer|Rider/.test(f.def.cls); }); pool = pref.length ? pref : pool; h = pool[Math.floor(rnd() * pool.length)]; }
  if (!h) return;
  var E = { kind: 'challenge', host: h, team: h.team, x: C.x, y: C.y, r: C.r, dur: C.dur, t: 0, accepted: false, goers: {} };
  servantsAlive().forEach(function (f) { if (f.team !== h.team && G.ai[f.idx] && f.hp > f.def.hp * C.acceptHp && rnd() < C.accept) E.goers[f.idx] = true; });
  G.event = E; FX.event('challenge', E);
}
function challengeTick(E, dt) {
  var h = E.host, inside = function (f) { return f.st !== 'dead' && f.x < MAP.cityW && Math.hypot(f.x - E.x, f.y - E.y) < E.r; };
  if (h.st === 'dead') { endEvent('The challenger has fallen elsewhere. The docks fall quiet.'); return; }
  if (!E.accepted && inside(h) && servantsAlive().some(function (f) { return f.team !== h.team && inside(f) && f.spirit !== 2; })) { E.accepted = true; FX.event('accepted', E); }
  if (E.t >= E.dur) { if (!E.accepted && inside(h)) { regainSeal(h.team); FX.event('unanswered', E); } endEvent(E.accepted ? 'The challenge ends without a victor.' : null); }
}
function challengeKill(f) {
  var E = G.event; if (!E || E.kind !== 'challenge' || f.def.isMaster || !f.killer || f.killer.def.isMaster) return;
  if (Math.hypot(f.x - E.x, f.y - E.y) > E.r + 200) return;
  var w = f.killer.team; regainSeal(w); endEvent(null); FX.event('challengeWon', { team: w, loser: f });
}
/* ---- the Church's Bounty ---- */
function startBounty() {
  var ids = {}; servantsAlive().forEach(function (f) { ids[f.team] = 1; }); ids = Object.keys(ids).map(Number);
  var gil = evAlive('gilles'), t = gil ? gil.team : ids.sort(function (a, b) { return (G.expo[b] || 0) - (G.expo[a] || 0) || (teamKills(b) - teamKills(a)); })[0];
  G.event = { kind: 'bounty', team: t, t: 0 }; G.reveal[t] = G.time + CLOCK.night; FX.event('bounty', G.event);
}
// the bounty is confirmed when the marked team's servant or master falls, or loses a life to a seal rescue
function bountyKill(f) { if (f && f.killer) bountyClaim(f, f.killer); }
function bountyClaim(f, by) {
  var E = G.event; if (!E || E.kind !== 'bounty' || !f || f.team !== E.team || !by || by.team === E.team) return;
  var t = by.trueTeam !== undefined ? by.trueTeam : by.team;
  regainSeal(t); FX.event('bountyWon', { team: t, loser: f }); G.reveal[E.team] = 0; endEvent(null);
}
/* ---- the Horror in the River: a giant familiar rises in the Mion and climbs toward the Fuyuki Bridge.
   Every team near it is in truce. Bring it down before dawn, or the whole city sees it. ---- */
function startHorror() {
  var H = EVT.horror, cul = loreHost('gilles') || loreHost('medea'), m = { boss: true, x: H.path[0][0], y: H.path[0][1], r: H.r, hp: H.hp * (MAP.places ? 0.65 : 1), max: H.hp * (MAP.places ? 0.65 : 1), t: 0, leg: 1, slamT: 3, slams: [], dmgBy: {}, team: cul ? cul.team : undefined };
  G.mobs = (G.mobs || []).filter(function (q) { return q.exec || q.keep; }).concat([m]); G.event = { kind: 'horror', boss: m, culprit: cul ? cul.team : -1, t: 0 }; fightNoise(m.x, m.y, 20000); FX.event('horror', G.event);
}
function horrorTick(E, dt) {
  var H = EVT.horror, m = E.boss;
  if (m.dead) {
    var best = -1, bd = 0; for (var t in m.dmgBy) if (m.dmgBy[t] > bd) { bd = m.dmgBy[t]; best = +t; }
    for (var q in m.dmgBy) { var mm = masterOf(+q); if (mm) mm.mana = mm.manaMax; G.expo[+q] = Math.max(0, (G.expo[+q] || 0) - 30); }
    if (best >= 0) regainSeal(best);
    FX.event('horrorDown', { team: best }); endEvent(null); return;
  }
  m.t += dt;
  // it wades down the river along its path, then sways back and forth along the last stretch (any map)
  var last = H.path.length - 1;
  if (m.leg <= last) { var goal = H.path[m.leg], d = Math.hypot(goal[0] - m.x, goal[1] - m.y), st = H.spd * dt; if (d <= st) { m.x = goal[0]; m.y = goal[1]; m.leg++; m.swT = 0; } else { m.x += (goal[0] - m.x) / d * st; m.y += (goal[1] - m.y) / d * st; } }
  else { var pa = H.path[Math.max(0, last - 1)], pb = H.path[last], pl = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) || 1, reach = Math.min(300, pl); m.swT = (m.swT || 0) + dt; var u = (1 - Math.cos(m.swT * H.spd / reach * 1.57)) / 2 * reach; m.x = pb[0] - (pb[0] - pa[0]) / pl * u; m.y = pb[1] - (pb[1] - pa[1]) / pl * u; }
  if (E.culprit >= 0) { var cm = masterOf(E.culprit); if (cm && cm.manaMax) cm.mana = Math.min(cm.manaMax, cm.mana + 1.2 * dt); }
  // the horror slams at whoever is in reach: a marked circle, then the blow
  m.slamT -= dt;
  if (m.slamT <= 0) { m.slamT = H.slamEvery; var tg = G.f.filter(function (f) { return f.st !== 'dead' && f.spirit !== 2 && f.team !== E.culprit && Math.hypot(f.x - m.x, f.y - m.y) < m.r + 260; }); if (tg.length) { var v = tg[Math.floor(rnd() * tg.length)]; m.slams.push({ x: v.x, y: v.y, t: 0 }); FX.fx('horrorSlam0', v.x, v.y); } }
  m.slams.forEach(function (s) { s.t += dt; if (!s.hit && s.t >= 0.9) { s.hit = true; FX.fx('horrorSlam', s.x, s.y); G.f.forEach(function (f) { if (f.st !== 'dead' && f.spirit !== 2 && f.team !== E.culprit && Math.hypot(f.x - s.x, f.y - s.y) < H.slamR + FR) hurt(null, f, { dmg: H.slamDmg, power: 2, stag: 0.5, kind: 'melee', key: 'horror', hs: 0.06 }, 1, { x: s.x, y: s.y }); }); FX.shake(5); } });
  m.slams = m.slams.filter(function (s) { return s.t < 1.4; });
}
function horrorDawn(E) { if (E.boss.dead) return; for (var t in G.fields) if (+t !== E.culprit) expose(+t, 40); if (E.culprit >= 0) expose(E.culprit, 100); FX.event('horrorDawn', E); }
// a Noble Phantasm fired near the horror always finds it
function npHitsBoss(f, a) { if (!G.mobs) return; G.mobs.forEach(function (m) { if (m.boss && !m.dead && Math.hypot(m.x - f.x, m.y - f.y) < 700) mobHurt(m, (a.dmg || 30) * 2.5 * f.def.dmg, f.team); }); }
/* ---- the False Death rides on fights now (2.0 update 11, 61d-board.js); ghosted() still hides the team ---- */
function ghosted(f, e) { return !!(G.ghost && G.ghost[e.team] > G.time && !(G.fd && G.fd.team === e.team && G.fd.seen[f.team]) && !(sameZone(f, e) && dist(f, e) < 220) && !(f.lastHit && f.lastHit.by && f.lastHit.by.team === e.team && G.time - (f.lastHitT || -99) < 4)); }
/* ---- Berserker Unchained: a master loses control, and the servant runs wild ---- */
function startBerserk() {
  // a Berserker breaks loose; with none left, the Grail's mud takes the most wounded servant instead and returns it as an Alter
  var B = EVT.berserk, berserkers = servantsAlive().filter(function (f) { return f.def.cls === 'Berserker' && masterOf(f.team); });
  var h = loreHost(['heracles', 'lancelot']); if (h && !masterOf(h.team)) h = null; if (!h) h = berserkers[0] || null;
  var taint = !h;
  if (taint) h = servantsAlive().filter(function (f) { return masterOf(f.team); }).sort(function (a, b) { return (b.stat.taken || 0) - (a.stat.taken || 0); })[0];
  if (!h) return;
  h.rampT = G.time + B.dur; G.reveal[h.team] = h.rampT; if (h.spirit) h.spirit = 0;
  if (taint) { h.alterT = h.rampT; G.taintSeen = true; } // the Grail has shown its corruption: it will descend black
  G.event = { kind: 'berserk', taint: taint, f: h, team: h.team, t: 0, dur: B.dur }; FX.event(taint ? 'taint' : 'berserk', G.event);
}
function berserkTick(E, dt) {
  var f = E.f, B = EVT.berserk;
  if (f.st === 'dead' || E.t >= E.dur) { berserkPerk(E); endEvent(f.st === 'dead' ? 'The rampage is over.' : 'Its master regains control.'); return; }
  if (f.hp > f.def.hp * B.floor) f.hp = Math.max(f.def.hp * B.floor, f.hp - f.def.hp * B.drain * dt);
}
function rampTarget(f) { var best = null, bv = -1; servantsAlive().forEach(function (e) { if (e.team === f.team || e.spirit === 2) return; var d = dist(f, e); if (d > 3200) return; var v = e.hp - d * 0.05; if (v > bv) { bv = v; best = e; } }); return best; }
/* ---- the school: a bounded field drains everyone inside; skeleton familiars rise; three circles hold it up ---- */
function startSchool() {
  var S = EVT.school, med = evAlive('medusa'), culprit = med && med.partner && med.partner.st !== 'dead' ? med.team : -1, R = schoolRoom();
  var cx = R ? (R.x0 + R.x1) / 2 : S.x, cy = R ? (R.y0 + R.y1) / 2 : S.y;
  // the seal's circles stand in the three classrooms
  var circ = R ? [[R.x0 + 324, R.y0 + 420], [R.x0 + 924, R.y0 + 420], [R.x0 + 1524, R.y0 + 420]] : S.circles;
  var E = { kind: 'school', x: Math.round(cx), y: Math.round(cy), r: R ? Math.round(Math.hypot(R.x1 - R.x0, R.y1 - R.y0) / 2) : S.r, dur: G.clock && G.clock.len ? Math.max(60, Math.min(S.dur, G.clock.len - G.clock.t - 4)) : S.dur, t: 0, culprit: culprit, door: schoolOut(), circles: circ.map(function (p) { return { x: p[0], y: p[1], r: 75, prog: {}, up: true, by: -1 }; }), allowed: {}, broken: {}, mobT: 2, students: [], wave: 0, waveT: S.wave0, taken: 0 };
  G.f.forEach(function (f) { if (f.st !== 'dead' && (zoneOf(f) === 'school' || f.team === culprit)) E.allowed[f.idx] = true; });
  for (var i = 0; i < 26; i++) { var cr = i % 3, sx = R ? R.x0 + 60 + cr * 600 + rnd() * 480 : E.x, sy = R ? R.y0 + 180 + rnd() * 520 : E.y; E.students.push({ x: sx, y: sy, down: 0, id: i }); }
  G.mobs = (G.mobs || []).filter(function (m) { return m.exec || m.keep; }); G.event = E; FX.event('school', E);
}
function inSchool(f) { var E = G.event; return !!(E && E.kind === 'school' && zoneOf(f) === 'school'); }
// just outside the academy's front doors: where the sealed field puts back anyone who tries to enter
function schoolOut() { var d = (MAP.doors || []).filter(function (q) { return q.id === 'school'; })[0]; return d ? { x: Math.round(d.out.x + d.out.nx * 90), y: Math.round(d.out.y + d.out.ny * 90) } : { x: 4050, y: 2930 }; }
function schoolRoom() { return (MAP.rooms || []).filter(function (r) { return r.id === 'school'; })[0]; }
// the Blood Fort is a field for people: a master may walk in (and is then held like everyone else), but a servant who
// was outside when it rose gets in only when its master, inside, calls it with a Command Seal (as Saber was, in the story)
function schoolLetIn(f) { var E = G.event; if (!E || E.kind !== 'school') return true; if (E.allowed[f.idx]) return true; if (f.def.isMaster) { E.allowed[f.idx] = true; return true; } return false; }
function schoolBars(f, d) { var E = G.event; if (!E || E.kind !== 'school' || d.room !== 'school' || schoolLetIn(f)) return false; if (!(f.barT > G.time)) { f.barT = G.time + 3; FX.text(f, 'ONLY A COMMAND SEAL CAN CALL A SERVANT IN'); } f.doorT = 0.5; return true; }
// skeletons rise near a circle but never on top of anyone: at least 150 from every fighter, on open floor
function schoolSpawn(c) {
  var R = schoolRoom();
  for (var i = 0; i < 48; i++) {
    var a = rnd() * 6.283, d = 40 + rnd() * (i < 16 ? 140 : 300), x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d;
    if (R && (x < R.x0 + 30 || x > R.x1 - 30 || y < R.y0 + 30 || y > R.y1 - 30)) continue;
    if (G.f.some(function (f) { return f.st !== 'dead' && Math.hypot(f.x - x, f.y - y) < 150; })) continue;
    if (rectsIn(x - 16, y - 16, x + 16, y + 16).some(function (r) { return inRect(r, x, y, 18); })) continue;
    return { x: x, y: y };
  }
  return null;
}
// the blood seal keeps everyone inside until it breaks (the culprit's team may leave)
function schoolHolds(f, d) { var E = G.event; if (!E || E.kind !== 'school' || d.room !== 'school' || f.team === E.culprit) return false; if (!(f.barT > G.time)) { f.barT = G.time + 3; FX.text(f, 'THE BLOOD SEAL HOLDS YOU IN'); } f.doorT = 0.5; return true; }
function schoolTick(E, dt) {
  // a servant who was outside when it rose cannot enter, even in spirit form, unless a seal calls it; those inside are trapped until it breaks
  G.f.forEach(function (f) {
    if (f.st === 'dead' || zoneOf(f) !== 'school' || schoolLetIn(f)) return;
    { f.x = E.door.x; f.y = E.door.y; f.kx = f.ky = 0; if (!(f.barT > G.time)) { f.barT = G.time + 4; FX.text(f, 'THE FIELD HOLDS YOU OUT'); } }
  });
  // the drain: never kills, but it wears everyone down
  G.f.forEach(function (f) { if (f.st === 'dead' || f.team === E.culprit || !inSchool(f) || f.spirit === 2) return; var k = f.def.isMaster ? EVT.school.drainM : EVT.school.drainS; if (f.hp > EVT.school.floor) f.hp = Math.max(EVT.school.floor, f.hp - k * dt); });
  E.students.forEach(function (s, i) { if (E.t > 12 + i * 6) { if (s.down < 1 && s.down + dt >= 1) E.taken++; s.down = Math.min(1, s.down + dt); } });
  // each student who falls feeds the culprit's servant a little: the longer it holds, the stronger Rider's team grows
  if (E.culprit >= 0) { var cs = G.f.filter(function (f) { return f.team === E.culprit && !f.def.isMaster && f.st !== 'dead'; })[0]; if (cs) { cs.mom = Math.min(100, cs.mom + 0.05 * E.taken * dt); if (cs.hp < cs.def.hp) cs.hp = Math.min(cs.def.hp, cs.hp + 0.04 * E.taken * dt); } }
  // an AI master trapped inside calls its servant in with a Command Seal while it can spare one
  aiSchoolCall(E);
  if (E.culprit >= 0) { var cm = G.f.filter(function (f) { return f.team === E.culprit && f.def.isMaster && f.st !== 'dead'; })[0]; if (cm && cm.manaMax) cm.mana = Math.min(cm.manaMax, cm.mana + 1.5 * dt); }
  // familiars rise from the circles that still stand
  // they rise in waves from every circle still standing, each wave bigger; between waves there is time to work on the circles
  var X = EVT.school, up = E.circles.filter(function (c) { return c.up; }); E.waveT -= dt;
  if (E.waveT <= 0 && up.length && G.f.some(function (f) { return f.st !== 'dead' && f.team !== E.culprit && inSchool(f); })) {
    E.wave++; E.waveT = X.waveEvery; var per = Math.min(X.waveCap, X.waveBase + X.waveGrow * (E.wave - 1)), live = G.mobs.filter(function (m) { return !m.dead && !m.exec && !m.keep; }).length, made = 0;
    up.forEach(function (c) { for (var n = 0; n < per && live < X.mobMax; n++) { var sp = schoolSpawn(c); if (!sp) continue; live++; made++; G.mobs.push({ x: sp.x, y: sp.y, hp: X.mobHp + 4 * (E.wave - 1), atkT: 1 + rnd() * 0.6, t: 0, dead: false, vx: 0, vy: 0 }); } });
    if (made) FX.event('schoolWave', { n: E.wave, made: made, x: E.x, y: E.y });
  }
  mobsTick(E, dt);
  // breaking the circles: stand in one, uncontested by familiars, until it shatters; a hit sets you back a little
  E.circles.forEach(function (c) {
    if (!c.up) return;
    // the culprit's team can stand on a circle to hold it: no one makes progress, and what they made seeps away
    c.guarded = G.f.some(function (f) { return f.st !== 'dead' && f.team === E.culprit && f.spirit !== 2 && Math.hypot(f.x - c.x, f.y - c.y) < c.r + 40; });
    if (c.guarded) for (var tq in c.prog) c.prog[tq] = Math.max(0, c.prog[tq] - X.guard * dt);
    G.f.forEach(function (f) {
      if (f.st === 'dead' || f.team === E.culprit || f.spirit === 2 || Math.hypot(f.x - c.x, f.y - c.y) > c.r) return;
      if (G.mobs.some(function (m) { return !m.dead && Math.hypot(m.x - c.x, m.y - c.y) < EVT.school.contest; })) return;
      if (c.guarded) return;
      if (G.time - (f.lastHitT || -99) < 0.6) return;
      c.prog[f.team] = (c.prog[f.team] || 0) + dt;
      if (c.prog[f.team] >= EVT.school.need) { c.up = false; c.by = f.team; E.broken[f.team] = (E.broken[f.team] || 0) + 1; if (!hasPerk(f.team, 'prana')) grantPerk(f.team, 'prana'); FX.event('circle', { team: f.team, c: c, left: E.circles.filter(function (q) { return q.up; }).length }); var m = G.f.filter(function (q) { return q.team === f.team && q.def.isMaster && q.st !== 'dead'; })[0]; if (m) { m.mana = m.manaMax; } G.expo[f.team] = Math.max(0, (G.expo[f.team] || 0) - 30); }
    });
  });
  if (!E.circles.some(function (c) { return c.up; })) { E.truceEnd = G.time + 20; schoolShattered(E); endSchool(E, true); return; }
  if (E.t >= E.dur) endSchool(E, false);
}
// whoever broke the last circle sees the culprit for what it is: Rider's true name, and where that team is until dusk
function schoolShattered(E) {
  var last = E.circles.reduce(function (a, c) { return c.by >= 0 ? c : a; }, null), t = last ? last.by : -1;
  if (t < 0 || E.culprit < 0) return;
  var cs = G.f.filter(function (f) { return f.team === E.culprit && !f.def.isMaster; })[0]; if (cs) learnName(t, cs, 'school');
  G.intel = G.intel || {}; G.intel[t] = { team: E.culprit, until: G.time + Math.max(60, G.clock ? G.clock.len - G.clock.t : 120) };
  FX.event('schoolBroke', { team: t, culprit: E.culprit });
}
// an AI master inside, with its servant left outside, spends a Command Seal to call it in (it keeps at least one for a rescue)
function aiSchoolCall(E) {
  G.f.forEach(function (m) {
    if (!G.ai[m.idx] || !m.def.isMaster || m.st === 'dead' || m.team === E.culprit || !inSchool(m) || E.called && E.called[m.team]) return;
    var sv = m.partner; if (!sv || sv.st === 'dead' || inSchool(sv) || sealsLeft(m) < 2 || E.t < 6) return;
    E.called = E.called || {}; E.called[m.team] = true; useSeal(m, 'warp');
  });
}
function endSchool(E, broken) {
  G.lastSchool = { truceEnd: G.time + 20, x: E.x, y: E.y, r: E.r, betray: {} };
  G.f.forEach(function (f) { if (G.ai[f.idx] && rnd() < 0.15) G.lastSchool.betray[f.team] = true; });
  if (!broken && E.culprit >= 0) { expose(E.culprit, 100); grantPerk(E.culprit, 'harvest'); }
  endEvent(broken ? 'The bounded field shatters. The students will wake.' : 'The students are taken to hospital. ' + (E.culprit >= 0 ? 'The Church knows who did this.' : 'Whoever did this got away.'));
}
function mobsTick(E, dt) {
  G.mobs.forEach(function (m) {
    if (m.dead || m.boss || m.exec || m.keep) return; m.t += dt; m.atkT -= dt;
    var tg = null, bd = 900; G.f.forEach(function (f) { if (f.st === 'dead' || f.team === E.culprit || f.spirit === 2 || !inSchool(f)) return; var d = Math.hypot(f.x - m.x, f.y - m.y); if (d < bd) { bd = d; tg = f; } });
    if (!tg) { m.vx = m.vy = 0; return; }
    var a = Math.atan2(tg.y - m.y, tg.x - m.x); m.face = a;
    if (bd > 34) { m.x += Math.cos(a) * 140 * dt; m.y += Math.sin(a) * 140 * dt; m.vx = Math.cos(a); m.vy = Math.sin(a); rectsIn(m.x - 14, m.y - 14, m.x + 14, m.y + 14).forEach(function (r) { pushOutRect(m, r, 12); }); }
    else if (m.atkT <= 0) { m.atkT = 1.2; m.swing = G.time; hurt(null, tg, { dmg: 5, power: 1, stag: 0.12, kind: 'melee', key: 'mob', hs: 0.03 }, 1, { x: m.x, y: m.y }); }
  });
  G.mobs = G.mobs.filter(function (m) { return !m.dead || m.exec || m.keep; });
}
// fighters' blows and shots also strike familiars
function hitMobsArc(f, a, mult) { if (!G.mobs || !G.mobs.length) return; G.mobs.forEach(function (m) { if (!m.dead && Math.hypot(m.x - f.x, m.y - f.y) - (m.r || 16) - (m.boss ? EVT.horror.tent : 0) <= (a.reach || 60) + 20) mobHurt(m, a.dmg * (mult || 1) * f.def.dmg * (f.def.isMaster ? 2 : 1), f.team); }); }
function hitMobsAt(x, y, r, dmg, team) { if (!G.mobs || !G.mobs.length) return false; var hit = false; G.mobs.forEach(function (m) { if (!m.dead && Math.hypot(m.x - x, m.y - y) <= r + (m.r || 16)) { mobHurt(m, dmg, team); hit = true; } }); return hit; }
function mobHurt(m, d, team) { if (m.team !== undefined && m.team === team) return; d = Math.max(4, d); m.hp -= d; if (m.boss && !(m.hurtFx > G.time)) { m.hurtFx = G.time + 0.2; FX.fx('horrorHurt', m.x, m.y); } if (m.scout) m.stunT = 0.9; if (team !== undefined) { m.dmgBy = m.dmgBy || {}; m.dmgBy[team] = (m.dmgBy[team] || 0) + d; } FX.spark(m.x, m.y, m.boss ? '#7a3a8a' : '#e8e2d0', 5); if (m.hp <= 0) { m.dead = true; FX.fx(m.boss ? 'bossDie' : 'mobDie', m.x, m.y, null); } }
/* ---- truce: the sealed school (and a moment after), the horror in the river, the banquet table, the Church's summons ---- */
function truceZone(f) {
  var E = G.event;
  if (E && E.kind === 'school' && inSchool(f)) return 'school';
  if (E && E.kind === 'horror' && !E.boss.dead && f.team !== E.culprit && f.x < MAP.cityW && Math.hypot(f.x - E.boss.x, f.y - E.boss.y) < EVT.horror.truceR) return 'horror';
  var L = G.lastSchool; if (L && G.time < L.truceEnd && f.x < MAP.cityW && Math.hypot(f.x - L.x, f.y - L.y) < L.r + 200 && !L.betray[f.team]) return 'school';
  if (G.tasks) for (var i = 0; i < G.tasks.length; i++) { var k = G.tasks[i]; if ((k.kind === 'banquet' || k.kind === 'summons') && (k.kind === 'banquet' || f.x < MAP.cityW) && Math.hypot(f.x - k.x, f.y - k.y) < k.r + 120) return k.kind; }
  if (banqApproach(f) && G.time - (f.lastDealT === undefined ? -99 : f.lastDealT) > BANQ_SAFE) return 'approach';
  return null;
}
// the way in to the King's table: the castle's grounds and its hall (rooms), while the banquet runs
var BANQ_SAFE = 30, BANQ_APPROACH = 1150;
// the new map's castle grounds are 1.5x the old map's, so the safe approach reaches farther there
function banqR() { return BANQ_APPROACH * (MAP.places ? 1.75 : 1); }
function banquetOn() { return !!(G.tasks && G.tasks.some(function (k) { return k.kind === 'banquet'; })); }
function banqApproach(f) {
  if (!banquetOn()) return false; var z = zoneOf(f);
  if (z === 'einzbern' || z === 'court') return true;
  var gx = EVT.banquet.gx !== undefined ? EVT.banquet.gx : EVT.banquet.x, gy = EVT.banquet.gy !== undefined ? EVT.banquet.gy : EVT.banquet.y;
  return f.x < MAP.cityW && Math.hypot(f.x - gx, f.y - gy) < banqR();
}
// teams not at the table keep away from the castle while the banquet runs (hunts and plans skip points there)
function banqAvoid(p) { return banquetOn() && p.x < MAP.cityW && Math.hypot(p.x - EVT.banquet.x, p.y - EVT.banquet.y) < banqR() + 200; }
function inTruce(a, b) { if (!eventsOn() || !a || !b || a.team === b.team || (G.oath && (G.oath[a.team] || G.oath[b.team]))) return false; var za = truceZone(a), zb = truceZone(b); if (za === 'banquet' || zb === 'banquet' || za === 'summons' || zb === 'summons' || za === 'approach' || zb === 'approach') return true; return !!za && za === zb; }
// the King's table is a sanctuary while the banquet runs: no one at it can be hurt or hurt anyone, even from outside
function banquetLeft() { var c = G.clock; return c && !c.final && c.phase === 'day' ? c.len - c.t : 0; }
// truce rules: the AI never strikes there (it drops truce partners from enemiesOf); a blow at a team that struck at yours in the
// last TRUCE.defend seconds is self-defence and costs nothing; a human's first blow is stopped with a warning, and only a
// second blow inside TRUCE.warn seconds breaks the oath (blows in the first TRUCE.grace seconds, like one burst, count as one)
var TRUCE = { defend: 5, warn: 4, grace: 0.6 };
function noteAggr(att, def) { if (!att || !def || att.team === def.team) return; G.aggr = G.aggr || {}; G.aggr[att.team + '>' + def.team] = G.time; }
function selfDefence(att, def) { return !!(G.aggr && G.time - (G.aggr[def.team + '>' + att.team] || -99) < TRUCE.defend); }
// a truce event at someone's home (the Banquet in the Einzbern courtyard): that home's field spares the guests while it runs
function fieldHostsTruce(F) {
  if (!G.tasks) return false;
  for (var i = 0; i < G.tasks.length; i++) { var k = G.tasks[i]; if ((k.kind === 'banquet' || k.kind === 'summons') && (inHomeField(F, k) || Math.hypot(k.x - F.x, k.y - F.y) < fieldR(F) + 800)) return true; }
  return false;
}
// returns true if the blow is stopped by the truce
function truceStops(att, def) {
  if (!att || !inTruce(att, def)) return false;
  if (G.ai[att.idx]) { G.simc = G.simc || {}; G.simc.aiStop = (G.simc.aiStop || 0) + 1; return true; }
  if (selfDefence(att, def)) return false;
  G.oathWarn = G.oathWarn || {}; var w = G.oathWarn[att.team], since = w === undefined ? 99 : G.time - w;
  if (since > TRUCE.warn) { G.oathWarn[att.team] = G.time; FX.event('truceWarn', { team: att.team }); return true; }
  if (since < TRUCE.grace) return true;
  G.oath = G.oath || {}; G.oath[att.team] = true; expose(att.team, 60); churchHeat(att.team, CHURCH.sendAt); G.reveal[att.team] = G.time + 60; FX.event('oath', { team: att.team });
  return false;
}
/* ---- the King's Banquet: Iskandar hosts if he lives, else the most kingly servant; with no king left, the Church holds a meeting instead ---- */
var KINGS = ['iskandar', 'gilgamesh', 'caerwyn', 'richard', 'leonidas'];
function startBanquet() {
  var host = loreHost(KINGS); if (!host) { startSummons(); return; }
  // the wine is set out in the castle courtyard, up the stair by the castle's entrance
  var bx = EVT.banquet.x, by = EVT.banquet.y;
  G.tasks.push({ kind: 'banquet', x: bx, y: by, r: EVT.banquet.r, name: 'The King’s Banquet', need: EVT.banquet.need * (MAP.places ? 0.6 : 1), prog: {}, done: {}, host: host.team, hostF: host });
  FX.event('banquet', { host: host.team, f: host });
}
function banquetSeated(k) { return G.f.filter(function (f) { return f.st !== 'dead' && !f.def.isMaster && f.spirit !== 2 && Math.hypot(f.x - k.x, f.y - k.y) < k.r; }).length; }
function banquetDone(t, k) {
  var here = {}; G.f.forEach(function (f) { if (f.st !== 'dead' && Math.hypot(f.x - k.x, f.y - k.y) < k.r + 120) here[f.team] = 1; });
  G.f.forEach(function (s) { if (s.st === 'dead' || s.def.isMaster) return; for (var q in here) if (+q !== s.team) learnName(+q, s, 'banquet'); });
  grantPerk(t, 'wine');
}
/* ---- the Overseer's Summons: masters are called to the Church under truce ---- */
function startSummons() {
  G.tasks.push({ kind: 'summons', x: EVT.summons.x, y: EVT.summons.y, r: EVT.summons.r, name: 'The Overseer’s Summons', need: EVT.summons.need, prog: {}, done: {} });
  FX.event('summons', {});
}
function summonsDone(t) {
  G.expo[t] = 0; G.grailKnown = G.grailKnown || {}; G.grailKnown[t] = true; grailSite();
  var un = servantsAlive().filter(function (s) { return s.team !== t && !G.tn[t][s.def.id]; }); if (un.length) learnName(t, un[Math.floor(rnd() * un.length)], 'church');
}
/* ---- the final night: the Grail descends on one of the three ley lines. Pure, it heals those at its heart;
   corrupted, its mud wells up inside the ring and maddens the servants near its center ---- */
function startGrail() {
  var g = EVT.grail, site = grailSite(), dead = G.f.filter(function (f) { return f.st === 'dead' && !f.def.isMaster; }).length;
  var corrupt = site.cavern || G.shadowSeen || G.taintSeen || rnd() < Math.min(0.75, 0.25 + 0.04 * dead);
  G.event = { kind: 'grail', x: site.x, y: site.y, name: site.name, r: site.cavern ? EVT2.cavern.r0 : g.r0, t: 0, corrupt: corrupt, pools: [], poolT: 3, cavern: !!site.cavern }; G.clock.evDone = true; FX.event('grail', G.event);
}
function grailTick(E, dt) {
  var g = EVT.grail, r0 = E.cavern ? EVT2.cavern.r0 : g.r0, r1 = E.cavern ? EVT2.cavern.r1 : g.r1; E.r = r1 + (r0 - r1) * Math.max(0, 1 - Math.max(0, E.t - (g.hold || 0)) / g.shrink); // appears at midnight, holds a moment, then closes
  G.f.forEach(function (f) {
    if (f.st === 'dead' || f.inM) return;
    if (E.cavern) { if (!inCavern(f)) { if (E.t > EVT2.cavern.grace) { var kc = g.dmgC * dt; f.hp -= kc; f.stat.taken += kc; if (f.hp <= 0) { f.cause = 'grail'; kill(f, true); } } return; } }
    else if (f.x > MAP.cityW) return;
    var d = Math.hypot(f.x - E.x, f.y - E.y);
    if (d > E.r) { var k = (E.corrupt ? g.dmgC : g.dmg) * dt; f.hp -= k; f.stat.taken += k; if (f.hp <= 0) { f.cause = 'grail'; kill(f, true); } return; }
    if (!E.corrupt && d < 280 && f.spirit !== 2) f.hp = Math.min(f.def.hp, f.hp + g.heal * dt);
    if (E.corrupt && d < 450 && !f.def.isMaster && f.hp > f.def.hp * 0.2) f.hp -= 0.8 * dt;
  });
  if (!E.corrupt) return;
  E.poolT -= dt;
  if (E.poolT <= 0) { E.poolT = g.poolEvery; var a = rnd() * 6.283, rr = Math.pow(rnd(), 1.6) * Math.min(E.r * 0.8, E.cavern ? 900 : 1400); E.pools.push({ x: E.x + Math.cos(a) * rr, y: E.y + Math.sin(a) * rr, r: 120, t: 0 }); }
  E.pools.forEach(function (p) { p.t += dt; if (p.t < 1.2) return; G.f.forEach(function (f) { if (f.st === 'dead' || f.spirit === 2 || f.inM || (E.cavern && !inCavern(f)) || Math.hypot(f.x - p.x, f.y - p.y) > p.r) return; f.hp -= 7 * dt; f.stat.taken += 7 * dt; if (f.hp <= 0) { f.cause = 'grail'; kill(f, true); } }); });
  E.pools = E.pools.filter(function (p) { return p.t < 7.2; });
}
function grailPull(f) { var E = G.event; if (!E || E.kind !== 'grail') return null; return { x: E.x, y: E.y, r: E.r }; }
function grailMad(f) { var E = G.event; return !!(E && E.kind === 'grail' && E.corrupt && !f.def.isMaster && Math.hypot(f.x - E.x, f.y - E.y) < 450); }
