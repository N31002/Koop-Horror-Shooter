// ================================================================ GEBÄUDE-BAUKASTEN: Grundrisse je Stockwerk (2-m-Raster) → Wände, Böden, Treppen, Geländer, Kollision, Ebenen für die Wegfindung
// Zeichen im Grundriss: ' ' = draußen, '~' = Luftraum (offen nach unten), '^' = Treppenloch, sonst Raum
const BST = {
  buero: { wall: 'plaster_1', wt: 0xcfc6ac, low: 'plaster_1', lt: 0x77806c, floor: 'fabric_tx_1', ft: 0x8c9490, ceil: 'hl_office_complex_style_drop_ceiling_1', ct: 0xb8b4a8 },
  flur: { wall: 'plaster_1', wt: 0xc0b8a0, low: 'concrete_wall_13', lt: 0x8a9480, floor: 'tiles_floor_3', ft: 0xa8a090, ceil: 'hl_office_complex_style_drop_ceiling_1', ct: 0xa8a498 },
  chef: { wall: 'wood_wall_1', wt: 0xa08468, floor: 'wood_floor_2', ft: 0xb09078, ceil: 'plaster_1', ct: 0xb0a690 },
  fliesen: { wall: 'h_fliese', wt: 0xb8bcb0, floor: 'h_schach', ft: 0x9a968a, ceil: 'plaster_1', ct: 0xa8a498 },
  fabrik: { wall: 'concrete_wall_5', wt: 0xb8ae9a, floor: 'concrete_tx_2', ft: 0xb0a690, ceil: 'concrete_7', ct: 0x7a7468 },
  halle: { wall: 'concrete_wall_12', wt: 0xa89e8a, low: 'concrete_wall_13', lt: 0x6a7868, floor: 'concrete_tx_2', ft: 0xa89e88, ceil: 'metal_rusty_tsk_1', ct: 0x6a5e50 },
  steg: { wall: 'concrete_wall_12', wt: 0xa89e8a, floor: 'metal_floor_2', ft: 0xa09684, ceil: 'metal_rusty_tsk_1', ct: 0x6a5e50 },
  technik: { wall: 'concrete_wall_13', wt: 0xa8a490, floor: 'metal_floor_2', ft: 0x9a9080, ceil: 'concrete_7', ct: 0x7a7468 },
  kantine: { wall: 'plaster_1', wt: 0xd0c49c, low: 'h_fliese', lt: 0x9aa890, floor: 'h_schach', ft: 0xa8a294, ceil: 'hl_office_complex_style_drop_ceiling_1', ct: 0xb0aca0 },
};
Object.assign(BST, {
  holz: { wall: 'wood_wall_1', wt: 0xa08868, floor: 'wood_floor_2', ft: 0xa89078, ceil: 'wood_6', ct: 0xd8c8b0 },
  wohn: { wall: 'plaster_1', wt: 0xb8ab88, low: 'wood_wall_1', lt: 0x8a7258, floor: 'wood_floor_2', ft: 0xa08a74, ceil: 'plaster_1', ct: 0xa8a090 },
  schlaf: { wall: 'plaster_1', wt: 0x96a094, floor: 'fabric_tx_1', ft: 0x8a7a6c, ceil: 'plaster_1', ct: 0xa8a090 },
  bad: { wall: 'h_fliese', wt: 0xa8b0a4, floor: 'tiles_floor_3', ft: 0x98948a, ceil: 'plaster_1', ct: 0xa8a498 },
  a_braun: { wall: 'wood_2', wt: 0xffe8c8, low: 'stone_3', lt: 0xffffff }, a_gruen: { wall: 'wood_6', wt: 0xb8d8a8 }, a_grau: { wall: 'wood_6', wt: 0xf0f0f0 }, a_putz: { wall: 'plaster_1', wt: 0xd8d0b8, low: 'stone_3', lt: 0xf0f0f0 }, a_rot: { wall: 'wood_6', wt: 0xe08868 },
});
const BC = 2, BT = 0.08, BTO = 0.22;      // Rastermaß, halbe Wanddicke innen / Abstand der Innenschale außen
const bauten = [];
// Grundriss aus Rechtecken: plan(breite, tiefe, [zeichen, c0, r0, c1, r1], …)
function plan(w, h, ...b) { const g = Array.from({ length: h }, () => Array(w).fill(' ')); for (const [ch, c0, r0, c1, r1] of b) for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = ch; return g.map(a => a.join('')); }
// Fläche → Eimer je Material
function quadSink() {
  const B = new Map();
  const put = (tex, tint, a, b, c, d, uw, vh, u0 = 0, v0 = 0) => {          // a,b,c,d gegen den Uhrzeigersinn von vorn; uw/vh in Metern
    const k = tex + '|' + tint; let q = B.get(k); if (!q) B.set(k, q = { tex, tint, p: [], n: [], u: [] });
    const nx = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]), l = Math.hypot(nx, ny, nz) || 1;
    q.p.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) q.n.push(nx / l, ny / l, nz / l);
    const S = 2.5, U0 = u0 / S, V0 = v0 / S, U1 = (u0 + uw) / S, V1 = (v0 + vh) / S; q.u.push(U0, V0, U1, V0, U1, V1, U0, V0, U1, V1, U0, V1);
  };
  const box = (tex, tint, x1, y1, z1, x2, y2, z2) => {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    put(tex, tint, [x1, y1, z2], [x2, y1, z2], [x2, y2, z2], [x1, y2, z2], dx, dy); put(tex, tint, [x2, y1, z1], [x1, y1, z1], [x1, y2, z1], [x2, y2, z1], dx, dy);
    put(tex, tint, [x2, y1, z2], [x2, y1, z1], [x2, y2, z1], [x2, y2, z2], dz, dy); put(tex, tint, [x1, y1, z1], [x1, y1, z2], [x1, y2, z2], [x1, y2, z1], dz, dy);
    put(tex, tint, [x1, y2, z2], [x2, y2, z2], [x2, y2, z1], [x1, y2, z1], dx, dz); put(tex, tint, [x1, y1, z1], [x2, y1, z1], [x2, y1, z2], [x1, y1, z2], dx, dz);
  };
  const done = (collide, cast = true) => { const out = []; for (const q of B.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.u, 2)); const m = new THREE.Mesh(g, texMat(q.tex, 2.5, 2.5, q.tint)); m.castShadow = cast; m.receiveShadow = true; m.userData.bau = true; scene.add(m); m.updateMatrixWorld(true); if (collide) statics.push(m); out.push(m); } return out; };
  return { put, box, done };
}
// unsichtbare Fläche nur für die Kollision
function hiddenTris(list) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flat(2), 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); m.visible = false; m.userData.bau = m.userData.hid = true; scene.add(m); m.updateMatrixWorld(true); statics.push(m); return m; }
const wallBox = (x1, z1, x2, z2, y0, y1) => { const b = new THREE.Box3(new THREE.Vector3(Math.min(x1, x2), y0, Math.min(z1, z2)), new THREE.Vector3(Math.max(x1, x2), y1, Math.max(z1, z2))); walls.push(b); return b; };
// Treppe: steigt von y0 nach y1 in Richtung d über das Rechteck; mit Seitenflächen, darunter massiv
function stairs(Q, x1, z1, x2, z2, y0, y1, d, tex = 'concrete_7', tint = 0x8a8274, open = false) {
  const ax = d === 'e' || d === 'w', up = d === 'e' || d === 's', n = Math.round((y1 - y0) / 0.25), L = ax ? x2 - x1 : z2 - z1, s = L / n;
  // Stufen liegen knapp unter der unsichtbaren Schräge, sonst bleibt man an der ersten Kante hängen
  for (let i = 1; i < n; i++) {
    const h = y0 + (y1 - y0) * i / n - 0.01, a = i * s, b = (i + 1) * s, lo = open ? h - 0.09 : y0, p0 = up ? a : L - b, p1 = up ? b : L - a, t = i % 2 ? tint : (tint & 0xfefefe) >> 1 | 0x3a3a3a;
    ax ? Q.box(tex, t, x1 + p0, lo, z1, x1 + p1, h, z2) : Q.box(tex, t, x1, lo, z1 + p0, x2, h, z1 + p1);
  }
  const P = (u, w, y) => { const v = up ? u * L : (1 - u) * L; return ax ? [x1 + v, y, w ? z2 : z1] : [w ? x2 : x1, y, z1 + v]; }, A = P(0, 0, y0), B = P(0, 1, y0), C = P(1, 1, y1), D = P(1, 0, y1), C0 = P(1, 1, y0), D0 = P(1, 0, y0);
  hiddenTris(open ? [[A, B, C], [A, C, D]] : [[A, B, C], [A, C, D], [A, D, D0], [B, C0, C], [D0, D, C], [D0, C, C0]]);
  deck(x1, z1, x2, z2, up ? y0 : y1, up ? y1 : y0, ax ? 'x' : 'z', y0);
}
// Geländer von Punkt zu Punkt (achsparallel)
function railing(Q, x1, z1, x2, z2, y, tint = 0x6a5a40, hard = true) {
  const ax = Math.abs(x2 - x1) > Math.abs(z2 - z1), L = ax ? x2 - x1 : z2 - z1, n = Math.max(1, Math.round(Math.abs(L) / 1.3)), t = 0.025;
  for (const h of [0.55, 1.05]) ax ? Q.box('metal_floor_2', tint, Math.min(x1, x2), y + h - t, z1 - t, Math.max(x1, x2), y + h + t, z1 + t) : Q.box('metal_floor_2', tint, x1 - t, y + h - t, Math.min(z1, z2), x1 + t, y + h + t, Math.max(z1, z2));
  for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, z = z1 + (z2 - z1) * i / n; Q.box('metal_floor_2', tint, x - t, y, z - t, x + t, y + 1.05, z + t); }
  if (hard) wallBox(ax ? x1 : x1 - 0.05, ax ? z1 - 0.05 : z1, ax ? x2 : x2 + 0.05, ax ? z2 + 0.05 : z2, y - 0.2, y + 1.2);
}
// Leiter an einer Wand: (x,z) = Leiter, (nx,nz) = zeigt vom Bauteil weg, (tx,tz) = Ausstieg oben relativ zur Leiter
function ladder(x, z, y0, y1, nx, nz, tx = -nx * 0.9, tz = -nz * 0.9) {
  const h = y1 + 0.9 - y0; for (let y = y1 + 0.9; y > y0 + 0.1; y -= 8.1) { const g = place('ladder_hr_1_long', [x, y, z], Math.atan2(nx, nz) / DEG, { collide: false }); const k = Math.min(1, (y - y0) / 8.1); g.scale.y = k; g.updateMatrixWorld(true); }
  const L = { x, z, y0, y1, nx, nz, tx, tz, h }; LADDERS.push(L); return L;
}
// offener Laufsteg / Brücke in Höhe y
function walkway(Q, x1, z1, x2, z2, y, o = {}) {
  Q.box(o.tex || 'metal_floor_2', o.tint || 0x8a8070, x1, y - 0.14, z1, x2, y, z2); deck(x1, z1, x2, z2, y);
  const R0 = o.rails || 'nsew'; if (R0.includes('n')) railing(Q, x1, z1, x2, z1, y, o.rt); if (R0.includes('s')) railing(Q, x1, z2, x2, z2, y, o.rt); if (R0.includes('w')) railing(Q, x1, z1, x1, z2, y, o.rt); if (R0.includes('e')) railing(Q, x2, z1, x2, z2, y, o.rt);
  if (o.posts) for (const [px, pz] of o.posts) { Q.box('metal_rusty_tsk_1', 0x6a5c4a, px - 0.12, o.y0 || 0, pz - 0.12, px + 0.12, y - 0.14, pz + 0.12); wallBox(px - 0.14, pz - 0.14, px + 0.14, pz + 0.14, -20, y - 0.2); }
  if (o.beams !== false) { const ax = x2 - x1 > z2 - z1; for (const s of [0.12, 0.88]) ax ? Q.box('metal_rusty_tsk_1', 0x6a5c4a, x1, y - 0.36, z1 + (z2 - z1) * s - 0.07, x2, y - 0.14, z1 + (z2 - z1) * s + 0.07) : Q.box('metal_rusty_tsk_1', 0x6a5c4a, x1 + (x2 - x1) * s - 0.07, y - 0.36, z1, x1 + (x2 - x1) * s + 0.07, y - 0.14, z2); }
}

