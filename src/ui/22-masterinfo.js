/* ---- master detail panels: stats and what every attack does, in the same format as the servants ---- */
var MASTER_INFO = {
  rin: { style: 'A ranged gem magus. She keeps her distance, curses with Gandr and patches her servant up between fights.', passive: ['Tohsaka Jewels', 'A deep, steady mana pool: she can afford both her own spells and her servant’s Noble Phantasm.'],
    light: 'A Gandr curse orb. Quick to cast, light damage.', heavy: 'Hold to charge, release: a jewel shot that hits hard at long range.',
    skill: 'Heals her servant for 40 if it is within 340 of her.', np: 'Throws a stored jewel that bursts in a wide blast (140) for heavy damage.' },
  kiritsugu: { style: 'The Magus Killer. Fast and fragile: a combat knife up close, the Calico at range, and Time Alter to outpace anyone. He hunts enemy masters while his servant holds the line.', passive: ['Mage Killer', 'His Origin Bullet shatters Kayneth’s mercury shield for double damage, and every master it hits loses their magecraft, except an Outsider, who has none to lose.'],
    light: 'A combat knife: a quick chain of cuts up close.', heavy: 'Holds the trigger: a long Calico burst of about twenty rounds that tracks the target. He can barely move while firing.',
    ammo: 'The Calico holds 50 rounds: about two long bursts. Empty, it takes 2.2 seconds to reload, and he tops it up by himself after a few quiet seconds. Time Alter and the Contender work while he reloads.',
    skill: 'Time Alter: Double Accel. For 3.5 seconds he moves almost twice as fast and his attacks come about a third quicker: escape, or close in and cut.', np: 'The Contender’s Origin Bullet. Hits a master for heavy damage and burns their circuits: no skill or signature spell for 10 seconds (an Outsider shrugs off the burn).' },
  shirou: { style: 'A fledgling who fights up close with reinforced swords and grows as he fights. Weak at first, frightening by the end.', passive: ['Trace', 'His Trace gauge grows all war, faster while he fights. At 30: Trace On, swapping his blade for Kanshou and Bakuya and his heavy for Overedge. At 60: Rho Aias, a four-petal shield against projectiles while he guards. At 100: Unlimited Blade Works, once per war, and not before Night 2. In Arena the gauge fills only in a fight (40, 70, 100).'],
    light: 'A reinforced blade: a quick three-hit chain. After Trace On, the faster twin blades Kanshou and Bakuya.', heavy: 'Hold to charge, release: a guard-breaking cleave. After Trace On, Overedge: a wide, lunging slash.',
    skill: 'Reinforcement. Takes 40% less damage for 5 seconds.', np: 'Broken Phantasm: a traced arrow that explodes (120). With a full Trace, Unlimited Blade Works instead: a reality marble with homing swords for 11 seconds.' },
  kayneth: { style: 'A Clock Tower lord who trusts his living mercury to protect him. Strong up close, slow on his feet.', passive: ['Volumen Hydrargyrum', 'His shield absorbs whole hits; only an Origin Bullet breaks it outright.'],
    light: 'Three mercury needles in a narrow fan.', heavy: 'Hold to charge, release: a mercury blade at range.',
    skill: 'Volumen Hydrargyrum. A mercury shield absorbs the next 3 hits within 8 seconds.', np: 'Mercury Scythe: the mercury whips around him (160) and staggers everyone close.' },
  kirei: { style: 'An Executor and a martial artist. He walks into close range and stays there.', passive: ['Executor', 'The toughest master: more health and a strong guard. His bajiquan can stagger a servant.'],
    light: 'Slashes with Black Keys held between his fingers: a fast three-hit chain.', heavy: 'Hold to charge, release: hurls three Black Keys in a tight line that hits hard at range.',
    skill: 'Healing Sacrament. Heals himself for 30.', np: 'Bajiquan: a lunging strike that staggers whatever it hits, servants included.' },
  waver: { style: 'A student with little power of his own, but a sharp tactician. He wins by making his servant better.', passive: ['Strategist', 'Weak alone. Everything he has goes into his servant.'],
    light: 'A small Gandr curse.', heavy: 'Hold to charge, release: a stronger Gandr.',
    skill: 'Strategist. His servant deals 15% more damage and moves 10% faster for 8 seconds.', np: 'Mana Transfer: refills his servant’s stamina and adds 25 Noble Phantasm charge.' },
  irisviel: { style: 'An Einzbern homunculus who heals and binds from behind her servant.', passive: ['Alchemy', 'The strongest heal of any master.'],
    light: 'A silver wire bird.', heavy: 'Hold to charge, release: a wire spear at range.',
    skill: 'Alchemic Healing. Heals her servant for 45 within 360.', np: 'Wire Bind: a wire snare that roots its target in place for 1.8 seconds.' },
  kariya: { style: 'A Matou who burns his own body to power his servant.', passive: ['Crest Worms', 'When his mana runs short he pays the rest with his own health, so his servant never goes without, at a cost.'],
    light: 'Spits crest worms at an enemy.', heavy: 'Hold to charge, release: a swarm of three worms.',
    skill: 'Feed the Servant. Costs him 15 health for 30 Noble Phantasm charge on his servant.', np: 'Worm Pit: three patches of worms erupt under the enemy after a short delay.' },
  illya: { style: 'The Einzbern masterpiece. Her familiars hunt on their own and her mana is nearly endless.', passive: ['Grail Vessel', 'Her servant’s Noble Phantasm charges 30% faster, and her mana pool is the deepest in the war.'],
    light: 'A Storch Ritter bird that homes in on its target.', heavy: 'Hold to charge, release: three homing birds.',
    skill: 'Einzbern Alchemy. Heals her servant for 35 within 380.', np: 'Storch Ritter Swarm: six homing birds at once.' },
  ryuunosuke: { style: 'A cheerful killer with no magecraft. Everything he spends he takes from someone else.', passive: ['Harm', 'No mana regeneration. Each point of damage he or his servant deals earns 0.3 mana; a kill earns 22; a civilian pays well only twice a day. Bounded fields cannot feel him.'],
    light: 'Knife: quick, close cuts.', heavy: 'Hold to charge, release: a long lunging stab that leaves a bleed.',
    skill: 'Fade into the Crowd. By day among civilians (and in the Arena) shots and spells from range pass him by for 5 s. Useless at night.', np: 'Masterpiece: a grab from behind. A master under 40% health is finished on the spot; from the front, or on a servant, it is only a shallow cut.' },
  caren: { style: 'A sister of the Church with no magic circuits: everything she has is the Shroud, her wounds and her faith. Origin Rounds find nothing to burn.', passive: ['Stigmata', 'Within 700 she feels concealed Assassins, Berserkers and rampaging servants through walls, and her side sees them too. While something is felt she slowly bleeds, never below 40% health.'],
    light: 'Shroud lash: the ribbon snaps out in a narrow line, reaching 125.', heavy: 'Hold to charge, release: Shroud whirl, the ribbon sweeps a full circle around her.',
    skill: 'Shroud of Magdalene. The red shroud flies out and binds whoever it touches: 1.6 s for a man, 0.8 s for a woman.', np: 'Sacrament: heals her by 34 and her servant by 40 if it is within 380.' },
  tokiomi: { style: 'Head of the Tohsaka and a mage of fire. Every flame he casts leaves a burn that keeps eating at its target.', passive: ['Elegance', 'While above 70% health, all his mana costs are a quarter lower: his servant\u2019s Noble Phantasm included.'],
    light: 'A flame bolt from his ruby cane that sets the target burning.', heavy: 'Hold to charge, release: a slow fireball that bursts and burns everyone near it.',
    skill: 'Flame Ward. A ring of fire bursts out around him: burns and staggers everyone within 135.', np: 'Crimson Pillar: a circle of runes under the target, then a column of fire. Heavy burn.' },
  kuzuki: { style: 'A teacher trained as an assassin. He walks into a servant\u2019s fight with his bare hands, and his strikes curl around a guard.', passive: ['Snake Fist', 'Deals full damage to servants like Shirou, and 35% of every blocked blow still gets through. An Outsider with no magecraft: bounded fields cannot feel him, though they still slow him.'],
    light: 'A four-strike chain of very fast jabs.', heavy: 'Hold to charge, release: a lunging elbow that breaks guards.',
    skill: 'Reinforcement. For 5 seconds his fists are hardened with magecraft and hit harder.', np: 'Coiled Strike: a close grip that cannot be blocked or parried.' },
  bazett: { style: 'An Enforcer of the Mages\u2019 Association and a boxer in rune-carved gloves. She walks into a servant\u2019s fight and answers the blow aimed at her.', passive: ['Enforcer', 'Deals full damage to servants like Shirou and Kuzuki, and guards better than any other master (62%). Of the old Fraga line of rune-casters: a Mage family.'],
    light: 'A four-punch chain of rune jabs.', heavy: 'Hold to charge, release: a reinforced hook that breaks guards.',
    skill: 'Ansuz: a short burst of rune fire in front of her that burns and staggers.', np: 'Fragarach: for one second the first damaging attack aimed at her, Noble Phantasms and shots included, is cancelled; she dashes up to 450 toward the attacker and strikes them first. A servant\u2019s Noble Phantasm answered also leaves its caster reeling with an empty bar.' },
  ayaka: { style: 'A reluctant master with a strangely deep well of mana. She keeps her distance and throws black feathers, and when someone closes on her the girl in the red hood answers.', passive: ['Red Hood', 'Once a night (and once a day) the first enemy to close on her, or to swing at her up close, calls up the girl in the red hood: every enemy near her is thrown back reeling in terror, and she runs faster for a moment to fall back. The vision shakes her too: for a moment she cannot attack. In the Arena it returns every 26 seconds.'],
    light: 'A single black feather, quick to throw.', heavy: 'Hold to charge, release: three feathers in a spread.',
    skill: 'Black Feathers: a fan of five feather darts; each pins whoever it strikes for a moment.', np: 'I\u2019ll Choose to Fight: her next four attacks hit 60% harder and stagger, and her servant\u2019s next three blows cannot be blocked and hit 20% harder. 14 seconds to use them.' },
  sakura: { style: 'The Matou heir. Her shadow drinks what it touches and binds servants in place.', passive: ['Imaginary Numbers', 'Half of the damage she deals heals her.'],
    light: 'A lash of shadow.', heavy: 'Hold to charge, release: two shadow tendrils rise under the enemy.',
    skill: 'Imaginary Drain. Damages everyone within 260 and heals her for each one hit.', np: 'Shadow of the Grail: a wide pool of shadow erupts under the enemy and roots whoever it catches.' }
};
function masterDetailHTML(m) {
  var I = MASTER_INFO[m.id] || {}, A = m.A, c = m.col, pool = MANA_POOL[m.id] || [80, 1.6];
  var h = '<div class="det"><div class="stats5" style="--c:' + c + '">' + [['Health', m.hp / 125 * 4.5], ['Mana', pool[0] / 160 * 5], ['Regen', pool[1] / 3.2 * 5], ['Speed', m.spd / 230 * 5], ['Guard', m.guard * 7]].map(function (r) { return '<div class="pp"><span>' + r[0] + '</span>' + pips(Math.min(5, r[1])) + '</div>'; }).join('') + '</div>';
  h += '<div class="dgrid"><div class="dbox" style="--bc:var(--unb)"><h4>' + esc(m.type) + '<span>' + m.hp + ' health &middot; ' + pool[0] + ' mana, +' + pool[1] + '/s</span></h4><p>' + esc(I.style || m.brief) + '</p></div>' +
    '<div class="dbox" style="--bc:var(--ok)"><h4>Passive: ' + esc((I.passive || ['', ''])[0]) + '</h4><p>' + esc((I.passive || ['', ''])[1]) + '</p></div></div>';
  h += '<div class="dbox" style="--bc:' + c + '"><h4>Attacks</h4><ul><li><b>Light, ' + esc(A.light.name) + '</b>: ' + esc(I.light || '') + '</li><li><b>Heavy, ' + esc(A.heavy.name) + '</b>: ' + esc(I.heavy || '') + '</li>' + (I.ammo ? '<li><b>Magazine</b>: ' + esc(I.ammo) + '</li>' : '') + '</ul></div>';
  h += '<div class="dgrid"><div class="dbox" style="--bc:var(--unb)"><h4>Skill: ' + esc(A.skill.name) + '<span>' + A.skill.cd + 's cooldown &middot; ' + MANA.skillCost + ' mana</span></h4><p>' + esc(I.skill || '') + '</p></div>' +
    '<div class="dbox" style="--bc:var(--gold)"><h4>Signature: ' + esc(A.np.name) + '<span>' + A.np.cd + 's cooldown &middot; ' + MANA.sigCost + ' mana</span></h4><p>' + esc(I.np || '') + '</p></div></div>';
  h += '<p class="note" style="margin:0">In the war, a master’s mana also pays for their servant’s Noble Phantasm. Masters deal half damage to servants' + (m.fightsServants ? ', except Shirou: he deals full damage and fights beside his servant.' : '.') + '</p></div>';
  return h;
}
function entityRosterHTML(kind, cur, attr, withRandom) {
  var ids = kind === 'm' ? MASTER_ORDER : ORDER, T = kind === 'm' ? MASTERS : SERV;
  return (withRandom ? '<button type="button" class="rt rnd" ' + attr + '="random" aria-pressed="' + (cur === 'random') + '"><b>Random</b><small>Any ' + (kind === 'm' ? 'master' : 'servant') + '</small></button>' : '') +
    ids.map(function (id) { var d = T[id]; return '<button type="button" class="rt" ' + attr + '="' + id + '" aria-pressed="' + (cur === id) + '" style="--c:' + d.col + '"><span class="th">' + thumb(id, 110) + '</span><b>' + esc(shortName(d.name)) + '</b><small>' + (kind === 'm' ? esc(d.type) : d.cls) + '</small></button>'; }).join('');
}
function entityDetailHTML(kind, id, role) {
  var d = kind === 'm' ? MASTERS[id] : SERV[id];
  if (!d) return '<p class="sub">A random ' + (kind === 'm' ? 'master' : 'servant') + ' will be drawn when the battle starts.</p>';
  return '<div class="dhead"><b>' + esc(d.name) + '</b><span>' + (kind === 'm' ? esc(d.type) : d.cls) + (role ? ' &middot; ' + role : '') + '</span></div><p class="sub" style="margin:0 0 8px">' + esc(d.brief) + '</p>' + (kind === 'm' ? masterDetailHTML(d) : detailHTML(d));
}
