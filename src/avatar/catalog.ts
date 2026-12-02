import type { AvatarConfig } from './types';

export type Slot =
  | 'hair' | 'top' | 'bottom' | 'shoes' | 'hat' | 'glasses'
  | 'earrings' | 'necklace' | 'bracelet' | 'back' | 'pet' | 'eyes' | 'mouth' | 'brows';

export type Unlock = { type: 'tasks'; n: number } | { type: 'streak'; n: number } | { type: 'hours'; n: number };

export interface Item {
  id: string; // `${slot}:${value}`
  slot: Slot;
  value: string;
  name: string;
  price: number; // 0 = free starter item (unless it has an unlock)
  unlock?: Unlock;
}

const mk = (slot: Slot, value: string, name: string, price = 0, unlock?: Unlock): Item => ({
  id: `${slot}:${value}`, slot, value, name, price, unlock,
});

export const ITEMS: Item[] = [
  // Faces
  mk('eyes', 'round', 'Bright eyes'),
  mk('eyes', 'happy', 'Happy eyes'),
  mk('eyes', 'sleepy', 'Chill eyes'),
  mk('eyes', 'lashes', 'Lashes'),
  mk('eyes', 'wink', 'Wink', 10),
  mk('eyes', 'sparkle', 'Sparkle eyes', 25),
  mk('eyes', 'stars', 'Star eyes', 0, { type: 'tasks', n: 15 }),
  mk('brows', 'soft', 'Soft brows'),
  mk('brows', 'raised', 'Excited brows'),
  mk('brows', 'thick', 'Bold brows'),
  mk('brows', 'none', 'No brows'),
  mk('mouth', 'smile', 'Smile'),
  mk('mouth', 'grin', 'Big grin'),
  mk('mouth', 'open', 'Laughing'),
  mk('mouth', 'smirk', 'Smirk'),
  mk('mouth', 'tongue', 'Silly tongue', 10),
  mk('mouth', 'o', 'Wow!', 10),

  // Hair
  mk('hair', 'short', 'Short'),
  mk('hair', 'buzz', 'Buzz cut'),
  mk('hair', 'sidepart', 'Side part'),
  mk('hair', 'bob', 'Bob'),
  mk('hair', 'long', 'Long'),
  mk('hair', 'ponytail', 'Ponytail'),
  mk('hair', 'pigtails', 'Pigtails'),
  mk('hair', 'afro', 'Afro'),
  mk('hair', 'bun', 'Top bun'),
  mk('hair', 'braids', 'Braids', 20),
  mk('hair', 'spiky', 'Spiky', 20),
  mk('hair', 'curlylong', 'Long curls', 30),
  mk('hair', 'spacebuns', 'Space buns', 30),
  mk('hair', 'mohawk', 'Mohawk', 0, { type: 'tasks', n: 30 }),
  mk('hair', 'none', 'Bald'),

  // Tops
  mk('top', 'tee', 'T-shirt'),
  mk('top', 'striped', 'Striped tee'),
  mk('top', 'hoodie', 'Hoodie'),
  mk('top', 'tank', 'Tank top'),
  mk('top', 'dress', 'Sundress'),
  mk('top', 'sweater', 'Star sweater', 25),
  mk('top', 'jacket', 'Zip jacket', 30),
  mk('top', 'jersey', 'Sports jersey', 30),
  mk('top', 'overalls', 'Overalls', 35),
  mk('top', 'hero', 'Superhero suit', 120),
  mk('top', 'gown', 'Sparkle gown', 150),
  mk('top', 'space', 'Space suit', 0, { type: 'tasks', n: 50 }),

  // Bottoms
  mk('bottom', 'pants', 'Pants'),
  mk('bottom', 'jeans', 'Jeans'),
  mk('bottom', 'shorts', 'Shorts'),
  mk('bottom', 'skirt', 'Skirt'),
  mk('bottom', 'leggings', 'Leggings', 15),
  mk('bottom', 'cargo', 'Cargo pants', 25),
  mk('bottom', 'tutu', 'Tutu', 40),

  // Shoes
  mk('shoes', 'sneakers', 'Sneakers'),
  mk('shoes', 'boots', 'Boots'),
  mk('shoes', 'sandals', 'Sandals', 15),
  mk('shoes', 'rainboots', 'Rain boots', 20),
  mk('shoes', 'hightops', 'High-tops', 25),
  mk('shoes', 'sparkly', 'Sparkle shoes', 60),
  mk('shoes', 'skates', 'Roller skates', 120),

  // Hats & headwear
  mk('hat', 'none', 'No hat'),
  mk('hat', 'headband', 'Headband'),
  mk('hat', 'cap', 'Baseball cap', 15),
  mk('hat', 'beanie', 'Beanie', 20),
  mk('hat', 'bow', 'Big bow', 20),
  mk('hat', 'catears', 'Cat ears', 35),
  mk('hat', 'bunnyears', 'Bunny ears', 35),
  mk('hat', 'headphones', 'Headphones', 50),
  mk('hat', 'flowers', 'Flower crown', 60),
  mk('hat', 'party', 'Party hat', 0, { type: 'tasks', n: 5 }),
  mk('hat', 'wizard', 'Wizard hat', 150),
  mk('hat', 'tiara', 'Tiara', 180),
  mk('hat', 'crown', 'Gold crown', 300),
  mk('hat', 'helmet', 'Astronaut helmet', 0, { type: 'hours', n: 20 }),

  // Glasses
  mk('glasses', 'none', 'No glasses'),
  mk('glasses', 'round', 'Round glasses'),
  mk('glasses', 'square', 'Square glasses'),
  mk('glasses', 'cateye', 'Cat-eye glasses', 30),
  mk('glasses', 'hearts', 'Heart shades', 45),
  mk('glasses', 'stars', 'Star shades', 45),
  mk('glasses', 'cool', 'Cool shades', 0, { type: 'streak', n: 5 }),

  // Jewelry
  mk('earrings', 'none', 'No earrings'),
  mk('earrings', 'studs', 'Gold studs', 15),
  mk('earrings', 'pearls', 'Pearl studs', 25),
  mk('earrings', 'hoops', 'Hoops', 30),
  mk('earrings', 'stars', 'Star earrings', 40),
  mk('earrings', 'hearts', 'Heart danglers', 40),
  mk('earrings', 'diamonds', 'Diamond studs', 200),
  mk('necklace', 'none', 'No necklace'),
  mk('necklace', 'beads', 'Rainbow beads', 20),
  mk('necklace', 'chain', 'Gold chain', 35),
  mk('necklace', 'pearls', 'Pearl necklace', 50),
  mk('necklace', 'star', 'Star pendant', 60),
  mk('necklace', 'heart', 'Heart locket', 60),
  mk('necklace', 'medal', 'Gold medal', 0, { type: 'streak', n: 10 }),
  mk('bracelet', 'none', 'No bracelet'),
  mk('bracelet', 'friendship', 'Friendship bracelet', 15),
  mk('bracelet', 'gold', 'Gold bangle', 30),
  mk('bracelet', 'watch', 'Smart watch', 50),
  mk('bracelet', 'charm', 'Charm bracelet', 80),

  // Back
  mk('back', 'none', 'Nothing'),
  mk('back', 'backpack', 'Backpack', 0, { type: 'tasks', n: 1 }),
  mk('back', 'cape', 'Hero cape', 80),
  mk('back', 'butterfly', 'Butterfly wings', 120),
  mk('back', 'angel', 'Angel wings', 150),
  mk('back', 'jetpack', 'Jetpack', 250),
  mk('back', 'dragonwings', 'Dragon wings', 0, { type: 'tasks', n: 100 }),

  // Pets
  mk('pet', 'none', 'No pet'),
  mk('pet', 'chick', 'Chick', 0, { type: 'tasks', n: 10 }),
  mk('pet', 'cat', 'Kitty', 100),
  mk('pet', 'dog', 'Puppy', 100),
  mk('pet', 'bunny', 'Bunny', 100),
  mk('pet', 'hamster', 'Hamster', 80),
  mk('pet', 'fox', 'Fox', 150),
  mk('pet', 'panda', 'Panda', 180),
  mk('pet', 'penguin', 'Penguin', 150),
  mk('pet', 'dragon', 'Baby dragon', 300),
  mk('pet', 'unicorn', 'Unicorn', 350),
];

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

