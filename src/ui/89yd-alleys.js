/* ---- alleys and being seen (2.0 update 24): alleys lie in shadow at any hour; by day a small eye under your own
   fighter says whether a civilian can see you (WATCHED) or not (UNSEEN, shown only with people about) ---- */
var drawOverheadA0 = drawOverhead;
drawOverhead = function (g) {
  drawOverheadA0(g);
  if (!G || !MAP.alleys || !MAP.alleys.length || G.mode !== 'war') return;
  var vz = VIEW.zoom || 1, hx = VW / 2 / vz + 200, hy = VH / 2 / vz + 200, day = clockOn() && isDay();
  MAP.alleys.forEach(function (q) {
    if (q.x1 < VIEW.cx - hx || q.x0 > VIEW.cx + hx || q.y1 < VIEW.cy - hy || q.y0 > VIEW.cy + hy) return;
    var hz = q.x1 - q.x0 > q.y1 - q.y0, gr = hz ? g.createLinearGradient(0, q.y0, 0, q.y1) : g.createLinearGradient(q.x0, 0, q.x1, 0), a = day ? 0.38 : 0.5;
    gr.addColorStop(0, 'rgba(6,8,14,' + (a * 0.6) + ')'); gr.addColorStop(0.5, 'rgba(6,8,14,' + a + ')'); gr.addColorStop(1, 'rgba(6,8,14,' + (a * 0.6) + ')');
    g.fillStyle = gr; g.fillRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0);
  });
};
var drawFighterFxA0 = drawFighterFx;
drawFighterFx = function (g, f) {
  drawFighterFxA0.apply(this, arguments);
  if (!G || G.mode !== 'war' || f !== G.f[MEI] || f.st === 'dead' || !clockOn() || !isDay() || f.x > MAP.cityW) return;
  var near = (G.civ || []).some(function (c) { return c.on && Math.abs(c.x - f.x) < CIV.seeD * 1.5 && Math.abs(c.y - f.y) < CIV.seeD * 1.5; }); if (!near) return;
  var un = unwatched(f), y = f.y + 46;
  g.save(); g.font = '700 11px system-ui, sans-serif'; g.textAlign = 'center'; g.globalAlpha = 0.85;
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(f.x - 34, y - 9, 68, 15);
  g.fillStyle = un ? '#9fd0ff' : '#ffc35a'; g.fillText(un ? '◌ UNSEEN' : '◉ WATCHED', f.x, y + 3); g.restore();
};
