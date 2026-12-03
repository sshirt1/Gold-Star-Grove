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

// ---- Version 2 patterns ----
const waves = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='40'><path d='M0 30 q15 -10 30 0 t30 0 t30 0 t30 0' fill='none' stroke='white' stroke-opacity='.45' stroke-width='3'/></svg>`,
);
const peaks = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' preserveAspectRatio='none'><path d='M0 200 L60 90 L100 140 L170 40 L230 130 L260 100 L300 160 V200Z' fill='white' fill-opacity='.35'/><path d='M150 75 L170 40 L190 72 Z' fill='white' fill-opacity='.8'/></svg>`,
);
const cactus = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><g fill='%23ffffff' fill-opacity='.28'><rect x='30' y='70' width='12' height='60' rx='6'/><rect x='18' y='86' width='8' height='22' rx='4'/><rect x='46' y='80' width='8' height='22' rx='4'/><circle cx='120' cy='40' r='14'/></g></svg>`.replace(/%23/g, '#'),
);
const snow = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><g fill='white'><circle cx='10' cy='15' r='3'/><circle cx='60' cy='30' r='2'/><circle cx='85' cy='70' r='3.5'/><circle cx='30' cy='80' r='2.5'/><circle cx='50' cy='55' r='1.5'/></g></svg>`,
);
const skyline = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='160'><g fill='%23000' fill-opacity='.35'><rect x='0' y='90' width='30' height='70'/><rect x='34' y='60' width='26' height='100'/><rect x='64' y='100' width='22' height='60'/><rect x='90' y='40' width='30' height='120'/><rect x='124' y='80' width='34' height='80'/><rect x='162' y='70' width='38' height='90'/></g><g fill='%23ffe680'><rect x='40' y='70' width='4' height='5'/><rect x='50' y='90' width='4' height='5'/><rect x='98' y='55' width='4' height='5'/><rect x='108' y='80' width='4' height='5'/><rect x='170' y='85' width='4' height='5'/><rect x='132' y='100' width='4' height='5'/></g></svg>`.replace(/%23/g, '#'),
);
const jungle = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><g fill='white' fill-opacity='.2'><path d='M0 0 q40 30 10 70 q-5 -40 -10 -70z'/><path d='M140 40 q-40 20 -20 70 q10 -40 20 -70z'/><path d='M60 140 q10 -40 50 -40 q-30 20 -50 40z'/></g></svg>`,
);
const cones = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90'><g transform='translate(20 15)'><circle cx='10' cy='10' r='9' fill='white' fill-opacity='.55'/><path d='M2 14 L10 34 L18 14Z' fill='white' fill-opacity='.4'/></g><circle cx='70' cy='70' r='3' fill='white' fill-opacity='.5'/></svg>`,
);
const notes = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='110' height='110'><g fill='white' fill-opacity='.4'><circle cx='20' cy='40' r='6'/><rect x='24' y='12' width='3' height='28'/><circle cx='75' cy='85' r='6'/><circle cx='95' cy='80' r='6'/><rect x='79' y='55' width='3' height='30'/><rect x='99' y='50' width='3' height='30'/><rect x='79' y='52' width='23' height='5'/></g></svg>`,
);
const pixels = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><rect width='24' height='24' fill='white' fill-opacity='.18'/><rect x='24' y='24' width='24' height='24' fill='white' fill-opacity='.18'/></svg>`,
);
const dinoPrints = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='white' fill-opacity='.3'><ellipse cx='30' cy='40' rx='8' ry='10'/><circle cx='22' cy='26' r='3.5'/><circle cx='30' cy='23' r='3.5'/><circle cx='38' cy='26' r='3.5'/><ellipse cx='90' cy='95' rx='8' ry='10'/><circle cx='82' cy='81' r='3.5'/><circle cx='90' cy='78' r='3.5'/><circle cx='98' cy='81' r='3.5'/></g></svg>`,
);
const sparkles = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><g fill='white' fill-opacity='.7'><path d='M25 15 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z'/><path d='M75 65 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z'/><circle cx='80' cy='20' r='2'/><circle cx='20' cy='80' r='1.5'/></g></svg>`,
);
const lava = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><g fill='%23ffd23f' fill-opacity='.35'><circle cx='30' cy='40' r='18'/><circle cx='120' cy='100' r='26'/><circle cx='60' cy='130' r='10'/></g></svg>`.replace(/%23/g, '#'),
);
const confetti = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect x='10' y='14' width='10' height='4' fill='%23ff4f9a' transform='rotate(30 15 16)'/><rect x='70' y='20' width='10' height='4' fill='%234fa3ff' transform='rotate(-20 75 22)'/><rect x='40' y='60' width='10' height='4' fill='%23ffd23f' transform='rotate(60 45 62)'/><rect x='95' y='80' width='10' height='4' fill='%235bd16b' transform='rotate(10 100 82)'/><circle cx='20' cy='100' r='3' fill='%239b6bff'/><circle cx='90' cy='50' r='3' fill='%23ff9f43'/></svg>`.replace(/%23/g, '#'),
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
  { id: 'peach', name: 'Peach', price: 0, css: 'linear-gradient(160deg,#ffe0cc 0%,#fff3ea 100%)' },
  { id: 'beach', name: 'Beach day', price: 25, css: `${waves} 0 80% / 120px 40px repeat-x, linear-gradient(180deg,#8fd8ff 0%,#c9f0ff 55%,#ffe7a8 70%,#f7d58a 100%)` },
  { id: 'icecream', name: 'Ice cream', price: 25, css: `${cones}, linear-gradient(160deg,#ffc6de,#c5f3e6)` },
  { id: 'music', name: 'Music', price: 30, css: `${notes}, linear-gradient(160deg,#7f7fd5,#86a8e7,#91eae4)`, dark: true },
  { id: 'snow', name: 'Snow day', price: 30, css: `${snow}, linear-gradient(180deg,#a8c8ff 0%,#e8f1ff 100%)` },
  { id: 'desert', name: 'Desert', price: 35, css: `${cactus}, linear-gradient(180deg,#ffb36b 0%,#ffd99a 60%,#f2be7a 100%)` },
  { id: 'pixel', name: 'Pixel', price: 35, css: `${pixels}, linear-gradient(160deg,#5bd16b,#2ec4b6)`, dark: true },
  { id: 'confetti', name: 'Confetti', price: 40, css: `${confetti}, linear-gradient(160deg,#fffdf4,#fff1d6)` },
  { id: 'dino', name: 'Dino land', price: 45, css: `${dinoPrints}, linear-gradient(180deg,#8bc34a 0%,#4caf50 100%)`, dark: true },
  { id: 'mountains', name: 'Mountains', price: 50, css: `${peaks} bottom / 100% 60% no-repeat, linear-gradient(180deg,#6aa9ff 0%,#a8d0ff 60%,#d5e8ff 100%)` },
  { id: 'jungle', name: 'Jungle', price: 50, css: `${jungle}, linear-gradient(180deg,#1f8f4e 0%,#0f5f35 100%)`, dark: true },
  { id: 'unicorn', name: 'Unicorn dream', price: 70, css: `${sparkles}, linear-gradient(160deg,#ffd1f4,#d6c8ff,#c4f1ff)` },
  { id: 'citynight', name: 'City lights', price: 90, css: `${skyline} bottom / 200px 160px repeat-x, ${starsPattern}, linear-gradient(180deg,#0f1b4c 0%,#3a2c7a 100%)`, dark: true },
  { id: 'lava', name: 'Lava', price: 100, css: `${lava}, linear-gradient(180deg,#ff512f 0%,#9b1d1d 100%)`, dark: true },
  { id: 'aurora', name: 'Northern lights', price: 150, css: `${starsPattern}, linear-gradient(160deg,#0b3d4f 0%,#1fd1a4 35%,#7b5cff 65%,#0b1030 100%)`, dark: true },
];

export const ACCENTS = ['#7c5cff', '#ff6b6b', '#ff9f43', '#f5b700', '#2ec4b6', '#4fa3ff', '#ff4f9a', '#3fae5a'];

export const bgById = (id?: string) => BACKGROUNDS.find((b) => b.id === id) || BACKGROUNDS[0];
export const bgItemId = (id: string) => `bg:${id}`;
