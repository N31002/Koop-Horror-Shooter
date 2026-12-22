
// ================================================================ WELT
// Industriegebiet: Hof (z -26..35) + Containerlager im Süden (z 35..82)
// Wald: z -26..-168 · Bunker: x ≈ 300 · Hotel: x ≈ 600
const pathX = z => (4 * Math.sin(z * 0.045) + 2.2 * Math.sin(z * 0.11 + 1)) * ss(-40, -62, z);
function H(x, z) {
  const f = ss(-27, -46, z); if (f <= 0) return 0;
  let n = 0.9 * Math.sin(x * 0.13 + z * 0.07) + 0.6 * Math.sin(x * 0.31 - z * 0.19) + 0.3 * Math.sin(x * 0.7 + z * 0.53) + 0.35;
  const d = Math.abs(x - pathX(z));
  n *= 0.2 + 0.8 * ss(1.6, 7, d);
  n *= 1 - ss(-128, -138, z) * (1 - ss(6, 14, Math.abs(x)));     // flach vor dem Bunker
  for (const c of CLEARINGS) { const dd = Math.hypot(x - c[0], z - c[1]); n *= ss(c[2] * 0.6, c[2] * 1.3, dd) * 0.85 + 0.15; }
  return n * f;
}
const CLEARINGS = [[-26, -86, 7], [29, -60, 6], [29, -112, 6], [-33, -128, 7]];     // Hütte, Feuerstelle, Hochstand, Wrack
const groundY = (x, z) => (x > 200 ? 0 : z > -24.5 ? yardH(x, z) : H(x, z));
// Bodenhöhe für das Sicherheitsnetz (Innenkarten liegen auf y = 0)
const floorAt = (x, z) => groundY(x, z);

function ground() {
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(172, 132).rotateX(-Math.PI / 2), texMat('asphalt_hr_1', 72, 55, 0xc8bda8));
  yard.position.set(0, 0, 39); yard.receiveShadow = true; scene.add(yard); yard.updateMatrixWorld(); statics.push(yard);
  const W = 160, D = 141, geo = new THREE.PlaneGeometry(W, D, 128, 120).rotateX(-Math.PI / 2);
  geo.translate(0, 0, -27 - D / 2);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, H(x, z));
    const d = Math.abs(x - pathX(z)), p = 1 - ss(1.2, 2.8, d);
    const k = z < -30 ? 1 : 0;
    const v = 0.62 + 0.25 * p * k + 0.06 * Math.sin(x * 1.7 + z * 2.3);
    col[i * 3] = v * 1.05; col[i * 3 + 1] = v * 0.92; col[i * 3 + 2] = v * 0.78;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = texMat('dirt_3', 64, 60, 0xffffff).clone(); m.vertexColors = true;
  const f = new THREE.Mesh(geo, m); f.receiveShadow = true; scene.add(f); f.updateMatrixWorld(); statics.push(f);
}

const W = {};     // benannte Weltobjekte
const fenceRun = (x1, z1, x2, z2, kind = 'concrete', collide = true) => {
  const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(len / 3.6)), ry = Math.atan2(-(z2 - z1), x2 - x1) / DEG;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n; place(kind === 'concrete' ? 'concrete_fence_hr_1' : 'metal_fence_hr_1', [x1 + (x2 - x1) * t, 0, z1 + (z2 - z1) * t], ry, { s: [len / n / 3.6, 1, 1], collide });
    const t2 = i / n; deco(kind === 'concrete' ? 'concrete_fence_hr_1_pillar_1' : 'metal_fence_hr_1_pillar_1', [x1 + (x2 - x1) * t2, 0, z1 + (z2 - z1) * t2], ry);
  }
};
const ring = (n, cx, cz, r, names, opt = {}) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), d = R(0, r); deco(RP(names), [cx + Math.cos(a) * d, groundY(cx, cz), cz + Math.sin(a) * d], R(0, 360), opt); } };

