
// ================================================================ KAPITEL-ABLAUF
const zoneAt = (p) => p.x > 1700 ? 'city' : p.x > 1300 ? 'metro' : p.x > 900 ? 'office' : p.x > 500 ? 'hotel' : p.x > 200 ? 'bunker' : p.z < -30 ? 'forest' : 'yard';
let CODE = '';
const MAPS = [
  { id: 'yard', name: 'Industriegebiet', sub: 'Werk Tiefenruh · Nacht', tasks: [
    { id: 'fuel', text: () => 'Finde Benzin für den Generator', target: () => !inv.fuel && W.jerry },
    { id: 'starter', text: () => 'Finde eine Batterie für den Generator' },
    { id: 'power', text: () => 'Starte den Generator am Nordtor', target: () => W.generator.position },
    { id: 'gate', text: () => 'Öffne das Tor zum Wald · Code: <b style="white-space:nowrap">' + codeText() + '</b>', target: () => W.keypad.position },
  ] },
  { id: 'forest', name: 'Wald', sub: 'Der Pfad zur Anlage 7', tasks: [
    { id: 'hut', text: () => 'Finde die Försterhütte', target: () => W.hut.position },
    { id: 'batt', text: () => 'Sammle Autobatterien (' + inv.batteries + '/3)', target: () => nearestOf(W.batteries.filter(o => !o.userData.gone).map(o => o.position)) },
    { id: 'bdoor', text: () => 'Bring den Strom zur Bunkertür', target: () => W.powerBox.o.position },
  ] },
  { id: 'bunker', name: 'Bunker', sub: 'Anlage 7 · unter dem Wald', tasks: [
    { id: 'levers', text: () => 'Lege die Notstromhebel um (' + leverCount() + '/3)', target: () => nearestOf(W.levers.filter(l => !l.done).map(l => l.m.o.position)) },
    { id: 'card', text: () => 'Finde die Schlüsselkarte Stufe 2', target: () => W.cardObj.position },
    { id: 'lift', text: () => 'Öffne den Tresor und nimm den Aufzug', target: () => flags.vaultOpen ? (flags.liftReady ? W.liftB.panel : W.liftB.call).position : W.cardReader.position },
  ] },
  { id: 'hotel', name: 'Hotel Tiefenruh', sub: 'Keller · Gästezimmer', tasks: [
    { id: 'key', text: () => 'Hol den Generalschlüssel an der Rezeption', target: () => W.masterKey.position },
    { id: 'fuses', text: () => 'Sammle Sicherungen (' + inv.fuses + '/3)', target: () => nearestOf(W.fuses.filter(o => !o.userData.gone).map(o => o.position)) },
    { id: 'escape', text: () => flags.liftCalled ? 'Überlebe, bis der Aufzug kommt!' : 'Setz die Sicherungen ein und flieh mit dem Aufzug', target: () => flags.exitOpen ? W.liftH2.panel.position : W.fuseBox.o.position },
  ] },
];
let mapIdx = 0;
const done = new Set();
const leverCount = () => W.levers ? W.levers.filter(l => l.done).length : 0;
const nearestOf = (list) => { let b = null, bd = 1e9; for (const p of list) { const d = p.distanceTo(player.pos); if (d < bd) { bd = d; b = p; } } return b; };
const codeText = () => (inv.codeA ? CODE[0] + CODE[1] : '_ _') + ' ' + (inv.codeB ? CODE[2] + CODE[3] : '_ _');
function complete(id, msg) {
  if (done.has(id)) return;
  done.add(id); play('new_objective', 0.7); if (msg) message(msg, 5);
  renderTasks();
}
function renderTasks() {
  const M = MAPS[mapIdx];
  let h = '<div class="mt">' + M.name + '</div>';
  for (const t of M.tasks) h += '<div class="task' + (done.has(t.id) ? ' ok' : '') + '"><i></i><span>' + t.text() + '</span></div>';
  if ($('tasks').dataset.h !== h) { $('tasks').dataset.h = h; $('tasks').innerHTML = h; }
}
let checkpoint = null;
function mapStart(i, spawn, yaw) {
  mapIdx = i; const M = MAPS[i];
  checkpoint = { pos: spawn.clone(), yaw, idx: i };
  showZone(M.name, M.sub);
  renderTasks(); if (MP.on && player.down) { mpUp(); player.hp = 50; } if (i > 1) mpSpread();
  (!MP.on || MP.host) && SPAWN[M.id] && !flags['spawn_' + M.id] && (flags['spawn_' + M.id] = true, SPAWN[M.id]());
}
let zoneTimer = 0;
function showZone(n, s) { $('zone').innerHTML = n + '<small>' + s + '</small>'; $('zone').style.opacity = 1; zoneTimer = 4; }
let msgTimer = 0;
function message(t, dur = 4.5) { const m = $('msg'); m.innerHTML = t; m.style.opacity = 1; msgTimer = dur; }

// ---------------------------------------------------------------- Gegner je Karte
const V = (x, z, y) => new THREE.Vector3(x, y ?? groundY(x, z), z);
const SPAWN = {
  yard() {
    const T = yard.tiles.map(([c, r]) => { const [x, z] = ypos(c, r); return V(x, z); }).filter(p => p.distanceTo(yard.start) > 26 && navFreeAt(NAV.yard, p.x, p.z));
    const way = p0 => { const w = [p0]; for (let k = 0; k < 6; k++) { const l = T.filter(p => { const d = p.distanceTo(w[w.length - 1]); return d > 8 && d < 26; }); w.push(pick(l.length ? l : T)); } return w; };
    const far = (n, f) => { const l = T.filter(f); return (l.length ? l : T)[(Math.random() * (l.length || T.length)) | 0].clone(); };
    const a = far(0, p => p.z < 40 && p.x < 0), b = far(0, p => p.z > 30 && p.x > 20), c = far(0, p => p.z < 30 && p.x > 10);
    W.contortYard = new Monster('contort', a, { mode: 'patrol', way: way(a.clone()) });
    new Monster('hound', b, { mode: 'patrol', way: way(b.clone()) }); new Monster('hound', c, { mode: 'patrol', way: way(c.clone()) });
    // Hülle lauert im Gebäude mit dem Benzin, eine Weberin hängt in einer anderen Halle
    const near = (x, z) => { const k = nearestFree(NAV.yard, navIdx(NAV.yard, x, z)); return k < 0 ? V(x, z) : V(NAV.yard.x0 + (k % NAV.yard.nx + 0.5) * 0.5, NAV.yard.z0 + (((k / NAV.yard.nx) | 0) + 0.5) * 0.5); };
    const H = Object.values(yard.halls), fh = H.slice().sort((p, q) => Math.hypot(p.cx - W.jerry.x, p.cz - W.jerry.z) - Math.hypot(q.cx - W.jerry.x, q.cz - W.jerry.z))[0], oh = pick(H.filter(h => h !== fh));
    W.wrapperYard = new Monster('wrapper', near(fh.cx + 2.5, fh.cz + 1.5), { mode: 'lurk', dir: Math.PI, wakeR: 7, bigScare: true });
    new Monster('weaver', near(oh.cx - 2.5, oh.cz - 1.5), { mode: 'hang', dir: 0 });
  },
  forest() {
    new Monster('hound', V(-12, -70), { mode: 'patrol', way: [V(-12, -70), V(-20, -96), V(-6, -112), V(8, -92), V(4, -66)] });
    new Monster('hound', V(22, -100), { mode: 'patrol', way: [V(22, -100), V(34, -120), V(14, -132), V(6, -110)] });
    new Monster('hound', V(20, -50), { mode: 'patrol', way: [V(20, -50), V(36, -66), V(20, -78), V(10, -60)] });
    W.wrapperWreck = new Monster('wrapper', V(-35.5, -131), { mode: 'lurk', dir: 0.6, wakeR: 7, bigScare: true });
    W.doll = new Doll(V(-29, -83.5), { wake: () => flags.axe });
    new Monster('contort', V(-40, -145), { mode: 'patrol', way: [V(-40, -145), V(-20, -150), V(-8, -138), V(-30, -120)] });
  },
  bunker() {
    const far = bShuffle(bunker.far.slice()), at = c => V(c.x, c.z, 0), way = n => { const w = []; for (let k = 0; k < n; k++) w.push(at(far[(Math.random() * far.length) | 0])); return w; };
    const w1 = way(5); new Monster('contort', w1[0].clone(), { mode: 'patrol', way: w1 });
    const w2 = way(4); new Monster('contort', w2[0].clone(), { mode: 'patrol', way: w2 });
    const rooms = bShuffle(['lager', 'generator', 'schlaf', 'werkstatt', 'tresor'].map(k => bunker.rooms[k]));
    new Monster('weaver', V(rooms[0].cx, rooms[0].cz, 0), { mode: 'hang', dir: Math.PI });
    const dead = far.filter(c => c.dead >= 0), other = far.filter(c => c.axis);
    const c1 = dead[0] || other[0], c2 = dead[1] || other[1], c3 = dead[2] || other[2];
    new Monster('hound', at(c1), { mode: 'lurk', dir: 0, wakeR: 9 }); new Monster('hound', at(c2), { mode: 'lurk', dir: 2, wakeR: 8 });
    new Monster('wrapper', at(c3), { mode: 'lurk', dir: 0.3, wakeR: 9, bigScare: true });
  },
  hotel() {
    const free = hotel.cells.filter(c => !c.fuse && c.type !== 'lift' && c.type !== 'exit' && c.type !== 'reception' && (c.i + c.j) > 2);
    const pickCell = (pred) => { const l = free.filter(pred); const c = l.length ? pick(l) : pick(free); free.splice(free.indexOf(c), 1); return c; };
    for (let k = 0; k < 2; k++) { const c = pickCell(c => c.type === 'bed'); new Monster('wrapper', V(c.cx + rnd(-1, 1), c.cz + rnd(-1, 1), 0), { mode: 'lurk', wakeR: 7, bigScare: k === 0 }); }
    const way = []; for (let k = 0; k < 5; k++) { const c = pick(hotel.cells.filter(c => !c.fuse)); way.push(V(c.cx, c.cz, 0)); }
    new Monster('contort', way[0].clone(), { mode: 'patrol', way });
    const lc = pickCell(c => c.type === 'lounge'); new Monster('weaver', V(lc.cx + 0.6, lc.cz + 0.6, 0), { mode: 'hang' });
    const rc = hotel.cells.find(c => c.type === 'reception'); W.dollH = new Doll(V(rc.cx + 1.6, rc.cz + 1.6, 0), { wake: () => inv.masterKey });
    const hc = pickCell(() => true); new Monster('hound', V(hc.cx, hc.cz, 0), { mode: 'lurk', wakeR: 8 });
  },
};

