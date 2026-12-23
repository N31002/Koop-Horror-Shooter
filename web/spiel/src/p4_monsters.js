
// ================================================================ NAVIGATION (Raster + A*)
const NAV = {};
// Stockwerke: jede begehbare Fläche über dem Boden ist ein Rechteck (Decke, Steg oder Treppe). Übereinander liegende Flächen werden Ebenen im Raster.
const DECKS = [];
// y0 → y1 steigt entlang der Achse a ('x' oder 'z') von min nach max; solid = darunter ist nichts begehbar (als Zahl: nur bis zu dieser Höhe hinab)
function deck(x1, z1, x2, z2, y0, y1 = y0, a = 'x', solid = false) { const d = { x1: Math.min(x1, x2), z1: Math.min(z1, z2), x2: Math.max(x1, x2), z2: Math.max(z1, z2), y0, y1, a, solid }; DECKS.push(d); return d; }
const deckH = (d, x, z) => d.y0 === d.y1 ? d.y0 : d.y0 + (d.y1 - d.y0) * Math.min(1, Math.max(0, d.a === 'x' ? (x - d.x1) / (d.x2 - d.x1) : (z - d.z1) / (d.z2 - d.z1)));
const inDeck = (d, x, z) => x >= d.x1 && x < d.x2 && z >= d.z1 && z < d.z2;
// Boden unter jemandem, der in Höhe y steht
function floorNear(x, z, y) { let b = groundY(x, z); for (const d of DECKS) if (inDeck(d, x, z)) { const h = deckH(d, x, z); if (h <= y + 0.7 && h > b) b = h; } return b; }
const LADDERS = [];
function buildNav(name, x0, z0, x1, z1, cs) {
  const nx = Math.ceil((x1 - x0) / cs), nz = Math.ceil((z1 - z0) / cs), n2 = nx * nz, dk = DECKS.filter(d => d.x2 > x0 && d.x1 < x1 && d.z2 > z0 && d.z1 < z1);
  const box = new THREE.Box3(), I = new THREE.Matrix4(), r = 0.3, wood = name === 'forest';
  // welche Höhen gibt es je Feld?
  const lev = new Map(); let nl = 1;
  for (const d of dk) for (let j = Math.max(0, Math.floor((d.z1 - z0) / cs)); j < nz && z0 + j * cs < d.z2; j++) for (let i = Math.max(0, Math.floor((d.x1 - x0) / cs)); i < nx && x0 + i * cs < d.x2; i++) { const x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs; if (!inDeck(d, x, z)) continue; const k = j * nx + i, l = lev.get(k) || []; l.push([deckH(d, x, z), d.solid]); lev.set(k, l); }
  for (const [k, l] of lev) { l.sort((a, b) => a[0] - b[0]); const S = l.filter(q => q[1] !== false), o = l.filter(q => !S.some(s => s !== q && q[0] < s[0] && (s[1] === true || q[0] > s[1] - 0.3))).map(q => q[0]).filter((h, i, a) => !i || h - a[i - 1] > 0.4); const y = groundY(x0 + (k % nx + 0.5) * cs, z0 + (Math.floor(k / nx) + 0.5) * cs); o.solid = S.some(s => s[1] === true || s[1] < y + 0.3); lev.set(k, o); nl = Math.max(nl, o.length + 1); }
  const g = new Uint8Array(n2 * nl), h = name === 'yard' || name === 'forest' || nl > 1 ? new Float32Array(n2 * nl) : null;
  const near = circles.filter(c => c[0] > x0 - 2 && c[0] < x1 + 2 && c[1] > z0 - 2 && c[1] < z1 + 2 && !(wood && c[1] < -30 && fd(c[0], c[1]) > 0.9));
  const wl = walls.filter(b => !b.dyn && b.max.x > x0 && b.min.x < x1 && b.max.z > z0 && b.min.z < z1), WB = new Map();
  for (const b of wl) for (let j = Math.floor((b.min.z - r) / 4); j <= Math.floor((b.max.z + r) / 4); j++) for (let i = Math.floor((b.min.x - r) / 4); i <= Math.floor((b.max.x + r) / 4); i++) { const q = i + ',' + j; WB.has(q) ? WB.get(q).push(b) : WB.set(q, [b]); }
  const test = (x, z, y) => {
    box.min.set(x - r, y + 0.45, z - r); box.max.set(x + r, y + 1.7, z + r); if (collider.boundsTree.intersectsBox(box, I)) return 0;
    for (const c of near) if ((c[0] - x) ** 2 + (c[1] - z) ** 2 < (c[2] + r) ** 2) return 0;
    for (const b of WB.get(Math.floor(x / 4) + ',' + Math.floor(z / 4)) || []) if (x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r && b.max.y > y + 0.3 && b.min.y < y + 1.7) return 0;
    return 1;
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs, k = j * nx + i, y = groundY(x, z), L = lev.get(k); if (h) h[k] = y;
    if (!(L && L.solid) && !(wood && (z < -28 ? fd(x, z) > -0.4 : Math.abs(x) > 4))) g[k] = test(x, z, y);
    if (L) L.forEach((y, l) => { h[(l + 1) * n2 + k] = y; g[(l + 1) * n2 + k] = test(x, z, y); });
  }
  // Absprungkanten: der Streifen unten an der Mauer gilt als frei, damit Kreaturen hinterherspringen können (hoch geht nicht)
  if (name === 'yard') for (const e of yard.rails) if (e.drop) for (let u = -1.6; u <= 1.6; u += cs / 2) for (const o of [0.25, 0.75]) { const x = e.along ? e.x + u : e.x - e.up * o, z = e.along ? e.z - e.up * o : e.z + u, k = Math.floor((z - z0) / cs) * nx + Math.floor((x - x0) / cs); g[k] = 1; for (const q of [0.25, 0.75]) { const x2 = e.along ? x : e.x + e.up * q, z2 = e.along ? e.z + e.up * q : z; g[Math.floor((z2 - z0) / cs) * nx + Math.floor((x2 - x0) / cs)] = 1; } }
  const N = NAV[name] = { fest: name === 'bunker' || name === 'hotel', x0, z0, x1, z1, nx, nz, n2, nl, cs, g, h, links: null, f: new Float32Array(n2 * nl), gs: new Float32Array(n2 * nl), from: new Int32Array(n2 * nl), mark: new Uint32Array(n2 * nl), gen: 1 };
  for (const L of LADDERS) if (L.x > x0 && L.x < x1 && L.z > z0 && L.z < z1) {
    const a = nearestFree(N, navIdx(N, L.x + L.nx * 0.6, L.z + L.nz * 0.6, L.y0)), b = nearestFree(N, navIdx(N, L.x + L.tx, L.z + L.tz, L.y1)); if (a < 0 || b < 0) { console.warn('Leiter ohne Anschluss', L.x, L.z); continue; }
    N.links ||= new Map(); (N.links.get(b) || N.links.set(b, []).get(b)).push([a, L]);
  }
  // winzige eingeschlossene Flecken zwischen Möbeln zählen nicht, sonst finden Kreaturen keinen Weg zu jemandem, der daneben steht
  if (h) { const seen = new Uint8Array(g.length), keep = new Set(); if (N.links) for (const [b, l] of N.links) { keep.add(b); l.forEach(q => keep.add(q[0])); } for (let s = 0; s < g.length; s++) { if (!g[s] || seen[s]) continue; const l = [s]; let ok = false; seen[s] = 1; for (let q = 0; q < l.length; q++) { const k = l[q]; if (keep.has(k)) ok = true; for (const [a, b] of N4) { const n = navNb(N, k, a, b); if (n >= 0 && !seen[n]) { seen[n] = 1; l.push(n); } } } if (l.length < 40 && !ok) for (const k of l) g[k] = 0; } }
}
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Nachbarfeld (auch auf einer anderen Ebene, wenn die Höhe passt); rev = Bewegung geht vom Nachbarn hierher
function navNb(N, k, di, dj, rev) {
  const n2 = N.n2, nx = N.nx, c = k % n2, a = c % nx + di, b = ((c / nx) | 0) + dj; if (a < 0 || b < 0 || a >= nx || b >= N.nz) return -1; const m = b * nx + a, g = N.g, h = N.h;
  if (N.nl === 1) return !g[m] || h && (rev ? h[k] - h[m] : h[m] - h[k]) > 0.7 ? -1 : m;
  for (let l = 0; l < N.nl; l++) { const q = l * n2 + m; if (!g[q]) continue; const d = rev ? h[k] - h[q] : h[q] - h[k]; if (d <= 0.7 && (d >= -0.7 || l === 0 && k < n2)) return q; }
  return -1;
}
const navXZ = (N, k) => { const c = k % N.n2; return [N.x0 + (c % N.nx + 0.5) * N.cs, N.z0 + (((c / N.nx) | 0) + 0.5) * N.cs]; };
const navOf = (x) => x > 1700 ? NAV.city : x > 1300 ? NAV.metro : x > 900 ? NAV.office : x > 500 ? NAV.hotel : x > 200 ? NAV.bunker : null;
function navFor(p) { if (p.x > 1700) return NAV.city; if (p.x > 1300) return NAV.metro; if (p.x > 900) return NAV.office; if (p.x > 500) return NAV.hotel; if (p.x > 200) return NAV.bunker; return p.z < -24 ? NAV.forest : NAV.yard; }
function navIdx(N, x, z, y) {
  const i = Math.floor((x - N.x0) / N.cs), j = Math.floor((z - N.z0) / N.cs); if (i < 0 || j < 0 || i >= N.nx || j >= N.nz) return -1; const m = j * N.nx + i; if (N.nl === 1 || y === undefined) return m;
  let b = m, bd = 1e9; for (let l = 0; l < N.nl; l++) { const q = l * N.n2 + m; if (l && !N.h[q]) continue; const d = y - N.h[q], e = (d > -0.9 ? Math.abs(d) : 50 - d) + (N.g[q] ? 0 : 0.8); if (e < bd) { bd = e; b = q; } } return b;
}
function navFreeAt(N, x, z, y) { const k = navIdx(N, x, z, y); return k >= 0 && N.g[k] === 1; }
function nearestFree(N, k) {
  if (k >= 0 && N.g[k]) return k;
  if (k < 0) return -1;
  const o = k - k % N.n2, c = k % N.n2, i0 = c % N.nx, j0 = (c / N.nx) | 0, lay = N.nl > 1;
  for (let r = 1; r < 6; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= N.nx || j >= N.nz) continue;
    if (!lay) { if (N.g[j * N.nx + i]) return j * N.nx + i; continue; }
    for (let l = 0; l < N.nl; l++) { const q = l * N.n2 + j * N.nx + i; if (N.g[q] && Math.abs(N.h[q] - N.h[k]) < 1.2) return q; }
  }
  return -1;
}
function navLine(N, ax, az, bx, bz, ay, by) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (N.cs * 0.5)); let h0 = 0;
  if (N.nl > 1) {
    let k0 = navIdx(N, ax, az, ay); if (k0 < 0) return false; h0 = ay !== undefined && !N.g[k0] ? ay : N.h[k0]; if (by !== undefined && d < 0.6 && Math.abs(by - h0) > 1.2) return false;
    for (let s = 1; s <= n; s++) { const t = s / n, m = navIdx(N, ax + (bx - ax) * t, az + (bz - az) * t); if (m < 0) return false; let q = -1; for (let l = 0; l < N.nl; l++) { const w = l * N.n2 + m, e = N.h[w] - h0; if (N.g[w] && e <= 0.7 && (e >= -0.7 || !l && !N.fest)) q = w; } if (q < 0) { if (s === n && by !== undefined && Math.abs(by - h0) < 1.2) return true; return false; } h0 = N.h[q]; }
    return by === undefined || Math.abs(by - h0) < 1.5;
  }
  if (N.h) { const k = navIdx(N, ax, az); h0 = k < 0 ? 0 : N.h[k]; const e = navIdx(N, bx, bz); if (e >= 0 && N.h[e] - h0 > 0.7 && d < 3) return false; }
  for (let s = 1; s < n; s++) { const t = s / n, k = navIdx(N, ax + (bx - ax) * t, az + (bz - az) * t); if (k < 0 || !N.g[k]) return false; if (N.h) { if (N.h[k] - h0 > 0.7) return false; h0 = N.h[k]; } }
  return true;
}
// Binärer Heap über Indizes
const heap = { a: new Int32Array(1 << 16), n: 0 };
function hPush(N, k) { let i = heap.n++; heap.a[i] = k; while (i > 0) { const p = (i - 1) >> 1; if (N.f[heap.a[p]] <= N.f[k]) break; heap.a[i] = heap.a[p]; i = p; } heap.a[i] = k; }
function hPop(N) {
  const top = heap.a[0], last = heap.a[--heap.n]; let i = 0;
  for (;;) { let c = 2 * i + 1; if (c >= heap.n) break; if (c + 1 < heap.n && N.f[heap.a[c + 1]] < N.f[heap.a[c]]) c++; if (N.f[heap.a[c]] >= N.f[last]) break; heap.a[i] = heap.a[c]; i = c; }
  heap.a[i] = last; return top;
}
function findPath(N, ax, az, bx, bz, maxExp = 9000, ay, by) {
  const s = nearestFree(N, navIdx(N, ax, az, ay)), t = nearestFree(N, navIdx(N, bx, bz, by)), n2 = N.n2;
  if (s < 0 || t < 0) return null;
  if (s === t) return [new THREE.Vector3(bx, by || 0, bz)];
  const gen = ++N.gen, nx = N.nx, ti = t % n2 % nx, tj = (t % n2 / nx) | 0;
  const hf = k => { const c = k % n2, di = Math.abs(c % nx - ti), dj = Math.abs(((c / nx) | 0) - tj); return (di + dj) + (1.4142 - 2) * Math.min(di, dj); };
  heap.n = 0; N.mark[s] = gen; N.gs[s] = 0; N.f[s] = hf(s); N.from[s] = -1; hPush(N, s);
  const closed = gen + 0x40000000;
  let exp = 0, found = false;
  while (heap.n && exp++ < maxExp) {
    const k = hPop(N); if (k === t) { found = true; break; }
    if (N.mark[k] === closed) continue; N.mark[k] = closed;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const q = navNb(N, k, di, dj); if (q < 0 || N.mark[q] === closed) continue;
      if (di && dj && (navNb(N, k, di, 0) < 0 || navNb(N, k, 0, dj) < 0)) continue;
      const ng = N.gs[k] + (di && dj ? 1.4142 : 1);
      if (N.mark[q] === gen && ng >= N.gs[q]) continue;
      N.mark[q] = gen; N.gs[q] = ng; N.f[q] = ng + hf(q); N.from[q] = k; if (heap.n < heap.a.length - 8) hPush(N, q);
    }
  }
  if (!found) return null;
  const pts = []; for (let k = t; k !== -1; k = N.from[k]) pts.push(k);
  pts.reverse();
  const P = pts.map(k => { const [x, z] = navXZ(N, k); return new THREE.Vector3(x, N.nl > 1 ? N.h[k] : 0, z); }), lay = N.nl > 1;
  // glätten: Punkte überspringen, solange die Linie frei ist
  const out = []; let a = new THREE.Vector3(ax, ay || 0, az), i = 0;
  while (i < P.length - 1) {
    let j = P.length - 1;
    while (j > i + 1 && !(lay ? Math.abs(P[j].y - a.y) < 4 && navLine(N, a.x, a.z, P[j].x, P[j].z, a.y, P[j].y) : navLine(N, a.x, a.z, P[j].x, P[j].z))) j--;
    out.push(P[j]); a = P[j]; i = j;
  }
  if (!out.length) out.push(P[P.length - 1]);
  out[out.length - 1] = new THREE.Vector3(bx, by || 0, bz);
  return out;
}

