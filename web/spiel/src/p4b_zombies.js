
// ================================================================ ZOMBIES UND HORDEN
// Treffer: 2 Schüsse in den Körper oder 1 in den Kopf (hp 2, Körper = 1 Schaden, Kopf = alles)
const ZKINDS = ['z_man', 'z_woman', 'z_cop', 'z_nurse', 'z_mech', 'z_haz'];
{ const base = { z: true, radius: 0.32, hitR: 0.5, hp: 2, walk: 0.55, run: 4.7, idle: 'Idle', walkA: 'Walk2', runA: 'Run', atk: ['Attack2'], hit: 'Hit', walkRate: 1.1, runRate: 1.75, range: 1.45, hitT: 0.36, endT: 0.85, dmg: 4, cool: 0.35, sight: 17,
    voices: ['zombie_roar_2', 'monster_1', 'unknown_entity_1'], roar: 'zombie_roar_1', why: 'Die Infizierten haben dich überrannt.' };
  for (const [k, h] of [['z_man', 1.76], ['z_woman', 1.68], ['z_cop', 1.84], ['z_nurse', 1.69], ['z_mech', 1.8], ['z_haz', 1.85]]) { MCFG[k] = { ...base, h }; SCARE[k] = { anim: 'Attack2', rate: 1, height: h, dist: 0.7, at: 0.2 }; } }
