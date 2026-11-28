/* ---- sound pass (2.0 update 20): finishers ('fin:<id>', on a finisher's strike), masters' skills ('skill:<id>')
   and signature moves ('sig:<id>', from FX.fx('sigfire')), King Arthur's wind gusts, and the ground that keeps
   hurting (burning rune, chariot lightning). Built from the synth parts in 40-audio. ---- */
var SB = {
  // building blocks for the finishers, each a few layers; k varies pitch per character
  quake: function (o, out, t, k) { bass(o, out, t, 50 * k, 18, 1.6, 0.95, 1.25); noise(o, out, t, 'lowpass', 2400, 140, 0.9, 0.7, 0.003, 0.8); crackle(o, out, t + 0.04, 0.7, 22, 0.22, 900, 2600, false); tone(o, out, t, 'sawtooth', 90 * k, 30, 0.6, 0.2, 0.01); },
  steel: function (o, out, t, k, n) { for (var i = 0; i < (n || 1); i++) { noise(o, out, t + i * 0.07, 'highpass', 2600 * k, 8000, 0.1, 0.45, 0.002, 0.8); ringS(o, out, t + i * 0.07, [1800 * k, 2700 * k, 3900 * k], 0.5, 0.11); } bass(o, out, t, 84, 40, 0.35, 0.5, 1); },
  magic: function (o, out, t, k, f0) { toneUp(o, out, t, 'sine', f0 * 0.5, f0 * 2, 0.18, 0.14); pad(o, out, t + 0.12, 0.25, [f0, f0 * 1.5, f0 * 2], 0.16, 0.01, 0.7, 'triangle', 4200, 1600); noise(o, out, t + 0.12, 'bandpass', 3000 * k, 900, 0.4, 0.35, 0.005, 1.4); bass(o, out, t + 0.12, 70, 32, 0.6, 0.6, 1); },
  wind: function (o, out, t, k) { noise(o, out, t, 'bandpass', 400, 3400 * k, 0.35, 0.5, 0, 1.2, true); noise(o, out, t + 0.34, 'bandpass', 3400 * k, 500, 0.6, 0.4, 0.01, 1); bass(o, out, t + 0.34, 66, 30, 0.6, 0.6, 1); },
  roar: function (o, out, t, k) { tone(o, out, t, 'sawtooth', 140 * k, 70, 0.7, 0.22, 0.03); noise(o, out, t, 'bandpass', 500, 1400, 0.8, 0.45, 0.04, 1.6); bass(o, out, t, 60, 24, 1.2, 0.8, 1.1); },
  shot: function (o, out, t, n, gap) { for (var i = 0; i < n; i++) { noise(o, out, t + i * gap, 'bandpass', 1800, 3600, 0.06, 0.4, 0.001, 1.2); tone(o, out, t + i * gap, 'square', 190, 70, 0.06, 0.14, 0.001); bass(o, out, t + i * gap, 72, 38, 0.1, 0.35, 0.9); } },
  dark: function (o, out, t, k) { noise(o, out, t, 'lowpass', 900 * k, 120, 0.9, 0.5, 0.06, 1); tone(o, out, t, 'sawtooth', 62 * k, 38, 0.9, 0.16, 0.05); bass(o, out, t + 0.1, 52, 22, 1.1, 0.7, 1.15); },
  chime: function (o, out, t, f0) { ringS(o, out, t, [f0, f0 * 1.25, f0 * 1.5, f0 * 2], 1.4, 0.13); toneUp(o, out, t, 'sine', f0 * 0.5, f0, 0.3, 0.08); }
};
var FINS = {
  caerwyn: function (o, out, t) { SB.wind(o, out, t, 1.1); ringS(o, out, t + 0.36, [880, 1320, 1760], 1.4, 0.12); },
  richard: function (o, out, t) { SB.roar(o, out, t, 1.1); ringS(o, out, t + 0.1, [660, 990, 1320], 0.9, 0.1); },
  leonidas: function (o, out, t) { SB.steel(o, out, t, 0.6, 2); SB.quake(o, out, t + 0.12, 1.1); },
  atalanta: function (o, out, t) { for (var i = 0; i < 3; i++) { tone(o, out, t + i * 0.05, 'triangle', 240, 90, 0.18, 0.3, 0.002); noise(o, out, t + i * 0.05, 'highpass', 4000, 9000, 0.12, 0.25, 0.002, 0.8); } },
  emiya: function (o, out, t) { SB.steel(o, out, t, 1, 3); toneUp(o, out, t, 'sine', 600, 2200, 0.2, 0.08); },
  heracles: function (o, out, t) { SB.quake(o, out, t, 0.9); SB.roar(o, out, t, 0.7); },
  hassan: function (o, out, t) { noise(o, out, t, 'lowpass', 600, 120, 0.3, 0.45, 0.01, 2); SB.steel(o, out, t + 0.15, 1.3, 1); },
  diarmuid: function (o, out, t) { SB.steel(o, out, t, 0.9, 2); ringS(o, out, t + 0.1, [740, 1110, 1480], 1, 0.12); },
  cu: function (o, out, t) { SB.magic(o, out, t, 1, 440); SB.steel(o, out, t + 0.15, 0.8, 1); },
  gilgamesh: function (o, out, t) { shatter(o, out, t, 0.4); for (var i = 0; i < 6; i++) ringS(o, out, t + i * 0.04, [1500 + i * 120, 2250 + i * 160], 0.4, 0.07); bass(o, out, t, 60, 26, 0.8, 0.7, 1.1); },
  iskandar: function (o, out, t) { SB.roar(o, out, t, 0.9); for (var i = 0; i < 6; i++) bass(o, out, t + i * 0.09, 78, 40, 0.2, 0.3, 0.9); },
  gilles: function (o, out, t) { SB.dark(o, out, t, 1); noise(o, out, t + 0.2, 'bandpass', 300, 900, 0.6, 0.3, 0.05, 3); },
  lancelot: function (o, out, t) { SB.steel(o, out, t, 0.7, 4); tone(o, out, t, 'sawtooth', 90, 50, 0.6, 0.18, 0.02); },
  medusa: function (o, out, t) { noise(o, out, t, 'bandpass', 1200, 5200, 0.3, 0.4, 0.01, 1.2, true); SB.steel(o, out, t + 0.3, 1.2, 1); },
  medea: function (o, out, t) { for (var i = 0; i < 4; i++) SB.magic(o, out, t + i * 0.08, 1.2, 520 + i * 90); },
  kojirou: function (o, out, t) { for (var i = 0; i < 2; i++) { noise(o, out, t + i * 0.09, 'highpass', 3600, 9000, 0.09, 0.5, 0.002, 0.8); ringS(o, out, t + i * 0.09, [2600, 3900], 0.6, 0.1); } },
  rin: function (o, out, t) { for (var i = 0; i < 4; i++) { ringS(o, out, t + i * 0.06, [2200 + i * 200, 3300 + i * 200], 0.25, 0.08); } SND.boom(o, out, t + 0.25); },
  kiritsugu: function (o, out, t) { bass(o, out, t, 80, 40, 0.25, 0.6, 1); noise(o, out, t, 'lowpass', 1600, 300, 0.12, 0.5, 0.002); SB.shot(o, out, t + 0.12, 6, 0.06); for (var i = 0; i < 3; i++) ringS(o, out, t + 0.5 + i * 0.08, [4200, 6000], 0.12, 0.04); },
  shirou: function (o, out, t) { toneUp(o, out, t, 'sine', 300, 1800, 0.35, 0.1); SB.steel(o, out, t + 0.3, 0.9, 1); },
  kayneth: function (o, out, t) { for (var i = 0; i < 5; i++) tone(o, out, t + i * 0.03, 'sine', 900 + i * 260, 300, 0.25, 0.08, 0.003); SB.steel(o, out, t + 0.12, 1.4, 1); },
  kirei: function (o, out, t) { for (var i = 0; i < 3; i++) SB.steel(o, out, t + i * 0.05, 1.5, 1); bass(o, out, t, 76, 34, 0.4, 0.6, 1); },
  waver: function (o, out, t) { noise(o, out, t, 'lowpass', 1400, 300, 0.7, 0.35, 0.05, 1); SB.magic(o, out, t + 0.1, 0.8, 330); },
  irisviel: function (o, out, t) { for (var i = 0; i < 5; i++) ringS(o, out, t + i * 0.03, [3000 + i * 300], 0.4, 0.06); SB.magic(o, out, t + 0.1, 1.3, 660); },
  kariya: function (o, out, t) { SB.dark(o, out, t, 1.3); crackle(o, out, t, 0.8, 30, 0.15, 400, 1400, false); },
  illya: function (o, out, t) { for (var i = 0; i < 6; i++) toneUp(o, out, t + i * 0.04, 'sine', 900, 2600, 0.12, 0.06); SB.magic(o, out, t + 0.2, 1.3, 784); },
  sakura: function (o, out, t) { SB.dark(o, out, t, 0.8); noise(o, out, t + 0.1, 'lowpass', 400, 60, 1.2, 0.4, 0.2, 1); },
  tokiomi: function (o, out, t) { SND.boom(o, out, t + 0.1); noise(o, out, t, 'bandpass', 300, 2400, 0.5, 0.4, 0.05, 1, true); },
  kuzuki: function (o, out, t) { for (var i = 0; i < 4; i++) bass(o, out, t + i * 0.05, 90, 46, 0.12, 0.5, 1); noise(o, out, t + 0.2, 'lowpass', 2000, 300, 0.12, 0.5, 0.002); },
  caren: function (o, out, t) { noise(o, out, t, 'bandpass', 600, 2400, 0.5, 0.35, 0.05, 1.2, true); SB.chime(o, out, t + 0.45, 520); },
  ryuunosuke: function (o, out, t) { noise(o, out, t, 'lowpass', 500, 140, 0.4, 0.3, 0.05, 1.5); SB.steel(o, out, t + 0.3, 1.1, 2); }
};
Object.keys(FINS).forEach(function (id) { SND['fin:' + id] = function (o, out, t) { FINS[id](o, out, t); }; });
// masters' skills and signature moves
var MSK = {
  rin: function (o, out, t) { SB.chime(o, out, t, 880); ringS(o, out, t, [2600, 3500], 0.4, 0.06); },
  kirei: function (o, out, t) { SB.chime(o, out, t, 660); pad(o, out, t, 0.4, [220, 330, 440], 0.1, 0.05, 0.8, 'triangle', 2000, 1200); },
  irisviel: function (o, out, t) { SB.chime(o, out, t, 990); },
  illya: function (o, out, t) { SB.chime(o, out, t, 1175); toneUp(o, out, t, 'sine', 600, 2400, 0.4, 0.06); },
  kiritsugu: function (o, out, t) { for (var i = 0; i < 10; i++) { var d = 0.12 * Math.pow(0.82, i); tone(o, out, t + 0.6 - 0.6 * Math.pow(0.82, i), 'square', 2400, 2300, 0.02, 0.06, 0.001); } toneUp(o, out, t, 'sine', 120, 600, 0.6, 0.1); },
  shirou: function (o, out, t) { toneUp(o, out, t, 'sawtooth', 110, 440, 0.4, 0.08); ringS(o, out, t + 0.35, [1200, 1800], 0.4, 0.08); },
  kuzuki: function (o, out, t) { toneUp(o, out, t, 'sawtooth', 90, 330, 0.4, 0.08); bass(o, out, t + 0.35, 80, 40, 0.3, 0.45, 1); },
  kayneth: function (o, out, t) { for (var i = 0; i < 6; i++) tone(o, out, t + i * 0.05, 'sine', 500 + i * 90, 250, 0.3, 0.07, 0.01); noise(o, out, t, 'lowpass', 800, 300, 0.6, 0.25, 0.05, 2); },
  waver: function (o, out, t) { tone(o, out, t, 'sawtooth', 294, 294, 0.3, 0.12, 0.03); tone(o, out, t + 0.28, 'sawtooth', 392, 392, 0.45, 0.14, 0.03); },
  kariya: function (o, out, t) { SB.dark(o, out, t, 1.4); },
  sakura: function (o, out, t) { noise(o, out, t, 'lowpass', 600, 80, 0.8, 0.35, 0.1, 1); toneUp(o, out, t, 'sine', 300, 90, 0.6, 0.08); },
  tokiomi: function (o, out, t) { noise(o, out, t, 'bandpass', 200, 1800, 0.5, 0.45, 0.03, 0.9, true); SND.boom(o, out, t + 0.45); },
  caren: function (o, out, t) { noise(o, out, t, 'bandpass', 800, 3000, 0.35, 0.7, 0.02, 1.1); ringS(o, out, t + 0.05, [1500, 2250], 0.4, 0.1); },
  ryuunosuke: function (o, out, t) { noise(o, out, t, 'bandpass', 2000, 300, 0.5, 0.25, 0.05, 1.2); }
};
var MSIG = {
  rin: function (o, out, t) { for (var i = 0; i < 3; i++) ringS(o, out, t + i * 0.04, [2400 + i * 300, 3600], 0.25, 0.08); SND.boom(o, out, t + 0.12); },
  kiritsugu: function (o, out, t) { bass(o, out, t, 60, 22, 1.2, 0.9, 1.2); noise(o, out, t, 'bandpass', 1500, 4200, 0.12, 0.7, 0.001, 1); tone(o, out, t, 'square', 140, 40, 0.15, 0.25, 0.001); ringS(o, out, t + 0.6, [4400, 6000], 0.2, 0.05); },
  shirou: function (o, out, t) { toneUp(o, out, t, 'sine', 400, 2800, 0.25, 0.1); SND.boomBig(o, out, t + 0.35); },
  kayneth: function (o, out, t) { noise(o, out, t, 'highpass', 2000, 7000, 0.3, 0.5, 0.005, 0.8); for (var i = 0; i < 8; i++) tone(o, out, t + i * 0.02, 'sine', 1400 + i * 200, 500, 0.3, 0.06, 0.003); },
  kirei: function (o, out, t) { bass(o, out, t, 70, 28, 0.6, 0.95, 1.25); noise(o, out, t, 'lowpass', 2200, 300, 0.1, 0.7, 0.001); },
  waver: function (o, out, t) { toneUp(o, out, t, 'sine', 220, 880, 0.5, 0.12); SB.chime(o, out, t + 0.4, 440); },
  irisviel: function (o, out, t) { for (var i = 0; i < 5; i++) noise(o, out, t + i * 0.02, 'highpass', 5000, 9000, 0.3, 0.12, 0.003, 4); SB.chime(o, out, t, 1320); },
  kariya: function (o, out, t) { SB.dark(o, out, t, 1.1); crackle(o, out, t + 0.2, 1.2, 40, 0.18, 300, 1200, false); },
  illya: function (o, out, t) { for (var i = 0; i < 8; i++) toneUp(o, out, t + i * 0.035, 'triangle', 700 + i * 60, 2000, 0.1, 0.16); noise(o, out, t, 'highpass', 3000, 7000, 0.3, 0.25, 0.01, 1); },
  sakura: function (o, out, t) { SB.dark(o, out, t, 0.7); toneUp(o, out, t, 'sine', 40, 120, 1.2, 0.2); },
  tokiomi: function (o, out, t) { noise(o, out, t, 'bandpass', 200, 2000, 0.6, 0.4, 0.05, 1, true); SND.boomBig(o, out, t + 0.55); },
  kuzuki: function (o, out, t) { bass(o, out, t, 86, 40, 0.2, 0.7, 1.1); bass(o, out, t + 0.18, 70, 28, 0.5, 0.85, 1.2); noise(o, out, t + 0.18, 'lowpass', 1800, 200, 0.14, 0.6, 0.002); },
  caren: function (o, out, t) { pad(o, out, t, 0.9, [262, 330, 392, 523], 0.14, 0.2, 1.4, 'triangle', 2400, 1400); SB.chime(o, out, t + 0.3, 784); },
  ryuunosuke: function (o, out, t) { noise(o, out, t, 'highpass', 3000, 8000, 0.08, 0.4, 0.002, 1); noise(o, out, t + 0.12, 'highpass', 3000, 8000, 0.08, 0.4, 0.002, 1); bass(o, out, t + 0.12, 64, 28, 0.6, 0.6, 1.1); }
};
Object.keys(MSK).forEach(function (id) { SND['skill:' + id] = function (o, out, t) { MSK[id](o, out, t); }; });
Object.keys(MSIG).forEach(function (id) { SND['sig:' + id] = function (o, out, t) { MSIG[id](o, out, t); }; });
// reworked skills
SND.gust = function (o, out, t, P) { var k = (+P.a || 1); noise(o, out, t, 'bandpass', 700 + k * 260, 2800, 0.22, 0.7, 0.01, 0.9); noise(o, out, t, 'lowpass', 900, 250, 0.18, 0.45, 0.005, 0.8); if (k >= 5) bass(o, out, t, 80, 38, 0.35, 0.5, 1); };
SND.burnTick = function (o, out, t) { crackle(o, out, t, 0.3, 10, 0.3, 900, 3000, false); noise(o, out, t, 'bandpass', 600, 1400, 0.25, 0.3, 0.02, 1); };
SND.zapTick = function (o, out, t) { noise(o, out, t, 'highpass', 3000, 6000, 0.06, 0.3, 0.001, 1); tone(o, out, t, 'square', 1800, 300, 0.07, 0.06, 0.001); };
SND['skill:medea'] = function (o, out, t) { toneUp(o, out, t, 'sine', 400, 2200, 0.12, 0.14); tone(o, out, t + 0.12, 'sawtooth', 880, 660, 0.4, 0.1, 0.005); noise(o, out, t + 0.12, 'bandpass', 4000, 1800, 0.35, 0.25, 0.005, 2); bass(o, out, t + 0.12, 84, 40, 0.3, 0.4, 0.9); };
// hooks: a finisher's strike, a master's signature, the ground ticks
var sbFx0 = FX.fx;
FX.fx = function (name, x, y, f) {
  var r = sbFx0.apply(this, arguments);
  if (name === 'strfire' && f && f.act && f.act.str === 'f' && SND['fin:' + f.def.id]) FX.snd('fin:' + f.def.id, f);
  else if (name === 'sigfire' && f && f.def && SND['sig:' + f.def.id]) FX.snd('sig:' + f.def.id, f);
  else if (name === 'zoneTick' && f && f.a) FX.snd(f.a.zshape === 'runefire' ? 'burnTick' : 'zapTick', { x: x, y: y, idx: -1 });
  return r;
};
