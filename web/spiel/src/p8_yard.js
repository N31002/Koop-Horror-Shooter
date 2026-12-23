
// ================================================================ INDUSTRIEGEBIET: ein fester Weg von Süden nach Norden, 4-m-Raster mit zwei Ebenen
// Start → Verladung → Westgasse → Dächer → Absprung → großer Hof → (Lager 9 oder Umgehung) → Oststraße → Pumpenhaus → Laufsteg → Absprung → Nordhof
const YM = [], YL = [];
{
  const g = Array.from({ length: 60 }, () => Array(34).fill(' ')), l = Array.from({ length: 60 }, () => Array(34).fill(0));
  const box = (ch, c0, r0, c1, r1, h = 0) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { g[r][c] = ch; l[r][c] = h; } };
  box('.', 14, 24, 20, 29); box('.', 21, 27, 23, 29);                              // Zufahrt mit Nische
  box('F', 8, 24, 13, 28); box('.', 5, 22, 7, 28); box('E', 1, 24, 4, 27); box('.', 4, 19, 6, 23);   // Verladung, Westgasse, Schlosserei
  box('.', 4, 17, 5, 18, 's'); box('.', 2, 12, 8, 16, 1); box('.', 2, 10, 3, 11, 1); box('.', 9, 14, 12, 15, 1);   // Treppe, Dächer, Laufsteg
  box('.', 13, 11, 20, 19); box('K', 13, 7, 18, 10);                                // großer Hof, Depot
  box('.', 21, 14, 22, 16); box('G', 23, 13, 30, 19); box('.', 18, 20, 20, 22); box('.', 21, 21, 32, 22);   // Weg A durch Lager 9, Weg B außen herum
  box('.', 31, 7, 32, 22); box('D', 25, 8, 30, 11); box('.', 22, 10, 24, 12);       // Oststraße, Pumpenhaus, Hinterhof
  box('.', 22, 8, 23, 9, 's'); box('.', 19, 6, 28, 7, 1);                           // Treppe, oberer Laufsteg
  box('.', 8, 1, 25, 5); box('.', 12, 0, 21, 0); box('A', 2, 0, 7, 5); box('B', 26, 0, 31, 4);              // Nordhof mit zwei Hallen
  // Süden (X = eigenes Gebäude aus dem Baukasten)
  box('.', 14, 30, 20, 33); box('X', 21, 30, 29, 36); box('.', 17, 37, 32, 46); box('.', 13, 40, 14, 41); box('.', 14, 42, 15, 44); box('.', 16, 43, 16, 44); box('.', 1, 37, 12, 46); box('.', 6, 47, 7, 47);
  box('X', 2, 48, 11, 55); box('.', 12, 47, 15, 57); box('X', 16, 48, 23, 57); box('.', 24, 50, 32, 58); box('X', 30, 56, 32, 58); box('X', 25, 47, 32, 49);
  for (const a of g) YM.push(a.join('')); for (const a of l) YL.push(a);
}
const YD = [['v',14,25,'g'],['v',8,26,'d'],['v',5,25,'d'],['h',16,11,'d'],['v',23,14,'g'],['v',31,17,'d'],['v',31,9,'d'],['v',25,10,'d'],['v',8,1,'d'],['v',8,4,'d'],['v',26,1,'d'],['v',26,3,'d']];
// Kanten, an denen man hinunterspringen kann (und nicht wieder hoch)
const YDROP = new Set(['v13,14', 'v13,15', 'h19,6', 'h20,6', 'h21,6']), YUP = 3;

const YX = -68, YZ = -24, YT = 4, YW = 34, YH = 60;
// Bodenhöhe: Ebene 0 oder 3 m, Treppen steigen über zwei Felder nach Norden an
function yardH(x, z) {
  const c = Math.floor((x - YX) / YT), fr = (z - YZ) / YT, r = Math.floor(fr), l = YL[r] && YL[r][c]; if (!l) return 0; if (l !== 's') return l * YUP;
  let n = r; while (YL[n - 1] && YL[n - 1][c] === 's') n--; let b = r; while (YL[b + 1] && YL[b + 1][c] === 's') b++; return YUP * (1 - (fr - n) / (b - n + 1));
}
// Abschnitt des Weges (für Fortschritt, Fundorte und Gegner)
const YZONES = [[-6, 24, 50, 32, 58], [-5, 16, 48, 23, 57], [-4, 2, 47, 15, 57], [-3, 1, 37, 15, 46], [-2, 16, 37, 32, 49], [-1, 21, 30, 29, 36], [0, 14, 30, 20, 33], [1, 8, 24, 13, 28], [2, 1, 17, 7, 28], [3, 2, 10, 12, 16], [4, 13, 7, 20, 19], [5, 18, 13, 30, 22], [6, 31, 7, 32, 22], [7, 22, 8, 30, 12], [8, 19, 6, 28, 7], [9, 0, 0, 33, 5]];
function yardZone(x, z) { const c = Math.floor((x - YX) / YT), r = Math.floor((z - YZ) / YT); for (const [n, a, b, d, e] of YZONES) if (c >= a && c <= d && r >= b && r <= e) return n; return -99; }
const yt = (c, r) => (YM[r] || '')[c] || ' ', ypos = (c, r) => [YX + (c + 0.5) * YT, YZ + (r + 0.5) * YT];
const yard = { t: yt, spots: [], plain: [], halls: {}, tiles: [], fires: [] };
// ---------- Bausatz: Teile sammeln und je Material/Abschnitt zusammenfassen (wenige Zeichenaufrufe)
const bakeList = [];
function kit(name, x, y, z, rot = 0, o = {}) {
  const g = gltfs[name]; if (!g) { console.warn('fehlt', name); return null; }
  const c = g.scene.clone(true); c.position.set(x, y, z); c.rotation.y = rot * DEG; if (o.s) typeof o.s === 'number' ? c.scale.setScalar(o.s) : c.scale.set(...o.s);
  if (o.fix) o.fix(c); c.updateMatrixWorld(true);
  c.traverse(m => { if (m.isMesh && m.visible) bakeList.push([m, o.collide !== false, o.cast !== false]); });
  return c;
}
function bakeKit() {
  const groups = new Map(), v = new THREE.Vector3();
  for (const [m, col, cast] of bakeList) {
    v.setFromMatrixPosition(m.matrixWorld); const mt = m.material, src = mt.map ? (mt.map.source.data && mt.map.source.data.src || mt.map.source.uuid) : mt.uuid;
    const k = [mt.polygonOffset ? mt.uuid : src, mt.name, mt.type, mt.transparent, mt.alphaTest, mt.side, mt.color && mt.color.getHexString(), mt.map ? mt.map.repeat.x + '/' + mt.map.repeat.y : '', col, cast, (bauIn(v.x, v.z, -0.3) || {}).id || '', ...(v.x > 200 && v.x < 500 ? [Math.floor((v.y - BUY + 0.1) / 3), Math.floor(v.x / 14), Math.floor(v.z / 14)] : [Math.floor(v.x / 34), Math.floor((v.z + 24) / 30)])].join('|');
    if (!groups.has(k)) groups.set(k, { mt, col, cast, l: [] });
    let g = m.geometry.clone(); for (const a in g.attributes) if (a !== 'position' && a !== 'normal' && a !== 'uv') g.deleteAttribute(a);
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals(); g.morphAttributes = {}; g.applyMatrix4(m.matrixWorld); groups.get(k).l.push(g);
  }
  for (const { mt, col, cast, l } of groups.values()) {
    const m = new THREE.Mesh(mergeGeometries(l, false), mt); m.castShadow = cast && !mt.transparent; m.receiveShadow = true; scene.add(m); m.updateMatrixWorld(true); if (col) statics.push(m);
    m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, cb = bb.getCenter(v), bi = bauIn(cb.x, cb.z, -0.3); m.userData.cull = bi && bb.min.x > bi.x + 0.1 && bb.max.x < bi.x + bi.w * BC - 0.1 && bb.min.z > bi.z + 0.1 && bb.max.z < bi.z + bi.h * BC - 0.1 ? bi : true; if (m.userData.cull !== true) m.castShadow = false;
  }
  yard.baked = groups.size; bakeList.length = 0;
}
// Alles, was seit n0 fest in die Szene gestellt wurde, ebenfalls zusammenfassen (bewegliche Teile ausgenommen)
function bakeSince(old, keep) {
  const moving = new Set(keep.filter(Boolean)); for (const m of mounts) if (!m.done) moving.add(m.o); for (const L of lamps) moving.add(L.sprite);
  for (const o of scene.children.slice()) {
    if (old.has(o) || o.isSprite || o.isInstancedMesh || o.isLight || o.isPoints || o.isCamera || moving.has(o) || o.userData.dyn) continue;
    let ok = true, n = 0; o.traverse(m => { if (moving.has(m) || m.isSprite || m.isLight || m.isInstancedMesh || m.isSkinnedMesh || m.userData.bau || m.isMesh && (Array.isArray(m.material) || m.material.vertexColors || m.userData.noCollide)) ok = false; if (m.isMesh) n++; });
    if (!ok || !n) continue; o.updateMatrixWorld(true); const i = statics.indexOf(o);
    o.traverse(m => { if (m.isMesh && m.visible) bakeList.push([m, i >= 0 && !m.userData.foliage, m.castShadow]); });
    scene.remove(o); if (i >= 0) statics.splice(i, 1);
  }
  bakeKit();
}
// ---------- Feuertonne
let flameTex = null;
function flames() {
  return flameTex ||= [0, 1, 2, 3].map(() => {
    const c = document.createElement('canvas'); c.width = 24; c.height = 32; const x = c.getContext('2d');
    for (const [col, k] of [['#c23a08', 1], ['#ff8a18', 0.72], ['#ffe07a', 0.4]]) { x.fillStyle = col; for (let i = 0; i < 24; i++) { const e = 1 - Math.abs(i - 11.5) / 12, h = Math.max(0, (e * 30 * k) * (0.55 + 0.45 * zufall())); x.fillRect(i, 32 - h, 1, h); } }
    const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t;
  });
}
function fireBarrel(x, z) {
  const y0 = groundY(x, z); place('metal_barrel_hr_3', [x, y0, z], R(0, 360));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flames()[0], transparent: true, depthWrite: false, fog: true, color: 0xffd0a0 })); s.center.set(0.5, 0); s.position.set(x, y0 + 0.92, z); s.scale.set(0.55, 0.7, 1); scene.add(s);
  lamp([x, y0 + 1.5, z], 0xff7a24, 9, 11, { glow: 1.5, flick: 0.22 }); yard.fires.push(s);
}
// Hof und Wald blenden sich gegenseitig aus, solange man den anderen Teil gar nicht sehen kann (spart viel Rechenzeit)
let cullW = null, cullF = null, cullY = null, cullT = 0, cullL = null;
function updateCull() {
  const inW = player.pos.x < 200, f = inW && player.pos.z < 6, y = inW && player.pos.z > -60;
  // was im Nebel verschwindet oder im Inneren eines fernen Hauses steht, wird nicht gezeichnet
  cullT = (cullT + 1) % 12; if (y && !cullT) {
    if (!cullL) { cullL = []; for (const o of W.yardRoots) if (o.isMesh && o.userData.cull) cullL.push([o, o.geometry.boundingBox, o.userData.cull]); else if (!o.isLight && !o.userData.bau && !o.isSprite && o !== sky) { const b = new THREE.Box3().setFromObject(o); if (!b.isEmpty() && b.max.x - b.min.x < 90) cullL.push([o, b, true]); } for (const B of bauten) if (B.inner && B.z > -24) for (const m of B.inner) cullL.push([m, null, B]); }
    const p = camera.position; for (const [o, b, B] of cullL) o.visible = B !== true ? p.x > B.x - 15 && p.x < B.x + B.w * BC + 15 && p.z > B.z - 15 && p.z < B.z + B.h * BC + 15 : b.distanceToPoint(p) < 72;
  }
  if (f && cullT === 6) {
    if (!cullW) { cullW = []; const inner = new Map(); for (const B of bauten) if (B.inner && B.z < -24 && B.x < 200) for (const m of B.inner) inner.set(m, B); for (const o of W.forestRoots) { if (inner.has(o)) { cullW.push([o, null, inner.get(o)]); continue; } if (o.isLight || o.isSprite || o === sky || o.userData.hid) continue; if (o.isInstancedMesh) { cullW.push([o, new THREE.Box3().setFromObject(o), null]); continue; } const b = new THREE.Box3().setFromObject(o); if (!b.isEmpty() && b.max.x - b.min.x < 90) cullW.push([o, b, null]); } }
    const p = camera.position, lim = p.z < -30 ? 63 : 55; for (const [o, b, B] of cullW) o.visible = B ? p.x > B.x - 24 && p.x < B.x + B.w * BC + 24 && p.z > B.z - 24 && p.z < B.z + B.h * BC + 24 : b.distanceToPoint(p) < (o.userData.veg ? 34 : lim);
  }
  if (f !== cullF) { cullF = f; if (!f || !cullW) for (const o of W.forestRoots) if (!o.userData.hid) o.visible = f; } if (y !== cullY) { cullY = y; for (const o of W.yardRoots) o.visible = y && !o.userData.hid; }
}
function updateFires(t) { updateCull(); if (player.pos.x > 200) return; yard.fires.forEach((s, i) => { const k = Math.floor(t * 9 + i * 1.7); s.material.map = flames()[k % 4]; s.scale.set(0.5 + 0.08 * Math.sin(t * 13 + i), 0.66 + 0.14 * Math.sin(t * 9 + i * 2), 1); }); }

