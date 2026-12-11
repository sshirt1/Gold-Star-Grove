import { LOOKS, type Emotion } from '../expressions';
import type { CastId } from '../Scene';
import { choice, no, ok, type Level, type SocItem, type Unit } from '../types';

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const GIRLS: CastId[] = ['lila', 'ella', 'ava', 'priya', 'grace', 'zoe', 'mia', 'noor', 'rosie'];
const EASY: Emotion[] = ['happy', 'sad', 'angry', 'scared', 'surprised', 'excited'];
const MEDIUM: Emotion[] = ['worried', 'embarrassed', 'frustrated', 'bored', 'jealous', 'proud', 'disappointed', 'confused', 'nervous', 'lonely', 'shy', 'annoyed'];
// feelings that look alike: never put them together on Easy
const LOOKALIKE: Record<string, Emotion[]> = {
  happy: ['excited'], excited: ['happy', 'surprised'], surprised: ['scared', 'excited'], scared: ['surprised', 'worried'],
  worried: ['nervous', 'scared'], nervous: ['worried', 'shy'], sad: ['lonely', 'disappointed', 'hurt'], lonely: ['sad', 'disappointed'],
  disappointed: ['sad', 'lonely'], angry: ['frustrated', 'annoyed'], frustrated: ['angry', 'annoyed'], annoyed: ['angry', 'frustrated', 'bored'],
  bored: ['annoyed'], embarrassed: ['shy', 'nervous'], shy: ['embarrassed', 'nervous'], jealous: ['annoyed', 'angry'],
};
const HE = (id: CastId) => (['max', 'dad', 'jake', 'sam'].includes(id) ? 'he' : 'she');

function genFace(level: Level): SocItem {
  const who = pick(GIRLS);
  const pool = level === 'easy' ? EASY : MEDIUM;
  const feel = pick(pool);
  const others = shuffle(pool.filter((e) => e !== feel && (level !== 'easy' || !(LOOKALIKE[feel] || []).includes(e))));
  const n = level === 'easy' ? 3 : 4;
  const wrong = others.slice(0, n - 1);
  const name = who === 'rosie' ? 'Rosie' : who.charAt(0).toUpperCase() + who.slice(1);
  if (level === 'medium' && Math.random() < 0.35) {
    // which clue shows the feeling?
    return choice(`gen-clue-${feel}`, { bg: 'plain', chars: [[who, feel]] }, undefined, `${name} feels ${feel}. Which clue shows it?`, shuffle([
      ok(LOOKS[feel], `Yes! ${LOOKS[feel].charAt(0).toUpperCase() + LOOKS[feel].slice(1)}: those are the clues for ${feel}.`),
      ...wrong.slice(0, 2).map((e) => no(LOOKS[e], `Those clues fit ${e}. Look again at ${name}’s eyebrows, mouth and arms.`)),
    ]), 'Faces have three big clues: eyebrows, eyes and mouth. Bodies add more: arms, shoulders and hands.');
  }
  return choice(`gen-${level}-${feel}-${who}`, level === 'easy' ? { bg: 'plain', close: true, chars: [[who, feel]] } : { bg: 'plain', chars: [[who, feel]] }, undefined,
    `How does ${name} feel?`,
    shuffle([feel, ...wrong]).map((e) => (e === feel
      ? ok(e.charAt(0).toUpperCase() + e.slice(1), `Yes! Look: ${LOOKS[e]}.`)
      : no(e.charAt(0).toUpperCase() + e.slice(1), `Not quite. ${e.charAt(0).toUpperCase() + e.slice(1)} looks like ${LOOKS[e]}. Look at ${name}’s ${level === 'easy' ? 'eyebrows and mouth' : 'face AND body'} again.`))),
    level === 'easy' ? 'Check the eyebrows first, then the mouth.' : `Bodies talk too! ${HE(who) === 'she' ? 'Her' : 'His'} arms and shoulders are clues.`);
}

