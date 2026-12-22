
// ================================================================ NEUE KARTEN: Büro-Labyrinth · U-Bahn · Stadt
// Alle drei liegen weit östlich der alten Karten (x > 900) auf y = 0.

// Labyrinth-Gitter: Tiefensuche + Schleifen. Schlüssel 'e{i},{j}' = Wand östlich, 's{i},{j}' = Wand südlich (+z)
function mazeGrid(N, loops) {
  const open = new Set(), key = (i, j, d) => (d === 'e' ? 'e' : 's') + i + ',' + j;
  const seen = new Set(['0,0']), stack = [[0, 0]];
  while (stack.length) {
    const [i, j] = stack[stack.length - 1];
    const nb = [[i + 1, j, key(i, j, 'e')], [i - 1, j, key(i - 1, j, 'e')], [i, j + 1, key(i, j, 's')], [i, j - 1, key(i, j - 1, 's')]]
      .filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen.has(a + ',' + b));
    if (!nb.length) { stack.pop(); continue; }
    const [a, b, k] = RP(nb); open.add(k); seen.add(a + ',' + b); stack.push([a, b]);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (i < N - 1 && R() < loops) open.add(key(i, j, 'e'));
    if (j < N - 1 && R() < loops) open.add(key(i, j, 's'));
  }
  return { open, key };
}

