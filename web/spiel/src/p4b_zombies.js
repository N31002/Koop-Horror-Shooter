
// ================================================================ ZOMBIES UND HORDEN
// Treffer: 2 Schüsse in den Körper oder 1 in den Kopf (hp 2, Körper = 1 Schaden, Kopf = alles)
const ZKINDS = ['z_man', 'z_woman', 'z_cop', 'z_nurse', 'z_mech', 'z_haz'];
{ const base = { z: true, radius: 0.32, hitR: 0.5, hp: 2, walk: 0.55, run: 4.7, idle: 'Idle', walkA: 'Walk2', runA: 'Run', atk: ['Attack2'], hit: 'Hit', walkRate: 1.1, runRate: 1.75, range: 1.45, hitT: 0.36, endT: 0.85, dmg: 4, cool: 0.35, sight: 17,
    why: 'Die Infizierten haben dich überrannt.' };
  for (const [k, h] of [['z_man', 1.76], ['z_woman', 1.68], ['z_cop', 1.84], ['z_nurse', 1.69], ['z_mech', 1.8], ['z_haz', 1.85]]) { MCFG[k] = { ...base, h }; SCARE[k] = { anim: 'Attack2', rate: 1, height: h, dist: 0.7, at: 0.2 }; } }
const mkMon = (kind, pos, opts) => MCFG[kind].z ? new Zombie(kind, pos, opts) : new Monster(kind, pos, opts);
// Bewegungen gelten für alle Figuren gemeinsam (gleiches Skelett)
// Ausschnitte aus den langen Aufnahmen: [Quelle, von, bis] in Sekunden
const ZCUT = { Attack: ['Attack', 0.35, 1.75], Attack3: ['Attack3', 0.5, 2.3], Punch2: ['Punch2', 0.6, 2.2], Kick: ['Kick', 0.3, 1.7], Kick2: ['Kick2', 0.55, 2], Headbutt: ['Headbutt', 0.2, 1.8], NeckBite: ['NeckBite', 0.5, 3.2], Scream: ['Scream', 0.3, 2.3],
  BiteUp: ['Bite', 4.7, 6.5], Stagger: ['Stumble', 0.2, 1.9], Stumble: ['Stumble', 1.9, 3.87], StandUp2: ['StandUp2', 0, 4], StandUp3: ['StandUp3', 0, 3.4], Turn: ['Turn', 0.7, 2.2], Trans2: ['Trans2', 0, 5], Death: ['Death', 0.15, 2.5], Dying: ['Dying', 0.2, 3.1] };