// ---------------------------------------------------------------- Gegenstände, Rätsel, Ereignisse
function blood(p, size, rot = 0) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fff'; const blob = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  blob(64, 64, rnd(18, 28)); for (let k = 0; k < 16; k++) { const a = rnd(0, 6.28), d = rnd(14, 52); blob(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, rnd(2, 9) * (1 - d / 70)); }
  g.globalCompositeOperation = 'source-in';
  if (texs.blood && texs.blood.image) g.drawImage(texs.blood.image, 0, 0, 128, 128); else { g.fillStyle = '#4a0606'; g.fillRect(0, 0, 128, 128); }
  g.fillStyle = 'rgba(50,0,0,0.4)'; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(p[0], p[1] + 0.02, p[2]); m.rotation.x = -Math.PI / 2; m.rotation.z = rot; scene.add(m); return m;
}
function showNote(html) { if (MP.remote) return; play('view_note', 0.7); $('notetxt').innerHTML = html; showUI('note'); }
let kbuf = '', kTarget = null;
function openKeypad(code, ok) { if (MP.remote) return; kTarget = { code, ok }; kbuf = ''; drawKeypad(); showUI('keypad'); play('button_1', 0.5); }
function drawKeypad() { $('kdisp').textContent = (kbuf + '____').slice(0, 4); }
function keypadPress(k) {
  if (k === 'del') { kbuf = kbuf.slice(0, -1); play('button_2', 0.5); }
  else if (k === 'ok') {
    if (kbuf === kTarget.code) { play('button_1', 0.7); hideUI(); kTarget.ok(); }
    else { play('button_2', 1, 0.7); play('firearm_universal_empty_barrel', 0.6, 0.6); kbuf = ''; $('kdisp').textContent = 'FEHL'; setTimeout(drawKeypad, 700); noise(player.pos, 20); return; }
  } else if (kbuf.length < 4) { kbuf += k; play('button_1', 0.4, 1 + kbuf.length * 0.05); }
  drawKeypad();
}
let genSound = null;
function setupGame() {
  // ---------- Industriegebiet: alles jedes Mal woanders versteckt
  const hide = yardHide();
  pickup('rusty_crowbar_mx_1', [yard.start.x - 1.6, 0.04, yard.start.z - 5.5], takeLabel('crowbar'), () => { giveWeapon('crowbar'); message('Eine rostige Brechstange. Besser als nichts. <b>[Linksklick]</b> zuschlagen.'); }, { r: 80, s: 1 });
  W.jerry = pickup('jerrycan_mx_1', hide.get(true, 'fuel'), 'Benzinkanister nehmen', () => { inv.fuel = true; complete('fuel', 'Der Kanister ist halb voll. Das reicht für den Generator.'); }, { r: 30, s: 1 }).position;
  W.starter = pickup('car_battery_1', hide.get(true, 'battery'), 'Starterbatterie nehmen', () => { inv.starter = true; complete('starter', 'Eine geladene Batterie. Damit springt der Generator an.'); }, { r: 10, s: 1 }).position;
  W.codeNote = pickup('note_1', hide.get(true, 'note'), 'Zettel lesen', () => {
    inv.codeA = true; renderTasks();
    showNote('Sicherheitsdienst – Nachtschicht<br>Torcode Nord ab heute geändert:<br><span class="big">' + CODE[0] + ' ' + CODE[1] + ' _ _</span><br>Den Rest hat Kowalski rot an eine Hofmauer gesprüht, damit ihn keiner vergisst.<br>Und: <u>Niemand</u> geht mehr allein in die Hallen.');
  }, { s: 1.5 }).position;
  pickup(buildGun('glock'), (p => [p[0], p[1] + 0.03, p[2]])(hide.get(true, 'gun')), takeLabel('pistol'), () => { giveWeapon('pistol'); player.mag = 6; player.reserve += 6; message('Eine Glock. Noch 6 Schuss im Magazin. <b>[R]</b> nachladen.'); }, { r: 30, rx: Math.PI / 2 });
  for (let k = 0; k < 6; k++) {
    const [n, l, f] = [['ammo_box_mp_1', 'Munition nehmen', () => { player.reserve += 8; message('+8 Schuss'); }], ['bandage_mp_1', 'Verband nehmen', () => { inv.bandages++; message('Verband eingesteckt. <b>[H]</b> heilt dich.'); }], ['battery_mp_1', 'Batterie für die Lampe', () => { player.battery = 100; message('Taschenlampe voll aufgeladen.'); }]][k % 3];
    pickup(n, hide.get(false, 'loot'), l, f);
  }
  { const walls0 = bShuffle(yard.plain.slice()), e = walls0[0], put = (e, y, txt, o) => sprayDecal(txt, yard.at(e, 0, 0.02, y), e.rot, o); W.codeEdge = e;
    W.codeSpray = put(e, 1.75, CODE[2] + ' ' + CODE[3], { w: 1.8 }); put(e, 2.65, 'NORD', { w: 1.4, color: '#c8c0b0', font: 'bold 90px Impact, sans-serif' });
    ['SIE HÖREN DICH', 'LAUF', 'NICHT ALLEIN', 'KEIN AUSGANG', 'ES ATMET', 'SCHICHTENDE'].forEach((t, k) => { const q = walls0[k + 1]; if (q) put(q, 1.6, t, { w: 2.4, color: k % 2 ? '#c8c0b0' : '#8a1414', font: 'bold 76px Impact, sans-serif' }); }); }
  snapMounts();
  addInteract(W.codeSpray, 'Graffiti ansehen', () => { if (!inv.codeB) { inv.codeB = true; play('view_note', 0.5); message('Zwei Ziffern, frisch gesprüht: <b>' + CODE[2] + ' ' + CODE[3] + '</b>'); renderTasks(); } }, { range: 6, radius: 0.9, enabled: () => !inv.codeB });
  addInteract(W.generator, () => flags.gen ? 'Generator läuft' : inv.fuel && inv.starter ? 'Generator betanken und starten' : 'Generator (braucht Benzin und Batterie)', () => {
    if (flags.gen) return;
    if (!inv.fuel || !inv.starter) { message(!inv.fuel && !inv.starter ? 'Tank leer, Batterie tot. Ich brauche beides.' : !inv.fuel ? 'Der Tank ist leer. Ich brauche Benzin.' : 'Er springt nicht an. Ich brauche eine Batterie.'); play('button_2', 0.5); return; }
    flags.gen = true; complete('power', 'Der Generator springt an. Das hört man meilenweit…');
    play('lever_1', 0.8); setTimeout(() => {
      genSound = new THREE.PositionalAudio(listener); genSound.setBuffer(buffers.generator_1_loop); genSound.setLoop(true); genSound.setRefDistance(4); genSound.setVolume(1.2); W.generator.add(genSound); genSound.play();
      for (const L of lamps) if (L.p.distanceTo(W.generator.position) < 12) L.on = 1;
      W.gateLamp.color.set(0x2aff5a);
      noise(W.generator.position, 70);
      // Der Lärm lockt Hunde aus dem Containerlager an
      setTimeout(() => { for (const p of yard.tiles.map(([c, r]) => { const q = ypos(c, r); return V(q[0], q[1]); }).filter(p => { const d = p.distanceTo(player.pos); return d > 16 && d < 26 && navFreeAt(NAV.yard, p.x, p.z); }).sort(() => Math.random() - 0.5).slice(0, 2)) { const h = new Monster('hound', p, { mode: 'lurk' }); h.last.copy(player.pos); h.alert(); } play('dog_hybrid_1', 0.9); message('Da kommt etwas!'); }, 3500);
    }, 900);
  }, { range: 2.8, radius: 1.0 });
  W.openGate = () => {
    if (flags.gateOpen) return; flags.gateOpen = true; complete('gate', 'Das Tor rattert zur Seite. Der Wald wartet.');
    play('rusty_gate_mx_1', 1); setTimeout(() => play('heavy_door_lock-unlock_1', 0.6), 300);
  };
  addInteract(W.keypad, () => flags.gateOpen ? 'Tor ist offen' : 'Code eingeben', () => {
    if (flags.gateOpen) return;
    if (!flags.gen) { message('Das Tastenfeld ist tot. Kein Strom.'); play('button_2', 0.6); return; }
    openKeypad(CODE, () => { if (mpOnce('K')) W.openGate(); });
  }, { range: 2.4, radius: 0.5 });

  // ---------- Wald
  const hx = -26, hz = -86;
  pickup('axe_mx_1', [hx + 2.5, H(hx + 2.6, hz + 1.8) + 0.98, hz + 1.6], takeLabel('axe'), () => {
    giveWeapon('axe'); flags.axe = true; complete('hut', 'Eine schwere Axt. Und ein Zettel daneben…');
    setTimeout(() => { if (W.hutDoor) { flags.hutDoorOpen = true; playAt(W.hut.position.clone().setY(1.2), 'heavy_door_open-close_1', 1.2, 4, 0.6); } play('sfx_someone_is_watching_you_mx_1', 0.7); }, 2500);
  }, { r: 10, s: 1 });
  pickup('note_1', [hx + 2.0, H(hx + 2.6, hz + 1.8) + 0.98, hz + 2.1], 'Zettel lesen', () => {
    showNote('Die Tür zur Anlage geht nur mit Strom auf.<br>Ich habe die drei Batterien aus dem Wagen versteckt:<br>– am <b>Hochstand</b> im Nordosten<br>– an der <b>Feuerstelle</b> im Osten<br>– beim <b>Wrack</b> im Westen<br>Bleib auf dem Weg. Die Hunde riechen Angst.');
  }, { s: 1.5 });
  pickup('bandage_mp_1', [hx + 1.8, H(hx + 1.8, hz - 2.2) + 0.02, hz - 2.2], 'Verband nehmen', () => { inv.bandages++; message('Verband eingesteckt.'); });
  W.batteries = [];
  const batt = (p) => { const o = pickup('car_battery_1', p, 'Autobatterie nehmen', () => { inv.batteries++; renderTasks(); message('Autobatterie (' + inv.batteries + '/3)'); if (inv.batteries >= 3) complete('batt', 'Alle drei Batterien. Jetzt zum Bunker am Ende des Weges.'); if (inv.batteries === 2) setTimeout(() => phantom('runner') || phantom('watcher'), 2500); }, { s: 1 }); W.batteries.push(o); };
  batt([29 - 0.4, H(28.6, -111.8) + 0.37, -112 + 0.2]);
  batt([29 + 1.6, H(30.6, -61.2) + 0.02, -61.2]);
  batt([-33 + 2.8, H(-30.2, -129.6) + 0.02, -129.6]);
  pickup('knife_mp_1', [29 - 1.3, H(27.7, -59) + 0.03, -59], takeLabel('knife'), () => { giveWeapon('knife'); message('Ein Jagdmesser. Schnell, aber kurz.'); }, { s: 1.2 });
  pickup('ammo_box_mp_1', [29 + 0.8, H(29.8, -112.6) + 0.02, -112.6], 'Munition nehmen', () => { player.reserve += 8; message('+8 Schuss'); });
  addInteract(W.powerBox.o, () => flags.bunkerDoor ? 'Strom liegt an' : 'Batterien einsetzen (' + inv.batteries + '/3)', () => {
    if (flags.bunkerDoor) return;
    if (inv.batteries < 3) { message('Ich brauche drei Batterien. Ich habe ' + inv.batteries + '.'); play('button_2', 0.6); return; }
    flags.bunkerDoor = true; complete('bdoor', 'Klonk. Irgendwo tief unten springt etwas an.');
    play('lever_1', 0.9); W.bunkerLamp.on = 1;
    setTimeout(() => { play('heavy_door_lock-unlock_1', 1); bunker.outerTarget = 1; }, 1200);
    setTimeout(() => phantom('watcher'), 3500);
  }, { range: 2.4, radius: 0.5 });

  // ---------- Bunker
  W.levers = [W.leverA, W.leverB, W.leverC].map(m => ({ m, done: false }));
  for (const L of W.levers) addInteract(L.m.o, () => L.done ? 'Hebel umgelegt' : 'Notstromhebel umlegen', () => {
    if (L.done) return; L.done = true; play('lever_1', 1); play('blunt_hit_metal', 0.6); renderTasks(); noise(player.pos, 14);
    L.m.o.rotation.z += 0.3;
    if (leverCount() === 3) powerBunker(); else { flickerT = 0.5; message('Hebel ' + leverCount() + ' von 3.'); }
  }, { range: 2.4, radius: 0.5 });
  W.cardObj = pickup('keycard_1_authorization_level_2', bunker.cardPos, 'Schlüsselkarte nehmen', () => { inv.card = true; complete('card', 'Schlüsselkarte „Stufe 2“. Für den Tresor.'); }, { s: 2.2, r: 20, color: 0x9ad0ff });
  { const [gx, gy, gz] = bunker.gunPos, L = bunker.loot;
    pickup(buildGun('ak'), [gx, gy + 0.018, gz], takeLabel('rifle'), () => { giveWeapon('rifle'); player.rmag = 10; player.rres += 10; message('Eine alte AK-47. 10 Schuss im Magazin – laut, aber stark. <b>[1]</b> auswählen.'); }, { r: 0, rx: Math.PI / 2, color: 0xffd9a0 });
    pickup('ammo_box_mp_1', bunker.gunAmmo, 'Gewehrpatronen nehmen', () => { player.rres += 10; message('+10 Gewehrpatronen'); }, { color: 0xffb070 });
    const give = [['ammo_box_mp_1', 'Munition nehmen', () => { player.reserve += 10; message('+10 Schuss'); }], ['bandage_mp_1', 'Verband nehmen', () => { inv.bandages++; message('Verband eingesteckt.'); }],
      ['battery_mp_1', 'Batterie für die Lampe', () => { player.battery = 100; message('Taschenlampe voll aufgeladen.'); }]];
    L.forEach((p, k) => pickup(give[k % 3][0], p, give[k % 3][1], give[k % 3][2])); }
  addInteract(W.cardReader, () => flags.vaultOpen ? 'Tresor offen' : 'Kartenleser', () => {
    if (flags.vaultOpen) return;
    if (!flags.bunkerPower) { message('Der Leser ist dunkel. Kein Strom.'); play('button_2', 0.6); return; }
    if (!inv.card) { message('Zugang verweigert. Ich brauche eine Karte der Stufe 2.'); play('button_2', 0.8); return; }
    flags.vaultOpen = true; play('button_1', 0.8); play('heavy_door_lock-unlock_1', 1); bunker.vaultTarget = 1; W.cardLamp.color.set(0x2aff5a);
    message('Die Tresortür gleitet auf. Dahinter: ein Aufzug.');
  }, { range: 2.4, radius: 0.5 });
  addInteract(W.liftB.call, () => flags.liftB ? 'Aufzug kommt …' : 'Aufzug rufen', () => {
    if (flags.liftB) return;
    flags.liftB = true; play('button_1', 0.8); message('Der Aufzug ruckelt los…');
    setTimeout(() => { flags.liftReady = true; W.liftB.lamp.on = 1; liftOpen(W.liftB); message('Der Aufzug ist da. Steig ein.'); }, 5000);
  }, { range: 2.6, radius: 0.4, enabled: () => !flags.liftReady });
  liftPanel(W.liftB, 'Knopf drücken: Nach oben', () => { complete('lift'); goHotel(); });
  liftPanel(W.liftH2, 'Knopf drücken: Nach unten', () => { complete('escape'); goOffice(); });

  // ---------- Hotel
  const rc = hotel.cells.find(c => c.type === 'reception');
  W.masterKey = pickup('key_mp_2', [rc.cx + 0.2, 0.975, rc.cz - 0.9], 'Generalschlüssel nehmen', () => {
    inv.masterKey = true; complete('key', 'Der Generalschlüssel. Damit gehen die verschlossenen Zimmer auf.');
    setTimeout(() => { for (const L of lamps) if (L.group === 'hotel' && L.p.distanceTo(player.pos) < 14) L.dead = 6; flickerT = 1.5; play('impact_glass', 0.9); play('sfx_poltergeist_mx_2', 0.9); }, 1500);
  }, { s: 1.2, color: 0xffe08a });
  W.fuses = [];
  for (const [i, j] of hotel.fuseRooms) {
    const c = hotel.cells.find(c => c.i === i && c.j === j);
    const o = pickup('battery_mp_1', [c.cx + rnd(-0.8, 0.8), 0.03, c.cz + rnd(-0.8, 0.8)], 'Sicherung nehmen', () => { inv.fuses++; renderTasks(); message('Sicherung (' + inv.fuses + '/3)'); if (inv.fuses >= 3) complete('fuses', 'Drei Sicherungen. Jetzt zum Aufzug in der hintersten Ecke.'); else setTimeout(() => phantom('door') || phantom('lightsout'), 2000); }, { s: 1.6, color: 0x9ad0ff });
    W.fuses.push(o);
  }
  for (let k = 0; k < 4; k++) { const c = pick(hotel.cells.filter(c => !c.fuse && c.type !== 'lift')); pickup(k % 2 ? 'ammo_box_mp_1' : 'bandage_mp_1', [c.cx + rnd(-1.2, 1.2), 0.02, c.cz + rnd(-1.2, 1.2)], k % 2 ? 'Munition nehmen' : 'Verband nehmen', () => { if (k % 2) { player.reserve += 8; message('+8 Schuss'); } else { inv.bandages++; message('Verband eingesteckt.'); } }); }
  for (const [di, d] of hotel.doors.entries()) {
    d.locked = hotel.locked.has(d.k);
    if (d.locked) d.open = d.target = 0;
    const o = new THREE.Object3D(); o.position.set(d.x, 1.2, d.z); scene.add(o);
    const dit = addInteract(o, () => d.locked ? (inv.masterKey ? 'Aufschließen' : 'Abgeschlossen') : d.open > 0.5 ? 'Tür schließen' : 'Tür öffnen', () => {
      if (d.locked) { if (!inv.masterKey) { play('button_2', 0.6, 0.5); playAt(o.position, 'blunt_hit_metal', 0.4, 2, 1.6); message('Abgeschlossen. Ich brauche einen Schlüssel.'); return; } d.locked = false; play('heavy_door_lock-unlock_1', 0.6, 1.4); }
      d.target = d.open > 0.5 ? 0 : 1; d.fast = 0;
      d.swing = (d.alongX ? Math.sign(d.z - player.pos.z) : Math.sign(d.x - player.pos.x)) || 1;
      playAt(o.position, 'door_1_open', 0.7, 3, rnd(0.9, 1.1));
    }, { range: 2.2, radius: 0.55 }); dit.door = di;
  }
  addInteract(W.fuseBox.o, () => flags.liftCalled ? 'Aufzug kommt…' : 'Sicherungen einsetzen (' + inv.fuses + '/3)', () => {
    if (flags.liftCalled) return;
    if (inv.fuses < 3) { message('Hier fehlen drei Sicherungen. Ich habe ' + inv.fuses + '.'); play('button_2', 0.6); return; }
    startFinale();
  }, { range: 2.4, radius: 0.5 });
  setupNewMaps();
}
function powerBunker() {
  flags.bunkerPower = true; complete('levers', 'Der Notstrom ist da. Die Anlage erwacht.');
  play('heavy_door_lock-unlock_1', 0.8); flickerT = 2;
  let k = 0;
  for (const L of lamps) {
    if (L.group === 'emergency') L.on = 0;
    if (L.group === 'bunker' && L !== W.liftB.lamp) { const l = L; l.on = 0; setTimeout(() => { l.on = 1; playAt(l.p, 'button_1', 0.3, 3, 0.5); }, 200 + 90 * k++); }
  }
  W.cardLamp.color.set(0xffc02a);
  // Der Schlepper erscheint im Tunnel
  setTimeout(() => {
    const far = bunker.far.filter(c => { const d = Math.hypot(c.x - player.pos.x, c.z - player.pos.z); return d > 16 && d < 40; }), way = []; if (!far.length) far.push(...bunker.far); for (let k = 0; k < 4; k++) { const c = pick(far); way.push(V(c.x, c.z, 0)); }
    const d = new Monster('dragger', way[0].clone(), { mode: 'patrol', way }); play3D(d.group, 'monster_approaching_distant_1', 1.2, 8); message('Da unten bewegt sich etwas Großes.');
  }, 4000);
}
let finale = null;
function startFinale() {
  flags.liftCalled = true; renderTasks(); play('lever_1', 1); play('button_1', 0.8);
  message('Der Aufzug ist unterwegs. <b>Halte durch!</b>', 6);
  finale = { t: 40 };
  for (const L of lamps) if (L.group === 'hotel') { L.color.set(0xff3020); L.flick = Math.max(L.flick, 0.2); }
  // Der Wärter bricht durch
  const far = hotel.cells.filter(c => Math.hypot(c.cx - player.pos.x, c.cz - player.pos.z) > 14 && !c.fuse).sort(() => Math.random() - 0.5)[0] || hotel.cells[0];
  setTimeout(() => {
    const b = new Monster('brute', V(far.cx, far.cz, 0), { mode: 'lurk' }); b.last.copy(player.pos); b.alert(); b.startChase();
    play('daemon_roar_1', 1.2); player.shake = 0.8; flickerT = 1;
    message('ER kommt!', 3);
  }, 3500);
  setTimeout(() => { const c = pick(hotel.cells.filter(c => !c.fuse && Math.hypot(c.cx - player.pos.x, c.cz - player.pos.z) > 10)); if (!c) return; const m = new Monster('contort', V(c.cx, c.cz, 0), { mode: 'lurk' }); m.last.copy(player.pos); m.alert(); }, 15000);
}
// ---------------------------------------------------------------- Aufzüge
function liftOpen(L) { L.target = 1; L.then = null; play('heavy_door_lock-unlock_1', 0.8); }
function liftArrive(L) { L.k = 0; L.target = 0; L.then = null; L.wait = 1.6; poseLift(L); }          // Türen gehen erst nach der Blende auf
function liftPanel(L, label, go) {
  addInteract(L.panel, label, () => {
    play('button_1', 0.9); play('heavy_door_lock-unlock_1', 0.7, 0.9);
    L.target = 0; L.then = go; L.turn = 0.9;
  }, { range: 2.6, radius: 0.35, enabled: () => L.k > 0.9 && L.target === 1 && L.inside(player.pos) });
}
function updateLifts(dt) {
  for (const L of lifts) {
    if (L.wait > 0 && (L.wait -= dt) <= 0) liftOpen(L);
    if (L.then && player.hp <= 0) liftOpen(L);
    if (L.turn > 0) {                                                       // Blick dreht sich zur schließenden Tür
      L.turn -= dt; const d = Math.atan2(Math.sin(L.yaw - player.yaw), Math.cos(L.yaw - player.yaw)), k = Math.min(1, dt * 6);
      player.yaw += d * k; player.pitch -= player.pitch * k;
    }
    if (L.k !== L.target) { L.k += THREE.MathUtils.clamp(L.target - L.k, -dt / 1.5, dt / 1.5); poseLift(L); }
    else if (L.then && L.k === 0) { const f = L.then; L.then = null; f(); }
  }
}
function goHotel() {
  if (!mpOnce('M3')) return;
  fadeOut(() => {
    play('heavy_door_lock-unlock_1', 0.8);
    player.pos.copy(hotel.start); player.yaw = -Math.PI / 2; player.pitch = 0; player.vel.set(0, 0, 0);
    mapStart(3, hotel.start, -Math.PI / 2); liftArrive(W.liftH1);
    message('Der Aufzug hält im Keller eines alten Hotels. Wo bin ich?', 5);
  }, 2600, 'Der Aufzug fährt nach oben …');
}
function enterBunker() {
  if (flags.inBunker || !mpOnce('M2')) return; flags.inBunker = true;
  fadeOut(() => {
    player.pos.copy(bunker.entry); player.yaw = 0; player.pitch = 0; player.vel.set(0, 0, 0);
    mapStart(2, bunker.entry, 0);
    message('Die Tür fällt hinter dir ins Schloss. Nur rotes Notlicht.', 5);
    play('heavy_door_open-close_1', 1, 0.7);
  }, 1400);
}
function winChapter() {
  if (flags.won || !mpOnce('M7')) return; flags.won = true;
  fadeOut(() => {
    setState('win'); document.exitPointerLock?.();
    const min = Math.round((performance.now() - flags.t0) / 60000);
    $('wintxt').innerHTML = 'Der Motor heult auf. Im Rückspiegel bleibt die Stadt zurück –<br>und mit ihr alles, was dort wartet.<br><br>Spielzeit: ' + min + ' Min. · Besiegte Kreaturen: ' + (flags.kills || 0);
  }, 1500);
}
function fadeOut(fn, ms = 1200, txt = '') {
  $('fadetxt').textContent = txt; $('fade').style.opacity = 1; flags.fading = true;
  setTimeout(() => { fn(); setTimeout(() => { $('fade').style.opacity = 0; flags.fading = false; }, 200); }, ms);
}
function respawn(fall, reset = !MP.on) {
  if (!checkpoint) return location.reload();
  if (scare) { scareScene.remove(scare.model); scare = null; }
  document.body.classList.remove('scaring'); canvas.style.transform = ''; $('static').style.opacity = 0; post.uniforms.uWarp.value = 0;
  player.hp = 100; player.battery = Math.max(player.battery, 60); player.reserve = Math.max(player.reserve, player.owned.pistol ? 8 : 0); player.rres = Math.max(player.rres, player.owned.rifle ? 10 : 0);
  player.pos.copy(checkpoint.pos); player.yaw = checkpoint.yaw; player.pitch = 0; player.vel.set(0, 0, 0); player.shake = 0;
  if (reset && (!MP.on || MP.host)) for (const m of monsters) if (m.alive() && !m.ghost && m.zone === zoneAt(checkpoint.pos)) {
    if (m.kind === 'brute') { m.pos.copy(m.home); m.startChase(); continue; }
    m.pos.copy(m.home); m.path = null; m.setState(m.mode === 'hang' ? 'hang' : m.mode === 'patrol' ? 'patrol' : 'idle'); m.cool = 1.5;
  }
  if (finale && reset) finale.t = Math.max(finale.t, 30); if (player.down) mpUp(); mpSpread();
  if (!fall) { setState('play'); lock(); }
}

