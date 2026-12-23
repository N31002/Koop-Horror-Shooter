// ================================================================ WAFFENTABELLE
// Alle Waffen aus den Paketen. Modelle „wp_…“: Lauf nach +X, Griff im Ursprung, Maße in Metern.
// Schusswaffen: slot side/main, res = Munitionsart, cool = Abstand der Schüsse, auto = Dauerfeuer, dmg/z = Schaden (Monster/Infizierte),
// pel = Schrotkugeln, spr = Streuung, kick = Rückstoß, rt = Nachladezeit, tip = Mündung im Modell, fl = Größe des Mündungsfeuers, q = Schalldämpfer
const GUNT = {
  pistol: { m: 'glock', name: 'GLOCK', nom: 'Glock', slot: 'side', res: 'reserve', mag: 15, give: 30, dmg: 1.6, z: 1, cool: 0.16, spr: 0.011, kick: 0.6, rt: 1.35, rte: 2.2, tip: [0.146, 0.061], fl: 0.8, kg: 1, txt: 'Eine Glock. <b>Kopfschuss tötet sofort.</b> <b>[R]</b> nachladen.' },
  beretta: { m: 'beretta', name: 'BERETTA', nom: 'Beretta', slot: 'side', res: 'reserve', mag: 18, give: 30, dmg: 1.7, z: 1, cool: 0.15, spr: 0.01, kick: 0.55, rt: 1.35, tip: [0.179, 0.062], fl: 0.8, kg: 1.1, txt: 'Eine Beretta. 18 Schuss im Magazin.' },
  mk1: { m: 'mk1', name: 'DIENSTPISTOLE', nom: 'Dienstpistole', slot: 'side', res: 'reserve', mag: 12, give: 24, dmg: 2, z: 1, cool: 0.18, spr: 0.008, kick: 0.7, rt: 1.3, tip: [0.171, 0.077], fl: 0.85, kg: 1.1, s: 0.74, off: [-0.03, -0.03], txt: 'Eine alte Dienstpistole. Wenig Schuss, aber genau.' },
  usp: { m: 'usp', name: 'USP · SCHALLDÄMPFER', nom: 'USP mit Schalldämpfer', slot: 'side', res: 'reserve', mag: 12, give: 24, dmg: 2, z: 1, cool: 0.18, spr: 0.007, kick: 0.45, rt: 1.35, tip: [0.342, 0.064], fl: 0.3, q: 1, kg: 1.2, txt: 'Eine USP mit Schalldämpfer. <b>Fast lautlos.</b>' },
  tec9: { m: 'tec9', name: 'TEC-9', nom: 'Tec-9', slot: 'side', res: 'reserve', mag: 32, give: 32, dmg: 1.2, z: 0.8, cool: 0.085, auto: 1, spr: 0.026, kick: 0.42, rt: 1.6, tip: [0.259, 0.077], fl: 0.85, kg: 1.4, txt: 'Eine Tec-9. Feuert, solange du drückst.' },
  p50: { m: 'p50', name: 'P50', nom: 'P50', slot: 'side', res: 'reserve', mag: 7, give: 21, dmg: 4, z: 1.8, cool: 0.26, spr: 0.008, kick: 1.25, rt: 1.6, rte: 2, pierce: 1, tip: [0.222, 0.068], fl: 1.15, kg: 1.9, txt: 'Eine schwere P50. Nur sieben Schuss, aber jeder haut rein.' },
  r8: { m: 'r8', name: 'REVOLVER R8', nom: 'Revolver', slot: 'side', res: 'reserve', mag: 8, give: 16, dmg: 5, z: 2, cool: 0.42, spr: 0.006, kick: 1.5, rt: 2.1, pierce: 1, tip: [0.205, 0.054], fl: 1.25, kg: 1.5, txt: 'Ein schwerer Revolver. Langsam, aber jeder Treffer sitzt.' },
  rifle: { m: 'ak', name: 'AK-47', nom: 'AK-47', slot: 'main', res: 'rres', mag: 30, give: 60, dmg: 1.9, z: 1.1, cool: 0.105, auto: 1, spr: 0.016, kick: 0.7, rt: 2.1, rte: 3.1, tip: [0.648, 0.115], fl: 1.15, kg: 3.6, txt: 'Eine alte AK-47. Laut, aber stark.' },
  victor: { m: 'victor', name: 'VICTOR SMG', nom: 'Victor SMG', slot: 'main', res: 'reserve', mag: 30, give: 60, dmg: 1.3, z: 0.95, cool: 0.062, auto: 1, spr: 0.017, kick: 0.32, rt: 2.1, rte: 2.6, q: 1, tip: [0.594, 0.075], fl: 0.4, kg: 2.8, txt: 'Eine Victor SMG mit Schalldämpfer. <b>Leise und rasend schnell.</b> Nimmt Pistolenmunition.' },
  m4: { m: 'm4', name: 'M4A1 · SCHALLDÄMPFER', nom: 'M4 mit Schalldämpfer', slot: 'main', res: 'rres', mag: 25, give: 50, dmg: 1.7, z: 1, cool: 0.095, auto: 1, spr: 0.009, kick: 0.42, rt: 2.2, tip: [0.664, 0.107], fl: 0.35, q: 1, kg: 3.2, txt: 'Eine M4 mit Schalldämpfer. <b>Leise und genau.</b>' },
  famas: { m: 'famas', name: 'FAMAS', nom: 'FAMAS', slot: 'main', res: 'rres', mag: 25, give: 50, dmg: 1.6, z: 1, cool: 0.075, auto: 1, spr: 0.018, kick: 0.5, rt: 2.3, tip: [0.448, 0.096], fl: 1, kg: 3.4, txt: 'Eine FAMAS. Sehr schnell, das Magazin ist rasch leer.' },
  galil: { m: 'galil', name: 'GALIL', nom: 'Galil', slot: 'main', res: 'rres', mag: 35, give: 70, dmg: 1.6, z: 1, cool: 0.095, auto: 1, spr: 0.015, kick: 0.55, rt: 2.5, tip: [0.638, 0.099], fl: 1.05, kg: 3.8, txt: 'Eine Galil. 35 Schuss im Magazin.' },
  aug: { m: 'aug', name: 'AUG', nom: 'AUG', slot: 'main', res: 'rres', mag: 30, give: 60, dmg: 1.8, z: 1.1, cool: 0.1, auto: 1, spr: 0.01, kick: 0.48, rt: 2.5, zoom: 2.4, tip: [0.446, 0.11], fl: 0.95, kg: 3.6, txt: 'Eine AUG mit Visier. <b>[X]</b> zielt genau.' },
  sg553: { m: 'sg553', name: 'SG 553', nom: 'SG 553', slot: 'main', res: 'rres', mag: 30, give: 60, dmg: 2, z: 1.2, cool: 0.11, auto: 1, spr: 0.011, kick: 0.55, rt: 2.5, zoom: 2.4, tip: [0.655, 0.095], fl: 1.05, kg: 3.5, txt: 'Eine SG 553 mit Visier. <b>[X]</b> zielt genau.' },
  m249: { m: 'm249', name: 'M249', nom: 'Maschinengewehr', slot: 'main', res: 'rres', mag: 100, give: 100, dmg: 2, z: 1.2, cool: 0.08, auto: 1, spr: 0.03, kick: 0.75, rt: 4.6, pierce: 1, heavy: 0.82, tip: [0.689, 0.118], fl: 1.35, kg: 7.5, txt: 'Ein Maschinengewehr. 100 Schuss am Stück – aber schwer.' },
  awp: { m: 'awp', name: 'AWP', nom: 'Scharfschützengewehr', slot: 'main', res: 'nres', mag: 5, give: 15, dmg: 14, z: 6, cool: 1.35, spr: 0.03, kick: 2.6, rt: 3, zoom: 4.5, pierce: 9, bolt: 'f_bolt', heavy: 0.9, tip: [0.877, 0.076], fl: 1.5, kg: 6, txt: 'Ein Scharfschützengewehr. Durchschlägt alles. <b>[X]</b> Zielfernrohr.' },
  mag7: { m: 'mag7', name: 'MAG-7', nom: 'MAG-7', slot: 'main', res: 'sres', mag: 5, give: 15, dmg: 1.1, z: 0.55, pel: 9, cool: 0.85, spr: 0.055, kick: 2.1, rt: 2.3, bolt: 'f_pump', tip: [0.413, 0.094], fl: 1.5, kg: 3.8, txt: 'Eine kurze Schrotflinte. Aus der Nähe verheerend.' },
  sawed: { m: 'sawed', name: 'ABGESÄGTE FLINTE', nom: 'abgesägte Schrotflinte', slot: 'main', res: 'sres', mag: 6, give: 16, dmg: 1, z: 0.55, pel: 9, cool: 0.8, spr: 0.07, kick: 2.3, shell: 0.5, bolt: 'f_pump', hold: [-0.03, -0.055, 0], tip: [0.556, 0.028], fl: 1.6, kg: 3, txt: 'Eine abgesägte Schrotflinte. Je näher, desto besser.' },
  xm: { m: 'xm', name: 'XM1014', nom: 'Automatikflinte', slot: 'main', res: 'sres', mag: 7, give: 21, dmg: 0.95, z: 0.5, pel: 8, cool: 0.32, auto: 1, spr: 0.055, kick: 1.7, shell: 0.45, tip: [0.67, 0.094], fl: 1.5, kg: 4, txt: 'Eine halbautomatische Schrotflinte. Räumt ganze Gänge.' },
};
// Nahkampf: n = Modell, grip/out/fwd siehe GRIP, t = Klinge (c) oder stumpf (b), hv = schwerer Hieb, kn = Wucht, len = Länge für das Hinlegen
const MELT = {
  crowbar: { n: 'rusty_crowbar_mx_1', name: 'BRECHSTANGE', nom: 'Brechstange', dmg: 2, cool: 0.72, range: 2.5, kn: 4.2, st: 0.5, t: 'b', kg: 2.5, grip: [-0.2, 0, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Eine rostige Brechstange. Besser als nichts. <b>[Linksklick]</b> zuschlagen.' },
  knife: { n: 'knife_mp_1', name: 'MESSER', nom: 'Messer', dmg: 1.4, cool: 0.45, range: 2.2, kn: 1.6, t: 'c', kg: 0.8, d: 1.2, grip: [0.035, 0.013, 0], out: [-1, 0, 0], fwd: [0, 0, 1], txt: 'Ein Jagdmesser. Schnell, aber kurz.' },
  axe: { n: 'axe_mx_1', name: 'AXT', nom: 'Axt', dmg: 3.5, cool: 1, range: 2.6, kn: 5, t: 'c', hv: 1, kg: 2.5, s: 1.1, grip: [0, 0, 0.13], out: [0, 0, -1], fwd: [1, 0, 0], txt: 'Eine schwere Axt. Ein Hieb reicht für einen Infizierten.' },
  bat: { n: 'baseball_bat_mx_1', name: 'BASEBALLSCHLÄGER', nom: 'Baseballschläger', dmg: 2, cool: 0.68, range: 2.6, kn: 6, st: 0.6, t: 'b', kg: 1.6, s: 0.72, grip: [-0.1, 0, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Ein Baseballschläger. Haut sie von den Füßen.' },
  spikebat: { n: 'baseball_bat_mx_2', name: 'NAGELSCHLÄGER', nom: 'Schläger mit Nägeln', dmg: 2.8, cool: 0.74, range: 2.6, kn: 5.5, st: 0.6, t: 'b', kg: 1.8, s: 0.72, grip: [-0.1, 0, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Ein Schläger voller Nägel. Jemand hat sich Mühe gegeben.' },
  cleaver: { n: 'butcher_knife_mp_1', name: 'HACKBEIL', nom: 'Hackbeil', dmg: 2.1, cool: 0.52, range: 2.2, kn: 2, t: 'c', kg: 1.1, s: 0.85, grip: [0.06, 0.015, 0.13], out: [0, 0, -1], fwd: [-1, 0, 0], txt: 'Ein Hackbeil aus der Küche. Scharf.' },
  phone: { n: 'cell_phone_hammer_mx_1', name: 'HANDY-HAMMER', nom: 'Handy-Hammer', dmg: 2.1, cool: 0.6, range: 2.2, kn: 4, st: 0.6, t: 'b', kg: 1.2, grip: [0, 0, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Ein Handy an einem Stiel. Unzerstörbar.' },
  sledge: { n: 'hammer_mx_1', name: 'FÄUSTEL', nom: 'Fäustel', dmg: 2.6, cool: 0.85, range: 2.3, kn: 6, st: 0.8, t: 'b', hv: 1, kg: 2.8, grip: [0, 0, 0.05], out: [0, 0, -1], fwd: [1, 0, 0], txt: 'Ein schwerer Fäustel. Bricht Knochen.' },
  hammer: { n: 'hammer_mx_2', name: 'HAMMER', nom: 'Hammer', dmg: 1.8, cool: 0.55, range: 2.2, kn: 3.6, st: 0.5, t: 'b', kg: 1.2, s: 0.9, grip: [0, 0, 0.05], out: [0, 0, -1], fwd: [-1, 0, 0], txt: 'Ein Hammer. Schnell zur Hand.' },
  mallet: { n: 'rubber_hammer_mx_1', name: 'GUMMIHAMMER', nom: 'Gummihammer', dmg: 1.5, cool: 0.55, range: 2.3, kn: 7.5, st: 1, t: 'b', kg: 1.4, s: 0.95, grip: [0, 0, 0.05], out: [0, 0, -1], fwd: [1, 0, 0], txt: 'Ein Gummihammer. Schleudert sie weit zurück.' },
  saw: { n: 'hand_saw_1', name: 'HANDSÄGE', nom: 'Handsäge', dmg: 1.7, cool: 0.55, range: 2.3, kn: 2, t: 'c', kg: 1, s: 0.8, grip: [0.24, 0.015, 0.0], out: [-1, 0, 0], fwd: [0, 0, 1], txt: 'Eine rostige Säge. Unschön.' },
  machete: { n: 'machete_mx_1', name: 'MACHETE', nom: 'Machete', dmg: 2.6, cool: 0.58, range: 2.5, kn: 2.4, t: 'c', kg: 1.2, s: 0.68, grip: [-0.03, 0.015, 0], out: [1, 0, 0], fwd: [0, 0, 1], txt: 'Eine Machete. Schnell und tödlich.' },
  sawclub: { n: 'makeshift_melee_mx_1', name: 'SÄGEBLATTKEULE', nom: 'Sägeblatt-Keule', dmg: 3.4, cool: 0.92, range: 2.6, kn: 4.6, t: 'c', hv: 1, kg: 2.6, s: 0.78, grip: [-0.02, 0.02, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Ein Sägeblatt an einer Latte. Selbst gebaut, brutal.' },
  cross: { n: 'melee_cross_mx_1', name: 'HOLZKREUZ', nom: 'Holzkreuz', dmg: 2.2, cool: 0.72, range: 2.5, kn: 5, st: 0.7, t: 'b', kg: 1.8, s: 0.8, grip: [-0.03, 0, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Ein schweres Holzkreuz. Schaden kann es nicht.' },
  fish: { n: 'melee_fish_skewer_mx_1', name: 'FISCHSPIESS', nom: 'Fisch am Spieß', dmg: 1.6, cool: 0.5, range: 2.5, kn: 3, t: 'b', kg: 1.2, s: 0.8, grip: [0, 0, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Ein Fisch am Spieß. Er riecht. Er trifft.' },
  baguette: { n: 'melee_stale_baguette_mx_1', name: 'ALTES BAGUETTE', nom: 'steinhartes Baguette', dmg: 1.5, cool: 0.5, range: 2.4, kn: 4, st: 0.4, t: 'b', kg: 0.9, s: 0.9, grip: [-0.05, 0.035, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Ein Baguette, hart wie Stein.' },
  pickaxe: { n: 'pick_axe_mx_1', name: 'SPITZHACKE', nom: 'Spitzhacke', dmg: 4, cool: 1.1, range: 2.7, kn: 5, t: 'c', hv: 1, kg: 3.2, grip: [0, 0, 0.08], out: [0, 0, -1], fwd: [1, 0, 0], txt: 'Eine Spitzhacke. Langsam, aber nichts steht danach noch.' },
  pipe: { n: 'pipe_melee_mx_1', name: 'ROHR', nom: 'Eisenrohr', dmg: 2.1, cool: 0.7, range: 2.5, kn: 4.6, st: 0.5, t: 'b', kg: 2.2, grip: [0, 0, 0.08], out: [0, 0, -1], fwd: [1, 0, 0], txt: 'Ein Stück Eisenrohr. Liegt schwer in der Hand.' },
  rollpin: { n: 'rolling_pin_mx_1', name: 'NUDELHOLZ', nom: 'Nudelholz', dmg: 1.7, cool: 0.55, range: 2.2, kn: 4, st: 0.5, t: 'b', kg: 1.1, s: 0.75, grip: [0, 0.05, 0.31], out: [0, 0, -1], fwd: [1, 0, 0], txt: 'Ein Nudelholz. Die Küche ist geschlossen.' },
  driver: { n: 'screwdriver_mp_1', name: 'SCHRAUBENZIEHER', nom: 'Schraubenzieher', dmg: 1.2, cool: 0.36, range: 2, kn: 1.2, t: 'c', kg: 0.5, grip: [0, 0, 0.07], out: [0, 0, -1], fwd: [1, 0, 0], txt: 'Ein Schraubenzieher. Sehr schnell, sehr kurz.' },
  shovel: { n: 'shovel_mx_1', name: 'SCHAUFEL', nom: 'Schaufel', dmg: 2.7, cool: 0.9, range: 3, kn: 5.5, st: 0.6, t: 'b', hv: 1, kg: 2.4, s: 0.68, grip: [0, 0.05, 0.02], out: [0, 0, 1], fwd: [1, 0, 0], txt: 'Eine Schaufel. Große Reichweite.' },
  sickle: { n: 'sickle_mx_1', name: 'SICHEL', nom: 'Sichel', dmg: 2, cool: 0.48, range: 2.2, kn: 1.8, t: 'c', kg: 0.9, grip: [0, 0, 0], out: [1, 0, 0], fwd: [0, 0, -1], txt: 'Eine alte Sichel. Noch immer scharf.' },
  sword: { n: 'sword_mp_1', name: 'SCHWERT', nom: 'Schwert', dmg: 3.2, cool: 0.7, range: 2.8, kn: 3, t: 'c', kg: 1.8, s: 0.85, grip: [0, 0.01, 0.07], out: [0, 0, -1], fwd: [1, 0, 0], txt: 'Ein altes Schwert. Es hing wohl an einer Wand.' },
  wrench: { n: 'wrench_mx_1', name: 'GABELSCHLÜSSEL', nom: 'Gabelschlüssel', dmg: 1.6, cool: 0.52, range: 2.1, kn: 3, st: 0.4, t: 'b', kg: 1, grip: [0.09, 0.005, 0], out: [-1, 0, 0], fwd: [0, 0, 1], txt: 'Ein großer Gabelschlüssel.' },
  bigwrench: { n: 'wrench_mx_2', name: 'ROLLGABELSCHLÜSSEL', nom: 'Rollgabelschlüssel', dmg: 2, cool: 0.64, range: 2.3, kn: 4, st: 0.5, t: 'b', kg: 1.8, s: 0.9, grip: [0.18, 0.01, 0], out: [-1, 0, 0], fwd: [0, 0, 1], txt: 'Ein schwerer Rollgabelschlüssel.' },
};
// Klang: Schuss g_<Modell>, Hall t_<Art>; Nahkampf: h = Treffer, w = Wand, sw = Schwung, p = Tonhöhe, x = zweiter Trefferklang
for (const w in GUNT) { const G = GUNT[w]; G.snd = 'g_' + ({ p50: 'r8', victor: 'usp' }[w] || G.m); G.tail = G.q ? null : G.pel ? 's' : w === 'awp' || w === 'r8' ? 'h' : G.slot === 'side' ? 'p' : 'r'; }
const MSND = {
  fists: ['h_fist', 'w_soft', 's_light', 1], crowbar: ['h_metal', 'w_met', 's_light', 1], knife: ['h_stab', 'w_blade', 's_blade', 1.1], axe: ['h_chop', 'w_met', 's_heavy', 1], bat: ['h_wood', 'w_wood', 's_light', 0.95], spikebat: ['h_wood', 'w_wood', 's_light', 0.92, 'h_stab'],
  cleaver: ['h_chop', 'w_blade', 's_blade', 1.12], phone: ['h_metal', 'w_met', 's_light', 1.12], sledge: ['h_hammer', 'w_met', 's_heavy', 0.95], hammer: ['h_hammer', 'w_met', 's_light', 1.1], mallet: ['h_soft', 'w_soft', 's_light', 0.92], saw: ['h_slash', 'w_blade', 's_blade', 0.95],
  machete: ['h_slash', 'w_blade', 's_blade', 1], sawclub: ['h_chop', 'w_met', 's_heavy', 1.05, 'h_slash'], cross: ['h_wood', 'w_wood', 's_light', 0.88], fish: ['h_soft', 'w_soft', 's_light', 1.12], baguette: ['h_wood', 'w_wood', 's_light', 1.2], pickaxe: ['h_chop', 'w_met', 's_heavy', 0.92, 'h_stab'],
  pipe: ['h_metal', 'w_met', 's_light', 0.94], rollpin: ['h_wood', 'w_wood', 's_light', 1.08], driver: ['h_stab', 'w_blade', 's_blade', 1.25], shovel: ['h_metal', 'w_met', 's_heavy', 0.95], sickle: ['h_slash', 'w_blade', 's_blade', 1.1], sword: ['h_slash', 'w_blade', 's_blade', 0.92], wrench: ['h_metal', 'w_met', 's_light', 1.15], bigwrench: ['h_metal', 'w_met', 's_light', 1],
};
// Drinnen oder draußen? Ein Strahl nach oben, höchstens dreimal je Sekunde
const _upRay = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, 1, 0)); let roofT = 0, roofV = false;
function roofed(p) { _upRay.origin.copy(p); const h = collider.boundsTree.raycastFirst(_upRay, THREE.DoubleSide); return !!h && h.distance < 9; }
function underRoof() { const t = performance.now(); if (t - roofT > 330) { roofT = t; roofV = roofed(camera.position); } return roofV; }
// Hall läuft je Schütze nur einmal: Der neue Schuss blendet den alten aus, sonst wird Dauerfeuer zu Brei
const tails = new Map();
function gunTail(who, a) { const o = tails.get(who), t = listener.context.currentTime; if (o && o.isPlaying && o.gain) { const g = o.gain.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.09); } if (a) tails.set(who, a); }
function gunSound(w) { const G = GUNT[w]; play(sv(G.snd), G.q ? 0.8 : 0.9, rnd(0.975, 1.025)); if (G.tail) gunTail(0, play('t_' + G.tail + (underRoof() ? '_in' : '_out'), 0.8, rnd(0.96, 1.04))); }
function mateGunSound(a, w) { const G = GUNT[w], p = a.pos.clone().setY(a.pos.y + 1.4); playAt(p, sv(G.snd), G.q ? 0.55 : 1, G.q ? 3 : 8, rnd(0.97, 1.03)); if (G.tail) gunTail(a.id || a, playAt(p, 't_' + G.tail + (roofed(p) ? '_in' : '_out'), 0.9, 22, rnd(0.96, 1.04))); }
// Treffer am Körper: k = Variante der Waffe
function hitSound(w, big) { const M = MSND[w] || MSND.fists; play(sv(M[0]), big ? 0.85 : 0.75, M[3] * rnd(0.95, 1.05)); if (M[4]) play(sv(M[4]), 0.4, M[3] * rnd(0.95, 1.05)); }
// Griffe: grip = Griffmitte im Modell, out = Richtung, die oben aus der Faust (Daumenseite) ragt,
// fwd = Richtung, die zu den Knöcheln zeigt, rot = Feinkorrektur in Grad um out
const GRIP = {}, WEAPONS = { fists: { name: 'FÄUSTE', dmg: 0.45, cool: 0.5, range: 1.9, key: 3, kn: 2.2, st: 0.35 } }, AMMO = {}, DROP = {};
for (const w in GUNT) {
  const G = GUNT[w], side = G.slot === 'side'; WEAPONS[w] = Object.assign(G, { key: side ? 2 : 1 });
  AMMO[w] = { m: side ? 'mag' : 'rmag', r: G.res, max: G.mag }; DROP[w] = [w, G.kg];
  GRIP[w] = { pose: side ? 'p_idle' : 'r_idle', aim: true, grip: G.hold || [0, -0.004, 0], out: [0, 1, 0], fwd: [1, 0, 0], palm: 0.022, s: 1, rot: 0 };
}
for (const w in MELT) {
  const M = MELT[w]; WEAPONS[w] = Object.assign(M, { key: 1, slot: 'main' }); DROP[w] = [M.n, M.kg, M.d || M.s || 1];
  GRIP[w] = { pose: 'knife_idle', grip: M.grip, out: M.out, fwd: M.fwd, palm: 0.02, s: M.s || 1, rot: 0 };
}
// Platz 1: lange Waffe ODER Nahkampfwaffe, Platz 2: Pistole, Fäuste gehen immer
const ORDER = [...Object.keys(GUNT).filter(w => GUNT[w].slot === 'main'), ...Object.keys(MELT), ...Object.keys(GUNT).filter(w => GUNT[w].slot === 'side'), 'fists'];
const isGun = w => !!AMMO[w], isLong = w => isGun(w) && WEAPONS[w].slot === 'main';
const RESN = { reserve: 'Pistole', rres: 'Gewehr', sres: 'Schrot', nres: 'Scharfschütze' };
// Schusswaffen-Modell mit dem Griff im Ursprung
function buildGun(w) {
  if (FPSD && HOLD[w]?.own) return packGun(w);
  const G = GUNT[w], g = new THREE.Group(), src = gltfs['wp_' + G.m]; if (!src) return g;
  const m = src.scene.clone(true); if (G.s) { m.scale.multiplyScalar(G.s); m.position.set(-G.off[0] * G.s, -G.off[1] * G.s, 0); }
  m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(m); return g;
}
const buildWeapon = w => { if (isGun(w)) return buildGun(w); const g = new THREE.Group(), src = gltfs[MELT[w].n]; if (src) { const m = src.scene.clone(true); m.scale.multiplyScalar(DROP[w][2]); g.add(m); } return g; };
// Waffe flach hinlegen: Mitte auf p, Unterseite auf p.y
function layWeapon(w, p, yaw, fn) {
  const o = buildWeapon(w); if (isGun(w)) { const i = o.children[0]; if (i) { const h = new THREE.Group(); h.rotation.x = Math.PI / 2; while (o.children.length) h.add(o.children[0]); o.add(h); } }
  o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), q = new THREE.Group(); for (const k of o.children) { k.position.x -= c.x; k.position.y -= b.min.y; k.position.z -= c.z; } q.add(...o.children.slice());
  return pickup(q, [p[0], p[1] + 0.006, p[2]], takeLabel(w), () => {
    giveWeapon(w); if (fn) fn(); if (MP.remote) return; const A = AMMO[w], W = WEAPONS[w]; if (A) { player[A.m] = A.max; player[A.r] += W.give; } message(W.txt);
  }, { r: yaw, color: isGun(w) ? 0xffd9a0 : 0xfff2c0 });
}
// Verteilung: jede Waffe liegt garantiert irgendwo, neben Vorräten in Räumen und Verstecken. Welche wo liegt, wechselt mit jedem Spiel.
const WPLACE = {
  yard: ['bat', 'wrench', 'bigwrench', 'hammer', 'sledge', 'pipe', 'shovel', 'saw', 'driver', 'beretta', 'mk1', 'sawed', 'mag7', 'tec9', 'victor',
    'usp', 'p50', 'r8', 'rifle', 'm4', 'famas', 'galil', 'aug', 'sg553', 'm249', 'awp', 'xm'],   // zum Ausprobieren: im Industriegebiet liegt jede Schusswaffe (die Glock kommt aus dem Versteck)
  forest: ['machete', 'sickle', 'pickaxe', 'spikebat', 'fish', 'cross', 'usp', 'm4', 'awp'],
  bunker: ['mallet', 'sawclub', 'r8', 'p50', 'famas', 'm249'],
  hotel: ['victor', 'cleaver', 'rollpin', 'baguette', 'sword', 'beretta', 'xm', 'galil'],
  office: ['phone', 'tec9', 'usp', 'aug', 'm4'],
  metro: ['r8', 'sg553', 'sawed', 'bat'],
  city: ['p50', 'victor', 'm249', 'awp', 'xm', 'famas', 'tec9', 'machete'],
};
function weaponSpot(b, len) {
  const R = new THREE.Ray(), D = new THREE.Vector3(0, -1, 0), T = collider.boundsTree, hit = (x, y, z, dx, dy, dz) => { R.origin.set(x, y, z); R.direction.set(dx, dy, dz); const h = T.raycastFirst(R, THREE.DoubleSide); return h ? h.distance : 1e9; }, a0 = zufall() * 6.283, y1 = zufall() * 6.283;
  for (const r of [0.45, 0.65, 0.9, 1.2, 1.6]) for (let k = 0; k < 10; k++) {
    const a = a0 + k * 0.6283, x = b[0] + Math.cos(a) * r, z = b[2] + Math.sin(a) * r, y = b[1] + 0.45, d = hit(x, y, z, 0, -1, 0); if (d < 0.38 || d > 0.56) continue; const fy = y - d;
    if (hit(b[0], fy + 0.16, b[2], Math.cos(a), 0, Math.sin(a)) < r + 0.1 || hit(x, fy + 0.02, z, 0, 1, 0) < 0.9) continue;
    for (let j = 0; j < 6; j++) {
      const w = y1 + j * 0.5236, ax = Math.cos(w), az = -Math.sin(w), h = len / 2; if (hit(x, fy + 0.07, z, ax, 0, az) < h + 0.08 || hit(x, fy + 0.07, z, -ax, 0, -az) < h + 0.08 || hit(x, fy + 0.07, z, az, 0, -ax) < 0.16 || hit(x, fy + 0.07, z, -az, 0, ax) < 0.16) continue;
      if ([h * 0.9, -h * 0.9, h * 0.45, -h * 0.45].some(e => Math.abs(hit(x + ax * e, y, z + az * e, 0, -1, 0) - d) > 0.03)) continue;
      if (dynObjs.some(o => Math.abs(o.o.position.y - fy) < 1 && Math.hypot(o.o.position.x - x, o.o.position.z - z) < 0.55 + h * 0.6) || pickups.some(p => Math.abs(p.o.position.y - fy) < 0.5 && Math.hypot(p.o.position.x - x, p.o.position.z - z) < 0.18 + h * 0.5)) continue;
      return { p: [x, fy, z], yaw: w / DEG };
    }
  }
  return null;
}
function lootBase() {
  const base = {}; for (const q of pickups) if (q.loot) { const z = zoneAt(q.o.position); (base[z] ||= []).push(q.o.position.toArray()); }
  for (let z = 12; z < 90; z += 9) for (const x of [11.2, 17.6]) (base.metro ||= []).push([MX + x, 0.02, z]);
  for (let i = 0; i < CG; i++) for (let j = 0; j < CG; j++) for (const [u, v] of [[-7, -7], [7, 7], [7, -7], [-7, 7]]) { const c = ctC(i, j); (base.city ||= []).push([c[0] + u, 0.32, c[1] + v]); }
  return base;
}
function placeWeapons() {
  const base = lootBase(), out = placeWeapons.log = [];
  for (const z in WPLACE) {
    const B = bShuffle((base[z] || []).slice()), used = [];
    for (const w of bShuffle(WPLACE[z].slice())) {
      const bx = new THREE.Box3().setFromObject(buildWeapon(w)), len = Math.max(bx.max.x - bx.min.x, bx.max.z - bx.min.z); let done = false;
      for (const far of [18, 9, 4, 0]) { for (const b of B) { if (used.some(u => Math.hypot(u[0] - b[0], u[2] - b[2]) < far)) continue; const s = weaponSpot(b, len); if (!s) continue; used.push(b); layWeapon(w, s.p, s.yaw); out.push([z, w, ...s.p.map(v => +v.toFixed(2))]); done = true; break; } if (done) break; }
      if (!done) out.push([z, w, 'KEIN PLATZ']);
    }
  }
}
