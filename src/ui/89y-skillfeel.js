/* ---- combat feel (2.0 update 18): King Arthur's wind cone, ground that keeps hurting (Cú's burning rune, the
   chariot's lightning) and the heavy hitters' finisher armor. ---- */
var TICKZ = { runefire: 1, thunder: 1 };
function drawTickZone(g, z) {
  var life = (z.a.ticks || 4) * (z.a.every || 0.4), p = clamp((z.t - z.delay) / life, 0, 1), fade = z.t < z.delay ? z.t / Math.max(0.05, z.delay) : Math.min(1, (1 - p) * 4);
  g.save();
  if (z.a.zshape === 'runefire') {
    g.globalAlpha = fade;
    g.beginPath(); g.arc(z.x, z.y, z.r, 0, 6.283); g.fillStyle = 'rgba(255,110,40,.22)'; g.fill();
    runeCircle(g, z.x, z.y, z.r * 0.85, '#ff9a3c', G.time * 1.5, 0.75);
    g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 9; i++) {
      var a = i * 0.698 + Math.sin(G.time * 2 + i) * 0.3, r = z.r * (0.25 + 0.6 * ((i * 37) % 10) / 10), fx = z.x + Math.cos(a) * r, fy = z.y + Math.sin(a) * r;
      var fl = 10 + 6 * Math.sin(G.time * 11 + i * 2);
      g.beginPath(); g.moveTo(fx - 6, fy + 4); g.quadraticCurveTo(fx, fy - fl * 2, fx + 6, fy + 4); g.closePath();
      g.fillStyle = 'rgba(255,' + (140 + (i % 3) * 30) + ',60,.75)'; g.fill();
    }
  } else {
    // lightning left by Gordius Wheel: a scorched patch with bolts flickering across it
    g.globalAlpha = fade;
    g.beginPath(); g.arc(z.x, z.y, z.r, 0, 6.283); g.fillStyle = 'rgba(40,50,90,.28)'; g.fill();
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (var b = 0; b < 3; b++) {
      var an = Math.random() * 6.283, x = z.x + Math.cos(an) * z.r * 0.9, y = z.y + Math.sin(an) * z.r * 0.9;
      g.beginPath(); g.moveTo(x, y);
      for (var s = 1; s <= 4; s++) { var k = s / 4; g.lineTo(x + (z.x - x) * k * 1.6 + (Math.random() - 0.5) * 26, y + (z.y - y) * k * 1.6 + (Math.random() - 0.5) * 26); }
      g.strokeStyle = 'rgba(150,190,255,.8)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1; g.stroke();
    }
  }
  g.restore();
}
var sfFx0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name === 'windCone' && f && f.def) {
    if (!FX.near(x, y)) return;
    var a = f.act || {}, reach = a.reach || 280, arc = a.arc || 0.45;
    for (var i = 0; i < 5; i++) {
      var an = f.face + (Math.random() * 2 - 1) * arc, sp = reach * (2 + Math.random());
      puffAt(f.x + Math.cos(an) * 40, f.y + Math.sin(an) * 40, '220,235,250', 14 + Math.random() * 10, 0.4, Math.cos(an) * sp, Math.sin(an) * sp, 0.35);
    }
    var la = f.face + (Math.random() * 2 - 1) * arc * 0.8;
    lineFx(f.x + Math.cos(la) * 50, f.y + Math.sin(la) * 50, f.x + Math.cos(la) * reach, f.y + Math.sin(la) * reach, '210,230,255', 0.22, 6);
    return;
  }
  if (name === 'zoneTick' && f && f.a) {
    if (!FX.near(x, y)) return;
    if (f.a.zshape === 'runefire') { burst(x, y, 4, '#ffb060', 90, 0.35); puffAt(x, y, '90,60,50', 18, 0.6, 0, -30, 0.25); }
    else burst(x, y, 5, '#bcd4ff', 160, 0.25);
    return;
  }
  return sfFx0.apply(this, arguments);
};
var sfFfx0 = drawFighterFx;
drawFighterFx = function (g, f) {
  sfFfx0(g, f);
  if (f.st === 'dead' || (G.mode === 'war' && typeof visL === 'function' && !visL(f))) return;
  var a = f.act;
  // the cone itself while Strike Air blows: a pale wedge with streaks running outward
  if (a && f.def.id === 'caerwyn' && f.key === 'skill' && f.st === 'act' && a.cone) {
    var p = clamp(f.t / a.act, 0, 1);
    g.save(); g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(f.x, f.y, 30, f.x, f.y, a.reach);
    gr.addColorStop(0, 'rgba(230,240,255,.35)'); gr.addColorStop(1, 'rgba(200,225,255,0)');
    g.beginPath(); g.moveTo(f.x, f.y); g.arc(f.x, f.y, a.reach, f.face - a.arc, f.face + a.arc); g.closePath(); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(235,245,255,.5)'; g.lineWidth = 2; g.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      var an = f.face + (i / 5 - 0.5) * 2 * a.arc * 0.85, d0 = 40 + ((G.time * 900 + i * 47) % (a.reach - 60));
      g.beginPath(); g.moveTo(f.x + Math.cos(an) * d0, f.y + Math.sin(an) * d0); g.lineTo(f.x + Math.cos(an) * (d0 + 50), f.y + Math.sin(an) * (d0 + 50)); g.stroke();
    }
    g.restore();
  }
  // finisher armor: a heavy hitter pushing through shows a steady glint around him
  if (a && a.str === 'f' && typeof FIN_ARMOR !== 'undefined' && FIN_ARMOR[f.def.id] && armored(f)) {
    g.save(); g.globalCompositeOperation = 'lighter';
    g.beginPath(); g.arc(f.x, f.y, 34 + Math.sin(G.time * 18) * 2, 0, 6.283);
    g.strokeStyle = 'rgba(255,230,170,.55)'; g.lineWidth = 3; g.stroke();
    g.restore();
  }
};
