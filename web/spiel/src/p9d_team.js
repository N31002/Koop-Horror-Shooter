// ================================================================ WURFWAFFEN, HEILUNG, BODENKAMPF, ZURUFE, AUSWERTUNG
// Eigene Vorräte (nicht Teil des gemeinsamen Fortschritts: jeder findet und trägt seine eigenen)
const gear = { molo: 0, pipe: 0, pills: 0 };
const GEAR = {
  molo: { n: 'Molotow', max: 2, key: '4', txt: 'Molotow. <b>[4]</b> wirft ihn. Feuer hält auch die Großen auf.', col: 0xffb070 },
  pipe: { n: 'Rohrbombe', max: 2, key: '5', txt: 'Rohrbombe. <b>[5]</b> wirft sie. Das Piepen lockt die Infizierten an.', col: 0xff8060 },
  pills: { n: 'Schmerztabletten', max: 2, key: 'B', txt: 'Schmerztabletten. <b>[B]</b> schluckt sie.', col: 0xc0ffd0 },
};
const GMODEL = { molo: ['glass_bottle_1', 0.27], pills: ['pills_bottle_1', 0.11] };
const GMAT = {}; const gmat = c => GMAT[c] ||= new THREE.MeshLambertMaterial({ color: c });
function buildGear(k) {
  if (k === 'pipe') {                                                     // Rohr mit Kappen, Klebeband, Draht und Lämpchen
    const g = new THREE.Group(), add = (geo, c, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, c === 0xff2010 ? new THREE.MeshBasicMaterial({ color: c }) : gmat(c)); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; g.add(m); }, cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 8);
    add(cyl(0.027, 0.24), 0x7d7468, 0, 0, 0); for (const y of [-0.12, 0.12]) add(cyl(0.036, 0.045), 0x5a3a26, 0, y, 0); for (const y of [-0.045, 0.045]) add(cyl(0.0305, 0.03), 0x1b1a19, 0, y, 0);
    add(new THREE.BoxGeometry(0.05, 0.075, 0.026), 0x2f3a2c, 0, 0, 0.036); add(new THREE.BoxGeometry(0.014, 0.014, 0.012), 0xff2010, 0.012, 0.02, 0.052); add(cyl(0.003, 0.09), 0xa82a1e, -0.016, 0.07, 0.034, -0.25); return g;
  }
  const [n, L] = GMODEL[k], g = new THREE.Group(), m = gltfs[n].scene.clone(true); g.add(m); const b = new THREE.Box3().setFromObject(m), z = b.getSize(new THREE.Vector3()), s = L / Math.max(z.x, z.y, z.z), c = b.getCenter(new THREE.Vector3()); m.scale.multiplyScalar(s); m.position.sub(c).multiplyScalar(s);
  if (k === 'molo') { const r = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.07, 0.022), new THREE.MeshLambertMaterial({ color: 0xc9bda0 })); r.position.y = L / 2 + 0.02; r.rotation.z = 0.25; g.add(r); }
  return g;
}
function layGear(k, p, yaw) {
  const o = buildGear(k), h = new THREE.Group(), q = new THREE.Group(); while (o.children.length) h.add(o.children[0]); if (k !== 'pills') h.rotation.z = Math.PI / 2; q.add(h); q.updateMatrixWorld(true); h.position.y -= new THREE.Box3().setFromObject(q).min.y; const G = GEAR[k];
  return pickup(q, [p[0], p[1] + 0.006, p[2]], () => gear[k] >= G.max ? G.n + ' – du trägst schon ' + G.max : G.n + ' nehmen', () => { if (MP.remote) return false; if (gear[k] >= G.max) { play('button_2', 0.5, 0.8); return false; } gear[k]++; message(G.txt); if (k === 'pills') play('b_pills', 0.8); }, { r: yaw, color: G.col });
}
const GPLACE = { yard: [3, 3, 4], forest: [2, 2, 2], bunker: [2, 2, 2], hotel: [2, 2, 3], office: [1, 1, 2], metro: [1, 1, 1], city: [2, 2, 2] };
function placeGear() {
  const base = lootBase(), out = placeGear.log = [];
  for (const z in GPLACE) { const B = bShuffle((base[z] || []).slice()), used = [], L = []; ['molo', 'pipe', 'pills'].forEach((k, i) => { for (let j = 0; j < GPLACE[z][i]; j++) L.push(k); });
    for (const k of bShuffle(L)) { let ok = false; for (const far of [14, 6, 0]) { for (const b of B) { if (used.some(u => Math.hypot(u[0] - b[0], u[2] - b[2]) < far)) continue; const s = weaponSpot(b, 0.3); if (!s) continue; used.push(b); layGear(k, s.p, s.yaw); out.push([z, k, ...s.p.map(v => +v.toFixed(2))]); ok = true; break; } if (ok) break; } if (!ok) out.push([z, k, 'KEIN PLATZ']); } }
}

