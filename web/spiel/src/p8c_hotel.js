// ================================================================ HOTEL TIEFENRUH (fester Weg im Stil von Left 4 Dead)
// Lieferflur → Wäscherei → Küche → Speisesaal → Lobby (Gitter, Durchhalten) → Gästeflure mit durchbrochenen Wänden → Ballsaal → Aufzugshalle (Durchhalten).
// Keine Hinweise auf den Weg: der Hauptweg ist beleuchtet und offen, Nebenräume liegen dunkel hinter geschlossenen Türen.
const HX = 600, HZ = 0;
const hotel = { cells: [], doors: [], rooms: {}, loot: [], keySpots: [], fuseSpots: [[], [], []] };
// Raum: x1, z1, x2, z2 (Raster), Höhe, Aussehen
const HROOMS = {
  anlieferung: [0, 0, 8, 6, 3.0, 'keller'], waesche: [8, 0, 18, 8, 3.2, 'fliesen'], kueche: [8, 8, 20, 17, 3.2, 'fliesen'], vorrat: [0, 8, 8, 14, 3.0, 'keller'],
  speisesaal: [20, 3, 36, 18, 4.0, 'saal'], bar: [22, 18, 34, 25, 3.2, 'holz'], lobby: [36, 0, 54, 16, 4.6, 'lobby'], buero: [54, 2, 61, 9, 3.0, 'buero'], toilette: [54, 9, 61, 16, 3.0, 'bad'],
  flur1: [42.5, 16, 45.5, 33, 2.9, 'flur'], z101: [45.5, 16, 52, 21.5, 2.9, 'gruen'], z103: [45.5, 21.5, 52, 27, 2.9, 'ocker'], z105: [45.5, 27, 52, 33, 2.9, 'gruen'],
  z102: [36, 18, 42.5, 22.5, 2.9, 'ocker'], z104: [36, 22.5, 42.5, 27.5, 2.9, 'gruen'], z106: [36, 27.5, 42.5, 33, 2.9, 'ocker'],
  flur2: [20, 33, 45.5, 36, 2.9, 'flur'], z108: [30, 27, 36, 33, 2.9, 'gruen'], z110: [24, 27, 30, 33, 2.9, 'ocker'],
  z107: [39, 36, 45.5, 42, 2.9, 'ocker'], z109: [32.5, 36, 39, 42, 2.9, 'gruen'], z111: [26, 36, 32.5, 42, 2.9, 'ocker'], z113: [20, 36, 26, 42, 2.9, 'gruen'],
  ballsaal: [0, 31, 20, 48, 5.2, 'ball'], umkleide: [20, 42, 27, 48, 3.0, 'holz'], aufzug: [0, 19, 14, 31, 3.6, 'lobby'], technik: [14, 20, 20, 28, 3.0, 'keller'],
};
// Öffnungen: x, z, liegt die Wand entlang x?, Breite, Höhe, Art
const HOPEN = [
  [0, 3, 0, 4.1, 3.0, 'lift'], [8, 3, 0, 1.7, 2.3, 'weg'], [14.5, 8, 1, 1.8, 2.3, 'weg'], [20, 12, 0, 1.9, 2.4, 'weg'], [36, 10, 0, 3.4, 3.0, 'bogen'], [44, 16, 1, 2.7, 2.6, 'gitter'],
  [45.5, 18.6, 0, 1.15, 2.25, 'tuer', 1], [48.6, 21.5, 1, 1.7, 2.1, 'bruch'], [49.6, 27, 1, 1.7, 2.1, 'bruch'], [45.5, 30.4, 0, 1.15, 2.25, 'tuer', 1], [44, 33, 1, 2.7, 2.5, 'bogen'],
  [37.2, 36, 1, 1.15, 2.25, 'tuer', 1], [32.5, 39.4, 0, 1.7, 2.1, 'bruch'], [27.6, 36, 1, 1.15, 2.25, 'tuer', 1], [20, 34.5, 0, 2.4, 2.6, 'bogen'], [7, 31, 1, 3.0, 3.0, 'bogen'], [0, 25, 0, 4.1, 3.0, 'lift'],
  [8, 11, 0, 1.15, 2.25, 'tuer'], [28, 18, 1, 1.15, 2.25, 'tuer'], [54, 5.4, 0, 1.15, 2.25, 'tuer'], [54, 13, 0, 1.15, 2.25, 'tuer'], [42.5, 20.2, 0, 1.15, 2.25, 'tuer'], [39.4, 22.5, 1, 1.6, 2.1, 'bruch'],
  [42.5, 30.6, 0, 1.15, 2.25, 'tuer'], [36, 30, 0, 1.6, 2.1, 'bruch'], [42, 36, 1, 1.15, 2.25, 'tuer'], [25.6, 33, 1, 1.15, 2.25, 'tuer'], [22.6, 36, 1, 1.15, 2.25, 'tuer'], [20, 45, 0, 1.15, 2.25, 'tuer'], [14, 25.6, 0, 1.15, 2.25, 'tuer'],
];
const HWAY = [[4, 3], [13, 4], [14.5, 11], [18, 12], [28, 10], [40, 10], [44, 14], [44, 18.6], [48.6, 18.6], [48.6, 23], [49.6, 28.5], [47.5, 30.4], [44, 31], [44, 34.5], [37.2, 34.5], [37, 39.4], [29, 39.4], [27.6, 34.5], [18, 34.5], [7, 34], [7, 26]];
const HLOOK = {
  keller: { wall: 'concrete_wall_12', wt: 0xb0a898, floor: 'concrete_tx_2', ft: 0xc8bca8, ceil: 'concrete_7', ct: 0x9a948a },
  fliesen: { wall: 'h_fliese', wt: 0xc4c0b0, floor: 'h_schach', ft: 0xa09a8c, ceil: 'plaster_1', ct: 0xb8b2a4 },
  bad: { wall: 'h_fliese', wt: 0x9cb0a8, floor: 'h_schach', ft: 0x8a9088, ceil: 'plaster_1', ct: 0xa8a498 },
  saal: { wall: 'h_tapeteR', wt: 0xd0c0b4, floor: 'wood_floor_1', ft: 0xd8c0a4, ceil: 'plaster_1', ct: 0xd8ccb8, panel: 1 },
  lobby: { wall: 'h_tapeteO', wt: 0xd0c4b0, floor: 'h_marmor', ft: 0xc0b4a4, ceil: 'plaster_1', ct: 0xe0d4c0, panel: 1.3 },
  ball: { wall: 'h_tapeteR', wt: 0xd8c4b8, floor: 'h_parkett', ft: 0xc8b49c, ceil: 'plaster_1', ct: 0xd0c4b0, panel: 1.3 },
  flur: { wall: 'h_tapeteO', wt: 0xc8b8a4, floor: 'h_teppich', ft: 0xd0b8a8, ceil: 'plaster_1', ct: 0xc8bca8, panel: 1 },
  gruen: { wall: 'h_tapeteG', wt: 0xc0c4b0, floor: 'misc_tx_3', ft: 0xc0b8a4, ceil: 'plaster_1', ct: 0xc0b6a4, panel: 0.25 },
  ocker: { wall: 'h_tapeteO', wt: 0xc8b494, floor: 'misc_tx_1', ft: 0xc0a898, ceil: 'plaster_1', ct: 0xc0b6a4, panel: 0.25 },
  holz: { wall: 'wood_wall_1', wt: 0xb09880, floor: 'wood_floor_2', ft: 0xd0c4b4, ceil: 'plaster_1', ct: 0x9a9084 },
  buero: { wall: 'plaster_1', wt: 0xe8dcc0, floor: 'misc_tx_4', ft: 0xc0b8a8, ceil: 'plaster_1', ct: 0xc0b6a4, panel: 1 },
};
const hW = (x, z, y = 0) => [HX + x, y, HZ + z];
const hotelIn = (x, z, m = 0.35) => { for (const id in hotel.rooms) { const r = hotel.rooms[id]; if (x > r.x1 - m && x < r.x2 + m && z > r.z1 - m && z < r.z2 + m) return r; } return null; };

