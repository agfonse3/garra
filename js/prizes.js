const COLORS = {
  pixcoin: ['#ffcc33'],
  pixheart: ['#ff4d6d'],
  pixgem: ['#3fd0ff', '#b56bff', '#3ddc84'],
  pixpotion: ['#b56bff', '#ff4d6d', '#3ddc84'],
  pixstar: ['#ffd23f'],
  dog: ['#c68b59', '#f3d2a2', '#8d6e63', '#ffffff', '#e8c07d'],
  bone: ['#fff8ec'],
  paw: ['#ff8a3d', '#2f80ed', '#8d6e63'],
  soccer: ['#ffffff'],
  basket: ['#ff8c2b'],
  tennis: ['#d7ef3a'],
  baseball: ['#ffffff'],
  medal: ['#ffcf3f', '#d9dde6', '#d08a4a'],
  planet: ['#ff9f68', '#6ec6ff', '#b28dff', '#3ddc84'],
  moon: ['#d9dde6'],
  ufo: ['#9ad0ff', '#3ddc84', '#ff6fa8'],
  ramen: ['#ff6b6b', '#ffffff', '#5b6cff'],
  sakura: ['#ffc0d9', '#ffd6e5', '#ffb1cc'],
  kitsune: ['#ffffff'],
  daruma: ['#e63946', '#ff7b54'],
  chibi: ['#ff7eb6', '#7ec8ff', '#b79cff', '#4a4a6a', '#ffcf5a'],
  ghost: ['#ffffff', '#ece6ff', '#dff6ff'],
  monster: ['#9be15d', '#b28dff', '#5ee6d6', '#ff9f68'],
  dino: ['#7bd389', '#5ec2e8', '#ffb3d1'],
  donut: ['#ff8fb1', '#8a5a44', '#ffffff', '#b28dff'],
  sun: ['#ffd23f'],
  robot: ['#c3cde0', '#8ecae6', '#ffb3c7'],
  chip: ['#2f6b4f', '#3a3f58'],
  gamepad: ['#b28dff', '#ff6fa8', '#4fb3ff', '#3fcf7a'],
  rocket: ['#ffffff', '#e9eefc'],
  battery: ['#3fcf7a', '#ffd166', '#4fb3ff'],
  briefcase: ['#a0673d', '#4a4a6a', '#5b8def'],
  mug: ['#ffffff', '#ffb627', '#5b8def', '#ff6fa8'],
  chart: ['#ffffff'],
  bulb: ['#ffe066'],
  trophy: ['#ffcf3f'],
  logo: ['#ff6fa8', '#4fb3ff', '#ffb627', '#3fcf7a', '#a77bff'],
  ball: ['#ff6fa8', '#6ec6ff', '#ffd166', '#8be38b', '#b28dff', '#ff9f68'],
  beach: ['#ff6fa8', '#6ec6ff', '#ffd166'],
  starball: ['#b28dff', '#6ec6ff', '#ff6fa8'],
  stripe: ['#8be38b', '#ff9f68', '#6ec6ff', '#ff6fa8'],
  bear: ['#c89f7a', '#e8b98f', '#ffb3d1', '#cdb4f0'],
  bunny: ['#ffffff', '#ffd6e8', '#e6dcff'],
  cat: ['#ffcf9e', '#dcdcec', '#ffe0ef', '#fff3c4'],
  frog: ['#a8e6a1', '#c2f0a0'],
  chick: ['#ffe066', '#fff09a'],
  heart: ['#ff8fb1', '#ffb3c7', '#e3a6ff'],
  star: ['#ffe066', '#ffd0a0', '#a6e9ff'],
  mochi: ['#ffe4ef', '#e1f7e3', '#fff1cf', '#ece3ff'],
  onigiri: ['#ffffff'],
  berry: ['#ff6b81', '#ff8a9a'],
};

const SMALL = new Set(['chick', 'berry', 'star', 'starball', 'sakura', 'sun', 'battery']);
const ACCENTS = ['#6ec6ff', '#b28dff', '#ff6fa8', '#3fcf7a', '#ffb627'];
const NO_ROTATE = new Set(['logo', 'rocket', 'pixcoin', 'pixheart', 'pixgem', 'pixpotion', 'pixstar', 'medal', 'ufo']);

const SPRITES = {
  pixcoin: [
    '..KKKK..',
    '.KMMMMK.',
    'KMWMMDMK',
    'KMWMMDMK',
    'KMWMMDMK',
    'KMWMMDMK',
    'KMMMMMMK',
    '.KMMMMK.',
    '..KKKK..',
  ],
  pixheart: [
    '.KK...KK.',
    'KMMK.KMMK',
    'KMWMKMMMK',
    'KMMMMMMMK',
    '.KMMMMMK.',
    '..KMMMK..',
    '...KMK...',
    '....K....',
  ],
  pixgem: [
    '..KKKKK..',
    '.KMWMMMK.',
    'KMWMMMMMK',
    'KMMMMMMDK',
    '.KMMMMDK.',
    '..KMMDK..',
    '...KMK...',
    '....K....',
  ],
  pixpotion: [
    '...KK...',
    '..KGGK..',
    '..KGGK..',
    '.KMMMMK.',
    'KMWMMMMK',
    'KMWMMMMK',
    'KMMMMMDK',
    '.KMMMDK.',
    '..KKKK..',
  ],
  pixstar: [
    '....K....',
    '...KMK...',
    '...KMK...',
    'KKKMMMKKK',
    'KMMMWMMMK',
    '.KMMMMMK.',
    '..KMMMK..',
    '.KMMKMMK.',
    '.KKK.KKK.',
  ],
};
const INK = '#3b2f4a';
const TAU = Math.PI * 2;

const pick = (arr) => arr[(Math.random() * arr.length) | 0];

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const target = amt < 0 ? 0 : 255;
  const a = Math.abs(amt);
  const mix = (v) => Math.round(v + (target - v) * a);
  return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