// ---------------------------------------------------------------- Werfen
const thrown = [], blazes = []; let throwCd = 0;
function throwGear(k) {
  if (state !== 'play' || player.down || throwCd > 0) return; if (!gear[k]) { play('button_2', 0.4, 0.8); return; }
  gear[k]--; throwCd = 0.9; arms.shoveT = 1; player.cool = Math.max(player.cool, 0.45); kickView(-0.8, 0.3); play('b_throw1', 0.8) || play('b_throw', 0.8); const r = v => Math.round(v * 100) / 100;
  const p = camera.position.clone().addScaledVector(camDir, 0.35), v = camDir.clone().multiplyScalar(13.5).add(new THREE.Vector3(player.vel.x * 0.5, 2.6, player.vel.z * 0.5)); if (blocked(camera.position.clone(), p.clone())) p.copy(camera.position);
  spawnThrown(k, p, v, true); mpEv('b', k === 'molo' ? 0 : 1, r(p.x), r(p.y), r(p.z), r(v.x), r(v.y), r(v.z));
}
function spawnThrown(k, p, v, mine) {
  const o = buildGear(k); scene.add(o); o.position.copy(p); const T = { k, o, p: p.clone(), v: v.clone(), mine, t: 0, acc: 0, beep: 0.2, w: new THREE.Vector3(rnd(-9, 9), rnd(-3, 3), rnd(-9, 9)), rest: false };
  const s = T.s = new THREE.Sprite(k === 'molo' ? new THREE.SpriteMaterial({ map: flames()[0], transparent: true, depthWrite: false, color: 0xffd0a0, fog: false }) : new THREE.SpriteMaterial({ map: glintTex ||= glowTexture(), color: 0xff2010, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.scale.setScalar(k === 'molo' ? 0.22 : 0.5); scene.add(s); thrown.push(T); return T;
}
const FUSE = 6;
// Rohrbombe, der ein Infizierter gerade nachläuft
function lureFor(z) { let b = null, bd = 24; for (const T of thrown) if (T.k === 'pipe' && T.t > 0.4) { const d = distY(T.p, z.pos); if (d < bd) { bd = d; b = T; } } return b; }
function updateThrown(dt) {
  throwCd = Math.max(0, throwCd - dt);
  for (let i = thrown.length - 1; i >= 0; i--) {
    const T = thrown[i]; T.t += dt; T.acc = Math.min(T.acc + dt, 0.1); let hit = null;
    while (T.acc >= PH && !hit) {
      T.acc -= PH; if (T.rest) continue; T.v.y -= PG * 0.85 * PH; const d = T.v.length() * PH; pRay.origin.copy(T.p); pRay.direction.copy(T.v).normalize(); const h = collider.boundsTree.raycastFirst(pRay, THREE.DoubleSide);
      if (T.k === 'molo' && T.mine) for (const m of monsters) if (m.alive() && !m.ghost && m.group.visible && m.hitCenter(_lt).distanceTo(T.p) < m.cfg.hitR * 0.9) { hit = T.p.clone(); break; }
      if (h && h.distance < d + 0.05) {
        const n = h.face.normal.clone(); if (n.dot(pRay.direction) > 0) n.negate(); T.p.copy(h.point).addScaledVector(n, 0.055); if (T.k === 'molo') { hit = T.p.clone(); break; }
        const vn = T.v.dot(n); if (vn < -1.2) playAt(T.p.clone(), 'b_bounce1', Math.min(0.9, -vn * 0.12), 4, rnd(0.9, 1.1)); T.v.addScaledVector(n, -1.38 * vn).multiplyScalar(0.72); T.w.multiplyScalar(0.7); if (n.y > 0.6 && T.v.length() < 0.7) T.rest = true;
      } else T.p.addScaledVector(T.v, PH);
      if (T.p.y < groundY(T.p.x, T.p.z) - 0.3) { T.p.y = groundY(T.p.x, T.p.z) + 0.05; if (T.k === 'molo') hit = T.p.clone(); else T.rest = true; }
    }
    T.o.position.copy(T.p); if (!T.rest) { T.o.rotation.x += T.w.x * dt; T.o.rotation.z += T.w.z * dt; } T.s.position.copy(T.p);
    const gone = () => { scene.remove(T.o); scene.remove(T.s); thrown.splice(i, 1); };
    if (T.k === 'molo') { T.s.position.y += 0.12; T.s.material.map = flames()[(T.t * 12 | 0) % 4]; if (hit || T.t > 8) { gone(); if (T.mine && hit) { const r = v => Math.round(v * 100) / 100; blaze(hit); mpEv('F', r(hit.x), r(hit.y), r(hit.z)); } } continue; }
    T.beep -= dt; if (T.beep <= 0) { T.beep = Math.max(0.09, 0.62 * (1 - T.t / FUSE)); T.lit = 0.07; playAt(T.p.clone(), 'b_beep', 1.1, 7, 1 + T.t / FUSE * 0.25); if (hosting()) noise(T.p, 26); } T.lit = (T.lit || 0) - dt; T.s.visible = T.lit > 0; T.s.position.y += 0.05;
    if (T.t >= FUSE) { gone(); const c = T.p.clone(); c.y += 0.2; blast(c, { r: 7.5, dm: 34, dp: 45, why: 'Die Rohrbombe hat dich zerrissen.' }); playAt(c, 'b_grenade', 2, 16); }
  }
}
// ---------------------------------------------------------------- Feuer
let blazeLight = null, fireTex = null;
// Flammenbilder: unruhige Zungen statt gleichmäßiger Zacken
const fireFrames = () => fireTex ||= Array.from({ length: 6 }, (_, f) => pixCanvas(44, (x, y) => { const h = (y + 1) / 2, sway = (vnoise(h * 2.6 + f * 3.1, f * 7.7) - 0.5) * 1.1 * h, lick = 0.55 + 0.75 * vnoise(x * 3.1 + f * 5.3, 2 + f), w = 0.8 * Math.max(0, 1 - h / Math.min(1, lick)) ** 0.9 * (0.6 + 0.6 * vnoise(x * 2.2 + f * 5.3, h * 4 - f * 1.9)), v = Math.abs(x - sway) / Math.max(0.01, w); return v < 1 ? fireCol(0.2 + 0.72 * Math.max(v * 0.9, h * 0.95 + 0.3 * (vnoise(x * 5 + f * 2, h * 6 - f * 4) - 0.5))) : null; }));
function blaze(p) {
  playAt(p.clone(), 'b_glass', 1, 6); playAt(p.clone(), 'b_whoosh', 1.4, 8); const B = { p: p.clone(), t: 0, T: 9, r: 2.7, tick: 0, S: [] }, R = new THREE.Ray(); B.p.y += 0.25;
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4, r = B.r * Math.sqrt((i + 0.5) / 34), q = new THREE.Vector3(B.p.x + Math.cos(a) * r, B.p.y, B.p.z + Math.sin(a) * r); if (i && blocked(B.p.clone(), q.clone())) continue; R.origin.copy(q); R.direction.set(0, -1, 0); const h = collider.boundsTree.raycastFirst(R, THREE.DoubleSide), y = h ? h.point.y : groundY(q.x, q.z); if (B.p.y - y > 2.6) continue; if (!i) B.y = y;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireFrames()[0], transparent: true, depthWrite: false, opacity: 0.95, fog: false })); s.center.set(0.5, 0.04); s.position.set(q.x, y, q.z); s.userData = { d: r * 0.09, h: rnd(0.6, 1.5) * (1.3 - 0.55 * r / B.r), w: rnd(0.6, 1.15) * (Math.random() < 0.5 ? -1 : 1), o: rnd(0, 9) }; s.scale.setScalar(0.01); scene.add(s); B.S.push(s);
  }
  B.y ??= p.y; const o = new THREE.Object3D(); o.position.copy(B.p); sndRoot.add(o); if (buffers.b_fire) { const a = B.a = new THREE.PositionalAudio(listener); a.setBuffer(buffers.b_fire); loopSeam(a, 'b_fire'); a.setRefDistance(5); a.setRolloffFactor(1.6); a.setVolume(1); o.add(a); a.play(); } B.o = o; blazes.push(B);
  for (const t of threads) if (!t.cut && t.m.distanceTo(B.p) < B.r + 1) cutThread(t); if (hosting()) noise(B.p, 22);
}
// Schaden ohne Blut, ohne Panzer: Feuer und Sprengung
function burn(m, n, dir, pow) { const h = hitDir, b = noBlood; hurtSrc = 'fire'; noBlood = true; hitDir = dir; try { m.damage(n, false, null, pow); } finally { hurtSrc = null; noBlood = b; hitDir = h; } }
const _bd = new THREE.Vector3(0, 1, 0);
function updateBlazes(dt, t) {
  if (!blazeLight) { blazeLight = new THREE.PointLight(0xff8a30, 0, 16, 1.5); scene.add(blazeLight); } let near = null, nd = 2500;
  for (let i = blazes.length - 1; i >= 0; i--) {
    const B = blazes[i]; B.t += dt; const k = Math.min(1, B.t * 3) * Math.min(1, Math.max(0, B.T - B.t) / 1.5), d = B.p.distanceToSquared(player.pos); if (d < nd) { nd = d; near = B; B.k = k; }
    for (const s of B.S) { const u = s.userData, q = Math.max(0, Math.min(1, (B.t - u.d) * 5)) * k; s.material.map = fireFrames()[((t * 12 + u.o) | 0) % 6]; s.scale.set(u.w * q + 0.001 * Math.sign(u.w), u.h * q * (0.85 + 0.2 * Math.sin(t * 11 + u.o * 3)) + 0.001, 1); }
    if (B.a) B.a.setVolume(k); B.sm = (B.sm || 0) - dt; if (B.sm <= 0 && FX.ready) { B.sm = 0.22; const a = rnd(0, 6.28); fxSmoke(_lt.set(B.p.x + Math.cos(a) * 1.4, B.y + 1.1, B.p.z + Math.sin(a) * 1.4), _lo.set(0, 1.3, 0), 0.4, 0.9, 0.3, 1.1, 0x1c1814); }
    B.tick -= dt; if (B.tick <= 0) {
      B.tick = 0.5; const inside = p => Math.hypot(p.x - B.p.x, p.z - B.p.z) < B.r + 0.25 && p.y > B.y - 0.8 && p.y < B.y + 1.7;
      if (B.t < B.T - 0.8) { for (const m of monsters) if (m.alive() && !m.ghost && !m.off && inside(m.pos)) m.fire = 4; if (inside(player.pos)) hurtPlayer(4, 'Du bist im eigenen Feuer verbrannt.', null); }
    }
    if (B.t >= B.T) { for (const s of B.S) { scene.remove(s); s.material.dispose(); } if (B.a) B.a.stop(); sndRoot.remove(B.o); blazes.splice(i, 1); }
  }
  // Brennende laufen weiter und brennen nach
  for (const m of monsters) if (m.fire > 0) { if (!m.alive()) { m.fire = 0; continue; } m.fire -= dt; m.fireT = (m.fireT || 0) - dt; if (FX.ready && Math.random() < dt * 14) fxPoint(FX.spark, m.pos.x + rnd(-0.25, 0.25), m.pos.y + rnd(0.3, m.cfg.h * 0.8), m.pos.z + rnd(-0.25, 0.25), 0, rnd(0.8, 2), 0, 2.2, 0.9, 0.2, 1, rnd(0.02, 0.05), 0.4, -1); if (m.fireT <= 0) { m.fireT = 0.5; if (hosting()) burn(m, m.cfg.z ? 1.5 : 0.9, _bd, 0.1); } }
  const P = !blazes.length && thrown.find(T => T.k === 'molo'); if (near) { blazeLight.position.set(near.p.x, near.y + 1.3, near.p.z); blazeLight.intensity = 42 * near.k * (0.85 + 0.15 * Math.sin(t * 17)); } else if (P) { blazeLight.position.copy(P.p); blazeLight.intensity = 5; } else blazeLight.intensity = 0;
}

