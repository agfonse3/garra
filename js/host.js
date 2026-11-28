import { Game } from './game.js?v=8';
import { THEMES, themeById, applyUi } from './themes.js?v=8';
import { makePrize, drawPrize } from './prizes.js?v=8';
import { Sfx } from './sfx.js?v=8';

const PEER_PREFIX = 'garrakawaii-';
const MAX_PLAYERS = 8;
const MAX_IMAGES = 12;
const COLORS = ['#ff5fa2', '#4fb3ff', '#ffb627', '#3fcf7a', '#a77bff', '#ff7f50', '#22c7c7', '#f06ad6'];
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

const game = new Game($('game'));
const players = new Map();
const round = { state: 'menu', time: 0, lastSecond: -1, duration: 90 };
const settings = { theme: 'kawaii', duration: 90 };
let customImages = [];
let peer = null;
let roomCode = '';

const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const fmt = (s) => {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
      return true;
    } catch {
      return false;
    }
  },
};

function makeCode() {
  let c = '';
  for (let i = 0; i < 4; i++) c += CODE_CHARS[(Math.random() * CODE_CHARS.length) | 0];
  return c;
}

function setStatus(text, kind = '') {
  for (const el of $$('.netStatus')) {
    el.textContent = text;
    el.className = 'status netStatus ' + kind;
  }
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

function cleanName(n) {
  return String(n || '').replace(/[<>]/g, '').trim().slice(0, 12);
}

function addPlayer(token, name, conn) {
  const p = { token, name, conn, color: freeColor(), score: 0, connected: true, lastSeen: performance.now(), dropTimer: null };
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
  const msg = { t: 'state', state: round.state, time: Math.max(0, Math.ceil(round.time)), theme: themeById(settings.theme).name };
  if (round.state === 'results') {
    msg.place = ranking().indexOf(p) + 1;
    msg.total = players.size;
    msg.score = p.score;
  }
  return msg;
}

function hello(conn, msg) {
  const token = String(msg.token || conn.peer).slice(0, 48);
  const name = cleanName(msg.name) || 'Jugador';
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
    p = addPlayer(token, name, conn);
  }
  p.lastSeen = performance.now();
  conn.player = p;
  send(p, welcomeMsg(p));
  send(p, stateMsg(p));
  send(p, { t: 'claw', busy: game.isBusy(token) });
  renderPlayers();
  if (round.state === 'waiting') {
    hideWaiting();
    setState('countdown', 5);
  }
}

function welcomeMsg(p) {
  const theme = themeById(settings.theme);
  return { t: 'welcome', name: p.name, color: p.color, score: p.score, ui: theme.ui, faces: theme.faces };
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
    else if (msg.t === 'rename') {
      const name = cleanName(msg.name);
      if (!name) return;
      p.name = name;
      game.setClawInfo(p.token, { name });
      send(p, welcomeMsg(p));
      renderPlayers();
    }
  });
  const closed = () => {
    const p = conn.player;
    if (p && p.conn === conn) markOffline(p);
  };
  conn.on('close', closed);
  conn.on('error', closed);
}

function tryDrop(p) {
  if (round.state !== 'playing') return;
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
  if (!p || round.state !== 'playing') return;
  p.score += prize.points;
  send(p, { t: 'fx', kind: 'win', points: prize.points });
  send(p, { t: 'score', score: p.score });
  renderPlayers();
});
game.on('clawState', (c) => {
  const p = players.get(c.id);
  if (p) send(p, { t: 'claw', busy: c.state !== 'idle' });
});

const imageCache = new Map();

function customImageElements() {
  return customImages.map((url) => {
    let img = imageCache.get(url);
    if (!img) {
      img = new Image();
      img.src = url;
      imageCache.set(url, img);
    }
    return img;
  });
}

function canStart() {
  const theme = themeById(settings.theme);
  if (theme.custom && !customImages.length) return 'Sube al menos una imagen para la temática "Personalizado".';
  return '';
}

