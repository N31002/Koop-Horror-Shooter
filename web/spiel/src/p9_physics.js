// ================================================================ PHYSIK
// Schwungvolle Bewegung, Wegstoßen, Ragdolls und bewegliche Gegenstände. Eigene, kleine Umsetzung.
const PG = 15.2, PH = 1 / 60;
const DYN = {                                                        // Gegenstand: Masse in kg
  cardboard_box_1: 4, cardboard_box_2: 6, supply_box_1: 5, chair_mp_4: 6, stool_mx_1: 4, luggage_mp_1: 7, wooden_crate_3: 12, ub_metaltrashcan_beaten: 9, trash_can: 9,
  gas_cylinder_mx_1: 22, glass_bottle_1: 0.8, bucket_mx_1: 2, bucket_mx_2: 2, ub_construction_cone: 3, ub_traffic_cone_round: 3,
  of_office_chair_black: 10, of_office_chair_grey: 10, of_office_chair_grey_alt: 10, of_conference_chair_grey: 7, chair_wooden_1: 6, chair_mp_1: 6,
};
const dynObjs = [], bodies = [], ragdolls = [], pickups = [];
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const pRay = new THREE.Ray(), CORNERS = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) CORNERS.push([x, y, z]);
const pBox = {};
// Körper erst nach dem Kartenbau anlegen, wenn alles an seinem Platz steht
function initPhysics() {
  boomLight = new THREE.PointLight(0xff9a40, 0, 26, 1.4); scene.add(boomLight); initEffects();
  for (const { name, o } of dynObjs) {
    if (!o.parent) continue; const b = pBox[name] ||= new THREE.Box3().setFromObject(gltfs[name].scene);
    const s = o.scale.x, half = b.getSize(new THREE.Vector3()).multiplyScalar(s / 2), off = b.getCenter(new THREE.Vector3()).multiplyScalar(s), m = DYN[name] * s * s * s;
    half.set(Math.max(half.x, 0.03), Math.max(half.y, 0.03), Math.max(half.z, 0.03));
    const I = k => m / 3 * k, q = o.quaternion.clone(), p = off.clone().applyQuaternion(q).add(o.position);
    bodies.push({ id: bodies.length, name, o, half, off, m, im: 1 / m, iI: new THREE.Vector3(1 / I(half.y ** 2 + half.z ** 2), 1 / I(half.x ** 2 + half.z ** 2), 1 / I(half.x ** 2 + half.y ** 2)), r: half.length(), p, q, v: new THREE.Vector3(), w: new THREE.Vector3(), home: p.clone(), awake: false, still: 0, age: 0 });
  }
}
// ---------------------------------------------------------------- Waffen ablegen
const drops = [];
let dropN = 0;
function dropWeapon(w = player.weapon, swap = false) {
  if (!DROP[w] || !player.owned[w] || MP.remote || player.down) return;
  const f = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)), p = camera.position.clone().addScaledVector(f, 0.15); p.y -= 0.35;
  const v = swap ? f.clone().multiplyScalar(0.8) : camDir.clone().multiplyScalar(4.2).add(new THREE.Vector3(player.vel.x, 1.4, player.vel.z));
  // Im Magazin bleibt, was drin war; die Reserve behält man
  const A = AMMO[w], mag = A ? player[A.m] : 0; if (A) player[A.m] = 0;
  const key = String(MP.me || '').slice(-10) + '_' + (++dropN), r = x => Math.round(x * 100) / 100;
  spawnDrop(w, p, v, player.yaw, mag, key, player.pos); mpEv('w', key, WLIST.indexOf(w), r(p.x), r(p.y), r(p.z), r(v.x), r(v.y), r(v.z), r(player.yaw), mag);
  delete player.owned[w]; play(sv('s_light'), 0.45, 0.85); setTimeout(() => playAt(p.clone(), isGun(w) ? sv('f_drop') : sv(MSND[w][1]), isGun(w) ? 0.9 : 0.5, 3), 420);
  if (!swap && player.weapon === w) selectWeapon(inSlot('main') || inSlot('side') || 'fists', true);
}
function spawnDrop(w, p, v, yaw, mag, key, home) {
  const m = DROP[w][1], o = buildWeapon(w), A = AMMO[w];
  o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(o), half = bx.getSize(new THREE.Vector3()).multiplyScalar(0.5), off = bx.getCenter(new THREE.Vector3());
  half.set(Math.max(half.x, 0.025), Math.max(half.y, 0.025), Math.max(half.z, 0.025)); const hx = Math.max(half.x, 0.07) ** 2, hy = Math.max(half.y, 0.07) ** 2, hz = Math.max(half.z, 0.07) ** 2;
  const b = { name: 'waffe_' + w, weapon: w, key, mag, o, half, off, m, im: 1 / m, iI: new THREE.Vector3(3 / m / (hy + hz), 3 / m / (hx + hz), 3 / m / (hx + hy)), r: half.length(), p, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, yaw, 0, 'YXZ')), v, w: new THREE.Vector3(rnd(-1, 1), rnd(-3, 3), rnd(-1, 1)), home: new THREE.Vector3(home.x, home.y + 0.08, home.z), awake: true, still: 0, age: 0 };
  scene.add(o); syncBody(b); bodies.push(b); drops.push(b);
  glintTex ||= glowTexture(); b.g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color: 0xfff2c0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 })); b.g.scale.setScalar(0.35); scene.add(b.g); glints.push(b.g);
  b.it = addInteract(o, takeLabel(w), () => { removeDrop(b); mpEv('W', key); giveWeapon(w); if (A) player[A.m] = b.mag; play('item_pickup', 0.7); }, { range: 2.7, radius: 0.5, enabled: () => !b.gone });
  return b;
}
function removeDrop(b) { b.gone = true; scene.remove(b.o); scene.remove(b.g); for (const [l, x] of [[bodies, b], [drops, b], [glints, b.g], [interactables, b.it]]) { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); } }
function wake(b, depth = 0) {
  b.still = 0; if (b.awake || b.gone) return; b.awake = true; b.age = 0;
  // was obendrauf steht, fällt mit
  if (depth < 6) for (const c of bodies) if (!c.awake && !c.gone && c.p.y > b.p.y && c.p.y - b.p.y < b.r + c.r && Math.hypot(c.p.x - b.p.x, c.p.z - b.p.z) < (b.r + c.r) * 0.75) wake(c, depth + 1);
  for (const it of pickups) { const y = it.o.position.y; if (!it.o.userData.gone && !it.fall && y > b.p.y && y < b.p.y + b.half.y + 0.35 && Math.hypot(it.o.position.x - b.p.x, it.o.position.z - b.p.z) < b.r + 0.12) { it.fall = true; it.v = 0; } }
}
const invI = (b, t, out) => { _q2.copy(b.q).invert(); out.copy(t).applyQuaternion(_q2).multiply(b.iI).applyQuaternion(b.q); return out; };
function applyImpulse(b, j, at) { wake(b); b.v.addScaledVector(j, b.im); if (at) { _e.subVectors(at, b.p).cross(j); b.w.add(invI(b, _e, _d)); } const l = b.w.length(); if (l > 14) b.w.multiplyScalar(14 / l); if (b.v.length() > 16) b.v.setLength(16); }
const _r = new THREE.Vector3(), _vr = new THREE.Vector3(), _rn = new THREE.Vector3(), _t1 = new THREE.Vector3(), _t2 = new THREE.Vector3();
function solve(b, o, pt, n, e, mu) {
  _r.subVectors(pt, b.p); _vr.crossVectors(b.w, _r).add(b.v); let k = b.im; _rn.crossVectors(_r, n); k += _rn.dot(invI(b, _rn, _t1));
  if (o) { _t2.subVectors(pt, o.p); _vr.sub(_t1.crossVectors(o.w, _t2)).sub(o.v); _rn.crossVectors(_t2, n); k += o.im + _rn.dot(invI(o, _rn, _t1)); }
  const vn = _vr.dot(n); if (vn >= 0) return 0; const j = -(1 + (vn < -1.2 ? e : 0)) * vn / k;
  _vr.addScaledVector(n, -vn); const vt = _vr.length(), jt = vt > 1e-4 ? Math.min(mu * j, vt / k) / vt : 0;
  _a.copy(n).multiplyScalar(j).addScaledVector(_vr, -jt);
  b.v.addScaledVector(_a, b.im); _rn.crossVectors(_r, _a); b.w.add(invI(b, _rn, _t1));
  if (o) { o.v.addScaledVector(_a, -o.im); _rn.crossVectors(_t2, _a); o.w.sub(invI(o, _rn, _t1)); }
  return -vn;
}
const cts = [];
function stepBody(b) {
  b.age += PH; b.v.y -= PG * PH; b.v.multiplyScalar(0.996); b.w.multiplyScalar(0.985);
  // Weg abtasten: nie durch Wände, auch nicht bei hohem Tempo
  const d = b.v.length() * PH; if (d > 1e-5) { pRay.origin.copy(b.p); pRay.direction.copy(b.v).normalize(); const h = collider.boundsTree.raycastFirst(pRay, THREE.DoubleSide), lim = Math.min(b.half.x, b.half.y, b.half.z) * 0.8; if (h && h.distance < d + lim) { b.p.addScaledVector(pRay.direction, Math.max(0, h.distance - lim)); const n = h.face.normal.clone(); if (n.dot(pRay.direction) > 0) n.negate(); const vn = b.v.dot(n); if (vn < 0) b.v.addScaledVector(n, -vn * 1.2); } else b.p.addScaledVector(b.v, PH); }
  const wl = b.w.length(); if (wl > 1e-4) b.q.premultiply(_q.setFromAxisAngle(_a.copy(b.w).divideScalar(wl), wl * PH)).normalize();
  cts.length = 0; let hit = 0;
  for (const c of CORNERS) {
    const pt = new THREE.Vector3(c[0] * b.half.x, c[1] * b.half.y, c[2] * b.half.z).applyQuaternion(b.q).add(b.p);
    pRay.origin.copy(b.p); pRay.direction.subVectors(pt, b.p); const L = pRay.direction.length(); pRay.direction.divideScalar(L);
    const h = collider.boundsTree.raycastFirst(pRay, THREE.DoubleSide); if (!h || h.distance > L) continue;
    const n = h.face.normal.clone(); let dn = n.dot(pRay.direction); if (dn > 0) { n.negate(); dn = -dn; } cts.push([pt, n, (L - h.distance) * -dn, null]);
  }
  for (const o of bodies) {
    if (o === b || o.gone || o.p.distanceToSquared(b.p) > (o.r + b.r) ** 2) continue;
    for (const [A, B, s] of [[b, o, 1], [o, b, -1]]) for (const c of CORNERS) {
      const pt = new THREE.Vector3(c[0] * A.half.x, c[1] * A.half.y, c[2] * A.half.z).applyQuaternion(A.q).add(A.p), l = _b.copy(pt).sub(B.p).applyQuaternion(_q.copy(B.q).invert());
      const dx = B.half.x - Math.abs(l.x), dy = B.half.y - Math.abs(l.y), dz = B.half.z - Math.abs(l.z); if (dx <= 0 || dy <= 0 || dz <= 0) continue;
      const n = dy <= dx && dy <= dz ? new THREE.Vector3(0, Math.sign(l.y) || 1, 0) : dx < dz ? new THREE.Vector3(Math.sign(l.x) || 1, 0, 0) : new THREE.Vector3(0, 0, Math.sign(l.z) || 1); n.applyQuaternion(B.q).multiplyScalar(s);
      cts.push([pt, n, Math.min(dx, dy, dz), o]);
    }
  }
  for (const c of cts) if (c[3] && !c[3].awake && b.v.lengthSq() > 0.35) wake(c[3]);
  for (let i = 0; i < 5; i++) for (const c of cts) hit = Math.max(hit, solve(b, c[3] && c[3].awake ? c[3] : null, c[0], c[1], 0.28, 0.55));
  let deep = null; for (const c of cts) { if (!deep || c[2] > deep[2]) deep = c; } if (deep) b.p.addScaledVector(deep[1], Math.min(0.08, Math.max(0, deep[2] - 0.004) * 0.5));
  for (const w of walls) if (!w.off && w.containsPoint(b.p)) { const s = [[b.p.x - w.min.x, -1, 0], [w.max.x - b.p.x, 1, 0], [b.p.z - w.min.z, 0, -1], [w.max.z - b.p.z, 0, 1]].sort((x, y) => x[0] - y[0])[0]; b.p.x += s[1] * (s[0] + 0.02); b.p.z += s[2] * (s[0] + 0.02); if (s[1]) b.v.x = 0; else b.v.z = 0; }
  if (b.p.y < groundY(b.p.x, b.p.z) - 1.5) { b.p.copy(b.home); b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.awake = false; }
  if (hit > 1.6 && b.age - (b.snd || -1) > 0.18 && b.p.distanceToSquared(player.pos) < 500) { b.snd = b.age; const nm = b.name; playAt(b.p.clone(), /gas|trash|bucket|waffe/.test(nm) ? 'blunt_hit_metal' : /glass/.test(nm) ? 'impact_glass' : /crate|chair|stool/.test(nm) ? 'crack_1_wood' : 'blunt_hit_body', Math.min(0.8, hit * 0.13), 3, rnd(0.85, 1.2)); if (hit > 3 && b.m > 5) noise(b.p, 9); }
  b.still = b.v.lengthSq() + b.w.lengthSq() * 0.06 < 0.03 ? b.still + PH : 0; if (b.still > 0.4 || b.age > 12) { b.awake = false; b.v.set(0, 0, 0); b.w.set(0, 0, 0); }
}
const syncBody = b => { b.o.quaternion.copy(b.q); b.o.position.copy(_a.copy(b.off).applyQuaternion(b.q).negate().add(b.p)); };
// Läuft jemand gegen einen losen Gegenstand, schiebt er ihn weg
function pushBodies(pos, rad, vx, vz, power) {
  const sp = Math.hypot(vx, vz); if (sp < 0.4) return;
  for (const b of bodies) {
    if (b.gone || b.weapon) continue; const dx = b.p.x - pos.x, dz = b.p.z - pos.z; if (Math.abs(dx) > 1.3 || Math.abs(dz) > 1.3 || b.p.y - b.r > pos.y + 1.7 || b.p.y + b.r < pos.y) continue;
    const y = THREE.MathUtils.clamp(b.p.y, pos.y + 0.1, pos.y + 1.5), l = _b.set(pos.x, y, pos.z).sub(b.p).applyQuaternion(_q.copy(b.q).invert()); l.clamp(_c.copy(b.half).negate(), b.half).applyQuaternion(b.q).add(b.p);
    const cx = l.x - pos.x, cz = l.z - pos.z; if (Math.hypot(cx, cz) > rad + 0.05) continue;
    const D = Math.hypot(dx, dz) || 1, nx = dx / D * 0.5 + vx / sp * 0.5, nz = dz / D * 0.5 + vz / sp * 0.5, want = Math.min(sp, 5) * power * Math.min(1, 14 / b.m), have = b.v.x * nx + b.v.z * nz;
    if (have < want) { wake(b); b.v.x += nx * (want - have); b.v.z += nz * (want - have); if (b.v.y < 0.6) b.v.y += 0.25; b.w.x += nz * 1.2; b.w.z -= nx * 1.2; }
  }
}
function rayBody(b, ray, max) {
  _q.copy(b.q).invert(); const o = _b.copy(ray.origin).sub(b.p).applyQuaternion(_q), d = _c.copy(ray.direction).applyQuaternion(_q); let t0 = 0, t1 = max;
  for (const k of ['x', 'y', 'z']) { if (Math.abs(d[k]) < 1e-7) { if (Math.abs(o[k]) > b.half[k]) return -1; continue; } let a = (-b.half[k] - o[k]) / d[k], c = (b.half[k] - o[k]) / d[k]; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return -1; }
  return t0;
}
// Schuss trifft lose Gegenstände und Leichen; geht wie echte Munition durch leichte Sachen hindurch
function shootBodies(ray, max, power) {
  for (const b of bodies) { if (b.gone || b.p.distanceToSquared(ray.origin) > (max + 2) ** 2) continue; const t = rayBody(b, ray, max); if (t < 0) continue; const at = ray.direction.clone().multiplyScalar(t).add(ray.origin); if (b.name === 'gas_cylinder_mx_1') { explode(b); continue; } if (b.name === 'glass_bottle_1') { b.gone = true; scene.remove(b.o); playAt(b.p.clone(), 'impact_glass', 0.9, 4, rnd(0.9, 1.2)); continue; } applyImpulse(b, ray.direction.clone().multiplyScalar(power), at); playAt(at, sv(/gas|trash|bucket|barrel|can|waffe/.test(b.name) ? 'i_metal' : 'i_wall'), 0.7, 4, rnd(0.95, 1.1)); }
  for (const r of ragdolls) for (const p of r.P) { const t = _b.subVectors(p.p, ray.origin).dot(ray.direction); if (t < 0 || t > max || _c.copy(ray.direction).multiplyScalar(t).add(ray.origin).distanceTo(p.p) > 0.28) continue; r.awake = true; r.still = 0; r.t = Math.min(r.t, 5); p.o.addScaledVector(ray.direction, -power * 0.08 * PH); spawnBlood(p.p, ray.direction, 0.6); playAt(p.p.clone(), sv('i_flesh'), 0.7, 4); break; }
}
let boomLight = null;
function explode(b) { if (b.gone) return; b.gone = true; scene.remove(b.o); if (!MP.remote) mpEv('x', b.id); blast(b.p.clone(), { r: 6.5, dm: 16, dp: 55, why: 'Die Gasflasche hat dich zerrissen.' }, b); }
function blast(c, E, b) {
  FX.quick = 0; boomLight.color.set(0xff9a40); boomLight.position.copy(c).y += 0.8; boomLight.intensity = 260; playAt(c, 'sfx_impact_mx_5', 2.2, 12); playAt(c, sv('x_boom'), 1.6, 18, rnd(0.94, 1.04));
  for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flames()[0], transparent: true, depthWrite: false, color: 0xffc080 })); s.position.copy(c); s.scale.setScalar(rnd(0.8, 1.8)); scene.add(s); booms.push({ s, v: new THREE.Vector3(rnd(-4, 4), rnd(1, 6), rnd(-4, 4)), t: rnd(0.35, 0.7) }); }
  const dP = player.pos.distanceTo(c); player.shake = Math.max(player.shake, Math.max(0, 1.1 - dP / 14));
  const open = q => { const o = c.clone(); o.y += 0.25; return !blocked(o, q); };
  if (dP < 5.5 && open(camera.position)) { const k = 1 - dP / 5.5; hurtPlayer(Math.round(E.dp * k), E.why); kickPlayer(_a.subVectors(player.pos, c).setY(0).normalize(), 7 * k); }
  if (!MP.on || MP.host) for (const m of monsters) { if (!m.alive() || m.ghost || !m.group.visible) continue; const h = m.hitCenter(new THREE.Vector3()), d = h.distanceTo(c); if (d > E.r || !open(h)) continue; const k = 1 - d / (E.r + 0.5), dir = h.sub(c).normalize(); dir.y = Math.max(dir.y, 0.45); m.knock(dir, 9 * k); hurtSrc = 'blast'; try { m.damage(Math.ceil(E.dm * k), true, dir, 9 * k); } finally { hurtSrc = null; } }
  for (const t of threads) if (!t.cut && t.m.distanceTo(c) < E.r) cutThread(t);
  for (const o of bodies) { if (o.gone || o === b) continue; const d = o.p.distanceTo(c); if (d > 6) continue; if (o.name === 'gas_cylinder_mx_1' && d < 3) { setTimeout(() => explode(o), rnd(90, 260)); continue; } const k = (1 - d / 6.5) * 9 * Math.min(1, 16 / o.m); applyImpulse(o, _a.subVectors(o.p, c).normalize().setY(0.7).normalize().multiplyScalar(k * o.m), o.p.clone().add(_b.set(rnd(-0.1, 0.1), -0.1, rnd(-0.1, 0.1)))); }
  for (const r of ragdolls) for (const p of r.P) { const d = p.p.distanceTo(c); if (d < 5) { r.awake = true; r.still = 0; r.t = 2; p.o.addScaledVector(_a.subVectors(p.p, c).normalize().setY(0.6), -7 * (1 - d / 5) * PH); } }
  noise(c, 60);
}
const booms = [];