// ---------- Tapeten, Teppich, Fliesen: einmal gezeichnet, klein und pixelig
function hotelTextures() {
  if (texs.h_fliese) return;
  const make = (key, S, draw, grime = 0.5) => {
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); draw(g, S);
    for (let k = 0; k < S * 7; k++) { g.fillStyle = Math.random() < 0.65 ? `rgba(12,8,4,${bR(0.03, 0.2) * grime})` : `rgba(255,240,210,${bR(0.02, 0.09) * grime})`; const w = bR(1, 3); g.fillRect(bR(0, S), bR(0, S), w, bR(1, 3)); }
    for (let k = 0; k < 7; k++) { const x = bR(0, S), y = bR(0, S), r = bR(S * 0.08, S * 0.24), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(30,20,8,${0.3 * grime})`); q.addColorStop(0.8, `rgba(30,20,8,${0.16 * grime})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; texs[key] = t;
  };
  const damask = (a, b, l) => (g, S) => {
    g.fillStyle = a; g.fillRect(0, 0, S, S); const n = 4, s = S / n; g.fillStyle = b;
    for (let i = 0; i < n; i++) for (let j = 0; j <= n; j++) { const x = (i + 0.5) * s, y = (j + (i % 2 ? 0.5 : 0)) * s; g.beginPath(); g.moveTo(x, y - s * 0.4); g.quadraticCurveTo(x + s * 0.34, y - s * 0.08, x, y + s * 0.4); g.quadraticCurveTo(x - s * 0.34, y - s * 0.08, x, y - s * 0.4); g.fill(); g.fillRect(x - s * 0.24, y + s * 0.1, s * 0.48, 2); }
    g.fillStyle = l; for (let i = 0; i < n; i++) g.fillRect(i * s, 0, 1, S);
  };
  make('h_tapeteR', 128, damask('#5e2a26', '#74382f', '#8a5a3a')); make('h_tapeteG', 128, damask('#3f4a38', '#505c44', '#6a6c4a')); make('h_tapeteO', 128, damask('#77603c', '#8a7248', '#5e4526'));
  make('h_teppich', 128, (g, S) => { g.fillStyle = '#5a1f1c'; g.fillRect(0, 0, S, S); const s = S / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + 0.5) * s, y = (j + 0.5) * s; g.strokeStyle = '#a07a3c'; g.lineWidth = 2; g.strokeRect(x - s * 0.36, y - s * 0.36, s * 0.72, s * 0.72); g.fillStyle = (i + j) % 2 ? '#2c3a34' : '#7a3a22'; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-s * 0.18, -s * 0.18, s * 0.36, s * 0.36); g.restore(); } }, 0.8);
  make('h_fliese', 128, (g, S) => { g.fillStyle = '#7d7a70'; g.fillRect(0, 0, S, S); const n = 8, s = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 176 + bR(-16, 12) | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 18})`; g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); } }, 0.9);
  make('h_schach', 128, (g, S) => { const n = 4, s = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = ((i + j) % 2 ? 150 : 48) + bR(-8, 8) | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 12})`; g.fillRect(i * s, j * s, s - 1, s - 1); } }, 1);
  make('h_marmor', 128, (g, S) => { const s = S / 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = (i + j) % 2 ? 132 : 92; g.fillStyle = `rgb(${v},${v * 0.92 | 0},${v * 0.78 | 0})`; g.fillRect(i * s, j * s, s - 1, s - 1); g.strokeStyle = 'rgba(220,210,190,0.28)'; for (let k = 0; k < 4; k++) { g.beginPath(); let x = i * s + bR(2, s - 2), y = j * s + 1; g.moveTo(x, y); while (y < (j + 1) * s - 3) { x = Math.min((i + 1) * s - 2, Math.max(i * s + 1, x + bR(-6, 6))); y += bR(4, 10); g.lineTo(x, Math.min(y, (j + 1) * s - 2)); } g.stroke(); } } }, 0.9);
  make('h_parkett', 128, (g, S) => { const s = S / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { const v = bR(0.75, 1.1); g.fillStyle = `rgb(${112 * v | 0},${74 * v | 0},${40 * v | 0})`; if ((i + j) % 2) g.fillRect(i * s, j * s + k * s / 4, s - 0.5, s / 4 - 1); else g.fillRect(i * s + k * s / 4, j * s, s / 4 - 1, s - 0.5); } }, 0.9);
}

// ---------- Möbel mit dem Rücken bündig an eine Wand (side: n = -z, s = +z, w = -x, e = +x), at = Koordinate entlang der Wand
const HSHELF = { di_shelf: 1.25, shelf_mx_3: 0.6, shelf_mp_5: 0.42 };
const HFACE = { n: 0, s: 180, w: 90, e: -90 };
function hPut(r, side, at, name, o = {}) {
  const f = HFACE[side], x = side === 'w' ? r.x1 + 1 : side === 'e' ? r.x2 - 1 : HX + at, z = side === 'n' ? r.z1 + 1 : side === 's' ? r.z2 - 1 : HZ + at;
  const obj = (o.deco ? deco : place)(name, [x, o.y || 0, z], f + (o.rot || 0), o.s ? { s: o.s } : {});
  const nv = new THREE.Vector3(Math.sin(f * DEG), 0, Math.cos(f * DEG)), back = minAlong(obj, nv);
  const plane = { n: r.z1 + 0.14, s: -(r.z2 - 0.14), w: r.x1 + 0.14, e: -(r.x2 - 0.14) }[side];
  obj.position.addScaledVector(nv, plane - back + (o.off || 0)); obj.updateMatrixWorld(true);
  const w = HSHELF[name]; if (w) for (let a = -w; a <= w; a += 0.24) { const t = f * DEG, s = o.s || 1, u = (a + bR(-0.04, 0.04)) * s, v = bR(-0.06, 0.08); shelfFill.push({ x: obj.position.x + u * Math.cos(t) + v * Math.sin(t), z: obj.position.z - u * Math.sin(t) + v * Math.cos(t), r: bR(0, 360), names: w > 1 ? ['canned_food_3', 'canned_food_4', 'canned_food_5', 'canned_food_mp_1', 'canned_food_mp_2', 'plastic_bottle_mx_1'] : ['canned_food_4', 'canned_food_mp_3', 'plastic_bottle_mx_1', 'paint_can_mx_1'], p: 0.4 }); }
  return obj;
}
const hAt = (name, x, z, rot = 0, o = {}) => (o.deco ? deco : place)(name, hW(x, z, o.y || 0), rot, o);
const hWood = (x, y, z, sx, sy, sz, tint = 0x6a4a34, o = {}) => slab(HX + x, y, HZ + z, sx, sy, sz, o.tex || 'wood_wall_1', { tint, ...o });

function buildHotel() {
  const old = new Set(scene.children); hotelTextures();
  for (const id in HROOMS) { const [x1, z1, x2, z2, H, look] = HROOMS[id]; hotel.rooms[id] = { id, x1: HX + x1, z1: HZ + z1, x2: HX + x2, z2: HZ + z2, cx: HX + (x1 + x2) / 2, cz: HZ + (z1 + z2) / 2, H, look: HLOOK[look] }; }
  hotel.cells = Object.values(hotel.rooms);
  slab(HX + 30, -0.2, HZ + 24, 72, 0.3, 60, 'concrete_tx_2', { tint: 0x30281f, cast: false });
  for (const r of hotel.cells) hotelShell(r);
  for (const o of HOPEN) hotelOpening(o);
  const R_ = hotel.rooms;
  // Aufzüge: Ankunft und Ausgang
  const lift = (z, o) => { const o2 = new Set(scene.children), L = makeLift([HX, 0, HZ + z], 90, o); for (const q of scene.children) if (!o2.has(q)) q.userData.dyn = true; slab(HX - 3.2, 1.5, HZ + z, 0.2, 3, 3, 'metal_floor_2', { tint: 0x333333 }); slab(HX - 1.6, -0.12, HZ + z, 3.4, 0.2, 4.2, 'metal_floor_2', { tint: 0x333333, cast: false }); return L; };
  W.liftH1 = lift(3, { lit: true }); W.liftH2 = lift(25);
  hotel.start = W.liftH1.start; hotel.exit = W.liftH2.start;
  hotelGrille();
  furnishHotel(R_);
  hotelLights();
  bakeSince(old, [W.fuseBox.o, W.grilleBox.o, hotel.gate.door, ...hotel.doors.map(d => d.pivot)]);
}

