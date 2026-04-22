const http = require('http');
const fs   = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = 3000;
const ROOT = path.join(__dirname, 'public');

const state = {
  players: {},
  bets:    {},
  phase:   'betting',
  lastResult: null,
  history: [],
  spinDeadline: 0,
  spinId: 0,
  mode: 'virtual' // NOUVEAU: 'virtual' ou 'real'
};

const STARTING_CHIPS = 500;
const BETTING_TIME_MS = 45000; // 45 secondes
let spinTimer = null;

const PLAYER_COLORS  = ['#ff3b6b','#ffb800','#00d1a7','#4d8bff','#c87bff','#ff7a3d','#6be585'];
let colorCursor = 0;

const RED_NUMBERS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
function colorOf(n) { if (n === 0) return 'green'; return RED_NUMBERS.has(n) ? 'red' : 'black'; }

function payoutMultiplier(bet, winningNumber) {
  const n = winningNumber; const c = colorOf(n); const v = bet.value;
  switch (bet.type) {
    case 'straight':  return n === v ? 36 : 0;
    case 'split':     return (Array.isArray(v) && v.includes(n)) ? 18 : 0;
    case 'street':    return (Array.isArray(v) && v.includes(n)) ? 12 : 0;
    case 'corner':    return (Array.isArray(v) && v.includes(n)) ? 9 : 0;
    case 'basket':    return (Array.isArray(v) && v.includes(n)) ? 12 : 0;
    case 'firstfour': return (Array.isArray(v) && v.includes(n)) ? 9 : 0;
    case 'sixain':    return (Array.isArray(v) && v.includes(n)) ? 6 : 0;
    case 'red':       return c === 'red'   ? 2  : 0;
    case 'black':     return c === 'black' ? 2  : 0;
    case 'even':      return n !== 0 && n % 2 === 0 ? 2 : 0;
    case 'odd':       return n !== 0 && n % 2 === 1 ? 2 : 0;
    case 'low':       return n >= 1  && n <= 18 ? 2 : 0;
    case 'high':      return n >= 19 && n <= 36 ? 2 : 0;
    case 'dozen1':    return n >= 1  && n <= 12 ? 3 : 0;
    case 'dozen2':    return n >= 13 && n <= 24 ? 3 : 0;
    case 'dozen3':    return n >= 25 && n <= 36 ? 3 : 0;
    case 'col1':      return n !== 0 && n % 3 === 1 ? 3 : 0;
    case 'col2':      return n !== 0 && n % 3 === 2 ? 3 : 0;
    case 'col3':      return n !== 0 && n % 3 === 0 ? 3 : 0;
    default:          return 0;
  }
}

const clients = new Set();
function wsAccept(key) { return crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64'); }
function wsEncode(str) {
  const data = Buffer.from(str, 'utf8'); const len = data.length; let header;
  if (len < 126) header = Buffer.from([0x81, len]);
  else if (len < 65536) { header = Buffer.alloc(4); header[0] = 0x81; header[1] = 126; header.writeUInt16BE(len, 2); }
  else { header = Buffer.alloc(10); header[0] = 0x81; header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2); }
  return Buffer.concat([header, data]);
}
function wsDecode(buf) {
  if (buf.length < 2) return null;
  const isMasked = (buf[1] & 0x80) !== 0; let len = buf[1] & 0x7f; let offset = 2;
  if (len === 126) { if (buf.length < 4) return null; len = buf.readUInt16BE(2); offset = 4; }
  else if (len === 127) { if (buf.length < 10) return null; len = Number(buf.readBigUInt64BE(2)); offset = 10; }
  let mask; if (isMasked) { if (buf.length < offset + 4) return null; mask = buf.slice(offset, offset+4); offset += 4; }
  if (buf.length < offset + len) return null;
  const payload = Buffer.alloc(len);
  for (let i = 0; i < len; i++) payload[i] = buf[offset+i] ^ (isMasked ? mask[i%4] : 0);
  return { payload: payload.toString('utf8'), rest: buf.slice(offset+len) };
}
function broadcast(obj) { const frame = wsEncode(JSON.stringify(obj)); for (const c of clients) { try { c.socket.write(frame); } catch(e){} } }

