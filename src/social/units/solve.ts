import { choice, no, ok, two, type Unit } from '../types';

const SIZE = (t: string, size: 'small' | 'medium' | 'big', why: string) => [
  size === 'small' ? ok('Small problem', why) : no('Small problem', size === 'big' ? 'This one needs a grown-up’s help right away, so it’s bigger than small.' : 'This takes more than a minute to fix. It might need some help.'),
  size === 'medium' ? ok('Medium problem', why) : no('Medium problem', size === 'small' ? 'You can fix this quickly on your own. It’s small!' : 'Someone could get hurt or it needs a grown-up NOW. That’s a big problem.'),
  size === 'big' ? ok('Big problem', why) : no('Big problem', `Big problems are things like someone getting hurt or an emergency. ${t}`),
];

export const SOLVE: Unit = {
  id: 'soc-solve', step: 4, name: 'Problem solving', emoji: '🧩', blurb: 'Size of the problem, and two ways to fix it',
  learn: [
    { level: 'easy', title: 'How big is the problem?', lines: ['🟢 Small: you can fix it quickly on your own (lost pencil, someone took your seat).', '🟡 Medium: it takes time, or you need some help (broke a friend’s toy, a friend is mad at you).', '🔴 Big: someone is hurt, or it’s unsafe. Get a grown-up NOW.', 'Match your reaction to the size: small problem = small reaction.'],
      scene: { bg: 'classroom', chars: [['lila', 'calm']], props: [['✏️', 280, 210, 28]] },
      check: { q: 'Lila’s pencil broke during a test. How big is that problem?', options: [ok('Small: borrow one or sharpen it', 'Yes! Quick fix, small reaction.'), no('Big: time to cry and yell', 'That would be a big reaction to a small problem.'), no('Medium: call home', 'There’s no need to call home. A quick fix works.')] } },
    { level: 'easy', title: 'The problem-solving steps', lines: ['1. STOP and take a breath.', '2. What’s the problem? How big is it?', '3. Think of at least 2 ways to solve it.', '4. What might happen with each one?', '5. Pick one and try it. If it doesn’t work, try the other!'],
      scene: { bg: 'plain', chars: [['lila', 'confused', 'chin']], say: [[0, 'Hmm, what are my choices?', 'think']] } },
    { level: 'medium', title: 'Solution toolbox', lines: ['Take turns. Share. Trade.', 'Use a timer. Flip a coin. Rock-paper-scissors.', 'Talk it out with “I feel ___ when ___.”', 'Ask for help. Walk away and come back calm.', 'Let it go (for small stuff).'],
      scene: { bg: 'living', chars: [['lila', 'happy', 'hold'], ['max', 'happy']], props: [['⏲️', 200, 160, 30]] } },
    { level: 'hard', title: 'Win-win thinking', lines: ['The best solutions work for EVERYONE.', 'Ask: “How will each person feel about this solution?”', 'Compromise = each person gives a little, so everyone gets some of what they want.'],
      scene: { bg: 'living', chars: [['lila', 'happy'], ['max', 'happy']], props: [['🍕', 200, 230, 30]] } },
  ],
  items: {
    easy: [
      choice('pe-size-pencil', { bg: 'classroom', chars: [['lila', 'frustrated']], props: [['✏️', 280, 222, 28]] }, 'Lila’s pencil broke during math.', 'How big is this problem?', SIZE('', 'small', 'Yes: borrow a pencil or sharpen it. A quick fix.')),
      choice('pe-size-hurt', { bg: 'playground', chars: [['max', 'hurt'], ['lila', 'scared', 'face']] }, 'Max fell off the slide and his arm is bleeding.', 'How big is this problem?', SIZE('', 'big', 'Yes. Someone is hurt, so get a grown-up right away.')),
      choice('pe-size-friend-mad', { bg: 'hallway', chars: [['ava', 'annoyed', 'crossed'], ['lila', 'worried']] }, 'Ava is mad at Lila because Lila told someone Ava’s secret.', 'How big is this problem?', SIZE('', 'medium', 'Right. It takes time and a real apology to fix, but no one is in danger.')),
      choice('pe-react-seat', { bg: 'lunch', chars: [['lila', 'angry', 'hips'], ['sam', 'neutral']] }, 'Sam sat in Lila’s usual seat at lunch.', 'Which reaction matches the SIZE of this problem?', [
        ok('“Hey, I usually sit there. Can we squish in, or I’ll sit here.”', 'Yes. Small problem, small calm reaction.'),
        no('Yelling “THAT’S MY SEAT!” and crying', 'That’s a big reaction for a small problem.'),
        no('Telling the principal', 'This is a small problem you can handle yourself.'),
      ], 'Small problem → small reaction.'),
      choice('pe-remote', { bg: 'living', chars: [['max', 'angry'], ['lila', 'annoyed', 'hold']], props: [['📺', 330, 98, 26]] }, 'Lila and Max both want to watch different shows.', 'Which is a GOOD solution?', [
        ok('Take turns: one show now, the other next', 'Yes. Taking turns is fair to both.'),
        no('Grab the remote and hide it', 'That would make Max angrier and start a bigger fight.'),
        no('Scream until Mom comes', 'Screaming makes it bigger. Try a calm solution first.'),
      ]),
      choice('pe-crayons', { bg: 'classroom', chars: [['lila', 'frustrated'], ['noor', 'happy', 'hold']], props: [['🖍️', 200, 225, 28]] }, 'Lila and Noor both need the red crayon.', 'Which is a GOOD solution?', [
        ok('Share it: Noor uses it, then passes it to Lila', 'Yes. Sharing solves it quickly.'),
        no('Snap it in half without asking', 'Breaking it without asking might upset Noor.'),
        no('Give up on the whole drawing', 'That’s a bigger reaction than needed. There’s an easy fix.'),
      ]),
      choice('pe-rosie-mess', { bg: 'bedroom', chars: [['lila', 'frustrated', 'hips'], ['rosie', 'guilty']], props: [['🧸', 160, 236, 24], ['🧩', 210, 238, 24], ['📚', 250, 236, 24]] }, 'Rosie messed up Lila’s side of the room.', 'What’s a good FIRST step?', [
        ok('Take a deep breath before saying anything', 'Yes! Calm first, then solve. Step 1 is always STOP and breathe.'),
        no('Mess up Rosie’s side too', 'Getting even makes the problem bigger.'),
        no('Yell at Rosie', 'Yelling usually makes problems bigger. Breathe first.'),
      ]),
      choice('pe-forgot-lunch', { bg: 'lunch', chars: [['lila', 'worried']], props: [['🎒', 300, 210, 28]] }, 'Lila forgot her lunch at home.', 'Which is a good solution?', [
        ok('Tell the lunch teacher and ask what to do', 'Yes. Asking a grown-up for help is a great solution for a medium problem.'),
        no('Take someone else’s lunch', 'That would create a new problem.'),
        no('Cry all lunch period', 'It’s okay to feel upset, but asking for help solves it.'),
      ]),
      choice('pe-game-rules', { bg: 'playground', chars: [['zoe', 'annoyed', 'hips'], ['lila', 'frustrated', 'hips']], props: [['⚽', 200, 236]] }, 'Lila and Zoe disagree about the rules of a game.', 'Which is a GOOD solution?', [
        ok('Agree on the rules before starting, or play one person’s rules each round', 'Yes. Agreeing first or taking turns with rules works for both.'),
        no('Quit and say “You cheat!”', 'Calling names makes it bigger. Try a fair solution.'),
        no('Keep arguing until recess is over', 'Then nobody gets to play!'),
      ]),
      choice('pe-spill', { bg: 'kitchen', chars: [['lila', 'surprised', 'face']], props: [['🧃', 200, 236, 28]] }, 'Lila spilled juice on the kitchen floor.', 'How big is this problem, and what should she do?', [
        ok('Small: grab a towel and clean it up', 'Yes. Quick fix, no big deal.'),
        no('Big: call 911', 'A spill isn’t an emergency.'),
        no('Medium: hide it and walk away', 'Hiding it could make someone slip. Just clean it up.'),
      ]),
    ],
    medium: [
      two('pm-two-tv', { bg: 'living', chars: [['max', 'angry'], ['lila', 'frustrated', 'hold']], props: [['📺', 330, 98, 26]] }, 'Lila and Max both want the TV at the same time.',
        'Think of TWO different ways to solve this.', [
          'Take turns: 30 minutes each, using a timer.',
          'Find a show they both like and watch together.',
          'Flip a coin to see who picks first.',
          'One watches TV, the other gets the tablet, then switch.',
          'Ask a parent to help make a TV schedule.',
        ], 'If the first solution doesn’t work, you have a backup!'),
      two('pm-two-game', { bg: 'playground', chars: [['zoe', 'happy', 'point'], ['lila', 'disappointed']], props: [['⚽', 330, 234]] }, 'Zoe always picks the game at recess. Lila never gets to choose.',
        'What are two ways Lila could solve this?', [
          'Say, “Can I pick the game tomorrow?”',
          'Suggest taking turns choosing: Zoe on Monday, Lila on Tuesday.',
          'Play Zoe’s game for half of recess and Lila’s for the other half.',
          'Invite other kids to join her game too.',
        ]),
      choice('pm-what-happens', { bg: 'classroom', chars: [['jake', 'happy', 'hold'], ['lila', 'angry']], props: [['📏', 110, 175, 26]] }, 'Jake took Lila’s ruler without asking. Lila is thinking about grabbing it back.', 'What might happen if she grabs it?', [
        ok('Jake might get mad, they might tug, and they could both get in trouble', 'Yes. Thinking ahead helps us choose better.'),
        no('Jake will say thank you', 'Grabbing usually starts a fight, not a thank you.'),
        no('Nothing at all', 'Grabbing almost always causes a reaction.'),
      ], 'Before acting, ask: “What might happen next?”'),
      choice('pm-best-sweater', { bg: 'bedroom', chars: [['ella', 'happy'], ['lila', 'frustrated', 'hips']], props: [['🧥', 110, 175, 26]] }, 'Ella keeps borrowing Lila’s clothes without asking.', 'Which solution is MOST likely to work long-term?', [
        ok('Calmly tell Ella, “Please ask before you borrow my things,” and agree on a rule', 'Yes. Talking calmly and making a rule together solves it for the future.'),
        no('Take Ella’s stuff without asking', 'Getting even starts a war, not a solution.'),
        no('Hide all her clothes forever', 'That’s a lot of work, and Ella might just find them.'),
      ]),
      two('pm-two-noise', { bg: 'bedroom', chars: [['lila', 'frustrated', 'hold'], ['rosie', 'excited', 'cheer']], props: [['📖', 120, 175, 22]] }, 'Lila wants to read, but Rosie keeps singing loudly in their shared room.',
        'Think of TWO ways Lila could handle this.', [
          'Ask Rosie, “Can you sing quieter for 10 minutes?”',
          'Go read in another room.',
          'Read to Rosie, so they’re doing something together.',
          'Use headphones or earplugs.',
          'Make a deal: quiet time now, then Lila plays with Rosie after.',
        ]),
      choice('pm-feelings-statement', { bg: 'hallway', chars: [['lila', 'calm'], ['priya', 'neutral']] }, 'Priya keeps interrupting Lila when she talks.', 'Which is the best way to tell Priya?', [
        ok('“I feel frustrated when I get interrupted. Can you let me finish?”', 'Yes! “I feel ___ when ___” tells how you feel without attacking.'),
        no('“You’re so rude!”', 'Name-calling makes people defensive. Try an “I feel” statement.'),
        no('Say nothing, but feel mad all day', 'Telling her kindly gives her a chance to change.'),
      ], '“I feel ___ when ___. Can you ___?”'),
      two('pm-two-group', { bg: 'classroom', chars: [['grace', 'happy', 'point'], ['jake', 'bored', 'chin'], ['lila', 'frustrated']], props: [['📝', 200, 236, 26]] }, 'In a group project, Jake isn’t doing any work.',
        'What are two things Lila could try?', [
          'Ask Jake, “Which part do you want to do?”',
          'Give Jake a specific job, like drawing the poster.',
          'Ask the teacher for help if he still won’t work.',
          'Say, “We need your help to finish on time.”',
        ]),
      choice('pm-walk-away', { bg: 'living', chars: [['max', 'angry', 'hips'], ['lila', 'angry', 'hips']] }, 'Lila and Max are arguing, and both are getting really angry.', 'What is a smart move right now?', [
        ok('Take a break: “I need a few minutes. Let’s talk when we’re calm.”', 'Yes. Taking a break isn’t giving up. It lets your brain calm down so you can solve it.'),
        no('Keep yelling louder so he listens', 'When we’re very angry, we can’t think clearly. Yelling louder makes it worse.'),
        no('Slam the door and never talk about it', 'A break is good, but come back and solve it later.'),
      ]),
      two('pm-two-left-out', { bg: 'lunch', chars: [['ava', 'happy'], ['priya', 'happy'], ['lila', 'lonely']] }, 'Lila’s friends at lunch keep talking about a show she hasn’t seen.',
        'Think of two ways Lila could handle this.', [
          'Ask a question: “What’s the show about?”',
          'Watch an episode so she can join in next time.',
          'Wait for a pause and bring up a new topic everyone can talk about.',
          'Tell a friend, “I feel left out when I don’t know the show.”',
        ]),
      choice('pm-size-react', { bg: 'classroom', chars: [['lila', 'frustrated', 'hips']], props: [['📝', 280, 210, 28]] }, 'Lila got a 7 out of 10 on a spelling quiz. She wanted 10.', 'Which reaction fits the SIZE of the problem?', [
        ok('“I’m disappointed. I’ll study those words more for next time.”', 'Yes. It’s a small-to-medium problem with a calm, useful reaction.'),
        no('Rip up the quiz and cry for an hour', 'That’s a big reaction to a medium-small problem.'),
        no('Decide she’s bad at everything', 'That’s a thinking trap. One quiz doesn’t define her.'),
      ]),
      choice('pm-help-ask', { bg: 'playground', chars: [['sam', 'happy', 'hold'], ['lila', 'frustrated']], props: [['⚽', 120, 175, 26]] }, 'Sam won’t give the ball back at recess. Lila asked nicely twice.', 'What’s a good next step?', [
        ok('Ask the recess teacher for help', 'Yes. She tried on her own. Now asking an adult is a smart choice.'),
        no('Tackle Sam to get it', 'Someone could get hurt, and Lila would get in trouble.'),
        no('Cry and go inside', 'It’s okay to feel upset, but getting help solves it.'),
      ]),
    ],
    hard: [
      two('ph-two-pizza', { bg: 'kitchen', chars: [['max', 'angry'], ['lila', 'frustrated'], ['dad', 'neutral']], props: [['🍕', 200, 225, 34]] }, 'There’s one slice of pizza left. Lila and Max both want it.',
        'Give two WIN-WIN solutions, where both kids get something.', [
          'Cut it in half.',
          'One person cuts, the other picks first.',
          'Max gets the pizza, and Lila gets the last cookie.',
          'Whoever didn’t get the last one last time gets it.',
        ], 'Win-win: both people get some of what they want.'),
      choice('ph-best-for-all', { bg: 'living', chars: [['lila', 'happy'], ['ava', 'neutral'], ['grace', 'neutral']] }, 'Lila wants to play a board game. Ava wants to go outside. Grace wants to make bracelets.', 'Which solution is best for EVERYONE?', [
        ok('Do each activity for a little while, or pick one that combines ideas', 'Yes. Everyone gets something they want. That’s a compromise.'),
        no('Lila decides because it’s her house', 'That works for Lila but not her friends. Guests might feel left out.'),
        no('Everyone does their own thing alone', 'That’s not playing together. They came to hang out.'),
      ]),
      two('ph-two-secret', { bg: 'hallway', chars: [['ava', 'hurt'], ['lila', 'guilty']] }, 'Lila accidentally told someone Ava’s secret, and now Ava is upset.',
        'What are two things Lila could do to repair the friendship?', [
          'Give a real apology: “I’m sorry I told your secret. That wasn’t okay.”',
          'Tell Ava she’ll keep secrets from now on, and actually do it.',
          'Give Ava some space if she needs it, then check in later.',
          'Write Ava a note saying sorry.',
        ], 'A real apology: say what you did, say sorry, and say how you’ll fix it or do better.'),
      choice('ph-apology', { bg: 'hallway', chars: [['ava', 'hurt'], ['lila', 'guilty']] }, 'Lila broke Ava’s headband by accident.', 'Which is a REAL apology?', [
        ok('“I’m sorry I broke your headband. I’ll ask my mom if I can buy you a new one.”', 'Yes: it names what happened, says sorry, and offers a fix.'),
        no('“Sorry, but it was cheap anyway.”', '“Sorry, but…” cancels the apology and adds an insult.'),
        no('“Sorry you’re upset.”', 'This doesn’t take responsibility for what happened.'),
      ]),
      two('ph-two-bully', { bg: 'hallway', chars: [['jake', 'happy', 'point'], ['mia', 'hurt'], ['lila', 'worried']], say: [[0, 'Nice glasses, four-eyes!']] }, 'Lila sees Jake teasing Mia about her glasses again. Mia looks upset.',
        'What are two safe ways Lila could help?', [
          'Tell a teacher what she saw.',
          'Walk over to Mia and say, “Come sit with us.”',
          'Say calmly to Jake, “That’s not cool. Stop.”',
          'Check on Mia afterward: “Are you okay? That wasn’t fair.”',
        ], 'Being an upstander: you don’t have to fight. Including the person or telling an adult counts.'),
      choice('ph-plan-b', { bg: 'playground', chars: [['lila', 'disappointed'], ['zoe', 'neutral']] }, 'Lila asked Zoe to take turns picking games. Zoe said no.', 'Plan A didn’t work. What’s a good Plan B?', [
        ok('Find someone else to play with today, and try again another day', 'Yes. Good problem solvers always have a Plan B.'),
        no('Give up on recess forever', 'One “no” doesn’t mean forever. Try another way.'),
        no('Tell everyone Zoe is mean', 'That would hurt Zoe and might make others upset with Lila.'),
      ]),
      two('ph-two-sleepover', { bg: 'bedroom', chars: [['lila', 'worried', 'hold'], ['ava', 'happy']], props: [['🛌', 200, 236, 28]] }, 'Lila is at a sleepover and feels homesick. She doesn’t want her friend to think she’s a baby.',
        'What are two ways Lila could handle this?', [
          'Tell her friend’s mom quietly that she’s feeling homesick.',
          'Do something calming, like reading or deep breaths.',
          'Call home to say goodnight, then try to stay.',
          'Tell her friend, “I miss home a little.” Friends often understand.',
        ]),
      choice('ph-consequence', { bg: 'kitchen', chars: [['mom', 'neutral'], ['lila', 'guilty']] }, 'Lila forgot to do her chores, and now she can’t go to the park. She thinks about lying and saying Max was supposed to do them.', 'What will probably happen if she lies?', [
        ok('Max gets upset, Mom may find out, and then Lila has TWO problems', 'Exactly. Lying usually makes the problem bigger.'),
        no('Everything will be fine forever', 'Lies are often found out, and someone else gets blamed.'),
        no('Mom will give her a prize', 'Lying doesn’t earn prizes. It usually adds consequences.'),
      ]),
      two('ph-two-group-decide', { bg: 'classroom', chars: [['grace', 'happy', 'point'], ['noor', 'frustrated'], ['lila', 'neutral']], props: [['📋', 200, 230, 26]] }, 'In a group project, Grace and Noor both want different topics and are getting frustrated.',
        'What are two fair ways the group could decide?', [
          'Vote, and everyone agrees to go with the result.',
          'Combine both ideas into one project.',
          'Make a list of pros and cons for each topic.',
          'Ask the teacher to help pick.',
          'Use one idea now and the other for the next project.',
        ]),
      choice('ph-both-feel', { bg: 'living', chars: [['max', 'happy'], ['lila', 'happy']], props: [['🎮', 200, 230, 28]] }, 'Lila and Max agreed: Max picks the first game, and Lila gets to play longer.', 'Why is this a good solution?', [
        ok('Both kids get something they want, so both feel okay', 'Yes. That’s a win-win compromise.'),
        no('Because Lila won', 'It’s not about winning. Both got something.'),
        no('Because Max gave up', 'Nobody gave up. They each gave a little.'),
      ]),
      choice('ph-unfair-rule', { bg: 'kitchen', chars: [['lila', 'frustrated'], ['dad', 'neutral']] }, 'Lila thinks it’s unfair that Ella gets a later bedtime.', 'What’s the best way to bring it up?', [
        ok('Calmly ask Dad later: “Can we talk about my bedtime? Here’s why I think…”', 'Yes. Calm timing and good reasons make people listen.'),
        no('Yell “It’s not fair!” every night', 'Yelling makes people less likely to listen.'),
        no('Stay up late secretly', 'Sneaking around usually makes problems bigger.'),
      ], 'Pick a calm time, give reasons, and listen to the answer.'),
    ],
  },
};