// ---------------------------------------------------------------- Ragdoll: Gelenke als Punkte mit festen Abständen (Verlet)
class Ragdoll {
  constructor(m, dir, power) {
    m.model.updateMatrixWorld(true); this.m = m; this.P = []; this.C = []; this.t = 0; this.still = 0; this.awake = true;
    const h = m.cfg.h, map = new Map(), skip = m.cfg.z ? /^root$|_0\d_[lr]$|^ball_|^clavicle/i : /^root$|ik|pole|_end|neutral|mouth|finger|toe|frame|head_lower/i;
    m.model.traverse(b => {
      if (!b.isBone || skip.test(b.name)) return; const p = b.getWorldPosition(new THREE.Vector3()); let a = b.parent; while (a && !map.has(a)) a = a.parent; const par = a ? map.get(a) : null;
      if (!par && this.P.length || this.P.some(o => o.p.distanceTo(p) < 0.03 * h)) return;
      const q = { b, par, p, s: p.clone(), o: p.clone(), q0: b.getWorldQuaternion(new THREE.Quaternion()), kids: [], r: THREE.MathUtils.clamp(0.035 * h, 0.05, 0.1) }; map.set(b, q); this.P.push(q); if (par) par.kids.push(q);
    });
    const link = (a, b, min = 1) => this.C.push([a, b, a.p.distanceTo(b.p), min]);
    for (const q of this.P) {
      if (q.par) link(q, q.par); if (q.kids.length > 1) { q.r = THREE.MathUtils.clamp(0.055 * h, 0.06, 0.16); for (let i = 0; i < q.kids.length; i++) for (let j = i + 1; j < q.kids.length; j++) link(q.kids[i], q.kids[j]); if (q.par) for (const k of q.kids) link(k, q.par, 0.92); }
      else if (q.par && q.par.par) link(q, q.par.par, 0.62);                       // Gelenke klappen nicht ganz zusammen
    }
    const lo = Math.min(...this.P.map(q => q.p.y)), hi = Math.max(...this.P.map(q => q.p.y)), run = m.state === 'chase' && m.stun <= 0 ? m.cfg.run * 0.6 : 0, v = new THREE.Vector3(Math.sin(m.dir) * run, 0, Math.cos(m.dir) * run);
    for (const q of this.P) { const k = 0.35 + 0.9 * (q.p.y - lo) / Math.max(0.1, hi - lo); q.o.addScaledVector(v, -PH); if (dir) q.o.addScaledVector(dir, -power * k * PH); q.o.x += rnd(-0.4, 0.4) * PH; q.o.z += rnd(-0.4, 0.4) * PH; }
    ragdolls.push(this);
  }
  step() {
    this.t += PH; let mv = 0;
    for (const q of this.P) { _a.subVectors(q.p, q.o).multiplyScalar(0.99); if (_a.length() > 0.25) _a.setLength(0.25); q.o.copy(q.p); q.f = q.p.clone(); q.p.add(_a); q.p.y -= PG * PH * PH; }
    for (let i = 0; i < 9; i++) for (const [a, b, L, min] of this.C) { _a.subVectors(b.p, a.p); const d = _a.length() || 1e-4; if (min < 1 && d >= L * min && d <= L * 1.35) continue; const w = min < 1 ? (d < L * min ? L * min : L * 1.35) : L; _a.multiplyScalar((d - w) / d * 0.5); a.p.add(_a); b.p.sub(_a); }
    for (const q of this.P) {
      _a.subVectors(q.p, q.f); const d = _a.length();
      if (d > 1e-5) { pRay.origin.copy(q.f); pRay.direction.copy(_a).divideScalar(d); const h = collider.boundsTree.raycastFirst(pRay, THREE.DoubleSide); if (h && h.distance < d) q.p.copy(q.f).addScaledVector(pRay.direction, Math.max(0, h.distance - 0.01)); }
      const c = collider.boundsTree.closestPointToPoint(q.p, {}, 0, q.r); if (c && c.distance < q.r && c.distance > 1e-5) { _b.subVectors(q.p, c.point).divideScalar(c.distance); q.p.addScaledVector(_b, q.r - c.distance); _c.subVectors(q.p, q.o); const vn = _c.dot(_b); _c.addScaledVector(_b, -vn); q.o.addScaledVector(_c, 0.4); if (vn > 0) q.o.addScaledVector(_b, vn * 0.9); }
      for (const w of walls) if (!w.off && w.containsPoint(q.p)) { q.p.x = q.f.x; q.p.z = q.f.z; if (w.containsPoint(q.f)) { const e = [[q.p.x - w.min.x, -1, 0], [w.max.x - q.p.x, 1, 0], [q.p.z - w.min.z, 0, -1], [w.max.z - q.p.z, 0, 1]].sort((x, y) => x[0] - y[0])[0]; q.p.x += e[1] * e[0]; q.p.z += e[2] * e[0]; } q.o.x = q.p.x; q.o.z = q.p.z; }
      const g = groundY(q.p.x, q.p.z) + q.r * 0.5; if (q.p.y < g) { q.p.y = g; q.o.y = g; }
      mv = Math.max(mv, q.p.distanceTo(q.f));
    }
    this.still = mv < 0.0035 ? this.still + PH : 0; if (this.still > 0.5 && this.t > 0.8 || this.t > 9) this.awake = false;
  }
  pose() {
    for (const q of this.P) {
      const D = q.dq ||= new THREE.Quaternion();
      if (q.kids.length > 1) {
        let best = 0, u = q.kids[0], w = q.kids[1]; if (!q.pair) { for (const i of q.kids) for (const j of q.kids) { const c = _a.subVectors(i.s, q.s).cross(_b.subVectors(j.s, q.s)).length(); if (c > best) { best = c; u = i; w = j; } } q.pair = [u, w]; } [u, w] = q.pair;
        const basis = (o, a, b) => { const x = a.clone().sub(o).normalize(), z = x.clone().cross(b.clone().sub(o)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)); };
        D.copy(basis(q.p, u.p, w.p)).multiply(basis(q.s, u.s, w.s).invert());
      } else if (q.kids.length) { const base = q.par ? q.par.dq : null; _a.subVectors(q.kids[0].s, q.s).normalize(); if (base) _a.applyQuaternion(base); D.setFromUnitVectors(_a, _b.subVectors(q.kids[0].p, q.p).normalize()); if (base) D.multiply(base); }
      else D.copy(q.par ? q.par.dq : _q.identity());
      q.b.parent.updateWorldMatrix(true, false); q.b.position.copy(q.b.parent.worldToLocal(_a.copy(q.p))); q.b.parent.getWorldQuaternion(_q2).invert(); q.b.quaternion.copy(_q2).multiply(_q.copy(D).multiply(q.q0)); q.b.updateMatrixWorld(true);
    }
  }
}