// ---------------------------------------------------------------- Büro-Labyrinth
const OX = 1000, OZ = 0, ON = 8, OC = 5, OH = 3.0;
const office = { cells: [], servers: [], wide: new Set() };
const ocC = (i, j) => [OX + (i + 0.5) * OC, OZ + (j + 0.5) * OC];
const ofCell = (i, j) => office.cells.find(c => c.i === i && c.j === j);
function buildOfficeMaze() {
  const N = ON, S = N * OC, x0 = OX, z0 = OZ, { open, key } = mazeGrid(N, 0.2);
  office.open = open; office.key = key;
  // offene Großraum-Durchgänge (ohne Wand) für weite Blicke
  for (const k of open) if (R() < 0.3) office.wide.add(k);
  slab(x0 + S / 2, -0.05, z0 + S / 2, S, 0.1, S, 'misc_tx_1', { tint: 0x4e545c, cast: false });
  slab(x0 + S / 2, OH + 0.1, z0 + S / 2, S + 0.4, 0.2, S + 0.4, 'hl_office_complex_style_drop_ceiling_1', { tint: 0x8c8c86, cast: false });
  const T = 0.14, DW = 1.7, DH = 2.3;
  const tints = [0xb4ae9e, 0xa9aca4, 0x9fa4a8, 0xb8a990];
  const seg = (cx, cz, len, alongX, tint) => { if (len < 0.05) return; slab(cx, OH / 2, cz, alongX ? len : T, OH, alongX ? T : len, 'plaster_1', { tint, cast: false, rx: len, ry: OH });
    slab(cx, 0.06, cz, alongX ? len : T + 0.04, 0.12, alongX ? T + 0.04 : len, 'wood_wall_1', { tint: 0x3a3430, collide: false, cast: false, rx: len, ry: 0.2 }); };
  const wall = (cx, cz, alongX, kind, tint) => {
    if (kind === 'none') return;
    if (kind === 'closed') return seg(cx, cz, OC, alongX, tint);
    const L = (OC - DW) / 2, o = DW / 2 + L / 2;
    if (alongX) { seg(cx - o, cz, L, true, tint); seg(cx + o, cz, L, true, tint); slab(cx, (DH + OH) / 2, cz, DW, OH - DH, T, 'plaster_1', { tint, cast: false }); }
    else { seg(cx, cz - o, L, false, tint); seg(cx, cz + o, L, false, tint); slab(cx, (DH + OH) / 2, cz, T, OH - DH, DW, 'plaster_1', { tint, cast: false }); }
  };
  const kindOf = (k) => !open.has(k) ? 'closed' : office.wide.has(k) ? 'none' : 'door';
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const [cx, cz] = ocC(i, j), tint = tints[(i * 3 + j) % tints.length];
    if (i < N - 1) wall(cx + OC / 2, cz, false, kindOf(key(i, j, 'e')), tint);
    if (j < N - 1) wall(cx, cz + OC / 2, true, kindOf(key(i, j, 's')), tint);
  }
  // Außenwände (Start-Aufzug im Westen von Zelle 0,0, Treppenhaus im Osten von Zelle N-1,N-1)
  const [sx0, sz0] = ocC(0, 0), [ex, ez] = ocC(N - 1, N - 1);
  for (let k = 0; k < N; k++) {
    const [cx, cz] = ocC(k, 0); seg(cx, z0, OC, true, 0x8f8a80); seg(ocC(k, N - 1)[0], z0 + S, OC, true, 0x8f8a80);
    const [, wz] = ocC(0, k); if (k !== 0) seg(x0, wz, OC, false, 0x8f8a80);
    if (k !== N - 1) seg(x0 + S, ocC(N - 1, k)[1], OC, false, 0x8f8a80);
  }
  boundary(x0 - 6, z0 - 3, x0 + S + 6, z0 - 0.07); boundary(x0 - 6, z0 + S + 0.07, x0 + S + 6, z0 + S + 3);
  // Aufzug (Ankunft aus dem Hotel)
  W.liftO = makeLift([x0, 0, sz0], 90, { lit: true });
  for (const s of [-1, 1]) seg(x0, sz0 + s * (2.05 + (OC / 2 - 2.05) / 2), OC / 2 - 2.05, false, 0x8f8a80);
  slab(x0 - 3.2, 1.5, sz0, 0.2, 3, 3, 'metal_floor_2', { tint: 0x333333 });
  slab(x0 - 1.6, -0.12, sz0, 3.4, 0.2, 4.2, 'metal_floor_2', { tint: 0x333333, cast: false });
  office.start = W.liftO.start;
  // Treppenhaus-Tür (Ausgang zur U-Bahn)
  for (const s of [-1, 1]) seg(x0 + S, ez + s * (0.7 + (OC / 2 - 0.7) / 2), OC / 2 - 0.7, false, 0x8f8a80);
  slab(x0 + S, 2.65, ez, T, 0.7, 1.4, 'plaster_1', { tint: 0x8f8a80, cast: false });
  W.stairDoor = slab(x0 + S + 0.02, 1.15, ez, 0.08, 2.3, 1.36, 'metal_floor_2', { tint: 0x556066, collide: false });
  office.stairBox = boundary(x0 + S - 0.1, ez - 0.75, x0 + S + 0.25, ez + 0.75, 4);
  office.exit = new THREE.Vector3(x0 + S + 0.9, 0, ez);
  slab(x0 + S + 1.3, -0.05, ez, 2.6, 0.1, 2.4, 'concrete_tx_3', { tint: 0x55524c, cast: false });
  slab(x0 + S + 2.6, OH / 2, ez, 0.2, OH, 2.4, 'concrete_wall_12', { tint: 0x55524c });
  for (const s of [-1, 1]) slab(x0 + S + 1.3, OH / 2, ez + s * 1.2, 2.6, OH, 0.2, 'concrete_wall_12', { tint: 0x55524c });
  sprayDecal('TREPPENHAUS', [x0 + S - 0.12, 2.55, ez - 1.6], -90, { w: 1.4, color: '#e8e2d2', font: 'bold 70px Arial, sans-serif' });
  sprayDecal('U-BAHN ↓', [x0 + S - 0.12, 2.0, ez - 1.6], -90, { w: 1.1, color: '#3a7ad8', font: 'bold 90px Arial, sans-serif' });
  W.stairLamp = lamp([x0 + S - 0.4, 2.6, ez], 0xff3a2a, 1.4, 3, { glow: 0.3, group: 'office' });
  // Zellen-Typen
  const cells = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cells.push({ i, j, cx: ocC(i, j)[0], cz: ocC(i, j)[1] });
  const opens = (c) => ['e', 'w', 'n', 's'].filter(d => !closedDir(c, d)).length;
  const closedDir = (c, d) => { const { i, j } = c;
    if (d === 'e') return i === N - 1 || !open.has(key(i, j, 'e')); if (d === 'w') return i === 0 || !open.has(key(i - 1, j, 'e'));
    if (d === 's') return j === N - 1 || !open.has(key(i, j, 's')); return j === 0 || !open.has(key(i, j - 1, 's')); };
  const wallKind = (c, d) => { const { i, j } = c; if (closedDir(c, d)) return 'closed';
    const k = d === 'e' ? key(i, j, 'e') : d === 'w' ? key(i - 1, j, 'e') : d === 's' ? key(i, j, 's') : key(i, j - 1, 's'); return office.wide.has(k) ? 'none' : 'door'; };
  for (const c of cells) { c.closed = ['n', 's', 'w', 'e'].filter(d => closedDir(c, d)); c.kind = d => wallKind(c, d); c.type = 'desks'; }
  const start = cells.find(c => c.i === 0 && c.j === 0), exit = cells.find(c => c.i === N - 1 && c.j === N - 1);
  start.type = 'start'; exit.type = 'exit';
  if (exit.closed.includes('e')) exit.closed = exit.closed.filter(d => d !== 'e');
  if (start.closed.includes('w')) start.closed = start.closed.filter(d => d !== 'w');
  const free = () => cells.filter(c => c.type === 'desks' && !c.taken);
  // Direktorenbüro: Sackgasse möglichst weit weg vom Start
  const ends = free().filter(c => opens(c) === 1 && c.i + c.j > N).sort((a, b) => (b.i * 2 + b.j) - (a.i * 2 + a.j));
  const dir = ends[0] || free().sort((a, b) => (b.i + b.j) - (a.i + a.j))[2];
  dir.type = 'director'; dir.taken = true;
  // Serverräume: drei Zellen, gut verteilt
  const zones = [[0, N / 2, N / 2, N], [N / 2, N, 0, N / 2], [N / 2 - 1, N, N / 2 - 1, N - 1]];
  for (const [a, b, c2, d] of zones) {
    const cand = free().filter(c => c.i >= a && c.i < b && c.j >= c2 && c.j < d && c.closed.length >= 1 && !(c.i === N - 1 && c.j === N - 1));
    const c = cand.length ? RP(cand) : RP(free()); c.type = 'server'; c.taken = true;
  }
  const types = ['desks', 'desks', 'files', 'meeting', 'break', 'storage', 'cubicle', 'cubicle'];
  for (const c of free()) if (c !== start && c !== exit) c.type = RP(types);
  office.cells = cells;
  for (const c of cells) furnishOffice(c);
  // Botschaften an den Wänden
  const msgs = ['KEIN AUSGANG', 'SIE ZÄHLEN MIT', 'BLEIB LEISE', 'NICHT UMDREHEN', 'WIR SIND NOCH HIER', 'FEIERABEND?'];
  const wallC = cells.filter(c => c.closed.length && c.type !== 'start' && c.type !== 'exit').sort(() => Math.random() - 0.5).slice(0, msgs.length);
  wallC.forEach((c, k) => { const d = c.closed[0]; const p = offAt(c, d, R(-1, 1), 0.08, 1.7); sprayDecal(msgs[k], p, offFace(d), { w: 2.2, color: k % 2 ? '#a81010' : '#2a2a2a', font: 'bold 80px Impact, sans-serif' }); });
}
const offFace = d => ({ n: 0, s: 180, w: 90, e: -90 })[d];
function offAt(c, dir, along, depth, y = 0) {
  const h = OC / 2 - 0.07;
  if (dir === 'n') return [c.cx + along, y, c.cz - h + depth];
  if (dir === 's') return [c.cx + along, y, c.cz + h - depth];
  if (dir === 'w') return [c.cx - h + depth, y, c.cz + along];
  return [c.cx + h - depth, y, c.cz + along];
}
// Schreibtisch mit Stuhl und Bildschirm an einer Wand
function officeDesk(c, d, along = 0, opts = {}) {
  const f = offFace(d), p = offAt(c, d, along, 0.62);
  place(opts.desk || RP(['of_desk1_weathered', 'of_desk1_alt_weathered', 'of_desk2_weathered', 'of_desk2_alt_weathered']), p, f);
  const m = offAt(c, d, along + R(-0.3, 0.3), 0.45, 0.89);
  const mon = deco(opts.pc || RP(['of_computer_monitor', 'of_computer_monitor', 'of_desktop_brick']), m, f);
  if (R() < 0.6) deco('of_computer_keyboard', offAt(c, d, along, 0.85, 0.89), f);
  if (R() < 0.4) deco(RP(['of_mug', 'of_paper_stack', 'of_desk_phone_with_cable', 'of_square_desklamp']), offAt(c, d, along + 0.75, 0.55, 0.89), f + R(-30, 30));
  if (!opts.noChair) { const ch = offAt(c, d, along + R(-0.3, 0.3), 1.55); R() < 0.15 ? place('of_office_chair_grey', ch, R(0, 360), { rz: 85 }) : place(RP(['of_office_chair_grey', 'of_office_chair_grey_alt', 'of_office_chair_black']), ch, f + 180 + R(-35, 35)); }
  return mon;
}
function furnishOffice(c) {
  const { cx, cz } = c, cl = c.closed.slice().sort(() => Math.random() - 0.5);
  // Leuchtstoffröhre + Licht
  const dead = R() < 0.28 && c.type !== 'start' && c.type !== 'exit';
  slab(cx, OH - 0.03, cz, 1.25, 0.05, 0.28, 'metal_floor_2', { tint: dead ? 0x555555 : 0xf0f4ff, collide: false, cast: false });
  c.lamp = lamp([cx, OH - 0.3, cz], 0xc4d2dc, dead ? 0 : 1.5, 6, { glow: 0.32, flick: R() < 0.4 ? 0.55 : 0.06, on: dead ? 0 : 1, group: 'office' });
  for (let k = 0; k < 3; k++) if (R() < 0.5) deco(RP(['of_paper_single_sheet', 'of_paper_stack']), [cx + R(-2, 2), 0.01, cz + R(-2, 2)], R(0, 360));
  const t = c.type;
  if (t === 'start') { place('of_water_cooler_bottle_attached', offAt(c, 'n', 1.6, 0.42), 0); place('of_couch_blue', offAt(c, 's', 0.6, 0.75), 180); mount('of_wall_clock', offAt(c, 'e', 1.6, 0, 2.3), -90, { far: 2 }); return; }
  if (t === 'exit') { place('of_file_cabinet_small', offAt(c, 'n', -1.8, 0.3), 0); blood([cx + 1.2, 0, cz + 0.6], 1.4); return; }
  if (t === 'director') {
    const d = cl[0] || 'n';
    officeDesk(c, d, 0, { desk: 'of_desk2_alt_weathered', pc: 'of_computer_monitor', noChair: true });
    place('of_office_chair_black', offAt(c, d, 0, 1.6), offFace(d) + 180);
    c.cardPos = offAt(c, d, 0.7, 0.85, 0.9);
    const o = cl.filter(x => x !== d);
    if (o[0]) place('of_book_case', offAt(c, o[0], 0, 0.27), offFace(o[0]));
    if (o[1]) place('of_armchair_green', offAt(c, o[1], 1.2, 0.8), offFace(o[1]));
    deco('of_square_desklamp', offAt(c, d, -0.8, 0.4, 0.89), offFace(d));
    sprayDecal('DIREKTION', offAt(c, d, 0, 0.08, 2.4), offFace(d), { w: 1.4, color: '#d8d0b8', font: 'bold 70px Georgia, serif' });
    return;
  }
  if (t === 'server') {
    const d = cl[0] || 'n';
    for (const s of [-1.5, 1.5]) place('of_file_cabinet_largest', offAt(c, d, s, 0.3), offFace(d));
    place('of_desk1_alt_weathered', offAt(c, d, 0, 0.6), offFace(d));
    const pc = deco('of_desktop_brick', offAt(c, d, 0, 0.45, 0.89), offFace(d));
    office.servers.push({ c, pc, d, on: false });
    if (cl[1]) for (const s of [-1.3, 0, 1.3]) place('of_file_cabinet_small', offAt(c, cl[1], s, 0.3), offFace(cl[1]));
    return;
  }
  if (t === 'desks' || t === 'cubicle') {
    let n = 0; for (const d of cl) { if (n >= 2) break; officeDesk(c, d, R(-0.6, 0.6)); n++; }
    if (!n) for (const d of ['n', 's', 'w', 'e']) if (c.kind(d) === 'door') { for (const s of [-1.7, 1.7]) place('of_file_cabinet_small', offAt(c, d, s, 0.3), offFace(d)); break; }
    if (t === 'cubicle' && cl.length >= 2) place('of_divider_wood_low', offAt(c, cl[0], 1.6, 1.3), offFace(cl[0]) + 90);
    return;
  }
  if (t === 'files') {
    for (const d of cl.slice(0, 2)) for (const s of [-1.5, 0, 1.5]) place(RP(['of_file_cabinet_largest', 'of_file_cabinet_large', 'of_file_cabinet_large_open']), offAt(c, d, s, 0.3), offFace(d));
    if (!cl.length) place('of_file_cabinet_small_open', [cx + 1.6, 0, cz + 1.6], 45);
    return;
  }
  if (t === 'meeting') {
    const d = cl[0];
    if (d) { place('of_whiteboard', offAt(c, d, 0, 0.45), offFace(d)); }
    place('of_desk2_alt_weathered', [cx + R(-0.3, 0.3), 0, cz + R(-0.3, 0.3)], R() < 0.5 ? 0 : 90, { s: 0.85 });
    for (let k = 0; k < 3; k++) { const a = R(0, 6.28); place('of_conference_chair_grey', [cx + Math.cos(a) * 1.5, 0, cz + Math.sin(a) * 1.5], R(0, 360), R() < 0.3 ? { rx: 90 } : {}); }
    return;
  }
  if (t === 'break') {
    const [d1, d2] = cl;
    if (d1) place('of_coffee_machine', offAt(c, d1, 1.2, 0.55), offFace(d1), { s: 0.85 });
    if (d2) place('of_couch_blue', offAt(c, d2, 0, 0.75), offFace(d2));
    place('of_water_cooler_bottle_attached', [cx - 1.8, 0, cz + 1.8], R(0, 360));
    deco('of_mug', [cx + R(-1, 1), 0.01, cz + R(-1, 1)], R(0, 360), { rx: 90 });
    return;
  }
  if (t === 'storage') {
    for (const d of cl.slice(0, 2)) place('of_book_case', offAt(c, d, R(-0.8, 0.8), 0.27), offFace(d));
    for (let k = 0; k < 3; k++) place('cardboard_box_1', [cx + R(-1.8, 1.8), 0, cz + (R() < 0.5 ? -1 : 1) * R(1.3, 1.9)], R(0, 90));
  }
}