const mkMon = (kind, pos, opts) => MCFG[kind].z ? new Zombie(kind, pos, opts) : new Monster(kind, pos, opts);
// Bewegungen gelten für alle Figuren gemeinsam (gleiches Skelett)
function zombieClips(A) {
  const clips = Object.entries(A).map(([name, a]) => { const t = Array.from({ length: a.n }, (_, i) => a.d * i / (a.n - 1)), tr = [new THREE.VectorKeyframeTrack('pelvis.position', t, a.p.map(v => v / 1e4))]; for (const b in a.q) tr.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', t, a.q[b].map(v => v / 1e4))); return new THREE.AnimationClip(name, a.d, tr); });
  for (const k of ZKINDS) if (gltfs[k]) { gltfs[k].animations = clips; gltfs[k].scene.traverse(o => { if (o.isMesh) o.material.side = THREE.FrontSide; }); }
}

// ---------- Fließfeld: ein Weg-Raster je Ziel für alle Zombies gemeinsam (statt einer Wegsuche je Zombie)
const flows = new Map(), FB = Array.from({ length: 8 }, () => []);
function flowTo(N, key, p) {
  let F = flows.get(key); const now = performance.now();
  if (F && F.N === N && now - F.t < 450) return F;
  if (F && F.N === N && now - F.t < 2500 && Math.hypot(F.x - p.x, F.z - p.z) < 0.8) return F;
  if (!F || F.N !== N) flows.set(key, F = { N, d: new Int32Array(N.g.length) });
  F.t = now; F.x = p.x; F.z = p.z; const d = F.d, nx = N.nx, nz = N.nz, g = N.g, h = N.h; d.fill(1e9);
  const s = nearestFree(N, navIdx(N, p.x, p.z)); if (s < 0) return F; for (const b of FB) b.length = 0; d[s] = 0; FB[0].push(s);
  const max = 75 / N.cs * 5;
  for (let c = 0, idle = 0; idle < 8 && c < max; c++) {
    const b = FB[c & 7]; if (!b.length) { idle++; continue; } idle = 0;
    for (let q = 0; q < b.length; q++) { const k = b[q]; if (d[k] !== c) continue; const i = k % nx, j = (k / nx) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const a = i + di, e = j + dj; if (a < 0 || e < 0 || a >= nx || e >= nz) continue; const m = e * nx + a; if (!g[m] || h && h[k] - h[m] > 0.7) continue; if (di && dj && (!g[j * nx + a] || !g[e * nx + i])) continue; const v = c + (di && dj ? 7 : 5); if (v < d[m]) { d[m] = v; FB[v & 7].push(m); } } }
    b.length = 0;
  }
  return F;
}
const cellPos = (N, k) => new THREE.Vector3(N.x0 + (k % N.nx + 0.5) * N.cs, N.h ? N.h[k] : groundY(N.x0 + (k % N.nx + 0.5) * N.cs, N.z0 + (((k / N.nx) | 0) + 0.5) * N.cs), N.z0 + (((k / N.nx) | 0) + 0.5) * N.cs);

const _h1 = new THREE.Vector3(), _h2 = new THREE.Vector3(), _h3 = new THREE.Vector3();
// höchstens fünf schlagen gleichzeitig zu, die anderen drängeln
const attackers = z => { let n = 0; for (const m of monsters) if (m !== z && m.state === 'attack' && m.cfg.z && m.tg === z.tg) n++; return n; };
class Zombie extends Monster {
  constructor(kind, pos, opts = {}) {
    super(kind, pos, opts); this.cfg.run *= opts.net ? 1 : rnd(0.88, 1.12); this.runA = Math.random() < 0.5 ? 'Run' : 'Run2'; this.cfg.runA = this.runA; this.cfg.idle = Math.random() < 0.5 ? 'Idle' : 'Idle2'; this.cfg.walkA = Math.random() < 0.5 ? 'Walk' : 'Walk2'; this.cfg.walkRate = this.cfg.walkA === 'Walk' ? 1.7 : 1.1;
    this.horde = !!opts.horde; this.enter = opts.enter || null; this.wpT = 0; this.off0 = rnd(-0.5, 0.5);
    this.model.traverse(o => { if (o.name === 'head') this.headB = o; else if (o.name === 'pelvis') this.pelB = o; else if (o.name === 'neck_01') this.neckB = o; else if (o.name === 'calf_l') this.legL = o; else if (o.name === 'calf_r') this.legR = o; });
    if (this.state !== 'gone') { if (this.horde) this.startChase(); else if (this.cur) { this.cur = null; this.play(this.cfg.idle, 0, rnd(0.7, 1)); this.cur.time = rnd(0, 3); } }
  }
  startChase() { this.state = 'chase'; this.t = 0; this.lostT = 0; this.play(this.cfg.runA, 0.15, 1.75 * this.cfg.run / 4.7); }
  hear(p, r) { if (this.state === 'chase' || this.state === 'attack' || !this.alive()) return; if (this.pos.distanceTo(p) < r * 0.75) this.alert(); }
  // wer einen Spieler sieht, reißt die Nachbarn mit
  alert() {
    if (!this.alive() || this.state === 'chase' || this.state === 'attack') return; play3D(this.group, this.cfg.roar, 1.1, 5, rnd(0.9, 1.15)); this.startChase(); let n = 0;
    for (const m of monsters) if (m !== this && m.cfg.z && m.alive() && m.state !== 'chase' && m.state !== 'attack' && n < 4 && m.pos.distanceTo(this.pos) < 6) { n++; m.startChase(); }
  }
  // Kopf vor Körper: { d, head }
  rayHit(r) {
    if (!this.headB) return null; const hd = this.headB.getWorldPosition(_h1); hd.y += 0.09; const h = r.distanceSqToPoint(hd);
    if (h < 0.0225) return { d: hd.distanceTo(r.origin), head: true };
    const pe = this.pelB.getWorldPosition(_h2), nk = this.neckB.getWorldPosition(_h3); if (r.distanceSqToSegment(pe, nk, null, null) < 0.085) return { d: pe.distanceTo(r.origin), head: false };
    for (const l of [this.legL, this.legR]) if (r.distanceSqToSegment(pe, l.getWorldPosition(_h3), null, null) < 0.02) return { d: pe.distanceTo(r.origin), head: false };
    return null;
  }
  damage(n, shot, dir, power) { if (shot && !MP.fromNet && n >= 2) { play3D(this.group, 'bones_breaking_1', 0.9, 4, 1.2); if (this.headB) { spawnBlood(this.headB.getWorldPosition(new THREE.Vector3())); } } super.damage(n, shot, dir, power); }
  follow(target, speed, dt) {
    const N = navFor(this.pos), pp = target;
    if (this.enter) {                                                        // kommt über die Böschung aus dem Wald
      const d = this.face(this.enter, dt, 9), e = this.enter; this.pos.x += Math.sin(this.dir) * speed * dt; this.pos.z += Math.cos(this.dir) * speed * dt; const g = groundY(this.pos.x, this.pos.z); this.pos.y += (g - this.pos.y) * Math.min(1, dt * 14); this.vel.set(0, 0, 0);
      if (Math.hypot(e.x - this.pos.x, e.z - this.pos.z) < 0.6) { this.pos.y = Math.max(this.pos.y, g); this.enter = null; } return false;
    }
    this.wpT -= dt;
    if (this.wpT <= 0 || !this.wp) {
      this.wpT = rnd(0.18, 0.3); const dist = Math.hypot(pp.x - this.pos.x, pp.z - this.pos.z);
      if (!N || dist < 1.6 || dist < 14 && navLine(N, this.pos.x, this.pos.z, pp.x, pp.z)) { this.wp = null; this.far = 0; }
      else {
        const F = flowTo(N, MP.tgt || player, pp); let k = nearestFree(N, navIdx(N, this.pos.x, this.pos.z)), best = null; this.far = k < 0 ? 1e9 : F.d[k];
        if (k >= 0 && F.d[k] < 1e9) for (let s = 0; s < 12; s++) { const i = k % N.nx; let b = k, bd = F.d[k]; for (const o of [1, -1, N.nx, -N.nx, N.nx + 1, N.nx - 1, -N.nx + 1, -N.nx - 1]) { const q = k + o; if (q < 0 || q >= F.d.length || Math.abs(q % N.nx - i) > 1 || F.d[q] >= bd || N.h && N.h[q] - N.h[k] > 0.7) continue; if (Math.abs(o) !== 1 && Math.abs(o) !== N.nx && (!N.g[k - i + q % N.nx] || !N.g[q - q % N.nx + i])) continue; b = q; bd = F.d[q]; } if (b === k) break; k = b; const c = cellPos(N, k); if (s && !navLine(N, this.pos.x, this.pos.z, c.x, c.z)) break; best = c; }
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
    if (this.state === 'gone' || this.state === 'dead') return; const c = this.cfg, pp = player.pos, dist = Math.hypot(pp.x - this.pos.x, pp.z - this.pos.z), dy = Math.abs(pp.y - this.pos.y);
    if (dist < 60 || this.state === 'chase') this.mixer.update(dt); this.t += dt; this.cool -= dt; this.stun = Math.max(0, this.stun - dt); this.voiceT -= dt;
    if (this.voiceT < 0) { this.voiceT = rnd(5, 14); if (dist < 30) play3D(this.group, pick(c.voices), this.state === 'chase' ? 0.8 : 0.45, 3, rnd(0.85, 1.2)); }
    if (this.pos.x > 500 && this.pos.x < 900) for (const d of hotel.doors) if (d.open < 0.5 && Math.abs(d.x - this.pos.x) + Math.abs(d.z - this.pos.z) < 1.6) { d.target = 1; d.swing = (d.alongX ? Math.sign(d.z - this.pos.z) : Math.sign(d.x - this.pos.x)) || 1; d.fast = 1; playAt(new THREE.Vector3(d.x, 1.2, d.z), 'heavy_door_open-close_1', 0.8, 3, 1.4); }
    if (this.stun > 0) { this.move(0, dt); this.wasStun = true; return; }
    if (this.wasStun) { this.wasStun = false; if (this.state === 'idle') this.play(c.idle, 0.2, 0.9); else this.startChase(); }
    switch (this.state) {
      case 'chase':
        if (this.blind) { this.move(0, dt); return; } this.follow(pp, c.run, dt);
        if (!this.enter && dist < c.range && dy < 1.5 && this.cool <= 0 && attackers(this) < 5) { this.state = 'attack'; this.t = 0; this.hitDone = false; this.play('Attack2', 0.08, 1.2, true); }
        // abgehängt oder unerreichbar: verschwindet, wenn niemand hinsieht
        this.lostT = dist > 45 || this.far >= 1e9 ? this.lostT + dt : 0; if (this.lostT > 10 && (dist > 60 || blocked(camera.position, this.hitCenter(_h1)))) this.remove();
        return;
      case 'attack':
        this.face(pp, dt, 6); this.move(this.t < c.hitT ? 1.4 : 0, dt);
        if (!this.hitDone && this.t > c.hitT) { this.hitDone = true; if (dist < c.range + 0.45 && dy < 1.5) hurtPlayer(c.dmg, c.why, this.kind, this); }
        if (this.t > c.endT) { this.startChase(); this.cool = c.cool * rnd(0.7, 1.6); }
        return;
      default:
        this.senseT = (this.senseT || rnd(0, 0.4)) - dt; if (this.senseT <= 0) { this.senseT = 0.35; if (!this.blind && (dist < 2.2 && dy < 2 || this.sees())) return this.alert(); }
        // schlurft langsam in der Nähe herum
        this.waitT -= dt; if (this.waitT <= 0) { this.waitT = rnd(3, 9); const N = navFor(this.pos), a = rnd(0, 6.28), x = this.home.x + Math.cos(a) * rnd(1, 3.5), z = this.home.z + Math.sin(a) * rnd(1, 3.5); this.walkTo = !this.walkTo && N && navLine(N, this.pos.x, this.pos.z, x, z) ? new THREE.Vector3(x, 0, z) : null; this.play(this.walkTo ? c.walkA : c.idle, 0.4, this.walkTo ? c.walkRate : 0.9); }
        if (this.walkTo && Math.hypot(this.walkTo.x - this.pos.x, this.walkTo.z - this.pos.z) > 0.4) { this.face(this.walkTo, dt, 2.5); this.move(c.walk, dt); } else { if (this.walkTo) { this.walkTo = null; this.play(c.idle, 0.4, 0.9); } this.move(0, dt); }
    }
  }
}

// ---------- Hordenleitung (nur beim Leiter der Runde)
const horde = { q: 0, acc: 0, next: 0, zone: '', cd: 0, n: 0 };
const HCFG = { yard: [8, 85, 130], forest: [9, 70, 105], bunker: [7, 75, 110], hotel: [5, 110, 160], office: [6, 110, 160], metro: [7, 80, 120], city: [10, 75, 115] };
const hordeAlive = () => { let n = 0; for (const m of monsters) if (m.cfg.z && m.alive() && (m.horde || m.state === 'chase')) n++; return n; };
const squad = () => [player, ...mates()].filter(a => zoneAt(a.pos) === zone || a.pos.x < 200 && player.pos.x < 200);
// Stelle, die niemand sieht, aber von der aus man die Spieler erreicht
function hordeSpot(min = 12, max = 34) {
  const P = squad().map(a => a.pos), T = P.length ? pick(P) : null, N = T && navFor(T); if (!N) return null;
  const F = flowTo(N, 'spawn', T), c0 = min / N.cs * 5, c1 = max / N.cs * 5, seen = p => P.some(q => !blocked(_h1.set(q.x, q.y + 1.5, q.z).clone(), _h2.set(p.x, p.y + 1.1, p.z).clone()));
  if (N === NAV.forest && Math.random() < 0.6) for (let t = 0; t < 24; t++) {
    const a = rnd(0, 6.28), r = rnd(13, 26), x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r; if (z > -30) continue; const d = fd(x, z); if (d < 2.5 || d > 9) continue; const e = fdIn(x, z, 1.1), k = navIdx(N, e.x, e.z); if (k < 0 || !N.g[k] || F.d[k] > c1 * 2 || FFLAT(e.x, e.z)) continue; return { pos: new THREE.Vector3(x, H(x, z), z), enter: new THREE.Vector3(e.x, 0, e.z) };
  }
  let alt = null;
  for (let t = 0; t < 140; t++) { const a = rnd(0, 6.28), r = rnd(min * 0.7, max), k = navIdx(N, T.x + Math.cos(a) * r, T.z + Math.sin(a) * r); if (k < 0 || !N.g[k] || F.d[k] < c0 || F.d[k] > c1) continue; const p = cellPos(N, k); if (P.some(q => q.distanceTo(p) < min * 0.7)) continue; if (!seen(p)) return { pos: p }; if (!alt && P.every(q => q.distanceTo(p) > 18)) alt = p; }
  return alt ? { pos: alt } : null;
}
function callHorde(n, txt) {
  if (MP.on && !MP.host) return; horde.q += Math.round(n * (1 + 0.45 * mates().length)); horde.n++; hordeCry(txt); mpEv('H', txt || '');
}
function hordeCry(txt) {
  const a = rnd(0, 6.28); playAt(new THREE.Vector3(player.pos.x + Math.cos(a) * 14, player.pos.y + 2, player.pos.z + Math.sin(a) * 14), 'zombie_roar_2', 2.2, 9, 0.75); play('monster_approaching_distant_1', 0.8); setTimeout(() => play('sfx_stinger_mx_2', 0.45), 700); if (txt) message(esc(txt), 3.5);
}
const armed = () => squad().some(a => a === player ? player.owned.pistol || player.owned.rifle || player.owned.axe || player.owned.crowbar : a.weapon && a.weapon !== 'fists');
function updateHorde(dt) {
  if (MP.on && !MP.host || !live()) return;
  // Körper räumen: höchstens 14 bleiben liegen, die ältesten zuerst weg
    if (horde.zone !== zone) { horde.zone = zone; horde.next = rnd(45, 70); horde.q = 0; }
  const max = MP.on ? 20 : 16;
  if (horde.q > 0) { horde.acc -= dt; if (horde.acc <= 0) { horde.acc = 0.22; if (hordeAlive() < max) { const s = hordeSpot(); if (s) { horde.q--; const z = new Zombie(pick(ZKINDS), s.pos, { horde: true, enter: s.enter, dir: rnd(0, 6.28) }); z.last.copy(player.pos); } else horde.acc = 0.6; } } return; }
  const C = HCFG[zone]; if (!C || hordeAlive() > 4 || finale || flags.gen && !flags.gateOpen || forestRun.hold > 0 || bunkerRun.hold > 0 || !armed()) return;
  if (zone === 'yard' && (yardRun.far < 3 || flags.gateOpen)) return;
  horde.next -= dt; if (horde.next <= 0) { horde.next = rnd(C[1], C[2]); callHorde(C[0], horde.n === 0 ? 'Eine Horde! Rücken an die Wand!' : horde.n < 3 ? 'Da kommt wieder eine Horde!' : ''); }
}
// Körper räumen: höchstens 14 bleiben liegen, die ältesten zuerst weg
function cleanCorpses() {
  if (MP.on && !MP.host) for (const m of monsters) if (m.cfg.z && m.np && m.state !== 'dead' && performance.now() - m.nt > 6000) m.remove();
  const l = monsters.filter(m => m.cfg.z && m.state === 'dead'); if (l.length > 14) for (const m of l.slice(0, l.length - 14)) m.remove();
  for (let i = ragdolls.length - 1; i >= 0; i--) if (ragdolls[i].m.state === 'gone') ragdolls.splice(i, 1);
  let aw = 0; for (let i = ragdolls.length - 1; i >= 0; i--) if (ragdolls[i].awake && ++aw > 7) ragdolls[i].awake = false;
  for (let i = monsters.length - 1; i >= 0; i--) if (monsters[i].cfg.z && monsters[i].state === 'gone') { const g = monsters[i]; g.model.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); monsters.splice(i, 1); }
}
// einzelne Zombies auf der Karte verteilen
function strewn(list, min = 0) { for (const p of list) { if (!p || p.distanceTo(player.pos) < min) continue; new Zombie(pick(ZKINDS), p, { dir: rnd(0, 6.28) }); } }
function strewnRandom(n, min = 14) { const N = navFor(player.pos), F = N && flowTo(N, 'spawn', player.pos), l = []; if (!N) return; for (let t = 0; t < 900 && l.length < n; t++) { const k = (Math.random() * N.g.length) | 0; if (!N.g[k] || F.d[k] >= 1e9) continue; const p = cellPos(N, k); if (p.distanceTo(player.pos) > min && l.every(q => q.distanceTo(p) > 7)) l.push(p); } strewn(l); }
function giveAmmo(k = 1) { const p = 30 * k; player.reserve += p; let t = '+' + p + ' Schuss'; if (player.owned.rifle) { player.rres += p; t += ' · +' + p + ' Gewehr'; } message(t); }
