import { makePrize, drawPrize, heartPath, starPath, shade } from './prizes.js?v=8';
import { themeById } from './themes.js?v=8';

export const W = 1000;
export const H = 700;
const SIDE = 18;
const TOP_Y = 52;
const RAIL_Y = 98;
const BOTTOM = H - 12;
const FLOOR_Y = H - 40;
const CHUTE_W = 150;
const CHUTE_TOP = H - 230;
const GRAVITY = 1700;
const REST = 0.15;
const HUB_R = 22;
const ARM = 46;
const MIN_L = 44;
const MAX_L = FLOOR_Y - RAIL_Y - HUB_R - 6;
const MOVE_SPEED = 340;
const DROP_SPEED = 330;
const LIFT_SPEED = 220;
const CARRY_SPEED = 300;
const TARGET_PRIZES = 30;
const CHUTES = [(SIDE + CHUTE_W) / 2, W - (SIDE + CHUTE_W) / 2];
const TAU = Math.PI * 2;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function holdOpen(p) {
  const s = clamp((p.r * 0.85 - 10) / ARM, 0, 1);
  return clamp((Math.asin(s) - 0.18) / 0.62, 0, 1);
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.prizes = [];
    this.claws = new Map();
    this.particles = [];
    this.texts = [];
    this.listeners = {};
    this.theme = themeById('kawaii');
    this.images = [];
    this.locked = false;
    this.hud = '';
    this.time = 0;
    this.nextId = 1;
    this.refillTimer = 0;
    this.walls = [
      [CHUTE_W, FLOOR_Y, W - CHUTE_W, FLOOR_Y],
      [CHUTE_W, CHUTE_TOP, CHUTE_W, FLOOR_Y],
      [W - CHUTE_W, CHUTE_TOP, W - CHUTE_W, FLOOR_Y],
    ];
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
    this.fill();
  }

  on(name, fn) {
    (this.listeners[name] ||= []).push(fn);
  }

  emit(name, ...args) {
    for (const fn of this.listeners[name] || []) fn(...args);
  }

  resize() {
    const box = this.canvas.parentElement.getBoundingClientRect();
    const s = Math.max(0.1, Math.min(box.width / W, box.height / H));
    const cw = Math.floor(W * s);
    const ch = Math.floor(H * s);
    const MAX_PIXELS = 2.4e6;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cw * ch * dpr * dpr > MAX_PIXELS) dpr = Math.sqrt(MAX_PIXELS / (cw * ch));
    this.canvas.style.width = cw + 'px';
    this.canvas.style.height = ch + 'px';
    this.canvas.style.borderRadius = Math.round(28 * s) + 'px';
    this.canvas.width = Math.round(cw * dpr);
    this.canvas.height = Math.round(ch * dpr);
    this.scale = (cw * dpr) / W;
  }

  font(size) {
    const ui = this.theme.ui;
    return `700 ${Math.round(size * ui.scale)}px ${ui.font}`;
  }

  setTheme(theme, images = []) {
    this.theme = theme;
    this.images = images;
    this.fill();
  }

  resetClaws() {
    let n = 0;
    const span = W - 2 * CHUTE_W - 160;
    for (const c of this.claws.values()) {
      c.held = null;
      c.target = null;
      c.wantDrop = false;
      c.L = MIN_L;
      c.vx = 0;
      c.open = 0.25;
      c.x = CHUTE_W + 80 + ((n++ * 173) % span);
      if (c.state !== 'idle') this.setState(c, 'idle');
    }
  }

  fill() {
    this.resetClaws();
    this.particles = [];
    this.texts = [];
    this.prizes = [];
    for (let i = 0; i < TARGET_PRIZES; i++) {
      const p = makePrize(this.theme, this.nextId++, this.images);
      p.x = rand(CHUTE_W + 45, W - CHUTE_W - 45);
      p.y = FLOOR_Y - 40 - Math.random() * 380;
      this.prizes.push(p);
    }
    for (let i = 0; i < 700; i++) this.physics(1 / 240);
    for (const p of this.prizes) {
      p.vx = p.vy = p.av = 0;
    }
  }

  spawnOne() {
    const p = makePrize(this.theme, this.nextId++, this.images);
    p.x = rand(CHUTE_W + 60, W - CHUTE_W - 60);
    p.y = TOP_Y + p.r + 4;
    p.vy = 60;
    this.prizes.push(p);
    this.burst(p.x, p.y, '#ffffff', 8);
  }

  addClaw(id, name, color) {
    const n = this.claws.size;
    const span = W - 2 * CHUTE_W - 160;
    const x = CHUTE_W + 80 + ((n * 173) % span);
    const claw = {
      id, name, color, x, vx: 0, vy: 0, input: 0, L: MIN_L,
      open: 0.25, state: 'idle', timer: 0, held: null, target: null,
      grip: 1, wantDrop: false, ghost: false,
    };
    this.claws.set(id, claw);
    return claw;
  }

  removeClaw(id) {
    const c = this.claws.get(id);
    if (!c) return;
    if (c.held) this.releaseHeld(c);
    this.claws.delete(id);
  }

  setClawInfo(id, info) {
    const c = this.claws.get(id);
    if (c) Object.assign(c, info);
  }

  setInput(id, v) {
    const c = this.claws.get(id);
    if (c) c.input = clamp(v, -1, 1);
  }

  drop(id) {
    const c = this.claws.get(id);
    if (!c || this.locked || c.state !== 'idle') return false;
    c.wantDrop = true;
    return true;
  }

  isBusy(id) {
    const c = this.claws.get(id);
    return !!c && c.state !== 'idle';
  }

  setState(c, state) {
    c.state = state;
    c.timer = 0;
    this.emit('clawState', c);
  }

  update(dt) {
    dt = Math.min(dt, 1 / 20);
    this.time += dt;
    const steps = 4;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      for (const c of this.claws.values()) this.updateClaw(c, h);
      this.physics(h);
    }
    this.checkWins();
    this.refillTimer -= dt;
    if (this.prizes.length < TARGET_PRIZES && this.refillTimer <= 0) {
      this.spawnOne();
      this.refillTimer = 1.4;
    }
    for (const q of this.particles) {
      q.vy += 900 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.rot += q.spin * dt;
      q.t += dt;
    }
    this.particles = this.particles.filter((q) => q.t < q.life);
    for (const f of this.texts) {
      f.y -= 55 * dt;
      f.t += dt;
    }
    this.texts = this.texts.filter((f) => f.t < f.life);
  }

  updateClaw(c, h) {
    c.vy = 0;
    switch (c.state) {
      case 'idle': {
        const target = c.input * MOVE_SPEED;
        c.vx += (target - c.vx) * Math.min(1, h * 10);
        c.x += c.vx * h;
        if (c.x < SIDE + 34 || c.x > W - SIDE - 34) {
          c.x = clamp(c.x, SIDE + 34, W - SIDE - 34);
          c.vx = 0;
        }
        c.open += (0.25 - c.open) * Math.min(1, h * 8);
        if (c.wantDrop) {
          c.wantDrop = false;
          c.vx = 0;
          this.setState(c, 'dropping');
        }
        break;
      }
      case 'dropping': {
        c.open = Math.min(1, c.open + h * 3);
        c.L += DROP_SPEED * h;
        c.vy = DROP_SPEED;
        const hy = RAIL_Y + c.L;
        let hit = c.L >= MAX_L;
        for (const p of this.prizes) {
          if (hit) break;
          if (p.held || p.y <= hy) continue;
          const dx = p.x - c.x;
          const dy = p.y - hy;
          const rr2 = HUB_R + p.r + 1;
          if (dx * dx + dy * dy < rr2 * rr2) hit = true;
        }
        if (hit) {
          c.L = Math.min(c.L, MAX_L);
          c.target = this.findTarget(c);
          c.closeTo = c.target ? holdOpen(c.target) : 0;
          this.setState(c, 'closing');
        }
        break;
      }
      case 'closing': {
        c.timer += h;
        const k = Math.min(1, c.timer / 0.45);
        c.open = 1 + (c.closeTo - 1) * k;
        if (k >= 1) {
          this.tryGrab(c);
          this.setState(c, 'lifting');
        }
        break;
      }
      case 'lifting': {
        c.timer += h;
        c.open += ((c.held ? holdOpen(c.held) : 0) - c.open) * Math.min(1, h * 10);
        if (c.timer < 0.25) break;
        c.L -= LIFT_SPEED * h;
        c.vy = -LIFT_SPEED;
        this.checkSlip(c, h);
        if (c.L <= MIN_L) {
          c.L = MIN_L;
          if (c.held) {
            c.goal = c.x < W / 2 ? CHUTES[0] : CHUTES[1];
            this.setState(c, 'moving');
          } else {
            this.setState(c, 'idle');
          }
        }
        break;
      }
      case 'moving': {
        const d = c.goal - c.x;
        const step = CARRY_SPEED * h;
        if (Math.abs(d) <= step) {
          c.x = c.goal;
          c.vx = 0;
          this.releaseHeld(c);
          this.setState(c, 'releasing');
        } else {
          c.vx = Math.sign(d) * CARRY_SPEED;
          c.x += Math.sign(d) * step;
          this.checkSlip(c, h);
        }
        break;
      }
      case 'releasing': {
        c.timer += h;
        c.open = Math.min(1, c.open + h * 4);
        if (c.timer > 0.6) this.setState(c, 'idle');
        break;
      }
    }
    if (c.held) {
      const p = c.held;
      const tx = c.x;
      const ty = RAIL_Y + c.L + HUB_R + p.r * 0.55;
      const k = Math.min(1, h * 18);
      p.x += (tx - p.x) * k;
      p.y += (ty - p.y) * k;
      p.vx = c.vx;
      p.vy = c.vy;
      p.angle *= 1 - Math.min(1, h * 4);
    }
  }

  findTarget(c) {
    const hy = RAIL_Y + c.L;
    let best = null;
    let bestScore = Infinity;
    for (const p of this.prizes) {
      if (p.held) continue;
      const dx = p.x - c.x;
      const dy = p.y - hy;
      const reach = p.r * 0.55 + 26;
      if (dy < -p.r * 0.3 || dy > p.r + HUB_R + 30 || Math.abs(dx) > reach) continue;
      const score = Math.abs(dx) / reach + Math.abs(dy - (HUB_R + p.r * 0.6)) / 100;
      if (score < bestScore) {
        bestScore = score;
        best = p;
      }
    }
    return best;
  }

  tryGrab(c) {
    const p = c.target && this.prizes.includes(c.target) && !c.target.held ? c.target : this.findTarget(c);
    c.target = null;
    if (!p) {
      this.floatText(c.x, RAIL_Y + c.L + 30, 'nada…', '#9a8fb5', 22);
      this.emit('miss', c, null);
      return;
    }
    p.lastOwner = c.id;
    const align = Math.abs(p.x - c.x) / (p.r * 0.55 + 26);
    let chance = 0.92 - align * 0.5 - Math.max(0, p.r - 30) * 0.008;
    if (p.golden) chance -= 0.12;
    chance = clamp(chance, 0.2, 0.92);
    if (Math.random() < chance) {
      p.held = c;
      c.held = p;
      c.grip = 1 - align;
      this.emit('grab', c, p);
    } else {
      p.vx += rand(-120, 120);
      this.floatText(c.x, RAIL_Y + c.L + 30, '¡casi!', '#9a8fb5', 24);
      this.emit('miss', c, p);
    }
  }

  checkSlip(c, h) {
    if (!c.held) return;
    const rate = 0.03 + (1 - c.grip) * 0.25 + (c.held.golden ? 0.08 : 0);
    if (Math.random() < rate * h) {
      const p = c.held;
      this.releaseHeld(c);
      this.floatText(p.x, p.y - p.r - 10, '¡ups!', '#ff4f8b', 26);
      this.emit('slip', c, p);
    }
  }

  releaseHeld(c) {
    const p = c.held;
    if (!p) return;
    p.held = null;
    p.vx = c.vx * 0.4;
    p.vy = Math.max(0, c.vy);
    p.lastOwner = c.id;
    c.held = null;
  }

  physics(h) {
    const ps = this.prizes;
    for (const p of ps) {
      if (p.held) continue;
      p.vy += GRAVITY * h;
      p.vx *= 1 - 0.2 * h;
      p.x += p.vx * h;
      p.y += p.vy * h;
      p.angle += p.av * h;
      p.av *= 1 - 1.5 * h;
    }
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < ps.length; i++) {
        for (let j = i + 1; j < ps.length; j++) this.collide(ps[i], ps[j]);
      }
      for (const p of ps) {
        if (p.held) continue;
        for (const w of this.walls) this.collideSeg(p, w);
        this.bounds(p);
      }
      for (const c of this.claws.values()) {
        const hy = RAIL_Y + c.L;
        for (const p of ps) {
          if (p.held) continue;
          this.pushOut(p, c.x, hy, HUB_R, c.vx, c.vy, c);
        }
      }
    }
    for (const p of ps) {
      const sp = Math.hypot(p.vx, p.vy);
      if (sp > 1600) {
        p.vx *= 1600 / sp;
        p.vy *= 1600 / sp;
      }
    }
  }

  collide(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const rr2 = a.r + b.r;
    const d2 = dx * dx + dy * dy;
    if (d2 >= rr2 * rr2 || d2 < 1e-6) return;
    const ia = a.held ? 0 : 1 / a.m;
    const ib = b.held ? 0 : 1 / b.m;
    const sum = ia + ib;
    if (sum === 0) return;
    const d = Math.sqrt(d2);
    const nx = dx / d;
    const ny = dy / d;
    const pen = (rr2 - d) * 0.8;
    a.x -= nx * pen * (ia / sum);
    a.y -= ny * pen * (ia / sum);
    b.x += nx * pen * (ib / sum);
    b.y += ny * pen * (ib / sum);
    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const vn = rvx * nx + rvy * ny;
    if (vn >= 0) return;
    const j = (-(1 + REST) * vn) / sum;
    a.vx -= j * ia * nx;
    a.vy -= j * ia * ny;
    b.vx += j * ib * nx;
    b.vy += j * ib * ny;
    const tx = -ny;
    const ty = nx;
    const vt = rvx * tx + rvy * ty;
    const jt = (-vt * 0.25) / sum;
    a.vx -= jt * ia * tx;
    a.vy -= jt * ia * ty;
    b.vx += jt * ib * tx;
    b.vy += jt * ib * ty;
  }

  collideSeg(p, [x1, y1, x2, y2]) {
    const ex = x2 - x1;
    const ey = y2 - y1;
    const t = clamp(((p.x - x1) * ex + (p.y - y1) * ey) / (ex * ex + ey * ey), 0, 1);
    const dx = p.x - (x1 + ex * t);
    const dy = p.y - (y1 + ey * t);
    const d2 = dx * dx + dy * dy;
    if (d2 >= p.r * p.r) return;
    const d = Math.sqrt(d2) || 0.0001;
    const nx = dx / d;
    const ny = dy / d;
    p.x += nx * (p.r - d);
    p.y += ny * (p.r - d);
    const vn = p.vx * nx + p.vy * ny;
    if (vn < 0) {
      p.vx -= (1 + REST) * vn * nx;
      p.vy -= (1 + REST) * vn * ny;
    }
    const tx = -ny;
    const ty = nx;
    const vt = p.vx * tx + p.vy * ty;
    p.vx -= vt * tx * 0.04;
    p.vy -= vt * ty * 0.04;
    p.av += (vt / p.r - p.av) * 0.1;
  }

  bounds(p) {
    if (p.x < SIDE + p.r) {
      p.x = SIDE + p.r;
      p.vx = Math.abs(p.vx) * 0.3;
    } else if (p.x > W - SIDE - p.r) {
      p.x = W - SIDE - p.r;
      p.vx = -Math.abs(p.vx) * 0.3;
    }
    if (p.y < TOP_Y + p.r) {
      p.y = TOP_Y + p.r;
      p.vy = Math.abs(p.vy) * 0.3;
    }
  }

  pushOut(p, cx, cy, cr, cvx, cvy, c) {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const rr2 = p.r + cr;
    const d2 = dx * dx + dy * dy;
    if (d2 >= rr2 * rr2) return;
    const d = Math.sqrt(d2) || 0.0001;
    const nx = dx / d;
    const ny = dy / d;
    p.x += nx * (rr2 - d);
    p.y += ny * (rr2 - d);
    const vn = (p.vx - cvx) * nx + (p.vy - cvy) * ny;
    if (vn < 0) {
      p.vx -= 1.1 * vn * nx;
      p.vy -= 1.1 * vn * ny;
    }
    p.lastOwner = c.id;
  }

  checkWins() {
    for (let i = this.prizes.length - 1; i >= 0; i--) {
      const p = this.prizes[i];
      if (p.held) continue;
      const inChute = p.x < CHUTE_W || p.x > W - CHUTE_W;
      if (!(inChute && p.y > FLOOR_Y + 6) && p.y < H + 200) continue;
      this.prizes.splice(i, 1);
      const owner = this.claws.get(p.lastOwner);
      const x = p.x < W / 2 ? CHUTES[0] : CHUTES[1];
      this.burst(x, FLOOR_Y - 10, owner ? owner.color : '#ff6fa8', 26);
      this.floatText(x, FLOOR_Y - 60, `+${p.points}`, owner ? owner.color : '#ff4f8b', 44);
      this.emit('win', { ownerId: p.lastOwner, prize: p });
    }
  }

  burst(x, y, color, n = 18) {
    const cols = [color, '#ffd34d', '#ffffff', '#ff8fb1', '#a6e9ff'];
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y,
        vx: rand(-260, 260),
        vy: rand(-560, -120),
        rot: rand(0, TAU),
        spin: rand(-6, 6),
        size: rand(6, 13),
        color: cols[i % cols.length],
        shape: Math.random() < 0.5 ? 'heart' : 'star',
        t: 0,
        life: rand(0.9, 1.6),
      });
    }
  }

  floatText(x, y, text, color, size = 32) {
    this.texts.push({ x, y, text, color, size, t: 0, life: 1.3 });
  }

  clawGeom(c) {
    const hx = c.x;
    const hy = RAIL_Y + c.L;
    const tips = [];
    for (const s of [-1, 1]) {
      const a = s * (0.18 + c.open * 0.62);
      const bx = hx + s * 10;
      const by = hy + 8;
      const tx = bx + Math.sin(a) * ARM;
      const ty = by + Math.cos(a) * ARM;
      tips.push({ bx, by, tx, ty, kx: tx - s * 14, ky: ty + 6 });
    }
    return { hx, hy, tips };
  }

  makeLayer(draw) {
    const layer = document.createElement('canvas');
    layer.width = this.canvas.width;
    layer.height = this.canvas.height;
    const ctx = layer.getContext('2d');
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    draw(ctx);
    return layer;
  }

  ensureLayers() {
    const key = `${this.theme.id}:${this.canvas.width}x${this.canvas.height}`;
    if (this.layerKey === key) return;
    this.layerKey = key;
    this.back = this.makeLayer((ctx) => this.drawMachine(ctx));
    this.front = this.makeLayer((ctx) => {
      this.drawChuteFront(ctx);
      this.drawGlass(ctx);
    });
  }

  render() {
    const ctx = this.ctx;
    const t = this.time;
    const s = this.scale;
    this.ensureLayers();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(this.back, 0, 0);
    ctx.setTransform(s, 0, 0, s, 0, 0);
    this.drawMarquee(ctx, t);
    for (const p of this.prizes) if (!p.held) drawPrize(ctx, p, t, s);
    for (const c of this.claws.values()) this.drawClawBack(ctx, c);
    for (const c of this.claws.values()) {
      if (c.held) drawPrize(ctx, c.held, t, s);
      this.drawClawFront(ctx, c, t);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.front, 0, 0);
    ctx.setTransform(s, 0, 0, s, 0, 0);
    this.drawArrows(ctx, t);
    this.drawParticles(ctx);
  }

  drawMarquee(ctx, t) {
    const pal = this.theme.pal;
    for (let i = 0, x = 44; x < W - 30; x += 32, i++) {
      if (x > W / 2 - 230 && x < W / 2 + 230) continue;
      const on = (Math.floor(t * 4) + i) % 3 === 0;
      ctx.fillStyle = on ? '#fff7b0' : shade(pal.marquee, 0.55);
      ctx.beginPath();
      ctx.arc(x, 29, on ? 7 : 6, 0, TAU);
      ctx.fill();
    }
    ctx.font = this.font(30);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = pal.dark;
    const title = this.hud || this.theme.title;
    ctx.strokeText(title, W / 2, 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(title, W / 2, 30);
  }

  drawArrows(ctx, t) {
    const bob = Math.sin(t * 4) * 5;
    ctx.fillStyle = this.theme.pal.accent;
    for (const cx of CHUTES) {
      ctx.beginPath();
      ctx.moveTo(cx - 14, CHUTE_TOP - 34 + bob);
      ctx.lineTo(cx + 14, CHUTE_TOP - 34 + bob);
      ctx.lineTo(cx, CHUTE_TOP - 14 + bob);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawMachine(ctx) {
    const pal = this.theme.pal;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = pal.frame;
    rr(ctx, 0, 0, W, H, 28);
    ctx.fill();

    const g = ctx.createLinearGradient(0, TOP_Y, 0, BOTTOM);
    g.addColorStop(0, pal.bg[0]);
    g.addColorStop(1, pal.bg[1]);
    ctx.fillStyle = g;
    ctx.fillRect(SIDE, TOP_Y, W - 2 * SIDE, BOTTOM - TOP_Y);

    ctx.save();
    ctx.globalAlpha = pal.pattern === 'plus' ? 0.18 : 0.1;
    ctx.fillStyle = pal.accent;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    for (let y = TOP_Y + 70, row = 0; y < FLOOR_Y - 20; y += 72, row++) {
      for (let x = SIDE + 40 + (row % 2) * 40; x < W - SIDE; x += 80) {
        ctx.save();
        ctx.translate(x, y);
        this.drawPattern(ctx, pal.pattern);
        ctx.restore();
      }
    }
    ctx.restore();

    for (const [x0, x1] of [[SIDE, CHUTE_W], [W - CHUTE_W, W - SIDE]]) {
      ctx.fillStyle = 'rgba(120,100,200,.12)';
      ctx.fillRect(x0, CHUTE_TOP, x1 - x0, FLOOR_Y - CHUTE_TOP);
      const hg = ctx.createLinearGradient(0, FLOOR_Y, 0, BOTTOM);
      hg.addColorStop(0, shade(pal.dark, -0.2));
      hg.addColorStop(1, shade(pal.dark, -0.55));
      ctx.fillStyle = hg;
      ctx.fillRect(x0, FLOOR_Y, x1 - x0, BOTTOM - FLOOR_Y);
    }

    ctx.fillStyle = pal.floor;
    ctx.fillRect(CHUTE_W, FLOOR_Y, W - 2 * CHUTE_W, BOTTOM - FLOOR_Y);
    ctx.fillStyle = pal.floor2;
    for (let x = CHUTE_W; x < W - CHUTE_W; x += 40) {
      ctx.fillRect(x, FLOOR_Y + ((x / 40) % 2 ? 0 : 14), 20, 14);
    }
    ctx.fillStyle = pal.dark;
    ctx.fillRect(CHUTE_W, FLOOR_Y, W - 2 * CHUTE_W, 4);

    ctx.fillStyle = pal.marquee;
    rr(ctx, 6, 6, W - 12, TOP_Y - 6, 22);
    ctx.fill();

    ctx.fillStyle = pal.rail;
    rr(ctx, SIDE, RAIL_Y - 22, W - 2 * SIDE, 9, 4);
    ctx.fill();
  }

  drawPattern(ctx, kind) {
    if (kind === 'heart') {
      heartPath(ctx, 9);
      ctx.fill();
    } else if (kind === 'star') {
      starPath(ctx, 10, 4.5);
      ctx.fill();
    } else if (kind === 'flower') {
      for (let i = 0; i < 5; i++) {
        ctx.rotate(TAU / 5);
        ctx.beginPath();
        ctx.ellipse(0, -6, 4, 6, 0, 0, TAU);
        ctx.fill();
      }
    } else if (kind === 'plus') {
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.moveTo(0, -7);
      ctx.lineTo(0, 7);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, TAU);
      ctx.fill();
    }
  }

  drawChuteFront(ctx) {
    for (const [x0, x1] of [[SIDE, CHUTE_W], [W - CHUTE_W, W - SIDE]]) {
      ctx.fillStyle = 'rgba(255,255,255,.28)';
      ctx.fillRect(x0, CHUTE_TOP, x1 - x0, BOTTOM - CHUTE_TOP);
      const cx = (x0 + x1) / 2;
      ctx.font = this.font(20);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText('PREMIO', cx, CHUTE_TOP + 34);
      ctx.fillStyle = this.theme.pal.chute;
      ctx.fillText('PREMIO', cx, CHUTE_TOP + 34);
    }
    ctx.fillStyle = this.theme.pal.dark;
    rr(ctx, CHUTE_W - 5, CHUTE_TOP, 10, FLOOR_Y - CHUTE_TOP + 4, 5);
    ctx.fill();
    rr(ctx, W - CHUTE_W - 5, CHUTE_TOP, 10, FLOOR_Y - CHUTE_TOP + 4, 5);
    ctx.fill();
  }

  drawClawBack(ctx, c) {
    ctx.save();
    if (c.ghost) ctx.globalAlpha = 0.35;
    const hy = RAIL_Y + c.L;
    if (c.state === 'idle' && !c.ghost) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.moveTo(c.x, hy + HUB_R + 6);
      ctx.lineTo(c.x, FLOOR_Y);
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = '#8f86b3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(c.x, RAIL_Y - 8);
    ctx.lineTo(c.x, hy - HUB_R + 2);
    ctx.stroke();

    ctx.fillStyle = c.color;
    ctx.strokeStyle = shade(c.color, -0.35);
    ctx.lineWidth = 3;
    rr(ctx, c.x - 28, RAIL_Y - 27, 56, 20, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = this.font(15);
    const label = c.name;
    const tw = ctx.measureText(label).width + 16;
    const lx = clamp(c.x - tw / 2, SIDE + 2, W - SIDE - 2 - tw);
    ctx.fillStyle = '#ffffff';
    rr(ctx, lx, RAIL_Y - 50, tw, 20, 10);
    ctx.fill();
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = shade(c.color, -0.3);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + tw / 2, RAIL_Y - 39);
    ctx.restore();
  }

  drawClawFront(ctx, c, t) {
    ctx.save();
    if (c.ghost) ctx.globalAlpha = 0.35;
    const g = this.clawGeom(c);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const tip of g.tips) {
      ctx.beginPath();
      ctx.moveTo(tip.bx, tip.by);
      ctx.lineTo(tip.tx, tip.ty);
      ctx.lineTo(tip.kx, tip.ky);
      ctx.strokeStyle = '#7d73a6';
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = '#e6e1f7';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.fillStyle = c.color;
    ctx.strokeStyle = shade(c.color, -0.35);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(g.hx, g.hy, HUB_R, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.ellipse(g.hx - 8, g.hy - 9, 7, 4, -0.6, 0, TAU);
    ctx.fill();
    if (!this.theme.faces) {
      ctx.fillStyle = '#ffffffcc';
      ctx.beginPath();
      ctx.arc(g.hx, g.hy, 7, 0, TAU);
      ctx.fill();
      ctx.restore();
      return;
    }
    const blink = (t * 0.9 + c.x * 0.01) % 3.7 < 0.12;
    ctx.fillStyle = '#3b2f4a';
    ctx.strokeStyle = '#3b2f4a';
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      if (blink) {
        ctx.beginPath();
        ctx.moveTo(g.hx + s * 7 - 3, g.hy);
        ctx.lineTo(g.hx + s * 7 + 3, g.hy);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(g.hx + s * 7, g.hy, 2.8, 0, TAU);
        ctx.fill();
      }
    }
    ctx.beginPath();
    if (c.held) ctx.arc(g.hx, g.hy + 4, 4, 0, Math.PI);
    else ctx.arc(g.hx, g.hy + 6, 2, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  drawParticles(ctx) {
    for (const q of this.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(1 - q.t / q.life, 0, 1);
      ctx.translate(q.x, q.y);
      ctx.rotate(q.rot);
      ctx.fillStyle = q.color;
      if (q.shape === 'heart') heartPath(ctx, q.size);
      else starPath(ctx, q.size, q.size * 0.45);
      ctx.fill();
      ctx.restore();
    }
    for (const f of this.texts) {
      ctx.save();
      ctx.globalAlpha = clamp(1.4 - f.t / f.life, 0, 1);
      ctx.font = this.font(f.size);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  drawGlass(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = '#ffffff';
    for (const [x, w] of [[220, 60], [300, 18], [700, 40]]) {
      ctx.beginPath();
      ctx.moveTo(x, TOP_Y);
      ctx.lineTo(x + w, TOP_Y);
      ctx.lineTo(x + w - 160, BOTTOM);
      ctx.lineTo(x - 160, BOTTOM);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.lineWidth = 6;
    ctx.strokeStyle = this.theme.pal.dark;
    rr(ctx, 3, 3, W - 6, H - 6, 26);
    ctx.stroke();
  }
}