// Angriffe: [Tempo, Treffer nach s, Ende nach s, Schaden]
const ZATK = { Attack: [1.6, 0.45, 0.87, 4], Attack2: [1.2, 0.36, 0.85, 4], Attack3: [2, 0.48, 0.9, 5], Punch2: [1.5, 0.45, 1.05, 4], Kick: [1.3, 0.44, 1.05, 4], Kick2: [1.4, 0.46, 1.03, 5], Headbutt: [1.5, 0.47, 1.05, 4], NeckBite: [2, 0.55, 1.33, 6], Bite2: [1.9, 0.42, 1.05, 4] };
// Natürliches Tempo der Gangarten in m/s: danach richtet sich die Abspielgeschwindigkeit, damit die Füße nicht rutschen
const ZGAIT = { Run: 2.65, Run2: 2.65, RunCrawl: 1.97, Walk: 0.29, Walk2: 0.48, Walk3: 0.29, Crawl: 0.37 }, ZIDLE = ['Idle', 'Idle2', 'Idle3', 'Idle4', 'Idle5', 'Idle6', 'IdleA', 'IdleB', 'IdleC', 'IdleD'], ZUP = /^Idle[56]$/, ZLOW = /^(Crawl|RunCrawl|Bite|Bite2|BiteUp|StandUp|Stumble$)/;
// Gangarten: aus den Bewegungen beider Zombie-Pakete gemischt, damit kaum zwei gleich laufen.
// b = Beine von, k = Schrittpaare je Durchlauf, m = gespiegelt, hink = ungleicher Takt, bein = [links, rechts] Schrittweite, u = Oberkörper von [Bewegung, von, bis, Anteil], um = Oberkörper gespiegelt,
// beug/neig/dreh = Rumpf vor/zur Seite/verdreht, kopf = [nicken, drehen, kippen], wack = Kopfwackeln (alles Grad), takt = langsamer, arm = Armschwung, tief = Hüfte tiefer; v = Tempo in m/s
const ZMIX = {
  // rennen
  RunA: { b: 'Run', k: 5, kopf: [6, 0, 10], wack: 6, arm: 1.25, v: [4.3, 5.1] },
  RunB: { b: 'Run', k: 5, m: 1, u: ['Attack', 0.5, 1.35, 0.85], beug: 8, v: [4.3, 5.2] },                                                   // greift nach vorn
  RunC: { b: 'Run', k: 5, hink: 0.5, bein: [0.45, 1], u: ['Idle3', 0, 3, 0.9], neig: 13, kopf: [0, 0, 16], takt: 1.12, v: [2.9, 3.6] },     // hinkt links, Arme hängen
  RunD: { b: 'Run', k: 4, m: 1, hink: 0.5, bein: [1, 0.4], u: ['Agony', 2, 5.5, 0.85], neig: -10, takt: 1.1, v: [2.9, 3.6] },              // hinkt rechts, windet sich
  RunE: { b: 'Run', k: 5, u: ['Walk2', 0, 1.5, 0.8], beug: 30, kopf: [-26, 0, 0], tief: 0.05, v: [4.2, 5] },                               // tief gebückt
  RunF: { b: 'Run', k: 4, m: 1, u: ['Scream', 0.7, 1.9, 0.9], beug: -8, kopf: [-10, 0, 0], wack: 9, v: [4.2, 5] },                          // schreit, Kopf im Nacken
  RunG: { b: 'Run', k: 5, u: ['NeckBite', 0.4, 1.5, 0.85], dreh: 14, v: [4.2, 5] },                                                         // will packen
  RunH: { b: 'Run', k: 5, m: 1, hink: 0.22, arm: 1.9, neig: 6, wack: 14, v: [4.6, 5.4] },                                                   // schlägt wild um sich
  RunI: { b: 'Run', k: 4, u: ['Idle5', 0, 3.6, 0.9], bein: [0.62, 0.62], beug: 6, takt: 1.05, kopf: [0, 18, 0], v: [2.7, 3.3] },            // kurze, steife Schritte
  RunJ: { b: 'Run', k: 5, m: 1, bein: [0.72, 0.72], u: ['Walk3', 0, 2, 0.9], neig: -7, kopf: [10, -14, -12], v: [3, 3.7] },                 // trabt, eine Schulter tief
  RunK: { b: 'Run', k: 5, u: ['Attack3', 0.9, 1.9, 0.8], um: 1, dreh: -12, v: [4.3, 5.1] },                                                 // holt schon aus
  RunL: { b: 'Run', k: 4, hink: 0.3, u: ['IdleS', 0, 3, 0.85], dreh: -20, neig: 9, kopf: [0, 24, 14], v: [3.7, 4.4] },                      // schräg verdreht
  // gehen und schlurfen
  WalkA: { b: 'Walk', k: 1, m: 1, neig: 8, kopf: [0, 0, 18] }, WalkB: { b: 'Walk3', k: 1, m: 1, beug: 16, kopf: [-14, 16, 0] }, WalkC: { b: 'Walk2', k: 3, m: 1, u: ['Attack', 0.6, 1.25, 0.8] },
  WalkD: { b: 'Walk2', k: 3, hink: 0.5, bein: [0.4, 1], u: ['Idle2', 0, 3, 0.9], neig: 14, kopf: [6, 0, 14], takt: 1.15 }, WalkE: { b: 'Walk2', k: 2, u: ['Agony', 6, 9, 0.9], beug: 10, wack: 10 },
  WalkF: { b: 'Walk', k: 1, u: ['Idle5', 0, 3.8, 0.9], beug: 24, kopf: [-20, 0, 0] }, WalkG: { b: 'Walk2', k: 3, m: 1, hink: 0.45, bein: [1, 0.45], u: ['Idle4', 0, 3.5, 0.9], neig: -12, kopf: [0, -20, -12] }, WalkH: { b: 'Walk3', k: 1, u: ['NeckBite', 0.4, 1.4, 0.75], dreh: 12 },
  // am Boden
  CrawlB: { b: 'Crawl', k: 1, m: 1, kopf: [0, 14, 12] }, RunCrawlB: { b: 'RunCrawl', k: 5, m: 1, hink: 0.3, wack: 10, dreh: 8 }, RunCrawlC: { b: 'RunCrawl', k: 5, bein: [0.55, 1], neig: 9, kopf: [-8, 0, 16], takt: 1.08 },
  // stehen
  IdleA: { b: 'Idle', k: 1, m: 1, kopf: [0, 0, 20] }, IdleB: { b: 'Idle2', k: 1, m: 1, neig: 9, wack: 8 }, IdleC: { b: 'Idle3', k: 1, m: 1, beug: 22, kopf: [16, 0, 0] }, IdleD: { b: 'Idle4', k: 1, m: 1, dreh: 16, kopf: [-12, 22, 0] },
};
const ZRUNS = Object.keys(ZMIX).filter(n => ZMIX[n].v), ZWALKS = ['Walk', 'Walk2', 'Walk3', ...Object.keys(ZMIX).filter(n => /^Walk/.test(n))];
// reihum ziehen statt würfeln: erst wenn alle dran waren, kommt eine Gangart wieder
const zBags = {}; function zBag(k, l) { let b = zBags[k]; if (!b || !b.length) { b = zBags[k] = l.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } } return b.pop(); }
function zombieMix(A) {
  const S = Math.sin, W = Math.PI, Q = () => new THREE.Quaternion(), X = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)], other = b => b.endsWith('_l') ? b.slice(0, -1) + 'r' : b.endsWith('_r') ? b.slice(0, -1) + 'l' : b;
  A.IdleS = A.Idle6;
  const at = (a, b, t, m, out) => { const l = a.q[m ? other(b) : b], f = Math.max(0, Math.min(1, t)) * (a.n - 1), i = Math.min(a.n - 2, Math.floor(f)); out.fromArray(l, i * 4).normalize().slerp(_zq.fromArray(l, i * 4 + 4).normalize(), f - i); if (m) out.set(out.x, -out.y, -out.z, out.w); return out; };
  const _zq = Q(), q = Q(), u = Q(), o = Q(), M = Q(), LEG = /^(thigh|calf|foot)/, ARM = /^(clavicle|upperarm|lowerarm|hand)/, add = (k, g) => g && q.multiply(o.setFromAxisAngle(X[k], g * DEG));
  for (const [name, c] of Object.entries(ZMIX)) {
    const a = A[c.b], K = c.k, n = K * (a.n - 1) + 1, d = a.d * K * (c.takt || 1), Z = { d, n, p: [], q: {} }, up = c.u && A[c.u[0]], ph = i => { const x = i === n - 1 ? 1 : (i / (n - 1) * K) % 1; return x + (c.hink || 0) * S(2 * W * x) / (2 * W); };
    for (let i = 0; i < n; i++) { const f = ph(i) * (a.n - 1), j = Math.min(a.n - 2, Math.floor(f)), v = k => a.p[j * 3 + k] + (a.p[j * 3 + 3 + k] - a.p[j * 3 + k]) * (f - j); Z.p.push(v(0) * (c.m ? -1 : 1), v(1), v(2) - (c.tief || 0) * 1e4); }
    for (const b in a.q) {
      const leg = LEG.test(b), arm = ARM.test(b), amp = leg ? (c.bein ? c.bein[b.endsWith('_l') ? 0 : 1] : 1) : arm ? c.arm || 1 : 1, l = Z.q[b] = [];
      if (amp !== 1) { at(a, b, 0, c.m, q); const s = [0, 0, 0, 0]; for (let i = 0; i < a.n; i++) { at(a, b, i / (a.n - 1), c.m, u); const g = u.dot(q) < 0 ? -1 : 1; s[0] += u.x * g; s[1] += u.y * g; s[2] += u.z * g; s[3] += u.w * g; } M.set(...s).normalize(); }
      for (let i = 0; i < n; i++) {
        const w = i / (n - 1); at(a, b, ph(i), c.m, q); if (amp !== 1) { u.copy(q); if (u.dot(M) < 0) u.set(-u.x, -u.y, -u.z, -u.w); if (amp < 1) q.copy(M).slerp(u, amp); else { o.copy(M).invert().multiply(u); const g = 2 * Math.acos(Math.min(1, Math.abs(o.w))), k = Math.min(1.1, g * amp); if (g > 1e-3) { const h = Math.sign(o.w || 1) / Math.sin(g / 2); q.copy(M).multiply(_zq.setFromAxisAngle(new THREE.Vector3(o.x * h, o.y * h, o.z * h).normalize(), k)); } } }
        if (up && (arm || /^(spine_0[23]|neck|head)/.test(b)) && up.q[b]) { const t = (c.u[1] + (c.u[2] - c.u[1]) * (0.5 - 0.5 * Math.cos(2 * W * w))) / up.d; at(up, b, t, c.um, u); q.slerp(u, arm ? c.u[3] : c.u[3] * 0.4); }
        if (b === 'spine_01' || b === 'spine_02' || b === 'spine_03') { add(0, (c.beug || 0) / 3); add(1, (c.dreh || 0) / 3); add(2, (c.neig || 0) / 3); }
        if (b === 'neck_01' || b === 'head') { const k = (c.wack || 0) / 2; add(0, (c.kopf ? c.kopf[0] / 2 : 0) + k * S(2 * W * w * 3)); add(1, (c.kopf ? c.kopf[1] / 2 : 0) + k * S(2 * W * w * 2 + 1)); add(2, (c.kopf ? c.kopf[2] / 2 : 0) + k * S(2 * W * w + 2)); }
        l.push(q.x * 1e4, q.y * 1e4, q.z * 1e4, q.w * 1e4);
      }
    }
    A[name] = Z; const g = ZGAIT[c.b]; if (g) ZGAIT[name] = g * (c.bein ? (c.bein[0] + c.bein[1]) / 2 : 1) / (c.takt || 1);
  }
  delete A.IdleS;
}
function zombieClips(A) {
  for (const [n, [q, a, b]] of Object.entries({ ...ZCUT })) { const s = A[q].src || A[q], st = s.d / (s.n - 1), i = Math.round(a / st), j = Math.min(s.n - 1, Math.round(b / st)), o = { d: (j - i) * st, n: j - i + 1, p: s.p.slice(i * 3, j * 3 + 3), q: {}, src: s }; for (const k in s.q) o.q[k] = s.q[k].slice(i * 4, j * 4 + 4); A[n] = o; }
  zombieMix(A);
  const clips = Object.entries(A).map(([name, a]) => { const t = Array.from({ length: a.n }, (_, i) => a.d * i / (a.n - 1)), tr = [new THREE.VectorKeyframeTrack('pelvis.position', t, a.p.map(v => v / 1e4))]; for (const b in a.q) tr.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', t, a.q[b].map(v => v / 1e4))); return new THREE.AnimationClip(name, a.d, tr); });
  for (const k of ZKINDS) if (gltfs[k]) { gltfs[k].animations = clips; gltfs[k].scene.traverse(o => { if (o.isMesh) o.material.side = THREE.FrontSide; }); }
}

// ---------- Fließfeld: ein Weg-Raster je Ziel für alle Zombies gemeinsam (statt einer Wegsuche je Zombie)
const flows = new Map(), FB = Array.from({ length: 8 }, () => []);
function flowTo(N, key, p) {
  let F = flows.get(key); const now = performance.now();
  if (F && F.N === N && now - F.t < 450) return F;
  if (F && F.N === N && now - F.t < 2500 && Math.hypot(F.x - p.x, F.z - p.z) < 0.8 && Math.abs(F.y - p.y) < 0.8) return F;
  if (!F || F.N !== N) flows.set(key, F = { N, d: new Int32Array(N.g.length) });
  F.t = now; F.x = p.x; F.z = p.z; F.y = p.y; const d = F.d; d.fill(1e9);
  const s = nearestFree(N, navIdx(N, p.x, p.z, p.y)); if (s < 0) return F; for (const b of FB) b.length = 0; d[s] = 0; FB[0].push(s);
  const max = 75 / N.cs * 5;
  for (let c = 0, idle = 0; idle < 8 && c < max; c++) {
    const b = FB[c & 7]; if (!b.length) { idle++; continue; } idle = 0;
    for (let q = 0; q < b.length; q++) { const k = b[q]; if (d[k] !== c) continue; if (N.links && N.links.has(k)) for (const [a] of N.links.get(k)) if (c + 7 < d[a]) { d[a] = c + 7; FB[(c + 7) & 7].push(a); }
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const m = navNb(N, k, di, dj, true); if (m < 0) continue; if (di && dj && (navNb(N, k, di, 0, true) < 0 || navNb(N, k, 0, dj, true) < 0)) continue; const v = c + (di && dj ? 7 : 5); if (v < d[m]) { d[m] = v; FB[v & 7].push(m); } } }
    b.length = 0;
  }
  return F;
}
const cellPos = (N, k) => { const [x, z] = navXZ(N, k); return new THREE.Vector3(x, N.h ? N.h[k] : groundY(x, z), z); };

const _h1 = new THREE.Vector3(), _h2 = new THREE.Vector3(), _h3 = new THREE.Vector3();
// höchstens fünf schlagen gleichzeitig zu, die anderen drängeln
const attackers = z => { let n = 0; for (const m of monsters) if (m !== z && m.state === 'attack' && m.cfg.z && m.tg === z.tg) n++; return n; };
class Zombie extends Monster {
  constructor(kind, pos, opts = {}) {
    super(kind, pos, opts); const c = this.cfg, r = zufall(), h = !!opts.horde;
    // Gangart: rennen, auf allen vieren hetzen, schlurfen oder kriechen
    this.gait = r < (h ? 0.76 : 0.6) ? 'run' : r < (h ? 0.89 : 0.73) ? 'four' : r < (h ? 0.96 : 0.92) ? 'slow' : 'crawl';
    c.walkA = zBag('walk', ZWALKS); c.idle = zBag('idle', ZIDLE);
    if (this.gait === 'run') { c.runA = zBag('run', ZRUNS); if (!opts.net) c.run = rnd(...ZMIX[c.runA].v) * (h ? 1 : 0.94); }
    if (this.gait === 'four') { c.runA = zBag('four', ['RunCrawl', 'RunCrawlB', 'RunCrawlC']); c.run = c.runA === 'RunCrawlC' ? rnd(3.2, 3.8) : rnd(3.9, 4.6); }
    if (this.gait === 'slow') { c.runA = c.walkA; c.run = ZGAIT[c.walkA] * rnd(2.3, 2.9); }
    if (this.gait === 'crawl') { c.runA = c.walkA = c.idle = zBag('crawl', ['Crawl', 'CrawlB']); c.run = rnd(0.85, 1.05); }
    c.walkRate = this.gait === 'crawl' ? 1 : (ZGAIT[c.walkA] > 0.35 ? 1.15 : 1.6) * rnd(0.9, 1.15); c.walk = ZGAIT[c.walkA] * c.walkRate; this.act = null; this.pose = '';
    this.horde = !!opts.horde; this.enter = opts.enter || null; this.wpT = 0; this.off0 = rnd(-0.5, 0.5);
    this.model.traverse(o => { if (o.name === 'head') this.headB = o; else if (o.name === 'pelvis') this.pelB = o; else if (o.name === 'neck_01') this.neckB = o; else if (o.name === 'calf_l') this.legL = o; else if (o.name === 'calf_r') this.legR = o; });
    if (this.state !== 'gone') { if (this.horde) this.startChase(); else if (!opts.net) this.settle(); }
  }
  // Ausgangslage: liegt am Boden, frisst, krümmt sich oder steht einfach da
  settle() {
    const r = zufall(), c = this.cfg; this.cur = null;
    if (this.gait === 'crawl') this.play(c.idle, 0, 0.2);
    else if (r < 0.12) { this.pose = 'lie'; this.riseA = pick(['StandUp', 'StandUp2', 'StandUp3']); this.play(this.riseA, 0, 0, true); }
    else if (r < 0.24) { this.pose = 'feed'; this.play('Bite2', 0, rnd(0.8, 1.1)); }
    else if (r < 0.32) { this.pose = 'pain'; this.play('Agony', 0, rnd(0.85, 1.1)); }
    else this.play(c.idle, 0, rnd(0.7, 1));
    if (this.pose !== 'lie') this.cur.time = rnd(0, 2);
  }
  // jede Schleife an einer anderen Stelle beginnen, sonst laufen alle im Gleichschritt
  play(name, fade, scale, once) { const v = this.cur; super.play(name, fade, scale, once); if (!once && this.cur && this.cur !== v) this.cur.time = zufall() * this.cur.getClip().duration; }
  low() { return ZLOW.test(this.an ? this.an[0] : ''); }
  hitCenter(out) { return this.low() ? out.set(this.pos.x, this.pos.y + 0.4, this.pos.z) : super.hitCenter(out); }
  // stehen bleiben: anders dastehen, sich aufrichten oder am Boden etwas fressen
  rest(walked) {
    const c = this.cfg; if (this.gait === 'crawl') return this.play(c.idle, 0.4, 0.2); const up = this.an && ZUP.test(this.an[0]), idle = () => this.play(c.idle, 0.4, 0.9); c.idle = pick(ZIDLE);
    if (!walked && zufall() < 0.15) { this.waitT = 9; return this.doAct('Bite', 1, idle, { fade: 0.35 }); }
    if (ZUP.test(c.idle) && !up) { this.waitT = 9; return this.doAct('Trans2', 1.2, idle, { fade: 0.4 }); }
    if (up && !ZUP.test(c.idle)) return this.doAct('Trans', 0.9, idle, { fade: 0.3 }); idle();
  }
  // feste Bewegung bis zum Ende abspielen, danach weiter mit then
  doAct(name, rate, then, o = {}) { this.play(name, o.fade ?? 0.15, rate, true); const d = this.cur.getClip().duration / rate; this.act = { t: d, d, then, v: o.v || 0, turn: (o.turn || 0) / d }; }
  // aufschrecken: erst aufstehen, aufrichten oder schreien, dann los
  wake(first) {
    const p = this.pose; this.pose = ''; this.state = 'chase'; this.t = 0; this.lostT = 0; const go = () => this.startChase();
    if (p === 'lie') return this.doAct(this.riseA, { StandUp: 1.7, StandUp2: 2.1, StandUp3: 1.9 }[this.riseA], go, { fade: 0 });
    if (p === 'feed') return this.doAct('BiteUp', 1.7, go);
    if (this.gait !== 'crawl' && !this.stun) { if (this.an && ZUP.test(this.an[0])) return this.doAct('Trans', 1.6, go); if (first && zufall() < 0.35) return this.doAct('Scream', 1.6, go); }
    go();
  }
  // hinfallen und wieder hochkommen
  fall(v = 0) { this.state = 'chase'; this.t = 0; this.doAct('Stumble', 1.7, () => this.doAct('StandUp3', 1.9, () => this.startChase(), { fade: 0.25 }), { v }); }
  startChase() { const c = this.cfg; this.act = null; this.pose = ''; this.state = 'chase'; this.t = 0; this.lostT = 0; this.play(c.runA, 0.2, c.run / ZGAIT[c.runA]); }
  hear(p, r) { if (this.state === 'chase' || this.state === 'attack' || !this.alive()) return; if (this.pos.distanceTo(p) < r * 0.75) this.alert(); }
  // wer einen Spieler sieht, reißt die Nachbarn mit
  alert() {
    if (!this.alive() || this.state === 'chase' || this.state === 'attack') return; this.wake(true); let n = 0;
    for (const m of monsters) if (m !== this && m.cfg.z && m.alive() && m.state !== 'chase' && m.state !== 'attack' && n < 4 && m.pos.distanceTo(this.pos) < 6) { n++; m.wake(); }
  }
  // Kopf vor Körper: { d, head }
  rayHit(r) {
    if (!this.headB) return null; const hd = this.headB.getWorldPosition(_h1); hd.y += 0.09; const h = r.distanceSqToPoint(hd);
    if (h < 0.0225) return { d: hd.distanceTo(r.origin), head: true };
    const pe = this.pelB.getWorldPosition(_h2), nk = this.neckB.getWorldPosition(_h3); if (r.distanceSqToSegment(pe, nk, null, null) < 0.085) return { d: pe.distanceTo(r.origin), head: false };
    for (const l of [this.legL, this.legR]) if (r.distanceSqToSegment(pe, l.getWorldPosition(_h3), null, null) < 0.02) return { d: pe.distanceTo(r.origin), head: false };
    return null;
  }
  damage(n, shot, dir, power) { this.cfg.hit = this.low() ? null : pick(['Hit', 'Hit2', 'Stagger']); if (this.alive() && this.act && !this.low() && !(MP.on && !MP.host)) this.act = null; this.headKill = n >= 2; if (shot && !MP.fromNet && n >= 4.5) { play3D(this.group, 'bones_breaking_1', 0.9, 4, 1.2); if (this.headB) { spawnBlood(this.headB.getWorldPosition(new THREE.Vector3())); } } super.damage(n, shot, dir, power); }
  shoved(dir) {
    const own = !MP.on || MP.host, low = this.low(); this.cfg.hit = low ? null : pick(['Hit', 'Hit2', 'Stagger']);
    if (own && this.pose) { this.knock(dir, 3); play3D(this.group, 'blunt_hit_body', 1, 3); if (MP.on && !MP.fromNet) mpEv('v', this.nid || 0, Math.round(dir.x * 100), Math.round(dir.z * 100)); return this.alert(); }
    const act = this.act; super.shoved(dir); if (!own || !this.alive()) return; if (low) { this.act = act; if (!act) this.play(this.cfg.runA, 0.1, 0.4); return; }
    this.act = null; if (zufall() < 0.35) { this.stun = 0; this.wasStun = false; this.fall(); }
  }
  // manche brechen in Ruhe zusammen, die anderen übernimmt sofort die Physik
  die() {
    const h = this.hitDir, N = navFor(this.pos), fx = Math.sin(this.dir), fz = Math.cos(this.dir), back = h && h.x * fx + h.z * fz > 0.2, s = back ? 1.5 : -1.5;
    if (this.low() || this.act || this.enter || this.headKill || (this.hitPow || 0) > 4 || zufall() > 0.5 || !N || !navLine(N, this.pos.x, this.pos.z, this.pos.x + fx * s, this.pos.z + fz * s, this.pos.y)) return super.die();
    this.state = 'dead'; this.t = 0; this.doAct(back ? 'Dying' : 'Death', 1.6, () => { this.dead = new Ragdoll(this, null, 0); }, { fade: 0.12 }); if (this.opts.onDeath) this.opts.onDeath(this);
  }
  sink(dt) { if (this.state !== 'dead' || !this.act) return; this.mixer.update(dt); this.move(0, dt); this.act.t -= dt; if (this.act.t <= 0) { const f = this.act.then; this.act = null; f(); } }
  follow(target, speed, dt) {
    const N = navFor(this.pos), pp = target;
    if (this.enter) {                                                        // kommt über die Böschung aus dem Wald
      const d = this.face(this.enter, dt, 9), e = this.enter; this.pos.x += Math.sin(this.dir) * speed * dt; this.pos.z += Math.cos(this.dir) * speed * dt; const g = groundY(this.pos.x, this.pos.z); this.pos.y += (g - this.pos.y) * Math.min(1, dt * 14); this.vel.set(0, 0, 0);
      if (Math.hypot(e.x - this.pos.x, e.z - this.pos.z) < 0.6) { this.pos.y = Math.max(this.pos.y, g); this.enter = null; } return false;
    }
    // Leiter hoch
    if (this.climb) { const L = this.climb; this.dir = Math.atan2(-L.nx, -L.nz); this.group.rotation.y = this.dir; this.vel.set(0, 0, 0); this.pos.x += (L.x + L.nx * 0.4 - this.pos.x) * Math.min(1, dt * 8); this.pos.z += (L.z + L.nz * 0.4 - this.pos.z) * Math.min(1, dt * 8); this.pos.y += dt * 2; if (this.pos.y >= L.y1) { this.pos.set(L.x + L.tx, L.y1 + 0.03, L.z + L.tz); this.climb = null; this.wpT = 0; } return false; }
    this.wpT -= dt;
    if (this.wpT <= 0 || !this.wp) {
      this.wpT = rnd(0.18, 0.3); const dist = distY(pp, this.pos);
      if (!N || dist < 1.6 || dist < 14 && navLine(N, this.pos.x, this.pos.z, pp.x, pp.z, this.pos.y, pp.y)) { this.wp = null; this.far = 0; }
      else {
        const F = flowTo(N, this.lure || MP.tgt || player, pp); let k = nearestFree(N, navIdx(N, this.pos.x, this.pos.z, this.pos.y)), best = null; this.far = k < 0 ? 1e9 : F.d[k];
        if (k >= 0 && F.d[k] < 1e9) for (let s = 0; s < 12; s++) {
          let b = k, bd = F.d[k];
          if (N.links) for (const [top, l] of N.links) for (const [a, L] of l) if (a === k && F.d[top] < bd) { if (s < 2) { this.climb = L; this.wpT = 0; } best = cellPos(N, k); s = 99; b = -1; }
          if (b < 0) break;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const q = navNb(N, k, di, dj); if (q < 0 || F.d[q] >= bd || di && dj && (navNb(N, k, di, 0) < 0 || navNb(N, k, 0, dj) < 0)) continue; b = q; bd = F.d[q]; }
          if (b === k) break; k = b; const c = cellPos(N, k); if (s && !navLine(N, this.pos.x, this.pos.z, c.x, c.z, this.pos.y, c.y)) break; best = c;
        }
        this.wp = best;
      }
    }
    const turn = this.face(this.wp || pp, dt, speed > 3 ? 10 : 4), x = this.pos.x, z = this.pos.z; this.move(turn > 1.3 ? speed * 0.35 : speed, dt);
    // Abstand halten, sonst stehen alle in einem Punkt
    for (const m of monsters) { if (m === this || !m.cfg.z || !m.alive()) continue; const dx = this.pos.x - m.pos.x, dz = this.pos.z - m.pos.z, d = dx * dx + dz * dz; if (d < 0.5 && d > 1e-5) { const l = Math.sqrt(d), k = (0.71 - l) * Math.min(1, dt * 6) / l; this.pos.x += dx * k; this.pos.z += dz * k; } }
    if (Math.hypot(this.pos.x - x, this.pos.z - z) < speed * dt * 0.2) { this.stuckT += dt; if (this.stuckT > 0.7) { this.stuckT = 0; this.dir += rnd(-1.6, 1.6); this.wpT = 0.3; } } else this.stuckT = Math.max(0, this.stuckT - dt);
    return false;
  }
  update(dt) {
    if (this.state === 'gone' || this.state === 'dead') return; const c = this.cfg, pp = player.pos, dist = distY(pp, this.pos), dy = Math.abs(pp.y - this.pos.y);
    if (dist < 60 || this.state === 'chase') this.mixer.update(dt); this.t += dt; this.cool -= dt; this.stun = Math.max(0, this.stun - dt);
    doorPush(this, dt);
    if (this.act) { const a = this.act; a.t -= dt; a.v *= Math.exp(-dt * 2.5); if (a.turn) { this.dir += a.turn * dt; this.group.rotation.y = this.dir; } this.move(a.v, dt); if (a.t <= 0) { this.act = null; a.then(); } return; }
    if (this.stun > 0) { this.move(0, dt); this.wasStun = true; return; }
    if (this.wasStun) { this.wasStun = false; if (this.state === 'idle') this.play(c.idle, 0.2, 0.9); else this.startChase(); }
    switch (this.state) {
      case 'chase':
        { const L = this.lure = lureFor(this); if (L) { this.lostT = 0; if (L.p.distanceTo(this.pos) < 1.2) { this.face(L.p, dt); this.move(0, dt); if (this.gait === 'run' && this.an[0] !== 'Agony') this.play('Agony', 0.2, 1.3); } else { if (this.an && this.an[0] !== c.runA) this.play(c.runA, 0.2, c.run / ZGAIT[c.runA]); this.follow(L.p, c.run * 1.1, dt); } return; } if (this.an && this.an[0] === 'Agony') this.startChase(); }
        if (this.blind) { this.move(0, dt); return; } this.follow(pp, c.run, dt);
        if (this.gait === 'run' && !this.enter && dist > 6 && dist < 25 && zufall() < dt * 0.018) return this.fall(c.run);          // stolpert im Lauf
        if (!this.enter && dist < c.range && dy < 1.5 && this.cool <= 0 && attackers(this) < 5) { this.state = 'attack'; this.t = 0; this.hitDone = false; const n = this.gait === 'crawl' || this.gait === 'four' ? 'Bite2' : pick(['Attack', 'Attack2', 'Attack2', 'Attack3', 'Punch2', 'Kick', 'Kick2', 'Headbutt', 'NeckBite']); this.atk = ZATK[n]; this.play(n, 0.1, this.atk[0], true); }
        // abgehängt oder unerreichbar: verschwindet, wenn niemand hinsieht
        this.lostT = dist > 45 || this.far >= 1e9 ? this.lostT + dt : 0; if (this.lostT > 10 && (dist > 60 || blocked(camera.position, this.hitCenter(_h1)))) this.remove();
        return;
      case 'attack':
        this.face(pp, dt, 6); this.move(this.t < this.atk[1] ? Math.min(1.4, c.run) : 0, dt);
        if (!this.hitDone && this.t > this.atk[1]) { this.hitDone = true; if (dist < c.range + 0.45 && dy < 1.5) hurtPlayer(this.atk[3], c.why, this.kind, this); }
        if (this.t > this.atk[2]) { this.startChase(); this.cool = c.cool * rnd(0.7, 1.6); }
        return;
      default:
        this.senseT = (this.senseT || rnd(0, 0.4)) - dt; if (this.senseT <= 0) { this.senseT = 0.35; if (!this.blind && (this.pose === 'lie' || this.pose === 'feed' ? dist < (player.crouch ? 2 : 4.2) && dy < 2 : dist < 2.2 && dy < 2 || this.sees())) return this.alert(); }
        // schlurft langsam in der Nähe herum
        if (this.pose) { this.move(0, dt); return; }
        this.waitT -= dt; if (this.waitT <= 0) {
          this.waitT = rnd(4, 10); const N = navFor(this.pos), a = rnd(0, 6.28), x = this.home.x + Math.cos(a) * rnd(1, 3.5), z = this.home.z + Math.sin(a) * rnd(1, 3.5), was = this.walkTo;
          this.walkTo = !was && N && navLine(N, this.pos.x, this.pos.z, x, z, this.pos.y) ? new THREE.Vector3(x, 0, z) : null;
          if (this.walkTo) { const go = () => { if (this.walkTo) this.play(c.walkA, 0.3, c.walkRate); }, w = Math.atan2(x - this.pos.x, z - this.pos.z) - this.dir, d = Math.atan2(Math.sin(w), Math.cos(w)); if (this.gait !== 'crawl' && Math.abs(d) > 1.3) this.doAct('Turn', 1, go, { turn: d }); else go(); }
          else this.rest(was);
          if (this.act) return;
        }
        if (this.walkTo && Math.hypot(this.walkTo.x - this.pos.x, this.walkTo.z - this.pos.z) > 0.4) { this.face(this.walkTo, dt, 2.5); this.move(c.walk, dt); } else { if (this.walkTo) { this.walkTo = null; this.rest(true); } this.move(0, dt); }
    }
  }
}

