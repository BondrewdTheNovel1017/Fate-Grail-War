/* ---- animation pass (2.0 update 19): skills, servant NPs and masters' signature moves brought up to the finishers'
   standard. AN[id] = { sw, ss, nw, ns }: sw/nw draw the skill's / NP's wind-up every frame (g, f, p = 0..1 of the
   wind-up); ss/ns draw its strike once, from FX.fx('skillfire' | 'npfire' | 'sigfire') (f, x, y, c, s = cos/sin of the
   facing). Drawn on top of the older looks in 89f-abilities, which stay. ---- */
function onF(f, life, fn) { vfx(life, function (g, p, tt) { fn(g, p, f.x, f.y, tt); }); }
function anPartner(f) { return f.partner && f.partner.st !== 'dead' ? f.partner : f; }
function anMotes(x, y, rgb, n, spread, up) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, r = Math.random() * spread; parts.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: (Math.random() - 0.5) * 30, vy: -(up || 60) * (0.5 + Math.random()), t: 0, life: 0.7 + Math.random() * 0.5, col: 'rgb(' + rgb + ')' }); } }
function anChain(f, rgb, shape, life) {
  // a chain run from the thrower to its flying weapon (Enkidu, Medusa's rondel), left hanging a moment after
  var last = null;
  vfx(life, function (g, p) {
    var pr = null; for (var i = 0; i < G.proj.length; i++) if (G.proj[i].owner === f && G.proj[i].a.shape === shape) pr = G.proj[i];
    if (pr) last = { x: pr.x, y: pr.y }; if (!last) return;
    var x0 = f.x + Math.cos(f.face) * 26, y0 = f.y + Math.sin(f.face) * 26, L = Math.hypot(last.x - x0, last.y - y0), n = Math.max(2, Math.floor(L / 12)), al = pr ? 0.95 : 0.95 * (1 - p);
    g.save(); g.shadowColor = 'rgba(' + rgb + ',.8)'; g.shadowBlur = 6; g.strokeStyle = 'rgba(' + rgb + ',' + al + ')'; g.lineWidth = 3.2;
    for (var k = 0; k < n; k++) { var t = k / n, sag = Math.sin(t * Math.PI) * (pr ? 6 : 18); var cx = x0 + (last.x - x0) * t - Math.sin(Math.atan2(last.y - y0, last.x - x0)) * sag, cy = y0 + (last.y - y0) * t + Math.cos(Math.atan2(last.y - y0, last.x - x0)) * sag; g.beginPath(); g.ellipse(cx, cy, 7, 4, Math.atan2(last.y - y0, last.x - x0) + (k % 2 ? 1.57 : 0), 0, 6.283); g.stroke(); }
    g.restore();
  });
}
function anHeal(f, rgb, glyph) {
  var tg = anPartner(f);
  onF(tg, 1.1, function (g, p, x, y) {
    g.save(); g.globalCompositeOperation = 'lighter';
    g.beginPath(); g.arc(x, y, 30 + 30 * p, 0, 6.283); g.strokeStyle = 'rgba(' + rgb + ',' + (0.8 * (1 - p)) + ')'; g.lineWidth = 3; g.stroke();
    for (var i = 0; i < 7; i++) {
      var a = i * 0.9 + p * 2, r = 22 + (i % 3) * 7, yy = y - p * 70 - (i % 4) * 9, xx = x + Math.cos(a) * r;
      g.fillStyle = 'rgba(' + rgb + ',' + (0.9 * (1 - p)) + ')'; g.save(); g.translate(xx, yy);
      if (glyph === 'gem') { g.rotate(0.785); g.fillRect(-3, -3, 6, 6); }
      else if (glyph === 'cross') { g.fillRect(-1, -6, 2, 12); g.fillRect(-4, -3, 8, 2); }
      else if (glyph === 'feather') { g.rotate(a); g.beginPath(); g.ellipse(0, 0, 7, 2.5, 0, 0, 6.283); g.fill(); }
      else { g.beginPath(); g.arc(0, 0, 2.5, 0, 6.283); g.fill(); }
      g.restore();
    }
    g.restore();
  });
  if (tg !== f) lineFx(f.x, f.y, tg.x, tg.y, rgb, 0.35, 4);
}
function anCircuits(f, rgb, life) {
  onF(f, life, function (g, p, x, y, tt) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(' + rgb + ',' + (0.85 * (1 - p)) + ')'; g.lineWidth = 2;
    for (var i = 0; i < 8; i++) { var a = i * 0.785 + 0.3, r0 = 14, r1 = 30 + 18 * p; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * (r0 + r1) * 0.6, y + Math.sin(a) * (r0 + r1) * 0.6); g.lineTo(x + Math.cos(a + 0.25) * (r0 + r1), y + Math.sin(a + 0.25) * (r0 + r1)); g.stroke(); }
    g.beginPath(); g.arc(x, y, 34 + 4 * Math.sin(tt * 20), 0, 6.283); g.stroke();
    g.restore();
  });
}
var AN = {
  atalanta: {
    sw: function (g, f, p) { var c = Math.cos(f.face), s = Math.sin(f.face); g.beginPath(); g.arc(f.x + c * 20, f.y + s * 20, 26, f.face - 1.2, f.face + 1.2); g.strokeStyle = 'rgba(190,240,150,' + (0.3 + 0.6 * p) + ')'; g.lineWidth = 2; g.stroke(); },
    ss: function (f, x, y, c, s) { lineFx(x + c * 30, y + s * 30, x + c * 420, y + s * 420, '180,235,140', 0.25, 5); burst(x + c * 30, y + s * 30, 6, '#e8f0a0', 120, 0.3); for (var i = 0; i < 3; i++) puffAt(x - c * (10 + i * 14), y - s * (10 + i * 14), '170,160,130', 12, 0.45, -c * 70, -s * 70, 0.35); },
    nw: function (g, f, p) { ringRunes(g, f.x, f.y, 44 + 10 * p, 8, '#f2d27a', G.time * 2, 0.3 + 0.6 * p); ringRunes(g, f.x, f.y, 64 + 14 * p, 12, '#a8e08a', -G.time * 1.4, 0.2 + 0.5 * p); },
    ns: function (f, x, y) { flashFx('#fff2c0', 0.12, 0.2); raysFx(x, y, 14, 20, 140, '#f6dc8a', 0.4, 3); ringFx(x, y, 20, 120, '#f2d27a', 0.45, 5); }
  },
  gilgamesh: {
    sw: function (g, f, p) { var c = Math.cos(f.face), s = Math.sin(f.face), px = f.x + c * 16 - s * 34, py = f.y + s * 16 + c * 34; for (var i = 0; i < 3; i++) { g.beginPath(); g.ellipse(px, py, (8 + i * 6) * p + 2, (4 + i * 3) * p + 1, f.face, 0, 6.283); g.strokeStyle = 'rgba(255,215,110,' + (0.8 - i * 0.2) + ')'; g.lineWidth = 2; g.stroke(); } },
    ss: function (f, x, y, c, s) { anChain(f, '255,225,140', 'chain', 0.8); burst(x + c * 16 - s * 34, y + s * 16 + c * 34, 8, '#ffd36b', 110, 0.35); }
  },
  medusa: {
    ss: function (f, x, y, c, s) { anChain(f, '225,215,245', 'rondel', 0.7); },
    nw: function (g, f, p) { var b = f.face + Math.PI; g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.arc(f.x, f.y, 30 + 40 * p, 0, 6.283); g.fillStyle = 'rgba(255,255,255,' + 0.15 * p + ')'; g.fill(); for (var w = -1; w <= 1; w += 2) { g.beginPath(); g.ellipse(f.x + Math.cos(b) * 20 + Math.cos(f.face + w * 1.57) * 40 * p, f.y + Math.sin(b) * 20 + Math.sin(f.face + w * 1.57) * 40 * p, 46 * p + 2, 12 * p + 1, f.face + w * 0.4, 0, 6.283); g.fillStyle = 'rgba(240,245,255,' + 0.5 * p + ')'; g.fill(); } g.restore(); },
    ns: function (f, x, y, c, s) { flashFx('#ffffff', 0.2, 0.22); raysFx(x, y, 12, 30, 160, '#ffffff', 0.35, 3); lineFx(x - c * 40, y - s * 40, x + c * 600, y + s * 600, '235,240,255', 0.5, 26); }
  },
  leonidas: {
    sw: function (g, f, p) { var c = Math.cos(f.face), s = Math.sin(f.face); g.beginPath(); g.arc(f.x + c * 26, f.y + s * 26, 18 + 4 * p, 0, 6.283); g.strokeStyle = 'rgba(230,180,90,' + (0.3 + 0.6 * p) + ')'; g.lineWidth = 3; g.stroke(); },
    ss: function (f, x, y, c, s) { slashFx(x + c * 60, y + s * 60, f.face + 1.5708, 120, 26, '230,180,90', 0.3, 12); ringFx(x + c * 50, y + s * 50, 10, 70, '#e8b45a', 0.3, 5); puffAt(x + c * 70, y + s * 70, '170,150,120', 18, 0.5, c * 80, s * 80, 0.4); FX.shake(4); }
  },
  kojirou: {
    sw: function (g, f, p) { var c = Math.cos(f.face), s = Math.sin(f.face); g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.moveTo(f.x + c * 20, f.y + s * 20); g.lineTo(f.x + c * (20 + 120 * p), f.y + s * (20 + 120 * p)); g.strokeStyle = 'rgba(220,200,255,' + 0.7 * p + ')'; g.lineWidth = 2; g.stroke(); g.restore(); },
    ss: function (f, x, y, c, s) { slashFx(x + c * 110, y + s * 110, f.face + 1.5708, 230, 18, '225,205,255', 0.35, 5); lineFx(x + c * 20, y + s * 20, x + c * 200, y + s * 200, '240,230,255', 0.3, 3); for (var i = 0; i < 6; i++) parts.push({ x: x + c * (40 + i * 25), y: y + s * (40 + i * 25), vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, t: 0, life: 0.8, col: '#f0b8d8' }); }
  },
  diarmuid: {
    sw: function (g, f, p) { var c = Math.cos(f.face), s = Math.sin(f.face); g.beginPath(); g.arc(f.x + c * 90, f.y + s * 90, 5 + 8 * p, 0, 6.283); g.fillStyle = 'rgba(255,220,80,' + 0.7 * p + ')'; g.fill(); },
    ss: function (f, x, y, c, s) { lineFx(x + c * 30, y + s * 30, x + c * 150, y + s * 150, '255,215,70', 0.3, 8); burst(x + c * 140, y + s * 140, 8, '#ffd84a', 130, 0.35); ringFx(x + c * 140, y + s * 140, 4, 34, '#b89a20', 0.4, 3); }
  },
  hassan: {
    ss: function (f, x, y) { for (var i = 0; i < 6; i++) puffAt(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 30, '40,20,50', 18, 0.7, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, 0.6); var done = false; onF(f, 0.5, function (g, p, fx, fy) { if (!done && p > 0.3) { done = true; for (var k = 0; k < 5; k++) puffAt(fx + (Math.random() - 0.5) * 30, fy + (Math.random() - 0.5) * 30, '40,20,50', 16, 0.6, 0, 0, 0.5); } }); }
  },
  gilles: {
    nw: function (g, f, p) { ringRunes(g, f.x, f.y, 40 + 40 * p, 10, '#6fd0a0', G.time * 1.2, 0.3 + 0.6 * p); g.beginPath(); g.arc(f.x, f.y, 30 + 40 * p, 0, 6.283); g.fillStyle = 'rgba(20,50,35,' + 0.35 * p + ')'; g.fill(); },
    ns: function (f, x, y) { ringFx(x, y, 30, 160, '#6fd0a0', 0.5, 6); for (var i = 0; i < 8; i++) { var a = i * 0.785; puffAt(x + Math.cos(a) * 30, y + Math.sin(a) * 30, '30,60,45', 20, 0.8, Math.cos(a) * 90, Math.sin(a) * 90, 0.45); } }
  },
  medea: {
    sw: function (g, f, p) { ringRunes(g, f.x, f.y, 34 + 10 * p, 6, '#c9a2ff', G.time * 3, 0.3 + 0.6 * p); },
    nw: function (g, f, p) { var c = Math.cos(f.face), s = Math.sin(f.face); g.save(); g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 6; i++) { var a = G.time * 4 + i * 1.047; g.beginPath(); g.arc(f.x + c * 30 + Math.cos(a) * 14 * p, f.y + s * 30 + Math.sin(a) * 14 * p, 4, 0, 6.283); g.fillStyle = 'hsla(' + (i * 60 + G.time * 200) % 360 + ',90%,70%,' + 0.8 * p + ')'; g.fill(); } g.restore(); },
    ns: function (f, x, y, c, s) { var cols = ['255,120,160', '255,220,120', '140,230,170', '140,180,255', '200,150,255']; for (var i = 0; i < cols.length; i++) lineFx(x + c * 20 - s * (i - 2) * 3, y + s * 20 + c * (i - 2) * 3, x + c * 200 - s * (i - 2) * 3, y + s * 200 + c * (i - 2) * 3, cols[i], 0.35, 3); burst(x + c * 30, y + s * 30, 10, '#ffffff', 140, 0.35); }
  },
  lancelot: {
    nw: function (g, f, p) { g.save(); g.strokeStyle = 'rgba(220,30,50,' + 0.7 * p + ')'; g.lineWidth = 2; for (var i = 0; i < 8; i++) { var a = i * 0.785 + Math.sin(G.time * 9 + i) * 0.15, r = 18 + 20 * p; g.beginPath(); g.moveTo(f.x + Math.cos(a) * 14, f.y + Math.sin(a) * 14); g.lineTo(f.x + Math.cos(a + 0.2) * r, f.y + Math.sin(a + 0.2) * r); g.lineTo(f.x + Math.cos(a - 0.1) * (r + 10), f.y + Math.sin(a - 0.1) * (r + 10)); g.stroke(); } g.restore(); },
    ns: function (f, x, y, c, s) { ringFx(x, y, 20, 90, '#d81e32', 0.4, 5); for (var i = 0; i < 4; i++) puffAt(x + c * 40, y + s * 40, '20,10,15', 16, 0.6, c * 40 + (Math.random() - 0.5) * 60, s * 40 + (Math.random() - 0.5) * 60, 0.5); }
  },
  // masters
  rin: { ss: function (f) { anHeal(f, '255,100,120', 'gem'); } },
  kirei: { ss: function (f) { anHeal(f, '255,215,140', 'cross'); } },
  irisviel: { ss: function (f) { anHeal(f, '205,225,255', 'dot'); }, ns: function (f, x, y, c, s) { for (var i = -2; i <= 2; i++) { var a = f.face + i * 0.12; lineFx(x + Math.cos(a) * 20, y + Math.sin(a) * 20, x + Math.cos(a) * 320, y + Math.sin(a) * 320, '215,230,255', 0.4, 2); } } },
  illya: { ss: function (f) { anHeal(f, '245,245,255', 'feather'); }, ns: function (f, x, y) { for (var i = 0; i < 10; i++) { var a = Math.random() * 6.283; parts.push({ x: x, y: y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, t: 0, life: 0.7, col: '#f4f4ff' }); } ringFx(x, y, 10, 60, '#e6e6ff', 0.35, 3); } },
  caren: { ns: function (f) { anHeal(f, '255,235,235', 'cross'); } },
  kiritsugu: {
    ss: function (f) { onF(f, 1.4, function (g, p, x, y) { g.save(); g.globalAlpha = 1 - p; g.strokeStyle = '#ffd36b'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 36, 0, 6.283); g.stroke(); for (var i = 0; i < 12; i++) { var a = i * 0.5236; g.beginPath(); g.moveTo(x + Math.cos(a) * 31, y + Math.sin(a) * 31); g.lineTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36); g.stroke(); } var h = -1.57 + p * 25; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(h) * 28, y + Math.sin(h) * 28); g.stroke(); g.restore(); }); },
    nw: function (g, f, p) { var c = Math.cos(f.face), s = Math.sin(f.face); ringRunes(g, f.x + c * 40, f.y + s * 40, 10 + 12 * p, 6, '#ffd36b', G.time * 5, 0.3 + 0.6 * p); },
    ns: function (f, x, y, c, s) { flashFx('#ffe3a0', 0.1, 0.12); burst(x + c * 40, y + s * 40, 10, '#ffd36b', 200, 0.3); lineFx(x + c * 40, y + s * 40, x + c * 500, y + s * 500, '255,215,120', 0.3, 3); for (var i = 0; i < 3; i++) puffAt(x + c * 44, y + s * 44, '120,120,120', 12, 0.8, c * 30 + (Math.random() - 0.5) * 30, s * 30 + (Math.random() - 0.5) * 30, 0.4); }
  },
  shirou: { ss: function (f) { anCircuits(f, '120,230,255', 0.9); }, nw: function (g, f, p) { var c = Math.cos(f.face), s = Math.sin(f.face); g.beginPath(); g.arc(f.x + c * 18, f.y + s * 18, 30, f.face - 1.1, f.face + 1.1); g.strokeStyle = 'rgba(120,230,255,' + (0.3 + 0.6 * p) + ')'; g.lineWidth = 2; g.stroke(); }, ns: function (f, x, y, c, s) { burst(x + c * 30, y + s * 30, 10, '#9ae8ff', 160, 0.3); lineFx(x + c * 30, y + s * 30, x + c * 380, y + s * 380, '150,235,255', 0.3, 4); } },
  kuzuki: { ss: function (f) { anCircuits(f, '120,160,255', 0.9); }, ns: function (f, x, y, c, s) { ringFx(x + c * 50, y + s * 50, 6, 60, '#7aa0ff', 0.35, 5); slashFx(x + c * 40, y + s * 40, f.face + 1.5708, 80, 30, '140,170,255', 0.3, 6); } },
  kayneth: {
    ss: function (f) { onF(f, 1.2, function (g, p, x, y, tt) { g.save(); g.globalAlpha = 1 - p * 0.8; var gr = g.createRadialGradient(x - 10, y - 12, 6, x, y, 50); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(170,180,200,.15)'); g.beginPath(); g.arc(x, y, 50, 0, 6.283); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(220,225,235,.8)'; g.lineWidth = 2; for (var i = 0; i < 3; i++) { g.beginPath(); g.arc(x, y, 50 - ((tt * 40 + i * 16) % 48), 0, 6.283); g.stroke(); } g.restore(); }); },
    ns: function (f, x, y, c, s) { ringFx(x, y, 20, 150, '#dfe4ee', 0.4, 6); slashFx(x + c * 60, y + s * 60, f.face + 1.5708, 160, 40, '225,230,240', 0.3, 8); for (var i = 0; i < 10; i++) { var a = Math.random() * 6.283; parts.push({ x: x, y: y, vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, t: 0, life: 0.5, col: '#e8ecf4' }); } }
  },
  waver: { ns: function (f) { var tg = anPartner(f); lineFx(f.x, f.y, tg.x, tg.y, '120,180,255', 0.6, 5); anMotes(tg.x, tg.y, '140,190,255', 10, 26, 70); } },
  kariya: {
    ss: function (f) { var tg = anPartner(f); vfx(0.9, function (g, p) { g.save(); g.strokeStyle = 'rgba(150,70,170,' + (1 - p) + ')'; g.lineWidth = 3; g.beginPath(); var L = Math.hypot(tg.x - f.x, tg.y - f.y), an = Math.atan2(tg.y - f.y, tg.x - f.x); for (var k = 0; k <= 20; k++) { var t = k / 20, w = Math.sin(t * 18 + G.time * 14) * 6; g.lineTo(f.x + Math.cos(an) * L * t - Math.sin(an) * w, f.y + Math.sin(an) * L * t + Math.cos(an) * w); } g.stroke(); g.restore(); }); },
    ns: function (f, x, y) { burst(x, y, 10, '#9a5ab0', 120, 0.45); }
  },
  ryuunosuke: { ns: function (f, x, y, c, s) { var hx = x + c * 50, hy = y + s * 50; slashFx(hx, hy, f.face + 0.8, 80, 6, '235,40,55', 0.4, 9); slashFx(hx, hy, f.face - 0.8, 80, 6, '235,40,55', 0.4, 9); for (var i = 0; i < 8; i++) parts.push({ x: hx, y: hy, vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 140, t: 0, life: 0.5, col: '#8c1420' }); } }
};
var anFx0 = FX.fx;
FX.fx = function (name, x, y, f) {
  var r = anFx0.apply(this, arguments);
  if ((name === 'skillfire' || name === 'npfire' || name === 'sigfire') && f && f.def && AN[f.def.id] && FX.near(x, y)) {
    var e = AN[f.def.id][name === 'skillfire' ? 'ss' : 'ns'];
    if (e) e(f, x, y, Math.cos(f.face), Math.sin(f.face));
  }
  return r;
};
var anFfx0 = drawFighterFx;
drawFighterFx = function (g, f) {
  anFfx0(g, f);
  if (f.st !== 'wind' || !AN[f.def.id] || (f.key !== 'skill' && f.key !== 'np')) return;
  if (G.mode === 'war' && typeof visL === 'function' && !visL(f)) return;
  var w = AN[f.def.id][f.key === 'skill' ? 'sw' : 'nw']; if (!w) return;
  g.save(); w(g, f, clamp(f.t / (f.windTotal || f.curWind || 0.3), 0, 1)); g.restore();
};
