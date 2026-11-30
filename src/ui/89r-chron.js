/* ---- true names and the war's chronicle (2.0 update 10) ----
   True names: an unknown servant's Noble Phantasm only shows its reach after TN.tell of the wind-up; a known one shows it at once,
   with its name and a one-line answer (TN_TIPS), which the true-name notice also gives.
   The chronicle: the end screen tells the war as a timeline, gathered from the FX calls the engine already sends
   (kills via FX.chron, pacts, rescues, events, true names, the phases), so online guests build the same story. */
var TN_TIPS = {
  richard: 'His retinue rises from his shadow, then four Excaliburs one after another: keep moving sideways once they raise their weapons, and never try his back.',
  leonidas: 'The Hot Gates deal no damage: back off and wait out the wall.',
  atalanta: 'Arrows fall on marked circles: step out of the marks.',
  heracles: 'Nine blows land around him: dodge away, never trade.',
  caerwyn: 'A straight beam that stops on the first it strikes: step sideways out of the lane.',
  diarmuid: 'Both spears in a rush down a lane: sidestep it, or bleed.',
  cu: 'The spear explodes where it lands: get far away or dodge through the blast.',
  gilgamesh: 'Enuma Elish strikes a ring around him: leave the circle before it lands.',
  iskandar: 'His whole army charges down a wide lane: sidestep early.',
  gilles: 'Horrors burst across a wide area: keep moving between the circles.',
  lancelot: 'A stream of bullets that follows you: guard, or break the line of sight.',
  medusa: 'Bellerophon dives down a long lane: sidestep as she rises.',
  emiya: 'Swords rain on you, then blades fire from around him: keep moving.',
  medea: 'A thrown dagger that breaks every enchantment: dodge it.',
  kojirou: 'Three cuts at once, only within his reach: step out of it or dodge.',
  hassan: 'A narrow grab at range that kills the weakened: step sideways out of the line.'
};
function tnWar() { return G && G.mode === 'war' && !G.quick && G.tn && G.f[MEI]; }
var tnTel0 = drawTelegraph;
drawTelegraph = function (f, i, ar) {
  var me = tnWar() ? G.f[MEI] : null;
  if (!me || f.key !== 'np' || f.def.isMaster || f.st !== 'wind' || !f.act || f.hidAct || f.team === me.team) return tnTel0(f, i, ar);
  var tot = f.windTotal || f.curWind || 0.3, prog = clamp(f.t / tot, 0, 1), known = trueName(me.team, f);
  if (!known && prog < TN.tell) {
    // an unknown servant: only the charge itself shows, not where it will land
    var rgb = telCol(f.act).join(',');
    ctx.fillStyle = 'rgba(' + rgb + ',0.95)'; ctx.font = '700 22px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', f.x, f.y - 34);
    ctx.beginPath(); ctx.arc(f.x, f.y, FR + 6 + 8 * (1 - prog), 0, 6.283 * prog); ctx.strokeStyle = 'rgba(' + rgb + ',0.95)'; ctx.lineWidth = 3; ctx.stroke();
    return;
  }
  tnTel0(f, i, ar);
  if (known) { ctx.save(); ctx.textAlign = 'center'; ctx.font = '700 17px "Barlow Condensed", sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,7,10,.8)'; ctx.fillStyle = '#ffd36b'; ctx.strokeText(f.A.np.name, f.x, f.y - 56); ctx.fillText(f.A.np.name, f.x, f.y - 56); ctx.restore(); }
};
var tnName0 = FX.truename;
FX.truename = function (team, s, how) {
  tnName0.apply(this, arguments);
  if (G && G.f[MEI] && team === G.f[MEI].team && TN_TIPS[s.def.id]) note(s.A.np.name + ': ' + TN_TIPS[s.def.id], '#ffe6a8');
  chronAdd('name', 'Your side learned the true name of the ' + s.def.cls + ': ' + s.def.name + '.', '#ffd36b', team);
};

