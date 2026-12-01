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
| Host manager | Competitions you host yourself | Anyone signed in (you only see your own) |
| Scorer | Enter scores | Anyone signed in (you only see events you were added to) |
| Court booking | Courts, prices, bookings and members | That club's booking admins, and super-admins |
| Tablet screens | Pictures shown on court tablets | That club's booking admins, and super-admins |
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

## Updating and checking kiosks

Under **Devices → Kiosks** a super-admin sees every clubhouse kiosk: whether it is online, its club, serial
number and tag, what is on its screen, its network and its app version. **Manage** shows the full details.

Kiosks only install a version chosen here. **Push now** installs at the kiosk's next call (it waits for a match to
finish unless you tick the box); **Set for later** installs after start-up or overnight. Publishing a release on its
own installs nothing. A kiosk that is offline gets the update when it is back.

## What changed on 1 December 2026

- Kiosks can be pushed an update from this page, the same way as court tablets.
- Kiosks show online status, serial number and device details. The full details need kiosk app 1.0.7 or later.

## What changed on 28 November 2026

- One sign-in and one menu across all the admin pages.
- New **Home** and **Users** screens.
- Padeja icon on the browser tab.
- Super-admins reach court booking and every store with the same sign-in.
- Court tablets have new **Push now** and **Set for later** buttons under Devices → App updates.
  (Its database change was switched on later that day.)