// ---------------------------------------------------------------- UI / Steuerung
let noLock = false, uiOpen = null;
function setState(s) {
  state = s; if (MP.on && s !== 'play') for (const k in keys) keys[k] = false;
  for (const id of ['loading', 'start', 'pause', 'opts', 'ctrl', 'confirm', 'note', 'keypad', 'dead', 'win', 'mp']) $(id).classList.toggle('on', s === id);
  if (s === 'pause' && typeof mapIdx === 'number' && MAPS[mapIdx]) $('pausewhere').textContent = 'Kapitel 1 · ' + MAPS[mapIdx].name;
  document.body.classList.toggle('inmenu', ['start', 'pause', 'opts', 'ctrl', 'confirm', 'mp'].includes(s));
  $('hud').classList.toggle('on', s === 'play' || s === 'note' || s === 'keypad');
}
function lock() { if (noLock || window.__nolock) return; try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { noLock = true; }); } catch (e) { noLock = true; } }
function showUI(which) { uiOpen = which; setState(which); document.exitPointerLock?.(); }
function hideUI() { uiOpen = null; setState('play'); lock(); }
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && state === 'play' && !uiOpen && !noLock && !window.__nolock) setState('pause');
});
document.addEventListener('pointerlockerror', () => { noLock = true; });
addEventListener('mousemove', e => {
  if (state !== 'play') return;
  if (!document.pointerLockElement && !noLock) return;
  const k = 0.0022 * SET.sens; player.yaw -= e.movementX * k; player.pitch = THREE.MathUtils.clamp(player.pitch - e.movementY * k * (SET.inv ? -1 : 1), -1.45, 1.45);
});
addEventListener('keydown', e => {
  if (state === 'keypad') {
    if (/^Digit[0-9]$/.test(e.code) || /^Numpad[0-9]$/.test(e.code)) keypadPress(e.code.slice(-1));
    else if (e.code === 'Backspace') keypadPress('del');
    else if (e.code === 'Enter' || e.code === 'NumpadEnter') keypadPress('ok');
    else if (e.code === 'Escape' || e.code === 'KeyE') hideUI();
    e.preventDefault(); return;
  }
  if (state === 'note') { if (e.code === 'KeyE' || e.code === 'Escape' || e.code === 'Space') hideUI(); return; }
  if (state !== 'play') return;
  if (player.down) { if (e.code === 'Escape' && (noLock || window.__nolock)) setState('pause'); return; }
  keys[e.code] = true;
  if (e.code === 'KeyF') { player.light = !player.light; play('button_1', 0.35, 1.4); }
  if (e.code === 'KeyR') reload();
  if (e.code === 'KeyH') heal(); if (e.code === 'KeyV' && !e.repeat) shove();
  if (e.code === 'KeyQ') cycleWeapon(1);
  for (const w of ORDER) if (e.code === 'Digit' + WEAPONS[w].key) selectWeapon(w);
  if (e.code === 'KeyG' && !e.repeat) dropWeapon();
  if (e.code === 'KeyE' && focus && !e.repeat) useFocus();
  if (e.code === 'KeyP') { psx = SET.psx = !psx; saveSettings(); resize(); }
  if (e.code === 'Escape' && (noLock || window.__nolock)) setState('pause');
  if (e.code === 'Space' && player.onGround) player.vel.y = 5.5;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('wheel', e => { if (state === 'play') cycleWeapon(e.deltaY > 0 ? 1 : -1); }, { passive: true });
addEventListener('contextmenu', e => { if (state === 'play') e.preventDefault(); });
canvas.addEventListener('mousedown', e => {
  if (state !== 'play') return;
  if (!document.pointerLockElement && !noLock && !window.__nolock) { lock(); return; }
  if (e.button === 0) attack(); if (e.button === 2) shove();
});
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
$('resume').onclick = () => { setState('play'); lock(); };
// ---------------------------------------------------------------- Menüs
let menuBack = 'start';
for (const b of document.querySelectorAll('[data-open]')) b.onclick = () => { menuBack = state; setState(b.dataset.open); if (b.dataset.open === 'opts') syncOpts(); };
for (const b of document.querySelectorAll('.back')) b.onclick = () => setState(menuBack);
$('pcheck').onclick = () => respawn();
$('pmenu').onclick = () => { menuBack = 'pause'; setState('confirm'); };
$('c_yes').onclick = () => location.reload(); setupLobby();
const OPT = {
  sens: v => (+v).toFixed(2) + '×', vol: v => Math.round(v * 100) + ' %', fov: v => v + '°', bright: v => Math.round(v * 100) + ' %',
};
function applySettings() {
  listener.setMasterVolume(SET.vol);
  camera.fov = SET.fov; camera.updateProjectionMatrix();
  psx = !!SET.psx; showOwnArms();
  if (state !== 'start' && state !== 'loading') quality = SET.low ? 0.6 : 1;
  resize();
}
// Mehrspieler: eigene Ego-Arme ausblendbar, die Waffe bleibt sichtbar
function showOwnArms() { const v = !MP.on || SET.mparms !== false; arms.holder?.traverse(o => { if (o.isSkinnedMesh) o.visible = v; }); }
function syncOpts() {
  for (const k in SET) { const el = $('o_' + k); if (!el) continue; if (el.type === 'checkbox') el.checked = !!SET[k]; else el.value = SET[k]; if (OPT[k]) $('v_' + k).textContent = OPT[k](SET[k]); }
  $('v_low').textContent = state === 'opts' && menuBack !== 'start' ? '(Schatten/Gras erst beim nächsten Spielstart)' : '';
}
for (const k in SET_DEF) {
  const el = $('o_' + k); if (!el) continue;
  el.addEventListener('input', () => { SET[k] = el.type === 'checkbox' ? el.checked : +el.value; if (OPT[k]) $('v_' + k).textContent = OPT[k](SET[k]); applySettings(); saveSettings(); });
}
syncOpts(); applySettings();
$('o_reset').onclick = () => { Object.assign(SET, SET_DEF); syncOpts(); applySettings(); saveSettings(); };
$('note').onclick = () => hideUI();
$('retry').onclick = () => respawn();
$('fresh').onclick = $('again').onclick = () => location.reload();
{
  const kg = $('kgrid');
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok']) {
    const b = document.createElement('button'); b.textContent = k === 'del' ? '⌫' : k === 'ok' ? 'OK' : k;
    if (k === 'ok') b.className = 'ok'; if (k === 'del') b.className = 'del';
    b.onclick = e => { e.stopPropagation(); keypadPress(k); }; kg.appendChild(b);
  }
}
function startGame(low, mp) {
  quality = low ? 0.6 : 1;
  if (low) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; for (const im of vegMeshes) im.count = Math.floor(im.count * 0.4); }
  resize();
  listener.context.resume?.();
  if (!loops.ambience_d28_outdoors) for (const n of ['ambience_d28_outdoors', 'ambience_pressure_mx_1_loop', 'ambience_natural_mx_1_loop', 'ambience_the_mystery_1', 'ambience_it_sees_you_1', 'ambience_nightmares_mx_1_loop', 'ambience_whispers_mx_1_loop', 'ambience_it_is_getting_closer_mx_1_loop']) loop2D(n, 0);
  setState('play'); if (!mp || MP.lead) lock(); else setTimeout(() => message('Klick ins Bild, um die Maus zu benutzen.', 6), 9000);
  if (!flags.started) {
    flags.started = true; flags.t0 = performance.now();
    mapStart(0, player.pos.clone(), player.yaw);
    setTimeout(() => message('Der Wagen ist hinüber. Kein Netz. Irgendwo hier muss jemand sein…<br><b>[F]</b> Taschenlampe · Du hast keine Waffe.', 7), 1500);
  }
}
$('go').onclick = () => startGame(SET.low);

