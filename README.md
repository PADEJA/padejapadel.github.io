# Padeja Web (padejapadel.github.io)

The Padeja website and web apps — public pages, scoring/live pages, club consoles and the
TV/clubhouse displays — as plain static HTML served by **GitHub Pages** at
**https://app.padeja.com** (`CNAME`). Use that address only: the old `padejapadel.github.io` address returns 404 (the repo now lives under the `PADEJA` organisation).

| | |
|---|---|
| Stack | Static HTML/CSS/JS, no build step |
| Hosting | GitHub Pages from `main` (push = deploy) |
| Backend | Supabase project `odrckirnjavfptlfygbo`, called straight from the browser with the public anon key |
| Sibling apps | iOS/Android Feed and Score apps, the Court Tablet, and the Clubhouse kiosk launcher all use the same backend |

## Pages (by filename)

| Group | Pages |
|---|---|
| Public / legal | `index`, `get`, `privacy-policy`, `child-safety-standards`, `delete-account`, `reset-password` |
| Live scoring | `live-scores`, `scorer`, `match`, `broadcast`, `court`, `display`, `tablet` (court tablet QR code), `claim` (save a Just Play match from a court tablet) |
| Competitions | `competition`, `tournament`, `join-league`, `entry-paid`, `gkr-autumn-2026`, `league` and `league-admin` (live league and score entry; `league2`–`league4` and `league-admin2`–`league-admin4` are numbered copies uploaded on 3–4 Dec 2026) |
| Admin console | `padeja-admin` is the front door (Home, Users, Devices). `club-ads` (Tablet screens) and `kiosk-adverts` (Kiosk offers) open under Devices for super-admins. `swift-court` (court video connectors) is under Devices only for accounts listed in the `court_video_admins` table. Plain-English guide: [`ADMIN-CONSOLE.md`](ADMIN-CONSOLE.md). Any change to `padeja-console.js` must bump `padeja-console.js?v=<date>` in every admin page |
| Tournaments | `tournament-builder` (Admin console: build, brand and run Americano, Mexicano, Mixicano, knockout and custom tournaments, for clubs with the Tournament Builder switched on) and `t` (the public live page for any of them: `t.html?c=CODE`, add `&view=tv` for a clubhouse TV). How it works: [`docs/TOURNAMENT-BUILDER.md`](docs/TOURNAMENT-BUILDER.md) |
| Club tools | `clubconsole`, `clubmanager`, `hostmanager`, `host-console`, `county-console`, `padeja-club-dashboard`, `statements`, `storeadmin`, `booking`, `coaching`, `BPC-Benefits`, `Benefitsadmin` |
| TV / clubhouse displays | `bpc-home`, `bpc-court?court=N`, `bpc-wall` (`?show=` picks courts), `bpc-partners`, `kiosk-ads` (offers and partners player), `kiosk-comps` (competitions strip), `planning` (the page its QR code opens: email with the wording filled in), `kiosk-support` (club "show your support" campaign: home panel and idle splash; switch it off inside the page), `padeja-display-brentwood`, `beaulieu-display`, `county-display`, `host-display`, `clubhouse-setup` → `clubhouse` |
| Payments | `stripe-return`, `stripe-refresh` |
| Assets | `promo/`, `sponsors/`, `team-logos/`, `padeja-og.jpg`, Padeja logos |

## Working on it

- Edit a page, open it locally in a browser, commit to `main` to publish. There is no
  staging — treat every push as live.
- Every page is self-contained (inline CSS/JS). Copy the `:root` block from
  [`DESIGN.md`](DESIGN.md) instead of inventing new colours.
- Android/iOS apps link to these pages, so don't rename or delete a page without checking
  `AppConstants.webBaseURL` usage in the apps (`https://app.padeja.com`).