// ---------- Stimmen und Schritte
// Läuft bei jedem Spieler für sich: hört nur auf Zustand und Bewegung, die ohnehin übertragen werden.
// Jeder hat seine eigene Stimmlage; es klingen höchstens ZVMAX Stimmen zugleich, die nächsten und wichtigsten zuerst.
const ZVMAX = 7, zVoices = [], ZPITCH = { z_man: [0.86, 1.06], z_woman: [1.16, 1.36], z_cop: [0.78, 0.94], z_nurse: [1.2, 1.42], z_mech: [0.82, 1.02], z_haz: [0.84, 1] };
let zCry = 0, zCount = {};
// was: Klang, rang: Wichtigkeit (3 = Tod, 0 = Ruhe)
function zSay(m, was, vol, rang, ref = 3.5) {
  const d = m.pos.distanceTo(player.pos); if (d > (rang ? 45 : 22)) return null; const own = m.vo; if (own && own.isPlaying) { if (own.rang >= rang && rang < 3) return null; own.stop(); }
  for (let i = zVoices.length - 1; i >= 0; i--) if (!zVoices[i].isPlaying) zVoices.splice(i, 1);
  const w = rang * 9 - d; if (zVoices.length >= ZVMAX) { let k = 0; for (let i = 1; i < zVoices.length; i++) if (zVoices[i].wert < zVoices[k].wert) k = i; if (zVoices[k].wert >= w) return null; zVoices[k].stop(); zVoices.splice(k, 1); }
  const a = play3D(m.group, sv(was), vol, ref, m.vp * rnd(0.95, 1.05)); if (!a) return null; a.position.y = m.low() ? 0.4 : 1.5; a.rang = rang; a.wert = w; m.vo = a; zVoices.push(a);
  // hinter Wänden und unter der Schutzhaube dumpf
  const wall = d > 2.5 && blocked(camera.position, _h1.set(m.pos.x, m.pos.y + (m.low() ? 0.5 : 1.5), m.pos.z)), hz = Math.min(wall ? 750 : 2e4, m.kind === 'z_haz' ? 1300 : 2e4);
  if (hz < 2e4) { const f = listener.context.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; a.setFilter(f); if (!wall) a.setVolume(vol * 1.3); }
  zCount[was] = (zCount[was] || 0) + 1; return a;
}
const ZSTEP = { forest: ['footstep_dirt_ufx_', 4], hotel: ['footstep_wood_a_', 4] };
function zombieSounds(dt) {
  zCry -= dt; let steps = 0;
  for (const m of monsters) {
    if (!m.cfg.z || m.state === 'gone' || m.off) continue; const c = m.cfg, d = m.pos.distanceTo(player.pos), was = m.vs, st = m.state, act = st === 'chase' || st === 'attack';
    if (!m.vp) { m.vp = rnd(...ZPITCH[m.kind]); m.vT = m.horde || act ? rnd(0.2, 2.5) : rnd(0.5, 8); m.vhp = m.hp; m.vpc = m.pc; } m.vs = st;
    if (st === 'dead') { if (was !== 'dead') { if (m.headKill) { if (m.vo && m.vo.isPlaying) m.vo.stop(); } else zSay(m, 'zs_tod', 1.15, 3, 4); } continue; }
    const an = m.an ? m.an[0] : '', neu = m.pc !== m.vpc; m.vpc = m.pc;
    if (m.hp < m.vhp) { zSay(m, 'zs_weh', 1.2, 2, 4); m.vT = rnd(0.8, 2.5); } m.vhp = m.hp;
    // entdeckt: nur einer aus der Gruppe schreit laut, die anderen fauchen
    if (act && was && was !== 'chase' && was !== 'attack') { if (zCry <= 0) { zCry = 0.7; zSay(m, 'zs_ruf', 1.35, 2, 6); } else m.vT = rnd(0.2, 1); }
    else if (neu && an === 'Scream') zSay(m, 'zs_ruf', 1.4, 2, 6);
    else if (neu && st === 'attack' && ZATK[an]) { zSay(m, an === 'Bite2' || an === 'NeckBite' ? 'zs_biss' : 'zs_hieb', 1.25, 2, 4); m.vT = rnd(1, 2.5); }
    m.vT -= dt;
    if (m.vT < 0) { const jagd = act || m.enter; m.vT = jagd ? rnd(1.6, 4.5) : m.pose === 'feed' ? rnd(1.8, 4) : rnd(4, 11); if (jagd) zSay(m, 'zs_jagd', 1.25, 1, 4.5); else zSay(m, m.pose === 'feed' ? 'zs_biss' : 'zs_ruhe', m.pose === 'feed' ? 1.1 : 1, 0, 2.8); }
    // Schritte im Takt der Beine
    if (d > 16 || !m.cur) continue; const run = /^Run/.test(an), walk = /^(Walk|Crawl)/.test(an); if (!run && !walk) { m.vst = -1; continue; }
    const k = (ZMIX[an] ? ZMIX[an].k : 1) * 2, s = Math.floor(m.cur.time / m.cur.getClip().duration * k); if (s === m.vst) continue; const first = m.vst === -1 || m.vst === undefined; m.vst = s; if (first || ++steps > 3) continue;
    const P = ZSTEP[zone] || ['footstep_concrete_a_', 4], low = /Crawl/.test(an), hink = ZMIX[an] && ZMIX[an].bein && ZMIX[an].bein[s % 2] < 0.6;
    if (!run || low || hink) play3D(m.group, sv('zs_schlurf'), run ? 0.75 : 0.5, 1.8, rnd(0.85, 1.15)); if (!low && (run || !hink)) play3D(m.group, P[0] + (1 + (zufall() * P[1] | 0)), run ? 0.5 : 0.22, 2.2, rnd(0.75, 0.95));
  }
}