// ---------- Hallen: Stil, Dach und Einrichtung
const YHALL = {
  A: { style: 'rtx', floor: 'kit', name: 'GALERIE' }, B: { style: 'rg', floor: 'concrete_tx_2', name: 'TURBINENHAUS' }, D: { style: 'hr', floor: 'tiles_floor_3', name: 'PUMPENHAUS' },
  E: { style: 'hr', floor: 'tiles_floor_3', name: 'SCHLOSSEREI' }, F: { style: 'hs', floor: 'concrete_7', name: 'VERLADUNG' }, G: { style: 'rg', floor: 'concrete_tx_2', name: 'LAGER 9' }, K: { style: 'hs', floor: 'concrete_tx_2', name: 'DEPOT' },
};
const openLeaf = a => c => c.traverse(o => { const m = /piece_(\d)/.exec(o.name || ''); if (m && !o.isMesh || m && o.parent === c.children[0] || m) o.rotation.y = (m[1] === '1' ? -1 : 1) * a * DEG; });
const LOW = { hr: [['wall_hr_1', 34], ['wall_hr_15', 12], ['windows_hr_1', 14], ['window_hr_1', 10], ['doorway_hr_1', 6], ['garage_door_frame_hr_2', 11], ['wall_hr_1_hole_1', 2]], hs: [['wall_hs_1', 36], ['wall_hs_15', 12], ['windows_hs_1', 14], ['window_hs_1', 12], ['garage_door_frame_hs_2', 12]], rg: [['wall_rg_1', 40], ['wall_rg_15', 8], ['windows_rg_1', 14], ['window_rg_1', 12], ['doorway_rg_2_wide', 6], ['garage_door_frame_rg_2', 9]] };
const pickW = l => { let k = R(0, l.reduce((s, a) => s + a[1], 0)); for (const a of l) if ((k -= a[1]) <= 0) return a[0]; return l[0][0]; };

