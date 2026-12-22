// ================================================================ WALD (Left-4-Dead-Aufbau: ein geführter Weg durch Haus, Laden, Stollen und Kirche)
// Begehbare Fläche = Vereinigung einfacher Formen. s: Strecke [x1,z1,x2,z2,Breite], r: Rechteck [x0,z0,x1,z1,eben]
const FS = [
  { s: [0, -18, 0, -39, 5.5] }, { s: [0, -40, -14, -47, 4.2] }, { s: [2, -40, 24, -46, 2.8] }, { s: [28, -48, 28.1, -48, 6] },     // Tor, Weg zum Haus, Hochstand
  { r: [-33, -56.6, -14, -45.5] }, { r: [-28.7, -70, -19.6, -55, 1] }, { r: [-34, -77.4, -13, -68.6] },                       // Vorgarten, Haus, Garten mit Mauer
  { s: [-32, -72.5, -43, -66, 2.8] }, { s: [-47, -62, -47.1, -62, 5.5] },                                                    // Lagerplatz
  { r: [-33, -87.2, 44, -75.7, 1] }, { s: [44, -81, 50, -81, 5] },                                                            // Straße
  { r: [13.4, -99.3, 38.6, -86, 1] }, { r: [12, -108, 38.6, -98, 1] }, { s: [36, -104, 46, -112, 2.8] }, { s: [50, -116, 50.1, -116, 5.5] },   // Laden, Hinterhof, Wrack
  { s: [14, -106.5, 3, -108, 3.4] }, { r: [-23.4, -109.5, 2.4, -106.5, 1] }, { s: [-24, -108, -34, -112, 4] },              // Stollen
  { r: [-49, -121.4, -27, -110] }, { r: [-54, -135, -42.5, -113] },                                                          // Kirchplatz, Friedhof
  { r: [-42.5, -141, -29.5, -120, 1] }, { r: [-38.5, -145, -29.5, -139.6, 1] }, { r: [-42, -153.5, -28, -143.6] },          // Kirche, dahinter
  { s: [-30, -149.5, -8, -143, 3.4] }, { r: [-9.5, -149.4, 9.5, -135, 1] }, { r: [-1.7, -153, 1.7, -148, 1] }, { s: [8, -137, 17, -133, 2.8] }, { s: [22, -131, 22.1, -131, 5] },     // Bunkervorplatz
];
const FDROP = { z: -75.7, h: 2.4, x0: -34.5, x1: -12.5 };
const ROUTE = [[0, -24], [0, -38], [-8, -45], [-19, -49], [-22.2, -54], [-22.2, -70], [-22, -77], [-13, -80.5], [0, -81], [16, -81.5], [20, -86], [24, -99], [22, -104], [12, -106.6], [3, -108], [-23, -108], [-32, -112], [-36, -118], [-36, -145], [-35, -149], [-24, -148], [-12, -143.5], [0, -142], [0, -150]];
const segD = (x, z, a, b, c, d) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(x - a - vx * t, z - b - vz * t); };
const shapeD = (f, x, z) => { if (f.s) { const s = f.s; return segD(x, z, s[0], s[1], s[2], s[3]) - s[4]; } const r = f.r, dx = Math.max(r[0] - x, x - r[2]), dz = Math.max(r[1] - z, z - r[3]); return dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz); };
// Abstand zum Rand des Weges: < 0 innen
function fd(x, z) { let m = 1e9; for (const f of FS) { const d = shapeD(f, x, z); if (d < m) m = d; } return m; }
const FFLAT = (x, z) => FS.some(f => f.r && f.r[4] && shapeD(f, x, z) < 0.4);
const flatD = (x, z) => { let m = 1e9; for (const f of FS) if (f.r && f.r[4]) m = Math.min(m, shapeD(f, x, z)); return m; };
// nächster Punkt, der mindestens rad innerhalb liegt
function fdIn(x, z, rad) {
  let m = 1e9, b = null; for (const f of FS) { const d = shapeD(f, x, z); if (d < m) { m = d; b = f; } } if (m <= -rad) return { x, z };
  if (b.s) { const s = b.s, vx = s[2] - s[0], vz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * vx + (z - s[1]) * vz) / (vx * vx + vz * vz || 1))), cx = s[0] + vx * t, cz = s[1] + vz * t, l = Math.hypot(x - cx, z - cz) || 1, k = (s[4] - rad) / l; return { x: cx + (x - cx) * k, z: cz + (z - cz) * k }; }
  const r = b.r; return { x: THREE.MathUtils.clamp(x, r[0] + rad, r[2] - rad), z: THREE.MathUtils.clamp(z, r[1] + rad, r[3] - rad) };
}
// Harte Grenze: niemand verlässt den Weg, egal wie hoch er springt
function forestClamp(p, rad) { if (p.z > -25.5 || p.x > 200) return; const d = fd(p.x, p.z); if (d <= -rad) return; const q = fdIn(p.x, p.z, rad); p.x = q.x; p.z = q.z; }
function H(x, z) {
  const f = ss(-27, -40, z); if (f <= 0) return 0; const d = fd(x, z), top = FDROP.h * ss(-38, -47, z) * (z > FDROP.z ? 1 : 0);
  const n = Math.sin(x * 0.13 + z * 0.07) + 0.6 * Math.sin(x * 0.31 - z * 0.19) + 0.3 * Math.sin(x * 0.7 + z * 0.53);
  const fl = d < 1 ? ss(0.2, 2.5, flatD(x, z)) : 1;
  return top + f * (0.1 * n * fl + (d > 0 ? ss(0, 6, d) * (2.7 + n * 0.55) + ss(6, 30, d) * 2.5 : 0));
}
const routeD = (x, z) => { let m = 1e9; for (let i = 1; i < ROUTE.length; i++) { const a = ROUTE[i - 1], b = ROUTE[i], d = segD(x, z, a[0], a[1], b[0], b[1]); if (d < m) m = d; } return m; };

