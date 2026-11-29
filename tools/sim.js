#!/usr/bin/env node
// Balance report: runs many all-AI wars and summarises who wins, how fighters die and how the
// mana and contract systems are used. Usage: node tools/sim.js [wars=20] [teams=7]
'use strict';
const { loadEngine, run, aiWar } = require('../tests/engine.js');

const WARS = +(process.argv[2] || 20), TEAMS = +(process.argv[3] || 7), LIMIT = 1800;
const E = loadEngine();
const S = {}, M = {}, cause = { servant: {}, master: {} };
const tot = { civK: 0, exS: 0, exK: 0, endN: [], ended: 0, len: [], contracts: 0, marbles: 0, nps: 0, noMana: 0, seals: { np: 0, heal: 0, warp: 0 }, teamT: 0, deadT: 0, nights: [], expo: [], sanctions: 0, pact: {} };
const row = (T, id) => T[id] || (T[id] = { games: 0, wins: 0, kills: 0, deaths: 0, alive: 0 });
let noMana = 0; const taskN = {}, tnN = { np: 0, trace: 0 }; E.FX.task = (t, k) => { taskN[k.kind] = (taskN[k.kind] || 0) + 1; }; E.FX.truename = (t, s, how) => { tnN[how] = (tnN[how] || 0) + 1; }; const evN = {}, sanc = {}; E.FX.event = (k) => { evN[k] = (evN[k] || 0) + 1; }; E.FX.church = (k) => { if (k !== 'sanction') return; const G = E.G, key = (G.clock ? G.clock.phase : '-') + ':' + (G.event ? G.event.kind : 'none'); sanc[key] = (sanc[key] || 0) + 1; }; const demoN = { done: 0 }, deathAt = {}; const kill0 = E.FX.snd; E.FX.snd = function (n, f) { if (n === 'kill' && E.G.clock && f && !f.def.isMaster) { const c = E.G.clock, k = c.final ? 'final' : c.phase + c.n; deathAt[k] = (deathAt[k] || 0) + 1; } return kill0.apply(this, arguments); }; const ev0 = E.FX.event; E.FX.event = (k, d) => { ev0(k, d); if (k === 'demolished') demoN.done++; }; const text0 = E.FX.text; E.FX.text = function (f, s) { if (s === 'NO MANA') noMana++; return text0.apply(this, arguments); };
const t0 = Date.now();
for (let n = 0; n < WARS; n++) {
  const my = E.ORDER[n % E.ORDER.length], mm = E.MASTER_ORDER[(n * 3) % E.MASTER_ORDER.length];
  const G = aiWar(E, E.warTeams(my, mm, TEAMS), process.env.MAP ? { map: process.env.MAP } : undefined);
  // STRONG=1: team 0 stands in for two good players hunting together (top AI, tougher, never backs off)
  if (process.env.STRONG) G.f.forEach((f, i) => { if (f.team !== 0) return; f.def = Object.assign({}, f.def, { dmg: f.def.dmg * 1.3, hp: f.def.hp * 1.25 }); f.hp = f.def.hp; f.bold = true; G.ai[i] = E.mkAI(f, E.DIFF.champion); });
  const start = G.f.map((f) => ({ f, id: f.def.id }));
  let marble = null; noMana = 0; let ph = G.clock ? G.clock.phase + G.clock.n + (G.clock.final ? 'F' : '') : '', phEv = false, sawGrail = false;
  const teamsAlive = () => new Set(G.f.filter((f) => f.st !== 'dead' && f.def.isMaster).map((f) => f.team)).size;
  for (let i = 0; i < LIMIT * 60 && !G.over; i++) {
    E.simStep(E.STEP); if (G.marble && G.marble !== marble) { marble = G.marble; tot.marbles++; }
    if (G.clock) {
      if (G.event || (G.tasks || []).some((k) => k.kind === 'banquet' || k.kind === 'summons') || G.festival) phEv = true;
      const p2 = G.clock.phase + G.clock.n + (G.clock.final ? 'F' : '');
      if (p2 !== ph) { if (!/F$/.test(ph)) { tot.phases = (tot.phases || 0) + 1; tot.phEv = (tot.phEv || 0) + (phEv ? 1 : 0); } phEv = false;
        if (p2 === 'day2') (tot.aliveD2 = tot.aliveD2 || []).push(teamsAlive()); if (p2 === 'night3') (tot.aliveN3 = tot.aliveN3 || []).push(teamsAlive()); if (/F$/.test(p2)) { sawGrail = true; (tot.aliveF = tot.aliveF || []).push(teamsAlive()); } ph = p2; }
    }
    // dead time: a living team with no enemy within 1500 at night (days are meant to be quiet)
    if (i % 30 === 0 && (!G.clock || G.clock.phase === 'night')) {
      const alive = G.f.filter((f) => f.st !== 'dead'), teams = [...new Set(alive.map((f) => f.team))];
      for (const t of teams) { const mine = alive.filter((f) => f.team === t), foes = alive.filter((f) => f.team !== t);
        tot.teamT += 0.5; if (!mine.some((a) => foes.some((b) => Math.hypot(a.x - b.x, a.y - b.y) < 1500))) tot.deadT += 0.5; }
    }
  }
  tot.grail = (tot.grail || 0) + (sawGrail ? 1 : 0);
  if (G.clock) { tot.nights.push(G.clock.n); tot.expo.push(Math.max(0, ...Object.values(G.expo))); tot.sanctions += Object.keys(G.reveal).length; }
  tot.noMana += noMana;
  if (process.env.STRONG) { tot.strongWin = (tot.strongWin || 0) + (G.over && G.winner && G.winner.team === 0 ? 1 : 0); tot.strongOut = (tot.strongOut || 0) + (G.f.every((f) => f.team !== 0 || f.st === 'dead') ? 1 : 0); }
  if (G.over) { tot.ended++; tot.len.push(G.time); } { const C = G.church || { kills: {}, sent: 0, slain: 0 }; tot.civK += Object.values(C.kills).reduce((a, b) => a + b, 0); tot.exS += C.sent; tot.exK += C.slain; tot.endN.push(G.clock ? (G.clock.final ? 'F' : G.clock.n) : '-'); }
  tot.contracts += G.contracts || 0;
  if (G.pactLog) ['formed', 'broken', 'betray'].forEach((k) => { tot.pact[k] = (tot.pact[k] || 0) + G.pactLog[k]; });
  if (G.planLog) { tot.plan = tot.plan || { start: {}, done: 0, abort: 0, reached: 0 }; for (const k in G.planLog.start) tot.plan.start[k] = (tot.plan.start[k] || 0) + G.planLog.start[k]; ['done', 'abort', 'reached', 'slip', 'sab'].forEach((k) => { tot.plan[k] = (tot.plan[k] || 0) + (G.planLog[k] || 0); }); }
  tot.aiStop = (tot.aiStop || 0) + ((G.simc && G.simc.aiStop) || 0);
  const winTeam = G.winner ? G.winner.team : -1;
  for (const { f, id } of start) {
    const T = f.def.isMaster ? M : S, r = row(T, id);
    r.games++; tot.nps += f.def.isMaster ? 0 : f.stat.nps;
    if (f.team === winTeam && f.st !== 'dead') r.wins++;
    if (f.st === 'dead') { r.deaths++; const c = f.cause || 'other', C = cause[f.def.isMaster ? 'master' : 'servant']; C[c] = (C[c] || 0) + 1; if (f.killer) row(f.killer.def.isMaster ? M : S, f.killer.def.id).kills++; } else r.alive++;
    if (f.def.isMaster) for (const k in f.sealUsed) if (f.sealUsed[k]) tot.seals[k]++;
  }
}
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
function table(title, T) {
  console.log('\n' + title);
  console.log('  ' + 'name'.padEnd(12) + 'games'.padStart(6) + 'win%'.padStart(7) + 'kills/g'.padStart(9) + 'death%'.padStart(8));
  Object.keys(T).sort((a, b) => T[b].wins / T[b].games - T[a].wins / T[a].games).forEach((id) => { const r = T[id]; console.log('  ' + id.padEnd(12) + String(r.games).padStart(6) + pct(r.wins, r.games).padStart(7) + (r.kills / r.games).toFixed(2).padStart(9) + pct(r.deaths, r.games).padStart(8)); });
}
console.log(`Balance report: ${WARS} wars of ${TEAMS} teams (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
console.log(`  night dead time ${(100 * tot.deadT / Math.max(1, tot.teamT)).toFixed(0)}% of team-time; ended on night ${tot.nights.join(',')}; sanctions ${tot.sanctions}`);
console.log(`  day tasks per war: ${Object.entries(taskN).map(([k, v]) => k + ' ' + (v / WARS).toFixed(1)).join(', ')}; true names learned per war: by NP ${(tnN.np / WARS).toFixed(1)}, by battle site ${((tnN.trace || 0) / WARS).toFixed(1)}, at the banquet ${((tnN.banquet || 0) / WARS).toFixed(1)}`);
console.log(`  events per war: ${Object.entries(evN).filter(([k]) => k !== 'end').map(([k, v]) => k + ' ' + (v / WARS).toFixed(2)).join(', ')}`);
console.log(`  servant deaths by phase (per war): ${Object.entries(deathAt).map(([k, v]) => k + ' ' + (v / WARS).toFixed(2)).join(', ')}`);
console.log(`  sanctions by phase:event ${JSON.stringify(sanc)}`);
console.log(`  finished ${tot.ended}/${WARS}, length avg ${(avg(tot.len) / 60).toFixed(1)} min (min ${(Math.min(...tot.len) / 60).toFixed(1)}, max ${(Math.max(...tot.len) / 60).toFixed(1)})`);
console.log(`  per war: ${(tot.nps / WARS).toFixed(1)} NPs, ${(tot.noMana / WARS).toFixed(1)} blocked for mana, ${(tot.contracts / WARS).toFixed(2)} contracts, ${(tot.marbles / WARS).toFixed(2)} marbles`);
if (process.env.STRONG) console.log(`  strong team: won ${tot.strongWin}/${WARS}, eliminated ${tot.strongOut}/${WARS}`);
const avgN = (a) => a && a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-';
console.log(`  pacing: teams with a master alive at Day 2 ${avgN(tot.aliveD2)}, at Night 3 ${avgN(tot.aliveN3)}, when the Grail descends ${avgN(tot.aliveF)}; reached the Grail ${tot.grail || 0}/${WARS}; phases with an event ${tot.phEv || 0}/${tot.phases || 0}`);
console.log(`  church per war: civilians killed ${(tot.civK / WARS).toFixed(1)}, executors sent ${(tot.exS / WARS).toFixed(1)}, executors slain ${(tot.exK / WARS).toFixed(1)}; wars ended on night ${tot.endN.join(',')}`);
if (tot.plan) console.log(`  team plans per war: ${Object.entries(tot.plan.start).map(([k, v]) => k + ' ' + (v / WARS).toFixed(1)).join(', ')}; finished ${(tot.plan.done / WARS).toFixed(1)}, dropped ${(tot.plan.abort / WARS).toFixed(1)}, invasions that reached the home ${(tot.plan.reached / WARS).toFixed(1)}, lures that got the master in ${((tot.plan.slip || 0) / WARS).toFixed(1)}, wards broken ${((tot.plan.sab || 0) / WARS).toFixed(1)}; AI blows stopped by a truce ${tot.aiStop}`);
console.log(`  pacts per war: formed ${((tot.pact.formed || 0) / WARS).toFixed(2)}, broken ${((tot.pact.broken || 0) / WARS).toFixed(2)}; Gilgamesh betrayals ${tot.pact.betray || 0}`);
console.log(`  seals used per war: NP ${(tot.seals.np / WARS).toFixed(1)}, heal ${(tot.seals.heal / WARS).toFixed(1)}, recall ${(tot.seals.warp / WARS).toFixed(1)}`);
console.log('  servant deaths: ' + JSON.stringify(cause.servant) + '   master deaths: ' + JSON.stringify(cause.master));
table('Servants', S); table('Masters', M);
