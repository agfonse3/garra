const PAL = {
  pink: {
    frame: '#ff9cc9', dark: '#e0609c', marquee: '#ff6fae', bg: ['#fff6fb', '#ebe4ff'],
    floor: '#ffd1e6', floor2: '#ffbfdc', accent: '#ff4f8b', rail: '#c9b8e8', chute: '#d94489', pattern: 'heart',
  },
  candy: {
    frame: '#c59bff', dark: '#8a5ad8', marquee: '#a77bff', bg: ['#fbf7ff', '#ffe7f3'],
    floor: '#eadcff', floor2: '#ddc8ff', accent: '#ff4f8b', rail: '#cdb8ea', chute: '#8a5ad8', pattern: 'heart',
  },
  retro: {
    frame: '#3a3570', dark: '#0f0d24', marquee: '#ff4d6d', bg: ['#1d1b3a', '#2b2856'],
    floor: '#3a3570', floor2: '#4a4590', accent: '#ffcc33', rail: '#6b66b0', chute: '#ffcc33', pattern: 'plus',
  },
  puppy: {
    frame: '#5aa9e6', dark: '#23395b', marquee: '#ff8a3d', bg: ['#f2faff', '#fff3d6'],
    floor: '#ffe2b8', floor2: '#ffd59a', accent: '#ff8a3d', rail: '#a9cbe6', chute: '#23395b', pattern: 'circle',
  },
  comic: {
    frame: '#ffd23f', dark: '#1a1a1a', marquee: '#ff3b3b', bg: ['#fffbea', '#fff0c9'],
    floor: '#ffe8a3', floor2: '#ffdc7a', accent: '#ff3b3b', rail: '#1a1a1a', chute: '#1a1a1a', pattern: 'star',
  },
  sport: {
    frame: '#2e9e4f', dark: '#1d6b34', marquee: '#ff6b00', bg: ['#eaf7ee', '#cdebd6'],
    floor: '#7cc68f', floor2: '#6ab97e', accent: '#ff6b00', rail: '#9fcfae', chute: '#1d6b34', pattern: 'circle',
  },
  space: {
    frame: '#3b2a7a', dark: '#140b3a', marquee: '#5b3cc4', bg: ['#0b0d2b', '#26105a'],
    floor: '#2a1f66', floor2: '#33277a', accent: '#9ad0ff', rail: '#5b4aa8', chute: '#9ad0ff', pattern: 'star',
  },
  neon: {
    frame: '#3b3f8f', dark: '#141633', marquee: '#2b2d6e', bg: ['#171a3a', '#232858'],
    floor: '#2a2f66', floor2: '#333a7a', accent: '#22e5ff', rail: '#4c55a8', chute: '#22e5ff', pattern: 'plus',
  },
  sakura: {
    frame: '#ff8f9f', dark: '#c2324a', marquee: '#e94560', bg: ['#fff7f7', '#ffe3ea'],
    floor: '#ffd6dc', floor2: '#ffc2cb', accent: '#e94560', rail: '#e2b8c0', chute: '#c2324a', pattern: 'flower',
  },
  corporate: {
    frame: '#7aa5f5', dark: '#2f5fc4', marquee: '#3f74e0', bg: ['#f7f9ff', '#e6edff'],
    floor: '#d6e2ff', floor2: '#c4d4ff', accent: '#ffb627', rail: '#b0c2ea', chute: '#2f5fc4', pattern: 'circle',
  },
};

