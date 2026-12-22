import { DurableObject } from 'cloudflare:workers';
import { loginPage } from './seite.js';

const enc = new TextEncoder(), DAYS = 30, COOKIE = '__Host-tr';
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = s => crypto.subtle.digest('SHA-256', enc.encode(s));
async function sign(secret, text) {
  const k = await crypto.subtle.importKey('raw', enc.encode('tiefenruh:' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(text)));
}
const same = async (a, b) => crypto.subtle.timingSafeEqual(await sha(a), await sha(b));
async function loggedIn(req, secret) {
  const m = (req.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-tr=(\d{10})\.([0-9a-f]{64})/);
  return !!m && +m[1] > Date.now() / 1000 && same(m[2], await sign(secret, m[1]));
}
const SAFE = { 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' };
const page = (text, status) => new Response(loginPage(text, status !== 503), { status, headers: { ...SAFE, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url), secret = env.PASSWORT;
    if (!secret) return page('Das Spiel ist noch nicht fertig eingerichtet: Bei Cloudflare fehlt das Secret PASSWORT.', 503);
    if (req.method === 'POST') return login(req, env, url, secret);
    if (!await loggedIn(req, secret)) {
      if (url.pathname === '/' || url.pathname === '/index.html') return page('', 401);
      return new Response('Bitte zuerst das Passwort eingeben.', { status: 401, headers: SAFE });
    }
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
      if (req.headers.get('Origin') !== url.origin) return new Response('Falsche Herkunft', { status: 403 });
      return env.RAUM.get(env.RAUM.idFromName('tiefenruh'), { locationHint: 'weur' }).fetch(req);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 });
    if (url.pathname === '/') url.pathname = '/index.html';
    const r = await env.ASSETS.fetch(new Request(url, req)), h = new Headers(r.headers); for (const k in SAFE) h.set(k, SAFE[k]);
    // Der Ordner trägt die Versionsnummer, sein Inhalt ändert sich nie
    h.set('Cache-Control', r.ok && url.pathname.startsWith('/v-') ? 'private, max-age=31536000, immutable' : 'private, no-cache');
    return new Response(r.body, { status: r.status, headers: h });
  },
};

async function login(req, env, url, secret) {
  if (+(req.headers.get('Content-Length') || 0) > 2000) return page('Das war zu lang.', 413);
  const who = hex(await sha(req.headers.get('CF-Connecting-IP') || 'lokal')).slice(0, 24), guard = env.WACHE.get(env.WACHE.idFromName(who));
  if (!await guard.allowed()) return page('Zu viele Versuche. Bitte warte 10 Minuten.', 429);
  let pw = ''; try { pw = String((await req.formData()).get('passwort') || ''); } catch (e) {}
  if (!await same(pw, secret)) { await guard.failed(); return page('Das Passwort stimmt nicht.', 401); }
  const until = String(Math.floor(Date.now() / 1000) + DAYS * 86400), code = (url.searchParams.get('lobby') || '').match(/^[A-Z]{5}$/);
  return new Response(null, { status: 303, headers: { ...SAFE, Location: code ? '/?lobby=' + code[0] : '/', 'Cache-Control': 'no-store', 'Set-Cookie': `${COOKIE}=${until}.${await sign(secret, until)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` } });
}

// Zählt falsche Passwörter je Anschluss und vergisst sie nach 10 Minuten
export class Wache extends DurableObject {
  async allowed() { return (await this.ctx.storage.get('n') || 0) < 10; }
  async failed() { const n = await this.ctx.storage.get('n') || 0; await this.ctx.storage.put('n', n + 1); if (!n) await this.ctx.storage.setAlarm(Date.now() + 600000); }
  async alarm() { await this.ctx.storage.deleteAll(); }
}

