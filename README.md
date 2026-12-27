# ⭐ Gold Star Groove

A homework tracker for elementary and middle schoolers. Kids add their assignments by subject, check them off for confetti and stars, time their homework, and spend stars on avatar outfits, backgrounds and real prizes their grown-ups set up.

Runs in any browser on phone, iPad or computer. Add it to the home screen to use it like an app.

## Features

- **Subjects:** each kid picks their school subjects; each one gets a color and an icon.
- **Today view:** shows what's late, due today, tomorrow, this week and later, color-coded by urgency.
- **Assignments:** each has a due date, a size (quick 5★ / medium 10★ / big 25★), notes, and optional steps for big projects.
- **Check-off celebrations:** confetti, sounds, a bouncing avatar and a stars breakdown.
- **Bonuses:** Early Bird (finished 2+ days early), All Done Today, and streak bonuses. Weekends never break a streak.
- **Parent approval:** stars wait until a grown-up approves them.
- **Timer:** start, pause and resume, plus an optional focus mode (20 min work → 5 min break). Every session is logged with start and stop times and can be edited.
- **Progress:** homework time per day (7/14/30 days), time by subject, a weekly recap, streaks, 14 badges, a homework log and star history.
- **Avatar studio:** a layered avatar with skin tone, eyes, brows, mouth, 15 hairstyles with 14 colors, tops, bottoms, shoes, hats, glasses, earrings, necklaces, bracelets, wings and capes, and 10 pets. Clothing colors can be changed.
- **Prize shop:** small treats and big save-up items, plus milestone items that unlock on their own (for example, the space suit after 50 assignments). Real-world prizes that parents create need parent approval. Kids can star an item as a "saving for" goal and see a progress bar on the Today screen.
- **Looks:** 14 backgrounds (some unlockable), uploading your own photo, accent colors and a sound toggle.
- **Family device:** each kid taps their avatar and enters a 4-digit PIN; Parent mode needs the parent's password. Kids can also get their own username login for their own device.

## One-time setup

### 1. Supabase (database + logins)

1. In your Supabase project, open **SQL Editor → New query**, paste the whole contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. Then do the same with [`supabase/v2.sql`](supabase/v2.sql) (Version 2: chores, second parent, photos, wish list, prize requests) then [`supabase/v3.sql`](supabase/v3.sql) (Version 3: two wallets, prize photos, math practice), then [`supabase/v4.sql`](supabase/v4.sql) (Version 4: Hebrew), then [`supabase/v5.sql`](supabase/v5.sql) (Version 5: timed chores, daily practice star limit), then [`supabase/v6.sql`](supabase/v6.sql) (Version 6: social skills), then [`supabase/v7.sql`](supabase/v7.sql) (Version 8: drawing), then [`supabase/v8.sql`](supabase/v8.sql) (Version 9: fairer quiz stars), then [`supabase/v9.sql`](supabase/v9.sql) (Version 10: Keywords). All are safe to run again later; v2–v9 only add or update things, so existing data is kept.
2. Open **Authentication → Sign In / Providers → Email** and turn **off** "Confirm email". Kid logins use a username, not a real email, so they can't be confirmed. Supabase's built-in email sender is also heavily rate-limited.
3. Optional: under **Authentication → URL Configuration**, set the Site URL to your live app address.

The app already contains the project URL and the public (publishable) key in `src/lib/supabase.ts`. Those are safe to be public. Your data is protected by the row-level security rules in the schema. **Never put the `service_role` / secret key in the app.**

### 2. Put it online (GitHub Pages, free)

1. In the GitHub repo go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Every push to `main` builds and publishes the site. The site is at `https://goldstargroove.jamesgames.online/` (`gsg.jamesgames.online` forwards there, from the `gsg` repository).
3. On iPhone or iPad, open it in Safari → Share → **Add to Home Screen**.

## Running it on a computer

```bash
npm install
npm run dev
```

## How it's built