const UI = {
  kawaii: {
    font: "'Fredoka', 'Trebuchet MS', sans-serif", scale: 1,
    bg: 'radial-gradient(circle at 12px 12px, #ffffff88 3px, transparent 4px) 0 0 / 34px 34px, linear-gradient(135deg, #ffe3f1, #e7e0ff)',
    ink: '#4a2a6a', soft: '#8a76a8', sub: '#8a76a8', card: '#ffffffdd', border: '3px solid #ffffff',
    accent: '#ff6fae', accentDark: '#d94489', onAccent: '#ffffff', radius: '20px', shadow: '0 6px 18px #b05a9a22',
    h1: '#d94489', h1b: '#a77bff', h1Shadow: '3px 3px 0 #ffffff', btn: '#ffffff', btnShadow: '#e6c8de',
  },
  candy: {
    font: "'Fredoka', 'Trebuchet MS', sans-serif", scale: 1,
    bg: 'radial-gradient(circle at 12px 12px, #ffffffaa 3px, transparent 4px) 0 0 / 30px 30px, linear-gradient(135deg, #f1e4ff, #ffe3f1)',
    ink: '#4a2a6a', soft: '#8a76a8', sub: '#8a76a8', card: '#ffffffdd', border: '3px solid #ffffff',
    accent: '#a77bff', accentDark: '#7448d0', onAccent: '#ffffff', radius: '24px', shadow: '0 6px 18px #7448d022',
    h1: '#7448d0', h1b: '#ff6fae', h1Shadow: '3px 3px 0 #ffffff', btn: '#ffffff', btnShadow: '#dccbf3',
  },
  retro: {
    font: "'Press Start 2P', 'Courier New', monospace", scale: 0.62,
    bg: 'linear-gradient(#ffffff0a 2px, transparent 2px) 0 0 / 24px 24px, linear-gradient(90deg, #ffffff0a 2px, transparent 2px) 0 0 / 24px 24px, #1d1b3a',
    ink: '#f5f5f5', soft: '#a9a6d6', sub: '#a9a6d6', card: '#2b2856', border: '4px solid #f5f5f5',
    accent: '#ff4d6d', accentDark: '#000000', onAccent: '#ffffff', radius: '0px', shadow: '6px 6px 0 #000000',
    h1: '#ffcc33', h1b: '#3fd0ff', h1Shadow: '4px 4px 0 #000000', btn: '#3a3570', btnShadow: '#000000',
  },
  puppy: {
    font: "'Fredoka', 'Trebuchet MS', sans-serif", scale: 1,
    bg: 'radial-gradient(#ffffff 3px, transparent 4px) 0 0 / 30px 30px, linear-gradient(160deg, #bfe6ff, #fff3d6)',
    ink: '#23395b', soft: '#5b7090', sub: '#23395b', card: '#ffffffee', border: '3px solid #23395b',
    accent: '#ff8a3d', accentDark: '#23395b', onAccent: '#ffffff', radius: '18px', shadow: '0 5px 0 #23395b',
    h1: '#ff8a3d', h1b: '#2f80ed', h1Shadow: '3px 3px 0 #23395b', btn: '#ffffff', btnShadow: '#23395b',
  },
  comic: {
    font: "'Bangers', 'Impact', sans-serif", scale: 1.12,
    bg: 'radial-gradient(#00000026 1.5px, transparent 2px) 0 0 / 14px 14px, #ffd23f',
    ink: '#1a1a1a', soft: '#4a3d12', sub: '#1a1a1a', card: '#ffffff', border: '4px solid #1a1a1a',
    accent: '#ff3b3b', accentDark: '#1a1a1a', onAccent: '#ffffff', radius: '6px', shadow: '6px 6px 0 #1a1a1a',
    h1: '#ff3b3b', h1b: '#1e88e5', h1Shadow: '3px 3px 0 #1a1a1a', btn: '#ffffff', btnShadow: '#1a1a1a',
  },
  sport: {
    font: "'Russo One', 'Arial Black', sans-serif", scale: 0.95,
    bg: 'repeating-linear-gradient(90deg, #2e9e4f 0 80px, #33ad57 80px 160px)',
    ink: '#14213d', soft: '#4a5a7a', sub: '#ffffff', card: '#ffffff', border: '3px solid #ffffff',
    accent: '#ff6b00', accentDark: '#b34a00', onAccent: '#ffffff', radius: '10px', shadow: '0 8px 20px #00000033',
    h1: '#ffffff', h1b: '#ffd23f', h1Shadow: '3px 3px 0 #14213d', btn: '#ffffff', btnShadow: '#b9c4d8',
  },
  space: {
    font: "'Orbitron', 'Arial', sans-serif", scale: 0.9,
    bg: 'radial-gradient(#ffffffcc 1px, transparent 1.5px) 0 0 / 60px 60px, radial-gradient(#ffffff77 1px, transparent 1.5px) 30px 30px / 90px 90px, linear-gradient(180deg, #0b0d2b, #26105a)',
    ink: '#e9ecff', soft: '#9aa3d9', sub: '#9aa3d9', card: '#151a45dd', border: '2px solid #5b6cff',
    accent: '#8b5cff', accentDark: '#4c2db8', onAccent: '#ffffff', radius: '16px', shadow: '0 0 24px #5b6cff55',
    h1: '#ffffff', h1b: '#9ad0ff', h1Shadow: '0 0 14px #8b5cff', btn: '#232a66', btnShadow: '#0b0d2b',
  },
  neon: {
    font: "'Orbitron', 'Arial', sans-serif", scale: 0.9,
    bg: 'linear-gradient(#22e5ff14 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, #22e5ff14 1px, transparent 1px) 0 0 / 32px 32px, #0d0f24',
    ink: '#e6fbff', soft: '#7fa7c9', sub: '#7fa7c9', card: '#141a3add', border: '2px solid #22e5ff',
    accent: '#22e5ff', accentDark: '#0a8fa3', onAccent: '#0d0f24', radius: '6px', shadow: '0 0 18px #22e5ff44',
    h1: '#22e5ff', h1b: '#ff3df2', h1Shadow: '0 0 14px #22e5ff', btn: '#1b2350', btnShadow: '#0a8fa3',
  },
  anime: {
    font: "'Mochiy Pop One', 'Fredoka', sans-serif", scale: 0.92,
    bg: 'radial-gradient(#ffc0d966 6px, transparent 7px) 0 0 / 48px 48px, linear-gradient(135deg, #fff5f7, #ffe1e8)',
    ink: '#3a1f2b', soft: '#8a5a6a', sub: '#8a5a6a', card: '#ffffffee', border: '3px solid #e94560',
    accent: '#e94560', accentDark: '#9e1d36', onAccent: '#ffffff', radius: '14px', shadow: '5px 5px 0 #e9456055',
    h1: '#e94560', h1b: '#1d1d3a', h1Shadow: '3px 3px 0 #ffffff', btn: '#ffffff', btnShadow: '#f3b5c1',
  },
  office: {
    font: "'Poppins', 'Segoe UI', sans-serif", scale: 0.92,
    bg: '#f3f6fb',
    ink: '#1f2a44', soft: '#64708a', sub: '#64708a', card: '#ffffff', border: '1px solid #dfe5f0',
    accent: '#2f6fed', accentDark: '#1d4fb8', onAccent: '#ffffff', radius: '12px', shadow: '0 4px 14px #1f2a4414',
    h1: '#1f2a44', h1b: '#2f6fed', h1Shadow: 'none', btn: '#ffffff', btnShadow: '#d5dcea',
  },
};