// ---------------------------------------------------------------- Heilen und Weitergeben
function takePills() { if (!gear.pills || player.hp >= 100 || player.down || state !== 'play') return; gear.pills--; player.hp = Math.min(100, player.hp + 30); player.calm = 20; ST.heal++; play('b_pills', 0.9); message('Der Schmerz lässt nach.', 2.5); }
function mateHeal(a) { if (inv.bandages <= 0) return; inv.bandages--; a.hp = Math.min(100, a.hp + 45); ST.heal++; mpEv('e', a.id, 0); play('medkit_use', 0.8); message('Du verbindest ' + esc(a.name) + '.', 2.5); }
const aimedMate = (max = 3.2) => { let b = null, bd = max; for (const a of mates()) { const d = _lt.set(a.pos.x, a.pos.y + (a.down ? 0.4 : 1.2), a.pos.z).sub(camera.position).length(); if (d < bd && _lt.divideScalar(d || 1).dot(camDir) > 0.8) { bd = d; b = a; } } return b; };
function giveGear() {
  const a = aimedMate(); if (!a) { if (MP.on) message('Sieh jemanden aus der Nähe an, um etwas zu geben.', 2.5); return; } const k = gear.pills ? 1 : inv.bandages ? 4 : gear.molo ? 2 : gear.pipe ? 3 : 0; if (!k) return message('Du hast nichts zum Weitergeben.', 2);
  if (k === 4) inv.bandages--; else gear[[0, 'pills', 'molo', 'pipe'][k]]--; mpEv('e', a.id, k); play('item_pickup', 0.6); message(esc(a.name) + ' bekommt: ' + ['', 'Schmerztabletten', 'Molotow', 'Rohrbombe', 'Verband'][k], 2.5);
}
function gotGear(a, k) { const n = esc(a.name); if (k === 0) { player.hp = Math.min(100, player.hp + 45); play('medkit_use', 0.8); message(n + ' verbindet dich.', 3); } else if (k === 4) { inv.bandages++; play('item_pickup', 0.7); message(n + ' gibt dir einen Verband.', 3); } else { const g = [0, 'pills', 'molo', 'pipe'][k]; if (!g) return; gear[g]++; play('item_pickup', 0.7); message(n + ' gibt dir: ' + GEAR[g].n + ' <b>[' + GEAR[g].key + ']</b>', 3.5); } }

