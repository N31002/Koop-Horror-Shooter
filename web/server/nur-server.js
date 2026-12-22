// Server für das Windows-Programm: keine Webseite, nur die Verbindung zwischen den Spielern
export { Raum } from './raum.js';
const enc = new TextEncoder(), sha = s => crypto.subtle.digest('SHA-256', enc.encode(s));
export default {
  async fetch(req, env) {
    const url = new URL(req.url); if (url.pathname !== '/ws') return new Response('Tiefenruh-Server', { headers: { 'X-Robots-Tag': 'noindex' } });
    // Der Schlüssel steckt im Spiel und kommt als zweites Unterprotokoll mit: "tiefenruh, <schlüssel>"
    const [name, key] = (req.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim());
    if (!env.SCHLUESSEL || name !== 'tiefenruh' || !key || !crypto.subtle.timingSafeEqual(await sha(key), await sha(env.SCHLUESSEL))) return new Response('Kein Zugang', { status: 403 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
    return env.RAUM.get(env.RAUM.idFromName('tiefenruh'), { locationHint: 'weur' }).fetch(req);
  },
};
