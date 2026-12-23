
// ================================================================ SPIELER, WAFFEN, INTERAKTION
const flags = {};
const inv = { fuel: false, codeA: false, codeB: false, batteries: 0, card: false, masterKey: false, fuses: 0, bandages: 0 };
const player = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, hp: 100, battery: 100, light: false, stamina: 1,
  stepAcc: 0, onGround: false, shake: 0, cool: 0, reloading: 0, mag: 0, reserve: 0, magMax: 8, rmag: 0, rres: 0, sres: 0, nres: 0, bloom: 0, zoom: 1, weapon: 'fists', owned: { fists: true }, side: 0, hurtT: 0, regenT: 0 };
const EYE = 1.62, RADIUS = 0.33;
const keys = {};
let state = 'loading';

// ---------------------------------------------------------------- Arme
const arms = { holder: null, mixer: null, actions: {}, current: null };
const ARMFIX = { x: 0, y: 0.03, z: -0.04 };
// ---- Arbeitsjacke: Ärmel aufblasen, Stoff + Bündchen im Shader, PS1-Wackeln
const JACKET = { end: 0.235, cuff: 0.028, thick: 0.013, flare: 0.006 };
function fabricTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const id = x.createImageData(64, 64);
  for (let i = 0; i < 64 * 64; i++) {
    const px = i % 64, py = (i / 64) | 0, weave = ((px + py) % 4 < 2 ? 1 : 0.86) * ((px % 8 === 0 || py % 16 === 0) ? 0.88 : 1);
    const n = 0.85 + zufall() * 0.3, dirt = Math.sin(px * 0.21) * Math.cos(py * 0.17) > 0.75 ? 0.8 : 1, v = weave * n * dirt;
    id.data[i * 4] = 104 * v; id.data[i * 4 + 1] = 108 * v; id.data[i * 4 + 2] = 66 * v; id.data[i * 4 + 3] = 255;
  }
  x.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const psxSnap = { value: new THREE.Vector2(320, 240) };