const hard: SocItem[] = [
  choice('fh-fine', { bg: 'bedroom', chars: [['ella', 'annoyed', 'crossed']], say: [[0, 'I’m FINE.']] }, 'Lila asks Ella if she’s okay. Ella says “I’m fine,” with crossed arms and a sideways look.',
    'What does Ella probably really feel?', [
      ok('Upset or annoyed, but she doesn’t want to talk yet', 'Right. Her words say “fine,” but her face and arms say upset. When words and body don’t match, believe the body.'),
      no('Totally fine and happy', 'Her words say fine, but look at her crossed arms and her mouth. Bodies often tell the truth.'),
      no('Excited', 'Excited looks like big eyes and a big smile. Ella’s face doesn’t show that.'),
    ], 'When words and body language don’t match, the body is usually the truer clue. A kind move: “Okay. I’m here if you want to talk later.”'),
  choice('fh-sarcasm', { bg: 'kitchen', chars: [['ella', 'annoyed'], ['max', 'guilty']], props: [['🥛', 200, 230, 30]], say: [[0, 'Oh, great. Just great.']] }, 'Max spills milk all over Ella’s homework. Ella says, “Oh, great. Just great.”',
    'What does Ella mean?', [
      ok('It’s NOT great. She’s frustrated.', 'Yes! That’s sarcasm: saying the opposite of what you mean, with an annoyed tone and face.'),
      no('She thinks the spill is great', 'Listen to the tone and look at her face. When people say “great” like that after something bad, they mean the opposite.'),
      no('She wants more milk', 'The words are about the spill, and her face is annoyed. She means it’s not great at all.'),
    ], 'Sarcasm = words say one thing, tone and face say the opposite. Check: does the situation match the words?'),
  choice('fh-smile-alone', { bg: 'playground', chars: [['lila', 'lonely'], ['ava', 'happy', 'cheer'], ['zoe', 'excited', 'cheer']], props: [['⚽', 300, 232]] }, 'At recess, Lila stands by the slide, watching Ava and Zoe play ball.',
    'What might Lila be feeling and wanting?', [
      ok('Left out, and wishing she could join', 'Good detective work: she’s watching them with droopy eyes and her shoulders down. She probably wants to play.'),
      no('Bored of ball games', 'Bored people usually look away. Lila is watching closely, and she looks sad.'),
      no('Angry at Ava and Zoe', 'Angry looks like eyebrows down and crossed arms. Lila looks more sad than mad.'),
    ], 'Where someone’s eyes go shows what they’re interested in.'),
  choice('fh-mixed', { bg: 'party', chars: [['lila', 'nervous'], ['grace', 'happy', 'wave']], say: [[1, 'Hi! You came!']] }, 'Lila walks into Grace’s birthday party. She doesn’t know anyone except Grace.',
    'Lila can feel two things at once. Which two fit best?', [
      ok('Excited AND nervous', 'Yes! Lots of new things make us feel excited and nervous together. Both feelings are normal.'),
      no('Bored AND angry', 'Nothing in the picture shows bored or angry. A party with new people often brings two feelings: excited and nervous.'),
      no('Only happy', 'She might be happy too, but look at her stiff grin and the sweat drop. Something is making her nervous.'),
    ], 'People can have two feelings at the same time. That’s called mixed feelings.'),
  choice('fh-eyeroll', { bg: 'classroom', chars: [['lila', 'excited', 'point'], ['noor', 'bored', 'chin']], say: [[0, '…and then my horse book has a chapter about hooves, and…']] }, 'Lila has been telling Noor about her horse book for a long time.',
    'What is Noor’s body saying?', [
      ok('“I’m losing interest. Maybe it’s my turn to talk.”', 'Yes. Head on her hand and droopy eyes mean she’s getting bored. A good move: ask Noor a question about what SHE likes.'),
      no('“Keep going, I love horses!”', 'If she loved it, she’d be leaning in with bright eyes. Noor’s head is resting on her hand.'),
      no('“I’m scared.”', 'Scared looks like wide eyes and hands by the face. Noor looks bored.'),
    ], 'Check your listener’s face while you talk. Bored signs: looking away, head on a hand, short answers.'),
  choice('fh-whisper', { bg: 'hallway', chars: [['priya', 'happy'], ['grace', 'happy'], ['lila', 'worried']] }, 'Lila walks by while Priya and Grace whisper and laugh.',
    'Lila thinks they might be laughing at her. What’s the best way to read this?', [
      ok('I don’t know yet. They could be laughing about anything.', 'Yes! Our brains sometimes jump to the worst idea. They aren’t looking at Lila, so there’s no clue it’s about her.'),
      no('They’re definitely laughing at me', 'That’s a thinking trap called jumping to conclusions. What clue shows it’s about Lila? They aren’t even looking at her.'),
      no('They’re angry', 'They’re smiling and laughing. Those aren’t angry clues.'),
    ], 'Before deciding what someone means, ask yourself: “What’s my clue?”'),
  choice('fh-tone', { bg: 'living', chars: [['mom', 'frustrated', 'hips'], ['lila', 'guilty']], say: [[0, 'Lila. Shoes. NOW.']] }, 'Mom asked Lila three times to put her shoes away. This time her voice is louder and slower.',
    'What does Mom’s tone of voice tell Lila?', [
      ok('Mom is losing patience. Do it right away.', 'Right. A louder, slower voice with short words means someone is frustrated and serious.'),
      no('Mom is joking around', 'Joking sounds light and comes with a smile. Mom has her hands on her hips and a tight face.'),
      no('Mom is sad', 'Sad voices are usually quiet and slow. This is a firm, frustrated voice.'),
    ], 'Tone of voice is a clue too: loud, soft, fast, slow, sing-songy, or flat.'),
  choice('fh-polite', { bg: 'party', chars: [['grace', 'disappointed', 'hold'], ['lila', 'happy']], props: [['🧦', 200, 210, 30]], say: [[0, 'Oh… socks. Thanks.']] }, 'Grace opens a gift from her aunt. It’s socks. She says “Oh… thanks,” with a small, tight smile.',
    'How does Grace probably feel inside?', [
      ok('A little disappointed, but trying to be polite', 'Yes! People sometimes hide disappointment to be kind. The pause and tight smile are the clues.'),
      no('Super excited about the socks', 'Excited would be a big smile and a fast, happy voice. Notice the pause: “Oh… thanks.”'),
      no('Angry at her aunt', 'Angry looks like frowning and crossed arms. She’s being polite, just not thrilled.'),
    ], 'A pause and a small smile can mean “I’m being polite.” That’s a kind thing people do.'),
  choice('fh-step-back', { bg: 'lunch', chars: [['lila', 'excited', 'cheer'], ['mia', 'nervous']] }, 'Lila is very excited to meet the new girl, Mia. She stands really close and talks fast. Mia leans back and looks away.',
    'What is Mia’s body saying?', [
      ok('“This is a lot. Can you give me some space?”', 'Yes. Leaning back and looking away mean someone feels a bit crowded. Take a step back and slow down.'),
      no('“I want you to come closer!”', 'When people want you closer, they lean in and face you. Mia is leaning away.'),
      no('“I’m angry at you.”', 'She looks nervous, not angry. Her eyebrows are up, and she’s looking away.'),
    ], 'Personal space: about one arm’s length. If someone leans back, give them more room.'),
  choice('fh-proud-sad', { bg: 'gym', chars: [['zoe', 'proud', 'hips'], ['lila', 'disappointed']], props: [['🏆', 120, 160, 34]] }, 'Zoe won the race. Lila came in second.',
    'Which sentence fits BOTH girls?', [
      ok('Zoe feels proud, and Lila feels disappointed.', 'Yes. The same event can feel very different to two people.'),
      no('They both feel proud.', 'Look at Lila: droopy eyes and a tight mouth. She’s more disappointed than proud.'),
      no('They both feel disappointed.', 'Zoe has her hands on her hips and a big smile. That’s proud!'),
    ], 'Same event, different feelings. That’s what perspective means.'),
];

