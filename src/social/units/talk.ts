import { choice, no, ok, open, type Unit } from '../types';

export const TALK: Unit = {
  id: 'soc-talk', step: 7, name: 'Talking & listening', emoji: '💬', blurb: 'Answering, asking back, tone, and hidden rules',
  learn: [
    { level: 'easy', title: 'Whole-body listening', lines: ['Eyes: look toward the person.', 'Body: face them, stay calm.', 'Mouth: quiet while they talk.', 'Brain: think about what they’re saying.'],
      scene: { bg: 'classroom', chars: [['noor', 'happy', 'point'], ['lila', 'happy']] },
      check: { q: 'Which shows Lila is listening?', options: [ok('Looking at Noor and nodding', 'Yes! Eyes and nods show you’re listening.'), no('Looking at her phone', 'Phones say “I’m not really listening.”'), no('Talking over her', 'Wait for your turn to talk.')] } },
    { level: 'easy', title: 'Answer when someone talks to you', lines: ['When someone says something to you, answer, even if it’s short.', '“Cool!” “Really?” “Me too!” or a nod all count.', 'No answer can feel like “I don’t care” to the other person.'],
      scene: { bg: 'bus', chars: [['priya', 'happy', 'point'], ['lila', 'happy']], say: [[0, 'I got a new puppy!'], [1, 'No way! What’s its name?']] } },
    { level: 'medium', title: 'Ask a follow-up question', lines: ['A follow-up question asks MORE about what they just said.', 'They say: “I went camping.” You ask: “Where did you go?” or “Did you see any animals?”', 'Changing the subject to yourself right away can make people feel unheard.'],
      scene: { bg: 'lunch', chars: [['ava', 'happy'], ['lila', 'happy']], say: [[0, 'I went camping!'], [1, 'Fun! Did you make s’mores?']] } },
    { level: 'medium', title: 'Tone of voice', lines: ['HOW you say something matters as much as WHAT you say.', '“Fine.” (happy) vs. “FINE.” (angry) mean very different things.', 'Match your tone to your message: friendly words → friendly voice.'],
      scene: { bg: 'kitchen', chars: [['lila', 'annoyed', 'crossed'], ['mom', 'confused']], say: [[0, 'FINE.']] } },
    { level: 'hard', title: 'Hidden rules & figures of speech', lines: ['Hidden rules are things people expect but don’t say, like not talking about parties in front of people who weren’t invited.', 'Figures of speech don’t mean exactly what they say: “It’s raining cats and dogs” = it’s raining a lot.', 'If you’re not sure what someone means, it’s okay to ask!'],
      scene: { bg: 'classroom', chars: [['teacher', 'happy'], ['lila', 'confused']], say: [[0, 'Let’s break the ice!']] } },
  ],
  items: {
    easy: [
      choice('te-listen', { bg: 'classroom', chars: [['noor', 'happy', 'point'], ['lila', 'neutral']] }, 'Noor is telling Lila about her weekend.', 'Which shows good listening?', [
        ok('Looking at Noor, nodding, and saying “Cool!”', 'Yes: eyes, body and a small response.'),
        no('Drawing in her notebook without looking up', 'Noor might think Lila isn’t interested.'),
        no('Interrupting to talk about her own weekend', 'Wait until Noor finishes, then share.'),
      ]),
      choice('te-respond', { bg: 'bus', chars: [['priya', 'happy', 'point'], ['lila', 'neutral']], say: [[0, 'I got a new puppy!']] }, undefined, 'What’s a good response?', [
        ok('“No way! What kind of puppy?”', 'Yes: excited and curious.'),
        no('Say nothing', 'Priya might feel ignored.'),
        no('“I don’t like dogs.”', 'That might hurt her feelings. You can still be happy for her.'),
      ]),
      choice('te-no-response-feel', { bg: 'lunch', chars: [['mia', 'hurt'], ['lila', 'neutral', 'hold']], props: [['📚', 330, 175, 22]], say: [[0, 'I like your book!']] }, 'Mia says to Lila, “I like your book!” Lila keeps reading and doesn’t answer.', 'How might Mia feel?', [
        ok('Ignored and a bit embarrassed', 'Yes. She was being friendly and got nothing back.'),
        no('Proud', 'Being ignored doesn’t feel proud.'),
        no('Excited', 'Getting no answer isn’t exciting.'),
      ], 'Even “Thanks!” makes a big difference.'),
      choice('te-thanks', { bg: 'hallway', chars: [['grace', 'happy', 'point'], ['lila', 'happy']], say: [[0, 'Cool shoes!']] }, 'Grace compliments Lila’s shoes.', 'What’s the best response?', [
        ok('“Thanks!” with a smile', 'Yes! Simple and friendly.'),
        no('Walk away without saying anything', 'Grace might feel ignored.'),
        no('“I know.”', 'That can sound a little stuck-up. “Thanks!” is warmer.'),
      ]),
      choice('te-turns', { bg: 'lunch', chars: [['ava', 'happy', 'point'], ['lila', 'excited']] }, 'Ava is in the middle of a story. Lila has something exciting to share.', 'What should Lila do?', [
        ok('Wait until Ava finishes, then share', 'Yes. Taking turns in conversation is respectful.'),
        no('Interrupt right away', 'Interrupting can make Ava feel her story doesn’t matter.'),
        no('Talk louder than Ava', 'That’s interrupting too.'),
      ]),
      choice('te-volume', { bg: 'library', chars: [['lila', 'excited', 'cheer'], ['noor', 'worried']], props: [['🤫', 340, 60, 30]] }, 'Lila is so excited to tell Noor something that she’s talking loudly in the library.', 'What should Lila change?', [
        ok('Use a quiet whisper voice in the library', 'Yes. Different places need different voice volumes.'),
        no('Talk even louder so Noor hears', 'The library needs a quiet voice.'),
        no('Nothing. Excited means loud', 'Excited is okay, but the place matters.'),
      ], 'Voice volume: library = whisper, classroom = talking voice, playground = outside voice.'),
      choice('te-question-back', { bg: 'bus', chars: [['zoe', 'happy'], ['lila', 'happy']], say: [[0, 'Hi Lila, how are you?']] }, undefined, 'What’s the most friendly answer?', [
        ok('“Good! How are you?”', 'Yes. Answer, then ask back.'),
        no('“Good.” and look away', 'That’s an answer, but asking back keeps it friendly.'),
        no('Ignore her', 'Zoe would feel ignored.'),
      ], 'When someone asks how you are, ask them back!'),
      choice('te-eye-contact', { bg: 'classroom', chars: [['teacher', 'happy', 'point'], ['lila', 'neutral', 'chin']] }, 'Ms. Kim is giving directions.', 'Which shows Ms. Kim that Lila is listening?', [
        ok('Looking toward Ms. Kim with her body facing forward', 'Yes. That shows Lila is paying attention.'),
        no('Looking out the window', 'That makes it look like she’s not listening.'),
        no('Whispering to a friend', 'That might distract others and miss the directions.'),
      ]),
      choice('te-goodbye', { bg: 'hallway', chars: [['lila', 'happy', 'wave'], ['ava', 'happy']] }, 'Lila needs to go to class while talking with Ava.', 'How can she end the conversation politely?', [
        ok('“I have to go to class. See you at lunch!”', 'Yes. A polite goodbye tells the other person why you’re leaving.'),
        no('Just walk away mid-sentence', 'Ava might feel confused or hurt.'),
        no('Keep talking and be late', 'It’s okay to end conversations politely.'),
      ]),
    ],
    medium: [
      open('tm-follow-camping', { bg: 'lunch', chars: [['ava', 'happy', 'point'], ['lila', 'happy']], say: [[0, 'I went camping this weekend!']] }, undefined,
        'Write a follow-up question Lila could ask.', [
          '“Where did you go?”',
          '“Did you sleep in a tent?”',
          '“Did you see any animals?”',
          '“What was the best part?”',
        ], 'Follow-up questions show you were listening.'),
      choice('tm-topic-switch', { bg: 'lunch', chars: [['grace', 'happy', 'point'], ['lila', 'excited']], say: [[0, 'I just finished a really good book!']] }, 'Grace says, “I just finished a really good book!”', 'Which response stays on Grace’s topic?', [
        ok('“What was it about?”', 'Yes. It keeps the topic on Grace’s book.'),
        no('“I went to the zoo yesterday!”', 'That switches the topic to Lila too fast.'),
        no('“I don’t like reading.”', 'That shuts down her topic.'),
      ], 'Stay on their topic for a few turns before bringing up your own.'),
      choice('tm-tone-fine', { bg: 'kitchen', chars: [['mom', 'confused'], ['lila', 'annoyed', 'crossed']], say: [[1, 'FINE.']] }, 'Mom asks Lila to set the table. Lila says “FINE” loudly with crossed arms.', 'What message does Lila’s tone send?', [
        ok('“I’m annoyed and don’t want to.”', 'Right. Her words say okay, but her tone says annoyed.'),
        no('“I’d love to help!”', 'Her tone and arms say the opposite.'),
        no('“I’m tired.”', 'Tired sounds slow and quiet. This sounds annoyed.'),
      ]),
      open('tm-comment', { bg: 'classroom', chars: [['noor', 'proud', 'hold'], ['lila', 'happy']], props: [['🏆', 140, 175, 28]], say: [[0, 'I won the science fair!']] }, undefined,
        'Write a comment AND a question Lila could say back.', [
          '“That’s amazing! What was your project?”',
          '“Congrats! How did you think of your idea?”',
          '“Wow, you must be so proud! What did you win?”',
        ], 'Comment (how you feel about it) + question (to learn more) = a great response.'),
      choice('tm-hog', { bg: 'lunch', chars: [['lila', 'excited', 'point'], ['ava', 'bored', 'chin'], ['grace', 'bored']] }, 'Lila has been talking about her new game for 10 minutes. Ava and Grace look bored.', 'What should Lila do?', [
        ok('Notice their faces and ask, “What games do you guys like?”', 'Yes. Reading faces and giving others a turn keeps conversations fun.'),
        no('Keep going, because it’s a great game', 'Their faces say they need a turn.'),
        no('Get mad that they’re bored', 'They’re not being mean. Everyone needs a turn to talk.'),
      ]),
      open('tm-ignored-other', { bg: 'hallway', chars: [['mia', 'hurt'], ['lila', 'neutral', 'hold']], props: [['📱', 330, 175, 22]], say: [[0, 'Hey, want to walk together?']] }, 'Mia asks Lila, “Want to walk together?” Lila is looking at her phone and doesn’t answer.',
        'How does Mia feel? What does Mia probably think?', [
          'Mia feels ignored and might think, “She doesn’t want to be my friend.”',
          'She feels embarrassed and hurt. She might not ask again.',
          'Mia might think Lila is being rude, even if Lila just didn’t hear.',
        ], 'Not answering sends a message, even if you didn’t mean it.'),
      choice('tm-nonliteral', { bg: 'classroom', chars: [['teacher', 'happy', 'point'], ['lila', 'confused']], say: [[0, 'Let’s get the ball rolling!']] }, 'Ms. Kim says, “Let’s get the ball rolling!” but there’s no ball.', 'What does she mean?', [
        ok('Let’s get started', 'Yes! It’s a figure of speech.'),
        no('Someone should roll a ball', 'There’s no ball. It’s an expression.'),
        no('It’s time for gym', 'She means start the work.'),
      ], 'If an expression doesn’t make sense, it might be a figure of speech. Ask if you’re not sure!'),
      choice('tm-interrupt-polite', { bg: 'classroom', chars: [['teacher', 'happy', 'point'], ['grace', 'happy'], ['lila', 'worried']] }, 'Ms. Kim is talking with Grace. Lila needs to ask Ms. Kim something important.', 'What’s the polite way?', [
        ok('Wait for a pause, then say, “Excuse me, Ms. Kim?”', 'Yes. Waiting and saying “excuse me” is polite.'),
        no('Tap her arm over and over', 'That can feel rude. Wait for a pause.'),
        no('Just start talking over Grace', 'That’s interrupting.'),
      ]),
      choice('tm-shared-feelings', { bg: 'bus', chars: [['ava', 'sad'], ['lila', 'calm']], say: [[0, 'I didn’t make the team…']] }, undefined, 'What is an empathetic response?', [
        ok('“Oh no, that’s really disappointing. I’m sorry.”', 'Yes. Naming the feeling shows you understand.'),
        no('“Oh well, I made my team!”', 'That turns it into bragging.'),
        no('“That’s not a big deal.”', 'To Ava it is a big deal. Show you care.'),
      ]),
    ],
    hard: [
      choice('th-hidden-party', { bg: 'lunch', chars: [['lila', 'excited', 'point'], ['ava', 'happy'], ['noor', 'lonely']], props: [['💌', 200, 205, 26]] }, 'Lila wants to hand out party invitations at lunch, but she isn’t inviting everyone at the table.', 'What is the hidden rule?', [
        ok('Give invitations privately so no one feels left out', 'Yes. That’s a hidden rule: people expect it, but nobody says it out loud.'),
        no('Give them out in front of everyone', 'Kids who aren’t invited might feel hurt.'),
        no('Never have parties', 'Parties are fine. Just be private about invitations.'),
      ]),
      open('th-sarcasm', { bg: 'kitchen', chars: [['ella', 'annoyed'], ['lila', 'confused']], props: [['🌧️', 320, 60, 30]], say: [[0, 'Oh wonderful, more rain.']] }, 'Ella looks out the window and says, “Oh wonderful, more rain,” in a flat voice.',
        'What does Ella really mean? How can you tell?', [
          'She means she doesn’t like the rain. Her voice is flat and her face is annoyed.',
          'She’s being sarcastic. “Wonderful” said that way means the opposite.',
          'She’s unhappy about the rain. The tone doesn’t match the word “wonderful.”',
        ], 'Sarcasm: the words are positive, but the tone and face are negative.'),
      choice('th-joke-not', { bg: 'lunch', chars: [['jake', 'happy', 'point'], ['grace', 'hurt'], ['lila', 'worried']], say: [[0, 'Grace eats like a pig! Haha!']] }, 'Jake makes a “joke” about Grace. Grace looks hurt.', 'What should Lila do?', [
        ok('Not laugh, and say something like “Not cool, Jake”', 'Yes. Not laughing shows you don’t think teasing is funny.'),
        no('Laugh along so Jake likes her', 'That would hurt Grace more.'),
        no('Tell Grace to stop being sensitive', 'Grace’s feelings are real. The joke was hurtful.'),
      ], 'If someone is hurt, it’s not a joke.'),
      open('th-break-ice', { bg: 'classroom', chars: [['teacher', 'happy'], ['lila', 'confused']], say: [[0, 'Let’s break the ice!']] }, 'On the first day of a club, the teacher says, “Let’s break the ice!”',
        'What do you think she means? What might happen next?', [
          'It means doing something to help people feel comfortable getting to know each other. Maybe a name game.',
          'She means help everyone stop feeling awkward. Next they might play a game or share fun facts.',
          'It means start talking to people you don’t know.',
        ]),
      choice('th-too-personal', { bg: 'lunch', chars: [['mia', 'nervous'], ['lila', 'happy', 'point']], say: [[1, 'How much does your house cost?']] }, 'Lila asks Mia, whom she just met, “How much did your house cost?”', 'Why might this be an unexpected question?', [
        ok('Money questions are usually too personal for someone you just met', 'Yes. Some topics (money, weight, family problems) are private, especially with new people.'),
        no('It’s a perfect getting-to-know-you question', 'Mia looks uncomfortable. Try “What do you like to do for fun?” instead.'),
        no('Houses are boring', 'It’s not boring. It’s too personal.'),
      ], 'Getting-to-know-you topics: hobbies, pets, favorite shows, weekend plans.'),
      open('th-join-convo', { bg: 'lunch', chars: [['ava', 'happy', 'point'], ['priya', 'happy'], ['lila', 'nervous']], say: [[0, '…and the dragon in the movie was SO cool!']] }, 'Ava and Priya are talking about a movie Lila has seen. Lila wants to join.',
        'What could Lila say to join the conversation naturally?', [
          '“Wait, are you talking about Dragon Quest? I saw it too! The ending was amazing!”',
          '“I loved that movie! Which part was your favorite?”',
          'Wait for a pause, then say, “I saw that too! The dragon was my favorite part.”',
        ], 'To join: listen, wait for a pause, then connect to THEIR topic.'),
      choice('th-tone-text', { bg: 'bedroom', chars: [['lila', 'confused', 'hold']], props: [['📱', 250, 175, 26]], say: [[0, 'She just wrote “ok.” Is she mad?', 'think']] }, 'Lila texts Ava a long message. Ava replies just “ok.”', 'What’s the best way to think about it?', [
        ok('“Texts don’t show tone. She might just be busy. I can ask if I’m worried.”', 'Yes. Texts are missing voice and face clues, so it’s easy to misread them.'),
        no('“She’s definitely mad at me.”', 'There’s no tone in a text. Don’t jump to conclusions.'),
        no('“I’ll send 20 more messages until she answers properly.”', 'That might overwhelm her. Give her time.'),
      ]),
      open('th-repair', { bg: 'hallway', chars: [['priya', 'hurt'], ['lila', 'guilty']] }, 'Yesterday Lila was distracted and didn’t answer when Priya told her she was nervous about a test. Today Priya seems upset.',
        'What could Lila say to repair it?', [
          '“Hey, I’m sorry I didn’t answer yesterday. I was distracted. How did your test go?”',
          '“I realized I didn’t listen when you told me about your test. I’m sorry. Are you okay?”',
          '“Sorry I ignored you yesterday. That wasn’t nice. I want to hear about it.”',
        ], 'It’s never too late to say: “I’m sorry I didn’t listen. I’m listening now.”'),
      choice('th-literal', { bg: 'living', chars: [['dad', 'happy', 'point'], ['lila', 'confused']], say: [[0, 'Hold your horses!']] }, 'Lila is rushing out the door, and Dad says, “Hold your horses!”', 'What does Dad mean?', [
        ok('Slow down and wait', 'Yes! It’s an expression that means wait or be patient.'),
        no('Go get the horses', 'There are no horses. It’s a figure of speech.'),
        no('Hurry up', 'It means the opposite: slow down.'),
      ]),
    ],
  },
};
