/* ---- looks and weapons (2.0 update 13) ----
   Empty hands: masters who fight with magecraft rather than a weapon hold nothing until they cast; the spell's focus
   (Rin's gem, Irisviel's and Illya's wire birds, Sakura's shadow, Kariya's worms, Kirei's Black Keys, Kayneth's mercury,
   Waver's tome) takes shape in the hand with a glint as the action starts and fades after it.
   Resting positions: out of a fight a weapon is lowered to the side (swords and clubs angled down and back, spears drawn in,
   bows low, guns down) and comes up again when a fight starts. ---- */
var EMPTY_HANDS = { ayaka: 1, rin: 1, kayneth: 1, waver: 1, irisviel: 1, kariya: 1, illya: 1, sakura: 1, kirei: 1 };
var REST_ANG = { sword: 1.15, club: 0.75, spear: 0.5, bow: 1.25, gun: 0.7, staff: 0.55, dagger: 0.85, tome: 0.45, chain: 0.6 };
var LOOK = { calm: 2.5, near: 520, up: 10, down: 4, restIn: 2.2, restOut: 9 };
function lookDt(f) { var now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - (f._lkT || now))); f._lkT = now; return dt; }
function lookBusy(f) { return f.st !== 'idle' && f.st !== 'dead' || f.guarding || f.st === 'counter'; }
var looksW0 = drawWeapon;
drawWeapon = function (f) {
  var d = f.def, dt = lookDt(f), a = f.act, inAtk = !!a && (f.st === 'wind' || f.st === 'act' || f.st === 'rec');
  if (lookBusy(f)) f._lkBusy = G.time;
  // empty hands: the focus appears only while casting
  var A = 1;
  if (EMPTY_HANDS[d.id]) {
    var want = inAtk ? 1 : 0, was = f._wa || 0;
    f._wa = want > was ? Math.min(1, was + dt * LOOK.up) : Math.max(0, was - dt * LOOK.down);
    if (want && was < 0.05 && f._wa >= 0.05) { var gp = GRIP[d.id] || { x: 24, y: 8 }, hp = locOf(f, gp.x + 4, gp.y); for (var i = 0; i < 7; i++) { var an = Math.random() * 6.283; parts.push({ x: hp.x, y: hp.y, vx: Math.cos(an) * 70, vy: Math.sin(an) * 70, t: 0, life: 0.35, col: d.col }); } }
    A = f._wa; if (A < 0.03) return;
  }
  // resting: lowered when calm and no enemy close
  var wp = d.wpn, rest = 0;
  var foe = f.foe && f.foe.st !== 'dead' && (!G.mode || G.mode !== 'war' || knowsExact(f, f.foe)) ? f.foe : null;
  var calm = !inAtk && !f.guarding && f.st === 'idle' && G.time - (f._lkBusy || -99) > LOOK.calm && !(foe && dist(f, foe) < LOOK.near) && !(G.mode !== 'war' && foe);
  var rx = f._rx || 0; rx = calm ? Math.min(1, rx + dt * LOOK.restIn) : Math.max(0, rx - dt * LOOK.restOut); f._rx = rx;
  if (d.id === 'lancelot' && !(f.armT > 0)) wp = 'fist';
  if (TRACED[d.id] && G.mode === 'war') { var ta = 1 - rx * rx * (3 - 2 * rx); if (ta > 0.05 && (f._ta === undefined ? 1 : f._ta) <= 0.05) traceLines(f, 18); f._ta = ta; A = Math.min(A, ta); if (A < 0.03) return; }
  if (REST_ANG[wp] && rx > 0.01 && !TRACED[d.id] && !(GRIP[d.id] && GRIP[d.id].pair)) rest = REST_ANG[wp] * (rx * rx * (3 - 2 * rx));
  if (A < 1 || rest) {
    ctx.save(); ctx.globalAlpha = A;
    if (rest) { var g0 = GRIP[d.id] || { x: 24, y: 8 }, hw = locOf(f, g0.x, g0.y); ctx.translate(hw.x, hw.y); ctx.rotate(rest); ctx.translate(-hw.x, -hw.y); }
    // drawWeapon resets globalAlpha to 1 when it finishes; keep the fade for the whole weapon by drawing it at our alpha
    looksW0(f); ctx.restore(); return;
  }
  looksW0(f);
};

