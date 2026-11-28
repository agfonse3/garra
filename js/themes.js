const PAL = {
  pink: {
    frame: '#ff9cc9', dark: '#e0609c', marquee: '#ff6fae', bg: ['#fff6fb', '#ebe4ff'],
    floor: '#ffd1e6', floor2: '#ffbfdc', accent: '#ff4f8b', rail: '#c9b8e8', chute: '#d94489', pattern: 'heart', hole: '#fff6fb',
  },
  sky: {
    frame: '#7fcfff', dark: '#2f8fd8', marquee: '#3aa6f0', bg: ['#f2fbff', '#dff1ff'],
    floor: '#cde9ff', floor2: '#b7dfff', accent: '#ff6fa8', rail: '#a9c9e8', chute: '#2f8fd8', pattern: 'circle', hole: '#f2fbff',
  },
  sakura: {
    frame: '#ff8f9f', dark: '#c2324a', marquee: '#e94560', bg: ['#fff7f7', '#ffe3ea'],
    floor: '#ffd6dc', floor2: '#ffc2cb', accent: '#e94560', rail: '#e2b8c0', chute: '#c2324a', pattern: 'flower', hole: '#fff7f7',
  },
  sunny: {
    frame: '#ffcf4a', dark: '#e08e0b', marquee: '#ff9f1c', bg: ['#fffbea', '#fff0c9'],
    floor: '#ffe8a3', floor2: '#ffdc7a', accent: '#ff5d5d', rail: '#e5cf9a', chute: '#e08e0b', pattern: 'star', hole: '#fffbea',
  },
  neon: {
    frame: '#3b3f8f', dark: '#141633', marquee: '#2b2d6e', bg: ['#171a3a', '#232858'],
    floor: '#2a2f66', floor2: '#333a7a', accent: '#22e5ff', rail: '#4c55a8', chute: '#22e5ff', pattern: 'plus', hole: '#171a3a',
  },
  corporate: {
    frame: '#7aa5f5', dark: '#2f5fc4', marquee: '#3f74e0', bg: ['#f7f9ff', '#e6edff'],
    floor: '#d6e2ff', floor2: '#c4d4ff', accent: '#ffb627', rail: '#b0c2ea', chute: '#2f5fc4', pattern: 'circle', hole: '#f7f9ff',
  },
  candy: {
    frame: '#c59bff', dark: '#8a5ad8', marquee: '#a77bff', bg: ['#fbf7ff', '#ffe7f3'],
    floor: '#eadcff', floor2: '#ddc8ff', accent: '#ff4f8b', rail: '#cdb8ea', chute: '#8a5ad8', pattern: 'heart', hole: '#fbf7ff',
  },
};

const KAWAII = ['heart', 'star', 'mochi', 'onigiri', 'berry'];
const PELUCHES = ['bear', 'bunny', 'cat', 'frog', 'chick'];
const PELOTAS = ['ball', 'beach', 'starball', 'stripe'];
const ANIME = ['ramen', 'sakura', 'kitsune', 'daruma', 'chibi'];
const CARICATURAS = ['ghost', 'monster', 'dino', 'donut', 'sun'];
const TECNO = ['robot', 'chip', 'gamepad', 'rocket', 'battery'];
const OFICINA = ['briefcase', 'mug', 'chart', 'bulb', 'trophy'];

export const THEMES = [
  { id: 'kawaii', name: 'Kawaii', emoji: '🍙', desc: 'Mochis, corazones y fresitas', title: '✿ GARRA KAWAII ✿', kinds: KAWAII, pal: PAL.pink },
  { id: 'peluches', name: 'Peluches', emoji: '🧸', desc: 'Ositos, conejitos y gatitos', title: '♥ GARRA DE PELUCHES ♥', kinds: PELUCHES, pal: PAL.candy },
  { id: 'pelotas', name: 'Pelotas', emoji: '🏐', desc: 'Pelotas de colores', title: '● GARRA DE PELOTAS ●', kinds: PELOTAS, pal: PAL.sky },
  { id: 'anime', name: 'Anime', emoji: '⛩️', desc: 'Ramen, sakura, kitsune y chibis', title: '❀ GARRA ANIME ❀', kinds: ANIME, pal: PAL.sakura },
  { id: 'caricaturas', name: 'Caricaturas', emoji: '👻', desc: 'Fantasmitas, monstruos y dinos', title: '★ GARRA TOON ★', kinds: CARICATURAS, pal: PAL.sunny },
  { id: 'tecno', name: 'Tecno', emoji: '🤖', desc: 'Robots, chips y cohetes', title: '⚡ GARRA TECNO ⚡', kinds: TECNO, pal: PAL.neon },
  { id: 'oficina', name: 'Oficina', emoji: '💼', desc: 'Maletines, café y trofeos', title: '◆ GARRA EMPRESARIAL ◆', kinds: OFICINA, pal: PAL.corporate },
  { id: 'mix', name: 'Mezcla', emoji: '🎀', desc: 'Un poco de todo', title: '✿ GARRA DE PREMIOS ✿', kinds: [...KAWAII, ...PELUCHES, ...PELOTAS, ...ANIME, ...CARICATURAS, ...TECNO, ...OFICINA], pal: PAL.pink },
  { id: 'custom', name: 'Tu marca', emoji: '🖼️', desc: 'Sube tus logos o imágenes', title: '★ GARRA DE PREMIOS ★', kinds: ['logo'], pal: PAL.corporate, custom: true },
];

export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
