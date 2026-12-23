// ================================================================ HÄNDE UND WAFFENBEWEGUNG
// Vier Bewegungssätze (k = Sturmgewehr, v = Maschinenpistole, p = schwere Pistole, g = Dienstpistole) auf EINEM Armskelett.
// Alles hängt an der Waffe: Waffe → Hand → Unterarm. So bleiben die Hände auch beim Überblenden am Griff.
// Ursprung der Waffe ist der Abzug, x = Lauf, y = oben, z = rechts, Meter.
let FPSD = null;
const _b64 = (s, T) => { const b = Uint8Array.from(atob(s), c => c.charCodeAt(0)); return new T(b.buffer); };
const f32 = (s, T, k, from = 0) => Float32Array.from(_b64(s, T), v => v / k);
// set = Bewegungssatz, tr = Abzug im Modell (cm), own = Modell aus dem Paket, sy = Höhe der Visierlinie über dem Abzug (m),
// lg = Versatz der linken Hand am Vorderschaft (m), mag/slide/pump/cyl = bewegliche Teile (Rahmen x0,y0,x1,y1 in cm), cut = Trennlinie des Schlittens
const HOLD = {
  pistol: { set: 'g', own: 'g', tr: [5, 2] }, p50: { set: 'p', own: 'p', tr: [5.5, 2] },
  beretta: { set: 'p', tr: [6.4, 2.2], sy: 0.063, cut: 4.7, mag: [-5, -7, 4, -4.4], box: [0.6, -1.2, 2.4, 8.5, 1.3, -0.3] },
  mk1: { set: 'p', tr: [6, 1.4], sy: 0.077, cut: 3.6, mag: [-7, -9, 1, -6.8], box: [-1.6, -3, 2.4, 8, 1.3, -0.42] },
  usp: { set: 'g', tr: [6, 1.8], sy: 0.062, cut: 4.65, cutx: 15.6, mag: [-5, -6, 2.5, -4.2], box: [0.4, -1, 2.4, 7.5, 1.3, -0.2] },
  tec9: { set: 'p', tr: [6.5, 3.2], sy: 0.066, mag: [9, -14, 14, 0.8] },
  r8: { set: 'p', tr: [6, -0.4], sy: 0.077, cyl: [3.6, 2, 9, 6.6], load: 1 },
  rifle: { set: 'k', own: 'k', tr: [7, 6] }, victor: { set: 'v', own: 'v', tr: [7, 5] },
  m4: { set: 'k', tr: [6.5, 4.6], sy: 0.126, lg: [0, 0.006, 0], mag: [9, -7.5, 18, 8] },
  galil: { set: 'k', tr: [6.8, 5.2], sy: 0.115, lg: [0.02, -0.014, 0], mag: [12.5, -9.5, 25, 11.5] },
  sg553: { set: 'k', tr: [6.5, 4.2], sy: 0.12, lg: [0.02, -0.01, 0], mag: [11, -16, 21, 4] },
  famas: { set: 'k', tr: [7, 4.6], sy: 0.152, ez: 0.16, lg: [-0.04, -0.02, 0], magb: [-15.5, -1.5, 3.4, 11, 2, 0.15] },
  aug: { set: 'v', tr: [4.4, 5.6], sy: 0.13, lg: [0.058, 0.03, 0.004], mag: [-22, -24, -5, 4] },
  m249: { set: 'k', tr: [6.5, 4], sy: 0.13, ez: 0.2, lg: [0.03, -0.03, 0], mh: [0, -0.02, -0.075], mag: [10.5, -8.5, 19.6, 10.8] },
  awp: { set: 'k', tr: [6.2, 2.2], sy: 0.12, lg: [0.04, -0.012, 0], mag: [12, -3.5, 21, 6], bolt: 1 },
  mag7: { set: 'k', tr: [7.8, 2.6], sy: 0.106, ez: 0.3, lg: [-0.02, -0.02, 0], pump: [18.4, 1, 33, 9.5], magb: [-0.6, -1.6, 3, 9, 1.8, -0.1] },
  sawed: { set: 'k', tr: [8.3, -0.6], sy: 0.084, lg: [0.13, -0.02, 0], pump: [34.8, -1, 54, 5.2], shell: [20, -0.5] },
  xm: { set: 'k', tr: [6.4, 4.8], sy: 0.087, lg: [0.03, -0.016, 0], shell: [14, 5.4] },
};
// Zuschnitt der gelieferten Bewegungen in Sekunden
const CUTS = { g: { reload: ['reload', 0.55, 2.8], reloade: ['reload', 0.55, 4.55] } };
const GH = { root: null, mixer: null, acts: {}, data: {}, cur: null, base: '', one: null, w: null, aimT: 0, off: new THREE.Vector3(), node: {}, guns: {}, runT: 0, up: 1 };
const packMats = {};
function packMat(s) {
  return packMats[s] ||= (() => { const m = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.15, color: new THREE.Color(1.9, 1.9, 1.9) }), i = new Image(); const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.NearestFilter; i.onload = () => { t.needsUpdate = true; }; i.src = 'data:image/jpeg;base64,' + FPSD.guns[s].tex; m.map = t; return m; })();
}
const packGeos = {};
function packGeo(s, part) {
  return packGeos[s + part] ||= (() => { const P = FPSD.guns[s].parts[part]; if (!P) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f32(P.p, Int16Array, 20000), 3)); g.setAttribute('normal', new THREE.BufferAttribute(f32(P.no, Int8Array, 127), 3)); g.setAttribute('uv', new THREE.BufferAttribute(f32(P.uv, Uint16Array, 65535), 2)); return g; })();
}
// Ganzes Modell (Boden, Mitspieler): Griff im Ursprung wie bei allen anderen Waffen
function packGun(w) { const H = HOLD[w], g = new THREE.Group(); for (const p in FPSD.guns[H.own].parts) { const m = new THREE.Mesh(packGeo(H.own, p), packMat(H.own)); m.castShadow = m.receiveShadow = true; m.position.set(H.tr[0] / 100, H.tr[1] / 100, 0); g.add(m); } return g; }
// Modell in bewegliche Teile zerlegen: zusammenhängende Stücke in einem Rahmen, Schlitten an einer Höhe abgeschnitten
function splitGun(src, H) {
  src.updateMatrixWorld(true); const out = { body: new THREE.Group() }, meshes = []; src.traverse(o => { if (o.isMesh) meshes.push(o); });
  const part = n => out[n] ||= new THREE.Group(), v = new THREE.Vector3(), tr = [H.tr[0] / 100, H.tr[1] / 100];
  for (const o of meshes) {
    const G = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); G.applyMatrix4(o.matrixWorld); const P = G.attributes.position, U = G.attributes.uv, N = G.attributes.normal, n = P.count, id = new Map(), par = [];
    const fd = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, V = new Int32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 1e4) + ',' + Math.round(P.getY(i) * 1e4) + ',' + Math.round(P.getZ(i) * 1e4); let q = id.get(k); if (q === undefined) { q = par.length; par.push(q); id.set(k, q); } V[i] = q; }
    for (let i = 0; i < n; i += 3) { par[fd(V[i])] = fd(V[i + 1]); par[fd(V[i + 1])] = fd(V[i + 2]); }
    const bb = new Map(); for (let i = 0; i < n; i++) { const r = fd(V[i]); let b = bb.get(r); if (!b) bb.set(r, b = [1e9, 1e9, -1e9, -1e9]); const x = P.getX(i) * 100, y = P.getY(i) * 100; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
    const buf = {}, put = (nm, t) => { const b = buf[nm] ||= { p: [], n: [], u: [] }; for (const q of t) { b.p.push(q[0] - tr[0], q[1] - tr[1], q[2]); b.n.push(q[3], q[4], q[5]); b.u.push(q[6], q[7]); } };
    const vert = i => [P.getX(i), P.getY(i), P.getZ(i), N ? N.getX(i) : 0, N ? N.getY(i) : 1, N ? N.getZ(i) : 0, U ? U.getX(i) : 0, U ? U.getY(i) : 0], mix = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k);
    for (let i = 0; i < n; i += 3) {
      const b = bb.get(fd(V[i])), T = [vert(i), vert(i + 1), vert(i + 2)]; let nm = null; for (const k of ['mag', 'pump', 'cyl']) { const R = H[k]; if (R && b[0] > R[0] && b[1] > R[1] && b[2] < R[2] && b[3] < R[3]) nm = k; }
      if (!nm && H.cut && b[0] < (H.cutx || 1e9)) {
        const c = H.cut / 100, s = T.map(q => q[1] - c), up = [], dn = []; for (let k = 0; k < 3; k++) { const j = (k + 1) % 3; (s[k] >= 0 ? up : dn).push(T[k]); if (s[k] >= 0 !== s[j] >= 0) { const m = mix(T[k], T[j], s[k] / (s[k] - s[j])); up.push(m); dn.push(m); } }
        for (const [q, k] of [[up, 'slide'], [dn, 'body']]) for (let j = 2; j < q.length; j++) put(k, [q[0], q[j - 1], q[j]]); continue;
      }
      put(nm || 'body', T);
    }
    for (const k in buf) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(buf[k].p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(buf[k].n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(buf[k].u, 2)); part(k).add(new THREE.Mesh(g, o.material)); }
  }
  const B = H.box || H.magb; if (B) { const m = new THREE.Mesh(new THREE.BoxGeometry(B[2] / 100, B[3] / 100, B[4] / 100), new THREE.MeshStandardMaterial({ color: 0x34343a, roughness: 0.7, metalness: 0.3 })); m.position.set(B[0] / 100 - tr[0], B[1] / 100 - tr[1], 0); m.rotation.z = B[5]; part('mag').add(m); }
  return out;
}
// Ärmel nach hinten verlängern: offene Kante suchen und entlang des Unterarms weiterziehen
function longSleeves(mesh, len) {
  const g = mesh.geometry, P = g.attributes.position, ix = g.index.array, key = i => P.getX(i).toFixed(3) + ',' + P.getY(i).toFixed(3) + ',' + P.getZ(i).toFixed(3), E = new Map(), sk = mesh.skeleton;
  for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const a = ix[i + k], b = ix[i + (k + 1) % 3], ka = key(a), kb = key(b); if (ka === kb) continue; const r = kb + '|' + ka; if (E.has(r)) E.delete(r); else E.set(ka + '|' + kb, [a, b]); }
  const bp = n => new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[sk.bones.findIndex(b => b.name === n)].clone().invert()), S = ['l', 'r'].map(s => { const a = bp('H_lowerarm_' + s), h = bp('H_hand_' + s); return { a, ax: h.sub(a).normalize(), b: sk.bones.findIndex(b => b.name === 'H_lowerarm_' + s) }; }), v = new THREE.Vector3(), src = [], shift = [], nix = Array.from(ix); let n = P.count;
  for (const [a, b] of E.values()) {
    v.fromBufferAttribute(P, a); const s = S[0].a.distanceTo(v) < S[1].a.distanceTo(v) ? S[0] : S[1]; if (v.sub(s.a).dot(s.ax) > 0.06 || v.fromBufferAttribute(P, b).sub(s.a).dot(s.ax) > 0.06) continue;
    src.push(a, b, a, b); shift.push(null, null, s, s); nix.push(n + 1, n, n + 2, n + 1, n + 2, n + 3); n += 4;
  }
  for (const k in g.attributes) { const A = g.attributes[k], w = A.itemSize, o = new A.array.constructor(n * w); o.set(A.array); src.forEach((q, i) => { for (let c = 0; c < w; c++) o[(P.count + i) * w + c] = A.array[q * w + c]; }); if (k === 'position') shift.forEach((d, i) => { if (d) { const j = (P.count + i) * 3; o[j] -= d.ax.x * len; o[j + 1] -= d.ax.y * len; o[j + 2] -= d.ax.z * len; } }); if (k === 'skinIndex' || k === 'skinWeight') shift.forEach((d, i) => { if (d) for (let c = 0; c < 4; c++) o[(P.count + i) * 4 + c] = c ? 0 : k === 'skinIndex' ? d.b : (A.normalized && o instanceof Uint8Array ? 255 : 1); }); g.setAttribute(k, new THREE.BufferAttribute(o, w, A.normalized)); }
  g.setIndex(n > 65535 ? new THREE.BufferAttribute(Uint32Array.from(nix), 1) : new THREE.BufferAttribute(Uint16Array.from(nix), 1)); mesh.userData.seam = src.length / 4;
}
const PARTS = ['mag', 'mag2', 'slide'];
function setupHands() {
  if (!FPSD || GH.root) return; const A = FPSD.arms, root = GH.root = new THREE.Group(); arms.bobber.add(root); const gun = GH.node.gun = new THREE.Bone(); gun.name = 'H_gun'; root.add(gun);
  const B = {}; gun.add(GH.node.left = new THREE.Group()); A.bones.forEach(n => { B[n] = new THREE.Bone(); B[n].name = 'H_' + n; }); A.bones.forEach((n, i) => (n === 'hand_l' ? GH.node.left : A.par[i] === 'gun' ? gun : B[A.par[i]]).add(B[n])); GH.bone = B; for (const p of PARTS) { const g = GH.node[p] = new THREE.Group(); gun.add(g); }
  const g = new THREE.BufferGeometry(), at = (n, a, k, nz) => g.setAttribute(n, new THREE.BufferAttribute(a, k, nz)); at('position', f32(A.p, Int16Array, 20000), 3); at('normal', f32(A.no, Int8Array, 127), 3); at('uv', f32(A.uv, Uint16Array, 65535), 2); at('skinIndex', _b64(A.si, Uint8Array), 4); at('skinWeight', f32(A.sw, Uint8Array, 255), 4); g.setIndex(new THREE.BufferAttribute(_b64(A.ix, Uint16Array), 1));
  const i = new Image(), t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; i.onload = () => { t.needsUpdate = true; }; i.src = 'data:image/jpeg;base64,' + A.tex;
  const mesh = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); mesh.frustumCulled = false; mesh.normalizeSkinWeights(); root.add(mesh);
  mesh.bind(new THREE.Skeleton(A.bones.map(n => B[n]), A.rest.map(m => new THREE.Matrix4().fromArray(m).invert())), new THREE.Matrix4()); makeJacket(mesh, { a: 'H_lowerarm_', h: 'H_hand_', L: 'l', R: 'r', end: 0.198, thick: 0.016, flare: 0.007 }); longSleeves(mesh, 0.45); GH.mesh = mesh;
  // Bewegungen auspacken
  const mixer = GH.mixer = new THREE.AnimationMixer(root);
  for (const s in FPSD.sets) { const D = GH.data[s] = {}; for (const c in FPSD.sets[s].clips) { const C = FPSD.sets[s].clips[c], T = {}; for (const k in C.t) T[k] = f32(C.t[k], Int16Array, k.endsWith('.p') ? 20000 : 32000); D[c] = { fps: C.fps, n: C.n, len: (C.n - 1) / C.fps, T }; } }
  for (const s in GH.data) for (const c in GH.data[s]) {
    const C = GH.data[s][c], tr = []; C.t0 = 0; for (const k in C.T) { const [n, x] = k.split('.'); if (PARTS.includes(n)) continue; const w = x === 'q' ? 4 : 3, a = C.T[k], cnt = a.length / w, tm = cnt === 1 ? [0] : Array.from({ length: cnt }, (_, i) => i / C.fps); tr.push(x === 'q' ? new THREE.QuaternionKeyframeTrack('H_' + n + '.quaternion', tm, a) : new THREE.VectorKeyframeTrack('H_' + n + '.position', tm, a)); }
    if (/fire/.test(c)) { const p = C.T['gun.p'], x = C.T['slide.x']; for (let i = 1; i < C.n; i++) if (x.length > 1 && Math.abs(x[i]) > 0.004 || p.length > 3 && Math.hypot(p[i * 3] - p[0], p[i * 3 + 1] - p[1], p[i * 3 + 2] - p[2]) > 0.002) { C.t0 = Math.max(0, i - 1) / C.fps; break; } }
    const loop = ['idle', 'walk', 'aim', 'run'].includes(c), mk = q => { const a = mixer.clipAction(new THREE.AnimationClip(s + '.' + c + q, C.len, tr)); if (!loop) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } return a; }; GH.acts[s + '.' + c] = loop ? [mk('')] : [mk(''), mk('b')];
  }
  for (const w in HOLD) if (GUNT[w]) makeHeld(w);
}
function makeHeld(w) {
  const H = HOLD[w], G = GH.guns[w] = { parts: {} }, add = (o, p) => { o.traverse(m => { if (m.isMesh) { m.frustumCulled = false; m.castShadow = false; } }); (p === 'body' ? GH.node.gun : GH.node[p]).add(o); o.visible = false; G.parts[p] = o; return o; };
  let P; if (H.own) { P = {}; for (const p in FPSD.guns[H.own].parts) { const k = p === 'trig' ? 'body' : p; (P[k] ||= new THREE.Group()).add(new THREE.Mesh(packGeo(H.own, p), packMat(H.own))); } } else P = splitGun(buildGun(w), H);
  const bb = P.mag && new THREE.Box3().setFromObject(P.mag), c = bb ? bb.getCenter(new THREE.Vector3()) : new THREE.Vector3(), d = { k: [0.137, -0.053], v: [0.071, -0.105], p: [-0.05, -0.033], g: [-0.05, -0.02] }[H.set]; G.mo = H.own || !P.mag || H.box ? new THREE.Vector3() : new THREE.Vector3(c.x - d[0], c.y - d[1], 0);
  if (H.shell) { const q = shellMesh(); q.position.set(0.137, -0.03, 0); (P.mag = new THREE.Group()).add(q); G.mo.set(H.shell[0] / 100 - H.tr[0] / 100 - 0.137, H.shell[1] / 100 - H.tr[1] / 100 + 0.03 - 0.02, 0); q.position.add(G.mo); }
  if (H.load) { P.mag = new THREE.Group(); const cy = new THREE.Group(); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.03, 6), new THREE.MeshStandardMaterial({ color: 0xc89a48, roughness: 0.4, metalness: 0.6 })); m.rotation.z = Math.PI / 2; m.position.set(0, Math.sin(i * Math.PI / 4) * 0.013, Math.cos(i * Math.PI / 4) * 0.013); cy.add(m); } cy.position.set(-0.045, -0.05, 0); P.mag.add(cy); }
  // Hauptteil in Modellmaßen (Griff im Ursprung), damit Mündungsfeuer und Hülsen passen
  const main = new THREE.Group(); main.position.set(-H.tr[0] / 100, -H.tr[1] / 100, 0); const inner = new THREE.Group(); inner.position.copy(main.position).negate(); inner.add(P.body); main.add(inner); add(main, 'body');
  if (P.pump) { inner.add(P.pump); G.pump = P.pump; } if (P.cyl) { const h = new THREE.Group(), q = new THREE.Box3().setFromObject(P.cyl), m = q.getCenter(new THREE.Vector3()); h.position.set(0, m.y - 0.02, -0.004); P.cyl.position.set(0, -h.position.y, 0.004); h.add(P.cyl); inner.add(h); G.cyl = h; }
  if (P.mag) { add(P.mag, 'mag'); if (GH.data[H.set].reload.T['mag2.p']) add(P.mag.clone(true), 'mag2'); } if (P.slide) add(P.slide, 'slide');
  if (arms[w]) arms[w].removeFromParent(); arms[w] = main; arms.models[w] = { scene: main };
}
function shellMesh() { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.05, 8), new THREE.MeshStandardMaterial({ color: 0x9c2016, roughness: 0.6 })), b = new THREE.Mesh(new THREE.CylinderGeometry(0.0098, 0.0098, 0.014, 8), new THREE.MeshStandardMaterial({ color: 0xc89a48, roughness: 0.4, metalness: 0.6 })); a.rotation.z = b.rotation.z = Math.PI / 2; b.position.x = -0.027; g.add(a, b); return g; }
// ---------------------------------------------------------------- Abspielen
function ghPlay(name, fade, from = 0, ts = 1, to = 0) {
  const L = GH.acts[name]; if (!L) return null; const a = L.length > 1 && GH.cur === L[0] ? L[1] : L[0]; a.reset(); a.time = from; a.timeScale = ts; a.setEffectiveWeight(1); a.paused = false;
  if (GH.cur && GH.cur !== a) { if (fade > 0) { GH.cur.fadeOut(fade); a.fadeIn(fade); } else GH.cur.stop(); } a.play(); GH.cur = a; GH.clip = name; a.userTo = to || a.getClip().duration; return a;
}
const ghSet = () => HOLD[GH.w]?.set;
function ghShow(w) {
  for (const k in GH.guns) for (const p in GH.guns[k].parts) GH.guns[k].parts[p].visible = k === w; const on = !!GH.guns[w]; if (GH.root) GH.root.visible = on; if (arms.holder) arms.holder.visible = !on;
  GH.w = on ? w : null; GH.one = null; GH.base = ''; GH.aimT = 0; GH.off.set(0, 0, 0); if (!on) { fpCam.fov = 74; fpCam.updateProjectionMatrix(); return; }
  const s = ghSet(), C = GH.data[s].equip; GH.mixer.stopAllAction(); GH.cur = null; GH.up = 0; if (C) { ghPlay(s + '.equip', 0, C.len > 1.2 ? 0.25 : 0, Math.max(1, (C.len - 0.1) / 0.75)); GH.one = 'equip'; } else { GH.base = 'idle'; ghPlay(s + '.idle', 0); }
  GH.mixer.update(0); // Haltung sofort setzen, sonst steht die Waffe ein Bild lang im Auge
}
function ghFire(w) {
  const s = ghSet(); if (!s || w !== GH.w) return; const A = AMMO[w], W = WEAPONS[w], last = player[A.m] <= 0 && GH.data[s].firel && HOLD[w].own, n = player.aim && !W.zoom ? 'afire' : last ? 'firel' : 'fire', C = GH.data[s][n];
  ghPlay(s + '.' + n, 0.03, C.t0, W.auto ? 1.25 : 1); GH.one = 'fire'; GH.cycle = HOLD[w].bolt ? W.cool * 0.22 : 0;
}
// Nachladen: leer = mit Durchladen. Gibt die Dauer zurück
function ghReload(w, T, empty) {
  const s = ghSet(); if (!s) return; if (WEAPONS[w].shell) { const a = ghPlay(s + '.reload', 0.18, 0.95, 0); GH.one = 'shell'; GH.shell = 0; return; }
  const n = empty ? 'reloade' : 'reload', Q = CUTS[s]?.[n], c = Q ? Q[0] : n, t0 = Q ? Q[1] : 0, t1 = Q ? Q[2] : GH.data[s][c].len; ghPlay(s + '.' + c, 0.12, t0, (t1 - t0) / T, t1); GH.one = 'reload'; GH.T0 = t0; GH.T1 = t1; GH.emp = empty;
}
function ghInspect() { const s = ghSet(); if (!s || GH.one || player.aim || player.reloading > 0) return; const n = GH.data[s].inspect ? 'inspect' : 'charge', C = GH.data[s][n]; ghPlay(s + '.' + n, 0.2, 0, Math.max(1, C.len / 4.5)); GH.one = 'inspect'; }
const _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _o = new THREE.Vector3(), _lh = new THREE.Vector3();
function sampleT(a, w, t, fps, out) { const n = a.length / w; if (n === 1) { for (let i = 0; i < w; i++) out[i] = a[i]; return out; } const f = Math.min(n - 1.001, Math.max(0, t * fps)), i = f | 0, k = f - i; for (let j = 0; j < w; j++) out[j] = a[i * w + j] + (a[(i + 1) * w + j] - a[i * w + j]) * k; return out; }
const _t4 = [0, 0, 0, 1];
// Sichtfeld der Waffenkamera: aus der Hüfte und beim Zielen. Größer = Waffe kleiner im Bild
const HFOV = { k: [52, 44], p: [54, 38], v: [60, 54], g: [56, 44] };
const HWUCHT = { famas: 9, m249: 9, mag7: 9, aug: 6, sg553: 4, galil: 4 };   // sperrige Waffen noch etwas kleiner
// Drehung, mit der die Verlängerung des Laufs in der Ruhehaltung genau durch die Bildmitte geht
function ghZero(w) {
  const G = GH.guns[w]; if (G.zero) return G.zero; const H = HOLD[w], T = GH.data[H.set].idle.T, tip = GUNT[w].tip, P = T['gun.p'], Q = T['gun.q'], n = P.length / 3, p = new THREE.Vector3(), q0 = new THREE.Quaternion(Q[0], Q[1], Q[2], Q[3]).normalize(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) p.x += P[i * 3] / n, p.y += P[i * 3 + 1] / n, p.z += P[i * 3 + 2] / n;
  const d = new THREE.Vector3(1, 0, 0).applyQuaternion(q0), m = new THREE.Vector3(tip[0] - H.tr[0] / 100, tip[1] - H.tr[1] / 100, 0).applyQuaternion(q0), a = new THREE.Vector3();
  for (let i = 0; i < 4; i++) { a.copy(m).applyQuaternion(q).add(p); q.setFromUnitVectors(d, a.negate().add(_o.set(0, 0, -14)).normalize()); }
  return G.zero = { p, q };
}
function ghUpdate(dt, moving, sprint, speed) {
  const w = GH.w, s = ghSet(); if (!s || !GH.root) return; const H = HOLD[w], G = GH.guns[w], W = WEAPONS[w], D = GH.data[s], A = AMMO[w];
  if (GH.cur && GH.one && GH.one !== 'shell' && (GH.cur.time >= GH.cur.userTo - 0.01 || !GH.cur.isRunning())) { GH.one = null; GH.base = ''; }
  if (GH.one === 'fire' && GH.cycle && GH.cur.time - D.fire.t0 > GH.cycle) { GH.cycle = 0; ghPlay(s + '.charge', 0.1, 0.1, (D.charge.len - 0.1) / (W.cool * 0.74)); GH.one = 'charge'; }
  if (GH.one === 'shell' && player.reloading <= 0) { GH.one = null; GH.base = ''; }
  if (GH.one === 'equip' && player.aim || GH.one === 'inspect' && (player.aim || sprint)) { GH.one = null; GH.base = ''; }
  if (GH.one === 'fire' && (moving && sprint) && player.cool <= 0) { GH.one = null; GH.base = ''; }
  if (!GH.one) { const b = player.aim && !W.zoom ? 'aim' : !moving ? 'idle' : sprint ? 'run' : 'walk', n = D[b] ? b : D.walk ? 'walk' : 'idle'; if (GH.base !== b) { GH.base = b; ghPlay(s + '.' + n, b === 'aim' ? 0.16 : 0.2); } if (b === 'walk') GH.cur.timeScale = THREE.MathUtils.clamp(speed / 2.9, 0.5, 1.3) * (!D.walk ? 1.6 : D.walk.len > 2 ? 1 : 0.95); else if (b === 'run') GH.cur.timeScale = n === 'run' ? 1 : 1.6; }
  let ph = 0; if (GH.one === 'shell') { GH.shell += dt; ph = THREE.MathUtils.clamp(1 - player.reloading / W.shell, 0, 1); GH.cur.time = ph < 0.6 ? 0.95 + 0.44 * (ph / 0.6) : 1.39 - 0.44 * ((ph - 0.6) / 0.4); GH.cur.timeScale = 0; }
  GH.mixer.update(dt); GH.up = Math.min(1, GH.up + dt * 4.5); GH.aimT += ((player.aim && !W.zoom && GH.one !== 'reload' ? 1 : 0) - GH.aimT) * Math.min(1, dt * 14); GH.runT += (((sprint && moving && !GH.one) ? 1 : 0) - GH.runT) * Math.min(1, dt * 9);
  // bewegliche Teile hängen immer genau an der laufenden Bewegung
  const C = D[GH.clip.split('.')[1]], t = GH.cur.time, rl = GH.one === 'reload', mg = GH.node.mag, m2 = GH.node.mag2;
  for (const [n, o] of [['mag', mg], ['mag2', m2]]) {
    const on = rl || GH.one === 'shell'; if (!on || !C.T[n + '.p']) { o.position.set(0, 0, 0); o.quaternion.identity(); o.visible = n === 'mag'; continue; }
    sampleT(C.T[n + '.p'], 3, t, C.fps, _t4); o.position.set(_t4[0], _t4[1], _t4[2]); sampleT(C.T[n + '.q'], 4, t, C.fps, _t4); o.quaternion.set(_t4[0], _t4[1], _t4[2], _t4[3]).normalize(); sampleT(C.T[n + '.v'], 1, t, C.fps, _t4); o.visible = _t4[0] > 0.5 && o.position.y > -0.9; if (G.mo.lengthSq()) o.position.add(_o.copy(G.mo).sub(_lh.copy(G.mo).applyQuaternion(o.quaternion)));
  }
  if (GH.one === 'shell') mg.visible = ph < 0.6 && GH.shell > 0.22; else if (H.shell) mg.visible = false; if (H.load) { mg.visible = false; m2.visible = m2.visible && rl; if (rl && t > GH.T1 * 0.62) m2.visible = false; }
  let sx = sampleT(C.T['slide.x'], 1, t, C.fps, _t4)[0]; if (!H.own && s === 'p') sx *= 0.5; const back = s === 'p' ? (H.own ? -0.074 : -0.037) : -0.026; if (s !== 'k' && s !== 'v' && !rl && GH.one !== 'fire' && player[A.m] <= 0) sx = back; if (s === 'p' && rl && !GH.emp) sx = 0; if (!H.own && (s === 'k' || s === 'v')) sx = 0; GH.node.slide.position.set(sx, 0, 0);
  const pm = player.pumpT > 0 && G.pump ? Math.sin(Math.PI * THREE.MathUtils.clamp((0.8 - player.pumpT) / 0.6, 0, 1)) : 0; if (G.pump) G.pump.position.x = -0.075 * pm;
  if (G.cyl) { const k = rl ? THREE.MathUtils.smoothstep(t, GH.T1 * 0.12, GH.T1 * 0.24) * (1 - THREE.MathUtils.smoothstep(t, GH.T1 * 0.78, GH.T1 * 0.88)) : 0; G.cyl.rotation.x = -1.5 * k; }
  // linke Hand: am eigenen Vorderschaft oder am eigenen Magazin der Waffe
  const hl = GH.bone.hand_l, R = D.idle.T['hand_l.p'], far = Math.hypot(hl.position.x - R[0], hl.position.y - R[1], hl.position.z - R[2]), kg = GH.one === 'reload' || GH.one === 'shell' || GH.one === 'charge' || GH.one === 'inspect' ? 1 - THREE.MathUtils.smoothstep(far, 0.03, 0.12) : 1, seat = GH.one === 'shell' || rl && (s !== 'k' || !GH.emp || t < 2.1);
  _o.set(0, 0, 0); if (H.lg) _o.set(H.lg[0], H.lg[1], H.lg[2]).multiplyScalar(kg); if (seat) { _o.addScaledVector(G.mo, 1 - kg); if (H.mh) _o.addScaledVector(_lh.set(H.mh[0], H.mh[1], H.mh[2]), 1 - kg); } _o.x -= 0.075 * pm; if (pm > 0) GH.off.copy(_o); else GH.off.lerp(_o, 1 - Math.exp(-dt * 22)); GH.node.left.position.copy(GH.off);
  // Visier genau in die Bildmitte, Heben beim Ziehen, Senken beim Rennen
  const ah = { k: 0.106, p: 0.069, v: 0.069, g: 0.052 }[s], k = GH.aimT, dy = H.sy ? ah - H.sy : 0, u = 1 - GH.up, run = D.run ? 0 : GH.runT; GH.root.position.set(-0.01 * run, dy * k - (D.equip ? 0.05 : 0.22) * u * u + run * (s === 'k' ? 0.012 : 0.005), -(H.ez || 0) * k); GH.root.rotation.set(-u * u * (D.equip ? 0.1 : 0.7) - run * (s === 'k' ? 0.1 : 0.07), run * (s === 'k' ? 0.3 : 0.12), run * (s === 'k' ? 0.14 : 0.05));
  { // aus der Hüfte: Lauf zeigt auf das Fadenkreuz, gedreht wird um den Griff
    const Z = ghZero(w), q = _q0.identity().slerp(Z.q, 1 - k), E = GH.root.quaternion; _o.copy(Z.p).applyQuaternion(q); _lh.copy(Z.p).sub(_o).applyQuaternion(E); GH.root.position.add(_lh); E.multiply(q); }
  const V = HFOV[s], h = V[0] + (HWUCHT[w] || 0), f = h + (V[1] - h) * k; if (Math.abs(fpCam.fov - f) > 0.01) { fpCam.fov = f; fpCam.updateProjectionMatrix(); }
}
