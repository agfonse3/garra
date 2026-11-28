import { Game } from './game.js';
import { THEME_LIST } from './prizes.js';
import { Sfx } from './sfx.js';

const PEER_PREFIX = 'garrakawaii-';
const MAX_PLAYERS = 8;
const COLORS = ['#ff5fa2', '#4fb3ff', '#ffb627', '#3fcf7a', '#a77bff', '#ff7f50', '#22c7c7', '#f06ad6'];
const KB_ID = 'teclado';
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const $ = (id) => document.getElementById(id);

const game = new Game($('game'));
const players = new Map();
const round = { state: 'lobby', time: 0, lastSecond: -1, duration: 90 };
const keys = new Set();
let peer = null;
let roomCode = '';

const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const fmt = (s) => {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function makeCode() {
  let c = '';
  for (let i = 0; i < 4; i++) c += CODE_CHARS[(Math.random() * CODE_CHARS.length) | 0];
  return c;
}

function setStatus(text, kind = '') {
  const el = $('netStatus');
  el.textContent = text;
  el.className = 'status ' + kind;
}

function freeColor() {
  const used = new Set([...players.values()].map((p) => p.color));
  return COLORS.find((c) => !used.has(c)) || COLORS[players.size % COLORS.length];
}

function send(p, msg) {
  if (p.conn && p.conn.open) {
    try {
      p.conn.send(msg);
    } catch {}
  }
}

function broadcast(fn) {
  for (const p of players.values()) send(p, typeof fn === 'function' ? fn(p) : fn);
}

function ranking() {
  return [...players.values()].sort((a, b) => b.score - a.score);
}

function addPlayer(token, name, kind, conn) {
  const p = {
    token, name, kind, conn,
    color: freeColor(),
    score: 0,
    connected: true,
    lastSeen: performance.now(),
    dropTimer: null,
  };
  players.set(token, p);
  game.addClaw(token, name, p.color);
  Sfx.join();
  renderPlayers();
  return p;
}

function removePlayer(token) {
  const p = players.get(token);
  if (p) clearTimeout(p.dropTimer);
  players.delete(token);
  game.removeClaw(token);
  renderPlayers();
}

function markOffline(p) {
  p.conn = null;
  p.connected = false;
  game.setInput(p.token, 0);
  game.setClawInfo(p.token, { ghost: true });
  clearTimeout(p.dropTimer);
  p.dropTimer = setTimeout(() => {
    if (!p.connected) removePlayer(p.token);
  }, 30000);
  renderPlayers();
}

function stateMsg(p) {
  const msg = { t: 'state', state: round.state, time: Math.max(0, Math.ceil(round.time)) };
  if (round.state === 'results') {
    msg.place = ranking().indexOf(p) + 1;
    msg.total = players.size;
    msg.score = p.score;
  }
  return msg;
}

function hello(conn, msg) {
  const token = String(msg.token || conn.peer).slice(0, 48);
  const name = String(msg.name || '').replace(/[<>]/g, '').trim().slice(0, 12) || 'Jugador';
  let p = players.get(token);
  if (p) {
    if (p.conn && p.conn !== conn) {
      const old = p.conn;
      p.conn = null;
      try {
        old.close();
      } catch {}
    }
    clearTimeout(p.dropTimer);
    p.conn = conn;
    p.connected = true;
    p.name = name;
    game.setClawInfo(token, { name, ghost: false });
  } else {
    if (players.size >= MAX_PLAYERS) {
      try {
        conn.send({ t: 'full' });
      } catch {}
      setTimeout(() => conn.close(), 500);
      return;
    }
    p = addPlayer(token, name, 'remote', conn);
  }
  p.lastSeen = performance.now();
  conn.player = p;
  send(p, { t: 'welcome', name: p.name, color: p.color, score: p.score });
  send(p, stateMsg(p));
  send(p, { t: 'claw', busy: game.isBusy(token) });
  renderPlayers();
}

function setupConn(conn) {
  conn.on('data', (msg) => {
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'hello') return hello(conn, msg);
    const p = conn.player;
    if (!p || p.conn !== conn) return;
    p.lastSeen = performance.now();
    if (msg.t === 'tilt') game.setInput(p.token, Number(msg.v) || 0);
    else if (msg.t === 'drop') tryDrop(p);
    else if (msg.t === 'start') startRound();
  });
  const closed = () => {
    const p = conn.player;
    if (p && p.conn === conn) markOffline(p);
  };
  conn.on('close', closed);
  conn.on('error', closed);
}

function tryDrop(p) {
  if (round.state === 'countdown' || round.state === 'results') return;
  if (game.drop(p.token)) Sfx.drop();
}