// ---------------------------------------------------------------- Wald
function buildForest() {
  const trees = { pine_tree_n_1: [], pine_tree_n_2: [], pine_tree_n_1_1: [], pine_tree_n_2_2: [], pine_tree_n_3: [], pine_tree_n_3_2: [], tree_5: [], tree_6: [], tree_7: [], tree_8: [] };
  const leafy = ['tree_5', 'tree_6', 'tree_7', 'tree_8'];
  const occ = [];
  const free = (x, z, r) => { for (const o of occ) if ((o[0] - x) ** 2 + (o[1] - z) ** 2 < (o[2] + r) ** 2) return false; return true; };
  const inYard = (x, z) => z > -27.5;
  const nearBuilding = (x, z) => (z > -150 && z < -139 && Math.abs(x) < 6)
    || CLEARINGS.some(c => Math.hypot(x - c[0], z - c[1]) < c[2]);
  const pathClear = (x, z, r) => z < -23 && Math.abs(x - pathX(z)) < 2.6 + r;
  let tries = 0;
  while (tries++ < 9000) {
    const x = R(-78, 78), z = R(-160, -27.5);
    if (inYard(x, z) || nearBuilding(x, z)) continue;
    if (z > -23.5 && Math.abs(x) < 39) continue;
    if (pathClear(x, z, 1.2)) continue;
    if (z > -42 && z < -22 && Math.abs(x) < 10) continue;
    const r = 1.6 + R(0, 1.2);
    if (!free(x, z, r)) continue;
    occ.push([x, z, r]);
    const n = (z < -60 && R() < 0.2) ? RP(leafy) : R() < 0.06 ? RP(['pine_tree_n_3', 'pine_tree_n_3_2']) : RP(['pine_tree_n_1', 'pine_tree_n_2', 'pine_tree_n_1_1', 'pine_tree_n_2_2']);
    const s = R(0.85, 1.35);
    trees[n].push([x, H(x, z) - 0.15, z, R(0, 6.3), s]);
    circles.push([x, z, 0.32 * s]);
    if (occ.length > 430) break;
  }
  for (const n in trees) scatter(n, trees[n]);

  const under = { fern_1: [], fern_2: [], fern_3: [], grass_3: [], grass_4: [], grass_1: [], wheat_1: [], tree_1: [], tree_9: [], mushroom_n_1: [], mushroom_n_3: [], stone_4: [], stone_5: [] };
  for (let i = 0; i < 12000; i++) {
    const x = R(-62, 62), z = R(-156, -24);
    if (z > -42 && Math.abs(x) < 10) { if (Math.abs(x) < 3 || R() < 0.7) continue; }
    if (nearBuilding(x, z)) { if (R() < 0.85) continue; }
    const d = Math.abs(x - pathX(z));
    if (d < 1.3) continue;
    const y = H(x, z);
    let n; const r = R();
    if (d < 3.2) n = r < 0.5 ? 'grass_3' : r < 0.8 ? 'grass_4' : r < 0.9 ? 'stone_4' : 'stone_5';
    else n = r < 0.28 ? 'fern_1' : r < 0.33 ? 'fern_2' : r < 0.37 ? 'fern_3' : r < 0.62 ? 'grass_3' : r < 0.76 ? 'grass_1' : r < 0.84 ? 'wheat_1' : r < 0.875 ? 'tree_1' : r < 0.9 ? 'tree_9' : r < 0.91 ? 'mushroom_n_1' : r < 0.92 ? 'mushroom_n_3' : 'grass_4';
    if ((n === 'tree_1' || n === 'tree_9') && d < 5) n = 'fern_2';
    under[n].push([x, y - 0.03, z, R(0, 6.3), R(0.7, 1.3)]);
  }
  for (const n in under) scatter(n, under[n], { shadow: n.startsWith('tree') || n === 'fern_3', veg: true });

  const rocks = { stone_1: [], stone_2: [], stone_3: [], tree_log_1: [], tree_stump_1: [] };
  for (let i = 0; i < 160; i++) {
    const x = R(-60, 60), z = R(-150, -40); const d = Math.abs(x - pathX(z));
    if (d < 4 || nearBuilding(x, z) || !free(x, z, 1)) continue;
    const n = RP(['stone_1', 'stone_1', 'stone_2', 'stone_3', 'tree_log_1', 'tree_stump_1', 'tree_stump_1']);
    rocks[n].push([x, H(x, z) - 0.1, z, R(0, 6.3), R(0.7, 1.2)]);
    if (n !== 'tree_log_1') circles.push([x, z, n === 'stone_1' || n === 'tree_stump_1' ? 0.5 : 1.3]);
  }
  for (const n in rocks) scatter(n, rocks[n]);

  // Försterhütte (Lichtung West)
  const hx = -26, hz = -86, hy = H(hx, hz);
  W.hut = place('shed_ax_1', [hx, hy, hz], 90);
  W.hut.traverse(o => { if (o.name === 'door_hr_7') W.hutDoor = o; });
  if (W.hutDoor) { W.hutDoorRot = W.hutDoor.rotation.y; W.hutDoor.rotation.y += 0.75; W.hutDoor.traverse(m => m.userData.noCollide = true); }
  place('table_large_3', [hx + 2.6, H(hx + 2.6, hz + 1.8), hz + 1.8], 90);
  deco('chair_wooden_1', [hx + 3.5, H(hx + 3.5, hz + 1.6), hz + 1.6], -80);
  W.hutLamp = lamp([hx + 2.5, hy + 1.25, hz + 2.4], 0xffa050, 5, 8, { flick: 0.25, glow: 0.7 });
  for (const [dx, dz] of [[-2, -2.4], [2.2, -2.2], [-1.6, 2.6]]) deco(RP(['wood_pallet_1', 'wooden_crate_1', 'tree_log_1']), [hx + dx, H(hx + dx, hz + dz), hz + dz], R(0, 360));
  deco('sign_2', [pathX(-80) - 2.4, H(pathX(-80) - 2.4, -80), -80], 60);
  // Feuerstelle (Ost)
  const fx = 29, fz = -60, fy = H(fx, fz);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; deco('stone_5', [fx + Math.cos(a) * 0.8, fy, fz + Math.sin(a) * 0.8], R(0, 360), { s: 0.6 }); }
  for (const a of [0.4, 2.2, 4.1]) deco('tree_log_1', [fx + Math.cos(a) * 2.4, H(fx + Math.cos(a) * 2.4, fz + Math.sin(a) * 2.4), fz + Math.sin(a) * 2.4], a / DEG + 90, { s: 0.8 });
  W.fire = lamp([fx, fy + 0.4, fz], 0xff6a20, 7, 9, { flick: 0.9, glow: 1.0 });
  // Hochstand (Nordost)
  const sx = 29, sz = -112, sy = H(sx, sz);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) slab(sx + dx, sy + 1.6, sz + dz, 0.16, 3.2, 0.16, 'wood_wall_1', { tint: 0x7a6a58 });
  slab(sx, sy + 3.2, sz, 2.4, 0.12, 2.4, 'wood_wall_1', { tint: 0x7a6a58 });
  slab(sx, sy + 3.75, sz - 1.15, 2.4, 1.0, 0.08, 'wood_wall_1', { tint: 0x7a6a58 }); slab(sx - 1.15, sy + 3.75, sz, 0.08, 1.0, 2.4, 'wood_wall_1', { tint: 0x7a6a58 });
  deco('ladder_hr_1_long', [sx + 0.2, sy + 3.3, sz + 1.25], 0, { s: [1, 0.41, 1], rx: -14 });
  place('wooden_crate_1', [sx - 0.4, sy, sz + 0.2], 20);
  // Wrack (West, tiefer im Wald)
  const wx = -33, wz = -128, wy = H(wx, wz);
  W.wreck = place('van_1', [wx, wy + 1.55, wz], 30, { rz: 88 });
  ring(6, wx + 3, wz + 2, 3, ['scrap_metal_mx_1', 'tire_1', 'glass_bottle_mx_3_broken']);
  deco('sign_2', [pathX(-122) + 2.4, H(pathX(-122) + 2.4, -122), -122], -50);

  buildBeams();
  boundary(-80, -170, -60, -24); boundary(60, -170, 80, -24); boundary(-80, -172, 80, -158);
}

let beams = null;
const SUN_DIR = new THREE.Vector3(-0.35, 0.3, -1).normalize();
function buildBeams() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  const gx = x.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gx; x.fillRect(0, 0, 64, 256);
  x.globalCompositeOperation = 'destination-in';
  const gy = x.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.25, 'rgba(0,0,0,1)'); gy.addColorStop(0.8, 'rgba(0,0,0,0.6)'); gy.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gy; x.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xff9a4c, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  beams = new THREE.Group(); beams.userData.mat = mat;
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion().setFromUnitVectors(up, SUN_DIR);
  for (let i = 0; i < 30; i++) {
    const w = R(1.2, 3.4), len = 26;
    const g = new THREE.PlaneGeometry(w, len); g.translate(0, len / 2, 0);
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(g, mat);
      m.quaternion.copy(q); m.rotateY(k * Math.PI / 2 + R(0, 1));
      const z = R(-140, -50), x0 = pathX(z) + (R() < 0.5 ? -1 : 1) * R(4, 18);
      m.position.set(x0, H(x0, z) - 0.5, z);
      m.renderOrder = 5; beams.add(m);
    }
  }
  scene.add(beams);
}