async function startGame() {
  const problem = canStart();
  if (problem) {
    $('startHint').textContent = problem;
    return;
  }
  Sfx.unlock();
  const theme = themeById(settings.theme);
  try {
    await document.fonts.load(game.font.call({ theme }, 30));
  } catch {}
  game.setTheme(theme, theme.custom ? customImageElements() : []);
  for (const p of players.values()) send(p, welcomeMsg(p));
  showScreen('play');
  startRound();
}

function startRound() {
  hideResults();
  for (const p of players.values()) {
    p.score = 0;
    send(p, { t: 'score', score: 0 });
  }
  round.duration = settings.duration;
  game.fill();
  const anyone = [...players.values()].some((p) => p.connected);
  if (anyone) {
    hideWaiting();
    setState('countdown', 3);
  } else {
    showWaiting();
    setState('waiting', 0);
  }
}

function showWaiting() {
  $('waiting').classList.remove('hidden');
}

function hideWaiting() {
  $('waiting').classList.add('hidden');
}

function backToMenu() {
  hideResults();
  hideCountdown();
  hideWaiting();
  setState('menu', 0);
  showScreen('menu');
}

function setState(state, time) {
  round.state = state;
  round.time = time;
  round.lastSecond = -1;
  game.locked = state !== 'playing';
  broadcast(stateMsg);
  renderPlayers();
}

function tickRound(dt) {
  if (round.state !== 'countdown' && round.state !== 'playing') return;
  round.time -= dt;
  const sec = Math.ceil(round.time);
  if (sec !== round.lastSecond && round.time > 0) {
    round.lastSecond = sec;
    if (round.state === 'countdown') {
      showCountdown(String(sec));
      Sfx.tick();
    } else if (sec <= 5) {
      Sfx.tick();
    }
    broadcast(stateMsg);
  }
  if (round.time > 0) return;
  if (round.state === 'countdown') {
    Sfx.go();
    showCountdown('¡YA!');
    setTimeout(hideCountdown, 700);
    setState('playing', round.duration);
  } else {
    setState('results', 0);
    showResults();
    Sfx.fanfare();
  }
}

