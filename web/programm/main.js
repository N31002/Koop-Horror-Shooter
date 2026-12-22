// Tiefenruh als Windows-Programm: ein Fenster, das die Spieldateien aus dem Programmordner lädt
const { app, BrowserWindow, protocol, session } = require('electron'), fs = require('node:fs/promises'), path = require('node:path');
const ROOT = path.join(__dirname, 'spiel'), HOME = 'tr://spiel/index.html';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2' };
protocol.registerSchemesAsPrivileged([{ scheme: 'tr', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
let win;
function open() {
  win = new BrowserWindow({ width: 1280, height: 720, minWidth: 640, minHeight: 400, title: 'Tiefenruh', backgroundColor: '#050607', autoHideMenuBar: true, fullscreen: !process.argv.includes('--fenster'), icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false } });
  win.removeMenu(); win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('tr://spiel/')) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || i.key === 'Enter' && i.alt)) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.on('page-title-updated', e => e.preventDefault()); win.loadURL(HOME);
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    protocol.handle('tr', async req => {
      const u = new URL(req.url), f = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname))); if (u.host !== 'spiel' || !f.startsWith(ROOT + path.sep)) return new Response(null, { status: 404 });
      try { return new Response(await fs.readFile(f), { headers: { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' } }); } catch (e) { return new Response(null, { status: 404 }); }
    });
    session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(['pointerLock', 'fullscreen', 'clipboard-sanitized-write'].includes(p))); open();
  });
}
