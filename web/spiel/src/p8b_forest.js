// ================================================================ WALD: großes Waldgebiet bei Nacht. Straße, Pfade, Wohnhaus, Jagdhütte, Rangerstation, Diner, Siedlung, Kirche, Bunker im Berg
// Alles entlang von Linienzügen [x, z, Breite, Höhe] und Rechtecken. f:1 = ebene Fläche für ein Gebäude (dort wächst nichts)
const BZ = -318;                                                                        // Bunkertor
const FP = [
  [[0, -18, 5.5, 0], [0, -34, 5, 0], [0, -50, 4.6, 0.1]],                               // Tor des Industriegebiets
  [[-56, -57, 4.6, 1.2], [-42, -54, 4.6, 0.9], [-26, -50, 4.6, 0.5], [-8, -51, 4.6, 0.2], [9, -55, 4.6, 0.3]],      // Straße, erster Abschnitt
  [[-32, -87, 2, 1.2], [-44, -84, 2, 2], [-53, -77, 2, 2.4]], [[-56, -75, 6.5, 2.5], [-56.1, -75, 6.5, 2.5]],       // Zeltplatz im Westen
  [[-1, -87, 2.3, 1.1], [8, -91, 2.3, 1.8], [15, -97, 2.6, 2.8]], [[24, -101, 12.5, 3.2], [24.1, -101, 12.5, 3.2]], // Pfad zur Jagdhütte
  [[32, -108, 1.9, 3.4], [37, -114, 1.9, 4.4], [36, -121, 1.9, 5.4]], [[36, -125, 5, 5.8], [36.1, -125, 5, 5.8]],   // Hochstand auf dem Hügel
  [[33, -95, 2.3, 3], [40, -87, 2.3, 2.6], [47, -79, 3, 2.1]],
  [[36, -69, 4.6, 1.4], [50, -79, 4.6, 2.2], [60, -92, 4.6, 2.9], [62, -103, 4.6, 3.2]],                            // Straße, zweiter Abschnitt
  [[63, -99, 3.2, 3.1], [74, -100, 3.4, 4.6]], [[78, -114, 3, 5], [75, -124, 2.6, 4.2], [67, -128, 2.8, 3.5], [58, -128, 3, 3.1]],   // Rangerstation, Pfad zurück
  [[58, -127, 4.6, 3.1], [50, -136, 4.6, 2.9], [36, -143, 4.6, 2.8], [18, -147, 4.6, 2.6], [-2, -148, 4.6, 2.4], [-18, -149, 4.6, 2], [-30, -150.5, 4.6, 1.5]],   // Straße am Diner, Brücke eingestürzt
  [[-14, -176, 2.4, 2.3], [-26, -174, 2.2, 1.9], [-34.5, -175.2, 1.9, 1.3]], [[-45.8, -178.9, 1.9, 1.5], [-56, -181, 2.6, 2]],          // Baumstamm über den Bach
  [[-52, -163, 4.6, 1.2], [-58, -180, 4.6, 2], [-62, -198, 4.6, 3], [-56, -214, 4.6, 3.8], [-46, -230, 4.6, 4], [-38, -244, 4.6, 4], [-30, -253, 4.6, 4]],   // Straße jenseits des Bachs
  [[-60, -190, 2, 2.6], [-72, -196, 2, 4], [-78, -206, 2, 5.4], [-79.5, -210, 2, 5.8]], [[-80, -212, 5.5, 5.8], [-80.1, -212, 5.5, 5.8]],   // Versteck in den Felsen
  [[27, -188, 2.5, 2.4], [32, -198, 2.4, 1.9]], [[31, -207, 8, 1.6], [31.1, -207, 8, 1.6]], [[29, -210, 2.3, 1.6], [25, -215, 2.3, 1.5], [18, -219.4, 2, 1.4]],   // Lagerplatz am Bach
  [[11.6, -232, 2, 1.4], [8, -238, 2.3, 2.6], [4, -246, 2.6, 3.8]],
  [[-33, -266, 2.6, 4.2], [-44, -267, 2.4, 5.4], [-54, -266, 2.6, 6.8]],                 // Siedlung → Kirche
  [[-56, -299, 2, 6.8], [-46, -295, 1.8, 6], [-40, -303, 1.8, 4.6], [-30, -308, 1.8, 3], [-22, -301, 1.8, 1.6], [-11, -306, 2.4, 0.2]],   // dichter Pfad zum Bunker
  [[11, -302, 1.8, 0.2], [20, -297, 1.8, 1.2], [24, -294.6, 1.8, 1.6]], [[25, -294, 4.2, 1.6], [25.1, -294, 4.2, 1.6]],
];
const FR = [
  { r: [-34, -67, 4, -52.5], h: 0.93 }, { r: [-34, -92, 4, -65], h: 1 }, { r: [-30, -78, -14, -66], h: 1, f: 1 }, { r: [-10, -78, -2.6, -70], h: 1, f: 1 },   // Wohnhaus mit Garage
  { r: [19, -109, 29, -101], h: 3.2, f: 1 }, { r: [72, -118, 107, -88], h: 5 }, { r: [80, -111, 96, -99], h: 5, f: 1 },                                      // Jagdhütte, Rangerstation
  { r: [-15, -193, 34, -149.5], h: 2.4 }, { r: [-3, -188.4, 21.6, -163.6], h: 2.4, f: 1 }, { r: [-11.5, -163.8, 29.5, -152.6], h: 2.4, f: 1 },                                                                    // Diner mit Parkplatz
  { r: [-36, -279, 31, -242], h: 4 }, { r: [-1, -275.6, 25, -257.6], h: 4, f: 1 }, { r: [-25, -274.6, -15, -258.6], h: 4, f: 1 }, { r: [14, -250, 22, -244], h: 4, f: 1 }, { r: [-20, -250, -12, -244], h: 4, f: 1 },   // Siedlung
  { r: [-75, -271.4, -53, -259], h: 7 }, { r: [-80, -285, -68.5, -263], h: 7 }, { r: [-68.5, -291, -55.5, -270], h: 7, f: 1 }, { r: [-64.5, -295, -55.5, -289.6], h: 7, f: 1 }, { r: [-68, -303.5, -54, -293.6], h: 7 },   // Kirche
  { r: [-13, -317.4, 13, -295], h: 0 }, { r: [-10, -317.4, 10, -298], h: 0, f: 1 }, { r: [-1.7, -321, 1.7, -316], h: 0, f: 1 },                              // Bunkervorplatz
];
const FROAD = [[-74, -61], [-56, -57], [-42, -54], [-26, -50], [-8, -51], [9, -55], [24, -62], [36, -69], [50, -79], [60, -92], [62, -103], [61, -116], [58, -127], [50, -136], [36, -143], [18, -147], [-2, -148], [-18, -149], [-30, -150.5], [-42, -155], [-52, -163], [-58, -180], [-62, -198], [-56, -214], [-46, -230], [-38, -244], [-30, -253]];
const FBACH = [[114, -196, 3], [82, -204, 2.2], [56, -214, 1.2], [34, -224, 0.5], [14, -226, 0.1], [-6, -216, -0.1], [-22, -202, -0.4], [-37, -186, -0.7], [-43, -168, -1], [-41, -152, -1.3], [-50, -136, -1.6], [-78, -122, -2.1], [-114, -116, -2.6]];
// Brücken: [x1,z1,x2,z2,halbe Breite]
const FBR = [[17.4, -219.8, 11.6, -232, 1.15], [-35.2, -175.4, -45.4, -178.8, 0.85]];
const FS = []; for (const p of FP) for (let i = 1; i < p.length; i++) FS.push({ s: [p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], (p[i - 1][2] + p[i][2]) / 2], h: [p[i - 1][3], p[i][3]] });
for (const r of FR) FS.push(r); const FBS = FBR.map(b => ({ s: b, br: 1 })); FS.push(...FBS); const FFL = FR.filter(r => r.f);
// Hauptweg (nur für Tests)
const ROUTE = [[0, -26], [0, -48], [-20, -55], [-22, -60], [-21, -72], [-21, -84], [-1, -87], [8, -91], [15, -97], [33, -95], [47, -79], [60, -92], [74, -100], [78, -114], [67, -128], [36, -143], [27, -158], [27, -188], [31, -207], [17, -220], [12, -232], [4, -248], [-28, -255], [-44, -267], [-62, -268], [-62, -297], [-46, -295], [-30, -308], [-11, -306], [0, -312]];
const segD = (x, z, a, b, c, d) => { const vx = c - a, vz = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(x - a - vx * t, z - b - vz * t); };
const segT = (x, z, a, b, c, d) => { const vx = c - a, vz = d - b; return Math.max(0, Math.min(1, ((x - a) * vx + (z - b) * vz) / (vx * vx + vz * vz || 1))); };
const lineD = (L, x, z) => { let m = 1e9; for (let i = 1; i < L.length; i++) { const d = segD(x, z, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1]); if (d < m) m = d; } return m; };
const shapeD = (f, x, z) => { if (f.s) { const s = f.s; return segD(x, z, s[0], s[1], s[2], s[3]) - s[4]; } const r = f.r, dx = Math.max(r[0] - x, x - r[2]), dz = Math.max(r[1] - z, z - r[3]); return dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz); };
// Abstand zum Rand der begehbaren Fläche: < 0 innen
function fd(x, z) { let m = 1e9; for (const f of FS) { const d = shapeD(f, x, z); if (d < m) m = d; } return m; }
const flatD = (x, z) => { let m = 1e9; for (const f of FFL) m = Math.min(m, shapeD(f, x, z)); return m; };
const FFLAT = (x, z) => flatD(x, z) < 0.4;
// nächster Punkt, der mindestens rad innerhalb liegt
function fdIn(x, z, rad) {
  let m = 1e9, b = null; for (const f of FS) { const d = shapeD(f, x, z); if (d < m) { m = d; b = f; } } if (m <= -rad) return { x, z };
  if (b.s) { const s = b.s, t = segT(x, z, s[0], s[1], s[2], s[3]), cx = s[0] + (s[2] - s[0]) * t, cz = s[1] + (s[3] - s[1]) * t, l = Math.hypot(x - cx, z - cz) || 1, k = Math.min(1, Math.max(0, s[4] - rad) / l); return { x: cx + (x - cx) * k, z: cz + (z - cz) * k }; }
  const r = b.r; return { x: THREE.MathUtils.clamp(x, r[0] + rad, r[2] - rad), z: THREE.MathUtils.clamp(z, r[1] + rad, r[3] - rad) };
}
// Harte Grenze: niemand verlässt das Gelände, egal wie hoch er springt
function forestClamp(p, rad) { if (p.z > -25.5 || p.x > 200) return; const d = fd(p.x, p.z); if (d <= -rad) return; const q = fdIn(p.x, p.z, rad); p.x = q.x; p.z = q.z; }
// ---------- Höhenkarte, 1 m Raster (Netz und Rechnung benutzen dieselben Werte)
const HGX = -140, HGZ = -404, HGW = 271, HGH = 379; let HG = null;
function bachBed(x, z) { let m = 1e9, y = 0; for (let i = 1; i < FBACH.length; i++) { const a = FBACH[i - 1], b = FBACH[i], d = segD(x, z, a[0], a[1], b[0], b[1]); if (d < m) { m = d; y = a[2] + (b[2] - a[2]) * segT(x, z, a[0], a[1], b[0], b[1]); } } return [m, y]; }
function rawH(x, z) {
  const f = ss(-27, -38, z); if (f <= 0) return 0; let sw = 0, sh = 0, d = 1e9;
  for (const q of FS) { if (q.br) continue; const e = shapeD(q, x, z); if (e < d) d = e; const g = q.s ? e + q.s[4] : Math.max(0, e), w = 1 / (g * g + 5) ** 2, h = q.s ? q.h[0] + (q.h[1] - q.h[0]) * segT(x, z, q.s[0], q.s[1], q.s[2], q.s[3]) : q.h; sw += w; sh += w * h; }
  let y = sh / sw; const n = Math.sin(x * 0.13 + z * 0.07) + 0.6 * Math.sin(x * 0.31 - z * 0.19) + 0.3 * Math.sin(x * 0.7 + z * 0.53), n2 = Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.052) + 0.5 * Math.sin(x * 0.09 - z * 0.071);
  const rd = lineD(FROAD, x, z), db = Math.max(0, Math.min(d, rd - 4.2)), fl = flatD(x, z);
  y += 0.13 * n * ss(3, 5.5, rd) * ss(0.3, 3, fl);
  y += ss(0, 6, db) * (2.1 + n * 0.6 + n2 * 0.8) + ss(5, 32, db) * (4.5 + n2 * 4.5);
  if (fl < 3) { let b = null, m = 1e9; for (const q of FFL) { const e = shapeD(q, x, z); if (e < m) { m = e; b = q; } } y += (b.h - y) * (1 - ss(0.3, 3, fl)); }
  const [bd, by] = bachBed(x, z); if (bd < 12) y = Math.min(y, by + (y - by) * ss(1.5, 3.9, bd) + ss(3, 12, bd) * 0.01 + 0.12 * Math.sin(x * 1.9 + z * 1.3) * (1 - ss(1, 2.5, bd)));
  // der Berg hinter dem Bunker
  const mz = ss(-300, -322, z); if (mz > 0 && d > 0) y += mz * (ss(0, 3.2, d) * 7.5 + ss(2.5, 34, d) * 34 + ss(3, 9, d) * n * 1.3) * ss(-90, -40, x) ;
  if (mz > 0 && d > 0 && x < -40) y += mz * ss(4, 30, d) * 20 * (1 - ss(-90, -40, x));
  return y * f;
}
function buildHG() { HG = new Float32Array(HGW * HGH); for (let j = 0; j < HGH; j++) for (let i = 0; i < HGW; i++) HG[j * HGW + i] = rawH(HGX + i, HGZ + j); for (const b of FBR) { b[5] = gridH(b[0], b[1]) + 0.05; b[6] = gridH(b[2], b[3]) + 0.05; } }
function gridH(x, z) {
  const u = Math.min(HGW - 1.001, Math.max(0, x - HGX)), v = Math.min(HGH - 1.001, Math.max(0, z - HGZ)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * HGW + i;
  return a + b <= 1 ? HG[k] + (HG[k + 1] - HG[k]) * a + (HG[k + HGW] - HG[k]) * b : HG[k + HGW + 1] + (HG[k + HGW] - HG[k + HGW + 1]) * (1 - a) + (HG[k + 1] - HG[k + HGW + 1]) * (1 - b);
}
// Boden unter den Füßen: auf einer Brücke die Bohlen
function H(x, z) {
  if (!HG) buildHG(); const y = gridH(x, z);
  if (z > -240 && z < -170) for (const b of FBR) if (segD(x, z, b[0], b[1], b[2], b[3]) < b[4] + 0.1) { const vx = b[2] - b[0], vz = b[3] - b[1], t = ((x - b[0]) * vx + (z - b[1]) * vz) / (vx * vx + vz * vz); if (t >= 0 && t <= 1) return Math.max(y, b[5] + (b[6] - b[5]) * t); }
  return y;
}
const routeD = (x, z) => { let m = 1e9; for (const p of FP) { const d = lineD(p, x, z); if (d < m) m = d; } return m; };

// Gelände in Kacheln, Farbmischung Erde / Waldboden / Fels je Eckpunkt
function forestGround() {
  H(0, -60); const cut = [[-29.4, -77.4, -14.6, -66.6], [19.6, -108.4, 28.4, -101.6], [80.6, -110.4, 95.4, -99.6], [0, -275, 24, -258.6], [-24, -273.6, -16, -259.6], [14.6, -249.4, 21.4, -244.6], [-19.4, -249.4, -12.6, -244.6], [-68, -290.4, -56, -270.6]];
  const m = texMat('dirt_3', 2.5, 2.5, 0xffffff).clone(); m.vertexColors = true; const rep = t => { const q = texs[t].clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 4; q.needsUpdate = true; return q; }, tg = rep('grass_4'), tr = rep('rock_3');
  m.onBeforeCompile = s => { s.uniforms.tG = { value: tg }; s.uniforms.tR = { value: tr }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 mixa; varying vec2 vMixa;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMixa = mixa;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tG, tR; varying vec2 vMixa;').replace('#include <map_fragment>', 'vec4 cD = texture2D(map, vMapUv); vec4 cG = texture2D(tG, vMapUv); vec4 cR = texture2D(tR, vMapUv * 0.55);\ncG.rgb *= vec3(1.0, 1.06, 0.92);\nfloat kg = smoothstep(0.35, 0.65, vMixa.x + (cG.g - 0.2) * 0.9); diffuseColor.rgb *= mix(mix(cD.rgb, cG.rgb, kg), cR.rgb * 1.7, vMixa.y);'); };
  m.customProgramCacheKey = () => 'waldboden';
  const N = 30; for (let cj = 0; cj < HGH - 1; cj += N) for (let ci = 0; ci < HGW - 1; ci += N) {
    const w = Math.min(N, HGW - 1 - ci), h = Math.min(N, HGH - 1 - cj), P = [], C = [], U = [], M = [], Nn = [], I = [];
    for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) {
      const x = HGX + ci + i, z = HGZ + cj + j, y = gridH(x, z), sx = gridH(x + 1, z) - gridH(x - 1, z), sz = gridH(x, z + 1) - gridH(x, z - 1), l = Math.hypot(sx, 2, sz), q = z < -30 ? routeD(x, z) : 0, o = ss(1, 2.7, q + 0.7 * Math.sin(x * 0.9 + z * 0.7)), steep = Math.hypot(sx, sz) / 2, [bd] = bachBed(x, z);
      P.push(x, y, z); Nn.push(-sx / l, 2 / l, -sz / l); U.push(x / 2.5, -z / 2.5); M.push(Math.max(0, o * (1 - 0.7 * (1 - ss(1.5, 3.4, bd)))), ss(0.95, 1.7, steep)); const v = 0.72 + 0.24 * (1 - o) + 0.07 * Math.sin(x * 1.7 + z * 2.3) - 0.25 * (1 - ss(1, 3, bd)); C.push(v, v * 0.97, v * 0.9);
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = HGX + ci + i, z = HGZ + cj + j; if (cut.some(c => x >= c[0] && x + 1 <= c[2] && z >= c[1] && z + 1 <= c[3])) continue; if (z >= -27) continue; const k = j * (w + 1) + i; I.push(k, k + w + 1, k + 1, k + 1, k + w + 1, k + w + 2); }
    if (!I.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('mixa', new THREE.Float32BufferAttribute(M, 2)); g.setIndex(I); g.computeBoundingBox();
    const f = new THREE.Mesh(g, m); f.receiveShadow = true; f.castShadow = false; f.userData.cull = true; scene.add(f); f.updateMatrixWorld(); statics.push(f); (W.ground ||= []).push(f);
  }
}
// Band entlang einer Linie (Asphalt, Wasser)
function ribbon(L, half, tex, tint, yf, o = {}) {
  const c = new THREE.CatmullRomCurve3(L.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), len = c.getLength(), n = Math.ceil(len / 1.2), K = 6, out = []; let P = [], U = [], I = [], k0 = 0;
  const flush = () => { if (I.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingBox(); const m = new THREE.Mesh(g, o.mat || texMat(tex, 2.5, 2.5, tint)); m.receiveShadow = true; m.castShadow = false; m.userData.cull = true; m.userData.bau = true; scene.add(m); m.updateMatrixWorld(true); out.push(m); } P = []; U = []; I = []; k0 = 0; };
  let run = false; for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), gap = o.gap && o.gap(p.x, p.z); if (gap) { flush(); run = false; continue; }
    const w = half + (o.rough || 0) * Math.sin(i * 1.7) * 0.5 + (o.rough || 0) * Math.sin(i * 0.63); for (let k = 0; k <= K; k++) { const u = (k / K * 2 - 1) * w, x = p.x - t.z * u, z = p.z + t.x * u; P.push(x, yf(x, z, i / n, p), z); U.push(u / 2.5, i / n * len / 2.5); }
    if (run) { const a = (k0 - 1) * (K + 1), b = k0 * (K + 1); for (let k = 0; k < K; k++) I.push(a + k, a + k + 1, b + k, a + k + 1, b + k + 1, b + k); } run = true; k0++;
    if (k0 > 28) { const last = P.slice(-(K + 1) * 3), lu = U.slice(-(K + 1) * 2); flush(); P = last; U = lu; k0 = 1; }
  }
  flush(); return { c, len, out };
}
const onG = (x, z, dy = 0) => [x, H(x, z) + dy, z];
// Lampe mit Glas an einem Pfosten (nur an Häusern und Lagern)
function lantern(x, z, o = {}) { const y = o.y ?? H(x, z); slab(x, y + 1.05, z, 0.1, 2.1, 0.1, 'wood_wall_1', { tint: 0x6a5844 }); slab(x, y + 2.16, z, 0.2, 0.22, 0.2, 'metal_rusty_tsk_1', { tint: 0x8a7050, collide: false }); return lamp([x, y + 2.18, z], o.c || 0xffb050, o.i || 5, 12, { flick: 0.06, glow: 1.1 }); }
function campfire(x, z) { const y = H(x, z); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; deco('stone_5', [x + Math.cos(a) * 0.8, y, z + Math.sin(a) * 0.8], R(0, 360), { s: 0.7 }); } for (const a of [20, 95, 160]) deco('wooden_plank_2', [x, y + 0.06, z], a); return lamp([x, y + 0.45, z], 0xff6a20, 7, 11, { flick: 0.9, glow: 1 }); }
// Sitzstamm: zu hoch zum Drübersteigen, also ein echtes Hindernis
function logSeat(x, z, r) { place('tree_log_1', onG(x, z), r, { s: 0.8, collide: false }); for (const u of [-1, -0.5, 0, 0.5, 1]) circles.push([x + Math.cos(r * DEG) * u, z - Math.sin(r * DEG) * u, 0.32]); }
function tent(x, z, rot, tint) {
  const y = H(x, z), a = rot * DEG, c = Math.cos(a), s = Math.sin(a), T = (u, v, h) => [x + u * c + v * s, y + h, z - u * s + v * c], Q = quadSink(), W0 = 1.25, L = 1.6, h = 1.65;
  for (const k of [-1, 1]) { const A = T(k * W0, -L, -0.1), B = T(k * W0, L, -0.1), C = T(0, L, h), D = T(0, -L, h); Q.put('fabric_tx_1', tint, A, B, C, D, 2 * L, 2); Q.put('fabric_tx_1', tint, B, A, D, C, 2 * L, 2); }
  { const A = T(-W0, -L, -0.1), B = T(W0, -L, -0.1), C = T(0, -L, h); Q.put('fabric_tx_1', tint, A, B, C, C, 2 * W0, 1.7); Q.put('fabric_tx_1', tint, B, A, C, C, 2 * W0, 1.7); const D = T(-W0, L, -0.1), E = T(-0.35, L + 0.3, -0.05), F = T(0, L, h); Q.put('fabric_tx_1', tint, D, E, F, F, 1, 1.7); Q.put('fabric_tx_1', tint, E, D, F, F, 1, 1.7); }
  for (const m of Q.done(true)) { m.userData.cull = true; m.geometry.computeBoundingBox(); } const p = T(0.45, 0, 0.04); deco('old_mattress_mp_1', p, rot + 90, { s: 0.85 }); return T(-0.5, 0.6, 0.05);
}
// umgestürzter Baum: Stamm quer von a nach b
function fallen(x, z, rot, o = {}) { const n = o.n || 'pine_tree_n_1', y = H(x, z) + (o.y ?? 0.28), s = o.s || 1.25, g = place(n, [x, y, z], 0, { s, collide: false }); g.rotation.order = 'YXZ'; g.rotation.set(0, rot * DEG, (o.tilt ?? 86) * DEG); g.updateMatrixWorld(true); deco('tree_stump_1', onG(x, z, -0.1), R(0, 360), { s: 1.1 }); return g; }
function fenceLine(x1, z1, x2, z2, o = {}) {
  const n = o.n || 'fence_a_1', w = o.w || 4, L = Math.hypot(x2 - x1, z2 - z1), k = Math.max(1, Math.round(L / w)), ry = Math.atan2(-(z2 - z1), x2 - x1) / DEG;
  for (let i = 0; i < k; i++) { const t = (i + 0.5) / k, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t, broke = !o.hard && R() < (o.broke ?? 0.25); if (broke && R() < 0.5) continue; const a = H(x1 + (x2 - x1) * i / k, z1 + (z2 - z1) * i / k), b = H(x1 + (x2 - x1) * (i + 1) / k, z1 + (z2 - z1) * (i + 1) / k); const g = place(n, [x, (a + b) / 2 - 0.05, z], ry, { s: [L / k / w, 1, 1], collide: !!o.hard }); g.rotation.order = 'YZX'; g.rotation.z = Math.atan2(b - a, L / k); if (broke) { g.rotation.x = R(0.5, 1.3) * (R() < 0.5 ? -1 : 1); g.position.y += 0.05; } g.updateMatrixWorld(true); }
  if (o.hard) wallBox(x1 - (x1 === x2 ? 0.12 : 0), z1 - (z1 === z2 ? 0.12 : 0), x2 + (x1 === x2 ? 0.12 : 0), z2 + (z1 === z2 ? 0.12 : 0), -20, H(x1, z1) + 6);
}
const forest = { spots: [], b: {} };
// Schuppen mit offener Tür
const shedOpen = (n, x, z, r) => place(n, onG(x, z), r).traverse(o => { if (/^door/.test(o.name)) { o.visible = false; o.traverse(m => { m.visible = false; m.userData.noCollide = true; }); const s = Math.sin(r * DEG), k = Math.cos(r * DEG); tuer(x + 0.9 * s, onG(x, z)[1], z + 0.9 * k, Math.abs(k) > 0.5, 1, 2.1, 'schuppen', { t: 0.06 }); } });

