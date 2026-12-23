// ================================================================ BUNKER: verlassene Anlage tief im Berg. Drei Ebenen, rund siebzig Räume, nach unten immer kaputter
const bR = (a = 0, b = 1) => a + (b - a) * zufall();
const bP = a => a[Math.floor(zufall() * a.length)];
const bShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let crackTex = null;
function crackMat(k) {
  if (!crackTex) crackTex = [0, 1, 2].map(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = 'rgba(18,10,6,0.95)'; x.lineCap = 'square';
    const go = (px, py, a, n, w) => { for (let s = 0; s < n; s++) { a += bR(-0.75, 0.75); const L = bR(4, 11), qx = px + Math.cos(a) * L, qy = py + Math.sin(a) * L; x.lineWidth = Math.max(0.8, w * (1 - s / n)); x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); px = qx; py = qy; if (zufall() < 0.2 && w > 1) go(px, py, a + bP([-1, 1]) * bR(0.6, 1.2), n * 0.5, w * 0.6); } };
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
  grp.position.set((ax + bx) / 2, y0 + baseY, (az + bz) / 2); grp.rotation.y = -Math.atan2(bz - az, bx - ax); scene.add(grp); grp.updateMatrixWorld(true);
  if (solid && baseY) wallBox(Math.min(ax, bx) - 0.05, Math.min(az, bz) - 0.05, Math.max(ax, bx) + 0.05, Math.max(az, bz) + 0.05, y0 + baseY - 0.05, y0 + baseY + h); else if (solid) boundary(Math.min(ax, bx) - 0.05, Math.min(az, bz) - 0.05, Math.max(ax, bx) + 0.05, Math.max(az, bz) + 0.05, 3);
  return grp;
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
  island(r, n = 1) { while (n--) { const q = r.free(1.0, 60); if (!q) return; const a = bR(0, 90); place('wood_pallet_1', [q[0], 0, q[1]], a); const k = zufall(); if (k < 0.4) for (const [x, z] of [[-0.35, -0.35], [0.36, -0.33], [-0.33, 0.36], [0.35, 0.35]]) place('water_barrel_1', [q[0] + x, 0.2, q[1] + z], bR(0, 360)); else if (k < 0.75) { place('cardboard_box_2', [q[0] - 0.3, 0.2, q[1]], a); place('cardboard_box_1', [q[0] + 0.4, 0.2, q[1] + 0.1], a + 8); place('cardboard_box_1', [q[0] - 0.25, 0.93, q[1]], a - 9); } else { place('metal_crate_3', [q[0], 0.2, q[1]], a); } } },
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
  barrels(r) { const s = r.take(3.1, 1.6); if (!s) return; for (const a of [-0.76, 0.76]) { place('wood_pallet_1', s.at(a, 0.75), s.rot + bR(-4, 4)); for (const [x, z] of [[-0.35, 0.42], [0.36, 0.45], [-0.34, 1.12], [0.35, 1.1]]) if (zufall() < 0.88) place('water_barrel_1', s.at(a + x, z, 0.2), bR(0, 360)); } },
  rust(r) { const s = r.take(1.5, 1.4); if (!s) return; place('wood_pallet_1', s.at(0, 0.75), s.rot); place('metal_barrel_hr_2', s.at(-0.3, 0.5, 0.2), bR(0, 360)); if (zufall() < 0.6) place('metal_barrel_hr_1', s.at(0.4, 0.55, 0.2), bR(0, 360)); },
  crates(r) { const s = r.take(1.3, 1.2); if (!s) return; place('metal_crate_3', s.at(0, 0.62), s.rot + bR(-6, 6)); r.spots.push({ p: s.at(0, 0.62, 1.13), top: true }); },
  drum(r) { const s = r.take(1.1, 0.8); if (!s) return; place('water_barrel_1', s.at(0, 0.45), 0); place('wooden_crate_3', s.at(0, 0.45, 1.13), s.rot + 10); },
  gen(r) { const s = r.take(3.5, 1.3); if (s) place('generator_1', s.at(0, 0.7), s.rot); },
  mach(r) { const s = r.take(1.2, 0.8); if (s) place(bP(['machinery_1', 'machinery_2', 'machinery_3']), s.at(0, 0.45), s.rot); },
  fpipe(r) { const s = r.take(0.4, 0.3); if (s) for (let y = 0; y < r.H; y += 3) place('pipe_1', s.at(0, 0.2, y), 0, { s: [1.5, Math.min(1, (r.H - y) / 3), 1.5] }); },
};
// ---------- Grundriss: 36 × 30 Felder zu 2 m, drei Ebenen (2 = Eingang, 1 = Wohnsektor, 0 = Technik und Tiefe)
const BUY = -7, BUX = 264, BUZ = -60, BUW = 36, BUH = 30;
const BPLANS = () => [
  plan(BUW, BUH, ['V', 2, 23, 5, 28], ['G', 6, 25, 15, 29], ['t', 4, 14, 4, 22], ['t', 4, 14, 17, 14], ['t', 12, 13, 18, 14], ['1', 5, 18, 10, 22], ['2', 11, 18, 17, 24], ['3', 5, 15, 10, 17], ['4', 11, 15, 17, 17], ['5', 16, 25, 21, 29], ['7', 18, 18, 22, 24], ['8', 22, 25, 26, 29], ['9', 18, 15, 23, 17],
    ['6', 14, 9, 17, 12], ['q', 16, 2, 17, 8], ['q', 18, 5, 28, 6], ['q', 27, 7, 28, 14], ['q', 6, 4, 15, 5], ['A', 18, 7, 23, 12], ['B', 18, 1, 23, 4], ['C', 24, 1, 30, 4], ['D', 24, 7, 26, 12], ['E', 29, 5, 34, 9], ['F', 6, 0, 14, 3], ['I', 5, 6, 10, 10], ['S', 11, 6, 15, 8], ['O', 1, 2, 5, 7], ['W', 1, 9, 4, 13], ['J', 24, 15, 30, 20], ['P', 24, 21, 29, 24], ['L', 31, 14, 35, 21], ['M', 31, 10, 35, 13]),
  plan(BUW, BUH, ['W', 2, 0, 15, 9], ['K', 16, 3, 27, 4], ['K', 26, 5, 27, 14], ['K', 14, 13, 27, 14], ['K', 14, 15, 15, 22], ['K', 6, 23, 15, 25], ['~', 6, 26, 15, 29], ['B', 18, 5, 25, 12], ['A', 12, 10, 17, 12], ['C', 7, 10, 11, 13], ['D', 18, 0, 24, 2], ['E', 28, 0, 34, 5], ['F', 30, 6, 34, 9], ['H', 28, 6, 29, 9], ['T', 28, 11, 35, 12], ['I', 16, 15, 20, 19], ['J', 21, 15, 25, 19], ['L', 26, 15, 30, 18], ['M', 26, 19, 30, 21], ['N', 21, 20, 25, 23], ['O', 16, 20, 20, 22],
    ['Q', 9, 15, 13, 18], ['R', 9, 19, 13, 22], ['S', 3, 15, 8, 18], ['U', 3, 19, 8, 22], ['V', 2, 23, 5, 26], ['^', 2, 24, 2, 26], ['X', 16, 24, 22, 28], ['Y', 23, 24, 26, 27], ['Z', 27, 22, 31, 26], ['~', 31, 14, 35, 21]),
  plan(BUW, BUH, ['~', 2, 0, 15, 9], ['G', 2, 8, 15, 9], ['G', 2, 6, 3, 7], ['^', 4, 7, 6, 7], ['a', 16, 27, 19, 29], ['b', 15, 23, 20, 26], ['c', 11, 23, 14, 26], ['d', 21, 25, 25, 28], ['e', 21, 21, 25, 24], ['k', 9, 21, 17, 22], ['k', 9, 14, 10, 20], ['k', 3, 12, 10, 13], ['k', 3, 10, 4, 11], ['f', 11, 15, 18, 20], ['g', 19, 17, 22, 20], ['m', 23, 13, 23, 20], ['m', 23, 12, 30, 12], ['m', 22, 8, 23, 12], ['m', 16, 8, 21, 9], ['h', 24, 17, 29, 20], ['i', 24, 13, 27, 16], ['j', 28, 13, 32, 16], ['l', 26, 21, 31, 25], ['n', 11, 10, 17, 14],
    ['o', 3, 14, 8, 18], ['p', 3, 19, 8, 23], ['u', 24, 6, 30, 11], ['v', 17, 2, 23, 7], ['w', 24, 1, 28, 5], ['y', 29, 1, 33, 4], ['T', 31, 11, 35, 12], ['^', 32, 12, 34, 12]),
];
// Öffnungen [Ebene, Kante, Feld, Reihe, Art]: d Tür · D breite Tür · B Mauerdurchbruch · O offen · W Durchreiche · G Panzertor · x verrammelt
const BOPEN = [
  [2, 'h', 17, 27, 'D'], [2, 'h', 16, 23, 'D'], [2, 'v', 15, 24, 'd'], [2, 'h', 12, 23, 'd'], [2, 'v', 21, 25, 'd'], [2, 'v', 21, 23, 'd'], [2, 'h', 23, 25, 'd'], [2, 'v', 26, 24, 'x'], [2, 'h', 23, 21, 'd'], [2, 'v', 11, 18, 'd'], [2, 'h', 14, 21, 'd'], [2, 'v', 9, 21, 'd'], [2, 'v', 9, 16, 'd'], [2, 'h', 5, 19, 'd'], [2, 'v', 11, 12, 'd'], [2, 'h', 14, 15, 'd'], [2, 'h', 16, 10, 'd'],
  [2, 'h', 3, 10, 'O'], [2, 'h', 4, 10, 'O'], [2, 'v', 16, 8, 'D'], [2, 'h', 19, 8, 'd'], [2, 'v', 24, 10, 'd'], [2, 'v', 24, 4, 'd'], [2, 'h', 26, 6, 'd'], [2, 'v', 29, 3, 'B'], [2, 'v', 19, 18, 'd'], [2, 'v', 23, 18, 'd'], [2, 'v', 24, 19, 'd'], [2, 'v', 24, 14, 'd'], [2, 'v', 28, 15, 'd'], [2, 'h', 29, 13, 'd'], [2, 'v', 31, 12, 'O'], [2, 'v', 31, 11, 'd'], [2, 'h', 28, 21, 'B'],
  [1, 'v', 16, 3, 'D'], [1, 'h', 9, 10, 'd'], [1, 'h', 14, 10, 'd'], [1, 'v', 18, 11, 'd'], [1, 'v', 18, 10, 'W'], [1, 'v', 12, 11, 'd'], [1, 'h', 21, 5, 'D'], [1, 'v', 26, 8, 'D'], [1, 'h', 22, 13, 'd'], [1, 'h', 21, 3, 'd'], [1, 'v', 28, 3, 'D'], [1, 'v', 28, 7, 'd'], [1, 'v', 30, 8, 'd'], [1, 'h', 32, 6, 'd'], [1, 'v', 28, 11, 'D'], [1, 'h', 18, 15, 'd'], [1, 'h', 23, 15, 'd'], [1, 'v', 21, 17, 'B'], [1, 'v', 26, 17, 'd'], [1, 'h', 26, 15, 'd'], [1, 'h', 28, 19, 'd'], [1, 'v', 26, 20, 'd'], [1, 'h', 23, 20, 'd'], [1, 'v', 21, 21, 'd'], [1, 'h', 18, 20, 'd'],
  [1, 'v', 16, 17, 'd'], [1, 'v', 16, 21, 'd'], [1, 'v', 14, 16, 'd'], [1, 'v', 14, 21, 'd'], [1, 'v', 9, 17, 'd'], [1, 'h', 5, 19, 'd'], [1, 'v', 9, 20, 'd'], [1, 'h', 11, 19, 'd'], [1, 'h', 4, 23, 'd'], [1, 'v', 6, 23, 'D'], [1, 'v', 16, 24, 'd'], [1, 'h', 21, 24, 'd'], [1, 'v', 23, 26, 'd'], [1, 'v', 27, 25, 'd'], [1, 'h', 28, 22, 'd'], [1, 'v', 16, 27, 'W'],
  [0, 'v', 6, 27, 'D'], [0, 'h', 4, 23, 'd'], [0, 'v', 16, 27, 'D'], [0, 'h', 13, 25, 'd'], [0, 'h', 20, 25, 'd'], [0, 'v', 22, 27, 'd'], [0, 'v', 5, 20, 'd'], [0, 'v', 11, 20, 'd'], [0, 'v', 18, 21, 'd'], [0, 'v', 5, 16, 'd'], [0, 'h', 8, 15, 'd'], [0, 'v', 11, 16, 'd'], [0, 'h', 8, 18, 'd'], [0, 'h', 14, 15, 'd'], [0, 'v', 18, 16, 'd'], [0, 'h', 15, 18, 'd'], [0, 'h', 20, 18, 'd'], [0, 'h', 15, 13, 'G'], [0, 'v', 24, 16, 'x'], [0, 'h', 25, 25, 'x'], [0, 'h', 4, 14, 'x'],
  [0, 'h', 16, 9, 'D'], [0, 'h', 14, 9, 'd'], [0, 'v', 18, 11, 'd'], [0, 'h', 20, 7, 'd'], [0, 'v', 24, 9, 'd'], [0, 'v', 27, 10, 'd'], [0, 'h', 20, 5, 'd'], [0, 'h', 27, 5, 'd'], [0, 'v', 24, 2, 'B'], [0, 'v', 29, 6, 'd'], [0, 'h', 10, 4, 'D'], [0, 'v', 6, 4, 'D'], [0, 'h', 13, 6, 'd'], [0, 'h', 8, 6, 'd'], [0, 'v', 5, 10, 'd'], [0, 'v', 11, 7, 'd'], [0, 'h', 27, 15, 'D'], [0, 'h', 26, 21, 'd'], [0, 'v', 31, 17, 'G'], [0, 'h', 34, 14, 'd'], [0, 'h', 33, 10, 'x'], [0, 'h', 32, 22, 'O'], [0, 'h', 33, 22, 'O'],
];
const BSTAIRS = [{ f: 1, c: 4, r: 7, d: 'w', tex: 'metal_floor_2', tint: 0x9a9080, open: true }, { f: 1, c: 32, r: 12, d: 'w', tint: 0x9a9284 }, { f: 0, c: 2, r: 24, d: 'n', tint: 0x8a8070 }];
const bkey = (f, ch) => f + ch;
// ---------- Einrichtung, die es nur hier unten gibt. h = Raum, alle Höhen relativ zu seinem Boden
const mitte = (h, w, d, n = 40) => { for (let k = 0; k < n; k++) { const x = bR(h.x1 + w / 2 + 0.9, h.x2 - w / 2 - 0.9), z = bR(h.z1 + d / 2 + 0.9, h.z2 - d / 2 - 0.9); if (x > h.x1 + w / 2 && z > h.z1 + d / 2 && h.block(x - w / 2, z - d / 2, x + w / 2, z + d / 2)) return [x, z]; } return null; };
const auf = (h, p, tags = ['loot']) => h.spots.push({ p, top: true, tags });
const BU = {
  koje(h) { const s = h.take(2.85, 1.45); if (!s) return; place(bP(['bed_2', 'bed_2_1']), s.at(0, 0.75), s.rot); auf(h, s.at(bR(-0.6, 0.6), 0.75, 0.62)); },
  bett1(h) { const s = h.take(2.85, 1.45); if (!s) return; place('bed_1', s.at(0, 0.75), s.rot); auf(h, s.at(0.3, 0.75, 0.62)); },
  umgekippt(h) { const q = mitte(h, 1.9, 1.5); if (!q) return; const a = bR(0, 360); place('table_large_3', [q[0], 0.5, q[1]], a, { rx: 90 }); deco('chair_mp_4', [q[0] + 0.8, 0.22, q[1] + 0.5], bR(0, 360), { rz: 90 }); papier(q[0], q[1]); },
  stuhl(h) { const q = h.free(0.3); if (q) deco(bP(['chair_mp_4', 'chair_mp_3', 'chair_wooden_1']), [q[0], 0.24, q[1]], bR(0, 360), { rx: 90 }); },
  terminal(h) { const s = h.take(1.85, 1.55); if (!s) return; place('table_large_3', s.at(0, 0.52), s.rot); deco('computer_1', s.at(-0.3, 0.35, 0.97), s.rot + bR(-12, 12)); if (bR() < 0.6) deco('of_computer_tower', s.at(0.65, 0.4, 0), s.rot); place('chair_mp_4', s.at(bR(-0.4, 0.2), 1.25), s.rot + 180 + bR(-60, 60), { collide: false }); deco('of_paper_stack', s.at(0.3, 0.55, 0.98), s.rot + bR(-40, 40)); auf(h, s.at(0.6, 0.6, 0.985), ['note', 'loot']); },
  funk2(h) { const s = h.take(2.0, 1.6); if (!s) return; place('table_large_2', s.at(0, 0.5), s.rot); deco('military_radio_2', s.at(-0.45, 0.4, 0.97), s.rot + bR(-8, 8)); deco(bP(['military_radio_1', 'monitoring_screen_mp_1', 'military_radio_2']), s.at(0.25, 0.4, 0.97), s.rot + bR(-12, 12)); place('chair_mp_4', s.at(bR(-0.3, 0.3), 1.25), s.rot + 180 + bR(-50, 50), { collide: false }); auf(h, s.at(0.7, 0.6, 0.98), ['note', 'loot']); },
  karte(h) { const s = h.take(1.6, 0.05); if (s) deco('map_mx_1', s.at(0, 0.03, 1.6), s.rot, { rx: 90, s: 1.1 }); },
  schild(h) { const s = h.take(0.8, 0.05); if (s) deco(bP(['sign_1', 'sign_2', 'sign_3', 'sign_4']), s.at(0, 0.03, 1.65), s.rot, { s: 1.5 }); },
  lagetisch(h) { if (!h.block(h.cx - 1.9, h.cz - 1.1, h.cx + 1.9, h.cz + 1.1)) return; for (const u of [-0.95, 0.95]) place('table_large_2', [h.cx + u, 0, h.cz], 0); deco('map_mx_1', [h.cx - 0.5, 0.985, h.cz], 8, { s: 1.15 }); deco('of_mug', [h.cx + 0.7, 0.98, h.cz + 0.2], 20); auf(h, [h.cx + 1.2, 0.985, h.cz - 0.1], ['note', 'loot']); },
  server(h) { for (let x = h.x1 + 2.4; x < h.x2 - 2; x += 1.55) for (const z of [h.cz - 1.6, h.cz + 2.2]) if (bR() < 0.85 && h.block(x - 0.75, z - 0.8, x + 0.75, z + 0.8)) { place('electrical_equipment_2', [x, 0, z - 0.02], 0, { s: [1, 0.86, 0.9] }); place('electrical_equipment_1', [x, 0, z + 0.02], 180, { s: [1.2, 0.8, 0.9] }); } },
  heiz(h) { const s = h.take(1.2, 0.35); if (s) deco('fix_radiator', s.at(0, 0.14, 0.08), s.rot); },
  dusche(h) { const s = h.take(1.25, 1.2); if (!s) return; const t = s.rot % 180 !== 0, wd = (al, o, w, d, y, hh, tex, ti) => { const p = s.at(al, o, y); slab(p[0], p[1], p[2], t ? d : w, hh, t ? w : d, tex, { tint: ti, collide: hh > 1, cast: false }); }; for (const a of [-0.6, 0.6]) wd(a, 0.6, 0.05, 1.15, 1.05, 1.7, 'concrete_wall_9', 0xb0b8b8); wd(0, 0.07, 0.035, 0.035, 1.6, 1.1, 'metal_rusty_tsk_1', 0x9a9088); wd(0, 0.2, 0.035, 0.28, 2.14, 0.035, 'metal_rusty_tsk_1', 0x9a9088); wd(0, 0.33, 0.16, 0.16, 2.1, 0.04, 'metal_rusty_tsk_1', 0xb0a8a0); deco('drain_cover_2', s.at(0, 0.6, 0.01), 0, { s: 0.7 }); if (bR() < 0.35) deco('fix_curtain_a', s.at(0, 1.18, 0), s.rot, { s: [0.5, 0.95, 1] }); },
  waschen(h) { const s = h.take(3.15, 1.0); if (s) { place('di_washbasin', s.at(0, 0.5), s.rot); h.spots.push({ p: s.at(0.8, 1.2, 0.02), tags: ['loot'] }); } },
  klo(h) { const t = h.take(1.1, 0.95); if (t) place('di_toilet', t.at(0, 0.45), t.rot); },
  bank(h) { const s = h.take(1.9, 0.75); if (s) { place('fur_beamseating_3', s.at(0, 0.38), s.rot); auf(h, s.at(0.5, 0.4, 0.46)); } },
  kbett(h) { const s = h.take(1.9, 2.45, [1, 3]) || h.take(1.9, 2.45); if (!s) return; const m = bP(['med_bed_a', 'med_bed_b']); place(m, s.at(-0.3, 1.25), s.rot); place('med_bedsidecabinet_a', s.at(0.6, 0.35), s.rot); if (bR() < 0.6) deco('med_ivpole_a', s.at(0.55, 1.1), bR(0, 360)); if (bR() < 0.5) deco('fix_curtain_a', s.at(0.92, 1.25), s.rot + 90); auf(h, s.at(0.6, 0.35, 0.9)); },
  trage(h) { const q = mitte(h, 1.2, 2.2); if (!q) return; const a = bR(-12, 12); place(bP(['med_stretcher_a', 'med_stretcher_b']), [q[0], 0, q[1]], a); if (bR() < 0.6) blood([q[0] + 0.4, baseY + 0.02, q[1] + 0.7], bR(0.8, 1.6), bR(0, 6)); },
  rollstuhl(h) { const q = h.free(0.5); if (q) bR() < 0.6 ? place('med_wheelchair', [q[0], 0.02, q[1]], bR(0, 360)) : place('med_wheelchair', [q[0], 0.4, q[1]], bR(0, 360), { rz: 88 }); },
  op(h) { if (!h.block(h.cx - 0.9, h.cz - 1.3, h.cx + 0.9, h.cz + 1.3)) return; place('med_stretcher_a', [h.cx, 0, h.cz], 0); deco('med_ivpole_a', [h.cx + 0.6, 0, h.cz - 0.7], 40); deco('med_overbedtable_a', [h.cx - 0.75, 0, h.cz + 0.3], 90); blood([h.cx + 0.2, baseY + 0.02, h.cz + 0.8], 2.2); auf(h, [h.cx - 0.75, 0.78, h.cz + 0.3]); },
  medi(h) { const s = h.take(1.75, 0.6); if (!s) return; place('shelf_mx_3', s.at(0, 0.3), s.rot); for (let a = -0.6; a < 0.7; a += 0.2) { const q = s.at(a, 0.3); shelfFill.push({ x: q[0], z: q[2], y: baseY, r: bR(0, 360), names: ['pills_bottle_1', 'first_aid_kit_hr_1', 'glass_bottle_1', 'pills_bottle_1'], p: 0.5 }); } h.spots.push({ p: s.at(0, 1.05, 0.02), tags: ['loot'] }); },
  labor(h) { const s = h.take(3.7, 1.6); if (!s) return; for (const a of [-0.92, 0.92]) place('table_large_3', s.at(a, 0.52), s.rot); deco('computer_1', s.at(-1.2, 0.35, 0.97), s.rot + 8); for (let k = 0; k < 6; k++) deco(bP(['pickles_jar_mp_1_small', 'pickles_jar_mp_1_medium', 'pills_bottle_1', 'glass_bottle_1']), s.at(-0.3 + k * 0.24, 0.35 + bR(-0.12, 0.2), 0.98), bR(0, 360)); deco('open_book_mp_1', s.at(1.35, 0.55, 0.98), s.rot + 15); place('stool_mx_1', s.at(bR(-1, 1), 1.3), 0, { collide: false }); auf(h, s.at(-0.55, 0.65, 0.985), ['note', 'loot']); },
  kisten(h) { const s = h.take(3.2, 1.55); if (!s) return; place('wooden_crate_hx_5', s.at(-0.78, 0.78), s.rot + bR(-3, 3)); if (bR() < 0.5) place('wooden_crate_9', s.at(-0.75, 0.75, 1.45), s.rot + bR(-10, 10)); place('wooden_crate_9', s.at(0.75, 0.62), s.rot + bR(-6, 6)); auf(h, s.at(0.75, 0.6, 1.12)); },
  munition(h) { const s = h.take(1.6, 0.8); if (!s) return; for (const [a, y] of [[-0.4, 0], [0.4, 0], [-0.1, 0.37]]) place('supply_crate_1_3_empty', s.at(a, 0.35, y), s.rot + bR(-5, 5)); h.spots.push({ p: s.at(0, 1.1, 0.02), tags: ['loot'] }); },
  flaschen(h) { const s = h.take(1.5, 0.55); if (s) for (const a of [-0.5, -0.1, 0.32]) place('gas_cylinder_mx_1', s.at(a, 0.28), bR(0, 360)); },
  kessel(h) { const s = h.take(2.4, 2.4); if (s) place('distillery_mx_1', s.at(0, 1.1), s.rot, { s: [0.9, 0.74, 0.9] }); },
  tankw(h) { const s = h.take(3.0, 3.1); if (s) place('tank_system_mx_1', s.at(0, 1.5), s.rot); },
  tankm(h) { const q = mitte(h, 4.7, 2.2, 60); if (q) place('storage_tank_mx_1', [q[0] + 0.2, 0, q[1]], 0, { s: [1, 0.95, 1] }); },
  presse(h) { const q = mitte(h, 2.8, 3.5, 60); if (q) place('test_machine_mx_1', [q[0] + 0.3, 0, q[1]], 0, { s: h.hoch ? 1 : [1, 0.74, 1] }); },
  genm(h) { const q = mitte(h, 3.6, 1.2, 60); if (q) place('generator_1', [q[0], 0, q[1]], 0); },
  maschm(h) { const q = mitte(h, 3.3, 1.2, 60); if (q) place('machinery_mx_1', [q[0], 0, q[1]], bP([0, 180])); },
  rohrwand(h) { const s = h.take(2.2, 0.3); if (s) for (const a of [-0.5, 0.5]) deco('pipes_hr_1', s.at(a, 0.02), s.rot, { s: [1.5, 0.9, 1.5] }); },
  ventil(h) { const s = h.take(1.2, 0.3); if (s) { deco('pipe_valve_holder_large_2', s.at(0, 0.02, 1.2), s.rot); } },
  lueft(h) { const s = h.take(1.5, 0.3); if (s) deco('vent_4', s.at(0, 0.02, 1.5), s.rot, { s: 1.25 }); },
  luefter(h) { const s = h.take(3.2, 1.5); if (!s) return; const t = s.rot % 180 !== 0, p = s.at(0, 0.7, 1.05); slab(p[0], p[1], p[2], t ? 1.35 : 3, 2.1, t ? 3 : 1.35, 'metal_wall_tx_3', { tint: 0xffffff }); for (const a of [-0.75, 0.75]) deco('vent_4', s.at(a, 1.38, 1.15), s.rot, { s: 1.15 }); const q = s.at(0, 0.7, 2.35); slab(q[0], q[1], q[2], 0.8, 0.6, 0.8, 'metal_wall_tx_3', { tint: 0xc0c0c0, collide: false }); },
  spule(h) { const s = h.take(1.5, 1.4); if (s) { place('wooden_barrel_1', s.at(-0.3, 0.6), 0); place('tire_1', s.at(0.4, 0.55, 0), 0); place('tire_1', s.at(0.42, 0.57, 0.24), 0); } },
  ofen(h) { const s = h.take(2.6, 1.6); if (!s) return; const t = s.rot % 180 !== 0, b = (a, o, w, d, y, hh, tex, ti) => { const p = s.at(a, o, y); slab(p[0], p[1], p[2], t ? d : w, hh, t ? w : d, tex, { tint: ti, cast: false }); }; b(0, 0.7, 2.4, 1.4, 1.1, 2.2, 'stone_3', 0xc08a78); b(0, 1.42, 1.0, 0.08, 1.0, 0.8, 'metal_rusty_tsk_1', 0x8a6a58); b(0, 0.6, 0.5, 0.5, 2.45, 0.6, 'metal_rusty_tsk_1', 0x7a6a5a); const l = s.at(0, 1.5, 0.45); lamp(l, 0xff5a18, 2.2, 5, { glow: 0.3, flick: 0.6 }); },
  kuehl(h) { const s = h.take(1.65, 1.0); if (s) place('di_fridge', s.at(0, 0.5), s.rot); },
  leine(h) { const x = bR(h.x1 + 2, h.x2 - 2); for (let z = h.z1 + 1.6; z < h.z2 - 1.5; z += 1.5) if (bR() < 0.7) deco('fix_curtain_a', [x, 0.15, z], 90, { s: [0.55, 0.95, 1] }); slab(x, 2.33, h.cz, 0.02, 0.02, h.z2 - h.z1, 'metal_rusty_tsk_1', { collide: false, cast: false }); },
  verhoer(h) { if (!h.block(h.cx - 0.9, h.cz - 1.2, h.cx + 0.9, h.cz + 1.2)) return; place('table_large_3', [h.cx, 0, h.cz], 0); place('chair_mp_4', [h.cx, 0, h.cz + 0.95], 175); deco('chair_mp_4', [h.cx + 0.3, 0.24, h.cz - 1.0], 30, { rx: 90 }); auf(h, [h.cx + 0.35, 0.985, h.cz], ['note', 'loot']); },
  pult(h) { const s = h.take(1.85, 1.0); if (s) { place('power_supply_1', s.at(-0.4, 0.45, 0.97), s.rot, { s: 2, collide: false }); place('table_large_3', s.at(0, 0.52), s.rot); deco('computer_1', s.at(0.3, 0.35, 0.97), s.rot); } },
  maske(h) { const s = h.take(1.2, 0.05); if (s) for (const a of [-0.35, 0, 0.35]) deco('mask_mx_3', s.at(a, 0.06, 1.55), s.rot, { rx: 90, s: 1.2 }); },
  saeulen(h) { for (const u of [0.27, 0.73]) for (const v of [0.3, 0.7]) { const x = h.x1 + (h.x2 - h.x1) * u, z = h.z1 + (h.z2 - h.z1) * v; if (h.put(x, z, 0.4)) place('pillar_11', [x, 0, z], 0, { s: [1, (h.hoch || 2.7) / 3, 1] }); } },
};
// Papier, Pfützen, Risse, Schutt, Blut: je tiefer, desto mehr
const papier = (x, z) => { const m = deco('dec_paper_scatter', [x, 0.022 + bR(0, 0.006), z], bR(0, 360), { s: bR(0.8, 1.3) }); return m; };
const pfuetze = (x, z, s = bR(0.5, 1.15)) => { bunker.pf ||= new THREE.MeshStandardMaterial({ color: 0x141a1c, roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); const sh = new THREE.Shape(), n = 22, o = bR(0, 9); for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = s * (0.55 + 0.45 * vnoise(Math.cos(a) * 1.4 + o, Math.sin(a) * 1.4 + o)); i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(r, 0); } const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), bunker.pf); m.rotation.x = -Math.PI / 2; m.position.set(x, baseY + 0.036, z); m.userData.noCollide = true; scene.add(m); };
const tropf = (h, x, z) => { pfuetze(x, z); bunker.drips.push({ x, z, y0: h.y + (h.dh || 2.68), y1: h.y + 0.04, t: bR(0, 3), p: bR(1.2, 3.4) }); };
const riss = (w, p, y, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.8, s), crackMat(Math.floor(bR(0, 3)))), f = w.face - w.inw * 0.104; m.position.set(w.alongX ? p : f, baseY + y, w.alongX ? f : p); m.rotation.y = w.rot * DEG; if (bR() < 0.5) m.scale.y = m.scale.x = -1; m.userData.noCollide = true; scene.add(m); };
const NASS = '2d 2i 1L 1M 1Z 01 02 0S 0B'.split(' ');
function verfall(h, key, lv) {
  const A = (h.x2 - h.x1) * (h.z2 - h.z1), rp = (m = 0.8) => [bR(h.x1 + m, h.x2 - m), bR(h.z1 + m, h.z2 - m)], cnt = k => Math.floor(k + bR(0, 1)), nass = NASS.includes(key);
  for (let i = cnt(A / 34 * [0.5, 0.7, 1][2 - lv] + (/^(2f|2h|2p|2n|0E|1R|2v)/.test(key) ? 3 : 0)); i > 0; i--) papier(...rp());
  for (let i = nass ? 3 : cnt([0, 0.35, 0.8][2 - lv]); i > 0; i--) { const q = rp(1); bR() < 0.65 || nass ? tropf(h, ...q) : pfuetze(...q); }
  for (let i = cnt(A / 60 * [0.2, 0.6, 1.4][2 - lv]); i > 0; i--) { const q = h.free(0.3, 12); if (q) deco(bP(['arc_ceilingdebris', 'debris_bricks_mx_2', 'trash_4', 'trash_5', 'arc_ceilingdebris']), [q[0], 0.01, q[1]], bR(0, 360), { s: bR(0.7, 1) }); }
  for (const w of h.walls) for (let p = w.a + 1; p < w.b - 0.9; p += bR(1.8, 4)) if (bR() < [0.12, 0.35, 0.75][2 - lv] && !B_open(w, p)) { const s = bR(1.3, 2.1); riss(w, p, bR(s / 2 + 0.1, 2.6 - s / 2), s); }
  for (let i = cnt(A / 70 * [0, 0.25, 0.8][2 - lv]); i > 0; i--) { const q = rp(1); const m = blood([q[0], baseY + 0.015, q[1]], bR(0.8, 2.2), bR(0, 6)); m.userData.noCollide = true; }
  if (bR() < 0.4) deco('cobweb_4', [h.x1 + 0.05, 2.25, h.z1 + 0.05], 45);
}
// Raummitte: nichts Zufälliges, sondern was in so einem Raum stehen bleibt
const MITTIG = { lager: ['palette', 'stapel', 'palette', 'umgekippt'], wohn: ['tischgruppe', 'umgekippt', 'stapel', 'matratzen'], med: ['trage', 'trage', 'rollstuhl', 'umgekippt'], tech: ['maschm', 'palette', 'faesser', 'stapel'], buero: ['tischgruppe', 'umgekippt', 'aktenhauf'], nass: ['bankm', 'umgekippt'] };
const MART = k => /^(1E|1F|0A|0B|0C|0D|0I)$/.test(k) ? 'med' : /^(1I|1J|1O|2w|1D|2y|2c|2a)$/.test(k) ? 'wohn' : /^(0[1-9]|0V|0J|0M)$/.test(k) ? 'tech' : NASS.includes(k) || /^(2e|1N)$/.test(k) ? 'nass' : /^(2f|2g|2h|2n|2p|2v|1Q|1R|1S|1U|0E|0O|2b|2j)$/.test(k) ? 'buero' : /^(1W|1B|1A|1X|1Y|1H|0F|0L|0G|2u|1T|2T)$/.test(k) ? '' : 'lager';
Object.assign(BU, {
  palette(h) { bFns.island(h, 1); },
  stapel(h) { const q = mitte(h, 1.7, 1.7); if (!q) return; place('wooden_crate_hx_5', [q[0], 0, q[1]], bR(-9, 9)); if (bR() < 0.4) place('supply_crate_1_3_empty', [q[0], 1.45, q[1]], bR(0, 90)); h.spots.push({ p: [q[0] + 1.2, 0.02, q[1] + 0.2], tags: ['loot'] }); },
  tischgruppe(h) { const q = mitte(h, 2.0, 2.4); if (!q) return; const a = bR(-10, 10); place('table_large_2', [q[0], 0, q[1]], a); for (const s of [-1, 1]) if (bR() < 0.8) place('chair_mp_4', [q[0] + bR(-0.4, 0.4), 0, q[1] + s * 0.95], (s > 0 ? 180 : 0) + bR(-30, 30), { collide: false }); deco(bP(['canned_food_mp_2', 'glass_bottle_1', 'open_book_mp_1', 'of_mug']), [q[0] - 0.4, 0.985, q[1]], bR(0, 360)); auf(h, [q[0] + 0.4, 0.985, q[1] + 0.1]); },
  matratzen(h) { const q = mitte(h, 2, 1.4); if (q) { deco('old_mattress_mx_1', [q[0], 0.02, q[1]], bR(0, 360)); h.spots.push({ p: [q[0] + 0.2, 0.2, q[1]], tags: ['loot'] }); } },
  faesser(h) { const q = mitte(h, 1.8, 1.4); if (!q) return; for (const [a, b] of [[-0.42, 0], [0.42, 0.1]]) place(bP(['metal_barrel_hr_1', 'metal_barrel_hr_2', 'metal_barrel_hr_3']), [q[0] + a, 0, q[1] + b], bR(0, 360)); },
  aktenhauf(h) { const q = mitte(h, 1.2, 1.2); if (!q) return; place('of_file_cabinet_small_open', [q[0], 0.28, q[1]], bR(0, 360), { rx: 90 }); papier(q[0] + 0.5, q[1] + 0.4); papier(q[0] - 0.4, q[1] + 0.6); },
  bankm(h) { const q = mitte(h, 2.2, 0.7); if (q) { place('bench_mx_1', [q[0], 0, q[1]], 0); auf(h, [q[0] + 0.4, 0.62, q[1]]); } },
});
function mittig(h, key) { const l = MITTIG[MART(key)]; if (!l) return; const n = Math.min(4, Math.round((h.x2 - h.x1) * (h.z2 - h.z1) / 48)), o = bShuffle(l.slice()); for (let i = 0; i < n; i++) BU[o[i % o.length]](h); }
// Alles hier unten ist alt: Lack und Blech werden mit jeder Ebene stumpfer und rostiger
function altern(old, lv0) {
  const mc = new Map(), T = [[0.6, 0.5, 0.42], [0.76, 0.7, 0.62], [0.86, 0.84, 0.78]]; for (const o of scene.children) { if (old.has(o) || o.isSprite || o.isLight || o.userData.bau || o === bunker.tropf) continue; const lv = Math.max(0, Math.min(2, Math.floor((o.position.y - BUY + 0.1) / 3))); o.traverse(m => { if (!m.isMesh || !m.material || !m.material.color || Array.isArray(m.material) || m.material.emissiveMap || m.material.transparent || /lamp/.test(m.name + m.material.name)) return; const k = m.material.uuid + lv; let c = mc.get(k); if (!c) { mc.set(k, c = m.material.clone()); c.color.r *= T[lv][0]; c.color.g *= T[lv][1]; c.color.b *= T[lv][2]; } m.material = c; }); }
}
const B_open = (w, p) => (w.open || []).some(([a, b]) => p > a - 1 && p < b + 1);
// Neonröhren. 'an' brennt seit jeher, der Rest wartet auf den Hauptschalter
function neon(h, x, z, mode, ry, lv) {
  const frei = h.hoch && bunker.B.at(h.f + 1, Math.floor((x - BUX) / BC), Math.floor((z - BUZ) / BC)) === '~', y = frei ? h.hoch : h.dh || 2.7, tot = mode === 'tot', an = mode === 'an'; deco(an ? 'ceiling_lamp_4_on' : 'ceiling_lamp_4_off', [x, y - 0.01, z], ry, { s: 1.5 }); if (tot) return;
  const c = h.col || [0xffb48c, 0xffd9a0, 0xe8f0e0][lv], L = lamp([x, y - 0.25, z], c, frei ? 40 : h.lk || [7, 7.5, 8][lv], frei ? 19 : 10, { glow: 0.5, flick: bR() < [0.55, 0.35, 0.22][lv] ? 0.5 : 0.03, on: an ? 1 : 0, group: an ? 'bunkerN' : 'bunker' }); L.hoch = frei; return L;
}
function rotlicht(h, p, rot) { deco('lamp_mx_2_on', p, rot, { s: 0.7 }); const v = [Math.sin(rot * DEG) * 0.4, Math.cos(rot * DEG) * 0.4]; lamp([p[0] + v[0], p[1] - 0.2, p[2] + v[1]], 0xff2214, 2.6, 7, { glow: 0.28, flick: 0.04, group: 'emergency' }); }
function lichter(h, lv) {
  const W0 = h.x2 - h.x1, D0 = h.z2 - h.z1, nx = Math.max(1, Math.round(W0 / 8)), nz = Math.max(1, Math.round(D0 / 8)); let first = h.lit === 'an';
  for (const [i, j] of bShuffle(Array.from({ length: nx * nz }, (_, k) => [k % nx, (k / nx) | 0]))) { const m = first ? 'an' : bR() < [0.4, 0.15, 0.08][lv] && nx * nz > 1 ? 'tot' : 'strom'; first = false; neon(h, h.x1 + W0 * (i + 0.5) / nx, h.z1 + D0 * (j + 0.5) / nz, m, W0 > D0 ? 0 : 90, lv); }
  if (bR() < 0.45) { const s = h.take(0.4, 0.05); if (s) rotlicht(h, s.at(0, 0, 2.1), s.rot); }
}
// ---------- Gänge: Rohre, Kabel, Lampen, abgestelltes Zeug an der Wand
function gang(B, h, key, lv) {
  const cells = []; for (let r = h.r0; r <= h.r1; r++) for (let c = h.c0; c <= h.c1; c++) if (B.at(h.f, c, r) === h.ch) cells.push([c, r]);
  const E = B.edges.filter(e => e.f === h.f && (e.a === h.ch || e.b === h.ch)), sideOf = e => e.b === h.ch ? 1 : -1, stair = (c, r) => BSTAIRS.some(s => (s.f === h.f || s.f + 1 === h.f) && c >= s.c - 1 && c <= s.c + (s.d === 'w' ? 4 : 1) && r >= s.r - 1 && r <= s.r + (s.d === 'n' ? 4 : 1));
  const wallsOf = (c, r) => E.filter(e => e.k === 'v' ? e.r === r && (e.c === c && sideOf(e) > 0 || e.c === c + 1 && sideOf(e) < 0) : e.c === c && (e.r === r && sideOf(e) > 0 || e.r === r + 1 && sideOf(e) < 0));
  const pos = (e, al, o, y) => { const s = sideOf(e); return e.k === 'v' ? [e.x + s * o, y, e.z + al] : [e.x + al, y, e.z + s * o]; }, rot = e => e.k === 'v' ? (sideOf(e) > 0 ? 90 : -90) : (sideOf(e) > 0 ? 0 : 180), H = h.dh || 2.7;
  // Rohre unter der Decke: ganze Wandzüge, nicht Stück für Stück gewürfelt
  const line = new Map(); for (const e of E) if (!e.rail) { const k = e.k + (e.k === 'v' ? e.c : e.r) + sideOf(e); if (!line.has(k)) line.set(k, bR()); const u = line.get(k);
    if (u < 0.42) for (const a of [0.5, 1.5]) deco('ub_pipe_rusted', pos(e, a, 0.34, H - 0.36), e.k === 'v' ? 90 : 0, { s: [1.02, 0.62, 0.62] }); else if (u < 0.62) deco(bP(['wires_hr_1', 'wires_hr_2', 'wires_hr_4']), pos(e, 1, 0.12, H - 0.18), rot(e), { s: [0.5, 1, 1] }); else if (u < 0.78 && lv < 2) { const p = pos(e, 1, 0.38, H - 0.2), v = e.k === 'v'; slab(p[0], p[1], p[2], v ? 0.55 : 2, 0.36, v ? 2 : 0.55, 'metal_floor_2', { tint: 0xc8c4bc, cast: false, collide: false }); }
    if (!e.o && bR() < 0.13) deco(bP(['wall_box_1', 'wall_box_2', 'wall_box_3', 'fix_radiator']), pos(e, bR(0.6, 1.4), 0.09, 1.35), rot(e)); else if (!e.o && bR() < 0.07) deco(bP(['sign_1', 'sign_2', 'sign_3', 'sign_4']), pos(e, 1, 0.1, 1.6), rot(e), { s: 1.4 }); else if (!e.o && bR() < 0.1) rotlicht(h, pos(e, 1, 0.09, 2.05), rot(e)); }
  // Licht alle drei Felder, dazwischen bleibt es dunkel
  const lit = []; let n = 0; for (const [c, r] of cells) { if (B.at(h.f + 1, c, r) === '^' || lit.some(q => Math.abs(q[0] - c) + Math.abs(q[1] - r) < 3.6)) continue; lit.push([c, r]); n++; const two = B.at(h.f, c + 1, r) === h.ch && B.at(h.f, c - 1, r) !== h.ch ? 1 : 0, tw2 = B.at(h.f, c, r + 1) === h.ch && B.at(h.f, c, r - 1) !== h.ch ? 1 : 0;
    neon(h, B.x + (c + 0.5 + (two && !tw2 ? 0.5 : 0)) * BC, B.z + (r + 0.5 + (tw2 && !two ? 0.5 : 0)) * BC, n % 2 && h.lit === 'an' ? 'an' : bR() < [0.35, 0.12, 0.05][lv] ? 'tot' : 'strom', tw2 && !two ? 0 : 90, lv); }
  // Zeug an der Wand nur dort, wo der Gang zwei Felder breit ist
  for (const [c, r] of cells) {
    const w = wallsOf(c, r); if (stair(c, r)) continue; const X = B.x + (c + 0.5) * BC, Z = B.z + (r + 0.5) * BC;
    if (w.length === 1 && !w[0].o && !w[0].rail) { const e = w[0], s = sideOf(e), nb = e.k === 'v' ? B.at(h.f, c + s, r) : B.at(h.f, c, r + s); if (nb === h.ch && bR() < 0.3) { const p = o => pos(e, 1, o, 0), k = bR(); if (k < 0.2) place('metal_barrel_hr_2', p(0.45), bR(0, 360)); else if (k < 0.35) place('wooden_crate_9', p(0.72), rot(e) + bR(-8, 8), { s: 0.9 }); else if (k < 0.5) place('bench_mx_1', p(0.4), rot(e)); else if (k < 0.62 && lv < 2) place(bP(['med_stretcher_a', 'med_stretcher_b']), p(0.48), rot(e) + 90); else if (k < 0.74) place('metal_crate_3', p(0.68), rot(e)); else if (k < 0.86) place('of_file_cabinet_small_open', p(0.36), rot(e)); else { place('cardboard_box_2', p(0.5), rot(e) + 8); } h.spots.push({ p: pos(e, 1, 1.35, 0.02), tags: ['loot'] }); } }
    if (bR() < 0.1 + 0.06 * (2 - lv)) papier(X + bR(-0.5, 0.5), Z + bR(-0.5, 0.5)); if (bR() < [0.16, 0.07, 0.03][lv]) tropf(h, X, Z); if (bR() < [0.12, 0.05, 0.02][lv]) deco(bP(['arc_ceilingdebris', 'trash_4', 'trash_5']), [X, 0.01, Z], bR(0, 360), { s: 0.8 }); if (bR() < [0.07, 0.03, 0][lv]) blood([X, baseY + 0.015, Z], bR(0.8, 1.8), bR(0, 6)).userData.noCollide = true;
    for (const e of w) if (!e.o && !e.rail && bR() < [0.4, 0.2, 0.08][lv]) riss({ alongX: e.k === 'h', face: (e.k === 'h' ? e.z : e.x) + sideOf(e) * 0.2, inw: sideOf(e), rot: rot(e) }, (e.k === 'h' ? e.x : e.z) + 1, 1.4, bR(1.4, 2));
    if (!h.spots.length || bR() < 0.05) h.spots.push({ p: [X, 0.02, Z], tags: ['loot'] });
  }
}
// Zellen aus Maschendraht an der Nord- (1) oder Südwand (3)
function zellen(h, d, depth, n, bunk = true) {
  const w = h.walls[d], s = w.inw, zw = w.face - s * 0.1, zf = zw + s * depth, L = (h.x2 - h.x1) / n; bunker.cellsBuilt = 0;
  for (let k = 0; k < n; k++) { const a = h.x1 + k * L, b = a + L; if (!h.block(a, zf, b, zw, [a + 0.98, zf + s * 0.7])) continue; bunker.cellsBuilt++; const gx = a + 0.35, FH = 2.65, m = (a + b) / 2;
    meshFence(a, zf, gx, zf, FH); meshFence(gx, zf, gx + 1.25, zf, FH - 2.15, 2.15, false); meshFence(gx + 1.25, zf, b, zf, FH); meshFence(gx, zf, gx + 0.35, zf + s * 1.15, 2.1, 0, false); if (k) meshFence(a, zf, a, zw, FH);
    if (bunk && L > 3.2) place('bed_1', [b - 1.45, 0, zw + s * 0.85], d === 1 ? 0 : 180); else deco('old_mattress_mx_1', [b - 0.9, 0.02, zw + s * 1.0], bR(0, 90)); deco(bP(['bucket_mx_1', 'bucket_mx_2']), [a + 0.45, 0, zw + s * 0.5], 0); if (bR() < 0.5) blood([m, baseY + 0.015, zw + s * 1.6], bR(0.8, 1.7), bR(0, 6)).userData.noCollide = true; h.spots.push({ p: [m + 0.2, 0.02, zw + s * 2.2], tags: ['loot'] }); }
  w.busy.push([-9999, 9999]); for (const q of [0, 2]) h.walls[q].busy.push([Math.min(zw, zf) - 0.5, Math.max(zw, zf) + 0.5]);
}
// Hochregale in Reihen
function regale(h, zs, x0, x1) { for (const z of zs) for (let x = x0; x < x1 - 1.6; x += 3.5) { const X = x + 1.7; if (bR() < 0.14 || !h.block(X - 1.7, z - 0.5, X + 1.7, z + 0.5)) continue; place(bP(['metal_shelf_1', 'metal_shelf_2']), [X, 0, z], 0); for (const a of [-1.15, -0.35, 0.45, 1.2]) shelfFill.push({ x: X + a, z, y: baseY, r: 0, names: ['supply_box_1', 'cardboard_box_1', 'supply_box_1', 'canned_food_3'], p: 0.8 }); if (bR() < 0.6) h.spots.push({ p: [X + bR(-1, 1), 0.02, z + 0.95], tags: ['loot'] }); } }

