# Padeja Admin console: a plain-English guide

**Address:** <https://app.padeja.com/padeja-admin.html>

One place to run Padeja. You sign in once, and you see only the things your account is allowed to open.

---

## Signing in

1. Go to the address above.
2. Type your Padeja email and password. This is the same account you use in the Padeja app.
3. No password to hand? Press **Email me a sign-in link**.
4. Forgotten it? Type your email, then press **Forgot your password?**

You stay signed in as you move between consoles. **Sign out** (top right) signs this browser out of
all of them. It does not sign you out of the phone apps.

## What is in the menu

| Menu item | What it is for | Who can open it |
|---|---|---|
| Home | A tile for each thing you can open | Everyone who signs in |
| Users | Add people, reset passwords, give or remove access | Super-admins |
| Devices | Court tablets and clubhouse kiosks | Super-admins |
| Host console | Create and run any competition | Super-admins |
| Club console | Run a club's competitions | That club's organisers, and super-admins |
| Tournaments | Build, brand and run Americano, Mexicano, Mixicano, knockout and custom tournaments, with a live page for phones and the clubhouse TV | Organisers of a club that has the Tournament Builder switched on, and super-admins. Super-admins switch it on per club at the bottom of the Tournaments page |
| Host manager | Competitions you host yourself | Anyone signed in (you only see your own) |
| Scorer | Enter scores | Anyone signed in (you only see events you were added to) |
| Court booking | Courts, prices, bookings and members | That club's booking admins, and super-admins |
| Tablet screens | Pictures shown on court tablets | That club's booking admins. Super-admins find it under **Devices** |
| Kiosk offers | Offers and partners slides on the clubhouse kiosk | That club's booking admins. Super-admins find it under **Devices** |
| Store | Products, orders and discounts | That store's team, and super-admins |
| Statements | Money in and payouts | The account owner, people given access, and super-admins |
| Benefits | Member partner offers | Super-admins |

A **super-admin** can open everything and can change what other people can open. Give it to very few people.

The **Store** and **Benefits** pages also still open with their old passcodes.

## Adding a new person

*(Super-admins only.)*

1. Open **Users** and press **Add user**.
2. Type their email and name.
3. Pick what they should be able to open. For example, choose their club under **Club console** or **Court booking**.
4. Press **Add user**, then confirm.

- A **new** person gets an email with a button to set their password.
- If that email **already has an account**, the access is added to it and no email is sent.
- To give them a second club, find them in the list and press **Manage**.

Check the email address carefully before you give access. Anyone who controls that account gets it.

## Court tablets and clubhouse kiosks

*(Super-admins only: **Devices** in the menu.)*

| Tab | What you can do |
|---|---|
| **Tablets** | Every court tablet: whether it is online, serial number, club and court, app version and health. Search, filter by club, and **Download list (CSV)**. **Manage** on a tablet shows full details and lets you type in a serial number or change its club and court. |
| **App updates** | Choose which tablet app version is installed |
| **Staff PIN** | The PIN club staff use on a tablet's settings |
| **Tablet screens** | Each club's idle slides (see below). Staff PIN → **Clubs with tablets** also links each club straight to its screens. |
| **Kiosks** | Every clubhouse TV kiosk: online, serial number, tag, club, what is on screen, network and app version. **Manage** shows full details, with **Copy details**. **Take a screenshot** and **Restart the kiosk app** (kiosk app 1.0.10 or later) act within about 2 minutes. |
| **Kiosk offers** | Each club's Offers and partners slides on its clubhouse kiosk (see below). |

**Updates only happen when you choose them.** Publishing a new release installs nothing by itself.

- **Push now** installs at the device's next check-in (about a minute for tablets, a couple of minutes for kiosks). It waits for a match to finish unless you tick the box to push anyway.
- **Set for later** installs at a quiet moment: a tablet when its court has had no activity for 2 minutes,
  a kiosk just after it starts up or between 2am and 5am.
- A device that is offline picks the update up when it comes back. Try a new version on one device first.
- Android will not install a lower version. To go back, publish the old code as a new, higher release.
- You can do this for all devices, one club, or a single device.

A serial number reported by the device itself always wins. If a device cannot report one, type it in under **Manage**.

## Tablet screens (idle slides)

Open **Tablet screens** (super-admins: **Devices → Tablet screens**), then choose the club in the **Club** box at the top. Clubs that have tablets are listed first.
Each club has its own slides and its own idle settings, so every club's screens can be different.