export function makePrize(theme, id, images = []) {
  const kind = pick(theme.kinds);
  const roll = Math.random();
  const golden = roll < 0.05;
  const rare = !golden && roll < 0.2;
  let r = 27 + Math.random() * 12;
  if (SMALL.has(kind)) r -= 3;
  if (kind === 'logo') r += 4;
  return {
    id, kind, r, m: r * r,
    x: 0, y: 0, vx: 0, vy: 0,
    angle: (Math.random() - 0.5) * 0.5, av: 0,
    held: null, lastOwner: null,
    color: golden ? '#ffd34d' : pick(COLORS[kind] || COLORS.ball),
    color2: pick(ACCENTS),
    img: kind === 'logo' && images.length ? pick(images) : null,
    plain: theme.faces === false,
    variant: (Math.random() * 3) | 0,
    golden, rare,
    points: golden ? 5 : rare ? 3 : 1,
    blink: Math.random() * 4,
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function tri(ctx, ax, ay, bx, by, cx, cy) {
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.lineTo(cx, cy);
  ctx.closePath();
}

function circ(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
}

function ell(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
}

export function heartPath(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.95);
  ctx.bezierCurveTo(-r * 1.25, r * 0.1, -r * 0.95, -r * 1.0, 0, -r * 0.45);
  ctx.bezierCurveTo(r * 0.95, -r * 1.0, r * 1.25, r * 0.1, 0, r * 0.95);
  ctx.closePath();
}

export function starPath(ctx, outer, inner, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

export function spark(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  starPath(ctx, s, s * 0.28, 4);
  ctx.fill();
  ctx.restore();
}

function shine(ctx, r, x = -0.38, y = -0.45) {
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ell(ctx, r * x, r * y, r * 0.22, r * 0.13, -0.6);
  ctx.fill();
}

function face(ctx, p, t, o = {}) {
  if (p.plain) return;
  const r = p.r;
  const ey = (o.y ?? -0.05) * r;
  const ex = (o.ex ?? 0.34) * r;
  const er = Math.max(1.8, r * (o.er ?? 0.095));
  const blink = (t + p.blink) % 4.3 < 0.13;
  if (o.eyes !== false) {
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    if (blink) {
      ctx.lineWidth = Math.max(1.6, r * 0.06);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(s * ex, ey + er * 0.4, er * 0.9, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
    } else {
      for (const s of [-1, 1]) {
        ctx.fillStyle = INK;
        circ(ctx, s * ex, ey, er);
        ctx.fill();
        ctx.fillStyle = '#fff';
        circ(ctx, s * ex - er * 0.35, ey - er * 0.38, er * 0.38);
        ctx.fill();
      }
    }
  }
  ctx.fillStyle = 'rgba(255,105,150,.42)';
  for (const s of [-1, 1]) {
    ell(ctx, s * (ex + er * 1.5), ey + r * (o.blushDy ?? 0.2), r * 0.13, r * 0.08);
    ctx.fill();
  }
  const mouth = o.mouth || 'w';
  if (mouth === 'none') return;
  const my = o.mouthY != null ? o.mouthY * r : ey + r * 0.2;
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = Math.max(1.4, r * 0.05);
  const mw = r * 0.07;
  ctx.beginPath();
  if (mouth === 'w') {
    ctx.arc(-mw, my, mw, 0, Math.PI);
    ctx.moveTo(mw * 2, my);
    ctx.arc(mw, my, mw, 0, Math.PI);
    ctx.stroke();
  } else if (mouth === 'smile') {
    ctx.arc(0, my - r * 0.08, r * 0.16, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  } else {
    circ(ctx, 0, my, r * 0.06);
    ctx.fill();
  }
}

function gradientBall(ctx, p) {
  const r = p.r;
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  g.addColorStop(0, shade(p.color, 0.55));
  g.addColorStop(1, p.color);
  ctx.fillStyle = g;
  circ(ctx, 0, 0, r);
  ctx.fill();
}

const DRAW = {
  ball(ctx, p, t) {
    gradientBall(ctx, p);
    ctx.stroke();
    shine(ctx, p.r);
    face(ctx, p, t, { y: 0.02 });
  },
  beach(ctx, p) {
    const r = p.r;
    const third = p.color === '#6ec6ff' ? '#ffd166' : '#6ec6ff';
    const cols = [p.color, '#ffffff', third];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = cols[i % 3];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
      ctx.closePath();
      ctx.fill();
    }
    circ(ctx, 0, 0, r);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    circ(ctx, 0, 0, r * 0.18);
    ctx.fill();
    ctx.stroke();
    shine(ctx, r);
  },
  starball(ctx, p) {
    gradientBall(ctx, p);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    starPath(ctx, p.r * 0.58, p.r * 0.26);
    ctx.fill();
    ctx.stroke();
    shine(ctx, p.r);
  },
  stripe(ctx, p, t) {
    const r = p.r;
    gradientBall(ctx, p);
    ctx.save();
    circ(ctx, 0, 0, r);
    ctx.clip();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-r, -r * 0.3, r * 2, r * 0.6);
    ctx.restore();
    circ(ctx, 0, 0, r);
    ctx.stroke();
    shine(ctx, r);
    face(ctx, p, t, { y: -0.06, er: 0.08, mouthY: 0.12 });
  },
  bear(ctx, p, t) {
    const r = p.r;
    for (const s of [-1, 1]) {
      ctx.fillStyle = p.color;
      circ(ctx, s * r * 0.62, -r * 0.62, r * 0.34);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shade(p.color, 0.4);
      circ(ctx, s * r * 0.62, -r * 0.62, r * 0.17);
      ctx.fill();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shade(p.color, 0.45);
    ell(ctx, 0, r * 0.3, r * 0.34, r * 0.24);
    ctx.fill();
    ctx.fillStyle = INK;
    ell(ctx, 0, r * 0.2, r * 0.1, r * 0.07);
    ctx.fill();
    face(ctx, p, t, { y: -0.1, mouthY: 0.34, blushDy: 0.22 });
  },
  bunny(ctx, p, t) {
    const r = p.r;
    for (const s of [-1, 1]) {
      ctx.fillStyle = p.color;
      ell(ctx, s * r * 0.36, -r * 0.95, r * 0.22, r * 0.55, s * 0.18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffb6cf';
      ell(ctx, s * r * 0.37, -r * 0.92, r * 0.1, r * 0.38, s * 0.18);
      ctx.fill();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    face(ctx, p, t);
  },
  cat(ctx, p, t) {
    const r = p.r;
    for (const s of [-1, 1]) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(s * r * 0.88, -r * 0.3);
      ctx.lineTo(s * r * 0.72, -r * 1.08);
      ctx.lineTo(s * r * 0.22, -r * 0.84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffb6cf';
      ctx.beginPath();
      ctx.moveTo(s * r * 0.74, -r * 0.5);
      ctx.lineTo(s * r * 0.68, -r * 0.9);
      ctx.lineTo(s * r * 0.4, -r * 0.78);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * r * 0.58, r * 0.16);
      ctx.lineTo(s * r * 1.02, r * 0.08);
      ctx.moveTo(s * r * 0.58, r * 0.27);
      ctx.lineTo(s * r * 1.0, r * 0.33);
      ctx.stroke();
    }
    face(ctx, p, t);
  },
  frog(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    const blink = (t + p.blink) % 4.3 < 0.13;
    for (const s of [-1, 1]) {
      ctx.fillStyle = p.color;
      circ(ctx, s * r * 0.45, -r * 0.68, r * 0.3);
      ctx.fill();
      ctx.stroke();
      if (blink) continue;
      ctx.fillStyle = '#fff';
      circ(ctx, s * r * 0.45, -r * 0.7, r * 0.2);
      ctx.fill();
      ctx.fillStyle = INK;
      circ(ctx, s * r * 0.45, -r * 0.66, r * 0.1);
      ctx.fill();
    }
    face(ctx, p, t, { eyes: false, ex: 0.42, y: 0, mouth: 'smile', mouthY: 0.22, blushDy: 0.12 });
  },
  chick(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    for (let i = -1; i <= 1; i++) {
      ell(ctx, i * r * 0.16, -r * 0.98, r * 0.08, r * 0.2, i * 0.45);
      ctx.fill();
      ctx.stroke();
    }
    for (const s of [-1, 1]) {
      ctx.fillStyle = shade(p.color, -0.08);
      ell(ctx, s * r * 0.92, r * 0.25, r * 0.18, r * 0.3, -s * 0.5);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath();
    ctx.moveTo(-r * 0.13, r * 0.06);
    ctx.lineTo(r * 0.13, r * 0.06);
    ctx.lineTo(0, r * 0.26);
    ctx.closePath();
    ctx.fill();
    face(ctx, p, t, { y: -0.14, mouth: 'none', blushDy: 0.24 });
  },
  heart(ctx, p, t) {
    ctx.fillStyle = p.color;
    heartPath(ctx, p.r);
    ctx.fill();
    ctx.stroke();
    shine(ctx, p.r, -0.48, -0.4);
    face(ctx, p, t, { y: -0.08, ex: 0.3 });
  },
  star(ctx, p, t) {
    ctx.fillStyle = p.color;
    starPath(ctx, p.r * 1.12, p.r * 0.6);
    ctx.fill();
    ctx.stroke();
    face(ctx, p, t, { y: 0.04, ex: 0.25, er: 0.085, mouthY: 0.24, blushDy: 0.16 });
  },
  mochi(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    ell(ctx, 0, r * 0.08, r * 1.05, r * 0.86);
    ctx.fill();
    ctx.stroke();
    shine(ctx, r, -0.45, -0.3);
    face(ctx, p, t, { y: 0.04 });
  },
  onigiri(ctx, p, t) {
    const r = p.r;
    const path = () => {
      const rad = r * 0.32;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.82);
      ctx.arcTo(r * 1.02, r * 0.82, 0, -r * 1.02, rad);
      ctx.arcTo(0, -r * 1.02, -r * 1.02, r * 0.82, rad);
      ctx.arcTo(-r * 1.02, r * 0.82, r * 1.02, r * 0.82, rad);
      ctx.closePath();
    };
    ctx.fillStyle = p.color;
    path();
    ctx.fill();
    ctx.save();
    path();
    ctx.clip();
    ctx.fillStyle = '#2e4a3c';
    ctx.fillRect(-r * 0.42, r * 0.36, r * 0.84, r * 0.7);
    ctx.restore();
    path();
    ctx.stroke();
    face(ctx, p, t, { y: -0.02, ex: 0.3, mouthY: 0.18, blushDy: 0.16 });
  },
  berry(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, r);
    ctx.bezierCurveTo(-r * 1.1, r * 0.5, -r * 1.05, -r * 0.85, 0, -r * 0.7);
    ctx.bezierCurveTo(r * 1.05, -r * 0.85, r * 1.1, r * 0.5, 0, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    for (const [sx, sy] of [[-0.62, 0.15], [0.62, 0.15], [-0.3, 0.62], [0.3, 0.62], [0, 0.8], [-0.6, -0.35], [0.6, -0.35]]) {
      ell(ctx, sx * r, sy * r, r * 0.045, r * 0.07);
      ctx.fill();
    }
    ctx.fillStyle = '#5cc46a';
    ctx.strokeStyle = '#2f7a3b';
    ctx.lineWidth = 1.5;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ell(ctx, Math.sin(a) * r * 0.32, -r * 0.78 - Math.cos(a) * r * 0.06, r * 0.11, r * 0.24, a);
      ctx.fill();
      ctx.stroke();
    }
    face(ctx, p, t, { y: -0.08, ex: 0.3, mouthY: 0.18, blushDy: 0.18 });
  },
};

Object.assign(DRAW, {
  ramen(ctx, p, t) {
    const r = p.r;
    const outline = ctx.strokeStyle;
    ctx.fillStyle = '#ffe7a8';
    ell(ctx, 0, -r * 0.08, r * 0.92, r * 0.24);
    ctx.fill();
    ctx.strokeStyle = '#a0673d';
    ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, -r * 0.1);
    ctx.lineTo(r * 0.72, -r * 1.05);
    ctx.moveTo(r * 0.1, -r * 0.08);
    ctx.lineTo(r * 0.95, -r * 0.88);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ell(ctx, -r * 0.38, -r * 0.2, r * 0.24, r * 0.16);
    ctx.fill();
    ctx.fillStyle = '#ffb627';
    circ(ctx, -r * 0.38, -r * 0.2, r * 0.09);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    circ(ctx, r * 0.28, -r * 0.18, r * 0.16);
    ctx.fill();
    ctx.strokeStyle = '#ff6fa8';
    ctx.lineWidth = Math.max(1.5, r * 0.05);
    ctx.beginPath();
    ctx.arc(r * 0.28, -r * 0.18, r * 0.08, 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(2, r * 0.08);
    const bowl = () => {
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.05);
      ctx.lineTo(r, -r * 0.05);
      ctx.arc(0, -r * 0.05, r, 0, Math.PI);
      ctx.closePath();
    };
    ctx.fillStyle = p.color;
    bowl();
    ctx.fill();
    ctx.save();
    bowl();
    ctx.clip();
    ctx.fillStyle = p.color === '#ffffff' ? '#ff6b6b' : 'rgba(255,255,255,.75)';
    ctx.fillRect(-r, r * 0.08, r * 2, r * 0.1);
    ctx.restore();
    bowl();
    ctx.stroke();
    face(ctx, p, t, { y: 0.36, ex: 0.3, mouthY: 0.56, blushDy: 0.14 });
  },
  sakura(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * TAU) / 5);
      ell(ctx, 0, -r * 0.52, r * 0.38, r * 0.54);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r * 0.5);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    circ(ctx, 0, 0, r * 0.3);
    ctx.fill();
    face(ctx, p, t, { ex: 0.13, er: 0.05, y: -0.04, mouthY: 0.1, blushDy: 0.1 });
  },
  kitsune(ctx, p) {
    const r = p.r;
    const red = '#e63946';
    for (const s of [-1, 1]) {
      ctx.fillStyle = p.color;
      tri(ctx, s * r * 0.8, -r * 0.15, s * r * 0.62, -r * 1.05, s * r * 0.12, -r * 0.62);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = red;
      tri(ctx, s * r * 0.64, -r * 0.32, s * r * 0.58, -r * 0.84, s * r * 0.32, -r * 0.6);
      ctx.fill();
    }
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.98);
    ctx.bezierCurveTo(-r * 0.55, r * 0.9, -r * 0.95, r * 0.2, -r * 0.85, -r * 0.25);
    ctx.bezierCurveTo(-r * 0.7, -r * 0.78, r * 0.7, -r * 0.78, r * 0.85, -r * 0.25);
    ctx.bezierCurveTo(r * 0.95, r * 0.2, r * 0.55, r * 0.9, 0, r * 0.98);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = red;
    ctx.lineWidth = Math.max(2, r * 0.09);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * r * 0.58, -r * 0.02);
      ctx.quadraticCurveTo(s * r * 0.38, -r * 0.24, s * r * 0.16, -r * 0.08);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * r * 0.5, r * 0.22);
      ctx.lineTo(s * r * 0.8, r * 0.18);
      ctx.moveTo(s * r * 0.5, r * 0.34);
      ctx.lineTo(s * r * 0.76, r * 0.38);
      ctx.stroke();
    }
    ctx.fillStyle = red;
    ell(ctx, 0, -r * 0.45, r * 0.07, r * 0.15);
    ctx.fill();
    ctx.fillStyle = INK;
    ell(ctx, 0, r * 0.6, r * 0.09, r * 0.06);
    ctx.fill();
  },
  daruma(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    ell(ctx, 0, 0, r * 0.96, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3e0';
    ell(ctx, 0, -r * 0.18, r * 0.62, r * 0.5);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = Math.max(2, r * 0.08);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * r * 0.28, r * 0.62, r * 0.22, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(2, r * 0.09);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * r * 0.12, -r * 0.52);
      ctx.quadraticCurveTo(s * r * 0.3, -r * 0.62, s * r * 0.46, -r * 0.48);
      ctx.stroke();
    }
    face(ctx, p, t, { y: -0.24, ex: 0.27, er: 0.11, mouthY: 0.04, blushDy: 0.16 });
  },
  chibi(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    circ(ctx, 0, -r * 0.04, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe2cc';
    ell(ctx, 0, r * 0.14, r * 0.78, r * 0.7);
    ctx.fill();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, -r * 0.05);
    ctx.quadraticCurveTo(0, -r * 1.25, r * 0.92, -r * 0.05);
    ctx.lineTo(r * 0.62, -r * 0.22);
    ctx.lineTo(r * 0.44, r * 0.04);
    ctx.lineTo(r * 0.22, -r * 0.24);
    ctx.lineTo(0, r * 0.02);
    ctx.lineTo(-r * 0.22, -r * 0.24);
    ctx.lineTo(-r * 0.44, r * 0.04);
    ctx.lineTo(-r * 0.62, -r * 0.22);
    ctx.closePath();
    ctx.fill();
    const blink = (t + p.blink) % 4.3 < 0.13;
    for (const s of [-1, 1]) {
      const ex = s * r * 0.32;
      const ey = r * 0.26;
      if (blink) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(1.6, r * 0.06);
        ctx.beginPath();
        ctx.arc(ex, ey, r * 0.12, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        continue;
      }
      ctx.fillStyle = INK;
      ell(ctx, ex, ey, r * 0.14, r * 0.19);
      ctx.fill();
      ctx.fillStyle = p.color2;
      ell(ctx, ex, ey + r * 0.05, r * 0.1, r * 0.12);
      ctx.fill();
      ctx.fillStyle = '#fff';
      circ(ctx, ex - r * 0.05, ey - r * 0.07, r * 0.055);
      ctx.fill();
      circ(ctx, ex + r * 0.05, ey + r * 0.08, r * 0.028);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,105,150,.42)';
    for (const s of [-1, 1]) {
      ell(ctx, s * r * 0.52, r * 0.48, r * 0.12, r * 0.07);
      ctx.fill();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.4, r * 0.05);
    ctx.beginPath();
    ctx.arc(0, r * 0.46, r * 0.08, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  },
  ghost(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, r * 0.9);
    ctx.lineTo(-r * 0.9, -r * 0.05);
    ctx.arc(0, -r * 0.05, r * 0.9, Math.PI, 0);
    ctx.lineTo(r * 0.9, r * 0.9);
    for (let i = 0; i < 3; i++) {
      const x0 = r * 0.9 - i * r * 0.6;
      ctx.quadraticCurveTo(x0 - r * 0.3, r * 0.55, x0 - r * 0.6, r * 0.9);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    face(ctx, p, t, { y: -0.12, mouth: 'o', mouthY: 0.2 });
  },
  monster(ctx, p, t) {
    const r = p.r;
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#fff6d6';
      tri(ctx, s * r * 0.3, -r * 0.82, s * r * 0.62, -r * 1.22, s * r * 0.72, -r * 0.66);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    const blink = (t + p.blink) % 4.3 < 0.13;
    if (blink) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, -r * 0.18);
      ctx.lineTo(r * 0.3, -r * 0.18);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fff';
      circ(ctx, 0, -r * 0.18, r * 0.38);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.color2;
      circ(ctx, 0, -r * 0.12, r * 0.2);
      ctx.fill();
      ctx.fillStyle = INK;
      circ(ctx, 0, -r * 0.12, r * 0.1);
      ctx.fill();
      ctx.fillStyle = '#fff';
      circ(ctx, -r * 0.05, -r * 0.17, r * 0.04);
      ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, r * 0.32, r * 0.32, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    for (const s of [-1, 1]) {
      tri(ctx, s * r * 0.22, r * 0.32, s * r * 0.08, r * 0.32, s * r * 0.15, r * 0.45);
      ctx.fill();
    }
  },
  dino(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = shade(p.color, -0.18);
    for (const a of [-2.5, -2.05, -1.6, -1.15]) {
      tri(
        ctx,
        Math.cos(a - 0.2) * r * 0.9, Math.sin(a - 0.2) * r * 0.9,
        Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3,
        Math.cos(a + 0.2) * r * 0.9, Math.sin(a + 0.2) * r * 0.9
      );
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shade(p.color, 0.45);
    ell(ctx, 0, r * 0.4, r * 0.52, r * 0.42);
    ctx.fill();
    face(ctx, p, t, { y: -0.12, mouth: 'smile', mouthY: 0.18 });
  },
  donut(ctx, p) {
    const r = p.r;
    ctx.fillStyle = '#e0a96d';
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * TAU;
      const rad = r * (0.8 + 0.07 * Math.sin(a * 8));
      if (i) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    const cols = ['#ffffff', '#ffd166', '#6ec6ff', '#3fcf7a', '#ff6fa8'];
    ctx.lineWidth = Math.max(2, r * 0.07);
    for (let i = 0; i < 12; i++) {
      const a = i * 0.53 + 0.3;
      const rad = r * (0.48 + (i % 3) * 0.1);
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      ctx.strokeStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a * 3) * r * 0.06, y - Math.sin(a * 3) * r * 0.06);
      ctx.lineTo(x + Math.cos(a * 3) * r * 0.06, y + Math.sin(a * 3) * r * 0.06);
      ctx.stroke();
    }
    ctx.strokeStyle = shade('#e0a96d', -0.45);
    ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.fillStyle = '#fff8e8';
    circ(ctx, 0, 0, r * 0.26);
    ctx.fill();
    ctx.stroke();
  },
  sun(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = '#ffb627';
    for (let i = 0; i < 10; i++) {
      ctx.save();
      ctx.rotate((i * TAU) / 10 + t * 0.4);
      tri(ctx, -r * 0.16, -r * 0.78, r * 0.16, -r * 0.78, 0, -r * 1.18);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r * 0.84);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    for (const s of [-1, 1]) {
      ell(ctx, s * r * 0.3, -r * 0.12, r * 0.24, r * 0.17);
      ctx.fill();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(2, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, -r * 0.15);
    ctx.lineTo(r * 0.08, -r * 0.15);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    for (const s of [-1, 1]) {
      ell(ctx, s * r * 0.3 - r * 0.08, -r * 0.18, r * 0.06, r * 0.04, -0.5);
      ctx.fill();
    }
    face(ctx, p, t, { eyes: false, y: -0.12, ex: 0.32, mouth: 'smile', mouthY: 0.32, blushDy: 0.24 });
  },
  robot(ctx, p, t) {
    const r = p.r;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.75);
    ctx.lineTo(0, -r * 1.02);
    ctx.stroke();
    ctx.fillStyle = '#ff6fa8';
    circ(ctx, 0, -r * 1.08, r * 0.11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shade(p.color, -0.2);
    for (const s of [-1, 1]) {
      rr(ctx, s > 0 ? r * 0.8 : -r * 0.98, -r * 0.22, r * 0.18, r * 0.44, r * 0.06);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = p.color;
    rr(ctx, -r * 0.85, -r * 0.75, r * 1.7, r * 1.5, r * 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#22304a';
    rr(ctx, -r * 0.62, -r * 0.48, r * 1.24, r * 0.88, r * 0.2);
    ctx.fill();
    ctx.fillStyle = '#5ef2ff';
    const blink = (t + p.blink) % 4.3 < 0.13;
    for (const s of [-1, 1]) {
      if (blink) ctx.fillRect(s * r * 0.3 - r * 0.1, -r * 0.1, r * 0.2, r * 0.05);
      else rr(ctx, s * r * 0.3 - r * 0.1, -r * 0.28, r * 0.2, r * 0.28, r * 0.08), ctx.fill();
    }
    ctx.strokeStyle = '#5ef2ff';
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r * 0.14, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,170,.5)';
    for (const s of [-1, 1]) {
      ell(ctx, s * r * 0.48, r * 0.2, r * 0.1, r * 0.06);
      ctx.fill();
    }
  },
  chip(ctx, p, t) {
    const r = p.r;
    const outline = ctx.strokeStyle;
    ctx.strokeStyle = '#c9ced9';
    ctx.lineWidth = Math.max(2, r * 0.09);
    for (const k of [-0.45, -0.15, 0.15, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(k * r, -r * 0.98);
      ctx.lineTo(k * r, r * 0.98);
      ctx.moveTo(-r * 0.98, k * r);
      ctx.lineTo(r * 0.98, k * r);
      ctx.stroke();
    }
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.fillStyle = p.color;
    rr(ctx, -r * 0.72, -r * 0.72, r * 1.44, r * 1.44, r * 0.16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcf3f';
    rr(ctx, -r * 0.42, -r * 0.42, r * 0.84, r * 0.84, r * 0.1);
    ctx.fill();
    face(ctx, p, t, { ex: 0.17, er: 0.06, y: -0.06, mouthY: 0.12, blushDy: 0.12 });
  },
  gamepad(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = p.color;
    for (const s of [-1, 1]) {
      circ(ctx, s * r * 0.6, r * 0.22, r * 0.42);
      ctx.fill();
      ctx.stroke();
    }
    rr(ctx, -r, -r * 0.5, r * 2, r * 0.95, r * 0.45);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillRect(-r * 0.8, -r * 0.1, r * 0.46, r * 0.15);
    ctx.fillRect(-r * 0.645, -r * 0.255, r * 0.15, r * 0.46);
    for (const [bx, by, c] of [[0.6, -0.22, '#ffd166'], [0.78, -0.04, '#3fcf7a'], [0.6, 0.14, '#6ec6ff'], [0.42, -0.04, '#ff6b6b']]) {
      ctx.fillStyle = c;
      circ(ctx, bx * r, by * r, r * 0.09);
      ctx.fill();
    }
    face(ctx, p, t, { ex: 0.12, er: 0.055, y: -0.12, mouthY: 0.04, blushDy: 0.1 });
  },
  rocket(ctx, p, t) {
    const r = p.r;
    ctx.rotate(0.5);
    const flick = 1 + 0.15 * Math.sin(t * 30 + p.blink);
    ctx.fillStyle = '#ffb627';
    tri(ctx, -r * 0.24, r * 0.66, r * 0.24, r * 0.66, 0, r * (0.66 + 0.5 * flick));
    ctx.fill();
    ctx.fillStyle = '#ff5d5d';
    for (const s of [-1, 1]) {
      tri(ctx, s * r * 0.3, r * 0.15, s * r * 0.66, r * 0.78, s * r * 0.28, r * 0.64);
      ctx.fill();
      ctx.stroke();
    }
    const body = () => ell(ctx, 0, 0, r * 0.44, r * 0.88);
    ctx.fillStyle = p.color;
    body();
    ctx.fill();
    ctx.save();
    body();
    ctx.clip();
    ctx.fillStyle = '#ff5d5d';
    ctx.fillRect(-r * 0.5, -r, r, r * 0.42);
    ctx.restore();
    body();
    ctx.stroke();
    ctx.fillStyle = '#6ec6ff';
    circ(ctx, 0, -r * 0.08, r * 0.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    circ(ctx, -r * 0.06, -r * 0.14, r * 0.06);
    ctx.fill();
  },
  battery(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = '#c9ced9';
    rr(ctx, -r * 0.22, -r * 1.02, r * 0.44, r * 0.22, r * 0.06);
    ctx.fill();
    ctx.stroke();
    const body = () => rr(ctx, -r * 0.62, -r * 0.85, r * 1.24, r * 1.8, r * 0.22);
    ctx.fillStyle = '#ffffff';
    body();
    ctx.fill();
    ctx.save();
    body();
    ctx.clip();
    ctx.fillStyle = p.color;
    ctx.fillRect(-r * 0.7, -r * 0.1, r * 1.4, r * 1.1);
    ctx.restore();
    body();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(r * 0.08, r * 0.0);
    ctx.lineTo(-r * 0.2, r * 0.45);
    ctx.lineTo(r * 0.02, r * 0.45);
    ctx.lineTo(-r * 0.08, r * 0.82);
    ctx.lineTo(r * 0.22, r * 0.32);
    ctx.lineTo(0, r * 0.32);
    ctx.closePath();
    ctx.fill();
    face(ctx, p, t, { y: -0.52, ex: 0.26, er: 0.08, mouthY: -0.34, blushDy: 0.12 });
  },
  briefcase(ctx, p, t) {
    const r = p.r;
    const outline = ctx.strokeStyle;
    ctx.lineWidth = Math.max(3, r * 0.14);
    rr(ctx, -r * 0.32, -r * 0.88, r * 0.64, r * 0.45, r * 0.14);
    ctx.stroke();
    ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.fillStyle = p.color;
    rr(ctx, -r, -r * 0.55, r * 2, r * 1.3, r * 0.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shade(p.color, -0.22);
    ctx.fillRect(-r * 0.96, -r * 0.16, r * 1.92, r * 0.1);
    ctx.fillStyle = '#ffcf3f';
    rr(ctx, -r * 0.15, -r * 0.24, r * 0.3, r * 0.24, r * 0.06);
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.stroke();
    face(ctx, p, t, { y: 0.26, ex: 0.36, mouthY: 0.48, blushDy: 0.12 });
  },
  mug(ctx, p, t) {
    const r = p.r;
    const outline = ctx.strokeStyle;
    ctx.lineWidth = Math.max(4, r * 0.24);
    ctx.beginPath();
    ctx.arc(r * 0.72, r * 0.12, r * 0.3, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(2, r * 0.12);
    ctx.stroke();
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.fillStyle = p.color;
    rr(ctx, -r * 0.75, -r * 0.6, r * 1.5, r * 1.5, r * 0.26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a4a2e';
    ell(ctx, 0, -r * 0.6, r * 0.74, r * 0.16);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(150,140,180,.75)';
    ctx.lineWidth = Math.max(2, r * 0.06);
    for (const k of [-0.25, 0.2]) {
      const x = k * r;
      const off = Math.sin(t * 3 + k * 5) * r * 0.06;
      ctx.beginPath();
      ctx.moveTo(x, -r * 0.82);
      ctx.quadraticCurveTo(x + r * 0.15 + off, -r * 0.98, x, -r * 1.12);
      ctx.quadraticCurveTo(x - r * 0.15 - off, -r * 1.26, x, -r * 1.38);
      ctx.stroke();
    }
    face(ctx, p, t, { y: 0.08, mouthY: 0.32, blushDy: 0.14 });
  },
  chart(ctx, p) {
    const r = p.r;
    ctx.fillStyle = p.color;
    rr(ctx, -r * 0.85, -r * 0.85, r * 1.7, r * 1.7, r * 0.22);
    ctx.fill();
    ctx.stroke();
    const bars = [[-0.55, 0.45, '#ff6fa8'], [-0.15, 0.75, '#ffb627'], [0.25, 1.05, '#3fcf7a']];
    for (const [x, h, c] of bars) {
      ctx.fillStyle = c;
      rr(ctx, x * r, r * 0.62 - h * r, r * 0.3, h * r, r * 0.06);
      ctx.fill();
    }
    ctx.strokeStyle = '#5b8def';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, r * 0.05);
    ctx.lineTo(-r * 0.18, -r * 0.22);
    ctx.lineTo(r * 0.1, -r * 0.08);
    ctx.lineTo(r * 0.55, -r * 0.55);
    ctx.stroke();
    ctx.fillStyle = '#5b8def';
    tri(ctx, r * 0.68, -r * 0.7, r * 0.34, -r * 0.6, r * 0.6, -r * 0.36);
    ctx.fill();
  },
  bulb(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = '#b8c0d8';
    rr(ctx, -r * 0.3, r * 0.5, r * 0.6, r * 0.42, r * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.color;
    circ(ctx, 0, -r * 0.12, r * 0.8);
    ctx.fill();
    ctx.stroke();
    shine(ctx, r, -0.4, -0.5);
    face(ctx, p, t, { y: -0.12, mouthY: 0.12 });
  },
  trophy(ctx, p) {
    const r = p.r;
    const outline = ctx.strokeStyle;
    ctx.lineWidth = Math.max(4, r * 0.2);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * r * 0.64, -r * 0.42, r * 0.26, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(2, r * 0.1);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * r * 0.64, -r * 0.42, r * 0.26, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.fillStyle = p.color;
    ctx.fillRect(-r * 0.1, r * 0.25, r * 0.2, r * 0.38);
    rr(ctx, -r * 0.48, r * 0.58, r * 0.96, r * 0.32, r * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.82);
    ctx.lineTo(r * 0.78, -r * 0.82);
    ctx.quadraticCurveTo(r * 0.72, r * 0.25, 0, r * 0.32);
    ctx.quadraticCurveTo(-r * 0.72, r * 0.25, -r * 0.78, -r * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(0, -r * 0.35);
    ctx.fillStyle = '#fff6c4';
    starPath(ctx, r * 0.28, r * 0.13);
    ctx.fill();
    ctx.restore();
  },
  logo(ctx, p) {
    const r = p.r;
    ctx.fillStyle = '#ffffff';
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.stroke();
    const img = p.img;
    if (img && img.complete && img.naturalWidth) {
      ctx.save();
      circ(ctx, 0, 0, r * 0.84);
      ctx.clip();
      const box = r * 1.45;
      const k = Math.min(box / img.naturalWidth, box / img.naturalHeight);
      const w = img.naturalWidth * k;
      const h = img.naturalHeight * k;
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
    } else {
      ctx.fillStyle = p.color;
      starPath(ctx, r * 0.5, r * 0.24);
      ctx.fill();
    }
    shine(ctx, r, -0.45, -0.55);
  },
});

function pixel(ctx, p) {
  const rows = SPRITES[p.kind];
  const cols = rows[0].length;
  const cell = (p.r * 2 * 0.95) / Math.max(cols, rows.length);
  const ox = (-cols * cell) / 2;
  const oy = (-rows.length * cell) / 2;
  const map = { K: '#1b1b2f', M: p.color, D: shade(p.color, -0.3), W: '#ffffff', G: '#cfe8ff' };
  rows.forEach((row, y) => {
    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      ctx.fillStyle = map[ch];
      ctx.fillRect(ox + x * cell, oy + y * cell, cell + 0.6, cell + 0.6);
    }
  });
}

function pentagon(ctx, cx, cy, rad, rot) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = rot + (i * TAU) / 5;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

Object.assign(DRAW, {
  pixcoin: pixel,
  pixheart: pixel,
  pixgem: pixel,
  pixpotion: pixel,
  pixstar: pixel,
  dog(ctx, p, t) {
    const r = p.r;
    const ear = p.color === '#ffffff' ? '#8d6e63' : shade(p.color, -0.3);
    ctx.fillStyle = ear;
    for (const s of [-1, 1]) {
      if (p.variant === 0) ell(ctx, s * r * 0.86, -r * 0.02, r * 0.28, r * 0.56, s * 0.35);
      else if (p.variant === 1) tri(ctx, s * r * 0.88, -r * 0.25, s * r * 0.76, -r * 1.08, s * r * 0.24, -r * 0.8);
      else circ(ctx, s * r * 0.7, -r * 0.72, r * 0.3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    if (p.variant !== 1) {
      ctx.fillStyle = ear;
      ell(ctx, -r * 0.38, -r * 0.32, r * 0.3, r * 0.26, -0.3);
      ctx.fill();
    }
    ctx.fillStyle = p.color === '#ffffff' ? '#fff3e0' : shade(p.color, 0.5);
    ell(ctx, 0, r * 0.34, r * 0.44, r * 0.32);
    ctx.fill();
    ctx.fillStyle = '#ff7a9a';
    ell(ctx, 0, r * 0.56, r * 0.1, r * 0.13);
    ctx.fill();
    ctx.fillStyle = INK;
    ell(ctx, 0, r * 0.2, r * 0.15, r * 0.1);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.5, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.28);
    ctx.lineTo(0, r * 0.4);
    ctx.arc(-r * 0.1, r * 0.4, r * 0.1, 0, Math.PI * 0.8);
    ctx.moveTo(0, r * 0.4);
    ctx.arc(r * 0.1, r * 0.4, r * 0.1, Math.PI, Math.PI * 0.2, true);
    ctx.stroke();
    face(ctx, p, t, { y: -0.16, ex: 0.32, mouth: 'none', blushDy: 0.3 });
  },
  bone(ctx, p) {
    const r = p.r;
    ctx.rotate(-0.4);
    ctx.fillStyle = p.color;
    for (const s of [-1, 1]) {
      for (const v of [-1, 1]) {
        circ(ctx, s * r * 0.72, v * r * 0.24, r * 0.27);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.fillRect(-r * 0.72, -r * 0.2, r * 1.44, r * 0.4);
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.2);
    ctx.lineTo(r * 0.5, -r * 0.2);
    ctx.moveTo(-r * 0.5, r * 0.2);
    ctx.lineTo(r * 0.5, r * 0.2);
    ctx.stroke();
  },
  paw(ctx, p) {
    const r = p.r;
    ctx.fillStyle = p.color;
    ell(ctx, 0, r * 0.28, r * 0.52, r * 0.42);
    ctx.fill();
    ctx.stroke();
    for (const [x, y] of [[-0.66, -0.2], [-0.26, -0.62], [0.26, -0.62], [0.66, -0.2]]) {
      ell(ctx, x * r, y * r, r * 0.2, r * 0.26, x * 0.5);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ell(ctx, -r * 0.15, r * 0.15, r * 0.18, r * 0.1, -0.4);
    ctx.fill();
  },
  soccer(ctx, p) {
    const r = p.r;
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.save();
    circ(ctx, 0, 0, r);
    ctx.clip();
    ctx.fillStyle = '#1b1b2f';
    pentagon(ctx, 0, 0, r * 0.34, -Math.PI / 2);
    ctx.fill();
    ctx.strokeStyle = '#1b1b2f';
    ctx.lineWidth = Math.max(1.5, r * 0.05);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34);
      ctx.lineTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
      ctx.stroke();
      pentagon(ctx, Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, r * 0.3, a + Math.PI);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#555c70';
    circ(ctx, 0, 0, r);
    ctx.stroke();
    shine(ctx, r);
  },
  basket(ctx, p) {
    const r = p.r;
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    g.addColorStop(0, shade(p.color, 0.35));
    g.addColorStop(1, p.color);
    ctx.fillStyle = g;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.save();
    circ(ctx, 0, 0, r);
    ctx.clip();
    ctx.strokeStyle = '#3a1f0f';
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * r * 1.25, 0, r * 0.95, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#3a1f0f';
    circ(ctx, 0, 0, r);
    ctx.stroke();
  },
  tennis(ctx, p) {
    const r = p.r;
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    circ(ctx, 0, 0, r);
    ctx.clip();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, r * 0.1);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * r * 1.2, 0, r * 0.78, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    shine(ctx, r);
  },
  baseball(ctx, p) {
    const r = p.r;
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.strokeStyle = '#9aa3b5';
    ctx.stroke();
    ctx.save();
    circ(ctx, 0, 0, r);
    ctx.clip();
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = Math.max(1.5, r * 0.05);
    for (const s of [-1, 1]) {
      const cx = s * r * 1.2;
      ctx.beginPath();
      ctx.arc(cx, 0, r * 0.78, 0, TAU);
      ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        const a = (s > 0 ? Math.PI : 0) + i * 0.17;
        const x = cx + Math.cos(a) * r * 0.78;
        const y = Math.sin(a) * r * 0.78;
        ctx.beginPath();
        ctx.moveTo(x - r * 0.07, y - r * 0.04);
        ctx.lineTo(x + r * 0.07, y + r * 0.04);
        ctx.stroke();
      }
    }
    ctx.restore();
  },
  medal(ctx, p) {
    const r = p.r;
    ctx.fillStyle = '#2f80ed';
    tri(ctx, -r * 0.55, -r * 1.05, -r * 0.15, -r * 1.05, r * 0.1, -r * 0.2);
    ctx.fill();
    ctx.fillStyle = '#ff4d6d';
    tri(ctx, r * 0.55, -r * 1.05, r * 0.15, -r * 1.05, -r * 0.1, -r * 0.2);
    ctx.fill();
    ctx.fillStyle = p.color;
    circ(ctx, 0, r * 0.22, r * 0.68);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = shade(p.color, -0.2);
    circ(ctx, 0, r * 0.22, r * 0.5);
    ctx.stroke();
    ctx.save();
    ctx.translate(0, r * 0.22);
    ctx.fillStyle = shade(p.color, 0.5);
    starPath(ctx, r * 0.34, r * 0.15);
    ctx.fill();
    ctx.restore();
  },
  planet(ctx, p) {
    const r = p.r;
    const ring = '#ffe9a8';
    ctx.save();
    ctx.rotate(-0.35);
    ctx.strokeStyle = ring;
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.3, r * 0.34, 0, Math.PI, TAU);
    ctx.stroke();
    ctx.restore();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 0.8);
    g.addColorStop(0, shade(p.color, 0.4));
    g.addColorStop(1, p.color);
    ctx.fillStyle = g;
    circ(ctx, 0, 0, r * 0.78);
    ctx.fill();
    ctx.save();
    circ(ctx, 0, 0, r * 0.78);
    ctx.clip();
    ctx.fillStyle = shade(p.color, -0.15);
    ctx.fillRect(-r, -r * 0.1, r * 2, r * 0.16);
    ctx.fillRect(-r, r * 0.3, r * 2, r * 0.1);
    ctx.restore();
    ctx.save();
    ctx.rotate(-0.35);
    ctx.strokeStyle = ring;
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.3, r * 0.34, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  },
  moon(ctx, p) {
    const r = p.r;
    ctx.fillStyle = p.color;
    circ(ctx, 0, 0, r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shade(p.color, -0.15);
    for (const [x, y, s] of [[-0.35, -0.3, 0.22], [0.3, 0.1, 0.28], [-0.2, 0.45, 0.15], [0.45, -0.45, 0.12]]) {
      circ(ctx, x * r, y * r, s * r);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.ellipse(0, 0, r * 0.45, r, 0, Math.PI / 2, -Math.PI / 2, true);
    ctx.fill();
  },
  ufo(ctx, p, t) {
    const r = p.r;
    ctx.fillStyle = 'rgba(207,232,255,.9)';
    ell(ctx, 0, -r * 0.2, r * 0.46, r * 0.42);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.color;
    ell(ctx, 0, r * 0.15, r, r * 0.34);
    ctx.fill();
    ctx.stroke();
    const cols = ['#ffd23f', '#ff4d6d', '#ffffff'];
    for (let i = 0; i < 5; i++) {
      const on = (Math.floor(t * 5) + i) % 3;
      ctx.fillStyle = cols[on];
      circ(ctx, (i - 2) * r * 0.36, r * 0.2, r * 0.08);
      ctx.fill();
    }
  },
});

function badge(ctx, r) {
  ctx.save();
  ctx.translate(r * 0.62, -r * 0.62);
  ctx.fillStyle = '#ff4d6d';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  circ(ctx, 0, 0, r * 0.26);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  starPath(ctx, r * 0.17, r * 0.08);
  ctx.fill();
  ctx.restore();
}

function bow(ctx, r) {
  ctx.save();
  ctx.translate(r * 0.55, -r * 0.8);
  ctx.rotate(0.35);
  ctx.fillStyle = '#ff4f8b';
  ctx.strokeStyle = '#b8235a';
  ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * r * 0.38, -r * 0.2);
    ctx.lineTo(s * r * 0.38, r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  circ(ctx, 0, 0, r * 0.1);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

const CACHED = new Set(['logo']);
const SPRITE_HALF = 1.65;

function drawBody(ctx, p, t) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, p.r * 0.08);
  ctx.strokeStyle = shade(p.golden ? '#ffb300' : p.color, -0.45);
  (DRAW[p.kind] || DRAW.ball)(ctx, p, t);
  if (p.rare) (p.plain ? badge : bow)(ctx, p.r);
}

function sprite(p, blink, scale) {
  const key = blink ? '_spriteBlink' : '_sprite';
  const cached = p[key];
  if (cached && cached.scale === scale) return cached.canvas;
  if (p.kind === 'logo' && !(p.img && p.img.complete && p.img.naturalWidth)) return null;
  const half = p.r * SPRITE_HALF;
  const px = Math.max(8, Math.ceil(half * 2 * scale));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = px;
  const k = px / (half * 2);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(k, 0, 0, k, px / 2, px / 2);
  drawBody(ctx, p, (blink ? 0.05 : 1) - p.blink);
  p[key] = { canvas, scale };
  return canvas;
}

export function drawPrize(ctx, p, t, scale = 0) {
  const blink = !p.plain && (t + p.blink) % 4.3 < 0.13;
  const cached = scale && CACHED.has(p.kind) ? sprite(p, blink, scale) : null;
  ctx.save();
  ctx.translate(p.x, p.y);
  if (!NO_ROTATE.has(p.kind)) ctx.rotate(p.angle);
  if (cached) {
    const half = p.r * SPRITE_HALF;
    ctx.drawImage(cached, -half, -half, half * 2, half * 2);
  } else {
    drawBody(ctx, p, t);
  }
  ctx.restore();
  if (p.golden) {
    for (let i = 0; i < 3; i++) {
      const a = t * 1.6 + i * 2.09;
      spark(ctx, p.x + Math.cos(a) * p.r * 1.2, p.y + Math.sin(a) * p.r * 1.2, 5 + 2.5 * Math.sin(t * 6 + i), '#fff3a0');
    }
  }
}