// ---------------------------------------------------------------- Bunker
const BX = 300;
const bunker = {};
function buildBunkerEntrance() {
  const z0 = -150;
  place('bunker_entrance_1', [0, 0, z0], 0);
  const fr = place('blast_door_1_frame', [1.5, -0.05, z0 + 0.4], 0);
  fr.traverse(o => { if (o.name === 'blast_door_1') bunker.outerDoor = o; });
  if (bunker.outerDoor) { bunker.outerDoorX = bunker.outerDoor.position.x; bunker.outerDoor.traverse(m => m.userData.noCollide = true); }
  W.powerBox = mount('wall_box_1', [2.55, 1.3, z0 + 0.5], 0, { far: 2 });
  deco('keypad_1', [1.9, 1.45, z0 + 0.8], 0);
  W.bunkerLamp = lamp([0, 3.0, z0 + 0.9], 0xffd27a, 6, 10, { flick: 0.25, glow: 1, on: 0 });
  deco('lamp_0', [0, 3.1, z0 + 0.9], 0);
  for (const [x, z] of [[-4, -138], [4.5, -137], [-5, -142]]) deco(RP(['wooden_crate_8', 'water_barrel_1', 'supply_box_1']), [x, 0, z], R(0, 90));
  bunker.outerPos = new THREE.Vector3(0, 0, z0 + 0.4);
  const dk = { tint: 0x0b0a08, cast: false };
  slab(0, 1.5, z0 - 3.2, 3.6, 3.2, 0.2, 'concrete_wall_12', dk); slab(-1.75, 1.5, z0 - 1.6, 0.2, 3.2, 3.4, 'concrete_wall_12', dk);
  slab(1.75, 1.5, z0 - 1.6, 0.2, 3.2, 3.4, 'concrete_wall_12', dk); slab(0, 3.0, z0 - 1.6, 3.6, 0.2, 3.4, 'concrete_wall_12', dk);
  slab(0, -0.02, z0 - 1.6, 3.6, 0.06, 3.4, 'metal_floor_2', { tint: 0x2a2620, cast: false });
  lamp([0, 2.6, z0 - 2.6], 0xff7a3a, 1.2, 4, { flick: 0.4, glow: 0.35 });
  bunker.outerOpen = 0; bunker.outerTarget = 0;
  bunker.outerBox = new THREE.Box3(new THREE.Vector3(-1.6, -1, z0 + 0.1), new THREE.Vector3(1.6, 3, z0 + 0.7)); walls.push(bunker.outerBox);
}
// Aufzug: p = Mitte der Türöffnung, rot = Richtung, in die die Tür zeigt (0 = +z). Die Kabine liegt hinter der Tür.
const lifts = [];
function makeLift(p, rot, opts = {}) {
  const a = rot * DEG, c = Math.cos(a), s = Math.sin(a);
  const at = (lx, ly, lz) => new THREE.Vector3(p[0] + lx * c + lz * s, p[1] + ly, p[2] - lx * s + lz * c);
  const w = at(0, 0, -0.1);
  place('elevator_doorway_1', p, rot);
  const cab = place('elevator_1', [w.x, w.y, w.z], rot);
  const L = { cab, doors: [], k: opts.open ? 1 : 0, target: opts.open ? 1 : 0, wait: 0, then: null, at, yaw: a + Math.PI, start: at(0, 0, -1.7), front: at(0, 1.3, 0.3) };
  cab.traverse(m => { const t = /^elevator_door_\d_([ab])$/.exec(m.name); if (t) { L.doors.push({ m, d: t[1] === 'a' ? 1 : -1 }); m.userData.noCollide = true; } });
  const b0 = at(-0.95, 0, -0.42), b1 = at(0.95, 0, 0.02);
  L.box = boundary(b0.x, b0.z, b1.x, b1.z, 3); L.box.dyn = true;
  L.inside = q => { const dx = q.x - p[0], dz = q.z - p[2], lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < 1.1 && lz < -0.75 && lz > -3.1; };
  const spot = v => { const o = new THREE.Object3D(); o.position.copy(v); scene.add(o); o.updateMatrixWorld(true); return o; };
  L.panel = spot(at(0, 1.5, -2.9)); L.call = spot(at(-1, 1.3, 0.1));
  const l = at(0, 2.75, -1.6); L.lamp = lamp([l.x, l.y, l.z], 0xfff0d0, 3.5, 6, { glow: 0.4, on: opts.lit ? 1 : 0 });
  poseLift(L); lifts.push(L); return L;
}
function poseLift(L) { const e = L.k * L.k * (3 - 2 * L.k); for (const { m, d } of L.doors) m.position.x = d * 0.6 * e; L.box.off = L.k > 0.75 && L.target === 1; }
// ---------------------------------------------------------------- Hotel (Irrgarten aus Zimmern)
const HX = 600, HZ = 0, HN = 6, CS = 5.5, HH = 3.0;
const hotel = { cells: [], doors: [] };
const cellC = (i, j) => [HX + (i + 0.5) * CS, HZ + (j + 0.5) * CS];
function buildHotel() {
  // Labyrinth: Tiefensuche + ein paar zusätzliche Durchgänge (Schleifen)
  const N = HN, open = new Set();
  const key = (i, j, d) => d === 'e' ? `e${i},${j}` : `s${i},${j}`;     // Wand östlich bzw. südlich (+z) der Zelle
  const seen = new Set(['0,0']), stack = [[0, 0]];
  while (stack.length) {
    const [i, j] = stack[stack.length - 1];
    const nb = [[i + 1, j, key(i, j, 'e')], [i - 1, j, key(i - 1, j, 'e')], [i, j + 1, key(i, j, 's')], [i, j - 1, key(i, j - 1, 's')]]
      .filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen.has(a + ',' + b));
    if (!nb.length) { stack.pop(); continue; }
    const [a, b, k] = RP(nb); open.add(k); seen.add(a + ',' + b); stack.push([a, b]);
  }
  const tree = new Set(open);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (i < N - 1 && !open.has(key(i, j, 'e')) && R() < 0.22) open.add(key(i, j, 'e'));
    if (j < N - 1 && !open.has(key(i, j, 's')) && R() < 0.22) open.add(key(i, j, 's'));
  }
  hotel.open = open; hotel.key = key;
  // Nachbarn (für Sackgassen-Suche & Zugänglichkeit)
  const nbs = (i, j) => [[i + 1, j, key(i, j, 'e')], [i - 1, j, key(i - 1, j, 'e')], [i, j + 1, key(i, j, 's')], [i, j - 1, key(i, j - 1, 's')]]
    .filter(([a, b, k]) => a >= 0 && b >= 0 && a < N && b < N && open.has(k));
  hotel.nbs = nbs;
  // Sonderzimmer: Start (0,0) mit Aufzug West, Ausgang (5,5) mit Aufzug Ost, Rezeption in der Mitte, 3 Sicherungsräume = Sackgassen
  const deg = (i, j) => nbs(i, j).length;
  let dead = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (deg(i, j) === 1 && !(i === 0 && j === 0) && !(i === N - 1 && j === N - 1)) dead.push([i, j]);
  // Zellen mit Abstand zum Start bevorzugen
  dead.sort((a, b) => (b[0] + b[1]) - (a[0] + a[1]) + R(-2, 2));
  const reception = [2, 2];
  dead = dead.filter(([i, j]) => !(i === reception[0] && j === reception[1]));
  // Sackgassen künstlich anlegen, falls zu wenige
  while (dead.length < 3) {
    const i = Math.floor(R(1, N - 1)), j = Math.floor(R(1, N - 1));
    if ((i === reception[0] && j === reception[1]) || dead.some(d => d[0] === i && d[1] === j)) continue;
    const ns = nbs(i, j); if (ns.length < 2 || ns.some(n => dead.some(d => d[0] === n[0] && d[1] === n[1]))) continue;     // nie zwei nebeneinander, sonst verliert einer seine letzte Tür
    for (const n of ns.slice(1)) open.delete(n[2]);
    dead.push([i, j]);
  }
  const fuseRooms = [];
  for (const d of dead) { if (fuseRooms.length >= 3) break; if (fuseRooms.some(f => Math.abs(f[0] - d[0]) + Math.abs(f[1] - d[1]) < 3)) continue; fuseRooms.push(d); }
  for (const d of dead) { if (fuseRooms.length >= 3) break; if (!fuseRooms.includes(d)) fuseRooms.push(d); }
  hotel.fuseRooms = fuseRooms; hotel.reception = reception;
  // Prüfen: Rezeption und Ausgang ohne die gesperrten Türen erreichbar? Sonst Durchgänge ergänzen.
  const locked = new Set(fuseRooms.map(([i, j]) => nbs(i, j)[0][2]));
  const reach = () => { const s = new Set(['0,0']), q = [[0, 0]]; while (q.length) { const [i, j] = q.shift(); if (fuseRooms.some(f => f[0] === i && f[1] === j)) continue; for (const [a, b, k] of nbs(i, j)) { if (locked.has(k)) continue; if (!s.has(a + ',' + b)) { s.add(a + ',' + b); q.push([a, b]); } } } return s; };
  for (let guard = 0; guard < 40; guard++) {
    const s = reach(); if (s.has(reception.join(',')) && s.has((N - 1) + ',' + (N - 1))) break;
    // eine Wand zwischen erreichbar/unerreichbar öffnen
    let done = false;
    for (let i = 0; i < N && !done; i++) for (let j = 0; j < N && !done; j++) {
      if (!s.has(i + ',' + j)) continue;
      for (const [a, b, k] of [[i + 1, j, key(i, j, 'e')], [i, j + 1, key(i, j, 's')], [i - 1, j, key(i - 1, j, 'e')], [i, j - 1, key(i, j - 1, 's')]]) {
        if (a < 0 || b < 0 || a >= N || b >= N || s.has(a + ',' + b) || fuseRooms.some(f => f[0] === a && f[1] === b)) continue;
        open.add(k); done = true; break;
      }
    }
  }
  hotel.locked = locked;

  // Böden, Decke
  const x0 = HX, z0 = HZ, S = N * CS;
  slab(x0 + S / 2, HH + 0.1, z0 + S / 2, S + 0.4, 0.2, S + 0.4, 'plaster_1', { tint: 0x6e6658, cast: false });
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const [cx, cz] = cellC(i, j);
    const fuse = fuseRooms.some(f => f[0] === i && f[1] === j);
    const type = (i === 0 && j === 0) ? 'lift' : (i === N - 1 && j === N - 1) ? 'exit' : (i === reception[0] && j === reception[1]) ? 'reception'
      : fuse ? RP(['bath', 'storage', 'bed']) : RP(['bed', 'bed', 'bed', 'lounge', 'bath', 'storage', 'bed', 'lounge']);
    const floorTex = type === 'bath' ? 'tiles_floor_3' : (type === 'storage' || type === 'lift' || type === 'exit') ? 'wood_floor_1' : 'misc_tx_1';
    slab(cx, -0.05, cz, CS, 0.1, CS, floorTex, { tint: floorTex === 'misc_tx_1' ? 0x9a6a5a : 0x9a9080, cast: false });
    hotel.cells.push({ i, j, cx, cz, type, fuse });
  }
  // Wände
  const T = 0.2, DW = 1.15, DH = 2.25;
  const wallTex = () => RP(['misc_tx_2', 'misc_tx_2', 'misc_tx_4']);
  const wallSeg = (cx, cz, len, alongX, tex) => {
    const sx = alongX ? len : T, sz = alongX ? T : len;
    slab(cx, HH / 2, cz, sx, HH, sz, tex, { tint: 0x9a8a78, cast: false, rx: len, ry: HH });
    slab(cx, 0.5, cz, alongX ? len : T + 0.06, 1.0, alongX ? T + 0.06 : len, 'wood_wall_1', { tint: 0x6a5040, collide: false, cast: false, rx: len, ry: 1 });
  };
  const wallWithDoor = (cx, cz, alongX, door, tex) => {
    if (!door) { wallSeg(cx, cz, CS, alongX, tex); return; }
    const side = (CS - DW) / 2, o = DW / 2 + side / 2;
    if (alongX) { wallSeg(cx - o, cz, side, true, tex); wallSeg(cx + o, cz, side, true, tex); slab(cx, (DH + HH) / 2, cz, DW, HH - DH, T, tex, { tint: 0x9a8a78, cast: false }); }
    else { wallSeg(cx, cz - o, side, false, tex); wallSeg(cx, cz + o, side, false, tex); slab(cx, (DH + HH) / 2, cz, T, HH - DH, DW, tex, { tint: 0x9a8a78, cast: false }); }
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const [cx, cz] = cellC(i, j), tex = wallTex();
    if (i < N - 1) { const k = key(i, j, 'e'); const o = open.has(k); wallWithDoor(cx + CS / 2, cz, false, o, tex); if (o) addHotelDoor(cx + CS / 2, cz, false, k); }
    if (j < N - 1) { const k = key(i, j, 's'); const o = open.has(k); wallWithDoor(cx, cz + CS / 2, true, o, tex); if (o) addHotelDoor(cx, cz + CS / 2, true, k); }
  }
  // Außenwände
  for (let i = 0; i < N; i++) { const [cx] = cellC(i, 0); wallSeg(cx, z0, CS, true, 'misc_tx_2'); wallSeg(cx, z0 + S, CS, true, 'misc_tx_2'); }
  for (let j = 0; j < N; j++) { const [, cz] = cellC(0, j); if (j !== 0) wallSeg(x0, cz, CS, false, 'misc_tx_2'); if (j !== N - 1) wallSeg(x0 + S, cz, CS, false, 'misc_tx_2'); }
  // Aufzug Start (Westwand von 0,0) und Ausgang (Ostwand von 5,5)
  const [sx0, sz0] = cellC(0, 0), [ex, ez] = cellC(N - 1, N - 1);
  W.liftH1 = makeLift([x0, 0, sz0], 90, { lit: true });
  for (const s of [-1, 1]) wallSeg(x0, sz0 + s * (2.05 + (CS / 2 - 2.05) / 2), CS / 2 - 2.05, false, 'misc_tx_2');
  slab(x0 - 3.2, 1.5, sz0, 0.2, 3, 3, 'metal_floor_2', { tint: 0x333333 });
  slab(x0 - 1.6, -0.12, sz0, 3.4, 0.2, 4.2, 'metal_floor_2', { tint: 0x333333, cast: false });
  W.liftH2 = makeLift([x0 + S, 0, ez], -90);
  for (const s of [-1, 1]) wallSeg(x0 + S, ez + s * (2.05 + (CS / 2 - 2.05) / 2), CS / 2 - 2.05, false, 'misc_tx_2');
  slab(x0 + S + 3.2, 1.5, ez, 0.2, 3, 3, 'metal_floor_2', { tint: 0x333333 });
  slab(x0 + S + 1.6, -0.12, ez, 3.4, 0.2, 4.2, 'metal_floor_2', { tint: 0x333333, cast: false });
  hotel.start = W.liftH1.start; hotel.exit = W.liftH2.start;
  W.fuseBox = mount('wall_box_1', [x0 + S - 0.15, 1.4, ez - 2.4], -90, { far: 1 });

  // Einrichtung je Zimmer
  for (const c of hotel.cells) furnish(c);
  boundary(x0 - 6, z0 - 3, x0 + S + 6, z0 - 0.3); boundary(x0 - 6, z0 + S + 0.3, x0 + S + 6, z0 + S + 3);
}
function addHotelDoor(x, z, alongX, k) {
  const leaf = deco(RP(['door_1_loose', 'door_2_loose']), [0, 0, 0], 0, { shadow: false });
  const pivot = new THREE.Group(); scene.add(pivot);
  // Scharnier an einer Seite der Öffnung, Blatt reicht 1 m in die Öffnung
  const hinge = alongX ? [x + 0.55, 0, z] : [x, 0, z + 0.55];
  pivot.position.set(...hinge); pivot.rotation.y = alongX ? 0 : -Math.PI / 2;
  scene.remove(leaf); pivot.add(leaf); leaf.position.set(0, 0, 0); leaf.rotation.set(0, 0, 0); leaf.scale.set(1.08, 1.05, 1);
  const d = { pivot, base: pivot.rotation.y, open: 0, target: 0, alongX, x, z, k, locked: false, swing: R() < 0.5 ? 1 : -1, slamT: 0 };
  const half = 0.62;
  d.box = alongX ? new THREE.Box3(new THREE.Vector3(x - half, -1, z - 0.14), new THREE.Vector3(x + half, 3, z + 0.14))
                 : new THREE.Box3(new THREE.Vector3(x - 0.14, -1, z - half), new THREE.Vector3(x + 0.14, 3, z + half));
  d.open = d.target = R() < 0.6 ? 1 : 0;
  hotel.doors.push(d);
  return d;
}
function furnish(c) {
  const { cx, cz, type, i, j } = c;
  const h = CS / 2 - 0.25;                      // Abstand Mitte → Wandinnenseite
  const wallFree = (dir) => {                    // ist diese Wand ohne Tür? (dir: n,s,w,e)
    const k = hotel.key; const o = hotel.open;
    if (dir === 'e') return i === HN - 1 || !o.has(k(i, j, 'e'));
    if (dir === 'w') return i === 0 || !o.has(k(i - 1, j, 'e'));
    if (dir === 's') return j === HN - 1 || !o.has(k(i, j, 's'));
    return j === 0 || !o.has(k(i, j - 1, 's'));
  };
  const dirs = ['n', 's', 'w', 'e'].filter(wallFree);
  const at = (dir, along, depth, y = 0) => {        // Punkt an der Wand dir, along = Versatz entlang der Wand
    if (dir === 'n') return [cx + along, y, cz - h + depth];
    if (dir === 's') return [cx + along, y, cz + h - depth];
    if (dir === 'w') return [cx - h + depth, y, cz + along];
    return [cx + h - depth, y, cz + along];
  };
  const face = dir => ({ n: 0, s: 180, w: 90, e: -90 })[dir];       // Blick ins Zimmer
  const corner = (k) => [cx + (k & 1 ? 1 : -1) * 1.75, cz + (k & 2 ? 1 : -1) * 1.75];
  // Deckenlampe
  const dead = R() < 0.3 && type !== 'reception' && type !== 'exit';
  deco('ceiling_lamp_mp_1_on', [cx, HH, cz], 0);
  c.lamp = lamp([cx, HH - 0.35, cz], 0xffc890, dead ? 0 : 5, 7.5, { glow: 0.6, flick: R() < 0.25 ? 0.45 : 0, on: dead ? 0 : 1, group: 'hotel' });
  if (type === 'lift' || type === 'exit') { deco('carpet_mp_1', [cx, 0.005, cz], 90); mount('painting_1', [cx, 1.7, cz - h], 0); mount('clock_1', [cx, 2.2, cz + h], 180); return; }
  const wd = dirs.length ? RP(dirs) : 'n';
  if (type === 'bed') {
    const p = at(wd, 0, 0.0);
    const bed = place(RP(['bed_4', 'bed_5']), [p[0], 0, p[2]], face(wd) + 90);
    // Bett mit dem Kopfende an die Wand schieben
    const nv = new THREE.Vector3(Math.sin(face(wd) * DEG), 0, Math.cos(face(wd) * DEG));
    const back = minAlong(bed, nv), wallPlane = (cx + -nv.x * (CS / 2 - 0.1)) * nv.x + (cz + -nv.z * (CS / 2 - 0.1)) * nv.z;
    bed.position.addScaledVector(nv, wallPlane - back + 0.02); bed.updateMatrixWorld(true);
    for (const s of [-1, 1]) { const q = at(wd, s * 1.75, 0.3); place('bedside_table_1', q, face(wd)); }
    mount('painting_1', at(wd, 0, 0, 1.75), face(wd));
    const od = dirs.filter(d => d !== wd);
    if (od.length) { const d2 = RP(od); place(RP(['wardrobe_mp_1', 'tv_table_1']), at(d2, R() < 0.5 ? 1.4 : -1.4, 0.35), face(d2)); }
    if (R() < 0.5) deco('carpet_mp_1', [cx + R(-0.3, 0.3), 0.005, cz + R(-0.3, 0.3)], R(0, 180), { s: 0.8 });
  } else if (type === 'bath') {
    place('toilet_mp_1', at(wd, -1.3, 0.35, 0.23), face(wd));
    const od = dirs.filter(d => d !== wd);
    if (od.length) place('shelf_mp_2', at(od[0], 1.3, 0.25), face(od[0]));
    mount('cross_1', at(wd, 1.2, 0, 1.6), face(wd));
  } else if (type === 'lounge') {
    place(RP(['sofa_1', 'sofa_3']), at(wd, 0, 0.05), face(wd));
    const k = Math.floor(R(0, 4)), [ax, az] = corner(k);
    place('armchair_1', [ax, 0, az], R(0, 360));
    place('dinner_table_1', [cx + R(-0.3, 0.3), 0, cz + R(-0.3, 0.3)], R(0, 90), { s: 0.8 });
    const od = dirs.filter(d => d !== wd);
    if (od.length) { const d2 = od[0]; place(RP(['display_cabinet_mp_1', 'shelf_mp_5']), at(d2, 1.5, 0.3), face(d2)); }
    mount('painting_1', at(wd, 0, 0, 1.9), face(wd));
  } else if (type === 'storage') {
    for (const d of dirs.slice(0, 2)) for (const s of [-1.3, 1.3]) place('shelf_mp_5', at(d, s, 0.2), face(d));
    deco('old_mattress_mp_1', [cx + R(-0.5, 0.5), 0.005, cz + R(-0.5, 0.5)], R(0, 180));
    for (let k = 0; k < 3; k++) { const [ax, az] = corner(Math.floor(R(0, 4))); place('cardboard_box_1', [ax + R(-0.3, 0.3), 0, az + R(-0.3, 0.3)], R(0, 90)); }
  } else if (type === 'reception') {
    place('table_large_2', [cx, 0, cz - 0.9], 0);
    deco('monitoring_screen_mp_1', [cx - 0.3, 0.96, cz - 1.0], 0); deco('clock_1', [cx, 2.2, cz - h], 0);
    place('chair_mp_1', [cx + 0.2, 0, cz - 1.8], 170);
    mount('shelf_mp_2', at('n', 1.6, 0.25), 0);
    place('sofa_3', at(wd === 'n' ? 's' : wd, 0, 0.05), face(wd === 'n' ? 's' : wd));
  }
  if (R() < 0.35) deco('cobweb_4', [cx + (R() < 0.5 ? -1 : 1) * (h - 0.05), HH - 0.02, cz + (R() < 0.5 ? -1 : 1) * (h - 0.05)], R() < 0.5 ? 0 : 90);
}

