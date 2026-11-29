// The new Fuyuki, step 4: bakes the built city (buildCity + buildGround, about 5 s) into src/engine/19-fuyuki-data.js,
// so a war never waits for it. Run after changing 16-plan, 17-town, 17b-open or 18-ground: node tools/bake.js
'use strict';
const fs = require('fs'), path = require('path');
const { engineSource } = require('./build.js');
const E = new Function(engineSource() + '\nreturn { PLAN: PLAN, planCheck: planCheck, buildCity: buildCity, buildGround: buildGround, plSmooth: plSmooth, TW: TW, GR: GR };')();
const P = E.PLAN; E.planCheck(P);
const IDS = ['oldtown', 'hill', 'south', 'church', 'outskirts', 'core', 'harbour', 'enzou', 'forest'];
const C = E.buildCity(P, IDS, 7), Gd = E.buildGround(P, C);
const n = (v) => Math.round(v), pts = (a) => a.map((p) => [n(p[0]), n(p[1])]), R4 = (q) => [n(q.x0), n(q.y0), n(q.x1), n(q.y1)];
// copy an object's own fields, rounding numbers and dropping references to other objects (lot, b, prev...)
function flat(o, keep) { const out = {}; Object.keys(o).forEach((k) => { if (keep && keep.indexOf(k) < 0) return; const v = o[k]; if (typeof v === 'number') out[k] = Math.round(v * 10) / 10; else if (typeof v === 'string' || typeof v === 'boolean') out[k] = v; else if (Array.isArray(v) && v.length && Array.isArray(v[0]) && typeof v[0][0] === 'number') out[k] = pts(v); }); return out; }
const all = (k) => [].concat(...IDS.map((id) => C[id][k] || []));
const lots = all('lots'), lotIx = new Map(lots.map((L, i) => [L, i]));
const D = {
  w: P.W, h: P.H, outline: pts(P.outline),
  districts: P.districts.map((d) => ({ id: d.id, name: d.name, kind: d.kind, poly: pts(d.poly) })),
  river: { w: P.river.w, line: pts(P.riverLine) }, lake: P.lake,
  roads: P.roads.map((r) => ({ id: r.id, name: r.name, c: r.c, hw: r.hw, hidden: !!r.hidden, line: pts(r.line), ends: r.ends || null })),
  rail: pts(E.TW.railLine || E.plSmooth(P.rail.pts, true)),
  sites: P.sites.map((s) => flat(s, ['id', 'name', 'kind', 'd', 'x', 'y', 'w', 'h', 'front', 'via'])),
  open: (P.open || []).map((o) => flat(o)), pois: P.pois,
  lots: lots.map((L) => Object.assign({ r: R4(L) }, flat(L, ['face', 'shop', 'site', 'road', 'corner', 'name', 'style']))),
  bld: all('bld').map((B) => Object.assign({ r: R4(B), lot: B.lot ? lotIx.get(B.lot) : -1 }, flat(B, ['roof', 'rc', 'rs', 'rv', 'door', 'name', 'balc', 'face', 'round', 'engaged', 'spire', 'feature', 'landmark', 'site', 'horiz', 'wing']))),
  paths: all('paths').map((q) => Object.assign({ r: R4(q) }, flat(q, ['pad', 'stone', 'under', 'kind', 'feature']))),
  fences: all('fences').map((q) => Object.assign({ r: R4(q) }, flat(q, ['kind', 'roof', 'feature']))),
  trees: all('trees').map((t) => [n(t.x), n(t.y), n(t.r), (t.pine ? 1 : 0) | (t.dark ? 2 : 0) | (t.grove ? 4 : 0) | (t.sacred ? 8 : 0) | (t.planter ? 16 : 0) | (t.wood ? 32 : 0) | (t.fruit ? 64 : 0)]),
  props: all('props').map((p) => flat(p)),
  poles: all('poles').map((p) => [n(p.x), n(p.y), p.prev ? n(p.prev.x) : null, p.prev ? n(p.prev.y) : null]),
  gardens: all('gardens').map((g) => Object.assign({ r: R4(g) }, flat(g, ['parking', 'paddy', 'rows', 'lanes', 'feature']))),
  feats: all('feats').map((q) => { const f = flat(q); if (q.lot && lotIx.has(q.lot)) f.lot = lotIx.get(q.lot); if (q.kind === 'park') { f.poly = pts(q.poly); if (q.stream) f.stream = { pts: pts(q.stream.pts), w: q.stream.w, pond: q.stream.pond }; if (q.bridges) f.bridges = q.bridges.map((b) => flat(b)); if (q.play) f.play = R4(q.play); if (q.loop) f.loop = pts(q.loop); } if (q.kind === 'stream') { f.pts = pts(q.pts); if (q.pond) f.pond = q.pond; } if (q.stair) f.stair = R4(q.stair); return f; }),
  trails: all('trails').map((q) => ({ pts: pts(q.pts), w: q.w, paved: !!q.paved, loop: !!q.loop, feature: q.feature || '' })),
  ground: {
    mats: Gd.mats, sea: pts(Gd.seaPoly),
    walks: Gd.walks.map((w) => ({ road: w.road, hw: w.hw, pts: pts(w.pts) })),
    xwalks: Gd.xwalks.map((z) => flat(z)), stops: Gd.stops.map((z) => flat(z)),
    decks: Gd.decks.map((d) => ({ hw: d.hw, walk: !!d.walk, rail: !!d.rail, pts: pts(d.pts) })),
    banks: Gd.banks.map((b) => ({ side: b.side, pts: pts(b.pts) })), proms: Gd.proms.map((p) => ({ side: p.side, pts: pts(p.pts) })),
    steps: Gd.steps.map((s) => flat(s)),
    coast: Gd.coast.map((r) => ({ kind: r.kind, pts: r.pts.map((p) => [n(p.x), n(p.y), Math.round(p.nx * 1000) / 1000, Math.round(p.ny * 1000) / 1000, n(p.d)]) })),
    rocks: Gd.rocks.map((q) => flat(q)), blocks: Gd.blocks.map((q) => flat(q)), bollards: Gd.bollards.map((q) => [n(q.x), n(q.y)]),
    piers: Gd.piers.map((q) => ({ pts: pts(q.pts), w: q.w, wood: !!q.wood })), shore: Gd.shore
  }
};
// The whole city is built at plan scale and enlarged here by NF_SCALE (owner, Nov 29: everything was a little small
// and cramped): every position, length and width grows; directions, indices and colours stay; people-sized props
// (benches, lamps, cars...) keep their size and only move; trees grow less than the gaps between them, forests fully.
const NF_SCALE = 1.5, S = NF_SCALE;
const KEEP = new Set(['lot', 'rc', 'rv', 'ang', 'tx', 'ty', 'nx', 'ny', 'entrances', 'side', 'a', 'col', 'stack', 'ends', 'mat']);
const GROW = new Set(['container', 'craneLeg', 'log', 'planter', 'swings', 'slide', 'climber', 'fountain', 'statue', 'boulder', 'bush', 'fern']);
function sc(o, key) {
  if (typeof o === 'number') return KEEP.has(key) ? o : Math.round(o * S * 10) / 10;
  if (Array.isArray(o)) return KEEP.has(key) ? o : o.map((v) => sc(v, key));
  if (o && typeof o === 'object') { const out = {}; Object.keys(o).forEach((k) => { out[k] = sc(o[k], k); }); return out; }
  return o;
}
function scProp(p) {
  if (GROW.has(p.kind)) return sc(p);
  const q = Object.assign({}, p);
  if (p.x0 !== undefined) { const cx = (p.x0 + p.x1) / 2, cy = (p.y0 + p.y1) / 2, hx = (p.x1 - p.x0) / 2, hy = (p.y1 - p.y0) / 2; q.x0 = n(cx * S - hx); q.x1 = n(cx * S + hx); q.y0 = n(cy * S - hy); q.y1 = n(cy * S + hy); }
  if (p.x !== undefined) { q.x = n(p.x * S); q.y = n(p.y * S); }
  return q;
}
const D0 = D, DS = sc(Object.assign({}, D0, { trees: [], props: [], ground: Object.assign({}, D0.ground, { coast: [] }) }));
DS.trees = D0.trees.map((t) => [n(t[0] * S), n(t[1] * S), n(t[2] * ((t[3] & 36) ? S : 1.25)), t[3]]);
DS.props = D0.props.map(scProp);
DS.ground.coast = D0.ground.coast.map((r) => ({ kind: r.kind, pts: r.pts.map((p) => [n(p[0] * S), n(p[1] * S), p[2], p[3], n(p[4] * S)]) }));
DS.S = S;
const src = '/* GENERATED by tools/bake.js from the plan (16-plan, 17-town, 17b-open, 18-ground): do not edit by hand. */\nvar FUYUKI_DATA = ' + JSON.stringify(DS) + ';\n';
const out = path.join(__dirname, '..', 'src', 'engine', '19-fuyuki-data.js');
fs.writeFileSync(out, src);
console.log('baked ' + path.relative(process.cwd(), out) + ': ' + Math.round(src.length / 1024) + ' KB, scale ' + S + ' (' + D.bld.length + ' buildings, ' + D.trees.length + ' trees, ' + D.props.length + ' props, ' + D.fences.length + ' fences)');
