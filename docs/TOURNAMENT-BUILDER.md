# Tournament Builder: design and build plan

Branch: `tournament-builder` · Written 17 Dec 2026 · Status: **design, nothing built yet**

## The problem

Each tournament today gets a hand-written web page (`gkr-autumn-2026.html`, `league2`–`league4`,
`league-admin2`–`league-admin4`, the `bpc_tourney_*` tables). Every event costs Jack coding time,
each page has its own colours and data, and club managers can't run anything themselves.

## The goal

A **Tournament Builder** section in the Admin console where a club manager, with no code:

1. creates an Americano, Mexicano, Mixicano ("mix-in") or custom tournament for their club;
2. brands it with a tournament logo, the club's default logo and sponsor logos;
3. lays out its public page by dragging widgets around;
4. adds players by typing them, pasting or uploading a list, or from people who joined in the Padeja Feed app;
5. runs it on the day: pairings (automatic, random or manual), edits, scores and live changes.

## What already exists (we build on it, we don't start again)

| Need | Already there |
|---|---|
| Tournaments | `tournaments` table, with `format` (`americano`, `mexicano`, `league`, …), `organiser_club_id`, `host_logo_url`, `display_logo_url`, `sponsor_logos`, `courts`, `points_target`, `total_rounds` |
| Players, rounds, matches | `tournament_players` (has `profile_id` for app users), `tournament_rounds`, `tournament_matches` (court, scores, status) |
| Mexicano engine | `org_mexicano_set_players`, `org_mexicano_insert_round`, `org_mexicano_set_result` (used by `clubconsole.html`) |
| Sponsors | `comp_sponsors` (per tournament, ordered) |
| Who manages which club | `club_organisers` (club ↔ user), returned to pages as `organiser_clubs` by `console_my_access()` |
| Super-admins | `is_super_admin` in `console_my_access()`; they open everything |
| App sign-ups | The Feed app joins tournaments by `invite_code`/`share_code` into `tournament_players` |
| Live score entry | `scorer.html`, court tablets |

What's missing: **a club subscription flag, a page layout, a club logo, bulk entry, guest
players (no app account), and a page builder plus one public page to show it.**

## Who can open it

New console app `tournament-builder` (added to `APPS` in `padeja-console.js`, with the `?v=` bump on every admin page).

| Person | Sees | Club picker |
|---|---|---|
| Super-admin (Jon) | Every club | Drop-down of all clubs |
| Club manager **with** an active Tournament Builder subscription | Only their clubs (e.g. Brentwood) | Fixed to their club; a drop-down only if they manage more than one paid club |
| Club manager **without** a subscription | A locked tile: "Tournament Builder is part of Padeja Club Pro. Ask us to switch it on." | none |
| Anyone else | Nothing | none |

The database enforces this, not the menu. New table:

```
club_features (club_id uuid, feature text, active_from date, active_until date,
               source text  -- 'manual' | 'stripe' | 'trial'
               stripe_subscription_id text, updated_by uuid)
```

`club_id` is the club **account** in `profiles` (`account_type = 'club'`), the same id that
`club_organisers` and `tournaments.organiser_club_id` use, not `public.clubs`.

`console_my_access()` gains `tournament_builder_clubs` = clubs where the person is in
`club_organisers` **and** `club_features` has an active `tournament_builder` row (super-admins
get all). Every builder function checks `can_build_for(club_id)` first.

**Phase 1 billing is a manual switch** a super-admin flips in the console. Stripe recurring
billing comes later (phase 5) and writes to the same table, so nothing else changes.

## Tournament formats

All formats share one setup form (name, club, date and time, courts, number of rounds or time
limit, points per match, max players, entry fee). The format sets the pairing rule:

| Format | Pairing rule each round | Notes |
|---|---|---|
| **Americano** | Fixed rotation: everyone partners everyone once where numbers allow | Schedule can be made up front |
| **Mexicano** | By standings: 1+4 v 2+3 on court 1, 5+8 v 6+7 on court 2, … | Round 1 random or by level; uses the existing Mexicano engine |
| **Mixicano** (mix-in) | Mexicano, but every pair is one man and one woman | Needs gender on each player; men and women ranked separately |
| **Custom** | The organiser picks: pairing (rotation / by standings / random / manual), partners fixed or changing, scoring (points or games, target, time), how to rank | Saved as a rules JSON so new formats don't need code |

For every format, each round can be:

- **Auto**: the format's rule;
- **Random**: shuffle;
- **Manual**: drag players between courts and pairs.

A generated round stays a **draft** until the organiser presses *Start round*; until then it can
be reshuffled or edited. After it starts, swaps are still allowed (late arrival, injury) and are logged.
Players can be added, withdrawn or swapped mid-event; withdrawn players keep their points.

## Players

Three ways in, all landing in `tournament_players`:

1. **Type** names one at a time (with gender/level for Mixicano/seeding).
2. **Bulk**: paste a list or upload CSV/Excel (`name, gender, level, email`), with a preview showing duplicates before saving.
3. **From the app**: people who join in the Padeja Feed app (existing invite/share code) appear automatically, marked *App*.

Typed players are **guests** (`profile_id` empty). The organiser can link a guest to an app
account later so their results go to their Padeja profile. Needs a `gender`, `level` and `source`
column on `tournament_players`.

## Branding and logos