// Der Raum: merkt sich den Zustand jedes Spielers und gibt ihn an die anderen weiter
const MAX_BYTES = 4096, MAX_PEERS = 24, PER_LOBBY = 4, RATE = 60, STALE = 150000;
export class Raum extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.P = new Map(); // WebSocket → { id, p, n, t, slow }
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    // Nach einer Schlafpause ist der Speicher leer: alle nach ihrem Zustand fragen
    for (const ws of ctx.getWebSockets()) { this.P.set(ws, this.fresh(ws.deserializeAttachment()?.id)); this.send(ws, { t: 're' }); }
  }
  fresh(id) { return { id, p: null, n: 0, t: 0, slow: new Map() }; }
  send(ws, m) { try { ws.send(typeof m === 'string' ? m : JSON.stringify(m)); } catch (e) {} }
  others(ws) { return [...this.P].filter(([w, q]) => w !== ws && q.p); }

  async fetch(req) {
    const key = new URL(req.url).searchParams.get('k') || ''; if (!/^[0-9a-f]{32}$/.test(key)) return new Response('Schlüssel fehlt', { status: 400 });
    // Die Kennung wird aus einem geheimen Schlüssel gebildet: gleicher Spieler nach einem Abbruch, aber niemand kann sich als er ausgeben
    const id = 'p' + hex(await sha(key)).slice(0, 12);
    for (const [w, q] of this.P) if (q.id === id) this.drop(w, 4000, 'neu verbunden', true);
    if (this.P.size >= MAX_PEERS) return new Response('Der Server ist voll', { status: 503 });
    const { 0: client, 1: ws } = new WebSocketPair(); this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ id }); this.P.set(ws, this.fresh(id));
    this.send(ws, { t: 'hi', id, peers: this.others(ws).map(([, q]) => [q.id, q.p]) });
    if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(Date.now() + 60000);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, data) {
    const q = this.P.get(ws); if (!q) return; const now = Date.now();
    if (now - q.t > 1000) { q.t = now; q.n = 0; } 
    // Zu schnell: verwerfen und danach den ganzen Zustand neu anfordern, damit nichts verloren geht
    if (++q.n > RATE) { if (q.n === RATE + 1) this.send(ws, { t: 're', w: 1100 }); if (q.n > RATE * 4) this.drop(ws, 4008, 'zu viele Nachrichten'); return; }
    if (typeof data !== 'string' || data.length > MAX_BYTES * 2) return; let d; try { d = JSON.parse(data); } catch (e) { return; }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return;
    const p = { ...q.p }; for (const k of Object.keys(d)) { if (k === '__proto__') continue; if (d[k] === null) delete p[k]; else p[k] = d[k]; }
    // Höchstens vier Spieler je Lobby, auch wenn zwei gleichzeitig beitreten
    if (p.g && p.g !== q.p?.g && this.others(ws).filter(([, o]) => o.p.g === p.g).length >= PER_LOBBY) return this.send(ws, { t: 'full', g: p.g });
    const js = JSON.stringify(p); if (enc.encode(js).length > MAX_BYTES) return; const turn = p.g !== q.p?.g || p.st !== q.p?.st; q.p = p;
    const msg = `{"t":"p","id":"${q.id}","p":${js}}`;
    // Wer nicht mitspielt, braucht nur einmal pro Sekunde zu wissen, dass es das Spiel noch gibt
    for (const [w, o] of this.P) { if (w === ws) continue; if (!turn && p.st === 'play' && o.p?.g !== p.g) { if (now - (o.slow.get(q.id) || 0) < 1000) continue; o.slow.set(q.id, now); } this.send(w, msg); }
  }
  drop(ws, code, why, quiet) {
    const q = this.P.get(ws); this.P.delete(ws); try { ws.close(code, why); } catch (e) {} if (!q) return;
    if (!quiet) for (const [w, o] of this.P) { o.slow.delete(q.id); this.send(w, { t: 'bye', id: q.id }); }
  }
  webSocketClose(ws) { this.drop(ws, 1000, ''); }
  webSocketError(ws) { this.drop(ws, 1011, ''); }
  // Verbindungen aufräumen, die sich lange nicht gemeldet haben (Rechner zugeklappt, WLAN weg)
  async alarm() {
    for (const [ws, q] of this.P) { const seen = Math.max(q.t, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0); if (seen ? Date.now() - seen > STALE : q.old) this.drop(ws, 4001, 'keine Antwort'); q.old = true; }
    if (this.P.size) await this.ctx.storage.setAlarm(Date.now() + 60000);
  }
}