export const FACES: Unit = {
  id: 'soc-faces', step: 1, name: 'Reading faces & bodies', emoji: '😊', blurb: 'Feelings from faces, bodies and voices',
  learn: [
    { level: 'easy', title: 'Be a face detective', lines: ['Faces have 3 big clues: eyebrows, eyes and mouth.', 'Eyebrows down in the middle = angry. Eyebrows up in the middle = sad or worried.', 'Eyebrows way up and an “O” mouth = surprised.'],
      scene: { bg: 'plain', chars: [['lila', 'sad'], ['ava', 'angry'], ['grace', 'surprised']] },
      check: { q: 'Whose eyebrows are pulled DOWN in the middle?', options: [ok('Ava (the middle one)', 'Yes! Eyebrows down in the middle means angry.'), no('Lila', 'Lila’s eyebrows go UP in the middle. That’s sad.'), no('Grace', 'Grace’s eyebrows are way up. That’s surprised.')] } },
    { level: 'easy', title: 'Happy or excited?', lines: ['Some feelings are cousins: happy and excited, sad and lonely.', 'Excited is happy with extra energy: big eyes, a big open smile, maybe arms up.'],
      scene: { bg: 'plain', chars: [['priya', 'happy'], ['zoe', 'excited']] } },
    { level: 'medium', title: 'Bodies talk too', lines: ['Crossed arms often mean upset or closed off.', 'Hands on hips can mean proud OR frustrated. Check the face!', 'Shoulders down and head low can mean sad or lonely.', 'Hiding the face can mean embarrassed or upset.'],
      scene: { bg: 'plain', chars: [['noor', 'annoyed', 'crossed'], ['zoe', 'proud', 'hips'], ['mia', 'embarrassed', 'cover']] },
      check: { q: 'Zoe and an angry kid could both have hands on hips. How do you tell them apart?', options: [ok('Look at the face', 'Yes! Body + face together give the best answer.'), no('Look at their shoes', 'Shoes don’t show feelings. Look at the face.'), no('You can’t', 'You can! The face tells you which feeling it is.')] } },
    { level: 'medium', title: 'Tricky lookalikes', lines: ['Worried: eyebrows up, wavy mouth.', 'Embarrassed: pink cheeks, hiding or squinting.', 'Jealous: narrow eyes looking sideways at someone else.', 'Bored: half-closed eyes, flat mouth, head on hand.'],
      scene: { bg: 'plain', chars: [['grace', 'worried'], ['priya', 'jealous'], ['noor', 'bored']] } },
    { level: 'hard', title: 'When words and faces don’t match', lines: ['“I’m fine” with crossed arms probably means NOT fine.', 'Sarcasm: saying “Great!” when something bad happens means the opposite.', 'When words and body don’t match, believe the body. Then check kindly: “You seem upset. Want to talk?”'],
      scene: { bg: 'bedroom', chars: [['ella', 'annoyed', 'crossed']], say: [[0, 'I’m FINE.']] } },
    { level: 'hard', title: 'Don’t jump to conclusions', lines: ['Sometimes our brain guesses the worst: “They’re laughing at me.”', 'Ask: “What’s my clue?” If there’s no clue, it’s just a guess.', 'Think of other reasons: maybe they heard a joke.'],
      scene: { bg: 'hallway', chars: [['priya', 'happy'], ['grace', 'happy'], ['lila', 'worried']], say: [[2, 'Are they laughing at me?', 'think']] } },
  ],
  items: { easy: [], medium: [], hard },
  gen: genFace,
};