// ---------------------------------------------------------------- U-Bahn-Station (aus dem Metro-Bausatz zusammengesetzt)
const MX = 1400, MY = -1.4;             // Bahnsteigkante liegt damit auf y = 0
const metro = {};
const kitBox = {};
function kitNode(name) { const s = gltfs.metro_station && gltfs.metro_station.scene; return s ? s.getObjectByName(name) : null; }
// Teil an seiner Bausatz-Position, nur entlang z verschoben
function kitAt(name, dz, opts = {}) {
  const n = kitNode(name); if (!n) return null;
  const o = n.clone(true); const g = new THREE.Group(); g.add(o); g.position.set(MX + (opts.dx || 0), MY, dz); scene.add(g); g.updateMatrixWorld(true);
  if (opts.noCollide) g.traverse(m => { if (m.isMesh) m.userData.noCollide = true; });
  if (opts.collide !== false) statics.push(g);
  return g;
}
// Einzelteil mittig an (x, z) (Bausatz-x), gedreht
function kitProp(name, x, z, rot = 0, opts = {}) {
  const n = kitNode(name); if (!n) return null;
  if (!kitBox[name]) kitBox[name] = new THREE.Box3().setFromObject(n);
  const b = kitBox[name], c = b.getCenter(new THREE.Vector3());
  const o = n.clone(true); o.position.sub(new THREE.Vector3(c.x, 0, c.z));
  const g = new THREE.Group(); g.add(o); g.position.set(MX + x, MY + (opts.y || 0), z); g.rotation.y = rot * DEG; scene.add(g); g.updateMatrixWorld(true);
  if (opts.collide !== false) statics.push(g);
  return g;
}
function buildMetro() {
  if (!kitNode('St')) return;
  // Bahnsteig-Segmente hintereinander (z 0 … 115)
  const segs = [['St', 21.87], ['St_01', 17.39], ['St_02', 13.41], ['St_01', 47.55], ['St_02', 43.57], ['St_03', 36.01]];
  for (const [n, dz] of segs) kitAt(n, dz);
  for (const n of ['Door_A', 'Estruc', 'Frame_01', 'Glass']) kitAt(n, 21.87);
  for (const n of ['Stairs', 'Stairs_01', 'Railing', 'Door_A_01', 'Estruc001', 'Frame', 'Glass_01']) kitAt(n, 36.01);
  // Bahnsteigkante absichern (kein Sturz ins Gleis)
  boundary(MX + 9.75, 0, MX + 10.1, 115, 6);
  // Rollgitter vor der Treppe (Ankunft)
  metro.shutter = slab(MX + 14.1, 2.3, 89.6, 8.6, 4.6, 0.12, 'metal_floor_2', { tint: 0x4a4f52 });
  for (let k = 0; k < 9; k++) slab(MX + 10.2 + k * 0.95, 2.3, 89.52, 0.06, 4.6, 0.06, 'metal_floor_2', { tint: 0x22262a, collide: false, cast: false });
  metro.start = new THREE.Vector3(MX + 14.2, 0, 87.6);
  // Säulen, Lampen, Bänke, Automaten
  for (let z = 8; z < 88; z += 8) kitProp('Column', 12.3, z);
  metro.lights = [];
  for (let z = 6; z < 89; z += 8) {
    kitProp('light', 15.0, z, 0, { collide: false, y: 5.86 - 4.9 });
    metro.lights.push(lamp([MX + 15, MY + 5.5, z], 0xe8f0ff, 5.5, 11, { glow: 0.7, flick: R() < 0.3 ? 0.5 : 0.05, on: 0, group: 'metro' }));
  }
  metro.emer = [];
  for (const z of [10, 34, 58, 82]) metro.emer.push(lamp([MX + 18.6, MY + 4.6, z], 0xff2a18, 2.4, 9, { glow: 0.3, flick: 0.05, group: 'metroE' }));
  for (const z of [14, 30, 46, 62, 78]) kitProp('Chair', 18.45, z, -90, { y: -0.26 });
  for (const [z, n] of [[20, 'trash_can'], [52, 'trash_can'], [70, 'trash_can']]) kitProp(n, 13.4, z, 0, { y: -0.32 });
  kitProp('Vending_machine', 18.4, 24, -90, { y: -0.23 }); kitProp('ticket_machine', 18.55, 40, -90, { y: -0.25 }); kitProp('ticket_machine', 18.55, 41.2, -90, { y: -0.25 });
  kitProp('metro_map', 18.85, 36, -90, { collide: false });
  for (let k = 0; k < 6; k++) kitProp('Poster_0' + (1 + k % 8), 18.86, 12 + k * 13, -90, { collide: false });
  for (const x of [11.5, 13, 16, 17.5]) kitProp('automatic_ticket_gate', x, 84, 90, { y: -0.31 });
  // Zug am Bahnsteig (Bausatz-Zug liegt bei x ≈ -6.5)
  const trainParts = []; gltfs.metro_station.scene.children.forEach(ch => { const b = new THREE.Box3().setFromObject(ch); if (b.max.x < -4.4 && b.min.x > -9) trainParts.push(ch.name); });
  metro.train = new THREE.Group(); scene.add(metro.train);
  for (const n of trainParts) { const o = kitNode(n).clone(true); metro.train.add(o); }
  metro.train.position.set(MX + 14.68, MY, 45); metro.train.updateMatrixWorld(true); statics.push(metro.train);
  metro.trainLamps = [];
  for (const z of [44, 52, 60]) metro.trainLamps.push(lamp([MX + 8.1, MY + 4.0, z], 0xfff2d8, 3, 6, { glow: 0.3, on: 0, group: 'metroT' }));
  metro.door = new THREE.Vector3(MX + 10.3, 1.2, 52);
  // Gleisbett dunkel: Boden darunter für das Sicherheitsnetz
  sprayDecal('NICHT EINSTEIGEN', [MX + 18.85, 2.4, 60], -90, { w: 2.4, color: '#a01010', font: 'bold 80px Impact, sans-serif' });
  sprayDecal('ER FÄHRT NICHT', [MX + 18.85, 2.0, 74], -90, { w: 2.2, color: '#d8d0c0', font: 'bold 80px Impact, sans-serif' });
  boundary(MX + 5, 89.4, MX + 22, 89.8, 9); boundary(MX + 18.95, -2, MX + 20, 116, 9);
  boundary(MX + 5, -2, MX + 20, -0.2); boundary(MX + 5, 115.5, MX + 30, 118);
  W.metroBox = mount('wall_box_1', [MX + 18.8, 1.4, 30], -90, { far: 2 });
}

