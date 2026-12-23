
// ================================================================ ZOMBIES UND HORDEN
// Treffer: 2 Schüsse in den Körper oder 1 in den Kopf (hp 2, Körper = 1 Schaden, Kopf = alles)
const ZKINDS = ['z_man', 'z_woman', 'z_cop', 'z_nurse', 'z_mech', 'z_haz'];
{ const base = { z: true, radius: 0.32, hitR: 0.5, hp: 2, walk: 0.55, run: 4.7, idle: 'Idle', walkA: 'Walk2', runA: 'Run1', atk: ['Attack2'], hit: 'Hit', walkRate: 1.1, runRate: 1.75, range: 1.45, hitT: 0.36, endT: 0.85, dmg: 4, cool: 0.35, sight: 17,
    why: 'Die Infizierten haben dich überrannt.' };
  for (const [k, h] of [['z_man', 1.76], ['z_woman', 1.68], ['z_cop', 1.84], ['z_nurse', 1.69], ['z_mech', 1.8], ['z_haz', 1.85]]) { MCFG[k] = { ...base, h }; SCARE[k] = { anim: 'Attack2', rate: 1, height: h, dist: 0.7, at: 0.2 }; } }
const mkMon = (kind, pos, opts) => MCFG[kind].z ? new Zombie(kind, pos, opts) : new Monster(kind, pos, opts);
// Bewegungen gelten für alle Figuren gemeinsam (gleiches Skelett)
// Ausschnitte aus den langen Aufnahmen: [Quelle, von, bis] in Sekunden
const ZCUT = { Attack: ['Attack', 0.35, 1.75], Attack3: ['Attack3', 0.5, 2.3], Punch2: ['Punch2', 0.6, 2.2], Kick: ['Kick', 0.3, 1.7], Kick2: ['Kick2', 0.55, 2], Headbutt: ['Headbutt', 0.2, 1.8], NeckBite: ['NeckBite', 0.5, 3.2], Scream: ['Scream', 0.3, 2.3],
  BiteUp: ['Bite', 4.7, 6.5], Stagger: ['Stumble', 0.2, 1.9], Stumble: ['Stumble', 1.9, 3.87], StandUp2: ['StandUp2', 0, 4], StandUp3: ['StandUp3', 0, 3.4], Turn: ['Turn', 0.7, 2.2], Trans2: ['Trans2', 0, 5], Death: ['Death', 0.15, 2.5], Dying: ['Dying', 0.2, 3.1] };
// Angriffe: [Tempo, Treffer nach s, Ende nach s, Schaden]
const ZATK = { AttackL1: [1.2, 0.35, 0.95, 4], AttackL2: [1.2, 0.4, 0.95, 4], AttackL3: [1.2, 0.52, 0.98, 4], AttackR1: [1.2, 0.33, 0.95, 4], AttackR2: [1.2, 0.33, 0.95, 4], AttackR3: [1.2, 0.33, 0.95, 4], AttackBite: [1.4, 0.54, 1, 6], BerserkAttack: [1.5, 0.5, 1.2, 6],
  AttackDestroyLow1: [1.4, 0.4, 0.92, 4], AttackDestroyLow2: [1.4, 0.55, 0.92, 4], CrawlAttackL: [1.2, 0.5, 0.82, 4], CrawlAttackR: [1.2, 0.58, 0.82, 4],
  Attack: [1.6, 0.45, 0.87, 4], Attack2: [1.2, 0.36, 0.85, 4], Attack3: [2, 0.48, 0.9, 5], Punch2: [1.5, 0.45, 1.05, 4], Kick: [1.3, 0.44, 1.05, 4], Kick2: [1.4, 0.46, 1.03, 5], Headbutt: [1.5, 0.47, 1.05, 4], NeckBite: [2, 0.55, 1.33, 6], Bite2: [1.9, 0.42, 1.05, 4] };
