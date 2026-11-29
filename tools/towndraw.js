// The new Fuyuki, step 2: builds a district on the plan (buildTown), checks it (townCheck) and draws it close up.
// Usage: node tools/towndraw.js [district] [out.svg] [x0 y0 x1 y1 crop]
'use strict';
const fs = require('fs'), path = require('path');
const { engineSource } = require('./build.js');
const E = new Function(engineSource() + '\nreturn { plInPoly: plInPoly, PLAN: PLAN, planCheck: planCheck, buildTown: buildTown, buildCity: buildCity, townCheck: townCheck, buildGround: buildGround, groundCheck: groundCheck, GR: GR, GR_MAT: GR_MAT, PL_W: PL_W, plSmooth: plSmooth, TW: TW };')();
const did = process.argv[2] || 'oldtown', P = E.PLAN; E.planCheck(P);
const ORDER = ['oldtown', 'hill', 'south', 'church', 'outskirts', 'core', 'harbour', 'enzou', 'forest'];
const ids = ORDER.slice(0, ORDER.indexOf(did) + 1).length ? ORDER.slice(0, ORDER.indexOf(did) + 1) : [did];
const C = E.buildCity(P, ids, 7), T = C[did], Gd = E.buildGround(P, C), bad = E.townCheck(P, T).concat(ids.length === 9 ? E.groundCheck(P, C, Gd) : []);
console.log('ground: ' + Gd.walks.length + ' sidewalks, ' + Gd.xwalks.length + ' crosswalks, ' + Gd.stops.length + ' stop lines, ' + Gd.decks.length + ' bridge decks, ' + Gd.proms.length + ' promenade runs, ' + Gd.steps.length + ' steps, ' + Gd.coast.map((r) => r.kind + ':' + r.pts.length).join(' ') + ', trees moved ' + Gd.dropped);
// everything built so far is drawn together (neighbours show at the edges of a close-up)
const ALL = { lots: [], bld: [], paths: [], fences: [], trees: [], props: [], poles: [], gardens: [], feats: [] };
ids.forEach((id) => Object.keys(ALL).forEach((k) => ALL[k].push(...C[id][k])));
console.log('town rules broken: ' + bad.length); bad.slice(0, 40).forEach((m) => console.log('  - ' + m));
console.log('lots ' + T.lots.length + ', buildings ' + T.bld.length + ', trees ' + T.trees.length + ', poles ' + T.poles.length + ', gardens ' + T.gardens.length);
const d = P.districts.find((q) => q.id === did), xs = d.poly.map((p) => p[0]), ys = d.poly.map((p) => p[1]);
let [X0, Y0, X1, Y1] = process.argv.length > 7 ? process.argv.slice(4, 8).map(Number) : [Math.min(...xs) - 150, Math.min(...ys) - 150, Math.max(...xs) + 150, Math.max(...ys) + 150];
const S = Math.min(1800 / (X1 - X0), 1200 / (Y1 - Y0)), W = Math.round((X1 - X0) * S), H = Math.round((Y1 - Y0) * S);
const f = (v, o) => ((v - o) * S).toFixed(1), fx = (v) => f(v, X0), fy = (v) => f(v, Y0), fs_ = (v) => (v * S).toFixed(1);
const pl = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + fx(p[0]) + ',' + fy(p[1])).join(' ');
const offL = (line, k) => line.map((p, i) => { const q = line[Math.min(i + 1, line.length - 1)], pr = line[Math.max(i - 1, 0)], dx = q[0] - pr[0], dy = q[1] - pr[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * k, p[1] + dx / L * k]; });
const rc = (R, fill, stroke, sw, extra) => '<rect x="' + fx(R.x0) + '" y="' + fy(R.y0) + '" width="' + fs_(R.x1 - R.x0) + '" height="' + fs_(R.y1 - R.y0) + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + sw + '"' : '') + (extra || '') + '/>';
let o = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Inter,Arial,sans-serif">'];
o.push('<defs><pattern id="tile" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,3 L6,3" stroke="#00000030" stroke-width="1"/></pattern></defs>');
o.push('<rect width="' + W + '" height="' + H + '" fill="#1d2b20"/>');
// the sea: lighter shallows along the shore, the deep beyond
o.push('<path d="' + pl(Gd.seaPoly) + ' Z" fill="#163a56"/>');
o.push('<path d="' + pl(P.outline.slice(E.GR.coastFrom || 12, 21)) + '" fill="none" stroke="#2a6a86" stroke-width="' + fs_(220) + '" stroke-linejoin="round" opacity=".55"/>');
o.push('<path d="' + pl(P.outline.slice(E.GR.coastFrom || 12, 21)) + '" fill="none" stroke="#3a8098" stroke-width="' + fs_(90) + '" stroke-linejoin="round" opacity=".55"/>');
o.push('<path d="' + pl(P.outline) + ' Z" fill="#4a5a3c"/>');
const MATC = { concrete: '#86847e', urban: '#76796a', earth: '#6c7354', lawn: '#5c7846', field: '#687a48', grass: '#61794a', moss: '#3f5a38' };
P.districts.forEach((q) => o.push('<path d="' + pl(q.poly) + ' Z" fill="' + MATC[E.GR_MAT[q.kind]] + '" stroke="#00000022"/>'));
// the coast: quay apron, sea wall, beach, cliffs (bands from the shore line inland)
Gd.coast.forEach((R) => {
  if (R.kind === 'mouth') return;
  const inner = R.pts.map((p) => [p.x + p.nx * p.d, p.y + p.ny * p.d]).reverse(), shore = R.pts.map((p) => [p.x, p.y]);
  const fill = { beach: '#dccb9c', cliff: '#7a7062', quay: '#a6a29a', seawall: '#a29e94' }[R.kind];
  o.push('<path d="' + pl(shore.concat(inner)) + ' Z" fill="' + fill + '"/>');
  if (R.kind === 'beach') { o.push('<path d="' + pl(shore) + '" fill="none" stroke="#c4b486" stroke-width="' + fs_(40) + '"/>'); o.push('<path d="' + pl(shore.map((p, i) => [p[0] - R.pts[i].nx * 14, p[1] - R.pts[i].ny * 14])) + '" fill="none" stroke="#e8f0f0" stroke-width="' + Math.max(0.8, 6 * S) + '" opacity=".8" stroke-dasharray="' + fs_(60) + ' ' + fs_(25) + '"/>'); o.push('<path d="' + pl(inner) + '" fill="none" stroke="#8e8a80" stroke-width="' + fs_(14) + '"/>'); }
  if (R.kind === 'cliff') { o.push('<path d="' + pl(inner) + '" fill="none" stroke="#4e463c" stroke-width="' + fs_(10) + '"/>'); o.push('<path d="' + pl(shore) + '" fill="none" stroke="#3a342c" stroke-width="' + fs_(16) + '"/>'); }
  if (R.kind === 'quay') { o.push('<path d="' + pl(shore) + '" fill="none" stroke="#5e5a54" stroke-width="' + fs_(14) + '"/>'); o.push('<path d="' + pl(shore.map((p, i) => [p[0] + R.pts[i].nx * 24, p[1] + R.pts[i].ny * 24])) + '" fill="none" stroke="#e0c040" stroke-width="' + Math.max(0.6, 4 * S) + '"/>'); }
  if (R.kind === 'seawall') o.push('<path d="' + pl(shore) + '" fill="none" stroke="#6e6a62" stroke-width="' + fs_(16) + '"/>');
});
Gd.blocks.forEach((b) => { for (let k = 0; k < 3; k++) { const a = b.a + k * 2.094; o.push('<circle cx="' + fx(b.x + Math.cos(a) * b.r * 0.6) + '" cy="' + fy(b.y + Math.sin(a) * b.r * 0.6) + '" r="' + fs_(b.r * 0.55) + '" fill="#b4b0a6" stroke="#5a5852" stroke-width=".5"/>'); } });
Gd.rocks.forEach((b) => o.push('<circle cx="' + fx(b.x) + '" cy="' + fy(b.y) + '" r="' + fs_(b.r) + '" fill="' + (b.lake ? '#8a8678' : '#5e574c') + '" stroke="#2e2a24" stroke-width=".6"/>'));
Gd.piers.forEach((q) => { o.push('<path d="' + pl(q.pts) + '" fill="none" stroke="' + (q.wood ? '#7a5a3a' : '#9e9a92') + '" stroke-width="' + fs_(q.w) + '" stroke-linejoin="round"/>'); if (q.light) o.push('<circle cx="' + fx(q.light[0]) + '" cy="' + fy(q.light[1]) + '" r="' + fs_(26) + '" fill="#e8e4dc" stroke="#c83a2a" stroke-width="' + fs_(8) + '"/>'); });
Gd.bollards.forEach((b) => o.push('<circle cx="' + fx(b.x) + '" cy="' + fy(b.y) + '" r="' + fs_(b.r) + '" fill="#2a2a2e"/>'));
// the river: the low bank inside stone walls, the water, the promenade on top and steps between
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#78845e" stroke-width="' + fs_(P.river.w) + '"/>');
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#2a5878" stroke-width="' + fs_(P.river.w - 2 * E.GR.low) + '"/>');
Gd.banks.forEach((b) => { o.push('<path d="' + pl(b.pts) + '" fill="none" stroke="#6e685c" stroke-width="' + fs_(E.GR.wall + 6) + '"/>'); o.push('<path d="' + pl(b.pts) + '" fill="none" stroke="#a49c8a" stroke-width="' + fs_(E.GR.wall) + '" stroke-dasharray="' + fs_(22) + ' ' + fs_(3) + '"/>'); });
Gd.proms.forEach((p) => { o.push('<path d="' + pl(p.pts) + '" fill="none" stroke="#c9bfa6" stroke-width="' + fs_(E.GR.prom) + '" stroke-linecap="butt"/>'); o.push('<path d="' + pl(offL(p.pts, -p.side * (E.GR.prom / 2 - 5))) + '" fill="none" stroke="#5a5650" stroke-width="' + Math.max(0.5, 3 * S) + '"/>'); });
Gd.steps.forEach((st) => { const hw = st.w / 2, hl = st.len / 2, q = (a, b) => [st.x + st.tx * a + st.nx * b, st.y + st.ty * a + st.ny * b]; o.push('<path d="' + pl([q(-hw, -hl), q(hw, -hl), q(hw, hl), q(-hw, hl)]) + ' Z" fill="#bab2a0" stroke="#6a645a" stroke-width=".6"/>'); for (let k = -hl + 8; k < hl; k += 9) o.push('<path d="' + pl([q(-hw, k), q(hw, k)]) + '" stroke="#7a7466" stroke-width=".6"/>'); });
// the temple lake: a pebble shore
{ const L = Gd.shore; o.push('<ellipse cx="' + fx(L.x) + '" cy="' + fy(L.y) + '" rx="' + fs_(L.rx + L.w) + '" ry="' + fs_(L.ry + L.w) + '" fill="#a39e8e"/><ellipse cx="' + fx(L.x) + '" cy="' + fy(L.y) + '" rx="' + fs_(L.rx + 8) + '" ry="' + fs_(L.ry + 8) + '" fill="#3a7090"/><ellipse cx="' + fx(L.x) + '" cy="' + fy(L.y) + '" rx="' + fs_(L.rx - 30) + '" ry="' + fs_(L.ry - 30) + '" fill="#2a5878"/>'); }
// the railway: ballast, sleepers and two rails
{ const rl = E.plSmooth(P.rail.pts, true); o.push('<path d="' + pl(rl) + '" fill="none" stroke="#6a645a" stroke-width="' + fs_(60) + '"/>'); o.push('<path d="' + pl(rl) + '" fill="none" stroke="#4a3a2a" stroke-width="' + fs_(44) + '" stroke-dasharray="' + fs_(6) + ' ' + fs_(10) + '"/>'); [-11, 11].forEach((k) => o.push('<path d="' + pl(rl.map((p, i) => { const q = rl[Math.min(i + 1, rl.length - 1)], pr = rl[Math.max(i - 1, 0)], dx = q[0] - pr[0], dy = q[1] - pr[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * k, p[1] + dx / L * k]; })) + '" fill="none" stroke="#b8bcc0" stroke-width="' + Math.max(0.8, 3 * S) + '"/>')); }
// open ground: natural parks (lawn, stream, pond), the plaza, the terminal apron, the church forecourt
const ALLF = ALL.feats, ALLT = [].concat(...ids.map((id) => C[id].trails || []));
const polyD = (poly) => pl(poly) + ' Z';
ALLF.filter((q) => q.kind === 'park').forEach((q) => { const fill = { clearing: '#58784a', paddy: '#8a7a52', cemetery: '#6a8a52' }[q.style] || '#6c9652'; o.push('<path d="' + polyD(q.poly) + '" fill="' + fill + '" stroke="' + (q.style === 'paddy' ? '#7a6a48' : '#4a6a38') + '" stroke-width="' + fs_(10) + '" stroke-linejoin="round"/>'); if (q.style !== 'paddy' && q.style !== 'clearing') o.push('<path d="' + polyD(q.poly.map((p) => [q.x + (p[0] - q.x) * 0.55, q.y + (p[1] - q.y) * 0.55])) + '" fill="#79a35c" opacity=".55"/>'); });
ALLF.filter((q) => q.kind === 'apron').forEach((q) => { o.push(rc(q, '#9c9a94')); for (let x = q.x0; x < q.x1; x += 120) o.push('<path d="M' + fx(x) + ',' + fy(q.y0) + ' L' + fx(x) + ',' + fy(q.y1) + '" stroke="#8a8882" stroke-width=".6"/>'); for (let y = q.y0; y < q.y1; y += 120) o.push('<path d="M' + fx(q.x0) + ',' + fy(y) + ' L' + fx(q.x1) + ',' + fy(y) + '" stroke="#8a8882" stroke-width=".6"/>'); });
ALLF.filter((q) => q.kind === 'yard').forEach((q) => { o.push(rc(q, '#a6a39a')); o.push(rc({ x0: q.x0 + 12, x1: q.x1 - 12, y0: q.y0 + 12, y1: q.y1 - 12 }, 'none', '#e0c040', Math.max(0.6, 4 * S), ' stroke-dasharray="' + fs_(30) + ' ' + fs_(20) + '"')); });
ALLF.filter((q) => q.kind === 'plaza').forEach((q) => { o.push(rc(q, '#b4aea2')); for (let x = q.x0 + 40; x < q.x1; x += 40) o.push('<path d="M' + fx(x) + ',' + fy(q.y0) + ' L' + fx(x) + ',' + fy(q.y1) + '" stroke="#a49e92" stroke-width=".5"/>'); for (let y = q.y0 + 40; y < q.y1; y += 40) o.push('<path d="M' + fx(q.x0) + ',' + fy(y) + ' L' + fx(q.x1) + ',' + fy(y) + '" stroke="#a49e92" stroke-width=".5"/>'); });
ALLF.filter((q) => q.kind === 'flagstone').forEach((q) => { o.push(rc(q, '#c4baa4')); for (let y = q.y0 + 26; y < q.y1; y += 26) o.push('<path d="M' + fx(q.x0) + ',' + fy(y) + ' L' + fx(q.x1) + ',' + fy(y) + '" stroke="#ab9f88" stroke-width=".5"/>'); for (let x = q.x0 + 34; x < q.x1; x += 34) o.push('<path d="M' + fx(x) + ',' + fy(q.y0) + ' L' + fx(x) + ',' + fy(q.y1) + '" stroke="#ab9f88" stroke-width=".4" opacity=".6"/>'); });
const lawnDraw = (q) => o.push(rc(q, '#6f9a52', '#5a5448', fs_(5)));
ALLF.filter((q) => q.kind === 'lawn' && !q.lot).forEach(lawnDraw);
ALLF.filter((q) => q.kind === 'park' && q.stream).forEach((q) => { const st = q.stream; o.push('<path d="' + pl(st.pts) + '" fill="none" stroke="#8a8676" stroke-width="' + fs_(st.w + 14) + '" stroke-linecap="round" stroke-linejoin="round"/>'); o.push('<path d="' + pl(st.pts) + '" fill="none" stroke="#3f7898" stroke-width="' + fs_(st.w) + '" stroke-linecap="round" stroke-linejoin="round"/>'); o.push('<ellipse cx="' + fx(st.pond.x) + '" cy="' + fy(st.pond.y) + '" rx="' + fs_(st.pond.rx + 10) + '" ry="' + fs_(st.pond.ry + 10) + '" fill="#8a8676"/><ellipse cx="' + fx(st.pond.x) + '" cy="' + fy(st.pond.y) + '" rx="' + fs_(st.pond.rx) + '" ry="' + fs_(st.pond.ry) + '" fill="#3f7898"/>'); });
ALLF.filter((q) => q.kind === 'sandpit').forEach((q) => o.push(rc(q, '#e0d0a0', '#8a7a5a', 0.8)));
ALLF.filter((q) => q.kind === 'dock').forEach((q) => o.push(rc(q, '#4a4c50')));
// lots (yards), gardens
ALL.gardens.forEach((G) => { if (G.parking) { o.push(rc(G, '#56585c')); for (let k = G.x0 + 10; k < G.x1 - 8; k += 26) o.push('<path d="M' + fx(k) + ',' + fy(G.y0 + 6) + ' L' + fx(k) + ',' + fy(G.y0 + 40) + ' M' + fx(k) + ',' + fy(G.y1 - 40) + ' L' + fx(k) + ',' + fy(G.y1 - 6) + '" stroke="#d8d4c8" stroke-width=".7"/>'); return; } if (G.paddy) { o.push(rc(G, '#7d9c6a', '#8a7a52', fs_(7))); o.push(rc({ x0: G.x0 + 6, x1: G.x1 - 6, y0: G.y0 + 6, y1: G.y1 - 6 }, '#9ab8b0', null, 0, ' opacity=".35"')); for (let k = G.y0 + 12; k < G.y1 - 6; k += 12) o.push('<path d="M' + fx(G.x0 + 8) + ',' + fy(k) + ' L' + fx(G.x1 - 8) + ',' + fy(k) + '" stroke="#5f8a48" stroke-width="' + fs_(4) + '" stroke-dasharray="' + fs_(4) + ' ' + fs_(6) + '"/>'); return; } o.push(rc(G, '#6b5a3a')); const h = G.rows === 'h'; for (let k = 14; k < (h ? G.y1 - G.y0 : G.x1 - G.x0) - 8; k += 18) o.push(h ? '<path d="M' + fx(G.x0 + 8) + ',' + fy(G.y0 + k) + ' L' + fx(G.x1 - 8) + ',' + fy(G.y0 + k) + '" stroke="#7d9a4e" stroke-width="' + fs_(8) + '"/>' : '<path d="M' + fx(G.x0 + k) + ',' + fy(G.y0 + 8) + ' L' + fx(G.x0 + k) + ',' + fy(G.y1 - 8) + '" stroke="#7d9a4e" stroke-width="' + fs_(8) + '"/>'); });
const lotMat = (L) => { const q = P.districts.find((d) => E.plInPoly((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, d.poly)); return q ? E.GR_MAT[q.kind] : ''; };
ALL.lots.forEach((L) => { const m = lotMat(L); o.push(rc(L, (m === 'concrete' || (m === 'urban' && L.shop)) ? '#9e9a92' : L.shop ? '#8a8478' : L.site ? '#7d8a5c' : m === 'earth' ? '#6c8050' : '#6f8456')); });
ALL.feats.filter((q) => q.kind === 'lawn' && q.lot).forEach(lawnDraw);
// roads: verge, asphalt, centre line on streets
const RC = { av: '#4a4c50', st: '#505256', ln: '#5c5a56', arcade: '#a89878', track: '#6a5a44', path: '#b9a98a', stair: '#cdbb92' };
P.roads.filter((r) => !r.hidden && r.c !== 'path' && r.c !== 'stair' && r.c !== 'track').forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#7c7a70" stroke-width="' + fs_(E.PL_W[r.c] + 24) + '" stroke-linecap="round" stroke-linejoin="round"/>'));
// sidewalks: pale paving with a kerb against the road
// bridge decks first: the concrete span and its shadow on the water
Gd.decks.forEach((d) => { const w = 2 * d.hw + (d.walk ? 2 * E.GR.walk : 0) + 24; o.push('<path d="' + pl(d.pts.map((p) => [p[0] + 14, p[1] + 14])) + '" fill="none" stroke="#00000055" stroke-width="' + fs_(w) + '"/>'); o.push('<path d="' + pl(d.pts) + '" fill="none" stroke="' + (d.rail ? '#4e545c' : '#8e8a82') + '" stroke-width="' + fs_(w) + '"/>'); });
Gd.walks.forEach((w) => o.push('<path d="' + pl(w.pts) + '" fill="none" stroke="#b6b2a8" stroke-width="' + fs_(2 * w.hw + 2 * E.GR.walk) + '" stroke-linejoin="round"/>'));
Gd.walks.forEach((w) => o.push('<path d="' + pl(w.pts) + '" fill="none" stroke="#5e5c56" stroke-width="' + fs_(2 * w.hw + 8) + '" stroke-linejoin="round"/>'));
const RORD = { path: 0, stair: 0, track: 1, ln: 2, arcade: 3, st: 4, av: 5 };
P.roads.filter((r) => !r.hidden).sort((a, b) => RORD[a.c] - RORD[b.c]).forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="' + RC[r.c] + '" stroke-width="' + fs_(E.PL_W[r.c]) + '" stroke-linecap="' + (r.c === 'arcade' ? 'butt' : 'round') + '" stroke-linejoin="round"/>'));
P.roads.filter((r) => r.c === 'stair').forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#8a7a5a" stroke-width="' + fs_(E.PL_W[r.c] - 10) + '" stroke-dasharray="' + fs_(4) + ' ' + fs_(12) + '"/>'));
P.roads.filter((r) => r.c === 'av' || r.c === 'st').forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#d8d0b0" stroke-width="1" stroke-dasharray="8 8" opacity=".7"/>'));
// avenue edge lines, crosswalks, stop lines, bridge parapets
P.roads.filter((r) => r.c === 'av').forEach((r) => [-1, 1].forEach((k) => o.push('<path d="' + pl(offL(r.line, k * (r.hw - 10))) + '" fill="none" stroke="#e8e4d8" stroke-width="' + Math.max(0.5, 3 * S) + '" opacity=".7"/>')));
Gd.xwalks.forEach((z) => { const nx = -z.ty, ny = z.tx; for (let k = -z.w / 2 + 6; k <= z.w / 2 - 4; k += 16) o.push('<path d="M' + fx(z.x + nx * k - z.tx * z.d / 2) + ',' + fy(z.y + ny * k - z.ty * z.d / 2) + ' L' + fx(z.x + nx * k + z.tx * z.d / 2) + ',' + fy(z.y + ny * k + z.ty * z.d / 2) + '" stroke="#ece8dc" stroke-width="' + fs_(9) + '"/>'); });
Gd.stops.forEach((z) => o.push('<path d="M' + fx(z.x0) + ',' + fy(z.y0) + ' L' + fx(z.x1) + ',' + fy(z.y1) + '" stroke="#ece8dc" stroke-width="' + fs_(6) + '"/>'));
Gd.decks.forEach((d) => [-1, 1].forEach((k) => o.push('<path d="' + pl(offL(d.pts, k * (d.hw + (d.walk ? E.GR.walk : 0) + (d.rail ? 4 : 6)))) + '" fill="none" stroke="' + (d.rail ? '#5a6068' : '#cfcabe') + '" stroke-width="' + fs_(d.rail ? 8 : 10) + '"/>')));
// turning circles where a lane ends at nothing in particular
P.roads.filter((r) => !r.hidden && r.c === 'ln' && r.ends).forEach((r) => [0, 1].forEach((k) => { if (r.ends[k] !== 'site') return; const e = r.line[k ? r.line.length - 1 : 0]; if (P.sites.some((s) => Math.abs(e[0] - s.x) < s.w / 2 + 120 && Math.abs(e[1] - s.y) < s.h / 2 + 120) || (P.open || []).some((g) => g.rect && Math.abs(e[0] - g.x) < g.rect[0] / 2 + 140 && Math.abs(e[1] - g.y) < g.rect[1] / 2 + 140)) return; o.push('<circle cx="' + fx(e[0]) + '" cy="' + fy(e[1]) + '" r="' + fs_(E.PL_W[r.c] / 2 + 60) + '" fill="#8d8a80"/><circle cx="' + fx(e[0]) + '" cy="' + fy(e[1]) + '" r="' + fs_(E.PL_W[r.c] / 2 + 30) + '" fill="' + RC[r.c] + '"/>'); }));
// gravel grounds and decks, then paths
ALL.feats.filter((q) => q.kind === 'gravel').forEach((q) => o.push(rc(q, '#cfc7b4')));
const courtDraw = (q) => { o.push(rc(q, '#6e8e58')); const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2; o.push(rc({ x0: cx - 14, x1: cx + 14, y0: q.y0, y1: q.y1 }, '#d8cfb8')); o.push(rc({ x0: q.x0, x1: q.x1, y0: cy - 14, y1: cy + 14 }, '#d8cfb8')); o.push('<circle cx="' + fx(cx) + '" cy="' + fy(cy) + '" r="' + fs_(40) + '" fill="#d8cfb8"/>'); };
ALL.feats.filter((q) => q.kind === 'court' && !q.roof).forEach(courtDraw);
P.roads.filter((r) => r.hidden).forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#6e6248" stroke-width="' + fs_(E.PL_W[r.c]) + '" stroke-linecap="round" opacity=".8"/>'));
ALL.feats.filter((q) => q.kind === 'cave').forEach((q) => { [[-90, -20, 60], [80, -30, 55], [0, -70, 70], [-40, 40, 40], [60, 40, 38]].forEach(([dx, dy, rr]) => o.push('<circle cx="' + fx(q.x + dx) + '" cy="' + fy(q.y + dy) + '" r="' + fs_(rr) + '" fill="#6a665e" stroke="#3a3832" stroke-width="1"/>')); o.push('<ellipse cx="' + fx(q.x) + '" cy="' + fy(q.y) + '" rx="' + fs_(48) + '" ry="' + fs_(30) + '" fill="#0c0c0e"/>'); o.push('<text x="' + fx(q.x) + '" y="' + fy(q.y + 70) + '" fill="#e8e0c8" font-size="10" text-anchor="middle" stroke="#000" stroke-width="2.5" paint-order="stroke">Great Cavern</text>'); });
ALL.feats.filter((q) => q.kind === 'paved').forEach((q) => o.push(rc(q, '#a8a49c')));
ALL.feats.filter((q) => q.kind === 'schoolyard').forEach((q) => { o.push(rc(q, '#b89a72')); const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2, rx = (q.x1 - q.x0) / 2 - 30, ry = (q.y1 - q.y0) / 2 - 30; o.push('<ellipse cx="' + fx(cx) + '" cy="' + fy(cy) + '" rx="' + fs_(rx) + '" ry="' + fs_(ry) + '" fill="none" stroke="#f0e8d8" stroke-width="' + fs_(5) + '"/>'); o.push('<ellipse cx="' + fx(cx) + '" cy="' + fy(cy) + '" rx="' + fs_(rx - 30) + '" ry="' + fs_(ry - 30) + '" fill="none" stroke="#f0e8d8" stroke-width="' + fs_(3) + '"/>'); });
ALLT.forEach((q) => o.push('<path d="' + pl(q.pts) + '" fill="none" stroke="' + (q.paved ? '#a8a49c' : '#cdbf9e') + '" stroke-width="' + fs_(q.w) + '" stroke-linecap="round" stroke-linejoin="round"/>'));
ALLF.filter((q) => q.kind === 'park' && q.bridges).forEach((q) => q.bridges.forEach((b) => { const nx = -b.ty, ny = b.tx, hl = b.len / 2, hw = b.w / 2, pt = (a, c) => [b.x + b.tx * a + nx * c, b.y + b.ty * a + ny * c]; o.push('<path d="' + pl([pt(-hl, -hw), pt(hl, -hw), pt(hl, hw), pt(-hl, hw)]) + ' Z" fill="#9a7448" stroke="#5a4028" stroke-width=".8"/>'); [-hw, hw].forEach((c) => o.push('<path d="' + pl([pt(-hl, c), pt(hl, c)]) + '" stroke="#6a4a2a" stroke-width="' + fs_(5) + '"/>')); }));
ALL.paths.forEach((p) => o.push(rc(p, p.pad ? '#a29d92' : p.stone ? '#e2dac6' : '#b8ae98')));
ALL.feats.filter((q) => q.kind === 'deck').forEach((q) => { o.push(rc(q, '#9a7448', '#5a4028', 0.8)); for (let x = q.x0 + 8; x < q.x1; x += 8) o.push('<path d="M' + fx(x) + ',' + fy(q.y0) + ' L' + fx(x) + ',' + fy(q.y1) + '" stroke="#7a5838" stroke-width=".5"/>'); });
// fences
const FC = { iron: ['#2a2c30', 2], wall: ['#b8b0a0', 3], hedge: ['#3e6a34', 5], fence: ['#7a6a52', 2], tsuiji: ['#e6ddc8', 7], stone: ['#9a968c', 4], tamagaki: ['#c8463a', 2.5] };
ALL.fences.forEach((z) => o.push('<path d="M' + fx(z.x0) + ',' + fy(z.y0) + ' L' + fx(z.x1) + ',' + fy(z.y1) + '" stroke="' + FC[z.kind][0] + '" stroke-width="' + FC[z.kind][1] * S * 4 + '" stroke-linecap="square"/>'));
// a balcony: a pale strip with a railing along the front of the upper floor
function balcony(B) { const f2 = B.face, d = 16; const R = f2 === 'n' ? { x0: B.x0 + 14, x1: B.x1 - 14, y0: B.y0, y1: B.y0 + d } : f2 === 's' ? { x0: B.x0 + 14, x1: B.x1 - 14, y0: B.y1 - d, y1: B.y1 } : f2 === 'w' ? { x0: B.x0, x1: B.x0 + d, y0: B.y0 + 14, y1: B.y1 - 14 } : { x0: B.x1 - d, x1: B.x1, y0: B.y0 + 14, y1: B.y1 - 14 }; o.push(rc(R, '#c8c4ba', '#6a6a66', 0.8)); }
// buildings with roofs
const MODERN = [['#5a6068', '#767c84'], ['#34445e', '#4a5c78'], ['#5e4a3c', '#7a604e'], ['#8a4a36', '#a8604a'], ['#3a3c40', '#54565c']];
const ROOF = { castle: ['#6a6c72', '#8a8c92'], office: ['#6a6e74', '#8a8e94'], tower: ['#4a5868', '#6a7a8c'], warehouse: ['#a8aeb2', '#c2c8cc'], apt: ['#b8b0a2', '#d0c8ba'], school: ['#c8c0ae', '#ddd6c6'], gym: ['#4a7a6a', '#5e927e'], station: ['#7a7e84', '#9a9ea4'], canopy: ['#8aa0b0', '#a8bccc'], chapel: ['#3e4a5a', '#56647a'], slate: ['#3e4654', '#566072'], gothic: ['#2e2a34', '#443e4c'], glass: ['#9ac8d8', '#c8e4ee'], western: ['#7a3a32', '#9a5244'], corridor: ['#3e4652', '#566070'], kawara: ['#3e4652', '#566070'], flat: ['#9a968c', '#b4b0a6'], dojo: ['#5a4a3a', '#6e5c48'], kura: ['#e2ddd2', '#c8c2b4'], shrine: ['#3e6a5e', '#5a8a7a'], machiya: ['#4a4440', '#625a52'] };
ALL.bld.forEach((B) => {
  if (B.round) { const cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2, rr = (B.x1 - B.x0) / 2, cc = B.roof === 'gothic' ? ['#2e2a34', '#4a4452'] : ['#3a4a6a', '#5a6e94']; o.push('<circle cx="' + fx(cx + 6) + '" cy="' + fy(cy + 6) + '" r="' + fs_(rr) + '" fill="#00000040"/>'); o.push('<circle cx="' + fx(cx) + '" cy="' + fy(cy) + '" r="' + fs_(rr) + '" fill="' + cc[0] + '" stroke="#1a1e24" stroke-width="1"/>'); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; o.push('<path d="M' + fx(cx) + ',' + fy(cy) + ' L' + fx(cx + Math.cos(a) * rr) + ',' + fy(cy + Math.sin(a) * rr) + '" stroke="#1a1e24" stroke-width=".7"/>'); } o.push('<path d="M' + fx(cx) + ',' + fy(cy) + ' L' + fx(cx - rr) + ',' + fy(cy) + ' A' + fs_(rr) + ',' + fs_(rr) + ' 0 0 1 ' + fx(cx) + ',' + fy(cy - rr) + ' Z" fill="' + cc[1] + '" opacity=".6"/>'); o.push('<circle cx="' + fx(cx) + '" cy="' + fy(cy) + '" r="' + fs_(5) + '" fill="#c8b070"/>'); return; }
  if (B.roof === 'terrace') { o.push(rc({ x0: B.x0 + 6, x1: B.x1 + 6, y0: B.y0 + 6, y1: B.y1 + 6 }, '#00000040')); o.push(rc(B, '#8a8c92', '#1a1e24', 1)); for (let k = B.x0; k < B.x1; k += 24) { o.push(rc({ x0: k, x1: k + 12, y0: B.y0, y1: B.y0 + 10 }, '#5a5c62')); o.push(rc({ x0: k, x1: k + 12, y0: B.y1 - 10, y1: B.y1 }, '#5a5c62')); } return; }
  const [c1, c2] = B.roof === 'modern' ? MODERN[B.rc || 0] : (ROOF[B.roof] || ROOF.kawara), w = B.x1 - B.x0, h = B.y1 - B.y0;
  o.push(rc({ x0: B.x0 + 6, x1: B.x1 + 6, y0: B.y0 + 6, y1: B.y1 + 6 }, '#00000040'));
  o.push(rc(B, c1, '#1a1e24', 1));
  if (['office', 'tower', 'warehouse', 'apt', 'school', 'station', 'canopy', 'gym'].includes(B.roof)) {
    o.push(rc({ x0: B.x0 + 6, x1: B.x1 - 6, y0: B.y0 + 6, y1: B.y1 - 6 }, c2));
    if (B.roof === 'warehouse' || B.roof === 'canopy' || B.roof === 'gym') { const lx3 = w >= h; for (let k = 14; k < (lx3 ? w : h) - 6; k += 14) o.push(lx3 ? '<path d="M' + fx(B.x0 + k) + ',' + fy(B.y0 + 4) + ' L' + fx(B.x0 + k) + ',' + fy(B.y1 - 4) + '" stroke="' + c1 + '" stroke-width=".8"/>' : '<path d="M' + fx(B.x0 + 4) + ',' + fy(B.y0 + k) + ' L' + fx(B.x1 - 4) + ',' + fy(B.y0 + k) + '" stroke="' + c1 + '" stroke-width=".8"/>'); }
    else { const n = Math.max(1, Math.floor(w * h / 18000)); for (let k = 0; k < n; k++) { const ux = B.x0 + 16 + ((k * 73 + (B.rv || 0) * 31) % Math.max(1, w - 50)), uy = B.y0 + 16 + ((k * 47 + (B.rv || 0) * 17) % Math.max(1, h - 44)); o.push(rc({ x0: ux, x1: ux + 26, y0: uy, y1: uy + 18 }, '#7c7e80', '#4a4c4e', 0.6)); } if (B.roof === 'office' && (B.rv || 0) === 3 && w * h > 90000 && ((Math.round(B.x0) / 7) | 0) % 3 === 0) { const cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2; o.push('<circle cx="' + fx(cx) + '" cy="' + fy(cy) + '" r="' + fs_(50) + '" fill="#5a5e64"/><text x="' + fx(cx) + '" y="' + fy(cy + 14) + '" fill="#e8e4d8" font-size="' + Math.max(6, 40 * S) + '" text-anchor="middle" font-weight="700">H</text>'); } }
    if (B.landmark || B.name) o.push('<text x="' + fx((B.x0 + B.x1) / 2) + '" y="' + fy((B.y0 + B.y1) / 2) + '" fill="#fff" font-size="10" text-anchor="middle" stroke="#000" stroke-width="2.5" paint-order="stroke">' + (B.name || '') + '</text>');
    return;
  }
  if (B.roof === 'castle') { o.push(rc({ x0: B.x0 + 8, x1: B.x1 - 8, y0: B.y0 + 8, y1: B.y1 - 8 }, c2)); for (let k = B.x0; k < B.x1; k += 24) o.push(rc({ x0: k, x1: k + 12, y0: B.y0, y1: B.y0 + 8 }, '#4a4c52')); for (let k = B.y0; k < B.y1; k += 24) { o.push(rc({ x0: B.x0, x1: B.x0 + 8, y0: k, y1: k + 12 }, '#4a4c52')); o.push(rc({ x0: B.x1 - 8, x1: B.x1, y0: k, y1: k + 12 }, '#4a4c52')); } if (B.spire) { const cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2; o.push('<circle cx="' + fx(cx) + '" cy="' + fy(cy) + '" r="' + fs_(46) + '" fill="#3a4a6a" stroke="#1a1e24" stroke-width="1"/>'); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; o.push('<path d="M' + fx(cx) + ',' + fy(cy) + ' L' + fx(cx + Math.cos(a) * 46) + ',' + fy(cy + Math.sin(a) * 46) + '" stroke="#1a1e24" stroke-width=".7"/>'); } } return; }
  if (B.roof === 'chapel') { o.push(rc({ x0: B.x0 + 4, x1: B.x1 - 4, y0: B.y0 + 4, y1: B.y1 - 4 }, c2)); const cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2; o.push('<path d="M' + fx(cx) + ',' + fy(B.y0 + 6) + ' L' + fx(cx) + ',' + fy(B.y1 - 6) + '" stroke="#1a1e24" stroke-width="1.2"/>'); if (B.name === 'bell tower') o.push('<path d="M' + fx(cx - 12) + ',' + fy(cy) + ' L' + fx(cx + 12) + ',' + fy(cy) + ' M' + fx(cx) + ',' + fy(cy - 16) + ' L' + fx(cx) + ',' + fy(cy + 16) + '" stroke="#e8d890" stroke-width="2"/>'); return; }
  if (B.roof === 'flat') { o.push(rc({ x0: B.x0 + 8, x1: B.x1 - 8, y0: B.y0 + 8, y1: B.y1 - 8 }, c2)); o.push(rc({ x0: B.x0 + w * 0.6, x1: B.x0 + w * 0.6 + 22, y0: B.y0 + h * 0.3, y1: B.y0 + h * 0.3 + 16 }, '#7a7a76')); return; }
  if (B.rs === 'gable' || B.roof === 'corridor') { // gable: one ridge end to end, two slopes
    const lx2 = w >= h; o.push(rc(B, 'url(#tile)'));
    o.push(lx2 ? rc({ x0: B.x0, x1: B.x1, y0: B.y0, y1: (B.y0 + B.y1) / 2 }, c2, null, 0, ' opacity=".6"') : rc({ x0: B.x0, x1: (B.x0 + B.x1) / 2, y0: B.y0, y1: B.y1 }, c2, null, 0, ' opacity=".6"'));
    o.push(lx2 ? '<path d="M' + fx(B.x0) + ',' + fy((B.y0 + B.y1) / 2) + ' L' + fx(B.x1) + ',' + fy((B.y0 + B.y1) / 2) + '" stroke="#1a1e24" stroke-width="1.2"/>' : '<path d="M' + fx((B.x0 + B.x1) / 2) + ',' + fy(B.y0) + ' L' + fx((B.x0 + B.x1) / 2) + ',' + fy(B.y1) + '" stroke="#1a1e24" stroke-width="1.2"/>');
    if (B.balc) balcony(B);
    return;
  }
  // hip roof: ridge along the long side, hips to the corners, tile texture
  const lx = w >= h, m = Math.min(w, h) / 2, a = lx ? [B.x0 + m, (B.y0 + B.y1) / 2, B.x1 - m, (B.y0 + B.y1) / 2] : [(B.x0 + B.x1) / 2, B.y0 + m, (B.x0 + B.x1) / 2, B.y1 - m];
  o.push(rc(B, 'url(#tile)'));
  // the lit slope: the top face for an east-west ridge, the left face for a north-south one
  o.push(lx ? '<path d="M' + fx(B.x0) + ',' + fy(B.y0) + ' L' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(a[2]) + ',' + fy(a[3]) + ' L' + fx(B.x1) + ',' + fy(B.y0) + ' Z" fill="' + c2 + '" opacity=".55"/>'
    : '<path d="M' + fx(B.x0) + ',' + fy(B.y0) + ' L' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(a[2]) + ',' + fy(a[3]) + ' L' + fx(B.x0) + ',' + fy(B.y1) + ' Z" fill="' + c2 + '" opacity=".55"/>');
  o.push(lx ? '<path d="M' + fx(B.x0) + ',' + fy(B.y0) + ' L' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(B.x0) + ',' + fy(B.y1) + ' M' + fx(B.x1) + ',' + fy(B.y0) + ' L' + fx(a[2]) + ',' + fy(a[3]) + ' L' + fx(B.x1) + ',' + fy(B.y1) + ' M' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(a[2]) + ',' + fy(a[3]) + '" stroke="#1a1e24" stroke-width="1.2" fill="none"/>'
    : '<path d="M' + fx(B.x0) + ',' + fy(B.y0) + ' L' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(B.x1) + ',' + fy(B.y0) + ' M' + fx(B.x0) + ',' + fy(B.y1) + ' L' + fx(a[2]) + ',' + fy(a[3]) + ' L' + fx(B.x1) + ',' + fy(B.y1) + ' M' + fx(a[0]) + ',' + fy(a[1]) + ' L' + fx(a[2]) + ',' + fy(a[3]) + '" stroke="#1a1e24" stroke-width="1.2" fill="none"/>');
  if (B.balc) balcony(B);
});
// rooftop gardens (the Einzbern great hall: the courtyard of the King's Banquet)
ALL.feats.filter((q) => q.kind === 'court' && q.roof).forEach(courtDraw);
// doors
ALL.lots.forEach((L) => { if (L.door && !L.site) o.push(rc(L.door, '#c8a060')); });
// props
ALL.props.forEach((p) => {
  if (p.kind === 'car') { const C = ['#c8ccd2', '#2a2e36', '#8a2a2a', '#3a5a8a', '#e8e4dc'][p.col]; o.push(rc(p, C, '#111', 0.8)); const v = p.along === 'y'; o.push(rc(v ? { x0: p.x0 + 4, x1: p.x1 - 4, y0: p.y0 + (p.y1 - p.y0) * 0.3, y1: p.y0 + (p.y1 - p.y0) * 0.65 } : { x0: p.x0 + (p.x1 - p.x0) * 0.3, x1: p.x0 + (p.x1 - p.x0) * 0.65, y0: p.y0 + 4, y1: p.y1 - 4 }, '#33404c')); }
  else if (p.kind === 'fountain') { o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="#d8d2c4"/>'); o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r - 6) + '" fill="#5a8ab0"/>'); }
  else if (p.kind === 'bench') o.push(rc(p.horiz ? { x0: p.x - 18, x1: p.x + 18, y0: p.y - 6, y1: p.y + 6 } : { x0: p.x - 6, x1: p.x + 6, y0: p.y - 18, y1: p.y + 18 }, '#7a5a3a'));
  else if (p.kind === 'grave') o.push(rc({ x0: p.x - 10, x1: p.x + 10, y0: p.y - 6, y1: p.y + 6 }, '#b8b4aa', '#5a5850', 0.6));
  else if (p.kind === 'container' && p.stack) { const C2 = ['#a84030', '#3a6a9a', '#c89030', '#4a7a4a', '#7a7e84'][p.col]; o.push(rc({ x0: p.x0 + 3 * p.stack, x1: p.x1 + 3 * p.stack, y0: p.y0 + 3 * p.stack, y1: p.y1 + 3 * p.stack }, '#00000050')); o.push(rc(p, C2, '#1a1a1a', 0.8)); const lx = p.x1 - p.x0 > p.y1 - p.y0; for (let k = 1; k < 8; k++) o.push(lx ? '<path d="M' + fx(p.x0 + (p.x1 - p.x0) * k / 8) + ',' + fy(p.y0 + 2) + ' L' + fx(p.x0 + (p.x1 - p.x0) * k / 8) + ',' + fy(p.y1 - 2) + '" stroke="#00000030" stroke-width=".5"/>' : '<path d="M' + fx(p.x0 + 2) + ',' + fy(p.y0 + (p.y1 - p.y0) * k / 8) + ' L' + fx(p.x1 - 2) + ',' + fy(p.y0 + (p.y1 - p.y0) * k / 8) + '" stroke="#00000030" stroke-width=".5"/>'); if (p.stack > 1) o.push(rc(p, '#ffffff', null, 0, ' opacity="' + (0.06 * p.stack) + '"')); }
  else if (p.kind === 'craneLeg') o.push(rc(p, '#c8a020', '#3a3020', 0.8));
  else if (p.kind === 'light') o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="#3a3c40"/><circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(70) + '" fill="#fff2b0" opacity=".12"/>');
  else if (p.kind === 'lamp') o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(6) + '" fill="#2e3034"/><circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(3) + '" fill="#f4e4a0"/>');
  else if (p.kind === 'flowers') { const FC2 = [['#d8607a', '#f0a0b0'], ['#e0c040', '#f4e08a'], ['#8a6ad0', '#c0a8f0']][p.col || 0]; o.push('<ellipse cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" rx="' + fs_(p.r) + '" ry="' + fs_(p.r * 0.7) + '" fill="#4f7a3a" stroke="#7a6a52" stroke-width=".6"/>'); for (let k = 0; k < 7; k++) o.push('<circle cx="' + fx(p.x + Math.cos(k * 0.9) * p.r * 0.55) + '" cy="' + fy(p.y + Math.sin(k * 0.9) * p.r * 0.38) + '" r="' + fs_(4) + '" fill="' + FC2[k % 2] + '"/>'); }
  else if (p.kind === 'statue') { o.push('<rect x="' + fx(p.x - 26) + '" y="' + fy(p.y - 26) + '" width="' + fs_(52) + '" height="' + fs_(52) + '" fill="#b8b2a4" stroke="#6a665c" stroke-width="1"/>'); o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(14) + '" fill="#e8e4da" stroke="#8a867c" stroke-width="1"/>'); }
  else if (p.kind === 'planter') o.push(rc(p, '#8a8478', '#5a564e', 1));
  else if (p.kind === 'log') { o.push(rc(p, '#6a4a2e', '#3a2818', 0.8)); }
  else if (p.kind === 'stump') o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="#8a6a44" stroke="#4a3420" stroke-width="1"/>');
  else if (p.kind === 'swings') { o.push(rc(p, 'none', '#c83a3a', fs_(4))); }
  else if (p.kind === 'slide') { o.push(rc(p, '#3a7ac8', '#1a3a6a', 0.8)); }
  else if (p.kind === 'climber') o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="none" stroke="#e0a030" stroke-width="' + fs_(4) + '"/>');
  else if (p.kind === 'container') o.push(rc(p, ['#a84030', '#3a6a9a', '#c89030', '#4a7a4a'][p.col], '#1a1a1a', 0.8));
  else if (p.kind === 'ac') o.push(rc(p, '#d8d8d4', '#555', 0.6));
  else if (p.kind === 'laundry') o.push(rc(p, '#e8e8f0'));
  else if (p.kind === 'lantern') { o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="#9a968c" stroke="#5a5650" stroke-width="1"/>'); o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(3) + '" fill="#f0d890"/>'); }
  else if (p.kind === 'komainu') o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="#8a8478" stroke="#3a3630" stroke-width="1"/>');
  else if (p.kind === 'offering') o.push(rc({ x0: p.x - 12, x1: p.x + 12, y0: p.y - 7, y1: p.y + 7 }, '#6a4a2a'));
});
ALL.props.forEach((p) => { if (p.kind === 'pot') o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="#4f8a3e"/>'); else if (p.kind === 'bike') o.push(rc(p, '#2c3440')); else if (p.kind === 'vending') o.push(rc(p, '#c83a3a', '#fff', 0.6)); });
// trees
ALL.trees.forEach((t) => {
  o.push('<circle cx="' + fx(t.x + 5) + '" cy="' + fy(t.y + 5) + '" r="' + fs_(t.r) + '" fill="#00000040"/>');
  if (t.pine) { for (let k = 0; k < 5; k++) { const a = k * 1.256; o.push('<circle cx="' + fx(t.x + Math.cos(a) * t.r * 0.45) + '" cy="' + fy(t.y + Math.sin(a) * t.r * 0.45) + '" r="' + fs_(t.r * 0.55) + '" fill="#24452a"/>'); } o.push('<circle cx="' + fx(t.x) + '" cy="' + fy(t.y) + '" r="' + fs_(t.r * 0.35) + '" fill="#3a6440"/>'); return; }
  o.push('<circle cx="' + fx(t.x) + '" cy="' + fy(t.y) + '" r="' + fs_(t.r) + '" fill="' + (t.dark ? '#1e3324' : t.grove ? '#2f5a2c' : '#3d6e34') + '"/>'); o.push('<circle cx="' + fx(t.x - t.r * 0.3) + '" cy="' + fy(t.y - t.r * 0.3) + '" r="' + fs_(t.r * 0.5) + '" fill="#5a8c48" opacity=".7"/>');
  if (t.sacred) o.push('<circle cx="' + fx(t.x) + '" cy="' + fy(t.y) + '" r="' + fs_(t.r * 0.55) + '" fill="none" stroke="#f0ead8" stroke-width="' + fs_(4) + '" stroke-dasharray="3 3"/>');
});
// gantry cranes overhead: the frame over their legs and the boom reaching out over the water
ALLF.filter((q) => q.kind === 'crane').forEach((q) => { const cx = (q.x0 + q.x1) / 2; o.push(rc({ x0: q.x0 + 8, x1: q.x1 + 8, y0: q.y0 + 8, y1: q.y1 + 8 }, '#00000030')); o.push(rc({ x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y0 + 16 }, '#d8b030', '#3a3020', 0.8)); o.push(rc({ x0: q.x0, x1: q.x1, y0: q.y1 - 16, y1: q.y1 }, '#d8b030', '#3a3020', 0.8)); o.push(rc({ x0: cx - 14, x1: cx + 14, y0: q.y0 - 60, y1: q.y1 + 200 }, '#e0b838', '#3a3020', 0.8)); o.push(rc({ x0: cx - 22, x1: cx + 22, y0: q.y0 + 30, y1: q.y0 + 70 }, '#5a5c62')); });
ALLF.filter((q) => q.kind === 'tgate').forEach((q) => { const dx = q.horiz ? q.w / 2 : 0, dy = q.horiz ? 0 : q.w / 2; [-1, 1].forEach((k) => o.push('<rect x="' + fx(q.x + k * dx - 10) + '" y="' + fy(q.y + k * dy - 10) + '" width="' + fs_(20) + '" height="' + fs_(20) + '" fill="#3a3c40"/>')); o.push('<path d="M' + fx(q.x - dx) + ',' + fy(q.y - dy) + ' L' + fx(q.x) + ',' + fy(q.y) + '" stroke="#e8e4dc" stroke-width="' + fs_(6) + '" stroke-dasharray="' + fs_(14) + ' ' + fs_(10) + '"/>'); });
// features: torii, gates
ALL.feats.forEach((q) => {
  if (q.kind === 'torii') { const c = Math.cos(q.ang), s = Math.sin(q.ang), px = -s * 52, py = c * 52; o.push('<path d="M' + fx(q.x - px) + ',' + fy(q.y - py) + ' L' + fx(q.x + px) + ',' + fy(q.y + py) + '" stroke="#c8322a" stroke-width="' + fs_(12) + '" stroke-linecap="square"/>'); o.push('<path d="M' + fx(q.x - px * 0.8 + c * 14) + ',' + fy(q.y - py * 0.8 + s * 14) + ' L' + fx(q.x + px * 0.8 + c * 14) + ',' + fy(q.y + py * 0.8 + s * 14) + '" stroke="#a8261e" stroke-width="' + fs_(6) + '"/>'); [-0.72, 0.72].forEach((k) => o.push('<circle cx="' + fx(q.x + px * k) + '" cy="' + fy(q.y + py * k) + '" r="' + fs_(8) + '" fill="#2a2a2a"/>')); }
  if (q.kind === 'gate') { const dx = q.horiz ? q.w / 2 : 0, dy = q.horiz ? 0 : q.w / 2; if (q.roofed) { const R = q.horiz ? { x0: q.x - q.w / 2 - 10, x1: q.x + q.w / 2 + 10, y0: q.y - 22, y1: q.y + 22 } : { x0: q.x - 22, x1: q.x + 22, y0: q.y - q.w / 2 - 10, y1: q.y + q.w / 2 + 10 }; o.push(rc({ x0: R.x0 + 4, x1: R.x1 + 4, y0: R.y0 + 4, y1: R.y1 + 4 }, '#00000040')); o.push(rc(R, '#3e4652', '#1a1e24', 1)); o.push(q.horiz ? '<path d="M' + fx(R.x0) + ',' + fy(q.y) + ' L' + fx(R.x1) + ',' + fy(q.y) + '" stroke="#1a1e24" stroke-width="1.2"/>' : '<path d="M' + fx(q.x) + ',' + fy(R.y0) + ' L' + fx(q.x) + ',' + fy(R.y1) + '" stroke="#1a1e24" stroke-width="1.2"/>'); } else o.push('<path d="M' + fx(q.x - dx) + ',' + fy(q.y - dy) + ' L' + fx(q.x + dx) + ',' + fy(q.y + dy) + '" stroke="#4a3a2a" stroke-width="' + fs_(12) + '"/>'); }
  if (q.kind === 'summon') o.push('<circle cx="' + fx(q.x) + '" cy="' + fy(q.y) + '" r="' + fs_(16) + '" fill="none" stroke="#7fc4ee" stroke-width="1.2" stroke-dasharray="2 2"/>');
});
// poles and wires
ALL.poles.forEach((p) => { if (p.prev) o.push('<path d="M' + fx(p.prev.x) + ',' + fy(p.prev.y) + ' L' + fx(p.x) + ',' + fy(p.y) + '" stroke="#1a1a1a" stroke-width=".7" opacity=".6"/>'); });
ALL.poles.forEach((p) => o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + Math.max(1.5, 7 * S) + '" fill="#6a5a48" stroke="#2a2a2a" stroke-width=".5"/>'));
// labels
P.roads.filter((r) => !r.hidden && r.c !== 'path').forEach((r) => { const m = r.line[Math.floor(r.line.length / 2)]; if (m[0] < X0 || m[0] > X1 || m[1] < Y0 || m[1] > Y1) return; o.push('<text x="' + fx(m[0]) + '" y="' + fy(m[1]) + '" fill="#f0ead8" font-size="10" text-anchor="middle" dy="3" stroke="#00000088" stroke-width="2.5" paint-order="stroke">' + r.name + '</text>'); });
P.sites.filter((s) => s.d === did).forEach((s) => o.push('<text x="' + fx(s.x) + '" y="' + fy(s.y - s.h / 2 - 12) + '" fill="#ffe08a" font-size="13" font-weight="700" text-anchor="middle" stroke="#000" stroke-width="3" paint-order="stroke">' + s.name + '</text>'));
(P.open || []).filter((g) => g.d === did || X1 - X0 < 6000).forEach((g) => o.push('<text x="' + fx(g.x) + '" y="' + fy(g.y) + '" fill="#e8f0d8" font-size="11" text-anchor="middle" stroke="#000" stroke-width="3" paint-order="stroke">' + g.name + '</text>'));
o.push('<text x="12" y="20" fill="#fff" font-size="14" font-weight="700" stroke="#000" stroke-width="3" paint-order="stroke">' + (X1 - X0 > 12000 ? 'Fuyuki, all districts. ' + d.name : d.name) + ': ' + T.lots.length + ' lots, ' + T.bld.length + ' buildings, ' + T.trees.length + ' trees; town rules broken: ' + bad.length + '</text>');
o.push('</svg>');
const out = process.argv[3] || path.join(__dirname, '..', 'docs', 'map-' + did + '.svg');
fs.writeFileSync(out, o.join('\n')); console.log('wrote ' + out);
