// ================================================================ SPEZIAL-INFIZIERTE, REGIE UND MUSIK
// Eigene Fähigkeiten für die sechs Kreaturen. Der Leiter rechnet Schaden und Fesseln, alles andere prüft jeder Spieler für sich selbst.
const SPEC = {
  hound: { name: 'Der Spürer', der: 'dem Spürer', hint: 'Sein Biss zeichnet dich: Alle Infizierten riechen dein Blut. Ein Verband stoppt die Spur.' },
  wrapper: { name: 'Der Lichtfresser', der: 'dem Lichtfresser', hint: 'Im Dunkeln prallt alles an ihm ab. Halte die Taschenlampe auf ihn, dann ist er verwundbar.' },
  contort: { name: 'Das Echo', der: 'dem Echo', hint: 'Es ahmt Rufe nach, um dich anzulocken. Sein Schlag verdreht dir die Schritte.' },
  brute: { name: 'Der Wärter', der: 'dem Wärter', hint: 'Vorne gepanzert. Triff seinen Rücken – oder warte, bis er nach dem Schlag verschnauft. Spring über die Druckwelle.' },
  weaver: { name: 'Die Weberin', der: 'der Weberin', hint: 'Ihre Fäden hängen in Durchgängen. Wer sie berührt, verrät sich. Zerschlage sie oder geh geduckt darunter durch.' },
  dragger: { name: 'Der Fesselmann', der: 'dem Fesselmann', hint: 'Seine Kette bindet zwei von euch aneinander – allein bindet sie dich an den Ort. Töte ihn, um sie zu sprengen.' },
};
const DIFFS = [{ n: 'Leicht', dmg: 0.65, horde: 0.7, hp: 0.8, gap: 1.4 }, { n: 'Normal', dmg: 1, horde: 1, hp: 1, gap: 1 }, { n: 'Schwer', dmg: 1.45, horde: 1.25, hp: 1.25, gap: 0.75 }, { n: 'Albtraum', dmg: 2, horde: 1.5, hp: 1.5, gap: 0.55 }];
let hurtSrc = null, noBlood = false;
const dif = () => DIFFS[MP.on ? MP.df ?? 1 : SET.diff] || DIFFS[1];
const hosting = () => !MP.on || MP.host;
// Auswertung am Ende
const ST = { k: 0, sp: 0, hs: 0, sh: 0, hit: 0, dt: 0, rev: 0, down: 0, heal: 0 };

// ---------------------------------------------------------------- Der Wärter: Panzer vorne, offen nach dem Schlag
function armored(m, dir) { return m.kind === 'brute' && !hurtSrc && dir && !(m.openT > 0) && dir.x * Math.sin(m.dir) + dir.z * Math.cos(m.dir) < 0.1; }
// ---------------------------------------------------------------- Der Lichtfresser: nur im Lampenschein verwundbar
const _lf = new THREE.Vector3(), _lt = new THREE.Vector3(), _lo = new THREE.Vector3();
function lampOn(m) {
  m.hitCenter(_lt);
  for (const t of [player, ...mates()]) {
    if (!t.light || t.down || t === player && player.battery <= 0) continue; _lo.set(t.pos.x, t.pos.y + (t.crouch ? 1.05 : EYE), t.pos.z); _lf.subVectors(_lt, _lo); const d = _lf.length(); if (d > 21) continue; _lf.divideScalar(d || 1);
    if (_lf.x * -Math.sin(t.yaw) * Math.cos(t.pitch) + _lf.y * Math.sin(t.pitch) + _lf.z * -Math.cos(t.yaw) * Math.cos(t.pitch) > (d < 3 ? 0.8 : 0.92) && !blocked(_lo.clone(), _lt.clone())) return true;
  }
  return false;
}
{
  const dmg = Monster.prototype.damage, face = Monster.prototype.face;
  Monster.prototype.damage = function (n, shot, dir, power = 2) {
    if (!this.alive() || this.ghost) return; const own = hosting(); let q = false;
    if (!hurtSrc && this.kind === 'brute') { if (armored(this, dir)) { q = true; if (own) n *= 0.12; power = 0.2; const p = this.hitCenter(new THREE.Vector3()); if (dir) p.addScaledVector(dir, -this.cfg.radius); sparkAt(p, dir); playAt(p.clone(), sv('z_clank'), 1, 5, rnd(0.9, 1.1)); } else if (own) n *= 1.7; }
    if (!hurtSrc && this.kind === 'wrapper' && !this.lit) { q = true; if (own) n *= 0.2; playAt(this.pos.clone(), 'z_eat', 0.35, 4, 1.5); }
    if (own && !(hurtSrc && MP.on)) this.by = MP.tgt && MP.fromNet ? MP.tgt.id : null; const old = noBlood; noBlood = old || q; try { return dmg.call(this, n, shot, dir, power); } finally { noBlood = old; }
  };
  Monster.prototype.face = function (t, dt, sp = 7) { return face.call(this, t, dt, this.kind === 'brute' ? sp * 0.42 : sp); };
}
function sparkAt(p, dir) { for (let i = 0; i < 9; i++) fxPoint(FX.spark, p.x, p.y + rnd(-0.2, 0.2), p.z, -(dir?.x || 0) * 3 + rnd(-2.5, 2.5), rnd(0, 3), -(dir?.z || 0) * 3 + rnd(-2.5, 2.5), 2.2, 1.3, 0.4, 1, rnd(0.008, 0.015), rnd(0.12, 0.35), 11); }

