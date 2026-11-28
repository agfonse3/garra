export const THEME_LIST = [
  { id: 'mix', label: 'Mezcla', emoji: '🎀' },
  { id: 'peluches', label: 'Peluches', emoji: '🧸' },
  { id: 'pelotas', label: 'Pelotas', emoji: '🏐' },
  { id: 'kawaii', label: 'Kawaii', emoji: '🍙' },
];

const KINDS = {
  pelotas: ['ball', 'beach', 'starball', 'stripe'],
  peluches: ['bear', 'bunny', 'cat', 'frog', 'chick'],
  kawaii: ['heart', 'star', 'mochi', 'onigiri', 'berry'],
};
KINDS.mix = [...KINDS.pelotas, ...KINDS.peluches, ...KINDS.kawaii];

const COLORS = {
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

const SMALL = new Set(['chick', 'berry', 'star', 'starball']);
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

export function makePrize(theme, id) {
  const kind = pick(KINDS[theme] || KINDS.mix);
  const roll = Math.random();
  const golden = roll < 0.05;
  const rare = !golden && roll < 0.2;
  let r = 27 + Math.random() * 12;
  if (SMALL.has(kind)) r -= 3;
  return {
    id, kind, r, m: r * r,
    x: 0, y: 0, vx: 0, vy: 0,
    angle: (Math.random() - 0.5) * 0.5, av: 0,
    held: null, lastOwner: null,
    color: golden ? '#ffd34d' : pick(COLORS[kind]),
    golden, rare,
    points: golden ? 5 : rare ? 3 : 1,
    blink: Math.random() * 4,
  };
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

export function drawPrize(ctx, p, t) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, p.r * 0.08);
  ctx.strokeStyle = shade(p.golden ? '#ffb300' : p.color, -0.45);
  (DRAW[p.kind] || DRAW.ball)(ctx, p, t);
  if (p.rare) bow(ctx, p.r);
  ctx.restore();
  if (p.golden) {
    for (let i = 0; i < 3; i++) {
      const a = t * 1.6 + i * 2.09;
      spark(ctx, p.x + Math.cos(a) * p.r * 1.2, p.y + Math.sin(a) * p.r * 1.2, 5 + 2.5 * Math.sin(t * 6 + i), '#fff3a0');
    }
  }
}