// Natürliches Tempo der Gangarten in m/s: danach richtet sich die Abspielgeschwindigkeit, damit die Füße nicht rutschen. Die neuen bringen ihr Tempo selbst mit (v).
const ZGAIT = { RunOld: 2.65, RunCrawl: 1.97, WalkOld1: 0.29, WalkOld2: 0.48, WalkOld3: 0.29, CrawlOld: 0.37, CrawlLeftHand: 0.55, CrawlRightHand: 0.55 }, ZUP = /^Idle[56]$/, ZLOW = /^(Crawl|RunCrawl|Bite|Bite2|BiteUp|StandUp|Stumble$|Injury[LR]LegDestroy)/;
// Lauftempo im Spiel: [von, bis]
const ZSPEED = { Run1: [3, 3.8], Run2: [2.7, 3.4], Run3: [2.9, 3.6], Run4: [3, 3.8], RunFast1: [3.8, 4.6], RunFast2: [3.8, 4.6], RunFast3: [3.8, 4.5], RunFast4: [3.4, 4.1], Sprint1: [4.6, 5.4], Sprint2: [4.6, 5.4], RunOld: [3.4, 4.4] };
// zu jeder Gangart das Spiegelbild (Endung m), so wiederholt sich in einer Gruppe nichts
const ZMIRROR = /^(Run\w+|Sprint\d|Walk\w+|Crawl(1|2|Old|LeftHand|RightHand)|LookIdle\d|Attack[LR]\d|BerserkAttack)$/, zBase = n => n.replace(/m$/, '');
const ZFOOT = {}, zCyc = n => /^Sprint/.test(n) ? 2 : 1;                       // wann der linke Fuß vorn ist, Doppelschritte je Durchlauf
const zNames = l => [...l, ...l.map(n => n + 'm')], ZCRAWLS = zNames(['Crawl1', 'Crawl2', 'CrawlLeftHand', 'CrawlRightHand', 'CrawlOld']);
// Jeder Zombie bekommt einen festen Satz, dessen Körperhaltung zusammenpasst (gemessen an Rücken, Kopf und Armen):
// i = stehen, w = umherschlurfen, s = anlaufen, r = verfolgen, a = zuschlagen
const ZFAST = [
  { i: ['Idle1', 'LookIdle2'], w: 'Walk3', s: 'Run1', r: 'RunFast1', a: ['AttackR1', 'AttackL2', 'AttackR2'] },
  { i: ['Idle1'], w: 'WalkSlow4', s: 'Run4', r: 'RunFast2', a: ['AttackR3', 'AttackL1', 'AttackR2', 'AttackBite'] },
  { i: ['Idle1', 'LookIdle2'], w: 'WalkSlow2', s: 'Run4', r: 'RunFast3', a: ['AttackR3', 'AttackR2', 'AttackL1'] },
  { i: ['Idle', 'Idle3'], w: 'Walk4', s: 'Run4', r: 'RunFast4', a: ['AttackL2', 'AttackR2', 'AttackR1'] },
  { i: ['Idle', 'Idle3'], w: 'Walk3', s: 'Run3', r: 'RunFast1', a: ['AttackR1', 'AttackL2', 'BerserkAttack', 'Kick'] },
  { i: ['Idle1', 'LookIdle2'], w: 'WalkSlow1', s: 'Run2', r: 'RunFast2', a: ['AttackL2', 'AttackR2', 'AttackL1'] },
  { i: ['LookIdle1', 'LookIdle2'], w: 'WalkOld2', s: 'RunOld', r: 'Sprint1', a: ['BerserkAttack', 'Attack3'] },
  { i: ['LookIdle2', 'Idle4'], w: 'Walk2', s: 'RunOld', r: 'Sprint2', a: ['BerserkAttack', 'Kick', 'Attack3', 'NeckBite'] }];
const ZSLOW = [
  { i: ['Idle1', 'LookIdle1'], w: 'WalkSlow3', r: 'WalkFast1', a: ['AttackL1', 'AttackR3', 'AttackBite'] },
  { i: ['Idle1', 'LookIdle2'], w: 'WalkSlow1', r: 'WalkFast4', a: ['AttackR3', 'AttackL1', 'AttackR2'] },
  { i: ['LookIdle1', 'LookIdle2'], w: 'Walk1', r: 'WalkFast2', a: ['AttackR3', 'AttackL1', 'AttackL3'] },
  { i: ['LookIdle2', 'LookIdle3', 'Idle2', 'Idle3'], w: 'Walk2', r: 'WalkFast3', a: ['AttackL3', 'AttackR3', 'NeckBite', 'Attack', 'Punch2'] },
  { i: ['Idle1'], w: 'WalkSlow2', r: 'WalkSlow4', a: ['AttackR2', 'AttackL2', 'AttackR3'] },
  { i: ['Idle', 'Idle3'], w: 'WalkSlow4', r: 'Walk4', a: ['NeckBite', 'AttackL3', 'Headbutt', 'Attack2'] },
  { i: ['LookIdle2', 'Idle4', 'Idle5', 'Idle6'], w: 'WalkOld1', r: 'WalkOld2', a: ['Attack3', 'Kick2', 'Headbutt'] }];