// Jeder Raum zeichnet seine eigenen Wandhälften, so hat jede Seite ihre eigene Tapete
function hotelShell(r) {
  const { x1, z1, x2, z2, H, look } = r, w = x2 - x1, d = z2 - z1, T = 0.12;
  slab(r.cx, -0.05, r.cz, w, 0.1, d, look.floor, { tint: look.ft, cast: false, rx: w, ry: d });
  slab(r.cx, H + 0.06, r.cz, w, 0.12, d, look.ceil, { tint: look.ct, cast: false, rx: w, ry: d });
  for (const side of ['n', 's', 'w', 'e']) {
    const ax = side === 'n' || side === 's', line = { n: z1, s: z2, w: x1, e: x2 }[side], a = ax ? x1 : z1, b = ax ? x2 : z2, dir = side === 'n' || side === 'w' ? 1 : -1, f = line + dir * T / 2;
    const gaps = HOPEN.filter(o => !!o[2] === ax && Math.abs((ax ? HZ + o[1] : HX + o[0]) - line) < 0.01).map(o => ({ c: ax ? HX + o[0] : HZ + o[1], w: o[3], h: o[4] })).filter(g => g.c > a && g.c < b).sort((p, q) => p.c - q.c);
    const piece = (u0, u1, y0, y1) => {
      const len = u1 - u0; if (len < 0.02 || y1 - y0 < 0.02) return; const c = (u0 + u1) / 2, h = y1 - y0, X = ax ? c : f, Z = ax ? f : c;
      slab(X, (y0 + y1) / 2, Z, ax ? len : T, h, ax ? T : len, look.wall, { tint: look.wt, cast: false, rx: len, ry: h });
      if (look.panel && y0 === 0) { const P = look.panel, i = dir * 0.02; slab(X + (ax ? 0 : i), P / 2, Z + (ax ? i : 0), ax ? len : T, P, ax ? T : len, 'wood_wall_1', { tint: 0x7a5840, cast: false, collide: false, rx: len, ry: P }); if (P > 0.5) slab(X + (ax ? 0 : i * 2), P + 0.03, Z + (ax ? i * 2 : 0), ax ? len : T, 0.07, ax ? T : len, 'wood_wall_1', { tint: 0x54382a, cast: false, collide: false }); }
      if (H > 3.4 && y1 === H) slab(X + (ax ? 0 : dir * 0.05), H - 0.12, Z + (ax ? dir * 0.05 : 0), ax ? len : 0.22, 0.24, ax ? 0.22 : len, 'plaster_1', { tint: 0xe8dcc4, cast: false, collide: false });
    };
    let u = a; for (const g of gaps) { piece(u, g.c - g.w / 2, 0, H); piece(g.c - g.w / 2, g.c + g.w / 2, g.h, H); u = g.c + g.w / 2; } piece(u, b, 0, H);
  }
}
function hotelOpening([x, z, ax, w, h, kind, main]) {
  const X = HX + x, Z = HZ + z, put = (u, y, su, sy, sd, tint, off = 0) => slab(X + (ax ? u : off), y, Z + (ax ? off : u), ax ? su : sd, sy, ax ? sd : su, 'wood_wall_1', { tint, collide: false, cast: false });
  if (kind === 'lift') return;
  if (kind === 'bruch') {                                                        // aufgebrochene Wand: ausgefranster Rand, Schutt, nackte Latten
    const br = (u, y, su, sy, rz) => { const m = slab(X + (ax ? u : 0), y, Z + (ax ? 0 : u), ax ? su : 0.27, sy, ax ? 0.27 : su, 'concrete_wall_5', { tint: 0xa89484, collide: false, cast: false }); m.rotation[ax ? 'z' : 'x'] = rz; m.updateMatrixWorld(true); };
    for (const s of [-1, 1]) for (let y = 0.15; y < h; y += 0.34) br(s * (w / 2 + bR(-0.09, 0.05)), y, bR(0.16, 0.36), bR(0.26, 0.44), bR(-0.4, 0.4));
    for (let u = -w / 2; u <= w / 2; u += 0.32) br(u, h + bR(-0.07, 0.08), bR(0.3, 0.44), bR(0.14, 0.32), bR(-0.35, 0.35));
    for (const s of [-1, 1]) { deco('debris_bricks_mx_' + (s > 0 ? 1 : 2), [X + (ax ? 0 : s * 0.7), 0.01, Z + (ax ? s * 0.7 : 0)], bR(0, 360), { s: 0.75 }); for (let k = 0; k < 3; k++) deco('ho_plaster', [X + bR(-0.9, 0.9), 0.02, Z + bR(-0.9, 0.9)], bR(0, 360), { s: bR(1, 2.2) }); }
    return;
  }
  const t = kind === 'weg' ? 0x5a5550 : 0x5e4030, j = kind === 'bogen' ? 0.16 : 0.1;
  for (const s of [-1, 1]) put(s * (w / 2 + j / 2 - 0.02), h / 2, j, h, 0.32, t); put(0, h + j / 2 - 0.02, w + j * 2 - 0.04, j, 0.32, t);
  if (kind === 'tuer') { const d = addHotelDoor(X, Z, !!ax, x + '/' + z); d.main = !!main; d.open = d.target = main ? 1 : 0; d.swing = ax ? (z === 36 || z === 18 ? 1 : -1) : (x === 42.5 ? 1 : -1); }
}
function addHotelDoor(x, z, alongX, k) {
  const leaf = deco(bP(['door_1_loose', 'door_2_loose']), [0, 0, 0], 0, { shadow: false });
  const pivot = new THREE.Group(); scene.add(pivot);
  // Scharnier an einer Seite der Öffnung, Blatt reicht 1 m in die Öffnung
  pivot.position.set(...(alongX ? [x + 0.55, 0, z] : [x, 0, z + 0.55])); pivot.rotation.y = alongX ? 0 : -Math.PI / 2;
  scene.remove(leaf); pivot.add(leaf); leaf.position.set(0, 0, 0); leaf.rotation.set(0, 0, 0); leaf.scale.set(1.08, 1.05, 1); pivot.traverse(m => m.userData.noCollide = true);
  const half = 0.62, d = { pivot, base: pivot.rotation.y, open: 0, target: 0, alongX, x, z, k, locked: false, swing: 1, slamT: 0 };
  d.box = alongX ? new THREE.Box3(new THREE.Vector3(x - half, -1, z - 0.14), new THREE.Vector3(x + half, 3, z + 0.14)) : new THREE.Box3(new THREE.Vector3(x - 0.14, -1, z - half), new THREE.Vector3(x + 0.14, 3, z + half));
  hotel.doors.push(d); return d;
}
// Rollgitter zwischen Lobby und Gästeflur: man sieht schon hindurch, kommt aber nicht weiter
function hotelGrille() {
  const x = HX + 44, z = HZ + 16, g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x6e6860, roughness: 0.6, metalness: 0.2 }), geos = [];
  const add = (sx, sy, sz, px, py, pz) => { const b = new THREE.BoxGeometry(sx, sy, sz); b.translate(px, py, pz); geos.push(b); };
  for (let k = 0; k <= 15; k++) add(2.7, k ? 0.035 : 0.12, 0.05, 0, 0.06 + k * 0.17, 0); for (let k = 0; k <= 12; k++) add(0.03, 2.62, 0.035, -1.32 + k * 0.22, 1.31, 0.02);
  for (const b of geos) { const q = new THREE.Mesh(b, m); q.userData.noCollide = true; q.castShadow = false; g.add(q); }
  g.position.set(x, 0, z); g.userData.noCollide = true; g.userData.dyn = true; scene.add(g);
  slab(x, 2.8, z - 0.24, 3.1, 0.4, 0.4, 'metal_floor_2', { tint: 0x777068, collide: false });
  const G = hotel.gate = { x, z, door: g, open: 0, target: 0 }; G.box = new THREE.Box3(new THREE.Vector3(x - 1.4, -1, z - 0.2), new THREE.Vector3(x + 1.4, 3.2, z + 0.2)); G.box.dyn = true; walls.push(G.box);
  W.grilleLamp = lamp([x, 3.2, z - 0.35], 0xff2a18, 4, 7, { glow: 0.6 });
  W.grilleBox = mount('wall_box_1', hW(47.2, 15.6, 1.35), 180, { far: 1.5 }); mount('wall_box_2', hW(47.8, 15.6, 1.5), 180, { far: 1.5 });
}
// Barrikade aus Möbeln quer über den Flur, bis unter die Decke
function hotelBlock(x, z, ax, face) {
  const p = (u, v) => ax ? [x + u, z + v] : [x + v, z + u], rot = ax ? 0 : 90, s = face;
  const put = (n, u, v, y, r, o = {}) => { const [a, b] = p(u, v); return hAt(n, a, b, rot + r, { y, ...o }); };
  put('wardrobe_mp_1', -0.72, 0, 0, s > 0 ? 0 : 180); put('wardrobe_mp_1', 0.7, s * -0.1, 0, s > 0 ? 8 : 188); put('bedside_table_1', -0.8, s * 0.62, 0, 14); put('tv_table_1', 0.2, s * 0.05, 2.1, -6, { s: 0.98 });
  put('old_mattress_mp_1', 0.35, s * 0.55, 0.62, 0, { rx: 82 * (ax ? 1 : 1), deco: 1, s: 0.95 }); put('chair_mp_4', 0.95, s * 0.75, 0.1, 40, { rz: 70, deco: 1 });
  for (let k = 0; k < 5; k++) { const [a, b] = p(bR(-0.2, 0.2), s * (0.4 + k * 0.02)), m = hWood(a, 0.55 + k * 0.48, b, ax ? 2.9 : 0.06, 0.2, ax ? 0.06 : 2.9, bP([0x7a6850, 0x6a5a48, 0x5a4c3c]), { collide: false }); m.rotation[ax ? 'z' : 'x'] = bR(-0.28, 0.28); m.updateMatrixWorld(true); }
  for (let k = 0; k < 4; k++) { const [a, b] = p(bR(-1.1, 1.1), s * bR(0.6, 1.7)); hAt('ho_tile', a, b, bR(0, 360), { deco: 1, y: 0.05 }); }
  const [a, b] = p(0, s * 1.1); hAt('debris_bricks_mx_1', a, b, bR(0, 360), { deco: 1, y: 0.01 });
}
// Kronleuchter: Ringe aus Messing mit Kerzen
function chandelier(x, y, z, s, on, fallen) {
  const g = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: 0x9a7a3a, roughness: 0.5, metalness: 0.3 }), wax = new THREE.MeshBasicMaterial({ color: on ? 0xffe0a0 : 0x8a8478 });
  const ring = (r, h) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 5, 14), brass); t.rotation.x = Math.PI / 2; t.position.y = h; g.add(t); const n = Math.round(r * 9); for (let k = 0; k < n; k++) { const a = k / n * 6.283, c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.17, 0.05), wax); c.position.set(Math.cos(a) * r, h + 0.11, Math.sin(a) * r); g.add(c); } for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(r * 2, 0.03, 0.03), brass); b.rotation.y = k * Math.PI / 4; b.position.y = h; g.add(b); } };
  ring(1, 0); ring(0.6, 0.42); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.1, 6), brass); st.position.y = 0.35; g.add(st);
  g.traverse(m => { m.castShadow = false; m.userData.noCollide = true; }); g.scale.setScalar(s); g.position.set(HX + x, y, HZ + z); if (fallen) g.rotation.set(0.24, 0.5, 0.2); g.userData.dyn = true; scene.add(g);
  if (!fallen) { const H = hotelIn(HX + x, HZ + z).H; slab(HX + x, (y + 0.8 * s + H) / 2, HZ + z, 0.04, H - y - 0.8 * s, 0.04, 'metal_rusty_tsk_1', { collide: false, cast: false }); }
  return g;
}