// Abstand; wer ein Stockwerk höher oder tiefer ist, gilt als weit weg
const distY = (a, b) => { const dy = Math.max(0, Math.abs(a.y - b.y) - 1.6); return Math.hypot(a.x - b.x, a.z - b.z) + dy * 4; };
// ================================================================ KREATUREN
const monsters = [];
const MCFG = {
  hound: { h: 0.95, radius: 0.42, hitR: 0.75, hp: 4, walk: 0.9, run: 6.4, idle: 'Idle', walkA: 'Walk', runA: 'Run', atk: ['Attack_Shred'], death: 'Death', hit: 'Hit', alertA: 'Idle_Sniff',
    walkRate: 2, runRate: 2.1, range: 1.8, hitT: 0.38, endT: 0.9, dmg: 13, cool: 0.5, sight: 22, voices: ['dog_hybrid_1', 'monster_mx_1'], roar: 'dog_hybrid_1', why: 'Der Spürer hat dich zerfetzt.' },
  wrapper: { h: 1.95, radius: 0.4, hitR: 0.6, hp: 7, walk: 0.75, run: 5.1, idle: 'Idle_Watchful', walkA: 'Walk_Nervous', runA: 'Run_Frantic', atk: ['Attack_Lunge'], scream: 'Scream.lol',
    walkRate: 2, runRate: 1.6, range: 1.75, hitT: 0.35, endT: 0.85, dmg: 22, cool: 0.5, sight: 17, voices: ['monster_2', 'unknown_entity_mx_2'], roar: 'monster_roar_1', why: 'Der Lichtfresser hat dich erwischt.', hits: ['N_InjuryBodyHit1', 'N_InjuryBodyHit3'] },
  contort: { h: 1.5, radius: 0.4, hitR: 0.6, hp: 6, walk: 1.1, run: 5.7, idle: 'Idle', walkA: 'Walk', runA: 'Run', atk: ['Attack'], death: 'Death', hit: 'Hit',
    walkRate: 1.8, runRate: 2.1, range: 1.8, hitT: 0.33, endT: 0.85, dmg: 16, cool: 0.45, sight: 19, voices: ['monster_1', 'unknown_entity_1', 'zombie_roar_2'], roar: 'zombie_roar_1', why: 'Das Echo hat dich erwischt.' },
  brute: { h: 2.6, radius: 0.7, hitR: 1.0, hp: 26, walk: 1.3, run: 4.5, idle: 'Idle', walkA: 'Walk', runA: 'Run', atk: ['Attack_Slam', 'Attack_Swing'], death: 'Death',
    walkRate: 1.6, runRate: 1.23, range: 2.6, hitT: 0.65, endT: 1.4, dmg: 34, cool: 0.8, stunMul: 0.3, sight: 30, voices: ['monster_2', 'daemon_roar_1'], roar: 'daemon_roar_1', steps: 0.5, why: 'Der Wärter hat dich zerquetscht.', hits: ['Hit', 'N_InjuryBodyHit1', 'N_InjuryBodyHit3'] },
  weaver: { h: 2.2, radius: 0.45, hitR: 0.6, hp: 7, walk: 0.8, run: 4.6, idle: 'Idle_Listen', hang: 'Idle_Hang', walkA: 'Walk', runA: 'N_Sprint1', atk: ['Attack', 'N_AttackL1', 'N_AttackR1', 'N_BerserkAttack'], death: 'Death', hit: 'Hit',
    walkRate: 1.5, runRate: 0.95, range: 1.9, hitT: 0.5, endT: 1.05, dmg: 22, cool: 0.6, sight: 16, voices: ['unknown_entity_1', 'monster_1'], roar: 'monster_roar_2', why: 'Die Weberin hat dich eingesponnen.', hits: ['Hit', 'N_InjuryBodyHit1', 'N_InjuryBodyHit3', 'N_InjuryLArmHit3'], at: { '*': [0.5, 1.05], N_AttackL1: [1.1, 0.42, 1.1], N_AttackR1: [1.1, 0.35, 1.1], N_BerserkAttack: [1.3, 0.57, 1.4] } },
  dragger: { h: 2.2, radius: 0.5, hitR: 0.7, hp: 12, walk: 0.85, run: 3.4, idle: 'Idle_01', walkA: 'Walk', runA: 'N_Run1', atk: ['Attack', 'N_AttackL1', 'N_AttackR1', 'N_BerserkAttack'], death: 'Death', hit: 'Hit',
    walkRate: 1.35, runRate: 1, range: 2.0, hitT: 0.6, endT: 1.2, dmg: 28, cool: 0.8, sight: 18, voices: ['unknown_entity_distant_1', 'unknown_entity_mx_3'], roar: 'monster_roar_1', why: 'Der Fesselmann hat dich geholt.', hits: ['Hit', 'N_InjuryBodyHit1', 'N_InjuryBodyHit3', 'N_InjuryLArmHit3'], at: { '*': [0.6, 1.2], N_AttackL1: [1, 0.46, 1.25], N_AttackR1: [1, 0.4, 1.25], N_BerserkAttack: [1.2, 0.62, 1.55] } },
  doll: { h: 0.75, radius: 0.25, hitR: 0.35, hp: 3, idle: 'Idle', walkA: 'Walk', runA: 'Walk', atk: [], sight: 30, dmg: 15, why: 'Die Puppe war schneller.' },
};
const _v = new THREE.Vector3(), _eye = new THREE.Vector3();
let chaseCount = 0;
class Monster {
  constructor(kind, pos, opts = {}) {
    this.kind = kind; this.cfg = { ...MCFG[kind], ...(opts.cfg || {}) }; this.opts = opts;
    const g = gltfs[kind];
    this.model = SkeletonUtils.clone(g.scene);
    this.model.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } });
    if (!g.sc) { const box = new THREE.Box3().setFromObject(this.model); g.sc = 1 / (box.max.y - box.min.y); }
    this.model.scale.setScalar(this.cfg.h * g.sc);
    this.group = new THREE.Group(); this.group.add(this.model); scene.add(this.group);
    this.mixer = new THREE.AnimationMixer(this.model); this.actions = {};
    for (const c of g.animations) if (this.cfg.z) Object.defineProperty(this.actions, c.name, { enumerable: true, configurable: true, get: () => { const a = this.mixer.clipAction(c); Object.defineProperty(this.actions, c.name, { value: a, enumerable: true }); return a; } }); else this.actions[c.name] = this.mixer.clipAction(c);
    this.mixer.addEventListener('finished', e => this.onFinished(e.action.getClip().name));
    this.pos = this.group.position; this.pos.copy(pos); this.vel = new THREE.Vector3();
    this.home = pos.clone(); this.dir = opts.dir ?? rnd(0, 6.28); this.group.rotation.y = this.dir;
    this.hp = this.cfg.hp * (SPEC[kind] ? dif().hp : 1); this.t = 0; this.cool = 0; this.stun = 0; this.voiceT = rnd(3, 9);
    this.path = null; this.pi = 0; this.repath = 0; this.last = new THREE.Vector3(); this.lostT = 0; this.stuckT = 0;
    this.mode = opts.mode || 'lurk'; this.way = opts.way || null; this.wi = 0; this.waitT = 0;
    this.zone = zoneAt(pos); this.ghost = !!opts.ghost;
    this.setState(this.mode === 'hang' ? 'hang' : this.mode === 'patrol' ? 'patrol' : 'idle');
    // Im Mehrspieler erzeugt nur der Leiter echte Gegner, die anderen bekommen sie übertragen
    if (MP.on && !MP.host && !opts.net && !opts.ghost) { this.state = 'gone'; scene.remove(this.group); return; }
    monsters.push(this);
  }
  alive() { return this.state !== 'dead' && this.state !== 'gone' && !this.off; }
  play(name, fade = 0.2, scale = 1, once = false) {
    const a = name && this.actions[name]; if (!a) return;
    if (this.cur !== a || once) this.pc = (this.pc || 0) + 1; this.an = [name, scale, once];
    if (this.cur === a && !once) { a.timeScale = scale; return; }
    a.reset(); a.timeScale = scale; a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once;
    a.fadeIn(fade).play(); if (this.cur && this.cur !== a) this.cur.fadeOut(fade); this.cur = a;
  }
  setState(s) {
    this.state = s; this.t = 0;
    const c = this.cfg;
    if (s === 'idle') this.play(c.idle, 0.3, 0.8);
    if (s === 'hang') this.play(c.hang || c.idle, 0.2);
    if (s === 'patrol' || s === 'search' || s === 'return') this.play(c.walkA, 0.3, c.walkRate);
  }
  onFinished() {}
  face(target, dt, speed = 7) {
    const want = Math.atan2(target.x - this.pos.x, target.z - this.pos.z);
    let d = want - this.dir; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.dir += THREE.MathUtils.clamp(d, -speed * dt, speed * dt); this.group.rotation.y = this.dir;
    return Math.abs(d);
  }
  hitCenter(out) { return out.set(this.pos.x, this.pos.y + this.cfg.h * 0.55, this.pos.z); }
  sees() {
    if (this.blind) return false;
    const pp = player.pos, dx = pp.x - this.pos.x, dz = pp.z - this.pos.z, d = Math.hypot(dx, dz);
    const range = this.cfg.sight * (player.light ? 1.25 : 1) * (player.crouch ? 0.6 : 1);
    if (d > range) return false;
    const front = (Math.sin(this.dir) * dx + Math.cos(this.dir) * dz) / (d || 1);
    if (d > 4 && front < 0.2 && this.state !== 'chase') return false;
    _eye.set(this.pos.x, this.pos.y + this.cfg.h * 0.85, this.pos.z);
    return !blocked(_eye, camera.position);
  }
  hear(p, r) {
    if (!this.alive() || this.ghost || this.state === 'chase' || this.state === 'attack' || this.state === 'scream') return;
    const d = this.pos.distanceTo(p); if (d > r) return;
    if (this.state === 'hang') { if (r >= 4) this.alert(); return; }
    if (d < r * 0.45) this.alert();
    else { this.last.copy(p); this.goTo(p); this.setState('search'); this.play(this.cfg.walkA, 0.2, this.cfg.walkRate * 1.3); }
  }
  goTo(p) { const N = navFor(this.pos); this.path = N ? findPath(N, this.pos.x, this.pos.z, p.x, p.z, 9000, this.pos.y, p.y) : [p.clone()]; this.pi = 0; this.repath = 0.6; }
  alert() {
    if (!this.alive() || this.state === 'chase' || this.state === 'attack' || this.state === 'scream') return;
    const c = this.cfg;
    play3D(this.group, c.roar, 1.4, 6);
    if (this.opts.onAlert) this.opts.onAlert(this);
    if (this.opts.bigScare && !this.scared) {
      this.scared = true;
      scareTarget(this.kind, 1.25, () => { flickerT = 1.2; });
    }
    if (c.scream) { this.state = 'scream'; this.t = 0; this.play(c.scream, 0.08, 0.9, true); }
    else if (this.state === 'hang') { this.state = 'drop'; this.t = 0; this.play(c.runA, 0.1, c.runRate); play('stinger_ph_2', 0.9); player.shake = 0.6; flickerT = 0.6; }
    else this.startChase();
  }
  startChase() { this.state = 'chase'; this.t = 0; this.lostT = 0; this.repath = 0; this.play(this.cfg.runA, 0.15, this.cfg.runRate); }
  stagger(t) { if (!this.alive()) return; if (MP.on && !MP.host) { mpEv('g', this.nid, t); return; } this.stun = Math.max(this.stun, t * (this.cfg.stunMul ?? 1)); }
  // Rückstoß: Schwere Gegner bewegen sich kaum
  knock(dir, v) { const f = { brute: 0.2, dragger: 0.55, hound: 1.15 }[this.kind] ?? 0.9; (this.k ||= new THREE.Vector3()).x += dir.x * v * f; this.k.z += dir.z * v * f; const l = Math.hypot(this.k.x, this.k.z); if (l > 9) this.k.multiplyScalar(9 / l); }
  // Weggestoßen: taumelt zurück, ein laufender Angriff bricht ab
  shoved(dir) {
    if (MP.on && !MP.fromNet) { mpEv('v', this.nid || 0, Math.round(dir.x * 100), Math.round(dir.z * 100)); if (!MP.host) { play3D(this.group, 'blunt_hit_body', 1, 3); return; } }
    if (this.kind === 'doll') { this.damage(1); return; }
    this.knock(dir, 5.6); play3D(this.group, sv('h_fist'), 1, 3); if (this.state === 'hang') { this.alert(); return; }
    if (this.state !== 'chase') { this.state = 'chase'; this.t = 0; this.lostT = 0; } this.last.copy(player.pos); this.cool = Math.max(this.cool, 0.5); this.stagger(this.kind === 'brute' ? 0.9 : 0.95);
    const hA = this.cfg.hits ? pick(this.cfg.hits) : this.cfg.hit; if (hA) this.play(hA, 0.05, 1.1, true); else this.play(this.cfg.idle, 0.1, 1.6); this.wasStun = true;
  }
  damage(n, shot, dir, power = 2) {
    if (!this.alive() || this.ghost) return; if (netHit(this, n, shot, dir, power)) return;
    this.hp -= n; if (dir) { this.hitDir = dir.clone(); this.hitPow = power; if (this.hp > 0) this.knock(dir, power * 0.55); }
    if (!hitDir) play3D(this.group, sv(shot ? 'i_flesh' : pick(['h_slash', 'h_soft'])), 0.9, 4);      // eigene Treffer klingen schon in shoot/strike
    spawnBlood(this.hitCenter(new THREE.Vector3()));
    if (this.hp <= 0) return this.die();
    this.stun = Math.max(this.stun, 0.28 * (this.cfg.stunMul ?? 1));
    const hA = this.cfg.hits ? pick(this.cfg.hits) : this.cfg.hit; if (hA && this.state !== 'attack') { this.play(hA, 0.05, 1.3, true); this.wasStun = true; }
    if (this.state !== 'chase' && this.state !== 'attack') { if (this.state === 'hang') this.alert(); else { this.state = 'idle'; this.alert(); } }
  }
  die() {
    this.state = 'dead'; this.t = 0;
    if (!this.cfg.z) play3D(this.group, 'monster_1', 1.1, 4, 0.8); play3D(this.group, 'bones_breaking_1', 0.7, 3);
    (this.dead = new Ragdoll(this, this.hitDir, Math.min(9, (this.hitPow || 1) * ({ brute: 0.5, dragger: 0.8 }[this.kind] ?? 1.2))));
    if (this.opts.onDeath) this.opts.onDeath(this);
  }
  remove() { this.state = 'gone'; scene.remove(this.group); }
  move(speed, dt) {
    this.vel.y -= 25 * dt;
    this.pos.x += Math.sin(this.dir) * speed * dt; this.pos.z += Math.cos(this.dir) * speed * dt;
    this.pos.y += this.vel.y * dt;
    if (this.ghost) { this.pos.y = floorNear(this.pos.x, this.pos.z, this.pos.y); this.vel.y = 0; return; }
    const k = this.k;
    if (k && k.lengthSq() > 0.02) { const n = Math.ceil(k.length() * dt / 0.12); for (let i = 0; i < n; i++) { this.pos.x += k.x * dt / n; this.pos.z += k.z * dt / n; collide(this.pos, this.vel, Math.min(this.cfg.radius, 0.5), Math.min(this.cfg.h, 1.6), dt / n, false); } k.multiplyScalar(Math.exp(-dt * 5)); }
    collide(this.pos, this.vel, Math.min(this.cfg.radius, 0.5), Math.min(this.cfg.h, 1.6), dt, false);
    // nicht in den Spieler laufen
    const dx = this.pos.x - player.pos.x, dz = this.pos.z - player.pos.z, d = Math.hypot(dx, dz), min = this.cfg.radius + RADIUS + 0.1;
    if (d < min && d > 1e-3) { this.pos.x += dx / d * (min - d); this.pos.z += dz / d * (min - d); }
  }
  // einem Pfad folgen; true wenn angekommen
  follow(target, speed, dt, repathEvery = 0.5) {
    this.repath -= dt;
    const N = navFor(this.pos);
    const direct = N ? (this.pos.distanceTo(target) < 3 || navLine(N, this.pos.x, this.pos.z, target.x, target.z, this.pos.y, target.y)) : true;
    let wp;
    if (direct) { wp = target; this.path = null; }
    else {
      if (!this.path || this.repath <= 0) { this.path = findPath(N, this.pos.x, this.pos.z, target.x, target.z, 9000, this.pos.y, target.y); this.pi = 0; this.repath = repathEvery + rnd(0, 0.2); }
      if (this.path && this.path.length) {
        wp = this.path[Math.min(this.pi, this.path.length - 1)];
        if (Math.hypot(wp.x - this.pos.x, wp.z - this.pos.z) < 0.7 && this.pi < this.path.length - 1) { this.pi++; wp = this.path[this.pi]; }
      } else wp = target;
    }
    const turn = this.face(wp, dt, speed > 3 ? 9 : 4);
    const before = _v.copy(this.pos);
    this.move(turn > 1.2 ? speed * 0.3 : speed, dt);
    const moved = Math.hypot(this.pos.x - before.x, this.pos.z - before.z);
    if (speed > 0.5 && moved < speed * dt * 0.25) { this.stuckT += dt; if (this.stuckT > 0.6) { this.stuckT = 0; this.repath = 0; this.dir += (zufall() < 0.5 ? -1 : 1) * 1.3; } } else this.stuckT = 0;
    return Math.hypot(target.x - this.pos.x, target.z - this.pos.z) < 0.9;
  }
  update(dt) {
    const c = this.cfg, pp = player.pos;
    const dist = distY(pp, this.pos);
    if (this.state === 'gone' || this.state === 'dead') return;                    // Tote übernimmt die Ragdoll
    if (dist < 70 || this.state === 'chase') this.mixer.update(dt);
    this.t += dt; this.cool -= dt; this.stun = Math.max(0, this.stun - dt);
    this.voiceT -= dt;
    if (this.voiceT < 0 && dist < 40) { this.voiceT = rnd(4, 10); if (this.state !== 'idle' && this.state !== 'hang' && c.voices) play3D(this.group, pick(c.voices), 0.9, 4, rnd(0.85, 1.1)); }
    // Türen aufstoßen
    doorPush(this, dt);
    this.senseT = (this.senseT || 0) - dt;
    if (this.senseT <= 0) { this.senseT = 0.2; this.seen = this.sees(); if (this.seen) { this.last.copy(pp); this.lostT = 0; } }
    switch (this.state) {
      case 'hang': this.vel.set(0, 0, 0); if (!this.blind && dist < 1.4 || (this.seen && dist < 4)) this.alert(); return;
      case 'drop': this.move(0, dt); if (this.t > 0.6) this.startChase(); return;
      case 'idle':
        this.move(0, dt);
        if (this.seen && dist < (this.opts.wakeR || c.sight)) this.alert();
        if (this.mode === 'patrol' && this.t > (this.waitT || 2)) this.setState('patrol');
        return;
      case 'patrol': {
        if (!this.way) { this.setState('idle'); return; }
        const w = this.way[this.wi];
        if (this.follow(w, c.walk, dt, 2)) { this.wi = (this.wi + 1) % this.way.length; this.path = null; if (zufall() < 0.5) { this.waitT = rnd(1.5, 4); this.setState('idle'); } }
        if (this.seen) this.alert();
        return;
      }
      case 'search':
        if (this.follow(this.last, c.walk * 1.4, dt, 1)) { this.state = 'look'; this.t = 0; this.play(c.alertA || c.idle, 0.3); }
        if (this.seen) this.alert();
        return;
      case 'look':
        this.move(0, dt); this.dir += Math.sin(this.t * 2) * dt; this.group.rotation.y = this.dir;
        if (this.seen) this.alert();
        if (this.t > 3.5) { if (this.mode === 'patrol') this.setState('patrol'); else { this.setState('return'); } }
        return;
      case 'return':
        if (this.follow(this.home, c.walk, dt, 2)) this.setState('idle');
        if (this.seen) this.alert();
        return;
      case 'scream':
        this.move(0, dt); this.face(pp, dt, 8);
        if (this.t > 1.1) this.startChase();
        return;
      case 'chase': {
        if (this.stun > 0) { this.move(0, dt); return; }
        if (this.wasStun) { this.wasStun = false; this.play(c.runA, 0.15, c.runRate); }
        const target = this.seen ? pp : this.last;
        this.follow(target, c.run, dt, 0.45);
        if (c.steps) { this.stepT = (this.stepT || 0) - dt; if (this.stepT < 0) { this.stepT = c.steps; play3D(this.group, 'blunt_hit_body', 0.6, 5, 0.6); if (dist < 12) player.shake = Math.max(player.shake, 0.14); } }
        if (!this.blind && dist < c.range && this.cool <= 0 && Math.abs(pp.y - this.pos.y) < 1.6) { this.state = 'attack'; this.t = 0; this.hitDone = false; const n = pick(c.atk), A = c.at && c.at[n]; if (c.at) [c.hitT, c.endT] = A ? [A[1], A[2]] : c.at['*']; this.play(n, 0.06, A ? A[0] : 1.15, true); }
        if (!this.seen) { this.lostT += dt; if (this.lostT > 7) { this.state = 'search'; this.play(c.walkA, 0.3, c.walkRate * 1.3); this.path = null; } }
        return;
      }
      case 'attack':
        this.face(pp, dt, 5); this.move(0, dt);
        if (!this.hitDone && this.t > c.hitT) { this.hitDone = true; if (dist < c.range + 0.7) hurtPlayer(c.dmg, c.why, this.kind, this); else play3D(this.group, 'swing_miss_heavy', 0.7, 3); }
        if (this.t > c.endT) { this.startChase(); this.cool = c.cool; }
        return;
    }
  }
}
// Puppe: bewegt sich nur, wenn man nicht hinsieht
class Doll extends Monster {
  constructor(pos, opts = {}) { super('doll', pos, { ...opts, mode: 'lurk' }); this.state = 'watch'; this.stepT = 3; this.play('Idle', 0.1, 0); }
  isSeen() {
    const c = this.hitCenter(new THREE.Vector3()); const to = tv.subVectors(c, camera.position); const d = to.length(); to.divideScalar(d);
    if (to.dot(camDir) < 0.55) return false;
    return !blocked(camera.position.clone(), c);
  }
  alert() {}
  hear() {}
  update(dt) {
    if (this.state === 'dead' || this.state === 'gone') { if (this.state === 'dead') this.remove(); return; }
    const dist = distY(player.pos, this.pos);
    if (dist > 26 || (this.opts.wake && !this.opts.wake())) return;
    this.stepT -= dt;
    if (this.blind) return; if (MP.on ? this.seenAny : this.isSeen()) { this.stepT = Math.max(this.stepT, 0.35); return; }
    if (this.stepT > 0) return;
    this.stepT = rnd(0.7, 1.4);
    if (dist < 1.5) {
      this.stepT = 7;
      scareTarget('doll', 0.9, () => {
        hurtPlayer(this.cfg.dmg, this.cfg.why, null);
        const b = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
        const N = navFor(player.pos); const tx = player.pos.x + b.x * 10, tz = player.pos.z + b.z * 10;
        if (!N || navFreeAt(N, tx, tz, player.pos.y)) this.pos.set(tx, floorNear(tx, tz, player.pos.y), tz); else this.pos.copy(this.home);
      });
      return;
    }
    const N = navFor(this.pos);
    const p = N ? findPath(N, this.pos.x, this.pos.z, player.pos.x, player.pos.z, 3000, this.pos.y, player.pos.y) : null;
    const wp = p && p.length ? p[0] : player.pos;
    const d = Math.hypot(wp.x - this.pos.x, wp.z - this.pos.z), step = Math.min(1.6, d, dist - 1.1);
    if (step <= 0.05) return;
    this.dir = Math.atan2(wp.x - this.pos.x, wp.z - this.pos.z); this.group.rotation.y = Math.atan2(player.pos.x - this.pos.x, player.pos.z - this.pos.z);
    this.pos.x += Math.sin(this.dir) * step; this.pos.z += Math.cos(this.dir) * step; this.pos.y = floorNear(this.pos.x, this.pos.z, this.pos.y);
    play3D(this.group, 'swing_miss_light', 0.3, 2, 0.6);
  }
  damage(n, shot, dir, power) { if (!this.alive() || netHit(this, n, shot, dir, power)) return; this.hp -= n; if (!hitDir) play3D(this.group, sv('h_soft'), 0.9, 3); if (this.hp <= 0) { this.state = 'dead'; message('Die Puppe zerspringt.'); } }
}