// ---------------------------------------------------------------- Allein am Boden: weiterschießen und sich aufraffen
const SOLO = { t: 0, hp: 0, n: 0, why: '', kind: null };
function goDown(why, kind) {
  if (MP.on) ST.down++; player.wasW = player.weapon; mpDown(); const s = inSlot('side'); if (s && player.weapon !== s) selectWeapon(s, true); if (MP.on) return; ST.down++; SOLO.n++; SOLO.t = 13; SOLO.hp = 90; SOLO.why = why; SOLO.kind = kind; play('sfx_impact_mx_5', 0.6, 0.8); player.shake = 1;
}
function downHit(n, why, kind) { SOLO.hp -= n; player.shake = Math.max(player.shake, 0.6); player.hurtT = 1; play('sharp_hit_light_bloody', 0.9, 0.7); ST.dt += n; if (SOLO.hp <= 0) endDown(why, kind); }
function endDown(why, kind) { mpUp(); player.hp = 0; if (kind && SCARE[kind]) startScare(kind, 1.3, () => die(why), true); else die(why); }
function standUp() { const w = player.wasW; if (w && player.owned[w] && player.weapon !== w) selectWeapon(w, true); player.wasW = null; }
function updateSolo(dt) {
  if (MP.on || !player.down) return; SOLO.t -= dt; $('downt').textContent = 'Du raffst dich auf in ' + Math.ceil(Math.max(0, SOLO.t)) + ' s · ' + (inSlot('side') ? 'Schieß weiter!' : 'Halte durch!') + (SOLO.n >= 2 ? ' · Das ist dein letztes Mal.' : ''); $('downbar').style.width = Math.max(0, SOLO.hp / 90 * 100) + '%';
  if (SOLO.t <= 0) { mpUp(); player.hp = 35; player.regenT = 3; player.slowT = 1; play('medkit_use', 0.7); message(SOLO.n >= 2 ? 'Du kommst hoch. <b>Noch ein Sturz, und es ist vorbei.</b> Ein Verband hilft.' : 'Du kommst wieder auf die Beine.', 4); for (const m of monsters) if (m.alive() && !m.ghost && m.pos.distanceTo(player.pos) < 2.2) m.shoved(_lt.subVectors(m.pos, player.pos).setY(0).normalize().clone()); }
}

