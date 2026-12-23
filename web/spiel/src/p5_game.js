
// ================================================================ KAPITEL-ABLAUF
const zoneAt = (p) => p.x > 1700 ? 'city' : p.x > 1300 ? 'metro' : p.x > 900 ? 'office' : p.x > 500 ? 'hotel' : p.x > 200 ? 'bunker' : p.z < -30 ? 'forest' : 'yard';
let CODE = '';
const MAPS = [
  { id: 'yard', name: 'Industriegebiet', sub: 'Werk Tiefenruh · Nacht', tasks: [
    { id: 'roof', text: () => 'Finde einen Weg aus dem Werk' },
    { id: 'north', text: () => 'Finde einen Weg aus dem Werk' },
    { id: 'parts', text: () => 'Finde Benzin und eine Batterie (' + ((inv.fuel ? 1 : 0) + (inv.starter ? 1 : 0)) + '/2)' },
    { id: 'power', text: () => 'Starte den Generator' },
    { id: 'gate', text: () => flags.gateOpen ? 'Raus hier!' : 'Halte durch, bis das Tor offen ist' },
  ] },
  { id: 'forest', name: 'Wald', sub: 'Der Pfad zur Anlage 7', tasks: [
    { id: 'house', text: () => 'Erreiche die Anlage 7' },
    { id: 'ranger', text: () => 'Erreiche die Anlage 7' },
    { id: 'diner', text: () => 'Erreiche die Anlage 7' },
    { id: 'siedlung', text: () => 'Erreiche die Anlage 7' },
    { id: 'siren', text: () => 'Schalte den Notstrom ein' },
    { id: 'bdoor', text: () => 'Halte durch, bis die Bunkertür offen ist' },
    { id: 'run', text: () => 'Raus hier, in den Bunker!' },
  ] },
  { id: 'bunker', name: 'Bunker', sub: 'Anlage 7 · unter dem Wald', tasks: [
    { id: 'levers', text: () => 'Schalte den Hauptstrom ein', target: () => W.leverA.o.position },
    { id: 'schott', text: () => 'Halte durch, bis das Schott offen ist' },
    { id: 'card', text: () => 'Finde die Schlüsselkarte', target: () => W.cardObj.position },
    { id: 'vault', text: () => 'Öffne das Tresortor', target: () => W.cardReader.position },
    { id: 'bfuse', text: () => 'Finde die Sicherung für den Aufzug', target: () => W.fuseObj.position },
    { id: 'bpower', text: () => 'Stell den Strom für den Aufzug wieder her', target: () => W.fuseB.o.position },
    { id: 'bcall', text: () => 'Schalte die Aufzugsteuerung ein', target: () => W.liftCtl.o.position },
    { id: 'bhold', text: () => 'Halte durch, bis der Aufzug da ist' },
    { id: 'lift', text: () => 'Fahr mit dem Aufzug nach oben', target: () => W.liftB.panel.position },
  ] },
  { id: 'hotel', name: 'Hotel Tiefenruh', sub: 'Seit Jahren geschlossen', tasks: [
    { id: 'way', text: () => 'Finde einen Weg aus dem Hotel' },
    { id: 'key', text: () => 'Finde den Generalschlüssel', target: () => W.masterKey.position },
    { id: 'grille', text: () => 'Öffne das Gitter in der Lobby' },
    { id: 'ghold', text: () => 'Halte durch, bis das Gitter offen ist' },
    { id: 'fuses', text: () => 'Finde Sicherungen für den Aufzug (' + inv.fuses + '/3)' },
    { id: 'power', text: () => 'Stell den Strom für den Aufzug wieder her', target: () => W.fuseBox.o.position },
    { id: 'hcall', text: () => 'Schalte die Aufzugsteuerung ein', target: () => W.liftCtlH.o.position },
    { id: 'escape', text: () => flags.exitOpen ? 'Raus hier, in den Aufzug!' : 'Halte durch, bis der Aufzug da ist', target: () => W.liftH2.panel.position },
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
  // Industriegebiet: nur der nächste Schritt steht da, der Weg erklärt sich selbst
  const T = M.id === 'yard' || M.id === 'forest' || M.id === 'bunker' || M.id === 'hotel' ? M.tasks.filter((t, i) => i === M.tasks.findIndex(q => !done.has(q.id))) : M.tasks;
  for (const t of T) h += '<div class="task' + (done.has(t.id) ? ' ok' : '') + '"><i></i><span>' + t.text() + '</span></div>';
  if ($('tasks').dataset.h !== h) { $('tasks').dataset.h = h; $('tasks').innerHTML = h; }
}
let checkpoint = null;
function mapStart(i, spawn, yaw) {
  mapIdx = i; const M = MAPS[i];
  checkpoint = { pos: spawn.clone(), yaw, idx: i };
  showZone(M.name, M.sub);
  renderTasks(); if (MP.on && player.down) { mpUp(); player.hp = 50; } if (i > 1) mpSpread();
  (!MP.on || MP.host) && SPAWN[M.id] && !flags['spawn_' + M.id] && (flags['spawn_' + M.id] = true, SPAWN[M.id]()); if (i > 3 && (!MP.on || MP.host) && !flags['z_' + M.id]) { flags['z_' + M.id] = true; const g0 = M.id; setTimeout(() => { zone = zoneAt(player.pos); if (zone === g0) strewnRandom({ office: 7, metro: 7, city: 14 }[g0] || 5); }, 1500); }
}
let zoneTimer = 0;
function showZone(n, s) { $('zone').innerHTML = n + '<small>' + s + '</small>'; $('zone').style.opacity = 1; zoneTimer = 4; }
let msgTimer = 0;
function message(t, dur = 4.5) { const m = $('msg'); m.innerHTML = t; m.style.opacity = 1; msgTimer = dur; }

// ---------------------------------------------------------------- Gegner je Karte
const V = (x, z, y) => new THREE.Vector3(x, y ?? groundY(x, z), z);
// zufällige begehbare Stellen in einem Abschnitt, über alle Stockwerke
function zoneCells(z, n) { const N = NAV.yard, S = SAFE.yard, q = YZONES.find(a => a[0] === z), l = []; for (let t = 0; t < 4000 && l.length < n; t++) { const x = YX + rnd(q[1], q[3] + 1) * YT, c = YZ + rnd(q[2], q[4] + 1) * YT, m = navIdx(N, x, c), k = m + N.n2 * ((zufall() * N.nl) | 0); if (m < 0 || !N.g[k] || !S.keep[k] || yardZone(x, c) !== z) continue; const p = cellPos(N, k); if (l.every(o => distY(o, p) > 5)) l.push(p); } return l; }
const SPAWN = {
  yard() {
    const at = (c, r) => { const [x, z] = ypos(c, r), k = nearestFree(NAV.yard, navIdx(NAV.yard, x, z)); return k < 0 ? V(x, z) : V(NAV.yard.x0 + (k % NAV.yard.nx + 0.5) * 0.5, NAV.yard.z0 + (((k / NAV.yard.nx) | 0) + 0.5) * 0.5); }, G = yard.way !== 1;
    // Gasse: ein Hund, den man hört, bevor man ihn sieht
    new Monster('hound', at(5, 20), { mode: 'lurk', dir: 0, wakeR: 9 });
    // Süden: Zombies auf allen Stockwerken, dazu vier Kreaturen an festen Orten
    for (const [z, n, min] of [[-6, 2, 16], [-5, 13, 14], [-4, 9, 12], [-3, 6, 12], [-2, 9, 12], [-1, 8, 12], [0, 3, 10]]) strewn(zoneCells(z, n), min);
    { const nx = (x, z, y) => { const N = NAV.yard, k = nearestFree(N, navIdx(N, x, z, y)); return k < 0 ? null : cellPos(N, k); }, m = (k, p, o) => p && new Monster(k, p, o);
      m('weaver', nx(-34, 182, 0), { mode: 'hang', dir: 0 }); m('wrapper', nx(20, 179, 6), { mode: 'lurk', dir: 0, wakeR: 7, bigScare: true }); m('contort', nx(30, 114, 0), { mode: 'lurk', dir: 0, wakeR: 10 });
      const w = [nx(-30, 136, 0), nx(-52, 142, 0), nx(-58, 154, 0), nx(-26, 156, 0)].filter(Boolean); m('hound', w[0] && w[0].clone(), { mode: 'patrol', way: w }); }
    // Großer Hof: der Verrenkte streift um den Wasserturm
    const w = [at(15, 13), at(19, 13), at(20, 17), at(17, 19), at(14, 16)]; W.contortYard = new Monster('contort', w[2].clone(), { mode: 'patrol', way: [w[2], w[3], w[4], w[0], w[1]] });
    // Weg nach Osten: Hülle im Lager oder im Depot, ein Hund auf der Umgehung und der Oststraße
    W.wrapperYard = new Monster('wrapper', G ? at(28, 16) : at(17, 9), { mode: 'lurk', dir: -Math.PI / 2, wakeR: 7, bigScare: true });
    const e = [at(31, 14), at(32, 21), at(27, 21), at(31, 18)]; new Monster('hound', e[0].clone(), { mode: 'patrol', way: e });
    // Schlurfende Zombies ab der Verladung
    strewn([[6, 22], [8, 16], [13, 16], [17, 14], [19, 18], [16, 20], [29, 18], [31, 16], [26, 13], [23, 9], [13, 4], [20, 5]].map(([c, r]) => at(c, r)), 16);
    // Pumpenhaus: Weberin an der Decke
    new Monster('weaver', at(27, 10), { mode: 'hang', dir: 0 });
  },
  forest() {
    const at = (x, z) => { const N = NAV.forest, k = nearestFree(N, navIdx(N, x, z)); return k < 0 ? null : cellPos(N, k); };
    // Schlurfende auf der Straße, bei den Häusern und in der Siedlung; gegen Ende mehr
    strewn([[-12, -50], [-30, -52], [-48, -56], [-10, -60], [-27, -61], [-26, -69], [-18, -76], [-24, -84], [-8, -84], [-52, -78], [9, -92], [17, -98], [28, -98], [23, -104], [36, -122], [41, -86], [50, -80], [59, -95], [73, -101], [80, -94], [96, -94], [84, -102], [92, -109], [100, -112], [75, -122], [56, -129], [42, -141], [22, -146], [-6, -150], [-26, -150], [-10, -158], [18, -160], [2, -169], [14, -167], [10, -176], [28, -182], [-12, -184], [28, -204], [34, -207], [-57, -182], [-60, -198], [-50, -224], [-78, -211], [4, -250], [-6, -256], [-14, -254], [16, -254], [-18, -268], [6, -262], [16, -266], [-26, -254], [28, -262], [-31, -266], [-46, -267], [-64, -264], [-58, -262], [-74, -270], [-77, -279], [-60, -276], [-64, -284], [-60, -298], [-46, -296], [-38, -304], [-24, -302]].filter(() => zufall() < 0.8).map(([x, z]) => at(x, z)));
    const P = (x, z) => at(x, z) || V(x, z); new Monster('hound', P(-56, -78), { mode: 'lurk', wakeR: 9 }); new Monster('hound', P(24, -186), { mode: 'lurk', wakeR: 9 }); W.wrapperWreck = new Monster('wrapper', P(-74, -276), { mode: 'lurk', dir: 0.6, wakeR: 8, bigScare: true });
    { const w = [P(32, -200), P(27, -210), P(33, -212), P(36, -207)]; new Monster('contort', w[0].clone(), { mode: 'patrol', way: w }); } new Monster('dragger', P(-79, -209), { mode: 'lurk', dir: 0, wakeR: 7 });
    W.doll = new Doll(V(24.2, -106.6, 3.24), { wake: () => flags.axe });
  },
  bunker() {
    const l = []; for (const k in bunker.rooms) { if (['2a', '2b', '2c', '2k'].includes(k) && k !== '2k') continue; const h = bunker.rooms[k], deep = h.f === 0 && 'qABCDEFISOWJPLM'.includes(h.ch), n = Math.min(6, h.cnt / (h.f === 2 ? 26 : deep ? 13 : 19) + zufall() * 0.8) | 0; for (let i = 0; i < n; i++) l.push(bunkerRoom(k)); }
    strewn(l, 10); const at = k => bunkerRoom(k), P = (kind, k, o) => { const p = at(k); return p && new Monster(kind, p, o); };
    P('hound', '1W', { mode: 'lurk', dir: 0, wakeR: 8 }); P('hound', '02', { mode: 'lurk', dir: 2, wakeR: 7 }); W.wrapperBunker = P('wrapper', '1I', { mode: 'lurk', dir: 0.3, wakeR: 7, bigScare: true }); P('wrapper', '0I', { mode: 'lurk', dir: 1, wakeR: 7 });
    P('weaver', '0C', { mode: 'hang', dir: Math.PI }); const w = [at('0q'), at('0q'), at('0A'), at('0q'), at('0J')].filter(Boolean); if (w.length > 2) new Monster('contort', w[0].clone(), { mode: 'patrol', way: w });
  },
  hotel() { spawnHotel(); },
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
  layWeapon('crowbar', [yard.start.x - 1.6, 0.04, yard.start.z - 5.5], 80);
  const swap = zufall() < 0.5, inA = s => s.p[0] < 0, half = l => { const h = hide.pool.filter(s => (s.tags || []).includes('fuel') && inA(s) === l && yardZone(s.p[0], s.p[2]) === 9), s = pick(h); return s.p.slice(); };
  const part = () => { if (inv.fuel && inv.starter) complete('parts', 'Benzin und Batterie. Damit springt der Generator an.'); else renderTasks(); };
  W.jerry = pickup('jerrycan_mx_1', half(swap), 'Benzinkanister nehmen', () => { inv.fuel = true; if (!inv.starter) message('Der Kanister ist halb voll. Das reicht. Fehlt noch eine Batterie.'); part(); }, { r: 30, s: 1 }).position;
  W.starter = pickup('car_battery_1', half(!swap), 'Starterbatterie nehmen', () => { inv.starter = true; if (!inv.fuel) message('Eine geladene Batterie. Fehlt noch Benzin.'); part(); }, { r: 10, s: 1 }).position;
  W.codeNote = pickup('note_1', hide.at([-5, -6], 'note'), 'Zettel lesen', () => {
    showNote('Sicherheitsdienst – Nachtschicht<br>Die Hauptstraße ist dicht, und das Tor hat keinen Strom.<br>Der Generator braucht <b>Benzin und eine Batterie</b>.<br>Aber: Der Motor ist <u>laut</u>, und das Tor braucht fast eine Minute.<br>Haltet zusammen. – Kowalski');
  }, { s: 1.5 }).position;
  layWeapon('pistol', hide.at([-5], 'gun'), 30);
  const LOOT = { a: ['ammo_box_mp_1', 'Munition nehmen', () => giveAmmo()], v: ['bandage_mp_1', 'Verband nehmen', () => { inv.bandages++; message('Verband eingesteckt. <b>[H]</b> heilt dich.'); }], l: ['battery_mp_1', 'Batterie für die Lampe', () => { player.battery = 100; message('Taschenlampe voll aufgeladen.'); }] };
  // Beute am Weg: Umwege lohnen sich, vor dem letzten Abschnitt liegt immer Nachschub
  for (const [k, z, tag] of [['l', [-6], 'loot'], ['a', [-5], 'loot'], ['a', [-5], 'loot'], ['v', [-5], 'loot'], ['a', [-4], 'gut'], ['v', [-4], 'gut'], ['a', [-4], 'loot'], ['a', [-3], 'gut'], ['v', [-3], 'gut'], ['l', [-3], 'loot'], ['a', [-2], 'gut'], ['a', [-2], 'gut'], ['v', [-2], 'loot'], ['l', [-1], 'loot'], ['a', [-1], 'loot'], ['v', [-1], 'loot'], ['v', [1, 2], 'loot'], ['a', [3], 'loot'], ['l', [3], 'loot'], ['a', [4], 'loot'], ['v', [4], 'loot'], [pick(['a', 'v']), [5], 'loot'], [pick(['a', 'l']), [6, 7], 'loot'], ['a', [8], 'vorrat'], ['v', [8], 'vorrat'], ['l', [8], 'vorrat'], ['a', [9], 'loot']]) pickup(LOOT[k][0], hide.at(z, tag), LOOT[k][1], LOOT[k][2]);
  { const walls0 = bShuffle(yard.plain.slice()), put = (e, y, txt, o) => sprayDecal(txt, yard.at(e, 0, 0.02, y), e.rot, o), near = (c, r) => { const [x, z] = ypos(c, r); return walls0.filter(e => !e.used).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; };
    [['KEINER KOMMT', 5, 21], ['SIE HÖREN DICH', 14, 13], ['NICHT ALLEIN', 24, 21], ['DIE FENSTER ZU', 27, 50], ['ES RIECHT DICH', 6, 46], ['HIER WAR ES SICHER', 20, 46], ['LÜGE', 21, 46], ['ES ATMET', 31, 12], ['LAUF', 23, 12], ['TOR = LÄRM', 18, 3]].forEach(([s, c, r], k) => { const e = near(c, r); if (e) { e.used = true; put(e, 1.7, s, { w: 2.6, color: k % 2 ? '#8a1414' : '#c8c0b0', font: 'bold 76px Impact, sans-serif' }); } }); }
  snapMounts();
  addInteract(W.generator, () => flags.gen ? 'Generator läuft' : inv.fuel && inv.starter ? 'Generator betanken und starten' : 'Generator (braucht Benzin und Batterie)', () => {
    if (flags.gen) return;
    if (!inv.fuel || !inv.starter) { message(!inv.fuel && !inv.starter ? 'Tank leer, Batterie tot. Ich brauche beides.' : !inv.fuel ? 'Der Tank ist leer. Ich brauche Benzin.' : 'Er springt nicht an. Ich brauche eine Batterie.'); play('button_2', 0.5); return; }
    flags.gen = true; yardRun.hold = 55; yardRun.wave = 0; complete('parts'); complete('power', 'Der Generator springt an. Das hört man meilenweit… <b>Haltet durch!</b>');
    play('lever_1', 0.8); setTimeout(() => {
      genSound = new THREE.PositionalAudio(listener); genSound.setBuffer(buffers.generator_1_loop); genSound.setLoop(true); genSound.setRefDistance(4); genSound.setVolume(1.2); W.generator.add(genSound); genSound.play();
      for (const L of lamps) if (L.p.distanceTo(W.generator.position) < 12) L.on = 1;
      W.gateLamp.color.set(0x2aff5a);
      noise(W.generator.position, 70);
    }, 900);
  }, { range: 2.8, radius: 1.0 });
  W.openGate = () => {
    if (flags.gateOpen) return; flags.gateOpen = true; complete('gate', 'Das Tor rattert zur Seite. Der Wald wartet.');
    play('rusty_gate_mx_1', 1); setTimeout(() => play('heavy_door_lock-unlock_1', 0.6), 300);
  };
  addInteract(W.keypad, () => flags.gateOpen ? 'Tor ist offen' : flags.gen ? 'Das Tor öffnet sich …' : 'Torsteuerung', () => {
    if (flags.gateOpen || flags.gen) return;
    message('Die Torsteuerung ist tot. Kein Strom.'); play('button_2', 0.6);
  }, { range: 2.4, radius: 0.5 });

  // ---------- Wald: Beute liegt in den Häusern (jedes Mal woanders) und in den Verstecken abseits der Wege
  { const put = (k, x, z, y) => pickup(LOOT[k][0], [x, y ?? H(x, z) + 0.02, z], LOOT[k][1], LOOT[k][2]), S = bShuffle(forest.spots.filter(s => spotOk(s.p, 'forest'))), used = new Set(), get = (h, tag) => { const l = S.filter(s => !used.has(s) && s.h === h), s = l.find(q => (q.tags || []).includes(tag)) || l[0] || (tag === 'loot' && S.find(q => !used.has(q)));/*Haus voll: anderes Haus*/ if (!s) { console.warn('kein Fundort', h, tag); return null; } used.add(s); return s.p.slice(); };
    // oberste freie Fläche an dieser Stelle (Tische und Theken in fertigen Häusern)
    const top = (x, z, y0, y1) => { const r = new THREE.Ray(new THREE.Vector3(x, y1, z), new THREE.Vector3(0, -1, 0)), h = collider.boundsTree.raycastFirst(r, THREE.DoubleSide); return h && h.point.y > y0 - 0.1 ? h.point.y + 0.01 : y0 + 0.02; };
    { const p = get('f_jagd', 'gun') || [22, 3.24, -104]; layWeapon('axe', p, 10, () => { flags.axe = true; if (!MP.remote) setTimeout(() => play('sfx_someone_is_watching_you_mx_1', 0.7), 2500); }); }
    pickup('note_1', get('f_haus', 'note') || [-20, 1.05, -70], 'Zettel lesen', () => showNote('Wenn das jemand findet:<br>Sie kommen in Rudeln. <b>Schießt auf den Kopf.</b><br>Die Anlage 7 ist der einzige Ort mit dicken Türen. Aber das Tor hat keinen Strom.<br>Der <b>Notstromkasten hängt in der alten Kirche</b>. Er öffnet die Bunkertür – und die Sirene weckt den ganzen Wald.<br>Nehmt mit, was ihr findet. In den Häusern liegt noch genug.'), { s: 1.5 });
    const box = (k, h) => { const p = get(h, 'loot'); p && put(k, p[0], p[2], p[1]); };
    for (const [h, l] of [['f_haus', 'avla'], ['f_garage', 'a'], ['f_jagd', 'av'], ['f_ranger', 'aavla'], ['f_h1', 'av'], ['f_h2', 'al']]) for (const k of l) box(k, h);
    // Verstecke: Zeltplatz, Hochstand, Wachturm, Lager am Bach, Felsen, hinter dem Bunkervorplatz
    put('a', -53.2, -77.4); put('v', forest.tents[0][0], forest.tents[0][2]); put('l', forest.tents[1][0], forest.tents[1][2]); layWeapon('knife', [-57.4, H(-57.4, -72.6) + 0.02, -72.6], 40);
    put('a', forest.hoch[0], forest.hoch[2], forest.hoch[1]); put('v', forest.hoch[0] + 0.7, forest.hoch[2], forest.hoch[1]); put('a', forest.turm[0], forest.turm[2], forest.turm[1]); put('v', forest.turm[0], forest.turm[2] - 1.6, forest.turm[1]);
    put('a', forest.tents[2][0], forest.tents[2][2]); put('v', forest.tents[3][0], forest.tents[3][2]); put('a', 28.2, -210.4); put('a', forest.tents[4][0], forest.tents[4][2]); put('v', -78, -211.4); put('a', -80.6, -210); put('l', -77.6, -212.6); put('a', 25.4, -295.6); put('v', 24, -293.2); put('a', 23.6, -294.6);
    // Diner und Siedlung
    for (const [k, x, z, y0, y1] of [['a', 3.4, -174.6, 2.46, 4.2], ['v', 10.8, -175.4, 2.46, 4.2], ['a', 16.2, -174.6, 2.46, 4.2], ['l', -0.6, -168, 2.46, 4], ['a', 13.2, -166.4, 2.46, 4], ['a', 8.4, -265.2, 4, 5.3], ['a', 18.4, -264.4, 4, 5.3], ['v', 2, -266.6, 4, 5.3], ['v', -22.6, -268.8, 4, 5.3], ['a', -17.2, -271.6, 4, 5.3]]) { let a = x, b = z; for (let i = 0; i < 40 && !spotOk([a, top(a, b, y0, y1), b], 'forest'); i++) { a = x + Math.cos(i * 2.4) * i * 0.07; b = z + Math.sin(i * 2.4) * i * 0.07; } put(k, a, b, top(a, b, y0, y1)); }
    // vor dem großen Angriff liegt genug für alle bereit
    for (const [k, x, z] of [['a', -65.6, -289], ['a', -64.8, -288.6], ['v', -59.4, -288.8], ['v', -60, -288.2], ['a', -57.6, -292.4]]) put(k, x, z, 7.1); }
  W.openBunker = () => { if (flags.bunkerDoor) return; flags.bunkerDoor = true; forestRun.hold = 0; complete('bdoor', '<b>Die Bunkertür ist offen! Raus hier!</b>'); play('heavy_door_lock-unlock_1', 1); W.bunkerLamp.on = 1; bunker.outerTarget = 1; };
  addInteract(W.churchBox.o, () => flags.siren ? 'Notstrom läuft' : 'Notstrom der Anlage 7 einschalten', () => {
    if (flags.siren) return; flags.siren = true; forestRun.hold = 60; forestRun.wave = 0; complete('house'); complete('ranger'); complete('diner'); complete('siedlung'); complete('siren', 'Die Sirene heult durch den Wald. <b>Haltet durch!</b>');
    play('lever_1', 1); W.churchBoxLamp.color.set(0x2aff5a); noise(player.pos, 60);
  }, { range: 2.6, radius: 0.5 });
  addInteract(W.powerBox.o, () => flags.bunkerDoor ? 'Strom liegt an' : 'Kein Strom – der Notstromkasten ist in der Kirche', () => { if (!flags.bunkerDoor) { message('Kein Strom. Der Schalter ist in der Kirche.'); play('button_2', 0.6); } }, { range: 2.4, radius: 0.5 });

  // ---------- Bunker
  W.levers = [{ m: W.leverA, done: false }]; const LV = W.levers[0];
  addInteract(LV.m.o, () => LV.done ? 'Strom ist an' : 'Haupthebel umlegen', () => {
    if (LV.done) return; LV.done = true; play('lever_1', 1); play('blunt_hit_metal', 0.6); noise(player.pos, 40); LV.m.o.rotation.z += 0.3; powerBunker();
  }, { range: 2.4, radius: 0.5 });
  W.openSchott = () => { if (flags.schott) return; flags.schott = true; bunkerRun.hold = 0; complete('schott', '<b>Das Schott ist offen! Weiter!</b>'); play('heavy_door_lock-unlock_1', 1); playAt(new THREE.Vector3(bunker.gate.x, 1.5, bunker.gate.z), 'heavy_door_open-close_1', 1.2, 14); bunker.gate.target = 1; W.gateLampB.color.set(0x2aff5a); W.gateLampB.flick = 0; };
  W.openVault = () => {
    if (flags.vaultOpen) return; flags.vaultOpen = true; complete('card'); complete('vault', '<b>Das Tresortor geht auf.</b>'); play('heavy_door_lock-unlock_1', 1); playAt(new THREE.Vector3(bunker.vault.x, BUY + 1.5, bunker.vault.z), 'heavy_door_open-close_1', 1.2, 14); bunker.vault.target = 1; W.cardLamp.color.set(0x2aff5a);
  };
  // Der Aufzug ist unten angekommen
  W.openLiftB = () => { if (flags.liftReady) return; flags.liftReady = true; bunkerRun.hold = 0; complete('bhold', '<b>Der Aufzug ist da! Rein da und Knopf drücken!</b>'); W.liftB.lamp.on = 1; W.ctlLamp.color.set(0x2aff5a); W.ctlLamp.flick = 0; liftOpen(W.liftB); };
  W.cardObj = pickup('keycard_1_authorization_level_2', bunkerSpot(bShuffle(['0A', '0D', '0E', '0O', '0F', '0C'])), 'Schlüsselkarte nehmen', () => { inv.card = true; complete('card', 'Schlüsselkarte „Stufe 2“. Damit geht das Tresortor auf.'); flickerT = 1.6; play('monster_approaching_distant_1', 0.8); }, { s: 2.2, r: 20, color: 0x9ad0ff });
  W.fuseObj = pickup('power_supply_1', bunkerSpot(bShuffle(['0I', '0S', '0B', '0P', '0W', '0J'])), 'Sicherung nehmen', () => { inv.fuseB = true; complete('bfuse', 'Eine schwere Sicherung. „AUFZUG“ steht darauf.'); }, { s: 1.4, color: 0xffd060 });
  { const RK = bShuffle(Object.keys(bunker.rooms).filter(k => bunker.rooms[k].spots.length && k !== '2a')), on = (f, deep) => RK.filter(k => +k[0] === f && (deep === undefined || 'qABCDEFISOWJPLM'.includes(k[1]) === deep));
    bunker.gunPos = bunkerSpot(['2l']); bunker.gunAmmo = bunkerSpot(['2l']); bunker.loot = [['ammo', ['2c', '2y']], ['band', ['2i', '2d', '2w']], ['bat', on(2)], ['ammo', ['1W']], ['ammo', ['1Q', '1X', '1S']], ['band', ['1H', '1F']], ['band', ['1E']], ['band', on(1)], ['bat', on(1)], ['ammo', on(1)], ['ammo', ['05', '04', '08']], ['band', ['05', '07', '01']], ['ammo', on(0, false)], ['bat', on(0, false)], ['ammo', ['0W']], ['ammo', ['0P']], ['band', ['0D', '0A', '0B']], ['ammo', ['0J']], ['band', ['0J']], ['ammo', ['0L']], ['band', ['0L']], ['bat', on(0, true)]].map(([t, k]) => [t, bunkerSpot(k)]); }
  { const [gx, gy, gz] = bunker.gunPos, L = bunker.loot;
    layWeapon('rifle', [gx, gy, gz], 0);
    pickup('ammo_box_mp_1', bunker.gunAmmo, 'Munition nehmen', () => giveAmmo(1.5, true), { color: 0xffb070 });
    const give = { ammo: ['ammo_box_mp_1', 'Munition nehmen', () => giveAmmo()], band: ['bandage_mp_1', 'Verband nehmen', () => { inv.bandages++; message('Verband eingesteckt.'); }],
      bat: ['battery_mp_1', 'Batterie für die Lampe', () => { player.battery = 100; message('Taschenlampe voll aufgeladen.'); }] };
    for (const [k, p] of L) pickup(give[k][0], p, give[k][1], give[k][2]); }
  addInteract(W.cardReader, () => flags.vaultOpen ? 'Tresortor offen' : 'Tresortor mit der Karte öffnen', () => {
    if (flags.vaultOpen) return;
    if (!flags.bunkerPower) { message('Der Leser ist dunkel. Kein Strom.'); play('button_2', 0.6); return; }
    if (!inv.card) { message('Zugang verweigert. Ich brauche eine Karte der Stufe 2.'); play('button_2', 0.8); return; }
    play('button_1', 0.8); noise(player.pos, 40); W.openVault(); if (MP.on && !MP.log.includes('V')) MP.log.push('V');
  }, { range: 2.4, radius: 0.5 });
  addInteract(W.fuseB.o, () => flags.liftPower ? 'Der Aufzug hat Strom' : inv.fuseB ? 'Sicherung einsetzen' : 'Hier fehlt eine Sicherung', () => {
    if (flags.liftPower) return; if (!inv.fuseB) { message('Der Sockel ist leer. Ohne Sicherung fährt der Aufzug nicht.'); play('button_2', 0.6); return; }
    flags.liftPower = true; complete('bfuse'); complete('bpower', 'Die Umspanner brummen. Der Aufzug hat wieder Strom.'); play('lever_1', 1); play('heavy_door_lock-unlock_1', 0.7); W.fuseLamp.color.set(0x2aff5a); W.fuseLamp.flick = 0; W.ctlLamp.color.set(0xffc02a); flickerT = 1.2;
  }, { range: 2.4, radius: 0.5 });
  const callLift = () => {
    if (flags.liftB) return; if (!flags.liftPower) { message('Die Steuerung ist tot. Der Aufzug hat keinen Strom.'); play('button_2', 0.6); return; }
    flags.liftB = true; complete('bcall', 'Tief unten setzt sich etwas in Bewegung. <b>60 Sekunden – haltet durch!</b>'); play('button_1', 0.9); play('lever_1', 0.8); W.ctlLamp.flick = 0.6; noise(player.pos, 60); bunkerRun.stage = 2; bunkerRun.wave = 0; bunkerRun.hold = 60; bunkerRun.sn = 0;
  };
  addInteract(W.liftCtl.o, () => flags.liftReady ? 'Der Aufzug ist da' : flags.liftB ? 'Der Aufzug kommt …' : 'Aufzugsteuerung einschalten', callLift, { range: 2.4, radius: 0.5 });
  liftPanel(W.liftB, 'Knopf drücken: Nach oben', () => { complete('lift'); goHotel(); });
  liftPanel(W.liftH2, 'Knopf drücken: Nach unten', () => { complete('escape'); goOffice(); });

  // ---------- Hotel
  setupHotel(); setupDoors();
  setupNewMaps();
}
function powerBunker() {
  flags.bunkerPower = true; complete('levers', 'Der Strom ist da – aber das Schott braucht Zeit. <b>Halte durch!</b>');
  bunkerRun.stage = 1; bunkerRun.wave = 0; bunkerRun.hold = 45; bunkerRun.sn = 1;
  play('heavy_door_lock-unlock_1', 0.8); flickerT = 2;
  let k = 0;
  for (const L of lamps) {
    if (L.group === 'emergency') L.on = 0;
    if (L.group === 'bunker') { const l = L; l.on = 0; setTimeout(() => { l.on = 1; playAt(l.p, 'button_1', 0.3, 3, 0.5); }, 200 + 22 * k++); }
  }
  W.cardLamp.color.set(0xffc02a);
}
let finale = null;
function startFinale() {
  flags.liftCalled = true; renderTasks(); play('lever_1', 1); play('button_1', 0.8);
  message('Der Aufzug ist unterwegs. <b>Halte durch!</b>', 6);
  finale = { t: 60 }; hotelRun.fw = 0; complete('fuses'); complete('power'); complete('hcall');
  for (const L of lamps) if (L.group === 'hotel') { L.color.set(0xff3020); L.flick = Math.max(L.flick, 0.2); }
}
// ---------------------------------------------------------------- Ablauf im Industriegebiet: Fortschritt, stille Speicherpunkte, Durchhalten am Tor
const yardRun = { far: -9, idle: 0, hold: 0, wave: 0, extra: 0, cp: -9 };
// Kreatur dort auftauchen lassen, wo gerade niemand hinsieht
function yardSpawn(kind, spots, min = 13) {
  const P = [player, ...mates()].map(m => m.pos), l = spots.map(([c, r]) => { const [x, z] = ypos(c, r), k = nearestFree(NAV.yard, navIdx(NAV.yard, x, z)); return k < 0 ? null : V(NAV.yard.x0 + (k % NAV.yard.nx + 0.5) * 0.5, NAV.yard.z0 + (((k / NAV.yard.nx) | 0) + 0.5) * 0.5); }).filter(p => p && P.every(q => q.distanceTo(p) > min));
  const free = l.filter(p => P.every(q => blocked(q.clone().setY(q.y + 1.5), p.clone().setY(p.y + 1)))), p = pick(free.length ? free : l); if (!p) return null;
  const m = new Monster(kind, p, { mode: 'lurk' }); m.last.copy(P.sort((a, b) => a.distanceTo(p) - b.distanceTo(p))[0]); m.alert(); return m;
}
// Speicherpunkte im Süden: [Abschnitt, x, y, z, Blick]
const SCP = [[-5, 25, 0, 198, Math.PI / 2], [-4, -21.5, 6, 194, Math.PI / 2], [-3, -42, 0, 162.5, 0], [-2, 1.5, 0, 150, -Math.PI / 2], [-1, 42, 0, 121, 0], [0, -10, 0, 106, 0]];
const YSPAWN = [[3, 2], [5, 5], [30, 2], [28, 4], [27, 7], [23, 7]];
function updateYardRun(dt) {
  if (mapIdx !== 0 || zone !== 'yard' || !live()) return;
  const all = [player.pos, ...mates().map(m => m.pos)], z = yardZone(player.pos.x, player.pos.z), lead = Math.max(...all.map(p => yardZone(p.x, p.z))), host = !MP.on || MP.host;
  if (all.some(p => yardZone(p.x, p.z) >= 4 && p.y < 1.5)) complete('roof', 'Kein Zurück mehr.');
  if (all.some(p => yardZone(p.x, p.z) === 9 && p.y < 1.5)) complete('north', 'Das Tor. Es hat keinen Strom.');
  // Speicherpunkte ohne Schutzraum: beim Betreten eines neuen Abschnitts
  for (const [n, c, r, yaw] of [[4, 14, 14, -Math.PI / 2], [7, 23, 11, 0], [9, 19, 4, Math.PI / 2]]) if (z === n && yardRun.cp < n && player.pos.y < 1.5) { yardRun.cp = n; const [x, q] = ypos(c, r); checkpoint = { pos: V(x, q), yaw, idx: 0 }; }
  for (const [n, x, y, q, yaw] of SCP) if (z === n && yardRun.cp < n && Math.abs(player.pos.y - y) < 1.2) { yardRun.cp = n; checkpoint = { pos: new THREE.Vector3(x, y + 0.02, q), yaw, idx: 0 }; }
  // Horden im Süden: beim ersten Betreten der großen Abschnitte
  if (host && armed()) for (const [n, k, txt] of [[-4, 9, 'Sie haben die Brücke gehört!'], [-2, 10, 'Eine Horde! Rücken an die Wand!']]) if (lead === n && !(yardRun.h ||= new Set()).has(n) && !hordeAlive() && !horde.q) { yardRun.h.add(n); callHorde(k, txt); }
  // Wer trödelt, bekommt Besuch (selten, nie mehr als eine zusätzliche Kreatur auf einmal)
  if (lead > yardRun.far) { yardRun.far = lead; yardRun.idle = 0; } else if (!flags.gen) yardRun.idle += dt;
  if (host && yardRun.idle > 110 && yardRun.far > -5) {
    yardRun.idle = 35; if (yardRun.extra < 4 && !(yardRun.m && yardRun.m.alive()) && !chaseCount) { const [, a, b, c, d] = YZONES.find(q => q[0] === yardRun.far), S = []; for (let r = b; r <= d; r++) for (let i = a; i <= c; i++) if (yt(i, r) !== ' ') S.push([i, r]); yardRun.m = yardSpawn('hound', S, 12); if (yardRun.m) { yardRun.extra++; yardRun.idle = 0; play('dog_hybrid_1', 0.7); } }
  }
  if (!flags.gen || flags.gateOpen) return;
  // Durchhalten: drei Angriffe mit wenigen, gefährlichen Kreaturen
  yardRun.hold -= dt; const W3 = [[50, ['hound'], 9], [32, ['contort'], 9], [15, ['hound'], 8]];
  if (host && yardRun.wave < 3 && yardRun.hold < W3[yardRun.wave][0]) { const n = yardRun.wave++; if (monsters.filter(m => m.alive() && !m.ghost && yardZone(m.pos.x, m.pos.z) >= 8 && m.pos.x < 200 && m.pos.z > -26).length < 4) for (const k of W3[n][1]) yardSpawn(k, YSPAWN); callHorde(W3[n][2], ['Sie kommen!', 'Noch eine Welle … und etwas Großes!', 'Gleich ist das Tor offen!'][n]); }
  yardRun.nz = (yardRun.nz || 0) - dt; if (host && yardRun.nz <= 0) { yardRun.nz = 7; noise(W.generator.position, 40); }     // der Motor lockt an, was in der Nähe ist
  if (yardRun.hold <= 0 && mpOnce('K')) W.openGate();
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
    message('Der Aufzug hält in einem alten Hotel. Ganz oben.', 5);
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
    drawStats.h = ''; drawStats(); $('wintxt').innerHTML = 'Der Motor heult auf. Im Rückspiegel bleibt die Stadt zurück –<br>und mit ihr alles, was dort wartet.<br><br>Spielzeit: ' + min + ' Min. · Schwierigkeit: ' + dif().n;
  }, 1500);
}
// Zum Testen: direkt an den Anfang einer beliebigen Karte. Fortschritt und Waffen bleiben, der normale Weg geht danach weiter
const MAPGO = [() => [yard.start, 1.25], () => [V(0, -34), 0], () => [bunker.entry, 0], () => [hotel.start, -Math.PI / 2, W.liftH1], () => [office.start, -Math.PI / 2, W.liftO], () => [metro.start, 0], () => [city.start, city.startYaw]];
function switchMap(i) {
  if (MP.on || !flags.started || flags.won || flags.fading || player.hp <= 0) return; const [p, yaw, L] = MAPGO[i]();
  for (const l of lifts) if (l.then) { l.then = null; l.target = 1; }
  if (scare) { scareScene.remove(scare.model); scare = null; document.body.classList.remove('scaring'); canvas.style.transform = ''; $('static').style.opacity = 0; post.uniforms.uWarp.value = 0; }
  fadeOut(() => {
    if (state === 'dead') return; for (const [f, n] of [['inBunker', 2], ['inOffice', 4], ['inMetro', 5], ['inCity', 6]]) flags[f] = i >= n;
    player.pos.copy(p); player.yaw = yaw; player.pitch = 0; player.vel.set(0, 0, 0); player.hp = 100; player.shake = 0; safePos = null; zone = zoneAt(p);
    mapStart(i, p, yaw); if (L) liftArrive(L);
  }, 450, MAPS[i].name);
}
function fadeOut(fn, ms = 1200, txt = '') {
  $('fadetxt').textContent = txt; $('fade').style.opacity = 1; flags.fading = true;
  setTimeout(() => { fn(); setTimeout(() => { $('fade').style.opacity = 0; flags.fading = false; }, 200); }, ms);
}
function respawn(fall, reset = !MP.on) {
  if (!checkpoint) return location.reload();
  if (scare) { scareScene.remove(scare.model); scare = null; }
  document.body.classList.remove('scaring'); canvas.style.transform = ''; $('static').style.opacity = 0; post.uniforms.uWarp.value = 0;
  player.hp = 100; player.battery = Math.max(player.battery, 60); for (const s of ['side', 'main']) { const A = AMMO[inSlot(s)]; if (A) player[A.r] = Math.max(player[A.r], A.r === 'reserve' || A.r === 'rres' ? 30 : A.max); }
  player.pos.copy(checkpoint.pos); player.yaw = checkpoint.yaw; player.pitch = 0; player.vel.set(0, 0, 0); player.shake = 0;
  if (reset && (!MP.on || MP.host)) for (const m of monsters) if (m.alive() && !m.ghost && m.zone === zoneAt(checkpoint.pos)) {
    if (m.cfg.z) { if (m.horde || m.state === 'chase') m.remove(); else { m.pos.copy(m.home); m.setState('idle'); } continue; }
    if (m.kind === 'brute') { m.pos.copy(m.home); m.startChase(); continue; }
    m.pos.copy(m.home); m.path = null; m.setState(m.mode === 'hang' ? 'hang' : m.mode === 'patrol' ? 'patrol' : 'idle'); m.cool = 1.5;
  }
  if (finale && !flags.exitOpen && reset) { finale.t = Math.max(finale.t, 40); hotelRun.fw = Math.min(hotelRun.fw, 1); } if (hotelRun.hold > 0 && reset) { hotelRun.hold = Math.max(hotelRun.hold, 35); hotelRun.wave = Math.min(hotelRun.wave, 1); } if (flags.gen && !flags.gateOpen && reset) { yardRun.hold = Math.max(yardRun.hold, 30); yardRun.wave = Math.min(yardRun.wave, 1); } if (flags.siren && !flags.bunkerDoor && reset) { forestRun.hold = Math.max(forestRun.hold, 45); forestRun.wave = Math.min(forestRun.wave, 1); } if (bunkerRun.hold > 0 && reset) { bunkerRun.hold = Math.max(bunkerRun.hold, 35); bunkerRun.wave = Math.min(bunkerRun.wave, 1); } if (reset) { horde.q = 0; regie.ph = 'ruhe'; regie.t = Math.max(regie.t, 35); regie.sp = Math.max(regie.sp, 25); } SOLO.n = 0; player.mark = player.twist = player.ten = 0; bonds.length = 0; if (player.down) mpUp(); mpSpread();
  if (!fall) { setState('play'); lock(); }
}