function hudText() {
  if (round.state === 'playing') return `⏱ ${fmt(round.time)}`;
  if (round.state === 'countdown') return '¡Prepárate!';
  if (round.state === 'results') return '¡Fin de la partida!';
  if (round.state === 'waiting') return 'Esperando jugadores…';
  return '';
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

function showScreen(name) {
  $('menu').classList.toggle('hidden', name !== 'menu');
  $('play').classList.toggle('hidden', name !== 'play');
  if (name === 'play') requestAnimationFrame(() => game.resize());
}

function renderPlayers() {
  const list = ranking();
  for (const el of $$('.playerCount')) el.textContent = list.length;
  for (const el of $$('.noPlayers')) el.hidden = list.length > 0;
  $('players').innerHTML = list
    .map((p, i) => `<li class="${p.connected ? '' : 'off'}" style="--c:${p.color}"><span class="pos">${i + 1}</span><span class="pname">${i === 0 && p.score > 0 ? '👑 ' : ''}${esc(p.name)}</span><b>${p.score}</b></li>`)
    .join('');
}

function drawPreview(canvas, theme) {
  const ctx = canvas.getContext('2d');
  const W = 240;
  const H = 120;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, theme.pal.bg[0]);
  g.addColorStop(1, theme.pal.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = theme.pal.marquee;
  ctx.fillRect(0, 0, W, 10);
  ctx.fillStyle = theme.pal.floor;
  ctx.fillRect(0, H - 14, W, 14);
  const imgs = theme.custom ? customImageElements() : [];
  if (theme.custom && !imgs.length) {
    ctx.fillStyle = theme.pal.dark;
    ctx.font = `600 ${Math.round(15 * theme.ui.scale)}px ${theme.ui.font}`;
    ctx.textAlign = 'center';
    ctx.fillText('+ sube tus imágenes', W / 2, H / 2 + 5);
    return;
  }
  const spots = [[50, 80, 26], [120, 72, 32], [190, 80, 26]];
  const unique = [...new Set(theme.kinds)];
  spots.forEach(([x, y, r], i) => {
    const kind = unique[(i * 2 + (unique.length > 6 ? i * 11 : 0)) % unique.length];
    const p = makePrize({ kinds: [kind], faces: theme.faces }, 0, imgs.length ? [imgs[i % imgs.length]] : []);
    Object.assign(p, { x, y, r, angle: 0, golden: false, rare: i === 1, blink: 1 });
    if (p.img && !p.img.complete) p.img.addEventListener('load', () => drawPreview(canvas, theme), { once: true });
    drawPrize(ctx, p, 0);
  });
}

function renderThemes() {
  const grid = $('themeGrid');
  grid.innerHTML = '';
  for (const theme of THEMES) {
    const b = document.createElement('button');
    b.className = 'theme-card' + (theme.id === settings.theme ? ' active' : '');
    b.dataset.id = theme.id;
    b.innerHTML = `<canvas></canvas><div class="theme-info"><b>${theme.emoji} ${esc(theme.name)}</b><small>${esc(theme.desc)}</small></div>`;
    applyUi(theme.ui, b);
    grid.appendChild(b);
    drawPreview(b.querySelector('canvas'), theme);
  }
  selectTheme(settings.theme);
}

function selectTheme(id) {
  settings.theme = themeById(id).id;
  const theme = themeById(settings.theme);
  applyUi(theme.ui);
  for (const card of $$('.theme-card')) card.classList.toggle('active', card.dataset.id === settings.theme);
  $('customBox').classList.toggle('hidden', !theme.custom);
  $('startHint').textContent = '';
}

function renderDurations() {
  for (const b of $$('#durations button')) b.classList.toggle('active', Number(b.dataset.sec) === settings.duration);
}

function renderCustom() {
  $('customList').innerHTML = customImages
    .map((url, i) => `<div class="custom-item"><img src="${url}" alt=""><button data-i="${i}" title="Quitar">✕</button></div>`)
    .join('');
  const card = document.querySelector('.theme-card[data-id="custom"] canvas');
  if (card) drawPreview(card, themeById('custom'));
}

function saveCustom() {
  if (!store.set('garra-custom', JSON.stringify(customImages))) {
    $('startHint').textContent = 'Las imágenes no caben en la memoria del navegador; se usarán solo en esta sesión.';
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const S = 160;
        const c = document.createElement('canvas');
        c.width = c.height = S;
        const k = Math.min(S / img.width, S / img.height);
        const w = img.width * k;
        const h = img.height * k;
        c.getContext('2d').drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function showJoin() {
  const url = new URL('control.html', location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('sala', roomCode);
  for (const a of $$('.joinLink')) a.href = url.href;
  for (const el of $$('.roomCode')) el.textContent = roomCode;
  if (typeof QRCode === 'undefined') return;
  for (const el of $$('[data-qr]')) {
    el.innerHTML = '';
    new QRCode(el, {
      text: url.href,
      width: 200,
      height: 200,
      colorDark: '#4a2a6a',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.M,
    });
  }
}

let retryTimer = null;

function retryPeer(code, delay) {
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => {
    try {
      peer && peer.destroy();
    } catch {}
    openPeer(code);
  }, delay);
}

function openPeer(code) {
  roomCode = code;
  try {
    sessionStorage.setItem('garra-room', code);
  } catch {}
  showJoin();
  setStatus('Conectando con el servidor de salas…', 'warn');
  let opened = false;
  const current = new Peer(PEER_PREFIX + code.toLowerCase(), { debug: 1 });
  peer = current;
  const timeout = setTimeout(() => {
    if (!opened && peer === current) {
      setStatus('El servidor de salas no responde. Reintentando…', 'err');
      retryPeer(code, 0);
    }
  }, 12000);
  current.on('open', () => {
    opened = true;
    clearTimeout(timeout);
    const host = location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
      setStatus('Sala lista ✓ · Estás en localhost: el celular no podrá abrir el QR. Publica el juego o usa la IP de tu PC.', 'warn');
    } else if (!window.isSecureContext) {
      setStatus('Sala lista ✓ · Sin https el sensor del celular no funciona (usa las flechas).', 'warn');
    } else {
      setStatus('Sala lista ✓', 'ok');
    }
  });
  current.on('connection', setupConn);
  current.on('disconnected', () => {
    if (peer !== current || !opened) return;
    setStatus('Reconectando con el servidor…', 'warn');
    setTimeout(() => {
      if (peer === current && !current.destroyed && current.disconnected) current.reconnect();
    }, 1500);
  });
  current.on('error', (err) => {
    if (peer !== current) return;
    if (err.type === 'peer-unavailable') return;
    clearTimeout(timeout);
    if (err.type === 'unavailable-id') {
      retryPeer(makeCode(), 0);
      return;
    }
    setStatus('Problema de red (' + err.type + '). Reintentando…', 'err');
    if (!opened || current.destroyed) retryPeer(code, 3000);
    else
      setTimeout(() => {
        if (peer === current && !current.destroyed && current.disconnected) current.reconnect();
      }, 3000);
  });
}

function loadScript(src) {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = resolve;
    document.head.appendChild(s);
  });
}

