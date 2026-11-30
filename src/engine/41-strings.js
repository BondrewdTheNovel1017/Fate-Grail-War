/* ---- combat strings (2.0 update 14): a heavy pressed after lights becomes another move, chosen by how many lights came first.
   One light then heavy = the opener (fast: a guard-break, a reposition); two lights then heavy = the mid (space: knockback,
   pull, a spin), where the character has one; the full light chain then heavy = the signature finisher (slow, strong, a full
   stamina segment). Two-hit chains have an opener and a finisher. Order of buttons only, no timing.
   Each entry: [name, wind multiplier, damage multiplier, overrides]. Multipliers scale the character's own heavy, so DPS stays
   near the plain heavy's; an override `dmg` is absolute. `desc` is the Codex line. Built lazily per attack table (stringAct). ---- */
/* Finisher armor (2.0 update 18): the heavy hitters' finishers ignore light blows from 30% of the wind-up through the
   strike (heavies still stagger briefly; guard-breaks, grabs and NPs still stop them, as with any armor). */
var FIN_ARMOR = { heracles: 1, iskandar: 1, leonidas: 1, lancelot: 1, richard: 1, kuzuki: 1 };
var STR = { finCost: 12, openCost: 0.8, window: 0.25 };
var STRINGS = {
  caerwyn: {
    o: ['Wind Edge', 0.65, 0.7, { kind: 'proj', shape: 'wind', speed: 1500, range: 300, rad: 22, gb: true, reach: 0, lunge: 30, desc: 'A short gust from the hidden blade that breaks a guard.' }],
    m: ['Air Step', 0.8, 0.85, { kind: 'charge', dist: 260, reach: 50, desc: 'She dashes through her foe on a rush of wind.' }],
    f: ['Strike Air Burst', 1.15, 0.55, { kind: 'volley', shape: 'wind', count: 3, spread: 0.18, speed: 1600, range: 420, rad: 22, power: 2, stag: 0.8, reveal: true, reach: 0, lunge: 0, desc: 'The wind around her sword bursts out in a cone; for a moment the blade flashes gold.' }] },
  richard: {
    o: ['Lion’s Shoulder', 0.6, 0.7, { reach: 80, arc: 1.0, lunge: 90, gb: true, kb: 160, desc: 'A charging shoulder that breaks a guard.' }],
    m: ['Crusader’s Cut', 0.8, 0.9, { reach: 135, arc: 1.4, kb: 240, desc: 'A wide cut that throws the foe back.' }],
    f: ['Lionheart Roar', 1.15, 1.35, { kind: 'aoe', r: 170, power: 2, stag: 1.0, desc: 'An overhead blow and a roar that staggers everyone around him, and makes everyone a little farther off flinch.' }] },
  leonidas: {
    o: ['Shield Ram', 0.7, 0.6, { reach: 90, lunge: 80, gb: true, kb: 200, desc: 'He drives his shield into a guard and breaks it.' }],
    f: ['Phalanx Thrust', 1.15, 1.15, { reach: 190, arc: 0.35, lunge: 60, armor: true, desc: 'A long spear thrust behind the shield. Nothing staggers him while he makes it.' }] },
  atalanta: {
    o: ['Leaping Shot', 0.6, 0.75, { hop: 150, desc: 'She leaps back and looses as she lands.' }],
    f: ['Huntress’s Fan', 1.1, 0.55, { kind: 'volley', count: 3, spread: 0.14, desc: 'Three arrows at once in a narrow fan.' }] },
  heracles: {
    o: ['Rampage Shove', 0.6, 0.65, { reach: 95, lunge: 90, arc: 1.1, kb: 260, armor: true, desc: 'He bulls into his foe and hurls them away.' }],
    f: ['Earthshaker', 1.2, 1.3, { kind: 'aoe', r: 190, power: 2, gb: true, armor: true, desc: 'He slams the stone blade down; the ground shakes around him.' }] },
  diarmuid: {
    o: ['Crimson Feint', 0.6, 0.7, { reach: 170, arc: 0.45, unblock: true, desc: 'Gae Dearg slips past a guard as if it were not there.' }],
    m: ['Twin Rose Spin', 0.8, 0.85, { kind: 'aoe', r: 150, desc: 'Both spears sweep a full circle.' }],
    f: ['Gae Dearg Thrust', 1.15, 1.35, { reach: 200, arc: 0.35, lunge: 80, unblock: true, bleed: { dps: 4, t: 5 }, desc: 'A long thrust of the red spear that no guard stops; the wound bleeds.' }] },
  cu: {
    o: ['Hound’s Leap', 0.6, 0.7, { kind: 'charge', dist: 300, reach: 50, desc: 'He springs at his foe across the gap.' }],
    m: ['Rune Spark', 0.75, 0.45, { kind: 'rain', count: 2, spread: 60, zr: 70, delay: 0.45, zshape: 'flame', reach: 0, lunge: 0, desc: 'Two fire runes flare under the foe.' }],
    f: ['Piercing Lunge', 1.15, 1.35, { reach: 210, arc: 0.3, lunge: 110, unblock: true, desc: 'A lunge of the red spear that no guard stops.' }] },
  gilgamesh: {
    o: ['Gate Burst', 0.6, 0.9, { count: 2, spread: 0.1, speed: 1300, desc: 'Two gates open at once and fire.' }],
    f: ['Kingly Arsenal', 1.3, 0.8, { count: 5, spread: 0.12, desc: 'Five gates open in turn behind him. Slow to open, hard to escape.' }] },
  iskandar: {
    o: ['Conqueror’s Shove', 0.6, 0.7, { reach: 95, lunge: 80, gb: true, kb: 220, desc: 'He shoves through a guard and sends the foe reeling.' }],
    f: ['Charge of the King', 1.15, 1.35, { kind: 'charge', dist: 380, reach: 60, armor: true, desc: 'He charges like his army would, armored the whole way.' }] },
  gilles: {
    o: ['Tentacle Snare', 0.6, 0.9, { count: 1, delay: 0.4, zr: 70, desc: 'A single horror snaps up under the foe.' }],
    f: ['Spawn of the Deep', 1.2, 0.6, { count: 4, spread: 110, desc: 'Four horrors burst up around the foe.' }] },
  lancelot: {
    o: ['Knight’s Shove', 0.6, 0.75, { reach: 85, lunge: 70, gb: true, desc: 'A gauntleted shove that breaks a guard (bare-handed only).' }],
    f: ['Lake Knight’s Flurry', 1.1, 0.35, { kind: 'pulses', pulses: 4, interval: 0.08, r: 110, desc: 'Four blows in a storm around him (bare-handed only).' }] },
  medusa: {
    o: ['Chain Whip', 0.65, 0.6, { reach: 170, arc: 0.5, desc: 'The rondel lashes out on its chain.' }],
    m: ['Nail Pin', 0.75, 0.8, { kind: 'proj', shape: 'rondel', speed: 1400, range: 420, kb: -140, reach: 0, lunge: 0, desc: 'The nail strikes and drags the foe toward her.' }],
    f: ['Serpent Dive', 1.15, 1.15, { kind: 'charge', dist: 420, reach: 55, unblock: true, desc: 'She dives down the lane like a striking snake. Cannot be blocked.' }] },
  emiya: {
    o: ['Kanshou Throw', 0.55, 0.85, { kind: 'proj', shape: 'blade', speed: 1300, range: 450, reach: 0, lunge: 0, desc: 'He throws the black falchion; another is traced in his hand.' }],
    m: ['Crossing Throw', 0.75, 0.5, { kind: 'volley', shape: 'blade', count: 2, spread: 0.35, speed: 1200, range: 420, reach: 0, lunge: 0, desc: 'Both blades thrown to cross on the foe.' }],
    f: ['Triple-Linked Crane Wing', 1.1, 0.62, { kind: 'pulses', pulses: 3, interval: 0.1, r: 130, desc: 'Thrown blades return from both sides as he closes for the third cut.' }] },
  medea: {
    o: ['Bolt Lattice', 0.55, 0.45, { kind: 'volley', count: 3, spread: 0.25, speed: 900, range: 560, desc: 'Three bolts woven into a net.' }],
    f: ['Aerial Barrage', 1.15, 0.6, { kind: 'rain', count: 5, spread: 140, zr: 70, delay: 0.7, reach: 0, lunge: 0, desc: 'Spells rain from above across a wide area.' }] },
  kojirou: {
    o: ['Draw Feint', 0.5, 0.7, { reach: 190, arc: 0.4, desc: 'A quick draw at long reach.' }],
    m: ['Wind Cut', 0.8, 0.85, { reach: 150, arc: 1.6, desc: 'A wide cut like the wind across the gate.' }],
    f: ['Swallow’s Shadow', 1.15, 0.7, { kind: 'pulses', pulses: 2, interval: 0.07, r: 160, unblock: true, desc: 'Two cuts from two angles at once (his Noble Phantasm is three).' }] },
  hassan: {
    o: ['Dirk Toss', 0.55, 0.7, { kind: 'proj', shape: 'blade', speed: 1400, range: 450, reach: 0, lunge: 0, desc: 'A black dirk thrown from the hip.' }],
    f: ['Shadow Pounce', 1.1, 1.4, { kind: 'charge', dist: 300, reach: 50, unblock: true, desc: 'He springs from the shadows onto his foe. Cannot be blocked.' }] },
  jack: {
    o: ['Through the Fog', 0.6, 0.8, { kind: 'charge', dist: 260, reach: 48, desc: 'He slips through the fog and cuts as he arrives.' }],
    m: ['Under the Gaslight', 0.8, 0.9, { arc: 1.5, bleed: { dps: 4, t: 4 }, desc: 'A low sweeping cut that opens a bleeding wound.' }],
    f: ['Whitechapel', 1.15, 0.36, { kind: 'pulses', cone: true, reach: 150, arc: 0.9, pulses: 5, interval: 0.08, r: 150, plast: 1.4, bleed: { dps: 4, t: 5 }, desc: 'Five cuts too fast to follow; the last opens a wound that bleeds for 5 seconds.' }] },
  // masters
  kiritsugu: {
    o: ['Contender Snap', 1.2, 1, { kind: 'proj', dmg: 12, speed: 2200, range: 700, ammo: false, shape: 'tracer', power: 2, gb: true, desc: 'A snap shot from the Contender that breaks a guard.' }],
    f: ['Calico Fallback', 1.6, 1, { kind: 'volley', dmg: 2.4, count: 6, spread: 0.045, speed: 1700, range: 560, hop: 140, ammo: false, shape: 'tracer', desc: 'He kicks off his foe and empties a Calico burst as he lands.' }] },
  kirei: {
    o: ['Bajiquan Elbow', 0.8, 1, { kind: 'melee', dmg: 17, reach: 85, lunge: 70, arc: 1.0, gb: true, kb: 120, stag: 0.9, desc: 'A short elbow that breaks a guard.' }],
    m: ['Iron Mountain', 1.1, 1, { kind: 'melee', dmg: 21, reach: 90, lunge: 50, arc: 1.0, kb: 200, power: 2, desc: 'His back slams into the foe and throws them across the room.' }],
    f: ['Black Key Fan', 1.0, 1.15, { count: 5, spread: 0.16, desc: 'He throws a wide fan of Black Keys from close in.' }] },
  shirou: {
    o: ['Traced Throw', 0.55, 0.8, { kind: 'proj', shape: 'blade', speed: 1300, range: 450, reach: 0, lunge: 0, desc: 'He throws a traced blade and traces another.' }],
    f: ['Overedge', 1.15, 1.4, { reach: 110, arc: 1.2, traceGrow: true, desc: 'The traced blades swell into Overedge for one great cut. Grows with his Trace.' }] },
  ayaka: {
    o: ['Feather Step', 0.6, 0.9, { hop: 200, desc: 'She skips back and throws a feather as she goes.' }],
    f: ['Murder of Crows', 1.05, 0.7, { count: 7, spread: 0.16, stag: 0.5, desc: 'A wide storm of black feathers.' }] },
  bazett: {
    o: ['One-Two', 0.6, 0.75, { lunge: 70, desc: 'A quick jab-cross that closes the distance.' }],
    m: ['Body Blow', 0.85, 0.95, { arc: 0.7, gb: true, desc: 'A rune-hardened blow to the body that breaks a guard.' }],
    f: ['Rune Uppercut', 1.1, 1.35, { kb: 170, stag: 1.0, gb: true, desc: 'An uppercut loaded with a rune that breaks a guard and throws them back.' }] },
  kuzuki: {
    o: ['Snake Bite', 0.55, 0.8, { reach: 95, arc: 0.4, unblock: true, desc: 'A strike that bends around a guard.' }],
    f: ['Coiling Serpent', 1.1, 0.55, { kind: 'pulses', pulses: 3, interval: 0.09, r: 100, desc: 'Three blows coil around the foe.' }] },
  caren: {
    o: ['Binding Turn', 0.55, 1.15, { arc: 1.5, reach: 120, stag: 0.8, desc: 'The shroud turns and catches the foe off balance.' }],
    f: ['Magdalene Sweep', 1.05, 1.8, { arc: 1.2, reach: 170, kb: -160, desc: 'The shroud sweeps out and drags the foe in.' }] },
  ryuunosuke: {
    o: ['Low Slash', 0.55, 0.65, { reach: 85, arc: 0.9, bleed: { dps: 1.5, t: 3 }, desc: 'A low cut that bleeds.' }],
    f: ['Slip Behind', 1.15, 0.95, { kind: 'charge', dist: 220, reach: 45, desc: 'He slips past and stabs from behind.' }] },
  rin: {
    o: ['Gem Detonation', 0.6, 0.5, { explode: { r: 110, dmg: 8 }, shape: 'gem', desc: 'A gem thrown to burst on the foe.' }],
    f: ['Jewel Barrage', 1.15, 0.45, { kind: 'volley', count: 4, spread: 0.18, shape: 'gem', desc: 'Four jewels thrown at once.' }] },
  tokiomi: {
    o: ['Rising Inferno', 0.65, 1.0, { kind: 'rain', count: 1, zr: 90, delay: 0.5, zshape: 'flame', burn: { dps: 3, t: 3 }, desc: 'Fire rises from the ground under the foe.' }],
    f: ['Crimson Lance', 1.2, 1.6, { speed: 1500, range: 700, rad: 10, shape: 'flame', pierce: true, burn: { dps: 3, t: 4 }, desc: 'A lance of fire that passes through everyone in its line.' }] },
  kayneth: {
    o: ['Mercury Whip', 0.55, 0.8, { kind: 'melee', reach: 150, arc: 0.7, kb: -100, desc: 'A whip of mercury that drags the foe closer.' }],
    f: ['Mercury Spike Ring', 1.2, 1.3, { kind: 'aoe', r: 150, desc: 'Mercury spikes burst out all around him.' }] },
  waver: {
    o: ['Overcharge', 0.7, 1.0, { speed: 1500, stag: 0.8, power: 2, desc: 'A Gandr pushed past its limit: it staggers.' }],
    f: ['Tactical Retreat', 0.9, 0.9, { hop: 220, desc: 'He scrambles back and fires as he goes.' }] },
  irisviel: {
    o: ['Swan Lance', 0.6, 0.8, { pierce: true, desc: 'A wire lance that passes through two.' }],
    f: ['Wire Nest', 1.15, 0.55, { kind: 'rain', count: 3, spread: 90, zr: 70, delay: 0.5, desc: 'Wire spears drop around the foe.' }] },
  illya: {
    o: ['Valkyrie Dive', 0.6, 1.1, { count: 2, speed: 1100, desc: 'Two wire birds dive together.' }],
    f: ['Flock', 1.2, 0.6, { count: 6, spread: 0.2, desc: 'A whole flock of wire birds.' }] },
  kariya: {
    o: ['Feeding Swarm', 0.55, 1.4, { count: 2, desc: 'Two swarms that go for the throat.' }],
    f: ['Crest Worm Burst', 1.0, 1.15, { count: 5, spread: 0.22, hpCost: 4, desc: 'Worms burst out of his arm in a wide spray. It costs him blood.' }] },
  sakura: {
    o: ['Shadow Grasp', 0.6, 1.2, { count: 1, zr: 80, delay: 0.4, desc: 'A shadow hand rises under the foe.' }],
    f: ['Imaginary Tide', 1.2, 0.7, { count: 4, spread: 130, desc: 'The shadows rise in a tide around the foe.' }] }
};
// which string a heavy becomes after n lights: the full chain gives the finisher, one light the opener, two (of three or more) the mid
function stringKind(f, n) {
  var S = STRINGS[f.def.id], N = f.def.combo; if (!S || n < 1) return null;
  if (f.def.id === 'lancelot' && f.armT > 0) return null; // seized weapons fight plain
  if (n >= N) return S.f ? "f" : null;
  if (n === 1) return S.o ? 'o' : null;
  return S.m ? 'm' : null;
}
function stringAct(f, k) {
  var A = f.A; if (!A.strings) A.strings = {};
  if (A.strings[k]) return A.strings[k];
  var sp = STRINGS[f.def.id][k], h = A.heavy, o = sp[3] || {};
  var a = Object.assign({}, h, { max: 0, key: 'heavy', str: k, strName: sp[0] }, o);
  a.wind = h.wind * sp[1]; if (o.dmg === undefined) a.dmg = h.dmg * sp[2];
  a.cost = k === 'f' ? h.cost + STR.finCost * (f.def.dodgeCost || 1) : k === 'o' ? h.cost * STR.openCost : h.cost;
  if (a.kind === 'barrage' || a.kind === 'volley' || a.kind === 'proj') { a.unblock = !!o.unblock; }
  if (o.kind === 'volley' || (a.kind === 'volley' && !a.count)) { a.count = a.count || 3; a.spread = a.spread || 0.15; }
  if ((a.kind === 'proj' || a.kind === 'volley') && !a.speed) { a.speed = 1200; a.range = a.range || 500; }
  if (a.kind === 'barrage' || a.kind === 'volley') a.bullet = null;
  return (A.strings[k] = a);
}