// ---------------------------------------------------------------- UI / Steuerung
let noLock = false, uiOpen = null;
function setState(s) {
  state = s; if (s !== 'play') { player.trig = false; if (player.aim) setZoom(false); } if (MP.on && s !== 'play') for (const k in keys) keys[k] = false;
  for (const id of ['loading', 'start', 'pause', 'opts', 'ctrl', 'maps', 'confirm', 'note', 'keypad', 'dead', 'win', 'mp']) $(id).classList.toggle('on', s === id);
  if (s === 'pause') $('pmaps').hidden = MP.on; if (s === 'maps') $('maplist').replaceChildren(...MAPS.map((m, i) => { const b = document.createElement('button'); b.textContent = m.name; b.classList.toggle('hier', i === mapIdx); b.onclick = () => { setState('play'); lock(); switchMap(i); }; return b; }));
  if (s === 'pause' && typeof mapIdx === 'number' && MAPS[mapIdx]) $('pausewhere').textContent = 'Kapitel 1 · ' + MAPS[mapIdx].name;
  document.body.classList.toggle('inmenu', ['start', 'pause', 'opts', 'ctrl', 'maps', 'confirm', 'mp'].includes(s));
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
  const k = 0.0022 * SET.sens / player.zoom; player.yaw -= e.movementX * k; player.pitch = THREE.MathUtils.clamp(player.pitch - e.movementY * k * (SET.inv ? -1 : 1), -1.45, 1.45);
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
  if (player.down) { if (e.code === 'KeyR') reload(); if (e.code === 'KeyI' && !e.repeat) ghInspect(); if (e.code === 'KeyT' && !e.repeat) callSmart(); if (e.code === 'Escape' && (noLock || window.__nolock)) setState('pause'); return; }
  keys[e.code] = true;
  if (e.code === 'KeyF') { player.light = !player.light; play('button_1', 0.35, 1.4); }
  if (e.code === 'KeyR') reload(); if (e.code === 'KeyI' && !e.repeat) ghInspect(); if (e.code === 'KeyX' && !e.repeat) setZoom(!player.aim);
  if (e.code === 'KeyH') heal(); if (e.code === 'KeyV' && !e.repeat) shove();
  if (!e.repeat) { if (e.code === 'Digit4') throwGear('molo'); if (e.code === 'Digit5') throwGear('pipe'); if (e.code === 'KeyB') takePills(); if (e.code === 'KeyN') giveGear(); if (e.code === 'KeyT') callSmart(); }
  if (e.code === 'KeyQ') cycleWeapon(1);
  for (const w of ORDER) if (e.code === 'Digit' + WEAPONS[w].key) selectWeapon(w);
  if (e.code === 'KeyG' && !e.repeat) dropWeapon();
  if (e.code === 'KeyM' && !e.repeat) { if (MP.on) message('Die Map wechseln geht nur, wenn du allein spielst.', 3); else switchMap((mapIdx + 1) % MAPS.length); }
  if (e.code === 'KeyE' && focus && !e.repeat) useFocus();
  if (e.code === 'KeyP') { psx = SET.psx = !psx; saveSettings(); resize(); }
  if (e.code === 'Escape' && (noLock || window.__nolock)) setState('pause');
  if (e.code === 'Space' && player.onGround) player.vel.y = 5.5;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('wheel', e => { if (state === 'play' && !player.down) cycleWeapon(e.deltaY > 0 ? 1 : -1); }, { passive: true });
addEventListener('contextmenu', e => { if (state === 'play') e.preventDefault(); });
canvas.addEventListener('mousedown', e => {
  if (state !== 'play') return;
  if (!document.pointerLockElement && !noLock && !window.__nolock) { lock(); return; }
  if (e.button === 0) { player.trig = true; attack(); } if (e.button === 2) shove(); if (e.button === 1) { e.preventDefault(); setZoom(!player.aim); }
});
addEventListener('mouseup', e => { if (e.button === 0) player.trig = false; });
addEventListener('blur', () => { player.trig = false; for (const k in keys) keys[k] = false; });
$('resume').onclick = () => { setState('play'); lock(); };
// ---------------------------------------------------------------- Menüs
let menuBack = 'start';
for (const b of document.querySelectorAll('[data-open]')) b.onclick = () => { menuBack = state; setState(b.dataset.open); if (b.dataset.open === 'opts') syncOpts(); };
for (const b of document.querySelectorAll('.back')) b.onclick = () => setState(menuBack);
$('pcheck').onclick = () => respawn();
$('pmenu').onclick = () => { menuBack = 'pause'; setState('confirm'); };
$('c_yes').onclick = () => location.reload(); setupLobby();
const OPT = {
  sens: v => (+v).toFixed(2) + '×', vol: v => Math.round(v * 100) + ' %', fov: v => v + '°', mus: v => Math.round(v * 100) + ' %', bright: v => Math.round(v * 100) + ' %',
};
function applySettings() {
  listener.setMasterVolume(SET.vol);
  camera.fov = SET.fov; camera.updateProjectionMatrix();
  psx = !!SET.psx; showOwnArms();
  if (state !== 'start' && state !== 'loading') quality = SET.low ? 0.6 : 1;
  resize();
}
// Mehrspieler: eigene Ego-Arme ausblendbar, die Waffe bleibt sichtbar
function showOwnArms() { const v = !MP.on || SET.mparms !== false; arms.holder?.traverse(o => { if (o.isSkinnedMesh) o.visible = v; }); if (GH.mesh) GH.mesh.visible = v; }
function syncOpts() {
  for (const k in SET) { const el = $('o_' + k); if (!el) continue; if (el.type === 'checkbox') el.checked = !!SET[k]; else el.value = SET[k]; if (OPT[k]) $('v_' + k).textContent = OPT[k](SET[k]); }
  $('v_low').textContent = state === 'opts' && menuBack !== 'start' ? '(Schatten/Gras erst beim nächsten Spielstart)' : '';
}
for (const k in SET_DEF) {
  const el = $('o_' + k); if (!el) continue;
  el.addEventListener('input', () => { SET[k] = el.type === 'checkbox' ? el.checked : +el.value; if (OPT[k]) $('v_' + k).textContent = OPT[k](SET[k]); applySettings(); saveSettings(); });
}
syncOpts(); applySettings();
$('o_reset').onclick = () => { Object.assign(SET, SET_DEF, { diff: SET.diff }); syncOpts(); applySettings(); saveSettings(); };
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
  for (const k in GEAR) if (gear[k]) it.push(GEAR[k].n + ' ×' + gear[k] + ' <b>[' + GEAR[k].key + ']</b>');
  if (inv.fuel && !flags.gen) it.push('Benzinkanister');
  if (inv.batteries && !flags.bunkerDoor) it.push('Autobatterie ×' + inv.batteries);
  if (inv.card && !flags.vaultOpen) it.push('Schlüsselkarte Stufe 2');
  if (inv.masterKey) it.push('Generalschlüssel');
  if (inv.fuseB && !flags.liftPower) it.push('Sicherung für den Aufzug');
  if (inv.fuses && !flags.hPower) it.push('Sicherung ×' + inv.fuses);
  const ws = ORDER.filter(w => player.owned[w]).map(w => '<b class="' + (w === player.weapon ? 'on' : '') + '">' + WEAPONS[w].key + '</b>').join('');
  const ih = it.join('<br>') + '<div class="ws">' + ws + '</div>';
  if ($('inv').dataset.h !== ih) { $('inv').dataset.h = ih; $('inv').innerHTML = ih; }
  if (msgTimer > 0) { msgTimer -= dt; if (msgTimer <= 0) $('msg').style.opacity = 0; }
  if (zoneTimer > 0) { zoneTimer -= dt; if (zoneTimer <= 0) $('zone').style.opacity = 0; }
  renderTasks(); drawTeam(); { const s = bonds.some(B => B.a === (MP.me || 'ich') || B.b === (MP.me || 'ich')) ? 'GEKETTET' : player.mark > 0 ? 'BLUTSPUR ' + Math.ceil(player.mark) + ' s' : ''; if ($('cond').textContent !== s) $('cond').textContent = s; }
  $('info').textContent = fpsTxt;
}