// ---------------------------------------------------------------- HUD
function updateHUD(dt) {
  $('hp').style.width = Math.max(0, player.hp) + '%';
  $('bat').style.width = player.battery + '%';
  $('sta').style.width = (player.stamina * 100) + '%';
  const Wp = WEAPONS[player.weapon];
  const A = AMMO[player.weapon];
  const am = A ? (player.reloading > 0 ? 'Lädt …' : player[A.m] + ' <span>/ ' + player[A.r] + '</span>') + '<small>' + Wp.name + '</small>' : '<small>' + Wp.name + '</small>';
  if ($('ammo').dataset.h !== am) { $('ammo').dataset.h = am; $('ammo').innerHTML = am; }
  const it = [];
  if (inv.bandages) it.push('Verband ×' + inv.bandages + ' <b>[H]</b>');
  if (inv.fuel && !flags.gen) it.push('Benzinkanister');
  if (inv.batteries && !flags.bunkerDoor) it.push('Autobatterie ×' + inv.batteries);
  if (inv.card && !flags.vaultOpen) it.push('Schlüsselkarte Stufe 2');
  if (inv.masterKey) it.push('Generalschlüssel');
  if (inv.fuses && !flags.liftCalled) it.push('Sicherung ×' + inv.fuses);
  const ws = ORDER.filter(w => player.owned[w]).map(w => '<b class="' + (w === player.weapon ? 'on' : '') + '">' + WEAPONS[w].key + '</b>').join('');
  const ih = it.join('<br>') + '<div class="ws">' + ws + '</div>';
  if ($('inv').dataset.h !== ih) { $('inv').dataset.h = ih; $('inv').innerHTML = ih; }
  if (msgTimer > 0) { msgTimer -= dt; if (msgTimer <= 0) $('msg').style.opacity = 0; }
  if (zoneTimer > 0) { zoneTimer -= dt; if (zoneTimer <= 0) $('zone').style.opacity = 0; }
  renderTasks(); drawTeam();
  $('info').textContent = fpsTxt;
}

