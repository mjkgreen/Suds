# Tester round 1

**Build:** production web export (`expo export -p web`) of `main` @ `ea5236a`,
against a local Supabase stack (all 60 migrations, email confirmation on,
confirmation links read from Mailpit). Driven by Playwright with
`scripts/tester-rounds/round.js`. Method: [METHOD.md](METHOD.md).

**Round score: 4.5 / 10** (mean of the four overall scores below).

Native-only paths (camera-first logging, Apple/Google sign-in, push, maps)
weren't testable in the container and aren't scored.

## Testers

| | Who | Setup | Their habit |
|---|---|---|---|
| **Marcus** | 52, owns a craft-beer bar, low tech comfort | Desktop 1440×900, mouse | Types the way he talks |
| **Priya** | 34, ICU nurse in Toronto | Phone 390×844, touch, metric | Reads every label |
| **Jess** | 23, grad student, heavy social-app user | Small Android 360×740, touch | Skims, taps fast, friends first |
| **Sam** | 41, accountant with low vision | Laptop at 200% zoom (640×450 CSS px), keyboard first | Relies on labels and focus |

## Scores

| Tester | Sign-up & onboarding | Log a drink | Feed | Friends | **Overall** |
|---|---|---|---|---|---|
| Marcus | 7 | 8 | 8 | 6 | **7** |
| Priya | 5 | 7 | 7 | 4 | **5** |
| Jess | 6 | 8 | 7 | 3 | **4** |
| Sam | 1 (blocked) | — | — | — | **2** |

## What each tester said

**Marcus** (desktop). Typed his username as "Marcus Bell". The error
("letters, numbers, and underscores") was clear and he fixed it. On the name
step, the box already said `marcus.r1.r1d`, the front of his email. "Is that
what people will see?" He typed his real name over it. Logging two pints of his
own IPA was the best part: the rating and quantity pickers are big and obvious,
and the card showed "2 drinks · 8/10". In "People to follow" he saw names
like `probe179…`: "who are these people?" Those are accounts that never
finished onboarding, shown under their email prefix.

**Priya** (phone). Tried `nurse1` as a password. The inline error was clear.
On "Almost there!" she tapped Complete Setup to see what was required, and
nothing happened: no message, no highlight. She found the empty fields herself.
Metric units and the picker worked, but the calendar's last row (30, 31)
sat under the Cancel/Confirm bar. On the feed, the top bar was a jumble:
the bell, + and avatar buttons were drawn over the Map and Search links, and a
second "Suds" header with its own bell sat underneath. **She couldn't tap
Search**, so she used the "Find Friends" button on the empty feed. Search and
follow then worked well: the @handles told the three "Marcus Bell"s apart. Once,
reloading the page after sign-up took her through onboarding again and then
dropped her on the feed instead of the log screen she'd opened.

**Jess** (small phone). Hit "Create Account" without the checkboxes; the
error was clear. At 360px the whole app was **wider than the screen**: the page
scrolled sideways and the left edge ("uds", "tart a Night Out") was cut off.
"Find Friends" got her to Priya. On Priya's profile there was no way to search
again (Search was unreachable and "Find Friends" only lives on the empty feed),
so she **couldn't find Marcus at all**. Liking worked. Her comment didn't send
when she pressed Enter; it sat in the box until she found the arrow. Starting a
night out ("Thursday trivia") was the highlight: a live banner, a BAC estimate,
and a card in the feed with "+ Log a Drink".

**Sam** (200% zoom, keyboard). Tabbing through sign-up, the fields read as
"you@example.com", "craft_beer_fan" and "••••••••" because they have no names.
The two checkboxes came up as plain text, not checkboxes, and **Space didn't
tick them**. He tried Enter, which worked, but only after his first attempt
moved on to the Terms link. On the date-of-birth step, the picker opened to a
header and the Cancel/Confirm bar with **nothing in between**. At this height
the calendar got squeezed to zero and couldn't be scrolled. With no birthdate,
"Complete Setup" did nothing, silently. **Blocked**: couldn't finish onboarding.

## Issues, ranked

