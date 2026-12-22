
// ================================================================ BUNKER: fester Weg wie in Left 4 Dead, Einrichtung bei jedem Start neu gewürfelt
// Raster aus 6-m-Feldern: Spalten i (x), Reihen j (nach -z). Räume belegen mehrere Felder.
const BG = 6, BNX = 11, BNZ = 12;
const bR = (a = 0, b = 1) => a + (b - a) * Math.random();
const bP = a => a[Math.floor(Math.random() * a.length)];
const bShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bC = (i, j) => [BX + (i - 5) * BG, -j * BG];
const BD = [[1, 0], [0, 1], [-1, 0], [0, -1]];            // 0:+x  1:-z  2:-x  3:+z
const BROOMS = [
  { id: 'lager', i: 0, j: 1, w: 2, h: 2, H: 3.6 }, { id: 'generator', i: 8, j: 1, w: 2, h: 2, H: 4, gate: { i: 9, j: 2 } }, { id: 'vorrat', i: 3, j: 2, w: 1, h: 2, H: 3.1 },
  { id: 'schlaf', i: 0, j: 5, w: 2, h: 2, H: 3.2 }, { id: 'arrest', i: 7, j: 4, w: 3, h: 2, H: 3.4 }, { id: 'werkstatt', i: 3, j: 5, w: 2, h: 2, H: 3.4 },
  { id: 'vorrat2', i: 9, j: 6, w: 1, h: 2, H: 3.1 }, { id: 'funk', i: 8, j: 8, w: 2, h: 1, H: 3.1 }, { id: 'tresor', i: 4, j: 8, w: 3, h: 2, H: 4.4, gate: { i: 5, j: 9 } },
];
// Hauptweg Feld für Feld (gelbe Linie am Boden), danach die Abstecher und Schleifen
const BWAY = '5,0 5,1 4,1 3,1 2,1 1,1 0,1 0,2 0,3 0,4 0,5 0,6 1,6 2,6 3,6 4,6 4,5 4,4 5,4 6,4 6,3 6,2 7,2 8,2 9,2 9,3 9,4 8,4 7,4 7,5 6,5 6,6 6,7 7,7 8,7 8,8 7,8 6,8 5,8 5,9 5,10 5,11'.split(' ').map(c => c.split(',').map(Number));
const BSIDE = ['3,1 3,2', '4,1 4,0 3,0', '0,3 1,3 2,3 2,4 2,5 2,6', '5,4 5,5 5,6', '7,2 7,1 7,0 8,0 8,1', '6,6 7,6 8,6', '8,7 9,7', '4,9 3,9 3,8 3,7 4,7 5,7 5,8', '3,8 2,8 1,8'].map(l => l.split(' ').map(c => c.split(',').map(Number)));

function bunkerPlan() {
  const node = {}, key = (i, j) => i + ',' + j, cells = [], edges = [];
  for (const r of BROOMS) for (let a = 0; a < r.w; a++) for (let b = 0; b < r.h; b++) node[key(r.i + a, r.j + b)] = r.id;
  node['5,10'] = node['5,11'] = '#';                                                             // Tresorgang und Aufzugsraum
  const cell = (i, j) => cells.find(c => c.i === i && c.j === j), isRoom = id => BROOMS.some(r => r.id === id);
  for (const l of [BWAY, ...BSIDE]) for (const [i, j] of l) if (!node[key(i, j)]) { node[key(i, j)] = key(i, j); cells.push({ i, j, open: new Set() }); }
  for (const l of [BWAY, ...BSIDE]) for (let k = 1; k < l.length; k++) {
    let [p, q] = [l[k - 1], l[k]]; if (q[0] < p[0] || q[1] < p[1]) [p, q] = [q, p];
    const [i, j] = p, [a, b] = q, d = a > i ? 0 : 1, A = node[key(i, j)], B = node[key(a, b)]; if (A === B || A === '#' || B === '#') continue;
    cell(i, j)?.open.add(d); cell(a, b)?.open.add((d + 2) % 4);
    if (BROOMS.some(r => r.gate && r.gate.i === i && r.gate.j === j && d === 1)) continue;          // hier sitzt ein Schott, kein offener Durchgang
    edges.push({ i, j, a, b, d, A, B });
  }
  const rooms = BROOMS.map(r => ({ ...r, doors: edges.filter(e => e.A === r.id || e.B === r.id).map(e => {
    const fromA = e.A === r.id, [i, j] = fromA ? [e.i, e.j] : [e.a, e.b]; return { i, j, d: fromA ? e.d : (e.d + 2) % 4 };
  }) }));
  // Richtung und Ziel für die Wegweiser
  BWAY.forEach(([i, j], k) => { const c = cell(i, j), n = BWAY[k + 1]; if (!c) return; c.way = k; c.next = n[0] > i ? 0 : n[1] > j ? 1 : n[0] < i ? 2 : 3; c.goal = k < 23 ? 'GENERATOR' : k < 35 ? 'FUNKRAUM' : 'TRESOR'; });
  return { cells, cell, rooms };
}