// ---------------------------------------------------------------- Welt-Update
const lightTimer = { t: 0 };
function updateLights(dt) {
  for (const L of lamps) {
    let f = 1;
    if (L.flick) { L.t -= dt; if (L.t < 0) { L.cur = Math.random() < L.flick * 0.5 ? 0.05 + Math.random() * 0.3 : 1; L.t = 0.04 + Math.random() * (L.cur < 1 ? 0.15 : 1.5); } f = L.cur; }
    if (L.dead > 0) { L.dead -= dt; f = 0; }
    if (flickerT > 0 && Math.random() < 0.3) f *= 0.1;
    L.f = f * L.on;
    L.sprite.visible = L.f > 0.01;
    L.sprite.material.color.copy(L.color);
    L.sprite.scale.setScalar(L.sprite.userData.s * (0.4 + 0.6 * f));
  }
  lightTimer.t -= dt;
  if (lightTimer.t <= 0) {
    lightTimer.t = 0.25;
    const cam = camera.position;
    const sorted = lamps.filter(L => L.on > 0 && L.inten > 0).map(L => [L, L.p.distanceToSquared(cam)]).filter(a => a[1] < 50 * 50).sort((a, b) => a[1] - b[1]).slice(0, POOL.length);
    POOL.forEach((P, i) => { P.userData.lamp = sorted[i] ? sorted[i][0] : null; });
  }
  for (const P of POOL) {
    const L = P.userData.lamp;
    if (!L) { P.intensity = 0; continue; }
    P.position.copy(L.p); P.color.copy(L.color); P.distance = L.dist * 1.3; P.intensity = L.inten * L.f * 5;
  }
}
let zoneT = 0;
const AMB = {
  yard: { ambience_d28_outdoors: 0.35, ambience_pressure_mx_1_loop: 0.22 },
  forest: { ambience_natural_mx_1_loop: 0.5, ambience_the_mystery_1: 0.14 },
  bunker: { ambience_the_mystery_1: 0.4, ambience_it_sees_you_1: 0.2 },
  hotel: { ambience_nightmares_mx_1_loop: 0.55, ambience_it_sees_you_1: 0.12 },
  office: { ambience_whispers_mx_1_loop: 0.35, ambience_pressure_mx_1_loop: 0.3 },
  metro: { ambience_it_is_getting_closer_mx_1_loop: 0.4, ambience_the_mystery_1: 0.25 },
  city: { ambience_d28_outdoors: 0.4, ambience_it_sees_you_1: 0.18 },
};
function updateWorld(dt, t) {
  zone = zoneAt(player.pos);
  if (state === 'play' && !flags.fading) updateSafe(dt);
  updateFires(t);
  updateNewMaps(dt, t);
  // Tor
  if (W.gate) {
    W.gateOpen += ((flags.gateOpen ? 1 : 0) - W.gateOpen) * Math.min(1, dt * 0.8);
    W.gate.position.x = W.gateOpen * 3.5; W.gate.updateMatrixWorld();
    W.gateBox.off = W.gateOpen > 0.7;
  }
  // Bunkertür außen
  if (bunker.outerDoor) {
    bunker.outerOpen += (bunker.outerTarget - bunker.outerOpen) * Math.min(1, dt * 1.3);
    bunker.outerDoor.position.x = bunker.outerDoorX + bunker.outerOpen * 2.3;
    bunker.outerBox.off = bunker.outerOpen > 0.6;
    if (bunker.outerOpen > 0.6 && zone === 'forest' && player.pos.z < bunker.outerPos.z + 0.6 && Math.abs(player.pos.x) < 1.6) enterBunker();
  }
  if (bunker.vaultDoor) {
    bunker.vaultOpen += (bunker.vaultTarget - bunker.vaultOpen) * Math.min(1, dt * 0.9);
    bunker.vaultDoor.position.x = bunker.vaultDoorX + bunker.vaultOpen * 2.3;
    bunker.vaultBox.off = bunker.vaultOpen > 0.6;
  }
  if (W.hutDoor && flags.hutDoorOpen) W.hutDoor.rotation.y += ((W.hutDoorRot + 1.6) - W.hutDoor.rotation.y) * Math.min(1, dt * 0.7);
  // Hoteltüren
  for (const d of hotel.doors) {
    const sp = d.fast ? 7 : 2.5;
    d.open += THREE.MathUtils.clamp(d.target - d.open, -sp * dt, sp * dt);
    d.pivot.rotation.y = d.base + d.open * d.swing * 95 * DEG;
  }
  updateLifts(dt);
  // Finale im Hotel
  if (finale && live()) {
    finale.t -= dt;
    if (finale.t <= 0 && !flags.exitOpen) { flags.exitOpen = true; liftOpen(W.liftH2); W.liftH2.lamp.on = 1; play('button_1', 1, 1.5); message('<b>Der Aufzug ist da! REIN DA und Knopf drücken!</b>', 5); }
    $('timer').textContent = flags.exitOpen ? '' : 'Aufzug: ' + Math.ceil(Math.max(0, finale.t)) + ' s';
  } else $('timer').textContent = '';
  // Kartenwechsel Hof → Wald
  if (mapIdx === 0 && flags.gateOpen && player.pos.z < -33 && mpOnce('M1')) mapStart(1, new THREE.Vector3(0, 0, -30), 0);
  // Atmosphäre
  const zt = zone === 'yard' || zone === 'forest' ? ss(-30, -55, player.pos.z) : 0;
  zoneT += (zt - zoneT) * Math.min(1, dt * 2);
  applyAtmo(zoneT, zone);
  const amb = zone === 'yard' || zone === 'forest' ? (zoneT > 0.5 ? AMB.forest : AMB.yard) : AMB[zone];
  for (const k of ['ambience_d28_outdoors', 'ambience_pressure_mx_1_loop', 'ambience_natural_mx_1_loop', 'ambience_the_mystery_1', 'ambience_it_sees_you_1', 'ambience_nightmares_mx_1_loop'])
    loopVol(k, (amb[k] || 0) * (chaseCount ? 0.5 : 1));
  loopVol('ambience_it_is_getting_closer_mx_1_loop', chaseCount ? 0.6 : 0);
  // Schatten folgen dem Spieler
  const d = sun.userData.dir || SUN_DIR;
  sun.target.position.set(Math.round(player.pos.x / 4) * 4, 0, Math.round(player.pos.z / 4) * 4);
  sun.position.copy(sun.target.position).addScaledVector(d, 110);
  sun.castShadow = zone === 'yard' || zone === 'forest';
  updateLights(dt);
  const far = zone === 'hotel' || zone === 'office' ? 40 : zone === 'bunker' ? 45 : zone === 'metro' ? 70 : zone === 'city' ? 120 : 125 - 35 * zoneT;
  if (Math.abs(camera.far - far) > 1) { camera.far = far; camera.updateProjectionMatrix(); }
  if (sky) { sky.position.copy(camera.position); sky.scale.setScalar(far * 0.85 / 150); }
  if (dust) { dust.position.set(Math.round(camera.position.x / 24) * 24, groundY(camera.position.x, camera.position.z), Math.round(camera.position.z / 24) * 24); dust.visible = (zone === 'forest' && zoneT > 0.3) || zone === 'bunker'; dust.rotation.y = t * 0.01; }
  for (const g of glints) { g.material.opacity = 0.25 + 0.25 * Math.sin(t * 3 + g.position.x); }
  // Arme beleuchten wie die Umgebung
  fpAmb.intensity = zone === 'hotel' || zone === 'bunker' || zone === 'office' || zone === 'metro' ? 0.35 : zone === 'forest' ? 0.7 : 0.45;
  fpKey.intensity = flashlight.intensity > 0 ? 1.4 : 0.35;
}
function updateMonsters(dt) {
  let n = 0;
  for (const m of monsters) {
    if (m.ghost) continue;
    const near = m.zone === zone || (m.pos.x < 200 && player.pos.x < 200 && Math.abs(m.pos.z - player.pos.z) < 45);
    m.group.visible = near && !m.off;
    if (!MP.on) { if (!near) continue; m.blind = false; m.update(dt); }
    else if (MP.host) {
      const t = mpTarget(m); m.blind = !t; if (!t && !near) continue;
      if (m.kind === 'doll') m.seenAny = anySees(() => m.isSeen()); withTarget(t, () => m.update(dt)); m.zone = zoneAt(m.pos);
    } else netMonster(m, dt);
    if (near && !m.off && (m.state === 'chase' || m.state === 'attack' || m.state === 'scream') && (!MP.on || m.pos.distanceTo(player.pos) < 30)) n++;
    if (m.state === 'dead' && !m.counted) { m.counted = true; flags.kills = (flags.kills || 0) + 1; }
  }
  if (n && !chaseCount) { play(pick(['sfx_stinger_mx_2', 'sfx_stinger_mx_4']), 0.55); }
  chaseCount = n;
  updateGhosts(dt);
  updateBlood(dt);
}