function buildForest() {
  const old = new Set(scene.children), keep = [];
  // ---------- Häuser aus dem Baukasten
  const haus = (id, D) => { const B = bau({ id, ext: 'holz', win: 0.55, ...D }); forest.b[id] = B; bauFurnish(B); for (const k in B.rooms) for (const s of B.rooms[k].spots) forest.spots.push({ ...s, h: id }); return B; };
  haus('f_haus', { x: -30, z: -78, y: 1, holz: 'a_putz', dach: 'roofing_2', kamin: [-29.2, -70], plans: [plan(8, 6, ['W', 0, 2, 2, 5], ['A', 0, 0, 2, 1], ['F', 3, 0, 4, 5], ['K', 5, 2, 7, 5], ['B', 5, 0, 7, 1]), plan(8, 6, ['S', 0, 0, 2, 2], ['T', 0, 3, 2, 5], ['G', 3, 0, 4, 5], ['U', 5, 0, 7, 2], ['C', 5, 3, 7, 5], ['^', 3, 1, 3, 3])],
    rooms: { W: { st: 'wohn', k: 'wohnen' }, A: { st: 'wohn', k: 'arbeit' }, F: { st: 'wohn', k: 'flur2' }, K: { st: 'holz', k: 'wohnkueche' }, B: { st: 'bad', k: 'badezimmer' }, S: { st: 'schlaf', k: 'schlafen' }, T: { st: 'schlaf', k: 'schlafen' }, G: { st: 'wohn', k: 'flur2', lit: false }, U: { st: 'bad', k: 'badezimmer', lit: false }, C: { st: 'holz', k: 'abstell' } },
    open: [[0, 'h', 4, 6, 'd'], [0, 'h', 4, 0, 'd'], [0, 'v', 3, 4, 'd'], [0, 'v', 3, 0, 'd'], [0, 'v', 5, 4, 'd'], [0, 'v', 5, 0, 'd'], [1, 'v', 3, 0, 'd'], [1, 'v', 3, 4, 'd'], [1, 'v', 5, 1, 'd'], [1, 'v', 5, 4, 'd']], stairs: [{ f: 0, c: 3, r: 1, d: 'n', len: 3, tex: 'wood_wall_1', tint: 0x8a7258 }] });
  haus('f_garage', { x: -10, z: -78, y: 1, holz: 'a_putz', first: 'z', win: 0.2, plans: [plan(3, 4, ['G', 0, 0, 2, 3])], rooms: { G: { st: 'fabrik', k: 'schuppen' } }, open: [[0, 'h', 0, 4, 'D'], [0, 'v', 0, 1, 'd']] });
  haus('f_jagd', { x: 19, z: -109, y: 3.2, holz: 'a_braun', dach: 'metal_roof_tx_1', kamin: [20.2, -106], plans: [plan(5, 4, ['J', 0, 0, 2, 3], ['S', 3, 0, 4, 1], ['K', 3, 2, 4, 3])], rooms: { J: { st: 'holz', k: 'jagd' }, S: { st: 'holz', k: 'schlafen' }, K: { st: 'holz', k: 'wohnkueche' } }, open: [[0, 'h', 1, 4, 'd'], [0, 'v', 3, 0, 'd'], [0, 'v', 3, 3, 'd']] });
  haus('f_ranger', { x: 80, z: -111, y: 5, holz: 'a_gruen', win: 0.7, plans: [plan(8, 6, ['E', 0, 3, 4, 5], ['R', 5, 3, 7, 5], ['F', 0, 2, 7, 2], ['S', 0, 0, 2, 1], ['B', 3, 0, 4, 1], ['L', 5, 0, 7, 1])],
    rooms: { E: { st: 'holz', k: 'ranger' }, R: { st: 'holz', k: 'funkraum' }, F: { st: 'holz', k: 'flur2' }, S: { st: 'holz', k: 'schlafsaal' }, B: { st: 'bad', k: 'badezimmer' }, L: { st: 'holz', k: 'abstell' } }, open: [[0, 'h', 2, 6, 'd'], [0, 'h', 3, 3, 'd'], [0, 'h', 6, 3, 'd'], [0, 'h', 1, 2, 'd'], [0, 'h', 3, 2, 'd'], [0, 'h', 6, 2, 'd'], [0, 'v', 0, 2, 'd'], [0, 'h', 6, 0, 'd']] });
  haus('f_h1', { x: 14, z: -250, y: 4, holz: 'a_braun', dach: 'metal_roof_tx_1', kamin: [15, -245], plans: [plan(4, 3, ['J', 0, 0, 3, 2])], rooms: { J: { st: 'holz', k: 'huette' } }, open: [[0, 'h', 1, 0, 'd']] });
  haus('f_h2', { x: -20, z: -250, y: 4, holz: 'a_rot', dach: 'metal_roof_tx_1', plans: [plan(4, 3, ['J', 0, 0, 1, 2], ['S', 2, 0, 3, 2])], rooms: { J: { st: 'holz', k: 'wohnkueche' }, S: { st: 'schlaf', k: 'schlafen' } }, open: [[0, 'h', 0, 0, 'd'], [0, 'v', 2, 1, 'd']] });
  // Häuser und Diner aus den Paketen
  W.cottage = place('h_cottage', [-20, 3.66, -264]); W.store = place('h_store', [12, 3.66, -264]); W.church = place('h_church', [-62, 6.66, -280]); W.diner = place('h_diner', [8, 2.48, -172]); slab(9.3, 2.375, -176, 23, 0.1, 23, 'tiles_floor_3', { tint: 0x707880 }); keep.push(W.diner);
  for (const [hx, hy, hz, L] of [[-20, 3.66, -264, [['z', -0.05, -2.5], ['z', -0.05, 0.55], ['x', 0.85, -5.6], ['x', 1.75, -9.6], ['x', 1.85, 2.7]]], [12, 3.66, -264, [['x', -10.95, 1.2], ['z', -7.9, -4.7], ['x', -6.95, 1.2], ['x', -2, -6.8], ['z', 0.1, 3.3], ['x', 2, 1.2, 1], ['z', 4.1, 0.25]]], [-62, 6.66, -280, [['x', -0.05, -14.7], ['x', 4.95, -10.6], ['x', 0, 9.6]]], [8, 2.48, -172, [['z', -0.35, 4.2], ['x', 0.65, 3.15], ['x', -4.9, -6.45], ['x', 2.5, -6.45], ['z', 5.5, -9.7]]]]) for (const [k, u, v, sw] of L) tuer(hx + u, hy, hz + v, k === 'x', 'mess', 0, 'holz', { t: 0.14, sw });
  const step = (x, y, z, w, d) => slab(x, y, z, w, 0.12, d, 'concrete_7', { tint: 0x9a9284 }); step(6, 4, -257.9, 3, 1.2); step(10, 4, -271.5, 2, 1); step(-18.2, 4, -258.4, 2.4, 1.1); step(-18.2, 4, -274.4, 2.4, 1.1); step(-62, 7, -269.7, 3.4, 1.2); step(-62, 7, -295.4, 2.4, 1); for (const [x, y, z] of [[-21, 1, -65.5], [-21, 1, -78.5], [22, 3.2, -100.5], [85, 5, -98.5]]) step(x, y, z, 2, 1);
  // ---------- Straße: Asphalt mit Rissen, Mittellinie, Strommasten
  const far = (x, z, a, b, r) => Math.hypot(x - a, z - b) < r, brk = (x, z) => far(x, z, -41.5, -155, 5.6), road = ribbon(FROAD, 3.3, 'asphalt_hr_1', 0x9a948a, (x, z) => gridH(x, z) + 0.07, { rough: 0.25, gap: brk });
  { const Q = quadSink(), n = Math.floor(road.len / 5); for (let i = 1; i < n; i++) { const p = road.c.getPointAt(i / n), t = road.c.getTangentAt(i / n); if (brk(p.x, p.z) || R() < 0.12) continue; const q = (u, v) => { const x = p.x + t.x * u - t.z * v, z = p.z + t.z * u + t.x * v; return [x, gridH(x, z) + 0.095, z]; }; Q.put('plaster_1', 0x8a8470, q(-1.1, -0.07), q(-1.1, 0.07), q(1.1, 0.07), q(1.1, -0.07), 1, 1); } for (const m of Q.done(false, false)) { m.userData.cull = null; } }
  { const m = Math.floor(road.len / 21), top = []; const wires = []; for (let i = 0; i <= m; i++) { const p = road.c.getPointAt(i / m), t = road.c.getTangentAt(i / m), side = 5.3; let x = p.x - t.z * side, z = p.z + t.x * side; if (flatD(x, z) < 1.5 || bachBed(x, z)[0] < 3 || Math.abs(x) < 6 && z > -50) { x = p.x + t.z * side; z = p.z - t.x * side; } if (flatD(x, z) < 1 || bachBed(x, z)[0] < 3 || Math.abs(x) < 6 && z > -50) { top.push(null); continue; }
      const y = gridH(x, z), lean = R(-3.5, 3.5), a = Math.atan2(t.x, t.z), pole = slab(x, y + 3.9, z, 0.24, 8, 0.24, 'wood_wall_1', { tint: 0x5a4a3a, collide: false }); pole.rotation.set(0, a, lean * DEG); const arm = slab(x, y + 7.3, z, 1.9, 0.14, 0.14, 'wood_wall_1', { tint: 0x5a4a3a, collide: false }); arm.rotation.set(0, a, lean * DEG); for (const o of [pole, arm]) o.updateMatrixWorld(true); circles.push([x, z, 0.2]); top.push([x, y + 7.4, z, Math.cos(a), -Math.sin(a), i]); }
    for (let i = 1; i < top.length; i++) { const A = top[i - 1], B = top[i]; if (!A || !B || far((A[0] + B[0]) / 2, (A[2] + B[2]) / 2, 61, -112, 9)) continue; for (const k of [-0.8, 0.8]) for (let s = 0; s < 8; s++) for (const u of [s / 8, (s + 1) / 8]) wires.push(A[0] + A[3] * k + (B[0] + B[3] * k - A[0] - A[3] * k) * u, A[1] + (B[1] - A[1]) * u - 5 * u * (1 - u), A[2] + A[4] * k + (B[2] + B[4] * k - A[2] - A[4] * k) * u); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x0c0c0e })); l.frustumCulled = false; scene.add(l); }
  // liegengebliebene Autos, Sperren
  const car = (n, x, z, r) => place(n, onG(x, z, 0.07), r), bar = (n, x, z, r) => place(n, onG(x, z), r);
  car('car_02', -60.5, -58.6, 100); car('car_04', -46.5, -52.6, 65); for (const [x, z, r] of [[-61.4, -55, 95], [-61.6, -61.6, 80]]) bar('ub_jersey_barrier', x, z, r);
  car('car_01', -14, -48.6, 95); fallen(17, -53, 200, { s: 1.3 }); fallen(15.4, -62, -35, { s: 1.15, n: 'pine_tree_n_2' }); bar('barricade_b_3', 12.8, -56, 110);
  fallen(33, -65, 150, { s: 1.2 }); car('car_05', 43, -72, 48); car('car_03', 58.4, -88, 12); bar('barricade_a_1', 60.6, -107, 5); bar('barricade_a_1', 64, -107, -8); car('car_04', 62.2, -111, 70); fallen(57, -115, 20, { s: 1.35 });
  { const g = slab(61.5, gridH(61, -112) + 1.1, -112.5, 0.26, 9, 0.26, 'wood_wall_1', { tint: 0x5a4a3a, collide: false }); g.rotation.set(0, 0.5, 80 * DEG); g.updateMatrixWorld(true); lamp([64.6, gridH(64, -111) + 0.9, -110.5], 0x9ac8ff, 3, 8, { flick: 1, glow: 0.7 }); }
  car('car_02', 51, -133, 60); car('car_05', 6, -146.6, 82); bar('ub_jersey_barrier', -33.6, -149, 70); bar('ub_jersey_barrier', -33.8, -153, 100); deco('ub_traffic_cone_round', onG(-31.5, -147.6), 0); deco('ub_traffic_cone_round', onG(-32, -151), 40);
  bar('ub_jersey_barrier', -48.6, -160.6, 40); W.wreck = place('van_1', [-41, -0.2, -157.5], 30, { rz: 78 }); keep.push(W.wreck); car('car_01', -60, -196, 15); car('car_03', -44.5, -231.5, 40);
  // eingestürzte Straßenbrücke: Platten hängen in den Bach
  for (const [x, z, y, rx, rz] of [[-36.4, -152.4, 0.6, 3, 16], [-46.6, -158.8, 0.5, 6, -19], [-41, -154.2, -0.9, 9, 5]]) { const s = slab(x, y, z, 5, 0.35, 6.4, 'concrete_7', { tint: 0x8a857a, collide: false }); s.rotation.set(rx * DEG, 0.6, rz * DEG); s.updateMatrixWorld(true); }
  // ---------- Bach und Brücken
  const wm = new THREE.MeshStandardMaterial({ map: (() => { const t = texs.water_2.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; })(), color: 0x3a5058, transparent: true, opacity: 0.82, roughness: 0.25, metalness: 0 }); W.water = wm;
  ribbon(FBACH, 2.7, 'water_2', 0, (x, z, t, p) => bachBed(p.x, p.z)[1] + 0.32, { mat: wm });
  FBR.forEach((b, k) => { const L = Math.hypot(b[2] - b[0], b[3] - b[1]), a = Math.atan2(b[2] - b[0], b[3] - b[1]), n = Math.floor(L / (k ? 0.9 : 0.3)), sl = Math.atan2(b[5] - b[6], L), at = (t, u = 0) => [b[0] + (b[2] - b[0]) * t + Math.cos(a) * u, b[5] + (b[6] - b[5]) * t, b[1] + (b[3] - b[1]) * t - Math.sin(a) * u];
    const bx = (t, u, dy, w, h, l, tex, tint, yaw = 0, ro = 0) => { const p = at(t, u), m = slab(p[0], p[1] + dy, p[2], w, h, l, tex, { tint, collide: false }); m.rotation.order = 'YXZ'; m.rotation.set(sl, a + yaw, ro); m.updateMatrixWorld(true); };
    if (!k) { for (let i = 0; i <= n; i++) if (R() > 0.07) bx(i / n, R(-0.05, 0.05), -0.05, 2.4, 0.07, 0.25, 'wood_wall_1', i % 3 ? 0x8a7258 : 0x6a5844, R(-0.04, 0.04)); for (const u of [-1.05, 1.05]) { bx(0.5, u, -0.2, 0.18, 0.24, L, 'wood_wall_1', 0x5a4a38); bx(0.5, u * 1.08, 0.95, 0.09, 0.09, L, 'wood_wall_1', 0x7a6650); for (let i = 0; i <= 6; i++) bx(i / 6, u * 1.08, 0.45, 0.11, 1.1, 0.11, 'wood_wall_1', 0x6a5844); } }
    else { for (const u of [-0.5, 0, 0.5]) { const p = at(0.5, u), m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, L + 1.6, 8), texMat('wood_2', 2, 8, 0xc0b0a0)); m.position.set(p[0], p[1] - 0.33, p[2]); m.rotation.order = 'YXZ'; m.rotation.set(Math.PI / 2 + sl, a, 0); m.castShadow = m.receiveShadow = true; scene.add(m); m.updateMatrixWorld(true); } }
    const w = b[4] + 0.15, A = at(0, -w), B2 = at(0, w), C = at(1, w), D = at(1, -w); hiddenTris([[A, B2, C], [A, C, D]]);
  });
  // ---------- Wohnhaus: Zaun trennt Vorgarten und Garten
  fenceLine(-34, -72, -30.2, -72, { hard: 1, w: 4 }); fenceLine(-13.8, -72, -10.2, -72, { hard: 1 }); fenceLine(-3.8, -72, 4, -72, { hard: 1 }); fenceLine(-33.6, -56, -24, -56); fenceLine(-18, -56, -9, -56); fenceLine(-33.6, -91.4, -8, -91.4); fenceLine(3.6, -66, 3.6, -56.5);
  place('mail_box_mx_1', onG(-19, -56.6), 0); shedOpen('shed_ax_1', -28, -87.6, 90); place('ub_dumpster_lid_closed_blue', onG(1.6, -69.6), 90); place('bench_mx_1_1', onG(-16, -80.6), 0); car('car_03', -7, -62.5, 178); lamp([-21, 3.6, -65.4], 0xffc070, 6, 11, { flick: 0.1, glow: 0.8 }); lamp([-21, 3.5, -78.6], 0xffc070, 4, 9, { flick: 0.5, glow: 0.6 });
  // ---------- Zeltplatz im Westen
  W.fire = campfire(-56, -74.6); forest.tents = [tent(-59.6, -77, 60, 0x9a8a5a), tent(-54.5, -79.4, 10, 0x6a7a5a)]; for (const [x, z, r] of [[-53.4, -73, 80], [-57, -71.8, 10]]) logSeat(x, z, r); place('wooden_crate_1', onG(-52, -76.4), 20);
  // ---------- Jagdhütte, Hochstand
  lamp([22, 5.7, -100.4], 0xffc070, 6, 11, { flick: 0.12, glow: 0.8 }); place('tree_stump_1', onG(15.5, -103), 0); deco('axe_mx_1', onG(15.5, -103, 0.62), 40, { rx: 160 }); for (let i = 0; i < 3; i++) for (let k = 0; k < 4 - i; k++) deco('tree_log_1', onG(30.4 + i * 0.12, -106.8 + k * 0.62 + i * 0.3, 0.02 + i * 0.32), 90, { s: 0.62 }); wallBox(29.6, -107.4, 31.6, -104.2, -20, 5.2); shedOpen('shed_ax_1', 32, -98.6, 200); fenceLine(14, -108, 14, -100); fallen(27, -92, 100, { s: 0.9 });
  const Q = quadSink(); { const y = H(36, -126) + 3.2; walkway(Q, 34.6, -127.4, 37.4, -124.6, y, { rails: 'nwe', tex: 'wood_wall_1', tint: 0x7a6a58, rt: 0x7a6a58, y0: y - 4, beams: false, posts: [[34.8, -127.2], [37.2, -127.2], [34.8, -124.8], [37.2, -124.8]] }); railing(Q, 34.6, -124.6, 35.45, -124.6, y, 0x7a6a58); railing(Q, 36.55, -124.6, 37.4, -124.6, y, 0x7a6a58); Q.box('metal_roof_tx_1', 0xffffff, 34.3, y + 2.3, -127.7, 37.7, y + 2.38, -124.3); for (const [x, z] of [[34.7, -127.3], [37.3, -127.3], [34.7, -124.7], [37.3, -124.7]]) Q.box('wood_wall_1', 0x6a5a48, x - 0.06, y, z - 0.06, x + 0.06, y + 2.3, z + 0.06); ladder(36, -124.52, H(36, -124), y, 0, 1); forest.hoch = [35.2, y + 0.02, -126.8]; }
  // ---------- Rangerstation mit Wachturm
  fenceLine(72.4, -117.4, 72.4, -104, { n: 'metal_fence_hr_1', w: 3.6, broke: 0.2 }); fenceLine(84, -117.6, 106.4, -117.6, { n: 'metal_fence_hr_1', w: 3.6, broke: 0.2 }); fenceLine(106.6, -117, 106.6, -88.6, { n: 'metal_fence_hr_1', w: 3.6, broke: 0.2 }); fenceLine(80, -88.4, 106, -88.4, { n: 'metal_fence_hr_1', w: 3.6, broke: 0.2 });
  car('van_1', 76, -93, 200); car('car_02', 83, -92, 95); lamp([85, 7.7, -98.3], 0xffc070, 6, 12, { flick: 0.1, glow: 0.8 }); lamp([93, 7.6, -111.7], 0xffc070, 4, 9, { flick: 0.4, glow: 0.6 }); place('generator_1', onG(99, -108), 90); place('water_barrel_1', onG(97.6, -104.6), 0); place('metal_barrel_hr_1', onG(97.5, -103.5), 0); shedOpen('shed_ax_1', 103, -113.4, -90);
  { const x = 101, z = -95, s = 1.7, y = 5 + 6; walkway(Q, x - s, z - s, x + s, z + s, y, { rails: 'nse', tex: 'wood_wall_1', tint: 0x8a7a64, rt: 0x7a6a58, y0: 4.6, posts: [[x - s + 0.2, z - s + 0.2], [x + s - 0.2, z - s + 0.2], [x - s + 0.2, z + s - 0.2], [x + s - 0.2, z + s - 0.2]] }); railing(Q, x - s, z - s, x - s, z - 0.55, y, 0x7a6a58); railing(Q, x - s, z + 0.55, x - s, z + s, y, 0x7a6a58); Q.box('metal_roof_tx_1', 0xffffff, x - s - 0.4, y + 2.5, z - s - 0.4, x + s + 0.4, y + 2.6, z + s + 0.4); for (const a of [-1, 1]) for (const b of [-1, 1]) Q.box('wood_wall_1', 0x6a5a48, x + a * (s - 0.1) - 0.07, y, z + b * (s - 0.1) - 0.07, x + a * (s - 0.1) + 0.07, y + 2.5, z + b * (s - 0.1) + 0.07); ladder(x - s - 0.08, z, H(x - s - 0.6, z), y, -1, 0); lamp([x, y + 2, z], 0xffb860, 6, 14, { glow: 1.1, flick: 0.1 }); forest.turm = [x + 1, y + 0.02, z + 1]; }
  // ---------- Diner: Parkplatz, Sitzplätze draußen
  { const g = slab(9, 2.41, -157.6, 40, 0.06, 9.6, 'asphalt_hr_1', { tint: 0x8a857a }); g.castShadow = false; for (let i = 0; i < 8; i++) slab(-8 + i * 4.6, 2.445, -159.6, 0.12, 0.012, 4.6, 'plaster_1', { tint: 0x9a947c, collide: false, cast: false }); }
  car('car_04', -5.8, -159.2, 176); car('car_01', 12.6, -159.4, 4); car('car_03', 26.4, -160.2, -8); place('ub_dumpster_full_lid_open_red', onG(24.6, -176), 90); place('ub_dumpster_lid_closed_blue', onG(24.6, -179.6), 90); deco('di_bags', onG(24, -173.4), 0);
  for (const [x, z] of [[-8.5, -167.5], [-9, -172.5], [27, -167]]) { place('di_table', onG(x, z), R(-20, 20)); for (const s of [-1, 1]) place('bench_mx_1_1', onG(x + s * 1.25, z), 90); }
  // Tankstelle: die offene Scheibe neben der Haustür ist vernagelt, sonst käme man an der Tür vorbei
  wallBox(7.55, -168.95, 7.75, -168.1, 1, 6); for (let k = 0; k < 5; k++) { const m = slab(7.56, 2.72 + k * 0.4, -168.54, 0.05, 0.24, 0.84, 'wood_wall_1', { tint: k % 2 ? 0x8a6c4c : 0x74583c, collide: false }); m.rotation.x = [0.05, -0.07, 0.03, -0.04, 0.06][k]; m.updateMatrixWorld(true); }
  lamp([4.5, 6, -164.6], 0xff3a2a, 9, 18, { flick: 0.35, glow: 1.2 }); for (const [x, z, i] of [[2, -170.5, 6], [12, -168, 5], [8, -174, 4], [6, -183, 3], [17, -181, 3]]) lamp([x, 5, z], i === 6 ? 0xffd8a0 : 0xffc890, i, 10, { flick: i < 5 ? 0.6 : 0.15, glow: 0.4 }); { const g = place('ub_street_light', [0, 0, 0], 0, { collide: false }); g.position.set(-14.5 - 10.3, 2.4, -153.5 + 12.6); g.updateMatrixWorld(true); lamp([-13.6, 8.6, -153.6], 0xffd8a0, 9, 18, { flick: 0.5, glow: 1.2 }); }
  fenceLine(-14.6, -192, 20, -192.4, { broke: 0.4 });
  // ---------- Lagerplatz am Bach
  campfire(31, -207); forest.tents.push(tent(35, -211, 200, 0x8a5a44), tent(37.2, -204.6, 270, 0x5a6a7a)); for (const [x, z, r] of [[28.6, -205.4, 60], [32.6, -204.4, 160]]) logSeat(x, z, r); place('wooden_crate_1', onG(27, -210), 10); place('supply_box_1', onG(33.8, -208.6), 40);
  // Versteck in den Felsen
  forest.tents.push(tent(-82.6, -213.6, 40, 0x7a6a4a)); place('wooden_crate_1', onG(-79, -215.6), 25); place('metal_crate_3', onG(-77.4, -214), 70); lamp(onG(-80, -211, 1), 0xffa040, 2.5, 7, { flick: 0.4, glow: 0.4 });
  // ---------- Siedlung
  shedOpen('shed_ax_1', -31, -246, 90); shedOpen('shed_ax_1', -31.4, -272, 90); place('water_tower_hm_1', onG(36, -255), 0, { s: 0.8 }); car('car_05', -4, -254.6, 78); car('car_01', 25.6, -247, 170); fireBarrel(5.4, -253.4); lantern(-9.6, -247); lantern(26.6, -259.6); lantern(-27.4, -262);
  fenceLine(-35.6, -278, -2, -278.4, { broke: 0.4 }); fenceLine(30.4, -278, 30.4, -243, { broke: 0.4 }); fenceLine(-26, -258, -26, -273, { n: 'fence_b_1', broke: 0.3 }); fenceLine(6, -242.6, 30, -242.6, { broke: 0.4 }); place('mine_crate', onG(-8.4, -263), 12); place('mine_crate2', onG(-9.6, -264.4), 70); place('mine_barrel', onG(-3, -261)); place('mine_barrel2', onG(-3.6, -262), 40); place('mine_wagon', onG(-8, -271), 70, { s: 0.8 }); place('wood_pallet_1', onG(27.6, -270), 5); place('bench_mx_1_1', onG(-10.4, -251.4), 90);
  const inLamp = (x, y, z, i = 5) => lamp([x, y, z], 0xffd49a, i, 10, { flick: 0.12, glow: 0.6 }); inLamp(-18.2, 6.5, -266.5, 5); inLamp(-18, 6.4, -272, 3.5); inLamp(5, 6.6, -261, 5); inLamp(9, 6.6, -267, 6); inLamp(19, 6.6, -266, 3); lamp([18, 6.3, -250.5], 0xffc070, 4, 9, { flick: 0.3, glow: 0.6 });
  // ---------- Kirche und Friedhof
  const grave = (x, z) => { const t = R(), y = H(x, z), r = R(-9, 9), g = { tint: RP([0x8c8a82, 0x77756e, 0x9a968c]) }; if (t < 0.4) { const a = slab(x, y + 0.55, z, 0.12, 1.2, 0.14, 'concrete_7', g), b = slab(x, y + 0.8, z, 0.62, 0.12, 0.13, 'concrete_7', g); a.rotation.z = b.rotation.z = r * DEG * 0.5; for (const q of [a, b]) q.updateMatrixWorld(true); } else { const a = slab(x, y + 0.4, z, 0.62, 0.95, 0.14, 'concrete_7', g); a.rotation.set(r * DEG, r * DEG, 0); a.updateMatrixWorld(true); } };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) if (R() < 0.85) grave(-78 + i * 2.5 + R(-0.3, 0.3), -282.5 + j * 2.7 + R(-0.3, 0.3)); fenceLine(-79.6, -284.6, -79.6, -263.4, { n: 'metal_fence_hr_1', w: 3.6 });
  baseY = 7; for (let j = 0; j < 6; j++) for (const s of [-1, 1]) if (R() < 0.82) { const x = -62 + s * 3.1 + R(-0.25, 0.25), z = -273.5 - j * 2.1; slab(x, 0.52, z, 3.4, 0.08, 0.42, 'wood_wall_1', { tint: 0x7c6048 }); slab(x, 0.82, z + 0.24, 3.4, 0.62, 0.07, 'wood_wall_1', { tint: 0x7c6048 }); slab(x, 0.27, z, 3.1, 0.46, 0.12, 'wood_wall_1', { tint: 0x5c4838 }); }
  slab(-62, 0.6, -289, 2.6, 1, 0.9, 'concrete_7', { tint: 0xb0a898 }); slab(-62, 2.6, -290.35, 0.16, 2.4, 0.12, 'wood_wall_1', { tint: 0x5c4030, collide: false }); slab(-62, 3.05, -290.35, 1.3, 0.16, 0.12, 'wood_wall_1', { tint: 0x5c4030, collide: false });
  W.churchLamp = lamp([-62, 2.6, -288.3], 0xffb060, 8, 14, { flick: 0.15, glow: 1 }); for (const [x, z] of [[-66.8, -274], [-57.2, -281]]) lamp([x, 1.7, z], 0xff9040, 4, 8, { flick: 0.4, glow: 0.5 }); for (const dx of [-0.9, 0.9]) lamp([-62 + dx, 1.25, -289], 0xffa040, 2.5, 6, { flick: 0.5, glow: 0.4 });
  W.churchBox = mount('wall_box_1', [-58.3, 1.45, -289.9], 0, { far: 2 }); W.churchBoxLamp = lamp([-58.3, 2.3, -289.6], 0xff3020, 4, 7, { glow: 0.8 }); lamp([-59, 2.6, -292.8], 0xffd49a, 4, 10, { flick: 0.12, glow: 0.6 }); baseY = 0; lantern(-59, -269); lantern(-64, -297);
  // ---------- Bunkervorplatz: Beton, Lüftung, Notlichter, Schaltkasten
  buildPortal(Q); shedOpen('shed_ax_1', 27, -292.6, -90);
  for (const m of Q.done(true)) { m.geometry.computeBoundingBox(); m.userData.cull = true; m.userData.bau = true; }
  bakeSince(old, keep); plantForest();
}
function buildPortal(Q) {
  const z = BZ, c = 'concrete_wall_12', t = 0x8f8a7e; for (const s of [-1, 1]) { const a = s * 2.55, b = s * 9.5, [x1, x2] = [Math.min(a, b), Math.max(a, b)]; Q.box(c, t, x1, -0.3, z - 3, x2, 6.6, z + 0.3); wallBox(x1, z - 3, x2, z + 0.3, -20, 7); const d = [s * 9.5, s * 11.4].sort((p, q) => p - q); Q.box(c, 0x7d786c, d[0], -0.3, z - 2, d[1], 5, z + 2.6); wallBox(d[0], z - 2, d[1], z + 2.6, -20, 6); for (const u of [3.4, 6, 8.6]) Q.box('concrete_7', 0x6f6a60, s * u - 0.35, 0, z + 0.3, s * u + 0.35, 6.2, z + 0.75); }
  Q.box(c, t, -9.5, 4, z - 5, 9.5, 8.4, z + 0.3); Q.box('concrete_7', 0x6a655a, -9.9, 8.4, z - 5, 9.9, 9, z + 1); Q.box('metal_rusty_tsk_1', 0x9a8a50, -2.7, 4.05, z + 0.3, 2.7, 4.4, z + 0.42);
  Q.box('concrete_7', 0x7a756a, -10, 0.01, z + 0.6, 10, 0.05, z + 19.5);
  for (const [x, y, s] of [[-7.3, 2.6, 1.9], [7.3, 3.4, 1.9], [-4.7, 5.4, 1.6], [4.7, 5.4, 1.6]]) deco('vent_4', [x, y, z + 0.33], 0, { s }); place('pipe_dx_2', [-8, 0, z + 1.6], 90, { s: 0.9 }); place('pipe_dx_2', [8.7, 0, z + 3], 0, { s: 0.8 }); for (const x of [-6.2, -5.8]) deco('pipe_2', [x, 0, z + 0.5], 0, { s: [1, 2.6, 1] });
  place('electrical_equipment_1', [4.6, 0.05, z + 0.32], 0); place('electrical_equipment_2', [6.2, 0.05, z + 0.32], 0); place('generator_1', [-9, 0.05, z + 9], 90);
  W.notlicht = [[-3.2, 4.6], [3.2, 4.6], [-9, 5.8], [9, 5.8]].map(([x, y], i) => lamp([x, y, z + 0.9], 0xff2414, i < 2 ? 7 : 5, 13, { glow: 1.1, on: 1 }));
  Q.box('metal_rusty_tsk_1', 0x7a7a7a, 5.9, 8.4, z - 0.6, 6.1, 15.4, z - 0.4); W.beacon = lamp([6, 15.7, z - 0.5], 0xff2a18, 6, 30, { glow: 3.2 }); W.beacon.sprite.material.fog = false;
  for (const [x, zz, r] of [[-7, z + 13, 15], [7.4, z + 12, -20], [2.6, z + 18.5, 4]]) place('ub_jersey_barrier', [x, 0.05, zz], r); place('van_1', [-6.6, 0.05, z + 16.5], 70); for (const [x, zz] of [[7.6, z + 7.6], [8.4, z + 8.4]]) place('metal_barrel_hr_2', [x, 0.05, zz], 0); place('wooden_crate_8', [-8.6, 0.05, z + 6], 5); place('supply_box_1', [-7, 0.05, z + 5.6], 30);
}
// ---------- Bäume, Unterholz, Felsen
function plantForest() {
  const occ = new Map(), ck = (x, z) => Math.floor(x / 6) * 1000 + Math.floor(z / 6), free = (x, z, r) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of occ.get(ck(x + i * 6, z + j * 6)) || []) if ((o[0] - x) ** 2 + (o[1] - z) ** 2 < (o[2] + r) ** 2) return false; return true; }, put = (x, z, r) => { const k = ck(x, z), l = occ.get(k); l ? l.push([x, z, r]) : occ.set(k, [[x, z, r]]); };
  for (const b of walls) if (b.min.x < 115 && b.max.x > -115 && b.max.z < -26) for (let x = b.min.x; x <= b.max.x + 0.1; x += 1.5) for (let z = b.min.z; z <= b.max.z + 0.1; z += 1.5) put(x, z, 0.6); for (const c of circles) if (c[1] < -26) put(c[0], c[1], 1.2);
  for (const [x, z, r] of [[-56, -74.6, 5.5], [-59.6, -77, 3], [-54.5, -79.4, 3], [31, -207, 5.5], [35, -211, 3], [37.2, -204.6, 3], [-82.6, -213.6, 3], [36, -126, 3.4], [101, -95, 4], [32, -98.6, 3], [-28, -87.6, 3], [103, -113.4, 3], [27, -292.6, 3], [15.5, -103, 1.5], [76, -93, 4], [83, -92, 4], [99, -106, 3], [-31, -246, 2.6], [-31.4, -272, 2.6], [36, -255, 5], [61.5, -112, 5], [-41, -155, 7], [-7, -62.5, 4], [-1, -69, 3], [-3, -262, 2], [-9, -264, 2.5], [-8, -271, 2.5]]) for (let a = -r; a <= r; a += 2) for (let b = -r; b <= r; b += 2) if (a * a + b * b <= r * r) put(x + a, z + b, 0.9);
  const PIN = ['pine_tree_n_1', 'pine_tree_n_2', 'pine_tree_n_1_1', 'pine_tree_n_2_2', 'pine_tree_n_3', 'pine_tree_n_3_2'], LAUB = ['tree_5', 'tree_6', 'tree_7', 'tree_8'], cell = (x, z) => Math.abs(Math.sin(Math.floor(x / 30) * 12.9 + Math.floor(z / 30) * 78.2) * 4375.5) % 1, T = {}, add = (n, it) => (T[n] ||= []).push(it), lot = (x, z) => x > -15 && x < 34 && z > -166 && z < -152 || x > -34 && x < 4 && z > -72 && z < -55 || x > 72 && x < 107 && z > -118 && z < -88 || x > -36 && x < 31 && z > -258 && z < -242 || x > -13 && x < 13 && z < -295;
  let nT = 0; for (let t = 0; t < 60000 && nT < 1900; t++) {
    const x = R(-112, 118), z = R(-345, -29), d = fd(x, z); if (d > 17 || d > 9 && R() < 0.5) continue; const dk = ss(-190, -300, z); if (d < 1.1 && (d > -2.4 || routeD(x, z) < 3.6 || lot(x, z) || R() > 0.07)) continue; if (lineD(FROAD, x, z) < 4.6 || flatD(x, z) < 2.6 || bachBed(x, z)[0] < 2.8) continue; if (z < -312 && d > 0 && x > -14 && x < 14) continue;
    const r = (d < 6 ? R(1.05, 1.6) : R(1.4, 2.4)) * (1 - 0.15 * dk); if (!free(x, z, r)) continue; put(x, z, r); nT++; const h = cell(x, z), s = R(0.95, 1.5) * (1 + 0.15 * dk), n = R() < 0.18 * (1 - dk) ? LAUB[Math.floor(h * 97) % 4] : PIN[(Math.floor(h * 53) + (R() < 0.4 ? 1 : 0)) % 6]; add(d > 7 ? n + '|f' : n, [x, gridH(x, z) - 0.25, z, R(0, 6.3), s]); circles.push([x, z, 0.3 * s]);
  }
  for (const n in T) scatter(n.split('|')[0], T[n], { shadow: !n.endsWith('|f') }); forest.trees = nT;
  const S1 = ['fern_1', 'fern_3', 'tree_9', 'tree_1', 'fern_1', 'wheat_1'], G1 = ['grass_3', 'grass_4', 'grass_1', 'grass_2'], U0 = {}, au = (n, it) => (U0[n] ||= []).push(it); let nU = 0;
  for (let i = 0; i < 60000 && nU < 9500; i++) {
    const x = R(-90, 112), z = R(-324, -29), d = fd(x, z); if (d > 6 || flatD(x, z) < 0.5 || lineD(FROAD, x, z) < 3.7 || bachBed(x, z)[0] < 2.3 || x > -11 && x < 30 && z > -163 && z < -152 || x > -11 && x < 11 && z < -297) continue; const q = routeD(x, z); if (q < 1.3 || d < -1.5 && R() < 0.45) continue; const h = cell(x, z), r = R();
    const n = d < 0 ? (r < 0.93 ? G1[(Math.floor(h * 31) + (r < 0.45 ? 1 : 0)) % 4] : r < 0.96 ? 'stone_4' : r < 0.985 ? 'stone_5' : 'mushroom_n_1') : r < 0.62 ? S1[(Math.floor(h * 41) + (r < 0.25 ? 1 : r < 0.33 ? 2 : 0)) % 6] : G1[Math.floor(h * 31) % 4]; nU++; au(n, [x, H(x, z) - 0.04, z, R(0, 6.3), R(0.75, 1.35)]);
  }
  for (const n in U0) scatter(n, U0[n], { shadow: n.startsWith('tree'), veg: true });
  const K = {}, ak = (n, it) => (K[n] ||= []).push(it);
  for (let i = 0; i < 9000; i++) { const x = R(-90, 112), z = R(-322, -32), d = fd(x, z); if (d < 0.7 || d > 4.5 || flatD(x, z) < 2.6 || lineD(FROAD, x, z) < 4.6 || !free(x, z, 0.8) || R() < 0.8 - 0.25 * ss(-280, -310, z)) continue; put(x, z, 1.2); ak(RP(['stone_1', 'stone_2', 'stone_2', 'stone_3', 'tree_log_1', 'tree_stump_1']), [x, gridH(x, z) - 0.25, z, R(0, 6.3), R(0.8, 1.6)]); }
  // Felsgruppen: rund um das Versteck, am Bach und am Fuß des Bergs
  for (const [x, z, n, r] of [[-86, -208, 6, 4], [-74, -211, 4, 3], [-81, -219, 6, 4], [-34, -312, 6, 4], [-44, -309, 5, 4], [-24, -295, 4, 3], [16, -316, 6, 3], [-18, -315, 6, 3], [30, -300, 5, 4], [38, -132, 4, 4], [22, -229, 3, 3], [5, -224, 3, 3], [62, -124, 4, 3]]) for (let i = 0; i < n; i++) { const a = x + R(-r, r), b = z + R(-r, r); const s = R(1.6, 3.4); if (fd(a, b) < 0.6 + s * 1.75) continue; ak(RP(['stone_2', 'stone_3']), [a, gridH(a, b) - 0.4, b, R(0, 6.3), s]); }
  for (let i = 0; i < 260; i++) { const k = 1 + Math.floor(R(0, FBACH.length - 1.001)), t = R(), A = FBACH[k - 1], B = FBACH[k], x = A[0] + (B[0] - A[0]) * t + R(-3, 3), z = A[1] + (B[1] - A[1]) * t + R(-3, 3); if (Math.abs(x) > 100) continue; ak(R() < 0.75 ? 'stone_4' : 'stone_1', [x, gridH(x, z) - 0.08, z, R(0, 6.3), R(0.8, 1.7)]); }
  for (const n in K) scatter(n, K[n]);
}
// ---------- Ablauf im Wald: nächster Schritt, Speicherpunkte, Sirene und Durchhalten bis zum Bunker
const forestRun = { hold: 0, cp: 0, wave: 0 };
const inR = (a, b, c, d) => (x, z) => x > a && x < c && z > b && z < d;
const FCP = [[1, -21, -82, -Math.PI / 2, inR(-34, -92, 4, -78.5)], [2, 76, -103, -Math.PI / 2, inR(72, -118, 107, -88)], [3, 0, -156, 0, inR(-15, -166, 34, -152)], [4, 3, -250, Math.PI / 2, inR(-34, -278, 30, -243)], [5, -56, -265, Math.PI / 2, inR(-80, -270, -53, -259)]];
function updateForestRun(dt) {
  if (W.water && zone === 'forest') W.water.map.offset.y -= dt * 0.12;
  if (mapIdx !== 1 || !live()) return; const all = [player.pos, ...mates().map(m => m.pos)].filter(p => p.x < 200), any = f => all.some(p => f(p.x, p.z)), host = !MP.on || MP.host;
  if (any(inR(-30, -78, -14, -66))) complete('house', 'Der Tisch ist noch gedeckt. Hier ist niemand mehr.');
  if (any(inR(80, -111, 96, -99))) complete('ranger', 'Die Rangerstation. Das Funkgerät rauscht nur noch.');
  if (any(inR(-2, -187, 21, -164.5))) complete('diner', 'Der alte Diner. Die Neonschrift brennt noch.');
  if (any(inR(-80, -291, -53, -259))) complete('siedlung', 'Die Kirche. Von hier läuft der Notstrom der Anlage.');
  for (const [n, x, z, yaw, f] of FCP) if (forestRun.cp < n && f(player.pos.x, player.pos.z)) { forestRun.cp = n; checkpoint = { pos: V(x, z), yaw, idx: 1 }; }
  const bl = (performance.now() / 900 | 0) % 2; if (W.beacon) W.beacon.on = bl ? 1 : 0.25; if (W.notlicht) W.notlicht.forEach((l, i) => l.on = (bl + i) % 2 ? 1 : 0.35);
  if (!flags.siren || flags.bunkerDoor) return;
  forestRun.hold -= dt; const w = [[58, 10], [42, 9], [25, 11], [9, 7]];
  if (host && forestRun.wave < w.length && forestRun.hold < w[forestRun.wave][0]) { const k = forestRun.wave++; callHorde(w[k][1], ['Sie haben die Sirene gehört!', 'Noch mehr – durch die Fenster sehen!', 'Die nächste Welle!', 'Gleich ist die Tür offen!'][k]); if (k === 2) { const s = hordeSpot(14, 30); if (s) { const m = new Monster('contort', s.enter ? V(s.enter.x, s.enter.z) : s.pos, { mode: 'lurk' }); m.last.copy(player.pos); m.alert(); } } }
  forestRun.sn = (forestRun.sn || 0) - dt; if (forestRun.sn <= 0) { forestRun.sn = 6.5; playAt(new THREE.Vector3(0, 9, BZ), 'daemon_roar_1', 1.6, 34, 1.7); }
  if (forestRun.hold <= 0 && mpOnce('B')) W.openBunker();
}