function noise(p, r) {
  if (MP.on && !MP.host) { if (r >= 20 && !MP.remote) mpEv('n', Math.round(p.x), Math.round(p.z), r); return; }
  const z = MP.on ? zoneAt(p) : zone; for (const c of monsters) if (c.zone === z && c.hear && !c.ghost) { if (MP.on) { const t = mpTarget(c); if (t) withTarget(t, () => c.hear(p, r)); } else c.hear(p, r); }
}
// Treffer melden; true = der Leiter rechnet ihn aus
function netHit(m, n, shot, dir, power = 2) {
  if (!MP.on || MP.fromNet) return false; if (hurtSrc) return !MP.host; mpEv('h', m.nid || 0, Math.round(n * 100), shot ? 1 : 0, dir ? Math.round(dir.x * 100) : 0, dir ? Math.round(dir.y * 100) : 0, dir ? Math.round(dir.z * 100) : 0, Math.round(power * 10));
  if (MP.host) return false; if (!hitDir) play3D(m.group, sv('i_flesh'), 0.9, 4); spawnBlood(m.hitCenter(new THREE.Vector3())); return true;
}
// Schreckmoment bei dem Spieler, den das Monster gerade meint
function scareTarget(kind, dur, after) { if (!MP.tgt) return startScare(kind, dur, after); mpEv('S', MP.tgt.id, KINDS.indexOf(kind), dur); after && after(); }

