import type { Problem, Topic } from './types';
import { pick, rand, shuffle } from './num';

// Kindergarten (Common Core K.OA, K.G): add & subtract within 10, shapes.

const THINGS: [string, string][] = [
  ['🍎', 'apples'], ['🐶', 'puppies'], ['🐟', 'fish'], ['⭐', 'stars'], ['🚗', 'cars'], ['🦆', 'ducks'],
  ['🍓', 'strawberries'], ['🐸', 'frogs'], ['⚽', 'balls'], ['🧁', 'cupcakes'], ['🐞', 'ladybugs'], ['🎈', 'balloons'],
];
const countUp = (from: number, n: number) => Array.from({ length: n }, (_, i) => from + i + 1).join(', ');
const countDown = (from: number, n: number) => Array.from({ length: n }, (_, i) => from - i - 1).join(', ');

function kAdd(ch: boolean): Problem {
  const [emoji, name] = pick(THINGS);
  if (ch) {
    if (Math.random() < 0.5) {
      const a = rand(1, 9);
      return {
        text: 'How many more to make 10?', expr: `${a} + □ = 10`, answer: String(10 - a),
        say: `${a} plus how many makes 10?`,
        hint: `Hold up ${a} fingers. How many fingers are still down?`,
        hint2: `Start at ${a} and count up to 10: ${countUp(a, 10 - a)}. How many numbers did you say?`,
        solution: [`${a} + ${10 - a} = 10`],
      };
    }
    const a = rand(2, 7), b = rand(1, 10 - a);
    return {
      text: 'Add.', expr: `${a} + ${b} = ?`, answer: String(a + b), say: `${a} plus ${b}`,
      hint: `Start with the bigger number, ${Math.max(a, b)}, in your head. Count up ${Math.min(a, b)} more on your fingers.`,
      hint2: `${Math.max(a, b)}… ${countUp(Math.max(a, b), Math.min(a, b))}`,
      solution: [`${a} + ${b} = ${a + b}`],
    };
  }
  const a = rand(1, 6), b = rand(1, Math.min(5, 10 - a));
  return {
    text: `${a} ${emoji} and ${b} more. How many in all?`, answer: String(a + b),
    say: `${a} ${name} and ${b} more ${name}. How many in all?`,
    pics: { emoji, a, b, op: '+' },
    hint: 'Count every picture. Touch each one as you count!',
    traps: [[String(a), `You counted the first group. Now count the ${b} more too!`], [String(b), `Count the first group too!`]],
    hint2: `Start at ${a}. Count up ${b} more: ${countUp(a, b)}.`,
    solution: [`${a} + ${b} = ${a + b}`],
  };
}

function kSub(ch: boolean): Problem {
  const [emoji, name] = pick(THINGS);
  if (ch) {
    const a = rand(3, 10), b = rand(1, a - 1);
    if (Math.random() < 0.4) {
      return {
        text: 'What number goes in the box?', expr: `${a} − □ = ${a - b}`, answer: String(b), say: `${a} take away how many leaves ${a - b}?`,
        hint: `Start at ${a}. Count back until you reach ${a - b}.`,
        hint2: `${a}… ${countDown(a, b)}. How many numbers did you say?`,
        solution: [`${a} − ${b} = ${a - b}`],
      };
    }
    return {
      text: 'Subtract.', expr: `${a} − ${b} = ?`, answer: String(a - b), say: `${a} take away ${b}`,
      hint: `Hold up ${a} fingers. Put ${b} down. How many are still up?`,
      traps: [[String(a + b), 'Oops, that is adding! Take away means there will be FEWER.']],
      hint2: `Start at ${a}. Count back ${b}: ${countDown(a, b)}.`,
      solution: [`${a} − ${b} = ${a - b}`],
    };
  }
  const a = rand(2, 10), b = rand(1, Math.min(5, a));
  return {
    text: `There are ${a} ${emoji}. ${b} go away. How many are left?`, answer: String(a - b),
    say: `There are ${a} ${name}. ${b} go away. How many are left?`,
    pics: { emoji, a, b, op: '-' },
    hint: 'Don’t count the crossed-out ones. Count only the ones still there.',
    traps: [[String(a), 'That’s how many there were at the start. Some went away!'], [String(a + b), 'Oops, that is adding! Some went AWAY, so there are fewer.']],
    hint2: `Start at ${a}. Count back ${b}: ${countDown(a, b)}.`,
    solution: [`${a} − ${b} = ${a - b}`],
  };
}