- React + TypeScript + Vite, built as a web app that can be installed to the home screen
- Supabase: Postgres with row-level security, email/password auth and private storage for background photos
- Points, purchases and approvals run inside the database (`supabase/schema.sql`), so they can't be faked from the browser
- The avatar art is hand-built SVG in `src/avatar/Avatar.tsx`; the item list and prices are in `src/avatar/catalog.ts`

## Version 2

- **Chores** tab with daily, certain-days, weekly and one-time chores, streaks, and optional photo proof
- **Second parent**: Account → Invite another parent (code or email); every approval shows who did it
- **Approvals**: change the stars or add a note before approving; adjust stars on a task afterwards from the kid's History tab
- **Wish list** (up to 5) with progress bars; the top wish shows on the kid's home screen
- **Purchase history** for kids and parents, **activity feed** for parents
- **Prize ideas** from kids with a suggested price; **photos** of real prizes
- Twice as many avatar items, 29 backgrounds, and 184 emoji for subjects and chores

Rollback: the V1 code is commit `3f33a55`. Redeploying it works with the V2 database too.

## Version 3

- **Two wallets:** every task earns the same amount of ⭐ Stars (avatar items & backgrounds) and 💵 Prize Bucks (real prizes), so kids never have to choose. Parents can switch back to one shared wallet in Account → Wallets.
- **Prize photos:** up to 3 photos per prize, big swipeable cards in the shop, and photos can be added when accepting a kid's prize idea.
- **Metallic colors pack** (★75): gold, silver, bronze and rose gold for hair, clothes, shoes, hats and wings.
- **🧮 Practice tab:** math practice for the grade level a parent picks (Kids → Settings → Math practice level).
  - *5th grade honors* (Common Core grade 5–6 decimals): place value, powers of 10, rounding, comparing, add & subtract, multiply, divide, word problems.
  - *Kindergarten*: adding and take-away within 10 with picture counters, shapes (flat and solid), big number buttons and 🔊 read-aloud.
  - Each topic has a mini-lesson (the trick + worked examples revealed step by step) and quizzes with new numbers every time.
  - A miss gives a hint aimed at the likely mistake; a second miss gives step boxes to fill in; then the solution. A scratch pad is saved for parents to see.
  - Stars: 1 per right answer (first or second try) + 5 for passing (80%), up to 3 star quizzes per topic per day. Medals: 🥉 first pass +10, 🥈 three passes +15 (unlocks the Challenge quiz), 🥇 100% on a challenge +25. All need parent approval.
  - Parents can review every quiz question by question in Kids → Practice.
- **Progress** moved to a toggle on the Homework screen.

Rollback: the V2 code is commit `9e70f4a`. Redeploying it works with the V3 database too (it shows one balance).

## Version 4: Hebrew

- **Turn it on per kid:** Parent mode → Kids → (kid) → ⚙️ Settings → 🇮🇱 Hebrew. You can also hide the sound-it-out spelling (כֶּלֶב “KE-lev”).
- In the kid's **Practice** tab, a 🧮 Math | 🇮🇱 Hebrew switch appears when both are on.
- **8 categories, 138 words** (Modern Israeli Hebrew with nikud): colors, numbers, animals, home & things, food & drinks, body & clothes, family & greetings, and the aleph-bet.
- **👂 Hear & Learn** flashcards say each word first (2 ★ the first time a kid hears all the words in a level).
- **Quizzes (15 questions, pass = 12)**, Easy / Medium / Hard, open anytime:
  - Easy: a small set of words, 3 choices: hear a word → tap its picture, or see a picture → tap the word.
  - Medium: all the words, 4 choices, plus hear a word → tap the written word.
  - Hard: read the Hebrew (no sound, no English spelling) → tap the picture; aleph-bet: “which picture starts with this letter?”
  - A miss gives one more try (and repeats the word), then shows the answer. Only first-try answers count.
- **Stars:** first pass of a level = its medal only (🥉 Easy +10, 🥈 Medium +15, 🥇 Hard +25). After that, +10 per pass, up to 3 star quizzes per category per day. All need parent approval.
- **🎙️ Your voice:** Parent mode → Account → 🎙️ Hebrew voices. Record any word (up to 4 seconds); kids hear your recording instead of the device's Hebrew voice. Recordings are shared by the family.
- Parents can review every Hebrew quiz in Kids → 🧮 Practice.

