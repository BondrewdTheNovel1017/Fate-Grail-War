/* ---- master type passives (2.0 update 9). Mage family: the field starts higher (59-day). Outsider: unfelt (59-day).
   Mage killer (Kiritsugu): bounded fields never slow or pin him and their bolts strike him at half strength, though they still feel him;
   in the war his blows on masters land 10% harder. Fledgling mage (Shirou, Waver, Kariya): Growth, each dawn survived raises the
   mana pool and its regeneration by a tenth, up to three tenths (Shirou keeps his Trace on top). ---- */
var MTYPE = { killer: { bolt: 0.5, vsMaster: 1.1 }, fledgling: { step: 0.1, max: 0.3 } };
function mageKiller(f) { return !!(f && f.def && f.def.type === 'Mage killer'); }
function fledgling(f) { return !!(f && f.def && f.def.type === 'Fledgling mage'); }
// called at each dawn: every living fledgling master grows
function fledglingDawn() {
  G.f.forEach(function (m) {
    if (!fledgling(m) || m.st === 'dead') return;
    if (m.manaMax === undefined) initMana(m);
    var g0 = m.growth || 0; if (g0 >= MTYPE.fledgling.max - 1e-6) return;
    var g = Math.min(MTYPE.fledgling.max, g0 + MTYPE.fledgling.step), p = MANA_POOL[m.def.id] || [80, 1.6];
    m.growth = g; m.manaMax = p[0] * (1 + g); m.manaRegen = p[1] * (1 + g); m.mana = Math.min(m.manaMax, m.mana + p[0] * MTYPE.fledgling.step);
    FX.text(m, 'GROWTH +' + Math.round(g * 100) + '%'); FX.event('growth', { team: m.team, f: m, g: g });
  });
}