function makeJacket(mesh, o = { a: 'forearm.', h: 'hand.', L: 'L', R: 'R' }) {
  const J = { ...JACKET, ...o };
  const geo = mesh.geometry, sk = mesh.skeleton, pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count;
  const bp = name => { const i = sk.bones.findIndex(b => b.name === name || b.name === name.replace(/\./g, '')); return new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[i].clone().invert()); };
  const side = {};
  for (const sd of ['L', 'R']) { const a = bp(o.a + o[sd]), h = bp(o.h + o[sd]); side[sd] = { a, ax: h.clone().sub(a).normalize(), x: Math.sign(h.x) }; }
  // gemittelte Normalen je Position, damit an Nähten keine Risse entstehen
  const key = i => pos.getX(i).toFixed(4) + ',' + pos.getY(i).toFixed(4) + ',' + pos.getZ(i).toFixed(4);
  const avg = new Map();
  for (let i = 0; i < n; i++) { const k = key(i); const v = avg.get(k) || new THREE.Vector3(); v.x += nor.getX(i); v.y += nor.getY(i); v.z += nor.getZ(i); avg.set(k, v); }
  const T = new Float32Array(n), p = new THREE.Vector3(), dbg = { min: 9, max: -9 };
  const off = [];
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(mesh.bindMatrix); const S = p.x * side.L.x > 0 ? side.L : side.R;
    const t = p.clone().sub(S.a).dot(S.ax); dbg.min = Math.min(dbg.min, t); dbg.max = Math.max(dbg.max, t); T[i] = t - J.end;
    let d = 0; if (t < J.end) d = J.thick + (t > 0.05 ? J.flare : 0);
    off.push(d);
  }
  for (let i = 0; i < n; i++) if (off[i]) { const v = avg.get(key(i)).clone().normalize(); pos.setXYZ(i, pos.getX(i) + v.x * off[i], pos.getY(i) + v.y * off[i], pos.getZ(i) + v.z * off[i]); }
  pos.needsUpdate = true; geo.setAttribute('aSleeve', new THREE.BufferAttribute(T, 1)); geo.computeBoundingSphere();
  const mat = mesh.material.clone(); mat.roughness = 0.95; mat.metalness = 0;
  if (mat.map) { mat.map.magFilter = THREE.NearestFilter; mat.map.minFilter = THREE.NearestFilter; mat.map.needsUpdate = true; }
  const fab = fabricTex();
  mat.onBeforeCompile = sh => {
    sh.uniforms.tFab = { value: fab }; sh.uniforms.uSnap = psxSnap;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSleeve; varying float vSl; varying vec3 vBind; uniform vec2 uSnap;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSl = aSleeve; vBind = position;')
      .replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + 0.5) / uSnap * gl_Position.w;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSl; varying vec3 vBind; uniform sampler2D tFab;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      if (vSl < 0.0) {
        vec2 fuv = vec2(vBind.x * 9.0 + vBind.z * 4.0, vBind.y * 9.0 + vBind.z * 6.0);
        vec3 fab = texture2D(tFab, fuv).rgb;
        float cuff = step(-${JACKET.cuff.toFixed(3)}, vSl);
        float rib = step(0.5, fract((vBind.y * 0.6 + vBind.z) * 160.0));
        fab = mix(fab, fab * vec3(0.78, 0.74, 0.66) * mix(0.8, 1.05, rib), cuff) * mix(1.0, 0.65, step(-0.004, vSl));
        diffuseColor.rgb = fab;
      }`);
  };
  mesh.material = mat;
}
function setupArms() {
  const g = gltfs.arms; if (!g) return;
  const root = g.scene;
  root.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; } });
  root.traverse(o => { if (o.isSkinnedMesh) makeJacket(o); });
  const holder = new THREE.Group(); holder.add(root);
  const bobber = new THREE.Group(); bobber.add(holder); fpCam.add(bobber);
  root.updateMatrixWorld(true);
  let camBone = null, hand = null;
  root.traverse(o => { if (o.name === 'camera') camBone = o; if (o.name === 'handR' || o.name === 'hand.R' || o.name === 'hand_R') hand = o; });
  const camPos = camBone ? camBone.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 1.74, 0);
  holder.matrixAutoUpdate = false;
  holder.matrix.makeRotationY(Math.PI).multiply(new THREE.Matrix4().makeTranslation(-camPos.x, -camPos.y, -camPos.z));
  holder.matrix.premultiply(new THREE.Matrix4().makeTranslation(ARMFIX.x, ARMFIX.y, ARMFIX.z));
  arms.holder = holder; arms.bobber = bobber;
  arms.mixer = new THREE.AnimationMixer(root);
  for (const c of g.animations) arms.actions[c.name] = arms.mixer.clipAction(c);
  // Mixamo-Animationen (umgerechnet mit tools/anim/retarget.js)
  if (ARMANIM) for (const name in ARMANIM) {
    const A = ARMANIM[name], times = Array.from({ length: A.n }, (_, i) => i / A.fps);
    const tracks = Object.entries(A.tracks).map(([b, q]) => b.endsWith('.position') ? new THREE.VectorKeyframeTrack(b, times, q) : new THREE.QuaternionKeyframeTrack(b + '.quaternion', times, q));
    const act = arms.actions[name] = arms.mixer.clipAction(new THREE.AnimationClip(name, (A.n - 1) / A.fps, tracks));
    if (!A.loop) { act.setLoop(THREE.LoopOnce); act.clampWhenFinished = true; }
  }
  if (!arms.actions.p_idle) { arms.actions.p_idle = arms.actions.finger_gun_idle; arms.actions.p_walk = arms.actions.p_run = arms.actions.p_idle; }
  for (const n of ['finger_gun_fire', 'knife_hit_01', 'knife_hit_02', 'knife_draw', 'finger_gun_fix', 'jab.L', 'jab.R', 'push.R', 'push.L', 'guard_draw', 'grab.R']) {
    const a = arms.actions[n]; if (a) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
  }
  // Waffen etwas aufhellen, damit man sie im Dunkeln erkennt
  for (const n of [...Object.values(GUNT).map(G => 'wp_' + G.m), ...Object.values(MELT).map(M => M.n)]) if (gltfs[n]) gltfs[n].scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (!m.userData.hell) { m.userData.hell = 1; m.color.multiplyScalar(1.7); } });
  arms.hand = hand; arms.models = {}; for (const k in GRIP) arms.models[k] = isGun(k) ? { scene: buildGun(k) } : gltfs[MELT[k].n];
  if (hand) for (const k in GRIP) if (arms.models[k] && !(FPSD && HOLD[k])) attachGrip(k);
  setupHands();
  arms.mixer.addEventListener('finished', e => {
    const n = e.action.getClip().name;
    if (n === 'finger_gun_fire' || n === 'finger_gun_fix') armsPlay('finger_gun_idle', 0.1);
    else if (n.startsWith('knife')) armsPlay('knife_idle', 0.12);
    else if (n === 'r_fire' || n === 'r_reload') armsPlay('r_idle', 0.2);
    else if (n.startsWith('jab') || n.startsWith('push') || n === 'guard_draw') armsPlay('guard_idle', 0.15);
  });
  selectWeapon('fists', true);
}
function attachGrip(k) {
  const cfg = GRIP[k], hand = arms.hand; const old = arms[k], vis = old ? old.visible : false; if (old) old.removeFromParent();
  const m = arms.models[k].scene.clone(true); m.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; } });
  arms.mixer.stopAllAction(); arms.actions[cfg.pose].reset().play(); arms.mixer.update(0.3);
  fpCam.updateMatrixWorld(true); const inv = fpCam.matrixWorld.clone().invert(); const B = {};
  hand.parent.traverse(o => { if (o.isBone || o.type === 'Object3D') B[o.name] = o; });
  const P = n => (B[n] || B[n.replace(/\./g, '')]).getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
  const idx = P('f_index.01.R'), pin = P('f_pinky.01.R'), mid = P('f_middle.01.R'), wr = P('hand.R'), mid2 = P('f_middle.02.R');
  let across = idx.clone().sub(pin).normalize(), fwd;
  if (cfg.aim) { fwd = new THREE.Vector3(0, 0, -1); across.addScaledVector(fwd, -across.dot(fwd)).normalize(); }
  else { fwd = mid.clone().sub(wr); fwd.addScaledVector(across, -fwd.dot(across)).normalize(); }
  let palm = new THREE.Vector3().crossVectors(across, fwd); const curl = mid2.clone().sub(mid); if (curl.dot(palm) < 0) palm.negate();
  const c = idx.clone().add(pin).multiplyScalar(0.5).lerp(mid, 0.5).addScaledVector(palm, cfg.palm).addScaledVector(fwd, -0.012);
  const mo = new THREE.Vector3(...cfg.out).normalize(), mf = new THREE.Vector3(...cfg.fwd).normalize();
  const Mm = new THREE.Matrix4().makeBasis(mo, mf, mo.clone().cross(mf));
  const Hm = new THREE.Matrix4().makeBasis(across, fwd, across.clone().cross(fwd));
  const R = Hm.multiply(new THREE.Matrix4().makeRotationX((cfg.rot || 0) * DEG)).multiply(Mm.transpose());
  const g = new THREE.Vector3(...cfg.grip).multiplyScalar(cfg.s).applyMatrix4(R);
  const W = new THREE.Matrix4().makeTranslation(c.x - g.x, c.y - g.y, c.z - g.z).multiply(R).multiply(new THREE.Matrix4().makeScale(cfg.s, cfg.s, cfg.s));
  const local = hand.matrixWorld.clone().invert().multiply(fpCam.matrixWorld).multiply(W);
  local.decompose(m.position, m.quaternion, m.scale); hand.add(m); arms.mixer.stopAllAction();
  m.visible = vis; arms[k] = m; if (arms.current) arms.current.reset().play(); return m;
}
function armsPlay(name, fade = 0.15) {
  const a = arms.actions[name]; if (!a) return;
  a.reset().setEffectiveWeight(1).fadeIn(fade).play();
  if (arms.current && arms.current !== a) arms.current.fadeOut(fade);
  arms.current = a;
}
const inSlot = s => ORDER.find(w => player.owned[w] && WEAPONS[w].slot === s);
// Beschriftung beim Aufheben: zeigt, was dafür abgelegt wird
const takeLabel = w => () => { const o = inSlot(WEAPONS[w].slot); return WEAPONS[w].nom + ' nehmen' + (o && o !== w ? ' (' + WEAPONS[o].nom + ' ablegen)' : ''); };
function selectWeapon(w, force) {
  if (!player.owned[w]) return;
  if (!force && player.weapon === w) return;
  player.weapon = w; player.reloading = 0; player.shells = false; player.trig = false; player.pumpT = 0; setZoom(false); const W = WEAPONS[w];
  for (const k in GRIP) if (arms[k]) arms[k].visible = w === k;
  ghShow(w); if (isLong(w)) { if (!GH.w) armsPlay('r_idle', 0.25); play(sv(W.res === 'sres' ? 'f_pump' : 'f_rrack'), 0.55, 1.04); }
  else if (isGun(w)) { if (!GH.w) armsPlay('p_idle', 0.2); play(w === 'r8' ? 'f_empty1' : sv('f_prack'), 0.5, 1.03); }
  else if (w === 'fists') armsPlay('guard_draw', 0.15);
  else { armsPlay('knife_draw', 0.1); if (W.t === 'c') play(sv('f_draw'), 0.6, W.hv ? 0.85 : rnd(0.98, 1.08)); else play(sv('s_light'), 0.35, 1.15); }
}
function giveWeapon(w) {
  if (MP.remote) { MP.keep = true; return false; }
  const first = !player.owned[w], old = inSlot(WEAPONS[w].slot); if (old && old !== w) dropWeapon(old, true);
  player.owned[w] = true; selectWeapon(w, true); play('item_equip', 0.8); return first;
}
function cycleWeapon(dir) {
  const own = ORDER.filter(w => player.owned[w]); const i = own.indexOf(player.weapon);
  selectWeapon(own[(i + dir + own.length) % own.length]);
}
const camDir = new THREE.Vector3();
const shotRay = new THREE.Ray();
// Zielfernrohr: [X] oder Mausrad drücken
function setZoom(on) { const W = WEAPONS[player.weapon]; player.aim = !!(on && (W.zoom || GH.w) && !player.down && player.reloading <= 0); player.zoom = player.aim ? W.zoom || (isLong(player.weapon) ? 1.35 : 1.2) : 1; $('scope').classList.toggle('on', player.aim && !!W.zoom); $('cross').style.visibility = player.aim ? 'hidden' : ''; }
// Ein Strahl: alle Gegner bis zur Wand, nach Entfernung
function castShot(dir, wallMax = 1e9) {
  shotRay.origin.copy(camera.position); shotRay.direction.copy(dir); const wall = castWorld(shotRay), wallD = Math.min(wall ? wall.distance : 1e9, wallMax), l = [];
  for (const c of monsters) {
    if (!c.alive() || c.ghost) continue;
    if (c.rayHit) { const h = c.rayHit(shotRay); if (h && h.d < wallD) l.push({ c, d: h.d, head: h.head }); continue; }
    const p = shotRay.intersectSphere(new THREE.Sphere(c.hitCenter(new THREE.Vector3()), c.cfg.hitR), new THREE.Vector3()); if (p) { const d = p.distanceTo(camera.position); if (d < wallD) l.push({ c, d, head: false }); }
  }
  return { wall, wallD, l: l.sort((a, b) => a.d - b.d) };
}
const shotDir = new THREE.Vector3(), upv = new THREE.Vector3(), rgt = new THREE.Vector3();
let noiseT = 0;
function shoot(w) {
  const W = WEAPONS[w], A = AMMO[w];
  if (player[A.m] <= 0) { play(sv('f_empty'), 0.9); player.cool = 0.3; player.trig = false; if (player[A.r] > 0) reload(); return; }
  mpEv('f', WLIST.indexOf(w)); player[A.m]--; player.cool = Math.max(0, player.cool + W.cool); if (player.cool < W.cool * 0.5) player.cool = W.cool; player.shake = Math.max(player.shake, Math.min(0.34, 0.07 + W.kick * 0.1));
  gunSound(w); if (W.bolt) { player.pumpT = 1; setTimeout(() => { if (player.weapon === w) play(sv(W.bolt), 0.85, rnd(0.97, 1.03)); }, W.cool * 330); }
  arms.recoil = Math.min(2.6, (arms.recoil || 0) * 0.4 + 0.45 + W.kick * 0.75); if (performance.now() - noiseT > (W.auto ? 260 : 0)) { noiseT = performance.now(); noise(player.pos, W.q ? 9 : W.slot === 'side' ? 38 : 52); }
  // Streuung: im Laufen und bei Dauerfeuer größer, geduckt oder mit Visier kleiner
  const mv = Math.hypot(player.vel.x, player.vel.z), spr = (W.spr * (player.aim ? (W.zoom ? 0.08 : 0.32) : 1) + player.bloom * 0.014) * (player.crouch ? 0.65 : 1) * (1 + Math.min(1, mv / 5) * (player.aim ? 0.2 : 0.8)); player.bloom = Math.min(1.6, player.bloom + 0.14 + W.kick * 0.08);
  upv.set(0, 1, 0).applyQuaternion(camera.quaternion); rgt.set(1, 0, 0).applyQuaternion(camera.quaternion); const hurt = new Map(), ends = []; let sparks = 0;
  for (let i = 0; i < (W.pel || 1); i++) {
    const a = rnd(0, 6.283), r = spr * Math.sqrt(zufall()); shotDir.copy(camDir).addScaledVector(rgt, Math.cos(a) * r).addScaledVector(upv, Math.sin(a) * r).normalize();
    const H = castShot(shotDir), n = 1 + (W.pierce || 0), hit = H.l.slice(0, n), stop = H.l.length >= n ? hit[n - 1].d + 0.4 : H.wallD; ends.push(shotRay.origin.clone().addScaledVector(shotDir, Math.min(60, stop)));
    shootThreads(shotRay, Math.min(H.wallD, 60)); shootBodies(shotRay, Math.min(H.wallD, stop < H.wallD ? stop + 1 : 60), (W.pel ? 6 : 13 + W.kick * 8));
    if (H.wall && stop >= H.wallD) { const nn = H.wall.face.normal.clone(); if (nn.dot(shotDir) > 0) nn.negate(); FX.nohole = !!H.wall.door; fxImpact(H.wall.point.clone(), nn, shotDir.clone(), W.pel ? 0.45 : 1, sparks++ === 0); FX.nohole = false; }
    for (const h of hit) { const o = hurt.get(h.c) || { n: 0, head: 0, d: h.d, dir: shotDir.clone() }, far = W.pel ? THREE.MathUtils.clamp(1.25 - h.d / 15, 0.12, 1) : 1; if (h.head) o.head++; o.n += (h.c.cfg.z ? W.z : W.dmg * (h.d < 4 ? 1.3 : 1)) * far; hurt.set(h.c, o); }
  }
  kickView(W.kick * rnd(0.85, 1.15), rnd(-0.4, 0.4) * W.kick); player.pitch = Math.min(1.45, player.pitch + W.kick * (W.auto && !W.pel ? 0.0032 : 0.006)); player.yaw += rnd(-1, 1) * W.kick * 0.0022;
  fxShot(w, ends); ghFire(w); ST.sh++; if (hurt.size) ST.hit++;
  for (const [c, o] of hurt) { const z = c.cfg.z, n = z ? (o.head && (!W.pel || o.head > 1 || o.d < 7) ? 5 : Math.min(4.4, o.n)) : Math.min(8 * (W.pierce > 5 ? 2 : 1), o.n); hitDir = o.dir; const p = Math.min(9, 2.6 + W.kick * 2.2); if (z && o.head && n >= 4.5) ST.hs++; if (!armored(c, o.dir)) play3D(c.group, sv(z && o.head && n >= 4.5 ? 'i_head' : 'i_flesh'), 1, 5, rnd(0.93, 1.07)); try { c.damage(n, true, o.dir.clone().setY(Math.max(0.12, o.dir.y)), p); } finally { hitDir = null; } }
}
function strike(w) {
  const Wp = WEAPONS[w]; player.cool = Wp.cool; player.side ^= 1; mpEv('a', WLIST.indexOf(w)); 
  if (w === 'fists') armsPlay(player.side ? 'jab.R' : 'jab.L', 0.05); else { const n = player.side ? 'knife_hit_01' : 'knife_hit_02'; armsPlay(n, 0.05); if (arms.actions[n]) arms.actions[n].timeScale = Wp.hv ? 0.78 : Wp.cool < 0.5 ? 1.2 : 1; }
  { const M = MSND[w]; play(sv(M[2]), 0.7, M[3] * rnd(0.95, 1.06)); }
  setTimeout(() => {
    let hitAny = false, left = Wp.hv || Wp.range > 2.5 ? 2 : 1;                       // große Waffen treffen bis zu zwei auf einmal
    const L = []; for (const c of monsters) { if (!c.alive() || c.ghost) continue; const to = c.hitCenter(new THREE.Vector3()).sub(camera.position), d = to.length(); to.normalize(); if (d < Wp.range + c.cfg.radius && to.dot(camDir) > 0.45) L.push([c, d - to.dot(camDir) * 0.8]); }
    for (const [c] of L.sort((a, b) => a[1] - b[1])) {
      if (!left--) break; hitDir = camDir.clone().addScaledVector(right, player.side ? -0.6 : 0.6); hitSound(w, Wp.hv);
      try { c.damage(Wp.dmg, false, camDir.clone().setY(0.25), Wp.kn ?? 2.5); } finally { hitDir = null; } hitAny = true; if (Wp.st) c.stagger(Wp.st);
      player.shake = Math.max(player.shake, Wp.hv ? 0.26 : 0.18); kickView(Wp.hv ? -0.7 : -0.35, player.side ? 0.4 : -0.4);
    }
    if (hackThreads(Wp.range)) hitAny = true;
    if (!hitAny) for (const b of bodies) if (!b.gone) { const to = b.p.clone().sub(camera.position), d = to.length(); if (d < Wp.range + b.r * 0.6 && to.divideScalar(d).dot(camDir) > 0.75) { if (b.name === 'glass_bottle_1') { b.gone = true; scene.remove(b.o); play('impact_glass', 0.7); } else applyImpulse(b, camDir.clone().multiplyScalar(4 * Math.min(b.m, 12)).add(new THREE.Vector3(0, 1.2 * Math.min(b.m, 12), 0)), b.p.clone().add(new THREE.Vector3(rnd(-0.1, 0.1), 0.1, rnd(-0.1, 0.1)))); hitAny = true; play(sv(MSND[w][1]), 0.6, MSND[w][3] * rnd(0.95, 1.08)); break; } }
    if (!hitAny) {
      shotRay.origin.copy(camera.position); shotRay.direction.copy(camDir);
      const h = castWorld(shotRay);
      if (h && h.distance < Wp.range) { play(sv(MSND[w][1]), w === 'fists' ? 0.6 : 0.75, MSND[w][3] * rnd(0.95, 1.07)); player.shake = Math.max(player.shake, 0.1); if (w !== 'fists') { const n = h.face.normal.clone(); if (n.dot(camDir) > 0) n.negate(); for (let i = 0; i < 6; i++) fxPoint(FX.spark, h.point.x, h.point.y, h.point.z, n.x * 2 + rnd(-2, 2), n.y * 2 + rnd(-0.5, 2.5), n.z * 2 + rnd(-2, 2), 2.2, 1.3, 0.5, 1, 0.009, rnd(0.1, 0.3), 11); fxSmoke(h.point.clone().addScaledVector(n, 0.05), n.multiplyScalar(0.5), 0.08, 0.4, 0.3, 0.5, 0x57524a); } }
    }
    noise(player.pos, 5);
  }, Wp.hv ? 240 : Wp.cool < 0.5 ? 110 : 150);
}
function attack() {
  if (player.down && !isGun(player.weapon) || player.cool > (WEAPONS[player.weapon].auto ? 0.0001 : 0)) return;
  if (player.reloading > 0) { if (!player.shells || player[AMMO[player.weapon].m] <= 0) return; player.reloading = 0; player.shells = false; if (!GH.w) armsPlay('r_idle', 0.12); }   // Patronen einzeln laden lässt sich abbrechen
  if (isGun(player.weapon)) shoot(player.weapon); else strike(player.weapon);
}
function reload() {
  const w = player.weapon, A = AMMO[w], W = WEAPONS[w];
  if (!A || player.reloading > 0 || player[A.m] >= A.max || player[A.r] <= 0) return;
  setZoom(false); const n = Math.min(A.max - player[A.m], player[A.r]), leer = player[A.m] <= 0, T = W.shell ? W.shell * n + 0.25 : leer && GH.w ? W.rte || W.rt * 1.25 : W.rt; mpEv('r', WLIST.indexOf(w), Math.round(T * 10) / 10); player.shells = !!W.shell; player.reloading = player.rt = W.shell ? W.shell : T;
  const still = fn => () => { if (player.weapon === w && player.reloading > 0) fn(); };
  if (GH.w) ghReload(w, T, leer); else if (isLong(w)) { const a = arms.actions.r_reload; if (a) { a.timeScale = a.getClip().duration / T; armsPlay('r_reload', 0.15); } }
  if (W.shell) return;
  if (w === 'r8') { play('f_pout1', 0.9, 0.85); for (let i = 0; i < 4; i++) setTimeout(still(() => play(sv('f_shell'), 0.4, rnd(1.35, 1.5))), 550 + i * 260); setTimeout(still(() => play(sv('f_prack'), 0.8, 0.85)), T * 850); return; }
  if (isLong(w)) { const mg = w === 'm249'; play(mg ? 'f_sout' : sv('f_rout'), 0.9, mg ? 0.8 : 1); setTimeout(still(() => play(mg ? 'f_sin' : sv('f_rin'), 0.95, mg ? 0.8 : 1)), T * 600); setTimeout(still(() => play(sv(mg ? 'f_mrack' : W.bolt || 'f_rrack'), 0.85)), T * 820); }
  else { play(sv('f_pout'), 0.9); setTimeout(still(() => play('f_pin', 0.95)), T * 540); setTimeout(still(() => play(sv('f_prack'), 0.8)), T * 800); }
}
function heal() {
  if (inv.bandages <= 0 || player.hp >= 100 || player.down) return;
  inv.bandages--; SOLO.n = 0; ST.heal++; if (player.mark > 0) { player.mark = 0; message('Die Blutspur ist gestoppt.', 2.5); } player.hp = Math.min(100, player.hp + 45); play('medkit_use', 0.8); if (msgTimer < 2.4) message('Du verbindest deine Wunden.');
}

// ---------------------------------------------------------------- Interaktion
const interactables = [];
function addInteract(obj, label, fn, opts = {}) {
  const box = new THREE.Box3().setFromObject(obj), empty = box.isEmpty();
  const c = opts.center ? new THREE.Vector3(...opts.center) : empty ? obj.getWorldPosition(new THREE.Vector3()) : box.getCenter(new THREE.Vector3());
  const r = empty ? (opts.radius || 0.45) : Math.max(opts.radius || 0.45, Math.min(1.2, box.getSize(new THREE.Vector3()).length() / 2));
  const it = { id: addInteract.n++, obj, label, fn, range: opts.range || 2.4, sphere: new THREE.Sphere(c, r), enabled: opts.enabled || (() => true) };
  interactables.push(it); return it;
}
addInteract.n = 0;
// Aufhebbarer Gegenstand mit leichtem Schimmer, damit man ihn im Dunkeln findet
const glints = [];
function pickup(name, p, label, fn, opts = {}) {
  const o = typeof name === 'string' ? place(name, p, opts.r ?? rnd(0, 360), { collide: false, s: opts.s || 1.3, shadow: false })
    : (name.position.set(...p), name.rotation.set(opts.rx || 0, (opts.r ?? 0) * DEG, 0), scene.add(name), name);
  const it = addInteract(o, label, () => { if (fn() === false) return; if (MP.keep) { MP.keep = false; return; } play('item_pickup', 0.7); scene.remove(o); o.userData.gone = true; if (g) scene.remove(g); }, { range: 2.7, radius: 0.5, enabled: () => !o.userData.gone && (!opts.enabled || opts.enabled()) });
  glintTex ||= glowTexture();
  const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color: opts.color || 0xfff2c0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 }));
  g.position.copy(it.sphere.center); g.position.y += 0.15; g.scale.setScalar(0.35); scene.add(g); glints.push(g); pickups.push({ o, it, g, loot: /^(ammo_box|bandage|battery)_mp_1$/.test(name) });
  return o;
}
let glintTex = null;
let focus = null;
function hiddenBehindWall(it) {
  const c = it.sphere.center, len = c.distanceTo(camera.position);
  ray.origin.copy(camera.position); ray.direction.subVectors(c, camera.position).normalize();
  const hit = castWorld(ray);
  return hit && !(it.door !== undefined && hit.door === doors[it.door]) && hit.distance < len - (hit.door ? 0.12 : it.sphere.radius + 0.25);
}
function updateFocus() {
  focus = null;
  if (state !== 'play' || player.down) { if ($('prompt').textContent) $('prompt').textContent = ''; return; }
  shotRay.origin.copy(camera.position); shotRay.direction.copy(camDir);
  let bd = 1e9;
  for (const it of interactables) {
    if (!it.enabled()) continue;
    const d = it.sphere.center.distanceTo(camera.position);
    if (d > it.range + it.sphere.radius) continue;
    // großzügiger Zielkegel
    const s2 = it.sphere.clone(); s2.radius += 0.18 * d;
    if (!shotRay.intersectsSphere(s2)) continue;
    // das Angeschaute zählt mehr als das Nächste
    const sc = shotRay.direction.angleTo(s2.center.sub(camera.position)) * 3 + d * 0.3;
    if (sc < bd && !hiddenBehindWall(it)) { bd = sc; focus = it; }
  }
  const t = focus ? '[E] ' + (typeof focus.label === 'function' ? focus.label() : focus.label) : '';
  if ($('prompt').textContent !== t) $('prompt').textContent = t;
}

// ---------------------------------------------------------------- Bewegung
const fwd = new THREE.Vector3(), right = new THREE.Vector3(), wish = new THREE.Vector3();
let zone = 'yard';
function stepSound(sprint) {
  const set = zone === 'forest' ? ['footstep_dirt_ufx_1', 'footstep_dirt_ufx_2', 'footstep_dirt_ufx_3', 'footstep_dirt_ufx_4']
    : zone === 'hotel' ? ['footstep_wood_a_1', 'footstep_wood_a_2', 'footstep_wood_a_3', 'footstep_wood_a_4']
    : zone === 'bunker' && zufall() < 0.3 ? ['footstep_metal_a_1', 'footstep_metal_a_2']
    : ['footstep_concrete_a_1', 'footstep_concrete_a_2', 'footstep_concrete_a_3', 'footstep_concrete_a_4'];
  play(pick(set), (sprint ? 0.34 : 0.18) * (zone === 'forest' ? 1.4 : 1), rnd(0.9, 1.1));
}
// Leitern: davorstehen und vorwärts gehen = hoch, rückwärts = runter; Blickrichtung nach unten kehrt es um. Springen lässt los.
let onLadder = null, ladderT = 0;
function ladderStep(h) {
  const p = player.pos; ladderT = Math.max(0, ladderT - h); let L = onLadder;
  if (!L) {
    if (ladderT > 0) return false;
    for (const q of LADDERS) {
      const dx = p.x - q.x, dz = p.z - q.z, out = dx * q.nx + dz * q.nz, side = Math.abs(dx * q.nz - dz * q.nx);
      if (side < 0.55 && out > -0.1 && out < 0.62 && p.y < q.y1 - 0.4 && p.y > q.y0 - 0.5 && wish.x * q.nx + wish.z * q.nz < -0.4) { L = q; break; }         // unten: auf die Leiter zugehen
      const tx = p.x - q.x - q.tx, tz = p.z - q.z - q.tz; if (Math.abs(p.y - q.y1) < 0.5 && Math.hypot(tx, tz) < 0.75 && wish.x * q.tx + wish.z * q.tz < -0.4 * Math.hypot(q.tx, q.tz)) { L = q; p.y = q.y1 - 0.45; break; }   // oben: zur Leiter hin gehen
    }
    if (!L) return false; onLadder = L;
  }
  const d = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), up = player.pitch < -0.75 && p.y > L.y0 + 0.6 ? -d : d; player.vel.set(0, 0, 0); player.onGround = true;
  if (keys.Space) { onLadder = null; ladderT = 0.6; player.vel.set(L.nx * 2, 0, L.nz * 2); return false; }
  p.x += (L.x + L.nx * 0.42 - p.x) * Math.min(1, h * 12); p.z += (L.z + L.nz * 0.42 - p.z) * Math.min(1, h * 12); p.y += up * 2.3 * h;
  if (up) { ladderAcc += h * 2.3; if (ladderAcc > 0.55) { ladderAcc = 0; play(pick(['footstep_metal_a_1', 'footstep_metal_a_2']), 0.25, rnd(0.9, 1.1)); } }
  if (p.y >= L.y1) { p.set(L.x + L.tx, L.y1 + 0.03, L.z + L.tz); onLadder = null; ladderT = 0.7; }
  else if (p.y <= L.y0 + 0.02 && up < 0) { p.y = L.y0 + 0.03; p.x = L.x + L.nx * 0.75; p.z = L.z + L.nz * 0.75; onLadder = null; ladderT = 0.4; }
  return true;
}
let ladderAcc = 0;
function updatePlayer(dt) {
  const sprintKey = keys.ShiftLeft || keys.ShiftRight;
  fwd.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  right.set(-fwd.z, 0, fwd.x);
  wish.set(0, 0, 0);
  if (keys.KeyW) wish.add(fwd); if (keys.KeyS) wish.sub(fwd);
  if (keys.KeyD) wish.add(right); if (keys.KeyA) wish.sub(right);
  if (player.twist > 0) wish.negate();                                              // Das Echo verdreht die Schritte
  const moving = wish.lengthSq() > 0;
  const sprint = sprintKey && moving && player.stamina > 0.02 && !player.exhausted;
  const crouch = player.crouch = !!(keys.ControlLeft || keys.KeyC);
  if (moving) wish.normalize();
  // schwer verletzt humpelt man, nach einem Treffer wird man kurz langsamer
  const speed = (sprint ? 5.7 : crouch ? 1.5 : 2.9) * (WEAPONS[player.weapon].heavy || 1) * (player.aim ? 0.6 : 1) * (player.down ? 0 : player.calm > 0 ? 1 : (player.hp < 25 ? 0.78 : player.hp < 40 ? 0.9 : 1) * (player.slowT > 0 ? 0.6 : 1));
  player.stamina = THREE.MathUtils.clamp(player.stamina + (sprint ? -dt / 5.5 : dt / 7), 0, 1);
  if (player.stamina <= 0.02) player.exhausted = true; if (player.stamina > 0.35) player.exhausted = false;
  const steps = 3;
  for (let s = 0; s < steps; s++) {
    const h = dt / steps;
    player.vel.y -= 25 * h;
    groundMove(wish.x, wish.z, moving ? speed : 0, h);
    if (ladderStep(h)) continue;
    const bx = player.pos.x, bz = player.pos.z, by = player.pos.y, v0 = Math.hypot(player.vel.x, player.vel.z), air = !player.onGround, fall = -player.vel.y;
    player.pos.x += player.vel.x * h; player.pos.z += player.vel.z * h;
    player.pos.y += player.vel.y * h;
    player.onGround = collide(player.pos, player.vel, RADIUS, crouch ? 1.2 : 1.75, h, true); stepGuard(bx, bz, player.pos);
    // an Wänden entlanggleiten: der Schwung in die Wand geht verloren (Treppen und Hänge bremsen nicht)
    { const mx = (player.pos.x - bx) / h, mz = (player.pos.z - bz) / h, m = Math.hypot(mx, mz); if (m < v0 * 0.98 && !(player.onGround && m > v0 * 0.7 && player.pos.y - by > 0.15 * m * h)) { player.vel.x = mx; player.vel.z = mz; } }
    if (air && player.onGround && fall > 3.5) { kickView(-Math.min(1.6, fall * 0.13), 0); stepSound(true); noise(player.pos, 8); }
    // Sicherheitsnetz: nie durch den Boden fallen
    { const gy = floorAt(player.pos.x, player.pos.z); if (player.pos.y < gy - 0.6) { player.pos.y = gy + 0.02; player.vel.y = 0; player.onGround = true; } }
  }
  if (player.pos.y < groundY(player.pos.x, player.pos.z) - 6) respawn(true);
  const hSpeed = Math.hypot(player.vel.x, player.vel.z);
  if (hSpeed > 0.6 && player.onGround) {
    player.stepAcc += hSpeed * dt;
    if (player.stepAcc > (sprint ? 1.7 : 1.3)) {
      player.stepAcc = 0; stepSound(sprint);
      noise(player.pos, sprint ? 12 : crouch ? 1 : 3.5);
    }
  }
  const tt = performance.now();
  const bob = Math.sin(tt / (sprint ? 95 : 150)) * (sprint ? 0.045 : 0.022) * Math.min(1, hSpeed / (sprint ? 5 : 2.5)) * (player.onGround ? 1 : 0.2);
  player.shake = Math.max(0, player.shake - dt * 1.5);
  const sh = player.shake * player.shake * 0.25;
  const eye = player.down ? 0.42 : crouch ? 1.05 : EYE;
  player.eye = (player.eye ?? eye) + (eye - (player.eye ?? eye)) * Math.min(1, dt * 10);
  camera.position.set(player.pos.x + rnd(-sh, sh), player.pos.y + player.eye + bob + rnd(-sh, sh), player.pos.z + rnd(-sh, sh));
  camera.rotation.set(player.pitch + punch.x * 0.12 + rnd(-sh, sh) * 0.5, player.yaw + (player.lookOff || 0), punch.z * 0.12 - (player.vel.x * right.x + player.vel.z * right.z) * 0.0028);
  camera.getWorldDirection(camDir);
  if (arms.bobber) {
    const gun = isGun(player.weapon), pis = gun && !isLong(player.weapon), k = gun ? 0.35 : 1;
    const busy = arms.current && (arms.current === arms.actions.r_fire || arms.current === arms.actions.r_reload) && arms.current.isRunning();
    if (gun && player.aim && sprint && moving && !WEAPONS[player.weapon].zoom) setZoom(false);
    if (gun && !GH.w && !busy && arms.actions.p_walk) { const pre = pis ? 'p_' : 'r_', nm = pre + (moving ? (sprint ? 'run' : 'walk') : 'idle'); if (arms.actions[nm] && arms.current !== arms.actions[nm]) armsPlay(nm, 0.3); }
    arms.recoil = Math.max(0, (arms.recoil || 0) * Math.exp(-dt * 9) - dt * 1.6); player.pumpT = Math.max(0, (player.pumpT || 0) - dt / (WEAPONS[player.weapon].cool || 1)); arms.bobber.visible = !(player.aim && WEAPONS[player.weapon].zoom);
    const r = arms.recoil * (GH.w ? (player.aim ? 0.16 : 0.4) : 1), rl = pis && !GH.w && player.reloading > 0 ? Math.sin(Math.PI * Math.min(1, 1 - player.reloading / (player.rt || 1.3))) : 0, pm = player.pumpT > 0 ? Math.sin(Math.PI * THREE.MathUtils.clamp((0.8 - player.pumpT) / 0.6, 0, 1)) : 0;
    const shv = Math.sin(Math.PI * Math.min(1, (arms.shoveT || 0)));
    arms.bobber.position.set(Math.sin(tt / (sprint ? 190 : 300)) * (moving ? 0.008 : 0) * k, bob * 0.5 * k - (sprint && !gun ? 0.02 : 0) - rl * 0.14 + r * 0.007 - pm * 0.025, r * 0.045 - shv * 0.2 + pm * 0.035);
    arms.bobber.rotation.set(r * 0.055 - rl * 0.35 + shv * 0.22 + pm * 0.05, shv * 0.12, rl * 0.45 + shv * 0.16 - pm * (GH.w ? 0.05 : 0.16)); ghUpdate(dt, moving, sprint, hSpeed);
  }
  // Taschenlampe
  if (player.light) player.battery = Math.max(0, player.battery - dt / 3.2);
  let li = player.light && player.battery > 0 ? 48 : 0;
  if (player.battery < 15 && li) li *= zufall() < 0.08 ? 0.1 : 1;
  if (flickerT > 0) { flickerT -= dt; if (zufall() < 0.35) li *= 0.03; }
  li *= 1 - 0.7 * (player.dim || 0);
  flashlight.intensity = li;
  player.cool = Math.max(-0.05, player.cool - dt); muzzle.intensity *= Math.exp(-dt * 34); player.bloom = Math.max(0, player.bloom - dt * 3.2);
  if (player.trig && WEAPONS[player.weapon].auto && state === 'play') attack();
  { const f = SET.fov / player.zoom, d = f - camera.fov; if (Math.abs(d) > 0.02) { camera.fov = Math.abs(d) < 0.3 ? f : camera.fov + d * Math.min(1, dt * 16); camera.updateProjectionMatrix(); } }
  if (player.reloading > 0) {
    player.reloading -= dt;
    if (player.reloading <= 0 && AMMO[player.weapon]) { const A = AMMO[player.weapon]; const n = Math.min(A.max - player[A.m], player[A.r], player.shells ? 1 : 1e9); player[A.m] += n; player[A.r] -= n;
      if (player.shells) { play(sv('f_shell'), 0.9, rnd(0.95, 1.05)); if (player[A.m] < A.max && player[A.r] > 0) player.reloading = player.rt; else { player.shells = false; armsPlay('r_idle', 0.2); setTimeout(() => play(sv('f_pump'), 0.75), 120); } } }
  }
  // langsame Erholung bis 40
  player.regenT -= dt; if (player.regenT < 0 && player.hp < 40 && !player.down) { player.hp = Math.min(40, player.hp + dt * 2); }
  player.hurtT = Math.max(0, player.hurtT - dt);
  post.uniforms.uHurt.value = Math.max(player.hurtT * 0.8, player.hp < 35 ? (35 - player.hp) / 35 * (0.55 + 0.25 * Math.sin(tt / 260)) : 0);
}
let flickerT = 0;
function hurtPlayer(n, why, kind, mon) {
  if (MP.tgt) { mpEv('D', MP.tgt.id, n, KINDS.indexOf(kind), mon ? mon.nid : 0); return; }
  if (!live() || player.god || MP.on && flags.fading) return; n = Math.max(1, Math.round(n * dif().dmg)); if (player.down) { if (!MP.on) downHit(n, why, kind); return; }
  mpEv('o'); ST.dt += Math.min(n, player.hp); if (SPEC[kind]) specHit(kind, mon); player.ten = Math.min(1, (player.ten || 0) + n * 0.013);
  player.hp -= n; player.shake = Math.max(player.shake, 0.55); player.hurtT = 1; player.regenT = 6; player.slowT = 0.55; kickView(rnd(-1.1, -0.5), (zufall() < 0.5 ? -1 : 1) * rnd(0.8, 1.6));
  if (kind === 'brute' || kind === 'dragger') { const m = mon || monsters.find(m => m.kind === kind && m.state === 'attack'); if (m) kickPlayer(new THREE.Vector3(player.pos.x - m.pos.x, 0, player.pos.z - m.pos.z).normalize(), kind === 'brute' ? 7.5 : 4); }
  play('sharp_hit_light_bloody', 0.9, 0.8); play('blunt_hit_body', 0.7, 0.8);
  if (player.hp <= 0 && MP.on) { goDown(); if (kind && SCARE[kind]) startScare(kind, 1); return; }
  if (player.hp <= 0 && SOLO.n < 2) return goDown(why, kind);
  if (player.hp <= 0) { player.hp = 0; if (kind && SCARE[kind]) startScare(kind, 1.3, () => die(why), true); else die(why); }
}
function die(why) {
  setState('dead'); $('deadtxt').textContent = why; document.exitPointerLock?.();
  for (const k in keys) keys[k] = false;
}