// reihum ziehen statt würfeln: erst wenn alle dran waren, kommt eine Gangart wieder
const zBags = {}; function zBag(k, l) { let b = zBags[k]; if (!b || !b.length) { b = zBags[k] = l.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } } return b.pop(); }
function zombieMirror(A) {
  const other = b => b.endsWith('_l') ? b.slice(0, -1) + 'r' : b.endsWith('_r') ? b.slice(0, -1) + 'l' : b;
  for (const n of Object.keys(A)) {
    const a = A[n]; if (a.v && !ZGAIT[n]) ZGAIT[n] = a.v; if (a.f !== undefined) { ZFOOT[n] = a.f; ZFOOT[n + 'm'] = (a.f + 0.5) % 1; } if (!ZMIRROR.test(n)) continue; const o = { d: a.d, n: a.n, q: {}, p: a.p.map((v, i) => i % 3 ? v : -v) };
    for (const b in a.q) o.q[b] = a.q[other(b)].map((v, i) => (i & 3) === 1 || (i & 3) === 2 ? -v : v); A[n + 'm'] = o; if (ZGAIT[n]) ZGAIT[n + 'm'] = ZGAIT[n]; if (ZATK[n]) ZATK[n + 'm'] = ZATK[n];
  }
}
// Bewegungsdaten → Clip; root = Knochen, der auch seine Lage ändert
const animClip = (name, a, root) => { const t = Array.from({ length: a.n }, (_, i) => a.d * i / (a.n - 1)), tr = [new THREE.VectorKeyframeTrack(root + '.position', t, a.p.map(v => v / 1e4))]; for (const b in a.q) tr.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', t, a.q[b].map(v => v / 1e4))); return new THREE.AnimationClip(name, a.d, tr); };
function zombieClips(A) {
  // Spezial-Infizierte: Bewegungen aus dem neuen Paket dazu. Weberin und Fesselmann schauen im Modell zur Seite, hier werden sie nach vorn gedreht.
  for (const k of ['weaver', 'dragger', 'brute', 'wrapper']) { const g = gltfs[k], S = A['#' + k]; delete A['#' + k]; if (!g) continue; if (k === 'weaver' || k === 'dragger') g.scene.rotation.y = -Math.PI / 2; if (S) for (const n in S) g.animations.push(animClip(n, S[n], k === 'brute' || k === 'weaver' ? 'pelvis' : 'hips')); }
  for (const [n, [q, a, b]] of Object.entries({ ...ZCUT })) { const s = A[q].src || A[q], st = s.d / (s.n - 1), i = Math.round(a / st), j = Math.min(s.n - 1, Math.round(b / st)), o = { d: (j - i) * st, n: j - i + 1, p: s.p.slice(i * 3, j * 3 + 3), q: {}, src: s }; for (const k in s.q) o.q[k] = s.q[k].slice(i * 4, j * 4 + 4); A[n] = o; }
  zombieMirror(A);
  const clips = Object.entries(A).map(([name, a]) => animClip(name, a, 'pelvis'));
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
    // Schnelle (rennen, auf allen vieren hetzen) und langsame (schlurfen, kriechen)
    this.gait = r < (h ? 0.55 : 0.42) ? 'run' : r < (h ? 0.62 : 0.48) ? 'four' : r < (h ? 0.96 : 0.92) ? 'slow' : 'crawl';
    const fast = this.gait === 'run' || this.gait === 'four', S = zBag(fast ? 'fast' : 'slow', fast ? ZFAST : ZSLOW), M = zufall() < 0.5, side = n => M && ZMIRROR.test(n) ? n + 'm' : n;
    this.idles = S.i.map(side); this.hitsA = S.a.map(side); this.fast = fast; c.idle = pick(this.idles); c.walkA = side(S.w); c.runA = side(S.r); c.startA = S.s ? side(S.s) : null;
    if (this.gait === 'run') c.run = rnd(...ZSPEED[S.r]);
    if (this.gait === 'four') { c.runA = side('RunCrawl'); c.startA = null; c.run = rnd(3.6, 4.6); }
    if (this.gait === 'slow') { c.run = ZGAIT[c.runA] * (S.r === 'WalkOld2' ? rnd(1.4, 1.6) : rnd(1, 1.2)); c.cool = 0.8; }
    // Haltung, wenn er in der Verfolgung stehen bleibt
    c.still = this.gait === 'four' ? 'CrawlIdle' : this.idles[0]; this.spd = this.sm = 0; this.gaitT = 0; this.blockT = 0;
    if (this.gait === 'crawl') this.toCrawl();
    c.walkRate = this.gait === 'crawl' ? 1 : ZGAIT[c.walkA] > 0.6 ? rnd(0.85, 1.1) : rnd(1.2, 1.5); c.walk = ZGAIT[c.walkA] * c.walkRate; this.act = null; this.pose = '';
    this.horde = !!opts.horde; this.enter = opts.enter || null; this.wpT = 0; this.off0 = rnd(-0.5, 0.5);
    this.model.traverse(o => { if (o.name === 'head') this.headB = o; else if (o.name === 'pelvis') this.pelB = o; else if (o.name === 'neck_01') this.neckB = o; else if (o.name === 'calf_l') this.legL = o; else if (o.name === 'calf_r') this.legR = o; });
    if (this.state !== 'gone') { if (this.horde) this.startChase(); else if (!opts.net) this.settle(); }
  }
  toCrawl() { const c = this.cfg; this.gait = 'crawl'; c.runA = c.walkA = zBag('crawl', ZCRAWLS); c.idle = c.still = 'CrawlIdle'; c.startA = null; c.run = Math.max(0.6, ZGAIT[c.runA] * rnd(1.1, 1.4)); this.fast = false; c.walkRate = 1; c.walk = ZGAIT[c.runA]; }
  // Ausgangslage: liegt am Boden, frisst, krümmt sich oder steht einfach da
  settle() {
    const r = zufall(), c = this.cfg; this.cur = null;
    if (this.gait === 'crawl') this.play(c.idle, 0, rnd(0.6, 1));
    else if (r < 0.12) { this.pose = 'lie'; this.riseA = pick(['StandUp', 'StandUp2', 'StandUp3']); this.play(this.riseA, 0, 0, true); }
    else if (r < 0.24) { this.pose = 'feed'; this.play('Bite2', 0, rnd(0.8, 1.1)); }
    else if (r < 0.32) { this.pose = 'pain'; this.play('Agony', 0, rnd(0.85, 1.1)); }
    else this.play(c.idle, 0, rnd(0.7, 1));
    if (this.pose !== 'lie') this.cur.time = rnd(0, 2);
  }
  // jede Schleife an einer anderen Stelle beginnen, sonst laufen alle im Gleichschritt
  // von einer Gangart in die andere geht es im selben Schritt weiter: linker Fuß bleibt linker Fuß
  play(name, fade, scale, once) {
    const v = this.cur, vn = this.an && this.an[0], vt = v ? v.time / v.getClip().duration : 0; super.play(name, fade, scale, once); if (once || !this.cur || this.cur === v) return;
    const d = this.cur.getClip().duration, a = ZFOOT[vn], b = ZFOOT[name]; this.cur.time = d * (v && a !== undefined && b !== undefined ? ((b + vt * zCyc(vn) - a + 4) / zCyc(name)) % 1 : zufall());
  }
  // Gangart passend zum wirklichen Tempo: anlaufen, dann rennen; wer nicht weiterkommt, bleibt stehen, statt auf der Stelle zu laufen
  pace(dt, neu) {
    const c = this.cfg, an = this.an ? this.an[0] : ''; this.gaitT -= dt; if (this.sm < 0.25) this.blockT += dt; else if (this.sm > 0.5) this.blockT = 0;
    let n = c.runA; if (c.startA && this.spd < c.run * (an === c.runA ? 0.5 : 0.68)) n = c.startA; if (this.blockT > 0.45 && !neu) n = c.still;
    if (n === c.still) { if (an !== n && this.gaitT <= 0) { this.play(n, 0.3, 1); this.gaitT = 0.35; } return; }
    const g = n === an || neu || this.gaitT <= 0 ? n : an, v = Math.max(neu && this.fast ? 1.2 : 0, this.enter ? this.sm : Math.min(this.spd, this.sm + 0.9)); if (!ZGAIT[g]) return; if (g !== an) this.gaitT = 0.35;
    this.play(g, neu ? 0.22 : 0.3, THREE.MathUtils.clamp(v / ZGAIT[g], 0.6, g.startsWith('RunCrawl') ? 2.2 : 1.6));
  }
  low() { return ZLOW.test(this.an ? this.an[0] : ''); }
  hitCenter(out) { return this.low() ? out.set(this.pos.x, this.pos.y + 0.4, this.pos.z) : super.hitCenter(out); }
  // stehen bleiben: anders dastehen, sich aufrichten oder am Boden etwas fressen
  rest(walked) {
    const c = this.cfg; if (this.gait === 'crawl') return this.play(c.idle, 0.4, rnd(0.6, 1)); const up = this.an && ZUP.test(this.an[0]), idle = () => this.play(c.idle, 0.4, 0.9); c.idle = pick(this.idles);
    if (zufall() < 0.3 && !up) return this.doAct(pick(['LookF', 'LookL', 'LookR']), rnd(0.9, 1.2), idle, { fade: 0.35 });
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
    if (this.gait !== 'crawl' && !this.stun) { if (this.an && ZUP.test(this.an[0])) return this.doAct('Trans', 1.6, go); if (first && zufall() < (this.fast ? 0.35 : 0.1)) return this.doAct('Scream', 1.6, go); }
    go();
  }
  // hinfallen und wieder hochkommen
  fall(v = 0) { this.state = 'chase'; this.t = 0; this.doAct('Stumble', 1.7, () => this.doAct('StandUp3', 1.9, () => this.startChase(), { fade: 0.25 }), { v }); }
  // nah: bleibt zwischen zwei Schlägen vor einem stehen
  startChase(nah) { const c = this.cfg; this.act = null; this.pose = ''; this.state = 'chase'; this.t = 0; this.lostT = 0; this.blockT = 0; if (this.enter) this.spd = this.sm = c.run; if (nah) { this.blockT = 1; this.spd = this.sm = 0; this.play(c.still, 0.25, 1.15); } else this.pace(0, true); }
  hear(p, r) { if (this.state === 'chase' || this.state === 'attack' || !this.alive()) return; if (this.pos.distanceTo(p) < r * 0.75) this.alert(); }
  // wer einen Spieler sieht, reißt die Nachbarn mit
  alert() {
    if (!this.alive() || this.state === 'chase' || this.state === 'attack') return; this.wake(true); let n = 0;
    for (const m of monsters) if (m !== this && m.cfg.z && m.alive() && m.state !== 'chase' && m.state !== 'attack' && n < 4 && m.pos.distanceTo(this.pos) < 6) { n++; m.wake(); }
  }
  // Kopf vor Körper: { d, head }
  rayHit(r) {
    this.part = ''; if (!this.headB) return null; const hd = this.headB.getWorldPosition(_h1); hd.y += 0.09; const h = r.distanceSqToPoint(hd);
    if (h < 0.0225) return { d: hd.distanceTo(r.origin), head: true };
    const pe = this.pelB.getWorldPosition(_h2), nk = this.neckB.getWorldPosition(_h3); if (r.distanceSqToSegment(pe, nk, null, null) < 0.085) return { d: pe.distanceTo(r.origin), head: false };
    for (const l of [this.legL, this.legR]) if (r.distanceSqToSegment(pe, l.getWorldPosition(_h3), null, null) < 0.02) { this.part = l === this.legL ? 'L' : 'R'; return { d: pe.distanceTo(r.origin), head: false }; }
    return null;
  }
  // Zucken je nach getroffener Stelle
  hitAnim() { if (this.gait === 'crawl') return pick(['CrawlInjury1', 'CrawlInjury2']); if (this.low()) return null; if (this.part) return 'Injury' + this.part + 'LegHit' + (1 + (zufall() * 3 | 0)); const r = zufall(); return r < 0.4 ? 'InjuryBodyHit' + (1 + (zufall() * 4 | 0)) : r < 0.75 ? 'Injury' + pick(['L', 'R']) + 'ArmHit' + (1 + (zufall() * 3 | 0)) : r < 0.85 ? 'InjuryHeadHit2' : pick(['Hit', 'Hit2', 'Stagger']); }
  damage(n, shot, dir, power) { this.cfg.hit = this.hitAnim(); if (this.alive() && this.act && !this.low() && !(MP.on && !MP.host)) this.act = null; this.headKill = n >= 2; if (shot && !MP.fromNet && n >= 4.5) { play3D(this.group, 'bones_breaking_1', 0.9, 4, 1.2); if (this.headB) { spawnBlood(this.headB.getWorldPosition(new THREE.Vector3())); } } super.damage(n, shot, dir, power);
    // ins Bein geschossen: knickt manchmal weg und kriecht weiter
    if (shot && this.part && this.alive() && !(MP.on && !MP.host) && (this.gait === 'run' || this.gait === 'slow') && !this.enter && !this.climb && zufall() < 0.45) { const p = this.part; this.toCrawl(); this.stun = 0; this.wasStun = false; this.pose = ''; this.state = 'chase'; this.t = 0; this.doAct('Injury' + p + 'LegDestroy', 1.5, () => this.startChase(), { fade: 0.08 }); }
  }
  shoved(dir) {
    const own = !MP.on || MP.host, low = this.low(); this.part = ''; this.cfg.hit = this.hitAnim();
    if (own && this.pose) { this.knock(dir, 3); play3D(this.group, 'blunt_hit_body', 1, 3); if (MP.on && !MP.fromNet) mpEv('v', this.nid || 0, Math.round(dir.x * 100), Math.round(dir.z * 100)); return this.alert(); }
    const act = this.act; super.shoved(dir); if (!own || !this.alive()) return; if (low) { this.act = act; if (!act) this.play(this.cfg.runA, 0.1, 0.4); return; }
    this.act = null; if (zufall() < 0.35) { this.stun = 0; this.wasStun = false; this.fall(); }
  }
  // manche brechen in Ruhe zusammen, die anderen übernimmt sofort die Physik
  die() {
    const crawl = this.gait === 'crawl', fx = Math.sin(this.dir), fz = Math.cos(this.dir), h = this.hitDir, back = h && h.x * fx + h.z * fz > 0.2, N = navFor(this.pos), free = a => N && navLine(N, this.pos.x, this.pos.z, this.pos.x + Math.sin(this.dir + a) * 0.9, this.pos.z + Math.cos(this.dir + a) * 0.9, this.pos.y);
    if (!crawl && this.low() || this.act || this.enter || this.climb || (this.hitPow || 0) > 4 || zufall() > 0.7 || !free(0) || !free(Math.PI)) return super.die();
    const P = this.part, n = crawl ? pick(['CrawlDeath1', 'CrawlDeath2', 'CrawlDeath3']) : this.headKill ? 'DeathHead' + (1 + (zufall() * 4 | 0)) : P ? pick(P === 'L' ? ['DeathLLeg1'] : ['DeathRLeg1', 'DeathRLeg2']) : pick(['DeathBody1', 'DeathBody2', 'DeathBody3', 'DeathLArm1', 'DeathLArm2', 'DeathRArm1', 'DeathRArm2', back ? 'Dying' : 'Death']);
    this.state = 'dead'; this.t = 0; this.doAct(n, n === 'DeathBody2' || P && !crawl ? 1.8 : 1.35, () => { this.dead = new Ragdoll(this, null, 0); }, { fade: 0.1 }); if (this.opts.onDeath) this.opts.onDeath(this);
  }
  sink(dt) { if (this.state !== 'dead' || !this.act) return; this.mixer.update(dt); this.move(0, dt); this.act.t -= dt; if (this.act.t <= 0) { const f = this.act.then; this.act = null; f(); } }
  follow(target, speed, dt) {
    const N = navFor(this.pos), pp = target; if (this.enter) { this.sm = speed; this.pace(dt); }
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
    const turn = this.face(this.wp || pp, dt, speed > 3 ? 10 : 4), x = this.pos.x, z = this.pos.z; const want = turn > 1.3 ? speed * 0.35 : !this.wp && distY(pp, this.pos) < 1 ? 0 : speed; this.spd += THREE.MathUtils.clamp(want - this.spd, -9 * dt, 5.5 * dt); speed = this.spd; this.move(speed, dt);
    // Abstand halten, sonst stehen alle in einem Punkt
    for (const m of monsters) { if (m === this || !m.cfg.z || !m.alive()) continue; const dx = this.pos.x - m.pos.x, dz = this.pos.z - m.pos.z, d = dx * dx + dz * dz; if (d < 0.5 && d > 1e-5) { const l = Math.sqrt(d), k = (0.71 - l) * Math.min(1, dt * 6) / l; this.pos.x += dx * k; this.pos.z += dz * k; } }
    const way = Math.hypot(this.pos.x - x, this.pos.z - z); this.sm += (Math.min(way / Math.max(dt, 1e-3), 6) - this.sm) * Math.min(1, dt * 8); this.pace(dt);
    if (way < speed * dt * 0.2) { this.stuckT += dt; if (this.stuckT > 0.7) { this.stuckT = 0; this.dir += rnd(-1.6, 1.6); this.wpT = 0.3; } } else this.stuckT = Math.max(0, this.stuckT - dt);
    return false;
  }
  update(dt) {
    if (this.state === 'gone' || this.state === 'dead') return; const c = this.cfg, pp = player.pos, dist = distY(pp, this.pos), dy = Math.abs(pp.y - this.pos.y);
    if (dist < 60 || this.state === 'chase') this.mixer.update(dt); this.t += dt; this.cool -= dt; this.stun = Math.max(0, this.stun - dt);
    doorPush(this, dt);
    // hämmert auf die geschlossene Tür ein
    if (this.doorT > 0) { this.doorT -= dt; if (this.state === 'chase' && !this.act && !(this.stun > 0)) { if (this.gait !== 'crawl' && this.gait !== 'four') { this.doorA = (this.doorA || 0) - dt; if (this.doorA <= 0) { const n = 'AttackDestroy' + (1 + (zufall() * 4 | 0)); this.play(n, 0.15, 1.35, true); this.doorA = this.cur.getClip().duration / 1.35; } } this.move(0, dt); if (this.doorT <= 0) { this.doorA = 0; this.startChase(); } return; } }
    if (this.act) { const a = this.act; a.t -= dt; a.v *= Math.exp(-dt * 2.5); if (a.turn) { this.dir += a.turn * dt; this.group.rotation.y = this.dir; } this.spd = this.sm = a.v; this.move(a.v, dt); if (a.t <= 0) { this.act = null; a.then(); } return; }
    if (this.stun > 0) { this.spd = this.sm = 0; this.move(0, dt); this.wasStun = true; return; }
    if (this.wasStun) { this.wasStun = false; if (this.state === 'idle') this.play(c.idle, 0.2, 0.9); else this.startChase(); }
    switch (this.state) {
      case 'chase':
        { const L = this.lure = lureFor(this); if (L) { this.lostT = 0; if (L.p.distanceTo(this.pos) < 1.2) { this.face(L.p, dt); this.move(0, dt); if (this.gait === 'run' && this.an[0] !== 'Agony') this.play('Agony', 0.2, 1.3); } else { if (this.an && this.an[0] === 'Agony') this.startChase(); this.follow(L.p, c.run * 1.1, dt); } return; } if (this.an && this.an[0] === 'Agony') this.startChase(); }
        if (this.blind) { this.spd = this.sm = 0; this.pace(dt); this.move(0, dt); return; } this.follow(pp, c.run, dt);
        if (this.gait === 'run' && !this.enter && dist > 6 && dist < 25 && zufall() < dt * 0.018) return this.fall(c.run);          // stolpert im Lauf
        if (!this.enter && dist < c.range && dy < 1.5 && this.cool <= 0 && attackers(this) < 5) { this.state = 'attack'; this.t = 0; this.hitDone = false; const n = this.gait === 'crawl' ? pick(['CrawlAttackL', 'CrawlAttackR']) : this.gait === 'four' ? 'Bite2' : pp === player.pos && (player.down || player.crouch) && zufall() < 0.7 ? pick(['AttackDestroyLow1', 'AttackDestroyLow2']) : pick(this.hitsA), q = this.gait === 'slow' ? 0.82 : 1, A = ZATK[n]; this.atk = [A[0] * q, A[1] / q, A[2] / q, A[3]]; this.play(n, 0.16, this.atk[0], true); }
        // abgehängt oder unerreichbar: verschwindet, wenn niemand hinsieht
        this.lostT = dist > 45 || this.far >= 1e9 ? this.lostT + dt : 0; if (this.lostT > 10 && (dist > 60 || blocked(camera.position, this.hitCenter(_h1)))) this.remove();
        return;
      case 'attack':
        this.face(pp, dt, 6); this.spd += THREE.MathUtils.clamp((this.t < this.atk[1] && dist > 0.95 ? Math.min(1.2, c.run) : 0) - this.spd, -11 * dt, 5 * dt); this.sm = this.spd; this.move(dist > 0.8 ? this.spd : 0, dt);
        if (!this.hitDone && this.t > this.atk[1]) { this.hitDone = true; if (dist < c.range + 0.45 && dy < 1.5) hurtPlayer(this.atk[3], c.why, this.kind, this); }
        if (this.t > this.atk[2]) { this.startChase(dist < 1.35 && dy < 1.5); this.cool = c.cool * rnd(0.7, 1.6); }
        return;
      default:
        this.senseT = (this.senseT || rnd(0, 0.4)) - dt; if (this.senseT <= 0) { this.senseT = 0.35; if (!this.blind && (this.pose === 'lie' || this.pose === 'feed' ? dist < (player.crouch ? 2 : 4.2) && dy < 2 : dist < 2.2 && dy < 2 || this.sees())) return this.alert(); }
        // schlurft langsam in der Nähe herum
        if (this.pose) { this.move(0, dt); return; }
        this.waitT -= dt; if (this.waitT <= 0) {
          this.waitT = rnd(4, 10); const N = navFor(this.pos), a = rnd(0, 6.28), x = this.home.x + Math.cos(a) * rnd(1, 3.5), z = this.home.z + Math.sin(a) * rnd(1, 3.5), was = this.walkTo;
          this.walkTo = !was && N && navLine(N, this.pos.x, this.pos.z, x, z, this.pos.y) ? new THREE.Vector3(x, 0, z) : null;
          if (this.walkTo) { const go = () => { if (this.walkTo) this.play(c.walkA, 0.3, c.walkRate); }, w = Math.atan2(x - this.pos.x, z - this.pos.z) - this.dir, d = Math.atan2(Math.sin(w), Math.cos(w)); if (this.gait !== 'crawl' && Math.abs(d) > 0.6) { const g = Math.abs(d); this.doAct((d > 0 ? 'TurnL' : 'TurnR') + (g > 2.3 ? 180 : g > 1.1 ? 90 : 45), 1, go, { turn: d, fade: 0.25 }); } else go(); }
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
    else if (neu && st === 'attack' && ZATK[an]) { zSay(m, /Bite/.test(an) ? 'zs_biss' : 'zs_hieb', 1.25, 2, 4); m.vT = rnd(1, 2.5); }
    m.vT -= dt;
    if (m.vT < 0) { const jagd = act || m.enter; m.vT = jagd ? rnd(1.6, 4.5) : m.pose === 'feed' ? rnd(1.8, 4) : rnd(4, 11); if (jagd) zSay(m, 'zs_jagd', 1.25, 1, 4.5); else zSay(m, m.pose === 'feed' ? 'zs_biss' : 'zs_ruhe', m.pose === 'feed' ? 1.1 : 1, 0, 2.8); }
    // Schritte im Takt der Beine
    if (d > 16 || !m.cur) continue; const run = /^(Run|Sprint)/.test(an), walk = /^(Walk|Crawl(1|2|Old|Left|Right))/.test(an); if (!run && !walk) { m.vst = -1; continue; }
    const k = /^Sprint/.test(an) ? 4 : 2, s = Math.floor(m.cur.time / m.cur.getClip().duration * k); if (s === m.vst) continue; const first = m.vst === -1 || m.vst === undefined; m.vst = s; if (first || ++steps > 3) continue;
    const P = ZSTEP[zone] || ['footstep_concrete_a_', 4], low = /Crawl/.test(an), hink = /Slow|Old/.test(an) && s % 2 === 0;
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