function furnishHotel(R) {
  const P = (id, side, at, name, o) => hPut(R[id], side, at, name, o);
  // ----- Lieferflur: Aufzug, Kartons, Koffer, Rollwagen
  P('anlieferung', 'n', 5.2, 'di_shelf', { s: 0.85 }); hAt('di_boxes', 7.2, 5.1, 10); P('anlieferung', 's', 3.4, 'shelf_mx_3'); P('anlieferung', 's', 5.4, 'electrical_equipment_1', { s: 0.9 });
  for (const [x, z, r] of [[2.4, 0.9, 20], [2.9, 1.3, 70]]) hAt('luggage_mp_1', x, z, r); hAt('cardboard_box_2', 1.2, 0.7, 12); hAt('di_bag', 1.0, 5.3, 0);
  // ----- Wäscherei: Maschinenreihe, Leinen mit Laken quer durch den Raum (Sicht versperrt, Weg bleibt frei)
  for (const x of [9.2, 10.4, 11.6, 12.8]) { P('waesche', 'n', x, 'machinery_1', { s: 1.45 }); }
  P('waesche', 'e', 2.2, 'di_washbasin', { s: 0.85 }); P('waesche', 'e', 5.4, 'di_shelf', { s: 0.8 }); P('waesche', 's', 10.2, 'shelf_mp_5'); hAt('table_large_2', 11.3, 6.6, 0); hAt('di_bags', 17, 7.1, 40); hAt('bucket_mx_1', 13.0, 7.2);
  for (const [z, x0, n] of [[2.6, 11.3, 2], [5.0, 9.6, 2]]) { slab(HX + x0 + n * 0.9 - 0.4, 2.32, HZ + z, n * 1.7 + 1, 0.02, 0.02, 'metal_rusty_tsk_1', { collide: false, cast: false }); for (let k = 0; k < n; k++) { const m = slab(HX + x0 + k * 1.75, 1.42, HZ + z, 1.45, 1.8, 0.03, 'fabric_tx_1', { tint: bP([0xfff4e0, 0xf0e4cc, 0xfffaf0]), collide: false }); m.rotation.y = bR(-0.05, 0.05); m.updateMatrixWorld(true); } }
  // ----- Küche: Herdzeile, Kochinsel, Arbeitstische
  P('kueche', 'w', 14.8, 'di_stoves'); P('kueche', 'w', 14.8, 'di_hood', { y: 2.2, deco: 1 }); P('kueche', 's', 10.8, 'di_oven'); P('kueche', 's', 12.1, 'di_fryer'); P('kueche', 's', 13.3, 'di_fryer'); P('kueche', 's', 15.6, 'di_stove'); P('kueche', 's', 18.4, 'di_fridge');
  P('kueche', 'n', 17.6, 'di_sink'); P('kueche', 'n', 10.8, 'di_prep'); hAt('di_prep', 12.4, 12.4, 90); hAt('di_prep', 12.4, 14.0, 90, { s: 0.98 }); hAt('di_prep', 16.6, 14.3, 0); P('kueche', 'e', 9.6, 'di_shelf', { s: 0.8 }); P('kueche', 's', 13.2, 'di_rack', { y: 1.9, deco: 1 });
  hAt('gas_cylinder_mx_1', 9.0, 8.8); hAt('bucket_mx_2', 15.4, 12.6); hAt('di_trash', 19.4, 14.2, -90);
  // ----- Vorratsraum (Abzweig)
  P('vorrat', 'w', 10, 'di_shelf', { s: 0.9 }); P('vorrat', 'w', 12.8, 'shelf_mp_5'); P('vorrat', 'n', 3, 'di_shelf', { s: 0.9 }); P('vorrat', 'n', 6, 'shelf_mx_3'); P('vorrat', 's', 3.6, 'di_fridge'); P('vorrat', 's', 1.4, 'di_boxes', { s: 0.9 }); hAt('wooden_crate_3', 5.6, 13.1, 12); hAt('cardboard_box_1', 6.7, 13.2, 30);
  // ----- Speisesaal: umgeworfene Tische links und rechts, in der Mitte bleibt eine Gasse
  const seat = (x, z, r, tip) => { hAt('dinner_table_1', x, z, r, tip ? { y: 0.56, rx: 90 } : {}); for (const [a, b, q] of [[-0.5, 1, 180], [0.5, 1, 180], [-0.5, -1, 0], [0.5, -1, 0]]) if (Math.random() < 0.7) { const c = Math.cos(r * DEG), s = Math.sin(r * DEG), u = a + bR(-0.15, 0.15), v = b * 1.05 + bR(-0.1, 0.3) * Math.sign(b); hAt('chair_mp_4', x + u * c + v * s, z - u * s + v * c, r + q + bR(-30, 30)); } };
  seat(23.4, 5.6, 0); seat(27.6, 5.3, 6, 1); seat(31.8, 5.6, 0); seat(23.6, 15.4, 90); seat(31.6, 15.0, 0); seat(33.6, 7.4, 90, 1); seat(26.0, 15.2, 4, 1);
  P('speisesaal', 'n', 25.6, 'display_cabinet_mp_1'); P('speisesaal', 'n', 29.7, 'display_cabinet_mp_1'); P('speisesaal', 'e', 5.0, 'table_large_2', { rot: 90 }); P('speisesaal', 's', 21.4, 'di_plant', { s: 1.4 }); hAt('di_plant', 35.2, 13, 0, { s: 1.5 }); hAt('di_plant', 35.2, 7.6, 40, { s: 1.5 });
  for (const x of [22.6, 27.6, 32.6]) for (const s of [-1, 1]) deco('ho_curtain', hW(x + s * 0.55, 3.24, 0.15), 0, { s: [0.42, 1.35, 1] });
  // ----- Bar (Abzweig): Theke, Hocker, Sitzecke
  hWood(26.6, 0.55, 22.0, 6.2, 1.1, 0.6, 0x5a3c2a); hWood(26.6, 1.13, 21.95, 6.5, 0.07, 0.8, 0x3a2418); hWood(29.55, 0.55, 23.1, 0.6, 1.1, 1.7, 0x5a3c2a); hWood(29.55, 1.13, 23.1, 0.8, 0.07, 1.9, 0x3a2418);
  for (const x of [24.2, 25.4, 26.8, 28.2]) hAt('di_stool', x, 21.0 + bR(-0.1, 0.1), bR(0, 360)); P('bar', 's', 25.2, 'di_cooler'); P('bar', 's', 27.6, 'display_cabinet_mp_1'); P('bar', 'e', 20.6, 'di_booth', { s: 0.9 }); hAt('di_coffee', 27.8, 22.1, 0, { y: 1.16, deco: 1, s: 0.8 }); P('bar', 'n', 24.4, 'sofa_1'); P('bar', 'e', 23.8, 'speaker_mx_1', { y: 1.2, deco: 1 });
  // ----- Lobby: vernagelte Eingangstüren im Norden, Rezeption im Osten, Sitzgruppen, Säulen, Standuhr
  for (const [x, z] of [[40, 4.4], [40, 12.6], [49, 4.4], [49, 12.6]]) { slab(HX + x, 2.3, HZ + z, 0.7, 4.6, 0.7, 'plaster_1', { tint: 0xe0d0b4, rx: 1, ry: 4.6 }); slab(HX + x, 0.5, HZ + z, 0.84, 1, 0.84, 'wood_wall_1', { tint: 0x7a5840 }); slab(HX + x, 4.4, HZ + z, 0.95, 0.35, 0.95, 'plaster_1', { tint: 0xe8dcc4, collide: false }); }
  { const x = 44.5; hWood(x, 1.4, 0.2, 3.4, 2.8, 0.12, 0x5a4030); for (const s of [-1, 1]) hWood(x + s * 0.82, 1.25, 0.3, 1.5, 2.4, 0.08, 0x7a5a40); for (let k = 0; k < 6; k++) { const m = hWood(x + bR(-0.2, 0.2), 0.5 + k * 0.42, 0.4, 3.3, 0.2, 0.05, bP([0x9a8668, 0x8a7658]), { collide: false }); m.rotation.z = bR(-0.14, 0.14); m.updateMatrixWorld(true); } for (const s of [-1, 1]) { hWood(x + s * 3.4, 1.9, 0.16, 2.2, 2.4, 0.06, 0x3a4a5a, { tex: 'plaster_1', collide: false }); for (let k = 0; k < 4; k++) { const m = hWood(x + s * 3.4, 1.0 + k * 0.6, 0.24, 2.5, 0.22, 0.05, 0x8a7658, { collide: false }); m.rotation.z = bR(-0.12, 0.12); m.updateMatrixWorld(true); } } }
  hWood(51.2, 0.58, 7.2, 0.7, 1.16, 5.6, 0x6a4630); hWood(51.1, 1.2, 7.2, 1.0, 0.08, 5.9, 0x3e281a); hWood(52.4, 0.58, 9.75, 1.8, 1.16, 0.6, 0x6a4630); hWood(52.4, 1.2, 9.75, 1.9, 0.08, 0.85, 0x3e281a);
  hWood(53.8, 2.0, 8.0, 0.12, 1.5, 3.0, 0x4a3020, { collide: false }); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { slab(HX + 53.72, 1.5 + j * 0.34, HZ + 6.75 + i * 0.36, 0.06, 0.02, 0.3, 'wood_wall_1', { tint: 0x7a5638, collide: false, cast: false }); if (Math.random() < 0.3) slab(HX + 53.7, 1.42 + j * 0.34 + 0.18, HZ + 6.75 + i * 0.36, 0.02, 0.09, 0.03, 'metal_rusty_tsk_1', { tint: 0xe0b860, collide: false, cast: false }); }
  hAt('of_computer_monitor', 51.2, 8.4, 90, { y: 1.24, deco: 1 }); hAt('of_desk_phone_with_cable', 51.2, 6.0, 90, { y: 1.24, deco: 1 }); hAt('chair_mp_4', 52.5, 7.4, -80);
  hAt('carpet_mp_1', 44, 8, 0, { deco: 1, y: 0.012, s: [2.2, 1, 2.4] }); hAt('sofa_1', 41.6, 2.0, 30); hAt('armchair_1', 38.6, 3.4, 110); hAt('table_large_3', 40.4, 13.9, 0, { s: 0.8 }); P('lobby', 's', 38.4, 'sofa_3'); P('lobby', 'w', 5.0, 'sofa_1'); P('lobby', 'w', 14.6, 'di_vending'); P('lobby', 's', 50.6, 'of_book_case'); P('lobby', 'n', 52.4, 'di_plant', { s: 1.6 }); P('lobby', 'n', 37.0, 'di_plant', { s: 1.6 });
  for (const [x, z, r] of [[46.6, 1.7, 15], [47.2, 2.3, 80], [43.0, 2.5, -30], [41.5, 11.2, 50]]) hAt('luggage_mp_1', x, z, r); mount('clock_1', hW(36.2, 8, 3.5), 90, { off: 0.03 });
  sprayDecal('HOTEL TIEFENRUH', hW(53.8, 8.0, 3.4), -90, { w: 3.6, color: '#c8a050', font: 'bold 60px Georgia, serif' });
  // ----- Büro und Toiletten (Abzweige)
  P('buero', 'n', 57.6, 'of_desk1_weathered'); hAt('of_office_chair_black', 57.6, 4.0, 160); P('buero', 'e', 5.4, 'of_book_case'); P('buero', 's', 59.4, 'of_file_cabinet_large', { s: 1.2 }); P('buero', 's', 56.4, 'of_couch_blue'); mount('painting_1', hW(56.4, 8.7, 1.9), 180);
  P('toilette', 'e', 13.0, 'di_cubicles'); for (const z of [11.25, 13.0, 14.75]) P('toilette', 'e', z, 'di_toilet', { off: 0.1 }); P('toilette', 'n', 56.6, 'di_washbasin'); hAt('di_trash', 54.7, 15.3, 90);
  // ----- Gästeflur 1: Barrikade in der Mitte, der Weg führt durch die Zimmer 101 bis 105
  hotelBlock(44, 23.0, true, -1); hotelBlock(44, 27.4, true, 1); boundary(HX + 42.5, HZ + 22.75, HX + 45.5, HZ + 27.65, 3); hAt('di_bags', 43.2, 21.4, 60);
  for (const [x, z, r] of [[42.9, 17.4, 90], [45.0, 32.2, -80]]) hAt('luggage_mp_1', x, z, r); P('flur1', 'w', 29, 'ho_radiator');
  // Zimmer: Bett, Nachttisch, Schrank … jedes ein wenig anders
  const bedroom = (id, b, bz, o) => { P(id, b, bz, o.bed || 'bed_4', { rot: 90 }); const s = o.bed === 'bed_5' ? 1.1 : 1.5; for (const k of o.night || [-1, 1]) { const q = P(id, b, bz + k * s, 'bedside_table_1'); if (Math.random() < 0.5) deco('of_square_desklamp', [q.position.x, 0.64, q.position.z], bR(0, 360), { s: 0.9 }); } for (const [side, at, n, k] of o.more) P(id, side, at, n, k); const r = R[id]; mount('painting_1', b === 'n' ? [HX + bz, 1.8, r.z1 + 0.3] : b === 's' ? [HX + bz, 1.8, r.z2 - 0.3] : b === 'w' ? [r.x1 + 0.3, 1.8, HZ + bz] : [r.x2 - 0.3, 1.8, HZ + bz], HFACE[b], { far: 1 }); };
  bedroom('z101', 'e', 18.0, { night: [1], more: [['n', 47, 'wardrobe_mp_1'], ['w', 20.5, 'tv_table_1', { s: 0.8 }]] });
  bedroom('z103', 'e', 24.3, { bed: 'bed_5', more: [['s', 46.7, 'wardrobe_mp_1'], ['w', 24, 'sofa_3']] });
  bedroom('z105', 'e', 31.0, { night: [-1], more: [['s', 47.2, 'tv_table_1'], ['n', 46.4, 'display_cabinet_mp_1']] });
  bedroom('z102', 'w', 20.0, { bed: 'bed_5', more: [['n', 40.4, 'wardrobe_mp_1'], ['n', 38.4, 'tv_table_1']] });
  bedroom('z104', 's', 37.8, { more: [['w', 23.7, 'wardrobe_mp_1'], ['e', 25, 'sofa_1']] });
  bedroom('z106', 'n', 38.4, { bed: 'bed_5', more: [['s', 40.6, 'wardrobe_mp_1'], ['s', 38.2, 'tv_table_1']] });
  // ----- Gästeflur 2: zweite Barrikade, der Weg führt durch 109 und 111
  hotelBlock(35.1, 34.5, false, 1); hotelBlock(29.9, 34.5, false, -1); boundary(HX + 29.65, HZ + 33, HX + 35.35, HZ + 36, 3);
  P('flur2', 'n', 41.4, 'ho_radiator'); P('flur2', 'n', 23.4, 'table_large_2', { s: 0.75 }); hAt('ho_cart', 39.2, 35.4, 80); hAt('luggage_mp_1', 21.2, 35.3, 10);
  bedroom('z108', 'n', 33, { more: [['w', 31.6, 'wardrobe_mp_1'], ['w', 29.4, 'tv_table_1', { s: 0.9 }]] });
  bedroom('z110', 'n', 27, { bed: 'bed_5', more: [['e', 31.4, 'wardrobe_mp_1'], ['w', 29.4, 'sofa_3']] });
  bedroom('z107', 'e', 39.4, { more: [['s', 40.6, 'wardrobe_mp_1'], ['w', 38.4, 'tv_table_1']] });
  bedroom('z109', 's', 35.4, { bed: 'bed_5', more: [['e', 38.0, 'wardrobe_mp_1'], ['n', 34.4, 'sofa_3']] });
  bedroom('z111', 's', 29.2, { more: [['w', 40.6, 'wardrobe_mp_1'], ['n', 30.6, 'tv_table_1']] });
  bedroom('z113', 'w', 39.4, { bed: 'bed_5', more: [['s', 23, 'wardrobe_mp_1'], ['e', 39.6, 'sofa_1']] });
  hAt('old_mattress_mp_1', 47.6, 25.7, 30, { deco: 1, y: 0.01 }); hAt('ho_pillow', 48, 29.6, 40, { deco: 1 });
  // geschlossene Zimmertüren in den Fluren (nur Kulisse: dahinter liegt der versperrte Teil) und Zimmernummern
  const num = (n, x, z, r) => sprayDecal(String(n), hW(x, z, 1.72), r, { w: 0.42, color: '#d8b060', font: 'bold 130px Georgia, serif' });
  num(101, 45.3, 17.65, -90); num(102, 42.7, 21.15, 90); num(105, 45.3, 29.45, -90); num(106, 42.7, 31.55, 90); num(107, 42.95, 35.8, 180); num(109, 38.15, 35.8, 180); num(111, 28.55, 35.8, 180); num(110, 24.65, 33.2, 0); num(113, 23.55, 35.8, 180);
  // ----- Ballsaal: Bühne im Westen, herabgestürzter Kronleuchter, runde Tische am Rand
  slab(HX + 2.3, 0.45, HZ + 40.5, 4.2, 0.9, 11, 'wood_wall_1', { tint: 0x6a4a34 }); slab(HX + 2.3, 0.92, HZ + 40.5, 4.4, 0.06, 11.2, 'wood_floor_1', { tint: 0xb09070 });
  for (let k = 0; k < 9; k++) if (k < 3 || k > 5) slab(HX + 4.0 + (k % 2) * 0.12, 2.95, HZ + 35.4 + k * 1.27, 0.14, 4.1, 1.2, 'fabric_tx_1', { tint: 0xd02820, collide: false }); slab(HX + 4.1, 4.75, HZ + 40.5, 0.3, 0.9, 11.2, 'fabric_tx_1', { tint: 0xb82018, collide: false }); boundary(HX, HZ + 34.9, HX + 4.45, HZ + 46.1, 6);
  P('ballsaal', 'w', 40.5, 'speaker_mx_1', { y: 2.2, deco: 1, s: 1.6 }); hAt('table_large_3', 2.2, 40.4, 90, { y: 0.95, deco: 1 });
  const round = (x, z, tip) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 14), texMat('fabric_tx_1', 1.7, 1.7, 0xfff0d8)), c = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.0, 0.72, 14, 1, true), texMat('fabric_tx_1', 3, 1, 0xf4e4cc)); c.material.side = THREE.DoubleSide; const g = new THREE.Group(); t.position.y = 0.76; c.position.y = 0.4; g.add(t, c); g.position.set(HX + x, tip ? 0.85 : 0, HZ + z); if (tip) g.rotation.set(1.45, tip, 0); scene.add(g); g.updateMatrixWorld(true); statics.push(g); for (let k = 0; k < 4; k++) { const a = k * 1.57 + bR(-0.3, 0.3); if (Math.random() < 0.7) hAt('chair_mp_4', x + Math.cos(a) * 1.45, z + Math.sin(a) * 1.45, 90 - a / DEG + 180 + bR(-25, 25)); } };
  round(7.4, 45.2); round(11.6, 45.8); round(16.4, 45.0, 0.6); round(17.6, 40.2); round(13.6, 32.9, 2.2); round(7.2, 38.6);
  chandelier(12, 0.5, 40, 1.35, false, true); boundary(HX + 10.7, HZ + 38.8, HX + 13.3, HZ + 41.2, 1.5); for (let k = 0; k < 7; k++) hAt('ho_plaster', 12 + bR(-2.4, 2.4), 40 + bR(-2.4, 2.4), bR(0, 360), { deco: 1, y: 0.02, s: bR(1.2, 3) }); chandelier(16.5, 3.4, 35.6, 0.9, true); chandelier(8.4, 3.4, 34.6, 0.9, true);
  P('ballsaal', 's', 18.6, 'display_cabinet_mp_1'); P('ballsaal', 'e', 37.6, 'table_large_2', { rot: 90 }); P('ballsaal', 'n', 17.6, 'sofa_1'); P('ballsaal', 'n', 11, 'di_plant', { s: 1.6 });
  // ----- Umkleide hinter dem Ballsaal (Abzweig)
  P('umkleide', 'n', 22.6, 'wardrobe_mp_1'); P('umkleide', 'n', 24.2, 'wardrobe_mp_1'); P('umkleide', 'e', 44.6, 'of_desk1_weathered'); hAt('chair_mp_4', 25.4, 44.6, 90); P('umkleide', 's', 23.4, 'sofa_1'); hAt('di_boxes', 26.2, 47.2, 0, { s: 0.8 });
  // ----- Aufzugshalle: Sicherungskasten neben der Aufzugtür, etwas Deckung
  W.fuseBox = mount('wall_box_1', hW(0.4, 28.6, 1.4), 90, { far: 1 }); P('aufzug', 'n', 4.2, 'sofa_1'); P('aufzug', 'n', 10.8, 'of_book_case'); P('aufzug', 'e', 22.4, 'di_vending'); hAt('bench_mx_1', 7, 22.6, 0); hAt('armchair_1', 12.4, 29.6, -140); P('aufzug', 's', 2.6, 'di_plant', { s: 1.6 }); hAt('carpet_mp_1', 5, 25, 90, { deco: 1, y: 0.012, s: [1.6, 1, 1.7] });
  for (const z of [22.2, 27.9]) { slab(HX + 9.2, 1.8, HZ + z, 0.7, 3.6, 0.7, 'plaster_1', { tint: 0xe0d0b4, rx: 1, ry: 3.6 }); slab(HX + 9.2, 0.5, HZ + z, 0.84, 1, 0.84, 'wood_wall_1', { tint: 0x7a5840 }); } sprayDecal('SIE HÖREN ALLES', hW(0.3, 21.4, 1.9), 90, { w: 2.2 });
  // ----- Technikraum (Abzweig)
  P('technik', 'n', 17, 'generator_1', { s: 0.9 }); P('technik', 'e', 23.4, 'electrical_equipment_1', { s: 0.95 }); P('technik', 's', 16, 'shelf_mx_3'); P('technik', 's', 18.4, 'shelf_mp_5'); hAt('gas_cylinder_mx_1', 19.3, 26.6); hAt('jerrycan_1', 19.2, 25.4);
  // ----- Dreck, Blut, Papier
  for (const id in R) { const r = R[id], n = Math.max(1, Math.round((r.x2 - r.x1) * (r.z2 - r.z1) / 34)); for (let k = 0; k < n; k++) deco('trash_' + (1 + Math.floor(bR(0, 5))), [bR(r.x1 + 0.9, r.x2 - 0.9), bR(0.002, 0.012), bR(r.z1 + 0.9, r.z2 - 0.9)], bR(0, 360)); if (Math.random() < 0.6) deco('cobweb_4', [r.x1 + 0.16, r.H - 0.02, r.z1 + 0.16], 0); }
  for (const [x, z, s] of [[6.4, 3.4, 1.6], [14.2, 6.6, 2], [18.2, 11.6, 2.4], [28.6, 9.4, 2.6], [34, 10.4, 2], [44.6, 9.6, 3], [44.2, 17.6, 1.8], [48.4, 20.4, 2], [49.4, 26, 2.4], [44, 32, 2], [37, 38, 2], [30.6, 39.2, 2.2], [24, 34.4, 2], [15, 35, 2.6], [8, 33.4, 2.4], [6.2, 24.4, 2.2], [57.6, 12.6, 2], [26, 20, 2]]) blood([HX + x, 0.004, HZ + z], s, bR(0, 6));
  // ----- Fundorte: [x, z], die Höhe ergibt sich aus dem, was dort steht
  hotel.keySpots = [[57.0, 2.7], [52.4, 9.75], [27.2, 22.0], [57.0, 9.7], [58.2, 6.4]];
  hotel.fuseSpots = [[[47.2, 24.4], [46.9, 31.6], [41.5, 21.8], [40.0, 24.2], [38.2, 32.2]], [[34.4, 37.0], [30.6, 36.7], [41.2, 38.2], [31.0, 29.4], [27.4, 31.8], [24.9, 38.9]], [[25.9, 44.2], [18.9, 37.6], [23.4, 46.9], [16.2, 27.3]]];
  hotel.loot = [['ammo', 10.8, 8.7], ['band', 3.0, 8.6], ['ammo', 6.0, 8.5], ['bat', 0.5, 12.8], ['band', 11.3, 6.6], ['ammo', 35.3, 5.0], ['band', 24.4, 18.9], ['ammo', 29.5, 23.4], ['ammo', 51.2, 5.2], ['ammo', 40.4, 13.9], ['band', 51.2, 7.2], ['bat', 58.6, 2.7], ['ammo', 56.0, 9.7],
    ['band', 45.95, 20.3], ['ammo', 41.4, 19.3], ['ammo', 41.7, 25.0], ['band', 30.5, 29.8], ['ammo', 39.5, 38.8], ['band', 37.6, 32.4], ['ammo', 26.7, 38.0], ['bat', 24.6, 29.6], ['ammo', 23.4, 33.5], ['ammo', 7.2, 38.6], ['band', 11.6, 45.8], ['ammo', 7.4, 45.2], ['ammo', 7.0, 22.6], ['band', 3.6, 19.6], ['ammo', 16.0, 27.6], ['band', 18.4, 27.7], ['ammo', 24.0, 46.9]];
}
// Nur der Hauptweg ist beleuchtet. In den Nebenräumen brennt nichts.
function hotelLights() {
  const c = (x, z, o = {}) => { const H = hotelIn(HX + x, HZ + z).H; if (!o.bare) deco('ceiling_lamp_mp_1_on', hW(x, z, H), 0, { s: 1.3 }); return lamp(hW(x, z, H - 0.4), o.col || 0xffc890, o.i || 6, o.d || 9, { glow: o.g || 0.7, flick: o.f || 0, group: 'hotel' }); };
  const wall = (x, z, r) => { const m = mount('lamp_mx_1_b_on', hW(x, z, 2.05), r, { far: 1 }); const q = Math.sin(r * DEG), e = Math.cos(r * DEG); m.lamp = lamp(hW(x + q * 0.25, z + e * 0.25, 2.05), 0xffb46a, 4.5, 7, { glow: 0.6, flick: 0.03, group: 'hotel' }); m.d = new THREE.Vector3(q * 0.22, 0.05, e * 0.22); };
  c(4.5, 3, { col: 0xfff0d0 }); c(12, 4, { col: 0xf0f0e0, i: 5, f: 0.3 }); c(15.6, 6.4, { col: 0xf4f0dc }); c(14.6, 11, { col: 0xf4f0dc, i: 6.5 }); c(18.2, 12, { col: 0xf4f0dc, i: 5 });
  chandelier(25, 2.9, 10, 0.75, true); lamp(hW(25, 10, 2.7), 0xffc070, 9, 12, { glow: 1.1, group: 'hotel' }); chandelier(32.6, 2.9, 10, 0.75, true); lamp(hW(32.6, 10, 2.7), 0xffc070, 9, 12, { glow: 1.1, flick: 0.06, group: 'hotel' });
  chandelier(44.4, 3.2, 8, 1.15, true); lamp(hW(44.4, 8, 2.9), 0xffc070, 13, 16, { glow: 1.6, group: 'hotel' }); wall(41.2, 15.8, 180); wall(46.4, 15.8, 180); lamp(hW(52.4, 7.4, 2.4), 0xffc070, 4, 6, { glow: 0.4, group: 'hotel' });
  wall(42.7, 18.2, 90); c(44, 19.6, { i: 5, d: 8 }); c(48.6, 19.2, { i: 5 }); c(49.2, 24.4, { i: 4.5, f: 0.4 }); c(47.6, 29.8, { i: 5 }); c(44, 30.4, { i: 5, d: 8 }); wall(45.3, 34.5, -90); c(41.4, 34.5, { i: 5, d: 8 }); c(37.2, 38.4, { i: 5 }); c(29.4, 38.8, { i: 5, f: 0.25 }); c(25.4, 34.5, { i: 5, d: 8 }); wall(21.4, 33.2, 0);
  lamp(hW(16.5, 35.6, 3.2), 0xffc070, 9, 12, { glow: 1.1, group: 'hotel' }); lamp(hW(8.4, 34.6, 3.2), 0xffc070, 10, 13, { glow: 1.1, group: 'hotel' }); wall(4.6, 30.8 + 0.4, 0); wall(9.4, 30.8 + 0.4, 0);
  c(7, 28, { i: 6, d: 9 }); c(4, 24.6, { i: 7, d: 10, col: 0xfff0d0 }); W.liftLampH = lamp(hW(0.4, 25, 3.2), 0xff2a18, 3, 6, { glow: 0.5 });
}