// Wandstück mit genau einmal über die Höhe gelegter Textur (Sockelstreifen bleibt unten)
function bWall(cx, cz, len, alongX, y0, y1, H, look) {
  const T = 0.3, m = slab(cx, (y0 + y1) / 2, cz, alongX ? len : T, y1 - y0, alongX ? T : len, look.tex, { tint: look.tint, rx: len, ry: look.once ? 2.5 : H });
  const uv = m.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, (y0 + (y1 - y0) * uv.getY(k)) / H);
  if (!m.material.userData.lift) { m.material.userData.lift = 1; m.material.color.multiplyScalar(look.gain || 1); }
}
const BLOOK = {
  band: { tex: 'concrete_wall_13', tint: 0xf2e6c4, gain: 1.35, once: true },
  crack: { tex: 'concrete_wall_5', tint: 0xf0c8a0, gain: 2.0, cracks: true },
};
let crackTex = null;
function crackMat(k) {
  if (!crackTex) crackTex = [0, 1, 2].map(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = 'rgba(18,10,6,0.95)'; x.lineCap = 'square';
    const go = (px, py, a, n, w) => { for (let s = 0; s < n; s++) { a += bR(-0.75, 0.75); const L = bR(4, 11), qx = px + Math.cos(a) * L, qy = py + Math.sin(a) * L; x.lineWidth = Math.max(0.8, w * (1 - s / n)); x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); px = qx; py = qy; if (Math.random() < 0.2 && w > 1) go(px, py, a + bP([-1, 1]) * bR(0.6, 1.2), n * 0.5, w * 0.6); } };
    for (let s = 0; s < 2; s++) go(bR(20, 108), bR(0, 20), 1.57, 17, bR(2, 3.2));
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });
  });
  return crackTex[k % 3];
}
let chainMat = null;
function chainTex() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.strokeStyle = '#8d8172'; x.lineWidth = 2.6;
  for (const o of [-32, 0, 32]) { x.beginPath(); x.moveTo(o, 0); x.lineTo(o + 32, 32); x.moveTo(o + 32, 0); x.lineTo(o, 32); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Maschendrahtzaun mit rostigen Pfosten, von a nach b
function meshFence(ax, az, bx, bz, h, y0 = 0, solid = true) {
  chainMat ||= new THREE.MeshStandardMaterial({ map: chainTex(), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 1 });
  const len = Math.hypot(bx - ax, bz - az), g = new THREE.PlaneGeometry(len, h), uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * len / 0.24, uv.getY(k) * h / 0.34);
  const grp = new THREE.Group(), p = new THREE.Mesh(g, chainMat); p.position.y = h / 2; p.castShadow = true; grp.add(p);
  const rm = texMat('metal_rusty_tsk_1', 2.5, 2.5, 0xb09080), bar = (w, hh, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 0.07), rm); b.position.set(x, y, 0); b.castShadow = b.receiveShadow = true; grp.add(b); };
  bar(0.09, h, -len / 2 + 0.045, h / 2); bar(0.09, h, len / 2 - 0.045, h / 2); for (const y of [0.06, h / 2, h - 0.05]) bar(len, 0.05, 0, y);
  grp.position.set((ax + bx) / 2, y0, (az + bz) / 2); grp.rotation.y = -Math.atan2(bz - az, bx - ax); scene.add(grp); grp.updateMatrixWorld(true);
  if (solid) boundary(Math.min(ax, bx) - 0.05, Math.min(az, bz) - 0.05, Math.max(ax, bx) + 0.05, Math.max(az, bz) + 0.05, 3);
  return grp;
}
// Gitterlampe: 'an' brennt schon am Anfang, 'strom' erst mit Notstrom
function cageLamp(x, y, z, mode = 'an', o = {}) {
  deco('lamp_0', [x, y + 0.01, z], 0, { s: 1.25 });
  return lamp([x, y - 0.27, z], o.color || 0xffb25c, o.inten || (mode === 'an' ? 7 : 7.5), o.dist || 11, { glow: 0.55, flick: o.flick ?? (Math.random() < 0.25 ? 0.45 : 0.04), on: mode === 'an' ? 1 : 0, group: mode === 'an' ? 'bunkerN' : 'bunker' });
}