// ---------------------------------------------------------------- Zurufe
const VOICE = ['a', 'b', 'c', 'a'], VRATE = [1, 1, 1, 0.86]; let callCd = 0; const callL = [];
function showCall(name, c, txt, pos, fake) {
  c = num(c, 0, 3) | 0; const n = 2 + (Math.random() * 2 | 0); for (let i = 0; i < n; i++) setTimeout(() => playAt(pos.clone(), sv('v_' + VOICE[c]), 1.6, 9, VRATE[c] * (fake ? 0.78 - i * 0.07 : rnd(0.96, 1.08))), i * 210);
  const e = el('p', fake ? 'fake' : ''), b = el('b', '', name + ':'); e.append(b, ' ' + txt); $('calls').append(e); while ($('calls').children.length > 4) $('calls').firstChild.remove(); setTimeout(() => e.remove(), 5200);
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 48; const x = cv.getContext('2d'); x.font = '500 27px Oswald, sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,.85)'; x.strokeText(txt, 192, 33, 376); x.fillStyle = '#ffe7b0'; x.fillText(txt, 192, 33, 376); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false })); s.position.copy(pos); scene.add(s); callL.push({ s, t: 4, fake });
}
function updateCalls(dt) { callCd = Math.max(0, callCd - dt); for (let i = callL.length - 1; i >= 0; i--) { const q = callL[i]; q.t -= dt; const d = Math.max(3, q.s.position.distanceTo(camera.position)), k = d * 0.05; q.s.scale.set(k * 8, k, 1); q.s.material.opacity = Math.min(1, q.t) * (q.fake && Math.random() < 0.25 ? 0.2 : 1); if (q.t <= 0) { scene.remove(q.s); q.s.material.map.dispose(); q.s.material.dispose(); callL.splice(i, 1); } } if (sayT > 0) { sayT -= dt; if (sayT <= 0) $('spec').style.opacity = 0; } }
function callOut(txt, pos, auto) {
  if (callCd > 0 || state !== 'play' || auto && !MP.on) return; callCd = auto ? 2.5 : 1.2; const r = v => Math.round(v * 10) / 10, p = pos || new THREE.Vector3(player.pos.x, player.pos.y + 1.9, player.pos.z); txt = txt.slice(0, 44); mpEv('c', txt, r(p.x), r(p.y), r(p.z)); showCall(MP.on ? MP.name || CHARS[MP.c].name : 'Du', MP.c, txt, p.clone()); if (!auto) noise(player.pos, 9);
}
// [T]: sagt, was gerade passt
function callSmart() {
  if (player.down) return callOut('Ich brauche Hilfe!'); let best = null, bd = 0.965; for (const m of monsters) { if (!m.alive() || m.ghost || !m.group.visible) continue; m.hitCenter(_lt); const c = _lt.clone(), d = _lt.sub(camera.position).normalize().dot(camDir); if (d > bd && !blocked(camera.position.clone(), c.clone())) { bd = d; best = [m, c]; } }
  if (best) return callOut(SPEC[best[0].kind] ? 'Achtung, ' + SPEC[best[0].kind].name.slice(4) + '!' : hordeAlive() > 4 ? 'Da kommen viele!' : 'Infizierte!', best[1].setY(best[1].y + 0.7));
  const dn = mates().find(a => a.down); if (dn) return callOut('Halte durch, ' + dn.name + '!'); if (focus) { const l = typeof focus.label === 'function' ? focus.label() : focus.label; return callOut('Hier: ' + l.replace(/ (nehmen|einsammeln|aufheben|einstecken).*$/, ''), focus.sphere.center.clone().setY(focus.sphere.center.y + 0.4)); }
  if (player.hp < 35) return callOut(inv.bandages || gear.pills ? 'Wartet, ich bin verletzt!' : 'Hat jemand einen Verband?'); shotRay.origin.copy(camera.position); shotRay.direction.copy(camDir); const h = collider.boundsTree.raycastFirst(shotRay, THREE.DoubleSide); if (h && h.distance < 45 && h.distance > 3) return callOut('Dorthin!', h.point.clone().setY(h.point.y + 0.4)); callOut('Hierher!');
}

