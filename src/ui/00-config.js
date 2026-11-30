
/* ================= UI / RENDER ================= */
var $ = function (s) { return document.querySelector(s); };
var CFG = { game: 'war', servant: 'richard', master: 'rin', playAs: 'servant', teams: 7, nights: 3, diff: 'knight', speed: 1, arena: null };
try { var sv = JSON.parse(localStorage.getItem('war2.cfg') || 'null'); if (sv) Object.keys(CFG).forEach(function (k) { if (sv[k] !== undefined) CFG[k] = sv[k]; }); } catch (e) {}
// a saved choice that no longer exists (a renamed character, an old setting) falls back to the default instead of stopping the menu
(function () { var D0 = { game: 'war', servant: 'richard', master: 'rin', playAs: 'servant', teams: 7, nights: 3, diff: 'knight', speed: 1 };
  if (!SERV[CFG.servant]) CFG.servant = D0.servant; if (!MASTERS[CFG.master]) CFG.master = D0.master; if (!DIFF[CFG.diff]) CFG.diff = D0.diff;
  if (CFG.game !== 'war' && CFG.game !== 'arena') CFG.game = D0.game; if (CFG.playAs !== 'servant' && CFG.playAs !== 'master') CFG.playAs = D0.playAs;
  if (!(CFG.teams >= 2 && CFG.teams <= 7)) CFG.teams = D0.teams; if (!(CFG.nights >= 1 && CFG.nights <= 9)) CFG.nights = D0.nights; if (!(CFG.speed > 0 && CFG.speed <= 3)) CFG.speed = D0.speed; })();
if (!SERV[CFG.servant]) CFG.servant = 'richard'; if (!MASTERS[CFG.master]) CFG.master = 'rin'; if ([3, 4, 7].indexOf(CFG.teams) < 0) CFG.teams = 7; if (CFG.game !== 'arena') CFG.game = 'war'; if (typeof ARENA_ENTRY !== 'undefined') CFG.game = 'arena';
var FFA_COL = ['#3fb3c4', '#cf4a52', '#e0b04a', '#a77be0'];
function slotCol(i) { return CFG.mode === 'teams' ? (CFG.slots[i].team === CFG.slots[0].team ? '#3fb3c4' : '#cf4a52') : CFG.mode === 'duel' ? (i ? '#cf4a52' : '#3fb3c4') : FFA_COL.at(i); }
var WAR_COL = ['#e2515c', '#f0a93b', '#a77ae6', '#5bc47a', '#e07ab8', '#d8c9a0'];
function teamCol(f) { if (!G) return '#3fb3c4'; if (G.mode === 'war') { var mt = G.f[MEI] ? G.f[MEI].team : 0; if (f.team === mt) return '#3fb3c4'; return WAR_COL.at((f.team > mt ? f.team - 1 : f.team) % 6); } if (G.mode === 'ffa') return FFA_COL.at(f.idx % 4); return f.team === G.f[MEI].team ? '#3fb3c4' : '#cf4a52'; }
function saveCfg() { try { localStorage.setItem('war2.cfg', JSON.stringify(CFG)); } catch (e) {} if (false) NET.R.presence({ pick: netPick() }).catch(function () {}); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
