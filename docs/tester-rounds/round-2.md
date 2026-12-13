# Tester round 2

**Build:** production web export of round 1's branch
(`claude/optimistic-ride-413ef3` @ `06f2f48`), against a freshly reset local
Supabase stack with email confirmation on. Driven by
`node scripts/tester-rounds/round.js 2 …` (scripts in `scripts-round2.js`).
Method: [METHOD.md](METHOD.md).

**Round score: 7.0 / 10**, up from 4.5 in round 1. That's the mean of the
five overall scores below, taken before this round's fixes. Counting only
round 1's four testers, it's 7.25 against 4.5. After the fixes, the same
scripts were re-run on a fresh database: **8.2 / 10**.

As in round 1, this is the web build in Chromium. Native-only paths (camera,
Apple/Google sign-in, push, maps) aren't scored.

## Testers

Round 1's four testers came back with new accounts, and Dev is new. Dev was
added to stress what round 1 didn't touch: private accounts, follow requests,
editing a profile, and signing out and back in.

| | Who | Setup | Their habit |
|---|---|---|---|
| **Marcus** | 52, craft-beer bar owner, low tech comfort | Desktop 1440×900, mouse | Types the way he talks |
| **Priya** | 34, ICU nurse | Phone 390×844, touch, metric | Reads every label |
| **Jess** | 23, grad student, heavy social-app user | Small Android 360×740, touch | Skims, taps fast, friends first |
| **Sam** | 41, accountant with low vision | Laptop at 200% zoom (640×450), keyboard first | Relies on labels and focus |
| **Dev** *(new)* | 29, privacy-minded software engineer | Phone 390×844, touch | Locks everything down first, checks what others see, signs out and back in |