game.on('grab', (c) => {
  Sfx.grab();
  const p = players.get(c.id);
  if (p) send(p, { t: 'fx', kind: 'grab' });
});
game.on('miss', (c) => {
  Sfx.miss();
  const p = players.get(c.id);
  if (p) send(p, { t: 'fx', kind: 'miss' });
});
game.on('slip', (c) => {
  Sfx.slip();
  const p = players.get(c.id);
  if (p) send(p, { t: 'fx', kind: 'slip' });
});
game.on('win', ({ ownerId, prize }) => {
  Sfx.win();
  const p = players.get(ownerId);
  if (!p || (round.state !== 'lobby' && round.state !== 'playing')) return;
  p.score += prize.points;
  send(p, { t: 'fx', kind: 'win', points: prize.points });
  send(p, { t: 'score', score: p.score });
  renderPlayers();
});
game.on('clawState', (c) => {
  const p = players.get(c.id);
  if (p) send(p, { t: 'claw', busy: c.state !== 'idle' });
});

function startRound() {
  if (round.state === 'countdown' || round.state === 'playing') return;
  if (!players.size) {
    setStatus('Primero conecta al menos un jugador 🙂', 'warn');
    return;
  }
  Sfx.unlock();
  hideResults();
  for (const p of players.values()) {
    p.score = 0;
    send(p, { t: 'score', score: 0 });
  }
  round.duration = Number($('duration').value) || 90;
  game.fill();
  setState('countdown', 3);
}

function setState(state, time) {
  round.state = state;
  round.time = time;
  round.lastSecond = -1;
  game.locked = state === 'countdown' || state === 'results';
  broadcast(stateMsg);
  renderPlayers();
  updateControls();
}

function tickRound(dt) {
  if (round.state === 'lobby') return;
  round.time -= dt;
  const sec = Math.ceil(round.time);
  if (sec !== round.lastSecond && round.time > 0) {
    round.lastSecond = sec;
    if (round.state === 'countdown') {
      showCountdown(String(sec));
      Sfx.tick();
      broadcast(stateMsg);
    } else if (round.state === 'playing') {
      if (sec <= 5) Sfx.tick();
      broadcast(stateMsg);
    }
  }
  if (round.time > 0) return;
  if (round.state === 'countdown') {
    Sfx.go();
    showCountdown('¡YA!');
    setTimeout(hideCountdown, 700);
    setState('playing', round.duration);
  } else if (round.state === 'playing') {
    setState('results', 12);
    showResults();
    Sfx.fanfare();
  } else if (round.state === 'results') {
    hideResults();
    setState('lobby', 0);
  }
}

function hudText() {
  if (round.state === 'playing') return `⏱ ${fmt(round.time)}`;
  if (round.state === 'countdown') return '¡Prepárate!';
  if (round.state === 'results') return '¡Fin de la partida!';
  return '✿ GARRA KAWAII ✿';
}