// ---------------------------------------------------------------- Umrisse der Mitspieler hinter Wänden
function outline(fig) {
  const m = fig.om = new THREE.MeshBasicMaterial({ color: 0x3a6a8a, blending: THREE.AdditiveBlending, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false }), L = []; fig.model.traverse(o => { if (o.isSkinnedMesh) L.push(o); });
  fig.ol = L.map(o => { const s = new THREE.SkinnedMesh(o.geometry, m); s.bind(o.skeleton, o.bindMatrix); s.frustumCulled = false; s.renderOrder = 5; o.renderOrder = 6; s.position.copy(o.position); s.quaternion.copy(o.quaternion); s.scale.copy(o.scale); o.parent.add(s); return s; });
}
function tickOutline(a, d) { const F = a.fig; if (!F.ol) outline(F); const v = d > 3 && d < 70; for (const s of F.ol) s.visible = v; F.om.color.setHex(a.down ? 0x9a2418 : a.hp < 35 ? 0x7a5a1a : 0x1f4a66); }

// ---------------------------------------------------------------- Auswertung
const statRow = () => [ST.k, ST.sp, ST.hs, ST.sh, ST.hit, Math.round(ST.dt), ST.rev, ST.down, ST.heal];
function countKill(m) { if (!hosting()) return; const sp = SPEC[m.kind] ? 1 : 0; if (m.by && m.by !== MP.me) mpEv('k', m.by, sp); else { ST.k++; ST.sp += sp; } }
function drawStats() {
  if (state !== 'win') return; const L = [{ n: MP.on ? MP.name || CHARS[MP.c].name : 'Du', q: statRow() }, ...mates().filter(a => a.q).map(a => ({ n: a.name, q: a.q }))], h = JSON.stringify(L); if (drawStats.h === h) return; drawStats.h = h;
  const T = $('winstat'); T.textContent = ''; const row = (t, c) => { const r = el('tr'); c.forEach((v, i) => { const q = el(t || !i ? 'th' : 'td', '', String(v)); if (t || !i) q.scope = t ? 'col' : 'row'; r.append(q); }); T.append(r); }; row(1, ['', ...L.map(l => l.n)]);
  for (const [n, f] of [['Besiegte Infizierte', q => q[0]], ['davon Spezial-Infizierte', q => q[1]], ['Kopftreffer', q => q[2]], ['Trefferquote', q => q[3] ? Math.round(100 * q[4] / q[3]) + ' %' : '–'], ['Erlittener Schaden', q => q[5]], ['Zu Boden gegangen', q => q[7]], ['Aufgeholfen', q => q[6]], ['Geheilt', q => q[8]]]) if (n !== 'Aufgeholfen' || MP.on) row(0, [n, ...L.map(l => f(l.q))]);
}
// Schwierigkeit: im Hauptmenü und (für den Leiter) in der Lobby
function drawDiff() { for (const box of document.querySelectorAll('.diff')) { if (!box.children.length) DIFFS.forEach((d, i) => { const b = el('button', '', d.n); b.type = 'button'; b.onclick = () => { SET.diff = i; saveSettings(); play('button_1', 0.4); drawDiff(); if (MP.g) mpSend(); }; box.append(b); }); const room = box.id === 'roomdiff', v = room && !MP.lead ? MP.df ?? 1 : SET.diff; [...box.children].forEach((b, i) => { b.classList.toggle('on', i === v); b.setAttribute('aria-pressed', i === v); b.disabled = room && !MP.lead; }); } }

function updateTeamplay(dt) { const t = clock.elapsedTime; updateTension(dt); updateSpecials(dt); updateThrown(dt); updateBlazes(dt, t); updateSolo(dt); updateCalls(dt); player.calm = Math.max(0, (player.calm || 0) - dt); }
