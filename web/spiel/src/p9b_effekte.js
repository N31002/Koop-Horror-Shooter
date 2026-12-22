// ================================================================ SCHUSSEFFEKTE
// Mündungsfeuer, Rauch, Hülsen, Leuchtspur, Einschläge, Blut. Alles selbst gezeichnet im groben Pixel-Stil.
const FX = { ready: false };
function pixCanvas(n, fn) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = fn((i + 0.5) / n * 2 - 1, 1 - (j + 0.5) / n * 2, i, j), k = (j * n + i) * 4; if (!q) continue; d.data[k] = q[0]; d.data[k + 1] = q[1]; d.data[k + 2] = q[2]; d.data[k + 3] = q[3] ?? 255; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t;
}
// heiß innen, orange außen, in Stufen wie auf der PS1
const FIRE = [[255, 255, 236], [255, 240, 164], [255, 200, 84], [255, 142, 38], [206, 74, 16], [110, 32, 8]];
const fireCol = v => { const k = Math.min(5, Math.max(0, Math.floor(v * 6))); return [...FIRE[k], [255, 255, 245, 215, 150, 80][k]]; };
const vnoise = (s => { const h = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7 + s) * 43758.5453; return n - Math.floor(n); }; return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (h(X, Y) * (1 - a) + h(X + 1, Y) * a) * (1 - b) + (h(X, Y + 1) * (1 - a) + h(X + 1, Y + 1) * a) * b; }; })(3.7);
function initEffects() {
  if (FX.ready) return; FX.ready = true; const rn = (a, b) => a + Math.random() * (b - a);
  // Stern von vorn: unregelmäßige Zacken
  FX.star = Array.from({ length: 5 }, () => { const n = 5 + (Math.random() * 3 | 0), sp = Array.from({ length: n }, (_, i) => [(i + rn(-0.28, 0.28)) / n * 6.283, rn(0.5, 1), rn(0.1, 0.2)]), o = Math.random() * 50;
    return pixCanvas(48, (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x); let R = 0.26 + 0.1 * vnoise(x * 5 + o, y * 5); for (const [b, l, w] of sp) { let d = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); if (d < 1.2) { const side = r * Math.sin(d), len = r * Math.cos(d); if (len < l && side < w * (1 - len / l)) R = Math.max(R, r / Math.max(0.02, len / l * 0.75 + side / (w * (1 - len / l)) * 0.25)); } } const v = r / R; return v < 1 ? fireCol(v * (0.9 + 0.2 * vnoise(x * 9 + o, y * 9))) : null; }); });
  // Flamme von der Seite: schießt aus dem Lauf
  FX.jet = Array.from({ length: 4 }, () => { const o = Math.random() * 90; return pixCanvas(48, (x, y) => { const u = (x + 1) / 2, w = (0.16 + 0.62 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.12))) * (1 - u) ** 0.55 * (0.7 + 0.6 * vnoise(u * 7 + o, y * 4)); const v = Math.abs(y) / Math.max(0.01, w); return v < 1 && u < 0.98 ? fireCol(Math.max(v * 0.85, u * 0.9 - 0.12) * (0.85 + 0.3 * vnoise(u * 11 + o, y * 9))) : null; }); });
  FX.puff = Array.from({ length: 3 }, () => { const o = Math.random() * 70; return pixCanvas(32, (x, y) => { const r = Math.hypot(x, y), a = (1 - r * r) * (0.35 + 0.9 * vnoise(x * 3 + o, y * 3)); return a > 0.08 && r < 1 ? [255, 255, 255, Math.min(255, Math.round(a * 5) * 48)] : null; }); });
  const hole = pixCanvas(32, (x, y) => { const r = Math.hypot(x, y), n = vnoise(x * 6 + 9, y * 6), R = 0.5 + 0.42 * n; return r < 0.2 ? [6, 6, 6, 255] : r < 0.32 ? [22, 20, 18, 245] : r < R * 0.8 ? [72 + 44 * n, 68 + 42 * n, 62 + 38 * n, 215] : r < R ? [52, 48, 44, 120] : null; });
  const splat = pixCanvas(64, (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x), R = 0.34 + 0.55 * vnoise(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5) ** 2; const dots = vnoise(x * 11 + 40, y * 11) > 0.8 && r < 0.95; return r < R || dots ? [74 - 30 * vnoise(x * 5, y * 5), 5, 5, r < R * 0.8 ? 235 : 185] : null; });
  const add = map => new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  FX.mkStar = () => new THREE.Sprite(add(FX.star[0])); FX.jetGeo = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0);
  FX.mkJet = () => new THREE.MeshBasicMaterial({ map: FX.jet[0], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, side: THREE.DoubleSide, fog: false });
  // Punktteilchen: Funken (leuchten) und Splitter/Blut (matt)
  const pts = (n, addi) => { const g = new THREE.BufferGeometry(), P = { n, i: 0, live: 0, g, p: new Float32Array(n * 3), c: new Float32Array(n * 4), s: new Float32Array(n), v: new Float32Array(n * 3), t: new Float32Array(n), d: new Float32Array(n), gr: new Float32Array(n), fl: new Float32Array(n) };
    g.setAttribute('position', new THREE.BufferAttribute(P.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(P.c, 4)); g.setAttribute('sz', new THREE.BufferAttribute(P.s, 1));
    P.m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uH: { value: 600 } }, transparent: true, depthWrite: false, blending: addi ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute vec4 col; attribute float sz; varying vec4 vC; uniform float uH; void main() { vec4 q = modelViewMatrix * vec4(position, 1.); vC = col; gl_Position = projectionMatrix * q; gl_PointSize = sz <= 0. ? 0. : clamp(sz * uH / max(.1, -q.z), 1.5, 15.); }',
      fragmentShader: 'varying vec4 vC; void main() { if (vC.a <= 0.01) discard; gl_FragColor = vC; }' })); P.m.frustumCulled = false; P.m.visible = false; scene.add(P.m); return P; };
  FX.spark = pts(160, true); FX.bit = pts(260, false);
  const inst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = false; scene.add(m); m.userData.i = 0; return m; };
  const dm = map => new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  FX.holes = inst(new THREE.PlaneGeometry(1, 1), dm(hole), 90); FX.splats = inst(new THREE.PlaneGeometry(1, 1), dm(splat), 60);
  FX.shells = inst(new THREE.CylinderGeometry(0.0045, 0.0045, 0.021, 5), new THREE.MeshLambertMaterial({ color: 0xffffff }), 36); FX.sh = []; FX.shells.setColorAt(0, new THREE.Color(1, 1, 1));
  FX.smoke = Array.from({ length: 26 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX.puff[0], transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return { s, t: 0, v: new THREE.Vector3() }; }); FX.smi = 0;
  const tg = new THREE.BoxGeometry(0.016, 0.016, 1); FX.tr = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return { m, t: 0, a: new THREE.Vector3(), d: new THREE.Vector3(), L: 0 }; }); FX.tri = 0;
  // helles Klimpern der Hülsen
  try { const cx = listener.context, b = cx.createBuffer(1, cx.sampleRate * 0.16, cx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) { const t = i / cx.sampleRate; a[i] = (Math.sin(t * 6.283 * 4150) + 0.7 * Math.sin(t * 6.283 * 6320) + 0.4 * Math.sin(t * 6.283 * 8900)) * Math.exp(-t * 38) * 0.3; } buffers.w_tink = b; } catch (e) { console.warn(e); }
}
function fxPoint(P, x, y, z, vx, vy, vz, r, g, b, a, s, t, gr) { const i = P.i; P.i = (i + 1) % P.n; P.p.set([x, y, z], i * 3); P.v.set([vx, vy, vz], i * 3); P.c.set([r, g, b, a], i * 4); P.s[i] = s; P.t[i] = P.d[i] = t; P.gr[i] = gr; P.fl[i] = -1e9; P.m.visible = true; return i; }
function fxSmoke(p, v, size, grow, a, t, col = 0x6a645c) { const q = FX.smoke[FX.smi++ % FX.smoke.length]; q.s.material.map = pick(FX.puff); q.s.material.color.set(col); q.s.material.rotation = rnd(0, 6.28); q.s.position.copy(p); q.v.copy(v); q.t = q.T = t; q.a = a; q.z = size; q.gz = grow; q.s.scale.setScalar(size); q.s.material.opacity = a; q.s.visible = true; }
// Mündungsfeuer an einer Waffe (eigene und die der Mitspieler)
function makeFlash(gun, w) {
  const G = GUNT[w], g = new THREE.Group(); g.position.set(G.tip[0] + 0.004, G.tip[1], 0); const st = FX.mkStar(), jm = FX.mkJet(), j1 = new THREE.Mesh(FX.jetGeo, jm), j2 = new THREE.Mesh(FX.jetGeo, jm); j2.rotation.x = Math.PI / 2; const ha = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex ||= glowTexture(), color: 0xff9238, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, fog: false })); g.add(ha, st, j1, j2); for (const o of [ha, st, j1, j2]) o.frustumCulled = false; g.visible = false; gun.add(g); g.userData = { ha, st, jm, j1, j2, t: 0, w }; return g;
}
function fireFlash(g, k = 1) {
  const u = g.userData, G = GUNT[u.w], f = G.fl * k, q = G.q; u.t = u.T = q ? 0.03 : 0.055; g.visible = true; u.st.material.map = pick(FX.star); u.st.material.rotation = rnd(0, 6.28); u.st.scale.setScalar(f * rnd(0.27, 0.37)); u.ha.scale.setScalar(f * rnd(0.85, 1.05)); u.ha.material.color.set(0xff9238).multiplyScalar(q ? 0.12 : 0.55); u.st.material.color.setScalar(q ? 0.7 : 2.4);
  u.jm.map = pick(FX.jet); u.jm.color.setScalar(q ? 0.6 : 2); const L = f * rnd(0.3, 0.48), W = f * rnd(0.17, 0.25); u.j1.scale.set(L, W, 1); u.j2.scale.set(L, W, 1); g.rotation.x = rnd(0, 1.57);
}
function tickFlash(g, dt) { const u = g.userData; if (!g.visible) return; if (u.t <= 0) { g.visible = false; return; } u.t -= dt; const k = Math.max(0.25, u.t / u.T); u.st.material.opacity = u.jm.opacity = u.ha.material.opacity = Math.min(1, k * 1.5); if (k < 0.7) u.st.scale.multiplyScalar(0.86); }
const _m4 = new THREE.Matrix4(), _fq = new THREE.Quaternion(), _fs = new THREE.Vector3(), _fp = new THREE.Vector3(), _fv = new THREE.Vector3(), _fn = new THREE.Vector3(), _z1 = new THREE.Vector3(0, 0, 1), fxRay = new THREE.Ray(), _col = new THREE.Color();
// Punkt der Arme-Szene an dieselbe Bildstelle der Welt übertragen
function fpToWorld(v, dist = 0.75) { fpCam.updateMatrixWorld(); v.project(fpCam); v.z = 0.5; v.unproject(camera).sub(camera.position).normalize().multiplyScalar(dist).add(camera.position); return v; }
function stamp(M, p, n, size) { const i = M.userData.i; M.userData.i = (i + 1) % M.instanceMatrix.count; M.count = Math.min(M.instanceMatrix.count, Math.max(M.count, i + 1)); _fq.setFromUnitVectors(_z1, n).multiply(_q2.setFromAxisAngle(_z1, rnd(0, 6.28))); _m4.compose(_fp.copy(p).addScaledVector(n, 0.008), _fq, _fs.set(size, size, 1)); M.setMatrixAt(i, _m4); M.instanceMatrix.needsUpdate = true; }
// Einschlag in der Umgebung
function fxImpact(p, n, dir, k = 1, snd = true) {
  if (!FX.ready || p.distanceToSquared(camera.position) > 3600) return;
  stamp(FX.holes, p, n, rnd(0.075, 0.115)); const soil = zone === 'forest' && n.y > 0.6 || zone === 'yard' && n.y > 0.9, r = _fv.copy(dir).addScaledVector(n, -2 * dir.dot(n)).multiplyScalar(0.5).add(n).normalize();
  if (!soil) for (let i = 0; i < 7 * k; i++) { const s = rnd(2, 7.5); fxPoint(FX.spark, p.x, p.y, p.z, r.x * s + rnd(-2, 2), r.y * s + rnd(-1, 2.6), r.z * s + rnd(-2, 2), 1.8, rnd(0.55, 1.05), 0.14, 1, rnd(0.008, 0.016), rnd(0.12, 0.4), 11); }
  for (let i = 0; i < 7 * k; i++) { const s = rnd(0.8, 3.2), g = rnd(0.02, 0.06); fxPoint(FX.bit, p.x, p.y, p.z, n.x * s + rnd(-1.1, 1.1), n.y * s + rnd(0, 1.8), n.z * s + rnd(-1.1, 1.1), soil ? g * 0.9 : g, soil ? g * 0.7 : g * 0.96, soil ? g * 0.45 : g * 0.9, 1, rnd(0.014, 0.034), rnd(0.4, 0.9), 12); }
  const c = soil ? 0x2c241a : 0x57524a; fxSmoke(_fp.copy(p).addScaledVector(n, 0.05), _b.copy(n).multiplyScalar(rnd(0.5, 0.9)), 0.12, 0.75, 0.42, 0.7, c); if (k > 0.6) fxSmoke(_fp.copy(p).addScaledVector(n, 0.1), _b.copy(n).multiplyScalar(rnd(1.2, 2)), 0.08, 0.5, 0.3, 0.45, c);
  if (snd) { playAt(p.clone(), sv(soil ? 'w_soft' : 'i_wall'), soil ? 0.5 : 0.7, 4, rnd(0.92, 1.1)); if (!soil && Math.random() < 0.28) playAt(p.clone(), sv('i_ric'), 0.75, 4, rnd(0.9, 1.15)); }
}
let hitDir = null;
// Blut: Tropfen, feiner Nebel und Flecken an Wand oder Boden dahinter
function spawnBlood(p, dir = hitDir, k = 1) {
  if (!FX.ready || noBlood) return; const d = dir ? _fv.copy(dir).normalize() : _fv.set(rnd(-1, 1), 0.3, rnd(-1, 1)).normalize(), dx = d.x, dy = d.y, dz = d.z;
  for (let i = 0; i < 16 * k; i++) { const back = i % 4 === 0 ? -0.5 : 1, s = rnd(0.8, 4.4) * back, g = rnd(0.12, 0.34); fxPoint(FX.bit, p.x + rnd(-0.05, 0.05), p.y + rnd(-0.05, 0.05), p.z + rnd(-0.05, 0.05), dx * s + rnd(-1, 1), dy * s + rnd(-0.2, 2.2), dz * s + rnd(-1, 1), g, g * 0.05, g * 0.04, 1, rnd(0.014, 0.036), rnd(0.45, 0.9), 11); }
  fxSmoke(p, _b.set(dx * 1.1, dy * 1.1 + 0.2, dz * 1.1), 0.16, 1.1, 0.62, 0.34, 0x4a0404); fxSmoke(p, _b.set(dx * 0.3, 0.1, dz * 0.3), 0.22, 0.6, 0.5, 0.26, 0x5e0606);
  if (p.distanceToSquared(camera.position) > 900) return;
  if (dir) { fxRay.origin.copy(p); fxRay.direction.set(dx, dy - 0.12, dz).normalize(); const h = collider.boundsTree.raycastFirst(fxRay, THREE.DoubleSide); if (h && h.distance < 2.6) { _fn.copy(h.face.normal); if (_fn.dot(fxRay.direction) > 0) _fn.negate(); stamp(FX.splats, h.point, _fn, rnd(0.4, 0.95)); return; } }
  if (Math.random() < 0.55) { fxRay.origin.set(p.x + dx * rnd(0.2, 0.9), p.y, p.z + dz * rnd(0.2, 0.9)); fxRay.direction.set(0, -1, 0); const h = collider.boundsTree.raycastFirst(fxRay, THREE.DoubleSide); if (h && h.distance < 2.6) { _fn.copy(h.face.normal); if (_fn.y < 0) _fn.negate(); stamp(FX.splats, h.point, _fn, rnd(0.35, 0.8)); } }
}
function updateBlood() {}
function fxTracer(a, b) { const L = a.distanceTo(b); if (L < 3) return; const q = FX.tr[FX.tri++ % FX.tr.length]; q.a.copy(a); q.d.subVectors(b, a).divideScalar(L); q.L = L; q.x = 0; q.t = 1; q.m.visible = true; q.m.lookAt(_fp.copy(q.m.position).add(q.d)); placeTracer(q); }
function placeTracer(q) { const l = Math.min(5, q.L * 0.35), c = Math.min(q.L - l / 2, q.x + l / 2); q.m.position.copy(q.a).addScaledVector(q.d, c); q.m.scale.set(1, 1, l); }
// Hülse auswerfen: p = Welt, r/u = rechts und oben der Waffe
function fxShell(p, r, w) {
  const S = FX.shells, k = FX.sh.length < S.instanceMatrix.count ? FX.sh.length : (FX.shi = ((FX.shi ?? -1) + 1) % S.instanceMatrix.count), res = GUNT[w].res, z = res === 'sres' ? 1.9 : res === 'nres' ? 2.1 : res === 'rres' ? 1.4 : 1;
  fxRay.origin.copy(p); fxRay.direction.set(0, -1, 0); const h = collider.boundsTree.raycastFirst(fxRay, THREE.DoubleSide);
  FX.sh[k] = { p: p.clone(), v: r.clone().multiplyScalar(rnd(1.5, 2.6)).add(_fv.set(player.vel.x, rnd(1.4, 2.5), player.vel.z)), e: new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6)), w: rnd(8, 24), y: (h ? h.point.y : player.pos.y) + 0.007 * z, z, t: 9, b: 0, q: res === 'sres' };
  _col.set(res === 'sres' ? 0x9c2016 : 0xd8a040); S.setColorAt(k, _col); S.instanceColor.needsUpdate = true; S.count = Math.max(S.count, k + 1);
}
// Licht des Schusses in der Welt (teilt sich die Lampe mit den Explosionen)
function worldFlash(p, k) { if (boomLight.intensity > 60) return; boomLight.position.copy(p); boomLight.color.set(0xffb060); boomLight.intensity = 15 * k; FX.quick = 1; }
let flashFP = {};
// Alles, was beim eigenen Schuss zu sehen ist
function fxShot(w, ends) {
  if (!FX.ready) return; const G = GUNT[w], gun = arms[w]; let tip = null;
  if (gun) { const F = flashFP[w] ||= makeFlash(gun, w); fireFlash(F); fpCam.updateMatrixWorld(true); tip = fpToWorld(F.getWorldPosition(new THREE.Vector3())); }
  tip ||= camera.position.clone().addScaledVector(camDir, 0.8); muzzle.intensity = G.q ? 5 : 26 * G.fl; worldFlash(tip.clone().addScaledVector(camDir, 0.3), G.q ? 0.1 : G.fl);
  const v = camDir.clone().multiplyScalar(0.9).add(new THREE.Vector3(player.vel.x * 0.7, 0.35, player.vel.z * 0.7)); fxSmoke(tip.clone().addScaledVector(camDir, 0.12), v, 0.07 * G.fl + 0.04, 0.55, G.cool < 0.15 ? 0.13 : 0.26, 0.6); if (G.kick > 1.4) { fxSmoke(tip.clone().addScaledVector(camDir, 0.35), v.clone().multiplyScalar(1.7), 0.12, 0.8, 0.26, 0.9); }
  if (!G.q) for (let i = 0; i < 4 * G.fl; i++) fxPoint(FX.spark, tip.x, tip.y, tip.z, camDir.x * rnd(3, 9) + rnd(-1.4, 1.4), camDir.y * rnd(3, 9) + rnd(-1, 1.6), camDir.z * rnd(3, 9) + rnd(-1.4, 1.4), 1.8, 0.85, 0.2, 1, 0.005, rnd(0.06, 0.16), 6);
  const st = tip.clone().addScaledVector(camDir, 1.2); ends.forEach((e, i) => { if (!G.q && (G.pel ? i % 3 === 0 : true)) fxTracer(st, e); });
  if (gun && !G.shell0 && w !== 'r8') { const eject = () => { if (player.weapon !== w) return; fpCam.updateMatrixWorld(true); const p = fpToWorld(gun.localToWorld(new THREE.Vector3(G.slot === 'side' ? 0.04 : 0.1, G.tip[1], 0.02)), 0.55); fxShell(p, right, w); }; if (G.bolt) setTimeout(eject, G.cool * 480); else eject(); }
}
function fxMateShot(a, w) {
  const G = GUNT[w], h = a.fig?.arms[w]; if (!FX.ready || !h || !a.fig.group.visible) return; const F = a.fig.flashes[w] ||= makeFlash(h.children[0], w); fireFlash(F, 1.5); const p = F.getWorldPosition(new THREE.Vector3()), d = new THREE.Vector3(-Math.sin(a.yaw) * Math.cos(a.pitch), Math.sin(a.pitch), -Math.cos(a.yaw) * Math.cos(a.pitch));
  if (!G.q) worldFlash(p, G.fl * 0.8); fxSmoke(p, d.clone().multiplyScalar(0.8), 0.1, 0.6, 0.2, 0.6); fxRay.origin.set(a.pos.x, a.pos.y + 1.55, a.pos.z); fxRay.direction.copy(d); const H = collider.boundsTree.raycastFirst(fxRay, THREE.DoubleSide), L = Math.min(60, H ? H.distance : 60), e = fxRay.origin.clone().addScaledVector(d, L);
  if (!G.q) fxTracer(p, e); if (H && L < 60) { _fn.copy(H.face.normal); if (_fn.dot(d) > 0) _fn.negate(); fxImpact(H.point.clone(), _fn.clone(), d, 0.7); }
}
function updateEffects(dt) {
  if (!FX.ready || FX.hold) return; for (const w in flashFP) tickFlash(flashFP[w], dt);
  if (FX.quick) { boomLight.intensity *= Math.exp(-dt * 26); if (boomLight.intensity < 0.4) { boomLight.intensity = 0; boomLight.color.set(0xff9a40); FX.quick = 0; } }
  for (const P of [FX.spark, FX.bit]) { if (!P.m.visible) continue; P.m.material.uniforms.uH.value = rt.height * 0.75; let n = 0;
    for (let i = 0; i < P.n; i++) { if (P.t[i] <= 0) continue; n++; P.t[i] -= dt; const j = i * 3; P.v[j + 1] -= P.gr[i] * dt; P.p[j] += P.v[j] * dt; P.p[j + 1] += P.v[j + 1] * dt; P.p[j + 2] += P.v[j + 2] * dt; P.c[i * 4 + 3] = Math.min(1, P.t[i] / P.d[i] * 2.2); if (P.t[i] <= 0) P.s[i] = 0; }
    if (!n) P.m.visible = false; for (const a of ['position', 'col', 'sz']) P.g.attributes[a].needsUpdate = true; }
  for (const q of FX.smoke) if (q.t > 0) { q.t -= dt; const k = 1 - q.t / q.T; q.v.multiplyScalar(Math.exp(-dt * 3.5)); q.s.position.addScaledVector(q.v, dt); q.s.position.y += dt * 0.12; q.s.scale.setScalar(q.z + q.gz * Math.sqrt(k)); q.s.material.opacity = q.a * (1 - k) ** 1.3; if (q.t <= 0) q.s.visible = false; }
  for (const q of FX.tr) if (q.m.visible) { q.x += 190 * dt; if (q.x > q.L) q.m.visible = false; else placeTracer(q); }
  let mv = false; FX.sh.forEach((s, i) => { if (s.b > 2 && s.t > 0) { s.t -= dt; if (s.t > 0) return; _m4.makeScale(0, 0, 0); FX.shells.setMatrixAt(i, _m4); mv = true; return; } if (s.t <= 0) return; mv = true; s.v.y -= 11 * dt; s.p.addScaledVector(s.v, dt); s.e.x += s.w * dt; s.e.z += s.w * 0.7 * dt; if (s.p.y < s.y) { s.p.y = s.y; s.b++; s.v.y = Math.abs(s.v.y) * 0.36; s.v.x *= 0.5; s.v.z *= 0.5; s.w *= 0.5; if (s.b === 1) play(s.q ? sv('f_shell') : 'w_tink', s.q ? 0.05 : 0.07, rnd(0.85, 1.2)); if (s.b > 2) s.e.set(Math.PI / 2, 0, s.e.y); } _m4.compose(s.p, _fq.setFromEuler(s.e), _fs.setScalar(s.z)); FX.shells.setMatrixAt(i, _m4); });
  if (mv) FX.shells.instanceMatrix.needsUpdate = true;
}
