// Lentera Senja — scene constants: canvas size, hotspot geometry, palette.
// One job: every number the painter and the input handler agree on lives here.
export const SCENE_WIDTH = 1280;
export const SCENE_HEIGHT = 560;

export const PALETTE = {
  skyTopDusk: '#2b1e4f',
  skyMidDusk: '#c65d3b',
  skyLowDusk: '#f2a65e',
  sunCore: '#ffd98a',
  skyTopNight: '#0a1030',
  skyMidNight: '#1b2350',
  skyLowNight: '#3a2b63',
  fieldGreen: '#3f6b34',
  fieldDark: '#2c4d26',
  woodDark: '#5a3a22',
  woodMid: '#7a5230',
  woodLight: '#9c6f42',
  counterTop: '#8a5f36',
  copper: '#c07a3e',
  copperBright: '#e8a55c',
  brass: '#d9b45b',
  apronBlue: '#2f6fb2',
  apronDark: '#1f4d80',
  skinWarm: '#e8b98a',
  hairDark: '#241a12',
  cream: '#f7ead2',
  ink: '#2a1c12',
  glowWarm: '#ffca6a',
  dialogueBg: '#241a12',
  dialogueLine: '#f7ead2',
  stripBg: '#1d130c',
  slotBg: '#33241a',
  slotEdge: '#8a6a45',
};

// Hotspots are rectangles in scene coordinates. `label` is the chip drawn under
// each one so a still screenshot already shows three usable hotspots.
export const HOTSPOTS = {
  ceret:   { id: 'ceret',   label: 'Ceret Tembaga', x: 150, y: 300, w: 150, h: 130 },
  laci:    { id: 'laci',    label: 'Laci Kayu',     x: 420, y: 380, w: 150, h: 90  },
  jendela: { id: 'jendela', label: 'Jendela',       x: 880, y: 150, w: 190, h: 170 },
  peti:    { id: 'peti',    label: 'Peti Tua',      x: 640, y: 430, w: 170, h: 95  },
  lentera: { id: 'lentera', label: 'Gantungan Lentera', x: 1080, y: 90, w: 130, h: 130 },
};

// Inventory items, in the order they are earned.
export const ITEMS = {
  kopi:    { id: 'kopi',    name: 'Kopi Panas',     hint: 'Masih mengepul. Hangat.' },
  kunci:   { id: 'kunci',   name: 'Kunci Kuningan', hint: 'Berat, berukir angka 739.' },
  lentera: { id: 'lentera', name: 'Lentera Senja',  hint: 'Kaca patri, sumbu masih baru.' },
};

// Fixed seed: steam, fireflies and stars never change between loads,
// so every ?shot= frame is byte-stable.
export const WORLD_SEED = 739;