// ---------------------------------------------------------------- Himmel & Licht
let sky = null;
function buildSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { tA: { value: texs.sky_yard }, tB: { value: texs.sky_forest }, uSun: { value: SUN_DIR }, uMix: { value: 0 }, uFog: { value: new THREE.Color() }, uDark: { value: 0 }, uNight: { value: 0.6 }, uTint: { value: new THREE.Vector3(0.55, 0.62, 0.8) } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = vec4(p.xy, p.w * 0.9999, p.w); }',
    fragmentShader: `uniform sampler2D tA, tB; uniform float uMix, uDark, uNight; uniform vec3 uFog, uSun, uTint; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float u = atan(d.x, -d.z) / 6.2831853 + 0.5; float v = clamp(0.72 + asin(clamp(d.y,-1.,1.)) / 1.5708 * 0.27, 0.02, 0.985);
        vec3 a = texture2D(tA, vec2(u, v)).rgb * 0.75, b = texture2D(tB, vec2(u, v)).rgb * 1.1;
        float La = dot(a, vec3(.3,.6,.1)); a = mix(vec3(La), a, 0.4) * uTint * (1. - uNight);
        float L = dot(b, vec3(.3,.6,.1)); b = mix(vec3(L), b, 0.5) * vec3(1.15, 0.8, 0.55);
        vec3 c = mix(a, b, uMix);
        float sg = max(dot(d, uSun), 0.); c += uMix * (pow(sg, 5.) * vec3(1.3, 0.75, 0.35) + pow(sg, 80.) * vec3(3., 2.0, 1.2));
        c = mix(uFog, c, smoothstep(-0.02, 0.28, d.y));
        gl_FragColor = vec4(c * (1. - uDark), 1.); }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), mat); sky.renderOrder = -1; sky.frustumCulled = false;
  scene.add(sky);
}
const hemi = new THREE.HemisphereLight(0x6a6c66, 0x2a261e, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xa0a8b0, 0.5);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 220 });
scene.add(sun, sun.target);
const flashlight = new THREE.SpotLight(0xfff0d6, 0, 32, 0.42, 0.55, 1.3);
camera.add(flashlight); flashlight.position.set(0.25, -0.2, 0); flashlight.target.position.set(0.1, -0.15, -5); camera.add(flashlight.target);
const POOL = [];
for (let i = 0; i < 10; i++) { const L = new THREE.PointLight(0xffffff, 0, 10, 1.6); L.userData.lamp = null; scene.add(L); POOL.push(L); }

const ZONES = {
  yard: { fog: 0x2c2619, dens: 0.02, hemiS: 0x8a7e64, hemiG: 0x2c251a, hemiI: 0.8, sun: 0xc0aa84, sunI: 0.85, sunDir: [0.5, 1, 0.35], sky: 0, dark: 0, expo: 1.6,
    lift: [0.016, 0.013, 0.008], gain: [1.0, 0.94, 0.8] },
  forest: { fog: 0x4a2e1c, dens: 0.034, hemiS: 0xe09a62, hemiG: 0x2a1a0c, hemiI: 0.42, sun: 0xff7a3a, sunI: 2.2, sunDir: [SUN_DIR.x, SUN_DIR.y, SUN_DIR.z], sky: 1, dark: 0, expo: 1.05,
    lift: [0.025, 0.012, 0.0], gain: [1.0, 0.88, 0.72] },
  bunker: { fog: 0x0c0a08, dens: 0.04, hemiS: 0x8a7a5c, hemiG: 0x2c251a, hemiI: 0.3, sun: 0x000000, sunI: 0, sunDir: [0.3, 1, 0.2], sky: 0, dark: 1, expo: 1.6,
    lift: [0.02, 0.016, 0.01], gain: [0.98, 0.94, 0.78] },
  office: { fog: 0x0b0c0e, dens: 0.065, hemiS: 0x7a8088, hemiG: 0x1e2024, hemiI: 0.1, sun: 0x000000, sunI: 0, sunDir: [0.3, 1, 0.2], sky: 0, dark: 1, expo: 1.45,
    lift: [0.012, 0.014, 0.018], gain: [0.9, 0.96, 1.0] },
  metro: { fog: 0x0a0b0c, dens: 0.04, hemiS: 0x8a9096, hemiG: 0x202224, hemiI: 0.16, sun: 0x000000, sunI: 0, sunDir: [0.3, 1, 0.2], sky: 0, dark: 1, expo: 1.65,
    lift: [0.01, 0.012, 0.016], gain: [0.92, 0.96, 1.0] },
  city: { fog: 0x14161c, dens: 0.026, hemiS: 0x58627a, hemiG: 0x1e1c1a, hemiI: 0.5, sun: 0x8f9fc0, sunI: 0.45, sunDir: [0.5, 1, 0.35], sky: 0, dark: 0, expo: 1.5,
    lift: [0.014, 0.014, 0.02], gain: [0.95, 0.94, 0.98] },
  hotel: { fog: 0x0e0907, dens: 0.07, hemiS: 0x8a6a50, hemiG: 0x2a1a12, hemiI: 0.16, sun: 0x000000, sunI: 0, sunDir: [0.3, 1, 0.2], sky: 0, dark: 1, expo: 1.75,
    lift: [0.02, 0.012, 0.006], gain: [1.0, 0.9, 0.78] },
};
const cB = new THREE.Color(), vA = new THREE.Vector3();
function applyAtmo(t, zone) {
  const inside = zone === 'bunker' || zone === 'hotel' || zone === 'office' || zone === 'metro';
  const own = inside || zone === 'city';
  const a = own ? ZONES[zone] : ZONES.yard, b = own ? ZONES[zone] : ZONES.forest;
  const L = (k) => a[k] + (b[k] - a[k]) * t;
  const C = (k, out) => out.set(a[k]).lerp(cB.set(b[k]), t);
  C('fog', scene.fog.color); scene.fog.density = L('dens');
  C('hemiS', hemi.color); C('hemiG', hemi.groundColor); hemi.intensity = L('hemiI') * 3 * (zone === 'bunker' && flags.bunkerPower ? 2.2 : 1);
  C('sun', sun.color); sun.intensity = L('sunI');
  vA.set(...a.sunDir).lerp(new THREE.Vector3(...b.sunDir), t).normalize();
  sun.userData.dir = vA.clone();
  if (sky) { sky.material.uniforms.uMix.value = L('sky'); sky.material.uniforms.uFog.value.copy(scene.fog.color); sky.material.uniforms.uDark.value = a.dark; sky.material.uniforms.uNight.value = zone === 'city' ? 0.6 : 0.3; zone === 'city' ? sky.material.uniforms.uTint.value.set(0.55, 0.62, 0.8) : sky.material.uniforms.uTint.value.set(1.0, 0.86, 0.6); sky.visible = !inside; }
  post.uniforms.uExpo.value = L('expo') * SET.bright;
  post.uniforms.uLift.value.set(...a.lift.map((v, i) => v + (b.lift[i] - v) * t));
  post.uniforms.uGain.value.set(...a.gain.map((v, i) => v + (b.gain[i] - v) * t));
  if (beams) { beams.visible = !inside && t > 0.02; beams.userData.mat.opacity = 0.05 * t; }
}
let dust = null;
function buildDust() {
  const n = 700, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = R(-12, 12); p[i * 3 + 1] = R(0, 6); p[i * 3 + 2] = R(-12, 12); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd9a0, size: 0.025, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
  dust.frustumCulled = false; scene.add(dust);
}

// ---------------------------------------------------------------- Kollision
let collider = null;
function buildCollider() {
  const geos = [];
  for (const root of statics) root.traverse(o => {
    if (!o.isMesh || o.userData.foliage || o.userData.noCollide) return;
    const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    for (const a in g.attributes) if (a !== 'position') g.deleteAttribute(a);
    geos.push(g.index ? g.toNonIndexed() : g);
  });
  const merged = mergeGeometries(geos, false);
  merged.boundsTree = new MeshBVH(merged);
  collider = merged;
}
function pushOutOfBox(seg, box, radius, height) {
  const by = seg.start.y - radius;
  if (by > box.max.y || by + height < box.min.y) return;
  const cx = THREE.MathUtils.clamp(seg.start.x, box.min.x, box.max.x), cz = THREE.MathUtils.clamp(seg.start.z, box.min.z, box.max.z);
  let dx = seg.start.x - cx, dz = seg.start.z - cz, dd = Math.hypot(dx, dz);
  if (dd >= radius) return;
  if (dd < 1e-4) {
    const o = [[seg.start.x - box.min.x, -1, 0], [box.max.x - seg.start.x, 1, 0], [seg.start.z - box.min.z, 0, -1], [box.max.z - seg.start.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
    seg.start.x += o[1] * (o[0] + radius); seg.end.x += o[1] * (o[0] + radius); seg.start.z += o[2] * (o[0] + radius); seg.end.z += o[2] * (o[0] + radius); return;
  }
  const push = radius - dd; dx /= dd; dz /= dd;
  seg.start.x += dx * push; seg.start.z += dz * push; seg.end.x += dx * push; seg.end.z += dz * push;
}
const seg = new THREE.Line3(), tBox = new THREE.Box3(), tp = new THREE.Vector3(), cp = new THREE.Vector3(), tv = new THREE.Vector3(), tv2 = new THREE.Vector3();
function collide(pos, vel, radius, height, dt, isPlayer = true) {
  seg.start.set(pos.x, pos.y + radius, pos.z);
  seg.end.set(pos.x, pos.y + height - radius, pos.z);
  tBox.makeEmpty(); tBox.expandByPoint(seg.start); tBox.expandByPoint(seg.end);
  tBox.min.addScalar(-radius); tBox.max.addScalar(radius);
  collider.boundsTree.shapecast({
    intersectsBounds: b => b.intersectsBox(tBox),
    intersectsTriangle: tri => {
      const d = tri.closestPointToSegment(seg, tp, cp);
      if (d < radius) { const dir = cp.sub(tp).normalize(); seg.start.addScaledVector(dir, radius - d); seg.end.addScaledVector(dir, radius - d); }
    }
  });
  for (const c of circles) {
    const dx = seg.start.x - c[0], dz = seg.start.z - c[1], rr = radius + c[2];
    if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
    const d = Math.hypot(dx, dz); if (d < rr && d > 1e-4) { const k = (rr - d) / d; seg.start.x += dx * k; seg.start.z += dz * k; seg.end.x += dx * k; seg.end.z += dz * k; }
  }
  for (const b of walls) if (!b.off) pushOutOfBox(seg, b, radius, height);
  if (isPlayer && pos.x > 500) for (const d of hotel.doors) if (d.open < 0.35) pushOutOfBox(seg, d.box, radius, height);
  tv.set(seg.start.x, seg.start.y - radius, seg.start.z);
  const delta = tv2.subVectors(tv, pos);
  const onGround = delta.y > Math.abs(dt * vel.y * 0.25);
  const off = Math.max(0, delta.length() - 1e-5);
  delta.normalize().multiplyScalar(off);
  pos.add(delta);
  if (!onGround) { delta.normalize(); vel.addScaledVector(delta, -delta.dot(vel)); } else vel.y = 0;
  return onGround;
}
const ray = new THREE.Ray();
function blocked(a, b) {
  const d = tv.subVectors(b, a); const len = d.length();
  ray.origin.copy(a); ray.direction.copy(d).divideScalar(len);
  const hit = collider.boundsTree.raycastFirst(ray, THREE.DoubleSide);
  return hit && hit.distance < len - 0.3;
}

// ---------------------------------------------------------------- Jagdgewehr (selbst gebaut, PSX-Stil)
// Lauf zeigt nach +X, oben ist +Y, Griffpunkt der rechten Hand bei (0, -0.035, 0)
function pixTex(base, vary, grain) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const id = x.createImageData(32, 32);
  for (let i = 0; i < 1024; i++) {
    const px = i % 32, py = (i / 32) | 0, g = grain ? 0.85 + 0.15 * Math.sin(py * 1.7 + Math.sin(px * 0.4) * 2) : 1, v = g * (1 - vary + Math.random() * vary * 2);
    id.data[i * 4] = base[0] * v; id.data[i * 4 + 1] = base[1] * v; id.data[i * 4 + 2] = base[2] * v; id.data[i * 4 + 3] = 255;
  }
  x.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let rifleProto = null;
// Schusswaffen-Modelle (Glock, AK): so ausgerichtet, dass der Lauf nach +X zeigt und der Griff im Ursprung liegt
const GUNS = { glock: { n: 'gun_glock', s: 0.044, grip: [1.45, -0.3] }, ak: { n: 'gun_ak47', s: 0.187, grip: [0.86, -0.35] } };
function buildGun(k) {
  const c = GUNS[k], g = new THREE.Group(); if (!gltfs[c.n]) return k === 'ak' ? buildRifle() : g;
  const m = gltfs[c.n].scene.clone(true); m.scale.setScalar(c.s); m.rotation.y = Math.PI; m.position.set(c.grip[0] * c.s, -c.grip[1] * c.s, 0);
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.add(m); return g;
}
function buildRifle() {
  if (rifleProto) return rifleProto.clone(true);
  const wood = new THREE.MeshStandardMaterial({ map: pixTex([96, 58, 32], 0.12, true), roughness: 0.8 });
  const metal = new THREE.MeshStandardMaterial({ map: pixTex([52, 54, 58], 0.18), roughness: 0.55, metalness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ map: pixTex([28, 28, 30], 0.15), roughness: 0.7, metalness: 0.3 });
  const g = new THREE.Group();
  const box = (m, sx, sy, sz, x, y, z, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); o.rotation.z = rz; g.add(o); return o; };
  const cyl = (m, r, len, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), m); o.rotation.z = Math.PI / 2; o.position.set(x, y, z); g.add(o); return o; };
  box(wood, 0.034, 0.1, 0.03, -0.005, -0.03, 0, 0.32);            // Pistolengriff
  box(wood, 0.2, 0.05, 0.036, -0.12, 0.02, 0, 0.12);              // Kolbenhals
  box(wood, 0.16, 0.11, 0.04, -0.29, -0.005, 0, 0.05);            // Kolben
  box(dark, 0.02, 0.12, 0.044, -0.375, -0.004, 0, 0.05);          // Schaftkappe
  box(metal, 0.22, 0.05, 0.042, 0.08, 0.045, 0);                  // Gehäuse
  box(dark, 0.05, 0.012, 0.03, 0.06, 0.075, 0);                   // Verschluss oben
  cyl(dark, 0.006, 0.05, 0.07, 0.06, 0.026);                      // Kammerstängel
  box(dark, 0.05, 0.085, 0.024, 0.13, -0.02, 0, -0.15);           // Magazin
  box(dark, 0.06, 0.008, 0.012, 0.03, -0.0, 0);                   // Abzugsbügel
  box(wood, 0.3, 0.045, 0.046, 0.33, 0.028, 0);                   // Vorderschaft
  cyl(metal, 0.01, 0.62, 0.48, 0.056, 0);                         // Lauf
  cyl(dark, 0.013, 0.03, 0.78, 0.056, 0);                         // Mündung
  box(dark, 0.012, 0.028, 0.008, 0.75, 0.078, 0);                 // Korn
  box(dark, 0.018, 0.022, 0.03, 0.2, 0.08, 0);                    // Kimme
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  rifleProto = g; return g.clone(true);
}