function snapshot() { 
  const tally = Array(37).fill(0);
  state.history.forEach(r => tally[r.number]++);
  const stats = tally.map((count, num) => ({num, count, color: colorOf(num)})).sort((a,b) => b.count - a.count);
  const hot = stats.filter(x => x.count > 0).slice(0, 4);
  const cold = stats.slice(-4).reverse();
  return { type: 'state', phase: state.phase, players: state.players, bets: state.bets, lastResult: state.lastResult, history: state.history.slice(-20), spinDeadline: state.spinDeadline, spinId: state.spinId, stats: { hot, cold }, mode: state.mode }; 
}
function sendTo(client, obj) { try { client.socket.write(wsEncode(JSON.stringify(obj))); } catch(e){} }

function startBettingPhase() {
  state.phase = 'betting';
  state.spinDeadline = Date.now() + BETTING_TIME_MS;
  for (const pid of Object.keys(state.players)) {
      state.bets[pid] = [];
      state.players[pid].ready = false;
  }
  broadcast(snapshot());

  clearTimeout(spinTimer);
  // Si on est en mode virtuel, le timer de 45s s'active
  if (state.mode === 'virtual') {
      spinTimer = setTimeout(() => {
        if (state.phase === 'betting') startSpin();
      }, BETTING_TIME_MS);
  }
}

function checkAllReady() {
  const pids = Object.keys(state.players);
  if (pids.length === 0) return;
  const allReady = pids.every(id => state.players[id].ready);
  // Uniquement en mode virtuel que le bouton "Prêt" déclenche le lancer automatique
  if (allReady && state.phase === 'betting' && state.mode === 'virtual') {
    clearTimeout(spinTimer);
    startSpin();
  }
}

function handleMessage(client, msg) {
  let data; try { data = JSON.parse(msg); } catch { return; }
  
  if (data.type === 'hello') {
    const name = (data.name || 'Joueur').toString().slice(0, 20); 
    const initialChips = Number(data.chips) > 0 ? Number(data.chips) : STARTING_CHIPS;
    let id = data.id;

    if (!id || !state.players[id]) {
      id = crypto.randomBytes(4).toString('hex');
      state.players[id] = { 
        name, 
        chips: initialChips, 
        color: PLAYER_COLORS[colorCursor % PLAYER_COLORS.length], 
        ready: false,
        avatar: data.avatar || null
      };
      colorCursor++; state.bets[id] = [];
    } else {
      state.players[id].name = name;
      if (data.avatar) state.players[id].avatar = data.avatar;
    }
    client.playerId = id; client.role = 'phone';
    sendTo(client, { type: 'welcome', id, player: state.players[id] });
    broadcast(snapshot()); return;
  }
  if (data.type === 'display-hello' || data.type === 'admin-hello') { client.role = data.type; sendTo(client, snapshot()); return; }

  if (data.type === 'update-avatar' && client.playerId) {
    if (state.players[client.playerId]) {
        state.players[client.playerId].avatar = data.avatar;
        broadcast(snapshot());
    }
    return;
  }
  
  if (data.type === 'place-bet' && client.playerId) {
    if (state.phase !== 'betting') return;
    const p = state.players[client.playerId];
    const amount = Math.floor(Number(data.amount) || 0);
    if (amount <= 0 || amount > p.chips) return;
    p.chips -= amount;
    state.bets[client.playerId].push({ type: data.betType, value: data.value ?? null, amount });
    broadcast(snapshot()); return;
  }

  if (data.type === 'toggle-ready' && client.playerId) {
    if (state.phase !== 'betting') return;
    state.players[client.playerId].ready = !!data.ready;
    checkAllReady();
    broadcast(snapshot());
    return;
  }
  
  if (data.type === 'undo-bet' && client.playerId) {
    if (state.phase !== 'betting') return;
    const p = state.players[client.playerId];
    const last = state.bets[client.playerId].pop();
    if (last) { p.chips += last.amount; broadcast(snapshot()); } return;
  }
  if (data.type === 'clear-bets' && client.playerId) {
    if (state.phase !== 'betting') return;
    const p = state.players[client.playerId];
    const myBets = state.bets[client.playerId] || [];
    p.chips += myBets.reduce((sum, b) => sum + b.amount, 0);
    state.bets[client.playerId] = [];
    broadcast(snapshot()); return;
  }

  // ADMIN ACTIONS
  if (data.type === 'admin-kick') { delete state.players[data.target]; delete state.bets[data.target]; broadcast(snapshot()); return; }
  if (data.type === 'admin-set-chips') { if(state.players[data.target]) { state.players[data.target].chips = Number(data.amount); broadcast(snapshot()); } return; }
  if (data.type === 'force-spin') { if (state.phase === 'betting') { clearTimeout(spinTimer); startSpin(); } return; }
  
  // NOUVEAU: Bascule Virtuel / Réel
  if (data.type === 'admin-toggle-mode') {
    state.mode = data.mode;
    if (state.phase === 'betting') startBettingPhase(); // Relance la logique du timer selon le mode
    broadcast(snapshot());
    return;
  }

  // NOUVEAU: Saisie du numéro manuel
  if (data.type === 'admin-submit-result') {
    if (state.phase === 'betting') {
        clearTimeout(spinTimer);
        startSpin(Number(data.winner));
    }
    return;
  }

  if (data.type === 'new-round') { if (state.phase === 'payout') startBettingPhase(); return; }
}