function bunkerRoom(r) {
  const [cx0, cz0] = bC(r.i, r.j), I = 0.2;
  r.x1 = cx0 - BG / 2 + I; r.x2 = cx0 + (r.w - 0.5) * BG - I; r.z2 = cz0 + BG / 2 - I; r.z1 = cz0 - (r.h - 0.5) * BG + I;
  r.cx = (r.x1 + r.x2) / 2; r.cz = (r.z1 + r.z2) / 2; r.spots = [];
  const { x1, x2, z1, z2, H } = r, look = BLOOK[r.look || 'band'];
  slab(r.cx, -0.05, r.cz, x2 - x1, 0.1, z2 - z1, 'concrete_tx_2', { tint: 0xe0d0b0 });
  slab(r.cx, H + 0.15, r.cz, x2 - x1 + 0.6, 0.3, z2 - z1 + 0.6, 'concrete_7', { tint: 0xc0a888, cast: false });
  // Wände: 0 Ost, 1 Süd (-z), 2 West, 3 Nord (+z)
  r.walls = [0, 1, 2, 3].map(d => {
    const alongX = d === 1 || d === 3, a = alongX ? x1 : z1, b = alongX ? x2 : z2, f = [x2, z1, x1, z2][d];
    const gaps = r.doors.filter(o => o.d === d).map(o => bC(o.i, o.j)[alongX ? 0 : 1]);
    let segs = [[a, b]]; for (const g of gaps) segs = segs.flatMap(([s, e]) => g < s || g > e ? [[s, e]] : [[s, g - 2], [g + 2, e]]);
    const n0 = statics.length;
    for (const [s, e] of segs) if (e - s > 0.05) bWall(alongX ? (s + e) / 2 : f, alongX ? f : (s + e) / 2, e - s, alongX, 0, H, H, look);
    for (const g of gaps) if (H > 3.01) bWall(alongX ? g : f, alongX ? f : g, 4, alongX, 3, H, H, look);
    const tmp = statics.slice(n0);
    if (r.gate && d === 1) {                                                                         // Durchbruch für Schott oder Tresortür
      for (const o of tmp) { scene.remove(o); statics.splice(statics.indexOf(o), 1); } const [gx] = bC(r.gate.i, r.gate.j);
      bWall((a + gx - 1.5) / 2, f, gx - 1.5 - a, true, 0, H, H, look); bWall((gx + 1.5 + b) / 2, f, b - gx - 1.5, true, 0, H, H, look); bWall(gx, f, 3, true, 2.95, H, H, look);
    }
    const inw = [-1, 1, 1, -1][d], rot = [-90, 0, 90, 180][d], face = f + inw * 0.15;
    const w = { d, alongX, a, b, inw, rot, face, busy: gaps.map(g => [g - 1.9, g + 1.9]) };
    if (look.cracks) for (const [s, e] of segs) for (let p = s + 1; p < e - 0.8; p += bR(1.3, 2.4)) {
      const S = bR(1.6, 2.6), m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, S), crackMat(Math.floor(bR(0, 3)))); m.receiveShadow = true;
      m.position.set(alongX ? p : face + inw * 0.012, bR(S / 2 + 0.1, H - S / 2), alongX ? face + inw * 0.012 : p); m.rotation.y = rot * DEG; if (Math.random() < 0.5) m.scale.y = -1, m.scale.x = -1; scene.add(m);
    }
    return w;
  });
  // Runde Tunnelöffnungen
  for (const o of r.doors) { const [x, z] = bC(o.i, o.j), k = BG / 2 - 0.05; place('tunnel_hole_2', [x + BD[o.d][0] * k, 0, z - BD[o.d][1] * k], o.d % 2 ? 0 : 90); }
  r.need = r.doors.map(o => { const [x, z] = bC(o.i, o.j); return [Math.min(x2 - 0.9, Math.max(x1 + 0.9, x + BD[o.d][0] * 9)), Math.min(z2 - 0.9, Math.max(z1 + 0.9, z - BD[o.d][1] * 9))]; });
  // die gelbe Linie bleibt frei: Möbel dürfen nicht darauf stehen
  r.line = []; for (let k = 1; k < BWAY.length; k++) { const [a, b] = bC(...BWAY[k - 1]), [c, d] = bC(...BWAY[k]), q = [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]; if (q[2] > x1 && q[0] < x2 && q[3] > z1 && q[1] < z2) r.line.push(q); }
  roomPlan(r, bR);
  if (r.gate) { const [gx] = bC(r.gate.i, r.gate.j); r.walls[1].busy.push([gx - 3.4, gx + 3.4]); r.need.push([gx, z1 + 1.2]); }
  return r;
}
function roomPlan(r, rf) {
  const { x1, x2, z1, z2 } = r, shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rf(0, i + 0.999)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Belegungsraster (25 cm): jede Einrichtung wird nur gesetzt, wenn alle Türen und Fronten verbunden bleiben
  const gs = 0.25, gx = Math.ceil((x2 - x1) / gs), gz = Math.ceil((z2 - z1) / gs), grid = new Uint8Array(gx * gz), pad = 0.45;
  const gi = (x, z) => Math.min(gz - 1, Math.max(0, Math.floor((z - z1) / gs))) * gx + Math.min(gx - 1, Math.max(0, Math.floor((x - x1) / gs)));
  const paint = (g, ax, az, bx, bz) => { for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) { const x = x1 + (i + 0.5) * gs, z = z1 + (j + 0.5) * gs; if (x > ax - pad && x < bx + pad && z > az - pad && z < bz + pad) g[j * gx + i] = 1; } };
  paint(grid, x1 - 1, z1 - 1, x1 + 0.1, z2 + 1); paint(grid, x2 - 0.1, z1 - 1, x2 + 1, z2 + 1); paint(grid, x1 - 1, z1 - 1, x2 + 1, z1 + 0.1); paint(grid, x1 - 1, z2 - 0.1, x2 + 1, z2 + 1);
  r.block = (ax, az, bx, bz, front) => {
    const M = 0.75; if (r.line && r.line.some(l => Math.max(ax, bx) > l[0] - M && Math.min(ax, bx) < l[2] + M && Math.max(az, bz) > l[1] - M && Math.min(az, bz) < l[3] + M)) return false;
    const g = grid.slice(); paint(g, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    const need = front ? [...r.need, front] : r.need, st = gi(need[0][0], need[0][1]); if (g[st]) return false;
    const seen = new Uint8Array(g.length), q = [st]; seen[st] = 1;
    while (q.length) { const k = q.pop(), i = k % gx; for (const [n, ok] of [[k + 1, i < gx - 1], [k - 1, i > 0], [k + gx, true], [k - gx, true]]) if (ok && n >= 0 && n < g.length && !g[n] && !seen[n]) { seen[n] = 1; q.push(n); } }
    for (const [x, z] of need) if (!seen[gi(x, z)]) return false;
    grid.set(g); if (front) r.need.push(front); return true;
  };
  r.put = (x, z, rad) => r.block(x - rad, z - rad, x + rad, z + rad);
  r.free = (rad, n = 40) => { for (let k = 0; k < n; k++) { const x = rf(x1 + 1.2, x2 - 1.2), z = rf(z1 + 1.2, z2 - 1.2); if (!grid[gi(x, z)] && r.put(x, z, rad)) return [x, z]; } return null; };
  // Stelle an einer Wand reservieren: at(längs, Abstand, y)
  r.take = (width, depth = 0.5, only) => {
    for (const w of shuf(r.walls.filter(w => !only || only.includes(w.d)))) {
      const c = []; for (let p = w.a + 0.35 + width / 2; p <= w.b - 0.35 - width / 2; p += 0.25) if (!w.busy.some(([s, e]) => p + width / 2 > s && p - width / 2 < e)) c.push(p);
      let p = null; const flat = depth < 0.3;
      for (const q of shuf(c).slice(0, 14)) {
        const A = w.face, Bq = w.face + w.inw * depth, fr = w.face + w.inw * (depth + 0.75);
        if (flat || (w.alongX ? r.block(q - width / 2, A, q + width / 2, Bq, [q, fr]) : r.block(A, q - width / 2, Bq, q + width / 2, [fr, q]))) { p = q; break; }
      }
      if (p === null) continue; w.busy.push([p - width / 2 - 0.12, p + width / 2 + 0.12]);
      // Ecken: die Nachbarwand freihalten
      for (const n of r.walls) if (n.alongX !== w.alongX) { const lo = n.face < p; if (Math.abs(n.face - p) < width / 2 + 1.1) n.busy.push(w.inw > 0 ? [w.face - 1, w.face + depth + 0.25] : [w.face - depth - 0.25, w.face + 1]); }
      return { rot: w.rot, p, w, at: (al = 0, out = 0, y = 0) => w.alongX ? [p + al * (w.d === 1 ? 1 : -1), y, w.face + w.inw * out] : [w.face + w.inw * out, y, p + al * (w.d === 0 ? 1 : -1)] };
    }
    return null;
  };
  return r;
}
const FOOD = ['canned_food_mp_1', 'canned_food_mp_2', 'canned_food_mp_3', 'canned_food_3', 'canned_food_4', 'canned_food_5', 'glass_bottle_1', 'plastic_bottle_mx_1'];
const bFns = {
  island(r, n = 1) { while (n--) { const q = r.free(1.0, 60); if (!q) return; const a = bR(0, 90); place('wood_pallet_1', [q[0], 0, q[1]], a); const k = Math.random(); if (k < 0.4) for (const [x, z] of [[-0.35, -0.35], [0.36, -0.33], [-0.33, 0.36], [0.35, 0.35]]) place('water_barrel_1', [q[0] + x, 0.2, q[1] + z], bR(0, 360)); else if (k < 0.75) { place('cardboard_box_2', [q[0] - 0.3, 0.2, q[1]], a); place('cardboard_box_1', [q[0] + 0.4, 0.2, q[1] + 0.1], a + 8); place('cardboard_box_1', [q[0] - 0.25, 0.93, q[1]], a - 9); } else { place('metal_crate_3', [q[0], 0.2, q[1]], a); } } },
  shelfFood(r) { const s = r.take(1.75, 0.5); if (!s) return; place('shelf_mx_3', s.at(0, 0.3), s.rot); for (let a = -0.66; a < 0.7; a += 0.19) for (const o of [0.2, 0.38]) { const q = s.at(a + bR(-0.03, 0.03), o); shelfFill.push({ x: q[0], z: q[2], r: bR(0, 360), names: FOOD, p: o > 0.3 ? 0.62 : 0.3 }); } },
  shelfBox(r) { const s = r.take(3.5, 1.05); if (!s) return; place(bP(['metal_shelf_1', 'metal_shelf_2']), s.at(0, 0.58), s.rot); for (const a of [-1.15, -0.35, 0.45, 1.2]) { const q = s.at(a, 0.58); shelfFill.push({ x: q[0], z: q[2], r: s.rot, names: ['supply_box_1', 'cardboard_box_1', 'supply_box_1', 'canned_food_3'], p: 0.7 }); } },
  locker(r) { const n = 3, s = r.take(0.66 * n, 0.45); if (!s) return; for (let k = 0; k < n; k++) place('shelf_mx_7', s.at((k - 1) * 0.66, 0.25), s.rot); },
  files(r) { const s = r.take(1.1, 0.7); if (!s) return; place(bP(['of_file_cabinet_large_open', 'of_file_cabinet_small_open', 'of_file_cabinet_large']), s.at(0, 0.4), s.rot).traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(0.1, 0.095, 0.075); } }); },
  bunk(r) { const s = r.take(2.8, 1.45); if (!s) return; place('bed_2', s.at(0, 0.75), s.rot); },
  table(r, what = ['canned_food_mp_2', 'plastic_bottle_mx_1'], chair = true) {
    const s = r.take(1.8, chair ? 1.55 : 1.0); if (!s) return; place('table_large_3', s.at(0, 0.52), s.rot);
    what.forEach((n, k) => { const q = s.at(-0.55 + k * 0.35, 0.4 + bR(-0.1, 0.15), 0.975); deco(n, q, s.rot + bR(-20, 20)); });
    r.spots.push({ p: s.at(0.5, 0.6, 0.985), top: true, w: 2 });
    if (chair) { const q = s.at(bR(-0.2, 0.3), 1.22); place('chair_mp_4', q, s.rot + 180 + bR(-35, 35)); }
    return s;
  },
  boxes(r) { const s = r.take(1.8, 0.95); if (!s) return; place('wood_pallet_1', s.at(0, 0.72), s.rot); const b = (n, a, o, y) => place(n, s.at(a, o, y), s.rot + bR(-7, 7)); b('cardboard_box_2', -0.35, 0.45, 0.2); b('cardboard_box_1', 0.4, 0.45, 0.2); b('cardboard_box_1', 0.38, 0.45, 0.57); b('supply_box_1', -0.33, 0.45, 0.93); b('supply_box_1', 0.1, 1.05, 0.2); deco('canned_food_3', s.at(0.4, 0.45, 0.945), 0); r.spots.push({ p: s.at(1.25, 0.7, 0.02) }); },
  barrels(r) { const s = r.take(3.1, 1.6); if (!s) return; for (const a of [-0.76, 0.76]) { place('wood_pallet_1', s.at(a, 0.75), s.rot + bR(-4, 4)); for (const [x, z] of [[-0.35, 0.42], [0.36, 0.45], [-0.34, 1.12], [0.35, 1.1]]) if (Math.random() < 0.88) place('water_barrel_1', s.at(a + x, z, 0.2), bR(0, 360)); } },
  rust(r) { const s = r.take(1.5, 1.4); if (!s) return; place('wood_pallet_1', s.at(0, 0.75), s.rot); place('metal_barrel_hr_2', s.at(-0.3, 0.5, 0.2), bR(0, 360)); if (Math.random() < 0.6) place('metal_barrel_hr_1', s.at(0.4, 0.55, 0.2), bR(0, 360)); },
  crates(r) { const s = r.take(1.3, 1.2); if (!s) return; place('metal_crate_3', s.at(0, 0.62), s.rot + bR(-6, 6)); r.spots.push({ p: s.at(0, 0.62, 1.13), top: true }); },
  drum(r) { const s = r.take(1.1, 0.8); if (!s) return; place('water_barrel_1', s.at(0, 0.45), 0); place('wooden_crate_3', s.at(0, 0.45, 1.13), s.rot + 10); },
  gen(r) { const s = r.take(3.5, 1.3); if (s) place('generator_1', s.at(0, 0.7), s.rot); },
  mach(r) { const s = r.take(1.2, 0.8); if (s) place(bP(['machinery_1', 'machinery_2', 'machinery_3']), s.at(0, 0.45), s.rot); },
  fpipe(r) { const s = r.take(0.4, 0.3); if (s) for (let y = 0; y < r.H; y += 3) place('pipe_1', s.at(0, 0.2, y), 0, { s: [1.5, Math.min(1, (r.H - y) / 3), 1.5] }); },
};
function buildBunker() {
  const old = new Set(scene.children), B = BX, plan = bunkerPlan(); bunker.plan = plan; bunker.cells = plan.cells;
  bunker.entry = new THREE.Vector3(B, 0, 1.0);
  place('wall_1_plain', [B, 0, 3.05], 0, { s: [1, 1, 2] }); place('blast_door_1_frame', [B + 1.5, 0, 2.95], 180, { collide: false });
  // ---------- Tunnel
  let run = 0;
  const signs = [];
  for (const c of plan.cells) {
    const [x, z] = bC(c.i, c.j), O = c.open, start = c.i === 5 && c.j === 0; c.x = x; c.z = z;
    const n = O.size, straightZ = O.has(1) && O.has(3), straightX = O.has(0) && O.has(2);
    if (n === 4) place('tunnel_junction_four_way', [x, 0, z], 0);
    else if (n === 3) { const miss = [0, 1, 2, 3].find(d => !O.has(d)); place('tunnel_junction_three_way', [x, 0, z], { 2: 0, 3: 90, 0: 180, 1: 270 }[miss]); c.wall = miss; }
    else if (n === 2 && !straightX && !straightZ) place('tunnel_ancle', [x, 0, z], O.has(0) ? (O.has(3) ? 0 : 90) : (O.has(1) ? 180 : 270));
    else {
      c.axis = straightX || (n === 1 && (O.has(0) || O.has(2))) ? 'x' : 'z';
      const shaft = n === 2 && c.way === undefined && Math.random() < 0.3;
      place(shaft ? 'tunnel_manhole_shaft_beginning_1' : 'tunnel_straight', [x, 0, z], c.axis === 'x' ? 90 : 0);
      if (shaft) { slab(x, 3.4, z, 2.4, 0.1, 2.4, 'metal_floor_2', { tint: 0x111111, collide: false, cast: false }); deco('ladder_hr_1_long', [x + (c.axis === 'z' ? 0.62 : 0), 0, z + (c.axis === 'x' ? 0.62 : 0)], c.axis === 'z' ? 90 : 0, { s: [1, 0.55, 1] }); c.shaft = true; }
      if (n === 1) {                                                                              // Sackgasse
        const o = [...O][0], d = start ? -1 : (o + 2) % 4; c.dead = d;
        if (d >= 0) {
          const px = x + BD[d][0] * 2.85, pz = z - BD[d][1] * 2.85, rot = [-90, 0, 90, 180][d];
          place(bP(['doorway_2_plain', 'doorway_3_plain', 'doorway_4_plain']), [px, 0, pz], rot);
          if (Math.random() < 0.5) place('bars_metal_4', [x + BD[d][0] * 1.7, 0, z - BD[d][1] * 1.7], rot);
          else { const s = d % 2 ? [0.95, 2.2] : [2.2, 0.95]; place(bP(['metal_crate_3', 'machinery_2', 'cardboard_box_2']), [x + BD[d][0] * 2.0 + (d % 2 ? 0.95 : 0), 0, z - BD[d][1] * 2.0 + (d % 2 ? 0 : 0.95)], bR(-12, 12)); }
        }
      }
    }
    // Licht: ein Teil der Gitterlampen brennt schon, der Rest erst mit Notstrom
    if (!c.shaft) { const m = Math.random(); cageLamp(x, 2.66, z, c.way !== undefined || m < 0.25 ? 'an' : 'strom', c.way !== undefined ? { flick: m < 0.2 ? 0.4 : 0.04 } : {}); if (m > 0.86) lamp([x, 2.3, z], 0xff2a18, 1.6, 6, { glow: 0.22, flick: 0.05, group: 'emergency' }); }
    // Einrichtung gerader Gänge: immer nur an einer Seite
    const L = (al, side, y) => c.axis === 'z' ? [x + side, y, z + al] : [x + al, y, z + side], ar = c.axis === 'z' ? 0 : 90;
    if (c.axis && !c.shaft && !start) {
      const sd = bP([-1, 1]), k = Math.random();
      if (k < 0.3) { for (let a = -2.5; a < 3; a++) deco('ub_pipe_rusted', L(a, sd * 1.45, 0.62), ar + 90, { s: [1, 0.8, 0.8] }); deco('ub_valve_red_with_handle', L(bR(-2, 2), sd * 1.16, 0.62), ar + (sd > 0 ? 180 : 0), { s: 0.8 }); }
      else if (k < 0.5) { const q = L(bR(-1, 1), sd * 1.28, 0.62); place('wood_pallet_1', q, ar + (sd > 0 ? 0 : 180), { rz: 72 }); }
      else if (k < 0.62 && n === 2) place('bars_metal_3', L(0, 0, 0), ar);
      else if (k < 0.74) { place('metal_barrel_hr_2', L(1.3, sd * 1.12, 0), bR(0, 360)); if (Math.random() < 0.5) deco('bucket_mx_1', L(0.6, sd * 1.2, 0), 40); }
      const os = -sd; if (Math.random() < 0.32) deco(bP(['wall_box_2', 'wall_box_3']), L(bR(-1.6, 1.6), os * 1.56, 1.45), ar + (os > 0 ? -90 : 90));
      if (Math.random() < 0.4) deco('wires_hr_3', L(bR(-1, 1), os * 1.3, 2.1), ar + 90);
    }
    if (Math.random() < 0.55) deco(bP(['trash_4', 'trash_5', 'canned_food_mp_5_rusty', 'drain_cover_2']), [x + bR(-0.7, 0.7), 0.01, z + bR(-0.7, 0.7)], bR(0, 360));
    // Wegweiser
    if (c.way !== undefined && n === 2 && c.axis && !c.shaft && !start && c.way % 2 === 0) signs.push([c, c.next]);
  }
  for (const [c, td] of signs) {
    if (c.axis === 'z') sprayDecal(td === 1 ? c.goal + ' →' : '← ' + c.goal, [c.x - 1.62, 1.5, c.z + 0.6], 90, { w: 1.5, color: '#d8b04a', font: 'bold 76px Impact, sans-serif' });
    else sprayDecal(td === 0 ? c.goal + ' →' : '← ' + c.goal, [c.x + 0.6, 1.5, c.z - 1.62], 0, { w: 1.5, color: '#d8b04a', font: 'bold 76px Impact, sans-serif' });
  }
  { const st = plan.cell(5, 0); if (st.axis === 'z') sprayDecal('SCHUTZRAUM 7', [B - 1.62, 1.55, 0.4], 90, { w: 1.7, color: '#c9b48a', font: 'bold 80px Impact, sans-serif' }); }

  bunkerLine();
  // Sackgassen: Kisten und Fässer aus dem Stollen, dahinter Beute
  bunker.nooks = plan.cells.filter(c => c.dead >= 0).map(c => { const d = c.dead, side = c.axis === 'z' ? [0.95, 0] : [0, 0.95]; const p = [c.x + BD[d][0] * 0.9 + side[0], 0, c.z - BD[d][1] * 0.9 + side[1]]; place(bP(['mine_crate', 'mine_crate2']), p, bR(0, 40)); return [c.x + BD[d][0] * 0.7 - side[0] * 0.7, 0.03, c.z - BD[d][1] * 0.7 - side[1] * 0.7]; });

  // ---------- Räume
  const F = bFns, room = {};
  for (const r of plan.rooms) { if (['vorrat', 'vorrat2', 'arrest', 'funk'].includes(r.id)) r.look = 'crack'; room[r.id] = bunkerRoom(r); }
  bunker.rooms = room;
  const wallTxt = (r, txt, color = '#c9b48a', w = 2) => { const s = r.take(w + 0.2, 0.05); if (s) sprayDecal(txt, s.at(0, 0.02, 2.2), s.rot, { w, color, font: 'bold 76px Impact, sans-serif' }); };
  // Haupthebel im Generatorraum, gegenüber vom Eingang
  { const s = room.generator.take(0.9, 0.8, [0]) || room.generator.take(0.9, 0.8); W.leverA = mount('wall_box_3', s.at(0, 0.02, 1.45), s.rot, { far: 1 }); W.leverLamp = lamp(s.at(0, 0.5, 2.15), 0xffc02a, 2.6, 5, { glow: 0.4, flick: 0.1 }); const t = s.at(0, 0.02, 2.5); sprayDecal('STROM', t, s.rot, { w: 1.3, color: '#d8b04a', font: 'bold 90px Impact, sans-serif' }); }
  // Schott hinter dem Generator
  bunker.gate = bunkerGate(room.generator); W.gateLampB = lamp([bunker.gate.x, 3.35, bunker.gate.z + 0.5], 0xff2a18, 2.6, 7, { glow: 0.35 });
  { const c = plan.cell(9, 3); place('tunnel_hole_2', [c.x, 0, c.z + 2.95], 0); }
  // Nachrichten von denen, die vorher hier waren
  wallTxt(room.lager, 'FOLGT DER GELBEN LINIE', '#a31010', 2.8); wallTxt(room.generator, 'STROM MACHT LÄRM', '#a31010', 2.4); wallTxt(room.funk, 'KARTE LIEGT HIER', '#c9b48a', 2); wallTxt(room.tresor, 'ES DAUERT 60 SEKUNDEN', '#a31010', 2.8);
  { const r = room.lager; F.barrels(r); F.shelfBox(r); F.boxes(r); F.shelfBox(r); F.boxes(r); F.table(r, ['canned_food_3', 'military_radio_1']); F.drum(r); F.barrels(r); F.island(r, 3); wallTxt(r, 'LAGER 2');
    // Einstiegsschacht im Boden mit Leiter
    const mx = r.cx + bR(-1, 1), mz = r.cz + bR(-0.5, 0.5), hole = new THREE.Mesh(new THREE.CircleGeometry(0.62, 16), new THREE.MeshBasicMaterial({ color: 0x020201 })); hole.rotation.x = -Math.PI / 2; hole.position.set(mx, 0.012, mz); scene.add(hole);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 16), texMat('metal_floor_2', 2.5, 2.5, 0x8a7a5c)); rim.rotation.x = -Math.PI / 2; rim.position.set(mx, 0.018, mz); scene.add(rim);
    for (const s of [-0.2, 0.2]) slab(mx + s, 0.12, mz - 0.45, 0.05, 0.24, 0.05, 'metal_rusty_tsk_1', { collide: false }); slab(mx, 0.17, mz - 0.45, 0.4, 0.04, 0.04, 'metal_rusty_tsk_1', { collide: false });
    for (let x = r.x1 + 1; x < r.x2; x += 1) deco('ub_pipe_rusted', [x - 0.5, r.H - 0.62, r.z1 + 1.1], 0);
    cageLamp(r.cx - 2.5, r.H, r.cz + 2); cageLamp(r.cx + 3, r.H, r.cz - 2.5, 'strom'); }
  { const r = room.generator; F.gen(r); F.gen(r); F.mach(r); F.mach(r); F.rust(r); F.table(r, ['power_supply_1', 'toolbox_mx_1']); F.crates(r); F.fpipe(r); F.fpipe(r); F.island(r, 2); wallTxt(r, 'GENERATOR');
    for (let x = r.x1 + 1; x < r.x2; x += 1) deco('ub_duct', [x - 0.5, r.H - 0.62, r.cz], 0, { s: [1, 0.6, 0.6] });
    cageLamp(r.cx - 3, r.H, r.cz - 2.5); cageLamp(r.cx + 3, r.H, r.cz + 2.5, 'strom'); }
  for (const id of ['vorrat', 'vorrat2']) { const r = room[id]; F.shelfFood(r); F.shelfFood(r); F.locker(r); F.table(r, ['canned_food_mp_1', 'plastic_bottle_mx_1', 'first_aid_kit_hr_1']); F.files(r); F.drum(r); F.boxes(r); F.fpipe(r);
    { const q = r.free(0.25); if (q) { place('chair_mp_4', [q[0], 0, q[1]], bR(0, 360)); deco('jerrycan_mx_1', [q[0], 0.47, q[1]], 30); } }
    for (let k = 0; k < 5; k++) deco(bP(['canned_food_mp_1', 'canned_food_mp_3']), [r.cx + bR(-1.6, 1.6), 0.06, r.cz + bR(-3, 3)], bR(0, 360), { rx: 90 });
    cageLamp(r.cx, r.H, r.cz + 1.5, 'an', { color: 0xff9450, inten: 6.5 }); cageLamp(r.cx, r.H, r.cz - 3.5, 'strom'); { const q = r.free(0.1); if (q) r.spots.push({ p: [q[0], 0.02, q[1]] }); } }
  { const r = room.schlaf; for (let k = 0; k < 5; k++) F.bunk(r); F.locker(r); F.locker(r); F.table(r, ['canned_food_3', 'glass_bottle_1']); wallTxt(r, 'WIR HÖREN ES ATMEN', '#a31010', 2.6);
    { const q = r.free(0.25); if (q) { place('stool_mx_1', [q[0], 0, q[1]], 20); r.spots.push({ p: [q[0], 0.34, q[1]], top: true }); } } deco('bucket_mx_2', [r.cx - 1, 0, r.cz + 0.7], 0); deco('old_mattress_mx_1', [r.cx - 0.6, 0.02, r.cz - 1.4], 35);
    cageLamp(r.cx + 2.5, r.H, r.cz + 2, 'an', { flick: 0.5 }); cageLamp(r.cx - 2.5, r.H, r.cz - 2, 'strom'); }
  { const r = room.werkstatt; F.table(r, ['toolbox_mx_1', 'paint_can_mx_1']); F.table(r, ['power_supply_1', 'canned_food_mp_5_rusty'], false); F.rust(r); F.rust(r); F.shelfBox(r); F.crates(r); F.boxes(r); F.fpipe(r); F.drum(r); F.island(r, 3); wallTxt(r, 'WERKSTATT');
    cageLamp(r.cx - 2, r.H, r.cz + 2.5); cageLamp(r.cx + 2.5, r.H, r.cz - 2, 'strom'); }
  { const r = room.funk; F.table(r, ['military_radio_1', 'scanner_1']); F.table(r, ['computer_1'], true); F.files(r); F.files(r); F.locker(r); F.shelfFood(r); F.fpipe(r);
    cageLamp(r.cx - 2, r.H, r.cz, 'an', { flick: 0.3 }); cageLamp(r.cx + 3.5, r.H, r.cz, 'strom'); lamp([r.cx + 1, 1.3, r.cz - 1.5], 0x6fd0a0, 0.8, 3.5, { glow: 0.15, flick: 0.4 }); }
  { // Arrest: Zellen aus Maschendraht an der Seite ohne Tür-Gedränge
    const r = room.arrest, nS = r.doors.filter(o => o.d === 1).length, nN = r.doors.filter(o => o.d === 3).length; let built = 0; for (const south of [nS <= nN, nS > nN]) { if (built) break; const zw = south ? r.walls[1].face : r.walls[3].face, s = south ? 1 : -1, zf = zw + s * 4.1, FH = r.H - 0.05;
    const xs = [r.x1 + 0.15, r.x1 + 6.0, r.x1 + 11.7, r.x2 - 0.15];
    const blocked = k => r.doors.some(o => { const [dx, dz] = bC(o.i, o.j); return o.d === (south ? 1 : 3) ? dx > xs[k] - 1.8 && dx < xs[k + 1] + 1.8 : (o.d === 0 && k === 2 || o.d === 2 && k === 0) && Math.abs(dz - zf) < 6 && s * (dz - zf) < 1.9; });
    for (let k = 0; k < 3; k++) {
      if (blocked(k) || !r.block(xs[k], zf, xs[k + 1], zw, [xs[k] + 0.98, zf + s * 0.7])) continue;
      built++; const a = xs[k], b = xs[k + 1], gx = a + 0.35;                                               // Türöffnung links
      meshFence(a, zf, gx, zf, FH); meshFence(gx, zf, gx + 1.25, zf, FH - 2.15, 2.15, false); meshFence(gx + 1.25, zf, (gx + 1.25 + b) / 2, zf, FH); meshFence((gx + 1.25 + b) / 2, zf, b, zf, FH);
      meshFence(gx, zf, gx + 0.35, zf + s * 1.15, 2.1, 0, false);                                  // offene Gittertür
      if (k > 0) meshFence(a, zf, a, zw, FH); if (k < 2) meshFence(b, zf, b, zw, FH);
      const m = (a + b) / 2; place('bed_2', [b - 1.7, 0, zw + s * 0.8], south ? 0 : 180); place('table_large_3', [m - 0.4, 0, zw + s * 2.4], bR(-15, 15)); place('chair_mp_4', [m - 1.3, 0, zw + s * 2.0], bR(0, 360)); deco('bucket_mx_2', [m + 0.8, 0, zf - s * 0.9], 0);
      deco('old_mattress_mx_1', [m + 1.2, 0.02, zw + s * 2.6], bR(0, 90)); cageLamp(m, r.H, zw + s * 2, k === 1 ? 'strom' : 'an', { color: 0xff8a3c, inten: 6.5 });
      r.spots.push({ p: [m - 0.4, 0.985, zw + s * 2.4], top: true, w: 2 });
    }
    if (built) { r.walls[south ? 1 : 3].busy.push([-9999, 9999]); for (const d of [0, 2]) r.walls[d].busy.push(south ? [zw - 1, zf + 0.5] : [zf - 0.5, zw + 1]); } }
    bunker.cellsBuilt = built;
    F.rust(r); F.files(r); F.fpipe(r); F.fpipe(r); F.table(r, ['canned_food_mp_2', 'glass_bottle_1']); wallTxt(r, 'ARREST');
    { const q = r.free(0.25); if (q) { place('stool_mx_1', [q[0], 0, q[1]], 15); r.spots.push({ p: [q[0], 0.34, q[1]], top: true }); } }
    cageLamp(r.cx + 3, r.H, r.cz, 'an'); cageLamp(r.cx - 4, r.H, r.cz, 'strom'); }

  // ---------- Tresorhalle mit Tresortür in der Südwand
  { const r = room.tresor, S = r.z1; for (const x of [-4.2, 4.2]) for (const z of [r.cz + 2.2, r.cz - 2.6]) r.put(B + x, z, 0.4);
    for (const x of [-4.2, 4.2]) for (const z of [r.cz + 2.2, r.cz - 2.6]) place('pillar_11', [B + x, 0, z], 0, { s: [1, r.H / 3, 1] });
    for (const z of [r.cz + 2.2, r.cz - 2.6]) for (let x = -6; x <= 6; x += 4) deco(x % 8 ? 'beam_7' : 'beam_6', [B + x, r.H, z], 0);
    for (const x of [-2.2, 2.2]) cageLamp(B + x, r.H - 0.42, r.cz + 2.2, x < 0 ? 'an' : 'strom', { dist: 11 }); cageLamp(B + 5.5, r.H - 0.42, r.cz - 2.6, 'an', { dist: 10 }); cageLamp(B - 1, r.H - 0.42, r.cz - 2.6, 'strom', { dist: 11 });
    bunker.vault = bunkerGate(r); bunker.vaultPos = new THREE.Vector3(B, 0, S + 1.5);
    W.cardReader = deco('keypad_1', [B + 2.6, 1.4, S + 0.17], 0, { s: 1.3 }); W.cardLamp = lamp([B + 2.6, 1.75, S + 0.35], 0xff2a18, 1.2, 2, { glow: 0.25 });
    sprayDecal('ZUTRITT VERBOTEN', [B, 3.35, S + 0.17], 0, { w: 2.6, color: '#d8b04a', font: 'bold 80px Impact, sans-serif' });
    F.crates(r); F.crates(r); F.crates(r); F.mach(r); F.boxes(r); F.shelfBox(r); if (r.put(B + 2.2, r.cz + 0.3, 0.6)) { place('metal_crate_3', [B + 2.2, 0, r.cz + 0.3], 12); r.spots.push({ p: [B + 2.2, 1.13, r.cz + 0.3], top: true }); }
    { const s = r.take(1.3, 0.2); if (s) deco('vent_4', s.at(0, 0.02, 3), s.rot); } }
  // ---------- Gang hinter dem Tresor → Aufzugsraum
  { const [, gz] = bC(5, 10); place('tunnel_hole_2', [B, 0, gz + 2.95], 0); place('tunnel_straight', [B, 0, gz], 0); cageLamp(B, 2.66, gz, 'strom');
    const r = bunkerRoom({ id: 'aufzug', i: 4, j: 11, w: 3, h: 1, H: 3.4, doors: [{ i: 5, j: 11, d: 3 }, { i: 5, j: 11, d: 1, lift: true }].slice(0, 1) }); room.aufzug = r;
    // Südwand für den Aufzug öffnen: Wand ersetzen
    const back = statics.filter(o => o.isMesh && Math.abs(o.position.z - r.z1) < 0.01 && Math.abs(o.position.x - r.cx) < 0.01 && o.geometry.parameters?.width > 10);
    for (const o of back) { scene.remove(o); statics.splice(statics.indexOf(o), 1); }
    for (const s of [-1, 1]) bWall(B + s * (2 + (r.x2 - B - 2) / 2), r.z1, r.x2 - B - 2, true, 0, r.H, r.H, BLOOK.band); bWall(B, r.z1, 4, true, 3, r.H, r.H, BLOOK.band);
    r.walls[1].busy.push([B - 2.3, B + 2.3]); r.need.push([B, r.z1 + 1]);
    { const o2 = new Set(scene.children); W.liftB = makeLift([B, 0, r.z1], 0); for (const o of scene.children) if (!o2.has(o)) o.userData.dyn = true; } slab(B, 1.5, r.z1 - 3.2, 3, 3, 0.2, 'metal_floor_2', { tint: 0x333333 }); slab(B, -0.12, r.z1 - 1.8, 4.2, 0.2, 3.4, 'metal_floor_2', { tint: 0x333333, cast: false });
    F.crates(r); F.rust(r); F.files(r); F.table(r, ['computer_1']); cageLamp(B - 3, r.H, r.cz, 'an', { flick: 0.4 }); cageLamp(B + 4, r.H, r.cz, 'strom');
    wallTxt(r, 'SIE WAREN NIE KRANK', '#a31010', 2.8); }
  boundary(B - 40, 3.0, B + 40, 4);
  // ---------- Fundorte: Karte im Funkraum, Gewehr in der Werkstatt, Vorräte vor den beiden Durchhalte-Stellen
  const best = id => { const r = room[id], t = r.spots.filter(s => s.top && !s.used); let s = bP(t.length ? t : r.spots.filter(s => !s.used)); if (!s) { const q = r.free(0.15, 90) || [r.cx, r.cz]; s = { p: [q[0], 0.03, q[1]] }; } s.used = true; return s.p; };
  bunker.cardPos = best('funk'); bunker.gunPos = best('werkstatt'); bunker.gunAmmo = best('werkstatt');
  bunker.loot = [...['lager', 'generator', 'generator', 'arrest', 'vorrat2', 'tresor', 'tresor'].map(k => ['ammo', best(k)]), ...['vorrat', 'schlaf', 'generator', 'vorrat2', 'tresor'].map(k => ['band', best(k)]), ...['lager', 'funk'].map(k => ['bat', best(k)]), ...bunker.nooks.map((p, k) => [k % 2 ? 'band' : 'ammo', p])];
  // durchgehender fester Boden unter allen Tunneln und Räumen
  slab(B, -0.16, -33, 72, 0.3, 84, 'concrete_tx_2', { tint: 0x4a4236, cast: false });
  bakeSince(old, [W.cardReader, bunker.vault.door, bunker.gate.door]);
  // feste Punkte für Monster: Mitte jedes Feldes, weit genug vom Eingang
  bunker.far = plan.cells.filter(c => Math.hypot(c.i - 5, c.j) > 3.2);
}