/* ---- body weight on swings: the shoulders turn away on the wind-up and through on the strike; heavies step in ---- */
var looksX0 = fighterXform;
fighterXform = function (f) {
  var X = looksX0(f), a = f.act; if (!a || f.st === 'dead' || f.spirit === 2) return X;
  var melee = a.kind === 'melee' || a.kind === 'aoe' || a.kind === 'grab' || a.kind === 'pulses';
  if (!melee || f.def.wpn === 'gate') return X;
  var heavy = f.key === 'heavy' || a.power >= 2 || f.key === 'np', side = f.key === 'light' && f.combo % 2 === 1 ? -1 : 1;
  var turn = heavy ? 0.26 : 0.1, c = Math.cos(f.face), s = Math.sin(f.face);
  if (f.st === 'wind') { var p = clamp(f.t / (f.windTotal || f.curWind || 0.3), 0, 1), e = p * p * (3 - 2 * p); X.rot -= turn * side * e; if (heavy) { X.ox -= c * 3 * e; X.oy -= s * 3 * e; } }
  else if (f.st === 'act') { var q = clamp(f.t / Math.max(a.act, 0.05), 0, 1); X.rot += turn * side * (-1 + 1.8 * Math.min(1, q * 1.6)); if (heavy) { X.ox += c * 9 * (1 - q); X.oy += s * 9 * (1 - q); } }
  else if (f.st === 'rec') { var r = clamp(f.t / Math.max(f.recDur || 0.3, 0.05), 0, 1); X.rot += turn * side * 0.8 * (1 - r) * (1 - r); }
  return X;
};

/* ---- traced and drawn weapons: EMIYA's and Shirou's blades are traced into being when a fight starts and fade at rest;
   others give a short flourish as they come up (King Arthur's wind, a glint at the tip) ---- */
var TRACED = { emiya: 1, shirou: 1 };
function traceLines(f, n) {
  var g = GRIP[f.def.id] || { x: 22, y: 8, k: 1 }, len = 70 * (g.k || 1), sides = f.def.id === 'emiya' ? [-1, 1] : [1];
  sides.forEach(function (sd) { for (var i = 0; i < n; i++) { var t = Math.random(), pt = locOf(f, g.x + 6 + t * len, g.y * sd + (Math.random() - 0.5) * 6); parts.push({ x: pt.x, y: pt.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, t: 0, life: 0.35 + Math.random() * 0.25, col: Math.random() < 0.6 ? '#7fe8ff' : '#d8fff6' }); } });
}
function drawFlourish(f) {
  var g = GRIP[f.def.id] || { x: 22, y: 8, k: 1 };
  if (f.def.id === 'caerwyn') { for (var i = 0; i < 3; i++) puffs.push({ x: f.x + Math.cos(f.face) * 30, y: f.y + Math.sin(f.face) * 30, vx: Math.cos(f.face + (i - 1) * 0.9) * 90, vy: Math.sin(f.face + (i - 1) * 0.9) * 90, r: 10, t: 0, life: 0.45, rgb: '230,240,250', a: 0.35 }); return; }
  var tip = locOf(f, g.x + 60 * (g.k || 1), g.y); for (var j = 0; j < 5; j++) { var an = Math.random() * 6.283; parts.push({ x: tip.x, y: tip.y, vx: Math.cos(an) * 50, vy: Math.sin(an) * 50, t: 0, life: 0.3, col: '#ffffff' }); }
}
var looksW1 = drawWeapon;
drawWeapon = function (f) {
  var d = f.def, rx = f._rx || 0, was = f._up === undefined ? 1 : f._up;
  // f._rx is updated inside the empty-hands/rest wrapper below us; read last frame's value to detect the weapon coming up
  var up = rx < 0.5 ? 1 : 0; f._up = up;
  if (up && !was && G && G.mode === 'war' && !TRACED[d.id] && !EMPTY_HANDS[d.id]) drawFlourish(f);
  looksW1(f);
};