// ================================================================ JUMPSCARES
const scareRed = new THREE.PointLight(0xff2a14, 9, 7, 1.3); scareScene.add(scareRed);
const scareWhite = new THREE.PointLight(0xfff0e0, 5, 6, 1.5); scareScene.add(scareWhite);
scareScene.add(new THREE.AmbientLight(0x301010, 1.2));
const SCARE = {
  wrapper: { anim: 'Scream.lol', rate: 1.1, height: 1.95, dist: 0.75, at: 0.25 },
  hound: { anim: 'Attack_Shred', rate: 1.2, height: 0.95, dist: 0.7, at: 0.1 },
  contort: { anim: 'Attack', rate: 1.0, height: 1.5, dist: 0.65, at: 0.1 },
  brute: { anim: 'Attack_Slam', rate: 0.9, height: 2.6, dist: 1.1, at: 0.2 },
  weaver: { anim: 'Attack', rate: 1.0, height: 2.2, dist: 0.75, at: 0.15 },
  doll: { anim: 'Walk', rate: 1.6, height: 0.75, dist: 0.42, at: 0.1 },
  dragger: { anim: 'Attack', rate: 1.0, height: 2.2, dist: 0.8, at: 0.2 },
};
let scare = null;
function startScare(kind, dur, after, fatal) {
  if (scare) return;
  const cfg = SCARE[kind], g = gltfs[kind]; if (!cfg || !g) { after && after(); return; }
  const model = SkeletonUtils.clone(g.scene);
  model.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  const b0 = new THREE.Box3().setFromObject(model);
  model.scale.setScalar(cfg.height / (b0.max.y - b0.min.y));
  const mixer = new THREE.AnimationMixer(model);
  const clip = g.animations.find(c => c.name === cfg.anim);
  if (clip) { const a = mixer.clipAction(clip); a.timeScale = cfg.rate; a.play(); mixer.update(cfg.at); }
  scareScene.add(model); model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  let head = null; model.traverse(o => { if (!head && o.isBone && /^head$/i.test(o.name)) head = o; });
  const tgt = head ? head.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, box.min.y + (box.max.y - box.min.y) * 0.85, box.max.z);
  scare = { t: 0, dur, model, mixer, after, head, tgt, cfg };
  scareCam.position.set(tgt.x, tgt.y + 0.04, tgt.z + cfg.dist); scareCam.lookAt(tgt);
  const s = play(pick(['sfx_shocker_scream_mx_1', 'stinger_ph_1', 'stinger_ph_2']), 1.0);
  if (s) setTimeout(() => { try { s.stop(); } catch (e) {} }, dur * 1000 + 600);
  play(pick(['monster_roar_1', 'zombie_roar_1', 'monster_mx_1']), 1.0, rnd(0.9, 1.1));
  play('blunt_hit_body', 1.2, 0.6);
  document.body.classList.add('scaring');
  const f = $('flash'); f.style.transition = 'none'; f.style.background = '#fff'; f.style.opacity = 0.9;
  requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; });
}
function updateScare(dt) {
  const s = scare; s.t += dt; s.mixer.update(dt);
  const k = Math.min(1, s.t / s.dur);
  const lunge = Math.min(1, s.t * 6);
  const shake = 0.035 * (1 - k * 0.5);
  if (s.head) { s.model.updateMatrixWorld(true); s.tgt.lerp(s.head.getWorldPosition(tv2), Math.min(1, dt * 12)); }
  const d = s.cfg.dist * (1 - 0.3 * lunge);
  scareCam.position.set(s.tgt.x + rnd(-shake, shake), s.tgt.y + 0.04 + rnd(-shake, shake), s.tgt.z + d);
  scareCam.lookAt(s.tgt.x + rnd(-0.02, 0.02), s.tgt.y + rnd(-0.02, 0.02), s.tgt.z);
  scareCam.fov = 58 - lunge * 14 + rnd(-2, 2); scareCam.updateProjectionMatrix();
  scareRed.position.set(s.tgt.x + rnd(-0.3, 0.3), s.tgt.y - 0.5, s.tgt.z + 0.4); scareRed.intensity = zufall() < 0.25 ? 1 : 10;
  scareWhite.position.set(s.tgt.x + 0.2, s.tgt.y + 0.4, s.tgt.z + 0.6); scareWhite.intensity = zufall() < 0.15 ? 14 : 3;
  const st = $('static'); st.style.opacity = 0.18 + zufall() * 0.25; st.style.backgroundPosition = (zufall() * 256 | 0) + 'px ' + (zufall() * 256 | 0) + 'px';
  canvas.style.transform = 'scale(' + (1.04 + zufall() * 0.04) + ') translate(' + rnd(-6, 6) + 'px,' + rnd(-6, 6) + 'px)';
  post.uniforms.uWarp.value = 0.6;
  if (s.t >= s.dur) {
    scareScene.remove(s.model); scare = null;
    document.body.classList.remove('scaring'); canvas.style.transform = ''; $('static').style.opacity = 0; post.uniforms.uWarp.value = 0;
    player.shake = 0.9;
    s.after && s.after();
  }
}
{
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = zufall() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); $('static').style.backgroundImage = 'url(' + c.toDataURL() + ')';
}
function staticBurst(t = 0.25, o = 0.5) {
  const st = $('static'); st.style.transition = 'none'; st.style.opacity = o;
  setTimeout(() => { st.style.transition = 'opacity .4s'; st.style.opacity = 0; }, t * 1000);
  post.uniforms.uWarp.value = 0.5; setTimeout(() => post.uniforms.uWarp.value = 0, t * 1000 + 100);
}
function redFlash(a = 0.5) {
  const f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; f.style.background = '#300';
  requestAnimationFrame(() => { f.style.transition = 'opacity .7s'; f.style.opacity = 0; });
}

