// Maya village multiplayer server
// Serves the game page and relays each player's position, chat and world state
// to everyone else in the same room. Nothing is saved on the server.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = Number(process.env.MAX_PLAYERS) || 60; // across all rooms
const MAX_MSG_BYTES = 32 * 1024;                          // biggest message one player may send
const MAX_MSGS_PER_SEC = 30;                               // per player
const PAGE = path.join(__dirname, 'index.html');

const rooms = new Map(); // room name -> Map(playerId -> { ws, p, n, win })
const dirty = new Set(); // rooms whose player list changed since the last broadcast
let nextId = 1;

function playerCount() {
  let n = 0;
  for (const r of rooms.values()) n += r.size;
  return n;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
    res.end(JSON.stringify({ ok: true, players: playerCount(), rooms: rooms.size }));
    return;
  }
  if (url.pathname === '/' || url.pathname === '/index.html') {
    fs.readFile(PAGE, (err, data) => {
      if (err) { res.writeHead(500); res.end('index.html is missing'); return; }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
      res.end(data);
    });
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain' });
  res.end('Not found');
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_MSG_BYTES });

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://localhost');
  let room = (url.searchParams.get('room') || 'main').toLowerCase();
  if (!/^[a-z0-9_-]{1,24}$/.test(room)) room = 'main';

  if (playerCount() >= MAX_PLAYERS) {
    ws.send(JSON.stringify({ t: 'full' }));
    ws.close();
    return;
  }

  if (!rooms.has(room)) rooms.set(room, new Map());
  const players = rooms.get(room);
  const id = 'w' + (nextId++).toString(36) + Math.random().toString(36).slice(2, 6);
  const me = { ws, p: null, n: 0, win: Date.now() };
  players.set(id, me);
  ws.isAlive = true;
  ws.send(JSON.stringify({ t: 'hello', id, room }));

  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (data, isBinary) => {
    if (isBinary) return;
    const now = Date.now();
    if (now - me.win > 1000) { me.win = now; me.n = 0; }
    if (++me.n > MAX_MSGS_PER_SEC) return;
    let msg;
    try { msg = JSON.parse(data); } catch (e) { return; }
    if (msg && msg.t === 'p' && msg.p && typeof msg.p === 'object' && !Array.isArray(msg.p)) {
      me.p = msg.p;
      dirty.add(room);
    }
  });

  ws.on('close', () => {
    players.delete(id);
    if (players.size === 0) rooms.delete(room);
    else dirty.add(room);
  });

  ws.on('error', () => {});
});

// Send each changed room's player list to everyone in it, 10 times a second.
setInterval(() => {
  for (const room of dirty) {
    const players = rooms.get(room);
    if (!players) continue;
    const list = [];
    for (const [id, pl] of players) if (pl.p) list.push({ id, p: pl.p });
    const msg = JSON.stringify({ t: 'peers', list });
    for (const pl of players.values()) {
      if (pl.ws.readyState === 1 && pl.ws.bufferedAmount < 1e6) pl.ws.send(msg);
    }
  }
  dirty.clear();
}, 100);

// Drop players whose connection died without closing.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);

server.listen(PORT, () => console.log('Maya village server running on port ' + PORT));