/* ---- the Gate of Babylon: golden ripples open in the air, and a blade's point slides out of the centre before it flies ---- */
var GATE_ARMS = ['sword', 'spear', 'axe', 'sword', 'spear'];
function gateArm(g, kind, len) {
  g.strokeStyle = '#0b121a'; g.lineWidth = 1.6;
  if (kind === 'spear') { g.fillStyle = '#7a5a2a'; g.fillRect(-len, -1.6, len, 3.2); g.strokeRect(-len, -1.6, len, 3.2); g.beginPath(); g.moveTo(0, -4); g.lineTo(12, 0); g.lineTo(0, 4); g.closePath(); g.fillStyle = '#f4e6b0'; g.fill(); g.stroke(); }
  else if (kind === 'axe') { g.fillStyle = '#7a5a2a'; g.fillRect(-len, -1.6, len, 3.2); g.strokeRect(-len, -1.6, len, 3.2); g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(4, -12, 8, -2); g.lineTo(8, 2); g.quadraticCurveTo(4, 12, -6, 2); g.closePath(); g.fillStyle = '#e8d08a'; g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(-len, -2.6); g.lineTo(0, -2.6); g.lineTo(9, 0); g.lineTo(0, 2.6); g.lineTo(-len, 2.6); g.closePath(); var sg = g.createLinearGradient(-len, 0, 9, 0); sg.addColorStop(0, '#e0a830'); sg.addColorStop(1, '#fff6d0'); g.fillStyle = sg; g.fill(); g.stroke(); }
}
drawGates = function (f, p, q, r) {
  var a = f.act; if (!a || !(f.st === 'wind' || f.st === 'act' || f.st === 'rec') || a.kind === 'counter') return;
  var n = a.kind === 'volley' ? a.count : (a.kind === 'proj' ? 1 : 0); if (!n) return;
  var al = clamp(f.st === 'wind' ? Math.min(1, p * 1.6) : f.st === 'act' ? 1 : 1 - r, 0, 1), open = clamp(f.st === 'wind' ? p : 1, 0, 1), t = G.time;
  ctx.save();
  for (var i = 0; i < n; i++) {
    var gi = a.kind === 'volley' ? i : f.combo, g0 = gatePos(f, gi), sc = 0.35 + 0.65 * (open * open * (3 - 2 * open));
    ctx.save(); ctx.translate(g0.x, g0.y); ctx.rotate(f.face); ctx.globalAlpha = al;
    // the ripples: three golden rings spreading on the air, seen edge-on as ellipses facing the target
    for (var k = 0; k < 3; k++) { var ph = (t * 1.6 + k / 3 + i * 0.21) % 1, rr = sc * (0.55 + 0.6 * ph); ctx.beginPath(); ctx.ellipse(0, 0, 6 * rr + 2, 20 * rr + 3, 0, 0, 6.283); ctx.strokeStyle = 'rgba(255,214,110,' + (0.65 * (1 - ph) * al) + ')'; ctx.lineWidth = 2; ctx.stroke(); }
    var gr = ctx.createRadialGradient(0, 0, 1, 0, 0, 20 * sc); gr.addColorStop(0, 'rgba(255,248,214,.95)'); gr.addColorStop(0.45, 'rgba(255,205,90,.55)'); gr.addColorStop(1, 'rgba(255,190,60,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, 8 * sc, 21 * sc, 0, 0, 6.283); ctx.fill();
    ctx.shadowColor = '#ffd36b'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.ellipse(0, 0, 7 * sc, 18 * sc, 0, 0, 6.283); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.shadowBlur = 0;
    // the treasure slides out point first while the gate opens
    if (f.st === 'wind' && p > 0.25) { var emerge = (p - 0.25) / 0.75; ctx.save(); ctx.translate(4 + 22 * emerge, 0); gateArm(ctx, GATE_ARMS[gi % GATE_ARMS.length], 10 + 18 * emerge); ctx.restore(); }
    ctx.restore();
  }
  ctx.restore();
};
