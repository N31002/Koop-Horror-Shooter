// Baut das Programm: node build.mjs [win32|linux]. Braucht server.json mit { "url": "wss://…", "key": "…" }
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { packager } from '@electron/packager';
const here = import.meta.dirname, web = join(here, '..'), nm = join(here, 'node_modules'), app = join(here, 'app'), game = join(app, 'spiel'), platform = process.argv[2] || 'win32';
const server = JSON.parse(readFileSync(process.env.TR_SERVER_JSON || join(here, 'server.json'), 'utf8')); if (!/^wss?:\/\//.test(server.url) || !server.key) throw new Error('server.json ist unvollständig');
execFileSync(process.execPath, [join(web, 'build.mjs')], { stdio: 'inherit' });
let html = readFileSync(join(web, 'dist', 'index.html'), 'utf8'); const v = html.match(/<base href="\/(v-\w+)\/">\n/);
rmSync(app, { recursive: true, force: true }); mkdirSync(join(game, 'lib'), { recursive: true }); cpSync(join(web, 'dist', v[1]), game, { recursive: true });
// Bibliotheken und Schriften mitliefern, das Spiel läuft auch ohne Internet
for (const [a, b] of [['three/build/three.module.js', 'three.module.js'], ...['loaders/GLTFLoader', 'utils/SkeletonUtils', 'utils/BufferGeometryUtils'].map(n => [`three/examples/jsm/${n}.js`, `addons/${n}.js`]), ['three-mesh-bvh/build/index.module.js', 'three-mesh-bvh.js']]) cpSync(join(nm, a), join(game, 'lib', b), { recursive: true });
let css = ''; for (const [n, name, w] of [['special-elite', 'Special Elite', 400], ['caveat', 'Caveat', 600], ['oswald', 'Oswald', 500], ['oswald', 'Oswald', 700]]) { const f = `${n}-latin-${w}-normal.woff2`; cpSync(join(nm, '@fontsource', n, 'files', f), join(game, 'lib', f)); css += `@font-face{font-family:"${name}";font-weight:${w};src:url(${f}) format("woff2")}\n`; }
writeFileSync(join(game, 'lib', 'schriften.css'), css); writeFileSync(join(game, 'server.js'), 'window.TR_SERVER = ' + JSON.stringify(server) + ';\n');
const csp = `default-src 'self' blob: data:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' blob: data: ${server.url}; object-src 'none'`;
html = html.replace(v[0], '').replace(/<link rel="preconnect"[^>]*>\n/, '').replace(/<link href="https:\/\/fonts[^>]*>/, `<meta http-equiv="Content-Security-Policy" content="${csp}">\n<link href="lib/schriften.css" rel="stylesheet">`).replace(/<meta name="claude:search"[^>]*>\n/, '')
  .replace(/https:\/\/cdn[^"]*three\.module\.js/, './lib/three.module.js').replace(/https:\/\/cdn[^"]*examples\/jsm\//, './lib/addons/').replace(/https:\/\/cdn[^"]*three-mesh-bvh[^"]*/, './lib/three-mesh-bvh.js').replace('<script src="verbindung.js">', '<script src="server.js"></script>\n<script src="verbindung.js">');
if (/https?:\/\//.test(html)) throw new Error('Noch eine Internetadresse in index.html: ' + html.match(/https?:\/\/[^"'\s]*/)[0]);
writeFileSync(join(game, 'index.html'), html); for (const f of ['main.js', 'icon.png']) cpSync(join(here, f), join(app, f));
writeFileSync(join(app, 'package.json'), JSON.stringify({ name: 'tiefenruh', productName: 'Tiefenruh', version: '1.0.0', main: 'main.js' }));
const out = await packager({ dir: app, name: 'Tiefenruh', platform, arch: 'x64', electronVersion: '45.8.2', out: join(here, 'fertig'), overwrite: true, asar: true, prune: false, icon: join(here, 'icon'), appCopyright: '', win32metadata: { CompanyName: 'Tiefenruh', FileDescription: 'Tiefenruh', ProductName: 'Tiefenruh' }, ...(existsSync(process.env.ELECTRON_ZIPS || '') ? { electronZipDir: process.env.ELECTRON_ZIPS } : {}), afterCopyExtracted: [] });
console.log(out.join('\n'));
