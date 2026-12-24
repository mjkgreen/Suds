# Tester round 3

**Build:** production web export of round 2's branch
(`claude/optimistic-ride-413ef3-round2` @ `4183cef`), against a freshly reset
local Supabase stack with email confirmation on. Driven by
`node scripts/tester-rounds/round.js 3 …` (scripts in `scripts-round3.js`).
Method: [METHOD.md](METHOD.md).

**Round score: 7.0 / 10**, level with round 2 (7.0) and up from round 1 (4.5).
That's the mean of the six overall scores below, taken before this round's
fixes. The five returning testers average 6.8 against their 7.0 in round 2.
That isn't a regression: round 2's problems stayed fixed, but this round sent
them into flows nobody had tried yet (reporting, blocking, tags, invites,
editing, deleting an account), and that's where the new problems were. After
the fixes, the same scripts were re-run on a fresh database: **8.5 / 10**.

As before, this is the web build in Chromium. Native-only paths (camera,
Apple/Google sign-in, push, maps) aren't scored.

## Testers

Round 2's five testers came back with new accounts, and Tomás is new. He's
there for the group side of the app: night-out invites, invite links, tagging
and @mentioning friends, and editing a post.

| | Who | Setup | This round |
|---|---|---|---|
| **Marcus** | 52, craft-beer bar owner, low tech comfort | Desktop 1440×900, mouse | Follows Dev, opens Dev's drink, tries to report it |
| **Priya** | 34, ICU nurse | Phone 390×844, touch, metric | Logs a wine with the wrong rating and fixes it; sets a weekly limit; later opens the post Tomás tagged her in |
| **Jess** | 23, grad student, heavy social-app user | Small Android 360×740, touch | Opens Tomás's invite link and joins his night out; follows people from someone's Following list |
| **Sam** | 41, accountant with low vision | Laptop at 200% zoom, keyboard only | Starts and ends a night out, reaches Settings from the account menu |
| **Dev** | 29, privacy-minded software engineer | Phone 390×844, touch | Blocks someone, deletes a drink, deletes his account, tries to sign back in |
| **Tomás** *(new)* | 27, event planner who runs the group chat | iPad 820×1180, touch | Starts "Tomás's birthday", invites friends from the banner and by link, logs a Margarita tagging Priya and @mentioning Jess, then renames it |

Run order: Dev → Marcus → Priya → Jess → Tomás → Jess again (opens the
invite link) → Priya again (opens the tag notification) → Sam → Dev again
(blocks, deletes).

## Scores

| Tester | Sign-up & onboarding | Log a drink | Feed | Friends | **Overall** | After fixes |
|---|---|---|---|---|---|---|
| Marcus | 9 | 9 | 7 | 6 | **7** (r2: 8) | 9 |
| Priya | 9 | 8 | 5 | 7 | **6** (r2: 8) | 8 |
| Jess | 8 | 9 | 8 | 7 | **8** (r2: 7) | 9 |
| Sam | 8 | 7 | 7 | 7 | **7** (r2: 6) | 8 |
| Dev | 8 | 8 | 7 | 5 | **6** (r2: 6) | 8 |
| Tomás | 9 | 8 | 8 | 7 | **8** (new) | 9 |

## What each tester said

**Marcus** (desktop). Round 2's deferred overlap, where the floating Log It
bar covered Rating and Quantity, didn't reproduce: both were hittable at
1440×900. He logged a Guinness and followed Dev, then opened Dev's lager from
Dev's profile. He thought the post was spam, so he clicked "…", and **nothing
happened**. There was no menu, no message, and no other way to report it
(`BLOCKED`). This is round 2's deferred #7: the menu is a multi-button
`Alert.alert`, which does nothing on web.

**Priya** (phone). She rated her Pinot Noir 5 by mistake. She found the edit
pencil, but only by guessing, because it's an unnamed icon (`WORKAROUND`).
Changing the rating to 7 worked, and her weekly limit of 10 showed as
"1 / 10". Later, the bell said "Tomás Reyes tagged you in a drink". She
doesn't follow Tomás. She tapped it and got **a spinner that never ended**,
with 406s from the API in the console. "Remove me" is on that page, so she
couldn't take herself off the tag either. The cause was the database: drink
posts were readable by the owner, their followers and members of the same
night out, but not by people the owner tagged or mentioned. The drink page
also showed a spinner on any error, including "no such row".

