/* ---- team plans, seen from outside (2.0 update 23): a short line when an AI team starts a plan, and a low, careful walk
   while a servant sneaks toward a rival home (f.sneak from 71-plans) ---- */
(function () {
  var S = { plan_hunt: ['They were seen nearby. After them.', 'I have their trail.', 'This way. They will not be far.'],
    plan_invade: ['Their guard is away. We go in now.', 'The house is open to us tonight.', 'Quietly. Their servant is elsewhere.'],
    plan_watch: ['We wait by their door.', 'Sooner or later, they step outside.', 'Patience. Let them come to us.'],
    plan_defend: ['We hold here tonight.', 'Let them come to our ground.', 'I will keep the gate.'] };
  var M = { plan_hunt: ['Find them before they find us.', 'Go. I am right behind you.'],
    plan_invade: ['Their servant is gone. Now is our chance.', 'In, quickly, before it returns.', 'Their workshop. Tonight.'],
    plan_watch: ['Wait for the master. Alone, they are nothing.', 'We watch the door.', 'Not a sound. We wait.'],
    plan_defend: ['We stay. The workshop is our strength.', 'Let them break themselves on my wards.'] };
  var B = { plan_hunt: ['Grrrr...'], plan_invade: ['...rrrr.'], plan_watch: ['...'], plan_defend: ['Grrr.'] };
  Object.keys(S).forEach(function (k) { LINE_S[k] = S[k]; LINE_M[k] = M[k]; LINE_B[k] = B[k]; });
  LINES.kiritsugu = LINES.kiritsugu || {}; LINES.kiritsugu.plan_invade = ['Their servant is away. The master dies tonight.', 'In and out. No witnesses.'];
  LINES.kiritsugu.plan_watch = ['A magus always comes out to check his wards.'];
  LINES.kirei = LINES.kirei || {}; LINES.kirei.plan_watch = ['Let us see what they do when they think no one watches.'];
  LINES.kayneth = LINES.kayneth || {}; LINES.kayneth.plan_defend = ['My workshop has twenty-four bounded fields. Let them come.'];
  LINES.iskandar = LINES.iskandar || {}; LINES.iskandar.plan_hunt = ['Ha! Our rivals are out tonight. Let us greet them openly!'];
})();
var plansX0 = fighterXform;
fighterXform = function (f) {
  var X = plansX0(f); if (!f.sneak || f.st === 'dead' || f.spirit === 2) return X;
  // crouched: a little smaller, leaning into the walk
  X.sx *= 0.9; X.sy *= 0.9; X.ox += Math.cos(f.face) * 2; X.oy += Math.sin(f.face) * 2;
  return X;
};