// ---------------------------------------------------------------- Die Weberin: Fäden in Durchgängen
// Die Fäden stehen durch den Startwert der Welt fest, damit sie bei allen gleich hängen. Zerrissene stehen als „t<Nummer>“ im gemeinsamen Fortschritt.
const threads = []; let threadMat = null;
const THREADN = { yard: 12, bunker: 9, hotel: 11, office: 9, metro: 5, city: 5 };
function buildThreads() {
  let s = (MP.seed ^ 0x5bd1e995) >>> 0; const rn = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, R = new THREE.Ray(), T = collider.boundsTree;
  const hit = (p, y, dx, dz) => { R.origin.set(p.x, p.y + y, p.z); R.direction.set(dx, 0, dz); const h = T.raycastFirst(R, THREE.DoubleSide); return h ? h.distance : 1e9; }, near = [yard.start, hotel.start, bunker.entry, office.start].filter(Boolean);
  threadMat = new THREE.MeshBasicMaterial({ color: 0x8f8f86, transparent: true, opacity: 0.75, fog: true }); const geo = new THREE.BoxGeometry(1, 0.009, 0.009);
  for (const z in THREADN) {
    const N = NAV[z]; if (!N) continue; const free = []; for (let k = 0; k < N.g.length; k++) if (N.g[k]) free.push(k); let n = 0;
    for (let t = 0; t < 9000 && n < THREADN[z] && free.length; t++) {
      const p = cellPos(N, free[(rn() * free.length) | 0]), v = rn() < 0.5, dx = v ? 0 : 1, dz = v ? 1 : 0; if (z === 'yard' && p.z < -24 || near.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 13) || threads.some(q => Math.hypot(q.m.x - p.x, q.m.z - p.z) < 8 && Math.abs(q.m.y - p.y) < 2)) continue;
      const a = hit(p, 0.55, dx, dz), b = hit(p, 0.55, -dx, -dz); if (a + b < 0.9 || a + b > (z === 'metro' || z === 'city' ? 6 : z === 'yard' ? 3.2 : 4.4) || Math.abs(hit(p, 1.3, dx, dz) - a) > 0.12 || Math.abs(hit(p, 1.3, -dx, -dz) - b) > 0.12 || hit(p, 0.9, dz, dx) < 1.6 || hit(p, 0.9, -dz, -dx) < 1.6) continue;
      const A = new THREE.Vector3(p.x + dx * a, p.y, p.z + dz * a), B = new THREE.Vector3(p.x - dx * b, p.y, p.z - dz * b), g = new THREE.Group();
      for (const [y0, y1] of [[1.22, 1.3], [1.02, 1.42], [1.4, 1.08], [1.18, 0.98]]) { const m = new THREE.Mesh(geo, threadMat), h = y1 - y0, L = Math.hypot(a + b, h); m.position.set((A.x + B.x) / 2, p.y + (y0 + y1) / 2, (A.z + B.z) / 2); m.rotation.set(0, v ? -Math.PI / 2 : 0, Math.atan2(h, a + b)); m.scale.x = L; g.add(m); }
      g.visible = false; scene.add(g); threads.push({ id: threads.length, z, A, B, m: p, g, cut: false }); n++;
    }
  }
}
function cutThread(t, quiet) { if (t.cut) return; t.cut = true; scene.remove(t.g); if (!quiet) playAt(t.m.clone().setY(t.m.y + 1.2), 'z_string', 0.7, 3, rnd(0.95, 1.1)); if (MP.on && !MP.log.includes('t' + t.id)) MP.log.push('t' + t.id); }
const segDist = (p, A, B) => { const dx = B.x - A.x, dz = B.z - A.z, k = THREE.MathUtils.clamp(((p.x - A.x) * dx + (p.z - A.z) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(p.x - A.x - dx * k, p.z - A.z - dz * k); };
const _sa = new THREE.Vector3(), _sb = new THREE.Vector3();
function shootThreads(ray, max) { for (const t of threads) { if (t.cut || t.m.distanceToSquared(ray.origin) > (max + 4) ** 2) continue; const q = new THREE.Vector3(); if (ray.distanceSqToSegment(_sa.copy(t.A).setY(t.A.y + 1.2), _sb.copy(t.B).setY(t.B.y + 1.2), q) < 0.06 && q.distanceTo(ray.origin) < max + 0.3) cutThread(t); } }
function hackThreads(range) { let hit = false; for (const t of threads) { if (t.cut) continue; const c = _sa.copy(t.m).setY(t.m.y + 1.2).sub(camera.position), d = c.length(); if (d < range + 0.7 && Math.abs(t.m.y - player.pos.y) < 1.2 && segDist(player.pos, t.A, t.B) < range && c.divideScalar(d || 1).dot(camDir) > 0.35) { cutThread(t); hit = true; } } return hit; }
function updateThreads() {
  for (const t of threads) {
    if (t.cut) continue; const d = t.m.distanceTo(player.pos); t.g.visible = d < 24; if (d > 5 || player.down || Math.abs(t.m.y - player.pos.y) > 0.8 || player.crouch || player.god) continue;
    if (segDist(player.pos, t.A, t.B) < 0.34) { cutThread(t, true); play('z_string', 1); player.slowT = 2.2; player.shake = Math.max(player.shake, 0.3); message('Ein Faden reißt. <b>Sie weiß jetzt, wo du bist.</b>', 3.5); noise(player.pos, 45); if (hosting()) threadAlarm(player.pos); else mpEv('T', Math.round(player.pos.x), Math.round(player.pos.z)); }
  }
}
function threadAlarm(p) { let w = null, bd = 60; for (const m of monsters) if (m.kind === 'weaver' && !m.ghost && m.alive() && m.pos.distanceTo(p) < bd) { bd = m.pos.distanceTo(p); w = m; } if (w) { w.last.copy(p); w.alert(); } else if (HCFG[zoneAt(p)]) horde.q += 3; }

// ---------------------------------------------------------------- Der Fesselmann: Schicksalskette
const bonds = []; let chainM = null; const _cm = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _cs = new THREE.Vector3(1, 1, 1), _cp = new THREE.Vector3(), _cd = new THREE.Vector3(), _cx = new THREE.Vector3(1, 0, 0);
const byId = id => id === (MP.me || 'ich') ? player : MP.av.get(id) || null;
function addBond(a, b, nid, x, y, z, m) {
  if (bonds.some(q => q.a === a || q.b === a || b && (q.a === b || q.b === b))) return; const B = { a, b, nid, m: m || monsters.find(q => q.nid === nid), p: new THREE.Vector3(x, y, z), t: b ? 14 : 11, near: 0, hurt: 0 }; bonds.push(B);
  const me = MP.me || 'ich'; if (a === me || b === me) { play('z_chain', 1); player.shake = 0.5; const o = byId(a === me ? b : a); message(b && o ? 'Du bist an <b>' + esc(o.name) + '</b> gekettet. Bleibt dicht zusammen!' : 'Eine Kette hält dich hier fest. <b>Töte den Fesselmann!</b>', 5); } else playAt(B.p.clone(), 'z_chain', 0.9, 5);
}
function updateBonds(dt) {
  let n = 0; const me = MP.me || 'ich';
  if (!chainM) { chainM = new THREE.InstancedMesh(new THREE.TorusGeometry(0.055, 0.014, 4, 6), new THREE.MeshLambertMaterial({ color: 0x8a7a68, emissive: 0x241008 }), 90); chainM.count = 0; chainM.frustumCulled = false; scene.add(chainM); }
  for (let i = bonds.length - 1; i >= 0; i--) {
    const B = bonds[i], A = byId(B.a), C = B.b ? byId(B.b) : null, q = C ? C.pos : B.p; B.t -= dt; const d = A ? A.pos.distanceTo(q) : 0; B.near = C && d < 4 ? B.near + dt : 0;
    if (!A || A.down || B.b && (!C || C.down) || B.t <= 0 || B.near > 5 || !B.m || !B.m.alive()) { bonds.splice(i, 1); if (A) playAt(A.pos.clone().setY(A.pos.y + 1), 'z_snap', 0.9, 4); if (B.a === me || B.b === me) message('Die Kette springt.', 2.5); continue; }
    if (B.a === me || B.b === me) { const o = B.a === me ? q : A.pos, lim = C ? 8 : 5.5; if (d > lim) { const k = Math.min(1, (d - lim) / 3) * 26 * dt; player.vel.x += (o.x - player.pos.x) / d * k; player.vel.z += (o.z - player.pos.z) / d * k; B.hurt -= dt; if (B.hurt <= 0) { B.hurt = 0.8; play('z_chain', 0.6, 1.2); hurtPlayer(3, 'Die Kette hat dich zerrissen.', null); } } }
    const y0 = 1, y1 = C ? 1 : 0.05, L = Math.min(40, Math.ceil(d / 0.13) + 2); for (let k = 0; k <= L && n < 90; k++) { const u = k / L; _cp.set(A.pos.x + (q.x - A.pos.x) * u, Math.max(Math.min(A.pos.y, q.y) + 0.03, A.pos.y + y0 + (q.y + y1 - A.pos.y - y0) * u - Math.sin(Math.PI * u) * Math.max(0, 0.75 - d * 0.07)), A.pos.z + (q.z - A.pos.z) * u); _cd.set(q.x - A.pos.x, 0.001, q.z - A.pos.z).normalize(); _cq.setFromUnitVectors(_cx, _cd); if (k & 1) _cq.multiply(_q2.setFromAxisAngle(_cx, Math.PI / 2)); chainM.setMatrixAt(n++, _cm.compose(_cp, _cq, _cs)); }
  }
  chainM.count = n; if (n) chainM.instanceMatrix.needsUpdate = true;
}

// ---------------------------------------------------------------- Laufende Fähigkeiten
const known = new Set(); let specT = 0, sayT = 0;
function specModel(m) {
  m.sx = true;
  if (m.kind === 'wrapper') { m.mats = []; m.model.traverse(o => { if (o.isMesh) { const L = Array.isArray(o.material) ? o.material : [o.material], c = L.map(q => { const k = q.clone(); m.mats.push([k, k.color.clone()]); return k; }); o.material = Array.isArray(o.material) ? c : c[0]; } }); m.lk = 1; }
  if (m.kind === 'wrapper' || m.kind === 'brute') { const s = m.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex ||= glowTexture(), color: m.kind === 'brute' ? 0xff5a1c : 0xa48cff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(0, m.kind === 'brute' ? 1.65 : 1.72, m.kind === 'brute' ? -0.62 : 0.16); s.scale.setScalar(m.kind === 'brute' ? 0.7 : 0.28); m.group.add(s); }
}
function updateSpecials(dt) {
  specT -= dt; const tick = specT <= 0; if (tick) specT = 0.15; let dim = 0; const own = hosting();
  for (const m of monsters) {
    const S = SPEC[m.kind]; if (!S || m.ghost || m.off || !m.alive()) continue; if (!m.sx) specModel(m); const d = m.pos.distanceTo(player.pos), wild = m.state === 'chase' || m.state === 'attack' || m.state === 'scream'; if (d > 60) continue;
    // Man hört jede Kreatur an ihrem Motiv, und beim ersten Treffen steht ihr Name da
    if (wild && !m.motif && d < 45) { m.motif = true; playAt(m.pos.clone().setY(m.pos.y + 1.5), 'k_' + m.kind, 1.5, 14); }
    if (tick && !known.has(m.kind) && d < 24 && m.group.visible && !blocked(camera.position.clone(), m.hitCenter(new THREE.Vector3())) && _lf.subVectors(m.pos, player.pos).setY(0).normalize().dot(camDir) > 0.7) { known.add(m.kind); announce(S.name, S.hint); }
    if (m.kind === 'wrapper') {
      if (tick) { m.lit = lampOn(m); if (m.state !== 'idle') for (const L of lamps) if (L.on > 0 && L.p.distanceToSquared(m.pos) < 70) { if (!(L.dead > 0)) playAt(L.p, 'z_eat', 0.4, 3, 1.3); L.dead = Math.max(L.dead || 0, 0.6); } }
      m.lk += ((m.lit ? 1 : 0) - m.lk) * Math.min(1, dt * 7); const k = 0.1 + 0.9 * m.lk; for (const [q, c] of m.mats) q.color.copy(c).multiplyScalar(k); m.glow.material.opacity = 0.85 * (1 - m.lk);
      if (own) { m.cfg.run = m.lit ? 2.7 : 5.5; m.cfg.runRate = m.lit ? 0.85 : 1.6; if (m.cur && m.an && m.an[0] === m.cfg.runA) m.cur.timeScale = m.cfg.runRate; } if (d < 10 && wild) dim = Math.max(dim, 1 - d / 14);
    } else if (m.kind === 'contort') {
      if (!wild && d > 9 && d < 42 && !player.down) { m.echo = (m.echo ?? rnd(5, 16)) - dt; if (m.echo <= 0) { m.echo = rnd(20, 38); echoCall(m); } }
    } else if (m.kind === 'brute') {
      m.openT = Math.max(0, (m.openT || 0) - dt); m.glow.material.opacity = m.openT > 0 ? 0.9 : 0.4 + 0.15 * Math.sin(performance.now() / 180);
      if (m.state === 'attack') { m.atkT = (m.atkT || 0) + dt; if (!m.waved && m.atkT > m.cfg.hitT) { m.waved = true; wardenWave(m, d); } } else { if (m.waved) { m.waved = false; m.openT = 2.4; if (own) { m.stun = 2.2; m.play(m.cfg.idle, 0.3, 1.4); m.wasStun = true; } } m.atkT = 0; }
    } else if (m.kind === 'dragger' && own && m.state === 'chase') {
      m.bindT = (m.bindT ?? 1.5) - dt; const t = MP.on ? m.tg : player; if (m.bindT <= 0 && t && !t.down && !player.god && m.pos.distanceTo(t.pos) < 13 && !blocked(m.hitCenter(new THREE.Vector3()), new THREE.Vector3(t.pos.x, t.pos.y + 1.3, t.pos.z))) {
        m.bindT = 20; m.nid ||= MP.nid++; const id = a => a === player ? MP.me || 'ich' : a.id, o = [player, ...mates()].filter(a => a !== t && !a.down && a.pos.distanceTo(t.pos) < 18).sort((a, b) => a.pos.distanceTo(t.pos) - b.pos.distanceTo(t.pos))[0];
        const v = [id(t), o ? id(o) : null, m.nid, +t.pos.x.toFixed(1), +t.pos.y.toFixed(1), +t.pos.z.toFixed(1)]; addBond(...v, m); mpEv('B', ...v);
      }
    }
  }
  player.dim = dim; if (dim && player.light) player.battery = Math.max(0, player.battery - dt * 1.6);
  // Zeichen des Spürers
  if (player.mark > 0) {
    player.mark -= dt; if (player.markBy && !player.markBy.alive()) player.mark = 0; if (player.mark <= 0) { player.mark = 0; message('Die Blutspur versiegt.', 2.5); }
    player.markN = (player.markN || 0) - dt; if (player.markN <= 0) { player.markN = 3.5; noise(player.pos, 26); } if (_lt.copy(player.pos).distanceTo(player.markP || (player.markP = new THREE.Vector3())) > 1.1 && player.onGround) { player.markP.copy(player.pos); stamp(FX.splats, _lo.copy(player.pos).setY(player.pos.y + 0.01), _lf.set(0, 1, 0), rnd(0.12, 0.3)); }
  }
  if (player.twist > 0) { player.twist -= dt; post.uniforms.uWarp.value = 0.35 * Math.min(1, player.twist); if (player.twist <= 0) { player.twist = 0; if (!scare) post.uniforms.uWarp.value = 0; } }
  updateThreads(); updateBonds(dt);
}
function wardenWave(m, d) {
  const c = m.pos.clone(); playAt(c, sv('x_boom'), 0.7, 9, 1.35); player.shake = Math.max(player.shake, 0.9 * Math.max(0, 1 - d / 18));
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; fxSmoke(_lt.set(c.x + Math.cos(a) * 1.2, c.y + 0.15, c.z + Math.sin(a) * 1.2), _lo.set(Math.cos(a) * 5, 0.5, Math.sin(a) * 5), 0.4, 1.5, 0.4, 0.8, 0x4a4238); }
  if (d < 6.5 && d > 0.1 && player.onGround && !player.down && Math.abs(player.pos.y - c.y) < 1.2) { kickPlayer(_lt.subVectors(player.pos, c).setY(0).normalize(), 6.5 * (1 - d / 9)); if (d > m.cfg.range + 0.7) hurtPlayer(8, m.cfg.why, null); }
  for (const b of bodies) if (!b.gone && !b.weapon) { const e = b.p.distanceTo(c); if (e < 5.5) applyImpulse(b, _a.subVectors(b.p, c).setY(1.5).normalize().multiplyScalar(4 * Math.min(b.m, 12)), b.p.clone()); }
}
// Folgen eines Treffers für den Getroffenen
function specHit(kind, mon) {
  if (kind === 'hound') { if (!(player.mark > 0)) message('Sein Biss <b>zeichnet</b> dich. Sie riechen dein Blut!', 4); player.mark = 22; player.markBy = mon || null; play('z_mark', 0.8); }
  if (kind === 'contort') { player.twist = 2.4; play('z_twist', 0.9); }
}
// Das Echo ruft: Name und Ort sind gelogen. Verräterisch sind das Flackern und die falsche Stimme.
function echoCall(m) { const L = mates().filter(a => a.pos.distanceTo(m.pos) > 12), a = pick(L.length ? L : [null]); showCall(a ? a.name : pick(['Jemand', 'Eine Stimme', 'Überlebender']), a ? a.c : (zufall() * 4) | 0, pick(['Hierher!', 'Hier liegt Munition!', 'Hilf mir!', 'Ich hab was gefunden!', 'Komm schnell her!', 'Hier ist es sicher.']), m.pos.clone().setY(m.pos.y + 1.6), true); }
function announce(n, h) { zoneTimer = 0; $('zone').style.opacity = 0; $('spec').textContent = ''; $('spec').append(el('b', '', n), el('span', '', h)); $('spec').style.opacity = 1; sayT = 8; }

// ---------------------------------------------------------------- Regie: Ruhe, Aufbau, Höhepunkt, Verschnaufen
const regie = { ph: 'ruhe', t: 45, sp: 70, grp: 15, last: '', big: new Set() };
const SPW = { yard: ['hound', 'hound', 'wrapper', 'contort', 'dragger', 'weaver'], forest: ['hound', 'hound', 'contort', 'dragger', 'wrapper'], bunker: ['wrapper', 'wrapper', 'contort', 'weaver', 'dragger'], hotel: ['wrapper', 'contort', 'weaver', 'weaver', 'dragger'], office: ['contort', 'contort', 'wrapper', 'weaver', 'dragger'], metro: ['wrapper', 'dragger', 'contort', 'hound', 'weaver'], city: ['hound', 'hound', 'dragger', 'contort', 'wrapper'] };
// Anspannung jedes Spielers: Treffer und nahe Gegner treiben sie hoch, Ruhe senkt sie
function updateTension(dt) { let n = 0; for (const m of monsters) if (m.alive() && !m.ghost && !m.off && (m.state === 'chase' || m.state === 'attack') && m.pos.distanceToSquared(player.pos) < 81) n += SPEC[m.kind] ? 2.5 : 1; player.ten = THREE.MathUtils.clamp((player.ten || 0) + (n ? n * 0.018 : -0.04) * dt, player.down ? 1 : 0, 1); }
const teamTension = () => Math.max(player.ten || 0, ...mates().map(a => a.down ? 1 : a.ten || 0));
const specAlive = () => monsters.filter(m => SPEC[m.kind] && m.alive() && !m.ghost && (m.state === 'chase' || m.state === 'attack' || m.state === 'scream' || m.state === 'search')).length;
function regieSpecial(kind) {
  const T = SPW[zone]; if (!T) return null; if (!kind) { kind = !regie.big.has(zone) && horde.n > 1 && zufall() < 0.14 && zone !== 'office' && zone !== 'metro' ? 'brute' : pick(T.filter(k => k !== regie.last)); if (kind === 'brute') regie.big.add(zone); }
  const s = hordeSpot(15, 38); if (!s) return null; regie.last = kind; const m = new Monster(kind, s.enter ? new THREE.Vector3(s.enter.x, floorNear(s.enter.x, s.enter.z, s.pos.y), s.enter.z) : s.pos, { mode: 'lurk' }); m.last.copy(pick(squad().map(a => a.pos)) || player.pos); m.alert(); return m;
}
// true = jetzt eine Horde rufen
function regieStep(dt, C) {
  const T = teamTension(), G = dif().gap; regie.t -= dt * (regie.ph === 'aufbau' ? (T < 0.2 ? 1.25 : T > 0.6 ? 0.4 : 1) : 1);
  if (regie.ph === 'ruhe') { if (regie.t <= 0 && T < 0.4) { regie.ph = 'aufbau'; regie.t = rnd(C[1], C[2]) * 0.5 * G; regie.grp = rnd(8, 14); } return 0; }
  if (regie.ph === 'aufbau') {
    regie.sp -= dt; if (regie.sp <= 0) { regie.sp = T < 0.65 && specAlive() < (dif().gap < 0.8 ? 2 : 1) && regieSpecial() ? rnd(50, 85) * G : 8; }
    regie.grp -= dt; if (regie.grp <= 0) { regie.grp = rnd(16, 26) * G; if (T < 0.55 && hordeAlive() < 4) horde.q += 1 + ((zufall() * 3) | 0); }
    if (regie.t <= 0 && hordeAlive() <= 4) { regie.ph = 'spitze'; regie.t = 45; return Math.max(3, Math.round(C[0] * (T < 0.2 ? 1.2 : T > 0.5 ? 0.75 : 1))); }
    return 0;
  }
  if (regie.t < 38 && hordeAlive() <= 2 || regie.t <= 0) { regie.ph = 'ruhe'; regie.t = rnd(26, 42) * (0.8 + T * 0.7) * (0.6 + 0.4 * G); } return 0;
}

// ---------------------------------------------------------------- Musik: eigene Stücke, die auf die Lage reagieren
const LOOPAT = { m_horde: [1.64384, 13.15068], m_warden: [2.72727, 10.90909], m_dread: [4, 16], b_fire: [0.5, 2.4] }, MVOL = { m_horde: 0.62, m_warden: 0.66, m_dread: 0.5 };
function loopSeam(a, n) { const [s, l] = LOOPAT[n]; a.setLoop(true); a.setLoopStart(s); a.setLoopEnd(s + l); a.offset = s; return a; }
const music = { cur: null, hold: 0, on: {}, peak: 0 };
function updateMusic(dt) {
  let n = 0, big = false, sp = false; if (live() && !flags.fading) for (const m of monsters) { if (!m.alive() || m.ghost || m.off || m.state !== 'chase' && m.state !== 'attack' && m.state !== 'scream') continue; const d = m.pos.distanceToSquared(player.pos); if (d < 900) { if (m.kind === 'brute') big = true; else if (SPEC[m.kind]) sp = true; else n++; } }
  const want = big ? 'm_warden' : n >= 5 || music.cur === 'm_horde' && n >= 3 ? 'm_horde' : sp || n >= 2 ? 'm_dread' : null, rank = { m_warden: 3, m_horde: 2, m_dread: 1 }; music.hold -= dt;
  if (want !== music.cur && ((rank[want] || 0) > (rank[music.cur] || 0) || music.hold <= 0)) { if (!want && music.peak > 1) { const a = play('m_after', 0.6 * SET.mus); if (a) music.after = a; music.peak = 0; } music.cur = want; music.hold = 5; music.peak = Math.max(music.peak, rank[want] || 0); } else if (want === music.cur) music.hold = Math.max(music.hold, 3.5);
  for (const k in MVOL) {
    let a = music.on[k]; const v = music.cur === k ? MVOL[k] * SET.mus : 0; if (!a) { if (v <= 0 || !buffers[k]) continue; a = music.on[k] = new THREE.Audio(listener); a.setBuffer(buffers[k]); loopSeam(a, k); a.vv = 0; a.setVolume(0); a.play(); }
    a.vv += (v - a.vv) * Math.min(1, dt * (v ? 2.2 : 0.8)); a.setVolume(a.vv); if (!v && a.vv < 0.008) { a.stop(); delete music.on[k]; }
  }
}
