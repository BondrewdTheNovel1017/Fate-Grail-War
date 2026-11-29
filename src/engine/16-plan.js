/* ---- the new Fuyuki (2.0 update 21, step 1): the layout as data, and the rules it must keep.
   Not used by wars yet: steps 2-4 build the districts on it and then move the war onto it.
   World units, the map about 14000 x 8600. Roads are centre lines with a class (width); curved ones are smoothed
   with Catmull-Rom. Every base, estate and safehouse is a lot (centre, size) that must sit inside its district,
   off every road and the water, with road frontage: its nearest road edge between RULES.setMin and RULES.setMax away.
   planCheck(PLAN) lists every broken rule; the tests require none. ---- */
var PL_W = { av: 180, st: 120, ln: 80, track: 90, path: 40, stair: 70, arcade: 100 };
var PL_RULES = { grandX: 7.7, homeX: 4, estX: 3, safeX: 1.5, frontUse: 0.55, setMin: 40, setMax: 320, edge: 60, rivalMin: 2200, safeMin: 1300, bridgeR: 200, joinTol: 6, step: 25 };
var PLAN = {
  // ground kept clear of lots (x0, y0, x1, y1): the open lawn before the Church's forecourt, where a house once stood in the way (owner, Nov 29)
  clear: [[840, 6470, 1260, 6760]],
  W: 14000, H: 8600,
  outline: [[400, 2000], [1200, 1500], [800, 200], [3000, 100], [3300, 1300], [5600, 1150], [7000, 850], [10600, 650], [11800, 100], [13850, 400], [13900, 5600], [12800, 6400], [13000, 8200], [10200, 8500], [8200, 8000], [7000, 8600], [4800, 8250], [3000, 7950], [2300, 8550], [400, 8000], [200, 5600], [700, 4700]],
  districts: [
    { id: 'enzou', free: true, name: 'Mount Enzou', kind: 'forest', poly: [[800, 200], [3000, 100], [3300, 1300], [3000, 2950], [1700, 3200], [600, 2500], [400, 2000], [1200, 1500]] },
    { id: 'hill', lot: [380, 320], houses: 10, name: 'Western Hill', kind: 'manors', poly: [[3300, 1300], [5600, 1150], [7000, 850], [7000, 3180], [3150, 3180], [3000, 2950]] },
    { id: 'outskirts', lot: [300, 260], houses: 8, name: 'Miyama Outskirts', kind: 'fields', poly: [[400, 2000], [600, 2500], [1700, 3200], [3000, 2950], [3150, 3180], [2950, 3420], [2900, 5600], [200, 5600], [700, 4700]] },
    { id: 'oldtown', lot: [260, 220], houses: 60, name: 'Miyama Old Town', kind: 'oldtown', poly: [[2950, 3420], [7000, 3420], [7000, 6050], [4300, 6250], [2900, 5600]] },
    { id: 'south', lot: [260, 220], houses: 40, name: 'Miyama South', kind: 'suburb', poly: [[4300, 6250], [7000, 6050], [7000, 8600], [4800, 8250], [3000, 7950], [3700, 6800], [2900, 5600]] },
    { id: 'church', lot: [320, 260], houses: 4, name: 'Church Headland', kind: 'headland', poly: [[200, 5600], [2900, 5600], [3700, 6800], [3000, 7950], [2300, 8550], [400, 8000]] },
    { id: 'core', lot: [400, 350], houses: 20, name: 'Shinto Core', kind: 'business', poly: [[7450, 800], [10600, 650], [10950, 1200], [10950, 4300], [7450, 4300]] },
    { id: 'harbour', lot: [320, 260], houses: 30, name: 'Shinto South and Harbour', kind: 'harbour', poly: [[7450, 4300], [10950, 4300], [11300, 4600], [12800, 6400], [13000, 8200], [10200, 8500], [8200, 8000], [7450, 8400]] },
    { id: 'forest', free: true, name: 'Einzbern Forest', kind: 'forest', poly: [[10600, 650], [11800, 100], [13850, 400], [13900, 5600], [12800, 6400], [11300, 4600], [10950, 4300], [10950, 1200]] }
  ],
  river: { name: 'Mion River', w: 420, pts: [[7200, 700], [7180, 2400], [7230, 4200], [7260, 5600], [7240, 7200], [7230, 8700]] },
  lake: { x: 1800, y: 430, rx: 600, ry: 170 },
  // b: bridges (the only places a road may cross the river)
  bridges: [{ name: 'Fuyuki Bridge', x: 7210, y: 3300 }, { name: 'Mion Bridge', x: 7255, y: 5225 }, { name: 'Rail bridge', x: 7240, y: 4700, rail: true }],
  roads: [
    // avenues
    { id: 'fuyuki_av', name: 'Fuyuki Avenue', c: 'av', pts: [[2400, 3300], [4300, 3300], [6000, 3300], [7210, 3300], [8800, 3300], [9900, 3300], [10950, 3300]] },
    { id: 'mion_av', name: 'Mion Avenue', c: 'av', curve: true, ends: ['edge', 0], pts: [[250, 6520], [1300, 6340], [2200, 6150], [3600, 5880], [5000, 5600], [6000, 5420], [7255, 5225], [8800, 5180], [9900, 5200], [10900, 5260], [11500, 5420]] },
    // trunks
    { id: 'miyama_tr', name: 'Miyama Road', c: 'st', pts: [[6000, 3300], [6000, 4100], [6000, 5420], [6000, 6400], [6000, 7400], [6000, 8080]] },
    { id: 'shinto_tr', name: 'Shinto Road', c: 'st', ends: ['edge', 0], pts: [[8800, 700], [8800, 1600], [8800, 3300], [8800, 4400], [8800, 5180], [8800, 5950], [8800, 6300], [8800, 7680]] },
    { id: 'hill_rd', name: 'Hill Road', c: 'st', curve: true, ends: [0, 'site'], pts: [[3300, 3300], [3470, 4300], [3600, 5300], [3700, 6300], [3820, 7330]] },
    // Shinto core: business blocks (a real grid is natural here)
    { id: 'core_n', name: 'Center Street', c: 'st', pts: [[7700, 1600], [8800, 1600], [9900, 1600], [10500, 1600]] },
    { id: 'core_x', name: 'Verde Street', c: 'st', pts: [[9900, 1600], [9900, 3300], [9900, 4400], [9900, 5200], [9900, 6300]] },
    { id: 'river_dr', name: 'Riverside Drive', c: 'st', pts: [[7700, 1600], [7700, 3300], [7700, 4400]] },
    { id: 'core_e', name: 'Higashi Street', c: 'st', pts: [[10500, 1600], [10500, 3300], [10500, 4400]] },
    { id: 'core_s', name: 'Station Street', c: 'st', pts: [[7700, 4400], [8800, 4400], [9900, 4400], [10500, 4400]] },
    // Shinto south and harbour
    { id: 'acad_rd', name: 'Academy Lane', c: 'ln', ends: ['site', 0], pts: [[7650, 5950], [8800, 5950]] },
    { id: 'south_st', name: 'Kaigan Street', c: 'st', curve: true, pts: [[8800, 6300], [9900, 6300], [10800, 6350], [11400, 6800]] },
    { id: 'harbour_rd', name: 'Harbour Road', c: 'st', curve: true, ends: ['site', 'site'], pts: [[7700, 7640], [8800, 7680], [10200, 7860], [11400, 7780], [11640, 7680]] },
    { id: 'minato_st', name: 'Minato Street', c: 'st', curve: true, pts: [[10900, 5260], [10880, 5800], [10820, 6345]] },
    { id: 'hama_ln', name: 'Hama Lane', c: 'ln', curve: true, pts: [[9900, 5770], [10400, 5790], [10882, 5780]] },
    { id: 'soko_ln', name: 'Soko Lane', c: 'ln', pts: [[10300, 6322], [10300, 7100], [10300, 7875]] },
    // the harbour's east corner: a warehouse street out toward the forest edge, a lane of depots off Minato Street
    { id: 'tank_st', name: 'Unga Street', c: 'st', curve: true, ends: [0, 'site'], pts: [[11400, 6800], [11900, 6580], [12400, 6560]] },
    { id: 'kura_ln', name: 'Kura Lane', c: 'ln', curve: true, ends: [0, 'site'], pts: [[10882, 5780], [11400, 5770], [11800, 5900]] },
    { id: 'dock_ln', name: 'Dock Lane', c: 'ln', curve: true, pts: [[11400, 6800], [11500, 7250], [11545, 7700]] },
    // Miyama old town: bending lanes and T-junctions, no grid
    { id: 'ot_1', name: 'Kita Lane', c: 'ln', curve: true, pts: [[3370, 3820], [4200, 3860], [5100, 3780], [6000, 3800]] },
    { id: 'ot_2', name: 'Naka Lane', c: 'ln', curve: true, pts: [[3470, 4300], [4300, 4420], [5200, 4360], [6000, 4460]] },
    { id: 'ot_c1', name: 'Saka Lane', c: 'ln', curve: true, pts: [[4800, 3800], [4760, 4100], [4780, 4390]] },
    { id: 'ot_c2', name: 'Minami Lane', c: 'ln', curve: true, pts: [[5500, 4385], [5330, 4900], [5450, 5540]] },
    { id: 'arcade', name: 'Shopping arcade', c: 'arcade', ends: ['site', 0], pts: [[5300, 4110], [6000, 4110]] },
    { id: 'kawabata', name: 'Kawabata Lane', c: 'ln', curve: true, pts: [[6650, 3300], [6640, 4100], [6660, 4700], [6650, 5310]] },
    { id: 'shita_ln', name: 'Shita Lane', c: 'ln', curve: true, pts: [[3700, 6260], [4600, 6080], [5400, 5920], [6000, 5890]] },
    { id: 'west_cul', name: 'Nishi Lane', c: 'ln', ends: ['site', 0], pts: [[2780, 4300], [3470, 4300]] },
    // Miyama south: a crescent and a coast road
    { id: 'crescent', name: 'Midori Crescent', c: 'ln', curve: true, pts: [[6000, 6400], [5350, 6330], [4850, 6750], [5000, 7300], [5600, 7450], [6000, 7400]] },
    { id: 'coast_rd', name: 'Coast Road', c: 'st', curve: true, ends: [0, 'site'], pts: [[4950, 7980], [6000, 8080], [6750, 8230]] },
    // western hill: drives to the manors, lanes for other houses
    { id: 'tohsaka_dr', name: 'Tohsaka drive', c: 'ln', curve: true, ends: [0, 'site'], pts: [[4300, 3300], [4250, 3000], [4120, 2560]] },
    { id: 'matou_dr', name: 'Matou drive', c: 'ln', curve: true, ends: [0, 'site'], pts: [[6350, 3300], [6360, 3000], [6370, 2560]] },
    { id: 'hill_w', name: 'Hill lane west', c: 'ln', curve: true, pts: [[4245, 2950], [3850, 2800], [3500, 2620]] },
    { id: 'hill_e', name: 'Hill lane east', c: 'ln', curve: true, pts: [[6360, 2940], [6150, 2790], [5900, 2660]] },
    { id: 'hill_up', name: 'Upper hill lane', c: 'ln', curve: true, ends: [0, 'site'], pts: [[3500, 2620], [3560, 2050], [4000, 1720], [4700, 1650], [5150, 1820]] },
    { id: 'hill_ne', name: 'Hill lane north', c: 'ln', curve: true, ends: [0, 'site'], pts: [[5900, 2660], [5880, 2100], [6150, 1700], [6600, 1450]] },
    { id: 'ura_ln', name: 'Ura Lane', c: 'ln', curve: true, pts: [[3535, 4800], [4100, 4750], [4560, 4725], [5375, 4760]] },
    { id: 'sakura_ln', name: 'Sakura Lane', c: 'ln', curve: true, pts: [[3760, 6820], [4300, 6880], [4870, 6850]] },
    { id: 'umi_ln', name: 'Umi Lane', c: 'ln', curve: true, pts: [[4870, 6850], [4720, 7400], [4950, 7980]] },
    { id: 'kawa_ln', name: 'Kawabe Lane', c: 'ln', curve: true, ends: [0, 'site'], pts: [[6000, 6650], [6400, 6600], [6720, 6520]] },
    // outskirts and headland
    { id: 'outer_rd', name: 'Outskirts road', c: 'st', curve: true, pts: [[2400, 3300], [1900, 3700], [1350, 4150], [950, 4750], [820, 5400], [950, 6000], [1300, 6340]] },
    // farm lanes in the outskirts: farmhouses along them, fields behind
    { id: 'nora_ln', name: 'Nora Lane', c: 'ln', curve: true, ends: [0, 'site'], pts: [[1900, 3700], [2350, 3800], [2720, 3720]] },
    { id: 'ta_ln', name: 'Tanbo Lane', c: 'ln', curve: true, ends: [0, 'site'], pts: [[950, 4750], [1250, 4800], [1560, 4880]] },
    { id: 'church_rd', name: 'Church road', c: 'ln', curve: true, ends: [0, 'site'], pts: [[1950, 6200], [1720, 6440], [1300, 6640]] },
    // Mount Enzou: the long stair, the hidden trail
    { id: 'stair', name: 'Ryuudou stair', c: 'stair', curve: true, ends: [0, 'site'], pts: [[2400, 3300], [2250, 2600], [2000, 1800], [1820, 1300]] },
    { id: 'cave_tr', name: 'Hidden trail', c: 'path', curve: true, hidden: true, ends: [0, 'site'], pts: [[1950, 1650], [1450, 1700], [1150, 1950], [1100, 2250]] },
    // Einzbern forest: the castle road, the southern track, the path to Waver's clearing
    { id: 'castle_rd', name: 'Forest road', c: 'track', curve: true, ends: [0, 'site'], pts: [[10950, 3300], [11600, 3150], [12300, 2850], [12900, 2620]] },
    { id: 'forest_s', name: 'Southern track', c: 'track', curve: true, pts: [[11500, 5420], [12100, 5100], [12650, 4500], [12900, 3500], [12600, 2735]] },
    { id: 'clearing_p', name: 'Path to the clearing', c: 'path', curve: true, ends: [0, 'site'], pts: [[11600, 3150], [11650, 2300], [11780, 1500]] }
  ],
  // streams (ground: walkable, drawn as water): Mount Enzou's runs from the temple lake down the hillside to a pool
  streams: [{ d: 'enzou', w: 34, pts: [[2390, 470], [2560, 880], [2470, 1450], [2640, 2050], [2780, 2600]], pond: { x: 2800, y: 2700, rx: 90, ry: 60 } }],
  rail: { name: 'Fuyuki Line', pts: [[6400, 5100], [6800, 4900], [7240, 4700], [7800, 4520], [8600, 4180], [9300, 3980], [10300, 3900]] },
  // open ground for fights: parks, plazas, yards (circles that roads and lots must keep out of)
  open: [
    { name: 'Ravine park', d: 'hill', x: 5380, y: 2500, r: 300 },
    { name: 'Shrine grounds', d: 'oldtown', x: 4010, y: 5200, r: 300, rect: [600, 540] },
    { name: 'Midori park', d: 'south', x: 5420, y: 6890, r: 360 },
    { name: 'Station plaza', d: 'core', x: 8250, y: 3850, r: 280, rect: [560, 500], paved: true, plaza: true },
    { name: 'Container terminal', d: 'harbour', x: 12290, y: 7720, r: 320, rect: [1140, 880], paved: true, terminal: true },
    { name: 'Church forecourt', d: 'church', x: 1250, y: 6960, r: 220, rect: [760, 480], forecourt: true },
    { name: 'Cemetery', d: 'church', x: 560, y: 7020, r: 260 },
    { name: 'Rice fields', d: 'outskirts', x: 2200, y: 5000, r: 360, clearing: true, paddy: true },
    { name: "Waver's clearing", d: 'forest', x: 11780, y: 1350, r: 220, clearing: true }
  ],
  // homes and plots: lots that must keep the frontage rules. kind: canon | unique | estate | safe
  sites: [
    { id: 'temple', name: 'Ryuudou Temple', kind: 'canon', d: 'enzou', x: 1800, y: 975, w: 1000, h: 590 },
    { id: 'tohsaka', name: 'Tohsaka', kind: 'canon', d: 'hill', x: 4100, y: 2290, w: 520, h: 420 },
    { id: 'matou', name: 'Matou', kind: 'canon', d: 'hill', x: 6350, y: 2290, w: 520, h: 420 },
    { id: 'emiya', name: 'Emiya', kind: 'canon', grand: true, d: 'oldtown', x: 4830, y: 5098, w: 840, h: 520, frontOn: 'ura_ln' },
    { id: 'mackenzie', name: 'Mackenzie', kind: 'canon', d: 'south', x: 6340, y: 7000, w: 360, h: 300 },
    { id: 'church', name: 'Kotomine Church', kind: 'canon', grand: true, d: 'church', x: 1250, y: 7530, w: 640, h: 640, via: 'Church forecourt' },
    { id: 'hyatt', name: 'Hyatt hotel', kind: 'canon', d: 'core', x: 9300, y: 2830, w: 700, h: 500 },
    { id: 'einzbern', name: 'Einzbern Castle', kind: 'canon', d: 'forest', x: 12950, y: 2090, w: 1100, h: 900 },
    { id: 'uryuu', name: 'Uryuu storehouse', kind: 'unique', d: 'south', x: 3820, y: 7590, w: 420, h: 320 },
    { id: 'estA', name: 'Estate A', kind: 'estate', d: 'harbour', x: 9350, y: 6030, w: 420, h: 320 },
    { id: 'estB', name: 'Estate B', kind: 'estate', d: 'harbour', x: 11100, y: 7510, w: 420, h: 320 },
    { id: 'estC', name: 'Estate C', kind: 'estate', d: 'outskirts', x: 2510, y: 4300, w: 420, h: 320 },
    { id: 'academy', name: 'Homurahara Academy', kind: 'place', d: 'harbour', x: 8150, y: 6470, w: 1060, h: 860 },
    { id: 'station', name: 'Fuyuki Station', kind: 'place', d: 'core', x: 9300, y: 4030, w: 640, h: 520 },
    { id: 'safe1', name: 'Safehouse 1', kind: 'safe', d: 'harbour', x: 8300, y: 4700, w: 300, h: 220 },
    { id: 'safe2', name: 'Safehouse 2', kind: 'safe', d: 'harbour', x: 8300, y: 7400, w: 300, h: 220 },
    { id: 'safe3', name: 'Safehouse 3', kind: 'safe', d: 'outskirts', x: 1150, y: 5300, w: 300, h: 220 },
    { id: 'safe4', name: 'Safehouse 4', kind: 'safe', d: 'oldtown', x: 5700, y: 3570, w: 300, h: 220 },
    { id: 'safe5', name: 'Safehouse 5', kind: 'safe', d: 'forest', x: 11950, y: 4650, w: 300, h: 220 }
  ],
  // places events use (no lot rules yet: step 2 gives each one its buildings)
  pois: [
    { name: 'Shopping arcade', x: 5650, y: 4110 }, { name: 'Miyama Station', x: 6400, y: 5100 },
    { name: 'River (Horror)', x: 7220, y: 4250 }, { name: 'Center Building', x: 10250, y: 1300 },
    { name: 'Verde mall', x: 10400, y: 2700 }, { name: 'Semina Apartments', x: 8250, y: 2450 }, { name: 'Civic Hall and park', x: 10400, y: 4800 },
    { name: 'Docks and warehouses', x: 12000, y: 6900 }, { name: 'Cemetery', x: 550, y: 6150 }, { name: 'Church summons', x: 1900, y: 7300 },
    { name: 'Einzbern courtyard', x: 13400, y: 1700 }, { name: 'Great Cavern', x: 1100, y: 2300 }, { name: 'Seaside park', x: 4800, y: 7930 }, { name: 'Riverside warehouses', x: 7700, y: 7150 }
  ]
};
/* ---------- geometry ---------- */
function plSmooth(pts, curve) {
  if (!curve || pts.length < 3) return pts.slice();
  var out = [];
  for (var i = 0; i < pts.length - 1; i++) {
    var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    var n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 60));
    for (var k = 0; k < n; k++) {
      var t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  out.push(pts[pts.length - 1]); return out;
}
function plSegD(px, py, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L)) : 0; return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); }
function plLineD(px, py, line) { var m = 1e9; for (var i = 0; i < line.length - 1; i++) m = Math.min(m, plSegD(px, py, line[i], line[i + 1])); return m; }
function plInPoly(x, y, poly) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function plPolyEdgeD(x, y, poly) { var m = 1e9; for (var i = 0; i < poly.length; i++) m = Math.min(m, plSegD(x, y, poly[i], poly[(i + 1) % poly.length])); return m; }
function plSegX(a, b, c, d) { function o(p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); } var d1 = o(a, b, c), d2 = o(a, b, d), d3 = o(c, d, a), d4 = o(c, d, b); return (d1 > 0) !== (d2 > 0) && (d3 > 0) !== (d4 > 0); }
function plLinesD(A, B) { var m = 1e9; for (var i = 0; i < A.length - 1; i++) for (var j = 0; j < B.length - 1; j++) { if (plSegX(A[i], A[i + 1], B[j], B[j + 1])) return 0; m = Math.min(m, plSegD(A[i][0], A[i][1], B[j], B[j + 1]), plSegD(A[i + 1][0], A[i + 1][1], B[j], B[j + 1]), plSegD(B[j][0], B[j][1], A[i], A[i + 1]), plSegD(B[j + 1][0], B[j + 1][1], A[i], A[i + 1])); } return m; }
function plRectPts(s, step) { var o = [], x0 = s.x - s.w / 2, y0 = s.y - s.h / 2; for (var x = x0; x <= x0 + s.w + 0.1; x += step) { o.push([x, y0], [x, y0 + s.h]); } for (var y = y0; y <= y0 + s.h + 0.1; y += step) { o.push([x0, y], [x0 + s.w, y]); } return o; }
function plLines(P) { P.roads.forEach(function (r) { r.line = plSmooth(r.pts, r.curve); r.hw = PL_W[r.c] / 2; }); P.riverLine = plSmooth(P.river.pts, true); return P; }
// the gap between a rectangle and a piece of open ground (a circle, or a rectangle when it has `rect: [w, h]`); below 0 they overlap
function plOpenGap(o, R) {
  if (o.rect) { var dx = Math.max(0, R.x0 - (o.x + o.rect[0] / 2), (o.x - o.rect[0] / 2) - R.x1), dy = Math.max(0, R.y0 - (o.y + o.rect[1] / 2), (o.y - o.rect[1] / 2) - R.y1); return (dx || dy) ? Math.hypot(dx, dy) : -1; }
  var ex = Math.max(0, R.x0 - o.x, o.x - R.x1), ey = Math.max(0, R.y0 - o.y, o.y - R.y1); return Math.hypot(ex, ey) - o.r;
}
function plOpenRoadGap(o, r) {
  if (!o.rect) return plLineD(o.x, o.y, r.line) - r.hw - o.r;
  var R = { x0: o.x - o.rect[0] / 2, x1: o.x + o.rect[0] / 2, y0: o.y - o.rect[1] / 2, y1: o.y + o.rect[1] / 2 }, m = 1e9;
  for (var i = 0; i < r.line.length; i++) { var p = r.line[i]; if (p[0] > R.x0 && p[0] < R.x1 && p[1] > R.y0 && p[1] < R.y1) return -1; }
  plRectPts({ x: o.x, y: o.y, w: o.rect[0], h: o.rect[1] }, 20).forEach(function (p) { m = Math.min(m, plLineD(p[0], p[1], r.line) - r.hw); });
  return m;
}
function plInLake(P, x, y, pad) { var L = P.lake; return Math.pow((x - L.x) / (L.rx + pad), 2) + Math.pow((y - L.y) / (L.ry + pad), 2) < 1; }
/* ---------- the rules ---------- */
function planCheck(P) {
  plLines(P); var bad = [], R = PL_RULES, rw = P.river.w / 2;
  function no(rule, msg) { bad.push(rule + ': ' + msg); }
  // 1. roads stay on land inside the outline, out of the lake, and cross the river only at a bridge
  P.roads.forEach(function (r) {
    r.line.forEach(function (p, i) {
      var end = i === 0 || i === r.line.length - 1, edgeEnd = end && r.ends && r.ends[i === 0 ? 0 : 1] === 'edge';
      if (!plInPoly(p[0], p[1], P.outline) && !edgeEnd) no('outline', r.name + ' leaves the land at ' + p.map(Math.round));
      if (plInLake(P, p[0], p[1], r.hw)) no('water', r.name + ' runs into the lake');
      if (plLineD(p[0], p[1], P.riverLine) < rw + r.hw - 2 && !P.bridges.some(function (b) { return !b.rail && Math.hypot(b.x - p[0], b.y - p[1]) < R.bridgeR + rw; })) no('river', r.name + ' touches the river away from a bridge at ' + p.map(Math.round));
    });
  });
  // 2. one connected network; every dead end is marked (a site, the map edge) or joins another road
  var n = P.roads.length, adj = P.roads.map(function () { return []; });
  for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) { var A = P.roads[i], B = P.roads[j]; if (plLinesD(A.line, B.line) <= Math.max(A.hw, B.hw) + R.joinTol) { adj[i].push(j); adj[j].push(i); } }
  var seen = [0], k = 0; while (k < seen.length) { adj[seen[k]].forEach(function (q) { if (seen.indexOf(q) < 0) seen.push(q); }); k++; }
  P.roads.forEach(function (r, i) { if (seen.indexOf(i) < 0) no('network', r.name + ' is not joined to the road network'); });
  P.roads.forEach(function (r, i) {
    [0, r.line.length - 1].forEach(function (e, side) {
      var p = r.line[e]; if (r.ends && r.ends[side]) return;
      var joined = P.roads.some(function (o, j) { return j !== i && plLineD(p[0], p[1], o.line) <= o.hw + R.joinTol; });
      if (!joined) no('dead end', r.name + ' stops at ' + p.map(Math.round) + ' without joining a road (mark it a site or edge end)');
    });
  });
  // 3. roads of different names may not run alongside each other too closely without joining
  for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) {
    var ra = P.roads[a], rb = P.roads[b]; if (adj[a].indexOf(b) >= 0) continue;
    var gap = plLinesD(ra.line, rb.line) - ra.hw - rb.hw; if (gap < 160) no('crowding', ra.name + ' and ' + rb.name + ' run ' + Math.round(gap) + ' apart without meeting (blocks between them need 160+)');
  }
  // 4. every lot: inside its district and the land, off the water, off every road, with frontage on one
  P.sites.forEach(function (s) {
    var d = P.districts.filter(function (q) { return q.id === s.d; })[0], pts = plRectPts(s, R.step), near = 1e9, nr = null;
    pts.forEach(function (p) {
      if (!plInPoly(p[0], p[1], P.outline) || plPolyEdgeD(p[0], p[1], P.outline) < R.edge) no('outline', s.name + ' lot is too close to the coast or edge');
      if (d && !plInPoly(p[0], p[1], d.poly)) no('district', s.name + ' lot spills out of ' + d.name);
      if (plLineD(p[0], p[1], P.riverLine) < rw + R.edge || plInLake(P, p[0], p[1], R.edge)) no('water', s.name + ' lot is in or at the water');
    });
    P.roads.forEach(function (r) {
      if (r.hidden) return;
      var m = 1e9; pts.forEach(function (p) { m = Math.min(m, plLineD(p[0], p[1], r.line) - r.hw); });
      var inside = 0; r.line.forEach(function (p) { if (Math.abs(p[0] - s.x) < s.w / 2 - 1 && Math.abs(p[1] - s.y) < s.h / 2 - 1) inside++; });
      // a drive that ends at this lot ('site' end) may run up to its gate, but not inside it
      var gate = r.ends && [0, 1].some(function (sd) { var e = r.line[sd ? r.line.length - 1 : 0]; return r.ends[sd] === 'site' && Math.abs(e[0] - s.x) < s.w / 2 + r.hw + 80 && Math.abs(e[1] - s.y) < s.h / 2 + r.hw + 80; });
      if (inside) no('setback', r.name + ' runs inside the ' + s.name + ' lot');
      else if (gate) { if (m < near) { near = Math.max(0, m); nr = r; } return; }
      if (m < R.setMin) no('setback', s.name + ' lot is ' + Math.round(m) + ' from ' + r.name + ' (min ' + R.setMin + ')');
      if (m < near) { near = m; nr = r; }
    });
    if (s.via) { var vo = (P.open || []).filter(function (o) { return o.name === s.via; })[0], vr = { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2 };
      // a lot entered through its own forecourt: the forecourt must touch the lot and reach a road
      if (!vo || plOpenGap(vo, vr) > 30) no('frontage', s.name + ' does not touch its forecourt ' + s.via);
      else { var vg = 1e9; P.roads.forEach(function (r) { if (!r.hidden) vg = Math.min(vg, plOpenRoadGap(vo, r)); }); if (vg > R.setMax) no('frontage', s.via + ' has no road within ' + R.setMax); else near = Math.min(near, vg); } }
    if (near > R.setMax) no('frontage', s.name + ' has no road within ' + R.setMax + ' (nearest ' + Math.round(near) + ')');
    s.front = nr && nr.id; s.frontD = Math.round(near);
    if (s.frontOn) s.front = s.frontOn; // a lot that faces a road other than its nearest (the Emiya gate is on Ura Lane)
  });
  // 5. no base dwarfs its street: a home is at most PL_RULES.homeX (an estate estX, a safehouse safeX) times the district's usual lot
  P.sites.forEach(function (s) {
    var d = P.districts.filter(function (q) { return q.id === s.d; })[0]; if (!d || d.free || s.kind === 'place') return;
    var k = s.kind === 'safe' ? R.safeX : s.kind === 'estate' ? R.estX : s.grand ? R.grandX : R.homeX, ratio = (s.w * s.h) / (d.lot[0] * d.lot[1]);
    if (ratio > k) no('scale', s.name + ' is ' + ratio.toFixed(1) + ' times a usual ' + d.name + ' lot (max ' + k + ')');
  });
  // 6. room for neighbours: the frontage along the district's roads must fit its target number of houses
  P.districts.forEach(function (d) {
    if (d.free) return; var len = 0;
    P.roads.forEach(function (r) { if (r.hidden || r.c === 'path' || r.c === 'stair' || r.c === 'track' || r.c === 'arcade') return; for (var i = 0; i < r.line.length - 1; i++) { var a = r.line[i], b = r.line[i + 1]; if (plInPoly((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d.poly)) len += Math.hypot(b[0] - a[0], b[1] - a[1]); } });
    d.room = Math.floor(len * 2 * R.frontUse / d.lot[0]);
    if (d.room < d.houses) no('room', d.name + ' has road frontage for about ' + d.room + ' houses (needs ' + d.houses + ')');
  });
  // 7. open ground: every lived-in district keeps at least one, clear of roads and lots
  (P.open || []).forEach(function (o) {
    var d = P.districts.filter(function (q) { return q.id === o.d; })[0];
    if (!d || !plInPoly(o.x, o.y, d.poly) || plPolyEdgeD(o.x, o.y, d.poly) < o.r * 0.6) no('open', o.name + ' is not inside ' + (d ? d.name : o.d));
    P.roads.forEach(function (r) { if (r.hidden || r.c === 'path') return; if (plOpenRoadGap(o, r) < (o.rect ? 20 : 0)) no('open', r.name + ' cuts through ' + o.name); });
    P.sites.forEach(function (s) { if (s.via === o.name) return; if (plOpenGap(o, { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2 }) < (o.rect ? 20 : 0)) no('open', s.name + ' lot sits in ' + o.name); });
    if (plLineD(o.x, o.y, P.riverLine) < o.r + rw) no('open', o.name + ' is in the river');
  });
  P.districts.forEach(function (d) { if (!d.free && !(P.open || []).some(function (o) { return o.d === d.id; })) no('open', d.name + ' has no open ground to fight in'); });
  // 8. spacing: rival homes apart, safehouses away from homes
  var homes = P.sites.filter(function (s) { return s.kind !== 'safe' && s.kind !== 'place'; }), safes = P.sites.filter(function (s) { return s.kind === 'safe'; });
  homes.forEach(function (a, i) { homes.slice(i + 1).forEach(function (b) { var dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd < R.rivalMin) no('spacing', a.name + ' and ' + b.name + ' are ' + Math.round(dd) + ' apart (min ' + R.rivalMin + ')'); }); });
  safes.forEach(function (a) { homes.forEach(function (b) { var dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd < R.safeMin) no('spacing', a.name + ' is ' + Math.round(dd) + ' from ' + b.name + ' (min ' + R.safeMin + ')'); }); });
  // dedupe (a lot can break a rule at many sample points)
  return bad.filter(function (m, i) { return bad.indexOf(m) === i; });
}
function planStats(P) {
  var homes = P.sites.filter(function (s) { return s.kind !== 'safe' && s.kind !== 'place'; }), ds = [];
  homes.forEach(function (a) { var m = 1e9; homes.forEach(function (b) { if (a !== b) m = Math.min(m, Math.hypot(a.x - b.x, a.y - b.y)); }); ds.push(m); });
  return { closest: Math.round(Math.min.apply(null, ds)), avgNearest: Math.round(ds.reduce(function (s, v) { return s + v; }, 0) / ds.length), roads: P.roads.length };
}