// Schiebetür in der Südwand eines Raums (Schott, Tresor)
function bunkerGate(r) {
  const [x] = bC(r.gate.i, r.gate.j), z = r.z1, G = { x, z, open: 0, target: 0 };
  place('blast_door_1_frame', [x + 1.5, 0, z + 0.2], 0, { collide: false, s: [1, 1.2, 1] }).traverse(o => { if (o.name === 'blast_door_1') G.door = o; });
  if (G.door) { G.doorX = G.door.position.x; G.door.traverse(m => m.userData.noCollide = true); }
  G.box = new THREE.Box3(new THREE.Vector3(x - 1.7, -1, z - 0.4), new THREE.Vector3(x + 1.7, 3.2, z + 0.4)); G.box.dyn = true; walls.push(G.box); return G;
}
function updateBunkerGates(dt) {
  for (const G of [bunker.gate, bunker.vault]) if (G && G.door) { G.open += (G.target - G.open) * Math.min(1, dt * 0.9); G.door.position.x = G.doorX + G.open * 2.3; const off = G.open > 0.6; if (off !== !!G.box.off) { G.box.off = off; bunkerNav(G, off); } }
}
// geschlossene Schotts sperren auch die Wege der Gegner, sonst entstehen Horden dahinter
function bunkerNav(G, open) {
  const N = NAV.bunker; if (!N) return; if (!G.nav) { G.nav = []; for (let x = G.box.min.x; x <= G.box.max.x; x += N.cs / 2) for (let z = G.box.min.z; z <= G.box.max.z; z += N.cs / 2) { const k = navIdx(N, x, z); if (k >= 0 && N.g[k] && !G.nav.includes(k)) G.nav.push(k); } }
  for (const k of G.nav) N.g[k] = open ? 1 : 0;
}
// gelbe Leitlinie mit Pfeilen
function bunkerLine() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#e0ac2c'; g.fillRect(25, 0, 14, 256); g.beginPath(); g.moveTo(32, 90); g.lineTo(62, 134); g.lineTo(62, 158); g.lineTo(32, 114); g.lineTo(2, 158); g.lineTo(2, 134); g.fill();
  g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 420; k++) { g.globalAlpha = bR(0.2, 0.8); g.fillRect(bR(0, 64), bR(0, 256), bR(1, 5), bR(1, 5)); }
  const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.1, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 });
  const P = []; for (let k = 0; k < BWAY.length; k++) { const a = BWAY[k - 1], b = BWAY[k], n = BWAY[k + 1]; if (!a || !n || (n[0] - b[0]) !== (b[0] - a[0]) || (n[1] - b[1]) !== (b[1] - a[1])) P.push(bC(...b)); }
  for (let k = 1; k < P.length; k++) {
    const [ax, az] = P[k - 1], [bx, bz] = P[k], L = Math.hypot(bx - ax, bz - az), q = new THREE.PlaneGeometry(0.6, L), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * L / 2.4);
    q.rotateX(-Math.PI / 2); const o = new THREE.Mesh(q, m); o.position.set((ax + bx) / 2, 0.025, (az + bz) / 2); o.rotation.y = Math.atan2(-(bx - ax), -(bz - az)); o.receiveShadow = true; o.userData.noCollide = true; scene.add(o);
  }
}
// ---------- Ablauf im Bunker: nächster Schritt, Speicherpunkte, zweimal Durchhalten (Schott und Tresor)
const bunkerRun = { hold: 0, cp: 0, wave: 0, stage: 0, sn: 0 };
const BCP = [['0,3', 1, 1, (i, j) => i <= 0 && j === 3 || i === 0 && j === 4], ['4,4', 2, 0, (i, j) => j === 4 && i >= 4 && i <= 6], ['7,2', 3, 0, (i, j) => j === 2 && (i === 7 || i === 8)], ['9,3', 4, 1, (i, j) => i === 9 && (j === 3 || j === 4)], ['8,7', 5, 1, (i, j) => j === 7 && i >= 7 && i <= 8], ['7,8', 6, 2, (i, j) => i === 7 && j === 8]];
const BWAVES = [null, [[43, 8], [28, 8], [11, 6]], [[58, 10], [41, 9], [24, 10], [9, 7]]];
function updateBunkerRun(dt) {
  if (mapIdx !== 2 || !live()) return; const all = [player.pos, ...mates().map(m => m.pos)].filter(p => p.x > 200 && p.x < 500), host = !MP.on || MP.host;
  const cellOf = p => [Math.round((p.x - BX) / BG) + 5, Math.round(-p.z / BG)], inR = id => { const r = bunker.rooms[id]; return all.some(p => p.x > r.x1 && p.x < r.x2 && p.z > r.z1 && p.z < r.z2); };
  if (inR('lager')) complete('lager', 'Lager 2. Nehmt alles mit, was ihr tragen könnt.');
  if (inR('werkstatt')) { complete('lager'); complete('werk', 'Die Werkstatt. Hier hat jemand eine Waffe liegen lassen.'); }
  if (inR('tresor')) complete('hall');
  const [ci, cj] = cellOf(player.pos); for (const [c, n, d, f] of BCP) if (bunkerRun.cp < n && f(ci, cj)) { bunkerRun.cp = n; const [i, j] = c.split(',').map(Number), [x, z] = bC(i, j); checkpoint = { pos: new THREE.Vector3(x, 0, z), yaw: [-Math.PI / 2, 0, Math.PI / 2][d], idx: 2 }; }
  if (bunkerRun.hold <= 0) return;
  bunkerRun.hold -= dt; const w = BWAVES[bunkerRun.stage], k = bunkerRun.wave;
  if (host && k < w.length && bunkerRun.hold < w[k][0]) {
    bunkerRun.wave++; callHorde(w[k][1], ['Der Lärm hat sie geweckt!', 'Da kommen noch mehr!', 'Nicht nachlassen!', 'Gleich ist offen!'][k]);
    if (bunkerRun.stage === 1 && k === 1 || bunkerRun.stage === 2 && k === 2) { const s = hordeSpot(14, 32); if (s) { const m = new Monster(bunkerRun.stage === 1 ? 'contort' : 'dragger', s.pos, { mode: 'lurk' }); m.last.copy(player.pos); m.alert(); if (bunkerRun.stage === 2) message('Da kommt etwas Großes durch die Tunnel …'); } }
  }
  const G = bunkerRun.stage === 1 ? bunker.gate : bunker.vault; bunkerRun.sn -= dt; if (bunkerRun.sn <= 0) { bunkerRun.sn = 5; playAt(new THREE.Vector3(G.x, 3, G.z), 'daemon_roar_1', 1.1, 18, 1.9); }
  W.gateLampB.flick = bunkerRun.stage === 1 ? 0.8 : W.gateLampB.flick;
  if (bunkerRun.hold <= 0) { bunkerRun.hold = 0; const key = bunkerRun.stage === 1 ? 'S' : 'V'; if (mpOnce(key)) key === 'S' ? W.openSchott() : W.openVault(); }
}