function buildYard() {
  const old = new Set(scene.children);
  // Jedes Spiel etwas anders: beide Wege nach Osten offen oder einer davon versperrt
  yard.way = window.__way ?? [0, 1, 2][(zufall() * 3) | 0]; const YDx = YD.filter(d => !(yard.way === 1 && d[1] === 23 && d[2] === 14));
  const doorAt = new Map(); for (const [k, c, r, g] of YDx) { doorAt.set(k + c + ',' + r, [g, 0]); if (g === 'g') doorAt.set(k + (k === 'h' ? c + 1 : c) + ',' + (k === 'v' ? r + 1 : r), [g, 1]); }
  for (let r = 0; r < YH; r++) for (let c = 0; c < YW; c++) if (yt(c, r) === '.') yard.tiles.push([c, r]);
  const isGateRow = (k, c, r) => k === 'h' && r === 0 && c >= 15 && c <= 18;
  const blockStyle = (c, r) => { const h = Math.abs(Math.sin(Math.floor(c / 5) * 12.99 + Math.floor(r / 4) * 78.23) * 43758.5) % 1; return h < 0.42 ? 'hr' : h < 0.75 ? 'hs' : 'rg'; };
  const edges = []; yard.edges = edges; const lv = (c, r) => yt(c, r) === '.' ? (YL[r][c] === 's' ? 's' : YL[r][c]) : 0, rails = yard.rails = [];
  // ---------- Kanten → Wände. Jede Wand hat zusätzlich eine massive 9 m hohe Sperre: kein Durchkommen, kein Drüberklettern
  const wallEdge = (k, c, r) => {
    const A = k === 'h' ? yt(c, r - 1) : yt(c - 1, r), Bt = yt(c, r), north = k === 'h' && r === 0;
    { const la = k === 'h' ? lv(c, r - 1) : lv(c - 1, r), lb = lv(c, r), x = YX + (k === 'h' ? c + 0.5 : c) * YT, z = YZ + (k === 'v' ? r + 0.5 : r) * YT, along = k === 'h';
      // Dachkante: zur Straße Stützmauer, oben Geländer – an Absprungstellen nur ein gelber Streifen
      if (la !== 's' && lb !== 's' && (la === 1 || lb === 1) && la !== lb && (A === '.' || A === ' ') && (Bt === '.' || Bt === ' ')) {
        const open = A === '.' && Bt === '.', up = la === 1 ? -1 : 1, drop = YDROP.has(k + c + ',' + r), rot = along ? (up > 0 ? 180 : 0) : (up > 0 ? -90 : 90), st = blockStyle(c, r), nx = along ? 0 : up, nz = along ? up : 0;
        if (open) kit('wall_' + st + '_1', x, 0, z, rot); rails.push({ k, c, r, x, z, along, up, drop, open });
        if (drop) { slab(x + nx * 0.16, YUP + 0.012, z + nz * 0.16, along ? 4 : 0.3, 0.02, along ? 0.3 : 4, 'concrete_7', { tint: 0xd8a818, collide: false, cast: false }); return; }
        const tall = !open && Math.abs(Math.sin(Math.floor(c / 3) * 7.7 + Math.floor(r / 3) * 3.1 + (along ? 1 : 0))) < 0.45; if (along) boundary(x - 2, z - 0.12, x + 2, z + 0.12, 12); else boundary(x - 0.12, z - 2, x + 0.12, z + 2, 12);
        if (tall) { kit(R() < 0.5 ? 'windows_' + st + '_1' : 'wall_' + st + '_1', x, YUP, z, along ? (up > 0 ? 0 : 180) : (up > 0 ? 90 : -90)); return; }
        for (const y of [0.55, 1.05]) slab(x, YUP + y, z, along ? 4 : 0.05, 0.05, along ? 0.05 : 4, 'metal_floor_2', { tint: 0x5a4a3a, collide: false }); for (const u of [-1.96, 0]) slab(x + (along ? u : 0), YUP + 0.53, z + (along ? 0 : u), 0.06, 1.06, 0.06, 'metal_floor_2', { tint: 0x5a4a3a, collide: false }); slab(x, YUP + 0.06, z, along ? 4 : 0.22, 0.12, along ? 0.22 : 4, 'concrete_7', { tint: 0x8a8070, collide: false });
        return;
      } }
    if (A === 'X' || Bt === 'X') return;
    if (A === Bt && !(north && A === ' ' && c > 1 && c < 32) || isGateRow(k, c, r)) return;
    const x = YX + (k === 'h' ? c + 0.5 : c) * YT, z = YZ + (k === 'v' ? r + 0.5 : r) * YT, along = k === 'h';
    // Vorderseite zeigt zum Hof, sonst in die Halle
    const toB = Bt === '.' ? true : A === '.' ? false : Bt !== ' ', rot = along ? (toB ? 0 : 180) : (toB ? 90 : -90), nx = along ? 0 : (toB ? 1 : -1), nz = along ? (toB ? 1 : -1) : 0;
    const hall = YHALL[A] ? A : YHALL[Bt] ? Bt : null, d = doorAt.get(k + c + ',' + r), box = (a, b) => along ? boundary(x + a, z - 0.2, x + b, z + 0.2, 9) : boundary(x - 0.2, z + a, x + 0.2, z + b, 9);
    let st = hall ? YHALL[hall].style : blockStyle(toB ? (along ? c : c - 1) : c, toB ? (along ? r - 1 : r) : r);
    const e = { k, c, r, x, z, along, rot, nx, nz, hall, st, door: d && d[0], face: (A === '.' && (k === 'h' ? lv(c, r - 1) : lv(c - 1, r))) || (Bt === '.' && lv(c, r)) ? 'roof' : A === '.' || Bt === '.' ? 'yard' : 'hall', plain: false }; edges.push(e);
    if (d) {
      if (d[0] === 'g') {
        if (d[1]) return; const o = 2, gx = along ? x + o : x, gz = along ? z : z + o, s = st === 'rtx' || st === 'rg' ? 'rg' : st;
        kit('garage_door_frame_' + s + '_1', gx, 0, gz, rot, { fix: c0 => { openLeaf(100)(c0); c0.traverse(n => { if (n.name === 'garage_door_hr_1') n.visible = false, n.traverse(q => q.visible = false); }); } });
        if (along) { boundary(gx - 4, gz - 0.2, gx - 2, gz + 0.2, 9); boundary(gx + 2, gz - 0.2, gx + 4, gz + 0.2, 9); } else { boundary(gx - 0.2, gz - 4, gx + 0.2, gz - 2, 9); boundary(gx - 0.2, gz + 2, gx + 0.2, gz + 4, 9); }
        for (const s1 of [1, -1]) { const L = kit('lamp_mx_2_on', gx + nx * 0.22 * s1, 4.6, gz + nz * 0.22 * s1, rot + (s1 < 0 ? 180 : 0), { collide: false }); if (s1 > 0 || R() < 0.5) lamp([gx + nx * 0.6 * s1, 4.4, gz + nz * 0.6 * s1], 0xffb850, s1 > 0 ? 13 : 7, 14, { glow: 1, flick: R() < 0.25 ? 0.4 : 0.03 }); }
      } else {
        const low = st === 'rtx' ? 'doorway_rtx_1_wide' : st === 'hs' ? 'doorway_hs_1_wide' : 'doorway_hr_1_wide'; kit(low, x, 0, z, rot, { fix: openLeaf(105) }); kit('wall_' + st + '_1', x, 3, z, rot); box(-2, -0.86); box(0.86, 2);
        kit('lamp_mx_1_b_on', x + nx * 0.21, 2.95, z + nz * 0.21, rot, { collide: false, s: 1.6 }); lamp([x + nx * 0.5, 2.75, z + nz * 0.5], 0xffc060, 7, 10, { glow: 0.7, flick: R() < 0.3 ? 0.45 : 0.03 });
      }
      return;
    }
    box(-2, 2);
    if (hall) {
      if (st === 'rtx') { const w = A !== ' ' && Bt !== ' ' || R() < 0.3; if (w && R() < 0.7) kit('window_rtx_1', x, 0, z, rot + 90); else kit('wall_rtx_1', x, 0, z, rot); kit('wall_rtx_1', x, 3, z, rot); }
      else if (R() < (e.face === 'yard' ? 0.62 : 0.4)) { kit('wall_' + st + '_1_m_2', x, 0, z, rot); if (e.face !== 'yard') slab(x - nx * 0.3, 3, z - nz * 0.3, along ? 3 : 0.05, 5.4, along ? 0.05 : 3, 'concrete_7', { tint: 0x1a1c20, collide: false, cast: false }); }
      else { kit('wall_' + st + '_1_double', x, 0, z, rot); e.plain = true; }
    } else {
      const low = pickW(LOW[st]); kit(low, x, 0, z, rot); e.plain = low === 'wall_' + st + '_1'; e.low = low;
      const big = R() < 0.16 && e.plain; const u = R(); if (e.plain || low.startsWith('wall_') || u < 0.8) kit(u < 0.62 ? 'wall_' + st + '_1' : 'windows_' + st + '_1', x, 3, z, rot); else kit('wall_' + st + '_1', x, 3, z, rot);
    }
  };
  for (let r = 0; r <= YH; r++) for (let c = 0; c <= YW; c++) { wallEdge('h', c, r); wallEdge('v', c, r); }
  // Pfeiler an allen Ecken: verdecken die Fugen und sind selbst massiv
  for (let r = 0; r <= YH; r++) for (let c = 0; c <= YW; c++) {
    const has = (k, a, b) => edges.some(e => e.k === k && e.c === a && e.r === b), w = has('h', c - 1, r), o = has('h', c, r), n = has('v', c, r - 1), s = has('v', c, r); const cnt = w + o + n + s;
    if (!cnt || (cnt === 2 && (w && o || n && s) && R() < 0.8)) continue; const e = edges.find(e => (e.k === 'h' && e.r === r && (e.c === c || e.c === c - 1)) || (e.k === 'v' && e.c === c && (e.r === r || e.r === r - 1)));
    const st = e.st === 'rtx' ? 'rg' : e.st, x = YX + c * YT, z = YZ + r * YT; if (doorAt.get('h' + c + ',' + r)?.[1] && w && o || doorAt.get('v' + c + ',' + r)?.[1] && n && s) continue;
    kit('pillar_' + st + '_5', x, 0, z, 0, { s: [0.62, 1.01, 0.62] }); boundary(x - 0.31, z - 0.31, x + 0.31, z + 0.31, 9);
  }
  // Außenring als letzte Sicherung
  boundary(-82, YZ - 0.5, -8, YZ + 0.2, 9); boundary(8, YZ - 0.5, 82, YZ + 0.2, 9); boundary(-84, YZ, -YW * 2 - 0.3, YZ + YH * 4 + 2); boundary(YW * 2 + 0.3, YZ, 84, YZ + YH * 4 + 2); boundary(-84, YZ + YH * 4 + 0.3, 84, YZ + YH * 4 + 2);

  // ---------- Dachflächen, Nachbardächer und Treppen
  for (let r = 0; r < YH; r++) for (let c = 0; c < YW; c++) {
    const [x, z] = ypos(c, r), L = YL[r][c];
    if (yt(c, r) === '.' && L === 1) slab(x, YUP - 0.15, z, 4, 0.3, 4, c > 8 ? 'metal_floor_2' : 'concrete_7', { tint: c > 8 ? 0x8a8072 : 0x8f8878, cast: false });
    else if (yt(c, r) === ' ') { let near = 9; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (yt(c + a, r + b) === '.' && YL[r + b][c + a] === 1) near = Math.min(near, Math.max(Math.abs(a), Math.abs(b))); if (near < 4) { slab(x, YUP - 0.17, z, 4, 0.3, 4, 'concrete_7', { tint: 0x5f5a50, collide: false, cast: false }); if (near > 1 && R() < 0.12) kit(RP(['vent_4', 'metal_crate_3']), x, YUP, z, RP([0, 90]), { collide: false, s: 1.6 }); } }
    else if (L === 's' && YL[r - 1][c] !== 's') {   // oberes Treppenfeld: ganze Treppe (8 m lang) auf einmal bauen
      const z0 = z - 2, n = 16; for (let k = 0; k < n; k++) { const h = YUP * (n - k) / n; slab(x, h / 2, z0 + (k + 0.5) * 0.5, 4, h, 0.5, 'concrete_7', { tint: k % 2 ? 0x8a8274 : 0x7d7668, collide: false, cast: false }); }
      const g = new THREE.BufferGeometry(), a = x - 2, b = x + 2, y = YUP; g.setAttribute('position', new THREE.Float32BufferAttribute([a, y, z0, a, 0, z0 + 8, b, 0, z0 + 8, a, y, z0, b, 0, z0 + 8, b, y, z0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); m.visible = false; scene.add(m); m.updateMatrixWorld(true); yard.ramps = [...(yard.ramps || []), m];
    }
  }
  // ---------- Nordtor zum Wald
  for (const s of [-1, 1]) { fenceRun(s * 1.8, -25.5, s * 8.2, -25.5, 'metal'); boundary(s * 1.8, -25.75, s * 8.4, -25.25, 9); boundary(s * 8, -26, s * 8.5, -23.8, 9); place('concrete_fence_hr_1', [s * 8.1, 0, -25], 90, { s: [0.5, 1, 1] }); }
  W.gate = place('metal_fence_hr_1', [0, 0, -25.5], 0, { collide: false });
  W.gateBox = new THREE.Box3(new THREE.Vector3(-1.9, -20, -25.8), new THREE.Vector3(1.9, 9, -25.2)); walls.push(W.gateBox); W.gateOpen = 0;
  W.generator = place('generator_1', [-10.6, 0, -22.6], 0);
  place('pipe_2', [3.2, 0, -25.0], 0, { s: [0.7, 0.55, 0.7] }); W.keypad = deco('keypad_1', [3.2, 1.45, -24.82], 0, { s: 1.4 }); W.gateLamp = lamp([3.2, 2.0, -24.7], 0xff3a2a, 1.5, 3, { glow: 0.35 });
  place('ub_jersey_barrier', [-5.4, 0, -21.6], 4); place('ub_jersey_barrier_broken_center_dirty', [6.2, 0, -21.4], -3);

  // ---------- Hallen
  for (const id in YHALL) {
    let c0 = 99, c1 = -1, r0 = 99, r1 = -1; YM.forEach((l, r) => [...l].forEach((ch, c) => { if (ch === id) { c0 = Math.min(c0, c); c1 = Math.max(c1, c); r0 = Math.min(r0, r); r1 = Math.max(r1, r); } }));
    const X1 = YX + c0 * YT, X2 = YX + (c1 + 1) * YT, Z1 = YZ + r0 * YT, Z2 = YZ + (r1 + 1) * YT, S = YHALL[id], cx = (X1 + X2) / 2, cz = (Z1 + Z2) / 2;
    const h = yard.halls[id] = { id, x1: X1 + 0.2, x2: X2 - 0.2, z1: Z1 + 0.2, z2: Z2 - 0.2, cx, cz, H: 6, spots: [], doors: [], need: [] };
    if (S.floor === 'kit') { for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) { const [x, z] = ypos(c, r); kit(c === c0 + 2 && r === r0 + 2 ? 'floor_ceiling_rtx_3' : 'floor_ceiling_rtx_1', x, -0.05, z, 0, { collide: false }); kit((c + r) % 2 ? 'floor_ceiling_rtx_2' : 'floor_ceiling_rtx_1', x, 6.4, z, 0, { collide: false }); } }
    else {
      slab(cx, 0, cz, X2 - X1, 0.05, Z2 - Z1, S.floor, { tint: 0xc8b898, collide: false, cast: false });
      for (let c = c0; c <= c1; c += 2) { let r = r0; while (r <= r1) { const n = Math.min(4, r1 - r + 1); kit('roof_mh_4_b_' + n, YX + (c + 1) * YT, 6, YZ + (r + n / 2) * YT, 0, { collide: false }); r += n; } }
      for (let r = r0 + 2; r <= r1; r += 2) { const z = YZ + r * YT; for (let x = X1 + 2; x < X2; x += 4) kit('beam_hl_1', x, 6, z, 0, { collide: false, s: [1, 1.4, 1.2] }); if (X2 - X1 > 12) { kit('pillar_rg_5', cx, 0, z, 0, { s: [0.7, 1, 0.7] }); boundary(cx - 0.35, z - 0.35, cx + 0.35, z + 0.35, 9); } }
    }
    for (const e of edges) if (e.door) { const [g, sec] = doorAt.get(e.k + e.c + ',' + e.r); if (sec) continue; const A = e.along ? yt(e.c, e.r - 1) : yt(e.c - 1, e.r), Bt = yt(e.c, e.r); if (A !== id && Bt !== id) continue; const inB = Bt === id, off = g === 'g' ? 2 : 0;
      h.doors.push({ d: e.along ? (inB ? 1 : 3) : (inB ? 2 : 0), p: (e.along ? e.x : e.z) + off, hw: g === 'g' ? 2.4 : 1.5 }); }
    h.walls = [0, 1, 2, 3].map(d => { const alongX = d === 1 || d === 3; return { d, alongX, a: alongX ? h.x1 : h.z1, b: alongX ? h.x2 : h.z2, inw: [-1, 1, 1, -1][d], rot: [-90, 0, 90, 180][d], face: [h.x2, h.z1, h.x1, h.z2][d], busy: h.doors.filter(o => o.d === d).map(o => [o.p - o.hw, o.p + o.hw]) }; });
    h.need = h.doors.map(o => { const w = h.walls[o.d]; return w.alongX ? [o.p, w.face + w.inw * 1.3] : [w.face + w.inw * 1.3, o.p]; });
    roomPlan(h, R);
    if (S.floor !== 'kit' && X2 - X1 > 12) for (let r = r0 + 2; r <= r1; r += 2) h.put(cx, YZ + r * YT, 0.35);
    const s = h.take(3.2, 0.05); if (s) sprayDecal(S.name, s.at(0, 0.02, 3.3), s.rot, { w: 3, color: '#b9ab8a', font: 'bold 90px Impact, sans-serif' });
  }
  furnishHalls(); dressYard(edges, doorAt); buildSouth(); seed = 145755870; // Wald unabhängig von der Hof-Einrichtung halten
  bakeSince(old, [W.gate, W.generator, W.keypad, W.car, ...yard.ramps]); statics.push(...yard.ramps);
  yard.start = new THREE.Vector3(YX + 27.4 * YT, 0, YZ + 57.2 * YT);
}

const big = (h, name, w, d, o = {}) => { const s = h.take(w, d); if (!s) return null; place(name, s.at(o.dx || 0, o.out ?? d / 2, 0), s.rot + (o.r || 0)); if (o.top) h.spots.push({ p: s.at(0, o.topOut ?? d / 2, o.top), top: true }); return s; };
const mid = (h, name, rad, rot, o = {}) => { const q = o.p && h.put(o.p[0], o.p[1], rad) ? o.p : h.free(rad, 60); if (!q) return null; place(name, [q[0], 0, q[1]], rot, { s: o.s }); if (o.top) h.spots.push({ p: [q[0], o.top, q[1]], top: true }); return q; };
function hallLamps(h, pts) { for (const [x, z, k] of pts) { deco('lamp_0', [x, 5.55, z], 0, { s: 1.8 }); lamp([x, 5.05, z], 0xffb25a, k || 11, 15, { glow: 0.9, flick: R() < 0.25 ? 0.4 : 0.03 }); } }
function hallPosters(h, n = 3) { for (let k = 0; k < n; k++) { const s = h.take(1.1, 0.05); if (s) deco(RP(['poster_cx_4', 'poster_cx_5', 'poster_cx_9', 'poster_cx_11', 'poster_cx_12', 'poster_cx_13', 'poster_cx_15']), s.at(0, 0.03, 1.75), s.rot, { s: 1.35 }); } }
function hallPipes(h, d) { const w = h.walls[d], L = w.b - w.a; for (let p = w.a + 2; p <= w.b - 2; p += 4) { if (w.busy.some(([s, e]) => p + 2 > s && p - 2 < e)) continue; const q = w.alongX ? [p, 0.55, w.face + w.inw * 0.03] : [w.face + w.inw * 0.03, 0.55, p]; kit('pipes_hr_5_middle', ...q, w.rot, { collide: false }); } for (let p = w.a + 2; p <= w.b - 2; p += 4) kit('pipes_hr_5_middle', ...(w.alongX ? [p, 4.9, w.face + w.inw * 0.03] : [w.face + w.inw * 0.03, 4.9, p]), w.rot, { collide: false }); }
const CR = ['wooden_crate_hx_2', 'wooden_crate_hx_2_1', 'wooden_crate_hx_4', 'wooden_crate_hx_5'];
// ---------- Hallen: jede Halle hat eine klare Aufgabe, alles steht in Reihen
// Gegenstand an fester Stelle; belegt seine Grundfläche und meldet sich, wenn er Türen oder Wege versperren würde
function hput(h, name, x, z, rot = 0, o = {}) {
  const b = new THREE.Box3().setFromObject(gltfs[name].scene), a = Math.round(rot / 90) & 1, s = o.s || 1, hx = (a ? b.max.z - b.min.z : b.max.x - b.min.x) / 2 * s, hz = (a ? b.max.x - b.min.x : b.max.z - b.min.z) / 2 * s;
  if (!o.y && !o.flat && !h.block(x - hx, z - hz, x + hx, z + hz)) { console.warn('szene: kein Platz', h.id, name, x.toFixed(1), z.toFixed(1)); return null; }
  const g = place(name, [x, o.y || 0, z], rot, { s: o.s }); const q = new THREE.Box3().setFromObject(g), c = q.getCenter(new THREE.Vector3()); g.position.x += x - c.x; g.position.z += z - c.z; g.updateMatrixWorld(true); return g;
}
const spot = (h, x, y, z, ...tags) => h.spots.push({ p: [x, y, z], top: y > 0.1, tags });
// Kistenstapel im Raster, oben auf einzelnen Kisten eine zweite Lage
function crateGrid(h, x, z, nx, nz) { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) hput(h, (i + j) % 3 === 2 ? 'wooden_crate_hx_5' : (i + j) % 3 ? 'wooden_crate_hx_2_1' : 'wooden_crate_hx_2', x + i * 1.6, z + j * 1.6, 0); }
function palletBoxes(h, x, z, full = true) {
  if (!hput(h, 'wood_pallet_1', x, z)) return;
  for (const [a, b] of [[-0.36, -0.3], [0.36, -0.3]]) for (let k = 0; k < (full ? 2 : 1); k++) hput(h, 'cardboard_box_1', x + a, z + b, 0, { y: 0.2 + k * 0.37 });
  hput(h, 'supply_box_1', x - 0.33, z + 0.33, 0, { y: 0.2 }); spot(h, x + 0.36, full ? 0.95 : 0.58, z - 0.3, 'note');
}
function barrelRow(h, x, z, n, alongX = true, rows = 2) {
  const N = ['metal_barrel_hr_1', 'metal_barrel_hr_1', 'metal_barrel_hr_2'];
  const L = n * 0.74 / 2, W = rows * 0.74 / 2; if (!h.block(x - (alongX ? L : W), z - (alongX ? W : L), x + (alongX ? L : W), z + (alongX ? W : L))) { console.warn('szene: kein Platz', h.id, 'Fassreihe'); return; }
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const a = (i - (n - 1) / 2) * 0.74, b = (j - (rows - 1) / 2) * 0.74; place(N[(i + j) % 3], [x + (alongX ? a : b), 0, z + (alongX ? b : a)], R(0, 360)); }
}
function tireStack(x, z, n) { for (let k = 0; k < n; k++) place('tire_1', [x + R(-0.03, 0.03), k * 0.24, z + R(-0.03, 0.03)], R(0, 360)); }
// Werkbank an der Wand mit Werkzeugkiste
function bench(h, ...tags) { const s = bFns.table(h, ['toolbox_mx_1'], false), q = h.spots[h.spots.length - 1]; if (s) q.tags = tags; return s; }
// Regallager: drei Reihen mit freien Gängen
function warehouse(h) {
  for (const dz of [-3.6, 0, 3.6]) for (const dx of [-2.6, 2.6]) {
    if (!hput(h, dx < 0 ? 'metal_shelf_1' : 'metal_shelf_2', h.cx + dx, h.cz + dz, 0)) continue;
    for (const a of [-1.15, -0.35, 0.45, 1.2]) shelfFill.push({ x: h.cx + dx + a, z: h.cz + dz, r: 0, names: ['supply_box_1', 'cardboard_box_1', 'supply_box_1', 'canned_food_3'], p: 0.85 });
  }
}
function furnishHalls() {
  const H = yard.halls, F = bFns; let h;
  // F – Verladung: erster Raum. Lieferwagen, Kistenblock, Paletten; der Mittelgang bleibt frei
  h = H.F; hput(h, 'van_1', h.x1 + 5, h.z1 + 2.2, 90); crateGrid(h, h.x2 - 6.5, h.z1 + 1.2, 3, 2); crateGrid(h, h.cx + 2.6, h.z2 - 2.8, 2, 2); for (const x of [2, 3.9, 5.8]) palletBoxes(h, h.x1 + x, h.z2 - 1.2, x !== 3.9); spot(h, h.x1 + 8.6, 0.02, h.z1 + 1.4, 'loot'); bench(h, 'note', 'gun'); F.locker(h); hallPosters(h, 3);
  hallLamps(h, [[h.cx - 6, h.cz], [h.cx + 6, h.cz]]);
  // E – Schlosserei: Nebenraum mit Beute, Sackgasse
  h = H.E; hput(h, 'distillery_mx_1', h.x1 + 1.3, h.z1 + 3, 90); hput(h, 'electrical_equipment_2', h.cx, h.z1 + 0.45, 0); barrelRow(h, h.x1 + 0.6, h.z2 - 2.4, 3, false, 1); bench(h, 'note', 'gun', 'loot'); bench(h, 'gun', 'loot'); F.locker(h); hallPosters(h, 2); hallLamps(h, [[h.cx, h.cz, 8]]);
  // K – Depot am großen Hof: dunkler Nebenraum
  h = H.K; warehouseRow(h, [-3.4, 0.6]); for (const x of [0.9, 2.2]) hput(h, 'metal_crate_3', h.x2 - x, h.z1 + 0.8); spot(h, h.x2 - 2.2, 1.13, h.z1 + 0.8, 'loot'); bench(h, 'loot'); hallPosters(h, 2); hallLamps(h, [[h.cx - 5, h.cz, 6]]);
  // G – Lager 9: Weg A, Regalgassen quer zum Weg
  h = H.G; warehouse(h); for (const x of [2, 3.9, 5.8]) palletBoxes(h, h.x1 + x, h.z2 - 1.2, x !== 3.9); crateGrid(h, h.x1 + 6.4, h.z1 + 1.2, 3, 2); crateGrid(h, h.x2 - 3.2, h.z1 + 1.4, 2, 3); hput(h, 'metal_crate_3', h.x2 - 0.9, h.z2 - 0.9); spot(h, h.x2 - 0.9, 1.13, h.z2 - 0.9, 'loot'); bench(h, 'loot', 'note'); F.locker(h); hallPosters(h, 3);
  hallLamps(h, [[h.x1 + 4, h.cz - 6], [h.cx, h.cz + 1.8, 8], [h.x2 - 3, h.z2 - 9]]);
  // D – Pumpenhaus: Maschinen in einer Linie, Rohre
  h = H.D; hallPipes(h, 1); for (const x of [-7, -2.6, 1.8]) hput(h, 'machinery_mx_1', h.cx + x, h.z1 + 0.65, 0); for (const [n, x] of [['electrical_equipment_1', -4], ['electrical_equipment_1', -2.6], ['electrical_equipment_2', -1.1]]) hput(h, n, h.cx + x, h.z2 - 0.45, 180); hput(h, 'tank_system_mx_1', h.x2 - 2, h.z2 - 2.4, 180); bench(h, 'loot'); F.locker(h); hallPosters(h, 2); hallLamps(h, [[h.cx + 5, h.cz], [h.cx - 5, h.cz, 8]]);
  // A – Galerie, B – Turbinenhaus: Hallen am Nordhof, hier liegen Benzin und Batterie
  h = H.A; for (const d of [2]) { const w = h.walls[d]; for (let z = h.z1 + 1.8; z < h.z2 - 1; z += 4) kit('platform_ax_2', w.face, 3.3, z, 0, { collide: false }); }
  crateGrid(h, h.x1 + 1.6, h.z1 + 1.6, 3, 2); barrelRow(h, h.x1 + 1.2, h.z2 - 3.4, 6, false); spot(h, h.x1 + 2.7, 0.02, h.z2 - 3.4, 'fuel', 'battery'); spot(h, h.x1 + 1.6, 0.02, h.cz, 'fuel', 'battery'); if (h.put(h.cx, h.cz, 0.5)) fireBarrel(h.cx, h.cz); hput(h, 'bench_mx_1', h.cx, h.cz - 1.6, 0); hput(h, 'metal_crate_3', h.cx + 1, h.z1 + 0.9); spot(h, h.cx + 1, 1.13, h.z1 + 0.9, 'fuel', 'battery'); bench(h, 'loot'); F.locker(h); hallPosters(h, 3); big(h, 'electrical_equipment_2', 1.6, 0.9, { out: 0.05 });
  hallLamps(h, [[h.cx - 6, h.cz - 5], [h.cx + 5, h.cz + 4]]);
  h = H.B; hallPipes(h, 1); for (const x of [-4.6, 0, 4.6]) hput(h, 'machinery_mx_1', h.cx + x, h.z1 + 0.65, 0); for (const [n, z] of [['electrical_equipment_1', -5], ['electrical_equipment_2', -3.5], ['electrical_equipment_1', -2]]) hput(h, n, h.x2 - 0.45, h.cz + z, -90);
  hput(h, 'tank_system_mx_1', h.x1 + 1.9, h.z2 - 1.9, 180); barrelRow(h, h.x2 - 2, h.z2 - 0.6, 3, true, 1); spot(h, h.x2 - 2, 0.02, h.z2 - 1.6, 'fuel', 'battery'); hput(h, 'portal_mx_1', h.cx, h.cz + 0.5, 0, { s: 0.95 }); hput(h, 'metal_crate_3', h.cx + 4, h.z2 - 0.9); spot(h, h.cx + 4, 1.13, h.z2 - 0.9, 'fuel', 'battery'); spot(h, h.x2 - 1.4, 0.02, h.cz + 2, 'fuel', 'battery'); bench(h, 'loot'); hallPosters(h, 3);
  hallLamps(h, [[h.cx - 6, h.cz], [h.cx + 6, h.cz + 4]]);
  for (const id in H) for (const s of H[id].spots) { s.hall = id; }
}
function warehouseRow(h, rows) { for (const dz of rows) for (const dx of [-6, -1.6]) { if (!hput(h, dx < -2 ? 'metal_shelf_1' : 'metal_shelf_2', h.cx + dx, h.cz + dz, 0)) continue; for (const a of [-1.15, -0.35, 0.45, 1.2]) shelfFill.push({ x: h.cx + dx + a, z: h.cz + dz, r: 0, names: ['supply_box_1', 'cardboard_box_1', 'canned_food_3'], p: 0.8 }); } }
// ---------- Hof-Szenen: feste Gruppen an einer Hauswand. side = Wandseite des Feldes (c, r); u = längs der Wand, o = Abstand zur Wand
const solids = yard.solids = [];
function scene_(id, side, c, r) {
  const [cx, cz] = ypos(c, r), base = groundY(cx, cz), rot = { n: 0, s: 180, w: 90, e: -90 }[side], sn = Math.round(Math.sin(rot * DEG)), cs = Math.round(Math.cos(rot * DEG));
  const at = (u, o) => [cx - sn * 1.8 + u * cs + o * sn, cz - cs * 1.8 - u * sn + o * cs];
  if (yt(c - sn, r - cs) === '.' && !(YL[r - cs][c - sn] !== YL[r][c]) || yt(c, r) !== '.') console.warn('szene: keine Wand', id, side, c, r);
  const S = { at, rot,
    o(name, u, o, dr = 0, q = {}) {
      const [x, z] = at(u, o), g = place(name, [x, base + (q.y || 0), z], rot + dr, { s: q.s, rx: q.rx, rz: q.rz, ...(q.flat ? { collide: false, shadow: false } : {}) }), b = new THREE.Box3().setFromObject(g);
      if (q.flat || q.y > 0.05) return g;
      const why = b.max.y - b.min.y > 6 ? '' : [[b.min.x, b.min.z], [b.max.x, b.min.z], [b.min.x, b.max.z], [b.max.x, b.max.z]].some(([a, e]) => { const tx = (a - YX) / YT, tz = (e - YZ) / YT; if (yt(Math.floor(tx), Math.floor(tz)) !== '.') return true; return [[0.18, 0], [-0.18, 0], [0, 0.18], [0, -0.18]].some(([i, k]) => yt(Math.floor((a + i - YX) / YT), Math.floor((e + k - YZ) / YT)) !== '.'); }) ? 'Wand'
        : yard.edges.some(e => { if (!e.door) return false; const dx = b.min.x < e.x + (e.along ? 1.7 : 2) && b.max.x > e.x - (e.along ? 1.7 : 2), dz = b.min.z < e.z + (e.along ? 2 : 1.7) && b.max.z > e.z - (e.along ? 2 : 1.7); return dx && dz; }) ? 'Tür'
          : (solids.find(k => k.b.min.x < b.max.x - 0.03 && k.b.max.x > b.min.x + 0.03 && k.b.min.z < b.max.z - 0.03 && k.b.max.z > b.min.z + 0.03) || {}).n;
      if (why) { console.warn('szene: kein Platz', id, name, u, o, why); scene.remove(g); if (statics.includes(g)) statics.splice(statics.indexOf(g), 1); return null; }
      solids.push({ n: id + ' ' + name, b }); return g;
    },
    spot(u, o, y, ...tags) { const [x, z] = at(u, o); yard.outSpots.push({ p: [x, base + y, z], hall: id, tags }); },
    fire(u, o) { const [x, z] = at(u, o); fireBarrel(x, z); solids.push({ n: id + ' Feuer', b: new THREE.Box3(new THREE.Vector3(x - 0.36, 0, z - 0.36), new THREE.Vector3(x + 0.36, 1, z + 0.36)) }); },
    lamp(u, o = 0.01) { const [x, z] = at(u, o), [lx, lz] = at(u, o + 0.55); const ly = base ? 2.6 : 4.3; if (base) slab(x, base + 1.3, z, 0.08, 2.6, 0.08, 'metal_floor_2', { tint: 0x4a4036, collide: false }); kit('lamp_mx_2_on', x, base + ly, z, rot, { collide: false, s: 1.25 }); lamp([lx, base + ly - 0.25, lz], 0xffb23c, 12, 15, { glow: 1.1, flick: 0.03 }); },
  };
  return S;
}
const SC = {
  // 1 Laderampe: beladene Paletten in einer Reihe an der Wand
  laden(id, side, c, r, n = 3) { const S = scene_(id, side, c, r); for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * 1.75; S.o('wood_pallet_1', u, 0.8); if (k % 3 === 1) { for (const a of [-0.36, 0.36]) for (const y of [0.2, 0.57]) S.o('cardboard_box_1', u + a, 0.6, 0, { y }); S.o('supply_box_1', u, 1.2, 0, { y: 0.2 }); S.spot(u + 0.36, 0.6, 0.95, 'note', 'loot'); } else S.o(k ? 'wooden_crate_hx_5' : 'wooden_crate_hx_2', u, 0.8, 0, { y: 0.2 }); } S.lamp(0); return S; },
  // 2 Fasslager: Fässer in geraden Reihen, Gasflaschen daneben, eins ist umgekippt
  fass(id, side, c, r, n = 7) { const S = scene_(id, side, c, r); for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) if (!(j && k === n - 1)) S.o(['metal_barrel_hr_1', 'metal_barrel_hr_1', 'metal_barrel_hr_2'][(k + j) % 3], (k - (n - 1) / 2) * 0.76, 0.45 + j * 0.76, R(0, 360) * 0); const e = n * 0.38 + 0.35; for (let k = 0; k < 4; k++) S.o('gas_cylinder_mx_1', e + k * 0.36, 0.28); S.o('metal_barrel_hr_1', n * 0.38 - 0.1, 2.1, 0, { rz: 90, y: 0.34 }); S.spot(e + 0.5, 0.85, 0.02, 'fuel', 'loot'); S.lamp(0); return S; },
  // 5 Schlafplatz: Matratze an der Wand, Koffer, Hocker, Flaschen, Feuertonne davor
  schlaf(id, side, c, r) { const S = scene_(id, side, c, r); S.o('old_mattress_mx_1', -0.2, 0.75); S.o('luggage_mp_1', 1.6, 0.3); S.o('stool_mx_1', 1.5, 1.5, 20); S.fire(0.1, 2.5); for (const [u, o] of [[1.35, 0.75], [1.5, 0.8], [1.22, 0.9]]) S.o('glass_bottle_1', u, o, 0, { flat: true }); S.o('canned_food_3', -1.75, 0.5, 0, { flat: true }); S.o('trash_2', -1.6, 1.9, 0, { flat: true }); S.spot(1.5, 1.5, 0.34, 'note', 'loot'); S.spot(-0.8, 0.75, 0.21, 'gun', 'loot'); return S; },
  // 6 Müllecke
  muell(id, side, c, r) { const S = scene_(id, side, c, r); S.o('ub_dumpster_lid_closed_blue', -2.6, 1.1, 90); S.o('ub_dumpster_full_lid_open_red', 2.6, 1.45, 90); S.o('ub_metaltrashcan_beaten', 5, 0.5); S.o('trash_1', 0, 0.9, 0, { flat: true }); S.o('trash_3', 0.1, 1.9, 40, { flat: true }); S.o('trash_2', 3.9, 1.5, 80, { flat: true }); S.o('cardboard_box_1', 0, 0.45, 8); S.spot(0, 0.45, 0.38, 'loot'); S.lamp(0); return S; },
  // 7 Baustelle: Ziegel, Bretter, Betonrohr, Absperrung
  bau(id, side, c, r) { const S = scene_(id, side, c, r); S.o('concrete_pipe_hm_1_middle', 2.6, 1.15, 90, { y: -0.3 }); for (const u of [-3.2, -1.7]) { S.o('wood_pallet_1', u, 0.75); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) S.o('bricks_stacked_mx_1', u - 0.27 + i * 0.52, 0.32 + j * 0.37, 0, { y: 0.2 + k * 0.18 }); } for (let k = 0; k < 4; k++) S.o('wooden_board_1', -1.2 + (k % 2) * 0.06, 2.1 + (k & 1) * 0.02 + (k > 1 ? 0.3 : 0), 90, { y: 0.02 + (k % 2) * 0.03, flat: true }); S.o('gravel_pile_hr_2', -0.2, 0.9); S.o('ub_type_3_barrier_3_planks', -2.4, 2.9); S.spot(-0.1, 1.95, 0.06, 'loot'); return S; },
  // Wachposten: Feuertonne mit Bank
  wache(id, side, c, r) { const S = scene_(id, side, c, r); S.o('bench_mx_1', 0, 0.35); S.fire(0, 1.9); S.o('wooden_crate_3', 1.5, 0.5); return S; },
};
function dressYard(edges, doorAt) {
  const at = (e, u, out, y = 0) => e.along ? [e.x + u, y, e.z + e.nz * (0.2 + out)] : [e.x + e.nx * (0.2 + out), y, e.z + u];
  const nearDoor = e => edges.some(d => d.door && Math.hypot(d.x - e.x, d.z - e.z) < 5), nearGate = e => Math.abs(e.x) < 14 && e.z < -18, nearStart = e => Math.hypot(e.x - 2, e.z - 91) < 7;
  const ye = edges.filter(e => e.face === 'yard' && !e.door && !(e.r === 0 && e.k === 'h' && yt(e.c, 0) === ' '));
  let li = 0; const cab = []; yard.outSpots = [];
  for (const e of ye) {
    e.free = e.plain; const nd = nearDoor(e);
    if (++li % 8 === 4) { const on = R() < 0.72; kit(RP(['lamp_mx_2_on', 'lamp_mx_4_on', 'lamp_mx_3_on']), ...at(e, 0, 0.01, 4.3), e.rot, { collide: false, s: 1.25 }); if (on) lamp(at(e, 0, 0.55, 4.05), 0xffb23c, 12, 15, { glow: 1.1, flick: R() < 0.25 ? 0.4 : 0.02 }); }
    if (R() < 0.3) for (const u of [0]) kit('pipes_hr_1_horizontal_middle_1', ...at(e, u, 0.01, 2.95), e.rot, { collide: false, s: [2, 1, 1] });
    if (R() < 0.13) { mount(RP(['poster_cx_5', 'poster_cx_12', 'poster_cx_15', 'poster_cx_9', 'poster_cx_13', 'poster_cx_11']), at(e, R(-1.4, 1.4), 0.1, 1.75), e.rot, { s: 1.3 }); e.free = false; }
    // An den Mauern nur Fest-Installiertes: Rohre und einzelne Schaltschränke. Alles Bewegliche steht in den Szenen unten
    if (!nearGate(e) && !nearStart(e) && !nd && e.plain) { const u = R(); if (u < 0.22) { kit('pipes_hr_5_middle', ...at(e, 0, 0.02, 0.55), e.rot, { collide: false }); e.free = false; } else if (u < 0.27) cab.push(e); }
    if (e.free && R() < 0.12) { mount(RP(['graffiti_mx_1', 'graffiti_mx_2', 'graffiti_mx_4', 'graffiti_mx_5']), at(e, 0, 0.1, 1.5), e.rot); e.free = false; }
  }
  // ---------- Szenen: jede Ecke hat eine Aufgabe
  const T = (c, r) => [YX + c * YT, YZ + r * YT];
  let S; const van = (c, r, rot, id) => { const [x, z] = T(c, r), o = place('van_1', [x, 0, z], rot); solids.push({ n: id, b: new THREE.Box3().setFromObject(o) }); return o; };
  const cont = yard.cont = (id, n, x, z, rot) => { const o = place(n, [x, 0, z], rot), b = new THREE.Box3().setFromObject(o); const hit = solids.find(k => k.b.min.x < b.max.x && k.b.max.x > b.min.x && k.b.min.z < b.max.z && k.b.max.z > b.min.z); if (hit) console.warn('szene: Container überschneidet', id, n, hit.n); solids.push({ n: id + ' Container', b });
    if (/hollow/.test(n)) { const v = new THREE.Vector3(0.6, 0.12, -4.4).applyMatrix4(o.matrixWorld); yard.hollow.push({ p: [v.x, v.y, v.z], top: false, hall: id, tags: ['loot'] }); } }; yard.hollow = [];
  const fence = (c, r, n, alongX) => { for (let i = 0; i < n; i++) { const [x, z] = T(c + (alongX ? i * 0.9 + 0.45 : 0), r + (alongX ? 0 : i * 0.9 + 0.45)); place('fence_e_2', [x, 0, z], alongX ? 0 : 90); if (alongX) boundary(x - 1.8, z - 0.08, x + 1.8, z + 0.08, 9); else boundary(x - 0.08, z - 1.8, x + 0.08, z + 1.8, 9); } };
  // ---- 0 Zufahrt: Unfallwagen mit Licht, Straße nach Norden verbarrikadiert, das helle Tor im Westen ist der Weg
  { W.car = van(19.4, 27.6, 205, 'Startwagen'); const { x, z } = W.car.position; lamp([x - 1.7, 0.8, z - 2.8], 0xfff1c8, 5, 9, { glow: 0.6 }); lamp([x + 0.9, 0.8, z - 3.4], 0xfff1c8, 5, 9, { glow: 0.6 }); }
  S = scene_('Sperre Süd', 'n', 17, 24); S.o('car_04', -4.4, 1.5, 90); S.o('ub_jersey_barrier', 0.4, 1.2); S.o('ub_jersey_barrier_broken_center_dirty', 4.2, 1.3); S.fire(8, 1.6); S.lamp(0);
  SC.muell('Müll Süd', 'n', 22, 27); SC.wache('Posten Start', 's', 15, 29);
  // ---- 2 Westgasse: eng, Schlafplatz, am Ende die beleuchtete Treppe
  SC.schlaf('Schlafplatz West', 'e', 7, 23); SC.fass('Fasslager West', 's', 6, 28, 5); S = scene_('Gasse', 'w', 4, 21); S.o('ub_metaltrashcan_beaten', 1.2, 0.5); S.o('trash_1', 0, 0.8, 0, { flat: true }); S.lamp(0); S = scene_('Treppe', 'e', 6, 19); S.lamp(0);
  // ---- 3 Dächer: Lüfter, Schornsteine, Lager eines Überlebenden, Laufsteg zur Absprungkante
  S = scene_('Dachlager', 'w', 2, 13); S.o('old_mattress_mx_1', 0, 1.3); S.o('luggage_mp_1', 1.7, 0.7); S.fire(0.3, 3.2); S.o('stool_mx_1', -1.7, 2.6, 30); S.spot(0.6, 1.3, 0.21, 'loot'); S.spot(-1.7, 2.6, 0.34, 'loot');
  S = scene_('Dachnische', 'n', 2, 10); S.o('wooden_crate_hx_2', 0, 1.1); S.o('wooden_crate_hx_5', 1.7, 1.1); S.o('cardboard_box_1', 4.2, 0.8, 12); S.spot(4.2, 0.8, 0.38, 'loot'); S.spot(2.9, 1.5, 0.03, 'loot'); S.lamp(1);
  S = scene_('Dachmitte', 'n', 6, 12); S.o('metal_crate_3', 0, 0.9); S.o('gas_cylinder_mx_1', 1.4, 0.7); S.o('gas_cylinder_mx_1', 1.8, 0.7); S.lamp(4); S.lamp(-5); S = scene_('Dach Süd', 's', 7, 16); S.o('wooden_crate_hx_5', 1.4, 1.1); S.lamp(-0.4);
  S = scene_('Steg', 'n', 10, 14); S.lamp(0); S = scene_('Kante', 'n', 12, 14); S.lamp(0.6);
  // ---- 4 großer Hof: Wasserturm als Blickfang, Container als Deckung, Feuertonnen, Depot im Norden
  { const tower = T(17.2, 14.6); fireBarrel(...T(15, 16.3)); solids.push({ n: 'Feuer', b: new THREE.Box3(new THREE.Vector3(...[T(15, 16.3)].map(q => [q[0] - 0.4, 0, q[1] - 0.4])[0]), new THREE.Vector3(...[T(15, 16.3)].map(q => [q[0] + 0.4, 1, q[1] + 0.4])[0])) }); lamp([tower[0], 7, tower[1]], 0xffa040, 9, 22, { glow: 1.6 }); place('water_tower_hm_1', [tower[0], 0, tower[1]], 0, { s: 0.9 }); solids.push({ n: 'Wasserturm', b: new THREE.Box3(new THREE.Vector3(tower[0] - 3.3, 0, tower[1] - 3.3), new THREE.Vector3(tower[0] + 3.3, 3, tower[1] + 3.3)) }); }
  { const [x, z] = T(14.6, 18.6); cont('Hof', 'shipping_container_mx_1_hollow_1', x, z, 90); const q = T(19, 11.7); cont('Hof', 'shipping_container_mx_2_1', q[0], q[1], 90); }
  SC.wache('Posten Hof', 'n', 14, 11); SC.laden('Rampe Lager 9', 'e', 20, 12, 1); SC.muell('Müll Hof', 's', 16, 19); S = scene_('Hof Ost', 'e', 20, 18); S.o('storage_tank_mx_1', 0, 1.3); S.lamp(3);
  if (yard.way === 1) { S = scene_('Lager 9 zu', 'e', 22, 15); S.o('ub_dumpster_lid_closed_blue', 0, 1.2, 90); S.o('trash_1', 2.6, 0.9, 0, { flat: true }); }
  // ---- 5 Weg B außen herum: Schrottplatz und Baustelle
  if (yard.way === 2) { fence(18, 20.5, 4, true); for (const c of [18.2, 21]) boundary(...T(c - 0.6, 20.48), ...T(c + 0.4, 20.52), 9); S = scene_('Umgehung zu', 'w', 18, 20); S.o('ub_type_3_barrier_3_planks', 1.2, 2.6, 90); }
  S = scene_('Schrottplatz', 's', 24, 22); S.o('car_05', 0, 1.5, 90); for (const [u, o, n] of [[-3.6, 0.55, 5], [-3.6, 1.45, 4], [-4.5, 0.55, 3]]) { const [x, z] = S.at(u, o); tireStack(x, z, n); solids.push({ n: 'Reifen', b: new THREE.Box3(new THREE.Vector3(x - 0.42, 0, z - 0.42), new THREE.Vector3(x + 0.42, 1.2, z + 0.42)) }); } S.spot(-2.9, 2.4, 0.02, 'loot'); S.lamp(4);
  SC.bau('Baustelle', 's', 29, 22); S = scene_('Umgehung', 'n', 26, 21); S.lamp(0); S.o('ub_metaltrashcan_beaten', 1.4, 0.5);
  // ---- 6 Oststraße: Wrack, Fässer, Sackgasse im Norden mit Beute
  S = scene_('Oststraße', 'e', 32, 19); S.o('car_04', 0, 1.6, 90); S.lamp(4); SC.fass('Fasslager Ost', 'e', 32, 13, 5); S = scene_('Oststraße Nord', 'n', 31, 7); S.o('wooden_crate_hx_2', 0, 1); S.o('wooden_crate_hx_4', 4, 1); S.spot(2, 0.9, 0.03, 'loot');
  S = scene_('Eingang Pumpenhaus', 'e', 32, 10); S.lamp(0);
  // ---- 7 Hinterhof mit Treppe, 8 oberer Laufsteg mit Vorräten vor dem letzten Abschnitt
  S = scene_('Hinterhof', 's', 22, 12); S.o('gas_cylinder_mx_1', -1, 0.3); S.o('gas_cylinder_mx_1', -0.6, 0.3); S.o('wood_pallet_1', -4, 0.9); S.lamp(1);
  S = scene_('Vorrat', 'e', 28, 7); S.o('wooden_crate_3', 0, 0.8); S.o('metal_crate_3', -3.6, 0.9); S.spot(0, 0.8, 0.6, 'vorrat'); S.spot(-3.6, 0.9, 1.13, 'vorrat'); S.spot(-1.7, 0.9, 0.03, 'vorrat'); S.lamp(-1.8); S = scene_('Steg Nord', 'n', 24, 6); S.lamp(0);
  S = scene_('Kante Nord', 'w', 19, 6); S.lamp(0);
  // ---- 9 Nordhof: Tor in der Mitte, Deckung, zwei Hallen links und rechts
  { const a = T(10.6, 3), b = T(23, 2.4); cont('Nordhof', 'shipping_container_mx_1_1', a[0], a[1], 90); cont('Nordhof', 'shipping_container_mx_2', b[0], b[1], 0); }
  SC.wache('Posten Tor', 's', 13, 5); S = scene_('Nordhof Süd', 's', 16, 5); S.o('van_1', 0, 2.2, 90); S.lamp(0); SC.laden('Rampe Nord', 's', 24, 5, 2);
  { const [x, z] = T(20.6, 0.6); slab(x, 5.5, z, 0.22, 11, 0.22, 'metal_floor_2', { tint: 0x3a342c }); solids.push({ n: 'Mast', b: new THREE.Box3(new THREE.Vector3(x - 0.3, 0, z - 0.3), new THREE.Vector3(x + 0.3, 3, z + 0.3)) }); W.beacon = lamp([x, 11.2, z], 0xff2a1a, 4, 20, { glow: 3.2 }); }
  for (const e of cab) { const b = new THREE.Box3(new THREE.Vector3(e.x - 1.5, 0, e.z - 1.5), new THREE.Vector3(e.x + 1.5, 3, e.z + 1.5)); if (!solids.some(k => k.b.intersectsBox(b))) { place('electrical_equipment_1', at(e, 0, 0.02), e.rot); e.free = false; } }
  for (const e of ye) { const p = at(e, 0, 0.8), b = new THREE.Box3(new THREE.Vector3(p[0] - (e.along ? 1.9 : 0.8), 0, p[2] - (e.along ? 0.8 : 1.9)), new THREE.Vector3(p[0] + (e.along ? 1.9 : 0.8), 3, p[2] + (e.along ? 0.8 : 1.9))); if (solids.some(k => k.b.intersectsBox(b))) e.free = false; }
  // Rohrbrücken quer über die Gassen
  for (const [c, r, rot] of [[5.4, 24.4, 0], [31.98, 15.5, 0]]) { const [x, z] = T(c, r); kit('pipe_dx_2', x, 0, z, rot, { collide: false }); boundary(x - 0.35, z - 0.35, x + 0.35, z + 0.35, 9); }
  // Kulisse hinter den Mauern (dort kommt niemand hin)
  const used = []; for (let r = 3; r < YH + 4; r += 1) for (let c = -4; c < 38; c += 1) {
    const inside = c > -1 && c < YW && r < YH; let ok = true; for (let a = -2; a <= 2 && ok; a++) for (let b = -2; b <= 2; b++) if (yt(c + a, r + b) !== ' ') { ok = false; break; }
    if (!ok || used.some(u => Math.hypot(u[0] - c, u[1] - r) < 6)) continue; used.push([c, r]); const [x, z] = ypos(c, r), n = used.length % 4;
    if (n === 0) place('boiler_hx_4', [x, 0, z], R(0, 360), { collide: false, s: 1.5 }); else if (n === 1) place('warehouse_mx_1', [x, 1, z], RP([0, 90, 180]), { collide: false, s: 0.95 }); else if (n === 2) place('warehouse_hl_1', [x, 1.5, z], RP([0, 90]), { collide: false }); else place('water_tower_hm_1', [x, 0, z], R(0, 90), { collide: false, s: 0.75 });
  }
  // Wassertürme und Kesseltürme direkt hinter den Dächern, damit man sie über die Mauern sieht
  for (let r = 2; r < YH - 1; r++) for (let c = 1; c < YW - 1; c++) {
    let ok = true; for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1; b++) if (yt(c + a, r + b) !== ' ') { ok = false; break; }
    if (!ok || used.some(u => Math.hypot(u[0] - c, u[1] - r) < 4.5)) continue; used.push([c, r]); const [x, z] = ypos(c, r);
    if (used.length % 3 === 0) place('water_tower_hm_1', [x, 0, z], R(0, 90), { collide: false, s: 0.7 }); else if (used.length % 3 === 1) place('boiler_hx_4', [x, 0, z], R(0, 360), { collide: false, s: 1.35 }); else place('roof_mh_4_a_1', [x, 6, z], RP([0, 90]), { collide: false, s: [1.2, 1.3, 1.6] });
  }
  yard.back = used.length;
  // Schutt nur direkt an den Mauern, Gullydeckel in der Wegmitte – die Wege bleiben frei
  for (let i = 0; i < 22; i++) { const e = RP(ye), p = at(e, R(-1.2, 1.2), 0.55), b = new THREE.Box3(new THREE.Vector3(p[0] - 0.7, 0, p[2] - 0.7), new THREE.Vector3(p[0] + 0.7, 1, p[2] + 0.7)); if (nearDoor(e) || solids.some(k => k.b.intersectsBox(b))) continue; deco(RP(['gravel_pile_hr_1', 'gravel_pile_hr_2', 'brick_mx_1', 'debris_bricks_mx_2']), [p[0], 0.01, p[2]], e.rot); }
  for (let i = 0; i < 9; i++) { const [c, r] = RP(yard.tiles), [x, z] = ypos(c, r); if (!YL[r][c] && !solids.some(k => k.b.containsPoint(new THREE.Vector3(x, 0.5, z)))) deco('drain_cover_2', [x, 0.01, z], 0); }
  const tufts = []; for (const e of ye) for (let k = 0; k < 3; k++) if (R() < 0.7) { const p = at(e, R(-1.9, 1.9), R(0.05, 0.4)); tufts.push([p[0], groundY(p[0], p[2]), p[2], R(0, 6.3), R(0.5, 1.1)]); }
  ['grass_1', 'grass_2', 'grass_4'].forEach((g, k) => scatter(g, tufts.filter((_, i) => i % 3 === k), { shadow: false }));
  yard.plain = ye.filter(e => e.free && !nearDoor(e) && !nearGate(e) && !nearStart(e) && Math.hypot(e.x - 2, e.z - 91) > 30 && e.z > -8); yard.at = at;
}

