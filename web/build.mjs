// Baut dist/ aus spiel/: Quelltexte zusammensetzen, Verbindung einfügen, Dateien unter einen Ordner mit Versionsnummer legen
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const here = import.meta.dirname, src = join(here, 'spiel'), dist = join(here, 'dist');
const order = ['p1_engine', 'p2_world', 'p2c_tueren', 'p2b_waffen', 'p3_player', 'p3b_haende', 'p4_monsters', 'p4b_zombies', 'p6_maps', 'p7_bunker', 'p7b_bau', 'p8_yard', 'p8a_sued', 'p8b_forest', 'p8c_hotel', 'p9_physics', 'p9b_effekte', 'p9c_spezial', 'p9d_team', 'p10_avatar', 'p11_net', 'p5_game'];
const game = order.map(n => readFileSync(join(src, 'src', n + '.js'), 'utf8')).join(''), net = readFileSync(join(here, 'client', 'verbindung.js'), 'utf8'), html = readFileSync(join(src, 'index.html'), 'utf8');
const h = createHash('sha256').update(game).update(net).update(html), files = readdirSync(join(src, 'dateien'), { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name)).sort();
for (const f of files) h.update(f.slice(src.length)).update(readFileSync(f));
const v = 'v-' + h.digest('hex').slice(0, 12), out = join(dist, v);
rmSync(dist, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
cpSync(join(src, 'dateien'), out, { recursive: true }); writeFileSync(join(out, 'ch1.js'), game); writeFileSync(join(out, 'verbindung.js'), net);
const page = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="/${v}/">`).replace('<script type="importmap">', '<script src="verbindung.js"></script>\n<script type="importmap">');
if (!page.includes('<base ') || !page.includes('verbindung.js')) throw new Error('index.html hat sich geändert: Einfügestellen fehlen');
writeFileSync(join(dist, 'index.html'), page);
console.log(`dist/${v}: ${files.length + 3} Dateien`);
