/* ---- the War Board (2.0 update 11): what your side believes about every team. Button beside the menu, or key M.
   Seen is solid; felt, ally and a battle site read are firm; Church notices and rumors are faded, because they can be wrong. ---- */
var BOARD_SRC = ['unknown', 'seen', 'felt', 'ally', 'Church notice', 'rumor', 'battle site'];
var WB = { open: false, t: 0 };
function wbPlace(x, y) {
  if (!MAP.cityW) return '';
  if (x >= MAP.cityW) { var r = roomAt(x, y); return r ? r.name : ''; }
  var best = null, bd = 1400; MAP.b.forEach(function (b) { if (!b.name) return; var d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } });
  return best ? (bd < 500 ? 'at ' : 'near ') + best.name : 'the streets of Fuyuki';
}
function wbAgo(t) { var s = Math.max(0, Math.round(G.time - t)); return s < 5 ? 'just now' : s < 90 ? s + 's ago' : Math.round(s / 60) + ' min ago'; }
function wbName(f, me) { return f.def.isMaster ? shortName(f.def.name) : (f.team === me.team || trueName(me.team, f) ? f.def.name : 'The ' + f.def.cls); }
function wbHTML() {
  var me = G.f[MEI], B = (G.board && G.board[me.team]) || {}, teams = [];
  G.f.forEach(function (f) { if (teams.indexOf(f.team) < 0) teams.push(f.team); });
  teams.sort(function (a, b) { return (a === me.team ? -1 : 0) - (b === me.team ? -1 : 0) || a - b; });
  var h = '<div class="wb-h"><b>War Board</b><small>' + esc(G.clock ? (G.clock.phase === 'day' ? 'Day ' : 'Night ') + G.clock.n : '') + '</small><button type="button" class="wb-x" data-wbclose="1" aria-label="Close the War Board">&times;</button></div>';
  if (einzbern(me.team)) h += '<div class="wb-grail">The Grail waits for ' + grailWaits() + ' more.</div>';
  teams.forEach(function (t) {
    var own = t === me.team, ff = G.f.filter(function (f) { return f.team === t; }), ally = !own && pactTeams(me.team, t), ex = Math.round(G.expo[t] || 0);
    h += '<div class="wb-team' + (own ? ' own' : '') + '"><div class="wb-tn">' + esc(own ? 'Your team' : teamName(t)) + (ally ? ' <i class="wb-pact">pact</i>' : '') + (ex > 0 && !own ? ' <i class="wb-ex" title="How much the city has seen of them">seen by the city ' + ex + '%</i>' : '') + (own && G.fd && G.fd.until > G.time && G.fd.team === t ? ' <i class="wb-bd">believed dead</i>' : '') + '</div>';
    ff.forEach(function (f) {
      var e, st, src, line = '', cls = '';
      if (own) { st = f.st === 'dead' ? 'Fallen' : 'Alive'; cls = f.st === 'dead' ? 'dead' : 'live'; line = f.st === 'dead' ? '' : wbPlace(f.x, f.y); }
      else {
        e = B[f.idx] || [1, 0, 0, 0, 0]; st = e[0] === 2 ? 'Fallen' : 'Alive'; src = e[1];
        cls = (e[0] === 2 ? 'dead' : 'live') + (src === 4 || src === 5 ? ' soft' : src === 0 ? ' unk' : '');
        line = src === 0 ? 'no word yet' : BOARD_SRC[src] + ' ' + wbAgo(e[2]) + (e[0] === 1 && src !== 4 ? ' · ' + wbPlace(e[3], e[4]) : '');
      }
      var tip = !own && !f.def.isMaster && trueName(me.team, f) && typeof TN_TIPS !== 'undefined' && TN_TIPS[f.def.id] ? '<div class="wb-tip">' + esc(f.A.np.name + ': ' + TN_TIPS[f.def.id]) + '</div>' : '';
      h += '<div class="wb-f ' + cls + '"><span class="wb-n" style="--c:' + f.def.col + '">' + esc(wbName(f, me)) + '</span><span class="wb-st">' + st + '</span><div class="wb-l">' + esc(line) + '</div>' + tip + '</div>';
    });
    h += '</div>';
  });
  return h;
}
function wbEl() {
  var el = $('#warBoard'); if (el) return el;
  el = document.createElement('div'); el.id = 'warBoard'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'War Board');
  ($('#duel') || document.body).appendChild(el);
  var top = $('#menuT'); if (top && !$('#boardT')) { var b = document.createElement('button'); b.type = 'button'; b.id = 'boardT'; b.setAttribute('aria-label', 'War Board (M)'); b.title = 'War Board (M)'; b.textContent = 'Board'; top.parentNode.insertBefore(b, top); b.addEventListener('click', function (ev) { ev.stopPropagation(); wbToggle(); }); }
  return el;
}
function wbOk() { return !!(G && running && G.mode === 'war' && !G.quick && G.clock && G.f[MEI]); }
function wbToggle(on) {
  var el = wbEl(); WB.open = on === undefined ? !WB.open : !!on; if (!wbOk()) WB.open = false;
  el.hidden = !WB.open; if (WB.open) { el.innerHTML = wbHTML(); WB.t = performance.now(); }
}
function wbTick() {
  var b = $('#boardT'); if (!b && wbOk()) { wbEl(); b = $('#boardT'); }
  if (b) b.hidden = !wbOk();
  if (WB.open && !wbOk()) wbToggle(false);
  if (WB.open && performance.now() - WB.t > 500) { $('#warBoard').innerHTML = wbHTML(); WB.t = performance.now(); }
  requestAnimationFrame(wbTick);
}
requestAnimationFrame(wbTick);
document.addEventListener('keydown', function (e) {
  if (e.repeat || !wbOk()) return; var tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA')) return;
  if (e.key === 'm' || e.key === 'M') { wbToggle(); e.preventDefault(); }
  else if (WB.open && e.key === 'Escape') { wbToggle(false); e.stopPropagation(); }
});
// closes on input elsewhere
document.addEventListener('pointerdown', function (e) { if (!WB.open) return; if (e.target.closest && (e.target.closest('#warBoard') || e.target.closest('#boardT'))) { if (e.target.closest('[data-wbclose]')) wbToggle(false); return; } wbToggle(false); }, true);
/* ---- what the board's events say ---- */
var wbEv0 = FX.event;
FX.event = function (kind, d) {
  if (kind === 'notice') { var me = G && G.f[MEI]; if (me && d && d.f && d.teams && d.teams.indexOf(me.team) >= 0) note('The Church records a death: ' + (d.f.def.isMaster ? shortName(d.f.def.name) + ', a master,' : (trueName(me.team, d.f) ? d.f.def.name : 'the ' + d.f.def.cls)) + ' has fallen.', '#c9a2ff'); return; }
  if (kind === 'fdSeen') { var m2 = G && G.f[MEI]; if (m2 && d && d.f && d.team === m2.team) FX.banner('It still lives', (d.how === 'site' ? 'No Saint Graph returned to the Grail from that site: only a mask lies there. ' : 'You saw it strike. ') + 'The ' + d.f.def.cls + ' you thought dead is alive.'); else if (m2 && d && d.f && d.f.team === m2.team) note('Your ruse is seen through by ' + teamName(d.team) + '.', '#f0a85a'); return; }
  if (kind === 'fdEnd') { var m3 = G && G.f[MEI]; if (m3 && d && d.f && d.f.st !== 'dead') { if (d.f.team === m3.team) note('The world learns your servant lives.', '#f0a85a'); else if (!(G.fd && G.fd.seen && G.fd.seen[m3.team])) note('Rumor: the ' + d.f.def.cls + ' thought dead walks again.', '#e9e4d3'); } return; }
  return wbEv0.apply(this, arguments);
};
// the chronicle tells the truth about the ruse
var wbChron0 = FX.chron;
FX.chron = function (kind, d) {
  if (kind === 'kill' && d && d.fake) { if (typeof chronAdd === 'function' && tnWar()) chronAdd('kill', chronWho(d.f) + ' seemed to fall' + (d.by ? ' to ' + chronWho(d.by) : '') + ', and slipped away: a False Death.', '#c9a2ff'); return; }
  return wbChron0.apply(this, arguments);
};
// the False Death looks like a death: the killing flash where it fell, then the shimmer of a servant leaving
var wbFx0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name === 'falseDeath') { wbFx0.call(this, 'kill', x, y, f); wbFx0.call(this, 'spiritIn', x, y, f); return; }
  return wbFx0.apply(this, arguments);
};
