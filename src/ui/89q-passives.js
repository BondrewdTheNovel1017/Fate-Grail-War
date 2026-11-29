/* ---- master type passives (2.0 update 9): what each master type does, for the character pages, and the Growth notice ---- */
var MTYPE_TXT = {
  'Mage family': 'Their bounded field starts a level higher and can rise a level further, and they begin with a base upgrade to choose.',
  'Mage killer': 'Bounded fields never slow him and their bolts strike him at half strength, though they still feel him. In the Grail War his blows on masters land 10% harder.',
  'Fledgling mage': 'Growth: every dawn survived raises the mana pool and its recovery by 10%, up to 30%.',
  'Outsider': 'No magic to sense: bounded fields cannot feel them, though they still slow them. No field of their own unless their servant is a Caster.',
  'Church Executor': 'Trained by the Church to hunt what magecraft makes.',
  'Church': 'A servant of the Church, outside the mages\' order.',
  'Enforcer': 'A hunter for the Mages\u2019 Association: she stands in a servant\u2019s fight at full damage and guards better than any other master.'
};
var passEv0 = FX.event;
FX.event = function (kind, d) {
  if (kind === 'growth') { if (G && G.f[MEI] && d && d.team === G.f[MEI].team) note('Growth: ' + (d.f.def.name.split(' ')[0]) + '’s mana pool and recovery rise to +' + Math.round(d.g * 100) + '%.', '#9fd4ff'); return; }
  return passEv0.apply(this, arguments);
};
var passFeat0 = featHTML;
featHTML = function (kind, id) {
  var h = passFeat0(kind, id), d = kind === 'm' && MASTERS[id], t = d && MTYPE_TXT[d.type];
  if (!t) return h;
  return h.replace('</p>', '</p><p class="fpass"><b>' + esc(d.type) + '.</b> ' + esc(t) + '</p>');
};