// ---------------------------------------------------------------- Welt-Update
const lightTimer = { t: 0 };
function updateLights(dt) {
  const inB = zone === 'bunker', cy = camera.position.y;
  for (const L of lamps) {
    let f = 1;
    if (L.flick) { L.t -= dt; if (L.t < 0) { L.cur = zufall() < L.flick * 0.5 ? 0.05 + zufall() * 0.3 : 1; L.t = 0.04 + zufall() * (L.cur < 1 ? 0.15 : 1.5); } f = L.cur; }
    if (L.dead > 0) { L.dead -= dt; f = 0; }
    if (flickerT > 0 && zufall() < 0.3) f *= 0.1;
    L.f = f * L.on;
    const near = inB ? !(L.p.x > 200 && L.p.x < 500) || L.hoch && L.p.y > cy - 4.5 && L.p.y < cy + 5.5 || L.p.y > cy - 1.7 && L.p.y < cy + 2.4 : true; L.near = near; L.sprite.visible = L.f > 0.01 && near;
    L.sprite.material.color.copy(L.color);
    L.sprite.scale.setScalar(L.sprite.userData.s * (0.4 + 0.6 * f));
  }
  lightTimer.t -= dt;
  if (lightTimer.t <= 0) {
    lightTimer.t = 0.25;
    const cam = camera.position;
    const sorted = lamps.filter(L => L.on > 0 && L.inten > 0 && L.near !== false).map(L => [L, L.p.distanceToSquared(cam)]).filter(a => a[1] < 50 * 50).sort((a, b) => a[1] - b[1]).slice(0, POOL.length);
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
  updateBunkerGates(dt);
  updateDoors(dt);
  updateLifts(dt);
  // Finale im Hotel
  if (finale && mapIdx === 3 && live()) {
    finale.t -= dt;
    if (finale.t <= 0 && !flags.exitOpen) { flags.exitOpen = true; liftOpen(W.liftH2); W.liftH2.lamp.on = 1; W.liftLampH.color.set(0x2aff5a); play('button_1', 1, 1.5); message('<b>Der Aufzug ist da! Rein da und Knopf drücken!</b>', 5); }
    $('timer').textContent = flags.exitOpen ? '' : 'Aufzug: ' + Math.ceil(Math.max(0, finale.t)) + ' s';
  } else $('timer').textContent = mapIdx === 0 && flags.gen && !flags.gateOpen ? 'Tor offen in ' + Math.ceil(Math.max(0, yardRun.hold)) + ' s' : mapIdx === 3 && hotelRun.hold > 0 ? 'Gitter offen in ' + Math.ceil(hotelRun.hold) + ' s' : mapIdx === 2 && bunkerRun.hold > 0 ? (bunkerRun.stage === 1 ? 'Schott offen in ' : 'Aufzug: ') + Math.ceil(bunkerRun.hold) + ' s' : mapIdx === 1 && flags.siren && !flags.bunkerDoor ? 'Bunkertür offen in ' + Math.ceil(Math.max(0, forestRun.hold)) + ' s' : '';
  updateYardRun(dt); updateForestRun(dt); updateBunkerRun(dt); updateHotelRun(dt); updateHorde(dt); zombieSounds(dt); cleanCorpses(dt);
  // Kartenwechsel Hof → Wald
  if (mapIdx === 0 && flags.gateOpen && player.pos.z < -33 && mpOnce('M1')) mapStart(1, new THREE.Vector3(0, 0, -30), 0);
  // Atmosphäre
  const zt = zone === 'yard' || zone === 'forest' ? ss(-30, -55, player.pos.z) : 0;
  zoneT += (zt - zoneT) * Math.min(1, dt * 2);
  applyAtmo(zoneT, zone);
  const amb = zone === 'yard' || zone === 'forest' ? (zoneT > 0.5 ? AMB.forest : AMB.yard) : AMB[zone];
  for (const k of ['ambience_d28_outdoors', 'ambience_pressure_mx_1_loop', 'ambience_natural_mx_1_loop', 'ambience_the_mystery_1', 'ambience_it_sees_you_1', 'ambience_nightmares_mx_1_loop'])
    loopVol(k, (amb[k] || 0) * (chaseCount ? 0.5 : 1));
  loopVol('ambience_it_is_getting_closer_mx_1_loop', chaseCount && !music.cur ? 0.6 : 0);
  // Schatten folgen dem Spieler
  const d = sun.userData.dir || SUN_DIR;
  sun.target.position.set(Math.round(player.pos.x / 4) * 4, 0, Math.round(player.pos.z / 4) * 4);
  sun.position.copy(sun.target.position).addScaledVector(d, 110);
  sun.castShadow = zone === 'yard' || zone === 'forest';
  updateLights(dt);
  const far = zone === 'office' ? 40 : zone === 'hotel' ? 48 : zone === 'bunker' ? 45 : zone === 'metro' ? 70 : zone === 'city' ? 120 : 125 - 35 * zoneT;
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
    if (m.cfg.z && m.state !== 'gone') { const dx = m.pos.x - camera.position.x, dz = m.pos.z - camera.position.z, d = Math.hypot(dx, dz); if (d > 80 || d > 7 && dx * camDir.x + dz * camDir.z < -d * 0.1) m.group.visible = false; const sh = d < 16; if (m.sh !== sh) { m.sh = sh; m.model.traverse(o => { if (o.isMesh) o.castShadow = sh; }); } }
    if (!MP.on) { if (!near) continue; m.blind = false; m.update(dt); }
    else if (MP.host) {
      const t = mpTarget(m); m.blind = !t; if (!t && !near) continue;
      if (m.kind === 'doll') m.seenAny = anySees(() => m.isSeen()); withTarget(t, () => m.update(dt)); m.zone = zoneAt(m.pos);
    } else netMonster(m, dt);
    if (near && !m.off && (m.state === 'chase' || m.state === 'attack' || m.state === 'scream') && (!MP.on || m.pos.distanceTo(player.pos) < 30)) n++;
    if (m.state === 'dead' && !m.counted) { m.counted = true; flags.kills = (flags.kills || 0) + 1; countKill(m); }
  }
  if (n && !chaseCount && performance.now() - (flags.stT || 0) > 20000) { flags.stT = performance.now(); play(pick(['sfx_stinger_mx_2', 'sfx_stinger_mx_4']), 0.55); }
  chaseCount = n;
  updateGhosts(dt); updateTeamplay(dt);
  updateBlood(dt);
}