// ---------------------------------------------------------------- Phantome (Schrecken ohne echte Gegner)
const ghosts = [];
function spawnGhost(kind, pos, how, opts = {}) {
  const m = new Monster(kind, pos, { mode: 'lurk', ghost: true });
  m.how = how; m.gt = 0; m.opts2 = opts; m.dir = opts.dir ?? Math.atan2(player.pos.x - pos.x, player.pos.z - pos.z); m.group.rotation.y = m.dir;
  m.state = 'ghost'; m.lookT = 0;
  if (how === 'cross') m.play(m.cfg.runA, 0.05, m.cfg.runRate);
  else m.play(m.cfg.idle, 0.05, 0.6);
  m.model.traverse(o => { if (o.isMesh) o.castShadow = false; });
  ghosts.push(m); return m;
}
function ghostGone(m, loud) {
  if (m.state === 'gone') return;
  if (loud) { staticBurst(0.18, 0.55); play(pick(['sfx_stinger_mx_1', 'sfx_stinger_mx_3', 'stinger_ph_1']), 0.9); flickerT = 0.4; player.shake = Math.max(player.shake, 0.35); }
  m.remove();
}
function updateGhosts(dt) {
  for (let i = ghosts.length - 1; i >= 0; i--) {
    const m = ghosts[i];
    if (m.state === 'gone') { ghosts.splice(i, 1); const k = monsters.indexOf(m); if (k >= 0) monsters.splice(k, 1); continue; }
    m.mixer.update(dt); m.gt += dt;
    const to = tv.set(m.pos.x - camera.position.x, m.pos.y + m.cfg.h * 0.6 - camera.position.y, m.pos.z - camera.position.z);
    const d = to.length(); to.divideScalar(d);
    const looked = to.dot(camDir) > 0.9 && !blocked(camera.position.clone(), m.hitCenter(new THREE.Vector3()));
    if (m.how === 'cross') {
      m.pos.x += Math.sin(m.dir) * m.cfg.run * dt; m.pos.z += Math.cos(m.dir) * m.cfg.run * dt; m.pos.y = floorNear(m.pos.x, m.pos.z, m.pos.y);
      if (m.gt > (m.opts2.dur || 2.2)) ghostGone(m, false);
    } else if (m.how === 'stand') {
      m.dir = Math.atan2(player.pos.x - m.pos.x, player.pos.z - m.pos.z); m.group.rotation.y = m.dir;
      if (looked) m.lookT += dt;
      if (m.lookT > (m.opts2.look || 0.7) || d < (m.opts2.near || 8)) ghostGone(m, true);
      if (m.gt > 25) ghostGone(m, false);
    } else if (m.how === 'behind') {
      m.dir = Math.atan2(player.pos.x - m.pos.x, player.pos.z - m.pos.z); m.group.rotation.y = m.dir;
      if (looked) { ghostGone(m, true); redFlash(0.4); }
      else if (m.gt > 3.2) ghostGone(m, false);
    }
  }
}
// Regie: in unregelmäßigen Abständen etwas Unheimliches
const director = { t: 35, lastFlash: -999, lastKind: '' };
function behindPos(dist, side = 0) {
  const b = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));          // hinter dem Spieler
  const r = new THREE.Vector3(b.z, 0, -b.x);
  return new THREE.Vector3(player.pos.x + b.x * dist + r.x * side, player.pos.y + 1.2, player.pos.z + b.z * dist + r.z * side);
}
function phantom(kind) {
  const N = navFor(player.pos);
  const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)), rt2 = new THREE.Vector3(-fwd.z, 0, fwd.x);
  const ok = (p) => N ? navFreeAt(N, p.x, p.z, player.pos.y) : true;
  switch (kind) {
    case 'lightsout': {
      let any = false;
      for (const L of lamps) if (L.inten > 0 && L.on > 0 && L.p.distanceTo(player.pos) < 16) { L.dead = rnd(5, 10); any = true; }
      if (!any) return false;
      const near = lamps.filter(L => L.dead > 0).sort((a, b) => a.p.distanceTo(player.pos) - b.p.distanceTo(player.pos))[0];
      playAt(near.p, 'impact_glass', 1, 4); flickerT = 1.6; play('sfx_something_is_off_mx_1', 0.6);
      return true;
    }
    case 'bang': {
      const p = behindPos(rnd(3, 6), rnd(-3, 3));
      const snd = zone === 'forest' ? pick(['crack_1_wood', 'crack_1_wood', 'sfx_poltergeist_mx_2']) : pick(['blunt_hit_metal', 'heavy_door_open-close_1', 'sfx_poltergeist_mx_2', 'sfx_impact_mx_5']);
      playAt(p, snd, 1.4, 4, rnd(0.8, 1.0)); player.shake = Math.max(player.shake, 0.3);
      return true;
    }
    case 'behind': {
      const p = behindPos(1.7); p.y = floorNear(p.x, p.z, player.pos.y);
      if (!ok(p)) return false;
      spawnGhost(pick(['wrapper', 'contort', 'weaver']), p, 'behind');
      playAt(behindPos(0.8), pick(['unknown_entity_mx_2', 'unknown_entity_1']), 0.7, 1.5);
      return true;
    }
    case 'runner': {
      for (let k = 0; k < 6; k++) {
        const dist = rnd(11, 18), side = rnd(-1, 1) < 0 ? -1 : 1;
        const mid = new THREE.Vector3(player.pos.x + fwd.x * dist, 0, player.pos.z + fwd.z * dist);
        const a = mid.clone().addScaledVector(rt2, -side * 6), b = mid.clone().addScaledVector(rt2, side * 6);
        if (!N || !navLine(N, a.x, a.z, b.x, b.z) || !ok(a)) continue;
        if (blocked(camera.position.clone(), new THREE.Vector3(mid.x, floorNear(mid.x, mid.z, player.pos.y) + 1, mid.z))) continue;
        a.y = floorNear(a.x, a.z, player.pos.y);
        const kind2 = zone === 'forest' ? pick(['hound', 'contort']) : pick(['contort', 'wrapper', 'hound']);
        const g = spawnGhost(kind2, a, 'cross', { dir: Math.atan2(b.x - a.x, b.z - a.z), dur: 12 / MCFG[kind2].run });
        play3D(g.group, MCFG[kind2].roar, 0.8, 6); play(pick(['sfx_stinger_mx_2', 'sfx_chills_mx_1']), 0.5);
        return true;
      }
      return false;
    }
    case 'watcher': {
      for (let k = 0; k < 8; k++) {
        const ang = rnd(-0.6, 0.6), dist = rnd(15, 24);
        const dir = fwd.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
        const p = new THREE.Vector3(player.pos.x + dir.x * dist, 0, player.pos.z + dir.z * dist);
        if (!ok(p)) continue; p.y = floorNear(p.x, p.z, player.pos.y);
        if (blocked(camera.position.clone(), new THREE.Vector3(p.x, p.y + 1.2, p.z))) continue;
        spawnGhost(zone === 'forest' ? pick(['dragger', 'wrapper']) : pick(['wrapper', 'weaver', 'dragger']), p, 'stand', { look: 0.9, near: 9 });
        play('sfx_someone_is_watching_you_mx_1', 0.55);
        return true;
      }
      return false;
    }
    case 'whisper': {
      loopVol('ambience_whispers_mx_1_loop', 0.55); setTimeout(() => loopVol('ambience_whispers_mx_1_loop', 0), 5000);
      playAt(behindPos(1.2, rnd(-1, 1)), 'unknown_entity_mx_3', 0.5, 1.2, 0.8);
      return true;
    }
    case 'flash': {
      if (performance.now() / 1000 - director.lastFlash < 150) return false;
      director.lastFlash = performance.now() / 1000;
      startScare(pick(['wrapper', 'contort', 'weaver', 'dragger']), 0.4);
      return true;
    }
    case 'door': {
      if (zone !== 'hotel') return false;
      const back = doors.filter(d => d.open > 0.6 && !d.locked && Math.abs(d.y - player.pos.y) < 1.5 && Math.hypot(d.x - player.pos.x, d.z - player.pos.z) < 9 && Math.hypot(d.x - player.pos.x, d.z - player.pos.z) > 2.2
        && ((d.x - player.pos.x) * fwd.x + (d.z - player.pos.z) * fwd.z) < 0);
      if (!back.length) return false;
      const d = pick(back); d.target = 0; d.fast = 1; d.slamT = 0;
      playAt(new THREE.Vector3(d.x, d.y + 1.2, d.z), 'heavy_door_open-close_1', 1.5, 5, 0.9); player.shake = Math.max(player.shake, 0.4);
      return true;
    }
  }
  return false;
}
function updateDirector(dt) {
  if (state !== 'play' || scare || !flags.started) return;
  if (chaseCount > 0) { director.t = Math.max(director.t, 14); return; }
  director.t -= dt * (zone === 'hotel' ? 1.5 : zone === 'bunker' || zone === 'office' || zone === 'metro' ? 1.3 : 1);
  if (director.t > 0) return;
  const table = zone === 'hotel' ? ['door', 'door', 'lightsout', 'bang', 'behind', 'watcher', 'whisper', 'runner', 'flash']
    : zone === 'bunker' || zone === 'office' || zone === 'metro' ? ['lightsout', 'bang', 'behind', 'watcher', 'whisper', 'runner', 'flash']
    : zone === 'forest' ? ['bang', 'watcher', 'watcher', 'runner', 'whisper', 'behind', 'flash']
    : ['lightsout', 'bang', 'watcher', 'runner', 'behind', 'whisper', 'flash'];
  for (let k = 0; k < 5; k++) {
    const kind = pick(table); if (kind === director.lastKind) continue;
    if (phantom(kind)) { director.lastKind = kind; break; }
  }
  director.t = rnd(22, 50);
}
