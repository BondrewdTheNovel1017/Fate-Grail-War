// The new Fuyuki, step 2: builds a district on the plan (buildTown), checks it (townCheck) and draws it close up.
// Usage: node tools/towndraw.js [district] [out.svg] [x0 y0 x1 y1 crop]
'use strict';
const fs = require('fs'), path = require('path');
const { engineSource } = require('./build.js');
const E = new Function(engineSource() + '\nreturn { PLAN: PLAN, planCheck: planCheck, buildTown: buildTown, townCheck: townCheck, PL_W: PL_W, plSmooth: plSmooth, TW: TW };')();
const did = process.argv[2] || 'oldtown', P = E.PLAN; E.planCheck(P);
const T = E.buildTown(P, did, 7), bad = E.townCheck(P, T);
console.log('town rules broken: ' + bad.length); bad.slice(0, 40).forEach((m) => console.log('  - ' + m));
console.log('lots ' + T.lots.length + ', buildings ' + T.bld.length + ', trees ' + T.trees.length + ', poles ' + T.poles.length + ', gardens ' + T.gardens.length);
const d = P.districts.find((q) => q.id === did), xs = d.poly.map((p) => p[0]), ys = d.poly.map((p) => p[1]);
let [X0, Y0, X1, Y1] = process.argv.length > 7 ? process.argv.slice(4, 8).map(Number) : [Math.min(...xs) - 150, Math.min(...ys) - 150, Math.max(...xs) + 150, Math.max(...ys) + 150];
const S = Math.min(1800 / (X1 - X0), 1200 / (Y1 - Y0)), W = Math.round((X1 - X0) * S), H = Math.round((Y1 - Y0) * S);
const f = (v, o) => ((v - o) * S).toFixed(1), fx = (v) => f(v, X0), fy = (v) => f(v, Y0), fs_ = (v) => (v * S).toFixed(1);
const pl = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + fx(p[0]) + ',' + fy(p[1])).join(' ');
const rc = (R, fill, stroke, sw, extra) => '<rect x="' + fx(R.x0) + '" y="' + fy(R.y0) + '" width="' + fs_(R.x1 - R.x0) + '" height="' + fs_(R.y1 - R.y0) + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + sw + '"' : '') + (extra || '') + '/>';
let o = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Inter,Arial,sans-serif">'];
o.push('<defs><pattern id="tile" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,3 L6,3" stroke="#00000030" stroke-width="1"/></pattern></defs>');
o.push('<rect width="' + W + '" height="' + H + '" fill="#0e1f30"/>');
o.push('<path d="' + pl(P.outline) + ' Z" fill="#4a5a3c"/>');
P.districts.forEach((q) => o.push('<path d="' + pl(q.poly) + ' Z" fill="' + (q.id === did ? '#5a6a48' : '#45523a') + '" stroke="#00000033"/>'));
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#2a5878" stroke-width="' + fs_(P.river.w) + '"/>');
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#9aa79a" stroke-width="' + fs_(P.river.w + 40) + '" opacity=".35"/>');
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#2a5878" stroke-width="' + fs_(P.river.w) + '"/>');
(P.open || []).forEach((g) => o.push('<circle cx="' + fx(g.x) + '" cy="' + fy(g.y) + '" r="' + fs_(g.r) + '" fill="' + (/Shrine/.test(g.name) ? '#c9b998' : '#6d8a52') + '"/>'));
// lots (yards), gardens
T.gardens.forEach((G) => { o.push(rc(G, '#6b5a3a')); const h = G.rows === 'h'; for (let k = 14; k < (h ? G.y1 - G.y0 : G.x1 - G.x0) - 8; k += 18) o.push(h ? '<path d="M' + fx(G.x0 + 8) + ',' + fy(G.y0 + k) + ' L' + fx(G.x1 - 8) + ',' + fy(G.y0 + k) + '" stroke="#7d9a4e" stroke-width="' + fs_(8) + '"/>' : '<path d="M' + fx(G.x0 + k) + ',' + fy(G.y0 + 8) + ' L' + fx(G.x0 + k) + ',' + fy(G.y1 - 8) + '" stroke="#7d9a4e" stroke-width="' + fs_(8) + '"/>'); });
T.lots.forEach((L) => o.push(rc(L, L.shop ? '#8a8478' : L.site ? '#7d8a5c' : '#6f8456')));
// roads: verge, asphalt, centre line on streets
const RC = { av: '#4a4c50', st: '#505256', ln: '#5c5a56', arcade: '#a89878', track: '#6a5a44', path: '#b9a98a', stair: '#cdbb92' };
P.roads.filter((r) => !r.hidden).forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#8d8a80" stroke-width="' + fs_(E.PL_W[r.c] + 2 * E.TW.verge) + '" stroke-linecap="round" stroke-linejoin="round"/>'));
P.roads.filter((r) => !r.hidden).forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="' + RC[r.c] + '" stroke-width="' + fs_(E.PL_W[r.c]) + '" stroke-linecap="' + (r.c === 'arcade' ? 'butt' : 'round') + '" stroke-linejoin="round"/>'));
P.roads.filter((r) => r.c === 'av' || r.c === 'st').forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#d8d0b0" stroke-width="1" stroke-dasharray="8 8" opacity=".7"/>'));
// paths
T.paths.forEach((p) => o.push(rc(p, p.stone ? '#d8cfb8' : '#b8ae98')));
// fences
const FC = { wall: ['#b8b0a0', 3], hedge: ['#3e6a34', 5], fence: ['#7a6a52', 2] };
T.fences.forEach((z) => o.push('<path d="M' + fx(z.x0) + ',' + fy(z.y0) + ' L' + fx(z.x1) + ',' + fy(z.y1) + '" stroke="' + FC[z.kind][0] + '" stroke-width="' + FC[z.kind][1] * S * 4 + '" stroke-linecap="square"/>'));
// buildings with roofs
const ROOF = { kawara: ['#3e4652', '#566070'], flat: ['#9a968c', '#b4b0a6'], dojo: ['#5a4a3a', '#6e5c48'], kura: ['#e2ddd2', '#c8c2b4'], shrine: ['#7a2a24', '#9a3a30'], machiya: ['#4a4440', '#625a52'] };
T.bld.forEach((B) => {
  const [c1, c2] = ROOF[B.roof] || ROOF.kawara, w = B.x1 - B.x0, h = B.y1 - B.y0;
  o.push(rc({ x0: B.x0 + 6, x1: B.x1 + 6, y0: B.y0 + 6, y1: B.y1 + 6 }, '#00000040'));
  o.push(rc(B, c1, '#1a1e24', 1));
  if (B.roof === 'flat') { o.push(rc({ x0: B.x0 + 8, x1: B.x1 - 8, y0: B.y0 + 8, y1: B.y1 - 8 }, c2)); o.push(rc({ x0: B.x0 + w * 0.6, x1: B.x0 + w * 0.6 + 22, y0: B.y0 + h * 0.3, y1: B.y0 + h * 0.3 + 16 }, '#7a7a76')); return; }
  // hip roof: ridge along the long side, hips to the corners, tile texture
  const lx = w >= h, m = Math.min(w, h) / 2, a = lx ? [B.x0 + m, (B.y0 + B.y1) / 2, B.x1 - m, (B.y0 + B.y1) / 2] : [(B.x0 + B.x1) / 2, B.y0 + m, (B.x0 + B.x1) / 2, B.y1 - m];
  o.push(rc(B, 'url(#tile)'));
  // the lit slope: the top face for an east-west ridge, the left face for a north-south one
  o.push(lx ? '<path d="M' + fx(B.x0) + ',' + fy(B.y0) + ' L' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(a[2]) + ',' + fy(a[3]) + ' L' + fx(B.x1) + ',' + fy(B.y0) + ' Z" fill="' + c2 + '" opacity=".55"/>'
    : '<path d="M' + fx(B.x0) + ',' + fy(B.y0) + ' L' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(a[2]) + ',' + fy(a[3]) + ' L' + fx(B.x0) + ',' + fy(B.y1) + ' Z" fill="' + c2 + '" opacity=".55"/>');
  o.push(lx ? '<path d="M' + fx(B.x0) + ',' + fy(B.y0) + ' L' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(B.x0) + ',' + fy(B.y1) + ' M' + fx(B.x1) + ',' + fy(B.y0) + ' L' + fx(a[2]) + ',' + fy(a[3]) + ' L' + fx(B.x1) + ',' + fy(B.y1) + ' M' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(a[2]) + ',' + fy(a[3]) + '" stroke="#1a1e24" stroke-width="1.2" fill="none"/>'
    : '<path d="M' + fx(B.x0) + ',' + fy(B.y0) + ' L' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(B.x1) + ',' + fy(B.y0) + ' M' + fx(B.x0) + ',' + fy(B.y1) + ' L' + fx(a[2]) + ',' + fy(a[3]) + ' L' + fx(B.x1) + ',' + fy(B.y1) + ' M' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(a[2]) + ',' + fy(a[3]) + '" stroke="#1a1e24" stroke-width="1.2" fill="none"/>');
});
// doors
T.lots.forEach((L) => { if (L.door && !L.site) o.push(rc(L.door, '#c8a060')); });
// props
T.props.forEach((p) => { if (p.kind === 'pot') o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="#4f8a3e"/>'); else if (p.kind === 'bike') o.push(rc(p, '#2c3440')); else if (p.kind === 'vending') o.push(rc(p, '#c83a3a', '#fff', 0.6)); });
// trees
T.trees.forEach((t) => { o.push('<circle cx="' + fx(t.x + 5) + '" cy="' + fy(t.y + 5) + '" r="' + fs_(t.r) + '" fill="#00000040"/>'); o.push('<circle cx="' + fx(t.x) + '" cy="' + fy(t.y) + '" r="' + fs_(t.r) + '" fill="' + (t.grove ? '#2f5a2c' : '#3d6e34') + '"/>'); o.push('<circle cx="' + fx(t.x - t.r * 0.3) + '" cy="' + fy(t.y - t.r * 0.3) + '" r="' + fs_(t.r * 0.5) + '" fill="#5a8c48" opacity=".7"/>'); });
// features: torii, gates
T.feats.forEach((q) => {
  if (q.kind === 'torii') { const c = Math.cos(q.ang), s = Math.sin(q.ang), px = -s * 40, py = c * 40; o.push('<path d="M' + fx(q.x - px) + ',' + fy(q.y - py) + ' L' + fx(q.x + px) + ',' + fy(q.y + py) + '" stroke="#c8322a" stroke-width="' + fs_(14) + '" stroke-linecap="round"/>'); }
  if (q.kind === 'gate') { const dx = q.horiz ? q.w / 2 : 0, dy = q.horiz ? 0 : q.w / 2; o.push('<path d="M' + fx(q.x - dx) + ',' + fy(q.y - dy) + ' L' + fx(q.x + dx) + ',' + fy(q.y + dy) + '" stroke="#4a3a2a" stroke-width="' + fs_(12) + '"/>'); }
});
// poles and wires
T.poles.forEach((p) => { if (p.prev) o.push('<path d="M' + fx(p.prev.x) + ',' + fy(p.prev.y) + ' L' + fx(p.x) + ',' + fy(p.y) + '" stroke="#1a1a1a" stroke-width=".7" opacity=".6"/>'); });
T.poles.forEach((p) => o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + Math.max(1.5, 7 * S) + '" fill="#6a5a48" stroke="#2a2a2a" stroke-width=".5"/>'));
// labels
P.roads.filter((r) => !r.hidden && r.c !== 'path').forEach((r) => { const m = r.line[Math.floor(r.line.length / 2)]; if (m[0] < X0 || m[0] > X1 || m[1] < Y0 || m[1] > Y1) return; o.push('<text x="' + fx(m[0]) + '" y="' + fy(m[1]) + '" fill="#f0ead8" font-size="10" text-anchor="middle" dy="3" stroke="#00000088" stroke-width="2.5" paint-order="stroke">' + r.name + '</text>'); });
P.sites.filter((s) => s.d === did).forEach((s) => o.push('<text x="' + fx(s.x) + '" y="' + fy(s.y - s.h / 2 - 12) + '" fill="#ffe08a" font-size="13" font-weight="700" text-anchor="middle" stroke="#000" stroke-width="3" paint-order="stroke">' + s.name + '</text>'));
(P.open || []).filter((g) => g.d === did).forEach((g) => o.push('<text x="' + fx(g.x) + '" y="' + fy(g.y) + '" fill="#e8f0d8" font-size="11" text-anchor="middle" stroke="#000" stroke-width="3" paint-order="stroke">' + g.name + '</text>'));
o.push('<text x="12" y="20" fill="#fff" font-size="14" font-weight="700" stroke="#000" stroke-width="3" paint-order="stroke">' + d.name + ': ' + T.lots.length + ' lots, ' + T.bld.length + ' buildings, ' + T.trees.length + ' trees; town rules broken: ' + bad.length + '</text>');
o.push('</svg>');
const out = process.argv[3] || path.join(__dirname, '..', 'docs', 'map-' + did + '.svg');
fs.writeFileSync(out, o.join('\n')); console.log('wrote ' + out);