// ---------------------------------------------------------------- Loop
const clock = new THREE.Clock();
let fpsAcc = 0, fpsN = 0, fpsTxt = '';
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  updateLoops(dt); updateMusic(dt);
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
  if (state === 'play' || state === 'start' || state === 'mp' || state === 'pause' || state === 'opts' || state === 'ctrl' || state === 'maps' || state === 'confirm' || state === 'note' || state === 'keypad') updateWorld(dt, t);
  if (state === 'play' || state === 'note' || state === 'keypad') updateHUD(dt);
  if (state === 'mp' && MP.g && !MP.on) updateStage(dt, t);
  if (window.__camO) { camera.position.set(...__camO.p); camera.rotation.set(...__camO.r, 'YXZ'); camera.far = 400; camera.updateProjectionMatrix(); }
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
  if (arms.holder && (!player.down || isGun(player.weapon)) && (state === 'play' || state === 'note' || state === 'keypad')) { renderer.clearDepth(); renderer.render(fpScene, fpCam); }
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(postScene, postCam);
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 1) { fpsTxt = Math.round(fpsN / fpsAcc) + ' FPS'; fpsAcc = 0; fpsN = 0; }
}

// ---------------------------------------------------------------- Start
const LT = n => console.debug('zeit', n, performance.now() | 0);
(async () => {
  resize(); mpConnect();
  await loadAll();
  mpPickSeed(); $('loadtxt').textContent = 'Welt wird gebaut …';
  await new Promise(r => setTimeout(r, 30)); seedRandom(MP.seed);
  CODE = String(1 + Math.floor(zufall() * 9)) + String(Math.floor(zufall() * 1000)).padStart(3, '0');
  hotelTextures(); buildSky(); ground(); { const s0 = new Set(scene.children); LT('welt'); buildYard(); LT('werk'); const s1 = new Set(scene.children); buildForest(); buildBunkerEntrance(); const light = o => o.isLight || o === camera; W.yardRoots = scene.children.filter(o => s1.has(o) && !s0.has(o) && !light(o)); W.forestRoots = scene.children.filter(o => !s1.has(o) && !light(o)); } buildBunker(); buildHotel(); buildOfficeMaze(); buildMetro(); buildCity(); buildDust();
  for (const b of [W.gateBox, bunker.outerBox, office.stairBox]) if (b) b.dyn = true;
  LT('bau'); buildCollider(); snapMounts(); buildCollider(); buildDoors(); LT('kollision');
  buildNav('yard', -68, -27, 68, YZ + YH * YT + 0.5, 0.5);
  buildNav('forest', -88, -322, 108, -24, 0.5); buildNav('bunker', BUX - 1, BUZ - 1, BUX + BUW * 2 + 1, BUZ + BUH * 2 + 1, 0.5); buildNav('hotel', HX - 4, HZ - 1, HX + HOW * 2 + 1, HZ + HOH * 2 + 1, 0.5); buildSafe();   // schon jetzt: Fundorte werden auf Erreichbarkeit geprüft
  setupArms();
  setupGame(); placeWeapons(); placeGear(); LT('spiel');
  zufall = Math.random; $('loadtxt').textContent = 'Wege werden berechnet …';
  await new Promise(r => setTimeout(r, 30));
  LT('nav werk');
  buildNav('office', OX - 1, OZ - 1, OX + ON * OC + 1, OZ + ON * OC + 1, 0.5);
  buildNav('metro', MX + 9.5, -1, MX + 19.5, 92, 0.5);
  buildNav('city', CXo - 1, CZo - 1, CXo + CG * CT + 1, CZo + CG * CT + 1, 1);
  LT('nav'); buildSafe(); LT('safe'); bunkerNav(bunker.gate, false); bunkerNav(bunker.vault, false); hotelNav(false); initPhysics();
  player.pos.copy(yard.start); player.yaw = 1.25; player.pitch = -0.05;
  camera.position.set(player.pos.x, EYE, player.pos.z); camera.rotation.set(player.pitch, player.yaw, 0);
  updateWorld(0.016, 0);
  renderer.compile(scene, camera);
  buildThreads(); setState('start'); drawDiff(); mpReady();
  frame();
})().catch(e => { $('loadtxt').textContent = 'Fehler: ' + e.message; console.error(e); });

