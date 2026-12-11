import { choice, no, ok, open, type Unit } from '../types';

export const SHOES: Unit = {
  id: 'soc-shoes', step: 3, name: 'In her shoes', emoji: '👟', blurb: 'How does she feel, and why?',
  learn: [
    { level: 'easy', title: 'Step into her shoes', lines: ['Perspective taking = imagining what someone else feels and thinks.', 'Ask yourself: “If that happened to ME, how would I feel?”', 'Then check the clues: face, body, words.'],
      scene: { bg: 'bedroom', chars: [['lila', 'hurt'], ['ella', 'happy', 'hold']], props: [['👕', 300, 178, 26]] },
      check: { q: 'Ella borrowed Lila’s favorite shirt without asking. If you were Lila, how might you feel?', options: [ok('Upset or hurt', 'Yes! It’s her favorite, and nobody asked her.'), no('Thrilled', 'Most people wouldn’t be thrilled when someone takes their favorite thing without asking.'), no('Sleepy', 'Sleepy doesn’t fit what happened.')] } },
    { level: 'easy', title: 'Feeling + because', lines: ['Feelings have reasons.', 'Say it like this: “She feels ___ because ___.”', 'Example: “Max feels proud because he built a tall tower.”'],
      scene: { bg: 'living', chars: [['max', 'proud', 'hips']], props: [['🏰', 280, 200, 50]] } },
    { level: 'medium', title: 'Two people, two feelings', lines: ['The same thing can feel different to each person.', 'When Lila wins a game, she feels happy. Max, who lost, might feel disappointed.', 'Both feelings make sense.'],
      scene: { bg: 'living', chars: [['lila', 'excited'], ['max', 'disappointed']], props: [['🎲', 200, 236, 26]] } },
    { level: 'hard', title: 'What are they thinking?', lines: ['Feelings come from thoughts.', 'Ella might be thinking: “I need privacy. I’m not a little kid anymore.”', 'Lila might be thinking: “Ella doesn’t want to hang out with me anymore.”', 'Understanding the thought helps us respond kindly.'],
      scene: { bg: 'bedroom', chars: [['ella', 'annoyed', 'crossed'], ['lila', 'sad']], say: [[0, 'Can you knock first?']] } },
  ],
  items: {
    easy: [
      choice('se-shirt', { bg: 'bedroom', chars: [['lila', 'hurt'], ['ella', 'happy']], props: [['👕', 300, 178, 26]] }, 'Ella wore Lila’s favorite shirt to school without asking.', 'How does Lila feel?', [
        ok('Upset', 'Yes. Someone took something special without asking.'),
        no('Proud', 'Proud is when you did something great. This isn’t that.'),
        no('Excited', 'Lila is crying, not cheering.'),
      ]),
      choice('se-shirt-why', { bg: 'bedroom', chars: [['lila', 'hurt'], ['ella', 'happy']], props: [['👕', 300, 178, 26]] }, 'Lila feels upset.', 'WHY does Lila feel upset?', [
        ok('Because Ella took her favorite shirt without asking', 'Yes: feeling + because!'),
        no('Because it’s raining', 'There’s no rain in the story. What did Ella do?'),
        no('Because she likes the color', 'Liking the color wouldn’t make her upset. Think about what Ella did.'),
      ]),
      choice('se-tower', { bg: 'living', chars: [['max', 'proud', 'hips'], ['lila', 'happy']], props: [['🏰', 200, 205, 50]] }, 'Max built the tallest block tower he has ever made.', 'How does Max feel?', [
        ok('Proud', 'Yes! Hands on hips and a big smile. He did something great.'),
        no('Scared', 'Scared looks like wide eyes and hands by the face.'),
        no('Lonely', 'Lonely is droopy and sad. Max looks very pleased.'),
      ]),
      choice('se-rosie-dark', { bg: 'bedroom', chars: [['rosie', 'scared', 'face'], ['lila', 'calm']] }, 'The power goes out at night. Rosie, who is 4, runs into Lila’s room.', 'How does Rosie feel, and why?', [
        ok('Scared, because it’s suddenly dark', 'Yes. Little kids are often scared of the dark.'),
        no('Bored, because there’s no TV', 'Look at her face and hands. She’s scared, not bored.'),
        no('Angry, because Lila turned off the lights', 'The power went out. Nobody turned it off.'),
      ]),
      choice('se-max-left', { bg: 'living', chars: [['lila', 'happy'], ['ava', 'happy'], ['max', 'lonely']] }, 'Lila and her friend Ava are playing a game. Max asks to play, and they say no.', 'How might Max feel?', [
        ok('Left out and sad', 'Yes: he’s standing apart with droopy shoulders.'),
        no('Proud', 'Nothing happened for him to be proud about.'),
        no('Silly', 'Silly is giggly. Max looks sad.'),
      ]),
      choice('se-ella-car', { bg: 'kitchen', chars: [['ella', 'excited'], ['mom', 'happy']], props: [['📜', 200, 200, 30]] }, 'Ella just found out she made the school soccer team.', 'How does Ella feel?', [
        ok('Excited', 'Yes! Arms up, a big smile and sparkles.'),
        no('Worried', 'Worried looks like eyebrows up and a wavy mouth.'),
        no('Disappointed', 'Disappointed is when something you wanted DIDN’T happen.'),
      ]),
      choice('se-broken-mug', { bg: 'kitchen', chars: [['lila', 'guilty'], ['mom', 'neutral']], props: [['☕', 200, 236, 26]] }, 'Lila accidentally broke Mom’s favorite mug.', 'How might Lila feel?', [
        ok('Guilty and worried', 'Yes. She feels bad about it and worried about what Mom will say.'),
        no('Proud', 'Breaking something isn’t something to be proud of.'),
        no('Excited', 'She looks worried and is looking away. That’s guilty.'),
      ]),
      choice('se-max-shoes', { bg: 'hallway', chars: [['max', 'proud', 'hips'], ['lila', 'happy']], props: [['👟', 110, 236, 26]] }, 'Max tied his own shoes for the first time.', 'Why does Max feel proud?', [
        ok('Because he learned to do something hard all by himself', 'Yes! Doing something hard on your own feels great.'),
        no('Because Lila is wearing purple', 'That has nothing to do with Max’s shoes.'),
        no('Because he’s tired', 'Being tired doesn’t make people proud.'),
      ]),
      choice('se-gift-forgot', { bg: 'party', chars: [['lila', 'disappointed'], ['grace', 'happy']] }, 'Lila was really hoping Grace would invite her to sit at the special table at her party, but Grace picked other friends.', 'How does Lila feel?', [
        ok('Disappointed', 'Yes. She hoped for something that didn’t happen.'),
        no('Furious', 'Furious is a very big angry. She looks more droopy than mad.'),
        no('Surprised and happy', 'Her face is droopy, not happy.'),
      ]),
      choice('se-mom-busy', { bg: 'kitchen', chars: [['mom', 'frustrated', 'hold'], ['lila', 'sad']], props: [['📞', 120, 112, 22]] }, 'Mom is on an important phone call and cooking dinner. Lila wants to show her a drawing, and Mom says, “Not now!”', 'Why might Mom have said “Not now”?', [
        ok('Because she’s busy and stressed, not because she doesn’t care', 'Yes. Mom’s frustration is about being busy. She can look at the drawing later.'),
        no('Because she doesn’t like Lila’s drawings', 'There’s no clue for that. She’s doing two things at once.'),
        no('Because she’s bored', 'She looks frustrated and busy, not bored.'),
      ], 'People’s reactions are often about THEIR situation, not about you.'),
    ],
    medium: [
      open('sm-knock', { bg: 'bedroom', chars: [['ella', 'annoyed', 'crossed'], ['lila', 'sad']], say: [[0, 'Can you KNOCK first?']] }, 'Lila runs into Ella’s room to tell her something exciting. Ella says, “Can you knock first?” in an annoyed voice.',
        'Why do you think Ella feels annoyed? Imagine you’re 14 like Ella.', [
          'Ella wants privacy in her own room.',
          'She’s a teenager and doesn’t want people coming in without knocking.',
          'Maybe she was busy or talking to a friend and got surprised.',
        ], 'Teenagers often want more privacy. That’s about growing up, not about not liking you.'),
      choice('sm-knock-lila', { bg: 'bedroom', chars: [['ella', 'annoyed', 'crossed'], ['lila', 'sad']] }, 'Ella snapped at Lila to knock first.', 'How does LILA feel, and what might she be thinking?', [
        ok('Hurt, thinking “Ella doesn’t want me around anymore”', 'That makes sense. Lila might take it personally, even though Ella mostly just wants privacy.'),
        no('Happy, thinking “Great, I love knocking”', 'Lila’s face is sad. Snapping doesn’t usually make people happy.'),
        no('Angry, thinking “I’ll break her stuff”', 'Lila looks sad, not angry, and that would be a very unexpected reaction.'),
      ]),
      choice('sm-game-loss', { bg: 'living', chars: [['lila', 'excited', 'cheer'], ['max', 'disappointed']], props: [['🎲', 200, 236, 26]] }, 'Lila beat Max at a board game. She jumps up and cheers, “I WIN! I always win!”', 'How might Max feel?', [
        ok('Disappointed, and maybe more upset because of the bragging', 'Yes. Losing is hard, and bragging makes it harder.'),
        no('Proud of Lila', 'Max might be glad for her someday, but right now he looks disappointed.'),
        no('Excited', 'Max has droopy eyes and a tight mouth. He’s disappointed.'),
      ], 'Good winners: “Good game! Want to play again?”'),
      open('sm-rosie-drawing', { bg: 'bedroom', chars: [['lila', 'angry', 'hips'], ['rosie', 'happy', 'hold']], props: [['🖍️', 150, 215, 24], ['📄', 180, 225, 26]] }, 'Rosie (4) scribbled on Lila’s homework with crayons. Rosie is smiling and says, “I made it pretty for you!”',
        'What was Rosie thinking? Why might she be smiling?', [
          'Rosie thought she was helping and making Lila a present.',
          'She’s little and doesn’t understand that it’s homework.',
          'She wanted to make Lila happy and didn’t mean to ruin anything.',
        ], 'Little kids often mean well, even when the result is a mess. Thinking about what they meant can help you stay calmer.'),
      choice('sm-dad-late', { bg: 'kitchen', chars: [['dad', 'guilty'], ['lila', 'disappointed']], props: [['⚽', 300, 230, 26]] }, 'Dad promised to come to Lila’s soccer game but had to stay late at work. He says, “I’m so sorry I missed it.”', 'How do Dad AND Lila feel?', [
        ok('Lila is disappointed, and Dad feels guilty and sorry', 'Yes: two people, two feelings about the same thing.'),
        no('They both feel happy', 'Look at their faces. Neither is happy right now.'),
        no('Lila is angry, and Dad is proud', 'Dad isn’t proud, he feels bad. Lila looks more disappointed than angry.'),
      ]),
      open('sm-max-scared-school', { bg: 'bedroom', chars: [['max', 'worried', 'hold'], ['lila', 'calm']], props: [['🎒', 100, 222, 26]] }, 'It’s the night before Max’s first day at a new school. He keeps asking Lila questions like “What if nobody likes me?”',
        'How is Max feeling, and why? What could Lila say?', [
          'He’s nervous because everything will be new. Lila could say, “I was nervous too, and it got better.”',
          'Max feels worried about making friends. Lila could tell him what helped her.',
          'He’s scared because he doesn’t know anyone. Lila could say, “You’re fun. Kids will like you.”',
        ], 'Sharing a time you felt the same way helps people feel less alone.'),
      choice('sm-ella-ignore', { bg: 'living', chars: [['ella', 'happy', 'hold'], ['ava', 'happy'], ['lila', 'lonely']], props: [['📱', 60, 175, 20]] }, 'Ella’s friend comes over. They go to Ella’s room and tell Lila she can’t come.', 'Which thought might make Lila feel WORSE?', [
        ok('“Ella hates me.”', 'Right. That thought is extra painful AND probably not true. Ella just wants time with her friend.'),
        no('“They just want some time with friends their own age.”', 'This is a helpful thought. It’s true and kind. It would make Lila feel better, not worse.'),
        no('“I can call my own friend.”', 'That’s a helpful, problem-solving thought!'),
      ], 'Our thoughts change our feelings. Try a helpful thought instead of a hurtful one.'),
      choice('sm-sick', { bg: 'bedroom', chars: [['max', 'sad', 'slump'], ['lila', 'happy', 'wave']], props: [['🤒', 100, 120, 28]] }, 'Max is home sick, missing his friend’s birthday party. Lila is heading out to play with friends.', 'If Lila puts herself in Max’s shoes, what might she do before leaving?', [
        ok('Say “Sorry you’re sick. Want me to bring you something?”', 'Yes. Showing you understand how someone feels is called empathy.'),
        no('Tell him how much fun she’s going to have', 'That might make him feel worse. He’s already missing out.'),
        no('Leave without saying anything', 'That isn’t mean, but a kind word would help him feel cared about.'),
      ]),
      open('sm-new-baby', { bg: 'living', chars: [['mom', 'happy', 'hold'], ['rosie', 'jealous', 'crossed']], props: [['👶', 60, 175, 28]] }, 'The family has a new baby cousin visiting. Everyone is holding the baby. Rosie stomps her feet and says, “Nobody plays with ME anymore!”',
        'What is Rosie feeling under the stomping? Why?', [
          'She feels jealous because everyone is paying attention to the baby.',
          'Rosie feels left out and wants attention too.',
          'She might be sad and worried that people don’t care about her as much.',
        ], 'Big behavior (like stomping) often has a feeling underneath. Look for the feeling.'),
    ],
    hard: [
      open('sh-two-sides-room', { bg: 'bedroom', chars: [['lila', 'frustrated', 'hips'], ['rosie', 'excited', 'cheer']], props: [['🧸', 200, 236, 26]] }, 'Lila and Rosie share a room. Lila wants quiet to read, but Rosie wants to play loud games.',
        'Write how EACH sister feels and what she wants.', [
          'Lila feels frustrated because she wants quiet. Rosie feels excited and wants Lila to play with her.',
          'Lila wants space to read. Rosie wants attention and fun. They both want the room to be theirs.',
          'Lila is annoyed. Rosie might feel sad if Lila tells her to go away.',
        ], 'When two people want different things, both wants can be okay. That’s the start of solving it.'),
      choice('sh-mixed-move', { bg: 'living', chars: [['ella', 'disappointed'], ['lila', 'excited'], ['max', 'worried']], props: [['📦', 200, 230, 34]] }, 'The family is moving to a new town. Ella will leave her best friend. Lila is excited about her new bigger room. Max is worried about a new school.', 'What does this show?', [
        ok('Each person can feel differently about the same news', 'Exactly. Same news, three different feelings, and all of them make sense.'),
        no('Everyone should feel the same', 'People have different reasons, so they feel differently.'),
        no('Lila is wrong to feel excited', 'Lila’s feeling is okay too. She can also be kind about Ella’s and Max’s feelings.'),
      ]),
      open('sh-ella-mean', { bg: 'kitchen', chars: [['ella', 'annoyed'], ['lila', 'hurt']], say: [[0, 'Ugh, can you stop chewing so loud?']] }, 'At breakfast, Ella snaps at Lila about chewing loudly. Later Lila finds out Ella has a big test today.',
        'How might knowing about the test change the way Lila thinks about Ella snapping?', [
          'Ella was stressed about her test, so she was grumpy with everyone. It wasn’t really about Lila.',
          'Lila could understand that Ella was nervous and not try to take it personally.',
          'Lila might still feel hurt, but she knows Ella wasn’t trying to be mean.',
        ], 'Knowing what’s going on in someone’s life helps us understand their behavior. It can still be okay to say it hurt.'),
      choice('sh-max-copy', { bg: 'living', chars: [['max', 'happy', 'cheer'], ['lila', 'annoyed', 'crossed']], say: [[0, 'Me too! Me too!']] }, 'Max copies everything Lila does: her words, her dance moves, even her favorite color.', 'From Max’s perspective, why might he copy her?', [
        ok('Because he looks up to her and wants to be like his big sister', 'Yes! Copying is often a sign of admiration. That can help Lila feel less annoyed.'),
        no('Because he wants to annoy her on purpose', 'It might be annoying, but little siblings usually copy because they look up to you.'),
        no('Because he has no ideas of his own', 'Little kids learn by copying people they admire.'),
      ]),
      open('sh-friend-new-friend', { bg: 'playground', chars: [['ava', 'happy'], ['mia', 'happy'], ['lila', 'jealous', 'crossed']] }, 'Lila’s best friend Ava has been playing with the new girl, Mia, all week.',
        'What might Lila feel? What might AVA be thinking? Is there a way all three could feel okay?', [
          'Lila feels jealous and worried she’ll lose Ava. Ava might just be being kind to the new girl. They could all play together.',
          'Ava might think, “Mia doesn’t know anyone, I should help her.” Lila could join them and get to know Mia too.',
          'Lila feels left out. Ava probably still likes her. Lila could tell Ava she misses her.',
        ], 'Friends can have more than one friend. Joining in often works better than pulling away.'),
      choice('sh-grandma', { bg: 'living', chars: [['mom', 'sad', 'slump'], ['lila', 'worried']] }, 'Mom just got off the phone and is quiet. Lila hears that Grandma is in the hospital.', 'What would show Lila is taking Mom’s perspective?', [
        ok('Giving Mom a hug and asking if she needs anything', 'Yes. Mom is sad and worried. Simple kindness helps.'),
        no('Asking Mom to drive her to a friend’s house right now', 'Mom has a lot on her mind. This might not be the best moment.'),
        no('Turning up the TV', 'That ignores how Mom feels. A quiet, kind gesture would help more.'),
      ]),
      open('sh-teacher-why', { bg: 'classroom', chars: [['teacher', 'frustrated', 'hips'], ['lila', 'embarrassed', 'cover']], say: [[0, 'Lila, please put the phone away.']] }, 'Ms. Kim tells Lila in front of the class to put her phone away. Lila feels embarrassed and thinks, “She hates me.”',
        'Take Ms. Kim’s perspective. What might she be thinking? Is there a more helpful thought for Lila?', [
          'Ms. Kim might be thinking “I need everyone to focus.” A helpful thought: “She’s just doing her job.”',
          'She’s thinking about the lesson, not about hating Lila. Lila could think, “Everyone gets reminded sometimes.”',
          'Ms. Kim wants Lila to learn. Lila could think, “I’ll put it away and it’ll be over soon.”',
        ], 'Most people are thinking about their own job or day, not judging you.'),
      choice('sh-brother-win', { bg: 'gym', chars: [['max', 'proud', 'cheer'], ['lila', 'jealous', 'crossed']], props: [['🏅', 100, 175, 28]] }, 'Max won an award at school. Everyone is praising him at dinner. Lila feels a little jealous, but also happy for him.', 'What is a kind way to handle mixed feelings like these?', [
        ok('Say “Congrats, Max!” even while feeling a bit jealous inside', 'Yes. You can feel jealous AND choose to be kind. Feelings are okay, and actions are a choice.'),
        no('Tell him the award isn’t a big deal', 'That would hurt his feelings. Jealousy is normal, but we can choose kind words.'),
        no('Leave the table without saying anything', 'That might confuse everyone. Congratulating him while feeling a little jealous is mature.'),
      ], 'All feelings are okay. What we DO with them is our choice.'),
      open('sh-grandpa-hearing', { bg: 'living', chars: [['grandpa', 'confused'], ['lila', 'frustrated']], say: [[0, 'What did you say, sweetie?']] }, 'Lila is telling Grandpa about her day, but he keeps asking her to repeat things. Lila feels frustrated.',
        'Imagine you’re Grandpa. How might he feel? What could Lila do?', [
          'Grandpa might feel embarrassed that he can’t hear well. Lila could talk a little slower and louder and face him.',
          'He probably really wants to hear her. Lila could sit closer to him.',
          'Grandpa might feel left out of the conversation. Lila could be patient and repeat it kindly.',
        ], 'Patience is a way of showing you care.'),
      choice('sh-rosie-tantrum', { bg: 'kitchen', chars: [['rosie', 'angry', 'hips'], ['lila', 'calm'], ['mom', 'frustrated']] }, 'Rosie is having a meltdown because her sandwich was cut into squares instead of triangles.', 'From Rosie’s perspective (age 4), why is this so upsetting?', [
        ok('To a 4-year-old, small things can feel really big, and she wanted it a certain way', 'Yes. Little kids are still learning to handle disappointment. That helps Lila stay patient.'),
        no('She’s just trying to ruin dinner', 'She’s 4. Her big feelings are real to her, even if the problem is small.'),
        no('Squares taste worse', 'They taste the same! It’s about expecting one thing and getting another.'),
      ], 'What feels small to you can feel huge to someone younger.'),
      choice('sh-ella-proud-quiet', { bg: 'living', chars: [['ella', 'shy'], ['dad', 'excited', 'cheer'], ['lila', 'happy']], props: [['🎻', 60, 175, 28]] }, 'Dad keeps bragging to guests about Ella’s violin recital. Ella is looking down with pink cheeks.', 'How might Ella feel?', [
        ok('Proud but embarrassed by all the attention', 'Yes: two feelings at once. Some people don’t love being the center of attention.'),
        no('Angry at Dad', 'She doesn’t look angry. Pink cheeks and looking down mean embarrassed.'),
        no('Bored', 'Bored doesn’t come with pink cheeks. She’s shy about the praise.'),
      ]),
    ],
  },
};