export const isStarter = (i: Item) => i.price === 0 && !i.unlock;

export function unlockText(u: Unlock) {
  if (u.type === 'tasks') return `Finish ${u.n} assignment${u.n === 1 ? '' : 's'}`;
  if (u.type === 'streak') return `Reach a ${u.n}-day streak`;
  return `Do ${u.n} hours of homework`;
}

export interface Progress { tasks: number; bestStreak: number; hours: number }

export function meetsUnlock(u: Unlock, p: Progress) {
  if (u.type === 'tasks') return p.tasks >= u.n;
  if (u.type === 'streak') return p.bestStreak >= u.n;
  return p.hours >= u.n;
}

export const SLOT_FIELD: Record<Slot, keyof AvatarConfig> = {
  hair: 'hair', top: 'top', bottom: 'bottom', shoes: 'shoes', hat: 'hat', glasses: 'glasses',
  earrings: 'earrings', necklace: 'necklace', bracelet: 'bracelet', back: 'back', pet: 'pet',
  eyes: 'eyes', mouth: 'mouth', brows: 'brows',
};

export const SKIN_TONES = ['#ffe3cc', '#f9d0b0', '#eebb94', '#e0a87e', '#c98d5f', '#a96e45', '#8a5532', '#5e3a22'];
export const HAIR_COLORS = [
  '#2b1d16', '#4a2f1f', '#7a4a2a', '#a0472a', '#d9732f', '#e8c66a', '#f4e7c4', '#b9b4ae',
  '#ff8cc6', '#9b6bff', '#4fa3ff', '#2ec4b6', '#5bd16b', '#e63946',
];
export const EYE_COLORS = ['#5b3a21', '#2b1d16', '#8a6a2f', '#3f8f5a', '#3b7dd8', '#7d8a99', '#8e5bd8'];
export const CLOTH_COLORS = [
  '#e63946', '#ff6b6b', '#ff9f43', '#ffd23f', '#9ee35b', '#2ec4b6', '#4fa3ff', '#3d5a80',
  '#7c5cff', '#c77dff', '#ff8cc6', '#ffffff', '#c9c9d4', '#555566', '#222233', '#8d6748',
];
