import { choice, no, ok, open, two, type Unit } from '../types';

export const GROUPS: Unit = {
  id: 'soc-groups', step: 8, name: 'Groups at school', emoji: '🏫', blurb: 'Joining in, group work, and speaking up',
  learn: [
    { level: 'easy', title: 'Group work basics', lines: ['Share materials and ideas.', 'Take turns talking. Listen when others share.', 'Say something nice about other people’s ideas: “Good idea!”', 'Everyone gets a job.'],
      scene: { bg: 'classroom', chars: [['lila', 'happy', 'point'], ['noor', 'happy'], ['jake', 'happy']], props: [['📝', 200, 236, 26]] },
      check: { q: 'Noor shares an idea in your group. What’s a great response?', options: [ok('“That’s a good idea! We could also…”', 'Yes. Kind words plus building on her idea.'), no('“That’s dumb.”', 'That would make Noor stop sharing.'), no('Ignore it and share your own idea', 'Respond to her idea first.')] } },
    { level: 'medium', title: 'Joining a group: the 4 steps', lines: ['1. WATCH: what are they doing or talking about?', '2. GET CLOSE: stand nearby with a friendly face.', '3. WAIT for a pause.', '4. CONNECT: say something about THEIR topic, or ask, “Can I join?”'],
      scene: { bg: 'lunch', chars: [['ava', 'happy', 'point'], ['priya', 'happy'], ['lila', 'happy']], say: [[2, 'I love that show too!']] } },
    { level: 'medium', title: 'Disagree kindly', lines: ['It’s okay to have a different opinion!', 'Try: “I see what you mean, but what if we…?”', 'Or: “That could work. Another idea is…”', 'Attack the idea, never the person.'],
      scene: { bg: 'classroom', chars: [['grace', 'happy', 'point'], ['lila', 'calm', 'shrug']], say: [[1, 'I see what you mean, but what if…?']] } },
    { level: 'hard', title: 'Confidence tools', lines: ['Brave talk: “I can do hard things.” “My ideas matter too.”', 'Power pose: stand tall, shoulders back, take a breath.', 'Practice what you’ll say in your head first.', 'It’s okay to feel nervous AND do it anyway. That’s what brave means.'],
      scene: { bg: 'classroom', chars: [['lila', 'proud', 'hips']], say: [[0, 'I can do hard things.', 'think']] } },
    { level: 'hard', title: 'When the group isn’t working', lines: ['Someone bossy? “Let’s hear everyone’s ideas.”', 'Someone not helping? Give them a job.', 'Being talked over? “I wasn’t finished. Can I finish my idea?”', 'Still stuck? Ask the teacher for help. That’s not tattling, it’s problem solving.'],
      scene: { bg: 'classroom', chars: [['jake', 'happy', 'point'], ['lila', 'calm'], ['noor', 'frustrated']], say: [[1, 'Let’s hear everyone’s ideas.']] } },
  ],
  items: {
    easy: [
      choice('ge-share-idea', { bg: 'classroom', chars: [['noor', 'happy', 'point'], ['lila', 'happy'], ['jake', 'neutral']], props: [['📝', 200, 236, 26]] }, 'In a group project, Noor suggests making a poster.', 'What is a good group-member response?', [
        ok('“Good idea! I can draw the title.”', 'Yes: kind words plus offering to help.'),
        no('“Posters are boring.”', 'That would discourage Noor.'),
        no('Say nothing and do your own thing', 'Group work means working together.'),
      ]),
      choice('ge-materials', { bg: 'classroom', chars: [['lila', 'happy', 'hold'], ['grace', 'neutral']], props: [['✂️', 200, 230, 26]] }, 'There’s only one pair of scissors in Lila’s group.', 'What should she do?', [
        ok('Take turns using them', 'Yes. Sharing materials is a group work basic.'),
        no('Hide them so she can use them later', 'That would be unfair to the group.'),
        no('Grab them and use them the whole time', 'Others need a turn too.'),
      ]),
      choice('ge-listen-group', { bg: 'classroom', chars: [['grace', 'happy', 'point'], ['lila', 'neutral', 'chin'], ['sam', 'happy']] }, 'Grace is explaining her part of the project.', 'What should Lila do?', [
        ok('Listen and look at Grace', 'Yes. Everyone’s part matters.'),
        no('Doodle on her paper', 'That can make Grace feel like nobody cares about her part.'),
        no('Talk to Sam about something else', 'Side conversations distract the group.'),
      ]),
      choice('ge-job', { bg: 'classroom', chars: [['lila', 'happy', 'point'], ['mia', 'shy'], ['sam', 'happy']] }, 'Mia is quiet and hasn’t said anything in the group.', 'How can Lila include her?', [
        ok('“Mia, do you want to do the drawing or the writing?”', 'Yes. Giving choices helps quiet people join in.'),
        no('Ignore her, since she isn’t talking', 'Quiet people often have great ideas. Invite them in!'),
        no('“Why don’t you ever talk?”', 'That might embarrass her.'),
      ]),
      choice('ge-good-idea', { bg: 'classroom', chars: [['sam', 'happy', 'point'], ['lila', 'happy']] }, 'Sam has a great idea for their group skit.', 'What can Lila say?', [
        ok('“That’s a great idea, Sam!”', 'Yes. Complimenting ideas makes groups work better.'),
        no('“I was going to say that.”', 'That takes credit away from Sam.'),
        no('Nothing', 'A compliment encourages more good ideas.'),
      ]),
      choice('ge-mistake', { bg: 'classroom', chars: [['jake', 'embarrassed', 'cover'], ['lila', 'calm']], props: [['🖍️', 200, 236, 24]] }, 'Jake accidentally colored the wrong part of the group poster.', 'What’s a kind response?', [
        ok('“That’s okay! We can fix it or make it part of the design.”', 'Yes. Everyone makes mistakes, and kindness keeps the group happy.'),
        no('“You ruined everything!”', 'That’s a big reaction to a small problem.'),
        no('Tell the teacher right away', 'This is a small problem the group can fix.'),
      ]),
      choice('ge-recess-join', { bg: 'playground', chars: [['zoe', 'happy'], ['ava', 'happy'], ['lila', 'happy']], props: [['⚽', 200, 236]] }, 'Some girls are playing soccer at recess. Lila wants to join.', 'What’s a good way to ask?', [
        ok('Wait for a break in the game and ask, “Can I play?”', 'Yes. Waiting for a break is a great time to ask.'),
        no('Run in and kick the ball', 'Jumping in without asking can upset people.'),
        no('Yell “I’m playing!” from far away', 'Get close and ask in a friendly voice.'),
      ]),
      choice('ge-whisper', { bg: 'classroom', chars: [['teacher', 'happy', 'point'], ['lila', 'happy'], ['priya', 'happy']] }, 'During a class discussion, Priya keeps whispering jokes to Lila.', 'What could Lila do?', [
        ok('Whisper, “Let’s talk at recess,” and turn back to the lesson', 'Yes. Friendly, and it keeps her focused.'),
        no('Laugh loudly', 'That disrupts the class.'),
        no('Tell the whole class Priya is talking', 'That might embarrass Priya. A quiet word works first.'),
      ]),
      choice('ge-ask-help', { bg: 'classroom', chars: [['lila', 'confused', 'shrug'], ['noor', 'happy']] }, 'Lila doesn’t understand what her group is supposed to do.', 'What’s a confident move?', [
        ok('Ask, “Can someone explain what we’re doing?”', 'Yes. Asking questions is brave and smart. Others might be confused too!'),
        no('Pretend she understands', 'Then she might do the wrong thing.'),
        no('Give up', 'Asking for help solves this.'),
      ]),
    ],
    medium: [
      choice('gm-join-steps', { bg: 'lunch', chars: [['ava', 'happy', 'point'], ['priya', 'happy'], ['lila', 'nervous']], say: [[0, '…the new episode was so good!']] }, 'Ava and Priya are talking about a show Lila watches.', 'Which is the BEST way for Lila to join?', [
        ok('Listen, wait for a pause, then say, “I saw it too! The ending was crazy!”', 'Yes: watch, wait, connect to their topic.'),
        no('Interrupt: “Guess what I did this weekend!”', 'That changes the topic and interrupts.'),
        no('Sit nearby silently all lunch', 'Joining in takes a small brave step.'),
      ]),
      open('gm-disagree', { bg: 'classroom', chars: [['grace', 'happy', 'point'], ['lila', 'neutral']], props: [['🦁', 140, 175, 26]] }, 'Grace wants to do the group project on lions. Lila thinks dolphins would be better.',
        'Write a kind way for Lila to share her different idea.', [
          '“Lions could be cool! What if we also think about dolphins? I know a lot about them.”',
          '“I see why you like lions. Another idea is dolphins. Maybe we can vote?”',
          '“That’s a good idea. Can I share another one too?”',
        ], 'Disagree with the idea, kindly. Never put down the person.'),
      choice('gm-bossy', { bg: 'classroom', chars: [['jake', 'happy', 'point'], ['lila', 'frustrated'], ['noor', 'frustrated']], say: [[0, 'We’re doing it MY way.']] }, 'Jake is bossing everyone around in the group.', 'What could Lila say?', [
        ok('“Let’s hear everyone’s ideas and then decide together.”', 'Yes. It’s fair and calm, and it gives everyone a voice.'),
        no('“You’re so bossy! Nobody likes you.”', 'That’s an insult. It would start a fight.'),
        no('Give up and let Jake do everything', 'Everyone’s ideas matter, including Lila’s.'),
      ]),
      two('gm-two-quiet', { bg: 'classroom', chars: [['lila', 'nervous', 'hold'], ['grace', 'happy', 'point'], ['sam', 'happy', 'point']] }, 'In her group, Lila has an idea but feels too nervous to say it. Everyone else is talking.',
        'Think of TWO things that could help Lila share her idea.', [
          'Practice saying it in her head first.',
          'Raise her hand a little or say, “I have an idea.”',
          'Write it down and show the group.',
          'Take a deep breath and remind herself, “My ideas matter.”',
          'Tell one group member first, then share it together.',
        ], 'Nervous is normal. Small brave steps build confidence.'),
      choice('gm-talked-over', { bg: 'classroom', chars: [['sam', 'happy', 'point'], ['lila', 'frustrated']] }, 'Every time Lila starts talking, Sam talks over her.', 'What could Lila say?', [
        ok('“Sam, I wasn’t finished. Can I finish my idea?”', 'Yes. Calm and clear, and it stands up for herself.'),
        no('Stop trying to talk', 'Her ideas matter. She can speak up kindly.'),
        no('Shout over Sam', 'That turns into a shouting match.'),
      ], 'Speaking up for yourself calmly is called being assertive.'),
      open('gm-include', { bg: 'lunch', chars: [['ava', 'happy'], ['lila', 'happy'], ['mia', 'lonely', 'hold']], props: [['🍱', 340, 205, 22]] }, 'Lila is sitting with friends. She notices Mia standing alone with her lunch.',
        'What could Lila say to include Mia?', [
          '“Hey Mia, want to sit with us?”',
          '“There’s room here, Mia!”',
          'Wave her over and say, “Come join us!”',
        ], 'Including others is one of the kindest group skills.'),
      choice('gm-lose-vote', { bg: 'classroom', chars: [['grace', 'excited', 'cheer'], ['noor', 'happy'], ['lila', 'disappointed']] }, 'The group voted, and Lila’s idea didn’t win.', 'What’s the best response?', [
        ok('“Okay! Let’s do it. I can help with the art part.”', 'Yes. Being a good sport about group decisions is very mature.'),
        no('Refuse to help', 'The group needs her, and sulking doesn’t change the vote.'),
        no('“This is going to be terrible.”', 'That brings the group down.'),
      ]),
      choice('gm-on-topic', { bg: 'classroom', chars: [['lila', 'excited', 'point'], ['noor', 'confused'], ['grace', 'confused']], props: [['🌋', 200, 230, 26]] }, 'The group is planning a volcano project. Lila starts talking about her weekend sleepover.', 'What’s the problem?', [
        ok('She went off topic. Save the sleepover story for recess.', 'Right. Staying on topic helps the group finish.'),
        no('Nothing. Sleepovers are fun to talk about', 'They are! But this is project time.'),
        no('Her friends are being rude', 'Their confused faces show the topic changed suddenly.'),
      ]),
      open('gm-compliment-group', { bg: 'classroom', chars: [['noor', 'happy', 'hold'], ['sam', 'happy'], ['lila', 'happy']], props: [['🖼️', 200, 200, 34]] }, 'The group finished their poster. Noor did most of the drawing, and it looks great.',
        'Write something Lila could say to thank or compliment Noor.', [
          '“Noor, your drawings made our poster awesome!”',
          '“Thanks for working so hard on the pictures!”',
          '“You’re such a good artist. Our group is lucky.”',
        ]),
    ],
    hard: [
      two('gh-two-confidence', { bg: 'classroom', chars: [['lila', 'nervous', 'hold']], props: [['🎤', 270, 175, 28]] }, 'Lila has to present to the class tomorrow, and she’s very nervous.',
        'Give TWO strategies that could help Lila feel more confident.', [
          'Practice at home in front of family or a mirror.',
          'Use brave talk: “I can do hard things.”',
          'Take three deep breaths before starting.',
          'Look at a friendly face in the audience.',
          'Stand tall in a power pose for a minute before.',
        ], 'Feeling nervous AND doing it anyway is what brave means.'),
      open('gh-ignored-group', { bg: 'lunch', chars: [['ava', 'happy', 'point'], ['priya', 'happy'], ['grace', 'happy'], ['lila', 'lonely']] }, 'Lila sits with a group at lunch, but they keep talking without including her. She feels invisible.',
        'What could Lila do? Write one thing to say and one thing to tell herself.', [
          'Say: “What are you guys talking about?” Tell herself: “I belong here too.”',
          'Say: “That sounds funny, what happened?” Tell herself: “It’s okay to take a small risk.”',
          'Say something about their topic. Tell herself: “If this group doesn’t work, I can try another table tomorrow.”',
        ], 'Ask to be included, and remember you can choose where you sit.'),
      choice('gh-tattle', { bg: 'classroom', chars: [['jake', 'annoyed', 'crossed'], ['lila', 'frustrated'], ['teacher', 'neutral']] }, 'Jake refuses to do any work, and the group has tried asking him nicely twice. The project is due tomorrow.', 'What should Lila do?', [
        ok('Ask the teacher for help. They’ve tried, and it’s affecting the group.', 'Yes. Asking an adult for help when you’ve tried yourself is problem solving, not tattling.'),
        no('Do all of Jake’s work and say nothing', 'That isn’t fair to Lila, and the problem continues.'),
        no('Yell at Jake', 'Yelling won’t help him work.'),
      ], 'Tattling = trying to get someone in trouble. Reporting = getting help to solve a problem.'),
      choice('gh-peer-pressure', { bg: 'hallway', chars: [['priya', 'happy', 'point'], ['grace', 'happy'], ['lila', 'worried']], say: [[0, 'Let’s not let Mia sit with us.']] }, 'Lila’s group wants to leave Mia out at lunch.', 'What would a confident, kind person do?', [
        ok('Say, “I think she should sit with us. It’s not fun to be left out.”', 'Yes. Standing up for someone takes courage, and it matters.'),
        no('Go along with it so the group isn’t mad', 'That leaves Mia hurt. Lila can be brave and kind.'),
        no('Laugh and agree', 'That’s joining in on excluding someone.'),
      ], 'Being kind sometimes means being brave.'),
      two('gh-two-new-group', { bg: 'gym', chars: [['zoe', 'happy'], ['sam', 'happy'], ['noor', 'happy'], ['lila', 'nervous', 'hold']] }, 'Lila joins a new after-school club and doesn’t know anyone.',
        'Think of TWO ways Lila could start fitting in.', [
          'Introduce herself to one person: “Hi, I’m Lila. Is this your first time too?”',
          'Compliment someone’s work or skill.',
          'Ask a question about the activity.',
          'Offer to help someone set up.',
          'Sit next to someone instead of alone.',
        ]),
      choice('gh-credit', { bg: 'classroom', chars: [['teacher', 'happy'], ['grace', 'proud', 'hips'], ['lila', 'annoyed']], say: [[0, 'Great idea, Grace!']] }, 'Lila came up with the main idea, but the teacher thinks it was Grace’s. Grace doesn’t correct her.', 'What’s a calm way for Lila to handle it?', [
        ok('Later, privately: “Grace, I felt bad when I didn’t get credit for my idea.”', 'Yes. An “I feel” statement in private keeps it calm.'),
        no('Shout, “That was MY idea!” in front of the class', 'That might embarrass everyone.'),
        no('Never share ideas again', 'Her ideas are valuable. Don’t stop sharing.'),
      ]),
      open('gh-self-talk', { bg: 'playground', chars: [['lila', 'worried']], say: [[0, 'What if they say no?', 'think']] }, 'Lila wants to ask a group to play, but her brain says, “What if they say no and everyone laughs?”',
        'Write a brave, helpful thought Lila could tell herself instead.', [
          '“If they say no, that’s okay. I can play something else.”',
          '“Most kids are nice. I’ll give it a try.”',
          '“I’ve done hard things before. I can do this.”',
          '“Even if it doesn’t work, I was brave.”',
        ], 'Worry thoughts are not facts. Brave thoughts help you try.'),
      choice('gh-leader', { bg: 'classroom', chars: [['lila', 'happy', 'point'], ['noor', 'happy'], ['sam', 'happy'], ['mia', 'happy']] }, 'Lila is the group leader.', 'What makes a GOOD group leader?', [
        ok('Making sure everyone gets a turn and a job', 'Yes. Good leaders help everyone take part.'),
        no('Doing everything her own way', 'That’s being bossy, not leading.'),
        no('Doing all the work herself', 'Leaders share the work.'),
      ]),
      two('gh-two-conflict', { bg: 'classroom', chars: [['grace', 'angry', 'hips'], ['noor', 'angry', 'hips'], ['lila', 'worried']] }, 'Grace and Noor in Lila’s group start arguing loudly over who gets to present.',
        'Give two ways Lila could help calm things down.', [
          'Suggest they both present: one does the beginning, one does the end.',
          'Say, “Let’s take a breath and figure this out together.”',
          'Suggest rock-paper-scissors or drawing names.',
          'Ask the teacher to help decide.',
        ]),
      choice('gh-mistake-present', { bg: 'classroom', chars: [['lila', 'embarrassed', 'cover'], ['teacher', 'happy']], props: [['🎤', 290, 175, 26]] }, 'During her presentation, Lila forgets what to say next.', 'What’s a confident way to recover?', [
        ok('Take a breath, look at her notes, and say, “Let me check my notes”', 'Yes. Everyone forgets sometimes. A calm pause is totally fine.'),
        no('Run out of the room', 'That makes a small problem bigger.'),
        no('Decide she’s terrible at presenting forever', 'One stumble doesn’t make you bad at something.'),
      ]),
      choice('gh-different-opinion', { bg: 'lunch', chars: [['priya', 'happy', 'point'], ['grace', 'happy'], ['lila', 'calm']], say: [[0, 'That movie was SO boring!']] }, 'Everyone at the table says a movie was boring. Lila actually loved it.', 'What could Lila say?', [
        ok('“I actually really liked it! The ending surprised me.”', 'Yes. It’s okay to have a different opinion, said kindly.'),
        no('Pretend she hated it too', 'She doesn’t have to fake her opinions to fit in.'),
        no('“You all have terrible taste.”', 'Insulting them would hurt their feelings.'),
      ], 'You can disagree and still be friends.'),
    ],
  },
};