**Jess** (small phone). Tomás's invite link opened a clear page ("Tomás Reyes
invited you to join their night out · Join Night Out · Not now"), and joining
worked. Her Tequila went into the night out with a BAC estimate. Then she
opened Marcus's Following list to find more people. The list had **no Follow
buttons**, so she had to open each profile (`WORKAROUND`). She noticed
profiles still have no nav bar (round 2's deferred #6) and kept backing out
to the feed.

**Sam** (200% zoom, keyboard only). He could start a night out by keyboard:
focus landed in the name field. But the field was named only by its example
text, the dialog had two empty tab stops, and **Escape didn't close it**. In
the banner, the night-out name was a focusable block with no role, the invite
button had no name, and "End" was a plain block that needs a second press
("Tap again") within three seconds. He managed it, but nothing told a screen
reader why the first press did nothing. The account menu's Profile, Settings
and Sign Out are plain blocks rather than menu items, though Enter works on
them.

**Dev** (phone). He wanted to block Jess, but **"…" → Block did nothing**
(`BLOCKED`), for the same reason as Marcus's report. Deleting a drink worked
and asked first, but the bin icon has no name. Deleting his account worked:
he typed DELETE and pressed "Permanently Delete Account", which isn't exposed
as a button. Signing back in then gave "Invalid login credentials", as it
should.

**Tomás** (iPad, new). He started "Tomás's birthday" and invited Priya and
Jess from the banner's person-plus icon. The icon has no name; he worked it
out from the picture (`WORKAROUND`). "Share invite link" copied a link and
said "Link copied to clipboard". His Margarita tagged Priya, and `@jess` in
the notes picked up the suggestion. Editing kept the tag and notes, and the
rename to "Spicy Margarita" showed straight away. Like Jess, he had to back
out of profiles to reach the nav.

## Issues, ranked

| # | Issue | Who | Severity | Status |
|---|---|---|---|---|
| 1 | **Report and Block can't be reached on web.** The "…" menus on drinks and profiles, and the report-reason picker, are multi-button `Alert.alert`s, which do nothing on web | Marcus, Dev | Blocker (safety) | **Fixed** |
| 2 | **Tagged or mentioned users can't open the post.** Endless spinner, so they also can't remove the tag. RLS on `drink_logs` didn't include them; the drink page showed a spinner for every error | Priya | Blocker | **Fixed** (migration 057 and a "not available" state) |
| 3 | No web nav on profile, drink, night-out, notification and browse screens (round 2's #6) | Jess, Tomás | Confusing | **Fixed** |
| 4 | Unnamed or role-less controls: the drink page's edit/delete/"…", the profile "…", the banner's name, invite and End, the invite sheet's close and Invite buttons, Join Night Out / Not now, the account menu items, Permanently Delete Account | Sam, Priya, Tomás, Dev | Accessibility | **Fixed** |
| 5 | Night-out dialog: the field is named by its example text, two empty tab stops, Escape doesn't close it | Sam | Accessibility | **Fixed** |
| 6 | No Follow buttons in Followers/Following lists | Jess | Confusing | **Fixed** |
| 7 | After blocking someone, an open or cached drink page of theirs kept showing | (verify) | Polish (privacy) | **Fixed** |
| 8 | Notifications say "invited you to join their **session**"; everywhere else says "night out" | Priya | Polish | Deferred: the text is built in a database trigger; worth a small migration |
| 9 | Banner "End" needs a second press within 3 s; the confirm is timing-based | Sam | Polish | Deferred: the label now says "Press again to end the night out", but a real confirm would be better |
| 10 | Round 1's #8 and #10, round 2's #9 (desktop Log It overlap: not reproduced this round) | | | Still deferred / closed |

Found while fixing #3: with the nav bar over a stack screen, its links pushed
a **second copy of the tabs** onto the stack (two search screens in the DOM).
They now go back down to the existing tabs (`dismissTo`).

## Fixes in this PR

- **`src/lib/actionSheet.ts`** and **`ActionSheetHost`** (new):
  - `chooseAction(title, options, { message, cancelLabel })` resolves with the
    chosen value or null.
  - Native keeps `Alert.alert`. Web shows a sheet: a `dialog` with real
    buttons, focus on the first option, Escape or a tap outside to cancel.
  - `chooseReportReason()` covers the three report reasons.
  - Used for the drink page "…" (Remove Me from Tags, Report Post, Block User),
    the profile "…" (Report, Block/Unblock), the report-reason pickers, the
    night-out card's share choice, and "Delete Night Out?" (keep or delete my
    drinks). The last two replace double `window.confirm` stand-ins.
- **`supabase/migrations/057_tagged_and_mentioned_can_view_drink.sql`**
  (**needs review: RLS change**):
  - A `SECURITY DEFINER` helper, `is_tagged_or_mentioned_in_drink(drink, viewer)`,
    returns true if the viewer has a `drink_tags` row for that drink, or their
    username is among `extract_mentions(notes)`, and the two haven't blocked
    each other.
  - It is added with `OR` to the `drink_logs` SELECT policy. That policy keeps
    the rest of its expression, which is copied verbatim from 044.
  - Only that one drink becomes visible, and through the existing checks its
    likes and comments. Nothing else of the owner's does.
  - The block check is in the helper because blocking removes follows but not
    old tags or mentions.
  - New SQL test `supabase/tests/tags_visibility.test.sql` covers:
    - a tagged user sees exactly the drinks she's tagged in, including a
      private owner's;
    - a mentioned user sees that drink, and an email address in the notes
      isn't a mention;
    - a stranger sees nothing;
    - a block beats a tag;
    - after "Remove me" she no longer sees it;
    - signed out sees nothing.

    All five SQL suites pass.
- **Drink page**:
  - The query uses `maybeSingle()`.
  - A missing or hidden drink shows "This drink isn't available" with Go back.
  - Errors show "Couldn't load this drink" with Try again, instead of
    spinning.
  - The header buttons are named.
- **Web nav on stack screens**: the root layout renders `WebNavBar` above
  `user/*`, `drink/*`, `session/*`, `notifications` and `browse` when signed in.
  On those screens its links and the Log and Profile buttons go back to the tabs
  (`dismissTo`) instead of pushing new ones.
- **Labels and roles**:
  - The night-out banner is restructured so the name and status are one named
    link, and Invite and End are named buttons beside it, not inside it.
  - The invite sheet's Close and per-person Invite buttons.
  - Join Night Out / Not now.
  - The account menu is a `menu` of `menuitem`s.
  - Delete Account, Cancel and Permanently Delete Account in settings.
  - The profile "…" button.
- **Night-out dialog**:
  - `onRequestClose`, so Escape closes it.
  - The tap-catching wrappers are out of the tab order.
  - It's a named `dialog`.
  - The field is "Night out name (optional)".
- **Followers/Following**: each row has a `FollowButton`, and the row is a
  named link.
- **`useBlocks`**: blocking or unblocking also invalidates `drinkDetail`.

Harness changes:
- New persona `tomas` (iPad, clipboard permissions).
- `h.visible` and `h.icon` only match visible elements: hidden stack screens
  stay in the DOM on web.
- Back recovery tries a button named "Back" before icon guesses.
- `scripts-round3.js` and `verify-round3.js`.

## Verified after fixing

`scripts/tester-rounds/verify-round3.js` runs on a fresh production build.
It uses three new accounts: a host who tags one person and mentions another,
neither of whom follows the host. All checks pass:

- **Menus on web**:
  - "…" on a drink opens a `dialog` named "Options" with Report Post, Block
    User and Cancel.
  - Focus starts on Report Post, and Escape closes it.
  - Report Post → Spam shows "Report submitted".
  - Block User on a profile asks "Block @…?", then the menu offers Unblock
    User.
- **Tags and mentions**:
  - The tagged user and the mentioned user can both open the drink.
  - "Remove me" works.
  - On a fresh load after that, the tagged user gets "This drink isn't
    available" with a Go back button, as she should, since she doesn't follow
    the owner.
  - After the mentioned user blocks the owner, the drink is "not available"
    for her too.
  - An unknown drink id shows the same state instead of spinning.
- **Web nav**: present on `/drink/…`, `/user/…` and `/notifications`. Search from
  a pushed profile lands on `/search` with one search screen.
- **Names and roles**:
  - The drink header has Edit drink, Delete drink and Share.
  - The banner has a link "Verify night, night out in progress, …", plus
    Invite friends and End night out. End's second-press label is "Press
    again to end the night out".
  - The invite sheet has Close and Invite <name> buttons.
  - The account menu items are `menuitem`s.
  - Permanently Delete Account is a button.
- **Night-out dialog**: focus opens on `input "Night out name (optional)"`, it's
  a dialog named "Start a Night Out", and Escape closes it. Tab goes Cancel →
  Let's go → the modal's own container (react-native-web's focus trap wrapping
  round) → the field. The two empty tab stops are gone.
- **Follow from a list**: Following rows have Follow buttons.

`verify-round1.js` and `verify-round2.js` were run again on the same build and
everything still passes. That includes the narrow-screen nav, keyboard Enter
on links, the log-form tree, Enter-to-send, and back with no history.

The full round-3 script, re-run on a fresh database against the fixed build:
166/166 steps OK, with no `WORKAROUND` or `BLOCKED` left. Before the fixes it
was 165 OK, 1 error, 2 `BLOCKED` and 6 `WORKAROUND`s.
- Marcus's report goes through.
- Dev's block asks and then shows Unblock.
- Priya opens the tagged post and removes herself.
- Jess follows Dev from Marcus's Following list.
- Tomás invites from "Invite friends", and Priya finds the edit button by its
  name.
- Sam's banner tab path is Suds home, Feed, Map, Search, Notifications, Log a
  drink, Account menu, then the night-out link, Invite friends and End night
  out. Enter twice ends the night out.

`npm run typecheck` is clean, and `npm test` passes (30 suites, 263 tests).
