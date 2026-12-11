import { choice, no, ok, open, two, type Unit } from '../types';

export const FRIENDS: Unit = {
  id: 'soc-friends', step: 5, name: 'Making friends', emoji: '👋', blurb: 'Small, friendly first steps',
  learn: [
    { level: 'easy', title: 'Start small', lines: ['You don’t have to ask “Want to be friends?” or even “Want to play?”', 'Start with something small: a smile, a “hi,” or a compliment.', 'Small, friendly moments add up over time.'],
      scene: { bg: 'hallway', chars: [['lila', 'happy', 'wave'], ['mia', 'shy']], say: [[0, 'I like your backpack!']] },
      check: { q: 'Which is a small, friendly first step?', options: [ok('“I like your drawing!”', 'Yes! A compliment is a perfect small start.'), no('“Will you be my best friend forever?”', 'That’s a lot at once. Start smaller.'), no('Staring at her without saying anything', 'Staring can feel uncomfortable. A smile and a “hi” work better.')] } },
    { level: 'easy', title: 'Give a compliment', lines: ['Notice something real: a cool drawing, a funny joke, a nice shirt, a great goal.', 'Say it simply: “Your drawing is awesome!”', 'That’s it! You don’t need to say anything else.'],
      scene: { bg: 'classroom', chars: [['lila', 'happy', 'point'], ['noor', 'proud', 'hold']], props: [['🖼️', 290, 175, 30]], say: [[0, 'Your drawing is so cool!']] } },
    { level: 'medium', title: 'Find what you share', lines: ['Look for clues about what someone likes: a T-shirt, a book, a sticker on a water bottle.', 'Ask a question: “Do you like horses too?”', 'Shared interests are friendship glue.'],
      scene: { bg: 'library', chars: [['lila', 'excited', 'point'], ['mia', 'happy', 'hold']], props: [['🐴', 300, 175, 26]], say: [[0, 'You like horse books too?']] } },
    { level: 'medium', title: 'Be patient', lines: ['Friendships grow slowly, like a plant. 🌱', 'Say hi again tomorrow. And the next day.', 'Not every person will become a close friend, and that’s okay.'],
      scene: { bg: 'park', chars: [['lila', 'calm']], props: [['🌱', 260, 225, 34]] } },
    { level: 'hard', title: 'Friendships change', lines: ['Friendships come and go. People grow and change interests.', 'It’s okay to miss an old friend AND make new ones.', 'Stay open: the new girl, the quiet kid, someone from another class could become a great friend.'],
      scene: { bg: 'playground', chars: [['lila', 'happy'], ['mia', 'happy'], ['noor', 'happy']] } },
  ],
  items: {
    easy: [
      choice('fre-compliment', { bg: 'classroom', chars: [['noor', 'proud', 'hold'], ['lila', 'happy']], props: [['🖼️', 150, 175, 30]] }, 'Noor drew an amazing picture of a dragon.', 'Which is a great compliment?', [
        ok('“Wow, your dragon looks so cool!”', 'Yes. It’s real, specific and kind.'),
        no('“Mine is better.”', 'That’s bragging, not a compliment.'),
        no('“Can I have it?”', 'That’s asking for something, not complimenting.'),
      ]),
      choice('fre-hi', { bg: 'hallway', chars: [['mia', 'shy', 'hold'], ['lila', 'happy']] }, 'Mia is new and doesn’t know anyone.', 'What’s a good small first step for Lila?', [
        ok('Smile and say, “Hi, I’m Lila.”', 'Yes! Simple and friendly.'),
        no('Ask her 20 questions in a row', 'That might feel overwhelming. Start small.'),
        no('Ignore her until she talks first', 'New kids are often nervous. A friendly hi helps a lot.'),
      ]),
      choice('fre-goal', { bg: 'playground', chars: [['zoe', 'excited', 'cheer'], ['lila', 'happy']], props: [['⚽', 120, 234]] }, 'Zoe just scored a goal at recess.', 'What could Lila say?', [
        ok('“Nice goal, Zoe!”', 'Yes. A quick compliment at the right moment feels great to hear.'),
        no('“That was lucky.”', 'That takes away from her success.'),
        no('Nothing, it’s not her business', 'A compliment is a friendly, easy way to connect.'),
      ]),
      choice('fre-ask-play-not', { bg: 'library', chars: [['grace', 'happy', 'hold'], ['lila', 'happy']], props: [['📗', 110, 175, 24]] }, 'Lila wants to get to know Grace, but she’s nervous to ask her to play.', 'Which is an easy, low-pressure thing to say?', [
        ok('“That book looks good. What’s it about?”', 'Yes. A question about something she likes starts a conversation without pressure.'),
        no('“Why don’t you ever talk to me?”', 'That might make Grace feel uncomfortable.'),
        no('“Be my friend or else.”', 'That’s pressure, not friendship.'),
      ]),
      choice('fre-shirt', { bg: 'bus', chars: [['priya', 'happy'], ['lila', 'happy', 'point']] }, 'Priya is wearing a T-shirt with a cat on it.', 'Which compliment works best?', [
        ok('“I love your cat shirt! Do you have a cat?”', 'Yes: a compliment plus a question invites more talking.'),
        no('“Cats are dumb.”', 'That’s an insult, not a compliment.'),
        no('“Your shirt is okay I guess.”', 'That’s lukewarm. Real compliments sound like you mean them.'),
      ]),
      choice('fre-response', { bg: 'hallway', chars: [['lila', 'happy', 'point'], ['ava', 'happy']], say: [[0, 'Cool sneakers!']] }, 'Lila said, “Cool sneakers!” Ava smiled and said, “Thanks!”, then kept walking.', 'Did the compliment work?', [
        ok('Yes! She smiled. A small moment like that is a great start.', 'Exactly. Not every compliment becomes a long talk, and that’s fine.'),
        no('No, because they didn’t become best friends', 'Friendship takes many small moments. This was one good one!'),
        no('No, because she kept walking', 'She was probably going somewhere. Her smile shows she liked it.'),
      ], 'Success = being friendly. You can’t control the rest.'),
      choice('fre-smile', { bg: 'lunch', chars: [['lila', 'happy'], ['mia', 'shy']] }, 'Lila wants to show Mia she’s friendly, but she’s too nervous to talk today.', 'What could she do?', [
        ok('Smile and wave', 'Yes! Even without words, a smile says “I’m friendly.”'),
        no('Frown so she looks cool', 'Frowning makes people think you’re upset or not interested.'),
        no('Hide behind her lunchbox', 'Totally normal to feel shy, but a smile is an easy small step.'),
      ]),
      choice('fre-remember-name', { bg: 'hallway', chars: [['lila', 'happy', 'wave'], ['mia', 'happy']], say: [[0, 'Hi, Mia!']] }, 'Yesterday Lila met Mia. Today she sees her in the hall.', 'What’s a friendly thing to do?', [
        ok('Say, “Hi, Mia!” using her name', 'Yes! Remembering someone’s name makes them feel noticed.'),
        no('Pretend she doesn’t see her', 'That would be confusing after they met yesterday.'),
        no('Shout her name across the whole school', 'A normal-volume hi is just right.'),
      ]),
      choice('fre-helper', { bg: 'classroom', chars: [['noor', 'confused'], ['lila', 'happy', 'point']], props: [['📄', 120, 200, 24]] }, 'Noor seems confused about the worksheet. Lila understands it.', 'What’s a friendly move?', [
        ok('“Want me to show you how I did number 3?”', 'Yes. Helping is a great way to connect.'),
        no('“That’s so easy, how don’t you get it?”', 'That would make Noor feel bad.'),
        no('Laugh at her', 'Laughing at someone makes them feel embarrassed.'),
      ]),
    ],
    medium: [
      open('frm-write-compliment', { bg: 'gym', chars: [['priya', 'proud', 'hips'], ['lila', 'happy']], props: [['🤸', 120, 160, 30]] }, 'Priya just did an awesome cartwheel in gym.',
        'Write a compliment Lila could give Priya.', [
          '“That was an awesome cartwheel!”',
          '“How did you learn to do that? It was so cool!”',
          '“You’re really good at gymnastics!”',
        ], 'Specific compliments (about something they DID) feel extra real.'),
      choice('frm-shared', { bg: 'lunch', chars: [['mia', 'happy', 'hold'], ['lila', 'excited']], props: [['🦄', 110, 175, 24]] }, 'Mia has a unicorn lunchbox. Lila loves unicorns too.', 'How could Lila use this to connect?', [
        ok('“I love unicorns too! Do you have a favorite one?”', 'Yes. Finding something you share is friendship glue.'),
        no('“Unicorns are for babies.”', 'That would hurt Mia’s feelings and end the conversation.'),
        no('Take the lunchbox to look at it', 'Ask first. Grabbing isn’t friendly.'),
      ]),
      choice('frm-patience', { bg: 'hallway', chars: [['lila', 'disappointed'], ['grace', 'neutral', 'hold']] }, 'Lila has said hi to Grace for three days. Grace says hi back but doesn’t talk much.', 'What should Lila think?', [
        ok('“Maybe she’s shy. I’ll keep being friendly and see.”', 'Yes. Patience! Some people take time to warm up.'),
        no('“She hates me. I’ll never talk to her again.”', 'There’s no clue she hates Lila. She says hi back! That’s a good sign.'),
        no('“I’ll make her talk to me.”', 'You can’t make people talk. Keep being kind and patient.'),
      ], 'Friendships grow slowly. Keep planting small, friendly seeds.'),
      open('frm-question', { bg: 'library', chars: [['noor', 'happy', 'hold'], ['lila', 'happy']], props: [['🚀', 110, 175, 26]] }, 'Noor is reading a book about space.',
        'Write a question Lila could ask Noor to start a conversation.', [
          '“What’s your favorite planet?”',
          '“Is that book good? What’s it about?”',
          '“Do you want to be an astronaut?”',
        ], 'Questions about what someone likes show you’re interested in them.'),
      choice('frm-join-slowly', { bg: 'playground', chars: [['zoe', 'happy'], ['ava', 'happy'], ['lila', 'nervous']], props: [['🪢', 120, 234, 28]] }, 'Lila wants to get to know a group of girls jumping rope.', 'What’s a good way to start?', [
        ok('Watch for a minute, then say, “Can I have a turn after you?”', 'Yes. Watching first, then asking a small question, is a great way to join.'),
        no('Grab the rope and start jumping', 'Jumping in without asking can upset people.'),
        no('Stand far away and hope they notice', 'They might not notice. A small question helps.'),
      ]),
      open('frm-follow-up', { bg: 'hallway', chars: [['lila', 'happy'], ['mia', 'happy']], say: [[1, 'I got a puppy this weekend!']] }, 'Mia tells Lila, “I got a puppy this weekend!”',
        'Write something Lila could say back to keep the conversation going.', [
          '“No way! What’s its name?”',
          '“That’s so exciting! What kind of puppy?”',
          '“Aww, I love puppies! Is it really little?”',
        ], 'Show interest by asking about what THEY said.'),
      choice('frm-not-everyone', { bg: 'lunch', chars: [['priya', 'neutral'], ['lila', 'calm']] }, 'Lila has tried to be friendly with Priya many times, but Priya isn’t interested in hanging out.', 'What’s a healthy way to think about this?', [
        ok('“Not everyone will be my close friend, and that’s okay. I’ll be friendly and look for other friends too.”', 'Yes. You can be friendly with everyone, and close friends with some.'),
        no('“Something is wrong with me.”', 'People click with different people. It’s not about something being wrong with you.'),
        no('“I’ll keep trying every day until she gives in.”', 'Pushing too much can feel uncomfortable. Respect her choice and stay open to others.'),
      ]),
      two('frm-two-ways-connect', { bg: 'classroom', chars: [['mia', 'shy', 'hold'], ['lila', 'happy']] }, 'Mia is new and sits alone in class.',
        'Think of TWO small things Lila could do to help Mia feel welcome.', [
          'Say hi and tell her her name.',
          'Give her a compliment, like “I like your glasses.”',
          'Show her where the bathroom or library is.',
          'Invite her to sit with her at lunch.',
          'Ask her where she moved from.',
        ]),
      choice('frm-share-self', { bg: 'bus', chars: [['ava', 'happy'], ['lila', 'happy']], say: [[0, 'I love drawing animals.']] }, 'Ava says, “I love drawing animals.” Lila also likes drawing.', 'What could Lila say to build a connection?', [
        ok('“Me too! I like drawing horses. What do you like to draw?”', 'Yes. Share something about yourself, then ask back.'),
        no('“Drawing is boring.”', 'That would shut down the conversation.'),
        no('“I’m the best drawer in our class.”', 'Bragging can push people away.'),
      ], 'Back-and-forth: they share, you share, you ask.'),
    ],
    hard: [
      open('frh-friend-changed', { bg: 'playground', chars: [['ava', 'happy'], ['zoe', 'happy'], ['lila', 'sad']] }, 'Lila and Ava were best friends last year. This year Ava is on the soccer team and spends most of her time with team friends.',
        'How might Lila feel? What is a healthy way to handle it?', [
          'Lila might feel sad and miss Ava. She can still be friendly with Ava and also make new friends.',
          'She feels left out. She could invite Ava to do something on the weekend AND try a new club herself.',
          'It’s okay to feel sad. Friendships change, and new friendships can grow too.',
        ], 'Friendships come and go. That doesn’t mean you did something wrong.'),
      choice('frh-open', { bg: 'lunch', chars: [['noor', 'calm', 'hold'], ['lila', 'neutral']], props: [['♟️', 110, 175, 26]] }, 'Noor is quiet and plays chess at lunch. Lila never thought of being friends with her.', 'What does “staying open” to new friends mean here?', [
        ok('Giving Noor a chance: “Can you show me how to play chess?”', 'Yes. Great friends are sometimes people you didn’t expect.'),
        no('Only being friends with kids who are like you', 'Different people can make great friends. Stay open!'),
        no('Waiting for Noor to invite you first', 'You can take the first small step too.'),
      ]),
      open('frh-new-friend-group', { bg: 'lunch', chars: [['priya', 'happy'], ['grace', 'happy'], ['lila', 'nervous', 'hold']] }, 'Lila wants to sit with a new group at lunch. She’s talked to Priya a few times before.',
        'Write what Lila could say or do to join them.', [
          '“Hi Priya! Can I sit here?”',
          'Walk over, smile, and ask, “Is this seat free?”',
          'Say hi to Priya and then listen to what they’re talking about before joining in.',
        ], 'Start with the person you know a little. Ask to sit, then listen first.'),
      choice('frh-copy', { bg: 'hallway', chars: [['grace', 'happy'], ['lila', 'nervous']] }, 'Lila wants Grace to like her, so she pretends to like everything Grace likes, even things she doesn’t.', 'Why might this not be a great plan?', [
        ok('Real friends like you for who you really are, and pretending is tiring', 'Yes. You can find real things in common instead. Being yourself helps you find the right friends.'),
        no('It’s a perfect plan', 'Pretending can work for a little while, but it’s hard to keep up, and Grace won’t really know you.'),
        no('Grace will never find out', 'Pretending is tiring, and real friendships need honesty.'),
      ]),
      two('frh-two-reconnect', { bg: 'bedroom', chars: [['lila', 'sad', 'hold']], props: [['📱', 220, 160, 26]] }, 'Lila’s friend Zoe moved to another school. Lila misses her.',
        'Think of TWO ways Lila could stay connected OR open up to new friends.', [
          'Ask her parents if she can video chat with Zoe on weekends.',
          'Write Zoe a letter or send a card.',
          'Join a new club or activity to meet new people.',
          'Invite a classmate over.',
        ]),
      choice('frh-balance', { bg: 'playground', chars: [['lila', 'happy', 'point'], ['mia', 'bored', 'chin']], say: [[0, '…and my horse, and my other horse, and…']] }, 'Lila is so excited to have a new friend that she talks about herself the whole time.', 'What friendship skill could help?', [
        ok('Balance: share about herself AND ask Mia about her', 'Yes. Friendship is like a game of catch: back and forth.'),
        no('Talk even more so Mia learns everything', 'Mia looks bored. She needs a turn too!'),
        no('Stop talking completely', 'Lila doesn’t need to stop. She just needs to take turns.'),
      ], 'Conversation = catch. If you only hold the ball, the game stops.'),
      open('frh-invite', { bg: 'hallway', chars: [['lila', 'nervous', 'hold'], ['mia', 'happy']] }, 'Lila and Mia have talked at lunch every day for two weeks. Lila wants to invite Mia over.',
        'Write how Lila could invite Mia. What could she say if Mia can’t come?', [
          '“Do you want to come over Saturday? We could make bracelets.” If not: “Okay, maybe another time!”',
          '“My mom said I can have a friend over. Want to come?” If she can’t: “No problem, let’s pick another day.”',
          '“Want to hang out after school sometime?” If not: “That’s okay!”',
        ], 'Invites go best after small moments have built a friendship. A “no” today isn’t a “no” forever.'),
      choice('frh-trust', { bg: 'bedroom', chars: [['ava', 'worried'], ['lila', 'calm']], say: [[0, 'Don’t tell anyone, okay?']] }, 'Ava tells Lila a secret about having a crush.', 'What makes Lila a trustworthy friend?', [
        ok('Keeping the secret (unless someone could get hurt)', 'Yes. Keeping secrets builds trust. Safety secrets should always go to a grown-up.'),
        no('Telling just one other person', 'Even one person breaks the trust.'),
        no('Teasing Ava about it', 'That would hurt Ava and make her stop trusting Lila.'),
      ], 'Trust is built by keeping promises. (A secret about someone getting hurt should be told to an adult.)'),
      open('frh-friendship-qualities', { bg: 'park', chars: [['lila', 'happy'], ['ava', 'happy'], ['mia', 'happy']] }, undefined,
        'What makes someone a GOOD friend? Write two or three things.', [
          'Being kind, listening, and keeping secrets.',
          'Including others, sharing, and saying sorry when you make a mistake.',
          'Being honest, being fun to be around, and sticking up for each other.',
        ], 'Knowing what makes a good friend helps you be one, and find one.'),
      choice('frh-drift', { bg: 'hallway', chars: [['zoe', 'happy', 'wave'], ['lila', 'happy', 'wave']] }, 'Lila and Zoe used to hang out every day. Now they mostly just wave in the hallway.', 'What’s a healthy way to think about this?', [
        ok('“Friendships change. We can still be friendly, and I can grow other friendships too.”', 'Yes. It’s normal for friendships to shift over time.'),
        no('“I must have done something terrible.”', 'Friendships often drift because of different classes or interests, not because someone did something wrong.'),
        no('“I’ll never have a close friend again.”', 'That’s an all-or-nothing thought. New friendships can grow.'),
      ]),
      choice('frh-left-group', { bg: 'lunch', chars: [['priya', 'happy'], ['grace', 'happy'], ['lila', 'calm', 'hold']] }, 'Lila’s old friend group isn’t fun anymore. They tease her a lot.', 'What is a good friendship choice?', [
        ok('Spend more time with kids who treat her kindly', 'Yes. Good friends make you feel good about yourself.'),
        no('Stay with them no matter what', 'Friends who tease a lot aren’t being good friends.'),
        no('Tease them back even harder', 'That makes things worse for everyone.'),
      ], 'You deserve friends who are kind to you.'),
    ],
  },
};