// ---------------------------------------------------------------- Spieler: Schwung, Stoßen, Kamera-Rückstoß
const punch = { x: 0, z: 0, vx: 0, vz: 0 };
function kickView(x, z) { punch.vx += x; punch.vz += z; }
function kickPlayer(dir, v) { player.vel.x += dir.x * v; player.vel.z += dir.z * v; if (player.onGround) { player.vel.y = Math.max(player.vel.y, Math.min(2.2, v * 0.35)); player.onGround = false; } }
// Ein Teilschritt der Bewegung: Reibung am Boden, Beschleunigung zur Wunschrichtung, kaum Lenkung in der Luft
function groundMove(dirX, dirZ, speed, h) {
  const v = player.vel; let sp = Math.hypot(v.x, v.z);
  if (player.onGround && sp > 0) { const n = Math.max(0, sp - Math.max(sp, 1.9) * 5.2 * h) / sp; v.x *= n; v.z *= n; }
  const want = player.onGround ? speed : Math.min(speed, 0.9), add = want - (v.x * dirX + v.z * dirZ);
  if (speed > 0 && add > 0) { const a = Math.min(add, (player.onGround ? 9 : 12) * Math.max(speed, 1.9) * h); v.x += dirX * a; v.z += dirZ * a; }
  sp = Math.hypot(v.x, v.z); if (sp > 8) { v.x *= 8 / sp; v.z *= 8 / sp; }
}
function shove() {
  if (state !== 'play' || player.down || (player.shoveCd || 0) > 0) return; mpEv('s');
  player.shoves = Math.min(8, (player.shoves || 0) + 1); player.shoveCd = 0.55 + Math.max(0, player.shoves - 4) * 0.35; player.cool = Math.max(player.cool, 0.35); arms.shoveT = 1;
  play('swing_miss_heavy', 0.6, rnd(1.05, 1.2)); kickView(-0.5, rnd(-0.25, 0.25)); if (player.shoves === 5) message('Du wirst müde vom Stoßen.', 2);
  setTimeout(() => {
    const f = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)); let hit = false;
    for (const m of monsters) { if (!m.alive() || m.ghost || !m.group.visible) continue; const to = m.hitCenter(new THREE.Vector3()), dx = to.x - player.pos.x, dz = to.z - player.pos.z, d = Math.hypot(dx, dz); if (d > 1.9 + m.cfg.radius || Math.abs(m.pos.y - player.pos.y) > 1.8 || d > 0.6 && (dx * f.x + dz * f.z) / d < 0.3 || blocked(camera.position.clone(), to)) continue; hit = true; m.shoved(new THREE.Vector3(dx / (d || 1), 0, dz / (d || 1))); }
    for (const b of bodies) { if (b.gone) continue; const dx = b.p.x - player.pos.x, dz = b.p.z - player.pos.z, d = Math.hypot(dx, dz); if (d > 1.9 || Math.abs(b.p.y - player.pos.y - 0.7) > 1.3 || (dx * f.x + dz * f.z) / (d || 1) < 0.4) continue; hit = true; applyImpulse(b, f.clone().multiplyScalar(5.5 * Math.min(b.m, 14)).setY(1.8 * Math.min(b.m, 14)), b.p.clone().add(_b.set(rnd(-0.1, 0.1), 0.12, rnd(-0.1, 0.1)))); }
    if (hit) { play(sv('h_fist'), 0.6, rnd(0.85, 0.95)); player.shake = Math.max(player.shake, 0.22); } noise(player.pos, 5);
  }, 90);
}
let pAcc = 0, visT = 0;
function updatePhysics(dt) {
  player.shoveCd = Math.max(0, (player.shoveCd || 0) - dt); player.shoves = Math.max(0, (player.shoves || 0) - dt / 1.3); player.slowT = Math.max(0, (player.slowT || 0) - dt); arms.shoveT = Math.max(0, (arms.shoveT || 0) - dt * 3.2);
  punch.vx += (-punch.x * 95 - punch.vx * 13) * dt; punch.vz += (-punch.z * 95 - punch.vz * 13) * dt; punch.x += punch.vx * dt; punch.z += punch.vz * dt;
  pushBodies(player.pos, RADIUS, player.vel.x, player.vel.z, 1);
  for (const m of monsters) if (m.group.visible && !m.ghost && m.alive() && (m.state === 'chase' || m.state === 'attack')) { const sp = m.k && m.k.lengthSq() > 1 ? 4 : 3; pushBodies(m.pos, m.cfg.radius, Math.sin(m.dir) * sp, Math.cos(m.dir) * sp, 1.1); }
  pAcc = Math.min(pAcc + dt, 0.05); let moved = false;
  while (pAcc >= PH) { pAcc -= PH; moved = true; let n = 0; for (const b of bodies) if (b.awake && !b.gone && n++ < 45) stepBody(b); for (const r of ragdolls) if (r.awake) r.step(); }
  if (moved) { for (const b of bodies) if ((b.awake || b.still) && !b.gone) syncBody(b); for (const r of ragdolls) if (r.awake || !r.done) { r.pose(); r.done = !r.awake; } }
  for (const b of drops) { b.it.sphere.center.copy(b.p); b.g.position.copy(b.p).y += 0.15; }
  for (const it of pickups) if (it.fall) { it.v += PG * dt; let d = it.v * dt; pRay.origin.copy(it.o.position).y += 0.05; pRay.direction.set(0, -1, 0); const h = collider.boundsTree.raycastFirst(pRay, THREE.DoubleSide), room = h ? h.distance - 0.07 : 0; if (d >= room) { d = Math.max(0, room); it.fall = false; } it.o.position.y -= d; it.it.sphere.center.y -= d; it.g.position.y -= d; }
  for (let i = booms.length - 1; i >= 0; i--) { const b = booms[i]; b.t -= dt; b.v.multiplyScalar(0.94); b.s.position.addScaledVector(b.v, dt); b.s.scale.multiplyScalar(1 + dt * 1.5); b.s.material.opacity = Math.min(1, b.t * 3); if (b.t <= 0) { scene.remove(b.s); booms.splice(i, 1); } }
  if (boomLight && !FX.quick) boomLight.intensity *= Math.exp(-dt * 7);
  updateEffects(dt);
  visT -= dt; if (visT < 0) { visT = 0.4; for (const b of bodies) b.o.visible = !b.gone && b.p.distanceToSquared(player.pos) < 2025; }
}