// ---------------------------------------------------------------- Loop
const clock = new THREE.Clock();
let fpsAcc = 0, fpsN = 0, fpsTxt = '';
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  updateLoops(dt);
  post.uniforms.uTime.value = t;
  if (scare) {
    updateScare(dt); if (MP.on && live()) { updateMonsters(dt); updatePhysics(dt); updateWorld(dt, t); } mpTick(dt);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scareScene, scareCam);
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(postScene, postCam);
    return;
  }
  if (MP.on && live() && (state !== 'play' || flags.fading)) { if (!flags.fading) updatePlayer(dt); updateMonsters(dt); updatePhysics(dt); }
  else if (state === 'play' && !flags.fading) { updatePlayer(dt); if (arms.mixer) arms.mixer.update(dt); updateMonsters(dt); updatePhysics(dt); updateDirector(dt); updateFocus(); }
  else { camera.position.set(player.pos.x, player.pos.y + EYE, player.pos.z); camera.rotation.set(player.pitch, player.yaw, 0); camera.getWorldDirection(camDir); }
  mpTick(dt);
  if (state === 'start' || (state === 'mp' && !MP.on) || (state === 'confirm' && !MP.on) || ((state === 'opts' || state === 'ctrl') && menuBack === 'start')) { const sw = Math.sin(t * 0.13); camera.rotation.set(player.pitch + Math.sin(t * 0.21) * 0.03, player.yaw + sw * 0.25, 0); }
  if (state === 'play' || state === 'start' || state === 'mp' || state === 'pause' || state === 'opts' || state === 'ctrl' || state === 'confirm' || state === 'note' || state === 'keypad') updateWorld(dt, t);
  if (state === 'play' || state === 'note' || state === 'keypad') updateHUD(dt);
  if (state === 'mp' && MP.g && !MP.on) updateStage(dt, t);
  if (window.__camO) { camera.position.set(...__camO.p); camera.rotation.set(...__camO.r, 'YXZ'); camera.far = 400; camera.updateProjectionMatrix(); }
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
  if (arms.holder && !player.down && (state === 'play' || state === 'note' || state === 'keypad')) { renderer.clearDepth(); renderer.render(fpScene, fpCam); }
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(postScene, postCam);
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 1) { fpsTxt = Math.round(fpsN / fpsAcc) + ' FPS'; fpsAcc = 0; fpsN = 0; }
}

