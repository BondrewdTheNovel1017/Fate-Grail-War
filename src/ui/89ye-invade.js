/* ---- home invasions, lures, bait and sabotage, seen from outside (2.0 update 25): the notices, a ring while someone breaks
   a field's wards, the broken ward stones left behind, and the lines spoken when the plays begin ---- */
(function () {
  var S = { plan_lure: ['Come out. I am right here.', 'Your guardian will want a word with me.', 'Let us see who answers the door.'],
    plan_bait: ['Go on. I am close.', 'I will be right behind you, unseen.'] };
  var M = { plan_lure: ['Draw their servant out. I will see to the rest.', 'Keep it busy. I am going in.'], plan_bait: ['Let them think I am alone.', 'I walk out in the open. Stay hidden.'],
    plan_slip: ['Now. While its guard is away.', 'The door is open.', 'In and out.'] };
  Object.keys(S).forEach(function (k) { LINE_S[k] = S[k]; LINE_B[k] = ['...']; });
  Object.keys(M).forEach(function (k) { LINE_M[k] = M[k]; if (!LINE_S[k]) LINE_S[k] = M[k]; LINE_B[k] = LINE_B[k] || ['...']; });
  LINES.kiritsugu = LINES.kiritsugu || {}; LINES.kiritsugu.plan_lure = ['Saber. Keep their servant busy at the door.', 'Draw it out. The master is mine.']; LINES.kiritsugu.plan_slip = ['Their servant took the bait.'];
  LINES.kirei = LINES.kirei || {}; LINES.kirei.plan_bait = ['A lone priest in the street. How could they resist.'];
})();
var feInv0 = FX.event;
FX.event = function (kind, d) {
  if (kind !== 'sabotage') return feInv0.apply(this, arguments);
  if (!G || !G.f[MEI]) return; var my = G.f[MEI].team;
  if (d.team === my) FX.banner('Your wards are broken', 'Someone stood at the heart of your bounded field and broke its ward stones: it falls to level ' + d.lvl + '.' + (d.fouled ? ' Your Healing Spring is fouled.' : '') + ' Fortify again by day to restore it. The War Board marks where they stood.');
  else if (d.by === my) FX.banner('Their wards are broken', 'Their bounded field falls to level ' + d.lvl + (d.fouled ? ', and their Healing Spring is fouled' : '') + ' until they fortify again. They will know someone was here.');
  if (FX.snd) FX.snd('rhoCrack', { x: d.x, y: d.y, idx: -1 });
};
var drawFighterFxI0 = drawFighterFx;
drawFighterFx = function (g, f) {
  drawFighterFxI0.apply(this, arguments);
  if (!f.sab || f.st === 'dead' || !(f.sab.p > 0.3)) return;
  var k = Math.min(1, f.sab.p / SAB.time), t = performance.now() / 1000;
  g.save(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,90,70,.25)'; g.beginPath(); g.arc(f.x, f.y, 52, 0, 6.283); g.stroke();
  g.strokeStyle = '#ff6a50'; g.beginPath(); g.arc(f.x, f.y, 52, -Math.PI / 2, -Math.PI / 2 + k * 6.283); g.stroke();
  for (var i = 0; i < 4; i++) { var a = t * 1.5 + i * 1.57; g.fillStyle = 'rgba(255,140,110,.7)'; g.fillRect(f.x + Math.cos(a) * 52 - 3, f.y + Math.sin(a) * 52 - 3, 6, 6); }
  if (f === G.f[MEI]) { g.font = '700 12px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(f.x - 80, f.y - 79, 160, 18); g.fillStyle = '#ffb0a0'; g.fillText('BREAKING WARDS ' + Math.round(k * 100) + '%', f.x, f.y - 66); }
  g.restore();
};
// the broken ward stones at a home's heart, until the owner fortifies again
var drawGroundFxI0 = drawGroundFx;
drawGroundFx = function (g) {
  drawGroundFxI0.apply(this, arguments);
  if (!G || !G.fields) return;
  for (var k in G.fields) { var F = G.fields[k], M = F.sabMark; if (!M) continue; if (!F.fouled && F.lvl >= F.max && G.time - M.t > 60) continue;
    for (var i = 0; i < 5; i++) { var a = i * 1.257 + 0.4, x = F.x + Math.cos(a) * 90, y = F.y + Math.sin(a) * 90; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 9, y - 6, 18, 14); g.fillStyle = '#8a8478'; g.fillRect(x - 10, y - 8, 9, 12); g.fillRect(x + 1, y - 5, 8, 10); g.strokeStyle = '#4a4238'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 1, y - 9); g.lineTo(x + 1, y + 6); g.stroke(); }
  }
};
