(() => {
  const PEER_PREFIX = 'garrakawaii-';
  const MAX_DEG = 24;
  const DEAD = 0.08;
  const NAMES = ['Mochi', 'Osito', 'Fresita', 'Pompón', 'Nube', 'Patito', 'Gatito', 'Conejita', 'Robotín', 'Kitsune'];
  const $ = (id) => document.getElementById(id);

  const load = (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const save = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  };
  const sanitize = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  const randomName = () => NAMES[(Math.random() * NAMES.length) | 0] + ((Math.random() * 90 + 10) | 0);

  let room = sanitize(new URLSearchParams(location.search).get('sala'));
  let token = load('garra-token');
  if (!token) {
    token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    save('garra-token', token);
  }
  let myName = load('garra-name') || '';
  let neutral = Number(load('garra-neutral')) || 0;
  let sensorOn = load('garra-sensor') !== 'off';
  let gestureOn = load('garra-gesture') !== 'off';
  const DIP_DEG = 22;
  let pitchBase = null;
  let lastPitchAt = 0;
  let dipped = false;
  let dippedAt = 0;
  let busy = false;
  const needsPermission = !!(window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function');

  let peer = null;
  let conn = null;
  let joined = false;
  let connected = false;
  let connecting = false;
  let welcomed = false;
  let gotSensor = false;
  let sensorListening = false;
  let raw = 0;
  let btnDir = 0;
  let lastSent = 99;
  let lastSentAt = 0;
  let gameState = 'menu';
  let retryTimer = null;
  let connectTimer = null;
  let toastTimer = null;
  let joinedAt = 0;

  updateSensorBtn();
  updateGestureBtn();

  function vib(p) {
    const ua = navigator.userActivation;
    if (ua && !ua.hasBeenActive) return;
    try {
      navigator.vibrate && navigator.vibrate(p);
    } catch {}
  }

  function applyUi(ui) {
    const vars = {
      '--font': ui.font, '--s': ui.scale, '--page-bg': ui.bg, '--ink': ui.ink, '--soft': ui.soft, '--sub': ui.sub,
      '--card': ui.card, '--card-border': ui.border, '--accent': ui.accent, '--accent-dark': ui.accentDark,
      '--on-accent': ui.onAccent, '--radius': ui.radius, '--card-shadow': ui.shadow, '--h1': ui.h1, '--h1b': ui.h1b,
      '--h1-shadow': ui.h1Shadow, '--btn': ui.btn, '--btn-shadow': ui.btnShadow,
    };
    for (const [k, v] of Object.entries(vars)) document.documentElement.style.setProperty(k, String(v));
  }

  function showScreen(name) {
    $('screenLoading').hidden = name !== 'loading';
    $('screenJoin').hidden = name !== 'join';
    $('screenPad').hidden = name !== 'pad';
  }

  function showJoinForm(text) {
    $('nameInput').value = myName;
    $('codeInput').value = room;
    $('codeLabel').hidden = false;
    $('joinBtn').disabled = false;
    $('joinMsg').textContent = text || '';
    showScreen('join');
  }

  function toast(text, kind = '') {
    const el = $('toast');
    el.textContent = text;
    el.className = 'toast show ' + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.className = 'toast ' + kind), 1400);
  }

  function overlay(text, big = false) {
    $('overlayText').textContent = text;
    $('overlay').classList.toggle('big', big);
    $('overlay').hidden = false;
  }

  function hideOverlay() {
    $('overlay').hidden = true;
  }

  function updateSensorBtn() {
    $('sensorBtn').textContent = sensorOn ? '📱 Sensor: sí' : '📱 Sensor: no';
  }

  function screenAngle() {
    const o = screen.orientation;
    const a = o && typeof o.angle === 'number' ? o.angle : window.orientation || 0;
    return ((a % 360) + 360) % 360;
  }

  function onOrientation(e) {
    if (e.gamma == null && e.beta == null) return;
    gotSensor = true;
    $('permBtn').hidden = true;
    const a = screenAngle();
    if (a === 90) raw = e.beta;
    else if (a === 270) raw = -e.beta;
    else if (a === 180) raw = -e.gamma;
    else raw = e.gamma;
    if (e.beta == null || e.gamma == null) return;
    handlePitch(a === 90 || a === 270 ? Math.abs(e.gamma) : a === 180 ? -e.beta : e.beta);
  }

  function handlePitch(p) {
    const now = performance.now();
    if (pitchBase === null || now - lastPitchAt > 1000) {
      pitchBase = p;
      dipped = false;
      lastPitchAt = now;
      return;
    }
    const forward = pitchBase - p;
    if (dipped) {
      if (forward < 10 || now - dippedAt > 2500) {
        dipped = false;
        pitchBase = p;
      }
    } else if (forward > DIP_DEG) {
      dipped = true;
      dippedAt = now;
      gestureDrop();
    } else {
      pitchBase += (p - pitchBase) * Math.min(1, (now - lastPitchAt) / 1500);
    }
    lastPitchAt = now;
  }

  function sendDrop() {
    if (!connected || !conn) return false;
    conn.send({ t: 'drop' });
    return true;
  }

  function gestureDrop() {
    if (!gestureOn || !sensorOn || busy || gameState !== 'playing') return;
    if (!sendDrop()) return;
    vib(35);
    const b = $('dropBtn');
    b.classList.add('pressed');
    setTimeout(() => b.classList.remove('pressed'), 250);
  }

  function updateGestureBtn() {
    $('gestureBtn').textContent = gestureOn ? '⬇️ Gesto: sí' : '⬇️ Gesto: no';
  }

  function listenSensor() {
    if (sensorListening) return;
    sensorListening = true;
    window.addEventListener('deviceorientation', onOrientation);
  }

  async function askPermission() {
    try {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r === 'granted') {
        $('permBtn').hidden = true;
        listenSensor();
      } else {
        toast('Sin permiso: usa las flechas');
      }
    } catch {
      toast('Sin permiso: usa las flechas');
    }
  }

  async function keepAwake() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') await navigator.wakeLock.request('screen');
    } catch {}
  }

  function currentTilt() {
    if (btnDir) return btnDir;
    if (!sensorOn || !gotSensor) return 0;
    let t = (raw - neutral) / MAX_DEG;
    const s = Math.sign(t);
    t = Math.abs(t);
    t = t < DEAD ? 0 : Math.min(1, (t - DEAD) / (1 - DEAD));
    return s * t;
  }

  function begin() {
    if (!myName) {
      myName = randomName();
      save('garra-name', myName);
    }
    listenSensor();
    if (needsPermission && !gotSensor) $('permBtn').hidden = false;
    keepAwake();
    joined = true;
    joinedAt = performance.now();
    connect();
  }

  function failed(text) {
    connecting = false;
    connected = false;
    clearTimeout(connectTimer);
    if (!welcomed) {
      joined = false;
      showJoinForm(text);
      return;
    }
    overlay(text + '\nReintentando…');
    clearTimeout(retryTimer);
    retryTimer = setTimeout(connect, 3000);
  }

  function connect() {
    clearTimeout(retryTimer);
    if (connecting || connected) return;
    connecting = true;
    if (!welcomed) {
      $('loadingMsg').textContent = `Entrando a la sala ${room}…`;
      showScreen('loading');
    }
    if (!peer || peer.destroyed) {
      peer = new Peer({ debug: 1 });
      peer.on('open', openConn);
      peer.on('error', onPeerError);
      peer.on('disconnected', () => {
        setTimeout(() => {
          if (peer && !peer.destroyed && peer.disconnected) peer.reconnect();
        }, 1000);
      });
    } else if (peer.open) {
      openConn();
    } else if (peer.disconnected) {
      peer.reconnect();
    }
  }

  function openConn() {
    if (!joined || connected || (conn && conn.open)) return;
    const c = peer.connect(PEER_PREFIX + room.toLowerCase(), { serialization: 'json', reliable: true });
    conn = c;
    clearTimeout(connectTimer);
    connectTimer = setTimeout(() => {
      if (conn === c && !c.open) {
        try {
          c.close();
        } catch {}
        failed('La sala no responde. ¿Sigue abierta la pantalla del juego?');
      }
    }, 12000);
    c.on('open', () => {
      clearTimeout(connectTimer);
      c.send({ t: 'hello', name: myName, token });
    });
    c.on('data', onData);
    c.on('close', () => onConnLost(c));
    c.on('error', () => onConnLost(c));
  }

  function onPeerError(err) {
    if (err.type === 'peer-unavailable') failed(`No encontré la sala ${room}. Revisa el código o que el juego siga abierto.`);
    else if (err.type === 'browser-incompatible') failed('Tu navegador no soporta este control 😿');
    else failed('Problema de red (' + err.type + ')');
  }

  function onConnLost(c) {
    if (c !== conn) return;
    conn = null;
    const was = connected;
    connected = false;
    connecting = false;
    if (!joined) return;
    if (was) overlay('Reconectando… 📡');
    clearTimeout(retryTimer);
    retryTimer = setTimeout(connect, 1500);
  }

  function onData(msg) {
    if (!msg || typeof msg !== 'object') return;
    switch (msg.t) {
      case 'welcome':
        connected = true;
        connecting = false;
        welcomed = true;
        myName = msg.name;
        if (msg.ui) applyUi(msg.ui);
        document.documentElement.style.setProperty('--me', msg.color);
        $('myName').textContent = msg.name;
        setScore(msg.score, false);
        showScreen('pad');
        if (gameState !== 'menu' && gameState !== 'countdown' && gameState !== 'results') hideOverlay();
        break;
      case 'score':
        setScore(msg.score, false);
        break;
      case 'fx':
        fx(msg);
        break;
      case 'claw':
        busy = !!msg.busy;
        $('dropBtn').classList.toggle('busy', busy);
        break;
      case 'state':
        applyState(msg);
        break;
      case 'full':
        joined = false;
        welcomed = false;
        failed('La sala está llena (máximo 8 jugadores) 😿');
        break;
    }
  }

  function setScore(score, pulse) {
    const el = $('myScore');
    el.textContent = score;
    if (pulse) {
      el.classList.remove('pulse');
      void el.offsetWidth;
      el.classList.add('pulse');
    }
  }

  function fx(msg) {
    if (msg.kind === 'grab') {
      toast('¡Lo agarraste! 🤞');
      vib(40);
    } else if (msg.kind === 'miss') {
      toast('Casi… 😿');
      vib([25, 40, 25]);
    } else if (msg.kind === 'slip') {
      toast('¡Se resbaló! 😱');
      vib(180);
    } else if (msg.kind === 'win') {
      toast(`¡Premio! +${msg.points} 🎉`, 'win');
      vib([60, 40, 60, 40, 180]);
      setTimeout(() => setScore($('myScore').textContent, true), 50);
    }
  }

  function fmt(s) {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function applyState(msg) {
    const prev = gameState;
    gameState = msg.state;
    if (msg.state === 'menu' || msg.state === 'waiting') {
      $('banner').textContent = 'Esperando partida ✿';
      overlay('⏳\nEsperando que empiece\nla partida…\n\nPuedes ir probando\nel movimiento 👇');
    } else if (msg.state === 'countdown') {
      $('banner').textContent = msg.theme ? `Temática: ${msg.theme}` : '¡Prepárate!';
      if (msg.time > 0) overlay(String(msg.time), true);
    } else if (msg.state === 'playing') {
      if (prev !== 'playing') {
        hideOverlay();
        toast('¡A jugar! 💖');
        vib(120);
      }
      $('banner').textContent = `⏱ ${fmt(msg.time)}`;
    } else if (msg.state === 'results') {
      $('banner').textContent = '¡Fin!';
      const medal = ['🥇', '🥈', '🥉'][msg.place - 1] || '🏁';
      overlay(`${medal}\nPuesto ${msg.place} de ${msg.total}\n⭐ ${msg.score}`);
      if (msg.place === 1) vib([100, 60, 100, 60, 300]);
    }
  }

  function onJoin() {
    myName = $('nameInput').value.trim().slice(0, 12) || randomName();
    save('garra-name', myName);
    room = sanitize($('codeInput').value);
    if (room.length !== 4) {
      $('joinMsg').textContent = 'Escribe el código de 4 letras que aparece en la pantalla';
      return;
    }
    $('joinBtn').disabled = true;
    if (needsPermission) askPermission();
    begin();
  }

  $('joinBtn').addEventListener('click', onJoin);
  $('nameInput').addEventListener('keydown', (e) => e.key === 'Enter' && onJoin());
  $('codeInput').addEventListener('keydown', (e) => e.key === 'Enter' && onJoin());
  $('permBtn').addEventListener('click', askPermission);

  $('nameBtn').addEventListener('click', () => {
    const name = (prompt('¿Cómo te llamas?', myName) || '').trim().slice(0, 12);
    if (!name || name === myName) return;
    myName = name;
    save('garra-name', myName);
    $('myName').textContent = myName;
    if (connected && conn) conn.send({ t: 'rename', name: myName });
  });

  $('overlay').addEventListener('pointerdown', () => {
    if (gameState === 'menu') hideOverlay();
  });

  $('dropBtn').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (sendDrop()) vib(15);
  });

  for (const [id, dir] of [['leftBtn', -1], ['rightBtn', 1]]) {
    const b = $(id);
    const on = (e) => {
      e.preventDefault();
      try {
        b.setPointerCapture(e.pointerId);
      } catch {}
      btnDir = dir;
      b.classList.add('on');
    };
    const off = () => {
      if (btnDir === dir) btnDir = 0;
      b.classList.remove('on');
    };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointercancel', off);
    b.addEventListener('lostpointercapture', off);
  }

  $('sensorBtn').addEventListener('click', () => {
    sensorOn = !sensorOn;
    save('garra-sensor', sensorOn ? 'on' : 'off');
    updateSensorBtn();
  });

  $('gestureBtn').addEventListener('click', () => {
    gestureOn = !gestureOn;
    save('garra-gesture', gestureOn ? 'on' : 'off');
    updateGestureBtn();
    toast(gestureOn ? 'Inclina al frente para bajar' : 'Gesto apagado');
  });

  $('calBtn').addEventListener('click', () => {
    if (!gotSensor) {
      toast('Sin sensor 😿');
      return;
    }
    neutral = raw;
    save('garra-neutral', String(neutral));
    toast('Centrado ✓');
  });

  document.addEventListener('pointerdown', keepAwake);
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !joined) return;
    keepAwake();
    if (!connected) connect();
  });

  setInterval(() => {
    if (!connected || !conn || !conn.open) return;
    const v = Math.round(currentTilt() * 100) / 100;
    const now = performance.now();
    if (Math.abs(v - lastSent) >= 0.03 || now - lastSentAt > 400) {
      try {
        conn.send({ t: 'tilt', v });
      } catch {}
      lastSent = v;
      lastSentAt = now;
    }
  }, 40);

  function loop() {
    const v = currentTilt();
    $('knob').style.left = 50 + v * 42 + '%';
    if (gotSensor) {
      $('tiltHint').textContent = !sensorOn
        ? 'Sensor apagado: usa las flechas ◀ ▶'
        : gestureOn
          ? 'Inclina ↔ para mover · al frente ⬇ para bajar'
          : 'Inclina el celular ↔';
    } else if (needsPermission && !$('permBtn').hidden) {
      $('tiltHint').textContent = 'Activa el movimiento o usa las flechas ◀ ▶';
    } else if (joined && performance.now() - joinedAt > 2000) {
      $('tiltHint').textContent = window.isSecureContext
        ? 'No detecto el sensor: usa las flechas ◀ ▶'
        : 'El sensor necesita https: usa las flechas ◀ ▶';
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  function boot() {
    if (typeof Peer === 'undefined') showJoinForm('No se pudo cargar el control. ¿Tienes internet?');
    else if (room.length === 4) begin();
    else showJoinForm('');
  }

  if (typeof Peer === 'undefined') {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    s.onload = boot;
    s.onerror = boot;
    document.head.appendChild(s);
  } else {
    boot();
  }
})();