// ---------- Ablauf im Hotel: Speicherpunkte, zweimal Durchhalten (Gitter in der Lobby, Aufzug am Ende)
const hotelRun = { hold: 0, cp: 0, wave: 0, sn: 0, fw: 0 };
const HWAVES = [[42, 8], [27, 8], [11, 7]], HFINAL = [[52, 9], [36, 8], [20, 10], [7, 8]];
const HCP = [['kueche', 1, 14.5, 10, Math.PI], ['lobby', 2, 38, 10, -Math.PI / 2], ['flur1', 3, 44, 18, Math.PI], ['flur2', 4, 43.4, 34.5, Math.PI / 2], ['z111', 5, 29, 38.6, Math.PI / 2], ['ballsaal', 6, 18.4, 34.5, Math.PI / 2], ['aufzug', 7, 7, 28.6, 0]];
function hotelNav(open) { const N = NAV.hotel, G = hotel.gate; if (!N) return; if (!G.nav) { G.nav = []; for (let x = G.box.min.x; x <= G.box.max.x; x += N.cs / 2) for (let z = G.box.min.z; z <= G.box.max.z; z += N.cs / 2) { const k = navIdx(N, x, z); if (k >= 0 && N.g[k] && !G.nav.includes(k)) G.nav.push(k); } } for (const k of G.nav) N.g[k] = open ? 1 : 0; }
function updateHotelRun(dt) {
  const G = hotel.gate; G.open += THREE.MathUtils.clamp(G.target - G.open, -dt * 0.45, dt * 0.45); G.door.position.y = G.open * 2.5; const off = G.open > 0.7; if (off !== !!G.box.off) { G.box.off = off; hotelNav(off); }
  if (mapIdx !== 3 || !live()) return; const all = [player.pos, ...mates().map(m => m.pos)], host = !MP.on || MP.host, me = hotelIn(player.pos.x, player.pos.z, 0);
  if (all.some(p => hotelIn(p.x, p.z, 0)?.id === 'lobby')) complete('way', 'Die Lobby. Der Haupteingang ist zugenagelt.');
  if (me) for (const [id, n, x, z, yaw] of HCP) if (me.id === id && hotelRun.cp < n) { hotelRun.cp = n; checkpoint = { pos: new THREE.Vector3(HX + x, 0, HZ + z), yaw, idx: 3 }; }
  if (hotelRun.hold > 0) {
    hotelRun.hold -= dt; const k = hotelRun.wave;
    if (host && k < HWAVES.length && hotelRun.hold < HWAVES[k][0]) { hotelRun.wave++; callHorde(HWAVES[k][1], ['Der Alarm hat sie geweckt!', 'Da kommen noch mehr!', 'Gleich ist offen!'][k]); if (k === 1) hotelSpecial('contort'); }
    hotelRun.sn -= dt; if (hotelRun.sn <= 0) { hotelRun.sn = 1.6; playAt(new THREE.Vector3(G.x, 3, G.z), 'button_1', 1.3, 14, 0.55); }
    if (hotelRun.hold <= 0) { hotelRun.hold = 0; if (mpOnce('R')) W.openGrille(); }
  }
  if (finale && !flags.exitOpen && host && hotelRun.fw < HFINAL.length && finale.t < HFINAL[hotelRun.fw][0]) { const k = hotelRun.fw++; callHorde(HFINAL[k][1], ['Sie kommen durch den Ballsaal!', 'Haltet durch!', 'Noch mehr!', 'Der Aufzug ist gleich da!'][k]); if (k === 1) { hotelSpecial('brute'); message('ER kommt!', 3); } if (k === 2) hotelSpecial('hound'); }
}
function hotelSpecial(kind) { const s = hordeSpot(14, 34); if (!s) return; const m = new Monster(kind, s.pos, { mode: 'lurk' }); m.last.copy(player.pos); m.alert(); if (kind === 'brute') { m.startChase(); play('daemon_roar_1', 1.2); player.shake = 0.8; flickerT = 1; } }
// Höhe der obersten Fläche an einer Stelle (Tisch, Regal, Boden)
function hotelTop(x, z) { const h = collider.boundsTree.raycastFirst(new THREE.Ray(new THREE.Vector3(HX + x, 1.75, HZ + z), new THREE.Vector3(0, -1, 0)), THREE.DoubleSide); return [HX + x, (h ? Math.max(0, h.point.y) : 0) + 0.02, HZ + z]; }
function setupHotel() {
  const spot = l => l.splice(Math.floor(Math.random() * l.length), 1)[0];
  W.masterKey = pickup('key_mp_2', hotelTop(...spot(hotel.keySpots)), 'Generalschlüssel nehmen', () => { inv.masterKey = true; complete('key', 'Der Generalschlüssel des Hotels.'); setTimeout(() => { for (const L of lamps) if (L.group === 'hotel' && L.p.distanceTo(player.pos) < 14) L.dead = 5; flickerT = 1.5; play('impact_glass', 0.9); play('sfx_poltergeist_mx_2', 0.9); }, 1500); }, { s: 1.3, color: 0xffe08a });
  W.fuses = hotel.fuseSpots.map(l => pickup('battery_mp_1', hotelTop(...spot(l)), 'Sicherung nehmen', () => { inv.fuses++; renderTasks(); message('Sicherung (' + inv.fuses + '/3)'); if (inv.fuses >= 3) complete('fuses', 'Drei Sicherungen. Das reicht für einen Aufzug.'); else setTimeout(() => phantom('door') || phantom('lightsout'), 2000); }, { s: 1.6, color: 0x9ad0ff }));
  for (const [t, x, z] of hotel.loot) { const p = hotelTop(x, z); if (t === 'ammo') pickup('ammo_box_mp_1', p, 'Munition nehmen', () => giveAmmo()); else if (t === 'band') pickup('bandage_mp_1', p, 'Verband nehmen', () => { inv.bandages++; message('Verband eingesteckt.'); }); else pickup('car_battery_1', p, 'Batterie nehmen', () => { player.battery = 100; message('Taschenlampe voll geladen.'); }, { s: 0.5 }); }
  for (const [di, d] of hotel.doors.entries()) {
    const o = new THREE.Object3D(); o.position.set(d.x, 1.2, d.z); scene.add(o);
    addInteract(o, () => d.open > 0.5 ? 'Tür schließen' : 'Tür öffnen', () => { d.target = d.open > 0.5 ? 0 : 1; d.fast = 0; d.swing = (d.alongX ? Math.sign(d.z - player.pos.z) : -Math.sign(d.x - player.pos.x)) || 1; playAt(o.position, 'door_1_open', 0.7, 3, rnd(0.9, 1.1)); }, { range: 2.2, radius: 0.55 }).door = di;
  }
  addInteract(W.grilleBox.o, () => flags.grille ? 'Gitter ist offen' : hotelRun.hold > 0 ? 'Gitter öffnet sich…' : inv.masterKey ? 'Gitter aufschließen' : 'Gitter (Schlüssel fehlt)', () => {
    if (flags.grilleOn) return; if (!inv.masterKey) { play('button_2', 0.6, 0.5); message('Das Schloss braucht den Generalschlüssel.'); return; }
    flags.grilleOn = true; complete('way'); complete('grille', 'Der Alarm geht los! Das Gitter braucht Zeit. <b>Halte durch!</b>'); hotelRun.hold = 45; hotelRun.wave = 0; hotelRun.sn = 0.5; W.grilleLamp.color.set(0xffa020); W.grilleLamp.flick = 0.8; play('heavy_door_lock-unlock_1', 0.9);
  }, { range: 2.4, radius: 0.5 });
  W.openGrille = () => { if (flags.grille) return; flags.grille = true; hotelRun.hold = 0; complete('ghold', '<b>Das Gitter ist offen!</b>'); hotel.gate.target = 1; W.grilleLamp.color.set(0x2aff5a); W.grilleLamp.flick = 0; playAt(new THREE.Vector3(hotel.gate.x, 1.5, hotel.gate.z), 'heavy_door_open-close_1', 1.2, 14); };
  addInteract(W.fuseBox.o, () => flags.liftCalled ? 'Aufzug kommt…' : 'Sicherungen einsetzen (' + inv.fuses + '/3)', () => {
    if (flags.liftCalled) return; if (inv.fuses < 3) { message('Hier fehlen drei Sicherungen. Ich habe ' + inv.fuses + '.'); play('button_2', 0.6); return; } startFinale();
  }, { range: 2.4, radius: 0.5 });
}
function spawnHotel() {
  const N = NAV.hotel, at = (x, z) => { const k = nearestFree(N, navIdx(N, HX + x, HZ + z)); return k < 0 ? null : cellPos(N, k); };
  strewn([[12, 5.6], [16.4, 2.6], [11.4, 10.6], [15, 13], [18.6, 16], [23, 8], [26, 12], [29.6, 8.6], [33.4, 12.6], [30, 13], [38.6, 7], [42.6, 5.6], [46, 11.4], [49.8, 14.4], [52.4, 12.2], [44, 20.4], [49.4, 20], [48, 25.6], [50, 29.6], [44, 29.4], [40.6, 34.4], [44.2, 35.2], [37, 40.4], [34, 40.6], [31, 38], [27.6, 38.6], [24.6, 34.6], [17, 38], [14.4, 43], [9.6, 42.4], [10, 36], [6, 33], [11.4, 25], [4.6, 22.4], [57.6, 5.6], [24.6, 23.6], [3.6, 11.4], [41, 30.6], [41.6, 40], [23.4, 38.4]].filter(() => Math.random() < 0.85).map(([x, z]) => at(x, z)), 9);
  new Monster('hound', at(6.6, 12.4), { mode: 'lurk', wakeR: 7 }); W.wrapperH = new Monster('wrapper', at(50, 22.6), { mode: 'lurk', dir: Math.PI, wakeR: 6, bigScare: true }); new Monster('wrapper', at(33, 29.6), { mode: 'lurk', wakeR: 6 });
  new Monster('weaver', at(31, 38.2), { mode: 'hang', dir: 0 }); const w = [at(15.6, 37), at(15, 43), at(9, 43), at(8.6, 36.6), at(12, 35)]; new Monster('contort', w[2].clone(), { mode: 'patrol', way: w });
  W.dollH = new Doll(at(38.4, 12.4), { wake: () => inv.masterKey });
}
