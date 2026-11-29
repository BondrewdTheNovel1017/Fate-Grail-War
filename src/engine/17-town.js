/* ---- the new Fuyuki, step 2 (2.0 update 21): building a district on the plan.
   buildTown(P, did, seed) cuts lots along the district's roads (each lot's front on its road, behind a verge for poles),
   puts a building on each (houses with a front yard, an L wing now and then; shops in rows on avenues and the arcade),
   a door on the side that faces the road and a path from it to the street, a fence, hedge or wall around the lot with a
   gate where the path leaves, trees in yards, props by the doors, poles along the lanes, and gardens and groves in the
   block interiors. Canon homes and plots get their own buildings (TW_SITE). Everything is an axis-aligned rectangle
   or circle so the engine's collision keeps working. townCheck(P, T) lists every broken rule. ---- */
var TW = { rail: 40, bank: 100, verge: 30, poleGap: 330, minDepth: 155, minShop: 110, minW: 150, houseMin: 100 };
var TW_KIND = {
  forest: { forest: true, fy: [0, 0], fence: ['wall'] },
  business: { allShop: true, shop: [280, 420], shopDepth: [300, 440], shopSide: [18, 40], shopFy: 34, shopRoof: 'office', interior: 'infill', streetTrees: 180, house: [280, 420], depth: [220, 320], fy: [30, 40], side: [20, 40], lwing: 0, tree: 0, fence: ['wall'], roof: 'office' },
  harbour: { shopOn: ['av'], shopRoof: 'flat', shop: [160, 230], shopDepth: [160, 200], roadStyle: { harbour_rd: 'warehouse', dock_ln: 'warehouse', soko_ln: 'warehouse', tank_st: 'warehouse', kura_ln: 'warehouse' }, yards: true, warehouse: [320, 460], warehouseDepth: [260, 340], interior: 'lawn', streetTrees: 220, roofCols: 0, car: 0.5, house: [240, 330], depth: [210, 290], fy: [40, 70], side: [20, 36], lwing: 0.2, tree: 0.6, fence: ['fence', 'wall', 'hedge'], roof: 'apt' },
  headland: { shopOn: [], roofCols: 5, car: 0.5, house: [260, 340], depth: [220, 300], fy: [50, 90], side: [24, 44], lwing: 0.3, tree: 0.9, trees: [1, 3], fence: ['hedge', 'stone', 'wall'], roof: 'modern', interior: 'lawn' },
  fields: { shopOn: [], yard: 'farm', greenhouses: 0.18, car: 0.4, house: [280, 380], depth: [300, 380], minDepth: 230, bd: [150, 200], houseMin: 120, fy: [60, 100], side: [30, 50], lwing: 0.5, tree: 0.9, trees: [1, 3], fence: ['hedge', 'fence', 'hedge'], roof: 'kawara', interior: 'fields' },
  suburb: { shopOn: ['av'], cornerShop: 3, yard: 'suburb', interior: 'lawn', shopRoof: 'flat', shop: [150, 210], shopDepth: [150, 190], roofCols: 5, car: 0.55, house: [220, 300], depth: [190, 250], fy: [40, 80], side: [16, 32], lwing: 0.3, tree: 0.75, fence: ['wall', 'hedge', 'hedge', 'fence', 'wall'], roof: 'modern' },
  manors: { shops: false, yard: 'villa', roofCols: 5, car: 0.6, house: [330, 430], depth: [290, 360], minDepth: 250, bd: [170, 220], houseMin: 150, fy: [80, 120], side: [34, 60], lwing: 0.45, tree: 1, trees: [2, 4], fence: ['stone', 'hedge', 'iron', 'hedge', 'stone'], roof: 'modern', interior: 'woods' },
  oldtown: { shopRoof: 'machiya', roofCols: 5, car: 0.4, house: [210, 290], depth: [190, 250], shop: [130, 190], shopDepth: [150, 190], fy: [40, 70], side: [16, 32], lwing: 0.35, tree: 0.6, fence: ['wall', 'wall', 'wall', 'hedge', 'fence'], roof: 'modern' }
};
// the beach at Miyama South stays open: no lots on the sand behind the shore line
function twBeach(P, x, y) { var B = GR_COAST.beach; if (x < B[0] - 40 || x > B[1] + 40) return false; return plLineD(x, y, P.outline.slice(GR_COAST.from, GR_COAST.to + 1)) < GR.beach + 30; }
function twRng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function twBetween(r, a) { return a[0] + r() * (a[1] - a[0]); }
function twOverlap(a, b, pad) { pad = pad || 0; return a.x0 < b.x1 + pad && a.x1 > b.x0 - pad && a.y0 < b.y1 + pad && a.y1 > b.y0 - pad; }
function twRectPts(R, step) { var o = []; for (var x = R.x0; x <= R.x1 + 0.1; x += step) o.push([x, R.y0], [x, R.y1]); for (var y = R.y0; y <= R.y1 + 0.1; y += step) o.push([R.x0, y], [R.x1, y]); o.push([(R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2]); return o; }
// where a road's centre line crosses the vertical line x (or horizontal line y), nearest to `near`
function twRoadAt(line, v, axis, near) {
  var best = null;
  for (var i = 0; i < line.length - 1; i++) {
    var a = line[i], b = line[i + 1], u0 = axis ? a[1] : a[0], u1 = axis ? b[1] : b[0];
    if ((v < Math.min(u0, u1)) || (v > Math.max(u0, u1)) || u0 === u1) continue;
    var t = (v - u0) / (u1 - u0), w = axis ? a[0] + (b[0] - a[0]) * t : a[1] + (b[1] - a[1]) * t;
    if (best === null || Math.abs(w - near) < Math.abs(best - near)) best = w;
  }
  return best;
}
// canon homes and plots: hand-placed buildings inside their lot (offsets from the lot centre), gate side toward the front road
var TW_SITE = {
  /* Ryuudou Temple (owner's reference, Nov 29: the precinct seen from above). A square precinct inside a tile-capped wall,
     deep in the woods with the lake behind it. The mountain gate at the head of the long stair; a straight stone way across
     the white gravel court to the main hall on its stone platform, a long hall across its back; a wall across the precinct
     behind it, crossed by a covered corridor, and the monks' compound beyond: the L-shaped quarters, a hall, a gabled
     building and a small one, round a second gravel court; a closed back gate toward the lake. Groves of conifers fill
     both sides inside the wall and frame the main hall. The main hall is the summoning spot. */
  temple: {
    wall: 'tsuiji', roofedGate: true, gate: 0, gateW: 90, entry: 70,
    bld: [
      { x: 0, y: 0, w: 240, h: 140, roof: 'kawara', door: true, name: 'main hall', summon: true },
      { x: 0, y: -95, w: 420, h: 50, roof: 'kawara', name: 'back hall' },
      { x: -150, y: -240, w: 340, h: 70, roof: 'kawara', name: 'quarters' },
      { x: -290, y: -186, w: 60, h: 38, roof: 'kawara', name: 'quarters wing' },
      { x: 90, y: -200, w: 120, h: 60, roof: 'kawara', name: 'study hall' },
      { x: 230, y: -255, w: 70, h: 50, roof: 'kawara', name: 'bell house' },
      { x: 280, y: -193, w: 90, h: 60, roof: 'kawara', rs: 'gable', name: 'storehouse' }
    ],
    paved: [{ x: 0, y: 15, w: 340, h: 190 }, { x: 0, y: 182, w: 80, h: 226 }, { x: 0, y: -140, w: 660, h: 30 }],
    gravel: [{ x: 0, y: 180, w: 640, h: 220 }, { x: 0, y: -228, w: 660, h: 130 }],
    walls: [[-330, -160, -34, -160], [34, -160, 330, -160], [-330, -160, -330, -295], [330, -160, 330, -295]],
    gates: [[-120, -295, 60], [0, -160, 68]],
    props: [['lantern', -62, 150, 10], ['lantern', 62, 150, 10], ['lantern', -62, 215, 10], ['lantern', 62, 215, 10], ['lantern', -62, 270, 10], ['lantern', 62, 270, 10], ['offering', 0, 100, 10]],
    grove: [{ x: -418, y: 0, w: 164, h: 580, gap: 46, r: 22, pine: true }, { x: 418, y: 0, w: 164, h: 580, gap: 46, r: 22, pine: true },
      { x: -255, y: 0, w: 150, h: 120, gap: 50, r: 20, pine: true }, { x: 255, y: 0, w: 150, h: 120, gap: 50, r: 20, pine: true }]
  },
  /* The Einzbern castle (owner's reference, Nov 29: a French chateau). The long main body under slate roofs, a great round
     tower at its left front corner and a narrower one at the right, the tall pavilion of the grand hall standing forward
     right of centre with the doors at its foot; a stone terrace across the whole front with its steps at the right end,
     a gravel forecourt down to the gate. The grand staircase at the far end of the hall climbs to the roof garden behind:
     the walled courtyard of the King's Banquet (`roofCourt`) on the flat roof of the garden block. Low outbuildings stand
     at the back corners. */
  einzbern: {
    wall: 'stone', roofedGate: true, gate: 60, gateW: 110, entry: 200,
    bld: [
      // the grand hall: the pavilion forward of the main body; the summoning spot is in the hall
      { x: 60, y: 150, w: 170, h: 100, roof: 'slate', door: true, name: 'grand hall', summon: true },
      { x: 22, y: 20, w: 574, h: 160, roof: 'slate', name: 'main body' },
      { x: -268, y: 108, w: 150, h: 150, roof: 'slate', round: true, engaged: true, name: 'great tower' },
      { x: 308, y: 104, w: 110, h: 110, roof: 'slate', round: true, engaged: true, name: 'east tower' },
      // the block whose flat roof is the walled garden of the King's Banquet
      { x: 0, y: -250, w: 380, h: 380, roof: 'terrace', name: 'garden block' },
      { x: -420, y: -250, w: 160, h: 220, roof: 'slate', name: 'outbuilding' },
      { x: 400, y: -300, w: 160, h: 200, roof: 'slate', name: 'outbuilding' }
    ],
    // square, like the old courtyard, so its four flower lawns are even squares
    roofCourt: [{ x: 0, y: -250, w: 344, h: 344, walls: true, doorW: 80 }],
    paved: [{ x: 22, y: 232, w: 760, h: 64 }, { x: 440, y: 232, w: 70, h: 40 }],
    gravel: [{ x: 60, y: 357, w: 170, h: 186 }],
    lawn: [{ x: -200, y: 357, w: 340, h: 166 }, { x: 320, y: 357, w: 300, h: 166 }],
    props: [['dormer', -200, 85, 14], ['dormer', -120, 85, 14], ['dormer', 170, 85, 14], ['dormer', 240, 85, 14], ['chimney', -230, -20, 12], ['chimney', 270, -30, 12], ['chimney', 0, -40, 10]],
    trees: [[-500, 380, 26], [500, 380, 26], [-500, 100, 22], [500, 100, 22], [-480, -420, 22], [260, -420, 18], [500, -110, 20], [-500, -60, 20]]
  },
  /* Kotomine Church on the headland (owner's reference, Nov 29): a white Gothic church facing the forecourt (open ground,
     twForecourt: stone paving, lawns and the statue of the Virgin, where Archer and Lancer fought). The tall nave with lower
     aisles either side, the bell tower with its spire at the centre of the front over the doors, clipped hedges along the
     front either side; the priest's residence behind, cypresses along the stone wall. The summoning was done in the nave. */
  church: {
    wall: 'stone', gate: 0, gateW: 96, entry: 270,
    bld: [
      { x: 0, y: 70, w: 180, h: 300, roof: 'chapel', name: 'nave', summon: true },
      { x: -130, y: 80, w: 80, h: 260, roof: 'chapel', name: 'aisle' },
      { x: 130, y: 80, w: 80, h: 260, roof: 'chapel', name: 'aisle' },
      { x: 0, y: 245, w: 80, h: 50, roof: 'chapel', door: true, name: 'bell tower', spire: true },
      { x: 220, y: -150, w: 150, h: 170, roof: 'slate', name: 'residence' }
    ],
    gravel: [{ x: 200, y: -45, w: 60, h: 40 }],
    props: [['bush', -110, 245, 16], ['bush', -150, 250, 16], ['bush', -190, 255, 16], ['bush', -230, 258, 16], ['bush', 110, 245, 16], ['bush', 150, 250, 16], ['bush', 190, 255, 16], ['bush', 230, 258, 16]],
    trees: [[-275, -250, 20, 1], [-275, -130, 20, 1], [-275, -10, 20, 1], [-275, 110, 20, 1], [275, 20, 20, 1], [275, 140, 20, 1], [-120, -150, 24], [-200, -60, 22], [100, -200, 20]]
  },
  /* Homurahara Academy (owner's references, Nov 29): the gate opens on the wide schoolyard of bare earth with its track;
     the long main building faces it, a second building parallel behind joined by a corridor, the gym to the right. In the
     right front corner the archery range: the archery hall opening onto a lawn, the target shed at the far end and a
     roofed walkway along the side. */
  academy: {
    wall: 'fence', gate: -80, gateW: 120, entry: 0,
    bld: [
      { x: -75, y: -60, w: 730, h: 120, roof: 'school', door: true, name: 'main building' },
      { x: -60, y: -260, w: 640, h: 110, roof: 'school', name: 'north building' },
      { x: -300, y: -162, w: 30, h: 84, roof: 'corridor', name: 'corridor' },
      { x: 400, y: -60, w: 200, h: 260, roof: 'gym', name: 'gym' },
      { x: 410, y: 115, w: 180, h: 60, roof: 'dojo', name: 'archery hall' },
      { x: 405, y: 385, w: 170, h: 30, roof: 'kawara', rs: 'gable', name: 'target shed' },
      { x: 507, y: 257, w: 14, h: 224, roof: 'corridor', name: 'walkway' }
    ],
    yard: [{ x: -80, y: 230, w: 720, h: 340 }],
    turf: [{ x: 405, y: 257, w: 170, h: 220 }],
    earth: [{ x: 405, y: 361, w: 170, h: 18 }],
    pathUnder: true,
    trees: [[-500, -400, 24], [-500, -280, 24], [-500, -160, 24], [-500, -40, 24], [-500, 80, 22], [-500, 200, 22], [-500, 320, 22], [-300, -395, 22], [-100, -395, 20], [100, -395, 22], [300, -395, 22], [480, -395, 20], [480, -230, 20]]
  },
  /* Fuyuki Station: the station building facing its forecourt, the covered platform behind on the line. */
  station: {
    wall: 'none', gate: 0, gateW: 200, entry: 160,
    bld: [
      { x: 0, y: 60, w: 520, h: 200, roof: 'station', door: true, name: 'station' },
      { x: 0, y: -180, w: 620, h: 56, roof: 'canopy', name: 'platform' }
    ],
    paved: [{ x: 0, y: 210, w: 520, h: 96 }]
  },
  /* The Mackenzie house: the old couple's two-storey Western-style home in Miyama, a garden all round. */
  mackenzie: {
    wall: 'hedge', gate: 0, gateW: 50, entry: 55,
    bld: [{ x: 0, y: -20, w: 220, h: 150, roof: 'modern', rc: 2, rs: 'gable', door: true, name: 'house', summon: true }],
    trees: [[-140, -110, 20], [140, -110, 22], [-140, 100, 18], [130, 100, 18]]
  },
  /* The Uryuu house: an old family home behind a wall, and the storehouse at the back where the summoning circle was drawn. */
  uryuu: {
    wall: 'wall', gate: -50, gateW: 56, entry: 90,
    bld: [
      { x: -50, y: 20, w: 260, h: 140, roof: 'kawara', door: true, name: 'house' },
      { x: 140, y: -70, w: 90, h: 100, roof: 'kura', name: 'storehouse', summon: true }
    ],
    trees: [[-170, -110, 20, 1], [40, -120, 18], [170, 110, 20], [-180, 120, 16]]
  },
  /* The Tohsaka mansion (owner's reference, Nov 29): a dark Western house of the early 1900s under a hipped roof of slate
     shingles, two tall chimneys; the main block with a bay window standing forward on the front, a lower half-timbered
     wing to the left with the entrance porch in the angle between them; tall pines round the house, a gravel drive from
     the iron gate to the porch, lawn on the garden side. The workshop is below (the summoning spot). */
  tohsaka: {
    wall: 'iron', gate: -90, gateW: 76, entry: 79,
    bld: [
      { x: 25, y: -40, w: 290, h: 170, roof: 'shingle', name: 'mansion', summon: true },
      { x: 60, y: 70, w: 90, h: 50, roof: 'shingle', name: 'bay' },
      { x: -181, y: 0, w: 118, h: 120, roof: 'shingle', rs: 'gable', name: 'west wing' },
      { x: -90, y: 62, w: 56, h: 34, roof: 'shingle', door: true, name: 'porch' }
    ],
    gravel: [{ x: -90, y: 145, w: 90, h: 130 }],
    lawn: [{ x: 90, y: 150, w: 300, h: 110 }, { x: 20, y: -170, w: 380, h: 60 }],
    props: [['chimney', -40, -70, 11], ['chimney', 120, -25, 12], ['flowers', 0, 115, 26, 0], ['flowers', 160, 115, 26, 0], ['flowers', -165, 85, 22, 2], ['flowers', 215, 60, 22, 1]],
    trees: [[-200, 130, 30, 1], [150, 150, 26, 1], [228, -30, 30, 1], [-230, -150, 24], [0, -175, 26, 1], [200, -170, 22], [-235, 185, 18]]
  },
  /* The Matou house (owner's reference, Nov 29): a gloomy mansion of dark brick under slate roofs with dormers and stacks
     of chimneys. A slim round turret with a conical roof at its left front corner, the entrance in a bowed bay at the centre,
     and on the right, as you face it, the great round conservatory with a glass roof; ivy and bare trees, a paved walk to
     the door on the left, a lawn on the right, a back wing. The worm pit lies beneath (the summoning spot). */
  matou: {
    wall: 'stone', gate: -60, gateW: 64, entry: 76,
    bld: [
      { x: -10, y: -40, w: 240, h: 160, roof: 'gothic', name: 'mansion', summon: true },
      { x: -128, y: 32, w: 70, h: 70, roof: 'gothic', round: true, engaged: true, name: 'turret' },
      { x: -30, y: 58, w: 90, h: 36, roof: 'gothic', door: true, name: 'entrance' },
      { x: 128, y: 0, w: 112, h: 112, roof: 'glass', round: true, engaged: true, name: 'conservatory' },
      { x: -60, y: -160, w: 160, h: 70, roof: 'gothic', name: 'back wing' }
    ],
    paved: [{ x: -60, y: 110, w: 220, h: 60 }],
    lawn: [{ x: -160, y: 175, w: 180, h: 60 }, { x: 120, y: 165, w: 240, h: 90 }],
    props: [['chimney', -100, -60, 12], ['chimney', 30, -90, 12], ['chimney', 50, -95, 10], ['bush', -100, 92, 14], ['bush', 60, 95, 14], ['bush', 95, 120, 14], ['bush', -235, 120, 16], ['bush', -235, 60, 14], ['bush', 235, 100, 16], ['bush', 235, -60, 15], ['bush', -200, -190, 16], ['bush', 150, -190, 14]],
    // both sides of the house stay clear: the ways round to the back garden
    trees: [[-150, 196, 14, 0, 1], [150, 195, 18, 0, 1], [-240, -170, 20, 0, 1], [200, -170, 22, 0, 1], [60, -190, 16, 0, 1]]
  },
  // the Emiya residence from the owner's reference (Nov 29), written as seen from Ura Lane (the lot faces north, so the
  // spec's x runs east to west): a tile-capped wall with the roofed gate right of centre; the main house behind a
  // front yard of shrubs, its entrance porch facing the gate; a two-storey wing on its left and a cluster of older
  // wings beyond, the front-left corner a dense grove; a wing reaching back on the right along a corridor; behind the
  // house an open yard of bare earth with the dojo at the back and the storehouse in the back-left corner. No pond.
  emiya: {
    wall: 'tsuiji', roofedGate: true, gate: 50, gateW: 96, entry: 195, sideGates: [[-1, 110, 96]],
    bld: [
      { x: 50, y: 75, w: 330, h: 160, roof: 'kawara', door: true, name: 'main house' },
      { x: 20, y: 175, w: 80, h: 40, roof: 'kawara', rs: 'gable', name: 'entrance' },
      { x: -185, y: 70, w: 138, h: 150, roof: 'kawara', rs: 'gable', name: 'west wing' },
      // (owner, Nov 29: the annex on the right came out, so there is room to walk round the estate)
      { x: 227, y: 20, w: 22, h: 20, roof: 'corridor', name: 'corridor' },
      { x: 280, y: -50, w: 100, h: 110, roof: 'kawara', name: 'back wing' },
      { x: -60, y: -212, w: 230, h: 90, roof: 'dojo', name: 'dojo' },
      { x: -320, y: -210, w: 110, h: 80, roof: 'kura', name: 'storehouse', summon: true }
    ],
    decks: [{ x: 50, y: -14, w: 300, h: 18 }],
    earth: [{ x: -20, y: -95, w: 470, h: 150 }, { x: 200, y: -200, w: 170, h: 100 }],
    gravel: [{ x: 50, y: 227, w: 150, h: 64 }],
    // the dense grove in the front-left corner
    // (owner, Nov 29: the estate was too cluttered to get out of) a lighter grove along the front wall, open beneath
    trees: [[-385, 225, 22, 1], [-330, 232, 20, 1], [-270, 226, 23, 1], [-205, 232, 20, 1], [-150, 225, 21, 1], [-360, 185, 18, 1], [-240, 188, 19, 1],
      // the right-hand side is the way round to the back yard: keep it clear
      [300, 200, 20, 1], [330, 230, 18, 1], [100, -235, 16], [150, -205, 18], [-220, -130, 18, 0, 0, 1]],
    // stepping stones from the veranda to the dojo and the storehouse, the woodpile, a washing line, lanterns, shrubs
    props: [['lantern', 150, 230, 9], ['lantern', -60, 225, 9], ['lantern', 120, -55, 8],
      ['step', 10, -45, 12], ['step', -15, -75, 11], ['step', -40, -105, 12], ['step', -60, -135, 11],
      ['step', -120, -42, 12], ['step', -150, -68, 11], ['step', -178, -92, 12],
      ['woodpile', -220, -222, 22], ['clothesline', 150, -120, 60],
      ['bush', 160, 185, 14], ['bush', 190, 215, 12], ['bush', -70, 178, 12], ['bush', 120, 205, 10], ['bush', -30, 240, 10]]
  }
};
function buildTown(P, did, seed, shared) {
  if (!P.sites[0].front) planCheck(P);
  var d = P.districts.filter(function (q) { return q.id === did; })[0], K = TW_KIND[d.kind], r = twRng(seed || 7);
  var T = { did: did, lots: [], bld: [], paths: [], fences: [], trees: [], props: [], poles: [], gardens: [], feats: [], trails: [], parks: [] };
  // shops claim the street fronts first (arcade, avenues, streets), then the lanes fill with houses
  var ORD = { arcade: 0, av: 1, st: 2, ln: 3 };
  var roads = P.roads.filter(function (q) { return !q.hidden && ORD[q.c] !== undefined; }).sort(function (a, b) { return ORD[a.c] - ORD[b.c]; });
  var blockers = P.roads.filter(function (q) { return !q.hidden; });
  blockers.forEach(function (q) { if (q.bb) return; var xs = q.line.map(function (p) { return p[0]; }), ys = q.line.map(function (p) { return p[1]; }); q.bb = [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)]; });
  function nearBlk(x, y, q, d2) { return x > q.bb[0] - d2 && x < q.bb[2] + d2 && y > q.bb[1] - d2 && y < q.bb[3] + d2 && plLineD(x, y, q.line) < d2; }
  var railL = P.rail ? plSmooth(P.rail.pts, true) : null; TW.railLine = railL;
  var lived = P.districts.filter(function (q) { return !q.free; });
  function inLived(x, y) { for (var i = 0; i < lived.length; i++) if (plInPoly(x, y, lived[i].poly)) return true; return false; }
  function landOK(R, pad, keepOpen, wide) {
    // ground kept clear on purpose (PLAN.clear): the Church's approach
    if (P.clear && P.clear.some(function (q) { return R.x1 > q[0] && R.x0 < q[2] && R.y1 > q[1] && R.y0 < q[3]; })) return false;
    var pts = twRectPts(R, 20);
    if (wide && !plInPoly((R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2, d.poly)) return false;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (!(wide ? inLived(p[0], p[1]) : plInPoly(p[0], p[1], d.poly)) || !plInPoly(p[0], p[1], P.outline)) return false;
      if (plLineD(p[0], p[1], P.riverLine) < P.river.w / 2 + TW.bank) return false;
      if (twBeach(P, p[0], p[1])) return false;
      if (railL && plLineD(p[0], p[1], railL) < TW.rail) return false;
      for (var j = 0; j < blockers.length; j++) if (nearBlk(p[0], p[1], blockers[j], blockers[j].hw + (pad === undefined ? TW.verge - 2 : pad))) return false;
    }
    if (P.sites.some(function (s) { return twOverlap(R, { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2 }, 20); })) return false;
    if (!keepOpen && (P.open || []).some(function (o) { return plOpenGap(o, R) < 10; })) return false;
    if (shared && shared.parks && shared.parks.some(function (pk) { return twRectPts(R, 30).some(function (p) { return plInPoly(p[0], p[1], pk.poly); }) || plInPoly(pk.x, pk.y, [[R.x0, R.y0], [R.x1, R.y0], [R.x1, R.y1], [R.x0, R.y1]]); })) return false;
    return true;
  }
  function anyLot(R, pad) { return T.lots.some(function (L) { return twOverlap(R, L, pad); }) || !!(shared && shared.lots.some(function (L) { return twOverlap(R, L, pad); })); }
  function freeOfLots(R) { return !T.lots.some(function (L) { return twOverlap(R, L, -1); }) && !(shared && shared.lots.some(function (L) { return twOverlap(R, L, -1); })); }
  // 1. lots along every road, both sides (none in a forest)
  if (!K.forest) roads.forEach(function (rd) {
    var sty = K.roadStyle && K.roadStyle[rd.id], shop = !!sty || K.allShop || (K.shops !== false && (K.shopOn ? K.shopOn.indexOf(rd.c) >= 0 : (rd.c === 'av' || rd.c === 'st' || rd.c === 'arcade'))), line = rd.line, total = 0, segs = [];
    for (var i = 0; i < line.length - 1; i++) { var L = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); segs.push([total, L, i]); total += L; }
    function at(s) { for (var k = 0; k < segs.length; k++) if (s <= segs[k][0] + segs[k][1] || k === segs.length - 1) { var g = segs[k], t = Math.min(1, (s - g[0]) / (g[1] || 1)), a = line[g[2]], b = line[g[2] + 1]; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / (g[1] || 1), ty: (b[1] - a[1]) / (g[1] || 1) }; } }
    [-1, 1].forEach(function (side) {
      var s = 20 + r() * 40;
      while (s < total - 40) {
        var p = at(s), horiz = Math.abs(p.tx) >= Math.abs(p.ty);
        // a convenience store on a street corner (a few per suburb)
        var corner = !shop && !sty && K.cornerShop && rd.c === 'st' && T.lots.filter(function (q) { return q.corner; }).length < K.cornerShop && !T.lots.some(function (q) { return q.corner && Math.hypot((q.x0 + q.x1) / 2 - p.x, (q.y0 + q.y1) / 2 - p.y) < 700; }) && blockers.some(function (o) { return o !== rd && (o.c === 'st' || o.c === 'av' || o.c === 'ln') && plLineD(p.x, p.y, o.line) < o.hw + 160; });
        var shopL = shop || corner, w = Math.round(twBetween(r, sty ? K[sty] : shopL ? K.shop : K.house)), D = Math.round(twBetween(r, sty ? K[sty + 'Depth'] : shopL ? K.shopDepth : K.depth));
        var dir = horiz ? (p.tx >= 0 ? 1 : -1) : (p.ty >= 0 ? 1 : -1), u0 = (horiz ? p.x : p.y), u1 = u0 + dir * w, lo = Math.min(u0, u1), hi = Math.max(u0, u1);
        // the road edge along the lot's front, on this side (side -1: left of travel)
        var nside = horiz ? (p.tx >= 0 ? -side : side) : (p.ty >= 0 ? side : -side), edge = null;
        for (var v = lo; v <= hi + 0.1; v += 20) { var c = twRoadAt(line, v, horiz ? 0 : 1, horiz ? p.y : p.x); if (c === null) { edge = null; break; } var e = c + nside * rd.hw; edge = edge === null ? e : (nside > 0 ? Math.max(edge, e) : Math.min(edge, e)); }
        var placed = false;
        if (edge !== null) {
          var f0 = edge + nside * (TW.verge + 8); // a little slack: a curving road comes closer to a lot's corner than to its middle
          for (var dd = D; dd >= (shopL ? TW.minShop : (K.minDepth || TW.minDepth)); dd -= 20) {
            var a0 = f0, a1 = f0 + nside * dd, R = horiz ? { x0: lo, x1: hi, y0: Math.min(a0, a1), y1: Math.max(a0, a1) } : { x0: Math.min(a0, a1), x1: Math.max(a0, a1), y0: lo, y1: hi };
            if (landOK(R, undefined, false, true) && freeOfLots(R)) { R.road = rd.id; R.face = horiz ? (nside > 0 ? 'n' : 's') : (nside > 0 ? 'w' : 'e'); R.shop = shopL; R.corner = corner; R.style = sty; R.w = R.x1 - R.x0; R.h = R.y1 - R.y0; T.lots.push(R); placed = true; break; }
          }
        }
        s += placed ? w : 40;
      }
    });
  });
  // 2. buildings, doors, paths, fences, trees and props on every lot
  T.lots.forEach(function (L) {
    var f = L.face, sideG = L.shop ? (L.style ? 26 : K.shopSide ? twBetween(r, K.shopSide) : 0) : twBetween(r, K.side), fy = L.shop ? (L.style ? 40 : K.shopFy || 12) : twBetween(r, K.fy), across = (f === 'n' || f === 's') ? L.w : L.h, deep = (f === 'n' || f === 's') ? L.h : L.w;
    function rect(off0, off1, a0, a1) { // offsets measured from the front edge (depth) and from the lot's left edge looking from the road (across)
      var R;
      if (f === 'n') R = { x0: L.x0 + a0, x1: L.x0 + a1, y0: L.y0 + off0, y1: L.y0 + off1 };
      else if (f === 's') R = { x0: L.x0 + a0, x1: L.x0 + a1, y0: L.y1 - off1, y1: L.y1 - off0 };
      else if (f === 'w') R = { x0: L.x0 + off0, x1: L.x0 + off1, y0: L.y0 + a0, y1: L.y0 + a1 };
      else R = { x0: L.x1 - off1, x1: L.x1 - off0, y0: L.y0 + a0, y1: L.y0 + a1 };
      return R;
    }
    // a modern house may give one side of its lot to a parking space (a pad running back beside the house)
    var car = !L.shop && K.car && across >= 84 + 18 + sideG + TW.houseMin + 6 && r() < K.car, carLeft = r() < 0.5, CW = 84;
    var h0 = car && carLeft ? CW + 18 : sideG, h1 = car && !carLeft ? across - CW - 18 : across - sideG, bw = h1 - h0;
    if (!L.shop) fy = Math.max(20, Math.min(fy, deep - 28 - (K.houseMin || TW.houseMin))); // a shallow lot keeps a proper house and gives up front yard
    var bd = Math.min(deep - fy - (L.shop ? 10 : 28), L.shop ? deep - fy - 10 : twBetween(r, K.bd || [140, 185]));
    L.wing = !L.shop && bd >= 140 && r() < K.lwing;
    var main = rect(fy, fy + (L.wing ? bd * 0.62 : bd), h0, h1);
    main.roof = L.style || (L.shop ? (K.shopRoof || 'flat') : K.roof); main.lot = L; main.face = f; main.rv = Math.floor(r() * 4);
    if (!L.shop && K.roofCols) { main.rc = Math.floor(r() * K.roofCols); main.rs = r() < 0.5 ? 'hip' : 'gable'; main.balc = r() < 0.55; }
    T.bld.push(main); L.b = [main];
    if (L.wing) { var left = r() < 0.5, ww = bw * twBetween(r, [0.42, 0.55]); var wing = rect(fy + bd * 0.62, fy + bd, left ? h0 : h1 - ww, left ? h0 + ww : h1); wing.roof = K.roof; wing.rc = main.rc; wing.rs = main.rs; wing.lot = L; wing.face = f; wing.wing = true; T.bld.push(wing); L.b.push(wing); }
    if (car) { var pad = rect(0, fy + Math.min(bd, 150), carLeft ? 8 : across - CW - 8, carLeft ? 8 + CW : across - 8); pad.lot = L; T.paths.push(pad); pad.pad = true; L.pad = pad; if (r() < 0.7) T.props.push({ kind: 'car', x0: pad.x0 + 12, x1: pad.x1 - 12, y0: pad.y0 + 12, y1: pad.y1 - 12, along: f === 'n' || f === 's' ? 'y' : 'x', col: Math.floor(r() * 5), lot: L }); }
    // door on the front face, path to the lot's front edge, gate in the fence
    var dc = (h0 + h1) / 2 + (L.shop ? 0 : twBetween(r, [-bw * 0.2, bw * 0.2])), pw = L.shop ? 40 : 26;
    var door = rect(fy - 2, fy + 2, dc - pw / 2, dc + pw / 2); door.lot = L; L.door = door;
    if (!L.shop) { var path = rect(0, fy, dc - pw / 2, dc + pw / 2); path.lot = L; T.paths.push(path); L.path = path; }
    if (!L.shop) {
      var ft = K.fence[Math.floor(r() * K.fence.length)]; L.fence = ft;
      var gate = [dc - pw / 2 - 6, dc + pw / 2 + 6], cg = car ? (carLeft ? [0, CW + 16] : [across - CW - 16, across]) : null;
      // the front edge around the gate (and the car's opening), then the sides and the back
      var cuts = [[0, 0]].concat([gate]).concat(cg ? [cg] : []).sort(function (p1, p2) { return p1[0] - p2[0]; }), fr = [], x = 0;
      cuts.slice(1).forEach(function (c) { if (c[0] > x + 1) fr.push([0, 0, x, c[0]]); x = Math.max(x, c[1]); }); if (x < across - 1) fr.push([0, 0, x, across]);
      fr.concat([[0, deep, 0, 0], [0, deep, across, across], [deep, deep, 0, across]]).forEach(function (q) {
        var A = rect(q[0], q[1], q[2], q[3]); if (A.x1 - A.x0 < 1 && A.y1 - A.y0 < 1) return;
        T.fences.push({ x0: A.x0, y0: A.y0, x1: A.x1, y1: A.y1, kind: ft, lot: L });
      });
      // trees in the yard, clear of the house, the path, the parking space and the fence
      var nt = r() < K.tree ? (K.trees ? Math.round(twBetween(r, K.trees)) : (r() < 0.4 ? 2 : 1)) : 0;
      for (var k = 0, tries = 0; k < nt && tries < 40; tries++) {
        var tr = Math.round(twBetween(r, [16, 26])), tx = L.x0 + tr + 6 + r() * (L.w - 2 * tr - 12), ty = L.y0 + tr + 6 + r() * (L.h - 2 * tr - 12), TP = { x0: tx, x1: tx, y0: ty, y1: ty };
        if (L.b.some(function (b) { return twOverlap(TP, b, tr + 10); }) || twOverlap(TP, path, tr + 8) || (L.pad && twOverlap(TP, L.pad, tr + 6))) continue;
        if (T.trees.some(function (o) { return Math.hypot(o.x - tx, o.y - ty) < o.r + tr + 4; })) continue;
        T.trees.push({ x: tx, y: ty, r: tr, lot: L }); k++;
      }
      // by the door: potted plants, sometimes a bicycle; an air-conditioner unit on a side wall; a laundry pole out back
      var c2 = rect(fy - 14, fy - 4, dc + pw / 2 + 4, dc + pw / 2 + 14); T.props.push({ kind: 'pot', x: (c2.x0 + c2.x1) / 2, y: (c2.y0 + c2.y1) / 2, r: 5, lot: L });
      if (r() < 0.3 && dc - pw / 2 - 40 > h0) { var bk = rect(fy - 16, fy - 6, dc - pw / 2 - 40, dc - pw / 2 - 8); T.props.push({ kind: 'bike', x0: bk.x0, y0: bk.y0, x1: bk.x1, y1: bk.y1, lot: L }); }
      if (K.roofCols && (car ? (carLeft ? across - h1 : h0) : sideG) >= 18 && r() < 0.7) { var acS = car ? !carLeft : r() < 0.5, ac = acS ? rect(fy + 30, fy + 46, h1 + 2, h1 + 14) : rect(fy + 30, fy + 46, h0 - 14, h0 - 2); ac.kind = 'ac'; ac.lot = L; T.props.push(ac); }
      var back = deep - fy - bd; if (K.roofCols && back >= 34 && r() < 0.6) { var ln = rect(fy + bd + 14, fy + bd + 18, h0 + bw * 0.2, h0 + bw * 0.7); ln.kind = 'laundry'; ln.lot = L; T.props.push(ln); }
    } else if (L.road !== 'arcade' && r() < 0.08) {
      var vm = rect(-TW.verge + 4, -TW.verge + 20, across - 34, across - 8); T.props.push({ kind: 'vending', x0: vm.x0, y0: vm.y0, x1: vm.x1, y1: vm.y1, lot: L });
    }
  });
  // 3. canon homes and plots in this district: their own walls, gate and buildings. TW_SITE specs are written with the gate
  // on the south side (y grows toward the gate) and turned to face the home's front road.
  P.sites.filter(function (s) { return s.d === did; }).forEach(function (s) {
    var L = { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2, w: s.w, h: s.h, site: s.id };
    var rd = P.roads.filter(function (q) { return q.id === s.front; })[0], best = 1e9;
    [['n', s.x, L.y0], ['s', s.x, L.y1], ['w', L.x0, s.y], ['e', L.x1, s.y]].forEach(function (q) { var dd = plLineD(q[1], q[2], rd.line); if (dd < best) { best = dd; L.face = q[0]; } });
    T.lots.push(L); L.b = [];
    var hw = (L.face === 'n' || L.face === 's') ? s.w / 2 : s.h / 2, hh = (L.face === 'n' || L.face === 's') ? s.h / 2 : s.w / 2;
    var spec = TW_SITE[s.id] || { wall: 'wall', gate: 0, entry: hh - 55, bld: [{ x: 0, y: -10, w: 2 * hw - 90, h: 2 * hh - 120, roof: K.roof, rc: 0, rs: 'hip', door: true }] };
    function tp(x, y) { // spec point -> world
      if (L.face === 's') return [s.x + x, s.y + y]; if (L.face === 'n') return [s.x - x, s.y - y];
      if (L.face === 'w') return [s.x - y, s.y + x]; return [s.x + y, s.y - x];
    }
    function tr(q) { var a = tp(q.x - q.w / 2, q.y - q.h / 2), b = tp(q.x + q.w / 2, q.y + q.h / 2); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; }
    spec.bld.forEach(function (q) {
      var B = tr(q); B.roof = q.roof; B.name = q.name; B.door = !!q.door; B.rc = q.rc; B.rs = q.rs; B.round = !!q.round; B.engaged = !!q.engaged; B.spire = !!q.spire; B.lot = L; B.face = L.face; B.site = s.id;
      T.bld.push(B); L.b.push(B); if (q.door) L.main = B; if (q.summon) T.feats.push({ kind: 'summon', x: (B.x0 + B.x1) / 2, y: (B.y0 + B.y1) / 2, site: s.id });
    });
    (spec.decks || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'deck'; D2.lot = L; T.feats.push(D2); });
    (spec.gravel || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'gravel'; D2.lot = L; T.feats.push(D2); });
    (spec.paved || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'paved'; D2.lot = L; T.feats.push(D2); });
    (spec.court || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'court'; D2.lot = L; T.feats.push(D2); });
    (spec.lawn || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'lawn'; D2.lot = L; T.feats.push(D2); });
    (spec.turf || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'turf'; D2.lot = L; T.feats.push(D2); });
    (spec.earth || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'earth'; D2.lot = L; T.feats.push(D2); });
    (spec.ponds || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'pond'; D2.lot = L; T.feats.push(D2); });
    (spec.roofCourt || []).forEach(function (q) {
      var D2 = tr(q); D2.kind = 'court'; D2.roof = true; D2.lot = L; T.feats.push(D2);
      if (!q.walls) return;
      // the garden's own walls on the roof, whole but for a door on the gate side, where the grand stair comes up
      var hx = q.w / 2, hy = q.h / 2, dw = (q.doorW || 80) / 2, c = [tp(q.x - hx, q.y - hy), tp(q.x + hx, q.y - hy), tp(q.x + hx, q.y + hy), tp(q.x - hx, q.y + hy)], d0 = tp(q.x - dw, q.y + hy), d1 = tp(q.x + dw, q.y + hy);
      [[c[0], c[1]], [c[1], c[2]], [c[3], c[0]], [c[3], d0], [d1, c[2]]].forEach(function (z) { T.fences.push({ x0: Math.min(z[0][0], z[1][0]), y0: Math.min(z[0][1], z[1][1]), x1: Math.max(z[0][0], z[1][0]), y1: Math.max(z[0][1], z[1][1]), kind: 'castle', roof: true, lot: L }); });
      var dc = tp(q.x, q.y + hy); T.feats.push({ kind: 'rdoor', x: dc[0], y: dc[1], w: 2 * dw, horiz: L.face === 'n' || L.face === 's', lot: L });
      var stR = tr({ x: q.x, y: q.y + hy - 26, w: 2 * dw - 8, h: 44 }); stR.kind = 'rstair'; stR.lot = L; T.feats.push(stR); D2.stair = stR; D2.face = L.face;
    });
    (spec.yard || []).forEach(function (q) { var D2 = tr(q); D2.kind = 'schoolyard'; D2.lot = L; T.feats.push(D2); });
    var gw = spec.gateW || 60, g0 = tp(spec.gate - gw / 2, hh), g1 = tp(spec.gate + gw / 2, hh), gc = tp(spec.gate, hh);
    var P2 = tr({ x: spec.gate, y: (spec.entry + hh) / 2, w: 40, h: hh - spec.entry }); P2.lot = L; P2.stone = true; P2.under = !!spec.pathUnder; T.paths.push(P2); L.path = P2; L.door = P2;
    // the wall: three sides whole, the front in two pieces around the gate
    var c = [tp(-hw, -hh), tp(hw, -hh), tp(hw, hh), tp(-hw, hh)];
    // side gates (spec.sideGates: [side -1|1, y, width]) open a side wall: an open roofed gate, so the house has a second way out
    var segs = [[c[0], c[1]], [c[1], c[2]], [c[3], c[0]], [c[3], g0], [g1, c[2]]];
    (spec.sideGates || []).forEach(function (q) {
      var x = q[0] * hw, a = tp(x, q[1] - q[2] / 2), b = tp(x, q[1] + q[2] / 2), gq = tp(x, q[1]), si = q[0] < 0 ? 2 : 1, sg = segs[si];
      segs.splice(si, 1, [sg[0], q[0] < 0 ? b : a], [q[0] < 0 ? a : b, sg[1]]);
      T.feats.push({ kind: 'gate', x: gq[0], y: gq[1], horiz: !(L.face === 'n' || L.face === 's'), w: q[2], roofed: !!spec.roofedGate, site: s.id, side: true });
      var P3 = tr({ x: x - q[0] * 45, y: q[1], w: 90, h: 34 }); P3.lot = L; P3.stone = true; T.paths.push(P3);
    });
    if (spec.wall !== 'none') segs.forEach(function (q) { T.fences.push({ x0: Math.min(q[0][0], q[1][0]), y0: Math.min(q[0][1], q[1][1]), x1: Math.max(q[0][0], q[1][0]), y1: Math.max(q[0][1], q[1][1]), kind: spec.wall, lot: L }); });
    T.feats.push({ kind: 'gate', x: gc[0], y: gc[1], horiz: L.face === 'n' || L.face === 's', w: gw, roofed: !!spec.roofedGate, site: s.id });
    (spec.trees || []).forEach(function (q) { var p = tp(q[0], q[1]); T.trees.push({ x: p[0], y: p[1], r: q[2], lot: L, pine: !!q[3], dark: !!q[4], fruit: !!q[5] }); });
    // inner walls (spec coords, a line from [x0, y0] to [x1, y1]) and closed gates drawn on a wall (back gates)
    (spec.walls || []).forEach(function (q) { var a = tp(q[0], q[1]), b = tp(q[2], q[3]); T.fences.push({ x0: Math.min(a[0], b[0]), y0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), y1: Math.max(a[1], b[1]), kind: q[4] || spec.wall, lot: L, feature: true }); });
    (spec.gates || []).forEach(function (q) { var gq = tp(q[0], q[1]); T.feats.push({ kind: 'gate', x: gq[0], y: gq[1], horiz: (L.face === 'n' || L.face === 's') === !q[3], w: q[2], roofed: true, closed: true, site: s.id }); });
    // groves: trees filling a rectangle on a jittered grid, kept off the spec's buildings, paved ground and the gate path
    (spec.grove || []).forEach(function (q, gi) {
      var hash = function (a, b) { var h = Math.sin(a * 12.9898 + b * 78.233 + gi * 3.1) * 43758.5453; return h - Math.floor(h); };
      var keep = spec.bld.concat(spec.paved || [], spec.gravel || [], [{ x: spec.gate, y: (spec.entry + hh) / 2, w: 60, h: hh - spec.entry }]);
      for (var gy4 = q.y - q.h / 2 + q.gap / 2; gy4 < q.y + q.h / 2; gy4 += q.gap) for (var gx4 = q.x - q.w / 2 + q.gap / 2; gx4 < q.x + q.w / 2; gx4 += q.gap) {
        var tx = gx4 + (hash(gx4, gy4) - 0.5) * q.gap * 0.5, ty = gy4 + (hash(gy4, gx4) - 0.5) * q.gap * 0.5, tr2 = q.r * (0.8 + hash(gx4 + 1, gy4) * 0.4);
        if (Math.abs(tx) > hw - tr2 - 4 || Math.abs(ty) > hh - tr2 - 4) continue;
        if (keep.some(function (b) { return Math.abs(tx - b.x) < b.w / 2 + tr2 + 8 && Math.abs(ty - b.y) < b.h / 2 + tr2 + 8; })) continue;
        var tp4 = tp(tx, ty); T.trees.push({ x: tp4[0], y: tp4[1], r: tr2, lot: L, pine: !!q.pine, dark: !!q.dark });
      }
    });
    if (spec.graves) { var gv = spec.graves; for (var gy3 = gv.y0; gy3 <= gv.y1; gy3 += gv.dy) for (var gx3 = gv.x0; gx3 <= gv.x1; gx3 += gv.dx) { if (Math.abs(gx3 - spec.gate) < gv.aisle) continue; var gp = tp(gx3, gy3); T.props.push({ kind: 'grave', x: gp[0], y: gp[1], r: 8, lot: L }); } }
    (spec.props || []).forEach(function (q) { var p = tp(q[1], q[2]); T.props.push({ kind: q[0], x: p[0], y: p[1], r: q[3], col: q[4] || 0, lot: L }); });
  });
  P.roads.filter(function (q) { return q.hidden; }).forEach(function (q) { var e = q.line[q.line.length - 1]; if (plInPoly(e[0], e[1], d.poly)) T.feats.push({ kind: 'cave', x: e[0], y: e[1] }); });
  // landmarks: a lot that holds a named place takes its name and stands out (Center Building, Verde mall, Semina Apartments...)
  (P.pois || []).forEach(function (q) { T.lots.forEach(function (L) { if (!L.site && L.b && q.x >= L.x0 && q.x <= L.x1 && q.y >= L.y0 && q.y <= L.y1) { L.name = q.name; L.b[0].name = q.name; L.b[0].landmark = true; } }); });
  // 4. open ground features. The shrine: a walled precinct entered from the nearest road through a torii, a straight stone
  // approach lined with lanterns, the purification basin, guardian lion-dogs, the worship hall and the main hall behind it in
  // its fence, a gravel courtyard (the open ground for fights) and sacred trees round the edge.
  (P.open || []).filter(function (o) { return o.d === did && /Shrine/.test(o.name) && o.rect; }).forEach(function (o) {
    var W2 = o.rect[0] / 2, H2 = o.rect[1] / 2, best = null;
    [['w', o.x - W2, o.y], ['e', o.x + W2, o.y], ['n', o.x, o.y - H2], ['s', o.x, o.y + H2]].forEach(function (q) { blockers.forEach(function (rd) { var dd = plLineD(q[1], q[2], rd.line); if (!best || dd < best.d) best = { d: dd, side: q[0] }; }); });
    var side = best.side, depth = (side === 'w' || side === 'e') ? 2 * W2 : 2 * H2, half = (side === 'w' || side === 'e') ? H2 : W2;
    function sp(u, v) { // u: from the entrance inward, v: across
      if (side === 'w') return [o.x - W2 + u, o.y + v]; if (side === 'e') return [o.x + W2 - u, o.y - v];
      if (side === 'n') return [o.x - v, o.y - H2 + u]; return [o.x + v, o.y + H2 - u];
    }
    function sr(u0, u1, v0, v1) { var a = sp(u0, v0), b = sp(u1, v1); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) }; }
    var F = function (R, k) { R.kind = k; R.feature = o.name; return R; };
    T.feats.push(F(sr(0, depth, -half, half), 'gravel'));
    var haiU = depth - 190, honU = depth - 80;
    T.paths.push(F(sr(0, haiU, -24, 24), 'sando')); T.paths[T.paths.length - 1].stone = true;
    T.bld.push(F(sr(haiU, haiU + 95, -85, 85), 'haiden')); T.bld[T.bld.length - 1].roof = 'shrine'; T.bld[T.bld.length - 1].name = 'worship hall';
    T.bld.push(F(sr(honU, honU + 55, -38, 38), 'honden')); T.bld[T.bld.length - 1].roof = 'shrine'; T.bld[T.bld.length - 1].name = 'main hall';
    T.bld.push(F(sr(95, 140, 70, 125), 'chozuya')); T.bld[T.bld.length - 1].roof = 'shrine'; T.bld[T.bld.length - 1].name = 'purification basin';
    // the precinct's low stone fence, open at the torii; the main hall's own fence behind the worship hall
    var pc = [sp(0, -half), sp(0, half), sp(depth, half), sp(depth, -half)], e0 = sp(0, -45), e1 = sp(0, 45);
    [[pc[0], e0], [e1, pc[1]], [pc[1], pc[2]], [pc[2], pc[3]], [pc[3], pc[0]]].forEach(function (q) { T.fences.push(F({ x0: Math.min(q[0][0], q[1][0]), y0: Math.min(q[0][1], q[1][1]), x1: Math.max(q[0][0], q[1][0]), y1: Math.max(q[0][1], q[1][1]), kind: 'stone' }, 'stone')); });
    var tg = [sp(honU - 10, -62), sp(honU - 10, 62), sp(depth - 18, 62), sp(depth - 18, -62)];
    [[tg[0], tg[3]], [tg[1], tg[2]], [tg[3], tg[2]]].forEach(function (q) { T.fences.push(F({ x0: Math.min(q[0][0], q[1][0]), y0: Math.min(q[0][1], q[1][1]), x1: Math.max(q[0][0], q[1][0]), y1: Math.max(q[0][1], q[1][1]), kind: 'tamagaki' }, 'tamagaki')); });
    var ti = sp(36, 0); T.feats.push({ kind: 'torii', x: ti[0], y: ti[1], ang: side === 'w' ? 0 : side === 'e' ? Math.PI : side === 'n' ? Math.PI / 2 : -Math.PI / 2, feature: o.name });
    [150, 230, 310].forEach(function (u) { [-46, 46].forEach(function (v) { var q = sp(u, v); T.props.push({ kind: 'lantern', x: q[0], y: q[1], r: 9, feature: o.name }); }); });
    [-44, 44].forEach(function (v) { var q = sp(haiU - 40, v); T.props.push({ kind: 'komainu', x: q[0], y: q[1], r: 9, feature: o.name }); });
    var ob = sp(haiU - 10, 0); T.props.push({ kind: 'offering', x: ob[0], y: ob[1], r: 8, feature: o.name });
    // sacred trees inside the fence along both sides and behind the halls; one great tree by the main hall
    for (var u = 70; u < depth - 20; u += 72) [-1, 1].forEach(function (sg) { if (u > haiU - 20 && u < haiU + 100) return; var q = sp(u, sg * (half - 34)); T.trees.push({ x: q[0], y: q[1], r: 24 + r() * 8, grove: true, feature: o.name }); });
    var gt = sp(honU + 20, 132); T.trees.push({ x: gt[0], y: gt[1], r: 40, grove: true, sacred: true, feature: o.name });
  });
  // open ground with a shape of its own: natural parks, the station plaza, the container terminal, the church forecourt
  twOpen(P, T, o_ctx());
  function o_ctx() { return { did: did, d: d, K: K, r: r, blockers: blockers, nearBlk: nearBlk, railL: railL, shared: shared, landOK: landOK }; }
  // 5. poles along every lane and street, in the verge, a pole every TW.poleGap, wires between neighbours
  if (!K.forest) roads.forEach(function (rd) {
    if (rd.c === 'arcade') return;
    var line = rd.line, acc = 0, prev = null;
    for (var i = 0; i < line.length - 1; i++) {
      var a = line[i], b = line[i + 1], Ls = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / Ls, ty = (b[1] - a[1]) / Ls;
      for (var t = acc; t < Ls; t += TW.poleGap) {
        var px = a[0] + tx * t - ty * (rd.hw + 14), py = a[1] + ty * t + tx * (rd.hw + 14);
        if (!plInPoly(px, py, d.poly)) { prev = null; continue; }
        if (blockers.some(function (o) { return o !== rd && plLineD(px, py, o.line) < o.hw + 30; })) { prev = null; continue; }
        if (T.lots.some(function (L) { return twOverlap({ x0: px, x1: px, y0: py, y1: py }, L, 6); })) { prev = null; continue; }
        var pole = { x: px, y: py, prev: prev }; T.poles.push(pole); prev = pole;
      }
      acc = (acc - Ls) % TW.poleGap; if (acc < 0) acc += TW.poleGap;
    }
  });
  // street trees in the verge of avenues and streets (business and harbour districts)
  if (K.streetTrees) roads.forEach(function (rd) {
    if (rd.c !== 'av' && rd.c !== 'st') return;
    var line = rd.line, acc = 90;
    for (var i = 0; i < line.length - 1; i++) {
      var a = line[i], b = line[i + 1], Ls = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / Ls, ty = (b[1] - a[1]) / Ls;
      for (var t = acc; t < Ls; t += K.streetTrees) [-1, 1].forEach(function (sg) {
        var px = a[0] + tx * t + sg * ty * (rd.hw + 16), py = a[1] + ty * t - sg * tx * (rd.hw + 16), TR = { x0: px - 14, x1: px + 14, y0: py - 14, y1: py + 14 };
        if (!plInPoly(px, py, d.poly) || blockers.some(function (o) { return plLineD(px, py, o.line) < o.hw + 14; }) || anyLot(TR, 2) || T.bld.some(function (b) { return twOverlap(TR, b, 8); }) || (railL && plLineD(px, py, railL) < TW.rail + 14) || T.poles.some(function (pp) { return Math.hypot(pp.x - px, pp.y - py) < 30; })) return;
        T.trees.push({ x: px, y: py, r: 14, street: true });
      });
      acc = (acc - Ls) % K.streetTrees; if (acc < 0) acc += K.streetTrees;
    }
  });
  // 6a. woods (the hill): scattered in clumps of mixed sizes, crowns touching, never a grid
  if (K.interior === 'woods' || K.forest) {
    var bx0 = Math.min.apply(null, d.poly.map(function (p) { return p[0]; })), bx1 = Math.max.apply(null, d.poly.map(function (p) { return p[0]; }));
    var by0 = Math.min.apply(null, d.poly.map(function (p) { return p[1]; })), by1 = Math.max.apply(null, d.poly.map(function (p) { return p[1]; }));
    var TG = {}, tkey = function (x, y) { return Math.floor(x / 100) + ',' + Math.floor(y / 100); };
    T.trees.forEach(function (t) { (TG[tkey(t.x, t.y)] = TG[tkey(t.x, t.y)] || []).push(t); });
    var treeNear = function (x, y, rr) { for (var gx = -1; gx <= 1; gx++) for (var gy = -1; gy <= 1; gy++) { var c = TG[(Math.floor(x / 100) + gx) + ',' + (Math.floor(y / 100) + gy)]; if (c) for (var i = 0; i < c.length; i++) if (Math.hypot(c[i].x - x, c[i].y - y) < (c[i].r + rr) * 0.72) return true; } return false; };
    var NS = K.forest ? 90 : 26, NA = K.forest ? 14000 : 2600, seeds = []; for (var sc = 0; sc < NS; sc++) seeds.push([bx0 + r() * (bx1 - bx0), by0 + r() * (by1 - by0)]);
    for (var att = 0; att < NA; att++) {
      var sd = seeds[Math.floor(r() * seeds.length)], ang2 = r() * 6.283, rad2 = Math.pow(r(), 0.7) * 520;
      var wx = sd[0] + Math.cos(ang2) * rad2, wy = sd[1] + Math.sin(ang2) * rad2, wr = 20 + r() * 26, WR = { x0: wx - wr, x1: wx + wr, y0: wy - wr, y1: wy + wr };
      if (P.lake && plInLake(P, wx, wy, wr + 30)) continue;
      if (P.roads.some(function (q) { return q.hidden && plLineD(wx, wy, q.line) < q.hw + wr + 10; })) continue; // the hidden trail stays clear
      if (treeNear(wx, wy, wr)) continue;
      if (!landOK(WR, 30) || anyLot(WR, 8) || T.paths.some(function (pp) { return twOverlap(WR, pp, 6); }) || T.bld.some(function (b) { return twOverlap(WR, b, 8); })) continue;
      var nt2 = { x: wx, y: wy, r: wr, grove: true, wood: true }; T.trees.push(nt2); (TG[tkey(wx, wy)] = TG[tkey(wx, wy)] || []).push(nt2);
    }
  }
  // 6a'. the business core fills its block interiors with car parks, multi-storey garages, pocket plazas and planted strips
  if (K.interior === 'infill' || K.yards) twInfill(P, T, o_ctx());
  if (K.forest) twForestDetail(P, T, o_ctx());
  // 6. block interiors: what no lot reached becomes kitchen gardens and groves, never a stray house
  var xs = d.poly.map(function (p) { return p[0]; }), ys = d.poly.map(function (p) { return p[1]; });
  for (var gx2 = Math.min.apply(null, xs); gx2 < Math.max.apply(null, xs); gx2 += 120) for (var gy2 = Math.min.apply(null, ys); gy2 < Math.max.apply(null, ys); gy2 += 120) {
    var big = K.interior === 'fields', gw2 = (big ? 150 : 70) + r() * (big ? 120 : 70), gh2 = (big ? 110 : 60) + r() * (big ? 80 : 60), jx = (r() - 0.5) * 40, jy = (r() - 0.5) * 40;
    if (K.interior === 'woods' || K.forest || K.interior === 'infill') break;
    var G2 = { x0: gx2 + jx, y0: gy2 + jy, x1: gx2 + jx + gw2, y1: gy2 + jy + gh2 };
    if (T.feats.concat(T.props).some(function (q) { return q.x0 !== undefined && twOverlap(G2, q, 12); })) continue;
    if (!landOK(G2, 50) || T.lots.some(function (L) { return twOverlap(G2, L, 14); }) || T.gardens.some(function (o) { return twOverlap(G2, o, 12); }) || T.trees.some(function (t) { return twOverlap(G2, { x0: t.x, x1: t.x, y0: t.y, y1: t.y }, t.r + 8); }) || T.bld.some(function (b) { return twOverlap(G2, b, 14); }) || T.paths.some(function (pp) { return twOverlap(G2, pp, 12); }) || (shared && shared.lots.some(function (L) { return twOverlap(G2, L, 14); }))) continue;
    if (K.interior === 'parking') { G2 = { x0: gx2, y0: gy2, x1: gx2 + 120, y1: gy2 + 120 }; if (!landOK(G2, 50) || T.lots.some(function (L) { return twOverlap(G2, L, 14); }) || T.gardens.some(function (o) { return twOverlap(G2, o, -1); }) || T.trees.some(function (t) { return twOverlap(G2, { x0: t.x, x1: t.x, y0: t.y, y1: t.y }, t.r + 8); }) || T.paths.some(function (pp) { return twOverlap(G2, pp, 12); }) || T.bld.some(function (b) { return twOverlap(G2, b, 14); })) continue; G2.parking = true; T.gardens.push(G2); continue; }
    if (K.greenhouses && r() < K.greenhouses) { var GH = gw2 > gh2 ? { x0: G2.x0, y0: G2.y0, x1: G2.x0 + Math.max(150, gw2), y1: G2.y0 + 60 } : { x0: G2.x0, y0: G2.y0, x1: G2.x0 + 60, y1: G2.y0 + Math.max(150, gh2) }; if (landOK(GH, 50) && !T.lots.some(function (L) { return twOverlap(GH, L, 14); }) && !T.gardens.some(function (o) { return twOverlap(GH, o, 12); }) && !T.bld.some(function (b) { return twOverlap(GH, b, 14); }) && !T.trees.some(function (t) { return twOverlap(GH, { x0: t.x, x1: t.x, y0: t.y, y1: t.y }, t.r + 8); })) { GH.roof = 'greenhouse'; GH.feature = 'farm'; T.bld.push(GH); continue; } }
    if (K.interior === 'fields' && r() < 0.8) { G2.rows = gw2 > gh2 ? 'h' : 'v'; G2.paddy = r() < 0.6; T.gardens.push(G2); continue; }
    if (!K.interior && r() < 0.3) { G2.rows = gw2 > gh2 ? 'h' : 'v'; T.gardens.push(G2); continue; }
    if (r() < (K.interior === 'lawn' ? 0.75 : 0.25)) continue;
    var tr2 = Math.round(twBetween(r, [24, 40])), cx2 = gx2 + 50 + (r() - 0.5) * 30, cy2 = gy2 + 50 + (r() - 0.5) * 30;
    if (T.feats.concat(T.props).some(function (q) { return q.x0 !== undefined && twOverlap({ x0: cx2, x1: cx2, y0: cy2, y1: cy2 }, q, tr2 + 6); })) continue;
    if (T.gardens.some(function (o) { return twOverlap({ x0: cx2, x1: cx2, y0: cy2, y1: cy2 }, o, tr2 + 6); }) || T.bld.some(function (b) { return twOverlap({ x0: cx2, x1: cx2, y0: cy2, y1: cy2 }, b, tr2 + 8); }) || T.trees.some(function (t) { return Math.hypot(t.x - cx2, t.y - cy2) < t.r + tr2 + 4; })) continue;
    T.trees.push({ x: cx2, y: cy2, r: tr2, grove: true });
  }
  // back yards by district style: pools and garden ponds behind the hill villas, decks (and the odd pool) in the suburb, a
  // shed behind each farmhouse; convenience stores get their own roof
  if (K.yard) twYards(T, K, r);
  T.lots.forEach(function (L) { if (L.corner && L.b) L.b.forEach(function (b) { b.roof = 'konbini'; }); });
  // nothing else grows inside a park, on its paths or in a plaza (woods and yard trees were placed before or without it)
  twParkFilter(T, shared ? shared : { parks: T.parks || [] });
  if (shared) T.lots.forEach(function (L) { shared.lots.push(L); });
  return T;
}
// the whole city: districts built in order, sharing their lots so border lanes fill on both sides without overlaps
function buildCity(P, ids, seed) { var sh = { lots: [], parks: [], trails: [] }, out = {}; ids.forEach(function (id, i) { out[id] = buildTown(P, id, (seed || 7) + i * 101, sh); }); return out; }
/* ---------- the town's rules ---------- */
function townCheck(P, T) {
  var bad = [], d = P.districts.filter(function (q) { return q.id === T.did; })[0], blockers = P.roads.filter(function (q) { return !q.hidden; });
  function no(rule, msg) { bad.push(rule + ': ' + msg); }
  function nearRoad(R, pad) { var pts = twRectPts(R, 15); for (var i = 0; i < pts.length; i++) for (var j = 0; j < blockers.length; j++) if (plLineD(pts[i][0], pts[i][1], blockers[j].line) < blockers[j].hw + pad) return blockers[j]; return null; }
  function at(R) { return Math.round((R.x0 + R.x1) / 2) + ',' + Math.round((R.y0 + R.y1) / 2); }
  // every building: inside a lot (or a feature of open ground), off every road and the water, overlapping no other building
  T.bld.forEach(function (B, i) {
    if (!B.feature && !(B.lot && B.x0 >= B.lot.x0 - 0.5 && B.x1 <= B.lot.x1 + 0.5 && B.y0 >= B.lot.y0 - 0.5 && B.y1 <= B.lot.y1 + 0.5)) no('lot', 'building at ' + at(B) + ' is not inside a lot');
    var rr = nearRoad(B, 20); if (rr) no('road', 'building at ' + at(B) + ' is within 20 of ' + rr.name);
    if (plLineD((B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, P.riverLine) < P.river.w / 2 + TW.bank - 20) no('water', 'building at ' + at(B) + ' is at the river');
    T.bld.forEach(function (C, j) { if (j > i && twOverlap(B, C, 0) && !(B.lot && B.lot === C.lot && (B.engaged || C.engaged)) && !(B.lot && B.lot === C.lot && (B.wing || C.wing) && twOverlap(B, C, -1) === false)) { if (twOverlap(B, C, -1)) no('clip', 'buildings at ' + at(B) + ' and ' + at(C) + ' overlap'); } });
  });
  // every lot: has a building, its front on a road (within the verge and a little), a door facing that road and a path to it
  T.lots.forEach(function (L) {
    if (!L.b || !L.b.length) no('empty', 'lot at ' + at(L) + ' has no building');
    var fr = L.face === 'n' ? { x0: L.x0, x1: L.x1, y0: L.y0 - TW.verge - 10, y1: L.y0 } : L.face === 's' ? { x0: L.x0, x1: L.x1, y0: L.y1, y1: L.y1 + TW.verge + 10 } : L.face === 'w' ? { x0: L.x0 - TW.verge - 10, x1: L.x0, y0: L.y0, y1: L.y1 } : { x0: L.x1, x1: L.x1 + TW.verge + 10, y0: L.y0, y1: L.y1 };
    if (!L.site && !nearRoad(fr, 4)) no('frontage', 'lot at ' + at(L) + ' does not front a road on its ' + L.face + ' side');
    if (!L.shop && !L.path) no('path', 'lot at ' + at(L) + ' has no path to its door');
    if (L.path && (L.b || []).some(function (b) { return twOverlap(L.path, b, -1); })) no('path', 'the path at ' + at(L.path) + ' runs through a building');
    if (!L.site && L.b && L.b[0]) { var m = L.b[0], gap = L.face === 'n' ? m.y0 - L.y0 : L.face === 's' ? L.y1 - m.y1 : L.face === 'w' ? m.x0 - L.x0 : L.x1 - m.x1; var mx = TW_KIND[d.kind].fy[1] + 10; if (gap > mx) no('setback', 'house at ' + at(m) + ' sits ' + Math.round(gap) + ' back from its street (max ' + mx + ')'); }
    T.lots.forEach(function (M) { if (M !== L && twOverlap(L, M, -1)) no('clip', 'lots at ' + at(L) + ' and ' + at(M) + ' overlap'); });
  });
  // the core's infill (garages, plazas, car parks) never reaches into a lot
  T.bld.concat(T.gardens, T.feats.filter(function (q) { return q.x0 !== undefined; })).forEach(function (B) { if (B.feature === 'infill' && T.lots.some(function (L) { return twOverlap(B, L, -1); })) no('infill', 'the infill at ' + at(B) + ' reaches into a lot'); });
  T.bld.forEach(function (B) { if (B.lot && B.roof !== 'shed' && !B.lot.shop && !B.lot.site && !B.lot.wing && Math.min(B.x1 - B.x0, B.y1 - B.y0) < (TW_KIND[d.kind].houseMin || TW.houseMin) - 1) no('shape', 'house at ' + at(B) + ' is only ' + Math.round(Math.min(B.x1 - B.x0, B.y1 - B.y0)) + ' deep'); });
  // the railway corridor stays clear of buildings and trees (the station's own buildings excepted)
  if (TW.railLine) { T.bld.forEach(function (B) { if (B.site === 'station') return; var hit = twRectPts(B, 15).some(function (p) { return plLineD(p[0], p[1], TW.railLine) < TW.rail - 2; }); if (hit) no('rail', 'building at ' + at(B) + ' stands on the railway'); }); T.trees.forEach(function (t) { if (plLineD(t.x, t.y, TW.railLine) < TW.rail - 2) no('rail', 'tree at ' + Math.round(t.x) + ',' + Math.round(t.y) + ' grows on the railway'); }); }
  // trees: clear of roads, paths, buildings, and each other
  T.trees.forEach(function (t) {
    var R = { x0: t.x - t.r, x1: t.x + t.r, y0: t.y - t.r, y1: t.y + t.r };
    var rr = nearRoad({ x0: t.x, x1: t.x, y0: t.y, y1: t.y }, t.street ? t.r : t.r + 10); if (rr) no('tree', 'tree at ' + Math.round(t.x) + ',' + Math.round(t.y) + ' stands in ' + rr.name);
    if (T.paths.some(function (p) { return twOverlap(R, p, 4); })) no('tree', 'tree at ' + Math.round(t.x) + ',' + Math.round(t.y) + ' blocks a path');
    if (T.bld.some(function (b) { return twOverlap(R, b, 6); })) no('tree', 'tree at ' + Math.round(t.x) + ',' + Math.round(t.y) + ' grows into a building');
  });
  // fences never cross a path (gates are gaps), and never stand in a road
  T.fences.forEach(function (fz) {
    if (T.paths.some(function (p) { return p.lot && p.lot === fz.lot && twOverlap(fz, { x0: p.x0 + 3, x1: p.x1 - 3, y0: p.y0 + 3, y1: p.y1 - 3 }, 0); })) no('fence', 'fence at ' + at(fz) + ' blocks a path');
    var rr = nearRoad(fz, 2); if (rr) no('fence', 'fence at ' + at(fz) + ' stands in ' + rr.name);
  });
  // gardens clear of trees, buildings, paths and lots
  T.gardens.forEach(function (G) {
    if (T.trees.some(function (t) { return twOverlap(G, { x0: t.x, x1: t.x, y0: t.y, y1: t.y }, t.r); })) no('garden', 'garden at ' + at(G) + ' has a tree in it');
    if (T.bld.some(function (b) { return twOverlap(G, b, 4); }) || T.paths.some(function (p) { return twOverlap(G, p, 4); }) || T.lots.some(function (L) { return twOverlap(G, L, 4); })) no('garden', 'garden at ' + at(G) + ' runs into a lot, building or path');
  });
  // poles in the verge, never in the road
  T.poles.forEach(function (p) { var rr = nearRoad({ x0: p.x, x1: p.x, y0: p.y, y1: p.y }, 6); if (rr) no('pole', 'pole at ' + Math.round(p.x) + ',' + Math.round(p.y) + ' stands in ' + rr.name); });
  return bad.filter(function (m, i) { return bad.indexOf(m) === i; });
}