// ---------- Hordenleitung (nur beim Leiter der Runde)
const horde = { q: 0, acc: 0, next: 0, zone: '', cd: 0, n: 0 };
const HCFG = { yard: [8, 85, 130], forest: [9, 70, 105], bunker: [7, 75, 110], hotel: [7, 80, 120], office: [6, 110, 160], metro: [7, 80, 120], city: [10, 75, 115] };
const hordeAlive = () => { let n = 0; for (const m of monsters) if (m.cfg.z && m.alive() && (m.horde || m.state === 'chase')) n++; return n; };
const squad = () => [player, ...mates()].filter(a => zoneAt(a.pos) === zone || a.pos.x < 200 && player.pos.x < 200);
// Stelle, die niemand sieht, aber von der aus man die Spieler erreicht
function hordeSpot(min = 12, max = 34) {
  const P = squad().map(a => a.pos), T = P.length ? pick(P) : null, N = T && navFor(T); if (!N) return null;
  const F = flowTo(N, 'spawn', T), c0 = min / N.cs * 5, c1 = max / N.cs * 5, seen = p => P.some(q => !blocked(_h1.set(q.x, q.y + 1.5, q.z).clone(), _h2.set(p.x, p.y + 1.1, p.z).clone()));
  if (N === NAV.forest && zufall() < 0.6) for (let t = 0; t < 24; t++) {
    const a = rnd(0, 6.28), r = rnd(13, 26), x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r; if (z > -30) continue; const d = fd(x, z); if (d < 2.5 || d > 9 || bachBed(x, z)[0] < 4) continue; const e = fdIn(x, z, 1.1), k = navIdx(N, e.x, e.z); if (Math.abs(H(x, z) - H(e.x, e.z)) > 4) continue; if (k < 0 || !N.g[k] || F.d[k] > c1 * 2 || FFLAT(e.x, e.z)) continue; return { pos: new THREE.Vector3(x, H(x, z), z), enter: new THREE.Vector3(e.x, 0, e.z) };
  }
  let alt = null;
  for (let t = 0; t < 140; t++) { const a = rnd(0, 6.28), r = rnd(min * 0.7, max), k0 = navIdx(N, T.x + Math.cos(a) * r, T.z + Math.sin(a) * r), k = k0 < 0 || N.nl === 1 ? k0 : k0 + N.n2 * ((zufall() * N.nl) | 0); if (k < 0 || !N.g[k] || F.d[k] < c0 || F.d[k] > c1) continue; const p = cellPos(N, k); if (P.some(q => q.distanceTo(p) < min * 0.7)) continue; if (!seen(p)) return { pos: p }; if (!alt && P.every(q => q.distanceTo(p) > 18)) alt = p; }
  return alt ? { pos: alt } : null;
}
function callHorde(n, txt) {
  if (MP.on && !MP.host) return; horde.q += Math.round(n * dif().horde * (1 + 0.45 * mates().length)); horde.n++; hordeCry(txt); mpEv('H', txt || '');
}
function hordeCry(txt) {
  const a = rnd(0, 6.28); playAt(new THREE.Vector3(player.pos.x + Math.cos(a) * 14, player.pos.y + 2, player.pos.z + Math.sin(a) * 14), sv('zs_fern'), 2.6, 11, rnd(0.92, 1.05)); play('monster_approaching_distant_1', 0.6); setTimeout(() => play('sfx_stinger_mx_2', 0.45), 700); if (txt) message(esc(txt), 3.5);
}
const armed = () => squad().some(a => a === player ? !!(inSlot('main') || inSlot('side')) : a.weapon && a.weapon !== 'fists');
function updateHorde(dt) {
  if (MP.on && !MP.host || !live()) return;
  // Körper räumen: höchstens 14 bleiben liegen, die ältesten zuerst weg
    if (horde.zone !== zone) { horde.zone = zone; horde.next = rnd(45, 70); horde.q = 0; regie.ph = 'ruhe'; regie.t = rnd(28, 45); regie.sp = rnd(25, 45); }
  const max = MP.on ? 20 : 16;
  if (horde.q > 0) { horde.acc -= dt; if (horde.acc <= 0) { horde.acc = 0.22; if (hordeAlive() < max) { const s = hordeSpot(); if (s) { horde.q--; const z = new Zombie(pick(ZKINDS), s.pos, { horde: true, enter: s.enter, dir: rnd(0, 6.28) }); z.last.copy(player.pos); } else horde.acc = 0.6; } } return; }
  const C = HCFG[zone]; if (!C || hordeAlive() > 4 || finale || flags.gen && !flags.gateOpen || forestRun.hold > 0 || bunkerRun.hold > 0 || hotelRun.hold > 0 || !armed()) return;
  if (zone === 'yard' && (yardRun.far < -4 || flags.gateOpen)) return;
  const hn = regieStep(dt, C); if (hn) { callHorde(hn, horde.n === 0 ? 'Eine Horde! Rücken an die Wand!' : horde.n < 3 ? 'Da kommt wieder eine Horde!' : ''); }
}
// Körper räumen: höchstens 14 bleiben liegen, die ältesten zuerst weg
function cleanCorpses(dt) {
  for (const m of monsters) if (m.sink) m.sink(dt);
  if (MP.on && !MP.host) for (const m of monsters) if (m.cfg.z && m.np && m.state !== 'dead' && performance.now() - m.nt > 6000) m.remove();
  const l = monsters.filter(m => m.cfg.z && m.state === 'dead'); if (l.length > 14) for (const m of l.slice(0, l.length - 14)) m.remove();
  for (let i = ragdolls.length - 1; i >= 0; i--) if (ragdolls[i].m.state === 'gone') ragdolls.splice(i, 1);
  let aw = 0; for (let i = ragdolls.length - 1; i >= 0; i--) if (ragdolls[i].awake && ++aw > 7) ragdolls[i].awake = false;
  for (let i = monsters.length - 1; i >= 0; i--) if (monsters[i].cfg.z && monsters[i].state === 'gone') { const g = monsters[i]; g.model.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); monsters.splice(i, 1); }
}
// einzelne Zombies auf der Karte verteilen
function strewn(list, min = 0) { for (const p of list) { if (!p || p.distanceTo(player.pos) < min) continue; new Zombie(pick(ZKINDS), p, { dir: rnd(0, 6.28) }); } }
function strewnRandom(n, min = 14) { const N = navFor(player.pos), F = N && flowTo(N, 'spawn', player.pos), l = []; if (!N) return; for (let t = 0; t < 900 && l.length < n; t++) { const k = (zufall() * N.g.length) | 0; if (!N.g[k] || F.d[k] >= 1e9) continue; const p = cellPos(N, k); if (p.distanceTo(player.pos) > min && l.every(q => q.distanceTo(p) > 7)) l.push(p); } strewn(l); }
const PACK = { reserve: 30, rres: 45, sres: 12, nres: 6 };
// Munition passt zu dem, was man trägt; k = Größe der Kiste, main = nur für die lange Waffe
function giveAmmo(k = 1, main = false) { const m = inSlot('main'), r = m && AMMO[m] ? AMMO[m].r : null, l = []; const add = q => { const n = PACK[q] * k * (AMMO[m]?.max >= 100 && q === 'rres' ? 2 : 1); player[q] += n; l.push('+' + n + ' ' + RESN[q]); }; if (!main || !r) add('reserve'); if (r) add(r); message(l.join(' · ')); }