// ---------- Verstecke: jedes Spiel andere Orte, wichtige Dinge nie im selben Gebäude
function yardHide() {
  // Jeder Gegenstand liegt dort, wo er hingehört – aber jedes Mal an einer anderen passenden Stelle
  const pool = bShuffle([...Object.values(yard.halls).flatMap(h => h.spots.filter(s => s.p[1] < 1.6)), ...yard.outSpots.filter(s => !s.bau && !/^sued/.test(s.hall) || spotOk(s.p)), ...yard.hollow]), used = new Set(), usedH = new Set();
  const get = (fresh, tag) => { const free = pool.filter(s => !used.has(s)), t = free.filter(s => (s.tags || ['loot']).includes(tag)); const s = t.find(s => !usedH.has(s.hall)) || t[0] || free.find(s => !usedH.has(s.hall)) || free[0]; if (!s) return [2, 0.02, 80]; used.add(s); usedH.add(s.hall); return s.p.slice(); };
  // Fundort in bestimmten Abschnitten des Weges
  const at = (zones, tag) => { const l = pool.filter(s => !used.has(s) && zones.includes(yardZone(s.p[0], s.p[2]))), t = l.filter(s => (s.tags || ['loot']).includes(tag)), s = t.find(s => !usedH.has(s.hall)) || t[0] || l.find(s => !(s.tags || []).includes('vorrat')) || l[0]; if (!s) { console.warn('kein Fundort', zones, tag); return get(false, tag); } used.add(s); usedH.add(s.hall); return s.p.slice(); };
  return { get, pool, at };
}
// Fundort nur, wenn man auf gleicher Höhe direkt davor stehen kann
function spotOk(p, n = 'yard') { const N = NAV[n], S = SAFE[n]; for (let a = -1.25; a <= 1.26; a += 0.5) for (let b = -1.25; b <= 1.26; b += 0.5) for (let l = 0; l < N.nl; l++) { const m = navIdx(N, p[0] + a, p[2] + b); if (m < 0) continue; const k = m + l * N.n2; if (N.g[k] && S.keep[k] && p[1] - N.h[k] > -0.2 && p[1] - N.h[k] < 1.5) return true; } return false; }
const SAFE = {}; let safePos = null, safeZone = '', safeBad = 0, safeStill = 0, safeX = 0, safeZ2 = 0;
function buildSafe() {
  for (const n in NAV) {
    const N = NAV[n], lab = new Int32Array(N.g.length), size = [0], back = new Map(); let id = 0; const st = []; if (N.links) for (const [b, l] of N.links) for (const [q] of l) (back.get(q) || back.set(q, []).get(q)).push(b);
    for (let s = 0; s < N.g.length; s++) { if (!N.g[s] || lab[s]) continue; lab[s] = ++id; size[id] = 0; st.push(s); while (st.length) { const k = st.pop(), i = k % N.nx; size[id]++; if (N.nl > 1) { if (N.links && N.links.has(k)) for (const [q] of N.links.get(k)) if (!lab[q]) { lab[q] = id; st.push(q); } if (back.has(k)) for (const q of back.get(k)) if (!lab[q]) { lab[q] = id; st.push(q); } for (const [a, b] of N4) for (const rev of [false, true]) { const q = navNb(N, k, a, b, rev); if (q >= 0 && !lab[q]) { lab[q] = id; st.push(q); } } continue; } for (const [q, ok] of [[k + 1, i < N.nx - 1], [k - 1, i > 0], [k + N.nx, 1], [k - N.nx, 1]]) if (ok && q >= 0 && q < lab.length && N.g[q] && !lab[q]) { lab[q] = id; st.push(q); } } }
    // nur große, zusammenhängende Flächen zählen (Räume hinter noch geschlossenen Türen bleiben gültig)
    // Flächen am Kartenrand liegen hinter den Mauern und gelten nie als begehbar (außer es ist die Hauptfläche)
    const main = size.indexOf(Math.max(...size)), rim = new Set(); for (let i = 0; i < N.nx; i++) { rim.add(lab[i]); rim.add(lab[N.n2 - 1 - i]); } for (let j = 0; j < N.nz; j++) { rim.add(lab[j * N.nx]); rim.add(lab[j * N.nx + N.nx - 1]); }
    if (n !== 'bunker' && n !== 'metro' && n !== 'yard' && n !== 'forest') for (const k of rim) if (k !== main) size[k] = 0;
    const mx = Math.max(...size), keep = new Uint8Array(lab.length); for (let k = 0; k < lab.length; k++) if (lab[k] && size[lab[k]] > (n === 'yard' ? mx * 0.5 : Math.min(mx * 0.5, 30 / (N.cs * N.cs)))) keep[k] = 1;
    if (n === 'bunker') { const h = lab[nearestFree(N, navIdx(N, bunker.entry.x, bunker.entry.z, bunker.entry.y))]; for (let k = 0; k < keep.length; k++) keep[k] = lab[k] === h ? 1 : 0; }
    if (n === 'hotel') { const ok = new Set(hotel.cells.map(r => lab[nearestFree(N, navIdx(N, r.cx, r.cz))]).concat(HWAY.map(([x, z]) => lab[nearestFree(N, navIdx(N, HX + x, HZ + z))]))); for (let k = 0; k < keep.length; k++) keep[k] = lab[k] && ok.has(lab[k]) && hotelIn(N.x0 + (k % N.nx + 0.5) * N.cs, N.z0 + (((k / N.nx) | 0) + 0.5) * N.cs, 0) ? 1 : 0; }
    const rad = Math.max(1, Math.round((n === 'metro' ? 2.5 : n === 'forest' ? 2 : 1.25) / N.cs)), out = new Uint8Array(lab.length);
    for (let k = 0; k < keep.length; k++) if (keep[k]) { const lo = k - k % N.n2, i = k % N.n2 % N.nx, j = (k % N.n2 / N.nx) | 0; for (let b = -rad; b <= rad; b++) for (let a = -rad; a <= rad; a++) { const u = i + a, w = j + b; if (u >= 0 && w >= 0 && u < N.nx && w < N.nz) out[lo + w * N.nx + u] = 1; } }
    if (n === 'office' || n === 'city' || n === 'metro') { let a = 1e9, b = -1, c = 1e9, d = -1; for (let k = 0; k < keep.length; k++) if (keep[k]) { const i = k % N.nx, j = (k / N.nx) | 0; a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j); } for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) out[j * N.nx + i] = 1; }
    // Hotel und Büro: gültig ist alles innerhalb der Außenwände
    if (n === 'hotel') for (let k = 0; k < out.length; k++) out[k] = hotelIn(N.x0 + (k % N.nx + 0.5) * N.cs, N.z0 + (((k / N.nx) | 0) + 0.5) * N.cs) ? 1 : 0;
    if (n === 'office') { const [x0, z0, w] = [OX, OZ, ON * OC]; for (let k = 0; k < out.length; k++) { const x = N.x0 + (k % N.nx + 0.5) * N.cs, z = N.z0 + (((k / N.nx) | 0) + 0.5) * N.cs; if (x > x0 && x < x0 + w && z > z0 && z < z0 + w) out[k] = 1; } }
    // Bunker: gültig ist, was im Grundriss der jeweiligen Ebene ein Raum ist (auch oben auf Kisten und Schränken)
    if (n === 'bunker') for (let k = 0; k < out.length; k++) { if (k >= N.n2 && !N.h[k]) continue; const [x, z] = navXZ(N, k), c = Math.floor((x - BUX) / BC), r = Math.floor((z - BUZ) / BC), q = bunker.B.at(Math.max(0, Math.min(2, Math.floor((N.h[k] - BUY + 0.1) / 3))), c, r); if (q && q !== ' ') out[k] = 1; }
    // Industriegebiet: gültig ist genau, was im Grundriss Hof oder Halle ist
    if (n === 'yard') for (let k = 0; k < out.length; k++) { const [x, z] = navXZ(N, k); if (z > YZ) out[k] = [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].some(([a, b]) => yt(Math.floor((x + a - YX) / YT), Math.floor((z + b - YZ) / YT)) !== ' ') ? 1 : 0; }
    SAFE[n] = { keep, out };
  }
}
function updateSafe(dt) {
  const p = player.pos, N = navFor(p); if (!N) return; const n = Object.keys(NAV).find(k => NAV[k] === N), k = navIdx(N, p.x, p.z, p.y), S = SAFE[n]; if (!S) return;
  if (safeZone !== n) { safeZone = n; safePos = null; safeBad = 0; }
  // eingeklemmt zwischen Möbeln: wer 2,5 s drückt und nicht vom Fleck kommt, landet an der letzten freien Stelle
  if (safePos && k >= 0 && !S.keep[k] && (keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD) && Math.hypot(p.x - safeX, p.z - safeZ2) < 0.35) { safeStill += dt; if (safeStill > 2.5) { safeStill = 0; p.copy(safePos); player.vel.set(0, 0, 0); } } else { safeStill = 0; safeX = p.x; safeZ2 = p.z; }
  const low = p.y < groundY(p.x, p.z) - 1.2; if (n === 'metro' && !low && p.x > MX && p.x < MX + 30) return;
  if (k >= 0 && S.keep[k] && !low) { safePos = safePos ? safePos.copy(p) : p.clone(); safeBad = 0; return; }
  const inLift = lifts.some(L => Math.hypot(L.front.x - p.x, L.front.z - p.z) < 4) || (n === 'yard' || n === 'forest') && Math.abs(p.x) < 3 && p.z < -22 && p.z > -28;
  if (!low && (k >= 0 && S.out[k] || inLift)) { safeBad = 0; return; }
  safeBad += dt; if (safeBad > 0.15 && safePos) { p.copy(safePos); player.vel.set(0, 0, 0); safeBad = 0; yard.saved = (yard.saved || 0) + 1; }
}
