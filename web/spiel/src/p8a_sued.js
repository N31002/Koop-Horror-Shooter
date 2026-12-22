// ================================================================ INDUSTRIEGEBIET SÜD: Werkstor → Verwaltung (3 Stockwerke) → Brücke → Kesselhaus (3 Ebenen) → Tanklager → Gasse → Containerhof → Kraftwerk → Steg → altes Werk
const sued = { b: {} };
function buildSouth() {
  const X = c => YX + c * YT, Z = r => YZ + r * YT, Bd = sued.b, k = (st, k0, n, o = {}) => ({ st, k: k0, n, ...o });
  // ---------- Verwaltung: 32 × 40 m
  Bd.v = bau({ id: 'verw', x: X(16), z: Z(48), ext: 'rg', win: 0.75, plans: [
    plan(16, 20, ['F', 8, 11, 15, 17], ['k', 7, 0, 7, 19], ['k', 0, 10, 15, 10], ['B', 8, 0, 11, 4], ['E', 12, 0, 15, 4], ['G', 8, 5, 12, 9], ['H', 13, 5, 15, 9], ['A', 0, 0, 6, 3], ['S', 0, 4, 6, 6], ['N', 0, 7, 6, 9], ['L', 0, 11, 6, 15], ['M', 0, 16, 6, 19], ['C', 8, 18, 15, 19]),
    plan(16, 20, ['j', 7, 0, 7, 7], ['k', 7, 8, 7, 19], ['k', 0, 10, 15, 10], ['O', 8, 0, 15, 6], ['K', 8, 7, 15, 9], ['P', 8, 11, 15, 14], ['U', 8, 15, 15, 19], ['S', 0, 4, 6, 6], ['^', 2, 4, 4, 4], ['Q', 0, 0, 6, 3], ['N', 0, 7, 6, 9], ['R', 0, 11, 6, 19]),
    plan(16, 20, ['k', 7, 0, 7, 19], ['k', 0, 10, 15, 10], ['U', 8, 15, 15, 19], ['^', 10, 19, 12, 19], ['P', 8, 11, 15, 14], ['V', 8, 0, 15, 9], ['W', 0, 0, 6, 9], ['X', 0, 11, 6, 15], ['Y', 0, 16, 6, 19]),
  ], rooms: {
    k: k('flur'), j: k('flur'), S: k('flur', null, 'TREPPE 1'), U: k('flur', null, 'TREPPE 2', { add: ['locker', 'bench', 'posters'] }), F: k('flur', 'lobby', 'EMPFANG', { lk: 9 }), B: k('buero', 'office', 'EINKAUF'), E: k('buero', 'single'), G: k('buero', 'office', 'LOHNBÜRO'), H: k('buero', 'store'), A: k('buero', 'archive', 'ARCHIV'), '0N': k('fliesen', 'wc', 'WC'), L: k('buero', 'office'), M: k('technik', 'power', 'TECHNIK', { col: 0xff9a50, lk: 5 }), C: k('flur', 'locker', 'GARDEROBE'),
    O: k('buero', 'open', 'BUCHHALTUNG'), K: k('buero', 'confer', 'BESPRECHUNG'), '1P': k('kantine', 'break_', 'PAUSENRAUM'), Q: k('buero', 'single', 'PERSONAL'), '1N': k('fliesen', 'wc'), R: k('buero', 'archive', 'AKTENLAGER', { lit: false }),
    '2P': k('buero', 'office', 'PLANUNG'), V: k('buero', 'open', 'KONSTRUKTION'), W: k('chef', 'chef', 'WERKSLEITUNG'), X: k('kantine', 'canteen', 'KANTINE', { lk: 8 }), Y: k('fliesen', 'kitchen', 'KÜCHE'),
  }, open: [[0, 'v', 16, 14, 'D'], [0, 'v', 8, 13, 'O'], [0, 'v', 7, 5, 'd'], [0, 'v', 8, 2, 'd'], [0, 'v', 12, 2, 'd'], [0, 'v', 7, 1, 'd'], [0, 'v', 7, 8, 'd'], [0, 'v', 7, 13, 'x'], [0, 'v', 7, 17, 'd'], [0, 'h', 10, 10, 'd'], [0, 'h', 14, 10, 'x'], [0, 'h', 10, 18, 'd'],
    [1, 'v', 7, 5, 'd'], [1, 'h', 7, 8, 'x'], [1, 'v', 8, 3, 'd'], [1, 'h', 12, 7, 'd'], [1, 'h', 14, 10, 'd'], [1, 'h', 13, 11, 'd'], [1, 'h', 9, 15, 'd'], [1, 'v', 7, 1, 'd'], [1, 'v', 7, 9, 'd'], [1, 'v', 7, 14, 'd'],
    [2, 'v', 8, 17, 'd'], [2, 'v', 7, 12, 'd'], [2, 'v', 0, 12, 'D'], [2, 'h', 3, 16, 'd'], [2, 'v', 8, 12, 'd'], [2, 'h', 11, 10, 'd'], [2, 'h', 3, 10, 'd']],
  stairs: [{ f: 0, c: 2, r: 4, d: 'w' }, { f: 1, c: 10, r: 19, d: 'e' }] });
  LT('verw'); // ---------- Kesselhaus: Halle über drei Ebenen, 40 × 32 m
  Bd.k = bau({ id: 'kess', x: X(2), z: Z(48), ext: 'hr', win: 0.4, plans: [
    plan(20, 16, ['H', 0, 0, 19, 15], ['W', 14, 5, 19, 9], ['Z', 14, 10, 19, 15]),
    plan(20, 16, ['~', 0, 0, 19, 15], ['g', 0, 0, 13, 1], ['g', 0, 2, 5, 2], ['g', 0, 3, 0, 5], ['^', 14, 0, 16, 0], ['P', 14, 5, 19, 9], ['V', 14, 10, 19, 15]),
    plan(20, 16, ['~', 0, 0, 19, 15], ['g', 18, 10, 19, 15], ['g', 0, 14, 19, 15], ['g', 0, 6, 1, 13], ['g', 14, 5, 19, 9], ['C', 10, 10, 17, 13], ['^', 0, 3, 0, 5]),
  ], rooms: {
    H: { st: 'halle', lit: false }, g: { st: 'steg', gal: true, lit: false }, W: k('fabrik', 'workshop', 'WERKSTATT'), Z: k('fliesen', 'locker', 'UMKLEIDE'), P: k('fabrik', null, null, { lit: false }), V: k('fabrik', null, null, { lit: false }), C: k('technik', 'control', 'LEITSTAND', { col: 0xa8d8a0 }),
  }, open: [[0, 'h', 8, 0, 'D'], [0, 'v', 14, 7, 'd'], [0, 'v', 20, 6, 'D'], [0, 'v', 14, 12, 'd'], [2, 'v', 20, 12, 'D'], [2, 'h', 12, 14, 'd'], [2, 'h', 11, 10, 'W'], [2, 'h', 13, 10, 'W'], [2, 'v', 10, 12, 'W'], [1, 'v', 14, 7, 'W'], [1, 'v', 14, 12, 'W']],
  stairs: [{ f: 0, c: 14, r: 0, d: 'w', tex: 'metal_floor_2', tint: 0x8a8070 }, { f: 1, c: 0, r: 3, d: 's', tex: 'metal_floor_2', tint: 0x8a8070, open: true }] });
  // ---------- Kraftwerk: Turbinenhalle mit Galerie, 36 × 28 m
  Bd.p = bau({ id: 'kraft', x: X(21), z: Z(30), ext: 'hs', win: 0.45, plans: [
    plan(18, 14, ['H', 0, 0, 17, 13], ['P', 0, 0, 5, 6], ['T', 0, 7, 5, 13]),
    plan(18, 14, ['~', 0, 0, 17, 13], ['g', 6, 0, 17, 1], ['g', 16, 0, 17, 5], ['^', 17, 6, 17, 8], ['C', 0, 0, 5, 6], ['L', 0, 7, 5, 13]),
  ], rooms: { H: { st: 'halle', lit: false }, g: { st: 'steg', gal: true, lit: false }, P: k('technik', 'power', 'PUMPEN'), T: k('fabrik', 'store', 'LAGER'), C: k('technik', 'control', 'SCHALTWARTE', { col: 0xa8d8a0 }), L: k('buero', 'office', 'SCHICHTLEITER') },
  open: [[0, 'h', 12, 14, 'D'], [0, 'v', 6, 3, 'd'], [0, 'v', 6, 10, 'd'], [1, 'v', 6, 1, 'd'], [1, 'v', 0, 4, 'D'], [1, 'h', 2, 7, 'd'], [1, 'v', 6, 4, 'W'], [1, 'v', 6, 10, 'W']], stairs: [{ f: 0, c: 17, r: 6, d: 'n', tex: 'metal_floor_2', tint: 0x8a8070 }] });
  // ---------- Werkstatt am Containerhof und Pförtnerhaus am Start
  Bd.w = bau({ id: 'werk', x: X(25), z: Z(47), ext: 'hr', win: 0.3, plans: [plan(16, 6, ['W', 0, 0, 9, 5], ['L', 10, 0, 15, 5])], rooms: { W: k('fabrik', 'workshop', 'KFZ-WERKSTATT', { lk: 9 }), L: k('fabrik', 'store', 'TEILELAGER') }, open: [[0, 'h', 4, 0, 'D'], [0, 'v', 10, 3, 'd']], stairs: [] });
  Bd.g = bau({ id: 'tor', x: X(30), z: Z(56), ext: 'hs', win: 0.5, plans: [plan(6, 6, ['G', 0, 0, 5, 3], ['T', 0, 4, 5, 5])], rooms: { G: k('buero', 'guard', 'PFORTE'), T: k('fliesen', 'wc') }, open: [[0, 'v', 0, 0, 'D'], [0, 'h', 2, 4, 'd']], stairs: [] });

  LT('häuser'); const Q = quadSink();
  // ---------- Brücke von der Verwaltung ins Kesselhaus (6 m hoch), Steg vom Kraftwerk zum alten Werk (3 m)
  walkway(Q, X(12), Z(54.5) - 1.3, X(16), Z(54.5) + 1.3, 6, { rails: 'ns', posts: [[X(14), Z(54.5) - 1.1], [X(14), Z(54.5) + 1.1]] });
  walkway(Q, X(17), Z(32.5) - 1.2, X(21), Z(32.5) + 1.2, 3, { rails: 'ns', posts: [[X(17) + 0.3, Z(32.5) - 1.05], [X(17) + 0.3, Z(32.5) + 1.05]] });
  stairs(Q, X(17) - 6, Z(32.5) - 1.2, X(17), Z(32.5) + 1.2, 0, 3, 'e', 'metal_floor_2', 0x8a8070);
  // ---------- Hochstand am Tanklager (Leiter): Aussicht und Beute
  const tower = (x, z, y, s, side = 1) => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const px = x + a * (s - 0.12), pz = z + b * (s - 0.12); Q.box('metal_rusty_tsk_1', 0x6a5c4a, px - 0.1, 0, pz - 0.1, px + 0.1, y + 2.4, pz + 0.1); wallBox(px - 0.12, pz - 0.12, px + 0.12, pz + 0.12, -20, y + 2.4); }
    for (const h of [y * 0.35, y * 0.7]) for (const a of [-1, 1]) { Q.box('metal_rusty_tsk_1', 0x6a5c4a, x - s, h, z + a * (s - 0.12) - 0.04, x + s, h + 0.08, z + a * (s - 0.12) + 0.04); Q.box('metal_rusty_tsk_1', 0x6a5c4a, x + a * (s - 0.12) - 0.04, h, z - s, x + a * (s - 0.12) + 0.04, h + 0.08, z + s); }
    walkway(Q, x - s, z - s, x + s, z + s, y, { rails: 'ns' + (side > 0 ? 'w' : 'e') }); const ex = x + side * s; railing(Q, ex, z - s, ex, z - 0.55, y); railing(Q, ex, z + 0.55, ex, z + s, y); Q.box('metal_rusty_tsk_1', 0x7a6450, x - s - 0.2, y + 2.4, z - s - 0.2, x + s + 0.2, y + 2.48, z + s + 0.2);
    ladder(ex + side * 0.08, z, 0, y, side, 0); lamp([x, y + 2.1, z], 0xffb860, 7, 12, { glow: 0.8, flick: 0.1 });
  };
  tower(X(3.2), Z(39.6), 6, 1.7); tower(X(30.2), Z(39.3), 4.4, 1.6, -1); sued.towers = [[X(3.2), 6, Z(39.6)], [X(30.2), 4.4, Z(39.3)]];
  Q.done(true);
  for (const b of Object.values(Bd)) bauFurnish(b);
  LT('möbel'); baseY = 6; place('metal_crate_3', [X(3.2) - 0.9, 0, Z(39.6) - 0.9], 0); baseY = 4.4; place('wooden_crate_8', [X(30.2) + 0.85, 0, Z(39.3) + 0.85], 0); baseY = 0;
  const S0 = (p, ...tags) => yard.outSpots.push({ p, hall: 'sued' + p.map(v => v | 0), tags });
  S0([X(3.2) - 0.9, 7.14, Z(39.6) - 0.9], 'loot', 'gut'); S0([X(3.2) - 0.8, 6.04, Z(39.6) + 0.9], 'loot', 'gut'); S0([X(30.2) + 0.85, 5.53, Z(39.3) + 0.85], 'loot', 'gut');
  // ---------- Kesselhaus-Halle: Kessel, Tanks, Pumpen in klaren Reihen
  const at = (B, c, r) => [B.x + c * 2, 0, B.z + r * 2], big0 = (n, p, r, s = 1) => { const o = place(n, p, r, { s }); const b = new THREE.Box3().setFromObject(o); wallBox(b.min.x + 0.1, b.min.z + 0.1, b.max.x - 0.1, b.max.z - 0.1, -20, Math.min(b.max.y, 9)); return o; }; let B = Bd.k;
  for (const [c, r] of [[6.2, 5.8], [11, 5.8]]) big0('boiler_hx_4', at(B, c, r), 0, 0.92);
  big0('tank_system_mx_1', at(B, 5, 10.6), 90, 1.1); big0('storage_tank_mx_1', at(B, 9.8, 10.6), 0, 1); big0('generator_1', at(B, 17.6, 2.6), 0); big0('test_machine_mx_1', at(B, 4.5, 14.2), 180); big0('distillery_mx_1', at(B, 9, 14.6), 180);
  for (const [c, r, y, k0] of [[3, 7.5, 5.4, 12], [8.7, 3.4, 7.8, 13], [8.7, 9, 7.8, 13], [15, 3.4, 4.6, 9], [17, 15, 8.4, 6], [1, 11, 8.4, 6], [3, 1, 5.4, 6]]) { const p = at(B, c, r); deco('lamp_0', [p[0], y + 0.4, p[2]], 0, { s: 1.6 }); lamp([p[0], y, p[2]], 0xffa858, k0, 14, { glow: 0.8, flick: R() < 0.3 ? 0.5 : 0.03 }); }
  for (const r of [3, 9, 13]) kit('pipes_hr_5_middle', B.x + 0.26, 4.0 - 3 * 0, B.z + r * 2, 90, { collide: false }); S0([B.x + 27, 6.03, B.z + 7.2 * 2], 'loot'); S0([B.x + 35, 6.03, B.z + 12.4], 'loot', 'gut'); baseY = 6; place('metal_crate_3', [B.x + 37.4, 0, B.z + 11], 0); place('wooden_crate_8', [B.x + 37.4, 0, B.z + 12.6], 8); baseY = 0;
  hallFill(Bd.k, [[2, 2.6], [5, 2.6], [8, 2.6], [11, 2.6], [2, 10], [2, 13]], [[13.2, 4.2, 'k'], [13.2, 8.8, 'f'], [12.6, 13.6, 'r'], [7.4, 8.2, 'p'], [3.4, 5, 'm'], [18.4, 4.2, 'f'], [12.4, 1, 'k'], [1, 13, 'r90'], [12.2, 10.6, 'k']]);
  // ---------- Kraftwerk: zwei Turbinen, Schaltschränke
  B = Bd.p; for (const r of [4.6, 8.4]) { big0('generator_1', at(B, 10.6, r), 90, 1.35); big0('machinery_mx_1', at(B, 13.4, r), 90, 1.1); } big0('tank_system_mx_1', at(B, 8, 12), 0, 1); big0('storage_tank_mx_1', at(B, 15.4, 11.6), 90, 1);
  for (const [c, r, y, k0] of [[9, 7, 5, 13], [14.5, 7, 5, 13], [12, 12, 5, 10], [10, 1, 5.4, 6], [16.5, 3, 5.4, 6]]) { const p = at(B, c, r); deco('lamp_0', [p[0], y + 0.4, p[2]], 0, { s: 1.6 }); lamp([p[0], y, p[2]], c > 12 ? 0xff6a3a : 0xffb060, k0, 14, { glow: 0.8, flick: R() < 0.4 ? 0.5 : 0.03 }); }
  hallFill(Bd.p, [[7, 2.2], [10, 2.2], [13, 2.2], [15.7, 5]], [[7, 5.6, 'f'], [7, 9, 'k'], [9.4, 13.4, 'r'], [15.6, 13.4, 'k'], [17.2, 10.4, 'm90'], [12, 6.5, 'p'], [8.4, 0.7, 'r'], [15.4, 8.6, 'f']]);
  // ---------- Flure der Verwaltung: Licht, umgeworfene Möbel
  B = Bd.v; for (const [f, c, r] of [[0, 7.5, 12], [0, 7.5, 5], [0, 3, 10.5], [1, 7.5, 5.5], [1, 11, 10.5], [1, 4, 5.8], [1, 11, 16.5], [2, 7.5, 16], [2, 7.5, 10.5], [2, 12, 16.5], [0, 4.5, 5.8]]) { baseY = f * 3; const p = at(B, c, r); deco('ceiling_lamp_4_on', [p[0], 2.69, p[2]], 90, { s: 1.4 }); lamp([p[0], 2.45, p[2]], 0xffd8a0, 6, 9, { glow: 0.5, flick: R() < 0.4 ? 0.6 : 0.03 }); }
  baseY = 0; for (const [f, n, c, r, rot] of [[0, 'of_file_cabinet_large_open', 7.3, 0.6, 0], [1, 'of_desk1_weathered', 7.5, 7.4, 0], [1, 'of_file_cabinet_large', 7.4, 8.6, 180], [2, 'of_desk2_weathered', 7.5, 6, 90], [2, 'of_file_cabinet_large', 7.4, 5.2, 0], [1, 'of_desk1_weathered', 7.4, 18.6, 0]]) { baseY = f * 3; place(n, at(B, c, r), rot); } baseY = 0;
  for (const [f, c, r] of [[0, 7.5, 9], [0, 11, 12.2], [1, 7.5, 2], [1, 3, 10.5], [2, 4, 13], [1, 12, 5]]) { baseY = f * 3; deco('of_paper_single_sheet', at(B, c, r).map((v, i) => i === 1 ? 0.14 : v), R(0, 360)); deco('trash_2', at(B, c + 0.2, r + 0.1).map((v, i) => i === 1 ? 0.01 : v), R(0, 360)); } baseY = 0;
  for (const b of Object.values(Bd)) for (const k0 in b.rooms) for (const s of b.rooms[k0].spots) yard.outSpots.push({ ...s, bau: true });
  southYards(X, Z, S0);
}
// Hallen: Stützen unter den Galerien, dazu Regale, Kisten, Fässer und Maschinen an geplanten Stellen
function hallFill(B, cols, items) {
  const Q = quadSink(), P = (c, r) => [B.x + c * 2, 0, B.z + r * 2];
  for (const [c, r] of cols) { const [x, , z] = P(c, r); Q.box('concrete_7', 0x8a8274, x - 0.2, 0, z - 0.2, x + 0.2, 3, z + 0.2); wallBox(x - 0.2, z - 0.2, x + 0.2, z + 0.2, -20, 3); } B.inner.push(...Q.done(true, false));
  const S0 = (p, ...tags) => yard.outSpots.push({ p, hall: 'sued' + p.map(v => v | 0), tags });
  for (const [c, r, k] of items) { const [x, , z] = P(c, r), a = k.endsWith('90') ? 90 : 0;
    if (k[0] === 'k') { place('metal_crate_3', [x - 0.6, 0, z], 0); place('wooden_crate_8', [x + 0.65, 0, z], 4); place('metal_crate_3', [x, 1.13, z + 0.05], 6); S0([x - 0.6, 0.02, z + 0.95], 'loot'); }
    if (k[0] === 'f') { for (const [u, v] of [[-0.35, -0.3], [0.35, -0.32], [0, 0.32]]) place(RP(['metal_barrel_hr_1', 'metal_barrel_hr_2', 'metal_barrel_hr_3']), [x + u, 0, z + v], R(0, 360)); deco('wood_pallet_1', [x + 1.5, 0, z], 90); }
    if (k[0] === 'r') { place('metal_shelf_1', [x, 0, z], a); for (const u of [-1.15, -0.35, 0.45, 1.2]) shelfFill.push({ x: x + (a ? 0 : u), z: z + (a ? u : 0), y: 0, r: a, names: ['supply_box_1', 'cardboard_box_1', 'supply_box_1'], p: 0.75 }); S0(a ? [x + 1.0, 0.02, z] : [x, 0.02, z - 1.0], 'loot'); }
    if (k[0] === 'p') { place('cement_bags_mp_1_pallet_1', [x, 0, z], R(-8, 8)); deco('bucket_mx_1', [x + 1.1, 0, z + 0.3], 0); }
    if (k[0] === 'm') { place('machinery_1', [x, 0, z], a); place('machinery_3', a ? [x, 0, z + 1.9] : [x + 1.9, 0, z], a); }
  }
}
function southYards(X, Z, S0) {
  const obst = (n, x, z, rot, s) => { const o = place(n, [x, 0, z], rot, s ? { s } : {}); solids.push({ n, b: new THREE.Box3().setFromObject(o) }); return o; }; let S;
  // Werkstor: verschlossen hinter dir, Autos, Pforte
  S = scene_('Werkstor', 's', 27, 58); S.o('ub_type_3_barrier_3_planks', -5, 2.6, 0); S.lamp(0); S = scene_('Parkplatz', 'e', 32, 53); S.o('car_01', -3, 2.4, 90); S.o('car_03', 1.4, 2.6, 84); S.lamp(-0.6);
  obst('car_02', X(26.4), Z(52), 24); obst('ub_jersey_barrier', X(25.6), Z(55.6), 80); obst('ub_street_light', X(28.4), Z(55), 90); lamp([X(28.4) - 0.6, 6.1, Z(55)], 0xffc070, 16, 20, { glow: 1.2, flick: 0.05 });
  SC.muell('Müll Werkstor', 'n', 28, 50); SC.wache('Posten Werkstor', 'w', 24, 57);
  // Gleishof: Umweg mit Beute, nur durch die Werkstatt im Kesselhaus
  obst('shipping_container_mx_2_1', X(13), Z(50.2), 0); obst('shipping_container_mx_1_hollow_1_1', X(14.6), Z(56), 0); S0([X(14.6) + 0.5, 0.13, Z(56) - 3.6], 'loot', 'gut'); S = scene_('Gleishof', 's', 13, 57); S.o('wooden_crate_hx_2', 0, 1); S.spot(-1.8, 0.8, 0.02, 'loot', 'gut'); S = scene_('Gleishof N', 'n', 14, 47); S.lamp(0); S.o('metal_barrel_hr_1', 1.6, 0.5); S.o('metal_barrel_hr_2', 2.4, 0.5);
  // Tanklager: große Tanks, Rohre, Pumpen
  for (const [c, r, s, rot] of [[6.4, 39.2, 1.5, 0], [6.4, 41.4, 1.5, 0], [10.4, 38.8, 1.4, 90]]) obst('storage_tank_mx_1', X(c), Z(r), rot, s); obst('tank_system_mx_1', X(10.6), Z(45), 90, 1.2); obst('boiler_hx_4', X(2.6), Z(44.6), 30, 0.95); obst('water_tower_hm_1', X(2.2), Z(41.9), 0, 0.72);
  SC.fass('Fasslager Tank', 'w', 1, 38, 4); S = scene_('Tank Nord', 'n', 9, 37); S.lamp(0); S.o('gas_cylinder_mx_1', -2, 0.3); S.o('gas_cylinder_mx_1', -1.6, 0.3); S.spot(1.2, 0.8, 0.02, 'loot'); S = scene_('Tank Süd', 's', 4, 46); S.lamp(1); S.o('wooden_crate_hx_2', -1.6, 0.8); S.spot(-3.2, 0.8, 0.02, 'loot', 'gut'); S = scene_('Tank Ost', 'e', 12, 43); S.lamp(0); S.o('electrical_equipment_1', 1.6, 0.02); S.spot(-1.4, 0.8, 0.02, 'loot'); S0([X(4.6), 0.02, Z(43) + 1.1], 'loot'); S0([X(10.2), 0.02, Z(41.4)], 'loot');
  for (const [c, r, rot] of [[8.4, 43, 0], [4.6, 43, 0]]) { kit('pipe_dx_2', X(c), 0, Z(r), rot, { collide: false }); boundary(X(c) - 0.35, Z(r) - 0.35, X(c) + 0.35, Z(r) + 0.35, 9); } fireBarrel(X(8.6), Z(45.8));
  // Gasse
  S = scene_('Gasse Süd', 'n', 14, 40); S.lamp(-1); S = scene_('Gasse Knick', 's', 15, 44); S.lamp(0);
  // Containerhof: Reihen bilden eine krumme Gasse, Kran-Mast, Laderampe
  for (const [n, c, r, rot] of [['shipping_container_mx_1_1', 19, 39.2, 0], ['shipping_container_mx_1_1', 19.8, 39.2, 0], ['shipping_container_mx_2_1', 22, 41.6, 90], ['shipping_container_mx_1_hollow_1', 24.6, 44.4, 90], ['shipping_container_mx_1_1', 27.6, 41.2, 90], ['shipping_container_mx_2', 21, 45, 25], ['shipping_container_mx_2_1', 31, 44.4, 0], ['shipping_container_mx_1_1', 24.4, 39, 0], ['shipping_container_mx_1_1', 23.9, 44.4, 90], ['shipping_container_mx_2', 29.4, 43.2, 0], ['shipping_container_mx_2_1', 21.9, 38.4, 0], ['shed_ax_3', 28.6, 45.8, 180], ['shipping_container_mx_1_1', 18.4, 45.6, 90]]) obst(n, X(c), Z(r), rot);
  baseY = 2.52; place('shipping_container_mx_1_1', [X(19.4), 0, Z(39.4)], 0); place('shipping_container_mx_2', [X(27.2), 0, Z(41.2)], 90); baseY = 0; S0([X(24.6) - 3.4, 0.13, Z(44.4) - 0.5], 'loot', 'gut');
  SC.laden('Rampe Süd', 'e', 32, 41, 3); S = scene_('Hof Süd', 's', 22, 46); S.lamp(0); S.o('van_1', 3.4, 2.4, 90); SC.schlaf('Schlafplatz Hof', 'w', 17, 41); S = scene_('Hof Nord', 'n', 19, 37); S.lamp(0); S = scene_('Hof Nordost', 'n', 31, 37); S.lamp(-1); S.o('ub_dumpster_lid_closed_blue', 0, 1.2, 90);
  obst('ub_street_light', X(26), Z(43), 0); lamp([X(26) - 0.8, 6.1, Z(43)], 0xffb060, 16, 22, { glow: 1.3, flick: 0.25 }); fireBarrel(X(21.6), Z(43.4));
  // Nordrampe: unter dem Steg hindurch ins alte Werk
  S = scene_('Nordrampe', 'w', 14, 31); S.lamp(0); S.o('wood_pallet_1', 2.6, 0.8); S = scene_('Nordrampe S', 's', 18, 33); S.o('concrete_pipe_hm_1_middle', 0, 1.2, 90, { y: -0.3 }); S.spot(4, 0.8, 0.02, 'loot');
}