| # | Issue | Who | Severity | Status |
|---|---|---|---|---|
| 1 | Web nav bar doesn't fit on phones: Map/Search hidden under the right-hand buttons at 390px; the page scrolls sideways at 360px | Priya, Jess | Blocker | **Fixed** |
| 2 | Birthdate picker collapses on short screens (200% zoom, landscape phone); onboarding can't be finished. Last calendar row clipped on phones | Sam, Priya | Blocker | **Fixed** |
| 3 | Onboarding errors use `Alert.alert`, which does nothing on web: empty fields, under-age and save errors were all silent | Priya, Sam | Confusing | **Fixed** |
| 4 | Profile cache not updated after onboarding: the next launch or reload goes to onboarding, then the feed, dropping the link that was opened (native too) | Priya | Bug | **Fixed** |
| 5 | Onboarding pre-fills the name with the email prefix, so people end up publicly named `priya.nair.84` | All | Confusing | **Fixed** (client) |
| 6 | Screen-reader names and roles: inputs named by placeholder; checkboxes not exposed as checkboxes and not toggled by Space; like/comment/nav icon buttons unlabelled | Sam | Accessibility | **Fixed** |
| 7 | "Start a Night Out" moon icon is amber on amber (invisible); duplicate "Suds" header and bell under the web nav | Priya, Jess | Polish | **Fixed** |
| 8 | New accounts get their email prefix as a public display name server-side, and accounts that never finished onboarding appear in "People to follow" | Marcus | Privacy/confusing | Deferred: needs a migration (`handle_new_user`) and a change to `get_suggested_users` |
| 9 | Enter in the comment box adds a newline instead of sending (web) | Jess | Polish | Deferred: multi-line comments look deliberate; worth a product call |
| 10 | Hydration mismatch (React #418) on the web homepage | (console) | Polish | Deferred |

## Fixes in this PR

- **`WebNavBar`**: below 600px it switches to a compact layout (icons only,
  no wordmark, tighter padding), so everything fits at 360px. Each item has an
  accessible name ("Search", "Log a drink", "Account menu", "Notifications, 3
  unread"). Feed, Map, Search and the logo are real links: expo-router
  `<Link asChild>` renders `<a href>`. A first attempt used `role="link"` on a
  Pressable; react-native-web then leaves Enter to the browser, which does
  nothing without an `href`. Round 2's keyboard tester caught that, so it was
  fixed here before merging.
- **`BirthdatePicker`**: the sheet sizes to its content, up to 92% of the
  screen. Everything above the footer scrolls, and the year grid gets a fixed
  scroll height, so the calendar can't be squeezed to nothing.
- **Onboarding**: errors now show inline (`role="alert"`) on every platform,
  and every missing field is listed at once ("Please add your height, weight
  and date of birth…"). The name starts empty unless it's a real name (from
  Apple or Google). Inputs have accessible names, and the unit toggles are
  radio groups. Logic is in `src/lib/onboarding.ts`, with tests.
- **Profile cache**: `useAuth` subscribes to the auth store and caches every
  profile change, not just fresh fetches. This covers onboarding and edit
  profile.
- **Sign-up**: a new `CheckboxRow` exposes a checkbox with `aria-checked` and
  toggles with Space on web; it has a test. The inputs have accessible names.
- **`Button`**: has a button role, its label as the accessible name, and
  `aria-disabled`/`aria-busy` by default.
- **`DrinkCard`**: the like and comment buttons are labelled ("Like"/"Unlike",
  "Comments, 3").
- **Feed**: the moon icon is now visible. The duplicate header is hidden on web,
  where the nav bar already has the logo and bell.

Note: react-native-web 0.21 ignores `accessibilityState`, so state goes
through `aria-*` props, which React Native also supports on native.

## Verified after fixing

`scripts/tester-rounds/verify-round1.js` reruns the affected steps on a fresh
production build at 360×740 and at 640×450 (200% zoom):

- No sideways scroll. Feed, Map and Search are all tappable; Search opens from
  the nav, and Enter on a focused nav link navigates.
- The name field starts empty. An empty name and an empty step 2 both show
  inline errors.
- The birthdate is picked at 200% zoom, and onboarding completes and lands on
  the feed.
- Reloading `/log` right after onboarding stays on `/log`.
- Space toggles the age checkbox. The accessibility tree shows
  `textbox "Email"`, `checkbox "…legal drinking age…" [checked]`, and
  `button "Create Account"`.

`npm run typecheck` is clean and `npm test` passes (28 suites, 257 tests).