const KAWAII = ['heart', 'star', 'mochi', 'onigiri', 'berry'];
const PELUCHES = ['bear', 'bunny', 'cat', 'frog', 'chick'];
const RETRO = ['pixcoin', 'pixheart', 'pixgem', 'pixpotion', 'pixstar'];
const PERRITOS = ['dog', 'dog', 'dog', 'bone', 'paw'];
const CARICATURAS = ['ghost', 'monster', 'dino', 'donut', 'sun'];
const DEPORTES = ['soccer', 'basket', 'tennis', 'baseball', 'medal'];
const ESPACIO = ['planet', 'moon', 'ufo', 'rocket', 'star'];
const TECNO = ['robot', 'chip', 'gamepad', 'rocket', 'battery'];
const ANIME = ['ramen', 'sakura', 'kitsune', 'daruma', 'chibi'];
const OFICINA = ['briefcase', 'mug', 'chart', 'bulb', 'trophy'];

export const THEMES = [
  { id: 'retro', name: 'Retro 8-bit', emoji: '👾', desc: 'Monedas, gemas y pociones pixeladas', title: 'GARRA RETRO', kinds: RETRO, pal: PAL.retro, ui: UI.retro, faces: false },
  { id: 'caricaturas', name: 'Caricaturas', emoji: '💥', desc: 'Fantasmas, monstruos y dinos de cómic', title: '¡GARRA TOON!', kinds: CARICATURAS, pal: PAL.comic, ui: UI.comic, faces: true },
  { id: 'perritos', name: 'Perritos', emoji: '🐶', desc: 'Cachorros, huesos y huellitas', title: 'GARRA PERRUNA', kinds: PERRITOS, pal: PAL.puppy, ui: UI.puppy, faces: true },
  { id: 'deportes', name: 'Deportes', emoji: '⚽', desc: 'Balones, pelotas y medallas', title: 'GARRA DEPORTIVA', kinds: DEPORTES, pal: PAL.sport, ui: UI.sport, faces: false },
  { id: 'espacio', name: 'Espacio', emoji: '🚀', desc: 'Planetas, ovnis y cohetes', title: 'GARRA ESPACIAL', kinds: ESPACIO, pal: PAL.space, ui: UI.space, faces: false },
  { id: 'tecno', name: 'Tecno', emoji: '🤖', desc: 'Robots, chips y gadgets', title: 'GARRA TECNO', kinds: TECNO, pal: PAL.neon, ui: UI.neon, faces: false },
  { id: 'anime', name: 'Anime', emoji: '⛩️', desc: 'Ramen, sakura, kitsune y chibis', title: 'GARRA ANIME', kinds: ANIME, pal: PAL.sakura, ui: UI.anime, faces: true },
  { id: 'kawaii', name: 'Kawaii', emoji: '🍙', desc: 'Mochis, corazones y fresitas', title: '✿ GARRA KAWAII ✿', kinds: KAWAII, pal: PAL.pink, ui: UI.kawaii, faces: true },
  { id: 'peluches', name: 'Peluches', emoji: '🧸', desc: 'Ositos, conejitos y gatitos', title: '♥ GARRA DE PELUCHES ♥', kinds: PELUCHES, pal: PAL.candy, ui: UI.candy, faces: true },
  { id: 'oficina', name: 'Oficina', emoji: '💼', desc: 'Maletines, café y trofeos', title: 'GARRA EMPRESARIAL', kinds: OFICINA, pal: PAL.corporate, ui: UI.office, faces: false },
  { id: 'mix', name: 'Mezcla', emoji: '🎲', desc: 'Un poco de todas', title: 'GARRA DE PREMIOS', kinds: [...RETRO, ...CARICATURAS, ...PERRITOS, ...DEPORTES, ...ESPACIO, ...TECNO, ...ANIME, ...KAWAII, ...PELUCHES, ...OFICINA], pal: PAL.comic, ui: UI.comic, faces: true },
  { id: 'custom', name: 'Personalizado', emoji: '🖼️', desc: 'Sube tus propias imágenes', title: 'GARRA DE PREMIOS', kinds: ['logo'], pal: PAL.corporate, ui: UI.office, faces: false, custom: true },
];

export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

export function applyUi(ui, root = document.documentElement) {
  const vars = {
    '--font': ui.font, '--s': ui.scale, '--page-bg': ui.bg, '--ink': ui.ink, '--soft': ui.soft, '--sub': ui.sub,
    '--card': ui.card, '--card-border': ui.border, '--accent': ui.accent, '--accent-dark': ui.accentDark,
    '--on-accent': ui.onAccent, '--radius': ui.radius, '--card-shadow': ui.shadow, '--h1': ui.h1, '--h1b': ui.h1b,
    '--h1-shadow': ui.h1Shadow, '--btn': ui.btn, '--btn-shadow': ui.btnShadow,
  };
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, String(v));
}