/* ---- the chronicle ---- */
var CHRON = { g: null, list: [], first: false };
function chronNow() {
  if (CHRON.g !== G) { CHRON.g = G; CHRON.list = []; CHRON.first = false; }
  var c = G.clock; return c ? (c.final && c.midnight ? 'Midnight' : (c.phase === 'day' ? 'Day ' : 'Night ') + c.n) : '';
}
// only = a team: the entry is that team's own knowledge (true names), shown only to it
function chronAdd(kind, text, col, only) {
  if (!tnWar()) return; var ph = chronNow();
  if (only !== undefined && only !== G.f[MEI].team) return;
  CHRON.list.push({ ph: ph, t: G.time, kind: kind, text: text, col: col || '#e9e4d3' });
  if (CHRON.list.length > 120) CHRON.list.shift();
}
function chronWho(f) { return f ? (f.def.isMaster ? shortName(f.def.name) : f.def.name + ' (' + f.def.cls + ')') : 'someone'; }
var chronFx0 = FX.chron;
FX.chron = function (kind, d) {
  if (chronFx0) chronFx0.apply(this, arguments);
  if (kind !== 'kill' || !d || !d.f || !tnWar()) return; chronNow();
  var f = d.f, by = d.by, how = d.np ? ' with ' + d.np : d.cause === 'grail' ? '' : '';
  var txt = d.cause === 'grail' ? chronWho(f) + ' was swallowed by the Grail.' : by && by !== f ? chronWho(by) + ' struck down ' + chronWho(f) + how + '.' : chronWho(f) + ' fell.';
  if (!CHRON.first && by && by !== f) { CHRON.first = true; txt = 'First blood: ' + txt; }
  chronAdd('kill', txt, f.team === G.f[MEI].team ? '#ff8a7a' : '#e9e4d3');
};
var chronPact0 = FX.pact;
FX.pact = function (kind, t1, t2, x) {
  chronPact0.apply(this, arguments);
  if (!tnWar()) return;
  if (kind === 'formed') chronAdd('pact', teamName(t1) + ' and ' + teamName(t2) + ' swore a pact until dawn.', '#9fe6b0');
  else if (kind === 'broken') chronAdd('pact', teamName(t1) + ' broke its pact with ' + teamName(t2) + '.', '#f0a85a');
  else if (kind === 'betray' || kind === 'betrayT') chronAdd('pact', 'Gilgamesh struck down his own master and took Kirei Kotomine as his new one.', '#f0a85a');
};
var chronChurch0 = FX.church;
FX.church = function (kind, team, d) {
  chronChurch0.apply(this, arguments);
  if (!tnWar()) return;
  if (kind === 'rescue') chronAdd('seal', 'A Command Seal pulled ' + teamName(team) + ' back from death.', '#ff6a7a');
  else if (kind === 'sanction') chronAdd('church', 'The Church sanctioned ' + teamName(team) + '.', '#c9a2ff');
};
var CHRON_EV = { challenge: 'A challenge was issued at the docks.', bounty: 'The Church put a bounty on a team.', horror: 'A horror rose from the river.', school: 'Homurahara Academy was sealed.', banquet: 'The King’s Banquet was held.', summons: 'The overseer summoned the masters.', falsedeath: 'A servant seemed to fall before witnesses.', taint: 'The Grail’s mud swallowed a servant, and it returned as an Alter.', berserk: 'A Berserker broke loose.', demolished: 'A master’s home was demolished.', grail: 'The Grail descended.', oath: 'A truce was broken.', festival: 'The festival filled the arcade.', shadow: 'The Shadow rose from the Grail\u2019s mud.', horrorDown: 'The river horror was slain.', challengeWon: 'The challenge at the docks was won.' };
var chronEv0 = FX.event;
FX.event = function (kind, d) {
  var r = chronEv0.apply(this, arguments);
  if (tnWar() && (CHRON_EV[kind] || kind === 'berserk')) chronAdd('event', kind === 'berserk' ? (d && d.taint ? CHRON_EV.taint : CHRON_EV.berserk) : CHRON_EV[kind], '#9fd4ff');
  return r;
};
var chronTurn0 = FX.turned;
FX.turned = function (s, by) { chronTurn0.apply(this, arguments); if (tnWar() && s) chronAdd('seal', 'Rule Breaker turned ' + chronWho(s) + ' against its own master.', '#c9a2ff'); };
var chronEnd0 = showEnd;
showEnd = function () {
  chronEnd0();
  var box = $('#end .box'); if (!box) return; var el = $('#endChron');
  if (!el) { el = document.createElement('div'); el.id = 'endChron'; var st = $('#endStats'); st.parentNode.insertBefore(el, st.nextSibling); }
  if (!(G && G.mode === 'war' && !G.quick)) { el.hidden = true; return; }
  chronNow(); var w = G.winner, list = CHRON.list.slice();
  if (w) list.push({ ph: chronNow(), kind: 'end', text: (w.team === G.f[MEI].team ? 'Your team' : teamName(w.team)) + ' took the Grail.', col: '#ffd36b' });
  if (!list.length) { el.hidden = true; return; }
  var html = '<h3>The chronicle of this war</h3><ol>', ph = '';
  list.forEach(function (e) { if (e.ph !== ph) { ph = e.ph; html += '<li class="ph">' + esc(ph) + '</li>'; } html += '<li style="--c:' + e.col + '">' + esc(e.text) + '</li>'; });
  el.innerHTML = html + '</ol>'; el.hidden = false;
};
