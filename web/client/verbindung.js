// Verbindung zum eigenen Server. Bietet dieselbe Schnittstelle wie der Raum im Claude-Artifact, das Spiel merkt keinen Unterschied.
(() => {
  window.TR_WEB = true;
  let key = ''; try { key = sessionStorage.getItem('tr_key') || ''; } catch (e) {}
  // Ein kopierter Tab übernimmt den Sitzungsspeicher: der Schlüssel gilt nur für Neuladen im selben Tab
  if (!key || performance.getEntriesByType('navigation')[0]?.type !== 'reload') key = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  try { sessionStorage.setItem('tr_key', key); } catch (e) {}
  let ws, me = null, mine = {}, sent = {}, open = false, tries = 0, ready, lastIn = 0; const P = new Map(), onP = [], onC = [], first = new Promise(r => ready = r);
  const list = () => [{ peer: me, isMe: true, sameTab: true, kind: 'viewer', presence: mine, updatedAt: 0 }, ...P.values()];
  const fire = (joined, left, updated) => { for (const f of onP) f({ peers: list(), joined, left, updated }); };
  const put = (id, p) => { const nw = !P.has(id); P.set(id, { peer: id, isMe: false, sameTab: false, kind: 'viewer', presence: p, updatedAt: Date.now() }); return nw; };
  const flush = all => {
    if (!open || ws.readyState !== 1) return; if (!all && ws.bufferedAmount > 65536) return; const d = {}, now = {}; for (const k in mine) { now[k] = JSON.stringify(mine[k]); if (all || now[k] !== sent[k]) d[k] = mine[k]; } if (!all) for (const k in sent) if (!(k in mine)) d[k] = null;
    if (Object.keys(d).length) { ws.send(JSON.stringify(d)); sent = now; }
  };
  const state = v => { if (open !== v) { open = v; for (const f of onC) f(v); } };
  function connect() {
    const srv = window.TR_SERVER, s = ws = srv ? new WebSocket(srv.url + '/ws?k=' + key, ['tiefenruh', srv.key]) : new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws?k=' + key); lastIn = Date.now();
    s.onmessage = e => {
      if (s !== ws) return; lastIn = Date.now(); if (e.data === 'pong') return; const m = JSON.parse(e.data);
      if (m.t === 'hi') { me = m.id; tries = 0; const old = [...P.keys()]; P.clear(); for (const [id, p] of m.peers) put(id, p); open = false; sent = {}; state(true); flush(true); fire([...P.keys()], old.filter(i => !P.has(i)), []); ready(); }
      else if (m.t === 'p') fire(...(put(m.id, m.p) ? [[m.id], [], []] : [[], [], [m.id]]));
      else if (m.t === 'bye') { if (P.delete(m.id)) fire([], [m.id], []); }
      else if (m.t === 're') setTimeout(() => flush(true), m.w || 0);
      else if (m.t === 'full') window.dispatchEvent(new CustomEvent('tr-voll', { detail: m.g }));
    };
    s.onclose = () => { if (s !== ws) return; state(false); setTimeout(connect, Math.min(15000, 500 * 2 ** tries++) * (0.7 + Math.random() * 0.6)); };
  }
  setInterval(() => { if (ws.readyState !== 1) return; ws.send('ping'); if (Date.now() - lastIn > 130000) { const s = ws; ws = null; s.close(); state(false); connect(); } }, 20000);
  addEventListener('pagehide', () => { const s = ws; if (s) { s.onclose = null; s.close(); } }); addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  const room = {
    async presence(p) { for (const k in p) if (p[k] === null || p[k] === undefined) delete mine[k]; else mine[k] = JSON.parse(JSON.stringify(p[k])); flush(false); },
    peers: list, onPeers(f) { onP.push(f); f({ peers: list(), joined: [], left: [], updated: [] }); return () => {}; }, onConnection(f) { onC.push(f); f(open); return () => {}; }, connected: () => open,
  };
  window.claude = { use: async n => { if (n !== 'room') return null; await Promise.race([first, new Promise(r => setTimeout(r, 6000))]); return room; } };
  connect();
})();