// ---------------------------------------------------------------- Stadt
const CXo = 1800, CZo = 0, CG = 7, CT = 16;
const city = { blocks: [] };
const ctC = (i, j) => [CXo + i * CT + CT / 2, CZo + j * CT + CT / 2];
const isRoad = (i, j) => i >= 0 && j >= 0 && i < CG && j < CG && (i % 2 === 0 || j % 2 === 0);
function buildCity() {
  const S = CG * CT;
  // Straßen-Kacheln passend zu den Nachbarn
  for (let i = 0; i < CG; i++) for (let j = 0; j < CG; j++) {
    if (!isRoad(i, j)) continue;
    const [x, z] = ctC(i, j);
    const px = isRoad(i + 1, j), nx = isRoad(i - 1, j), pz = isRoad(i, j + 1), nz = isRoad(i, j - 1);
    const n = px + nx + pz + nz;
    let name = 'ub_road_3_straight', rot = 0;
    if (n === 4) name = 'ub_road_3_junction';
    else if (n === 3) { name = 'ub_road_3_tjunction'; rot = !nx ? 0 : !pz ? 90 : !px ? 180 : 270; }
    else if (n === 2 && ((px && nx) || (pz && nz))) rot = px && nx ? 90 : 0;
    else if (n === 2) { name = 'ub_road_3_corner'; rot = px && pz ? 0 : nz && px ? 90 : nx && nz ? 180 : 270; }
    else rot = px || nx ? 90 : 0;
    place(name, [x, 0, z], rot, { shadow: false });
  }
  // Gehweg-Fläche in den Blöcken
  for (let i = 1; i < CG; i += 2) for (let j = 1; j < CG; j += 2) { const [x, z] = ctC(i, j); slab(x, 0.15, z, CT, 0.3, CT, 'concrete_tx_3', { tint: 0x6a6660, cast: false }); city.blocks.push({ i, j, x, z }); }
  const B = (i, j) => city.blocks.find(b => b.i === i && b.j === j);
  // Häuser
  const house = (b, n, r) => place(n, [b.x, 0.3, b.z], r, { s: 0.88 });
  house(B(3, 1), 'ub_flat_square_brick', 0); house(B(5, 1), 'ub_flat_square_concrete', 90);
  house(B(5, 3), 'ub_flat_square_brick_alt', 180); house(B(1, 5), 'ub_flat_square_concrete_alt', 0);
  house(B(5, 5), 'ub_flat_square_brick', 270); house(B(1, 1), 'ub_flat_square_brick_alt', 90);
  // Halle mit Benzin (1,3)
  { const b = B(1, 3); place('ub_hangar1', [b.x, 0.3, b.z - 2], 0); place('ub_dumpster_full_lid_open_red', [b.x - 5, 0.3, b.z + 5.5], 0); place('ub_dumpster_lid_closed_blue', [b.x - 2, 0.3, b.z + 5.6], 0);
    city.fuel = [b.x + 4.6, 0.32, b.z + 4.2]; }
  // Parkplatz mit Fluchtauto (3,3)
  { const b = B(3, 3);
    const cars = ['car_01', 'car_03', 'car_04', 'car_05'];
    cars.forEach((n, k) => place(n, [b.x - 5.4 + k * 3.6, 0.3, b.z - 4.2], R(-4, 4)));
    W.escapeCar = place('car_02', [b.x + 1.2, 0.3, b.z + 3.6], 90);
    place('ub_jersey_barrier', [b.x - 6.3, 0.3, b.z + 3], 90); place('ub_jersey_barrier_broken_center_dirty', [b.x - 6.3, 0.3, b.z + 6], 90);
    for (let k = 0; k < 4; k++) deco('ub_traffic_cone_round', [b.x - 3 + k * 1.6, 0.3, b.z + 0.6], R(0, 90));
    place('ub_street_light', [b.x + 6.4, 0.3, b.z - 0.5], 180); lamp([b.x + 5.2, 6.4, b.z - 0.5], 0xffb468, 9, 16, { glow: 1.2, flick: 0.35, group: 'city' }); }
  // Bushaltestelle (3,5)
  { const b = B(3, 5); place('ub_busstop_graffiti', [b.x - 2, 0.3, b.z - 6.4], 0); place('ub_busstop', [b.x + 3, 0.3, b.z - 6.4], 0);
    place('ub_trash_can_overflowing', [b.x + 6, 0.3, b.z - 6.6], 0); place('ub_metaltrashcan_beaten_overflowing', [b.x - 5.6, 0.3, b.z - 6.6], 0);
    for (let k = 0; k < 3; k++) place(RP(['ub_plackard_closed', 'ub_plackard_broken']), [b.x - 4 + k * 3, 0.3, b.z + 6.8], 0);
    city.key = [b.x - 2.4, 0.78, b.z - 6.9]; }
  // Straßenlaternen und Ampeln entlang der Straßen
  for (let i = 0; i < CG; i += 2) for (let j = 1; j < CG; j += 2) { const [x, z] = ctC(i, j); place('ub_street_light', [x - 7.2, 0.3, z], 90); lamp([x - 6, 6.4, z], 0xffb468, 8, 15, { glow: 1.1, flick: R() < 0.3 ? 0.45 : 0.03, on: R() < 0.8 ? 1 : 0, group: 'city' }); }
  for (let j = 0; j < CG; j += 2) for (let i = 1; i < CG; i += 2) { const [x, z] = ctC(i, j); place('ub_street_light', [x, 0.3, z + 7.2], 0); lamp([x, 6.4, z + 6], 0xffb468, 8, 15, { glow: 1.1, flick: R() < 0.3 ? 0.45 : 0.03, on: R() < 0.8 ? 1 : 0, group: 'city' }); }
  for (const [i, j] of [[2, 2], [4, 4], [2, 4], [4, 2]]) { const [x, z] = ctC(i, j); place('ub_traffic_light', [x + 7, 0.3, z + 7], 180); city.amber = city.amber || []; city.amber.push(lamp([x + 6.6, 5.2, z + 6.6], 0xffa020, 1.6, 4, { glow: 0.5, group: 'cityA' })); }
  // Absperrungen, Müll, Autowracks auf den Straßen
  for (const [x, z, r] of [[2.2, 0.5, 10], [4.4, 4.5, 80], [0.3, 3.2, 0], [6.4, 1.5, 90], [3, 6.3, 0]]) place('ub_jersey_barrier', [CXo + x * CT, 0, CZo + z * CT], r + R(-8, 8));
  for (const [x, z, n, r] of [[2.5, 2.1, 'car_04', 30], [0.4, 4.6, 'car_01', 175], [4.6, 0.3, 'car_05', 80], [6.5, 4.4, 'car_03', 10], [2.7, 6.4, 'car_01', 95]]) place(n, [CXo + x * CT, 0, CZo + z * CT], r);
  for (let k = 0; k < 10; k++) { const i = Math.floor(R(0, CG)), j = Math.floor(R(0, CG)); if (!isRoad(i, j)) continue; const [x, z] = ctC(i, j); deco(RP(['ub_traffic_cone_round', 'ub_construction_cone', 'trash_1', 'trash_2', 'trash_3']), [x + R(-5, 5), 0.02, z + R(-5, 5)], R(0, 360)); }
  for (const [x, z] of [[1.5, 2.45], [5.5, 2.5], [3.5, 4.45], [0.55, 6.5]]) place(RP(['ub_dumpster_diagonal_closed', 'ub_dumpster_lid_closed_blue']), [CXo + x * CT, 0.3, CZo + z * CT], R(0, 360));
  // Rand: Absperrung + hohe Häuser dahinter
  boundary(CXo - 3, CZo - 3, CXo + S + 3, CZo - 0.4, 20); boundary(CXo - 3, CZo + S + 0.4, CXo + S + 3, CZo + S + 3, 20);
  boundary(CXo - 3, CZo - 3, CXo - 0.4, CZo + S + 3, 20); boundary(CXo + S + 0.4, CZo - 3, CXo + S + 3, CZo + S + 3, 20);
  for (let k = 0; k < CG; k += 2) for (const [x, z, r] of [[CXo + k * CT + 8, CZo - 0.8, 0], [CXo + k * CT + 8, CZo + S + 0.8, 0], [CXo - 0.8, CZo + k * CT + 8, 90], [CXo + S + 0.8, CZo + k * CT + 8, 90]]) {
    for (const s of [-4, -1.2, 1.6, 4.4]) place(RP(['ub_jersey_barrier', 'ub_jersey_barrier', 'ub_type_3_barrier_3_planks']), [x + (r ? 0 : s), 0, z + (r ? s : 0)], r);
  }
  const far = ['ub_flat_lshape', 'ub_flat_lshape_brick', 'ub_flat_lshape_large_alt', 'ub_flat_square_concrete', 'ub_flat_square_brick'];
  for (let k = 1; k < CG; k += 2) for (const [x, z, r] of [[CXo + k * CT + 8, CZo - 18, 0], [CXo + k * CT + 8, CZo + S + 18, 180], [CXo - 18, CZo + k * CT + 8, 90], [CXo + S + 18, CZo + k * CT + 8, -90]])
    place(RP(far), [x, 0, z], r, { collide: false, s: 1.1 });
  // U-Bahn-Ausgang am Start (Ecke 0,0)
  const [sx, sz] = ctC(0, 0);
  slab(sx - 4.6, 1.6, sz - 3.4, 4.2, 3.2, 0.25, 'concrete_wall_12', { tint: 0x6a6a66 }); slab(sx - 4.6, 1.6, sz + 3.4, 4.2, 3.2, 0.25, 'concrete_wall_12', { tint: 0x6a6a66 });
  slab(sx - 6.6, 1.6, sz, 0.25, 3.2, 6.8, 'concrete_wall_12', { tint: 0x6a6a66 }); slab(sx - 4.6, 3.3, sz, 4.4, 0.2, 7.0, 'concrete_wall_12', { tint: 0x55524c });
  sprayDecal('U', [sx - 2.48, 2.7, sz - 3.27], 0, { w: 0.9, color: '#2f6fd0', font: 'bold 160px Arial, sans-serif' });
  city.start = new THREE.Vector3(sx - 3.2, 0.32, sz); city.startYaw = -Math.PI / 2;
  // Graffiti
  sprayDecal('ES IST NIE WEG', [ctC(3, 1)[0] - 6.7, 2, ctC(3, 1)[1]], -90, { w: 3, color: '#b01010', font: 'bold 80px Impact, sans-serif' });
  sprayDecal('FAHR WEG', [ctC(3, 3)[0], 1.6, ctC(3, 3)[1] - 7.7], 180, { w: 2.2, color: '#d8d0c0', font: 'bold 90px Impact, sans-serif' });
}