// ---------------------------------------------------------------- Start
(async () => {
  resize(); mpConnect();
  await loadAll();
  mpPickSeed(); $('loadtxt').textContent = 'Welt wird gebaut …';
  await new Promise(r => setTimeout(r, 30)); seedRandom(MP.seed);
  CODE = String(1 + Math.floor(Math.random() * 9)) + String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  buildSky(); ground(); { const s0 = new Set(scene.children); buildYard(); const s1 = new Set(scene.children); buildForest(); buildBunkerEntrance(); const light = o => o.isLight || o === camera; W.yardRoots = scene.children.filter(o => s1.has(o) && !s0.has(o) && !light(o)); W.forestRoots = scene.children.filter(o => !s1.has(o) && !light(o)); } buildBunker(); buildHotel(); buildOfficeMaze(); buildMetro(); buildCity(); buildDust();
  for (const b of [W.gateBox, bunker.outerBox, bunker.vaultBox, office.stairBox]) if (b) b.dyn = true;
  buildCollider(); snapMounts(); buildCollider();
  setupArms();
  setupGame();
  Math.random = REAL_RANDOM; $('loadtxt').textContent = 'Wege werden berechnet …';
  await new Promise(r => setTimeout(r, 30));
  buildNav('yard', -68, -27, 68, 96.5, 0.5);
  buildNav('forest', -62, -166, 62, -24, 1);
  buildNav('bunker', BX - 34, -73, BX + 34, 4, 0.5);
  buildNav('hotel', HX - 1, HZ - 1, HX + HN * CS + 1, HZ + HN * CS + 1, 0.5);
  buildNav('office', OX - 1, OZ - 1, OX + ON * OC + 1, OZ + ON * OC + 1, 0.5);
  buildNav('metro', MX + 9.5, -1, MX + 19.5, 92, 0.5);
  buildNav('city', CXo - 1, CZo - 1, CXo + CG * CT + 1, CZo + CG * CT + 1, 1);
  buildSafe(); initPhysics();
  player.pos.copy(yard.start); player.yaw = 0.35; player.pitch = -0.05;
  camera.position.set(player.pos.x, EYE, player.pos.z); camera.rotation.set(player.pitch, player.yaw, 0);
  updateWorld(0.016, 0);
  renderer.compile(scene, camera);
  setState('start'); mpReady();
  frame();
})().catch(e => { $('loadtxt').textContent = 'Fehler: ' + e.message; console.error(e); });