## Kiosk offers (clubhouse kiosk slides)

Open **Kiosk offers** (super-admins: **Devices → Kiosk offers**) and choose the club. The slides play in order on the club's
kiosk: on its **Offers and partners** button, when nobody has used it for a few minutes, and in the spare square of the
live courts wall. A slide is a ready-made page (member benefits, preferred partners, the Padeja shop, the club feed),
any https web page, or the club's advert pictures from **Tablet screens**. Each has its seconds, on/off and optional dates.
Club staff can change only their own club's slides.

## Resetting a password

**Users** → find the person → **Manage** → **Send password reset email**.

## Removing access

**Users** → find the person → **Manage** → press **Remove** next to the thing they should no longer have.

You cannot remove your own super-admin access, so there is always at least one.
A store's **owner** cannot be removed here.

The list starts on **People with admin access**. Choose **Everyone** to search all accounts.

## If something goes wrong

| What you see | What to do |
|---|---|
| "No access to ..." | Your account has not been given that console. Ask a super-admin. |
| "This invitation link has expired" | Ask a super-admin to press **Send password reset email** for you. |
| A sign-in link opens the wrong page | Sign in with your password. A technical person should add `https://app.padeja.com/**` to the allowed redirect addresses in Supabase. |
| Page looks old or half-working after an update | Refresh while holding **Shift**, or close the tab and open it again. |
| No Google, Apple or Microsoft buttons | Normal. They appear once switched on in Supabase. |

## Not part of the console yet

- **Club dashboard** (`padeja-club-dashboard.html`): it uses a separate database, so it has its own sign-in.
- **County console** (`county-console.html`): still opens with the event passcode.

---

## For the technical person

| File | What it does |
|---|---|
| `padeja-admin.html` | The front door: Home, Users and Devices |
| `padeja-console.js` | Shared sign-in, top menu and the list of consoles |
| `padeja-icon-32.png`, `padeja-icon-180.png`, `favicon.ico` | The browser tab icon |
| `reset-password.html` | Where password and invitation emails land |

**To add a new admin page:** load supabase-js and `padeja-console.js`, add one line to `APPS` in
`padeja-console.js`, and start the page with `await PadejaConsole.require('your-id')`.

**After changing `padeja-console.js`,** change the `?v=` date where every admin page loads it (search the pages for `padeja-console.js?v=`). Browsers keep that file for up to 4 hours, so without a new `?v=` people get new pages with the old menu: duplicated menu items, or a blank page with a new console.

**Permissions live in the database**, not in these pages. The menu only hides things.

**Database and server code** is in the private repository `PADEJA/padeja-admin-backend`, along with
backups and instructions for undoing changes. Ask a super-admin for access.

### Going back to the old website

The website as it was before the console is saved under the tag
`backup/2026-11-28-before-admin-console`. To undo the console but keep later work, revert its commit
and push (every push to `main` goes live):

```
git log --oneline
git revert <the "Admin console: one sign-in" commit>
git push
```

## What changed on 28 November 2026

- One sign-in and one menu across all the admin pages.
- New **Home** and **Users** screens.
- Padeja icon on the browser tab.
- Super-admins reach court booking and every store with the same sign-in.
- Court tablets have new **Push now** and **Set for later** buttons under Devices → App updates.

## What changed on 1 and 2 December 2026

- Clubhouse kiosks get **Push now** and **Set for later**, like the tablets.
- **Devices → Kiosks** and **Devices → Tablets** show whether each device is online, its serial number and full details.
- Tablets can be downloaded as a CSV list.
- **Tablet screens** has a **Club** box at the top and opens on a club that has tablets.

## What changed on 5 December 2026

- For super-admins, **Tablet screens** moved from the menu to a tab under **Devices**. Club staff still have it in their menu.
- **Kiosk offers** added: super-admins under **Devices**, club staff in their menu.
- **Devices → Kiosks → Manage** has **Take a screenshot** and **Restart the kiosk app** (needs kiosk app 1.0.10).

## What changed on 17 December 2026

- New **Tournaments** page. Clubs with the Tournament Builder switched on (and super-admins) can create Americano, Mexicano, Mixicano, knockout and custom tournaments, add players, make the pairings or the draw, enter scores, and design a live page with their logos and sponsors.
- Each tournament has a public page at `app.padeja.com/t.html?c=` followed by its join code. Add `&view=tv` for a clubhouse TV.
- Super-admins switch the Tournament Builder on or off for each club at the bottom of the Tournaments page.