function forestGround() {
  const W0 = 160, D = 141, geo = new THREE.PlaneGeometry(W0, D, 160, 120).rotateX(-Math.PI / 2); geo.translate(0, 0, -27 - D / 2);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), hx = [-22.9, -109.75, 1.9, -106.25];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, H(x, z)); const p = z < -30 ? 1 - ss(1.1, 2.6, routeD(x, z)) : 0, o = ss(0, 3, fd(x, z)), v = 0.6 + 0.28 * p - 0.14 * o + 0.06 * Math.sin(x * 1.7 + z * 2.3);
    col[i * 3] = v * 1.05; col[i * 3 + 1] = v * (0.92 + 0.05 * o); col[i * 3 + 2] = v * 0.78;
  }
  // Loch über dem Stollen und unter den Häusern (die haben eigene Böden)
  const cut = [hx, [-28.2, -69.6, -20, -57.4], [14, -98.6, 37.9, -90.8], [14, -91, 29.8, -86.9], [-42, -140.5, -30, -120.6]], ix = [], I = geo.index.array;
  for (let t = 0; t < I.length; t += 3) { const P = [0, 1, 2].map(k => [pos.getX(I[t + k]), pos.getZ(I[t + k])]), x0 = Math.min(...P.map(q => q[0])), x1 = Math.max(...P.map(q => q[0])), z0 = Math.min(...P.map(q => q[1])), z1 = Math.max(...P.map(q => q[1])); if (cut.some((c, n) => n ? x0 > c[0] && x1 < c[2] && z0 > c[1] && z1 < c[3] : x1 > c[0] && x0 < c[2] && z1 > c[1] && z0 < c[3])) continue; ix.push(I[t], I[t + 1], I[t + 2]); }
  geo.setIndex(ix); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = texMat('dirt_3', 64, 60, 0xffffff).clone(); m.vertexColors = true; const f = new THREE.Mesh(geo, m); f.receiveShadow = true; scene.add(f); f.updateMatrixWorld(); statics.push(f);
}
// Holzschild mit Schrift und Pfeil: zeigt immer, wohin es weitergeht
function woodSign(x, z, rot, txt, o = {}) {
  const y = o.y ?? H(x, z), g = new THREE.Group(), wd = texMat('wood_wall_1', 1.8, 0.5, 0x8a745a), w = o.w || 1.9, h = o.h || 0.5, by = o.by ?? 1.75;
  const add = (sx, sy, sz, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wd); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); };
  if (!o.wall) add(0.12, by + 0.35, 0.12, 0, (by + 0.35) / 2, -0.09); add(w, h, 0.06, 0, by, 0);
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const q = c.getContext('2d'); let fs = c.height * 0.62; do { q.font = 'bold ' + fs + 'px "Arial Narrow", Arial, sans-serif'; fs -= 3; } while (q.measureText(txt).width > 470); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = o.color || '#e8dcc0'; q.fillText(txt, 256, c.height * 0.54); q.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 160; k++) { q.globalAlpha = rnd(0.2, 0.7); q.fillRect(rnd(0, 512), rnd(0, c.height), rnd(2, 9), 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.9), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: o.glow ?? 0.12 })); m.position.set(0, by, 0.035); g.add(m);
  g.position.set(x, y, z); g.rotation.y = rot * DEG; scene.add(g); g.updateMatrixWorld(true); return g;
}
// Laterne am Weg: die Kette der Lichter führt zum Ziel
function lantern(x, z, o = {}) { const y = o.y ?? H(x, z); slab(x, y + 1.05, z, 0.1, 2.1, 0.1, 'wood_wall_1', { tint: 0x6a5844 }); slab(x, y + 2.16, z, 0.2, 0.22, 0.2, 'metal_rusty_tsk_1', { tint: 0x8a7050, collide: false }); return lamp([x, y + 2.18, z], o.c || 0xffb050, o.i || 6.5, 13, { flick: 0.06, glow: 1.3 }); }