// Öffnungen: [Stockwerk, 'v'|'h', c, r, Art]. 'v' = Kante links von Feld c, 'h' = Kante über Feld r.
// d = Tür 1,2 m · D = Außentür (Kante r und r+1 bzw. c und c+1) · O = ganz offen · B = Mauerdurchbruch · W = Fenster in der Halle · x = verrammelte Tür
const BOP = { d: [0.4, 1.6, 0, 2.15], O: [0, 2, 0, 9], B: [0.25, 1.75, 0, 2.1], W: [0.15, 1.85, 1.0, 2.2], G: [0.5, 2, 0, 2.45] };
function bau(D) {
  const { x, z, plans: P, rooms: RM, id } = D, nf = P.length, h = P[0].length, w = P[0][0].length, Y = f => f * 3, base0 = D.y || 0, tief = !!D.tief, sinks = new Map(), QR = quadSink(), QX = quadSink(), skin = D.holz && BST[D.holz], ext = D.ext || 'hr';
  const at = (f, c, r) => (P[f] && P[f][r] || '')[c] || ' ', room = (f, ch) => RM[f + ch] || RM[ch], void_ = ch => ch === ' ' || ch === '~' || ch === '^';
  // Stil: Luftraum erbt vom Raum darunter
  const styleAt = (f, c, r) => { let ch = at(f, c, r), g = f; while ((ch === '~' || ch === '^') && g > 0) ch = at(--g, c, r); const R0 = room(g, ch); return BST[(R0 && R0.st) || 'fabrik']; };
  let Q = quadSink(), QF = quadSink(); const pickSink = (f, c, r) => { if (!tief) return; const k = f + ',' + Math.floor(c / 9) + ',' + Math.floor(r / 8); let s = sinks.get(k); if (!s) sinks.set(k, s = [quadSink(), quadSink()]); [Q, QF] = s; };
  const op = new Map(); for (const [f, k, c, r, t] of D.open) { if (t === 'D') { op.set(f + k + c + ',' + r, ['D', 1.14, 2, 0, 2.3]); op.set(f + k + (k === 'h' ? c + 1 : c) + ',' + (k === 'v' ? r + 1 : r), ['D', 0, 0.86, 0, 2.3]); } else op.set(f + k + c + ',' + r, [t, ...(BOP[t] || [])]); if (t === 'G') op.set(f + k + (k === 'h' ? c + 1 : c) + ',' + (k === 'v' ? r + 1 : r), ['G', 0, 1.5, 0, 2.45]); }
  for (const [f, k, c, r, t] of D.open) if (t === 'd' || t === 'D') {
    const v = k === 'v', ro = (v ? at(f, c - 1, r) : at(f, c, r - 1)) === ' ' || at(f, c, r) === ' ', ch = at(f, c, r) !== ' ' ? at(f, c, r) : v ? at(f, c - 1, r) : at(f, c, r - 1), st = (room(f, ch) || {}).st, m = t === 'D' ? 2 : 1;
    tuer(x + c * BC + (v ? 0 : m), base0 + Y(f) + (f || tief ? 0 : 0.03), z + r * BC + (v ? m : 0), !v, t === 'D' ? (ro && !tief && !skin ? 1.6 : 1.72) : 1.2, t === 'D' ? 2.3 : 2.15, D.tuer ? D.tuer(t, (room(f, v ? at(f, c - 1, r) : at(f, c, r - 1)) || {}).st, (room(f, at(f, c, r)) || {}).st) : tief ? (t === 'D' ? 'schwer' : 'metall') : skin ? 'holz' : ro ? 'halle' : ['buero', 'holz', 'schlaf'].includes(st) ? 'holz' : 'metall', { t: ro && !tief ? 0.24 : 0.13 });
  }
  const B = { id, x, z, w, h, nf, D, y: base0, rooms: {}, at, edges: [], ext: [] }; bauten.push(B); const T = D.x * 0 + base0;
  // Treppen: Austrittskante oben bleibt ohne Geländer
  const topEdge = new Set(), stCell = new Set();
  for (const s of D.stairs || []) {
    pickSink(s.f, s.c, s.r); const n = s.len || 3, W0 = s.w || 1, ax = s.d === 'e' || s.d === 'w', c1 = s.c + (ax ? n : W0), r1 = s.r + (ax ? W0 : n);
    for (let r = s.r; r < r1; r++) for (let c = s.c; c < c1; c++) stCell.add(s.f + ',' + c + ',' + r);
    for (let i = 0; i < W0; i++) topEdge.add(s.f + 1 + (ax ? 'v' : 'h') + (s.d === 'e' ? c1 + ',' + (s.r + i) : s.d === 'w' ? s.c + ',' + (s.r + i) : s.d === 's' ? s.c + i + ',' + r1 : s.c + i + ',' + s.r));
    stairs(Q, x + s.c * BC + 0.02, z + s.r * BC + 0.02, x + c1 * BC - 0.02, z + r1 * BC - 0.02, T + Y(s.f), T + Y(s.f + 1), s.d, s.tex, s.tint, s.open);
  }
  // eine Wandseite: Kante von (ax,az) nach (bx,bz), Normale (nx,nz)
  const side = (e, sgn, st, off, y0, y1, o, S = Q) => {
    const alongX = e.k === 'h', nx = alongX ? 0 : sgn, nz = alongX ? sgn : 0, ox = e.x + nx * off, oz = e.z + nz * off;
    const quad = (u0, u1, v0, v1, tex, tint) => { if (u1 - u0 < 0.01 || v1 - v0 < 0.01) return; const flip = alongX ? sgn < 0 : sgn > 0, a = flip ? u1 : u0, b = flip ? u0 : u1; const p = (u, v) => alongX ? [ox + u, v, oz] : [ox, v, oz + u]; S.put(tex, tint, p(a, v0), p(b, v0), p(b, v1), p(a, v1), u1 - u0, v1 - v0, alongX ? e.x + u0 : e.z + u0, v0 - y0); };
    const pan = (u0, u1, v0, v1) => { if (!st.low) return quad(u0, u1, v0, v1, st.wall, st.wt); const m = y0 + 1.1; quad(u0, u1, v0, Math.min(v1, m), st.low, st.lt); quad(u0, u1, Math.max(v0, m), v1, st.wall, st.wt); };
    if (!o || o[0] === 'x') return pan(0, BC, y0, y1); const [, a, b, s, t] = o, top = Math.min(y1, y0 + t); if (o[0] === 'O') return;
    pan(0, a, y0, y1); pan(b, BC, y0, y1); pan(a, b, top, y1); if (s) pan(a, b, y0, y0 + s);
  };
  const reveal = (e, o, st, t0, t1, y0) => {                                         // Laibung der Öffnung
    const [t, a, b, s, top] = o; if (t === 'O' || t === 'G') return; const ax = e.k === 'h', tex = t === 'B' ? 'bricks' : D.rahmen ? D.rahmen[0] : tief ? 'metal_floor_2' : 'wood_wall_1', T1 = t === 'B' ? 'concrete_wall_5' : tex, ti = t === 'B' ? 0x7a5a48 : D.rahmen ? D.rahmen[1] : tief ? 0x8a8478 : t === 'D' ? 0x4a4438 : 0x7a6048, k = t === 'B' ? 0 : 0.05, bx = (u0, u1, v0, v1) => ax ? Q.box(T1, ti, e.x + u0, y0 + v0, e.z - t0 - 0.02, e.x + u1, y0 + v1, e.z + t1 + 0.02) : Q.box(T1, ti, e.x - t0 - 0.02, y0 + v0, e.z + u0, e.x + t1 + 0.02, y0 + v1, e.z + u1);
    if (t === 'B') { let v = 0; while (v < top) { const j = Math.min(top - v, R(0.18, 0.32)); bx(a - 0.02, a + R(0.02, 0.24), v, v + j); bx(b - R(0.02, 0.24), b + 0.02, v, v + j); v += j; } bx(a, b, top - 0.08, top + 0.02); return; }
    if (a > 0) bx(a - k, a, s, top); if (b < BC) bx(b, b + k, s, top); bx(Math.max(0, a - k), Math.min(BC, b + k), top, top + k); if (s) bx(a - k, b + k, s - k, s);
  };
  for (let f = 0; f < nf; f++) for (const k of ['v', 'h']) for (let r = 0; r <= h; r++) for (let c = 0; c <= w; c++) {
    if (k === 'v' && r === h || k === 'h' && c === w) continue;
    const a = k === 'v' ? at(f, c - 1, r) : at(f, c, r - 1), b = at(f, c, r); if (a === b) continue; const ca = k === 'v' ? [c - 1, r] : [c, r - 1], cb = [c, r];
    if (void_(a) && void_(b) && a !== ' ' && b !== ' ') { continue; }
    const e = { k, c, r, f, x: x + c * BC, z: z + r * BC, a, b }, y0 = T + Y(f), y1 = y0 + 3, ek = f + k + c + ',' + r, outer = !tief && (a === ' ' || b === ' '); pickSink(f, Math.min(c, w - 1), Math.min(r, h - 1)); let o = op.get(ek); if (skin && outer && !o && !(D.stairs || []).some(s => s.f === f && Math.abs(s.c - c) < 2 && Math.abs(s.r - r) < 4) && Math.abs(Math.sin(c * 12.9 + r * 78.2 + f * 3.7 + x) * 4375.5) % 1 < (D.win ?? 0.45)) o = ['W', 0.4, 1.6, 0.95, 2.05]; e.outer = outer; e.o = o; B.edges.push(e);
    const ra = room(f, a), rb = room(f, b), v = void_(a) ? a : void_(b) ? b : null, q = void_(a) ? rb : ra;
    // Kante zum Luftraum oder Treppenloch
    if (!outer && v && a !== ' ' && b !== ' ' && (v === '^' && (!op.has(ek) || o[0] !== 'x') && (D.shaft || '').indexOf(a === '^' ? b : a) < 0 || q && q.gal)) {
      QF.box('concrete_7', 0x6a645a, e.x - (k === 'v' ? 0.03 : 0), y0 - 0.3, e.z - (k === 'h' ? 0.03 : 0), e.x + (k === 'h' ? BC : 0.03), y0, e.z + (k === 'v' ? BC : 0.03));
      if (!topEdge.has(ek)) k === 'h' ? railing(Q, e.x, e.z, e.x + BC, e.z, y0) : railing(Q, e.x, e.z, e.x, e.z + BC, y0); e.rail = true; continue;
    }
    const sa = styleAt(f, ...ca), sb = styleAt(f, ...cb), ia = b === ' ' && !tief ? BTO : BT, ib = a === ' ' && !tief ? BTO : BT;
    // Wand hinter dem oberen Treppenende: etwas niedriger, sonst hält sie einen auf der letzten Stufe fest
    const ende = (D.stairs || []).some(q => { if (q.f !== f) return false; const n = q.w || 1; return q.d === 'e' || q.d === 'w' ? k === 'v' && c === (q.d === 'e' ? q.c + 3 : q.c) && r >= q.r && r < q.r + n : k === 'h' && r === (q.d === 's' ? q.r + 3 : q.r) && c >= q.c && c < q.c + n; });
    const yo = ende ? y1 - 0.16 : y1; if (ende) k === 'h' ? slab(e.x + 1, y1 - 0.09, e.z, 1.96, 0.16, 0.15, 'wood_wall_1', { tint: 0x5e4636, collide: false, cast: false }) : slab(e.x, y1 - 0.09, e.z + 1, 0.15, 0.16, 1.96, 'wood_wall_1', { tint: 0x5e4636, collide: false, cast: false });
    if (a !== ' ') side(e, -1, sa, ia, y0, yo, o); if (b !== ' ') side(e, 1, sb, ib, y0, yo, o);
    if (skin && outer) { const d = a === ' ' ? -1 : 1; side(e, d, skin, 0.03, y0, y1, o && o[0] === 'x' ? null : o, QX); if (o && o[0] === 'W') hausFenster(QX, e, d, y0); if (o && o[0] === 'd') hausTuer(e, d, y0); }
    if (o && o[0] !== 'x' && o[0] !== 'O') reveal(e, o, sa, outer ? (a === ' ' ? 0 : BTO) : BT, outer ? (b === ' ' ? 0 : BTO) : BT, y0);
    // Kollision
    const t0 = outer ? 0.2 : 0.1, wb = (u0, u1, lo, hi) => { if (u1 - u0 > 0.01) k === 'h' ? wallBox(e.x + u0, e.z - t0, e.x + u1, e.z + t0, lo, hi) : wallBox(e.x - t0, e.z + u0, e.x + t0, e.z + u1, lo, hi); }, yb = f === 0 && base0 <= 0 ? -20 : y0 - 0.05;
    if (!o || o[0] === 'x' || o[0] === 'W') wb(0, BC, yb, y1 - (ende ? 0.4 : 0.02)); else { wb(0, o[1], yb, y1 - 0.02); wb(o[2], BC, yb, y1 - 0.02); if (o[4] < 3) wb(o[1], o[2], y0 + o[4], y1 - 0.02); }
    if (o && o[0] === 'x') { const n = Math.sign(1), F = a !== ' ' && !void_(a) ? -1 : 1; for (const s of outer ? [F] : [-1, 1]) { const off = (outer ? BTO : BT) + 0.02, X = e.x + (k === 'h' ? 0.5 : s * off), Zz = e.z + (k === 'h' ? s * off : 1.5); baseY = y0; place('door_mp_6_loose', k === 'h' ? [e.x + (s > 0 ? 1.5 : 0.5), 0, Zz] : [X, 0, e.z + (s > 0 ? 0.5 : 1.5)], k === 'h' ? (s > 0 ? 0 : 180) : (s > 0 ? 90 : -90), { collide: false }); for (const [yy, rz] of [[0.75, 6], [1.45, -8]]) { const m = k === 'h' ? [e.x + 1, yy, e.z + s * (off + 0.09)] : [e.x + s * (off + 0.09), yy, e.z + 1]; const pl = slab(m[0], m[1], m[2], k === 'h' ? 1.7 : 0.04, 0.16, k === 'h' ? 0.04 : 1.7, 'wood_wall_1', { tint: 0x7a5c40, collide: false, cast: false }); k === 'h' ? pl.rotation.z = rz * DEG : pl.rotation.x = rz * DEG; pl.updateMatrixWorld(true); } baseY = 0; } }
    if (outer) B.ext.push({ e, dir: a === ' ' ? -1 : 1 });
  }
  // Pfosten an Ecken und Wandenden, damit nirgends eine Fuge bleibt
  for (let f = 0; f < nf; f++) { const N = new Map(); for (const e of B.edges) if (e.f === f && !e.rail && !(e.o && e.o[0] === 'O')) for (const [c, r, d] of e.k === 'h' ? [[e.c, e.r, 'e'], [e.c + 1, e.r, 'w']] : [[e.c, e.r, 's'], [e.c, e.r + 1, 'n']]) { const q = c + ',' + r; N.has(q) || N.set(q, { s: new Set(), e, out: 0 }); const m = N.get(q); m.s.add(d); if (e.outer) m.out++; }
    for (const [q, m] of N) { const s = m.s; if (s.size === 2 && (s.has('n') && s.has('s') || s.has('e') && s.has('w'))) continue; if (m.out) continue; const [c, r] = q.split(',').map(Number); pickSink(f, Math.min(c, w - 1), Math.min(r, h - 1)); const y0 = T + Y(f), st = (tief && [[c, r], [c - 1, r], [c, r - 1], [c - 1, r - 1]].filter(([i, j]) => at(f, i, j) !== ' ').map(([i, j]) => styleAt(f, i, j))[0]) || styleAt(f, Math.min(w - 1, c), Math.min(h - 1, r)), X = x + c * BC, Zz = z + r * BC, t = BT + 0.004; if (st.low) { Q.box(st.low, st.lt, X - t, y0, Zz - t, X + t, y0 + 1.1, Zz + t); Q.box(st.wall, st.wt, X - t, y0 + 1.1, Zz - t, X + t, y0 + 3, Zz + t); } else Q.box(st.wall, st.wt, X - t, y0, Zz - t, X + t, y0 + 3, Zz + t); wallBox(X - 0.1, Zz - 0.1, X + 0.1, Zz + 0.1, f ? y0 - 0.05 : -20, y0 + 2.98); } }
  // Böden und Decken
  for (let f = 0; f < nf; f++) for (let r = 0; r < h; r++) { let run = -1; for (let c = 0; c <= w; c++) {
    const ch = at(f, c, r), real = c < w && !void_(ch); if (f && real && run < 0) run = c; if (f && !real && run >= 0) { deck(x + run * BC, z + r * BC, x + c * BC, z + (r + 1) * BC, T + Y(f)); run = -1; } if (c === w || ch === ' ') continue; pickSink(f, c, r);
    const X = x + c * BC, Zz = z + r * BC, X2 = X + BC, Z2 = Zz + BC, y = T + Y(f), st = styleAt(f, c, r);
    if (real && !(stCell.has(f + ',' + c + ',' + r) && !f)) QF.put(st.floor, st.ft, [X, y + (f ? 0 : 0.03), Z2], [X2, y + (f ? 0 : 0.03), Z2], [X2, y + (f ? 0 : 0.03), Zz], [X, y + (f ? 0 : 0.03), Zz], BC, BC, X, -Z2);
    const up = f + 1 < nf ? at(f + 1, c, r) : ' ', top = up === ' ', H0 = y + (tief ? (real && (room(f, ch) || {}).dh) || 2.7 : top ? 3 : 2.7); if (up === '~' || up === '^') continue;
    QF.put(st.ceil, st.ct, [X, H0, Zz], [X2, H0, Zz], [X2, H0, Z2], [X, H0, Z2], BC, BC, X, Zz);
    if (top && !tief) { const g = y + 3.12; QR.put('concrete_7', 0x5f5a50, [X, g, Z2], [X2, g, Z2], [X2, g, Zz], [X, g, Zz], BC, BC, X, -Z2); }
  } }
  // Räume vermessen
  for (let f = 0; f < nf; f++) { const seen = {}; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const ch = at(f, c, r); if (void_(ch)) continue; const s = seen[ch] ||= { f, ch, c0: 99, c1: -1, r0: 99, r1: -1, cnt: 0, ...(room(f, ch) || {}) }; s.c0 = Math.min(s.c0, c); s.c1 = Math.max(s.c1, c); s.r0 = Math.min(s.r0, r); s.r1 = Math.max(s.r1, r); s.cnt++; }
    for (const ch in seen) { const s = seen[ch]; s.rect = s.cnt === (s.c1 - s.c0 + 1) * (s.r1 - s.r0 + 1); s.y = T + Y(f); s.id = id + f + ch; Object.assign(s, { x1: x + s.c0 * BC + 0.2, x2: x + (s.c1 + 1) * BC - 0.2, z1: z + s.r0 * BC + 0.2, z2: z + (s.r1 + 1) * BC - 0.2, H: 2.7, spots: [], need: [] }); s.cx = (s.x1 + s.x2) / 2; s.cz = (s.z1 + s.z2) / 2; B.rooms[f + ch] = s; bauRoom(B, s, stCell); } }
  // Außenhaut aus dem Bausatz, 4-m-Stücke
  if (skin) satteldach(QX, B, D, skin, T + Y(nf));
  const done = new Set(); if (!skin) for (const { e, dir } of B.ext) {
    const c = e.k === 'h' ? e.c & ~1 : e.c, r = e.k === 'v' ? e.r & ~1 : e.r, key = e.f + e.k + c + ',' + r + dir; if (done.has(key)) continue; done.add(key);
    const E2 = B.edges.filter(q => q.f === e.f && q.k === e.k && (e.k === 'h' ? q.r === e.r && (q.c === c || q.c === c + 1) : q.c === e.c && (q.r === r || q.r === r + 1)) && q.outer), dr = E2.some(q => q.o && q.o[0] === 'D'), X = e.k === 'h' ? x + (c + 1) * BC : e.x, Zz = e.k === 'v' ? z + (r + 1) * BC : e.z, rot = e.k === 'h' ? (dir < 0 ? 180 : 0) : (dir < 0 ? -90 : 90), y0 = T + Y(e.f), half = E2.length < 2;
    const o = {}; if (half) o.s = [0.5, 1, 1]; const HX0 = half ? (e.k === 'h' ? e.x + 1 : X) : X, HZ0 = half ? (e.k === 'v' ? e.z + 1 : Zz) : Zz; const u = Math.abs(Math.sin(c * 12.9 + r * 78.2 + e.f * 3.7) * 4375.5) % 1, plain = D.plain && D.plain(e, c, r);
    kit(dr ? 'doorway_' + (ext === 'rg' ? 'hr' : ext) + '_1_wide' : half || plain || u > (D.win ?? 0.6) ? 'wall_' + ext + '_1' : u < (D.win ?? 0.6) * 0.7 ? 'windows_' + ext + '_1' : 'window_' + ext + '_1', HX0, y0, HZ0, rot, dr ? { fix: noLeaf } : o);
    if (dr) { const nx = e.k === 'v' ? dir : 0, nz = e.k === 'h' ? dir : 0; kit('lamp_mx_1_b_on', X + nx * 0.21, y0 + 2.75, Zz + nz * 0.21, rot, { collide: false, s: 1.6 }); lamp([X + nx * 0.5, y0 + 2.55, Zz + nz * 0.5], 0xffc060, 7, 10, { glow: 0.7, flick: 0.05 }); }
    if (at(e.f + 1, ...(dir < 0 ? [e.c, e.r] : e.k === 'h' ? [e.c, e.r - 1] : [e.c - 1, e.r])) === ' ') kit('wall_top_part_' + ext + '_1', HX0, y0 + 3, HZ0, rot, { collide: false, s: [half ? 0.5 : 1, 0.7, 1] });
  }
  const corner = new Set(); for (const { e } of B.ext) for (const [c, r] of e.k === 'h' ? [[e.c, e.r], [e.c + 1, e.r]] : [[e.c, e.r], [e.c, e.r + 1]]) { const k = e.f + ',' + c + ',' + r; if (corner.has(k)) continue; const l = B.ext.filter(q => q.e.f === e.f && (q.e.k === 'h' ? q.e.r === r && (q.e.c === c || q.e.c + 1 === c) : q.e.c === c && (q.e.r === r || q.e.r + 1 === r))); if (new Set(l.map(q => q.e.k)).size < 2) continue; corner.add(k); if (skin) { const X = x + c * BC, Zz = z + r * BC, y = T + Y(e.f); QX.box('wood_wall_1', 0x5a4a38, X - 0.13, y, Zz - 0.13, X + 0.13, y + 3, Zz + 0.13); QF.box('wood_wall_1', 0x6a5844, X - 0.24, y, Zz - 0.24, X + 0.24, y + 2.7, Zz + 0.24); } else kit('pillar_' + ext + '_5', x + c * BC, T + Y(e.f), z + r * BC, 0, { s: [0.62, 1.01, 0.62], collide: false }); wallBox(x + c * BC - 0.31, z + r * BC - 0.31, x + c * BC + 0.31, z + r * BC + 0.31, e.f ? T + Y(e.f) - 0.05 : -20, T + Y(e.f) + 2.98); }
  B.inner = tief ? [...sinks.values()].flatMap(s => s.flatMap(q => q.done(true, false))) : [...Q.done(true, false), ...QF.done(true, false)]; if (tief) { const mc = new Map(); for (const m of B.inner) { let c = mc.get(m.material); if (!c) { mc.set(m.material, c = m.material.clone()); c.color.multiplyScalar(1.45); } m.material = c; } return B; } QR.done(false); if (skin) QX.done(false); return B;
}
// Fensterkreuz, manchmal mit Brettern vernagelt
function hausFenster(S, e, d, y0) {
  const ax = e.k === 'h', b = (u0, u1, v0, v1, w = 0.03, t = 0x4a3c2c, off = 0) => { const c = d * (0.02 + off); ax ? S.box('wood_wall_1', t, e.x + u0, y0 + v0, e.z + c - w, e.x + u1, y0 + v1, e.z + c + w) : S.box('wood_wall_1', t, e.x + c - w, y0 + v0, e.z + u0, e.x + c + w, y0 + v1, e.z + u1); };
  b(0.97, 1.03, 0.95, 2.05); b(0.4, 1.6, 1.47, 1.53); for (const [u0, u1, v0, v1] of [[0.3, 0.42, 0.87, 2.13], [1.58, 1.7, 0.87, 2.13], [0.3, 1.7, 2.03, 2.14], [0.3, 1.7, 0.84, 0.96]]) b(u0, u1, v0, v1, 0.04, 0x8a7a64);
  if (R() < 0.3) for (const v of [1.08, 1.42, 1.76]) if (R() < 0.8) b(R(0.2, 0.35), R(1.65, 1.8), v, v + 0.17, 0.02, 0x8a7050, 0.07);
}
// Haustür: das Blatt kommt aus dem Türsystem, hier wird nur weitergewürfelt
function hausTuer() { RP([0, 1]); }
// Satteldach mit Überstand, Giebeln und Schornstein
function satteldach(S, B, D, st, y) {
  const X0 = B.x, X1 = B.x + B.w * BC, Z0 = B.z, Z1 = B.z + B.h * BC, along = D.first ? D.first === 'x' : X1 - X0 >= Z1 - Z0, o = 0.55, W2 = (along ? Z1 - Z0 : X1 - X0) / 2, k = D.pitch || 0.55, hr = W2 * k, c = along ? (Z0 + Z1) / 2 : (X0 + X1) / 2, a0 = (along ? X0 : Z0), a1 = (along ? X1 : Z1), tex = D.dach || 'roofing_2', tt = D.dachT || 0xffffff;
  const P = (a, s, h) => along ? [a, y + h, c + s] : [c + s, y + h, a], L = Math.hypot(W2 + o, (W2 + o) * k);
  for (const s of [-1, 1]) { const e0 = P(a0 - o, s * (W2 + o), -o * k), e1 = P(a1 + o, s * (W2 + o), -o * k), r0 = P(a0 - o, 0, hr), r1 = P(a1 + o, 0, hr), up = q => [q[0], q[1] + 0.1, q[2]], f = (s > 0) === along;
    f ? S.put(tex, tt, up(e0), up(e1), up(r1), up(r0), a1 - a0 + 2 * o, L) : S.put(tex, tt, up(e1), up(e0), up(r0), up(r1), a1 - a0 + 2 * o, L); f ? S.put('wood_6', 0xa09080, e1, e0, r0, r1, a1 - a0, L) : S.put('wood_6', 0xa09080, e0, e1, r1, r0, a1 - a0, L); f ? S.put('wood_wall_1', 0x5a4a38, e0, e1, up(e1), up(e0), a1 - a0, 0.1) : S.put('wood_wall_1', 0x5a4a38, e1, e0, up(e0), up(e1), a1 - a0, 0.1);
    for (const [a, g] of [[a0 - o, -1], [a1 + o, 1]]) { const q0 = P(a, s * (W2 + o), -o * k), q1 = P(a, 0, hr); (f === (g < 0)) ? S.put('wood_wall_1', 0x5a4a38, q1, q0, up(q0), up(q1), L, 0.1) : S.put('wood_wall_1', 0x5a4a38, q0, q1, up(q1), up(q0), L, 0.1); } }
  for (const [a, g] of [[a0 - 0.03, -1], [a1 + 0.03, 1]]) { const l = P(a, -W2, 0), r = P(a, W2, 0), t = P(a, 0, hr); (g > 0) === along ? S.put(st.wall, st.wt, r, l, t, t, 2 * W2, hr) : S.put(st.wall, st.wt, l, r, t, t, 2 * W2, hr); }
  if (D.kamin) { const [kx, kz] = D.kamin; S.box('stone_3', 0xffffff, kx - 0.4, y - 0.2, kz - 0.4, kx + 0.4, y + hr + 0.9, kz + 0.4); }
}
// In welchem Gebäude liegt dieser Punkt?
const bauIn = (x, z, m = 0) => bauten.find(b => x > b.x - m && x < b.x + b.w * BC + m && z > b.z - m && z < b.z + b.h * BC + m);
// Raum für die Einrichtung vorbereiten: Wände, Türen, freie Fläche
function bauRoom(B, h, stCell) {
  h.walls = [0, 1, 2, 3].map(d => { const alongX = d === 1 || d === 3; return { d, alongX, a: alongX ? h.x1 : h.z1, b: alongX ? h.x2 : h.z2, inw: [-1, 1, 1, -1][d], rot: [-90, 0, 90, 180][d], face: [h.x2, h.z1, h.x1, h.z2][d], busy: [] }; }); h.doors = [];
  for (const e of B.edges) { if (e.f !== h.f || e.a !== h.ch && e.b !== h.ch) continue; const inB = e.b === h.ch, d = e.k === 'h' ? (inB ? 1 : 3) : (inB ? 2 : 0), w = h.walls[d], p0 = e.k === 'h' ? e.x : e.z; if (Math.abs((e.k === 'h' ? e.z : e.x) - w.face) > 0.5) continue; if (!e.rail && !e.o) continue;
    if (e.o && e.o[0] === 'x') { w.busy.push([p0, p0 + BC]); continue; } w.busy.push([p0 - 0.2, p0 + BC + 0.2]); if (e.rail || e.o[0] === 'W') continue; const m = p0 + (e.o[1] + e.o[2]) / 2; h.doors.push([d, m]); h.need.push(w.alongX ? [m, w.face + w.inw * 0.8] : [w.face + w.inw * 0.8, m]); }
  if (!h.need.length) h.need.push([h.cx, h.cz]);
  roomPlan(h, R); for (const k of stCell) { const [f, c, r] = k.split(',').map(Number); if (f === h.f && B.at(f, c, r) === h.ch) { const X = B.x + c * BC, Z0 = B.z + r * BC; h.block(X, Z0, X + BC, Z0 + BC) || h.block(X + 0.5, Z0 + 0.5, X + 1.5, Z0 + 1.5); for (const w of h.walls) { const p = w.alongX ? X : Z0, q = w.alongX ? Z0 : X; if (Math.abs(q + 1 - w.face) < 1.4) w.busy.push([p - 0.3, p + BC + 0.3]); } } }
  if (h.keep) for (const [a, b, c, d] of h.keep) (h.line ||= []).push([B.x + a * BC, B.z + b * BC, B.x + c * BC, B.z + d * BC]);
}
// ---------- Einrichtung nach Zweck
// Tafel: eigener Grundriss statt des Mustertextes im Modell
function wipeBoards() {
  const g = gltfs.of_whiteboard; if (!g || g.wiped) return; g.wiped = true;
  g.scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { const im = m.map && m.map.image; if (!im || !im.width) continue; const c = document.createElement('canvas'); c.width = 512; c.height = 344; const x = c.getContext('2d'); x.strokeStyle = x.fillStyle = '#7a1210'; x.lineWidth = 7; x.lineCap = 'round'; x.font = 'bold 62px "Comic Sans MS", cursive'; x.save(); x.rotate(-0.05); x.fillText('NIEMAND', 70, 92); x.fillText('KOMMT MEHR', 34, 164); x.restore(); for (let i = 0; i < 9; i++) { const u = 60 + i * 40 + (i > 4 ? 22 : 0); x.beginPath(); if (i % 5 === 4) { x.moveTo(u - 170, 300); x.lineTo(u - 8, 226); } else { x.moveTo(u, 222); x.lineTo(u + 5, 306); } x.stroke(); } const t = m.map.clone(); t.source = new THREE.Source(c); t.needsUpdate = true; m.map = t; m.needsUpdate = true; } });
}
const FU = {
  desk(h, o = {}) { const s = h.take(2.3, 1.75); if (!s) return; place(RP(['of_desk1_weathered', 'of_desk1_alt_weathered', 'of_desk2_weathered']), s.at(0, 0.62), s.rot); deco('of_computer_monitor', s.at(-0.35, 0.42, 0.89), s.rot + R(-14, 14)); deco('of_computer_keyboard', s.at(-0.35, 0.86, 0.89), s.rot); deco(RP(['of_paper_stack', 'of_desk_phone_with_cable', 'of_mug', 'of_square_desklamp']), s.at(0.5, 0.5, 0.9), s.rot + R(-30, 30)); const c = s.at(R(-0.3, 0.3), 1.45, 0.16); place(RP(['of_office_chair_black', 'of_office_chair_grey']), c, s.rot + 180 + R(-50, 50)); h.spots.push({ p: s.at(0.75, 0.75, 0.9), top: true, tags: ['note', 'gun', 'loot'] }); return s; },
  files(h) { const n = RP([2, 3, 4]), s = h.take(n * 0.5, 0.6); if (s) for (let k = 0; k < n; k++) place(RP(['of_file_cabinet_small', 'of_file_cabinet_small', 'of_file_cabinet_small_open']), s.at((k - (n - 1) / 2) * 0.49, 0.3), s.rot); },
  bigfile(h) { const s = h.take(1.5, 0.75); if (s) { place(RP(['of_file_cabinet_largest', 'of_file_cabinet_large_open']), s.at(0, 0.45), s.rot); h.spots.push({ p: s.at(0, 1.25, 0.02), tags: ['loot'] }); } },
  books(h) { const s = h.take(2.05, 0.5); if (s) place('of_book_case', s.at(0, 0.26), s.rot); },
  board(h) { const s = h.take(2.2, 0.9); if (s) { place('of_whiteboard', s.at(0, 0.48), s.rot); wipeBoards(); } },
  couch(h) { const s = h.take(2.3, 1.45); if (s) { place('of_couch_blue', s.at(0, 0.72), s.rot); h.spots.push({ p: s.at(0.4, 0.85, 0.5), top: true, tags: ['loot'] }); } },
  cooler(h) { const s = h.take(0.85, 0.85); if (s) place('of_water_cooler_bottle_attached', s.at(0, 0.42), s.rot); },
  coffee(h) { const s = h.take(1.35, 1.3); if (s) place('of_coffee_machine', s.at(0, 0.66), s.rot); },
  vend(h) { const n = RP([1, 2]), s = h.take(n * 1.05, 0.85); if (s) for (let k = 0; k < n; k++) place('vending_machine_1', s.at((k - (n - 1) / 2) * 1.02, 0.36), s.rot); },
  shelf(h) { const s = h.take(1.75, 0.6); if (!s) return; place(RP(['shelf_mx_1', 'shelf_mx_3', 'shelf_mx_8']), s.at(0, 0.3), s.rot); for (let a = -0.6; a < 0.7; a += 0.24) { const q = s.at(a, 0.3); shelfFill.push({ x: q[0], z: q[2], y: baseY, r: R(0, 360), names: ['supply_box_1', 'canned_food_3', 'paint_can_mx_1', 'cardboard_box_1'], p: 0.4 }); } },
  rack(h) { const s = h.take(3.5, 1.05); if (!s) return; place(RP(['metal_shelf_1', 'metal_shelf_2']), s.at(0, 0.58), s.rot); for (const a of [-1.15, -0.35, 0.45, 1.2]) { const q = s.at(a, 0.58); shelfFill.push({ x: q[0], z: q[2], y: baseY, r: s.rot, names: ['supply_box_1', 'cardboard_box_1', 'supply_box_1'], p: 0.7 }); } h.spots.push({ p: s.at(0, 1.5, 0.02), tags: ['loot'] }); },
  locker(h) { const n = RP([3, 4, 5]), s = h.take(0.65 * n, 0.5); if (s) { for (let k = 0; k < n; k++) place('shelf_mx_7', s.at((k - (n - 1) / 2) * 0.65, 0.25), s.rot); h.spots.push({ p: s.at(0.3, 0.95, 0.02), tags: ['loot'] }); } },
  bench(h) { const s = h.take(2, 0.6); if (s) { place('bench_mx_1', s.at(0, 0.32), s.rot); h.spots.push({ p: s.at(0.4, 0.32, 0.64), top: true, tags: ['loot'] }); } },
  table(h) { const s = h.take(1.85, 1.6); if (!s) return; place(RP(['table_large_3', 'table_large_2']), s.at(0, 0.55), s.rot); place('chair_mp_3', s.at(R(-0.3, 0.3), 1.25), s.rot + 180 + R(-30, 30)); deco(RP(['toolbox_mx_1', 'canned_food_mp_2', 'military_radio_1', 'glass_bottle_1']), s.at(-0.45, 0.5, 0.97), s.rot + R(-20, 20)); h.spots.push({ p: s.at(0.45, 0.6, 0.98), top: true, tags: ['note', 'gun', 'loot'] }); return s; },
  crates(h) { const s = h.take(2.5, 1.2); if (!s) return; place('metal_crate_3', s.at(-0.6, 0.62), s.rot); place(RP(['wooden_crate_8', 'metal_crate_3']), s.at(0.62, 0.62), s.rot + R(-5, 5)); h.spots.push({ p: s.at(-0.6, 0.62, 1.13), top: true, tags: ['loot'] }); },
  boxes(h) { bFns.boxes(h); },
  barrels(h) { const s = h.take(2.4, 0.9); if (s) { for (const a of [-0.76, 0, 0.76]) place(RP(['metal_barrel_hr_1', 'metal_barrel_hr_2', 'metal_barrel_hr_3']), s.at(a, 0.42), R(0, 360)); h.spots.push({ p: s.at(0, 1.2, 0.02), tags: ['loot'] }); } },
  panel(h) { const s = h.take(1.6, 0.95); if (s) place(RP(['electrical_equipment_1', 'electrical_equipment_2']), s.at(0, 0.02), s.rot, { s: [1, 0.92, 1] }); },
  gen(h) { bFns.gen(h); },
  lathe(h) { const s = h.take(3.2, 1.1); if (s) place('machinery_mx_1', s.at(0, 0.55), s.rot); },
  toilet(h) { const s = h.take(3.1, 1.0); if (s) place('di_washbasin', s.at(0, 0.5), s.rot); for (let k = 0; k < 3; k++) { const t = h.take(1.1, 0.95); if (t) place('di_toilet', t.at(0, 0.45), t.rot); } },
  posters(h) { const s = h.take(1.1, 0.05); if (s) deco(RP(['poster_cx_4', 'poster_cx_5', 'poster_cx_9', 'poster_cx_11', 'poster_cx_12', 'poster_cx_13']), s.at(0, 0.03, 1.7), s.rot, { s: 1.3 }); },
  clock(h) { const s = h.take(0.7, 0.05); if (s) deco('of_wall_clock', s.at(0, 0.04, 2.1), s.rot); },
  plant(h) { const s = h.take(0.6, 0.6); if (s) place('di_plant', s.at(0, 0.3), 0); },
  // Mitte des Raums
  cubes(h) { for (let x = h.x1 + 3; x <= h.x2 - 2.4; x += 4.6) for (let z = h.z1 + 2.4; z <= h.z2 - 1.8; z += 3.4) { if (R() < 0.12 || !h.block(x - 2.0, z - 0.75, x + 2.0, z + 0.95)) continue; place('of_divider_wood_low', [x, 0, z - 0.6], 0, { s: [1.25, 1, 1] }); for (const u of [-1.0, 1.0]) { place(RP(['of_desk1_weathered', 'of_desk1_alt_weathered']), [x + u, 0, z], 0, { s: [0.88, 1, 1] }); deco('of_computer_monitor', [x + u - 0.2, 0.89, z - 0.18], R(-12, 12)); if (R() < 0.7) deco('of_paper_stack', [x + u + 0.5, 0.9, z + 0.1], R(0, 90)); if (R() < 0.8) place('of_office_chair_grey', [x + u + R(-0.2, 0.2), 0.16, z + 0.85], 180 + R(-70, 70), { collide: false }); } h.spots.push({ p: [x + 1.2, 0.9, z + 0.25], top: true, tags: ['loot', 'note'] }); } },
  confer(h) { if (!h.block(h.cx - 2.3, h.cz - 1.4, h.cx + 2.3, h.cz + 1.4)) return; for (const u of [-1.1, 1.1]) place('of_desk2_weathered', [h.cx + u, 0, h.cz], 0); for (const u of [-1.6, -0.5, 0.6, 1.7]) for (const s of [-1, 1]) if (R() < 0.8) place('of_conference_chair_grey', [h.cx + u, 0, h.cz + s * 1.05], (s > 0 ? 180 : 0) + R(-25, 25)); h.spots.push({ p: [h.cx + 0.4, 0.9, h.cz], top: true, tags: ['loot', 'note'] }); },
  tables(h) { for (let x = h.x1 + 2.2; x <= h.x2 - 1.8; x += 3.1) for (let z = h.z1 + 2.1; z <= h.z2 - 1.7; z += 3.2) { if (!h.block(x - 0.75, z - 1, x + 0.75, z + 1)) continue; if (R() < 0.15) { place('di_table', [x, 0.62, z], R(0, 360), { rx: 90 }); continue; } place('di_table', [x, 0, z], 0); for (const s of [-1, 1]) for (const v of [-0.45, 0.45]) if (R() < 0.75) place('chair_mp_3', [x + s * R(0.75, 0.95), 0, z + v], (s > 0 ? -90 : 90) + R(-20, 20), { collide: false }); if (R() < 0.6) h.spots.push({ p: [x, 0.98, z + 0.3], top: true, tags: ['loot'] }); } },
  kitchen(h) { for (const [n, w, d] of [['di_stoves', 3.1, 1.25], ['di_sink', 2.2, 1.0], ['di_fridge', 1.6, 1.0], ['di_prep', 2, 1.05], ['di_oven', 1.1, 0.9]]) { const s = h.take(w, d); if (s) place(n, s.at(0, d / 2), s.rot); } },
  lights(h, col = 0xffd8a0, k = 7) { const W0 = h.x2 - h.x1, D0 = h.z2 - h.z1, nx = Math.max(1, Math.round(W0 / 9)), nz = Math.max(1, Math.round(D0 / 9)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = h.x1 + W0 * (i + 0.5) / nx, z = h.z1 + D0 * (j + 0.5) / nz, on = i + j === 0 || R() < 0.6; deco(on ? 'ceiling_lamp_4_on' : 'ceiling_lamp_4_off', [x, 2.69, z], W0 > D0 ? 0 : 90, { s: 1.5 }); if (on) lamp([x, 2.45, z], col, k, 10, { glow: 0.5, flick: R() < 0.35 ? 0.5 : 0.03 }); } },
};
// [Einrichtung, Anzahl …] je Raumart
const BKIND = {
  office: ['desk', 'desk', 'desk', 'files', 'books', 'plant', 'posters', 'clock'], single: ['desk', 'files', 'bigfile', 'posters'], chef: ['desk', 'books', 'couch', 'plant', 'clock', 'bigfile'], open: ['cubes', 'files', 'files', 'board', 'cooler', 'posters', 'clock', 'desk', 'files', 'plant', 'shelf', 'bigfile', 'posters'],
  confer: ['confer', 'board', 'cooler', 'posters'], archive: ['rack', 'rack', 'files', 'files', 'bigfile', 'boxes', 'shelf'], break_: ['coffee', 'vend', 'couch', 'table', 'cooler', 'posters'], canteen: ['tables', 'vend', 'shelf', 'plant', 'coffee', 'cooler', 'posters', 'clock'], kitchen: ['kitchen', 'shelf'],
  wc: ['toilet'], locker: ['locker', 'locker', 'bench', 'posters'], store: ['rack', 'rack', 'boxes', 'crates', 'shelf', 'barrels'], workshop: ['lathe', 'table', 'table', 'rack', 'panel', 'barrels', 'posters'], control: ['panel', 'panel', 'desk', 'desk', 'files', 'clock'], power: ['gen', 'panel', 'panel', 'barrels', 'crates'], lobby: ['desk', 'desk', 'couch', 'couch', 'posters', 'plant', 'plant', 'vend', 'board', 'cooler', 'clock'], guard: ['table', 'locker', 'files', 'clock'],
};
// Große Räume bekommen passend mehr
const BMORE = {
  office: ['desk', 'files', 'shelf', 'posters', 'bigfile', 'books'], single: ['shelf', 'plant', 'books'], chef: ['bigfile', 'confer', 'posters', 'books', 'couch', 'files', 'plant'], open: ['desk', 'files', 'posters', 'books', 'vend', 'bigfile'], confer: ['files', 'plant', 'posters', 'books'], archive: ['rack', 'files', 'shelf', 'rack', 'bigfile', 'boxes'],
  break_: ['vend', 'table', 'couch', 'posters', 'shelf', 'plant'], canteen: ['vend', 'posters', 'plant', 'shelf'], kitchen: ['shelf', 'kitchen', 'boxes', 'rack'], wc: ['toilet', 'locker', 'toilet'], locker: ['locker', 'bench', 'locker', 'posters'], store: ['rack', 'crates', 'barrels', 'rack', 'boxes', 'shelf'], workshop: ['table', 'shelf', 'crates', 'barrels', 'lathe', 'locker', 'rack', 'posters'],
  control: ['panel', 'screens', 'desk', 'files', 'panel', 'posters', 'shelf'], power: ['panel', 'pumps', 'barrels', 'panel', 'shelf', 'crates'], lobby: ['couch', 'posters', 'files', 'plant', 'bench'], guard: ['screens', 'desk', 'shelf', 'posters', 'bigfile'],
};
Object.assign(FU, {
  screens(h) { const s = h.take(2.3, 1.7); if (!s) return; place('table_large_2', s.at(0, 0.5), s.rot); for (const a of [-0.55, 0.05]) deco('monitoring_screen_mp_1', s.at(a, 0.4, 0.97), s.rot + R(-10, 10)); deco('military_radio_1', s.at(0.65, 0.5, 0.97), s.rot); place('of_office_chair_black', s.at(R(-0.4, 0.4), 1.35, 0.02), s.rot + 180 + R(-40, 40)); },
  pumps(h) { const s = h.take(3.2, 1.2); if (s) for (const a of [-0.9, 0.9]) place(RP(['machinery_1', 'machinery_2', 'machinery_3']), s.at(a, 0.6), s.rot); },
});
// Wohnhäuser und Hütten
Object.assign(FU, {
  bett(h) { const big = R() < 0.5, s = h.take(2.8, big ? 2.35 : 1.55); if (!s) return; place(big ? RP(['bed_4', 'bed_4_2']) : 'bed_5', s.at(0, big ? 1.18 : 0.78), s.rot); h.spots.push({ p: s.at(0.5, big ? 1.2 : 0.8, 0.72), top: true, tags: ['loot'] }); },
  nacht(h) { const s = h.take(0.62, 0.6); if (s) { place('bedside_table_1', s.at(0, 0.28), s.rot); deco('lamp_5_on', s.at(0, 0.12, 0.8), s.rot, { s: 0.8 }); } },
  schrank(h) { const s = h.take(1.45, 0.75); if (s) { place('wardrobe_mp_1', s.at(0, 0.34), s.rot); h.spots.push({ p: s.at(0, 1.2, 0.02), tags: ['loot'] }); } },
  sofa(h) { const s = h.take(2.75, 1.15); if (s) { place(RP(['sofa_1', 'sofa_4', 'sofa_3']), s.at(0, 0.06), s.rot + R(-3, 3)); h.spots.push({ p: s.at(0.4, 0.62, 0.56), top: true, tags: ['loot'] }); } },
  sessel(h) { const s = h.take(1.6, 1.2); if (s) place(RP(['armchair_1', 'armchair_2']), s.at(0, 0.1), s.rot + R(-12, 12)); },
  tv(h) { const s = h.take(1.8, 0.65); if (s) { place('tv_table_1', s.at(0, 0.34), s.rot); deco('tv_mp_1', s.at(0, 0.3, 0.75), s.rot); } },
  buch(h) { const s = h.take(2.1, 0.55); if (s) place('of_book_case', s.at(0, 0.27), s.rot); },
  vitrine(h) { const s = h.take(0.85, 0.6); if (s) place('display_cabinet_mp_1', s.at(0, 0.29), s.rot); },
  bild(h) { const s = h.take(0.75, 0.05); if (s) deco(RP(['painting_1', 'photo_frame_mp_1', 'painting_1']), s.at(0, 0.02, 1.65), s.rot, { s: 1.25 }); },
  teppich(h) { deco('carpet_mp_1', [h.cx, 0.045, h.cz], h.x2 - h.x1 > h.z2 - h.z1 ? 0 : 90); },
  kamin(h) { const s = h.take(2.1, 1.1); if (!s) return; const b = (u0, u1, y0, y1, d) => { const p = s.at((u0 + u1) / 2, d / 2, (y0 + y1) / 2), t = s.rot % 180 !== 0; slab(p[0], p[1], p[2], t ? d : u1 - u0, y1 - y0, t ? u1 - u0 : d, 'stone_3', { tint: 0xffffff }); }; b(-0.9, -0.45, 0, 1.2, 0.7); b(0.45, 0.9, 0, 1.2, 0.7); b(-0.9, 0.9, 1.2, 1.5, 0.75); b(-0.6, 0.6, 1.5, 2.7, 0.5); b(-0.45, 0.45, 0, 1.2, 0.12); const p = s.at(0, 0.45, 0.35); deco('wooden_plank_4', [p[0], p[1] - 0.28, p[2]], s.rot + 20); deco('wooden_plank_2', [p[0], p[1] - 0.22, p[2]], s.rot - 30); lamp(p, 0xff6a20, 6, 9, { flick: 0.6, glow: 0.7 }); },
  herd(h) { for (const [n, w, d] of [['di_stove', 2.3, 1.05], ['di_sink', 2.3, 1.0], ['di_fridge', 1.65, 1.0]]) { const s = h.take(w, d); if (s) { place(n, s.at(0, d / 2), s.rot); if (n === 'di_sink') h.spots.push({ p: s.at(0.6, 1.2, 0.02), tags: ['loot'] }); } } },
  esstisch(h) { if (!h.block(h.cx - 1.1, h.cz - 1.2, h.cx + 1.1, h.cz + 1.2)) return FU.table(h); place('dinner_table_1', [h.cx, 0, h.cz], 0); for (const s of [-1, 1]) for (const u of [-0.42, 0.42]) if (R() < 0.8) place('chair_wooden_1', [h.cx + u, 0, h.cz + s * R(0.8, 1)], (s > 0 ? 180 : 0) + R(-25, 25)); deco('plate_mp_1', [h.cx - 0.4, 0.87, h.cz + 0.2], 0); deco('plate_mp_1', [h.cx + 0.1, 0.87, h.cz - 0.25], 0); h.spots.push({ p: [h.cx + 0.45, 0.88, h.cz], top: true, tags: ['loot', 'note'] }); },
  klo(h) { const s = h.take(0.85, 1.0); if (s) place('toilet_mp_1', s.at(0, 0.62, 0.23), s.rot); const t = h.take(2.3, 1.0); if (t) place('di_sink', t.at(0, 0.48), t.rot); },
  funk(h) { const s = h.take(1.9, 1.6); if (!s) return; place('table_large_2', s.at(0, 0.5), s.rot); deco('military_radio_1', s.at(-0.35, 0.45, 0.97), s.rot); deco('monitoring_screen_mp_1', s.at(0.4, 0.4, 0.97), s.rot - 12); place('chair_wooden_1', s.at(0, 1.25), s.rot + 160); h.spots.push({ p: s.at(0.1, 0.65, 0.98), top: true, tags: ['loot', 'note'] }); },
  regal(h) { const s = h.take(1.3, 0.45); if (!s) return; place('shelf_mp_5', s.at(0, 0.19), s.rot); for (const a of [-0.4, 0, 0.4]) { const q = s.at(a, 0.19); shelfFill.push({ x: q[0], z: q[2], y: baseY, r: R(0, 360), names: ['canned_food_3', 'canned_food_mp_2', 'pickles_jar_mp_1_small', 'book_mp_4'], p: 0.55 }); } },
  matratze(h) { const s = h.take(2.2, 1.2); if (s) { deco('old_mattress_mp_1', s.at(0, 0.6, 0.02), s.rot); h.spots.push({ p: s.at(0.6, 0.6, 0.18), tags: ['loot'] }); } },
  topf(h) { const s = h.take(0.6, 0.6); if (s) place('di_plant', s.at(0, 0.3), 0); },
  heimlicht(h, col, k) { deco('ceiling_lamp_mp_1_on', [h.cx, 2.68, h.cz], 0); lamp([h.cx, 2.35, h.cz], col || 0xffc888, k || 6, 9, { glow: 0.5, flick: R() < 0.4 ? 0.5 : 0.04 }); },
});
Object.assign(BKIND, { wohnen: ['kamin', 'sofa', 'tv', 'sessel', 'buch', 'bild', 'bild', 'teppich', 'vitrine', 'topf'], schlafen: ['bett', 'nacht', 'schrank', 'bild', 'teppich', 'buch'], wohnkueche: ['herd', 'esstisch', 'regal', 'bild'], badezimmer: ['klo'], arbeit: ['desk', 'buch', 'bild', 'files', 'teppich'], jagd: ['kamin', 'sofa', 'table', 'sessel', 'vitrine', 'regal', 'bild', 'bild', 'teppich'], huette: ['kamin', 'bett', 'esstisch', 'regal', 'bild', 'schrank'], schlafsaal: ['bett', 'bett', 'locker', 'nacht', 'bild'], funkraum: ['funk', 'panel', 'files', 'shelf', 'clock'], ranger: ['desk', 'desk', 'posters', 'files', 'couch', 'posters', 'cooler', 'clock', 'topf'], abstell: ['regal', 'boxes', 'crates', 'shelf'], schuppen: ['table', 'rack', 'barrels', 'shelf'], flur2: ['schrank', 'bild', 'bild', 'topf'] });
function bauFurnish(B) {
  for (const k in B.rooms) { const h = B.rooms[k]; const n0 = shelfFill.length; baseY = h.y; if (h.k && h.rect) for (const f of [...(BKIND[h.k] || []), ...(h.add || [])]) FU[f](h);
    { const m = BMORE[h.k]; if (m && h.rect) { const n1 = Math.min(12, Math.round((h.x2 - h.x1 + h.z2 - h.z1) / 2.6) - 3); for (let i = 0; i < n1; i++) FU[m[i % m.length]](h); } }
    if (h.k && h.lit !== false) (B.D.holz ? FU.heimlicht : FU.lights)(h, h.col, h.lk); if (h.n) { const s = h.take(2.6, 0.05); if (s) sprayDecal(h.n, s.at(0, 0.02, 2.05), s.rot, { w: 1.9, color: '#b9ab8a', font: 'bold 80px Impact, sans-serif' }); }
    if (h.do) h.do(h); for (let i = n0; i < shelfFill.length; i++) shelfFill[i].y = h.y; for (const s of h.spots) { s.p = [s.p[0], s.p[1] + h.y, s.p[2]]; s.hall = h.id; } baseY = 0; }
}