function startSpin(forcedWinner = null) {
  state.phase = 'spinning';
  state.spinId = Date.now();
  const winner = forcedWinner !== null ? forcedWinner : crypto.randomInt(0, 37);
  broadcast({ type: 'spin-start', winner });
  broadcast(snapshot());

  setTimeout(() => {
    for (const pid of Object.keys(state.bets)) {
      const p = state.players[pid];
      for (const bet of state.bets[pid]) p.chips += Math.floor(bet.amount * payoutMultiplier(bet, winner));
    }
    state.lastResult = { number: winner, color: colorOf(winner) };
    state.history.push(state.lastResult);
    state.phase = 'payout';
    broadcast({ type: 'spin-end', result: state.lastResult });
    broadcast(snapshot());
  }, 6500);
}

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/phone.html';
  if (reqPath === '/display') reqPath = '/display.html';
  if (reqPath === '/admin') reqPath = '/admin.html';
  const filePath = path.join(ROOT, reqPath);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(filePath);
    const ct = ext === '.html' ? 'text/html' : ext === '.css' ? 'text/css' : 'text/plain';
    res.writeHead(200, { 'Content-Type': ct + '; charset=utf-8' }); res.end(data);
  });
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + wsAccept(key) + '\r\n\r\n');
  const client = { socket, buffer: Buffer.alloc(0), playerId: null, role: null }; clients.add(client);
  socket.on('data', chunk => {
    client.buffer = Buffer.concat([client.buffer, chunk]);
    while (true) {
      if (client.buffer.length < 2) break;
      const opcode = client.buffer[0] & 0x0f;
      if (opcode === 0x8) { socket.end(); return; }
      const decoded = wsDecode(client.buffer);
      if (!decoded) break;
      client.buffer = decoded.rest;
      if (opcode === 0x1) handleMessage(client, decoded.payload);
    }
  });
  socket.on('close', () => clients.delete(client)); socket.on('error', () => clients.delete(client));
});

function localIPs() { const os = require('os'); const out = []; const ifs = os.networkInterfaces(); for (const name of Object.keys(ifs)) for (const net of ifs[name]) if (net.family === 'IPv4' && !net.internal) out.push(net.address); return out; }

startBettingPhase();

server.listen(PORT, () => {
  console.log('\n🎰 Maison de la Roue en ligne');
  console.log('   Écran principal: http://localhost:' + PORT + '/display');
  console.log('   Téléphones:');
  for (const ip of localIPs()) console.log('     →  http://' + ip + ':' + PORT + '/');
  console.log('   Maitre du Jeu (Admin): http://localhost:' + PORT + '/admin');
  console.log('\n   Ctrl+C pour stopper.\n');
});