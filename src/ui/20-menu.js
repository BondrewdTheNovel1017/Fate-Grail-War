function pips(v, col) { var h = ''; for (var i = 1; i <= 5; i++) h += '<b class="' + (i <= Math.round(v) ? 'on' : '') + '"></b>'; return '<i>' + h + '</i>'; }
function INFO(d) {
  var np = d.A.np, sk = d.A.skill, m = d.dmg, R = Math.round;
  var T = {
    cid: {
      pname: "Campeador's Poise", pdesc: 'A successful parry or counter powers up his next light strike by 50%. His third light strike in a chain always hits 35% harder, so finishing the string pays.',
      style: 'A balanced swordsman with no weak spot. His three-hit chain ends in a strike 35% stronger than the first two, so he rewards finishing the string.',
      passives: ['Solid guard: blocks 75% of damage.'],
      skill: 'He braces for about half a second. Any blockable melee strike that hits him is cancelled: the attacker is staggered for nearly a second and takes about ' + R(12 * m) + ' damage. Arrows that hit him are destroyed. If nothing hits him, he stands exposed for another half second.',
      skillBeat: 'Do not swing blindly into it. Pause, let the half second run out, then punish. Unblockable attacks such as an NP go straight through.',
      np: 'A lane lights up in front of him and he locks his direction partway through the cast. Then he charges the length of it. Anything in the lane takes about ' + R(np.dmg * m) + ' damage and is knocked back. It cannot be blocked or parried. He cannot guard during the second of recovery that follows.',
      npBeat: 'Dodge sideways as the charge starts, then punish his recovery. Any hit that staggers him during the cast cancels it and drains his momentum.' },
    richard: {
      pname: 'Lionheart', pdesc: 'Every hit he lands gives back 4 stamina, and below half health he deals 12% more damage. His finisher\u2019s roar makes everyone near him flinch. And the retinue that never left him guards his back: once every ' + RICH.guardCd + ' seconds, arrows loosed from his shadow stop the first attack that comes from behind.',
      style: 'A bold, all-round knight who makes Excalibur of whatever is at hand. A three-hit chain with a roaring finisher, an Excalibur that changes with what he grabs, and a Noble Phantasm that calls his companions out of his shadow. Hard to ambush.',
      passives: ['Three-hit chain, the third strike 35% stronger.', 'Good guard: blocks ' + Math.round(d.guard * 100) + '%.', 'Medium-long sword reach (' + d.A.light.reach + ').', 'Shadow of the Retinue: the first attack from behind is stopped, once every ' + RICH.guardCd + ' seconds.'],
      skill: 'Excalibur: after a ' + SERV.richard.skill.wind + ' second charge, gold light and a lion\u2019s roar. What it becomes depends on what is in reach. Beside a street lamp he wrenches up the post: a long, narrow lance of light about 1,000 units long, and the lamp is gone. Beside a tree he tears off a bough and swings it three times: three shorter beams one after another, each aimed again, that push you back. Otherwise his own sword: a beam ' + SERV.richard.skill.range + ' units long for about ' + R(SERV.richard.skill.dmg * m) + ' damage, guard-breaking, after which the blade shatters for about a second. Cooldown ' + SERV.richard.skill.cd + ' seconds.',
      skillBeat: 'Watch what he stands beside: a lamp post means a long lance, a tree a wide fan. After the sword version, rush him in the moment his blade is gone.',
      np: 'Rounds of Lionheart: after a ' + np.wind + ' second cast his retinue rises out of his shadow for ' + RICH.dur.war + ' seconds (' + RICH.dur.arena + ' in the Arena). Pierre Basile shoots crossbow bolts at his foe, a shieldbearer stops every blow at his back, and a standard-bearer keeps him from reeling. Then each of them raises a weapon that becomes Excalibur and they loose one after another, the King last: four beams of about ' + R(SERV.richard.rvolley.dmg * 1.25 * m) + ' damage each, which cannot be blocked.',
      npBeat: 'While they stand, do not try to get behind him and do not trade blows. Get out of the bolts\u2019 line, and when they raise their weapons, keep moving sideways: the beams come one after another.' },
    leonidas: {
      pname: 'Phalanx Discipline', pdesc: 'Guarding costs him 25% less stamina, on top of the best block in the roster (88%). He can stand behind the shield longer than anyone.',
      style: 'A wall with a spear. The longest melee reach in the roster and the best guard. He wins by making you spend your stamina on his shield. Two-hit chain, and he recovers a little slower than the rest.',
      passives: ['Long spear reach (135).', 'Heavier recovery: 10% longer.'],
      skill: 'A quick, short strike that breaks a guard outright and staggers for 0.8 seconds. It deals only about ' + R(7 * m) + ' damage; its job is to crack open a turtle.',
      skillBeat: 'Respect the 0.3 second wind-up: dodge it, or tap Block to parry. Do not sit behind a guard when he is close.',
      np: 'Deals no damage. After a 0.9 second cast a shield wall rings him for ' + np.dur + ' seconds. While it holds he takes 60% less damage and ordinary hits cannot stagger him. Arrows are stopped inside the ring, and enemies inside it move 40% slower. He moves 40% slower himself. It also blocks enemy Noble Phantasms completely: beams, blades and blasts break against the shields.',
      npBeat: 'Do not trade into the wall, and never fire your Noble Phantasm into it. Step outside the ring and wait; it only lasts ' + np.dur + ' seconds. Only Rule Breaker gets through.' },
    atalanta: {
      pname: "Huntress's Pace", pdesc: 'Her dodge charges refill 35% faster, so she gets her escape back sooner than anyone except Hassan.',
      style: 'A fast ranged skirmisher with low health. Light arrows reach 560 units and chip, but they do not interrupt an attack you are winding up, so you can advance behind a swing. Hold Heavy to charge a stronger arrow that breaks guards.',
      passives: ['Charged shot: up to 1 second of charge, 760 range, breaks guards.', 'Pillars and the Hot Gates stop her arrows.', 'Weak guard: blocks 50%.'],
      skill: 'She leaps 170 units backward over about a quarter of a second, then looses an arrow. It is her gap-maker and her opener. The first part of the leap makes her untouchable, so it doubles as a dodge. She cannot guard during it.',
      skillBeat: 'Do not swing into the first half of the leap, since she cannot be hit. Close the gap with a dodge or break line of sight behind a pillar, and expect the arrow right after.',
      np: 'Six circles are marked around you and land one after another, starting about 0.85 seconds later. Each deals about ' + R(np.dmg * m) + ' damage and breaks guards. The first circle lands exactly where you were standing when the cast finished.',
      npBeat: 'Move out of the circles as soon as they appear. They are fixed to the ground and do not follow you. Dodging through one also works.' },
    heracles: {
      pname: 'God Hand', pdesc: 'The first time a blow would kill him he survives, rising with 20% health and a second of invulnerability. After 40 seconds without fighting, the life comes back. An execution still kills outright. He also takes 40% less damage from arrows.',
      style: 'A slow, enormous brawler. Every attack he makes has hyper armor: light hits and arrows will not stop his swing, and he takes 10% less damage while swinging. Heavy blows and NPs still stagger him, but for less time. His recoveries are long, so he is open after every swing.',
      passives: ['Hyper armor on every attack.', 'Slow to turn and slow to recover: 10% longer.', 'Health pool 158 plus God Hand, and the slowest Servant to move.'],
      skill: 'After a 0.55 second armored wind-up he smashes the ground in a circle of 150 units around him. About ' + R(12 * m) + ' damage, breaks guards, knocks you back and staggers.',
      skillBeat: 'Dodge out or step outside the circle. Never block it; it breaks guards.',
      np: 'He leaps toward you after a 1.3 second cast, then nine blows land 0.14 seconds apart in a circle of 160 units around him. About ' + R(np.dmg * np.pulses * m) + ' damage in total if every blow hits. He is armored the entire time. Blockable, but each block drains stamina until your guard breaks.',
      npBeat: 'Get outside the ring, since you have the leap to do it. A dodge covers the first couple of blows. A heavy hit during the cast cancels it.' },
    diarmuid: {
      pname: 'Gae Dearg', pdesc: 'The crimson spear gnaws through defenses: while you block his strikes, your guard absorbs 40% less than it normally would. Blocking him costs you.',
      style: 'A fast, precise spearman with a short chain and wounds that do not close. He wins by making you bleed and by breaking down your block. Three-hit chain; faster than most.',
      passives: ['Quick wind-ups on light strikes (0.24 seconds).', 'Medium guard: blocks 60%.', 'Reach 120, a little shorter than Leonidas.'],
      skill: 'A thrust with the yellow spear for about ' + R(8 * m) + ' damage and a short lunge. Wherever it lands it leaves a wound that bleeds for 6 seconds, about ' + R(24 * m) + ' damage in total. Bleeding cannot be blocked.',
      skillBeat: 'Parry or dodge the thrust itself. Once you are bleeding, finish the fight quickly or the damage adds up.',
      np: 'He lowers both spears and rushes down a lane. About ' + R(np.dmg * m) + ' damage on impact, cannot be blocked, and leaves a bleeding wound for 8 seconds (about ' + R(40 * m) + ' more).',
      npBeat: 'Dodge sideways as the rush starts, then punish his recovery. Hitting him during the cast cancels it.' },
    cu: {
      pname: 'Protection from Arrows, Battle Continuation', pdesc: 'He takes 40% less damage from arrows. Below 30% health he takes 15% less from everything, so finishing him takes a clean hit.',
      style: 'A tireless spear fighter with a rune skill that controls the ground. Even close to death he keeps coming. Three-hit chain with a long spear.',
      passives: ['Reach ' + d.A.light.reach + ' with a long, fast spear.', 'Medium guard: blocks 60%.'],
      skill: 'Three rune circles mark the ground under you and burst into flame about 0.7 seconds later. Each circle deals about ' + R(10 * m) + ' damage. Cooldown ' + sk.cd + ' seconds.',
      skillBeat: 'Walk out of the circles as soon as they appear; they do not move.',
      np: 'He leaps back and hurls Gáe Bulg up to ' + np.range + ' units. It explodes where it lands: about ' + R(SERV.cu.np.explode.dmg * m) + ' damage to everyone within ' + SERV.cu.np.explode.r + ' units, plus about ' + R(np.dmg * m) + ' more if the spear itself hits you. The blast cannot be blocked.',
      npBeat: 'Get well clear of where the spear will land: a dodge saves you from the spear, not always from the blast. A pillar stops the throw. Hit him during the cast to cancel it.' },
    gilgamesh: {
      pname: 'Golden Rule', pdesc: 'His momentum fills 25% faster, so his Noble Phantasm comes around sooner. He also takes 10% less damage from everything.',
      style: 'A king with no weapon in his hands. Golden gates open beside him and fire blades like an archer, then a huge Noble Phantasm ends the exchange. Keep moving, and close in when he is recovering.',
      passives: ['Light shots reach about 640 units and come from different gates each time.', 'Heavy: Triple Gate, a charged fan of three blades that breaks guards.', 'Weak guard: blocks 45%. He relies on distance.'],
      skill: 'Enkidu, the Chains of Heaven: after a quick 0.28 second cast, golden chains shoot from a gate up to ' + sk.range + ' units. Whoever they catch is bound in place for about a second (half again as long on a divine servant such as Heracles, Medusa, Cú Chulainn or Iskandar). They cannot be blocked, only dodged. Cooldown ' + sk.cd + ' seconds.',
      skillBeat: 'Dodge sideways the moment a gate opens close to you; blocking does nothing. Once bound, expect him to step back and open fire.',
      np: 'After a long ' + np.wind + ' second cast he unleashes a ring of destruction ' + np.r + ' units wide around himself. About ' + R(np.dmg * m) + ' damage, cannot be blocked. The ring is shown on the ground while he casts.',
      npBeat: 'You have almost two seconds. Run outside the ring, or dodge at the moment it fires. Hit him during the cast to cancel it.' },
    iskandar: {
      pname: 'King of Conquerors', pdesc: 'His stamina recovers 25% faster, so he can keep attacking and guarding long after others tire. He is the sturdiest servant in the roster.',
      style: 'The biggest health pool and a heavy swing. He walks you down with a strong guard and a rush that breaks it. Two-hit chain, slow recovery.',
      passives: ['Health pool 230, the largest of anyone.', 'Strong guard: blocks 70%.', 'Heavier recovery: 5% longer.'],
      skill: 'Gordius Wheel: his chariot rushes forward ' + sk.dist + ' units after a short wind-up. About ' + R(16 * m) + ' damage, breaks guards, and he is armored during the rush so light hits will not stop him.',
      skillBeat: 'Dodge sideways. Never try to block it; it breaks guards.',
      np: 'He calls his reality marble: the arena becomes a sunlit desert for the rest of the match, with no pillars to hide behind, and his army charges with him down a very wide lane, ' + np.dist + ' units long. About ' + R(np.dmg * m) + ' damage and cannot be blocked. Inside his desert his next charge needs only about half the cast. Enuma Elish breaks the desert, and Unlimited Blade Works replaces it.',
      npBeat: 'Dodge early, and sideways. You need to clear the whole width of the lane, which is a long way.' },
    gilles: {
      pname: 'Mental Pollution', pdesc: 'Staggers last 25% shorter on him: he recovers from hits faster than other servants.',
      style: 'A summoner of horrors who fights from range. He casts a three-spell chain, then covers the ground in circles. He wants you to dodge into them.',
      passives: ['Moderate health (' + d.hp + ') and a weak guard (' + Math.round(d.guard * 100) + '%).', 'Spells reach about 540 units; the third spell is slow and large.'],
      skill: 'Three horrors rise from the ground under you after about 0.75 seconds, each dealing about ' + R(11 * m) + ' damage and staggering. Cooldown ' + sk.cd + ' seconds.',
      skillBeat: 'Read the three circles and step out. Close the distance after: he is fragile.',
      np: 'His tome rises and opens, and eight horrors burst from the ground across a wide area around you after a 1 second delay. About ' + R(np.dmg * m) + ' damage each, and each breaks guards.',
      npBeat: 'Watch the circles and keep moving; do not block. Hit him during the 1.4 second cast to cancel it.' },
    lancelot: {
      pname: 'Eternal Arms Mastership', pdesc: 'His momentum fills 30% faster. Any weapon he seizes is used with perfect skill. His guard is the weakest in the roster: he is hard to stop and easy to hurt.',
      style: 'A black knight who starts every fight with bare fists: a fast four-hit chain with very short reach. Use Seize Arms and he gains a weapon with real reach and power for nine seconds. He builds his Noble Phantasm quickly.',
      passives: ['Fists: four quick hits with 0.2 second wind-ups, but only 80 units of reach.', 'Seize Arms picks a random weapon: longsword, spear (longest reach) or warhammer (heaviest hits).', 'Weakest guard in the roster: blocks ' + Math.round(d.guard * 100) + '%.'],
      skill: 'Seize Arms: a 0.35 second grab. For ' + sk.dur + ' seconds a random weapon replaces his fists for both light and heavy attacks. The weapon name shows on his Light button. It does no damage by itself. Cooldown ' + sk.cd + ' seconds.',
      skillBeat: 'Punish the grab: it is a 0.35 second wind-up with nothing to hit you. Then keep away from the weapon\'s new reach, or stay close if he picked the spear.',
      np: 'Knight of Owner: Minigun. After a 1.1 second spin-up he sprays about 25 bullets in 1.4 seconds, turning slowly toward you. Each deals about ' + R(np.dmg * m) + ' damage, so about ' + R(np.dmg * m * 25) + ' if every one lands. Bullets do not stagger, but they can be blocked and stopped by pillars.',
      npBeat: 'Hit him during the spin-up to cancel it. Once it fires, break line of sight behind a pillar, or keep circling; he turns slowly. Blocking works but drains stamina.' },
    emiya: {
      pname: "Mind's Eye (True)", pdesc: 'Blocking costs him 25% less stamina, and every hit he blocks builds extra momentum. He reads a fight and wins by outlasting it.',
      style: 'A patient swordsman with the twin falchions Kanshou and Bakuya, black and white. A four-hit chain and a strong guard up close; an exploding arrow from range; and a world of swords to finish.',
      passives: ['Four-hit chain with 0.22 second wind-ups, reach ' + d.A.light.reach + '.', 'Strong guard: blocks ' + Math.round(d.guard * 100) + '%.', 'Rho Aias: when he guards against a projectile from the front, seven petals take the whole shot, even a Noble Phantasm. Arrows break one petal, charged shots two, a Noble Phantasm four or five. Petals grow back about every 7 seconds while he is not guarding. Rule Breaker dissolves them all.'],
      skill: 'Caladbolg II: he draws a black bow, charges for ' + SERV.emiya.skill.wind + ' seconds and fires a twisted sword-arrow ' + SERV.emiya.skill.range + ' units. It explodes on impact for about ' + R(SERV.emiya.skill.explode.dmg * m) + ' damage within ' + SERV.emiya.skill.explode.r + ' units, breaking guards. Cooldown ' + SERV.emiya.skill.cd + ' seconds.',
      skillBeat: 'The charge is long and easy to see: step out of the line, or close in and hit him while he holds the bow.',
      np: 'Unlimited Blade Works: his reality marble replaces the arena with a burning field of swords for the rest of the match. Swords rain on every enemy, then for ' + SERV.emiya.np.dur + ' seconds blades float around him and fire at the nearest enemy, about ' + R(SERV.emiya.np.sword.dmg * m) + ' damage each.',
      npBeat: 'Hit him during the long chant to cancel it. Once the blades are out, keep moving sideways or block; they stop after ' + SERV.emiya.np.dur + ' seconds. Enuma Elish breaks the marble.' },
    medusa: {
      pname: 'Mystic Eyes of Petrification', pdesc: 'Anyone within 270 units who is in front of her moves 18% slower. Running straight at her costs you speed; flanking her does not.',
      style: 'A fast gorgon with a four-hit chain and a spiked rondel on a chain. Her swings reach in a wide loop, her gaze slows you in her sight, and her chain hooks you in when you try to keep distance.',
      passives: ['Four-hit chain with 0.22 second wind-ups and a chain-whip reach of ' + d.A.light.reach + ' units.', 'Fast movement, with a weak guard (' + Math.round(d.guard * 100) + '%).'],
      skill: 'Chain Hook: she throws the rondel on its chain up to ' + sk.range + ' units. If it hits (about ' + R(sk.dmg * m) + ' damage) the chain drags her to you and staggers you, and her next light strike deals 50% more. If it misses she is open for over half a second. Cooldown ' + sk.cd + ' seconds.',
      skillBeat: 'Sidestep or dodge the dagger, or block it: a block cancels the pull. A pillar between you stops it.',
      np: 'She mounts Pegasus, rises and dives down a lane ' + np.dist + ' units long. About ' + R(np.dmg * m) + ' damage, cannot be blocked, and she is untouchable for the first moment of the dive.',
      npBeat: 'Dodge sideways as the dive starts, since her moment of invulnerability means you cannot hit her then. Punish the long recovery.' },
    medea: {
      pname: "Hecate's Craft", pdesc: 'Her skill cooldown recovers 35% faster, so she casts more often than anyone. Her health and guard are low: she lives on distance.',
      style: 'A ranged caster with low health. A three-spell chain (a quick bolt, a fan of sparks, then a heavy orb), a guard-breaking lance, and a skill that fires three at once. Keep range and she wins; close in and she is fragile.',
      passives: ['Light spells reach about 580 units; the charged lance reaches 720 and breaks guards.', 'Weak guard: blocks 40%.'],
      skill: 'High-Speed Divine Words: three spells fired almost together in a narrow fan, each about ' + R(6 * m) + ' damage. Cooldown ' + sk.cd + ' seconds.',
      skillBeat: 'Sidestep, or dodge into her. She cannot guard well when you reach her.',
      np: 'Rule Breaker: a hurled dagger. About ' + R(np.dmg * m) + ' damage, cannot be blocked. If it lands it strips every enchantment on you (shield wall, hidden blades, bleeding) and drains your momentum to zero.',
      npBeat: 'Dodge it or hide behind a pillar. It is fast, so dodge as she throws. Hit her during the cast to cancel it.' },
    kojirou: {
      pname: "Mind's Eye", pdesc: 'His parry window is 60% longer than anyone else (0.27 seconds instead of 0.17). He parries on instinct, so poking at him with single light attacks is risky.',
      style: 'The longest reach in the roster, a thin and fast blade. He fights from the outer edge of your range and punishes anything predictable. Three-hit chain.',
      passives: ['Reach 150, the longest of any melee fighter.', 'Medium guard: blocks 55%.'],
      skill: 'Iaido Draw: a lightning-fast draw with a very narrow arc and a reach of ' + sk.reach + ' units. About ' + R(15 * m) + ' damage and a short stagger. Cooldown ' + sk.cd + ' seconds.',
      skillBeat: 'It is narrow: sidestep it, or dodge in. It is hard to see coming at 0.16 seconds, so stay outside his reach.',
      np: 'Three cuts from three directions at once in a small circle around him. About ' + R(np.dmg * np.pulses * m) + ' damage if all three land. Cannot be blocked or parried.',
      npBeat: 'Stay more than 150 units from him, or dodge as the first cut lands. A dodge covers the whole flurry.' },
    caerwyn: {
      pname: 'Wind-Wreathed Blade', pdesc: 'Her sword is always hidden in wind, so every melee strike reaches 10% farther than the warning shows. Her momentum also fills 20% faster.',
      style: 'A sovereign swordswoman built around hidden reach and one huge payoff. Three-hit chain with a stronger finisher, a firm guard, and a Noble Phantasm you can read from across the arena.',
      passives: ['Finisher: the third light strike deals +35%.', 'Solid guard: blocks 78% of damage.', 'The beam is a projectile, so a pillar between you and her stops it.'],
      skill: 'A 0.25 second self-cast. She releases the wind: for ' + sk.dur + ' seconds her blade is unveiled in a blaze of light, every strike hits 20% harder, and her melee reaches 25% farther than the warning shows (up from 10%). It deals no damage by itself.',
      skillBeat: 'Treat every red warning as too short while her blade glows: stand back a little more, or dodge in rather than away. It only lasts ' + sk.dur + ' seconds and has a 10 second cooldown.',
      np: 'After a ' + np.wind + ' second cast she fires a beam of light 1,100 units long. It stops on the first one it strikes for about ' + R(np.dmg * m) + ' damage, cannot be blocked, and is wider than an arrow. ' + SERV.caerwyn.A.np.pillar.delay + ' seconds later a pillar of light rises where it struck (or where it hit a wall): about ' + R(SERV.caerwyn.A.np.pillar.dmg * m) + ' more to everyone within ' + SERV.caerwyn.A.np.pillar.r + '. She is open for 1.2 seconds afterward.',
      npBeat: 'Dodge in the instant it fires, not before; if someone beside you is struck, step out of the gold circle before the pillar rises. A pillar between you and her stops it. Hit her during the cast to cancel it and drain her momentum.' },
    hassan: {
      pname: "Assassin's Edge", pdesc: 'Melee strikes against an enemy who is facing away deal 20% more damage. Shadow Step puts him behind you, so the two work together. His dodge charges also refill 20% faster.',
      style: 'The fastest Servant, with the longest chain: five quick light hits, the last 35% stronger. Low health and a weak guard. He wants to stay on you, so make him pay for it.',
      passives: ['Five-hit light chain with 0.2 second wind-ups.', 'Three dodge charges instead of two.', 'Fastest movement in the roster.', 'Weak guard: blocks 50%.'],
      skill: 'He vanishes for 0.2 seconds and reappears 62 units behind you, facing you. His next light strike within about two seconds deals 60% more.',
      skillBeat: 'The vanish is your cue: turn, then tap Block to parry the first strike, or dodge sideways.',
      np: 'The cursed arm shoots out up to ' + np.reach + ' units in a narrow line and grips your heart. It cannot be blocked or parried. It deals about ' + R(np.dmg * m) + ' damage, and kills outright if you are below 30% health. He can cast it from beyond sword reach.',
      npBeat: 'The arm flies straight where he aims as the wind-up ends: step sideways out of the line, or dodge as it lands. Keep your health above 30% if you can.' },
    jack: {
      pname: 'The Fog of London', pdesc: 'In the war, a passer-by\u2019s face by day or the face of a servant his side has seen by night: rivals walk past him until he strikes, and his first blow from a disguise lands 30% harder and breaks a guard. Up close, a blow, a level-3 field or Caren\u2019s stigmata unmask him.',
      style: 'A stalker with quick, single-knife strings and little health. He wants the first blow and the short fight; in his hell he becomes a demon and a long fight turns his way.',
      passives: ['Three-hit knife chain, quick wind-ups.', 'Weak guard: blocks ' + Math.round(d.guard * 100) + '%.', 'Short reach (' + d.A.light.reach + ').'],
      skill: 'A Thousand Faces: in the war he takes on a passer-by\u2019s or a seen servant\u2019s shape until he acts or is found out. In the Arena he borrows his foe\u2019s shape and light attack for a while.',
      skillBeat: 'Keep rivals you do not recognise at a distance, and watch for a known servant where it should not be.',
      np: 'From Hell: a black-and-red hell spreads from where he stands over the world (anyone can walk out). Inside it he is a demon: he deals more, takes less and reaches farther, and rivals are slowed a little. His bar fills toward Natural Born Killers, a grab that binds the target while seven demons pour light into them, then bursts (about ' + R(d.A.np && d.nbk ? d.nbk.dmg * m : 50) + ' damage, kills a master outright) and ends the hell.',
      npBeat: 'Walk out of the hell rather than fight in it, and dodge the grab when his bar is full.' }
  }[d.id];
  if (!T) T = { pname: d.name, pdesc: d.brief || '', style: d.brief || '', passives: [], skill: (sk && (sk.name + (sk.desc ? ': ' + sk.desc : ''))) || '', skillBeat: '', np: (np && (np.name + (np.desc ? ': ' + np.desc : ''))) || '', npBeat: '' }; // a servant without a written entry still shows
  return T;
}
var SPELLTXT = {
  'Abyssal Bolt': 'A fast sea-green bolt. Light damage, quick to cast.',
  'Twin Horrors': 'Two slower horrors in a wide split. Hard to dodge both at close range.',
  'Writhing Mass': 'A huge, slow mass that hits hard and staggers. Easy to see, easy to sidestep.',
  'Grasp of the Deep': 'Hold to charge, release: two tentacles burst under you after a half second. Breaks guards.',
  'Arcane Bolt': 'A very fast, narrow bolt. Light damage, low stamina cost.',
  'Fan of Sparks': 'Three small sparks in a narrow fan. Each is weak but they add up if you stand still.',
  "Hecate's Orb": 'A large, slow orb that hits hard. Easy to see coming.',
  "Hecate's Lance": 'Hold to charge, release: a fast, long-range lance that breaks guards.'
};
function detailHTML(d) {
  var t = INFO(d), sk = d.A.skill, np = d.A.np, c = d.col;
  var reach = d.ranged ? 5 : d.A.light.reach / 150 * 5;
  var h = '<div class="det"><div class="stats5" style="--c:' + c + '">' + [['Health', (SERV_DUEL[d.id] || d).hp / 215 * 4.4], ['Speed', d.spd / 290 * 5], ['Guard', d.guard * 5.2], [d.ranged ? 'Range' : 'Reach', reach], ['Chain', d.combo]].map(function (r) { return '<div class="pp"><span>' + r[0] + '</span>' + pips(r[1]) + '</div>'; }).join('') + '</div>';
  var cl = CLS[d.cls];
  h += '<div class="dgrid"><div class="dbox" style="--bc:var(--unb)"><h4>Class passive: ' + esc(cl.pname) + '<span>' + d.cls + '</span></h4><p>' + esc(cl.desc) + '</p></div><div class="dbox" style="--bc:var(--ok)"><h4>Servant passive: ' + esc(t.pname) + '</h4><p>' + esc(t.pdesc) + '</p></div></div>';
  if (d.A.lightSeq) h += '<div class="dbox" style="--bc:' + c + '"><h4>Spell chain<span>tap Light to cast in order</span></h4><ul>' + d.A.lightSeq.map(function (q, i) { return '<li><b>' + (i + 1) + '. ' + esc(q.name) + '</b>: ' + esc(SPELLTXT[q.name]) + '</li>'; }).join('') + '<li><b>Heavy, ' + esc(d.A.heavy.name) + '</b>: ' + esc(SPELLTXT[d.A.heavy.name]) + '</li></ul></div>';
  h += '<div class="dbox" style="--bc:' + c + '"><h4>Fighting style</h4><p>' + esc(t.style) + '</p><ul>' + t.passives.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>';
  h += '<div class="dgrid"><div class="dbox" style="--bc:var(--unb)"><h4>Skill: ' + esc(sk.name) + '<span>' + sk.cd + 's cooldown &middot; ' + sk.cost + ' stamina</span></h4><p>' + esc(t.skill) + '</p><p class="beat"><b>How to beat it</b> ' + esc(t.skillBeat) + '</p></div>';
  h += '<div class="dbox" style="--bc:var(--gold)"><h4>Noble Phantasm: ' + esc(np.name) + (np.sub ? ', ' + esc(np.sub) : '') + '<span>' + np.wind + 's cast &middot; needs full momentum</span></h4><p>' + esc(t.np) + '</p><p class="beat"><b>How to beat it</b> ' + esc(t.npBeat) + '</p></div></div></div>';
  return h;
}
function cardHTML(d, kind) {
  var sel = kind === 'P' ? CFG.me === d.id : CFG.foe === d.id;
  return '<div class="sc' + (sel ? ' on wide' : '') + '" style="--c:' + d.col + '"><button type="button" class="chead" data-k="' + kind + '" data-id="' + d.id + '" aria-pressed="' + sel + '"><span class="th">' + thumb(d.id, 132) + '</span><span class="cls">' + d.cls + '</span><b>' + esc(d.name) + '</b><small>' + esc(d.brief) + '</small></button>' + (sel ? detailHTML(d) : '') + '</div>';
}
function shortName(n) { return n.split(/ of |, /)[0]; }
function renderSetup() {
  $('#go').textContent = CFG.game === 'arena' ? 'Start the battle' : 'Begin the war';
  $('#playas').innerHTML = [['servant', 'Servant', 'Fight directly. Your master follows and supports you with magecraft.'], ['master', 'Master', 'Fight as the human. Give your servant orders and spend Command Seals.']].map(function (m) { return '<button type="button" class="mode" data-playas="' + m[0] + '" aria-pressed="' + (CFG.playAs === m[0]) + '"><b>' + m[1] + '</b><small>' + m[2] + '</small></button>'; }).join('');
  $('#roster').innerHTML = entityRosterHTML('s', CFG.servant, 'data-pick', false);
  $('#sdetail').innerHTML = entityDetailHTML('s', CFG.servant, 'your servant');
  $('#mdetail').innerHTML = entityDetailHTML('m', CFG.master, 'your master');
  $('#masters').innerHTML = entityRosterHTML('m', CFG.master, 'data-master', false);
  $('#rivals').innerHTML = [[7, 'Full war: 7 teams, every class'], [4, '4 teams'], [3, '3 teams']].map(function (n) { return '<button type="button" class="chip" data-teams="' + n[0] + '" aria-pressed="' + (CFG.teams === n[0]) + '">' + n[1] + '</button>'; }).join('');
  var DRAFTS = [['standard', 'Standard: one of each class'], ['random', 'True random'], ['fourth', 'Fourth War teams'], ['fifth', 'Fifth War teams']];
  $('#draftC').innerHTML = DRAFTS.map(function (d) { return '<button type="button" class="chip" data-draft="' + d[0] + '" aria-pressed="' + ((CFG.draft || 'standard') === d[0]) + '">' + d[1] + '</button>'; }).join('');
  var lore = CFG.draft === 'fourth' || CFG.draft === 'fifth'; $('#scopeO').hidden = !lore;
  $('#evC').innerHTML = [['random', 'Random: any event'], ['fourth', 'Fourth War events'], ['fifth', 'Fifth War events']].map(function (d) { return '<button type="button" class="chip" data-ev="' + d[0] + '" aria-pressed="' + ((CFG.events || 'random') === d[0]) + '">' + d[1] + '</button>'; }).join('');
  // the map: the preview build offers the new Fuyuki (its default) and the classic city (2.0 update 21, step 4)
  if ($('#mapO')) { $('#mapO').hidden = !MAPS.nf; $('#mapC').innerHTML = [['nf', 'New Fuyuki'], ['city', 'Classic Fuyuki']].map(function (d) { return '<button type="button" class="chip" data-map="' + d[0] + '" aria-pressed="' + ((CFG.map || 'nf') === d[0]) + '">' + d[1] + '</button>'; }).join(''); }
  $('#scopeC').innerHTML = [['others', 'Rivals only (keep my pick)'], ['all', 'Everyone, me included']].map(function (d) { return '<button type="button" class="chip" data-scope="' + d[0] + '" aria-pressed="' + ((CFG.draftScope || 'others') === d[0]) + '">' + d[1] + '</button>'; }).join('');
  document.querySelectorAll('#nightsC').forEach(function (el) { el.innerHTML = [[3, '3 nights (about 25 min)'], [5, '5 nights (about 40 min)']].map(function (n) { return '<button type="button" class="chip" data-nights="' + n[0] + '" aria-pressed="' + ((CFG.nights || 3) === n[0]) + '">' + n[1] + '</button>'; }).join(''); });
  $('#diff').innerHTML = Object.keys(DIFF).map(function (k) { return '<button type="button" class="chip" data-d="' + k + '" aria-pressed="' + (CFG.diff === k) + '">' + DIFF[k].name + ' &middot; ' + DIFF[k].desc + '</button>'; }).join('');
  $('#spd').innerHTML = [[1, 'Normal'], [0.8, 'Relaxed (80%)'], [0.65, 'Slow (65%)']].map(function (q) { return '<button type="button" class="chip" data-s="' + q[0] + '" aria-pressed="' + (CFG.speed === q[0]) + '">' + q[1] + '</button>'; }).join('');
  $('#summary').innerHTML = '<b>' + esc(shortName(SERV[CFG.servant].name)) + '</b> with <b>' + MASTERS[CFG.master].name + '</b> &middot; playing the ' + CFG.playAs + ' &middot; ' + CFG.teams + ' teams &middot; ' + ({ random: 'true random draft', fourth: 'Fourth War teams', fifth: 'Fifth War teams' }[CFG.draft] || 'standard draft') + (CFG.draft === 'fourth' || CFG.draft === 'fifth' ? (CFG.draftScope === 'all' ? ' for everyone' : ' for rivals') : '') + ({ fourth: ' &middot; Fourth War events', fifth: ' &middot; Fifth War events' }[CFG.events] || '') + ' &middot; starting at ' + (MASTER_HOME[CFG.master] ? MAPS.city.homes[MASTER_HOME[CFG.master]].name : 'a safehouse');
  setFeat($('#sfeat'), 's', CFG.servant); setFeat($('#mfeat'), 'm', CFG.master); $('#warCard').innerHTML = warCardHTML();
  if (CFG.game === 'arena') renderArena();
  applySteps();
}
document.addEventListener('click', function (e) {
  var t = e.target, el;
  if ((el = t.closest('[data-game]'))) { CFG.game = el.dataset.game; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-playas]'))) { CFG.playAs = el.dataset.playas; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-pick]'))) { CFG.servant = el.dataset.pick; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-master]'))) { CFG.master = el.dataset.master; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-nights]'))) { CFG.nights = +el.dataset.nights; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-teams]'))) { CFG.teams = +el.dataset.teams; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-ev]'))) { CFG.events = el.dataset.ev; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-map]'))) { CFG.map = el.dataset.map; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-draft]'))) { CFG.draft = el.dataset.draft; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-scope]'))) { CFG.draftScope = el.dataset.scope; saveCfg(); renderSetup(); return; }
  if ((el = t.closest('[data-stance]'))) { var my = G && G.f[MEI]; if (NET.mirror && my && my.def.isMaster) { NET.so = el.dataset.stance; my.partner.stance = NET.so; renderStances(); return; } if (my && my.partner && my.def.isMaster) { my.partner.stance = el.dataset.stance; my.partner.anchor = null; FX.text(my.partner, ({ protect: 'STAYING WITH YOU', charge: 'ACTING FREELY' })[el.dataset.stance]); renderStances(); } return; }
  var ch = t.closest('.chip');
  if (ch && ch.dataset.d) { CFG.diff = ch.dataset.d; saveCfg(); renderSetup(); }
  if (ch && ch.dataset.s) { CFG.speed = parseFloat(ch.dataset.s); saveCfg(); renderSetup(); }
});
// two orders (2.0 update 24): stay with your master, or act freely; holding, retreating and spirit form are the servant's own judgement
var STANCES = [['protect', 'Stay with me'], ['charge', 'Act freely']];
function renderStances() {
  var my = G && G.f[MEI], el = $('#stances');
  if (!my || !my.def.isMaster || !my.partner) { el.innerHTML = ''; return; }
  var cur = STANCES.find(function (q) { return q[0] === my.partner.stance; }); if ($('#ordL')) $('#ordL').textContent = cur ? cur[1] : '';
  el.innerHTML = STANCES.map(function (q, i) { return '<button type="button" class="chip" data-stance="' + q[0] + '" aria-pressed="' + (my.partner.stance === q[0]) + '">' + (i + 1) + ' ' + q[1] + '</button>'; }).join('');
}