function buildForest() {
  const old = new Set(scene.children), O = { cottage: [-24, -60], store: [26, -92], church: [-36, -130] };
  // ---------- Häuser
  W.cottage = place('h_cottage', [O.cottage[0], FDROP.h - 0.34, O.cottage[1]]); W.store = place('h_store', [O.store[0], -0.34, O.store[1]]); W.church = place('h_church', [O.church[0], -0.34, O.church[1]]);
  const step = (x, y, z, w, d) => slab(x, y, z, w, 0.12, d, 'concrete_7', { tint: 0x9a9284 }); step(-22.2, FDROP.h, -70.4, 2.4, 1.1); step(20, 0, -85.9, 3, 1.2); step(24, 0, -99.5, 2, 1); step(-36, 0, -119.7, 3.4, 1.2); step(-36, 0, -145.4, 2.4, 1);
  // ---------- Mauer im Garten: runter geht es, zurück nicht
  slab(-23.5, FDROP.h / 2 - 0.02, -75.72, 22, FDROP.h, 1.5, 'concrete_wall_12', { tint: 0xa8a090 });
  for (const [x, w] of [[-31, 5], [-16, 6]]) slab(x, FDROP.h + 0.45, -75.2, w, 0.9, 0.2, 'wood_wall_1', { tint: 0x7a6650 });
  // ---------- Straße mit liegengebliebenen Autos
  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 7.2).rotateX(-Math.PI / 2), texMat('asphalt_hr_1', 60, 6, 0xb8ae9c)); road.position.set(10, 0.035, -81); road.receiveShadow = true; scene.add(road); road.updateMatrixWorld(true);
  for (let x = -28; x < 52; x += 5) { const l = slab(x, 0.045, -81, 2.2, 0.012, 0.14, 'plaster_1', { tint: 0xc8c0a8, collide: false, cast: false }); l.receiveShadow = true; }
  place('car_02', [-24, 0.03, -83.4], 100); place('car_04', [-3, 0.03, -78.3], 68); place('car_01', [8, 0.03, -83.6], 115); place('car_05', [31, 0.03, -79.2], 82); place('car_03', [49, 0.03, -80], 20);
  for (const [x, z, r] of [[-31, -79, 90], [-31.2, -82, 85], [52.5, -83.5, 70], [53, -78, 95]]) place('ub_jersey_barrier', [x, 0.03, z], r);
  for (const [x, z] of [[4, -77.6], [14, -77], [34, -84.8]]) deco('ub_traffic_cone_round', [x, 0.03, z], R(0, 90)); place('ub_dumpster_full_lid_open_red', [12.4, 0.02, -101.5], 90); place('ub_dumpster_lid_closed_blue', [36.6, 0.02, -101], -90);
  // ---------- Hinter dem Laden
  place('mine_crate', [33, 0, -104], 12); place('mine_crate2', [31.5, 0, -105.2], 70); place('mine_barrel', [16.4, 0, -100.6]); place('mine_barrel2', [15.4, 0, -100.9], 40);
  // ---------- Stollen: Mundloch, Röhre, Ausgang
  const tun = place('mine_tunnel', [-10.5, -0.12, -108], 90); W.tunnel = tun; tun.traverse(m => { if (m.isMesh) m.material.side = THREE.DoubleSide; });
  for (const s of [1, -1]) { const x = s > 0 ? 2.05 : -23.05; for (const k of [-1, 1]) { slab(x, 2.4, -108 + k * 3.65, 0.9, 5.6, 3.7, 'dirt_3', { tint: 0x6f665a }); circles.push([x + s * 0.9, -108 + k * 3.1, 0.6]); deco('stone_2', [x + s * 0.7, -0.2, -108 + k * 3.2], R(0, 360), { s: 1.1 }); } slab(x, 4.3, -108, 0.9, 2.2, 3.9, 'dirt_3', { tint: 0x6f665a });
    for (const k of [-1, 1]) slab(x + s * 0.5, 1.6, -108 + k * 1.75, 0.3, 3.2, 0.3, 'wood_wall_1', { tint: 0x7a6248 }); slab(x + s * 0.5, 3.2, -108, 0.34, 0.34, 4.2, 'wood_wall_1', { tint: 0x7a6248 }); lamp([x + s * 0.8, 2.75, -108], 0xffb050, 8, 13, { flick: 0.15, glow: 1.2 }); }
  for (const x of [-4, -11, -18]) lamp([x, 2.55, -107], 0xff9a40, x === -11 ? 2.5 : 4.5, 9, { flick: x === -11 ? 0.8 : 0.2, glow: 0.8 });
  place('mine_wagon', [-13.4, 0.02, -108.7], 90, { s: 0.8 }); place('mine_barrel', [-6.8, 0, -109.1]); place('mine_generator', [6.4, 0.02, -110.2], 30);
  // ---------- Kirchplatz und Friedhof
  const grave = (x, z) => { const t = R(), y = H(x, z), r = R(-9, 9), g = { tint: RP([0x8c8a82, 0x77756e, 0x9a968c]) }; if (t < 0.4) { const a = slab(x, y + 0.55, z, 0.12, 1.2, 0.14, 'concrete_7', g), b = slab(x, y + 0.8, z, 0.62, 0.12, 0.13, 'concrete_7', g); a.rotation.z = b.rotation.z = r * DEG * 0.5; for (const q of [a, b]) q.updateMatrixWorld(true); } else { const a = slab(x, y + 0.4, z, 0.62, 0.95, 0.14, 'concrete_7', g); a.rotation.set(r * DEG, r * DEG, 0); a.updateMatrixWorld(true); } };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) if (R() < 0.85) grave(-52 + i * 2.5 + R(-0.3, 0.3), -132.5 + j * 2.7 + R(-0.3, 0.3));
  for (let j = 0; j < 6; j++) for (const s of [-1, 1]) if (R() < 0.82) { const x = -36 + s * 3.1 + R(-0.25, 0.25), z = -123.5 - j * 2.1, a = R() < 0.25 ? R(-22, 22) : R(-3, 3); const p = slab(x, 0.52, z, 3.4, 0.08, 0.42, 'wood_wall_1', { tint: 0x7c6048 }), b = slab(x, 0.82, z + 0.24, 3.4, 0.62, 0.07, 'wood_wall_1', { tint: 0x7c6048 }), l = slab(x, 0.27, z, 3.1, 0.46, 0.12, 'wood_wall_1', { tint: 0x5c4838 }); void a; void p; void b; void l; }
  // Altar mit dem Notstromkasten der Anlage
  slab(-36, 0.6, -139, 2.6, 1, 0.9, 'concrete_7', { tint: 0xb0a898 }); slab(-36, 2.6, -140.35, 0.16, 2.4, 0.12, 'wood_wall_1', { tint: 0x5c4030, collide: false }); slab(-36, 3.05, -140.35, 1.3, 0.16, 0.12, 'wood_wall_1', { tint: 0x5c4030, collide: false });
  W.churchLamp = lamp([-36, 2.6, -138.3], 0xffb060, 8, 14, { flick: 0.15, glow: 1 }); for (const [x, z] of [[-40.8, -124], [-31.2, -131]]) lamp([x, 1.7, z], 0xff9040, 4, 8, { flick: 0.4, glow: 0.5 }); for (const [dx, dy] of [[-0.9, 1.25], [0.9, 1.25]]) lamp([-36 + dx, dy, -139], 0xffa040, 2.5, 6, { flick: 0.5, glow: 0.4 });
  W.churchBox = mount('wall_box_1', [-32.3, 1.45, -139.9], 0, { far: 2 }); W.churchBoxLamp = lamp([-32.3, 2.3, -139.6], 0xff3020, 4, 7, { glow: 0.8 });
  // ---------- Umwege mit Beute: Hochstand, Lagerplatz, Wrack, Bunkerrand
  const hy = H(29.5, -50); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) slab(29.5 + dx, hy + 1.6, -50 + dz, 0.16, 3.2, 0.16, 'wood_wall_1', { tint: 0x7a6a58 });
  slab(29.5, hy + 3.2, -50, 2.4, 0.12, 2.4, 'wood_wall_1', { tint: 0x7a6a58 }); slab(29.5, hy + 3.75, -51.15, 2.4, 1, 0.08, 'wood_wall_1', { tint: 0x7a6a58 }); slab(28.35, hy + 3.75, -50, 0.08, 1, 2.4, 'wood_wall_1', { tint: 0x7a6a58 }); deco('ladder_hr_1_long', [29.7, hy + 3.3, -48.75], 0, { s: [1, 0.41, 1], rx: -14 }); place('wooden_crate_1', [29.1, hy, -49.8], 20); lamp([29.5, hy + 2.7, -50], 0xffc070, 3, 8, { flick: 0.3, glow: 0.6 });
  const cy = H(-47, -62); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; deco('stone_5', [-47 + Math.cos(a) * 0.8, cy, -62 + Math.sin(a) * 0.8], R(0, 360), { s: 0.6 }); } for (const a of [0.4, 2.2, 4.1]) { const x = -47 + Math.cos(a) * 2.4, z = -62 + Math.sin(a) * 2.4; deco('tree_log_1', [x, H(x, z), z], a / DEG + 90, { s: 0.8 }); } W.fire = lamp([-47, cy + 0.4, -62], 0xff6a20, 7, 10, { flick: 0.9, glow: 1 });
  W.wreck = place('van_1', [51.6, H(51.6, -117.5) + 1.5, -117.5], 30, { rz: 88 }); lamp([48.2, H(48, -114) + 0.5, -114], 0xffd090, 3, 8, { flick: 0.5, glow: 0.5 });
  place('shed_ax_1', [23.2, H(23, -130.5), -130.5], -90).traverse(o => { if (o.name === 'door_hr_7') { o.rotation.y += 1.5; o.traverse(m => m.userData.noCollide = true); } });
  // ---------- Schilder und Lichterkette
  woodSign(-3.2, -36.5, 20, '◄ HAUS'); woodSign(3.4, -41.5, 0, 'HOCHSTAND ►', { w: 1.7 }); woodSign(-13.6, -74.2, 0, 'STRASSE ▼', { w: 1.6 }); woodSign(-10, -77.4, 0, 'LADEN ►', { w: 2 }); woodSign(11.2, -86.3, 0, 'DURCH DEN LADEN ►', { w: 2.3 });
  woodSign(10.2, -103.6, 90, '▲ STOLLEN', { w: 2 }); woodSign(-26, -106, 70, '▲ KIRCHE'); woodSign(-29, -146.6, 0, 'ANLAGE 7 ►', { color: '#ff8a70' }); woodSign(-15, -141.6, 40, 'ANLAGE 7 ►', { color: '#ff8a70' });
  for (const [x, z] of [[-3.6, -31], [3.6, -37], [-6.5, -40.5], [-15.6, -47], [-19.4, -54.6], [-20, -72.5], [-15.5, -77], [-9, -85], [2, -77.4], [17, -85.3], [22.6, -86], [18, -100.6], [10.5, -110], [-26.5, -111], [-31, -107.8], [-39, -119], [-33, -119], [-38, -147], [-27, -151.8], [-19.5, -143.6], [-9, -141.2]]) lantern(x, z);
  const inLamp = (x, y, z, i = 5) => lamp([x, y, z], 0xffd49a, i, 10, { flick: 0.12, glow: 0.6 }); inLamp(-22.2, FDROP.h + 2.5, -62.5, 6); inLamp(-22, FDROP.h + 2.4, -68, 3.5); inLamp(19, 2.6, -89, 5); inLamp(23, 2.6, -95, 6); inLamp(33, 2.6, -94, 3); inLamp(-33, 2.6, -142.8, 4);
  // Rotes Leuchtfeuer über dem Bunker: von überall als Ziel zu sehen
  slab(4.6, 4, -150.5, 0.22, 8, 0.22, 'metal_rusty_tsk_1', { tint: 0x7a7a7a }); W.beacon = lamp([4.6, 8.3, -150.5], 0xff2a18, 5, 30, { glow: 3.2 }); W.beacon.sprite.material.fog = false;
  bakeSince(old, [W.wreck, road]);
  // ---------- Bäume: am Rand des Weges dicht, dahinter lockerer
  const trees = { pine_tree_n_1: [], pine_tree_n_2: [], pine_tree_n_1_1: [], pine_tree_n_2_2: [], pine_tree_n_3: [], pine_tree_n_3_2: [], tree_5: [], tree_6: [], tree_7: [], tree_8: [] }, occ = [], free = (x, z, r) => { for (const o of occ) if ((o[0] - x) ** 2 + (o[1] - z) ** 2 < (o[2] + r) ** 2) return false; return true; };
  const inHouse = (x, z, r = 0) => FS.some(f => f.r && f.r[4] && shapeD(f, x, z) < r), tun0 = (x, z) => x > -26 && x < 5 && z > -113 && z < -103;
  for (let t = 0; t < 14000 && occ.length < 470; t++) {
    const x = R(-74, 74), z = R(-163, -29), d = fd(x, z); if (d < 1.1 && !(d < -2.6 && !inHouse(x, z, 1.5) && routeD(x, z) > 3.4 && R() < 0.07) || inHouse(x, z, 2.4) || tun0(x, z)) continue; if (d > 14 && R() < 0.6 || d > 26) continue;
    const r = d < 6 ? R(1.1, 1.7) : 1.6 + R(0, 1.2); if (!free(x, z, r)) continue; occ.push([x, z, r]); const n = R() < 0.16 ? RP(['tree_5', 'tree_6', 'tree_7', 'tree_8']) : R() < 0.06 ? RP(['pine_tree_n_3', 'pine_tree_n_3_2']) : RP(['pine_tree_n_1', 'pine_tree_n_2', 'pine_tree_n_1_1', 'pine_tree_n_2_2']), s = R(0.85, 1.35); trees[n].push([x, H(x, z) - 0.2, z, R(0, 6.3), s]); circles.push([x, z, 0.32 * s]);
  }
  for (const n in trees) scatter(n, trees[n]);
  const under = { fern_1: [], fern_2: [], fern_3: [], grass_3: [], grass_4: [], grass_1: [], wheat_1: [], tree_1: [], tree_9: [], mushroom_n_1: [], stone_4: [], stone_5: [] };
  for (let i = 0; i < 9000; i++) {
    const x = R(-60, 60), z = R(-157, -29), d = fd(x, z); if (d > 9 || inHouse(x, z, 0.4) || tun0(x, z) || Math.abs(z + 75.7) < 1.3 && d < 0.5) continue; const q = routeD(x, z); if (q < 1.4 || d < -1.5 && q < 3 && R() < 0.6) continue; const r = R();
    let n = d < 0 ? (r < 0.5 ? 'grass_3' : r < 0.82 ? 'grass_4' : r < 0.9 ? 'grass_1' : r < 0.95 ? 'stone_4' : 'stone_5') : r < 0.3 ? 'fern_1' : r < 0.36 ? 'fern_2' : r < 0.42 ? 'fern_3' : r < 0.62 ? 'grass_3' : r < 0.74 ? 'grass_1' : r < 0.8 ? 'wheat_1' : r < 0.88 ? 'tree_1' : r < 0.95 ? 'tree_9' : r < 0.96 ? 'mushroom_n_1' : 'grass_4';
    under[n].push([x, H(x, z) - 0.03, z, R(0, 6.3), R(0.7, 1.3)]);
  }
  for (const n in under) scatter(n, under[n], { shadow: n.startsWith('tree') || n === 'fern_3', veg: true });
  const rocks = { stone_1: [], stone_2: [], stone_3: [], tree_log_1: [], tree_stump_1: [] };
  for (let i = 0; i < 1500; i++) { const x = R(-58, 58), z = R(-155, -32), d = fd(x, z); if (d < 0.7 || d > 4.5 || inHouse(x, z, 2.6) || tun0(x, z) || !free(x, z, 0.8) || R() < 0.72) continue; const n = RP(['stone_1', 'stone_2', 'stone_2', 'stone_3', 'tree_log_1', 'tree_stump_1']); occ.push([x, z, 1.2]); rocks[n].push([x, H(x, z) - 0.25, z, R(0, 6.3), R(0.8, 1.5)]); }
  for (const n in rocks) scatter(n, rocks[n]);
  buildBeams();
}
// ---------- Ablauf im Wald: nächster Schritt, Speicherpunkte, Sirene und Durchhalten in der Kirche
const forestRun = { hold: 0, cp: 0, wave: 0 };
const FCP = [[1, -22.2, -52, 0, (x, z) => z < -46.5 && z > -56 && x < -13], [2, -20, -79, -Math.PI / 2, (x, z) => z < -77 && z > -86], [3, 24, -102, Math.PI / 2, (x, z) => z < -99.4 && z > -108 && x > 12], [4, -30, -111, Math.PI / 3, (x, z) => x < -25 && z < -106 && z > -121]];
function updateForestRun(dt) {
  if (mapIdx !== 1 || !live()) return; const all = [player.pos, ...mates().map(m => m.pos)].filter(p => p.x < 200), any = f => all.some(p => f(p.x, p.z)), host = !MP.on || MP.host;
  if (any((x, z) => z < -56 && x < -19 && z > -76)) complete('house', 'Das Forsthaus. Leer – und hinten ist die Wand eingerissen.');
  if (any((x, z) => z < -88 && z > -99.4 && x > 13)) complete('store', 'Der Laden. Hinten raus, da brennt noch Licht.');
  if (any((x, z) => x < -24.5 && z < -104 && z > -121)) complete('mine', 'Da vorn, die Kirche. Von dort läuft der Notstrom der Anlage.');
  for (const [n, x, z, yaw, f] of FCP) if (forestRun.cp < n && f(player.pos.x, player.pos.z)) { forestRun.cp = n; checkpoint = { pos: V(x, z), yaw, idx: 1 }; }
  if (W.beacon) W.beacon.on = (performance.now() / 900 | 0) % 2 ? 1 : 0.25;
  if (!flags.siren || flags.bunkerDoor) return;
  forestRun.hold -= dt; const w = [[58, 10], [42, 9], [25, 11], [9, 7]];
  if (host && forestRun.wave < w.length && forestRun.hold < w[forestRun.wave][0]) { const k = forestRun.wave++; callHorde(w[k][1], ['Sie haben die Sirene gehört!', 'Noch mehr – durch die Fenster sehen!', 'Die nächste Welle!', 'Gleich ist die Tür offen!'][k]); if (k === 2) { const s = hordeSpot(14, 30); if (s) { const m = new Monster('contort', s.enter ? s.enter.setY(0) : s.pos, { mode: 'lurk' }); m.last.copy(player.pos); m.alert(); } } }
  forestRun.sn = (forestRun.sn || 0) - dt; if (forestRun.sn <= 0) { forestRun.sn = 6.5; playAt(new THREE.Vector3(0, 7, -150), 'daemon_roar_1', 1.3, 20, 1.7); }
  if (forestRun.hold <= 0 && mpOnce('B')) W.openBunker();
}
