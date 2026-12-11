import { choice, no, ok, open, type Level, type SocItem } from '../types';

/**
 * Extra activities added when quizzes grew to 10 (V7), merged into each unit's pools.
 * Easy pools need 10+ pick-an-answer items; Medium/Hard need 7+ picks and 3+ typed.
 */
export const MORE: Record<string, Partial<Record<Level, SocItem[]>>> = {
  'soc-detective': {
    easy: [
      choice('xde-dentist', { bg: 'plain', chars: [['max', 'scared'], ['dad', 'calm']], props: [['🦷', 200, 60, 34]] }, 'Max and Dad are in a waiting room. There’s a big tooth sign on the wall.', 'Why might Max look scared?', [
        ok('He’s about to see the dentist', 'Yes! The tooth sign is the clue, and lots of kids feel scared at the dentist.'),
        no('He just won a prize', 'Winning a prize would make him happy, not scared.'),
        no('He’s bored of his toys', 'Bored looks droopy, not scared. Look at the sign.'),
      ]),
      choice('xde-gym-tired', { bg: 'gym', chars: [['zoe', 'calm'], ['lila', 'neutral', 'slump']], props: [['🏀', 200, 230, 26], ['💧', 245, 120, 18]] }, undefined, 'What did Lila probably just do?', [
        ok('Played a hard game in gym and is tired', 'Yes: the gym, the ball, and her slumped body with sweat are the clues.'),
        no('Woke up from a nap', 'She’s in the gym, not her bed.'),
        no('Got a new puppy', 'There’s no puppy clue, and she doesn’t look excited.'),
      ]),
    ],
    medium: [
      open('xdm-predict-spill', { bg: 'lunch', chars: [['jake', 'surprised'], ['lila', 'surprised']], props: [['🥛', 200, 200, 28]] }, 'Jake’s elbow just knocked Lila’s milk carton. It’s tipping over.', 'Be a detective: what will probably happen next, and how might each of them feel?', [
        'The milk will spill. Jake will feel embarrassed and Lila might feel annoyed.',
        'Jake will probably say sorry and grab napkins. Lila might say “It’s okay.”',
        'Lila’s lunch might get wet and she’ll feel frustrated. Jake will feel bad.',
      ], 'Use what you see now to guess what happens next.'),
      open('xdm-why-quiet', { bg: 'bus', chars: [['priya', 'sad'], ['lila', 'neutral']], props: [['🐶', 300, 110, 22]] }, 'Priya is usually chatty on the bus. Today she’s quiet and holding a picture of her dog.', 'What might be going on? What clues did you use?', [
        'Maybe her dog is sick or lost. The clues are the dog picture and her sad face.',
        'Something sad might have happened with her dog, because she’s holding its picture and not talking.',
        'She could be missing her dog. She’s quiet, which is different from usual.',
      ], 'When someone acts DIFFERENT from usual, that is a clue too.'),
    ],
    hard: [
      choice('xdh-fake-fine', { bg: 'hallway', chars: [['grace', 'sad', 'hold'], ['lila', 'worried']], say: [[0, 'I’m FINE.']], props: [['📄', 115, 200, 20]] }, 'Grace is holding a test with a red mark on it.', 'What is the best detective guess?', [
        ok('She’s upset about her grade, even though she says she’s fine', 'Yes. Her face and the test are stronger clues than her words.'),
        no('She’s totally fine because she said so', 'Words are only one clue. Her face and the test say something else.'),
        no('She’s mad at Lila', 'She isn’t looking at Lila angrily. The clue is the test.'),
      ], 'When words and clues don’t match, trust the clues and check in kindly.'),
    ],
  },

  'soc-shoes': {
    easy: [
      choice('xse-max-lego', { bg: 'living', chars: [['max', 'proud', 'cheer'], ['lila', 'happy']], props: [['🏰', 120, 200, 40]] }, 'Max spent all afternoon building a big Lego castle.', 'If you were Max, how would you feel?', [
        ok('Proud', 'Yes! He worked hard and finished something big.'),
        no('Bored', 'He’s cheering. That’s not bored.'),
        no('Scared', 'Nothing scary is happening. He’s showing off his castle.'),
      ]),
    ],
    medium: [
      choice('xsm-ella-phone', { bg: 'bedroom', chars: [['ella', 'annoyed', 'hold'], ['lila', 'excited', 'point']], say: [[1, 'Ella! Ella! Look at my drawing!']] }, 'Ella is texting her friend about something important. Lila keeps interrupting.', 'How might Ella feel, and why?', [
        ok('Annoyed, because she’s in the middle of something and keeps getting interrupted', 'Yes. It’s not that she doesn’t care. The timing is bad for her.'),
        no('Excited to see the drawing right now', 'Her face says annoyed. She’s busy with something else.'),
        no('Scared of Lila', 'Nothing scary is happening. She just wants a minute.'),
      ], 'If someone is busy, wait for a good moment, or ask “Can I show you something when you’re done?”'),
      choice('xsm-rosie-left-out', { bg: 'living', chars: [['lila', 'happy'], ['max', 'happy'], ['rosie', 'sad']], props: [['🃏', 150, 225, 24]] }, 'Lila and Max are playing a card game for big kids. Rosie, 4, is watching.', 'How might Rosie feel, and what could Lila do?', [
        ok('Left out. Lila could give her a job, like shuffling or picking who goes first.', 'Yes! Small kids feel left out when they can’t join. A little job helps a lot.'),
        no('Happy just watching forever', 'Her face is sad. She wants to be part of it.'),
        no('Angry, so Lila should tell her to leave', 'That would make Rosie feel worse.'),
      ]),
    ],
    hard: [
      choice('xsh-dad-tired', { bg: 'kitchen', chars: [['dad', 'frustrated', 'face'], ['lila', 'neutral']], props: [['💻', 300, 175, 30]] }, 'Dad just got off a long work call. Lila wanted to ask if her friend can come over.', 'What should Lila think about before asking?', [
        ok('Dad seems stressed, so she could wait a few minutes or ask gently', 'Yes. Reading his mood first makes a “yes” more likely, and it’s kind.'),
        no('Ask right away, loudly, before he says no', 'Rushing a stressed person usually doesn’t go well.'),
        no('Dad is upset with her', 'His stress is about work, not about Lila.'),
      ], 'Before asking for something, check: is this a good time for them?'),
    ],
  },

  'soc-solve': {
    easy: [
      choice('xpe-spilled-paint', { bg: 'classroom', chars: [['lila', 'embarrassed'], ['teacher', 'calm']], props: [['🎨', 200, 230, 26]] }, 'Lila spilled a little paint on the table in art class.', 'How big is this problem?', [
        ok('Small: she can clean it up with a paper towel', 'Yes! It’s a quick fix. Small problem, small reaction.'),
        no('Huge: the worst thing ever', 'It’s just a little paint. It cleans up fast.'),
        no('Medium: she needs to call home', 'No need. She can fix it herself in a minute.'),
      ], 'Small problems → small reactions. Ask: “Can I fix this quickly?”'),
    ],
    medium: [
      choice('xpm-forgot-lunch', { bg: 'lunch', chars: [['lila', 'worried'], ['noor', 'neutral']] }, 'Lila forgot her lunch at home.', 'What is a good way to solve it?', [
        ok('Tell a lunch teacher so they can help, like calling home or getting a school lunch', 'Yes. Asking an adult for help is a smart, calm solution.'),
        no('Don’t eat and say nothing all day', 'She’d be hungry, and the grown-ups could have helped.'),
        no('Take food from someone’s tray', 'Taking without asking isn’t okay.'),
      ], 'When you can’t fix it yourself, ask a trusted adult.'),
    ],
    hard: [
      choice('xph-two-friends', { bg: 'playground', chars: [['ava', 'happy', 'wave'], ['lila', 'confused'], ['priya', 'happy', 'wave']], say: [[0, 'Sit with me!'], [2, 'No, with me!']] }, 'Ava and Priya both want Lila to sit with them at the assembly.', 'Which solution is most fair to everyone?', [
        ok('Suggest all three sit together, or take turns each assembly', 'Yes. That way nobody feels picked over.'),
        no('Pick one and ignore the other', 'The other friend would feel hurt.'),
        no('Sit alone so nobody is upset', 'Then Lila misses out, and both friends still feel bad.'),
      ], 'Look for a solution where everyone gets something.'),
    ],
  },

  'soc-friends': {
    easy: [
      choice('xfe-compliment-shoes', { bg: 'hallway', chars: [['mia', 'shy'], ['lila', 'happy', 'point']] }, 'Mia is new. Lila notices her cool sparkly sneakers.', 'What is a friendly, easy first thing to say?', [
        ok('“I love your sneakers!”', 'Yes! A simple compliment is a great, low-pressure start.'),
        no('Say nothing and stare at her shoes', 'Staring without talking can feel awkward.'),
        no('“Where did you get those? Mine are better.”', 'Comparing like that isn’t friendly.'),
      ], 'A compliment is a small, friendly first step. You don’t have to ask to play yet.'),
      choice('xfe-smile-back', { bg: 'classroom', chars: [['noor', 'happy', 'wave'], ['lila', 'shy']] }, 'Noor smiles and waves at Lila across the room.', 'What’s a friendly way to respond?', [
        ok('Smile and wave back', 'Yes! That tells Noor, “I see you, and I’m friendly too.”'),
        no('Look away and pretend she didn’t see', 'Noor might think Lila doesn’t like her.'),
        no('Roll her eyes', 'Eye-rolling sends an unfriendly message.'),
      ]),
    ],
    medium: [
      choice('xfm-join-drawing', { bg: 'library', chars: [['grace', 'calm', 'hold'], ['lila', 'happy']], props: [['✏️', 120, 205, 22]] }, 'Grace is drawing horses during free time. Lila loves drawing horses too.', 'What is a good way to connect?', [
        ok('“Your horse looks awesome! Can I draw next to you?”', 'Yes: a compliment plus a small, easy question.'),
        no('Take her pencils and start drawing', 'Taking someone’s things without asking isn’t friendly.'),
        no('Tell her she drew the legs wrong', 'Correcting someone you just met can feel unkind.'),
      ]),
      choice('xfm-be-patient', { bg: 'playground', chars: [['mia', 'shy'], ['lila', 'happy', 'wave']] }, 'Lila said hi to Mia, the new girl, but Mia only said a quiet “hi” back.', 'What is a good way to think about it?', [
        ok('Mia might be shy or nervous. Keep being friendly over the next few days.', 'Yes. New friendships take time, so be patient and open.'),
        no('Mia doesn’t like her, so give up forever', 'One quiet “hi” doesn’t mean that. New kids are often nervous.'),
        no('Keep talking to her nonstop until she answers more', 'That might feel like too much pressure.'),
      ], 'Friendships grow slowly. Small friendly moments add up.'),
    ],
    hard: [
      choice('xfh-new-friend-old', { bg: 'lunch', chars: [['ava', 'sad'], ['lila', 'happy'], ['mia', 'happy']] }, 'Lila has been sitting with Mia, the new girl, a lot. Her old friend Ava looks sad.', 'What is a kind way to handle it?', [
        ok('Invite Ava to sit with both of them, so nobody is left out', 'Yes. You can have more than one friend, and including people keeps friendships strong.'),
        no('Tell Ava she has to find new friends now', 'That would hurt Ava a lot.'),
        no('Stop talking to Mia so Ava is happy', 'Lila doesn’t have to choose. She can include both.'),
      ], 'Friends can be added. They don’t have to be swapped.'),
    ],
  },

  'soc-no': {
    easy: [
      choice('xne-not-now', { bg: 'playground', chars: [['zoe', 'neutral', 'hold'], ['lila', 'disappointed']], say: [[0, 'Not right now, I’m reading.']], props: [['📖', 110, 200, 22]] }, 'Lila asked Zoe to play, and Zoe said “Not right now.”', 'What is a good response?', [
        ok('“Okay! Maybe later.” Then find something else to do', 'Yes. “Not now” isn’t “never.” Staying friendly keeps the door open.'),
        no('“You’re so mean!”', 'Zoe said no politely. Calling her mean would hurt the friendship.'),
        no('Grab her book so she has to play', 'That would make Zoe upset and less likely to play.'),
      ]),
      choice('xne-different-game', { bg: 'park', chars: [['lila', 'happy', 'point'], ['ava', 'neutral', 'shrug']], say: [[1, 'I don’t really like swings.']], props: [['🛝', 300, 200, 34]] }, 'Lila wants to play on the swings, but Ava doesn’t like swings.', 'What could Lila do?', [
        ok('Ask Ava, “What do you want to do?” and find something together', 'Yes! Asking what the other person likes helps you find something to share.'),
        no('Go on the swings alone and ignore Ava', 'Then they aren’t really playing together.'),
        no('Tell Ava swings are the only fun thing', 'That ignores Ava’s feelings.'),
      ], 'Different likes are okay. Look for something you both enjoy.'),
    ],
    medium: [
      choice('xnm-max-no', { bg: 'living', chars: [['max', 'annoyed', 'crossed'], ['lila', 'hurt']], say: [[0, 'I don’t want to play with YOU.']] }, 'Lila asked her brother Max to play, and he said something hurtful.', 'What is a strong, calm choice for Lila?', [
        ok('Say “That hurt my feelings,” then go do something else for now', 'Yes. She tells him how it felt without being mean back.'),
        no('Yell something mean back at him', 'That usually turns into a bigger fight.'),
        no('Hide in her room and cry all day', 'It’s okay to feel hurt, but she can also tell him or a parent and find something fun.'),
      ], 'Name the feeling calmly: “That hurt my feelings.”'),
      choice('xnm-no-reply', { bg: 'lunch', chars: [['lila', 'excited', 'point'], ['grace', 'neutral'], ['zoe', 'neutral']], say: [[0, 'I saw a rainbow this morning!']] }, 'Lila shared something, and nobody answered.', 'How might Lila feel, and what could she do?', [
        ok('Ignored and a bit sad. She could try again, or talk to someone else who’s listening.', 'Yes. It’s normal to feel that way. It doesn’t mean nobody likes her.'),
        no('She should stop ever talking at lunch', 'One missed reply doesn’t mean that. They may not have heard.'),
        no('She should yell until they listen', 'Yelling would feel rude to them.'),
      ], 'When someone doesn’t respond, it might be that they didn’t hear. Try once more, calmly.'),
    ],
    hard: [
      choice('xnh-group-plans', { bg: 'hallway', chars: [['ava', 'happy'], ['zoe', 'happy'], ['lila', 'disappointed']], say: [[0, 'See you at my house Saturday!']] }, 'Lila hears Ava and Zoe making weekend plans that don’t include her.', 'What is the most helpful way to think about it?', [
        ok('It hurts, but friends sometimes make plans without everyone. It doesn’t mean they don’t like me.', 'Yes. Flexible thinking helps her feel better and stay friends.'),
        no('They hate me and I have no friends', 'That’s an all-or-nothing thought. One plan doesn’t mean that.'),
        no('I should make plans just to leave them out back', 'Getting even usually hurts everyone.'),
      ], 'Ask: “Is there another way to look at this?”'),
    ],
  },

  'soc-talk': {
    easy: [
      choice('xte-ask-back', { bg: 'bus', chars: [['priya', 'happy'], ['lila', 'happy']], say: [[0, 'How was your weekend?'], [1, 'Good! I went swimming.']] }, undefined, 'What could Lila add to keep the conversation going?', [
        ok('“How was YOUR weekend?”', 'Yes! Asking back shows you care about them too.'),
        no('Stop talking and look out the window', 'The conversation would end, and Priya might feel ignored.'),
        no('Talk about swimming for 10 minutes', 'Going on and on doesn’t give Priya a turn.'),
      ], 'After you answer, ask it back.'),
      choice('xte-eye-contact', { bg: 'classroom', chars: [['noor', 'happy', 'point'], ['lila', 'neutral']], say: [[0, 'Look at my science project!']] }, 'Noor is telling Lila about her project.', 'Which shows Lila is listening?', [
        ok('Looking at Noor and nodding', 'Yes! Looking and nodding tell someone you’re listening.'),
        no('Playing with her pencil and looking away', 'That can look like she doesn’t care.'),
        no('Interrupting to talk about her own project', 'Wait for Noor to finish first.'),
      ]),
    ],
    medium: [
      choice('xtm-tone', { bg: 'kitchen', chars: [['mom', 'happy', 'hold'], ['lila', 'annoyed', 'crossed']], say: [[1, 'Thanks.']], props: [['🥪', 120, 190, 24]] }, 'Mom made Lila a sandwich. Lila said “Thanks” in a grumpy voice, with her arms crossed.', 'What message did Mom probably get?', [
        ok('That Lila isn’t really thankful, even though she said “thanks”', 'Yes. Tone and body language can change what words mean.'),
        no('That Lila is super grateful', 'Her voice and arms say grumpy, not grateful.'),
        no('Nothing, because only words matter', 'People listen to HOW you say things too.'),
      ], 'Match your voice and body to your words.'),
    ],
    hard: [
      choice('xth-hint', { bg: 'living', chars: [['grandpa', 'calm'], ['lila', 'excited', 'point']], say: [[0, 'Wow, it’s getting late...']] }, 'Lila has been showing Grandpa videos for an hour. He yawns and says, “Wow, it’s getting late...”', 'What is Grandpa’s hidden message?', [
        ok('He’s tired and ready to stop', 'Yes. People often hint instead of saying it directly.'),
        no('He wants ten more videos', 'Yawning and “it’s late” are hints that he’s done.'),
        no('He’s telling the time for no reason', 'Comments like that are often hints. Look at the yawn.'),
      ], 'Listen for hints: “It’s getting late” often means “I’m ready to stop.”'),
      choice('xth-joke-hurt', { bg: 'lunch', chars: [['jake', 'happy'], ['sam', 'hurt'], ['lila', 'worried']], say: [[0, 'Nice haircut, LOL!']] }, 'Jake laughs and says it’s “just a joke,” but Sam looks hurt.', 'What is true about this joke?', [
        ok('If the other person is hurt, it isn’t a funny joke to them', 'Yes. A joke is only a joke if everyone is laughing.'),
        no('It’s fine because Jake said it was a joke', 'Saying “just joking” doesn’t undo hurt feelings.'),
        no('Sam is being too sensitive', 'Sam’s feelings are real. Jake should check in.'),
      ], 'Check faces after a joke. If someone looks hurt, say sorry.'),
    ],
  },

  'soc-groups': {
    easy: [
      choice('xge-raise-hand', { bg: 'classroom', chars: [['teacher', 'happy', 'point'], ['lila', 'excited', 'wave'], ['jake', 'neutral']] }, 'Lila knows the answer to the teacher’s question.', 'What should she do?', [
        ok('Raise her hand and wait to be called on', 'Yes! That’s the classroom’s way of taking turns.'),
        no('Shout the answer out right away', 'Shouting out doesn’t give others a chance.'),
        no('Whisper it to her neighbor', 'That doesn’t help, and it can distract others.'),
      ]),
      choice('xge-share-supplies', { bg: 'classroom', chars: [['lila', 'happy', 'hold'], ['noor', 'worried'], ['sam', 'neutral']], props: [['🖍️', 120, 205, 24]] }, 'In her group, Noor forgot her crayons.', 'What is a good group choice?', [
        ok('Offer to share her crayons', 'Yes! Sharing helps the whole group work well.'),
        no('Hide her crayons so nobody uses them', 'That makes it hard for the group to finish.'),
        no('Tell the teacher Noor is irresponsible', 'Everyone forgets things sometimes.'),
      ]),
    ],
    medium: [
      choice('xgm-quiet-member', { bg: 'classroom', chars: [['zoe', 'happy', 'point'], ['jake', 'happy'], ['mia', 'shy'], ['lila', 'happy']] }, 'In Lila’s group, Mia hasn’t said anything yet.', 'What could Lila do to include her?', [
        ok('Ask, “Mia, what do you think?”', 'Yes. Asking someone directly gives a quiet person an easy way in.'),
        no('Ignore her; she should speak up herself', 'Some kids need an invitation, especially new ones.'),
        no('Tell the group Mia isn’t helping', 'That would embarrass her.'),
      ], 'Good group members invite everyone’s ideas.'),
      choice('xgm-idea-rejected', { bg: 'classroom', chars: [['lila', 'disappointed'], ['zoe', 'happy', 'point'], ['sam', 'happy']] }, 'The group picked Zoe’s idea instead of Lila’s.', 'What is a good-teammate response?', [
        ok('“Okay, let’s do it! Maybe we can add my idea somewhere.”', 'Yes. She’s flexible, and her ideas still matter.'),
        no('Refuse to help with the project', 'The group needs her, and her grade depends on it too.'),
        no('Tell Zoe her idea is dumb', 'That would hurt Zoe and the group.'),
      ], 'You won’t always get your way in a group. Being flexible is a strength.'),
    ],
    hard: [
      choice('xgh-bossy', { bg: 'classroom', chars: [['jake', 'annoyed', 'point'], ['lila', 'frustrated'], ['noor', 'neutral']], say: [[0, 'We’re doing it MY way.']] }, 'Jake is deciding everything in the group and won’t listen.', 'What is the best way for Lila to speak up?', [
        ok('Calmly say, “Can we hear everyone’s ideas, then vote?”', 'Yes. It’s fair, calm, and gives everyone a voice.'),
        no('Yell “You’re so bossy!”', 'Name-calling usually makes people defensive.'),
        no('Give up and do nothing', 'Her ideas matter. She can speak up calmly.'),
      ], 'Suggest a fair process: share, then vote.'),
    ],
  },
};