export const SHAPES: Record<string, { name: string; sides?: number; corners?: number; solid?: boolean; faces?: number }> = {
  circle: { name: 'circle', sides: 0, corners: 0 },
  square: { name: 'square', sides: 4, corners: 4 },
  triangle: { name: 'triangle', sides: 3, corners: 3 },
  rectangle: { name: 'rectangle', sides: 4, corners: 4 },
  hexagon: { name: 'hexagon', sides: 6, corners: 6 },
  cube: { name: 'cube', solid: true, faces: 6 },
  sphere: { name: 'sphere', solid: true, faces: 0 },
  cone: { name: 'cone', solid: true },
  cylinder: { name: 'cylinder', solid: true },
};
const FLAT = ['circle', 'square', 'triangle', 'rectangle', 'hexagon'];
const SOLID = ['cube', 'sphere', 'cone', 'cylinder'];
const SHAPE_HINT: Record<string, string> = {
  circle: 'A circle is round, with no corners at all.',
  square: 'A square has 4 sides that are all the same length.',
  triangle: 'A triangle has 3 sides and 3 corners.',
  rectangle: 'A rectangle has 4 sides: 2 long and 2 short.',
  hexagon: 'A hexagon has 6 sides, like a honeycomb.',
  cube: 'A cube looks like a box or a dice.',
  sphere: 'A sphere is round like a ball.',
  cone: 'A cone looks like an ice cream cone or a party hat.',
  cylinder: 'A cylinder looks like a can of soup.',
};

function kShapes(ch: boolean): Problem {
  const v = ch ? rand(0, 4) : rand(0, 3);
  if ((ch && v === 0) || (!ch && v === 0) || (!ch && v === 3)) {
    const pool = ch || v === 3 ? (Math.random() < 0.5 ? SOLID : FLAT) : ['circle', 'square', 'triangle', 'rectangle'];
    const ans = pick(pool);
    const choices = shuffle([ans, ...shuffle(pool.filter((x) => x !== ans)).slice(0, 2)]);
    return {
      text: `Which one is a ${SHAPES[ans].name}?`, answer: ans, choices, shapeChoices: true,
      say: `Which one is a ${SHAPES[ans].name}?`,
      hint: SHAPE_HINT[ans], solution: [`This is a ${SHAPES[ans].name}.`], shape: ans,
    };
  }
  if (v === 1 || (ch && v === 3)) {
    const ans = ch ? pick(['triangle', 'square', 'rectangle', 'hexagon']) : pick(['triangle', 'square', 'rectangle']);
    const what = Math.random() < 0.5 ? 'sides' : 'corners';
    const n = SHAPES[ans][what]!;
    return {
      text: `How many ${what} does this shape have?`, answer: String(n), shape: ans,
      say: `How many ${what} does this shape have?`,
      hint: what === 'sides' ? 'Trace each straight side with your finger and count.' : 'Touch each pointy corner and count.',
      hint2: `Start at the top and go all the way around. It is a ${SHAPES[ans].name}!`,
      solution: [`A ${SHAPES[ans].name} has ${n} ${what}.`],
    };
  }
  if (v === 2) {
    const pool = ch ? [...FLAT, ...SOLID] : FLAT.slice(0, 4);
    const ans = pick(pool);
    return {
      text: 'What is this shape called?', answer: SHAPES[ans].name, shape: ans,
      choices: shuffle([ans, ...shuffle(pool.filter((x) => x !== ans)).slice(0, 2)]).map((x) => SHAPES[x].name),
      say: 'What is this shape called?',
      hint: SHAPE_HINT[ans], solution: [`This is a ${SHAPES[ans].name}.`],
    };
  }
  // challenge: flat or solid
  const ans = pick([...FLAT, ...SOLID]);
  return {
    text: 'Is this shape flat or solid?', answer: SHAPES[ans].solid ? 'solid' : 'flat', choices: ['flat', 'solid'], shape: ans,
    say: 'Is this shape flat, or solid?',
    hint: 'Flat shapes are like drawings on paper. Solid shapes you can pick up and hold, like a ball or a box.',
    solution: [`A ${SHAPES[ans].name} is ${SHAPES[ans].solid ? 'solid' : 'flat'}.`],
  };
}

export const K_TOPICS: Topic[] = [
  {
    id: 'k-add', name: 'Adding', emoji: '➕', blurb: 'Put together, up to 10',
    lesson: { title: 'Put them together', tip: [
      'Adding means putting groups together.',
      'Count the first group. Then keep counting the new ones.',
      'You can use your fingers!',
    ] },
    gen: kAdd,
  },
  {
    id: 'k-sub', name: 'Take away', emoji: '➖', blurb: 'How many are left?',
    lesson: { title: 'Take some away', tip: [
      'Take away means some leave.',
      'Cross out the ones that go away.',
      'Count the ones that are left.',
    ] },
    gen: kSub,
  },
  {
    id: 'k-shapes', name: 'Shapes', emoji: '🔺', blurb: 'Circles, squares, cubes…',
    lesson: { title: 'Shapes are everywhere', tip: [
      'Count the sides and corners to tell flat shapes apart.',
      'Triangle: 3 sides. Square: 4 sides, all the same. Rectangle: 2 long and 2 short.',
      'Solid shapes you can hold: cube (box), sphere (ball), cone, cylinder (can).',
    ] },
    gen: kShapes,
  },
];
