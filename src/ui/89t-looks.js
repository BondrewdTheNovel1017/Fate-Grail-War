/* ---- looks and weapons (2.0 update 13) ----
   Empty hands: masters who fight with magecraft rather than a weapon hold nothing until they cast; the spell's focus
   (Rin's gem, Irisviel's and Illya's wire birds, Sakura's shadow, Kariya's worms, Kirei's Black Keys, Kayneth's mercury,
   Waver's tome) takes shape in the hand with a glint as the action starts and fades after it.
   Resting positions: out of a fight a weapon is lowered to the side (swords and clubs angled down and back, spears drawn in,
   bows low, guns down) and comes up again when a fight starts. ---- */
var EMPTY_HANDS = { rin: 1, kayneth: 1, waver: 1, irisviel: 1, kariya: 1, illya: 1, sakura: 1, kirei: 1 };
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
  if (REST_ANG[wp] && rx > 0.01 && !(d.id === 'emiya' && wp === 'dagger') && !(GRIP[d.id] && GRIP[d.id].pair)) rest = REST_ANG[wp] * (rx * rx * (3 - 2 * rx));
  if (A < 1 || rest) {
    ctx.save(); ctx.globalAlpha = A;
    if (rest) { var g0 = GRIP[d.id] || { x: 24, y: 8 }, hw = locOf(f, g0.x, g0.y); ctx.translate(hw.x, hw.y); ctx.rotate(rest); ctx.translate(-hw.x, -hw.y); }
    // drawWeapon resets globalAlpha to 1 when it finishes; keep the fade for the whole weapon by drawing it at our alpha
    looksW0(f); ctx.restore(); return;
  }
  looksW0(f);
};