// Test-Hilfen
window.__t = { ZGAIT, ZSPEED, Monster, zVoices, zCount: () => zCount, zombieSounds, sv, SFXN, stepGuard, doors, poseDoor, castWorld, doorOpen, doorUse, doorAngle, doorPush, doorRay, updateDoors, doorsPack, fire: w => ghFire(w), renderer, fpAmb, fpKey, GH, HOLD, ghInspect, ghUpdate, flowTo, hordeSpot, blk: (a, b) => blocked(a, b), MCFG, ZK: ZKINDS, placeGearLog: () => placeGear.log, mk: (k, x, y, z, o) => mkMon(k, new THREE.Vector3(x, y, z), o), gear, ST, SPEC, bonds, threads, thrown, blazes, regie, music, SOLO, known, dif, regieSpecial, regieStep, throwGear, takePills, giveGear, callSmart, callOut, echoCall, addBond, cutThread, blaze, blast, goDown, drawStats, winChapter, updateMusic, SET, wardenWave, lampOn,
  buffers, sv, SFXN, MSND, listener, gunSound, underRoof, tails,
  st: () => state, nModels: () => Object.keys(gltfs).length + '/' + MODELS.length, startGame: (low) => { window.__nolock = true; startGame(low); setState('play'); },
  at: (x, y, z, yaw = 0, pitch = 0) => { player.pos.set(x, y, z); player.yaw = yaw * DEG; player.pitch = pitch * DEG; player.vel.set(0, 0, 0); },
  yardRun, forestRun, bunkerRun, hotelRun, HX, HZ, HOPEN, HSTAIRS, HEXEC, HROOM, hotelAt, hotelRoom, hotelSpot, collider: () => collider, blood, bunkerAt, bunkerRoom, bunkerSpot, BUX, BUY, BUZ, horde, callHorde, hordeSpot, hordeAlive, Zombie, flowTo, fd, H, ROUTE, FS, strewnRandom, yardZone, yardH, ypos, sued, bauten, DECKS, LADDERS, floorNear, YX, YZ, YT, NAV, findPath, keys, gltfs, place, lifts, yard, SAFE, collide, navIdx, floorAt, walls, saved: () => yard.saved || 0, finT: t => { finale.t = t; }, office, metro, city, goOffice, goMetro, goCity, player, inv, flags, W, hotel, bunker, monsters, MAPS, done, complete, mapStart, phantom, startScare, attack, setState, keypadPress, openKeypad,
  CODE: () => CODE, light: v => player.light = v, god: v => player.god = v, focus: () => focus && (typeof focus.label === 'function' ? focus.label() : focus.label), use: () => focus && focus.fn(), ia: () => interactables,
  pos: () => [player.pos.x.toFixed(2), player.pos.y.toFixed(2), player.pos.z.toFixed(2)].join(','), zone: () => zone, NAV, findPath, scene, THREE, lamps,
  useIt: it => { focus = it; useFocus(); }, netHitT: m => m.damage(1.5, true, new THREE.Vector3(0, 0.1, 1), 3), director,
  FX, fxMateShot, GUNT, MELT, WEAPONS, AMMO, GRIP, arms, attack, reload, setZoom, selectWeapon, giveWeapon, placeWeapons, fpCam, fpScene, MP, CHARS, Avatar, buildChar, mates, useFocus, worldHash, mpEv, WLIST, createGame, joinGame, games, startMp, openLobby, respawn, mpDown, noise, zoneAt, hurtPlayer, camera, wallHash: () => MP.hash,
  MCFG, bodies, ragdolls, shove, explode, pickups, dropWeapon, drops, interactables, focus: () => focus, uf: () => updateFocus(), applyImpulse, collider: () => collider, punch, phys: dt => updatePhysics(dt), tick: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) { updatePlayer(dt); updateMonsters(dt); updatePhysics(dt); } },
  info: () => { renderer.info.autoReset = false; renderer.info.reset(); renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); const r = { ...renderer.info.render }; renderer.info.autoReset = true; return r; },
  world: dt => updateWorld(dt), probe: (x, y, z, dx, dz) => { const r = new THREE.Ray(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, 0, dz).normalize()); const h = collider.boundsTree.raycastFirst(r, THREE.DoubleSide); return h ? [h.point.x.toFixed(2), h.point.z.toFixed(2)].join(',') : 'none'; },
  mstate: () => monsters.filter(m => !m.ghost).map(m => m.kind + ':' + m.state + '@' + m.pos.x.toFixed(1) + ',' + m.pos.z.toFixed(1) + (m.zone !== zone ? '(' + m.zone + ')' : '')).join(' | '),
  spawn: (k, x, z, o) => new Monster(k, V(x, z), o || {}), goHotel, enterBunker, powerBunker, startFinale, switchMap, mapIdx: () => mapIdx, MAPS, giveWeapon, selectWeapon, arms, GRIP, attachGrip, armsPlay, heal, respawn, H, groundY,
  navFree: (x, z) => { const N = navFor(new THREE.Vector3(x, 0, z)); return N ? navFreeAt(N, x, z) : null; },
};