// ================================================================ Ablauf der neuen Karten
function registerNewMaps() {
MAPS.push(
  { id: 'office', name: 'Büro-Labyrinth', sub: 'Tiefenruh Verwaltung · 3. UG', tasks: [
    { id: 'servers', text: () => 'Fahre die Server hoch (' + office.servers.filter(s => s.on).length + '/3)', target: () => nearestOf(office.servers.filter(s => !s.on).map(s => s.pc.position)) },
    { id: 'dcard', text: () => 'Finde die Zugangskarte der Direktion', target: () => W.dcard && !inv.dcard && W.dcard.position },
    { id: 'stairs', text: () => 'Öffne das Treppenhaus zur U-Bahn', target: () => office.exit },
  ] },
  { id: 'metro', name: 'U-Bahn', sub: 'Station Tiefenruh-Mitte', tasks: [
    { id: 'mfuse', text: () => 'Finde die Sicherungen (' + (inv.mfuses || 0) + '/2)', target: () => nearestOf((metro.fuses || []).filter(o => !o.userData.gone).map(o => o.position)) },
    { id: 'mpower', text: () => 'Setz die Sicherungen in den Stromkasten', target: () => W.metroBox && W.metroBox.o.position },
    { id: 'mtrain', text: () => 'Steig in den Zug', target: () => metro.door },
  ] },
  { id: 'city', name: 'Stadt', sub: 'Tiefenruh · Innenstadt', tasks: [
    { id: 'ckey', text: () => 'Finde einen Autoschlüssel', target: () => !inv.ckey && city.key && new THREE.Vector3(...city.key) },
    { id: 'cfuel', text: () => 'Hol Benzin aus der Halle', target: () => !inv.cfuel && city.fuel && new THREE.Vector3(...city.fuel) },
    { id: 'cescape', text: () => city.started ? 'Halte durch, bis der Motor läuft!' : 'Flieh mit dem Auto', target: () => W.escapeCar && W.escapeCar.position },
  ] },
);
Object.assign(SPAWN, {
  office() {
    const c = (f) => RP(office.cells.filter(f));
    const far = (k) => office.cells.filter(x => x.i + x.j >= k && x.type !== 'exit');
    const way = []; for (let k = 0; k < 6; k++) { const x = RP(office.cells); way.push(V(x.cx, x.cz, 0)); }
    new Monster('contort', way[0], { mode: 'patrol', way });
    const w = c(x => x.i + x.j > 6 && x.type === 'files' || x.type === 'storage'); if (w) new Monster('wrapper', V(w.cx + 0.8, w.cz + 0.8, 0), { mode: 'lurk', wakeR: 6, bigScare: true });
    const h = RP(far(5)); new Monster('weaver', V(h.cx + 0.5, h.cz - 0.5, 0), { mode: 'hang' });
    const d = c(x => x.type === 'meeting' || x.type === 'break') || RP(office.cells); W.dollO = new Doll(V(d.cx + 1.4, d.cz + 1.4, 0), { wake: () => inv.dcard });
  },
  metro() {
    new Monster('contort', V(MX + 15, 40, 0), { mode: 'patrol', way: [V(MX + 15, 40, 0), V(MX + 15, 8, 0), V(MX + 13, 70, 0), V(MX + 17, 30, 0)] });
    new Monster('wrapper', V(MX + 15.5, 6, 0), { mode: 'lurk', dir: 0, wakeR: 7, bigScare: true });
  },
  city() {
    const P = (i, j, dx = 0, dz = 0) => { const [x, z] = ctC(i, j); return V(x + dx, z + dz, 0.3); };
    new Monster('hound', P(2, 1), { mode: 'patrol', way: [P(2, 1), P(2, 5), P(4, 5), P(4, 1)] });
    new Monster('hound', P(6, 3), { mode: 'patrol', way: [P(6, 3), P(6, 6), P(0, 6), P(0, 3)] });
    new Monster('contort', P(4, 3), { mode: 'patrol', way: [P(4, 3), P(4, 0), P(6, 0), P(6, 2), P(2, 2)] });
    new Monster('wrapper', P(1, 3, -3, 5.6), { mode: 'lurk', dir: Math.PI, wakeR: 7, bigScare: true });
    W.dollC = new Doll(P(3, 5, 5.4, -5.8), { wake: () => inv.ckey });
  },
});
}
function setupNewMaps() {
  registerNewMaps();
  // ---------- Büro
  for (const s of office.servers) {
    addInteract(s.pc, () => s.on ? 'Server läuft' : 'Server hochfahren', () => {
      if (s.on) return; s.on = true; play('button_1', 0.8); playAt(s.pc.position, 'static_loop_1', 0.5, 3);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), new THREE.MeshBasicMaterial({ color: 0x46ff8a }));
      scr.position.copy(s.pc.position).add(new THREE.Vector3(0, 0.3, 0)); scr.rotation.y = offFace(s.d) * DEG; scr.translateZ(0.42); scene.add(scr);
      lamp([scr.position.x, 1.3, scr.position.z], 0x46ff8a, 1.2, 3, { glow: 0.2, group: 'office' });
      noise(s.pc.position, 26);
      const n = office.servers.filter(x => x.on).length; renderTasks();
      if (n >= 3) { complete('servers', 'Alle Server laufen. Irgendwo klackt ein Kartenleser.'); W.stairLamp.color.set(0x2aff5a); }
      else message('Server ' + n + '/3 läuft. Das Lüftergeräusch ist laut…', 3.5);
    }, { range: 2.6, radius: 0.6, enabled: () => !s.on });
  }
  const dc = office.cells.find(c => c.type === 'director');
  W.dcard = pickup('keycard_1_authorization_level_2', dc.cardPos, 'Zugangskarte nehmen', () => {
    inv.dcard = true; complete('dcard', 'Zugangskarte „Direktion“. Damit geht das Treppenhaus auf.');
    setTimeout(() => { for (const c of office.cells) if (c.lamp && Math.hypot(c.cx - player.pos.x, c.cz - player.pos.z) < 13) c.lamp.dead = 7; play('sfx_poltergeist_mx_2', 0.9); flickerT = 1.2; }, 900);
    setTimeout(() => { const c = RP(office.cells.filter(x => Math.hypot(x.cx - player.pos.x, x.cz - player.pos.z) > 12)); if (!c) return; const m = new Monster('contort', V(c.cx, c.cz, 0), { mode: 'lurk' }); m.last.copy(player.pos); m.alert(); }, 6000);
  }, { s: 2.2, r: 20, color: 0x9ad0ff });
  W.dcard.userData.p = W.dcard.position.clone();
  for (let k = 0; k < 5; k++) { const c = RP(office.cells.filter(c => c.type !== 'start' && c.type !== 'exit')); pickup(k % 2 ? 'ammo_box_mp_1' : 'bandage_mp_1', [c.cx + rnd(-1, 1), 0.02, c.cz + rnd(-1, 1)], k % 2 ? 'Munition nehmen' : 'Verband nehmen', () => { if (k % 2) { player.reserve += 8; message('+8 Schuss'); } else { inv.bandages++; message('Verband eingesteckt.'); } }); }
  { const c = RP(office.cells.filter(c => c.type === 'storage' || c.type === 'files')) || RP(office.cells); pickup('ammo_box_mp_1', [c.cx + 0.6, 0.02, c.cz - 0.6], 'Gewehrpatronen nehmen', () => { player.rres += 10; message('+10 Gewehrpatronen'); }, { color: 0xffb070 }); }
  addInteract(W.stairDoor, () => !inv.dcard ? 'Treppenhaus (Zugangskarte nötig)' : office.servers.filter(s => s.on).length < 3 ? 'Kartenleser ohne Strom' : 'Treppenhaus öffnen', () => {
    if (!inv.dcard) { message('Der Kartenleser blinkt rot. Ich brauche eine Zugangskarte.'); play('button_2', 0.6); return; }
    if (office.servers.filter(s => s.on).length < 3) { message('Der Kartenleser ist tot. Erst die Server hochfahren.'); play('button_2', 0.6); return; }
    complete('stairs'); play('heavy_door_lock-unlock_1', 1); office.stairBox.off = true; W.stairDoor.position.x += 0.9; W.stairDoor.rotation.y = 1.2; goMetro();
  }, { range: 2.8, radius: 0.9 });
  // ---------- U-Bahn
  if (metro.start) {
    metro.fuses = [
      pickup('battery_mp_1', [MX + 16.8, 0.03, 5.6], 'Sicherung nehmen', () => { inv.mfuses = (inv.mfuses || 0) + 1; renderTasks(); metroFuse(); }),
      pickup('battery_mp_1', [MX + 18.2, 0.48, 61.5], 'Sicherung nehmen', () => { inv.mfuses = (inv.mfuses || 0) + 1; renderTasks(); metroFuse(); }),
    ];
    pickup('ammo_box_mp_1', [MX + 17.6, 0.02, 47], 'Munition nehmen', () => { player.reserve += 10; message('+10 Schuss'); });
    pickup('bandage_mp_1', [MX + 11.2, 0.02, 20], 'Verband nehmen', () => { inv.bandages++; message('Verband eingesteckt.'); });
    addInteract(W.metroBox.o, () => flags.metroPower ? 'Strom läuft' : (inv.mfuses || 0) >= 2 ? 'Sicherungen einsetzen' : 'Stromkasten (' + (inv.mfuses || 0) + '/2 Sicherungen)', () => {
      if (flags.metroPower) return;
      if ((inv.mfuses || 0) < 2) { message('Zwei Sicherungen fehlen noch.'); play('button_2', 0.5); return; }
      metroPowerOn();
    }, { range: 2.6, radius: 0.6 });
    const dummy = new THREE.Object3D(); dummy.position.copy(metro.door); scene.add(dummy);
    addInteract(dummy, () => flags.metroPower ? 'Einsteigen' : 'Zugtür (kein Strom)', () => {
      if (!flags.metroPower) { message('Die Türen sind zu. Kein Strom.'); play('button_2', 0.5); return; }
      complete('mtrain'); goCity();
    }, { range: 3.2, radius: 1.2, center: [metro.door.x, 1.2, metro.door.z] });
  }
  // ---------- Stadt
  pickup('key_mp_2', city.key, 'Autoschlüssel nehmen', () => { inv.ckey = true; complete('ckey', 'Ein Autoschlüssel mit einem roten Anhänger.'); }, { s: 1.4, color: 0xffe08a });
  pickup('jerrycan_mx_1', city.fuel, 'Benzinkanister nehmen', () => { inv.cfuel = true; complete('cfuel', 'Der Kanister ist voll.'); }, { r: 30, s: 1 });
  pickup('ammo_box_mp_1', [ctC(5, 5)[0] - 7, 0.32, ctC(5, 5)[1] - 7], 'Gewehrpatronen nehmen', () => { player.rres += 10; message('+10 Gewehrpatronen'); }, { color: 0xffb070 });
  pickup('bandage_mp_1', [ctC(1, 1)[0] + 7, 0.32, ctC(1, 1)[1] + 7], 'Verband nehmen', () => { inv.bandages++; message('Verband eingesteckt.'); });
  addInteract(W.escapeCar, () => city.ready ? 'Losfahren!' : city.started ? 'Motor stottert …' : !inv.ckey ? 'Auto (abgeschlossen)' : !inv.cfuel ? 'Auto (Tank leer)' : 'Tanken und starten', () => {
    if (city.ready) { complete('cescape'); winChapter(); return; }
    if (city.started) return;
    if (!inv.ckey) { message('Abgeschlossen. Ich brauche den Schlüssel.'); play('button_2', 0.5); return; }
    if (!inv.cfuel) { message('Der Tank ist leer.'); play('button_2', 0.5); return; }
    cityFinale();
  }, { range: 3.2, radius: 1.4 });
}
function metroFuse() { if ((inv.mfuses || 0) >= 2) complete('mfuse', 'Beide Sicherungen. Jetzt zum Stromkasten.'); else message('Sicherung (' + inv.mfuses + '/2)'); }
function metroPowerOn() {
  flags.metroPower = true; complete('mpower', 'Der Strom ist zurück. Die Zugtüren zischen auf.'); play('lever_1', 1); noise(player.pos, 60);
  let k = 0; for (const L of metro.lights) { const l = L; setTimeout(() => { l.on = 1; playAt(l.p, 'button_1', 0.3, 3, 0.6); }, 300 + 160 * k++); }
  for (const L of metro.emer) L.on = 0; for (const L of metro.trainLamps) L.on = 1;
  setTimeout(() => { const d = new Monster('dragger', V(MX + 15, 4, 0), { mode: 'patrol', way: [V(MX + 15, 4, 0), V(MX + 15, 60, 0)] }); d.last.copy(player.pos); d.alert(); play3D(d.group, 'monster_approaching_distant_1', 1.2, 8); message('Etwas kommt aus dem Dienstraum!', 3); }, 2500);
  setTimeout(() => { const h = new Monster('hound', V(MX + 14, 84, 0), { mode: 'lurk' }); h.last.copy(player.pos); h.alert(); }, 7000);
}
function cityFinale() {
  city.started = true; renderTasks(); play('lever_1', 1); noise(player.pos, 80);
  message('Der Motor stottert … <b>Halte durch!</b>', 5);
  city.t = 30;
  for (const L of lamps) if (L.group === 'city') L.flick = Math.max(L.flick, 0.3);
  const far = (i, j) => { const [x, z] = ctC(i, j); return V(x, z, 0.3); };
  setTimeout(() => { const b = new Monster('brute', far(6, 6), { mode: 'lurk' }); b.last.copy(player.pos); b.alert(); b.startChase && b.startChase(); play('daemon_roar_1', 1); }, 2500);
  setTimeout(() => { for (const p of [far(0, 4), far(6, 2)]) { const h = new Monster('hound', p, { mode: 'lurk' }); h.last.copy(player.pos); h.alert(); } }, 9000);
}
function updateNewMaps(dt, t) {
  if (city.started && !city.ready) {
    city.t -= dt;
    if (city.t <= 0) { city.ready = true; renderTasks(); play('button_1', 1); message('<b>Der Motor läuft! [E] Losfahren!</b>', 6); }
  }
  if (city.amber) for (const L of city.amber) L.on = Math.sin(t * 3.2) > 0 ? 1 : 0;
}
function goOffice() {
  if (flags.inOffice || !mpOnce('M4')) return; flags.inOffice = true;
  fadeOut(() => {
    play('heavy_door_lock-unlock_1', 0.8);
    player.pos.copy(office.start); player.yaw = -Math.PI / 2; player.pitch = 0; player.vel.set(0, 0, 0);
    mapStart(4, office.start, -Math.PI / 2); liftArrive(W.liftO);
    message('Der Aufzug fällt … und hält in einem endlosen Großraumbüro.', 5);
  }, 2600, 'Der Aufzug rast nach unten …');
}
function goMetro() {
  if (flags.inMetro || !mpOnce('M5')) return; flags.inMetro = true;
  fadeOut(() => {
    player.pos.copy(metro.start); player.yaw = 0; player.pitch = 0; player.vel.set(0, 0, 0);
    mapStart(5, metro.start, 0);
    play('rusty_gate_mx_1', 1, 0.8);
    message('Unten an der Treppe rasselt das Rollgitter hinter dir herunter.', 5);
  }, 2200, 'Das Treppenhaus führt tief hinunter …');
}
function goCity() {
  if (flags.inCity || !mpOnce('M6')) return; flags.inCity = true;
  fadeOut(() => {
    player.pos.copy(city.start); player.yaw = city.startYaw; player.pitch = 0; player.vel.set(0, 0, 0);
    mapStart(6, city.start, city.startYaw);
    message('Drei Stationen weiter. Die Stadt ist leer. Komplett leer.', 5);
  }, 3200, 'Der Zug rattert durch den Tunnel …');
}

