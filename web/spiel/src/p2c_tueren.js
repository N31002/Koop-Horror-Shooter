// ================================================================ TÜREN
// Alle Türen aller Karten. Beim Bauen wird nur vorgemerkt (tuer), nach dem Kollisionsnetz entstehen sie (buildDoors).
// Zu = massiv für Figuren, Kugeln und Blicke. Offen = das Blatt selbst bleibt ein Hindernis.
const doors = [], doorSpec = [], dGrid = new Map(), dInst = [];
let dAct = [], dReg = '';
// [Datei, Teil, Tönung]
const DLEAF = {
  holz: [['door_hr_12'], ['door_hr_13'], ['door_mp_6_loose']], hotel: [['door_1_loose'], ['door_2_loose']], buero: [['door_hr_13']], saal: [['door_2_loose']],
  metall: [['doorway_hr_1', 'metal_door_1'], ['shed_ax_1', 'door_hr_7'], ['doorway_hr_1_wide', 'door_hm_1_piece_2'], ['shed_ax_2', 'door_hr_3']], schwer: [['doorway_hr_1_wide', 'door_hm_1_piece_2']], halle: [['doorway_hr_1_wide', 'door_hm_1_piece_2']], rtx: [['doorway_rtx_1_wide', 'door_rtx_1_piece_2']],
  schuppen: [['shed_ax_1', 'door_hr_7']], tor: [['garage_door_frame_hr_1', 'garage_door_hr_2_piece_2']], roll: [['garage_door_frame_rg_1', 'garage_door_hr_1']],
};
const DSND = { holz: ['door_1_open', 0.7, 1], metall: ['heavy_door_open-close_1', 0.55, 1.25], roll: ['rusty_gate_mx_1', 0.8, 1] };
// p = Mitte der Öffnung am Boden, ax = Wand läuft entlang x, w/h = lichte Maße, t = halbe Wandstärke
function tuer(x, y, z, ax, w, h, style, o = {}) { doorSpec.push({ x, y, z, ax: !!ax, w, h, style, two: o.two ?? w > 1.45, roll: style === 'roll', t: o.t ?? 0.1, off: o.off || 0, sw: o.sw || 0 }); }
const dReach = p => { const z = zoneAt(p); return z === 'forest' ? 'yard' : z; };
// Türblatt: Scharnier bei x = 0, reicht bis x = -1, 1 hoch, mittig auf z = 0
const dTpls = {};
function leafTpl([file, node], roll) {
  const key = file + '/' + (node || ''); if (dTpls[key]) return dTpls[key]; const s = gltfs[file] && gltfs[file].scene, o = s && (node ? s.getObjectByName(node) : s); if (!o) { console.warn('Tür fehlt', key); return null; }
  s.updateMatrixWorld(true); const inv = (node ? o.matrixWorld : s.matrixWorld).clone().invert(), by = new Map(), box = new THREE.Box3();
  o.traverse(m => { if (!m.isMesh) return; const g = m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)); for (const a in g.attributes) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); const k = [].concat(m.material)[0]; (by.get(k) || by.set(k, []).get(k)).push(g.index ? g.toNonIndexed() : g); g.computeBoundingBox(); if (!/handle/.test(m.name)) box.union(g.boundingBox); });
  const W = box.max.x - box.min.x, H = box.max.y - box.min.y, zc = (box.min.z + box.max.z) / 2, parts = [];
  for (const [mat, gs] of by) { const g = gs.length > 1 ? mergeGeometries(gs, false) : gs[0]; g.translate(roll ? -(box.min.x + box.max.x) / 2 : -box.max.x, -box.min.y, -zc); g.scale(1 / W, 1 / H, 1); let q = mat; if (mat.side !== THREE.DoubleSide) { q = mat.clone(); q.side = THREE.DoubleSide; } parts.push([g, q]); }
  return dTpls[key] = { key, parts, n: 0 };
}
const _dm = new THREE.Matrix4(), _dq = new THREE.Quaternion(), _dp = new THREE.Vector3(), _ds = new THREE.Vector3(), _dy = new THREE.Vector3(0, 1, 0);
function buildDoors() {
  const L = doorSpec.map((s, i) => ({ ...s, i })), T = collider.boundsTree, R1 = new THREE.Ray(), hit = (x, y, z, dx, dy, dz) => { R1.origin.set(x, y, z); R1.direction.set(dx, dy, dz); const h = T.raycastFirst(R1, THREE.DoubleSide); return h ? h.distance : 99; };
  for (const s of L) {
    if (s.w === 'mess') {                                                   // fertiges Haus: Öffnung am Netz abmessen
      const dn = hit(s.x, s.y + 1.2, s.z, 0, -1, 0); if (dn < 3) s.y = s.y + 1.2 - dn; const m = (sg, h) => hit(s.x, s.y + h, s.z, s.ax ? sg : 0, 0, s.ax ? 0 : sg), a = Math.min(m(1, 0.4), m(1, 1.2), m(1, 1.7)), b = Math.min(m(-1, 0.4), m(-1, 1.2), m(-1, 1.7)), u = hit(s.x, s.y + 1.2, s.z, 0, 1, 0) + 1.2;
      if (a + b > 3.6 || u > 3.6) { console.warn('Türöffnung nicht gefunden', s.x, s.z, a + b, u); continue; } const c = (a - b) / 2; if (s.ax) s.x += c; else s.z += c; s.w = a + b; s.h = u; s.two = s.w > 1.45;
    }
    const d = { i: doors.length, x: s.x, y: s.y, z: s.z, alongX: s.ax, w: s.w, h: s.h, t: s.t, roll: s.roll, style: s.style, reg: dReach(s), open: 0, target: 0, swing: 1, fast: 0, bash: 0, shake: 0, ang: {}, leaves: [], sw: s.sw, locked: false, skip: false, moved: true };
    const st = DLEAF[s.style] || DLEAF.holz, pickL = st[Math.floor(Math.abs(Math.sin(s.x * 12.9 + s.z * 78.2 + s.y) * 4375.5)) % st.length];
    for (const sd of s.roll ? [0] : s.two ? [1, -1] : [1]) { const tp = leafTpl(pickL, s.roll); if (tp) d.leaves.push({ s: sd, w: s.roll ? s.w : s.two ? s.w / 2 : s.w, tp, reg: d.reg, k: 0, hx: 0, hz: 0, dx: 0, dz: 0 }); }
    const hw = s.w / 2 + 0.02; d.box = new THREE.Box3(new THREE.Vector3(s.x - (s.ax ? hw : 0.12), s.y - 0.4, s.z - (s.ax ? 0.12 : hw)), new THREE.Vector3(s.x + (s.ax ? hw : 0.12), s.y + s.h + 0.3, s.z + (s.ax ? 0.12 : hw)));
    doors.push(d); for (let i = Math.floor((s.x - 3) / 6); i <= Math.floor((s.x + 3) / 6); i++) for (let j = Math.floor((s.z - 3) / 6); j <= Math.floor((s.z + 3) / 6); j++) { const k = i * 100003 + j, l = dGrid.get(k); l ? l.push(d) : dGrid.set(k, [d]); }
  }
  // je Türmodell und Karte ein Sammelobjekt: wenige Zeichenaufrufe
  const G = new Map(); for (const d of doors) for (const l of d.leaves) { const k = d.reg + l.tp.key; (G.get(k) || G.set(k, []).get(k)).push(l); }
  for (const ls of G.values()) { const ms = ls[0].tp.parts.map(([g, m]) => { const im = new THREE.InstancedMesh(g, m, ls.length); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.userData.dyn = im.userData.noCollide = true; scene.add(im); dInst.push([ls[0].reg, im]); return im; }); ls.forEach((l, i) => { l.k = i; l.ms = ms; }); }
  for (const d of doors) poseDoor(d);
}
const dSmooth = k => k * k * (3 - 2 * k);
function poseDoor(d) {
  const e = dSmooth(d.open), jit = d.shake > 0 ? Math.sin(d.shake * 70) * 0.035 * Math.min(1, d.shake * 5) : 0, A = d.ang[d.swing] || 95 * DEG, n = d.alongX ? d.swing : -d.swing, off = d.t * e * n;
  for (const l of d.leaves) {
    if (d.roll) { l.hx = d.x; l.hz = d.z; _dp.set(d.x, d.y + e * (d.h - 0.14), d.z); _dq.setFromAxisAngle(_dy, d.alongX ? 0 : -Math.PI / 2); _dp.x += d.alongX ? 0 : jit; _dp.z += d.alongX ? jit : 0; }
    else {
      const r = (d.alongX ? 0 : -Math.PI / 2) + (l.s < 0 ? Math.PI : 0) + (e * A * d.swing + jit) * l.s; l.hx = d.x + (d.alongX ? l.s * d.w / 2 : off); l.hz = d.z + (d.alongX ? off : l.s * d.w / 2); l.dx = -Math.cos(r); l.dz = Math.sin(r);
      _dp.set(l.hx, d.y + 0.015, l.hz); _dq.setFromAxisAngle(_dy, r);
    }
    _dm.compose(_dp, _dq, _ds.set(l.w - 0.01, d.roll ? d.h * (1 - e) + 0.14 * e : d.h - 0.025, 1)); for (const m of l.ms) { m.setMatrixAt(l.k, _dm); m.instanceMatrix.needsUpdate = true; }
  }
  if (d.it) { const l = d.leaves[0], c = d.it.sphere.center; if (d.open > 0.9 && l && !d.roll) c.set(l.hx + l.dx * l.w * 0.6, d.y + 1.15, l.hz + l.dz * l.w * 0.6); else c.set(d.x, d.y + 1.15, d.z); }
}
// Wie weit geht das Blatt auf, bis es an Wand oder Möbel stößt?
function doorAngle(d, sw) {
  if (d.ang[sw]) return d.ang[sw]; const R1 = new THREE.Ray(), n = d.alongX ? sw : -sw; let a = 60;
  const free = g => { for (const l of d.leaves) { const r = (d.alongX ? 0 : -Math.PI / 2) + (l.s < 0 ? Math.PI : 0) + g * DEG * sw * l.s, dx = -Math.cos(r), dz = Math.sin(r), hx = d.x + (d.alongX ? l.s * d.w / 2 : d.t * n), hz = d.z + (d.alongX ? d.t * n : l.s * d.w / 2); for (const y of [0.35, 0.9, 1.5, 2]) { if (y > d.h) continue; R1.origin.set(hx + dx * 0.1, d.y + y, hz + dz * 0.1); R1.direction.set(dx, 0, dz); const h = collider.boundsTree.raycastFirst(R1, THREE.DoubleSide); if (h && h.distance < l.w - 0.1) return false; } } return true; };
  for (let g = 68; g <= 164; g += 6) { if (!free(g)) break; a = g; } return d.ang[sw] = a * DEG;
}
// Seite, zu der die Tür aufgeht: weg von dem, der sie öffnet
const doorAway = (d, p) => (d.alongX ? Math.sign(d.z - p.z) : -Math.sign(d.x - p.x)) || 1;
function doorOpen(d, p, fast) {
  if (d.target) return; if (d.open < 0.02) { let s = d.sw || doorAway(d, p); if (!d.sw && !d.roll && doorAngle(d, s) < 80 * DEG && doorAngle(d, -s) > doorAngle(d, s)) s = -s; d.swing = s; } if (!d.roll) doorAngle(d, d.swing); d.target = 1; d.fast = fast ? 1 : 0; d.bash = 0; doorSound(d, fast);
}
const dKind = d => d.roll || d.style === 'tor' ? 'roll' : ['holz', 'hotel', 'buero', 'saal'].includes(d.style) ? 'holz' : 'metall';
function doorSound(d, fast, k = 1) { const s = fast ? ['heavy_door_open-close_1', 1, 1.35] : DSND[dKind(d)]; playAt(_dp.set(d.x, d.y + 1.2, d.z).clone(), s[0], s[1] * k, 3.5, s[2] * rnd(0.93, 1.07)); }
const doorIn = (d, p, r) => p.y > d.box.min.y - 1 && p.y < d.box.max.y && p.x > d.box.min.x - r && p.x < d.box.max.x + r && p.z > d.box.min.z - r && p.z < d.box.max.z + r;
function doorUse(d) {
  if (d.open < 0.5 && !d.target) return doorOpen(d, player.pos);
  if (d.target) { if (doorIn(d, player.pos, RADIUS) || mates().some(m => doorIn(d, m.pos, RADIUS)) || monsters.some(m => m.alive() && doorIn(d, m.pos, 0.4))) return message('Da steht noch jemand in der Tür.', 2); d.target = 0; d.fast = 0; doorSound(d, 0, 0.9); }
}
function setupDoors() {
  for (const d of doors) { const o = new THREE.Object3D(); o.position.set(d.x, d.y + 1.15, d.z); scene.add(o); const big = d.roll || d.style === 'tor', nm = big ? 'Tor' : 'Tür'; d.it = addInteract(o, () => d.target ? nm + ' schließen' : nm + ' öffnen', () => doorUse(d), { range: big ? 3 : 2.3, radius: big ? 1.1 : 0.55 }); d.it.door = d.i; }
}
function updateDoors(dt) {
  const reg = dReach(player.pos); if (reg !== dReg) { dReg = reg; dAct = doors.filter(d => d.reg === reg); for (const [r, m] of dInst) m.visible = r === reg; }
  for (const d of dAct) {
    if (d.bash > 0 && !d.target) d.bash = Math.max(0, d.bash - dt * 0.25); if (d.open === d.target && d.shake <= 0) continue;
    const was = d.open, sp = d.fast ? 6 : d.roll ? 0.75 : d.style === 'tor' ? 1.1 : 2.2; d.open += THREE.MathUtils.clamp(d.target - d.open, -sp * dt, sp * dt); d.shake = Math.max(0, d.shake - dt); poseDoor(d);
    // wird das Blatt fest, während jemand darin steht, gilt es erst, wenn er heraus ist
    if (was <= 0.95 && d.open > 0.95 && leafHits(d, player.pos, RADIUS)) d.skip = true; if (was >= 0.6 && d.open < 0.6 && doorIn(d, player.pos, RADIUS)) d.skip = true;
  }
  for (const d of doorsNear(player.pos.x, player.pos.z)) if (d.skip && !(d.open > 0.6 ? leafHits(d, player.pos, RADIUS) : doorIn(d, player.pos, RADIUS))) d.skip = false;
}
const NODOORS = [], doorsNear = (x, z) => dGrid.get(Math.floor(x / 6) * 100003 + Math.floor(z / 6)) || NODOORS;
function leafHits(d, p, r) { if (d.roll) return false; for (const l of d.leaves) { const u = THREE.MathUtils.clamp((p.x - l.hx) * l.dx + (p.z - l.hz) * l.dz, 0, l.w), x = p.x - l.hx - l.dx * u, z = p.z - l.hz - l.dz * u; if (x * x + z * z < (r + 0.03) * (r + 0.03)) return true; } return false; }
// offene Blätter schieben den Spieler sanft weg (vor den Wänden, damit Wände immer gewinnen)
function pushLeaves(sg, radius, height) {
  for (const d of doorsNear(sg.start.x, sg.start.z)) {
    if (d.open < 0.95 || d.skip || d.roll || d.ang[d.swing] < 80 * DEG) continue; const by = sg.start.y - radius; if (by > d.y + d.h || by + height < d.y) continue;
    for (const l of d.leaves) { const u = THREE.MathUtils.clamp((sg.start.x - l.hx) * l.dx + (sg.start.z - l.hz) * l.dz, 0, l.w), x = sg.start.x - l.hx - l.dx * u, z = sg.start.z - l.hz - l.dz * u, q = Math.hypot(x, z), rr = radius + 0.03; if (q < rr && q > 1e-4) { const k = (rr - q) / q; sg.start.x += x * k; sg.end.x += x * k; sg.start.z += z * k; sg.end.z += z * k; } }
  }
}
function pushDoors(sg, radius, height, isPlayer) { for (const d of doorsNear(sg.start.x, sg.start.z)) if (d.open < (d.roll ? 0.8 : 0.6) && !(isPlayer && d.skip)) pushOutOfBox(sg, d.box, radius, height); }
// Strahl gegen alle Türblätter der Karte
function doorRay(r, max = 1e9) {
  let best = null; const o = r.origin, v = r.direction;
  for (const d of dAct) {
    const cx = d.x - o.x, cz = d.z - o.z, t0 = cx * v.x + cz * v.z, R0 = d.w + 0.4; if (t0 < -R0 || t0 - R0 > max || cx * cx + cz * cz - t0 * t0 / Math.max(1e-6, v.x * v.x + v.z * v.z) > R0 * R0) continue;
    const lift = d.roll ? dSmooth(d.open) * (d.h - 0.12) : 0;
    for (const l of d.leaves) {
      const ax = d.roll ? (d.alongX ? 1 : 0) : l.dx, az = d.roll ? (d.alongX ? 0 : 1) : l.dz, nx = -az, nz = ax, dn = v.x * nx + v.z * nz; if (Math.abs(dn) < 1e-6) continue;
      const t = ((l.hx - o.x) * nx + (l.hz - o.z) * nz) / dn; if (t < 0.01 || t > max) continue; const y = o.y + v.y * t - d.y; if (y < lift || y > d.h) continue;
      const u = (o.x + v.x * t - l.hx) * ax + (o.z + v.z * t - l.hz) * az; if (d.roll ? Math.abs(u) > d.w / 2 : u < 0 || u > l.w) continue;
      max = t; best = { distance: t, door: d, face: { normal: new THREE.Vector3(nx, 0, nz) }, point: new THREE.Vector3(o.x + v.x * t, o.y + v.y * t, o.z + v.z * t) };
    }
  }
  return best;
}
// Erster Treffer in der Welt, Türen eingeschlossen
function castWorld(r) { const h = collider.boundsTree.raycastFirst(r, THREE.DoubleSide); return doorRay(r, h ? h.distance : 1e9) || h; }
// Gegner an einer geschlossenen Tür: sie hämmern dagegen, bis sie auffliegt. Wer nur umherstreift, drückt sie langsam auf.
function doorPush(m, dt) {
  if (m.ghost || m.climb || m.enter || m.state === 'idle' || m.state === 'hang') return;
  for (const d of doorsNear(m.pos.x, m.pos.z)) {
    if (d.target || d.open > 0.5 || !doorIn(d, m.pos, Math.min(m.cfg.radius, 0.5) + 0.3)) continue; const n = d.alongX ? [0, Math.sign(d.z - m.pos.z)] : [Math.sign(d.x - m.pos.x), 0]; if (Math.sin(m.dir) * n[0] + Math.cos(m.dir) * n[1] < 0.45) continue;
    m.stuckT = 0; if (m.cfg.z) m.doorT = 0.12; const hot = m.state === 'chase' || m.state === 'attack', was = d.bash; d.bash += dt * (hot ? (m.cfg.z ? 1 : 2) : 1.2) + dt * 0.25; d.bashN = (d.bashN || 0) - dt;
    if (hot && d.bashN <= 0) { d.bashN = rnd(0.35, 0.6); d.shake = 0.3; playAt(_dp.set(d.x, d.y + 1.2, d.z).clone(), dKind(d) === 'holz' ? 'blunt_hit_body' : 'blunt_hit_metal', 0.9, 4, rnd(0.55, 0.75)); }
    if (d.bash > (hot ? 3.4 : 1.4)) doorOpen(d, m.pos, hot); return;
  }
}
// Mehrspieler: Zustand der Türen einer Karte als kurze Zeichenkette
function doorsPack() { let s = dReg + ':', q = 0, n = 0; for (const d of dAct) { q = q * 2 + (d.target ? 1 : 0); if (++n === 4) { s += q.toString(16); q = n = 0; } } return n ? s + (q << (4 - n)).toString(16) : s; }
function doorsUnpack(s) {
  if (typeof s !== 'string' || s.length > 90 || !s.startsWith(dReg + ':')) return; const h = s.slice(dReg.length + 1); if (h.length !== Math.ceil(dAct.length / 4) || /[^0-9a-f]/.test(h)) return;
  dAct.forEach((d, i) => { const t = parseInt(h[i >> 2], 16) >> (3 - (i & 3)) & 1; if (d.target === t || performance.now() - (d.mpT || 0) < 1200) return; if (t) doorOpen(d, player.pos, 1); else { d.target = 0; d.fast = 1; doorSound(d, 1); } });
}