- `bpc_games_wall.html` and `trustpadel-display.html` were removed; anything that still
  links to them (e.g. the Android kiosk's default tile list) will 404.

## Admin console and single sign-in

**New here? Read [`ADMIN-CONSOLE.md`](ADMIN-CONSOLE.md)** (signing in, adding people, resetting passwords).

`padeja-admin.html` is the front door. `padeja-console.js` gives every admin page the same
sign-in, top bar and access rules, so one sign-in covers all of them. It is the one shared
script on the site (other pages stay self-contained).

- A new admin page: load supabase-js and `padeja-console.js`, add the page to `APPS` in that
  file, and start with `await PadejaConsole.require('<id>')`.
- What a person may open comes from the database function `console_my_access()`. The menu only
  hides things: permissions are enforced by the database.
- Super-admins open everything and manage people under **Users** (invite, password reset, access).
- `storeadmin` and `Benefitsadmin` also still accept their passcodes.
- Not part of the console: `padeja-club-dashboard` (a different Supabase project) and
  `county-console` (event passcode).
- The SQL, server functions and backups are in the private repo `PADEJA/padeja-admin-backend`
  (workspace folder `padeja-admin-backend/`).

## Design

Follow [`DESIGN.md`](DESIGN.md): section 3.5 for club TV pages (`bpc-*`, displays), 3.6 for
public pages (`index`, `get`, `padeja-home`). Fonts: Hanken Grotesk on public pages; Saira
for headings on club TV pages. Club pages may change the **accent colour only**.

The design source of truth is the `padeja-design` repo (`PADEJA/padeja-design`, private).
The copy of `DESIGN.md` here is refreshed from it with `node scripts/sync.mjs --write`; edit
colours there, not here.

## Where everything is on GitHub

All in the `PADEJA` organisation. "Private" ones need you to be signed in as a member.

| Repository | In plain words | Who can see it |
|---|---|---|
| [`padejapadel.github.io`](https://github.com/PADEJA/padejapadel.github.io) | This website and the Admin console pages | Public |
| [`padeja-admin-backend`](https://github.com/PADEJA/padeja-admin-backend) | Database and server code for the Admin console, with backups | Private |
| [`padeja-design`](https://github.com/PADEJA/padeja-design) | Colours, fonts and layout rules | Private |
| [`Padejafeed`](https://github.com/PADEJA/Padejafeed) / [`PadejaFeed-Android`](https://github.com/PADEJA/PadejaFeed-Android) | Main Padeja app, iPhone / Android | Private |
| [`PadelScore`](https://github.com/PADEJA/PadelScore) / [`PadelScoreAndroid`](https://github.com/PADEJA/PadelScoreAndroid) | Scoring app, iPhone and Watch / Android and Wear | Private |
| [`PadejaClubhouseApp`](https://github.com/PADEJA/PadejaClubhouseApp) | Clubhouse TV kiosk app | Private |
| [`padeja-court-tablet`](https://github.com/PADEJA/padeja-court-tablet) | Court tablet app | Private |
| [`PadejaStream`](https://github.com/PADEJA/PadejaStream) | Stream a match from a phone to YouTube | Private |
| [`padeja-court-tablet-releases`](https://github.com/PADEJA/padeja-court-tablet-releases), [`padeja-kiosk-releases`](https://github.com/PADEJA/padeja-kiosk-releases) | Download files that tablets and kiosks update from | Public |

## Related projects in this workspace

Other Padeja projects sit in sub-folders next to this site. Each is its own repo, separate from the website, and is not
published with it.

| Folder | What it is | How to build |
|---|---|---|
| `PadejaClubhouseApp/` | Android kiosk launcher for club TVs and tablets | In that folder: `powershell -ExecutionPolicy Bypass -File manual-build\build.ps1` produces `manual-build\out\PadejaClubhouse.apk` (tests: `manual-build\test.ps1`) |
| `padeja-design/` | Design guide and colour tokens | `node scripts/generate.mjs` (drift check: `node scripts/check.mjs`) |
| `padeja-admin-backend/` | Database and server code for the Admin console, with backups | Nothing to build: see its README |
| `Padejafeed/`, `PadelScore/` | iOS apps | Xcode on a Mac |
| `PadejaFeed-Android/`, `PadelScoreAndroid/`, `PadelScore/PadejaCourtTablet/` | Android apps | Android Studio, or `./gradlew assembleDebug` |