Rollback: the V3 code is commit `5c64648`. Redeploying it works with the V4 database too (Hebrew just won't show).

## Version 5: timers, bigger scratch pad, 1st grade

- **Timed chores** — any chore can have a countdown (1–60 minutes). There's a one-tap **⏱️ 5-minute clean up** idea in the chore form. The kid taps ▶, a full-screen timer counts down (pause / keep going / stop), and the chore checks itself off at zero (or asks for the photo, if one is required). The timer keeps going if the app is closed and reopened.
- **Bigger scratch pad** — ⤢ Bigger fills the screen (the problem stays at the top); 🔽 Smaller shrinks it back. It also goes back to small on the next question.
- **1st grade math** — Adding to 20, Taking away to 20, Tens & ones, Compare numbers, Counting to 120, Telling time. Pick it in Parent mode → Kids → kid → ⚙️ Settings. Questions are read aloud, and answers are typed on a big keypad (with the scratch pad available).
- **Daily star limit per subject** — on top of 3 star quizzes per topic per day: each subject (math, Hebrew) pays full stars for the first 4 star quizzes of the day, half stars for the next 2, then no quiz stars until tomorrow. Medals always pay (once each). The Practice screen shows where the kid stands today.

Rollback: the V4 code is commit `cb7dcbb`. Redeploying it works with the V5 database too (timers are ignored; the star limit stays because it lives in the database).

## Version 6: social skills

A third Practice subject for social language, built for about a 5th grader. A parent turns it on per kid: Parent mode → Kids → kid → ⚙️ Settings → 🤝 Social skills.

- **8 units, in order:** Reading faces & bodies → Social detective (picture clues) → In her shoes (perspective taking, lots of siblings) → Problem solving (size of the problem, two ways to fix it) → Making friends (start with a compliment) → When friends say no → Talking & listening → Groups at school.
- **Drawn cartoon scenes**, mostly from a girl's point of view (Lila, 10, with her sisters Ella and Rosie and her brother Max).
- **Each unit** has a short lesson (strategy cards with a quick check) and Easy, Medium and Hard quizzes of 10 items. Easy is all pick-an-answer. Medium and Hard have 7 pick-an-answer plus 3 "type your own idea" items. After typing, she sees example answers and taps any that match hers.
- **Scoring:** only pick-an-answer items count, first try only, and 80% passes. A wrong pick explains why and gives a second try.
- **Stars** work like Hebrew: +2 per lesson; medals 🥉 +10 / 🥈 +15 / 🥇 +25, then +10 per pass; 3 star quizzes per unit per day; social has its own daily limit (4 full, then 2 half). Every star waits for parent approval.
- **Parents** can read everything she typed, word for word: Kids → kid → 🧮 Practice → tap a social quiz.

Rollback: the V5 code is commit `27830b3`. It works with the V6 database too (the social switch is simply ignored).

## Version 7: 10-question quizzes and parent preview

- **Every quiz now has at least 10 questions:** Kindergarten math went from 5 to 10, and Social skills from 8 to 10 (32 new picture stories). 1st grade and 5th grade honors were already 10, and Hebrew is 15.
- **👀 Preview practice** (Parent mode → Kids → Preview practice): try any Math level, Hebrew or Social skills lesson and quiz exactly as a kid sees it. It has a 🔑 answer peek, a Skip button, and the real results screen showing what a kid would earn. Everything stays in memory. Nothing is saved, no stars are given, and the server is never called.
- No database changes. Rollback: the V6 code is commit `2151ba9`.

## Version 10: Keywords

- **🔑 Keywords**, a new Practice subject for Hebrew vocabulary lists from school. Turn it on per kid: Parent mode → Kids → kid → ⚙️ Settings → 🔑 Keywords.
- Each word list is its own card with **📖 Study** (flashcards: tap to see the English, 🔊 to hear it) and **✏️ Quiz**.
- The quiz asks every word in the list once, in a new order, with 4 choices: see the Hebrew → pick the English, or see the English → pick the Hebrew. A miss gives one more try, then shows the answer. Only first-try answers count.
- **Stars:** every word right on the first try = **+5 ★, once a day** (across all Keywords lists). The kid can play as many times as she wants; later perfect quizzes that day are just for practice. Stars wait for parent approval, and each quiz shows its score in Approvals.
- Word lists live in `src/practice/keywords.ts`.
- Database: run [`supabase/v9.sql`](supabase/v9.sql) once. Rollback: the V9 code is commit `18d4a03` (it ignores the Keywords switch).

## Version 9: Fairer quiz stars, scores in approvals

- **One star table for every quiz.** Stars per right answer depend on how hard the material is, plus a small bonus for passing (80%). At least half right is needed to earn anything. Medals are unchanged (🥉 +10, 🥈 +15, 🥇 +25, once each).

  | Quiz | Per right answer | Pass bonus | Perfect 10-question quiz |
  |---|---|---|---|
  | Math, Kindergarten | ½ | +2 | 7 ★ |
  | Math, 1st grade | 0.6 | +2 | 8 ★ |
  | Math, 5th grade honors | ¾ | +2 | 10 ★ |
  | Hebrew Easy / Medium / Hard | ¼ / 0.3 / 0.4 | +1 | 4 ★ (Easy, 10 words) · 6 ★ (Medium, 15) · 7 ★ (Hard, 15) |
  | Social Easy / Medium / Hard (7 pick questions) | 0.4 / 0.45 / 0.6 | +1 | 4 / 4 / 5 ★ |

  Half-star time (after 4 quizzes a day in a subject) halves these. The numbers live in `quiz_star_value` / `quiz_pass_bonus` in `supabase/v8.sql` (and `starValue100` / `passBonus` in `src/practice/levels.ts` for preview mode).
- **One approval line per quiz**, with the score in it, e.g. “Practice: Adding to 10 (9/10 · passed)”.
- **Score badge in Approvals.** Each quiz shows its score (green when passed). Tap it to see every question, what your child answered, and the right answer.
- **Full-screen quizzes on phones.** While a quiz, lesson or drawing is open, the bottom tab bar is hidden so it can never cover an answer (and can't be tapped by accident). The ✕ / back buttons leave as before. The 0–10 number buttons now fit in two rows, keypads are tighter on short screens, each new question starts at the top, and the Next button scrolls into view after an answer. Checked on iPhone SE, 12 mini, 15 Pro Max (Safari and home-screen app), Galaxy S24 and a narrow 320px Android.

## Version 8: Drawing, and Hebrew without repeats

- **Hebrew:** a quiz never asks the same word twice. Easy = 10 different words, Medium and Hard = up to 15. Added 4 colors and 4 numbers so every level has enough words.
- **🎨 Drawing** (turn it on per kid: Parent mode → Kids → kid → ⚙️ Settings → 🎨 Drawing): 21 step-by-step lessons. Easy (ages 5+): sun, cat, fish, house, flower, snowman, ladybug. Medium (7+): puppy, butterfly, owl, rocket, turtle, cupcake, bunny. Hard (9+): a face with real proportions, a 3D gift box, horse, unicorn, sitting cat, girl standing, castle.
  - Each step shows dotted guide lines to **trace**, or a small example to **copy** (Hard starts in copy mode). The kid must draw something before the next step. After the last step she colors it in with a paint bucket and crayons.
  - Tools: crayon, paint bucket, eraser, 3 sizes, 14 colors, undo, clear. Works with a finger, a stylus or a mouse.
  - **Free draw** and a **gallery** of everything she's drawn.
  - **Stars:** first finish of a lesson wins its medal (🥉 +10, 🥈 +15, 🥇 +25); drawing it again +5 (3 a day per lesson; drawing has its own daily limit like other subjects). Free drawings get no stars. Parents see each drawing next to its stars in Approvals, and all of them in the kid's 🧮 Practice tab.
  - Drawings are saved as strokes (no image files), so they take little space.
- Rollback: the V7 code is commit `b92ca1e` (it ignores the drawing switch).

