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

export { Raum } from './raum.js';
