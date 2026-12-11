import { choice, no, ok, open, two, type Unit } from '../types';

export const NOTHANKS: Unit = {
  id: 'soc-no', step: 6, name: 'When friends say no', emoji: '🌦️', blurb: 'They don’t want to play, or like different things',
  learn: [
    { level: 'easy', title: '“No” is not a disaster', lines: ['Sometimes people say no to playing. It happens to everyone!', 'A “no” is usually about THEM (they’re busy, they planned something else), not about you.', 'Try: “Okay! Maybe another time.” Then find something else to do.'],
      scene: { bg: 'playground', chars: [['lila', 'calm', 'wave'], ['zoe', 'neutral']], say: [[0, 'Okay! Maybe another time.']] },
      check: { q: 'Zoe says she doesn’t want to play right now. What’s a calm response?', options: [ok('“Okay, maybe later!”', 'Yes. Calm and friendly, and it leaves the door open.'), no('“You’re so mean!”', 'Calling names makes it harder to play another time.'), no('Cry and stomp away', 'It’s okay to feel disappointed, but a calm response works better.')] } },
    { level: 'easy', title: 'Have a Plan B', lines: ['If one friend says no: ask someone else, join another game, or do something on your own.', 'Recess Plan B ideas: swings, drawing, the library, helping a teacher, a different group.'],
      scene: { bg: 'playground', chars: [['lila', 'happy']], props: [['🎨', 300, 200, 30], ['📚', 330, 220, 26]] } },
    { level: 'medium', title: 'Different interests? Compromise!', lines: ['You like drawing, she likes soccer. Now what?', 'Take turns: your game, then hers.', 'Mix it: draw soccer players! Or find a third thing you both like.', 'Being flexible = being willing to try other people’s ideas sometimes.'],
      scene: { bg: 'park', chars: [['lila', 'happy', 'hold'], ['zoe', 'happy']], props: [['⚽', 270, 236], ['🎨', 160, 175, 24]] } },
    { level: 'medium', title: 'When someone doesn’t answer you', lines: ['If you say something and they don’t answer, they might not have heard you. Try again a bit louder.', 'Remember the other side too: when YOU don’t answer someone, they may feel ignored or hurt.', 'Even a small answer (“Cool!” or a nod) tells them you heard.'],
      scene: { bg: 'bus', chars: [['priya', 'hurt'], ['lila', 'neutral', 'hold']], props: [['📱', 330, 175, 20]], say: [[0, 'I got a new puppy!']] } },
    { level: 'hard', title: 'Flexible thinking', lines: ['Rigid thinking: “It has to be MY way or I won’t play.”', 'Flexible thinking: “My way would be fun, but their way could be fun too.”', 'Being flexible helps you keep friends and have more fun.'],
      scene: { bg: 'playground', chars: [['lila', 'calm', 'shrug']], say: [[0, 'Okay, let’s try your game!']] } },
  ],
  items: {
    easy: [
      choice('ne-not-now', { bg: 'playground', chars: [['zoe', 'neutral', 'hold'], ['lila', 'disappointed']] }, 'Lila asks Zoe to play. Zoe says, “Not right now, I’m playing with Ava.”', 'What’s the best response?', [
        ok('“Okay! Maybe later.”', 'Yes. Calm, friendly, and leaves the door open.'),
        no('“You never play with me!”', 'That might make Zoe feel bad and less likely to play later.'),
        no('“Fine, I hate you.”', 'Hurtful words can damage a friendship.'),
      ]),
      choice('ne-why-no', { bg: 'playground', chars: [['ava', 'neutral'], ['lila', 'sad']] }, 'Ava said no when Lila asked to play.', 'Which is MOST LIKELY true?', [
        ok('Ava already had other plans for recess', 'Yes. Most of the time, “no” is about the other person’s plans, not about you.'),
        no('Ava will never like Lila', 'One “no” doesn’t mean that. Don’t jump to the worst idea.'),
        no('Everyone hates Lila', 'That’s a thinking trap. One “no” is not everyone.'),
      ]),
      choice('ne-plan-b', { bg: 'playground', chars: [['lila', 'disappointed']], props: [['🛝', 80, 190, 40], ['🎨', 300, 210, 28]] }, 'Lila’s friends are busy at recess today.', 'What’s a good Plan B?', [
        ok('Play on the swings or ask someone else to play', 'Yes! There’s always another option.'),
        no('Stand by the wall all recess feeling sad', 'It’s okay to feel sad for a minute, but a Plan B helps you have fun.'),
        no('Follow her friends around anyway', 'They said they’re busy. Give them space.'),
      ]),
      choice('ne-sister-busy', { bg: 'bedroom', chars: [['ella', 'neutral', 'hold'], ['lila', 'disappointed']], props: [['📚', 110, 175, 24]] }, 'Lila asks Ella to play a game. Ella says, “I have homework.”', 'What could Lila do?', [
        ok('“Okay. Can we play when you’re done?”', 'Yes. It respects Ella’s homework and makes a plan for later.'),
        no('Keep asking every minute', 'That would distract Ella and might annoy her.'),
        no('Tell Mom Ella is being mean', 'Ella isn’t being mean. She has homework.'),
      ]),
      choice('ne-not-interested', { bg: 'park', chars: [['lila', 'happy', 'hold'], ['zoe', 'neutral']], props: [['🎨', 110, 175, 24], ['⚽', 330, 236]] }, 'Lila wants to draw. Zoe wants to play soccer.', 'What’s a fair idea?', [
        ok('Play soccer for a while, then draw', 'Yes. Taking turns with activities is fair.'),
        no('Lila draws, and Zoe has to watch', 'That’s only fair for Lila.'),
        no('Never play together again', 'Different interests don’t mean you can’t be friends!'),
      ]),
      choice('ne-no-answer', { bg: 'hallway', chars: [['lila', 'happy', 'wave'], ['grace', 'neutral', 'hold']] }, 'Lila says “Hi!” but Grace doesn’t answer.', 'What’s a good next step?', [
        ok('Say it again, a bit louder. Maybe she didn’t hear.', 'Yes! Lots of times people just didn’t hear.'),
        no('Decide Grace hates her', 'There could be lots of reasons. Try once more first.'),
        no('Never say hi to Grace again', 'One missed hi isn’t a big deal.'),
      ]),
      choice('ne-ignored-feel', { bg: 'bus', chars: [['priya', 'hurt'], ['lila', 'neutral', 'hold']], props: [['📱', 330, 175, 20]], say: [[0, 'I got a new puppy!']] }, 'Priya told Lila about her new puppy. Lila was looking at a game and didn’t answer.', 'How might Priya feel?', [
        ok('Ignored and a little hurt', 'Yes. When someone doesn’t answer, it can feel like they don’t care.'),
        no('Happy', 'She shared something exciting and got no answer. That doesn’t feel happy.'),
        no('Proud', 'Not answering doesn’t make people proud.'),
      ], 'When someone talks to you, a quick answer shows you care.'),
      choice('ne-fix-ignore', { bg: 'bus', chars: [['priya', 'hurt'], ['lila', 'guilty', 'hold']], props: [['📱', 330, 175, 20]] }, 'Lila realizes she didn’t answer Priya about her puppy.', 'What could Lila do now?', [
        ok('“Sorry, I was distracted! Tell me about your puppy. What’s its name?”', 'Yes. Notice it, say sorry, and show interest.'),
        no('Keep playing the game', 'Priya might feel even more ignored.'),
        no('Say “I don’t care about puppies”', 'That would really hurt her feelings.'),
      ]),
      choice('ne-lose-game', { bg: 'living', chars: [['max', 'excited', 'cheer'], ['lila', 'disappointed']], props: [['🎲', 200, 236, 26]] }, 'Lila loses a game to Max.', 'What’s a good-sport response?', [
        ok('“Good game, Max! Want to play again?”', 'Yes. Good sports are fun to play with.'),
        no('Throw the game pieces', 'That’s a big reaction to a small problem.'),
        no('“You cheated!”', 'Blaming without proof hurts feelings.'),
      ]),
    ],
    medium: [
      two('nm-two-different', { bg: 'lunch', chars: [['lila', 'happy'], ['ava', 'happy']], props: [['🐴', 110, 175, 24], ['🎮', 290, 175, 24]] }, 'Lila loves horses. Ava loves video games. They want to hang out on Saturday.',
        'Think of TWO ways they could find something fun to do together.', [
          'Play a horse video game!',
          'Take turns: one hour of video games, then go to the stables or watch a horse movie.',
          'Find something new they both like, like baking or making slime.',
          'Each teach the other about their favorite thing.',
        ]),
      open('nm-feel-ignored', { bg: 'lunch', chars: [['noor', 'excited', 'point'], ['lila', 'neutral'], ['grace', 'neutral']], say: [[0, 'Guess what? I won the spelling bee!']] }, 'Noor shares exciting news, but Lila and Grace keep talking to each other and don’t respond.',
        'How does Noor feel when no one responds? What could Lila have said?', [
          'Noor feels ignored and sad. Lila could say, “Wow, congrats Noor!”',
          'She might feel like no one cares. Lila could ask, “That’s awesome! What word did you win with?”',
          'Noor feels invisible. Even a quick “Nice job!” would help.',
        ], 'Responding to someone (even briefly) tells them “I heard you, and you matter.”'),
      choice('nm-group-game', { bg: 'playground', chars: [['zoe', 'happy', 'point'], ['ava', 'happy'], ['lila', 'annoyed', 'crossed']], props: [['🏃', 330, 210, 26]] }, 'Everyone wants to play tag. Lila doesn’t love tag.', 'Which is the most FLEXIBLE choice?', [
        ok('Play tag this time, and suggest her game next time', 'Yes. Being flexible sometimes helps the group, and her turn can come later.'),
        no('Refuse and sulk on the bench', 'That’s rigid thinking. She might miss out on fun with friends.'),
        no('Tell everyone tag is stupid', 'That would hurt the group’s feelings.'),
      ]),
      choice('nm-no-again', { bg: 'hallway', chars: [['grace', 'neutral', 'hold'], ['lila', 'disappointed']] }, 'Lila has asked Grace to hang out three times, and Grace always says she’s busy.', 'What might be a good idea now?', [
        ok('Stop asking for a while, stay friendly, and spend time with other friends', 'Yes. Grace might not be interested right now. Lila can stay kind without pushing.'),
        no('Ask her ten more times', 'Lots of asking can feel like pressure.'),
        no('Tell everyone Grace is stuck-up', 'That would be unkind and could hurt Lila’s other friendships.'),
      ], 'If someone says no many times, it’s okay to give them space and invest in other friends.'),
      two('nm-two-recess', { bg: 'playground', chars: [['lila', 'lonely']], props: [['🪢', 300, 234, 28]] }, 'Lila’s usual friend is home sick, and Lila doesn’t know who to play with at recess.',
        'Think of TWO things she could do.', [
          'Ask another group, “Can I play?”',
          'Play on the swings or monkey bars.',
          'Find another kid who’s alone and ask them to play.',
          'Read or draw on the bench.',
          'Help the recess teacher.',
        ]),
      choice('nm-sibling-different', { bg: 'living', chars: [['lila', 'happy', 'hold'], ['max', 'excited', 'cheer']], props: [['📖', 110, 175, 24], ['🦖', 300, 200, 30]] }, 'Max wants Lila to play dinosaurs. Lila wants to read.', 'What could Lila say that is kind AND honest?', [
        ok('“I want to read for 15 minutes, then I’ll play dinosaurs with you!”', 'Yes. Honest about what she wants, and kind to Max.'),
        no('“Dinosaurs are for babies.”', 'That would hurt Max’s feelings.'),
        no('Pretend she didn’t hear him', 'That would make Max feel ignored.'),
      ]),
      open('nm-not-respond-self', { bg: 'living', chars: [['mom', 'happy'], ['lila', 'neutral', 'hold']], props: [['📱', 340, 175, 20]], say: [[0, 'How was school today?']] }, 'Mom asks, “How was school?” Lila is texting and doesn’t look up.',
        'How might Mom feel? What could Lila do instead?', [
          'Mom might feel ignored. Lila could look up and say, “Good! We did a science experiment.”',
          'She might feel like Lila doesn’t want to talk to her. Lila could put the phone down for a minute.',
          'Mom could feel hurt. Even “Good, I’ll tell you in a minute!” is better than nothing.',
        ]),
      choice('nm-different-friend', { bg: 'bedroom', chars: [['ava', 'bored', 'chin'], ['lila', 'excited', 'point']], props: [['🧩', 200, 236, 26]] }, 'At a playdate, Lila picks a puzzle. Ava looks bored.', 'What’s a good host move?', [
        ok('“Do you want to do something else? What do you like?”', 'Yes. Checking in on your guest is very thoughtful.'),
        no('Keep doing the puzzle anyway', 'Ava looks bored. A good host checks in.'),
        no('“You’re no fun.”', 'That would hurt Ava’s feelings.'),
      ]),
      choice('nm-try-new', { bg: 'gym', chars: [['zoe', 'happy', 'hold'], ['lila', 'nervous']], props: [['🏀', 120, 175, 28]] }, 'Zoe invites Lila to play basketball. Lila has never played and is nervous.', 'What’s a flexible way to respond?', [
        ok('“I’ve never played, but I’ll try! Can you show me?”', 'Yes. Trying new things is a great friendship skill.'),
        no('“No, I only do things I’m already good at.”', 'That’s rigid thinking, and she might miss out on fun.'),
        no('Walk away without answering', 'Zoe might feel ignored.'),
      ]),
    ],
    hard: [
      open('nh-best-friend-new', { bg: 'lunch', chars: [['ava', 'happy'], ['mia', 'happy'], ['lila', 'jealous', 'crossed']] }, 'Ava sits with Mia at lunch instead of Lila.',
        'What helpful thought could Lila tell herself? What could she do?', [
          'Thought: “Ava can have more than one friend.” Do: ask if she can sit with them too.',
          'Thought: “This doesn’t mean Ava doesn’t like me.” Do: sit with them and get to know Mia.',
          'Thought: “I can sit with someone else today.” Do: try a new table.',
        ], 'Helpful thoughts calm big feelings. Then choose a helpful action.'),
      choice('nh-rigid', { bg: 'playground', chars: [['lila', 'frustrated', 'hips'], ['zoe', 'annoyed', 'crossed'], ['ava', 'annoyed', 'crossed']] }, 'Lila insists everyone play her game her exact way. Her friends start leaving.', 'What would flexible thinking sound like?', [
        ok('“Okay, what rules do you guys want? Let’s mix our ideas.”', 'Yes. Being flexible keeps friends playing together.'),
        no('“It’s my way or I’m not playing.”', 'That’s rigid thinking, and that’s why her friends are leaving.'),
        no('“Fine, I’ll play alone forever.”', 'That’s an all-or-nothing thought.'),
      ]),
      two('nh-two-party', { bg: 'bedroom', chars: [['lila', 'hurt', 'hold']], props: [['💌', 230, 175, 26]] }, 'Lila finds out she wasn’t invited to Priya’s party, but most of her friends were.',
        'Give two healthy ways Lila could handle her feelings.', [
          'Talk to Mom or Dad about how she feels.',
          'Remember that people can only invite so many kids.',
          'Plan something fun of her own that day.',
          'Write or draw about her feelings.',
          'Stay friendly with Priya. Not getting invited once doesn’t mean they can’t be friends.',
        ], 'It’s okay to feel hurt. Healthy ways to cope help the feeling pass.'),
      choice('nh-group-chat', { bg: 'bedroom', chars: [['lila', 'sad', 'hold']], props: [['📱', 230, 175, 26]] }, 'Lila sends a message to her friends’ group chat. No one responds for an hour.', 'What is the most likely explanation?', [
        ok('They’re busy with dinner, homework or activities', 'Yes. Not answering right away is usually about being busy.'),
        no('They all decided to ignore her', 'That’s the worst-case thought, and it’s rarely true.'),
        no('Her phone is broken', 'Possible, but the most likely reason is that people are busy.'),
      ], 'Messages don’t always get quick answers. Give people time before deciding what it means.'),
      open('nh-respond-friend', { bg: 'hallway', chars: [['mia', 'sad', 'slump'], ['lila', 'neutral', 'hold']], say: [[0, 'My cat is sick…']] }, 'Mia tells Lila, “My cat is sick.” Lila doesn’t know what to say, so she says nothing and changes the subject.',
        'How might Mia feel? What could Lila say?', [
          'Mia might feel like Lila doesn’t care. Lila could say, “Oh no, I’m sorry. I hope she gets better.”',
          'She might feel alone. Even “That’s really sad” helps.',
          'Mia feels unheard. Lila could ask, “What happened? Is she going to be okay?”',
        ], 'When you don’t know what to say: “I’m sorry. That sounds hard.” is always a good start.'),
      choice('nh-different-friends', { bg: 'park', chars: [['lila', 'calm'], ['noor', 'happy', 'hold']], props: [['♟️', 300, 175, 24]] }, 'Lila and Noor like totally different things, but they really enjoy each other’s company.', 'What does this show?', [
        ok('You don’t have to like all the same things to be good friends', 'Exactly. Kindness, fun and trust matter more than having the same hobbies.'),
        no('They can’t really be friends', 'Lots of great friends have different interests.'),
        no('One of them has to change', 'Neither has to change. They can enjoy their differences.'),
      ]),
      two('nh-two-left', { bg: 'playground', chars: [['zoe', 'happy'], ['ava', 'happy'], ['priya', 'happy'], ['lila', 'lonely']] }, 'Three friends are playing a two-person game, and Lila is left out.',
        'Think of TWO ways Lila could handle this calmly.', [
          'Ask, “Can I play the winner next?”',
          'Suggest a game for four people.',
          'Find another friend to play with.',
          'Watch and cheer, then take a turn later.',
        ]),
      choice('nh-sister-friends', { bg: 'living', chars: [['ella', 'happy'], ['ava', 'happy'], ['lila', 'sad']] }, 'Ella’s friends are over. Lila keeps trying to join, and Ella says, “Lila, please give us some space.”', 'What’s the most mature response?', [
        ok('“Okay,” and go find something else to do', 'Yes. Respecting Ella’s request now makes her more likely to hang out with Lila later.'),
        no('Keep hanging around anyway', 'That might make Ella annoyed and less likely to include her later.'),
        no('Tell Ella she’s the worst sister', 'Hurtful words make things worse.'),
      ]),
      open('nh-think-flexible', { bg: 'kitchen', chars: [['lila', 'disappointed'], ['mom', 'neutral']], props: [['🌧️', 320, 60, 30]] }, 'Lila planned a picnic with friends, but it’s raining.',
        'Write a flexible thought and a new plan.', [
          'Thought: “It’s disappointing, but we can still have fun.” Plan: have an indoor picnic.',
          '“Rain isn’t what I wanted, but I can change the plan.” Plan: watch a movie with snacks.',
          'Thought: “We can picnic another day.” Plan: bake cookies together.',
        ], 'Flexible thinking: plans change, and fun can still happen.'),
      choice('nh-second-choice', { bg: 'playground', chars: [['ava', 'happy', 'point'], ['zoe', 'happy'], ['lila', 'disappointed']] }, 'Ava picks Zoe first for her team, and Lila second.', 'What’s a flexible, helpful thought?', [
        ok('“I still got picked, and I’m on Ava’s team. Let’s have fun!”', 'Yes. Focusing on the good part helps you enjoy the game.'),
        no('“Ava likes Zoe more than me. I won’t play.”', 'That thought leads to missing out, and it may not even be true.'),
        no('“This is the worst day ever.”', 'That’s a big reaction to a small thing.'),
      ]),
      choice('nh-said-no-to-her', { bg: 'hallway', chars: [['mia', 'happy', 'hold'], ['lila', 'neutral']] }, 'Mia asks Lila to play, but Lila already promised to play with Ava.', 'How can Lila say no kindly?', [
        ok('“I already promised Ava today, but can we play tomorrow?”', 'Yes. Kind, honest, and it makes a new plan.'),
        no('“No.” and walk away', 'Short and cold. Mia might feel rejected.'),
        no('Pretend she didn’t hear', 'That would feel like being ignored.'),
      ], 'You can say no AND be kind. Give a reason and offer another time.'),
    ],
  },
};
