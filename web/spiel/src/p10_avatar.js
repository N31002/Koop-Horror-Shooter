// ================================================================ MITSPIELER-FIGUREN
const CHARS = [
  { id: 'char_1', name: 'Dale', sub: 'Der Sheriff', h: 1.84 }, { id: 'char_2', name: 'Maya', sub: 'Die Studentin', h: 1.72 },
  { id: 'char_3', name: 'Viktor', sub: 'Der Handwerker', h: 1.84 }, { id: 'char_4', name: 'Bruno', sub: 'Der Trucker', h: 1.9, wide: 1 },
];
const WLIST = ['fists', 'crowbar', 'knife', 'axe', 'pistol', 'rifle'];
let CHANIM = null;
const charCache = {}, UPPER = /Spine|Neck|Head|Shoulder|Arm|Hand/;
const wQ = o => o.getWorldQuaternion(new THREE.Quaternion()), wP = o => o.getWorldPosition(new THREE.Vector3());
const rotX = a => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a);
// Mixamo-Bewegungen (Welt-Drehungen relativ zur T-Pose) auf das Skelett einer Figur umrechnen
function buildChar(i) {
  if (charCache[i]) return charCache[i];
  const C = CHARS[i], src = gltfs[C.id]; if (!src || !CHANIM) return null;
  const root = SkeletonUtils.clone(src.scene); root.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(root), scale = C.h / (bx.max.y - bx.min.y), g = n => root.getObjectByName('mixamorig' + n);
  const A = CHANIM, BN = A.bones, Q0 = {}, QT = {}; for (const n of [...BN, ...A.fing]) if (g(n)) Q0[n] = wQ(g(n));
  const hips = g('Hips'), H0 = wP(hips), hh = H0.y - bx.min.y, hipPar = wQ(hips.parent);
  const rest = new Map(); root.traverse(o => rest.set(o, o.quaternion.clone()));
  const setW = (o, q) => { o.quaternion.copy(wQ(o.parent).invert().multiply(q)); o.updateMatrixWorld(true); };
  // A-Pose der Figur an die T-Pose der Bewegungen angleichen
  for (const S of ['Left', 'Right']) for (const [a, b] of [['Shoulder', 'Arm'], ['Arm', 'ForeArm'], ['ForeArm', 'Hand'], ['Hand', 'HandMiddle1'], ['UpLeg', 'Leg'], ['Leg', 'Foot']]) {
    const o = g(S + a), d = wP(g(S + b)).sub(wP(o)).normalize(); setW(o, new THREE.Quaternion().setFromUnitVectors(d, new THREE.Vector3(...A.dir[S + a])).multiply(wQ(o)));
  }
  for (const n in Q0) QT[n] = wQ(g(n));
  root.traverse(o => o.quaternion.copy(rest.get(o))); root.updateMatrixWorld(true);
  const parOf = {}; for (const n of [...BN, ...A.fing]) if (g(n)) { let p = g(n).parent; parOf[n] = p && p.isBone ? p.name.replace('mixamorig', '') : null; }
  const get = (c, f, k) => { const o = (f * BN.length + k) * 4; return new THREE.Quaternion(c.q[o], c.q[o + 1], c.q[o + 2], c.q[o + 3]).normalize(); };
  const clips = {}, add = (name, n, dur, world, hip) => {
    const times = Array.from({ length: n }, (_, f) => dur * f / (n - 1)), up = [], lo = [];
    const W = Array.from({ length: n }, (_, f) => world(f));
    for (const b of BN) { const o = g(b), v = []; let last = null; for (let f = 0; f < n; f++) { const p = parOf[b], q = (p ? W[f][p].clone() : hipPar.clone()).invert().multiply(W[f][b]); if (last && last.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w); last = q; v.push(q.x, q.y, q.z, q.w); } (UPPER.test(b) ? up : lo).push(new THREE.QuaternionKeyframeTrack(o.name + '.quaternion', times, v)); }
    const pv = []; for (let f = 0; f < n; f++) { const h = hip(f), p = hips.parent.worldToLocal(H0.clone().add(new THREE.Vector3(h[0], h[1], h[2]).multiplyScalar(hh))); pv.push(p.x, p.y, p.z); } lo.push(new THREE.VectorKeyframeTrack(hips.name + '.position', times, pv));
    clips[name + '_u'] = new THREE.AnimationClip(name + '_u', dur, up); clips[name + '_l'] = new THREE.AnimationClip(name + '_l', dur, lo);
  };
  const base = {};
  for (const n in A.clips) { const c = A.clips[n], R = n === 'idle' ? Q0 : QT; base[n] = f => { const w = {}; BN.forEach((b, k) => { w[b] = get(c, f, k).multiply(R[b]); }); if (n === 'idle') for (const S of ['Left', 'Right']) { const z = (S === 'Left' ? -1 : 1) * (C.wide ? 0.27 : 0.46); for (const b of ['Arm', 'ForeArm', 'Hand']) w[S + b] = rotX(b === 'Arm' ? 0.06 : -0.2).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), z)).multiply(w[S + b]); } return w; }; add(n, c.n, c.d, base[n], f => c.h.slice(f * 3, f * 3 + 3)); }
  // Arme: hängend, dann um die Querachse nach vorn/oben gedreht (bend = zusätzliche Beugung im Ellbogen)
  const hang = base.idle(0), arm = (w, S, a, bend) => { for (const b of ['Shoulder', 'Arm', 'ForeArm', 'Hand']) { const r = b === 'Shoulder' ? 0 : b === 'Arm' ? -a : -a - bend, y = (S === 'Left' ? -1 : 1) * Math.min(1, Math.max(0, -r)) * (b === 'Arm' ? 0.2 : b === 'Shoulder' ? 0 : 0.5); w[S + b] = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), y).multiply(rotX(r)).multiply(hang[S + b]); } };
  // Ohne Schusswaffe: Beine wie sonst, Arme schwingen gegengleich
  const I = new THREE.Quaternion(), legA = (c, f, k) => { const d = new THREE.Vector3(0, -1, 0).applyQuaternion(get(c, f, k)); return Math.atan2(d.z, -d.y); }, kL = BN.indexOf('LeftUpLeg'), kR = BN.indexOf('RightUpLeg');
  for (const n of ['walk', 'run', 'back', 'sl', 'sr']) { const c = A.clips['p_' + n], run = n === 'run'; add('m_' + n, c.n, c.d, f => { const w = {}; BN.forEach((b, k) => { const d = get(c, f, k); if (/Spine|Neck|Head/.test(b)) d.slerp(I, 0.6); w[b] = d.multiply(QT[b]); }); arm(w, 'Left', legA(c, f, kR) * (run ? 0.9 : 0.6), run ? 1.35 : 0.3); arm(w, 'Right', legA(c, f, kL) * (run ? 0.9 : 0.6), run ? 1.35 : 0.3); return w; }, f => c.h.slice(f * 3, f * 3 + 3)); }
  const mk = (name, dur, fn) => add(name, 9, dur, f => { const w = {}; for (const b of BN) w[b] = hang[b].clone(); fn(w, f / 8); return w; }, () => [0, 0, 0]);
  const bell = t => Math.sin(Math.PI * Math.min(1, t));
  mk('swing', 0.5, (w, t) => { arm(w, 'Right', t < 0.4 ? 2.6 * t / 0.4 : 2.6 - 2 * Math.min(1, (t - 0.4) / 0.25) - 0.6 * Math.max(0, (t - 0.65) / 0.35), t < 0.4 ? 0.9 * t / 0.4 : 0.9 * (1 - Math.min(1, (t - 0.4) / 0.25))); for (const b of ['Spine1', 'Spine2']) w[b] = rotX(0.25 * bell(t)).multiply(w[b]); });
  mk('jabR', 0.38, (w, t) => { arm(w, 'Right', 1.45 * bell(t), 1.2 * (1 - bell(t))); arm(w, 'Left', 0.7, 1.4); }); mk('jabL', 0.38, (w, t) => { arm(w, 'Left', 1.45 * bell(t), 1.2 * (1 - bell(t))); arm(w, 'Right', 0.7, 1.4); });
  mk('shove', 0.45, (w, t) => { arm(w, 'Right', 1.4 * bell(t), 0.9 * (1 - bell(t))); arm(w, 'Left', 1.4 * bell(t), 0.9 * (1 - bell(t))); for (const b of ['Spine1', 'Spine2']) w[b] = rotX(0.2 * bell(t)).multiply(w[b]); });
  // Finger: leicht geschlossen, passend zum Griff
  const fing = {}, pw = base.p_idle(0); A.fing.forEach((n, k) => { if (!g(n)) return; const f = A.p_idle_f, q = new THREE.Quaternion(f[k * 4], f[k * 4 + 1], f[k * 4 + 2], f[k * 4 + 3]).normalize().multiply(QT[n]); pw[n] = q; const p = parOf[n]; if (pw[p]) fing[n] = pw[p].clone().invert().multiply(q); });
  // Waffen an der rechten Hand ausrichten
  const pose = w => { hips.position.copy(hips.parent.worldToLocal(H0.clone())); for (const b of BN) setW(g(b), w[b]); for (const n in fing) g(n).quaternion.copy(fing[n]); root.updateMatrixWorld(true); };
  const grips = {}, hand = g('RightHand');
  for (const k of WLIST.slice(1)) {
    const gun = isGun(k), w = gun ? base[k === 'rifle' ? 'r_idle' : 'p_idle'](0) : base.idle(0); pose(w);
    const ix = wP(g('RightHandIndex1')), pk = wP(g('RightHandPinky1')), wr = wP(hand), md = wP(g('RightHandMiddle1')), across = ix.clone().sub(pk).normalize(), fw = md.clone().sub(wr).normalize();
    const palm = across.clone().cross(fw).normalize(); { const c = wP(g('RightHandMiddle2')).sub(md); if (c.dot(palm) < 0) palm.negate(); }
    const P = ix.clone().add(pk).multiplyScalar(0.5).addScaledVector(palm, 0.03).addScaledVector(fw, -0.01), cfg = GRIP[k], M = new THREE.Matrix4();
    if (gun) { const x = k === 'rifle' ? wP(g('LeftHand')).sub(wr).normalize() : new THREE.Vector3(0, 0, 1), z = x.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(); M.makeBasis(x, z.clone().cross(x), z); }
    else { const mo = new THREE.Vector3(...cfg.out).normalize(), mf = new THREE.Vector3(...cfg.fwd).normalize(), f2 = fw.clone().addScaledVector(across, -fw.dot(across)).normalize(); M.makeBasis(across, f2, across.clone().cross(f2)).multiply(new THREE.Matrix4().makeBasis(mo, mf, mo.clone().cross(mf)).transpose()); }
    const s = cfg.s / scale, off = new THREE.Vector3(...cfg.grip).multiplyScalar(s).applyMatrix4(M); M.scale(new THREE.Vector3(s, s, s)); M.setPosition(P.sub(off)); grips[k] = hand.matrixWorld.clone().invert().multiply(M);
  }
  return charCache[i] = { clips, fing, grips, scale, hh: hh * scale, src };
}
let coneMat = null;
class Avatar {
  constructor(ci, name) {
    const C = this.C = buildChar(ci); this.ci = ci; this.group = new THREE.Group(); this.model = SkeletonUtils.clone(C.src.scene); this.model.scale.setScalar(C.scale); this.body = new THREE.Group(); this.body.add(this.model); this.group.add(this.body); scene.add(this.group);
    this.model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } });
    this.b = {}; this.model.traverse(o => { if (o.isBone) this.b[o.name.replace('mixamorig', '')] = o; }); for (const n in C.fing) this.b[n].quaternion.copy(C.fing[n]);
    this.mixer = new THREE.AnimationMixer(this.model); this.act = {}; for (const k in C.clips) this.act[k] = this.mixer.clipAction(C.clips[k]);
    this.arms = {}; for (const k of WLIST.slice(1)) { const m = (k === 'rifle' ? buildGun('ak') : k === 'pistol' ? buildGun('glock') : arms.models[k].scene.clone(true)), h = new THREE.Group(); h.add(m); C.grips[k].decompose(h.position, h.quaternion, h.scale); h.visible = false; this.b.RightHand.add(h); this.arms[k] = h; }
    this.pos = this.group.position; this.yaw = 0; this.pitch = 0; this.vel = new THREE.Vector3(); this.weapon = 'fists'; this.crouch = 0; this.kick = 0; this.over = 0; this.cur = {}; this.hp = 100; this.step = 0; this.side = 0;
    this.setName(name || CHARS[ci].name);
    // Taschenlampe als sichtbarer Lichtkegel
    const cg = new THREE.ConeGeometry(0.85, 4.5, 20, 1, true); cg.translate(0, -2.25, 0); cg.rotateX(-Math.PI / 2);
    // weicher Kegel: am Rand und nach vorn auslaufend
    coneMat ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN, vV; varying float vA; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); vA = uv.y; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec3 vN, vV; varying float vA; void main() { float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(vA, 2.4) * f * f * 0.16; gl_FragColor = vec4(vec3(1., .93, .8) * a, a); }' });
    this.cone = new THREE.Mesh(cg, coneMat); this.cone.position.set(0.12, 1.35, 0.25); this.cone.visible = false; this.group.add(this.cone);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex ||= glowTexture(), color: 0xfff0d0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); this.glow.scale.setScalar(0.45); this.glow.position.copy(this.cone.position); this.group.add(this.glow);
    this.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color: 0xffc060, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); this.flash.visible = false; this.group.add(this.flash);
    this.layer('u', 'idle', 0); this.layer('l', 'idle', 0);
  }
  setName(n) {
    if (this.nm === n) return; this.nm = n; const c = document.createElement('canvas'); c.width = 256; c.height = 48; const x = c.getContext('2d'); x.font = '500 28px Oswald, sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,.8)'; x.strokeText(n, 128, 34); x.fillStyle = '#e8e1d0'; x.fillText(n, 128, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (this.tag) this.group.remove(this.tag); this.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false })); this.tag.scale.set(1.1, 0.21, 1); this.tag.position.y = 2.15; this.group.add(this.tag);
  }
  layer(l, name, fade = 0.18, rate = 1, once = false) {
    const a = this.act[name + '_' + l]; if (!a) return; if (this.cur[l] === a && !once) { a.timeScale = rate; return; }
    a.reset(); a.timeScale = rate; a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; if (this.cur[l] && this.cur[l] !== a) { this.cur[l].fadeOut(fade); a.fadeIn(fade); } else a.setEffectiveWeight(1); a.play(); this.cur[l] = a;
  }
  overlay(name, dur) { this.layer('u', name, 0.06, this.act[name + '_u'].getClip().duration / dur, true); this.over = dur; }
  fire(w) { this.kick = w === 'rifle' ? 1.4 : 1; this.flashT = 0.06; }
  melee(w) { this.side ^= 1; this.overlay(w === 'fists' ? (this.side ? 'jabR' : 'jabL') : 'swing', w === 'axe' ? 0.62 : 0.45); }
  update(dt, s) {
    this.weapon = s.weapon; for (const k in this.arms) this.arms[k].visible = k === s.weapon && !s.down;
    const pre = s.rest ? 'm_' : s.weapon === 'rifle' ? 'r_' : s.weapon === 'pistol' ? 'p_' : 'm_', f = { x: Math.sin(this.yaw + Math.PI), z: Math.cos(this.yaw + Math.PI) };
    const v = Math.hypot(this.vel.x, this.vel.z), vf = this.vel.x * f.x + this.vel.z * f.z, vs = this.vel.x * f.z - this.vel.z * f.x;      // vs > 0: nach links
    let n = pre === 'm_' ? 'idle' : pre + 'idle', rate = 1;
    if (v > 0.35) { let k = Math.abs(vs) > Math.abs(vf) * 1.2 ? (vs > 0 ? 'sl' : 'sr') : vf < 0 ? 'back' : v > 4.1 ? 'run' : 'walk'; const src = (pre === 'r_' ? 'r_' : 'p_') + (pre === 'r_' && k === 'sl' ? 'sr' : pre === 'r_' && k === 'sr' ? 'sl' : k); n = pre === 'r_' ? src : pre + k; rate = THREE.MathUtils.clamp(v / (CHANIM.clips[src].v * this.C.hh), 0.5, 1.9); }
    this.over = Math.max(0, this.over - dt);
    if (s.down) { if (!this.isDown) { this.isDown = true; this.layer('u', 'dying', 0.15, 1.6, true); this.layer('l', 'dying', 0.15, 1.6, true); } }
    else { if (this.isDown) { this.isDown = false; this.over = 0; this.cur.u = this.cur.l = null; for (const k of ['dying_u', 'dying_l']) this.act[k].fadeOut(0.3); } this.layer('l', n, 0.18, rate); if (this.over <= 0) this.layer('u', n, 0.18, rate); }
    // Der Mixer schreibt nur geänderte Werte: eigene Drehungen vom letzten Bild erst zurücknehmen, sonst summieren sie sich
    if (this.raw) for (const [o, q] of this.raw) o.quaternion.copy(q);
    this.mixer.update(dt);
    if (!this.raw) this.raw = ['Spine', 'Spine1', 'Spine2', 'Neck', 'RightArm', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'].map(n => [this.b[n], new THREE.Quaternion()]);
    for (const [o, q] of this.raw) q.copy(o.quaternion);
    const k = this.crouch += ((s.crouch && !s.down ? 1 : s.air && !s.down ? 0.45 : 0) - this.crouch) * Math.min(1, dt * 9); this.kick = Math.max(0, this.kick - dt * 8);
    this.group.rotation.y = this.yaw + Math.PI; this.body.position.y = 0; this.group.updateMatrixWorld(true);
    const ax = _a.set(1, 0, 0).applyQuaternion(this.group.quaternion).clone(), turn = (o, a) => { const q = _q.setFromAxisAngle(ax, a); const w = o.getWorldQuaternion(_q2).premultiply(q); o.quaternion.copy(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(w)); o.updateMatrixWorld(true); };
    if (k > 0.02) { const a = k * 0.95; for (const S of ['Left', 'Right']) { turn(this.b[S + 'UpLeg'], -a); turn(this.b[S + 'Leg'], 2 * a); turn(this.b[S + 'Foot'], -a); } this.body.position.y = -(1 - Math.cos(a)) * this.C.hh * 0.93 * (s.air ? 0 : 1); turn(this.b.Spine, 0.3 * k); }
    if (!s.down) { const p = THREE.MathUtils.clamp(this.pitch, -1, 1); if (isGun(s.weapon)) { turn(this.b.Spine1, -p * 0.4 - 0.3 * k); turn(this.b.Spine2, -p * 0.45 - this.kick * 0.05); if (this.kick > 0) turn(this.b.RightArm, -this.kick * 0.12); } else { turn(this.b.Spine2, -p * 0.2); turn(this.b.Neck, -p * 0.5); } }
    const on = !!s.light && !s.down; this.cone.visible = this.glow.visible = on; if (on) { this.cone.position.y = this.glow.position.y = 1.35 - 0.5 * k; this.cone.rotation.x = -this.pitch; }
    this.flashT = (this.flashT || 0) - dt; this.flash.visible = this.flashT > 0; if (this.flash.visible) { this.flash.position.set(-0.1, 1.45, s.weapon === 'rifle' ? 1.1 : 0.85); this.flash.scale.setScalar(rnd(0.5, 0.9)); }
    this.tag.position.y = s.down ? 0.9 : 2.15 - 0.5 * k;
  }
  remove() { this.group.removeFromParent(); this.mixer.stopAllAction(); }
}
