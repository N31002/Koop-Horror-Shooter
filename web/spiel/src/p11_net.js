// ================================================================ MEHRSPIELER (bis 4 Personen)
// Jeder steuert sich selbst. Der "Leiter" (dienstältester sichtbarer Spieler) berechnet die Monster. Alles läuft über den Anwesenheits-Zustand
// des Raums; kurze Ereignisse stehen als nummerierte Liste darin, dauerhafter Fortschritt als wachsende Menge (log). Daten anderer sind nie Markup.
// Der Kartenbau würfelt aus einem eigenen Topf: three.js zieht für seine Kennungen selbst Math.random, je nach Ladereihenfolge verschieden oft
function seedRandom(s) { let a = s >>> 0; zufall = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const MP = { on: false, host: false, hostId: null, room: null, me: null, seed: 0, hash: 0, g: null, st: 'menu', name: '', c: 0, t0: Date.now(), log: [], ev: [], evN: 0, av: new Map(), seen: new Map(), remote: false, applying: null, tgt: null, nid: 1, acc: 0, down: 0, err: '' };
const MV = 11, STS = ['idle', 'patrol', 'search', 'look', 'return', 'hang', 'drop', 'scream', 'chase', 'attack', 'watch', 'dead'], KINDS = Object.keys(MCFG);
const num = (v, lo = -5000, hi = 5000, d = 0) => typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
const cleanName = s => (typeof s === 'string' ? s.replace(/[^\p{L}\p{N} _.\-!]/gu, '').trim().slice(0, 16) : '') || 'Spieler';
const live = () => state === 'play' || (MP.on && flags.started && !flags.won);
const mpEv = (...a) => { if (!MP.on) return; MP.ev.push([++MP.evN, ...a]); MP.evT = 1; (MP.evAge ||= []).push(performance.now()); };
// Einmalige Schritte der Geschichte (Kartenwechsel, Tor): true = jetzt ausführen
function mpOnce(key) { if (!MP.on || MP.applying === key) return true; if (MP.log.includes(key)) return false; MP.log.push(key); return true; }
const mpSig = () => { const { bandages, ...i } = inv; return JSON.stringify([flags, i, [...done], W.levers && W.levers.map(l => l.done), office.servers && office.servers.map(s => s.on), !!city.started, !!city.ready]); };
// [E]: ausführen und, wenn sich der gemeinsame Fortschritt geändert hat, weitergeben
function useFocus() {
  const it = focus; if (!it || player.down) return; if (!MP.on) return it.fn();
  if (it.door !== undefined) { it.fn(); const d = hotel.doors[it.door]; d.mpT = performance.now(); mpEv('d', it.door, d.target, d.swing, d.locked ? 1 : 0); return; }
  const a = mpSig(); it.fn(); if (it.id < MP.baseIt && a !== mpSig() && !MP.log.includes('u' + it.id)) MP.log.push('u' + it.id);
}
function mpApply(key, who, quiet) {
  if (typeof key !== 'string' || key.length > 8 || MP.log.includes(key)) return; MP.log.push(key);
  if (key[0] === 'u') {
    const it = interactables.find(i => i.id === +key.slice(1)); if (!it || it.id >= MP.baseIt) return;
    const P = player, k = { hp: P.hp, battery: P.battery, mag: P.mag, reserve: P.reserve, rmag: P.rmag, rres: P.rres, sres: P.sres, nres: P.nres, cool: P.cool, shake: P.shake }, bd = inv.bandages, pos = P.pos.clone(); if (who) P.pos.copy(who.pos);
    MP.remote = true; try { it.fn(); } catch (e) { console.warn('Aktion', e); } finally { MP.remote = false; Object.assign(P, k); inv.bandages = bd; P.pos.copy(pos); }
    return;
  }
  MP.applying = key; try {
    if (key[0] === 't') { const t = threads[+key.slice(1)]; if (t) cutThread(t, quiet); } else if (key === 'K') W.openGate(); else if (key === 'B') W.openBunker(); else if (key === 'S') W.openSchott(); else if (key === 'V') W.openVault(); else if (key === 'A') W.openLiftB(); else if (key === 'R') W.openGrille();
    else if (key[0] === 'M') {
      const n = +key[1]; for (const [i, t] of [[3, 'lift'], [4, 'escape'], [5, 'stairs'], [6, 'mtrain'], [7, 'cescape']]) if (n >= i) done.add(t);
      if (quiet) { const f = { 2: 'inBunker', 4: 'inOffice', 5: 'inMetro', 6: 'inCity' }[n]; if (f) flags[f] = true; }
      else { if (who && n > 1) message(esc(who.name) + ' geht voran – alle kommen mit.', 4); ({ 1: () => mapStart(1, new THREE.Vector3(0, 0, -30), 0), 2: enterBunker, 3: goHotel, 4: goOffice, 5: goMetro, 6: goCity, 7: winChapter }[n] || (() => {}))(); }
    }
  } finally { MP.applying = null; }
}
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// ---------------------------------------------------------------- Ziele der Monster
const mates = () => [...MP.av.values()].filter(a => a.play && a.init && a.age < 12);
const targets = () => { const l = mates().filter(a => !a.down && !a.fade && a.age < 5); if (!player.down) l.push(player); return l; };
function mpTarget(m) {
  let b = null, bd = 1e9; const near = zoneAt(m.pos);
  for (const t of targets()) { const z = zoneAt(t.pos); if (z !== near && !(m.pos.x < 200 && t.pos.x < 200 && Math.abs(m.pos.z - t.pos.z) < 45)) continue; const d = t.pos.distanceTo(m.pos) * (m.tg === t ? 0.7 : 1) * (t.mark > 0 ? 0.35 : 1); if (d < bd) { bd = d; b = t; } }
  return m.tg = b;
}
// Rechnet mit den Werten eines Mitspielers, als wäre er der Spieler an diesem Rechner
function withTarget(t, fn) {
  if (!t || t === player || !MP.on) return fn(); const P = player, sp = P.pos.clone(), cp = camera.position.clone(), cd = camDir.clone(), k = { yaw: P.yaw, pitch: P.pitch, light: P.light, crouch: P.crouch, shake: P.shake }, fl = flickerT, old = MP.tgt;
  P.pos.copy(t.pos); P.yaw = t.yaw; P.pitch = t.pitch; P.light = t.light; P.crouch = t.crouch; camera.position.set(t.pos.x, t.pos.y + (t.crouch ? 1.05 : EYE), t.pos.z); camDir.set(-Math.sin(t.yaw) * Math.cos(t.pitch), Math.sin(t.pitch), -Math.cos(t.yaw) * Math.cos(t.pitch)); MP.tgt = t;
  try { return fn(); } finally { P.pos.copy(sp); camera.position.copy(cp); camDir.copy(cd); Object.assign(P, k); flickerT = fl; MP.tgt = old; }
}
const anySees = f => { if (f()) return true; if (MP.on) for (const a of mates()) if (!a.down && a !== MP.tgt && withTarget(a, f)) return true; return false; };

// ---------------------------------------------------------------- Monster übertragen
const mActs = {}; const actNames = m => mActs[m.kind] ||= Object.keys(m.actions);
function packMonsters() {
  const T = [player, ...mates()], L = []; for (const m of monsters) { if (m.ghost || ((m.state === 'dead' || m.state === 'gone') && (m.deadT = (m.deadT || performance.now())) < performance.now() - 5000)) continue; let d = 1e9; for (const t of T) d = Math.min(d, t.pos.distanceTo(m.pos)); if (d < 110) L.push([d, m]); }
  return L.sort((a, b) => a[0] - b[0]).slice(0, 26).map(([, m]) => { m.nid ||= MP.nid++; const dead = m.state === 'dead' || m.state === 'gone', h = m.hitDir;
    return [m.nid, KINDS.indexOf(m.kind), Math.round(m.pos.x * 20), Math.round(m.pos.y * 20), Math.round(m.pos.z * 20), Math.round((dead && h ? Math.atan2(h.x, h.z) : Math.atan2(Math.sin(m.dir), Math.cos(m.dir))) * 50), dead ? Math.round((m.hitPow || 1) * 10) : actNames(m).indexOf(m.an ? m.an[0] : ''), m.an ? Math.round(m.an[1] * 10) : 10, ((m.pc || 0) % 50) * 2 + (m.an && m.an[2] ? 1 : 0), STS.indexOf(dead ? 'dead' : m.state), Math.round(m.hp * 10)]; });
}
function unpackMonsters(L) {
  if (!Array.isArray(L)) return; const now = performance.now();
  for (const a of L.slice(0, 30)) {
    if (!Array.isArray(a)) continue; const [nid, ki, x, y, z, dir, an, ts, pc, st, hp] = a.map(v => num(v, -1e6, 1e6)); const kind = KINDS[ki]; if (!kind || !STS[st]) continue;
    let m = monsters.find(q => q.nid === nid); const s = STS[st]; MP.nid = Math.max(MP.nid, nid + 1);
    if (!m) { if (s === 'dead') continue; m = mkMon(kind, new THREE.Vector3(x / 20, y / 20, z / 20), { net: true, mode: s === 'hang' ? 'hang' : 'lurk', dir: dir / 50 }); if (kind === 'doll') Object.setPrototypeOf(m, Doll.prototype); m.nid = nid; m.state = s; m.npc = -1; }
    if (m.state === 'dead' || m.state === 'gone') continue;
    if (s === 'dead') { m.hitDir = new THREE.Vector3(Math.sin(dir / 50), 0.3, Math.cos(dir / 50)); m.hitPow = an / 10; m.hp = 0; if (kind === 'doll') { m.state = 'dead'; m.remove(); } else m.die(); continue; }
    const np = m.np || (m.np = m.pos.clone()), dt = Math.max(0.05, (now - (m.nt || now)) / 1000); m.nv = m.nt && np.distanceTo(tv.set(x / 20, y / 20, z / 20)) < 3 ? new THREE.Vector3(x / 20 - np.x, 0, z / 20 - np.z).divideScalar(dt) : new THREE.Vector3(); np.set(x / 20, y / 20, z / 20); m.nd = dir / 50; m.nt = now; m.hp = hp / 10; m.off = false;
    if (s !== m.state) { if (['chase', 'scream', 'drop'].includes(s) && !['chase', 'attack', 'scream', 'drop'].includes(m.state)) play3D(m.group, m.cfg.roar || 'monster_1', 1.4, 6); if (s === 'attack') m.t = 0; m.state = s; }
    const nm = actNames(m)[an]; if (nm && m.npc !== pc) { m.npc = pc; if (m.kind === 'doll') m.play(nm, 0.1, 0); else m.play(nm, 0.15, ts / 10, !!(pc & 1)); }
  }
}
function netMonster(m, dt) {
  if (m.state === 'dead' || m.state === 'gone' || !m.np) return; const age = (performance.now() - m.nt) / 1000; if (age > 2.5) { m.off = true; m.group.visible = false; return; }
  const e = Math.min(age, 0.25), x = m.np.x + m.nv.x * e, z = m.np.z + m.nv.z * e, far = Math.hypot(x - m.pos.x, z - m.pos.z) > 3 || m.kind === 'doll', k = far ? 1 : 1 - Math.exp(-dt * 12);
  m.pos.x += (x - m.pos.x) * k; m.pos.z += (z - m.pos.z) * k; m.pos.y += (m.np.y - m.pos.y) * k; const d = Math.atan2(Math.sin(m.nd - m.dir), Math.cos(m.nd - m.dir)); m.dir += d * k; m.group.rotation.y = m.dir; m.zone = zoneAt(m.pos); m.mixer.update(dt);
  m.voiceT -= dt; if (m.voiceT < 0) { m.voiceT = rnd(4, 10); if (m.state !== 'idle' && m.state !== 'hang' && m.cfg.voices && m.pos.distanceTo(player.pos) < 40) play3D(m.group, pick(m.cfg.voices), 0.9, 4, rnd(0.85, 1.1)); }
}

// ---------------------------------------------------------------- Ereignisse der Mitspieler
function mpEvent(a, ev) {
  const [, t, ...v] = ev, n = i => num(v[i]), m = () => monsters.find(q => q.nid === v[0]), mine = v[0] === MP.me;
  switch (t) {
    case 'h': { const q = m(); if (!q || !q.alive()) return; const dir = new THREE.Vector3(n(3) / 100, n(4) / 100, n(5) / 100); if (MP.host) { MP.fromNet = true; try { withTarget(a, () => q.damage(num(v[1], 0, 800) / 100, !!v[2], dir.lengthSq() > 0.01 ? dir : null, num(v[6], 0, 90) / 10)); } finally { MP.fromNet = false; } } else { play3D(q.group, sv(v[2] ? 'i_flesh' : 'h_slash'), 0.9, 4); spawnBlood(q.hitCenter(new THREE.Vector3())); } return; }
    case 'g': if (MP.host) m()?.stagger(num(v[1], 0, 2)); return;
    case 'v': { const q = m(); if (!q || !q.alive()) return; if (MP.host) { MP.fromNet = true; try { withTarget(a, () => q.shoved(new THREE.Vector3(n(1) / 100, 0, n(2) / 100))); } finally { MP.fromNet = false; } } else play3D(q.group, 'blunt_hit_body', 1, 3); return; }
    case 'n': if (MP.host) noise(new THREE.Vector3(n(0), a.pos.y, n(1)), num(v[2], 0, 80)); return;
    case 'x': { const b = bodies.find(b => b.id === v[0]); if (b && !b.gone && b.name === 'gas_cylinder_mx_1') { MP.remote = true; try { explode(b); } finally { MP.remote = false; } } return; }
    case 'f': { const w = isGun(WLIST[v[0]]) ? WLIST[v[0]] : 'pistol'; a.fig?.fire(w); fxMateShot(a, w); mateGunSound(a, w); return; }
    case 'a': a.fig?.melee(WLIST[v[0]] || 'fists'); { const M = MSND[WLIST[v[0]]] || MSND.fists; playAt(a.pos.clone().setY(a.pos.y + 1.3), sv(M[2]), 0.8, 3, M[3] * rnd(0.94, 1.05)); } return;
    case 's': a.fig?.overlay('shove', 0.45); playAt(a.pos.clone().setY(a.pos.y + 1.3), 'swing_miss_heavy', 0.6, 3); return;
    case 'r': a.fig?.overlay('r_reload', num(v[1], 0.4, 6) || 1.5); playAt(a.pos.clone(), sv(isLong(WLIST[v[0]] || 'fists') ? 'f_rout' : 'f_pout'), 0.8, 3); return;
    case 'o': if (!a.down) a.fig?.overlay('hit', 0.45); playAt(a.pos.clone().setY(a.pos.y + 1.2), 'sharp_hit_light_bloody', 0.8, 4, 0.8); return;
    case 'S': if (mine && a.id === MP.hostId && KINDS[v[1]]) startScare(KINDS[v[1]], num(v[2], 0.3, 1.5), () => { flickerT = 1; }); return;
    case 'D': if (mine && a.id === MP.hostId) { const k = KINDS[v[2]], q = monsters.find(q => q.nid === v[3]); hurtPlayer(num(v[1], 0, 60), MCFG[k]?.why || '', k, q); } return;
    case 'H': if (a.id === MP.hostId) hordeCry(String(v[0] || '').slice(0, 80)); return;
    case 'R': if (mine && player.down) mpRevive(a); return;
    case 'T': if (MP.host) threadAlarm(new THREE.Vector3(n(0), a.pos.y, n(1))); return;
    case 'B': if (a.id === MP.hostId) addBond(String(v[0]), v[1] ? String(v[1]) : null, v[2], n(3), n(4), n(5)); return;
    case 'b': { const V3 = i => new THREE.Vector3(n(i), n(i + 1), n(i + 2)), q = V3(4); if (q.length() > 25) q.setLength(25); if (thrown.length < 12) spawnThrown(v[0] ? 'pipe' : 'molo', V3(1), q, false); a.fig?.overlay('swing', 0.45); return; }
    case 'F': if (blazes.length < 8) blaze(new THREE.Vector3(n(0), n(1), n(2))); return;
    case 'c': if (typeof v[0] === 'string') showCall(a.name, a.c, v[0].slice(0, 44), new THREE.Vector3(n(1), n(2), n(3))); return;
    case 'e': if (mine) gotGear(a, num(v[1], 0, 4) | 0); return;
    case 'k': if (mine && a.id === MP.hostId) { ST.k++; if (v[1]) ST.sp++; } return;
    case 'w': if (WLIST[v[1]] && drops.length < 40) spawnDrop(WLIST[v[1]], new THREE.Vector3(n(2), n(3), n(4)), new THREE.Vector3(num(v[5], -9, 9), num(v[6], -9, 9), num(v[7], -9, 9)), n(8), num(v[9], 0, 10), String(v[0]).slice(0, 24), a.pos.clone()); return;
    case 'W': { const b = drops.find(b => b.key === v[0]); if (b) removeDrop(b); return; }
    case 'd': { const d = hotel.doors[v[0]]; if (!d) return; d.target = v[1] ? 1 : 0; d.swing = v[2] < 0 ? -1 : 1; d.fast = 0; if (!v[3]) d.locked = false; d.mpT = performance.now(); playAt(new THREE.Vector3(d.x, 1.2, d.z), 'door_1_open', 0.7, 3); return; }
  }
}
// ---------------------------------------------------------------- Zu Boden gehen und aufhelfen
function mpDown() {
  if (player.down) return; player.down = true; $('prompt').textContent = ''; player.hp = 0; player.reloading = 0; player.crouch = false; MP.down = 25; MP.downT = performance.now(); if (state !== 'play') { uiOpen = null; setState('play'); } for (const k in keys) keys[k] = false; $('downed').classList.add('on');
}
function mpUp() { player.down = false; MP.down = 0; $('downed').classList.remove('on'); standUp(); }
function mpRevive(a) { mpUp(); player.hp = 40; player.regenT = 3; player.slowT = 1; play('medkit_use', 0.8); message(esc(a.name) + ' hat dir aufgeholfen.'); }
function updateDown(dt) {
  if (!player.down) return; dt = Math.min(1.5, (performance.now() - (MP.downT || 0)) / 1000); MP.downT = performance.now(); const all = mates().every(a => a.down); if (all && MP.down > 4) MP.down = 4; MP.down -= dt; $('downt').textContent = all ? 'Niemand ist mehr auf den Beinen …' : 'Ein Mitspieler kann dir aufhelfen · sonst weiter am Checkpoint in ' + Math.ceil(Math.max(0, MP.down)) + ' s';
  if (MP.down <= 0) { mpUp(); respawn(true, all); }
}

// ---------------------------------------------------------------- Zustand senden und empfangen
function mpTick(dt) {
  if (!MP.room) return; MP.acc += dt; for (const a of MP.av.values()) updateMate(a, dt); updateMateLight();
  if (MP.on) updateDown(dt);
  if (!MP.on || MP.acc < 0.07) return; MP.acc = 0; mpSend();
}
function mpSend() {
  if (!MP.room) return; const p = { v: MV, n: MP.name || CHARS[MP.c].name, c: MP.c, g: MP.g, st: MP.st, t0: MP.t0, seed: MP.seed, hash: MP.hash, rd: MP.rd ? 1 : null, cd: MP.cd || null, df: MP.host || !MP.on && MP.lead ? (MP.on ? MP.df : SET.diff) : null, q: null, ch: MP.st === 'lobby' && MP.chatN ? [MP.chatN, MP.chatT] : null, s: null, e: null, w: null, m: null, dr: null, hid: document.hidden ? 1 : null };
  if (MP.on) {
    const now = performance.now(), P = player; while (MP.ev.length && (MP.ev.length > 24 || now - MP.evAge[0] > 2500)) { MP.ev.shift(); MP.evAge.shift(); }
    const r = v => Math.round(v * 100) / 100; p.k = Math.floor(now / 1000) % 1000;
    p.s = [r(P.pos.x), r(P.pos.y), r(P.pos.z), r(Math.atan2(Math.sin(P.yaw), Math.cos(P.yaw))), r(P.pitch), r(P.vel.x), r(P.vel.z), (P.crouch ? 1 : 0) | (P.light && P.battery > 0 ? 2 : 0) | (P.down ? 4 : 0) | (P.onGround ? 0 : 8) | (flags.fading ? 16 : 0) | (P.mark > 0 ? 32 : 0), WLIST.indexOf(P.weapon), Math.round(P.hp), Math.round((P.ten || 0) * 10)]; if (flags.won) p.q = statRow();
    p.e = MP.ev; p.w = MP.log; if (MP.host) { p.m = packMonsters(); if (mapIdx === 3) p.dr = hotel.doors.map(d => d.target > 0.5 ? 1 : 0).join(''); }
    while (p.m && p.m.length > 4 && JSON.stringify(p).length > 3700) p.m.pop();
    if (JSON.stringify(p).length > 3900) p.e = MP.ev.slice(-6);
  }
  MP.room.presence(p).catch(() => {});
}
function mpPeers() {
  if (!MP.room) return []; const L = []; for (const q of MP.room.peers()) { if (q.sameTab) { MP.me = q.peer; continue; } if (q.kind !== 'viewer') continue; const p = q.presence; if (!p || typeof p !== 'object' || p.v !== MV) continue;
    // Frische mit der eigenen Uhr messen: neu ist, was sich geändert hat
    const sig = q.updatedAt + '|' + p.k + '|' + (Array.isArray(p.s) ? p.s.join() : '') + '|' + (Array.isArray(p.e) && p.e.length ? p.e[p.e.length - 1][0] : ''); let s = MP.seen.get(q.peer); if (!s || s.sig !== sig) MP.seen.set(q.peer, s = { sig, t: performance.now() }); L.push({ id: q.peer, p, sig, age: performance.now() - s.t }); } return L;
}
function mpElect(L) {
  let best = document.hidden ? null : [MP.t0, MP.me || '~'], id = document.hidden ? null : MP.me; for (const { id: i, p, age } of L) { if (p.g !== MP.g || p.st !== 'play' || p.hid || age > 4500) continue; const k = [num(p.t0, 0, 1e15), i]; if (!best || k[0] < best[0] || k[0] === best[0] && k[1] < best[1]) { best = k; id = i; } }
  const was = MP.host; MP.hostId = id; MP.host = !!id && id === MP.me;
  if (MP.host && !was && MP.on) for (const m of monsters) if (!m.ghost && m.alive()) { m.home = m.pos.clone(); m.vel.set(0, 0, 0); m.path = null; m.repath = 0; m.last.copy(m.pos); if (m.kind !== 'doll' && !['chase', 'hang'].includes(m.state)) m.setState('idle'); }
}
function mpReceive() {
  const L = mpPeers(); if (MP.on) mpElect(L);
  const ids = new Set();
  for (const { id, p, sig } of L) {
    if (!MP.g || p.g !== MP.g) continue; ids.add(id); let a = MP.av.get(id);
    if (!a) { a = { id, pos: new THREE.Vector3(), np: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, hp: 100, evN: -1, age: 0, step: 0 }; MP.av.set(id, a); }
    a.name = cleanName(p.n); a.c = num(p.c, 0, 3) | 0; a.t0 = num(p.t0, 0, 1e15); const pl = p.st === 'play'; if (pl && !a.play && MP.on) message('<b>' + esc(a.name) + '</b> ist dabei.', 3); a.play = pl; a.st = p.st; a.hash = p.hash; if (a.sig === sig) continue; a.sig = sig; a.seenAt = performance.now();
    if (Array.isArray(p.s)) { const s = p.s.map(v => num(v)); a.np.set(s[0], s[1], s[2]); a.nyaw = s[3]; a.npitch = num(s[4], -1.5, 1.5); a.vel.set(num(s[5], -12, 12), 0, num(s[6], -12, 12)); a.crouch = !!(s[7] & 1); a.light = !!(s[7] & 2); a.down = !!(s[7] & 4); a.air = !!(s[7] & 8); a.fade = !!(s[7] & 16); a.mark = s[7] & 32 ? 1 : 0; a.ten = num(s[10], 0, 10) / 10; a.weapon = WLIST[s[8]] || 'fists'; a.hp = num(s[9], 0, 100); if (!a.init) { a.init = true; a.pos.copy(a.np); a.yaw = a.nyaw; } }
    if (Array.isArray(p.q)) { a.q = Array.from({ length: 9 }, (_, i) => num(p.q[i], 0, 1e6)); drawStats(); } if (typeof p.df === 'number' && (MP.on ? id === MP.hostId : !MP.lead)) { const o = MP.df; MP.df = num(p.df, 0, 3) | 0; if (o !== MP.df) drawDiff(); }
    if (!MP.on) continue;
    if (Array.isArray(p.w)) { const neu = p.w.slice(0, 200).filter(k => !MP.log.includes(k)); const lastM = neu.filter(k => typeof k === 'string' && k[0] === 'M').pop(); for (const k of neu) mpApply(k, a, neu.length > 3 && String(k)[0] === 'M' && k !== lastM); }
    if (Array.isArray(p.e)) { const mx = p.e.reduce((q, e) => Math.max(q, Array.isArray(e) ? num(e[0], 0, 1e9) : 0), 0); if (a.evN < 0) a.evN = mx; else { const from = a.evN; a.evN = Math.max(a.evN, mx); for (const e of p.e.slice(0, 40)) if (Array.isArray(e) && e[0] > from) { try { mpEvent(a, e); } catch (x) { console.warn('Ereignis', x); } } } }
    if (!MP.host && id === MP.hostId) { unpackMonsters(p.m); if (typeof p.dr === 'string') hotel.doors.forEach((d, i) => { const t = p.dr[i] === '1' ? 1 : 0; if (p.dr.length === hotel.doors.length && d.target !== t && performance.now() - (d.mpT || 0) > 1200) { d.target = t; d.fast = 1; } }); }
  }
  for (const [id, a] of MP.av) if (!ids.has(id)) { if (a.fig) { a.fig.remove(); for (const q of [a.it, a.it2]) { const i = interactables.indexOf(q); if (i >= 0) interactables.splice(i, 1); } } MP.av.delete(id); if (MP.on && a.play) message(esc(a.name) + ' hat das Spiel verlassen.', 4); }
  if (state === 'mp') drawLobby(); else if (MP.on && mpFreeChar()) mpSend();          // gleiche Figur doppelt: der Spätere weicht aus
}
function updateMate(a, dt) {
  if (!MP.on || !a.play || !a.init) return; a.age = (performance.now() - a.seenAt) / 1000; if (a.age > 12) { if (a.fig) { a.fig.group.visible = false; a.down = false; } return; }
  if (!a.fig || a.fig.ci !== a.c) {
    if (a.fig) a.fig.remove(); if (!buildChar(a.c)) return; a.fig = new Avatar(a.c, a.name); a.fig.group.position.copy(a.pos);
    if (!a.it) { a.it = addInteract(a.fig.group, () => a.name + ' aufhelfen', () => { mpEv('R', a.id); play('medkit_use', 0.7); a.down = false; ST.rev++; message('Du hilfst ' + esc(a.name) + ' auf.'); }, { range: 2.4, radius: 0.7, enabled: () => a.down && !player.down }); a.it.sphere.radius = 0.7; a.it2 = addInteract(a.fig.group, () => a.name + ' verbinden (' + Math.round(a.hp) + ' Leben)', () => mateHeal(a), { range: 2.2, radius: 0.4, enabled: () => !a.down && a.hp < 75 && inv.bandages > 0 && !player.down }); a.it2.sphere.radius = 0.4; }
  }
  a.fig.setName(a.name); const e = Math.min(a.age, 0.25), x = a.np.x + a.vel.x * e, z = a.np.z + a.vel.z * e, far = Math.hypot(x - a.pos.x, z - a.pos.z) > 4, k = far ? 1 : 1 - Math.exp(-dt * 13);
  a.pos.x += (x - a.pos.x) * k; a.pos.z += (z - a.pos.z) * k; a.pos.y += (a.np.y - a.pos.y) * k; a.yaw += Math.atan2(Math.sin(a.nyaw - a.yaw), Math.cos(a.nyaw - a.yaw)) * k; a.pitch += (a.npitch - a.pitch) * k;
  const d = a.pos.distanceTo(player.pos), F = a.fig; F.group.visible = zoneAt(a.pos) === zone || a.pos.x < 200 && player.pos.x < 200; F.pos.copy(a.pos); F.yaw = a.yaw; F.pitch = a.pitch; F.vel.copy(a.vel); if (F.group.visible && d < 90) F.update(dt, a); F.tag.visible = d < 45; if (F.group.visible) tickOutline(a, d); a.it2.sphere.center.set(a.pos.x, a.pos.y + 1.2, a.pos.z);
  a.it.sphere.center.set(a.pos.x, a.pos.y + 0.5, a.pos.z);
  if (!a.down) { const v = Math.hypot(a.vel.x, a.vel.z); if (v > 0.6 && !a.air) { a.step += v * dt; if (a.step > (v > 4 ? 1.7 : 1.3)) { a.step = 0; if (d < 25) playAt(a.pos.clone(), zone === 'forest' ? 'footstep_dirt_ufx_' + (1 + (zufall() * 4 | 0)) : zone === 'hotel' ? 'footstep_wood_a_' + (1 + (zufall() * 4 | 0)) : 'footstep_concrete_a_' + (1 + (zufall() * 4 | 0)), v > 4 ? 0.5 : 0.28, 3, rnd(0.9, 1.1)); if (MP.host) noise(a.pos, v > 4 ? 12 : a.crouch ? 1 : 3.5); } } pushBodies(a.pos, RADIUS, a.vel.x, a.vel.z, 1); }
}
// Ein gemeinsames Licht für die Taschenlampe des nächsten Mitspielers (nur im Mehrspieler vorhanden)
let mateLight = null;
function updateMateLight() {
  if (!MP.on) { if (mateLight && !MP.staged) mateLight.intensity = 0; return; }
  if (!mateLight) { mateLight = new THREE.SpotLight(0xfff0d8, 0, 26, 0.5, 0.6, 1.6); scene.add(mateLight, mateLight.target); }
  let b = null, bd = 45; for (const a of mates()) if (a.light && !a.down && a.fig && a.fig.group.visible) { const d = a.pos.distanceTo(player.pos); if (d < bd) { bd = d; b = a; } }
  mateLight.angle = 0.5; mateLight.intensity = b ? 40 : 0; if (!b) return; const f = tv.set(-Math.sin(b.yaw) * Math.cos(b.pitch), Math.sin(b.pitch), -Math.cos(b.yaw) * Math.cos(b.pitch));
  mateLight.position.set(b.pos.x + f.x * 0.45, b.pos.y + (b.crouch ? 0.9 : 1.4), b.pos.z + f.z * 0.45); mateLight.target.position.copy(mateLight.position).addScaledVector(f, 4);
}
function drawTeam() {
  const T = $('team'); if (!MP.on) return; const L = mates(), h = L.map(a => a.id + a.name + a.c + Math.round(a.hp) + a.down).join('|'); if (T.dataset.h === h) return; T.dataset.h = h; T.textContent = '';
  for (const a of L) { const r = document.createElement('div'); r.className = 'mate' + (a.down ? ' down' : ''); const im = document.createElement('img'); im.src = 'tex/face_' + (a.c + 1) + '.jpg'; im.alt = ''; const t = document.createElement('div'), n = document.createElement('span'); n.textContent = a.name + (a.down ? ' – am Boden!' : ''); const m = document.createElement('div'); m.className = 'meter'; const i = document.createElement('i'); i.style.width = a.hp + '%'; i.style.background = a.hp < 35 ? '#b32020' : '#6f8f5a'; m.append(i); t.append(n, m); r.append(im, t); T.append(r); }
}
// Startplätze nebeneinander statt ineinander
function mpSpread() {
  if (!MP.on) return; const L = [MP.me, ...MP.av.keys()].sort(), i = L.indexOf(MP.me); if (!i) return; const N = navFor(player.pos); if (!N) return;
  for (let k = 0; k < 8; k++) { const a = (i * 2.1) + k * 0.785, x = player.pos.x + Math.cos(a) * 1.1, z = player.pos.z + Math.sin(a) * 1.1; if (navFreeAt(N, x, z, player.pos.y) && navLine(N, player.pos.x, player.pos.z, x, z, player.pos.y)) { player.pos.x = x; player.pos.z = z; return; } }
}

// ---------------------------------------------------------------- Verbindung und Lobby
let mpNet = 'wait';
async function mpConnect() {
  try {
    const R = window.claude && window.claude.use ? await window.claude.use('room') : null; if (!R) { mpNet = 'none'; if (state === 'mp') drawLobby(); return; }
    MP.room = R; const bad = e => { mpNet = 'none'; MP.err = e && e.code || ''; MP.room = null; if (!MP.on && MP.g) { MP.note = 'Die Verbindung ging verloren.'; leaveGame(); } if (MP.on) { message('Verbindung verloren – du spielst allein weiter.', 6); for (const a of MP.av.values()) a.fig?.remove(); MP.av.clear(); mpUp(); MP.on = false; $('team').textContent = ''; } if (state === 'mp') drawLobby(); };
    R.onPeers(() => mpReceive(), bad); R.onConnection(c => { if (window.TR_WEB && MP.on && !c && mpNet === 'ok') message('Verbindung unterbrochen – neuer Versuch läuft …', 5); mpNet = c ? 'ok' : 'wait'; if (c) mpSend(); if (state === 'mp') drawLobby(); }, bad); addEventListener('visibilitychange', () => { if (MP.g) mpSend(); });
    setInterval(() => { if (MP.on) { mpReceive(); if (document.hidden) mpSend(); } }, 500);
  } catch (e) { mpNet = 'none'; }
}
// Startwert der Welt: von Mitspielern übernehmen, die schon da sind, sonst zufällig
function mpPickSeed() {
  let h = null; try { h = JSON.parse(window.name); window.name = ''; } catch (e) {}
  if (h && h.tiefenruh) { MP.seed = num(h.seed, 0, 4294967295); MP.rejoin = h; return; }
  const inv = invited(); let L = mpPeers().filter(q => num(q.p.seed, 0, 4294967295) > 0).sort((a, b) => num(a.p.t0, 0, 1e15) - num(b.p.t0, 0, 1e15)); if (inv && L.some(q => q.p.g === inv)) L = L.filter(q => q.p.g === inv); MP.seed = window.__seed ? window.__seed : L.length ? num(L[0].p.seed, 0, 4294967295) : 1 + Math.floor(Math.random() * 4294967000);
}
function worldHash() { let h = 7; const f = v => { h = Math.imul(h ^ Math.round(v * 10), 16777619) >>> 0; }; for (const i of interactables) { f(i.sphere.center.x); f(i.sphere.center.z); } for (const b of bodies) { f(b.p.x); f(b.p.z); } f(walls.length); f(+CODE); return h; }
function mpReady() { MP.baseIt = addInteract.n; MP.hash = worldHash(); let s = {}; try { s = JSON.parse(localStorage.getItem('tiefenruh_mp') || '{}'); } catch (e) {} MP.name = cleanName(s.n) === 'Spieler' ? '' : cleanName(s.n); MP.c = num(s.c, 0, 3) | 0; $('mpname').value = MP.name; mpSend(); if (MP.rejoin) { const r = MP.rejoin; MP.name = r.n ? cleanName(r.n) : ''; $('mpname').value = MP.name; MP.c = num(r.c, 0, 3) | 0; openLobby(); if (r.g) joinGame(String(r.g).slice(0, 8), true); } else joinInvite(); }
// Einladungslink (nur auf der eigenen Webseite): ?lobby=ABCDE führt direkt in die Lobby
const invited = () => window.TR_WEB ? (new URLSearchParams(location.search).get('lobby') || '').match(/^[A-Z]{5}$/)?.[0] : null;
function joinInvite() {
  const g = invited(); if (!g) return; history.replaceState(null, '', '/'); MP.note = 'Lobby wird gesucht …'; openLobby(); let n = 0;
  const T = setInterval(() => { if (MP.g || state !== 'mp') { clearInterval(T); return; } if (mpNet === 'ok' && games()[g]) { clearInterval(T); MP.note = ''; joinGame(g); } else if (++n > 30) { clearInterval(T); MP.note = 'Diese Lobby gibt es nicht mehr.'; drawLobby(); } }, 300);
}
async function copyInvite() {
  const u = location.origin + '/?lobby=' + MP.g, b = $('mpinvite'); try { await navigator.clipboard.writeText(u); b.textContent = 'Link kopiert'; setTimeout(() => { b.textContent = 'Einladungslink kopieren'; }, 2000); } catch (e) { chatAdd('', 'Einladungslink: ' + u); }
}
const saveMp = () => { try { localStorage.setItem('tiefenruh_mp', JSON.stringify({ n: MP.name, c: MP.c })); } catch (e) {} };
function games() { const G = {}; for (const { id, p } of mpPeers()) if (typeof p.g === 'string' && p.g && (p.st === 'lobby' || p.st === 'play')) (G[p.g] ||= []).push({ id, n: cleanName(p.n), c: num(p.c, 0, 3) | 0, t0: num(p.t0, 0, 1e15), st: p.st, seed: num(p.seed, 0, 4294967295), hash: p.hash, rd: !!p.rd, cd: num(p.cd, 0, 3) | 0, ch: Array.isArray(p.ch) && typeof p.ch[1] === 'string' ? [num(p.ch[0], 0, 1e6), p.ch[1].slice(0, 120)] : null }); for (const g in G) G[g].sort((a, b) => a.t0 - b.t0); return G; }
function openLobby() { setState('mp'); drawLobby(); }
function createGame() { MP.t0 = Date.now(); MP.g = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[zufall() * 24 | 0]).join(''); MP.st = 'lobby'; MP.lead = true; MP.note = ''; resetRoom(); mpSend(); drawLobby(); }
function joinGame(g, force) {
  const L = games()[g]; if (!L && !force) return; if (L && L.length >= 4) { MP.note = 'Dieses Spiel ist schon voll.'; drawLobby(); return; }
  if (L && L[0].seed !== MP.seed) { window.name = JSON.stringify({ tiefenruh: 1, seed: L[0].seed, g, n: MP.name, c: MP.c }); MP.note = 'Die Welt wird an das Spiel angepasst …'; drawLobby(); location.reload(); return; }
  MP.t0 = Date.now(); MP.g = g; MP.st = 'lobby'; MP.lead = false; MP.note = ''; resetRoom(); mpFreeChar(); mpSend(); drawLobby();
}
function leaveGame() { resetRoom(); clearStage(); MP.g = null; MP.st = 'menu'; MP.lead = false; for (const a of MP.av.values()) a.fig?.remove(); MP.av.clear(); mpSend(); drawLobby(); }
const taken = () => { const s = new Set(); if (MP.g) for (const a of MP.av.values()) if (a.c !== undefined) s.add(a.c); return s; };
function mpFreeChar() { const L = games()[MP.g] || [], s = new Set(L.filter(q => q.t0 < MP.t0 || q.t0 === MP.t0 && q.id < MP.me).map(q => q.c)); if (s.has(MP.c)) for (let i = 0; i < 4; i++) if (!s.has(i) && !L.some(q => q.c === i)) { MP.c = i; return true; } return false; }
function startMp() { if (MP.on || !MP.g) return; resetRoom(); clearStage(); MP.st = 'play'; MP.on = true; if (MP.lead) MP.df = SET.diff; MP.log = []; MP.ev = []; MP.evAge = []; mpElect(mpPeers()); saveMp(); startGame(SET.low, true); showOwnArms(); mpSpread(); mpSend(); }
let lobbyH = '';
const el = (tag, cl, txt) => { const e = document.createElement(tag); if (cl) e.className = cl; if (txt !== undefined) e.textContent = txt; return e; };
function resetRoom() { MP.rd = false; MP.cd = 0; clearInterval(MP.cdT); MP.cdT = 0; MP.chatN = 0; MP.chatT = ''; MP.chat = []; MP.chatSeen = new Map(); MP.here = null; $('chatlog').textContent = ''; }
const roomList = () => [...(games()[MP.g] || []), { id: MP.me, me: true, n: MP.name || CHARS[MP.c].name, c: MP.c, t0: MP.t0, hash: MP.hash, rd: MP.rd, cd: MP.cd }].sort((a, b) => a.t0 - b.t0 || (a.id < b.id ? -1 : 1)).slice(0, 4);
function chatAdd(who, txt) {
  const box = $('chatlog'), p = el('p', who ? '' : 'sys'); if (who) p.append(el('b', '', who + ': ')); p.append(txt); box.append(p); while (box.children.length > 40) box.firstChild.remove(); box.scrollTop = box.scrollHeight;
}
function sendChat() { const i = $('chatin'), t = i.value.trim().slice(0, 120); i.value = ''; if (!t || !MP.g) return; MP.chatN++; MP.chatT = t; chatAdd(MP.name || CHARS[MP.c].name, t); mpSend(); }
// Countdown läuft beim Leiter, die anderen zeigen ihn an
function stopCount() { if (!MP.cdT) return; clearInterval(MP.cdT); MP.cdT = 0; MP.cd = 0; mpSend(); }
function startCount() {
  if (MP.cdT) { stopCount(); drawLobby(); return; } if (!MP.lead || !roomList().every(q => q.me || q.rd)) return;
  MP.cd = 3; play('button_1', 0.7); mpSend(); drawLobby();
  MP.cdT = setInterval(() => { if (--MP.cd <= 0) { startMp(); return; } play('button_1', 0.7); mpSend(); drawLobby(); }, 1000);
}
function drawLobby() {
  const G = games(), my = MP.g && (G[MP.g] || []);
  if (MP.g && MP.st === 'lobby') {
    if (mpFreeChar()) mpSend(); if (my.some(q => q.st === 'play')) return startMp(); MP.lead = !my.some(q => q.t0 < MP.t0 || q.t0 === MP.t0 && q.id < MP.me);
    if (MP.cdT && (!MP.lead || !my.every(q => q.rd))) stopCount();
    // Kommen, Gehen und Chat der anderen
    const now = new Map(my.map(q => [q.id, q.n])); if (MP.here) { for (const [id, n] of now) if (!MP.here.has(id)) { chatAdd('', n + ' ist beigetreten.'); play('button_1', 0.5, 1.3); } for (const [id, n] of MP.here) if (!now.has(id)) chatAdd('', n + ' ist gegangen.'); } MP.here = now;
    for (const q of my) if (q.ch && q.ch[0] > (MP.chatSeen.get(q.id) || 0)) { MP.chatSeen.set(q.id, q.ch[0]); chatAdd(q.n, q.ch[1]); play('button_1', 0.3, 1.6); }
  }
  const h = JSON.stringify([G, MP.g, MP.c, mpNet, MP.note, MP.lead, MP.name, MP.rd, MP.cd, MP.df, SET.diff]); if (h === lobbyH) return; lobbyH = h;
  $('mp').classList.toggle('room', !!MP.g); $('mpbrowse').hidden = !!MP.g; $('mproom').hidden = !MP.g;
  if (MP.g) drawRoom(); else drawBrowse(G);
}
function drawBrowse(G) {
  const box = $('mplist'); box.textContent = ''; const line = (t, cl) => box.append(el('p', cl || 'small', t)); $('mpnew').disabled = mpNet !== 'ok';
  if (MP.note) line(MP.note, 'small warn');
  if (window.TR_WEB && mpNet !== 'ok') return line('Verbinde mit dem Server … Dauert es länger, ist er gerade nicht erreichbar oder das Tageslimit ist verbraucht.');
  if (mpNet === 'none') return line('Mehrspieler ist hier nicht verfügbar. Ihr müsst bei Claude angemeldet sein, und der Besitzer muss euch über „Teilen“ persönlich einladen. Der öffentliche Link allein reicht nicht. Allein spielen geht immer.', 'small warn');
  if (mpNet !== 'ok') return line('Verbinde …');
  const L = Object.entries(G); if (!L.length) line('Noch keine offene Lobby. Erstelle eine – deine Freunde sehen sie hier, sobald sie die Seite offen haben.');
  for (const [g, q] of L) {
    const b = el('button', 'game'), t = el('span'), fs = el('span', 'faces'), run = q.some(x => x.st === 'play'); t.append(el('b', '', 'Lobby von ' + q[0].n), el('small', '', q.length + ' von 4 · ' + (q.length >= 4 ? 'voll' : run ? 'Spiel läuft, Einstieg möglich' : 'wartet auf Spieler')));
    for (const x of q.slice(0, 4)) { const im = el('img'); im.src = 'tex/face_' + (x.c + 1) + '.jpg'; im.alt = CHARS[x.c].name; fs.append(im); } b.append(t, fs); b.disabled = q.length >= 4; b.onclick = () => joinGame(g); box.append(b);
  }
}
function drawRoom() {
  const all = roomList(), tk = taken(), lead = all[0], cd = lead.cd, wait = all.filter(q => !q.rd && q !== lead).length;
  $('roomname').textContent = 'Lobby von ' + lead.n; $('roomsub').textContent = 'Kapitel 1 · Anlage 7 · ' + all.length + ' von 4 Spielern';
  document.querySelectorAll('.chr').forEach((b, i) => { b.classList.toggle('on', i === MP.c); b.setAttribute('aria-pressed', i === MP.c); b.disabled = tk.has(i) && i !== MP.c; });
  drawDiff(); const box = $('slots'); box.textContent = '';
  for (let i = 0; i < 4; i++) {
    const q = all[i], d = el('div', 'slot' + (q ? '' : ' free') + (q && q.me ? ' me' : '')); if (!q) { d.append(el('b', '', 'Frei'), el('small', '', 'Wartet auf Mitspieler')); box.append(d); continue; }
    d.append(el('b', '', q.n + (q.me ? ' (du)' : '')), el('small', '', CHARS[q.c].name + ' · ' + CHARS[q.c].sub), el('i', q === lead ? 'lead' : q.rd ? 'rd' : '', q === lead ? 'Leiter' : q.rd ? 'Bereit' : 'Nicht bereit')); box.append(d);
  }
  $('mpready').hidden = MP.lead; $('mpready').textContent = MP.rd ? 'Doch nicht bereit' : 'Bereit'; $('mpready').classList.toggle('ghost', !!MP.rd);
  $('mpstart').hidden = !MP.lead; $('mpstart').disabled = wait > 0; $('mpstart').textContent = MP.cdT ? 'Abbrechen' : all.length === 1 ? 'Allein starten' : 'Spiel starten';
  $('count').textContent = cd > 0 ? cd : '';
  const bad = all.some(q => q.hash !== lead.hash); $('roominfo').className = 'small' + (bad ? ' warn' : '');
  $('roominfo').textContent = bad ? 'Nicht alle haben dieselbe Welt. Bitte Seite neu laden und denselben Browser benutzen.' : cd > 0 ? 'Gleich geht es los …' : MP.lead ? (wait ? 'Noch ' + wait + (wait === 1 ? ' Spieler ist' : ' Spieler sind') + ' nicht bereit.' : all.length === 1 ? window.TR_WEB && !window.TR_SERVER ? 'Schick deinen Freunden den Link und das Passwort.' : 'Freunde sehen deine Lobby unter „Mehrspieler“.' : 'Alle sind bereit.') : MP.rd ? 'Warte auf den Leiter …' : 'Wähle deine Figur und melde dich bereit.';
}
// ---------------------------------------------------------------- 3D-Bühne: die Figuren stehen am Startpunkt im Industriegebiet
const stage = new Map(), READYW = ['pistol', 'crowbar', 'axe', 'rifle'];
function clearStage() { for (const a of stage.values()) a.remove(); if (stage.size || MP.staged) { stage.clear(); MP.staged = false; applySettings(); if (mateLight) mateLight.intensity = 0; } }
function updateStage(dt, t) {
  MP.staged = true; const S = yard.start, D = 5.1, tan = Math.tan(20 * DEG), as = innerWidth / innerHeight, all = roomList(), ids = new Set(all.map(q => q.id));
  if (camera.fov !== 40) { camera.fov = 40; camera.updateProjectionMatrix(); }
  const dist = Math.min(6.4, Math.max(D, 3.9 / (2 * tan * as))), W = Math.min(2 * dist * tan * as, 8.4), sw = Math.sin(t * 0.3) * 0.05; camera.position.set(S.x + sw, 1.32, S.z - 3.2 + dist); camera.rotation.set(-0.15, 0, 0); camera.getWorldDirection(camDir);
  if (!mateLight) { mateLight = new THREE.SpotLight(0xfff0d8, 0, 26, 0.5, 0.6, 1.6); scene.add(mateLight, mateLight.target); }
  mateLight.position.set(S.x + 1.2, 3.4, S.z + 1.6); mateLight.target.position.set(S.x, 0.9, S.z - 3.2); mateLight.angle = 0.85; mateLight.intensity = 60;
  for (const [id, a] of stage) if (!ids.has(id) || all.find(q => q.id === id).c !== a.ci) { a.remove(); stage.delete(id); }
  all.forEach((q, i) => {
    let a = stage.get(q.id); if (!a) { if (!buildChar(q.c)) return; a = new Avatar(q.c, ''); a.tag.visible = false; stage.set(q.id, a); a.sx = (i - 1.5) / 4 * W; }
    const x = (i - 1.5) / 4 * W; a.sx += (x - a.sx) * Math.min(1, dt * 5); const go = x - a.sx; a.pos.set(S.x + a.sx, groundY(S.x + a.sx, S.z - 3.2), S.z - 3.2); a.yaw = Math.PI + a.sx * 0.1 + (i < 2 ? -0.3 : 0.3); a.vel.set(Math.abs(go) > 0.08 ? go * 4 : 0, 0, 0); a.pitch = 0;
    const rd = q.rd || i === 0; a.update(dt, { weapon: rd ? READYW[q.c] : 'fists', light: false, rest: true }); a.tag.visible = false;
  });
}
function setupLobby() {
  const box = $('chars'); CHARS.forEach((c, i) => { const b = document.createElement('button'); b.className = 'chr'; const im = document.createElement('img'); im.src = 'tex/face_' + (i + 1) + '.jpg'; im.alt = ''; const n = document.createElement('b'), s = document.createElement('small'); n.textContent = c.name; s.textContent = c.sub; b.append(im, n, s); b.onclick = () => { MP.c = i; saveMp(); mpSend(); lobbyH = ''; drawLobby(); }; box.append(b); });
  if (window.TR_SERVER) { $('quit').hidden = false; $('quit').onclick = () => window.close(); }
  $('mpbtn').onclick = openLobby; $('mpnew').onclick = createGame; $('mpinvite').hidden = !window.TR_WEB || !!window.TR_SERVER; $('mpinvite').onclick = copyInvite; addEventListener('tr-voll', e => { if (MP.g !== e.detail || MP.on) return; leaveGame(); MP.note = 'Diese Lobby ist schon voll.'; drawLobby(); }); $('mpleave').onclick = leaveGame; $('mpstart').onclick = startCount; $('mpback').onclick = () => { MP.note = ''; setState('start'); };
  $('mpready').onclick = () => { MP.rd = !MP.rd; play('button_1', 0.6); mpSend(); drawLobby(); };
  $('chatform').onsubmit = e => { e.preventDefault(); sendChat(); }; $('chatin').onkeydown = e => e.stopPropagation();
  $('mpname').oninput = e => { const v = e.target.value; MP.name = v.trim() ? cleanName(v) : ''; saveMp(); mpSend(); lobbyH = ''; drawLobby(); }; $('mpname').onkeydown = e => e.stopPropagation();
}