async function startNetwork() {
  if (typeof Peer === 'undefined') await loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js');
  if (typeof QRCode === 'undefined') await loadScript('https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js');
  if (typeof Peer === 'undefined') {
    setStatus('No se pudo cargar la conexión. Revisa el internet o desactiva bloqueadores y recarga.', 'err');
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
    if (!p.connected || now - p.lastSeen < 8000) continue;
    const c = p.conn;
    markOffline(p);
    try {
      c && c.close();
    } catch {}
  }
}, 1000);

window.addEventListener('pointerdown', () => Sfx.unlock());
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('play').classList.contains('hidden')) backToMenu();
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) b.blur();
});

$('themeGrid').addEventListener('click', (e) => {
  const b = e.target.closest('.theme-card');
  if (!b) return;
  selectTheme(b.dataset.id);
  store.set('garra-theme', settings.theme);
});

$('durations').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  settings.duration = Number(b.dataset.sec);
  store.set('garra-duration', String(settings.duration));
  renderDurations();
});

$('customInput').addEventListener('change', async (e) => {
  const files = [...e.target.files].filter((f) => f.type.startsWith('image/'));
  e.target.value = '';
  for (const f of files) {
    if (customImages.length >= MAX_IMAGES) {
      $('startHint').textContent = `Máximo ${MAX_IMAGES} imágenes.`;
      break;
    }
    try {
      customImages.push(await fileToDataUrl(f));
    } catch {}
  }
  saveCustom();
  renderCustom();
});

$('customList').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  customImages.splice(Number(b.dataset.i), 1);
  saveCustom();
  renderCustom();
});

$('startBtn').addEventListener('click', startGame);
$('againBtn').addEventListener('click', startRound);
$('toMenuBtn').addEventListener('click', backToMenu);
$('exitBtn').addEventListener('click', backToMenu);

let last = performance.now();
function step(now) {
  const real = Math.min(2, Math.max(0, (now - last) / 1000));
  const dt = Math.min(0.1, real);
  last = now;
  if (round.state !== 'menu') {
    tickRound(real);
    game.hud = hudText();
    game.update(dt);
    game.render();
  }
}

function frame(now) {
  step(now);
  requestAnimationFrame(frame);
}

setInterval(() => {
  const now = performance.now();
  if (now - last > 250) step(now);
}, 50);

try {
  customImages = JSON.parse(store.get('garra-custom') || '[]').filter((u) => typeof u === 'string');
} catch {
  customImages = [];
}
settings.theme = themeById(store.get('garra-theme') || THEMES[0].id).id;
settings.duration = Number(store.get('garra-duration')) || 90;

renderThemes();
renderDurations();
renderCustom();
renderPlayers();
startNetwork();
requestAnimationFrame(frame);
document.fonts && document.fonts.ready.then(renderThemes);
