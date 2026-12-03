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

1. In your Supabase project, open **SQL Editor → New query**, paste the whole contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. Then do the same with [`supabase/v2.sql`](supabase/v2.sql) (Version 2: chores, second parent, photos, wish list, prize requests). Both are safe to run again later, and v2.sql only adds things, so existing data is kept.
2. Open **Authentication → Sign In / Providers → Email** and turn **off** "Confirm email". Kid logins use a username, not a real email, so they can't be confirmed. Supabase's built-in email sender is also heavily rate-limited.
3. Optional: under **Authentication → URL Configuration**, set the Site URL to your live app address.

The app already contains the project URL and the public (publishable) key in `src/lib/supabase.ts`. Those are safe to be public. Your data is protected by the row-level security rules in the schema. **Never put the `service_role` / secret key in the app.**

### 2. Put it online (GitHub Pages, free)

1. In the GitHub repo go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Every push to `main` builds and publishes the site. The address will be `https://<your-username>.github.io/Gold-Star-Grove/`.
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

Rollback: the V1 code is the commit tagged `v1`. Redeploying it works with the V2 database too.
