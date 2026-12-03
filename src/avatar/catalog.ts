import type { AvatarConfig } from './types';

export type Slot =
  | 'hair' | 'top' | 'bottom' | 'shoes' | 'hat' | 'glasses'
  | 'earrings' | 'necklace' | 'bracelet' | 'back' | 'pet' | 'eyes' | 'mouth' | 'brows';

export type Unlock =
  | { type: 'tasks'; n: number } | { type: 'streak'; n: number } | { type: 'hours'; n: number } | { type: 'chores'; n: number };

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
  // ---- Version 2 items ----
  mk('eyes', 'dots', 'Dot eyes'),
  mk('eyes', 'big', 'Big shiny eyes', 15),
  mk('eyes', 'side', 'Side glance', 10),
  mk('eyes', 'closed', 'Peaceful', 10),
  mk('eyes', 'cateye', 'Cat eyes', 25),
  mk('eyes', 'glam', 'Glam shadow', 35),
  mk('eyes', 'hearts', 'Heart eyes', 0, { type: 'chores', n: 10 }),
  mk('brows', 'arched', 'Arched brows'),
  mk('brows', 'angry', 'Determined brows', 5),
  mk('brows', 'worried', 'Worried brows', 5),
  mk('brows', 'short', 'Little brows', 5),
  mk('mouth', 'cat', 'Cat smile', 10),
  mk('mouth', 'flat', 'Serious', 0),
  mk('mouth', 'gap', 'Gap tooth', 10),
  mk('mouth', 'braces', 'Braces', 15),
  mk('mouth', 'lipstick', 'Lip gloss', 20),
  mk('mouth', 'kiss', 'Kissy face', 0, { type: 'chores', n: 25 }),
  mk('hair', 'pixie', 'Pixie cut'),
  mk('hair', 'wavy', 'Wavy'),
  mk('hair', 'bangs', 'Long with bangs'),
  mk('hair', 'bowl', 'Bowl cut'),
  mk('hair', 'curtain', 'Curtain bangs'),
  mk('hair', 'messy', 'Bed head', 10),
  mk('hair', 'highpony', 'High ponytail', 20),
  mk('hair', 'sidebraid', 'Side braid', 25),
  mk('hair', 'locs', 'Locs', 25),
  mk('hair', 'cornrows', 'Cornrows', 25),
  mk('hair', 'puffs', 'Afro puffs', 25),
  mk('hair', 'halfup', 'Half-up bun', 25),
  mk('hair', 'undercut', 'Undercut', 30),
  mk('hair', 'swoop', 'Big swoop', 30),
  mk('hair', 'fauxhawk', 'Faux hawk', 0, { type: 'chores', n: 40 }),
  mk('top', 'polo', 'Polo shirt'),
  mk('top', 'raglan', 'Baseball tee'),
  mk('top', 'buttonup', 'Button-up', 20),
  mk('top', 'cardigan', 'Cardigan', 25),
  mk('top', 'vest', 'Sweater vest', 30),
  mk('top', 'flannel', 'Flannel', 30),
  mk('top', 'tiedye', 'Tie-dye', 40),
  mk('top', 'puffer', 'Puffer jacket', 50),
  mk('top', 'karate', 'Karate gi', 60),
  mk('top', 'labcoat', 'Lab coat', 80),
  mk('top', 'dino', 'Dino hoodie', 100),
  mk('top', 'rainbow', 'Rainbow sweater', 0, { type: 'chores', n: 60 }),
  mk('bottom', 'joggers', 'Joggers'),
  mk('bottom', 'bikeshorts', 'Bike shorts', 10),
  mk('bottom', 'track', 'Track pants', 15),
  mk('bottom', 'ripped', 'Ripped jeans', 25),
  mk('bottom', 'plaidskirt', 'Plaid skirt', 25),
  mk('bottom', 'flares', 'Flares', 30),
  mk('bottom', 'sparkleskirt', 'Sparkle skirt', 0, { type: 'chores', n: 20 }),
  mk('shoes', 'maryjanes', 'Mary Janes', 10),
  mk('shoes', 'clogs', 'Garden clogs', 15),
  mk('shoes', 'cleats', 'Soccer cleats', 25),
  mk('shoes', 'ballet', 'Ballet slippers', 25),
  mk('shoes', 'cowboy', 'Cowboy boots', 40),
  mk('shoes', 'lightup', 'Light-up sneakers', 70),
  mk('shoes', 'bunnyslippers', 'Bunny slippers', 0, { type: 'chores', n: 15 }),
  mk('hat', 'clips', 'Hair clips'),
  mk('hat', 'bucket', 'Bucket hat', 15),
  mk('hat', 'beret', 'Beret', 20),
  mk('hat', 'sunhat', 'Sun hat', 30),
  mk('hat', 'antennae', 'Bug antennae', 30),
  mk('hat', 'chef', 'Chef hat', 40),
  mk('hat', 'cowboy', 'Cowboy hat', 45),
  mk('hat', 'propeller', 'Propeller cap', 50),
  mk('hat', 'pirate', 'Pirate hat', 70),
  mk('hat', 'viking', 'Viking helmet', 90),
  mk('hat', 'tophat', 'Top hat', 100),
  mk('hat', 'unicorn', 'Unicorn horn', 120),
  mk('hat', 'halo', 'Halo', 0, { type: 'chores', n: 100 }),
  mk('hat', 'gradcap', 'Graduation cap', 0, { type: 'tasks', n: 200 }),
  mk('glasses', 'thick', 'Thick frames', 15),
  mk('glasses', 'aviator', 'Aviators', 40),
  mk('glasses', 'goggles', 'Swim goggles', 30),
  mk('glasses', '3d', '3D glasses', 35),
  mk('glasses', 'eyepatch', 'Pirate patch', 40),
  mk('glasses', 'monocle', 'Fancy monocle', 80),
  mk('glasses', 'rainbow', 'Rainbow shades', 0, { type: 'streak', n: 15 }),
  mk('earrings', 'moons', 'Moon earrings', 30),
  mk('earrings', 'bolts', 'Lightning bolts', 30),
  mk('earrings', 'cherries', 'Cherries', 35),
  mk('earrings', 'flowers', 'Flower studs', 35),
  mk('earrings', 'drops', 'Raindrops', 40),
  mk('earrings', 'feathers', 'Feathers', 50),
  mk('earrings', 'rainbows', 'Rainbows', 0, { type: 'chores', n: 30 }),
  mk('necklace', 'bowtie', 'Bow tie', 20),
  mk('necklace', 'tie', 'Necktie', 25),
  mk('necklace', 'bandana', 'Bandana', 25),
  mk('necklace', 'choker', 'Choker', 30),
  mk('necklace', 'scarf', 'Cozy scarf', 40),
  mk('necklace', 'whistle', 'Coach whistle', 0, { type: 'chores', n: 50 }),
  mk('necklace', 'lei', 'Flower lei', 70),
  mk('bracelet', 'beads', 'Bead bracelet', 15),
  mk('bracelet', 'sweatband', 'Sweatband', 15),
  mk('bracelet', 'silver', 'Silver cuff', 30),
  mk('bracelet', 'pearls', 'Pearl bracelet', 50),
  mk('bracelet', 'glow', 'Glow bracelet', 0, { type: 'hours', n: 10 }),
  mk('back', 'balloons', 'Balloons', 60),
  mk('back', 'kite', 'Kite', 70),
  mk('back', 'skateboard', 'Skateboard', 90),
  mk('back', 'guitar', 'Guitar', 120),
  mk('back', 'shell', 'Turtle shell', 120),
  mk('back', 'bat', 'Bat wings', 150),
  mk('back', 'fairy', 'Fairy wings', 0, { type: 'chores', n: 75 }),
  mk('pet', 'mouse', 'Mouse', 80),
  mk('pet', 'frog', 'Frog', 80),
  mk('pet', 'turtle', 'Turtle', 100),
  mk('pet', 'pig', 'Piglet', 100),
  mk('pet', 'owl', 'Owl', 120),
  mk('pet', 'bear', 'Bear cub', 130),
  mk('pet', 'koala', 'Koala', 150),
  mk('pet', 'octopus', 'Octopus', 160),
  mk('pet', 'axolotl', 'Axolotl', 200),
  mk('pet', 'lion', 'Lion cub', 250),
  mk('pet', 'robot', 'Robo pet', 0, { type: 'chores', n: 150 }),
];

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

export const isStarter = (i: Item) => i.price === 0 && !i.unlock;

export function unlockText(u: Unlock) {
  if (u.type === 'tasks') return `Finish ${u.n} assignment${u.n === 1 ? '' : 's'}`;
  if (u.type === 'streak') return `Reach a ${u.n}-day streak`;
  if (u.type === 'chores') return `Finish ${u.n} chore${u.n === 1 ? '' : 's'}`;
  return `Do ${u.n} hours of homework`;
}

export interface Progress { tasks: number; bestStreak: number; hours: number; chores?: number }

export function meetsUnlock(u: Unlock, p: Progress) {
  if (u.type === 'tasks') return p.tasks >= u.n;
  if (u.type === 'streak') return p.bestStreak >= u.n;
  if (u.type === 'chores') return (p.chores || 0) >= u.n;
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