Run order: Dev → Marcus → Priya → Jess → Sam → Dev again (signs back in to
handle follow requests) → Marcus again (checks he can now see Dev's drinks).

## Scores

| Tester | Sign-up & onboarding | Log a drink | Feed | Friends | **Overall** | After fixes |
|---|---|---|---|---|---|---|
| Marcus | 8 | 9 | 8 | 8 | **8** (r1: 7) | 9 |
| Priya | 9 | 8 | 7 | 8 | **8** (r1: 5) | 9 |
| Jess | 8 | 8 | 8 | 5 | **7** (r1: 4) | 7 |
| Sam | 8 | 5 | 6 | 7 | **6** (r1: 2) | 8 |
| Dev | 8 | 8 | 7 | 5 | **6** (new) | 8 |

Round 1's blockers didn't come back. The narrow-screen nav, the birthdate
picker at 200% zoom, the silent onboarding errors and the onboarding loop
after reload are all gone, and Sam finished sign-up by keyboard alone.

## What each tester said

**Dev** (phone, new). Sign-up and onboarding went smoothly, with the name
field empty this time. He found Settings from the profile header, but a screen
reader would have read those icons as three unnamed buttons. Turning on
**Private Account** worked and survived a reload. Then he tried to turn it
back off: **nothing happened**. The switch stayed on, with no confirm dialog
and no message. Settings asks before going public, but through `Alert.alert`,
which does nothing on web. "So once I'm private I'm stuck private?" Editing
his name worked, and the new name showed straight away. He signed out, signed
back in later, and found Marcus's and Jess's follow requests through the bell.
Accepting and declining worked.

**Marcus** (desktop). Searched for Dev and saw a clear private profile:
"🔒 This account is private · Requested · Your follow request is pending
approval". The brand autocomplete knew "Guinness". He typed a comment and hit
Enter, and **it didn't send**. It only went when he found the arrow (round 1's
deferred #9; two testers hit it this time). When he came back after Dev
accepted him, Dev's Stella Artois was in his feed.

**Priya** (phone). Search in the nav works now. She followed, liked and logged
a glass of wine without trouble. Like Marcus, she **pressed Enter to send her
comment** and had to find the arrow.

**Jess** (small phone). She started a night out, logged a second round from
the card's "+ Log a Drink", and ended it with "End Night Out". All of it
worked and she liked it. Friends is still her sore spot: from someone's
profile there's **no nav bar**, so to find the next person she had to back out
to the feed first, every time (`WORKAROUND` in the log). One worse case: a
profile or drink opened from a shared link, or after a reload, has no history.
Its back arrow did nothing, which left her on a page with no nav and no way
out.

**Sam** (200% zoom, keyboard). Sign-up by keyboard worked end to end, as did
Enter on the Search link and following someone with the keyboard. The log form
was the problem:
- The text fields are named by their example text ("e.g. Guinness,
  Moosehead") instead of "Brand".
- The drink-type tiles are unnamed focusable blocks with no selected state, so
  he couldn't tell Beer was chosen.
- Rating ("— —"), Quantity ("1 Drinks") and the time pickers read as plain
  text, not buttons.
- Web shows stray "Previous / Next / Done" buttons from the phone keyboard
  toolbar.
- On a night-out card, like, comment and share are unlabelled.

## Issues, ranked

| # | Issue | Who | Severity | Status |
|---|---|---|---|---|
| 1 | Confirmations and messages use `Alert.alert`, a no-op on web. Switching a private account back to public does nothing; Delete Drink and Block never ask; password-changed, report-sent, invite and goal errors are silent | Dev | Blocker (privacy setting stuck on) | **Fixed** |
| 2 | Screens opened from a link or after a reload have no history, so their back arrow does nothing, and they have no nav: a dead end | Jess | Blocker (stuck) | **Fixed** (back goes to the feed or profile) |
| 3 | Enter in the comment box doesn't send on web | Marcus, Priya, Jess (r1) | Confusing | **Fixed** (Enter sends, Shift+Enter is a newline) |
| 4 | Log form for screen readers: fields named by placeholder; type tiles have no role or selected state; Rating, Quantity and time read as text; stray keyboard toolbar on web | Sam | Accessibility | **Fixed** |
| 5 | Unlabelled icon buttons: profile header (edit, settings, sign out), night-out card (like, comment, share, End Night Out), comment send button, back arrows | Sam, Dev | Accessibility | **Fixed** |
| 6 | Profile, drink, notification and settings screens have no web nav bar, so every friend search starts with "back to feed" | Jess | Confusing | Deferred: needs the nav in the root stack layout on web, with care for the screens' own headers. Top candidate for round 3 |
| 7 | Menus with several choices (Report reasons, the "…" menu on drinks and profiles) are `Alert.alert` too, so **report and block can't be reached on web** | (code audit) | Safety | Deferred: needs a real action sheet on web. Flagged as the most important follow-up |
| 8 | `notification_preferences` fetch logs a 409 on every load (insert-if-missing) | (console) | Polish | **Fixed** (upsert, `ON CONFLICT DO NOTHING`) |
| 9 | Desktop: the floating "Log It" bar overlaps the Rating/Quantity row until you scroll | Marcus | Polish | Deferred |
| 10 | "1 Drinks" on the quantity button | Sam | Polish | **Fixed** |
| — | Round 1's #8 (email prefix as a server-side display name; un-onboarded users in suggestions) and #10 (hydration warning) | | | Still deferred |

## Fixes in this PR

- **`src/lib/dialogs.ts`** (new):
  - `confirmAction(title, message, actionLabel, { destructive })` resolves
    true or false. On web it uses `window.confirm`; on native, `Alert.alert`
    with Cancel.
  - `notify(title, message)` does the same for one-off messages.
  - They're used for the private→public switch, Delete Drink, Block (on drinks
    and profiles), password-changed and delete-account errors, report
    sent/failed, goal validation, invite/join/follow errors, "end your night out
    first", and invite-link revoke (which replaces that file's own copy).
- **`src/lib/navigation.ts`** (new): `goBack(router, fallback)` goes back if
  there is history; otherwise it replaces with the feed, or the profile for
  settings, edit and requests. It replaces all 19 bare `router.back()` calls
  across 13 screens (`invite/[token]` already did this), with tests. The back buttons now also have a role and the name "Back"
  ("Cancel" on the log screen, matching its text).
- **Comments**: `MentionInput` takes `onEnter`. On web, Enter calls it, while
  Shift+Enter and IME composition are left alone. If @suggestions are open,
  Enter picks the first one rather than sending a half-typed name.
  `CommentComposer` uses this. The box is named "Comment", and the send button
  is a button with `aria-disabled`.
- **Log form**:
  - Every input has a name: Event or occasion, Brand, Drink name, Location,
    Notes.
  - The type picker is a `radiogroup` of `radio`s with `aria-checked`, and
    Space selects.
  - Rating, Quantity, Started at and Ended at are buttons whose names include
    the value ("Rating: not rated", "Quantity: 1 drink", "Started at: Dec 13,
    4:47 AM").
  - Photo add/remove buttons are named.
  - The keyboard toolbar is hidden on web, and the button says "1 Drink".
- **`useSpaceToPress`** (new hook): this is round 1's Space handling from
  `CheckboxRow`, pulled out so the type radios can share it.
- **Labels**: profile header icons ("Edit profile", "Settings", "Sign out"),
  the profile tabs (`tablist`/`tab` with `aria-selected`), the night-out card
  actions, and the @mention suggestions.
- **`useNotificationPreferences`**: the row is created with
  `upsert(…, { ignoreDuplicates: true })` instead of an insert that conflicts
  on every fetch.

Harness changes:
- Scripts are now per round (`scripts-round1.js`, `scripts-round2.js`).
- Nav items are found by role and name.
- Stuck testers try a back button before giving up.
- Browser dialogs are answered according to `t.dialogs.accept`, which records
  what was shown.

## Verified after fixing

`scripts/tester-rounds/verify-round2.js` runs on a fresh production build:

- **Private → public**: the confirm appears. Cancel keeps the account
  private; OK makes it public, and that survives a reload.
- **Log form tree**: `textbox "Brand"`, `radiogroup "Type"` with
  `radio "Beer" [checked]`, `button "Rating: not rated"`,
  `button "Quantity: 1 drink"`, `textbox "Notes"`. Space selects Wine. No
  keyboard toolbar.
- **Profile header**: buttons "Edit profile", "Settings" and "Sign out".
- **Comments**: Shift+Enter keeps a two-line draft, and Enter sends it. The
  send button is `button "Send comment"`.
- **Back with no history**: from a drink, `/drink/<id>` → `/feed`;
  `/notifications` → `/feed`; `/user/settings` → `/profile`.
- **`notification_preferences`**: 0 conflicts.

`verify-round1.js` was run again on the same build to catch regressions, and
everything still passes. That matters: round 1's own nav fix had broken Enter
on links, and only round 2 caught it.

The full round-2 script, re-run on a fresh database against the fixed build:
153/153 steps OK.
- Dev's switch back to public now shows the confirm and works (the script
  accepts the confirm, then turns private back on so the follow-request steps
  still apply).
- Marcus's and Priya's comments send with Enter.
- Sam's log form reads as above.
- Jess still backs out of profiles to search (#6, deferred).

`npm run typecheck` is clean, and `npm test` passes (29 suites, 260 tests).
