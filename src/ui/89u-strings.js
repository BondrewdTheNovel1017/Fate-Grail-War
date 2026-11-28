/* ---- combat strings, shown (2.0 update 14): the move's name over the fighter when it fires, the first time you use one a short
   explanation, the Heavy button naming the string a heavy would become right now (85-loop), and every character's strings on
   their page in the menus. ---- */
var STR_SEEN = {};
function strSeq(d, k) { var N = d.combo; return k === 'o' ? 'Light, Heavy' : k === 'm' ? 'Light, Light, Heavy' : (N <= 2 ? 'Light, Light, Heavy' : 'Full chain (' + N + ' lights), Heavy'); }
var strFx0 = FX.fx;
FX.fx = function (name, x, y, f) {
  if (name === 'string' && f && f.act && f.act.strName) {
    if (!G || G.mode !== 'war' || !G.f[MEI] || visL(f)) FX.text(f, f.act.strName.toUpperCase());
    var me = G && G.f[MEI];
    if (me === f && !STR_SEEN[f.def.id + f.act.str]) { STR_SEEN[f.def.id + f.act.str] = 1; var sp = STRINGS[f.def.id][f.act.str]; FX.banner(sp[0], strSeq(f.def, f.act.str) + '. ' + ((sp[3] && sp[3].desc) || '')); }
    if (f.act.str === 'f') FX.shake(4);
    return;
  }
  return strFx0.apply(this, arguments);
};
var strFeat0 = featHTML;
featHTML = function (kind, id) {
  var h = strFeat0(kind, id), d = kind === 'm' ? MASTERS[id] : SERV[id], S = d && STRINGS[id];
  if (!S) return h;
  var rows = ['o', 'm', 'f'].filter(function (k) { return S[k]; }).map(function (k) { return '<div class="fstr"><small>' + esc(strSeq(d, k)) + '</small><b>' + esc(S[k][0]) + '</b><span>' + esc((S[k][3] && S[k][3].desc) || '') + '</span></div>'; }).join('');
  return h + '<div class="fstrs"><small class="fstr-h">Strings</small>' + rows + '</div>';
};
