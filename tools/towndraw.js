// The new Fuyuki, step 2: builds a district on the plan (buildTown), checks it (townCheck) and draws it close up.
// Usage: node tools/towndraw.js [district] [out.svg] [x0 y0 x1 y1 crop]
'use strict';
const fs = require('fs'), path = require('path');
const { engineSource } = require('./build.js');
const E = new Function(engineSource() + '\nreturn { PLAN: PLAN, planCheck: planCheck, buildTown: buildTown, buildCity: buildCity, townCheck: townCheck, PL_W: PL_W, plSmooth: plSmooth, TW: TW };')();
const did = process.argv[2] || 'oldtown', P = E.PLAN; E.planCheck(P);
const ORDER = ['oldtown', 'hill', 'south', 'church', 'outskirts', 'core', 'harbour', 'enzou', 'forest'];
const ids = ORDER.slice(0, ORDER.indexOf(did) + 1).length ? ORDER.slice(0, ORDER.indexOf(did) + 1) : [did];
const C = E.buildCity(P, ids, 7), T = C[did], bad = E.townCheck(P, T);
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
const rc = (R, fill, stroke, sw, extra) => '<rect x="' + fx(R.x0) + '" y="' + fy(R.y0) + '" width="' + fs_(R.x1 - R.x0) + '" height="' + fs_(R.y1 - R.y0) + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + sw + '"' : '') + (extra || '') + '/>';
let o = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Inter,Arial,sans-serif">'];
o.push('<defs><pattern id="tile" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,3 L6,3" stroke="#00000030" stroke-width="1"/></pattern></defs>');
o.push('<rect width="' + W + '" height="' + H + '" fill="#1d2b20"/>'); o.push('<rect y="' + fy(7900) + '" width="' + W + '" height="' + H + '" fill="#0e1f30"/>');
o.push('<path d="' + pl(P.outline) + ' Z" fill="#4a5a3c"/>');
P.districts.forEach((q) => o.push('<path d="' + pl(q.poly) + ' Z" fill="' + (q.id === did ? '#5a6a48' : '#45523a') + '" stroke="#00000033"/>'));
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#2a5878" stroke-width="' + fs_(P.river.w) + '"/>');
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#9aa79a" stroke-width="' + fs_(P.river.w + 40) + '" opacity=".35"/>');
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#2a5878" stroke-width="' + fs_(P.river.w) + '"/>');
o.push('<ellipse cx="' + fx(P.lake.x) + '" cy="' + fy(P.lake.y) + '" rx="' + fs_(P.lake.rx + 30) + '" ry="' + fs_(P.lake.ry + 30) + '" fill="#7a7a64"/><ellipse cx="' + fx(P.lake.x) + '" cy="' + fy(P.lake.y) + '" rx="' + fs_(P.lake.rx) + '" ry="' + fs_(P.lake.ry) + '" fill="#2a5878"/>');
(P.open || []).filter((g) => !g.rect).forEach((g) => { o.push('<circle cx="' + fx(g.x) + '" cy="' + fy(g.y) + '" r="' + fs_(g.r) + '" fill="' + (g.paved ? '#9a968e' : g.paddy ? '#6a8a5a' : '#6d8a52') + '"/>'); if (g.paddy) for (let k = -g.r + 90; k < g.r; k += 90) { const h2 = Math.sqrt(g.r * g.r - k * k); o.push('<path d="M' + fx(g.x + k) + ',' + fy(g.y - h2) + ' L' + fx(g.x + k) + ',' + fy(g.y + h2) + ' M' + fx(g.x - h2) + ',' + fy(g.y + k) + ' L' + fx(g.x + h2) + ',' + fy(g.y + k) + '" stroke="#8a7a52" stroke-width="' + fs_(10) + '"/>'); } });
// the railway: ballast, sleepers and two rails
{ const rl = E.plSmooth(P.rail.pts, true); o.push('<path d="' + pl(rl) + '" fill="none" stroke="#6a645a" stroke-width="' + fs_(60) + '"/>'); o.push('<path d="' + pl(rl) + '" fill="none" stroke="#4a3a2a" stroke-width="' + fs_(44) + '" stroke-dasharray="' + fs_(6) + ' ' + fs_(10) + '"/>'); [-11, 11].forEach((k) => o.push('<path d="' + pl(rl.map((p, i) => { const q = rl[Math.min(i + 1, rl.length - 1)], pr = rl[Math.max(i - 1, 0)], dx = q[0] - pr[0], dy = q[1] - pr[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * k, p[1] + dx / L * k]; })) + '" fill="none" stroke="#b8bcc0" stroke-width="' + Math.max(0.8, 3 * S) + '"/>')); }
// lots (yards), gardens
ALL.gardens.forEach((G) => { if (G.parking) { o.push(rc(G, '#56585c')); for (let k = G.x0 + 10; k < G.x1 - 8; k += 26) o.push('<path d="M' + fx(k) + ',' + fy(G.y0 + 6) + ' L' + fx(k) + ',' + fy(G.y0 + 40) + ' M' + fx(k) + ',' + fy(G.y1 - 40) + ' L' + fx(k) + ',' + fy(G.y1 - 6) + '" stroke="#d8d4c8" stroke-width=".7"/>'); return; } if (G.paddy) { o.push(rc(G, '#6a8a5a', '#8a7a52', 1.2)); return; } o.push(rc(G, '#6b5a3a')); const h = G.rows === 'h'; for (let k = 14; k < (h ? G.y1 - G.y0 : G.x1 - G.x0) - 8; k += 18) o.push(h ? '<path d="M' + fx(G.x0 + 8) + ',' + fy(G.y0 + k) + ' L' + fx(G.x1 - 8) + ',' + fy(G.y0 + k) + '" stroke="#7d9a4e" stroke-width="' + fs_(8) + '"/>' : '<path d="M' + fx(G.x0 + k) + ',' + fy(G.y0 + 8) + ' L' + fx(G.x0 + k) + ',' + fy(G.y1 - 8) + '" stroke="#7d9a4e" stroke-width="' + fs_(8) + '"/>'); });
ALL.lots.forEach((L) => o.push(rc(L, L.shop ? '#8a8478' : L.site ? '#7d8a5c' : '#6f8456')));
// roads: verge, asphalt, centre line on streets
const RC = { av: '#4a4c50', st: '#505256', ln: '#5c5a56', arcade: '#a89878', track: '#6a5a44', path: '#b9a98a', stair: '#cdbb92' };
P.roads.filter((r) => !r.hidden).forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#8d8a80" stroke-width="' + fs_(E.PL_W[r.c] + 2 * E.TW.verge) + '" stroke-linecap="round" stroke-linejoin="round"/>'));
P.roads.filter((r) => !r.hidden).forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="' + RC[r.c] + '" stroke-width="' + fs_(E.PL_W[r.c]) + '" stroke-linecap="' + (r.c === 'arcade' ? 'butt' : 'round') + '" stroke-linejoin="round"/>'));
P.roads.filter((r) => r.c === 'stair').forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#8a7a5a" stroke-width="' + fs_(E.PL_W[r.c] - 10) + '" stroke-dasharray="' + fs_(4) + ' ' + fs_(12) + '"/>'));
P.roads.filter((r) => r.c === 'av' || r.c === 'st').forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#d8d0b0" stroke-width="1" stroke-dasharray="8 8" opacity=".7"/>'));
// turning circles where a lane ends at nothing in particular
P.roads.filter((r) => !r.hidden && r.c === 'ln' && r.ends).forEach((r) => [0, 1].forEach((k) => { if (r.ends[k] !== 'site') return; const e = r.line[k ? r.line.length - 1 : 0]; if (P.sites.some((s) => Math.abs(e[0] - s.x) < s.w / 2 + 120 && Math.abs(e[1] - s.y) < s.h / 2 + 120)) return; o.push('<circle cx="' + fx(e[0]) + '" cy="' + fy(e[1]) + '" r="' + fs_(E.PL_W[r.c] / 2 + 60) + '" fill="#8d8a80"/><circle cx="' + fx(e[0]) + '" cy="' + fy(e[1]) + '" r="' + fs_(E.PL_W[r.c] / 2 + 30) + '" fill="' + RC[r.c] + '"/>'); }));
// gravel grounds and decks, then paths
ALL.feats.filter((q) => q.kind === 'gravel').forEach((q) => o.push(rc(q, '#cfc7b4')));
ALL.feats.filter((q) => q.kind === 'court').forEach((q) => { o.push(rc(q, '#6e8e58')); const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2; o.push(rc({ x0: cx - 14, x1: cx + 14, y0: q.y0, y1: q.y1 }, '#d8cfb8')); o.push(rc({ x0: q.x0, x1: q.x1, y0: cy - 14, y1: cy + 14 }, '#d8cfb8')); o.push('<circle cx="' + fx(cx) + '" cy="' + fy(cy) + '" r="' + fs_(40) + '" fill="#d8cfb8"/>'); });
P.roads.filter((r) => r.hidden).forEach((r) => o.push('<path d="' + pl(r.line) + '" fill="none" stroke="#6e6248" stroke-width="' + fs_(E.PL_W[r.c]) + '" stroke-linecap="round" opacity=".8"/>'));
ALL.feats.filter((q) => q.kind === 'cave').forEach((q) => { [[-90, -20, 60], [80, -30, 55], [0, -70, 70], [-40, 40, 40], [60, 40, 38]].forEach(([dx, dy, rr]) => o.push('<circle cx="' + fx(q.x + dx) + '" cy="' + fy(q.y + dy) + '" r="' + fs_(rr) + '" fill="#6a665e" stroke="#3a3832" stroke-width="1"/>')); o.push('<ellipse cx="' + fx(q.x) + '" cy="' + fy(q.y) + '" rx="' + fs_(48) + '" ry="' + fs_(30) + '" fill="#0c0c0e"/>'); o.push('<text x="' + fx(q.x) + '" y="' + fy(q.y + 70) + '" fill="#e8e0c8" font-size="10" text-anchor="middle" stroke="#000" stroke-width="2.5" paint-order="stroke">Great Cavern</text>'); });
ALL.feats.filter((q) => q.kind === 'paved').forEach((q) => o.push(rc(q, '#a8a49c')));
ALL.feats.filter((q) => q.kind === 'schoolyard').forEach((q) => { o.push(rc(q, '#b89a72')); const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2, rx = (q.x1 - q.x0) / 2 - 30, ry = (q.y1 - q.y0) / 2 - 30; o.push('<ellipse cx="' + fx(cx) + '" cy="' + fy(cy) + '" rx="' + fs_(rx) + '" ry="' + fs_(ry) + '" fill="none" stroke="#f0e8d8" stroke-width="' + fs_(5) + '"/>'); o.push('<ellipse cx="' + fx(cx) + '" cy="' + fy(cy) + '" rx="' + fs_(rx - 30) + '" ry="' + fs_(ry - 30) + '" fill="none" stroke="#f0e8d8" stroke-width="' + fs_(3) + '"/>'); });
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
  if (B.roof === 'castle') { o.push(rc({ x0: B.x0 + 8, x1: B.x1 - 8, y0: B.y0 + 8, y1: B.y1 - 8 }, c2)); for (let k = B.x0; k < B.x1; k += 24) o.push(rc({ x0: k, x1: k + 12, y0: B.y0, y1: B.y0 + 8 }, '#4a4c52')); [[B.x0, B.y0], [B.x1, B.y0], [B.x0, B.y1], [B.x1, B.y1]].forEach(([cx, cy]) => o.push('<circle cx="' + fx(cx) + '" cy="' + fy(cy) + '" r="' + fs_(34) + '" fill="#5a5c62" stroke="#2a2c30" stroke-width="1"/><circle cx="' + fx(cx) + '" cy="' + fy(cy) + '" r="' + fs_(14) + '" fill="#3a4a6a"/>')); return; }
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
// doors
ALL.lots.forEach((L) => { if (L.door && !L.site) o.push(rc(L.door, '#c8a060')); });
// props
ALL.props.forEach((p) => {
  if (p.kind === 'car') { const C = ['#c8ccd2', '#2a2e36', '#8a2a2a', '#3a5a8a', '#e8e4dc'][p.col]; o.push(rc(p, C, '#111', 0.8)); const v = p.along === 'y'; o.push(rc(v ? { x0: p.x0 + 4, x1: p.x1 - 4, y0: p.y0 + (p.y1 - p.y0) * 0.3, y1: p.y0 + (p.y1 - p.y0) * 0.65 } : { x0: p.x0 + (p.x1 - p.x0) * 0.3, x1: p.x0 + (p.x1 - p.x0) * 0.65, y0: p.y0 + 4, y1: p.y1 - 4 }, '#33404c')); }
  else if (p.kind === 'fountain') { o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r) + '" fill="#d8d2c4"/>'); o.push('<circle cx="' + fx(p.x) + '" cy="' + fy(p.y) + '" r="' + fs_(p.r - 6) + '" fill="#5a8ab0"/>'); }
  else if (p.kind === 'bench') o.push(rc(p.horiz ? { x0: p.x - 18, x1: p.x + 18, y0: p.y - 6, y1: p.y + 6 } : { x0: p.x - 6, x1: p.x + 6, y0: p.y - 18, y1: p.y + 18 }, '#7a5a3a'));
  else if (p.kind === 'grave') o.push(rc({ x0: p.x - 10, x1: p.x + 10, y0: p.y - 6, y1: p.y + 6 }, '#b8b4aa', '#5a5850', 0.6));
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
(P.open || []).filter((g) => g.d === did).forEach((g) => o.push('<text x="' + fx(g.x) + '" y="' + fy(g.y) + '" fill="#e8f0d8" font-size="11" text-anchor="middle" stroke="#000" stroke-width="3" paint-order="stroke">' + g.name + '</text>'));
o.push('<text x="12" y="20" fill="#fff" font-size="14" font-weight="700" stroke="#000" stroke-width="3" paint-order="stroke">' + (X1 - X0 > 12000 ? 'Fuyuki, all districts. ' + d.name : d.name) + ': ' + T.lots.length + ' lots, ' + T.bld.length + ' buildings, ' + T.trees.length + ' trees; town rules broken: ' + bad.length + '</text>');
o.push('</svg>');
const out = process.argv[3] || path.join(__dirname, '..', 'docs', 'map-' + did + '.svg');
fs.writeFileSync(out, o.join('\n')); console.log('wrote ' + out);