// Test-Hilfen
window.__t = {
  st: () => state, nModels: () => Object.keys(gltfs).length + '/' + MODELS.length, startGame: (low) => { window.__nolock = true; startGame(low); setState('play'); },
  at: (x, y, z, yaw = 0, pitch = 0) => { player.pos.set(x, y, z); player.yaw = yaw * DEG; player.pitch = pitch * DEG; player.vel.set(0, 0, 0); },
  keys, gltfs, place, lifts, yard, SAFE, collide, navIdx, floorAt, walls, saved: () => yard.saved || 0, finT: t => { finale.t = t; }, office, metro, city, goOffice, goMetro, goCity, player, inv, flags, W, hotel, bunker, monsters, MAPS, done, complete, mapStart, phantom, startScare, attack, setState, keypadPress, openKeypad,
  CODE: () => CODE, light: v => player.light = v, god: v => player.god = v, focus: () => focus && (typeof focus.label === 'function' ? focus.label() : focus.label), use: () => focus && focus.fn(), ia: () => interactables,
  pos: () => [player.pos.x.toFixed(2), player.pos.y.toFixed(2), player.pos.z.toFixed(2)].join(','), zone: () => zone, NAV, findPath, scene, THREE, lamps,
  useIt: it => { focus = it; useFocus(); }, netHitT: m => m.damage(1.5, true, new THREE.Vector3(0, 0.1, 1), 3), director,
  MP, CHARS, Avatar, buildChar, mates, useFocus, worldHash, mpEv, WLIST, createGame, joinGame, games, startMp, openLobby, respawn, mpDown, noise, zoneAt, hurtPlayer, camera, wallHash: () => MP.hash,
  MCFG, bodies, ragdolls, shove, explode, pickups, dropWeapon, drops, interactables, focus: () => focus, uf: () => updateFocus(), applyImpulse, collider: () => collider, punch, phys: dt => updatePhysics(dt), tick: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) { updatePlayer(dt); updateMonsters(dt); updatePhysics(dt); } },
  info: () => { renderer.info.autoReset = false; renderer.info.reset(); renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); const r = { ...renderer.info.render }; renderer.info.autoReset = true; return r; },
  probe: (x, y, z, dx, dz) => { const r = new THREE.Ray(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, 0, dz).normalize()); const h = collider.boundsTree.raycastFirst(r, THREE.DoubleSide); return h ? [h.point.x.toFixed(2), h.point.z.toFixed(2)].join(',') : 'none'; },
  mstate: () => monsters.filter(m => !m.ghost).map(m => m.kind + ':' + m.state + '@' + m.pos.x.toFixed(1) + ',' + m.pos.z.toFixed(1) + (m.zone !== zone ? '(' + m.zone + ')' : '')).join(' | '),
  spawn: (k, x, z, o) => new Monster(k, V(x, z), o || {}), goHotel, enterBunker, powerBunker, startFinale, giveWeapon, selectWeapon, arms, GRIP, attachGrip, armsPlay, heal, respawn, H, groundY,
  navFree: (x, z) => { const N = navFor(new THREE.Vector3(x, 0, z)); return N ? navFreeAt(N, x, z) : null; },
};
