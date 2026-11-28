// The new Fuyuki plan (2.0 update 21): runs planCheck on PLAN, prints every broken rule and the base spacing,
// and draws docs/map-plan.svg (roads at their real widths). Usage: node tools/planmap.js [--svg out.svg]
'use strict';
const fs = require('fs'), path = require('path');
const { engineSource } = require('./build.js');
const E = new Function(engineSource() + '\nreturn { PLAN: PLAN, planCheck: planCheck, planStats: planStats, PL_W: PL_W, plSmooth: plSmooth };')();
const P = E.PLAN, bad = E.planCheck(P), st = E.planStats(P);
console.log('rules broken: ' + bad.length); bad.forEach((m) => console.log('  - ' + m));
console.log('closest rival homes ' + st.closest + ', average nearest ' + st.avgNearest + ', roads ' + st.roads);
P.districts.forEach((d) => { if (!d.free) console.log('  ' + d.name.padEnd(26) + ' room for ' + d.room + ' houses (target ' + d.houses + ')'); });
P.sites.forEach((s) => console.log('  ' + s.name.padEnd(18) + ' fronts ' + (s.front || '-') + ' at ' + s.frontD));
const S = 0.1, f = (v) => (v * S).toFixed(1);
const pl = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + f(p[0]) + ',' + f(p[1])).join(' ');
const DC = { forest: '#20382a', manors: '#39402f', fields: '#3b4233', oldtown: '#463d35', suburb: '#433c38', headland: '#2f3e37', business: '#383c46', harbour: '#3a3840' };
const RC = { av: '#b7b2a6', st: '#9c978c', ln: '#857f74', track: '#7a6a52', path: '#b9a98a', stair: '#cdbb92', arcade: '#c9a46a' };
let o = ['<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="920" viewBox="0 -20 1440 920" font-family="Inter,Arial,sans-serif">', '<rect x="0" y="-20" width="1440" height="920" fill="#0e1f30"/>'];
o.push('<path d="' + pl(P.outline) + ' Z" fill="#2d2f2c" stroke="#c9d6e0" stroke-width="2.5"/>');
P.districts.forEach((d) => o.push('<path d="' + pl(d.poly) + ' Z" fill="' + DC[d.kind] + '" stroke="#00000066" stroke-width="1.5"/>'));
// forest texture
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
P.districts.filter((d) => d.kind === 'forest').forEach((d) => { const xs = d.poly.map((p) => p[0]), ys = d.poly.map((p) => p[1]); for (let i = 0; i < 900; i++) { const x = Math.min(...xs) + rnd() * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + rnd() * (Math.max(...ys) - Math.min(...ys)); if (!inPoly(x, y, d.poly)) continue; if (P.roads.some((r) => near(x, y, r.line, r.hw + 70))) continue; if (P.sites.some((s) => Math.abs(x - s.x) < s.w / 2 + 60 && Math.abs(y - s.y) < s.h / 2 + 60)) continue; o.push('<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + (3 + rnd() * 3).toFixed(1) + '" fill="#18301f"/>'); } });
function inPoly(x, y, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function near(x, y, line, d) { for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0; if (Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < d) return true; } return false; }
o.push('<path d="' + pl(P.riverLine) + '" fill="none" stroke="#1b3a55" stroke-width="' + f(P.river.w) + '" stroke-linejoin="round"/>');
o.push('<ellipse cx="' + f(P.lake.x) + '" cy="' + f(P.lake.y) + '" rx="' + f(P.lake.rx) + '" ry="' + f(P.lake.ry) + '" fill="#1e4260"/>');
o.push('<path d="' + pl(E.plSmooth(P.rail.pts, true)) + '" fill="none" stroke="#5a5a62" stroke-width="3" stroke-dasharray="6 3"/>');
['av', 'st', 'track', 'ln', 'arcade', 'stair', 'path'].forEach((c) => P.roads.filter((r) => r.c === c).forEach((r) => {
  const dash = r.c === 'path' ? ' stroke-dasharray="3 4"' : r.c === 'stair' ? ' stroke-dasharray="2 2"' : '';
  o.push('<path d="' + pl(r.line) + '" fill="none" stroke="' + RC[r.c] + '" stroke-width="' + f(E.PL_W[r.c]) + '" stroke-linecap="round" stroke-linejoin="round"' + dash + (r.hidden ? ' opacity=".45"' : '') + '/>');
}));
P.bridges.forEach((b) => o.push('<rect x="' + f(b.x - 260) + '" y="' + f(b.y - (b.rail ? 40 : 120)) + '" width="' + f(520) + '" height="' + f(b.rail ? 80 : 240) + '" fill="none" stroke="#e9e4d3" stroke-width="1.5"/>'));
// open ground, and a preview of ordinary lots along the streets (each district's usual size) to show the scale
(P.open || []).forEach((g) => { o.push('<circle cx="' + f(g.x) + '" cy="' + f(g.y) + '" r="' + f(g.r) + '" fill="#6fae6a33" stroke="#8fd38a" stroke-width="1.5" stroke-dasharray="4 3"/>'); o.push('<text x="' + f(g.x) + '" y="' + f(g.y + 10) + '" fill="#b8e6b0" font-size="10" text-anchor="middle" stroke="#0b121a" stroke-width="3" paint-order="stroke">' + g.name + '</text>'); });
const placed = [];
function freeAt(x, y, d) {
  if (!inPoly(x, y, d.poly)) return false;
  if (P.roads.some((r) => !r.hidden && near(x, y, r.line, r.hw + 30))) return false;
  if (near(x, y, P.riverLine, P.river.w / 2 + 40)) return false;
  if (P.sites.some((s) => Math.abs(x - s.x) < s.w / 2 + 40 && Math.abs(y - s.y) < s.h / 2 + 40)) return false;
  if ((P.open || []).some((g) => Math.hypot(x - g.x, y - g.y) < g.r + 20)) return false;
  return true;
}
P.districts.filter((d) => !d.free).forEach((d) => {
  const [lw, lh] = d.lot;
  P.roads.filter((r) => !r.hidden && ['av', 'st', 'ln'].includes(r.c)).forEach((r) => {
    let acc = 0;
    for (let i = 0; i < r.line.length - 1; i++) {
      const a = r.line[i], b = r.line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      for (let t = acc; t < L; t += lw + 30) {
        const px = a[0] + tx * t, py = a[1] + ty * t;
        [-1, 1].forEach((sd) => {
          const nx = -ty * sd, ny = tx * sd, off = r.hw + 50 + lh / 2, cx = px + nx * off, cy = py + ny * off;
          const pts = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([u, v]) => [cx + tx * u * lw / 2 + nx * v * lh / 2, cy + ty * u * lw / 2 + ny * v * lh / 2]);
          if (!pts.every((q) => freeAt(q[0], q[1], d))) return;
          if (placed.some((q) => Math.hypot(q[0] - cx, q[1] - cy) < Math.min(lw, lh) * 1.05)) return;
          placed.push([cx, cy]);
          o.push('<path d="' + pl(pts.slice(1, 5).sort((p1, p2) => Math.atan2(p1[1] - cy, p1[0] - cx) - Math.atan2(p2[1] - cy, p2[0] - cx))) + ' Z" fill="#e9e4d314" stroke="#e9e4d355" stroke-width="0.8"/>');
        });
      }
      acc = Math.max(0, (acc - L) % (lw + 30));
    }
  });
});
console.log('preview lots placed: ' + placed.length);
const KC = { canon: '#e0b84a', unique: '#c8283a', estate: '#7fc4ee', safe: '#8fd3a8' };
P.sites.forEach((s) => { o.push('<rect x="' + f(s.x - s.w / 2) + '" y="' + f(s.y - s.h / 2) + '" width="' + f(s.w) + '" height="' + f(s.h) + '" fill="' + KC[s.kind] + '33" stroke="' + KC[s.kind] + '" stroke-width="2"/>'); o.push('<text x="' + f(s.x + s.w / 2 + 30) + '" y="' + f(s.y + 40) + '" fill="#fff" font-size="12" font-weight="600" stroke="#0b121a" stroke-width="3" paint-order="stroke">' + s.name + '</text>'); });
P.pois.forEach((p) => { o.push('<path d="M' + f(p.x) + ',' + f(p.y - 60) + ' l6,6 l-6,6 l-6,-6 Z" fill="#d6d0f0" stroke="#0b121a" stroke-width="1.5"/>'); o.push('<text x="' + f(p.x + 90) + '" y="' + f(p.y + 30) + '" fill="#d6d0f0" font-size="10" stroke="#0b121a" stroke-width="3" paint-order="stroke">' + p.name.replace('&', 'and') + '</text>'); });
P.districts.forEach((d) => { const cx = d.poly.reduce((a, p) => a + p[0], 0) / d.poly.length, cy = d.poly.reduce((a, p) => a + p[1], 0) / d.poly.length; o.push('<text x="' + f(cx) + '" y="' + f(cy) + '" fill="#e9e4d3" font-size="14" font-weight="700" letter-spacing="1" opacity=".55" text-anchor="middle">' + d.name.toUpperCase() + '</text>'); });
// legend and scale
o.push('<text x="20" y="-4" fill="#e9e4d3" font-size="13" font-weight="700">Fuyuki, layout plan (step 1): roads at real widths; faint boxes preview ordinary lots at each district&apos;s usual size</text>');
o.push('<text x="20" y="14" fill="' + (bad.length ? '#ff8a8a' : '#8fd3a8') + '" font-size="12">rules broken: ' + bad.length + '   closest rival homes ' + st.closest + ' (target 2200+), average nearest ' + st.avgNearest + '</text>');
let lx = 20; [['av', 'avenue'], ['st', 'street'], ['ln', 'lane'], ['track', 'forest track'], ['stair', 'stair'], ['path', 'footpath'], ['arcade', 'arcade']].forEach(([c, t]) => { o.push('<rect x="' + lx + '" y="876" width="22" height="' + Math.max(3, E.PL_W[c] * S / 2) + '" fill="' + RC[c] + '"/><text x="' + (lx + 28) + '" y="884" fill="#ccc" font-size="11">' + t + '</text>'); lx += 115; });
[['canon', 'canon home'], ['unique', 'unique residence'], ['estate', 'estate'], ['safe', 'safehouse']].forEach(([k, t]) => { o.push('<rect x="' + lx + '" y="874" width="12" height="12" fill="' + KC[k] + '55" stroke="' + KC[k] + '"/><text x="' + (lx + 18) + '" y="884" fill="#ccc" font-size="11">' + t + '</text>'); lx += 120; });
o.push('<path d="M1300,890 L1400,890" stroke="#e9e4d3" stroke-width="2"/><text x="1300" y="884" fill="#ccc" font-size="11">1000 units</text>');
o.push('</svg>');
const out = process.argv.indexOf('--svg') > 0 ? process.argv[process.argv.indexOf('--svg') + 1] : path.join(__dirname, '..', 'docs', 'map-plan.svg');
fs.writeFileSync(out, o.join('\n')); console.log('wrote ' + out);
process.exitCode = bad.length ? 1 : 0;
