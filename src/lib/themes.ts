export interface Background {
  id: string;
  name: string;
  css: string;
  price: number;
  dark?: boolean; // light text works better on it
}

const svg = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;

const starsPattern = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='white'><circle cx='10' cy='20' r='1.4'/><circle cx='60' cy='8' r='1'/><circle cx='95' cy='40' r='1.6'/><circle cx='30' cy='70' r='1'/><circle cx='80' cy='95' r='1.3'/><circle cx='110' cy='110' r='0.9'/><circle cx='50' cy='110' r='1.2'/><path d='M70 60 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z' opacity='.8'/></g></svg>`,
);
const bubbles = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><g fill='none' stroke='white' stroke-opacity='.45' stroke-width='2'><circle cx='20' cy='30' r='8'/><circle cx='90' cy='60' r='12'/><circle cx='50' cy='110' r='6'/><circle cx='120' cy='120' r='4'/></g></svg>`,
);
const dots = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><circle cx='10' cy='10' r='3' fill='white' fill-opacity='.35'/><circle cx='30' cy='30' r='3' fill='white' fill-opacity='.35'/></svg>`,
);
const leaves = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='white' fill-opacity='.18'><path d='M20 30 q15 -20 30 0 q-15 20 -30 0z'/><path d='M80 80 q15 -20 30 0 q-15 20 -30 0z'/></g></svg>`,
);
const hearts = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><g fill='white' fill-opacity='.35'><path d='M20 28 c-8 -6 -6 -14 0 -10 c6 -4 8 4 0 10z'/><path d='M60 68 c-8 -6 -6 -14 0 -10 c6 -4 8 4 0 10z'/></g></svg>`,
);
const candy = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><path d='M0 60 L60 0' stroke='white' stroke-opacity='.4' stroke-width='10'/></svg>`,
);

export const BACKGROUNDS: Background[] = [
  { id: 'sky', name: 'Sky', price: 0, css: 'linear-gradient(180deg,#bfe6ff 0%,#eaf6ff 100%)' },
  { id: 'sunshine', name: 'Sunshine', price: 0, css: 'linear-gradient(160deg,#fff3b0 0%,#ffd6a5 100%)' },
  { id: 'mint', name: 'Mint', price: 0, css: 'linear-gradient(160deg,#c7f9e5 0%,#e9fff5 100%)' },
  { id: 'bubblegum', name: 'Bubblegum', price: 0, css: 'linear-gradient(160deg,#ffd1ec 0%,#ffeef8 100%)' },
  { id: 'lavender', name: 'Lavender', price: 0, css: 'linear-gradient(160deg,#e2d6ff 0%,#f5f0ff 100%)' },
  { id: 'dots', name: 'Polka dots', price: 15, css: `${dots}, linear-gradient(160deg,#7cc6ff,#a78bfa)` , dark: true },
  { id: 'hearts', name: 'Hearts', price: 20, css: `${hearts}, linear-gradient(160deg,#ff9ecf,#ffc3a0)` },
  { id: 'sunset', name: 'Sunset', price: 25, css: 'linear-gradient(180deg,#ff9a8b 0%,#ff6a88 45%,#ff99ac 100%)', dark: true },
  { id: 'forest', name: 'Forest', price: 30, css: `${leaves}, linear-gradient(180deg,#56ab2f 0%,#a8e063 100%)`, dark: true },
  { id: 'ocean', name: 'Under the sea', price: 40, css: `${bubbles}, linear-gradient(180deg,#43c6ff 0%,#1a5fb4 100%)`, dark: true },
  { id: 'candy', name: 'Candy land', price: 40, css: `${candy}, linear-gradient(160deg,#ff9ff3,#feca57)` },
  { id: 'rainbow', name: 'Rainbow', price: 60, css: 'linear-gradient(160deg,#ff9a9e,#fad0c4,#fbc2eb,#a1c4fd,#c2e9fb,#d4fc79)' },
  { id: 'space', name: 'Outer space', price: 80, css: `${starsPattern}, radial-gradient(circle at 30% 20%,#4b3b8f 0%,#1b1440 60%,#0b0820 100%)`, dark: true },
  { id: 'galaxy', name: 'Galaxy', price: 120, css: `${starsPattern}, linear-gradient(135deg,#ff6ec4 0%,#7873f5 50%,#1b1440 100%)`, dark: true },
];

export const ACCENTS = ['#7c5cff', '#ff6b6b', '#ff9f43', '#f5b700', '#2ec4b6', '#4fa3ff', '#ff4f9a', '#3fae5a'];

export const bgById = (id?: string) => BACKGROUNDS.find((b) => b.id === id) || BACKGROUNDS[0];
export const bgItemId = (id: string) => `bg:${id}`;
