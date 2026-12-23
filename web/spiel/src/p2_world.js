
// ================================================================ WELT
// Industriegebiet: Hof (z -26..35) + Containerlager im Süden (z 35..82)
// Wald: z -26..-168 · Bunker: x ≈ 300 · Hotel: x ≈ 600
const groundY = (x, z) => (x > 200 ? (x < 500 ? BUY : 0) : z > -24.5 ? yardH(x, z) : H(x, z));
// Bodenhöhe für das Sicherheitsnetz (Innenkarten liegen auf y = 0)
const floorAt = (x, z) => groundY(x, z);

function ground() {
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(172, 250).rotateX(-Math.PI / 2), texMat('asphalt_hr_1', 72, 105, 0xc8bda8));
  yard.position.set(0, 0, 98); yard.receiveShadow = true; scene.add(yard); yard.updateMatrixWorld(); statics.push(yard);
  forestGround();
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
      const q0 = RP(ROUTE), z = Math.min(-34, q0[1] + R(-6, 6)), x0 = q0[0] + (R() < 0.5 ? -1 : 1) * R(3, 12);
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
  const z0 = BZ;
  place('bunker_entrance_1', [0, 0, z0], 0);
  const fr = place('blast_door_1_frame', [1.5, -0.05, z0 + 0.4], 0);
  fr.traverse(o => { if (o.name === 'blast_door_1') bunker.outerDoor = o; });
  if (bunker.outerDoor) { bunker.outerDoorX = bunker.outerDoor.position.x; bunker.outerDoor.traverse(m => m.userData.noCollide = true); }
  W.powerBox = mount('wall_box_1', [2.55, 1.3, z0 + 0.5], 0, { far: 2 });
  deco('keypad_1', [1.9, 1.45, z0 + 0.8], 0);
  W.bunkerLamp = lamp([0, 3.0, z0 + 0.9], 0xffd27a, 6, 10, { flick: 0.25, glow: 1, on: 0 });
  deco('lamp_0', [0, 3.1, z0 + 0.9], 0);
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
  place('elevator_doorway_' + (opts.kind || 1), p, rot);
  const cab = place('elevator_' + (opts.kind || 1), [w.x, w.y, w.z], rot);
  const L = { cab, doors: [], k: opts.open ? 1 : 0, target: opts.open ? 1 : 0, wait: 0, then: null, at, yaw: a + Math.PI, start: at(0, 0, -1.7), front: at(0, 1.3, 0.3) };
  cab.traverse(m => { const t = /^elevator_door_\d_([ab])$/.exec(m.name); if (t) { L.doors.push({ m, d: t[1] === 'a' ? 1 : -1 }); m.userData.noCollide = true; } });
  const b0 = at(-0.95, 0, -0.42), b1 = at(0.95, 0, 0.02);
  L.box = boundary(b0.x, b0.z, b1.x, b1.z, 3); if (p[1] > 1) { L.box.min.y = p[1] - 0.5; L.box.max.y = p[1] + 2.9; } L.box.dyn = true;
  L.inside = q => { const dx = q.x - p[0], dz = q.z - p[2], lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(q.y - p[1]) < 1.5 && Math.abs(lx) < 1.1 && lz < -0.75 && lz > -3.1; };
  const spot = v => { const o = new THREE.Object3D(); o.position.copy(v); scene.add(o); o.updateMatrixWorld(true); return o; };
  L.panel = spot(at(0, 1.5, -2.9)); L.call = spot(at(-1, 1.3, 0.1));
  const l = at(0, 2.75, -1.6); L.lamp = lamp([l.x, l.y, l.z], 0xfff0d0, 3.5, 6, { glow: 0.4, on: opts.lit ? 1 : 0 });
  poseLift(L); lifts.push(L); return L;
}
function poseLift(L) { const e = L.k * L.k * (3 - 2 * L.k); for (const { m, d } of L.doors) m.position.x = d * 0.6 * e; L.box.off = L.k > 0.75 && L.target === 1; }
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
  yard: { fog: 0x2a2419, dens: 0.029, hemiS: 0x8a7e64, hemiG: 0x2c251a, hemiI: 0.8, sun: 0xc0aa84, sunI: 0.85, sunDir: [0.5, 1, 0.35], sky: 0, dark: 0, expo: 1.6,
    lift: [0.016, 0.013, 0.008], gain: [1.0, 0.94, 0.8] },
  forest: { fog: 0x202c36, dens: 0.034, hemiS: 0x6a80a0, hemiG: 0x1a1c18, hemiI: 1.5, sun: 0x9ab4dc, sunI: 2.1, sunDir: [-0.45, 1, -0.55], sky: 0, dark: 0, expo: 1.45,
    lift: [0.006, 0.011, 0.018], gain: [0.88, 0.96, 1.04] },
  bunker: { fog: 0x0c0a08, dens: 0.04, hemiS: 0x8a7a5c, hemiG: 0x2c251a, hemiI: 0.3, sun: 0x000000, sunI: 0, sunDir: [0.3, 1, 0.2], sky: 0, dark: 1, expo: 1.6,
    lift: [0.02, 0.016, 0.01], gain: [0.98, 0.94, 0.78] },
  office: { fog: 0x0b0c0e, dens: 0.065, hemiS: 0x7a8088, hemiG: 0x1e2024, hemiI: 0.1, sun: 0x000000, sunI: 0, sunDir: [0.3, 1, 0.2], sky: 0, dark: 1, expo: 1.45,
    lift: [0.012, 0.014, 0.018], gain: [0.9, 0.96, 1.0] },
  metro: { fog: 0x0a0b0c, dens: 0.04, hemiS: 0x8a9096, hemiG: 0x202224, hemiI: 0.16, sun: 0x000000, sunI: 0, sunDir: [0.3, 1, 0.2], sky: 0, dark: 1, expo: 1.65,
    lift: [0.01, 0.012, 0.016], gain: [0.92, 0.96, 1.0] },
  city: { fog: 0x14161c, dens: 0.026, hemiS: 0x58627a, hemiG: 0x1e1c1a, hemiI: 0.5, sun: 0x8f9fc0, sunI: 0.45, sunDir: [0.5, 1, 0.35], sky: 0, dark: 0, expo: 1.5,
    lift: [0.014, 0.014, 0.02], gain: [0.95, 0.94, 0.98] },
  hotel: { fog: 0x0e0907, dens: 0.042, hemiS: 0x8a6a50, hemiG: 0x2a1a12, hemiI: 0.16, sun: 0x000000, sunI: 0, sunDir: [0.3, 1, 0.2], sky: 0, dark: 1, expo: 1.75,
    lift: [0.02, 0.012, 0.006], gain: [1.0, 0.9, 0.78] },
};
const cB = new THREE.Color(), vA = new THREE.Vector3();
function applyAtmo(t, zone) {
  const inside = zone === 'bunker' || zone === 'hotel' || zone === 'office' || zone === 'metro';
  const own = inside || zone === 'city';
  const a = own ? ZONES[zone] : ZONES.yard, b = own ? ZONES[zone] : ZONES.forest;
  const L = (k) => a[k] + (b[k] - a[k]) * t;
  const C = (k, out) => out.set(a[k]).lerp(cB.set(b[k]), t);
  C('fog', scene.fog.color); scene.fog.density = L('dens'); if (zone === 'forest') { const k = ss(-215, -300, player.pos.z); scene.fog.density += 0.014 * k; scene.fog.color.multiplyScalar(1 - 0.35 * k); }
  C('hemiS', hemi.color); C('hemiG', hemi.groundColor); hemi.intensity = L('hemiI') * 3 * (zone === 'bunker' && flags.bunkerPower ? 2.2 : 1);
  C('sun', sun.color); sun.intensity = L('sunI');
  vA.set(...a.sunDir).lerp(new THREE.Vector3(...b.sunDir), t).normalize();
  sun.userData.dir = vA.clone();
  if (sky) { sky.material.uniforms.uMix.value = L('sky'); sky.material.uniforms.uFog.value.copy(scene.fog.color); sky.material.uniforms.uDark.value = a.dark; sky.material.uniforms.uNight.value = zone === 'city' ? 0.6 : zone === 'forest' ? 0.3 + 0.5 * t : 0.3; zone === 'city' || zone === 'forest' && t > 0.5 ? sky.material.uniforms.uTint.value.set(0.55, 0.62, 0.8) : sky.material.uniforms.uTint.value.set(1.0, 0.86, 0.6); sky.visible = !inside; }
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
// Sperren in 4-m-Kacheln, damit nicht jede Figur alle Wände der Welt prüft
const WALLG = new Map(), NOWALLS = []; let wallN = -1;
function wallsNear(x, z) {
  if (wallN !== walls.length) { wallN = walls.length; WALLG.clear(); for (const b of walls) for (let i = Math.floor((b.min.x - 1.2) / 4); i <= Math.floor((b.max.x + 1.2) / 4); i++) for (let j = Math.floor((b.min.z - 1.2) / 4); j <= Math.floor((b.max.z + 1.2) / 4); j++) { const k = i * 100003 + j, l = WALLG.get(k); l ? l.push(b) : WALLG.set(k, [b]); } }
  return WALLG.get(Math.floor(x / 4) * 100003 + Math.floor(z / 4)) || NOWALLS;
}
const seg = new THREE.Line3(), tBox = new THREE.Box3(), tp = new THREE.Vector3(), cp = new THREE.Vector3(), tv = new THREE.Vector3(), tv2 = new THREE.Vector3();
function collide(pos, vel, radius, height, dt, isPlayer = true) {
  seg.start.set(pos.x, pos.y + radius, pos.z);
  seg.end.set(pos.x, pos.y + height - radius, pos.z);
  tBox.makeEmpty(); tBox.expandByPoint(seg.start); tBox.expandByPoint(seg.end);
  tBox.min.addScalar(-radius); tBox.max.addScalar(radius);
  if (isPlayer) pushLeaves(seg, radius, height);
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
  for (const b of wallsNear(pos.x, pos.z)) if (!b.off) pushOutOfBox(seg, b, radius, height);
  if (seg.start.z < -25.5 && seg.start.x < 200) { const x = seg.start.x, z = seg.start.z; forestClamp(seg.start, radius); seg.end.x += seg.start.x - x; seg.end.z += seg.start.z - z; }
  pushDoors(seg, radius, height, isPlayer);
  tv.set(seg.start.x, seg.start.y - radius, seg.start.z);
  const delta = tv2.subVectors(tv, pos);
  const onGround = delta.y > Math.abs(dt * vel.y * 0.25);
  const off = Math.max(0, delta.length() - 1e-5);
  delta.normalize().multiplyScalar(off);
  pos.add(delta);
  if (!onGround) { delta.normalize(); vel.addScaledVector(delta, -delta.dot(vel)); } else vel.y = 0;
  return onGround;
}
const _gr = new THREE.Ray();
// Letzte Sperre: ein Schritt, der durch eine Fläche hindurch endet (enge Spalten, Ecken), wird zurückgenommen
function stepGuard(px, pz, pos) {
  const dx = pos.x - px, dz = pos.z - pz, d = Math.hypot(dx, dz); if (d < 1e-3 || d > 3) return false;
  _gr.direction.set(dx / d, 0, dz / d);
  for (const y of [0.55, 1.05]) { _gr.origin.set(px, pos.y + y, pz); const h = collider.boundsTree.raycastFirst(_gr, THREE.DoubleSide); if (h && h.distance < d) { pos.x = px; pos.z = pz; return true; } }
  return false;
}
const ray = new THREE.Ray();
function blocked(a, b) {
  const d = tv.subVectors(b, a); const len = d.length();
  ray.origin.copy(a); ray.direction.copy(d).divideScalar(len);
  const hit = castWorld(ray);
  return hit && hit.distance < len - 0.3;
}

// ---------------------------------------------------------------- Jagdgewehr (selbst gebaut, PSX-Stil)
// Lauf zeigt nach +X, oben ist +Y, Griffpunkt der rechten Hand bei (0, -0.035, 0)
function pixTex(base, vary, grain) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const id = x.createImageData(32, 32);
  for (let i = 0; i < 1024; i++) {
    const px = i % 32, py = (i / 32) | 0, g = grain ? 0.85 + 0.15 * Math.sin(py * 1.7 + Math.sin(px * 0.4) * 2) : 1, v = g * (1 - vary + zufall() * vary * 2);
    id.data[i * 4] = base[0] * v; id.data[i * 4 + 1] = base[1] * v; id.data[i * 4 + 2] = base[2] * v; id.data[i * 4 + 3] = 255;
  }
  x.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