function showCountdown(text) {
  const el = $('countdown');
  el.textContent = text;
  el.classList.remove('hidden', 'pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

function hideCountdown() {
  $('countdown').classList.add('hidden');
}

function showResults() {
  const list = ranking();
  const medals = ['🥇', '🥈', '🥉'];
  const winner = list[0];
  $('resultsTitle').textContent = winner && winner.score > 0 ? `¡Ganó ${winner.name}!` : '¡Nadie atrapó nada! 😿';
  $('resultsList').innerHTML = list
    .map((p, i) => `<li style="--c:${p.color}"><span class="medal">${medals[i] || i + 1}</span><span class="rname">${esc(p.name)}</span><b>${p.score}</b></li>`)
    .join('');
  $('results').classList.remove('hidden');
  if (winner) game.burst(500, 200, winner.color, 60);
}

function hideResults() {
  $('results').classList.add('hidden');
}

function renderPlayers() {
  const list = ranking();
  $('playerCount').textContent = list.length;
  $('noPlayers').hidden = list.length > 0;
  $('players').innerHTML = list
    .map((p, i) => {
      const crown = i === 0 && p.score > 0 ? '👑 ' : '';
      const dev = p.kind === 'local' ? '⌨️' : p.connected ? '📱' : '💤';
      return `<li class="${p.connected ? '' : 'off'}"><span class="dot" style="background:${p.color}"></span><span class="pname">${crown}${esc(p.name)}</span><span class="dev">${dev}</span><b>${p.score}</b></li>`;
    })
    .join('');
  $('kbBtn').textContent = players.has(KB_ID) ? '⌨️ Quitar teclado' : '⌨️ Jugar con teclado';
}

function updateControls() {
  const busy = round.state === 'countdown' || round.state === 'playing';
  $('startBtn').disabled = busy;
  $('startBtn').textContent = round.state === 'playing' ? '⏱ En juego…' : '▶ Empezar partida';
  for (const b of document.querySelectorAll('.theme')) b.disabled = busy;
}

function renderThemes() {
  $('themes').innerHTML = THEME_LIST.map(
    (t) => `<button class="theme${t.id === game.theme ? ' active' : ''}" data-id="${t.id}"><span>${t.emoji}</span>${t.label}</button>`
  ).join('');
}

function showJoin() {
  const url = new URL('control.html', location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('sala', roomCode);
  $('qr').innerHTML = '';
  new QRCode($('qr'), {
    text: url.href,
    width: 168,
    height: 168,
    colorDark: '#4a2a6a',
    colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.M,
  });
  $('joinLink').href = url.href;
  $('roomCode').textContent = roomCode;
}

function openPeer(code) {
  roomCode = code;
  try {
    sessionStorage.setItem('garra-room', code);
  } catch {}
  $('roomCode').textContent = code;
  setStatus('Creando sala…');
  peer = new Peer(PEER_PREFIX + code.toLowerCase(), { debug: 1 });
  peer.on('open', () => {
    showJoin();
    const host = location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
      setStatus('Sala lista ✓ · Estás en localhost: el celular no podrá abrir el QR. Publica el juego o usa la IP de tu PC.', 'warn');
    } else if (!window.isSecureContext) {
      setStatus('Sala lista ✓ · Sin https el sensor del celular no funciona (usa las flechas).', 'warn');
    } else {
      setStatus('Sala lista ✓ ¡Escanea y juega!', 'ok');
    }
  });
  peer.on('connection', setupConn);
  peer.on('disconnected', () => {
    setStatus('Reconectando con el servidor…', 'warn');
    setTimeout(() => {
      if (peer && !peer.destroyed && peer.disconnected) peer.reconnect();
    }, 1500);
  });
  peer.on('error', (err) => {
    if (err.type === 'unavailable-id') {
      peer.destroy();
      openPeer(makeCode());
      return;
    }
    if (err.type === 'peer-unavailable') return;
    setStatus('Problema de red: ' + err.type + '. Reintentando…', 'err');
    setTimeout(() => {
      if (peer && !peer.destroyed && peer.disconnected) peer.reconnect();
    }, 3000);
  });
}

function startNetwork() {
  if (typeof Peer === 'undefined' || typeof QRCode === 'undefined') {
    setStatus('No se pudieron cargar las librerías. ¿Hay internet?', 'err');
    return;
  }
  let code = '';
  try {
    code = sessionStorage.getItem('garra-room') || '';
  } catch {}
  openPeer(/^[A-Z2-9]{4}$/.test(code) ? code : makeCode());
}

setInterval(() => {
  const now = performance.now();
  for (const p of players.values()) {
    if (p.kind !== 'remote' || !p.connected || now - p.lastSeen < 8000) continue;
    const c = p.conn;
    markOffline(p);
    try {
      c && c.close();
    } catch {}
  }
}, 1000);

window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, select, textarea')) return;
  Sfx.unlock();
  keys.add(e.code);
  if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'KeyS') {
    const p = players.get(KB_ID);
    if (p) tryDrop(p);
  }
  if (e.code === 'Enter') startRound();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
window.addEventListener('pointerdown', () => Sfx.unlock());
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) b.blur();
});

$('themes').addEventListener('click', (e) => {
  const b = e.target.closest('.theme');
  if (!b || b.disabled) return;
  game.setTheme(b.dataset.id);
  renderThemes();
  updateControls();
});
$('startBtn').addEventListener('click', startRound);
$('resultsBtn').addEventListener('click', () => {
  if (round.state === 'results') {
    hideResults();
    setState('lobby', 0);
  }
});
$('kbBtn').addEventListener('click', () => {
  if (players.has(KB_ID)) removePlayer(KB_ID);
  else addPlayer(KB_ID, 'Teclado', 'local', null);
});
$('muteBtn').addEventListener('click', () => {
  Sfx.muted = !Sfx.muted;
  $('muteBtn').textContent = Sfx.muted ? '🔇' : '🔊';
});
$('fsBtn').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const kb = players.get(KB_ID);
  if (kb) {
    const right = keys.has('ArrowRight') || keys.has('KeyD');
    const left = keys.has('ArrowLeft') || keys.has('KeyA');
    game.setInput(KB_ID, (right ? 1 : 0) - (left ? 1 : 0));
  }
  tickRound(dt);
  game.hud = hudText();
  game.update(dt);
  game.render();
  requestAnimationFrame(frame);
}

renderThemes();
renderPlayers();
updateControls();
startNetwork();
requestAnimationFrame(frame);
