import { choice, no, ok, open, type Unit } from '../types';

export const DETECTIVE: Unit = {
  id: 'soc-detective', step: 2, name: 'Social detective', emoji: '🔍', blurb: 'Use picture clues to figure out what’s going on',
  learn: [
    { level: 'easy', title: 'Look for clues', lines: ['A social detective looks at: WHERE they are, WHO is there, WHAT they’re doing, and HOW they feel.', 'Clues are things you can actually see: faces, bodies, objects, places.'],
      scene: { bg: 'kitchen', chars: [['mom', 'happy', 'hold'], ['rosie', 'excited']], props: [['🎂', 140, 175, 34]] },
      check: { q: 'What clue tells you it might be someone’s birthday?', options: [ok('The cake', 'Yes! A cake is a big birthday clue.'), no('The window', 'Windows are in lots of kitchens. Look for something special.'), no('Mom’s sweater', 'A sweater doesn’t tell us about a birthday.')] } },
    { level: 'medium', title: 'What just happened?', lines: ['Pictures are like a pause button. Something happened BEFORE.', 'Look for clues: something broken, someone crying, someone holding something.', 'Make a smart guess: “I think ___ because I see ___.”'],
      scene: { bg: 'living', chars: [['max', 'hurt'], ['rosie', 'guilty', 'hold']], props: [['🧱', 200, 232, 22], ['🧱', 220, 236, 22], ['🧱', 180, 238, 22]] } },
    { level: 'hard', title: 'Guess what happens next', lines: ['Use clues to predict: “What will probably happen next?”', 'Think about what each person wants.', 'Also think about what each person is THINKING, not just doing.'],
      scene: { bg: 'playground', chars: [['lila', 'nervous', 'hold'], ['zoe', 'happy'], ['ava', 'happy']], props: [['🪢', 200, 232, 28]], say: [[0, 'Should I ask to jump rope with them?', 'think']] } },
  ],
  items: {
    easy: [
      choice('de-cake', { bg: 'kitchen', chars: [['mom', 'happy', 'hold'], ['rosie', 'excited']], props: [['🎂', 150, 172, 36]] }, undefined, 'What is probably happening?', [
        ok('A birthday celebration', 'Yes! The cake and Rosie’s excited face are the clues.'),
        no('Bedtime', 'Rosie looks wide awake and excited, and there’s a cake. Look again.'),
        no('Someone is in trouble', 'Nobody looks upset. Mom is smiling.'),
      ]),
      choice('de-where-class', { bg: 'classroom', chars: [['teacher', 'happy', 'point'], ['mia', 'happy'], ['noor', 'happy']] }, undefined, 'Where are they?', [
        ok('At school, in a classroom', 'Yes. The whiteboard, the clock and the teacher are clues.'),
        no('At the park', 'There’s no grass or trees. Look at the whiteboard.'),
        no('In a bedroom', 'There’s a whiteboard and a teacher. That’s a classroom.'),
      ]),
      choice('de-who-upset', { bg: 'playground', chars: [['zoe', 'happy'], ['sam', 'hurt'], ['ava', 'happy']], props: [['⚽', 200, 236]] }, undefined, 'Who looks upset?', [
        ok('Sam, in the middle', 'Yes: tears and a wobbly mouth.'),
        no('Zoe', 'Zoe is smiling.'),
        no('Ava', 'Ava is smiling too. Look at the middle.'),
      ]),
      choice('de-tv', { bg: 'living', chars: [['max', 'angry'], ['lila', 'happy', 'hold']], props: [['🎮', 285, 186, 26]] }, undefined, 'What might Max be upset about?', [
        ok('Lila has the game controller and he wants a turn', 'Good detective work! Lila has the controller, and Max is looking at it with crossed arms.'),
        no('He’s hungry', 'There’s no food clue. Look at what Lila is holding.'),
        no('He lost his shoe', 'There’s no shoe clue. What is Lila holding?'),
      ]),
      choice('de-library', { bg: 'library', chars: [['noor', 'calm', 'hold'], ['lila', 'happy', 'hold']], props: [['📖', 60, 205, 24], ['📘', 340, 205, 24]] }, undefined, 'What are they doing?', [
        ok('Reading books at the library', 'Yes. The bookshelves and the books in their hands are the clues.'),
        no('Playing soccer', 'There’s no ball and no field. Look at the shelves.'),
        no('Eating lunch', 'No food or trays. They’re holding books.'),
      ]),
      choice('de-rain', { bg: 'bus', chars: [['priya', 'disappointed'], ['lila', 'sad']], props: [['🌧️', 75, 55, 30], ['🌧️', 185, 55, 30]] }, 'The girls were supposed to have field day outside today.', 'Why might they look disappointed?', [
        ok('It’s raining, so field day might be cancelled', 'Yes! The rain clouds plus what we know about field day explain the faces.'),
        no('They love rain', 'If they loved it, they’d be smiling. Their faces are droopy.'),
        no('They’re angry at each other', 'They don’t look angry, and they aren’t looking at each other.'),
      ]),
      choice('de-new-girl', { bg: 'classroom', chars: [['teacher', 'happy', 'point'], ['mia', 'shy', 'hold'], ['lila', 'happy']], say: [[0, 'Everyone, this is Mia!']] }, undefined, 'What is happening?', [
        ok('A new girl is being introduced to the class', 'Yes: the teacher points to Mia and says her name. Mia looks shy.'),
        no('Mia is in trouble', 'The teacher is smiling, and her words are friendly.'),
        no('It’s Mia’s birthday', 'There’s no cake or gift. The teacher is introducing her.'),
      ]),
      choice('de-cookie', { bg: 'kitchen', chars: [['rosie', 'guilty', 'hold'], ['mom', 'surprised', 'hips']], props: [['🍪', 110, 205, 22], ['🫙', 300, 140, 30]] }, 'Mom said no cookies before dinner.', 'What clue tells you Rosie took a cookie?', [
        ok('She’s holding a cookie and looking away, guilty', 'Yes: the cookie in her hand AND her guilty face.'),
        no('She’s wearing a pink dress', 'Clothes aren’t a clue here. What is she holding?'),
        no('Mom is happy', 'Mom looks surprised, with her hands on her hips.'),
      ]),
      choice('de-sleepover', { bg: 'bedroom', chars: [['lila', 'excited'], ['ava', 'excited']], props: [['🍿', 200, 230, 28], ['🛌', 120, 236, 28]] }, undefined, 'What is probably going on?', [
        ok('A sleepover', 'Yes! Sleeping bag, popcorn and a friend in Lila’s room.'),
        no('A math test', 'There are no papers or desks. It’s Lila’s bedroom with popcorn.'),
        no('A doctor visit', 'Nothing here looks like a doctor’s office.'),
      ]),
    ],
    medium: [
      choice('dm-blocks', { bg: 'living', chars: [['max', 'hurt'], ['rosie', 'guilty', 'hold']], props: [['🧱', 200, 232, 22], ['🧱', 222, 238, 22], ['🧱', 180, 238, 22]] }, undefined, 'What probably JUST happened?', [
        ok('Rosie knocked down Max’s block tower', 'Great inference! Blocks on the floor, Max crying, and Rosie looking guilty.'),
        no('Max won a prize', 'He’s crying, not cheering. Look at the blocks on the floor.'),
        no('They’re cleaning up together', 'Max is crying and Rosie looks guilty. Something went wrong.'),
      ], 'Inference = clues + what you already know.'),
      choice('dm-lunch-alone', { bg: 'lunch', chars: [['ava', 'happy'], ['priya', 'excited'], ['grace', 'happy'], ['mia', 'lonely', 'hold']], props: [['🍱', 340, 205, 24]] }, undefined, 'What might Mia be thinking?', [
        ok('“I wish I had someone to sit with.”', 'Yes: she’s off to the side, holding her lunch, looking sad.'),
        no('“I want to be alone forever.”', 'Her droopy face says she’s not happy about being alone.'),
        no('“I’m so excited!”', 'Excited looks like a big smile. Mia looks lonely.'),
      ]),
      choice('dm-broken-paint', { bg: 'classroom', chars: [['grace', 'surprised', 'face'], ['jake', 'guilty']], props: [['🎨', 200, 235, 26], ['💦', 225, 238, 20]] }, undefined, 'Which is the BEST inference?', [
        ok('Jake probably spilled paint on Grace’s project by accident', 'Good. Spilled paint, Grace’s shocked face and Jake’s guilty look all fit. “By accident” fits too: he looks sorry, not mean.'),
        no('Jake did it on purpose to be mean', 'His face looks guilty and sorry, not mean or smirking. Be careful about guessing someone’s intentions.'),
        no('Grace is happy about the paint', 'Her hands are by her face and her mouth is open. She’s shocked.'),
      ], 'Look at faces to guess whether something was an accident or on purpose.'),
      choice('dm-phone', { bg: 'living', chars: [['ella', 'happy', 'hold'], ['lila', 'annoyed', 'crossed']], props: [['📱', 112, 175, 22]], say: [[1, 'She’s ALWAYS on her phone.', 'think']] }, undefined, 'Why might Lila feel annoyed?', [
        ok('She wants Ella’s attention, but Ella is busy with her phone', 'Yes. The thought bubble plus the phone explain it.'),
        no('She wants a phone call', 'The clue is in her thought bubble: she wants Ella’s attention.'),
        no('Ella yelled at her', 'Ella is smiling at her phone. There’s no yelling clue.'),
      ]),
      choice('dm-team-pick', { bg: 'gym', chars: [['sam', 'happy', 'point'], ['zoe', 'happy'], ['noor', 'nervous', 'hold'], ['lila', 'worried', 'hold']] }, 'In gym, Sam and Zoe are picking teams. Noor and Lila haven’t been picked yet.', 'What are Noor and Lila probably feeling?', [
        ok('Nervous and worried about being picked last', 'Yes: stiff smiles, sweat drops and hands held together.'),
        no('Bored', 'Bored is droopy and flat. They look tense and worried.'),
        no('Proud', 'Proud is a big smile and hands on hips. Not here.'),
      ]),
      choice('dm-dog', { bg: 'park', chars: [['rosie', 'scared', 'face'], ['dad', 'calm', 'hold']], props: [['🐕', 240, 225, 34]] }, undefined, 'What is probably happening?', [
        ok('Rosie is scared of the dog, and Dad is helping her stay calm', 'Yes. Rosie’s hands are up by her scared face, and Dad looks calm and steady.'),
        no('Rosie wants to hug the dog', 'If she did, she’d be smiling and reaching out. Her hands are by her face.'),
        no('Dad is scared of the dog', 'Dad looks calm. Rosie is the scared one.'),
      ]),
      choice('dm-hug-gift', { bg: 'bedroom', chars: [['ella', 'grateful', 'hold'], ['lila', 'proud']], props: [['💌', 120, 175, 24]] }, 'Ella had a bad day at school.', 'What did Lila probably do?', [
        ok('Made Ella a card to cheer her up', 'Yes! Ella is holding a card and looks grateful. Lila looks proud.'),
        no('Took Ella’s things', 'Ella looks grateful, not upset. Look at what she’s holding.'),
        no('Ignored her', 'Then Ella wouldn’t look grateful, and Lila wouldn’t look proud.'),
      ]),
      open('dm-why-clue', { bg: 'hallway', chars: [['priya', 'hurt'], ['grace', 'worried', 'hold']], props: [['📄', 160, 236, 22]] }, 'Priya is crying in the hallway. A paper with a red mark is on the floor. Grace is next to her.',
        'What do you think happened? Write “I think ___ because I see ___.”', [
          'I think Priya got a bad grade because there’s a paper with red on it and she’s crying.',
          'I think Priya is upset about her test, and Grace is trying to help because she looks worried.',
          'I think Priya dropped her paper with a bad mark on it.',
        ], 'Good inferences have two parts: your guess + the clue you saw.'),
      choice('dm-wave-back', { bg: 'hallway', chars: [['lila', 'happy', 'wave'], ['zoe', 'neutral', 'hold']], props: [['🎧', 334, 120, 22]] }, 'Lila waved at Zoe, but Zoe didn’t wave back.', 'What clue shows Zoe might not have noticed?', [
        ok('Zoe has headphones on and isn’t looking at Lila', 'Yes! Before deciding someone ignored you, look for clues that they just didn’t notice.'),
        no('Zoe is wearing a green shirt', 'Shirts aren’t a clue. Look at her ears and eyes.'),
        no('Zoe hates Lila', 'There’s no clue for that. Look at her ears and where her eyes are pointing.'),
      ], 'Before you feel hurt, check: did they see or hear me?'),
    ],
    hard: [
      choice('dh-next-rope', { bg: 'playground', chars: [['lila', 'nervous', 'hold'], ['zoe', 'happy'], ['ava', 'happy']], props: [['🪢', 205, 234, 28]], say: [[0, 'Should I ask?', 'think']] }, undefined, 'What is a good prediction for what happens next if Lila asks nicely?', [
        ok('They’ll probably say yes. They look friendly and happy.', 'Good prediction. Their friendly faces are the clue.'),
        no('They will definitely laugh at her', 'Nothing in the picture shows they’re mean. That’s the worry talking, not a clue.'),
        no('The rope will break', 'There’s no clue about that.'),
      ], 'Predictions should be based on clues, not worries.'),
      open('dh-thinking', { bg: 'lunch', chars: [['lila', 'happy', 'point'], ['ava', 'happy'], ['noor', 'lonely']], say: [[0, 'Do you want to come to my party, Ava?']] }, 'At lunch, Lila invites Ava to her party. Noor is sitting right there.',
        'What might Noor be thinking? What could Lila do differently?', [
          'Noor might think “Why didn’t she invite me?” Lila could talk about invitations privately.',
          'Noor feels left out. Lila could wait and ask Ava when Noor isn’t there.',
          'Noor might feel sad and wonder if Lila likes her. Lila could invite her too, or not talk about it in front of her.',
        ], 'Hidden rule: talk about parties and invitations privately, so no one feels left out.'),
      choice('dh-sister-door', { bg: 'bedroom', chars: [['ella', 'sad', 'cover'], ['lila', 'worried', 'chin']], props: [['📱', 150, 238, 20]] }, 'Ella came home, went to her room, and is hiding her face. Her phone is face-down on the floor.', 'What is the most likely reason?', [
        ok('Something upsetting happened, maybe with friends or a message', 'Good thinking. The phone face-down plus hiding her face is a clue it might be about a message or friends.'),
        no('She’s playing hide and seek', 'She’s 14 and hiding her face while upset. That’s not a game.'),
        no('She’s mad at Lila', 'There’s no clue it’s about Lila. Don’t jump to conclusions.'),
      ]),
      choice('dh-joke', { bg: 'classroom', chars: [['jake', 'happy', 'point'], ['grace', 'embarrassed', 'cover'], ['sam', 'happy']], say: [[0, 'Nice glasses, owl face!']] }, 'Jake made a joke about Grace’s new glasses. Sam laughed.', 'Is this a friendly joke? What clue tells you?', [
        ok('No. Grace is hiding her face and looks embarrassed. A joke is only funny if everyone laughs.', 'Exactly. If the person the joke is about isn’t laughing, it’s teasing, not a joke.'),
        no('Yes, because Sam laughed', 'One person laughing isn’t enough. Look at Grace.'),
        no('Yes, because Jake is smiling', 'The person telling it always smiles. How does GRACE feel?'),
      ], 'Test for a friendly joke: is EVERYONE laughing, including the person it’s about?'),
      open('dh-two-views', { bg: 'living', chars: [['max', 'angry'], ['lila', 'frustrated', 'hips']], props: [['📺', 330, 98, 26]], say: [[0, 'It’s MY show time!'], [1, 'I was here first!']] }, 'Max and Lila both want the TV right now.',
        'Write what Max is thinking AND what Lila is thinking.', [
          'Max: “I always watch my show at 4, it’s not fair.” Lila: “I got here first, so it should be mine.”',
          'Max thinks Lila is being unfair. Lila thinks Max is being bossy. Both want the TV.',
          'Max is thinking about his favorite show. Lila is thinking she was there first.',
        ], 'Each person in a conflict has their own reasons. Both can feel “it’s not fair!”'),
      choice('dh-quiet-friend', { bg: 'bus', chars: [['ava', 'sad', 'slump'], ['lila', 'happy', 'point']], say: [[1, '…and THEN the dog jumped in the pool!']] }, 'Ava is usually chatty, but today she’s quiet and looking out the window. Lila keeps telling funny stories.', 'What would a good social detective do?', [
        ok('Notice Ava seems different and ask, “Are you okay? You seem quiet today.”', 'Yes! Noticing changes in a friend and checking in is a great friendship skill.'),
        no('Tell even more funny stories, louder', 'Ava’s body says she’s not in the mood. Check in with her first.'),
        no('Move to another seat', 'That might hurt her feelings. A kind check-in works better.'),
      ], 'When a friend acts differently than usual, that’s a clue. Check in!'),
      choice('dh-teacher-look', { bg: 'classroom', chars: [['teacher', 'annoyed', 'crossed'], ['lila', 'happy', 'point'], ['priya', 'happy']] }, 'Lila and Priya are whispering and giggling during a lesson. Ms. Kim has stopped talking and is looking at them with crossed arms.', 'What is Ms. Kim’s body saying without words?', [
        ok('“Please stop talking and pay attention.”', 'Right. When a teacher stops and looks at you, that’s a silent message.'),
        no('“Keep going, that’s funny!”', 'Her crossed arms and serious face say the opposite.'),
        no('“I’m tired.”', 'Tired looks droopy. She looks annoyed and is staring right at them.'),
      ], 'Adults often send messages with a look before they use words.'),
      open('dh-what-before', { bg: 'kitchen', chars: [['dad', 'frustrated', 'hips'], ['max', 'guilty'], ['lila', 'worried']], props: [['🍝', 200, 236, 28]] }, undefined,
        'Tell the story of this picture: what happened before, and what might happen next?', [
          'Max dropped the spaghetti on the floor. Dad is frustrated. Next, they’ll probably clean it up together.',
          'Max knocked the dinner off the table by accident. Dad might ask him to help clean up, and Lila might help too.',
          'Something spilled. Max feels guilty, Dad is frustrated, and Lila is worried Max will be in trouble.',
        ], 'Before → now → next. Good stories use clues from the picture.'),
      choice('dh-lunch-seat', { bg: 'lunch', chars: [['lila', 'happy', 'hold'], ['zoe', 'neutral'], ['grace', 'neutral']], props: [['🎒', 300, 210, 24]], say: [[1, 'That seat’s saved.']] }, 'Lila goes to sit down. Zoe says, “That seat’s saved.” There’s a backpack on the chair.', 'What’s the most likely meaning?', [
        ok('Someone else is sitting there. Lila can find another seat or ask if there’s room.', 'Yes. The backpack is a clue someone really saved it. It’s not necessarily about Lila.'),
        no('Zoe hates Lila', 'There’s a backpack on the seat, so it’s probably really saved. Don’t jump to the worst idea.'),
        no('Lila should sit there anyway', 'The backpack shows it’s saved. Sitting there anyway would be unexpected and could upset someone.'),
      ]),
    ],
  },
};