- **Tournament logo**: uploaded per tournament (`display_logo_url`).
- **Club default logo**: uploaded once per club (new `clubs.logo_url`), used when there's no tournament logo.
- **Sponsor logos**: many per tournament, ordered, optional link (`comp_sponsors`, add `link_url` and `tier`).
- **Accent colour**: one per tournament, chosen from the palette in `DESIGN.md` (club pages may only change the accent).

Files go to a Supabase Storage bucket `tournament-media`, path `<club_id>/<tournament_id>/…`,
upload allowed only for that club's builders. Images are resized in the browser before upload.

## Page builder

The organiser builds the public page on a **12-column grid** by dragging and resizing widgets.
Two layouts per tournament: **Phone/web** and **TV (16:9)** for the clubhouse kiosk and `bpc-*` screens.
Start from a template (Classic, TV wall, Sponsor-heavy) rather than a blank page.

| Widget | Shows |
|---|---|
| Header | Tournament logo, name, club logo, date |
| Live leaderboard | Standings, updating live |
| Courts now | Current round: who's on which court, live scores |
| Next round | Upcoming pairings |
| Results | Finished matches by round |
| Players | Entry list (with *Join in the app* button) |
| Sponsors | Logo strip or grid, rotating on TV |
| Join QR | QR code to the app join link |
| Countdown / clock | Time to start or round time left |
| Text | Notices, rules, prize info |
| Live stream | Court YouTube stream embed |

Saved as `tournaments.page_layout jsonb`:

```json
{ "web": [ { "w": "leaderboard", "x": 0, "y": 2, "cols": 8, "rows": 6, "opts": { "top": 10 } } ],
  "tv":  [ ... ], "accent": "#F09537", "template": "classic" }
```

**One public page renders every tournament**: `t.html?c=<share_code>` (and `&view=tv`). It
reads the layout and data, and updates live with Supabase Realtime (polling fallback). This
replaces the hand-coded pages: no more new HTML files per event.

Drag-and-drop: written in-house with pointer events (works on iPad too), no build step, matching
how the rest of the site works. If it gets heavy we can use `gridstack.js`, which is small and needs no build.

## Running it on the day (no code)

The builder's **Run** tab:

- the round's courts as cards: drag to swap, tap to enter a score;
- buttons: *Generate next round* (Auto/Random/Manual), *Start round*, *Undo last change*;
- score entry also works from `scorer.html` and court tablets, all writing to `tournament_matches`;
- every change shows on the public page within a couple of seconds;
- an audit log (`tournament_changes`) of who changed what, so mistakes can be traced and undone.

## Courts, match clock and ready-made styles (added 21 Dec 2026)

- **Courts for all-play-all groups.** Each group uses the tournament's courts unless the group sets its own. With fewer courts than matches in a round, the draw plays one match per court and the rest of the pairs rest; every pair still meets every other pair once, and the pairs with the most matches left (then those who have waited longest) go on first. 9 pairs on 3 courts = 12 rounds of 3. Groups up to 18 pairs always get the fewest possible rounds; very large groups can need one extra. Every match shows its court.
- **Live page for groups:** the round being played now, court by court, who is resting, the next round, then the table. Phones can also open every round.
- **Match clock:** on Run the day. Set the minutes, then Start, Pause, Carry on and Reset. The server keeps the time and every screen counts down from it, checking every 3 seconds. It shows in the page header and in its own Match clock box.
- **Ready-made styles:** Padeja, Championship, Fresh, Club teal, and seasonal Festive, Spring, Summer, Autumn and Halloween, plus Season of the year, which changes by date. One tap on Page and logos; "Use this style for new tournaments at this club" makes it the club's default. Colours are in DESIGN.md section 3.5.

## Build phases

| Phase | Delivers | Database change |
|---|---|---|
| 1. Access | `club_features`, `can_build_for()`, `tournament_builder_clubs` in `console_my_access()`, console tile (locked/unlocked), super-admin switch | Yes |
| 2. Create and players | Setup form for the 4 formats, club picker, players by type/bulk/app, guest players | Yes (columns on `tournament_players`) |
| 3. Run | Pairing (auto/random/manual), draft rounds, scores, swaps, audit log; Americano and Mixicano added beside the Mexicano engine | Yes (functions) |
| 4. Branding and page builder | Logo uploads, sponsor manager, grid editor, templates, `t.html` public renderer, TV view | Yes (`page_layout`, `clubs.logo_url`, bucket) |
| 5. Subscription billing | Stripe recurring plan feeding `club_features`; renewal and lapse handling | Yes |
| 6. Apps | Feed app shows builder tournaments with branding; kiosk tile for `t.html?view=tv` | iOS **and** Android together |

Phases 1–4 are the usable product; a club can be switched on by hand before billing exists.
Each database change goes in `padeja-admin-backend` as a migration and needs Jon's OK before it runs.

## Decisions needed

1. **Price and billing**: what does the subscription cost, and is a manual switch fine to start?
2. **"Mix in"**: is that Mixicano (one man + one woman per pair), or something else?
3. **Repo**: a branch in this website repo (done: `tournament-builder`), or its own repo in PADEJA?
4. **Old pages**: once `t.html` works, retire `gkr-autumn-2026`, `league2`–`4` and `league-admin2`–`4`?
5. **Jack**: does he build phase 6 (Feed app) and test the builder with a real event?