// ---------- Räume: Stil, Name, Einrichtung, lit 'an' = dort brennt schon vor dem Einschalten Licht
const BROOM = {
  '2a': ['e', 'SCHLEUSE', 'kisten locker schild maske bank', { lit: 'an' }], '2b': ['e', 'KONTROLLE', 'screens bank bank files table schild karte umgekippt', { lit: 'an' }], '2c': ['e', 'WACHE', 'bett1 locker table screens munition clock'], '2d': ['nass', 'DEKON', 'dusche dusche dusche dusche dusche waschen bench schild'], '2e': ['nass', 'UMKLEIDE', 'locker locker locker bench bench maske dusche'],
  '2k': ['e', '', '', { lit: 'an' }], '2m': ['e', '', ''], '2G': ['halle', '', '', { lit: 'an', gal: true }], '2T': ['e', '', '', { lit: 'an' }],
  '2f': ['buero2', 'VERWALTUNG', 'cubes files files board desk desk bigfile clock files umgekippt stuhl'], '2g': ['holz2', 'KOMMANDANT', 'desk books couch karte bigfile files'], '2h': ['e', 'ARCHIV', 'rack rack files files bigfile files boxes shelf rack umgekippt'], '2i': ['nass', 'WC', 'toilet klo klo heiz'], '2j': ['e', 'FUNK', 'funk2 funk2 funk2 panel shelf files clock stuhl', { lit: 'an' }],
  '2l': ['stahl', 'WAFFENKAMMER', 'rack rack kisten munition munition munition locker table schild crates'], '2n': ['buero2', 'BESPRECHUNG', 'confer board karte files tv stuhl stuhl'], '2o': ['e', 'VORRAT', 'shelfFood shelfFood shelfFood crates boxes shelfFood barrels'], '2p': ['buero2', 'POSTSTELLE', 'table rack boxes files shelf boxes umgekippt'],
  '2u': ['stahl', 'RECHENZENTRUM', 'server terminal panel panel terminal files lueft'], '2v': ['e', 'LAGEZENTRUM', 'lagetisch terminal terminal karte karte terminal board screens terminal stuhl'], '2w': ['holz2', 'OFFIZIERE', 'bett1 bett1 bett1 nacht schrank desk schrank tv'], '2y': ['roh', '', 'matratze shelfFood kisten munition stuhl matratze shelfFood'],
  '1W': ['halle', 'GROSSLAGER', '', { lit: 'an', hoch: 5.7 }], '1K': ['wohn2', '', '', { lit: 'an', gal: true }], '1V': ['wohn2', '', '', { lit: 'an' }], '1T': ['wohn2', '', 'bank', { lit: 'an' }],
  '1B': ['kant2', 'SPEISESAAL', 'tables vend tv posters clock regal umgekippt vend stuhl stuhl', { lit: 'an' }], '1A': ['nass', 'KÜCHE', 'kitchen shelf regal kuehl'], '1C': ['roh', 'VORRATSKAMMER', 'shelfFood shelfFood shelfFood shelfFood barrels boxes kuehl'], '1D': ['wohn3', 'FREIZEIT', 'sofa tv sessel sofa buch vend table posters bild stuhl'],
  '1E': ['med', 'KRANKENSTATION', 'kbett kbett kbett kbett kbett medi desk trage rollstuhl waschen'], '1F': ['med', 'OPERATION', 'op medi trage waschen medi flaschen rollstuhl'], '1H': ['med', 'APOTHEKE', 'medi medi medi files'],
  '1I': ['wohn2', 'SCHLAFSAAL A', 'koje koje koje koje koje locker locker stuhl'], '1J': ['wohn2', 'SCHLAFSAAL B', 'koje koje koje koje koje locker table umgekippt'], '1O': ['wohn3', 'SCHLAFSAAL C', 'koje koje koje koje locker', { dh: 2.68 }], '1L': ['nass', 'WASCHRAUM', 'waschen waschen klo klo klo klo klo heiz'], '1M': ['nass', 'DUSCHEN', 'dusche dusche dusche dusche dusche dusche bench'], '1N': ['nass', 'UMKLEIDE', 'locker locker locker locker bench bench heiz stuhl'],
  '1Q': ['e', 'SICHERHEIT', 'screens desk locker files munition clock stuhl'], '1R': ['holz2', 'BIBLIOTHEK', 'books books books books table files umgekippt sessel'], '1S': ['holz2', 'KOMMANDANTUR', 'desk couch bigfile karte books files confer'], '1U': ['e', 'FERNMELDER', 'funk2 funk2 panel panel files terminal stuhl'],
  '1X': ['e', 'ARREST', 'ZELLEN3 table files schild'], '1Y': ['roh', 'VERHÖR', 'verhoer files stuhl', { lit: 'an', col: 0xffe0b0 }], '1Z': ['nass', 'WÄSCHEREI', 'leine lathe waschen boxes barrels shelf leine'],
  '0V': ['tech', '', 'barrels crates rohrwand', { lit: 'an' }], '0G': ['tech', 'GENERATOREN', '', { lit: 'an', hoch: 5.7 }], '0t': ['tunnel', '', '', { lit: 'an', dh: 2.35 }], '01': ['tech', 'PUMPEN', 'pumps pumps tankw rohrwand ventil lueft pumps'], '02': ['tech', 'WASSERTANKS', 'tankm tankm tankm tankw rohrwand ventil barrels tankm'], '03': ['rost', 'LÜFTUNG', 'luefter luefter lueft lueft luefter panel'], '04': ['tech', 'WERKSTATT', 'lathe table table rack panel barrels flaschen maschm schild shelf'],
  '05': ['stahl', 'SCHALTRAUM', 'HEBEL panel panel panel pult panel terminal schild crates panel', { lit: 'an' }], '07': ['rost', 'KESSELRAUM', 'kessel kessel tankm presse rohrwand ventil barrels rust'], '08': ['tech', 'ERSATZTEILE', 'rack rack kisten rack crates barrels shelf spule'], '09': ['tunnel', 'KABELKELLER', 'panel spule panel panel boxes spule', { dh: 2.45 }],
  '06': ['tief1', 'SCHLEUSE T', 'dusche dusche schild maske bench barrels', { lit: 'an' }], '0q': ['tief1', '', '', { lit: 'an' }], '0A': ['labor', 'LABOR 1', 'labor labor labor medi terminal trage kuehl flaschen'], '0B': ['kalt', 'KÜHLRAUM', 'kuehl kuehl kuehl trage trage shelf medi', { col: 0xa8c8e0 }], '0C': ['labor', 'QUARANTÄNE', 'kbett kbett kbett kbett rollstuhl medi waschen'], '0D': ['labor', 'LABOR 2', 'labor medi terminal kuehl labor'],
  '0E': ['tief1', 'AKTEN', 'rack bigfile files files bigfile rack table files umgekippt'], '0F': ['tief2', 'VERSUCHE', 'ZELLEN1 schild table'], '0I': ['tief2', 'VERBRENNUNG', 'ofen ofen trage barrels rust trage'], '0S': ['nass', 'SANITÄR', 'waschen klo klo dusche dusche klo'], '0O': ['holz2', 'DIREKTOR', 'desk books couch bigfile karte files books umgekippt'], '0W': ['tunnel', '', 'matratze kisten shelfFood munition stuhl', { dh: 2.35 }],
  '0J': ['tief1', 'TRESOR', 'saeulen crates kisten panel shelf crates munition rust', { lit: 'an' }], '0P': ['tief2', 'NOTVORRAT', 'shelfFood shelfFood kisten barrels boxes munition'], '0L': ['tief2', '', '', { lit: 'an', hoch: 5.7 }], '0M': ['rost', 'UMSPANNER', 'SICHERUNG panel panel panel schild rohrwand'],
};
function bunkerStile() {
  const m = 'metal_floor_2', c = 'concrete_7', f = 'concrete_tx_2';
  Object.assign(BST, {
    e: { wall: 'concrete_wall_10', wt: 0xffffff, floor: f, ft: 0xd8ccb4, ceil: c, ct: 0xc8c0ac }, nass: { wall: 'concrete_wall_9', wt: 0xf4f4ec, floor: 'tile_floor_tx_3', ft: 0xf0f0e0, ceil: c, ct: 0xb8b8ac }, buero2: { wall: 'concrete_wall_13', wt: 0xfff4dc, floor: 'fabric_tx_1', ft: 0xa8a498, ceil: 'hl_office_complex_style_drop_ceiling_1', ct: 0xc0bcb0 }, holz2: { wall: 'wood_wall_1', wt: 0xc8a888, floor: 'wood_floor_2', ft: 0xe0d0c0, ceil: c, ct: 0xb8b0a0 },
    stahl: { wall: 'concrete_wall_12', wt: 0xe0e4e8, floor: m, ft: 0xd8d4cc, ceil: c, ct: 0xa8a49c }, roh: { wall: 'concrete_wall_5', wt: 0xfff0dc, floor: f, ft: 0xc0b49c, ceil: c, ct: 0xa09888 }, halle: { wall: 'concrete_wall_tx_4', wt: 0xffffff, floor: f, ft: 0xd8ccb4, ceil: 'metal_rusty_tsk_1', ct: 0x907868 },
    wohn2: { wall: 'concrete_wall_12', wt: 0xfff8ec, floor: 'tiles_floor_3', ft: 0xd0c8b8, ceil: c, ct: 0xbcb4a4 }, wohn3: { wall: 'concrete_wall_11', wt: 0xfff4e4, floor: 'wood_floor_2', ft: 0xe8dccc, ceil: c, ct: 0xbcb4a4 }, kant2: { wall: 'concrete_wall_11', wt: 0xffffff, floor: 'tiles_floor_3', ft: 0xe0d8c8, ceil: 'hl_office_complex_style_drop_ceiling_1', ct: 0xb0aca0 }, med: { wall: 'hl_office_complex_style_concrete_wall_1', wt: 0xe8f0e4, floor: 'tile_floor_tx_3', ft: 0xffffff, ceil: 'hl_office_complex_style_drop_ceiling_1', ct: 0xb8bab0 },
    tech: { wall: 'concrete_wall_8', wt: 0xffffff, floor: m, ft: 0xd8ccbc, ceil: c, ct: 0x988c7c }, rost: { wall: 'metal_wall_tx_3', wt: 0xe8d0b8, floor: m, ft: 0xc8b8a8, ceil: 'metal_rusty_tsk_1', ct: 0x8a7060 }, tunnel: { wall: 'concrete_wall_18', wt: 0xf0e4d4, floor: m, ft: 0xb0a494, ceil: c, ct: 0x887c6c },
    tief1: { wall: 'concrete_wall_18', wt: 0xffffff, floor: f, ft: 0xb8a894, ceil: c, ct: 0x8a7c6c }, tief2: { wall: 'concrete_wall_tx_5', wt: 0xffe8dc, floor: f, ft: 0xa89080, ceil: 'concrete_wall_20', ct: 0x907068 }, labor: { wall: 'hl_office_complex_style_concrete_wall_2_3', wt: 0xf0ffe8, floor: 'tile_floor_tx_3', ft: 0xd8d8c4, ceil: 'concrete_wall_20', ct: 0xa09488 }, kalt: { wall: 'concrete_wall_9', wt: 0xc8dcf0, floor: 'tile_floor_tx_3', ft: 0xb8c8d0, ceil: 'concrete_wall_20', ct: 0x889098 },
  });
}
function buildBunker() {
  const old = new Set(scene.children); bunker.drips = []; bunker.entry = new THREE.Vector3(BUX + 36, BUY + 6, -1.6); bunkerStile();
  const rooms = {}; for (const k in BROOM) { const [st, n, , o] = BROOM[k]; rooms[k] = { st, n, ...(o || {}) }; }
  const B = bunker.B = bau({ id: 'bunker', x: BUX, z: BUZ, y: BUY, tief: true, plans: BPLANS(), rooms, open: BOPEN, stairs: BSTAIRS }), RO = B.rooms; bunker.rooms = RO;
  // Treppen: Antritt und Austritt freihalten
  for (const s of BSTAIRS) { const w = s.d === 'w', a = w ? [s.c + 3, s.r] : [s.c, s.r + 3], b = w ? [s.c - 1, s.r] : [s.c, s.r - 1]; for (const [f, [c, r]] of [[s.f, a], [s.f + 1, b]]) { const h = RO[f + B.at(f, c, r)]; if (h) h.need.push([B.x + (c + 0.5) * BC, B.z + (r + 0.5) * BC]); } }
  for (const k in RO) for (const w of RO[k].walls) w.open = w.busy.map(b => b.slice());
  // vor jeder Tür und an jedem Treppenfuß bleibt Platz
  for (const k in RO) { const h = RO[k]; h.line = h.line || []; for (const [d, m] of h.doors) { const w = h.walls[d], a = w.face, b = w.face + w.inw * 0.7; h.line.push(w.alongX ? [m, Math.min(a, b), m, Math.max(a, b)] : [Math.min(a, b), m, Math.max(a, b), m]); } }
  { const e = bunker.entry; RO['2a'].line.push([e.x - 0.8, e.z - 2, e.x + 0.8, e.z + 1.6]); RO['2a'].need.push([e.x, e.z]); }
  RO['0V'].line.push([BUX + 5, BUZ + 55, BUX + 12, BUZ + 56]); RO['1W'].line.push([BUX + 15, BUZ + 15, BUX + 18, BUZ + 15]);
  for (const s of BSTAIRS) for (const [f, u] of [[s.f + 1, -1.2], [s.f, 4.2]]) for (const h of Object.values(RO)) { if (h.f !== f) continue; const cx = BUX + (s.d === 'w' ? s.c + u + 0.5 : s.c + 0.5) * BC, cz = BUZ + (s.d === 'n' ? s.r + u + 0.5 : s.r + 0.5) * BC; if (cx > h.x1 - 1 && cx < h.x2 + 1 && cz > h.z1 - 1 && cz < h.z2 + 1) h.line.push([cx - 0.7, cz - 0.7, cx + 0.7, cz + 0.7]); }
  const X = c => BUX + c * BC, Z = r => BUZ + r * BC;
  // ---------- Panzertore
  bunker.gate = bunkerGate(X(16), BUY, Z(13), 0); bunker.vault = bunkerGate(X(31), BUY, Z(18), -90); RO['06'].walls[3].busy.push([X(16), X(18)]); RO['0J'].walls[0].busy.push([Z(16), Z(20.2)]); RO['0L'].walls[2].busy.push([Z(16), Z(20.2)]);
  baseY = BUY; slab(X(16) + 2.95, 1.3, Z(13), 2.5, 2.6, 0.62, 'concrete_wall_18', { tint: 0xc8b8a4, cast: false }); slab(X(31), 1.3, Z(18) + 2.95, 0.62, 2.6, 2.5, 'concrete_wall_18', { tint: 0xc8b8a4, cast: false });
  W.gateLampB = lamp([X(16), 2.6, Z(13) + 0.55], 0xff2a18, 2.6, 7, { glow: 0.35 }); W.cardReader = deco('keypad_1', [X(31) - 0.1, 1.4, Z(18) - 2.35], -90, { s: 1.4 }); W.cardLamp = lamp([X(31) - 0.35, 1.75, Z(18) - 2.35], 0xff2a18, 1.4, 3, { glow: 0.25 }); baseY = 0;
  // ---------- Aufzug in der Südwand der letzten Halle
  { const o2 = new Set(scene.children), lx = X(33), lz = Z(22); W.liftB = makeLift([lx, BUY, lz], 180); for (const o of scene.children) if (!o2.has(o)) o.userData.dyn = true; slab(lx, BUY + 1.5, lz + 3.2, 3, 3, 0.2, m0, { tint: 0x333333 }); slab(lx, BUY - 0.12, lz + 1.8, 4.2, 0.2, 3.4, m0, { tint: 0x333333, cast: false }); wallBox(lx - 2.2, lz + 3.05, lx + 2.2, lz + 3.4, BUY - 1, BUY + 3); for (const s of [-1, 1]) wallBox(lx + s * 1.3, lz + 0.1, lx + s * 2.2, lz + 3.3, BUY - 1, BUY + 3); }
  // ---------- Einrichtung
  for (const k in RO) { const h = RO[k], lv = h.f, n0 = shelfFill.length, L = ((BROOM[k] || [])[2] || '').split(' ').filter(Boolean); baseY = h.y;
    if (!h.rect) gang(B, h, k, lv); else {
      if (BSPEZ[k]) BSPEZ[k](h, B);
      for (const f of L) f === 'ZELLEN3' ? zellen(h, 3, 3.6, 4) : f === 'ZELLEN1' ? zellen(h, 1, 3.3, 5) : f === 'HEBEL' || f === 'SICHERUNG' ? 0 : (BU[f] || FU[f] || bFns[f])(h);
      const mehr = L.filter(f => /^(files|shelf|shelfFood|rack|barrels|crates|boxes|locker|koje|panel|medi|kisten|posters|books|rust|heiz|rohrwand|bigfile|schild)$/.test(f)); for (let i = Math.min(8, Math.round((h.x2 - h.x1 + h.z2 - h.z1) / 3) - 3); i > 0 && mehr.length; i--) { const f = mehr[i % mehr.length]; (BU[f] || FU[f] || bFns[f])(h); }
      mittig(h, k); lichter(h, lv); verfall(h, k, lv); const q = h.free(0.25); if (q) h.spots.push({ p: [q[0], 0.02, q[1]], tags: ['loot'] });
      if (h.n) { const s = h.take(2.6, 0.05) || h.take(1.9, 0.05); if (s) sprayDecal(h.n, s.at(0, 0.02, 2.05), s.rot, { w: 1.8, color: lv ? '#b9ab8a' : '#a08a68', font: 'bold 80px Impact, sans-serif' }); }
    }
    for (let i = n0; i < shelfFill.length; i++) shelfFill[i].y = h.y; for (const s of h.spots) { s.p = [s.p[0], s.p[1] + h.y, s.p[2]]; s.room = k; } baseY = 0; }
  // Nachrichten von denen, die vorher hier waren
  for (const [k, t] of [['1B', 'MACHT KEINEN LÄRM'], ['1J', 'WIR HÖREN ES ATMEN'], ['05', 'STROM MACHT LÄRM'], ['0C', 'SIE WAREN NIE KRANK'], ['0J', 'NICHT NACH UNTEN GEHEN'], ['0F', 'ES LERNT']]) { const h = RO[k], s = h.take(2.7, 0.05) || h.take(1.8, 0.05); if (s) { baseY = h.y; sprayDecal(t, s.at(0, 0.02, 1.9), s.rot, { w: 2.4, color: '#a31010', font: 'bold 76px Impact, sans-serif' }); baseY = 0; } }
  // Eingang: das Panzertor, durch das man gekommen ist
  baseY = BUY + 6; place('blast_door_1_frame', [bunker.entry.x + 1.5, 0, -0.3], 180, { collide: false }); sprayDecal('ANLAGE 7', [BUX + 32.1, 1.6, -3], 90, { w: 1.9, color: '#c9b48a', font: 'bold 80px Impact, sans-serif' }); baseY = 0;
  // Tropfen
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48), 3)); bunker.tropf = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x9fb4bc, size: 0.045, transparent: true, opacity: 0.75 })); bunker.tropf.frustumCulled = false; bunker.tropf.visible = false; scene.add(bunker.tropf); }
  // darunter ist Fels
  slab(BUX + 36, BUY - 0.2, BUZ + 32, 80, 0.3, 74, 'concrete_tx_2', { tint: 0x4a4236, cast: false });
  altern(old); bakeSince(old, [W.cardReader, bunker.vault.door, bunker.gate.door, W.fuseB && W.fuseB.o, bunker.tropf]);
  bunker.old = old;
}
const m0 = 'metal_floor_2';
const BSPEZ = {
  // Großlager: zwei Ebenen hoch, Regalreihen, Kistenstapel, ein Container
  '1W'(h) {
    const S = mitte(h, 6.4, 2.8, 1) || [h.x1 + 17, h.z1 + 13.6]; if (h.block(S[0] - 3.1, S[1] - 1.3, S[0] + 3.1, S[1] + 1.3)) place('shipping_container_mx_1_hollow_1', [S[0], 0, S[1]], 90);
    regale(h, [h.z1 + 2.6, h.z1 + 5.2], h.x1 + 1.6, h.x2 - 2); regale(h, [h.z1 + 9.6], h.x1 + 11, h.x2 - 4);
    for (let k = 0; k < 6; k++) { const q = mitte(h, 1.7, 1.7); if (!q) break; place('wooden_crate_hx_5', [q[0], 0, q[1]], bR(-6, 6)); if (bR() < 0.6) place(bP(['wooden_crate_hx_5', 'wooden_crate_9']), [q[0], 1.45, q[1]], bR(-9, 9)); h.spots.push({ p: [q[0] + 1.25, 0.02, q[1]], tags: ['loot'] }); }
    BU.kisten(h); FU.barrels(h); BU.kisten(h); FU.crates(h); FU.boxes(h); BU.munition(h); bFns.island(h, 2);
  },
  // Generatorhalle: Maschinen unten, Galerie des Wohnsektors darüber
  '0G'(h) {
    for (const u of [0.24, 0.72]) for (const v of [0.45, 0.8]) { const x = h.x1 + (h.x2 - h.x1) * u, z = h.z1 + (h.z2 - h.z1) * v; if (h.block(x - 1.8, z - 0.6, x + 1.8, z + 0.6)) place('generator_1', [x, 0, z], 0); }
    { const x = h.cx - 0.3, z = h.z2 - 2.4; if (h.block(x - 1.5, z - 1.8, x + 1.2, z + 1.8)) place('test_machine_mx_1', [x, 0, z], 0); }
    for (const x of [h.x1 + 0.9, h.x2 - 0.9]) { const z = h.z2 - 2.3; if (h.block(x - 0.7, z - 2, x + 0.7, z + 2)) place('pipe_dx_2', [x, 0, z], 0); }
    for (const f of ['panel', 'panel', 'pumps', 'panel', 'barrels']) FU[f](h); BU.pult(h); BU.schild(h); BU.rohrwand(h); bFns.rust(h);
  },
  // Schaltraum: der Hauptschalter
  '05'(h) { const s = h.take(1.3, 0.8); if (!s) return; W.leverA = mount('wall_box_3', s.at(0, 0.02, 1.4), s.rot, { far: 1 }); W.leverLamp = lamp(s.at(0, 0.5, 2.1), 0xffc02a, 2.6, 5, { glow: 0.4, flick: 0.1 }); sprayDecal('HAUPTSTROM', s.at(0, 0.02, 2.35), s.rot, { w: 1.5, color: '#d8b04a', font: 'bold 84px Impact, sans-serif' }); h.need.push(h.need[h.need.length - 1]); },
  '0M'(h) { const s = h.take(1.3, 0.8, [1]) || h.take(1.3, 0.8); if (!s) return; W.fuseB = mount('wall_box_1', s.at(0, 0.02, 1.35), s.rot, { far: 1 }); W.fuseLamp = lamp(s.at(0, 0.5, 2.0), 0xff2a18, 2.0, 5, { glow: 0.35, flick: 0.15 }); sprayDecal('AUFZUG', s.at(0, 0.02, 2.3), s.rot, { w: 1.3, color: '#d8b04a', font: 'bold 84px Impact, sans-serif' }); },
  // Aufzugshalle: hoch, leer, kalt
  '0L'(h) {
    const s = h.walls[3], x = BUX + 62.75; W.liftCtl = mount('wall_box_1', [x, 1.35, h.z2 - 0.02], 180, { far: 1 }); s.busy.push([BUX + 62, BUX + 64]); h.need.push([x + 0.2, h.z2 - 0.9]); W.ctlLamp = lamp([x, 1.95, h.z2 - 0.4], 0xff2a18, 1.8, 4, { glow: 0.3 }); sprayDecal('STEUERUNG', [x + 0.05, 2.2, h.z2 - 0.02], 180, { w: 1.2, color: '#d8b04a', font: 'bold 84px Impact, sans-serif' });
    for (const u of [h.x1 + 1.9, h.x2 - 1.9]) for (const z of [h.z1 + 4.4, h.z2 - 4.2]) if (h.put(u, z, 0.4)) place('pillar_11', [u, 0, z], 0, { s: [1, 1.9, 1] });
    for (const z of [h.z1 + 4.4, h.z2 - 4.2]) for (const u of [h.cx - 2.6, h.cx + 1.4]) deco('beam_7', [u + 0.6, 5.68, z], 0);
    { const px = h.x2 - 0.8, z = h.cz; if (h.block(px - 0.7, z - 2, px + 0.7, z + 2)) place('pipe_dx_2', [px, 0, z], 0); } BU.kisten(h); FU.crates(h); FU.barrels(h); bFns.rust(h); BU.trage(h); for (let i = 0; i < 4; i++) blood([bR(h.x1 + 1, h.x2 - 1), baseY + 0.015, bR(h.z1 + 2, h.z2 - 1)], bR(1.2, 2.6), bR(0, 6)).userData.noCollide = true;
  },
};
// ---------- Panzertor: rot = Blickrichtung wie bei allen Bauteilen, schiebt sich seitlich in die Wandtasche
function bunkerGate(x, y, z, rot) {
  const a = rot * DEG, ux = Math.cos(a), uz = -Math.sin(a), nx = Math.sin(a), nz = Math.cos(a), G = { x, y, z, open: 0, target: 0 };
  place('blast_door_1_frame', [x + ux * 1.5 + nx * 0.05, y, z + uz * 1.5 + nz * 0.05], rot, { collide: false }).traverse(o => { if (o.name === 'blast_door_1') G.door = o; });
  if (G.door) { G.doorX = G.door.position.x; G.door.traverse(m => m.userData.noCollide = true); }
  const hx = Math.abs(ux) * 1.6 + Math.abs(nx) * 0.3, hz = Math.abs(uz) * 1.6 + Math.abs(nz) * 0.3; G.box = new THREE.Box3(new THREE.Vector3(x - hx, y - 1, z - hz), new THREE.Vector3(x + hx, y + 2.9, z + hz)); G.box.dyn = true; walls.push(G.box); return G;
}
function updateBunkerGates(dt) {
  for (const G of [bunker.gate, bunker.vault]) if (G && G.door) { G.open += (G.target - G.open) * Math.min(1, dt * 0.9); G.door.position.x = G.doorX + G.open * 2.3; const off = G.open > 0.6; if (off !== !!G.box.off) { G.box.off = off; bunkerNav(G, off); } }
}
// geschlossene Tore sperren auch die Wege der Gegner, sonst entstehen Horden dahinter
function bunkerNav(G, open) {
  const N = NAV.bunker; if (!N) return; if (!G.nav) { G.nav = []; for (let x = G.box.min.x; x <= G.box.max.x; x += N.cs / 2) for (let z = G.box.min.z; z <= G.box.max.z; z += N.cs / 2) { const k = navIdx(N, x, z); if (k >= 0 && N.g[k] && !G.nav.includes(k)) G.nav.push(k); } }
  for (const k of G.nav) N.g[k] = open ? 1 : 0;
}
// In welchem Raum steht jemand? '1W' = Ebene 1, Raum W
function bunkerAt(p) { const f = Math.max(0, Math.min(2, Math.floor((p.y - BUY + 0.7) / 3))), ch = bunker.B.at(f, Math.floor((p.x - BUX) / BC), Math.floor((p.z - BUZ) / BC)); return ch === '~' || ch === '^' ? '' : f + ch; }
// Fundort in einem der genannten Räume, bevorzugt auf einem Möbelstück
function bunkerSpot(keys) {
  const l = bShuffle(keys.flatMap(k => ((bunker.rooms[k] || {}).spots || []).filter(s => !s.used && spotOk(s.p, 'bunker')))), usedR = bunker.usedR ||= new Set(), s = l.find(s => s.top && !usedR.has(s.room)) || l.find(s => !usedR.has(s.room)) || l.find(s => s.top) || l[0]; if (s) { s.used = true; usedR.add(s.room); return s.p.slice(); }
  console.warn('kein Fundort Bunker', keys.join()); const h = bunker.rooms[keys[0]], N = NAV.bunker, k = nearestFree(N, navIdx(N, h.cx, h.cz, h.y)); const p = cellPos(N, k); return [p.x, p.y + 0.03, p.z];
}
const bunkerRoom = k => { const h = bunker.rooms[k], N = NAV.bunker; for (let i = 0; i < 60; i++) { const x = bR(h.x1 + 0.7, h.x2 - 0.7), z = bR(h.z1 + 0.7, h.z2 - 0.7); if (bunker.B.at(h.f, Math.floor((x - BUX) / BC), Math.floor((z - BUZ) / BC)) !== h.ch) continue; const q = navIdx(N, x, z, h.y); if (q >= 0 && N.g[q] && Math.abs(N.h[q] - h.y) < 0.3 && (!SAFE.bunker || SAFE.bunker.keep[q])) return cellPos(N, q); } return null; };
// ---------- Ablauf: Speicherpunkte, zweimal Durchhalten (Schott, Aufzug)
const bunkerRun = { hold: 0, cp: 0, wave: 0, stage: 0, sn: 0 };
const BCP = [['1W', 1], ['1T', 1], ['0V', 2], ['05', 3], ['06', 4], ['0J', 5], ['0L', 6]];
const BWAVES = [null, [[43, 8], [28, 8], [11, 6]], [[58, 10], [41, 9], [24, 10], [9, 7]]];
let bunkRoots = null, bunkT = 0, bunkOn = null;
const bunkP = new THREE.Vector3();
function bunkerCull() {
  const on = zone === 'bunker'; if (!on && bunkOn === false) return; if (on && (bunkT = (bunkT + 1) % 8) && bunkOn && bunkP.distanceTo(camera.position) < 2) return; bunkOn = on; bunkP.copy(camera.position);
  if (!bunkRoots) { bunkRoots = []; for (const o of scene.children) { if (bunker.old.has(o) || o.isLight || o.isSprite || o.isCamera || o === bunker.tropf || o.userData.hid) continue; const b = new THREE.Box3().setFromObject(o); if (b.isEmpty() || b.min.x < 230 || b.max.x > 380 || b.max.x - b.min.x > 70 || monsters.some(m => m.group === o) || pickups.some(p => p.o === o)) continue; const hi = Object.values(bunker.rooms).filter(h => h.hoch && b.min.x < h.x2 + 0.3 && b.max.x > h.x1 - 0.3 && b.min.z < h.z2 + 0.3 && b.max.z > h.z1 - 0.3 && b.max.y > h.y - 0.1 && b.min.y < h.y + 5.9); bunkRoots.push([o, b, hi]); } }
  const p = camera.position, y0 = BUY + Math.max(0, Math.min(2, Math.floor((p.y - BUY - 0.5) / 3))) * 3; const nah = h => Math.max(h.x1 - p.x, p.x - h.x2, h.z1 - p.z, p.z - h.z2) < 9 && p.y > h.y && p.y < h.y + 6;   // hohe Hallen reichen über zwei Ebenen
  for (const [o, b, hi] of bunkRoots) o.visible = on && b.distanceToPoint(p) < 34 && (b.max.y > y0 - 0.1 && b.min.y < y0 + 2.85 || Math.max(b.min.x - p.x, p.x - b.max.x, b.min.z - p.z, p.z - b.max.z) < 8 || hi.some(nah));
}
function updateBunkerRun(dt) {
  if (bunker.old) bunkerCull();
  if (zone === 'bunker') { const T = bunker.tropf, a = T.geometry.attributes.position; let n = 0; for (const d of bunker.drips) { d.t += dt; if (n > 15 || Math.abs(d.x - player.pos.x) + Math.abs(d.z - player.pos.z) > 16 || Math.abs(d.y1 - player.pos.y) > 1.5) continue; const u = d.t % d.p, y = d.y0 - 4.9 * u * u; if (y > d.y1) a.setXYZ(n++, d.x, y, d.z); } T.geometry.setDrawRange(0, n); a.needsUpdate = true; T.visible = n > 0; } else if (bunker.tropf) bunker.tropf.visible = false;
  if (mapIdx !== 2 || !live()) return; const host = !MP.on || MP.host, r = bunkerAt(player.pos);
  for (const [k, n] of BCP) if (bunkerRun.cp < n && r === k) { const h = bunker.rooms[k], N = NAV.bunker, q = nearestFree(N, navIdx(N, player.pos.x, player.pos.z, player.pos.y)); if (q >= 0 && Math.abs(N.h[q] - h.y) < 0.4) { bunkerRun.cp = n; checkpoint = { pos: cellPos(N, q), yaw: player.yaw, idx: 2 }; } }
  if (bunkerRun.hold <= 0) return;
  bunkerRun.hold -= dt; const w = BWAVES[bunkerRun.stage], k = bunkerRun.wave;
  if (host && k < w.length && bunkerRun.hold < w[k][0]) {
    bunkerRun.wave++; callHorde(w[k][1], ['Der Lärm hat sie geweckt!', 'Da kommen noch mehr!', 'Nicht nachlassen!', 'Gleich geschafft!'][k]);
    if (bunkerRun.stage === 1 && k === 1 || bunkerRun.stage === 2 && k === 2) { const s = hordeSpot(14, 32); if (s) { const m = new Monster(bunkerRun.stage === 1 ? 'contort' : 'dragger', s.pos, { mode: 'lurk' }); m.last.copy(player.pos); m.alert(); if (bunkerRun.stage === 2) message('Da kommt etwas Großes durch die Gänge …'); } }
  }
  const G = bunkerRun.stage === 1 ? bunker.gate : W.liftB.front; bunkerRun.sn -= dt; if (bunkerRun.sn <= 0) { bunkerRun.sn = 5; playAt(new THREE.Vector3(G.x, BUY + 2, G.z), 'daemon_roar_1', 1.1, 18, 1.9); }
  W.gateLampB.flick = bunkerRun.stage === 1 ? 0.8 : W.gateLampB.flick;
  if (bunkerRun.hold <= 0) { bunkerRun.hold = 0; const key = bunkerRun.stage === 1 ? 'S' : 'A'; if (mpOnce(key)) key === 'S' ? W.openSchott() : W.openLiftB(); }
}
