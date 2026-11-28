/* ---- opener and mid looks (2.0 update 17): drawn from what the move does, in the character's own colour.
   Wind-up: a quick arc filling around the fighter (openers bright and short, mids a double ring). Strike, from
   FX.fx('strfire'): a guard-break crack, a shove's dust, a pull's streak back toward the fighter, a dash trail,
   a spin ring, a flurry of cuts, a bleed's spatter, or a flash at the muzzle for shots. ---- */
function strRgb(f) { var h = (f.def.col || '#ffffff').replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); return parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16); }
var strLkFfx0 = drawFighterFx;
drawFighterFx = function (g, f) {
  strLkFfx0(g, f);
  var a = f.act; if (!a || !a.str || a.str === 'f' || f.st !== 'wind' || f.st === 'dead') return;
  if (G.mode === 'war' && typeof visL === 'function' && !visL(f)) return;
  var p = clamp(f.t / (f.windTotal || f.curWind || 0.3), 0, 1), rgb = strRgb(f);
  g.save(); g.lineCap = 'round';
  g.beginPath(); g.arc(f.x, f.y, 40, f.face - 1.2 * p, f.face + 1.2 * p); g.strokeStyle = 'rgba(' + rgb + ',' + (0.4 + 0.5 * p) + ')'; g.lineWidth = 3; g.stroke();
  if (a.str === 'm') { g.beginPath(); g.arc(f.x, f.y, 50, f.face + Math.PI - 1.2 * p, f.face + Math.PI + 1.2 * p); g.stroke(); }
  if (a.gb && p > 0.5) { var tip = locOf(f, 46, 0); g.fillStyle = 'rgba(255,240,200,' + (p - 0.5) * 2 + ')'; g.beginPath(); g.arc(tip.x, tip.y, 4, 0, 6.283); g.fill(); }
  g.restore();
};
var strLkFx0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name !== 'strfire' || !f || !f.act || !f.act.str || f.act.str === 'f') return strLkFx0.apply(this, arguments);
  if (!FX.near(x, y)) return;
  var a = f.act, c = Math.cos(f.face), s = Math.sin(f.face), rgb = strRgb(f), k = a.kind, reach = (a.reach || 100) + (a.lunge || 0) * 0.6;
  if (k === 'proj' || k === 'volley' || k === 'barrage') { burst(x + c * 30, y + s * 30, 8, 'rgb(' + rgb + ')', 140, 0.3); }
  else if (k === 'charge') { for (var i = 0; i < 5; i++) puffAt(x - c * i * 24, y - s * i * 24, rgb, 12, 0.45, -c * 20, -s * 20, 0.3); }
  else if (k === 'aoe') { ringFx(x, y, 20, a.r || 140, 'rgba(' + rgb + ',.9)', 0.35, 6); }
  else if (k === 'pulses') { for (var j = 0; j < (a.pulses || 3); j++) slashFx(x + c * 50, y + s * 50, f.face + j * 1.1, 110, 10, rgb, 0.28, 7); }
  else if (k === 'rain') { /* the circles on the ground are the look */ }
  else { slashFx(x + c * reach * 0.55, y + s * reach * 0.55, f.face + 1.5708, Math.min(170, 60 + reach * 0.6), 14, rgb, 0.3, 9); }
  var hx = x + c * reach * 0.8, hy = y + s * reach * 0.8;
  if (a.gb) { lineFx(hx - s * 16, hy + c * 16, hx + s * 16, hy - c * 16, '255,240,200', 0.25, 6); burst(hx, hy, 6, '#fff0c8', 120, 0.25); }
  if (a.kb > 0) puffAt(hx, hy, '160,150,130', 16, 0.5, c * 90, s * 90, 0.4);
  if (a.kb < 0) lineFx(hx + c * 60, hy + s * 60, x + c * 20, y + s * 20, rgb, 0.35, 5);
  if (a.bleed) for (var b = 0; b < 5; b++) parts.push({ x: hx, y: hy, vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, t: 0, life: 0.4, col: '#a3262f' });
  if (a.unblock) slashFx(hx, hy, f.face, 50, 0, '220,60,70', 0.25, 5);
  if (a.hop) puffAt(x, y, '170,160,140', 12, 0.4, -c * 60, -s * 60, 0.35);
};
