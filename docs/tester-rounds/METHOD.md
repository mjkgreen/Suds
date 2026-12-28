# Simulated tester rounds — method

A repeatable way to put Suds in front of a few simulated testers, score the
experience, fix the worst problems, and ship one PR per round. Written while
running rounds 1 and 2 so it can be turned into a skill.

## 0. What a round produces

- `docs/tester-rounds/round-N.md` — personas, per-flow notes, scores, the
  ranked issue list, what was fixed, what was deferred.
- Screenshots go in the scratchpad, not the repo (they're large and churn).
- One branch + one PR per round, containing the report and the fixes.

## 1. Bring the app up for real (not mocks)

Testers must hit a real backend or the auth/feed/follow flows can't be judged.

1. **Docker**: the cloud container has `dockerd` but it isn't running.
   Start it in the background: `dockerd > $SCRATCH/dockerd.log 2>&1 &`.
2. **Supabase CLI**: `npm i supabase` into a scratch dir (don't add it to the
   app's package.json).
3. **Scratch Supabase project** (keeps `config.toml`/`.temp` out of the repo):
   - `supabase init --force` in `$SCRATCH/sbproj`.
   - Copy `supabase/migrations/[0-9]*.sql` in, renamed to
     `2025<10-digit counter>_<name>.sql`. The repo has duplicate prefixes
     (`019_`, `021_`, `031_`) that collide as migration versions, and
     `combined.sql` must be skipped. A migration added during a round is
     copied in with the next counter, then `supabase db reset`.
   - Mirror production auth: email confirmations **on** (the sign-up screen
     says "Check your email"), so testers go through Mailpit.
4. **Image registry**: `public.ecr.aws` answers "Data limit exceeded" for
   anonymous pulls. Set `SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io`.
5. Start a slim stack:
   `supabase start -x studio,edge-runtime,logflare,vector,imgproxy,supavisor,postgres-meta`
   (keep auth, rest, realtime, storage, mailpit, kong, db).
6. **App**: write `.env` (gitignored) with `EXPO_PUBLIC_SUPABASE_URL`,
   `EXPO_PUBLIC_SUPABASE_ANON_KEY` (the JWT-style `ANON_KEY` from
   `supabase status -o json`) and `EXPO_PUBLIC_AUTH_URL=http://localhost:8081`.
7. **Test the production build, not the dev server.** The dev server's
   red error toasts (e.g. the welcome-email edge function that isn't running
   locally) cover buttons and aren't what users see. Build what Vercel builds:
   `npx expo export -p web --output-dir $SCRATCH/dist && node scripts/web-postbuild.js $SCRATCH/dist`,
   then serve it with `node scripts/tester-rounds/serve.js $SCRATCH/dist 8081`
   (it resolves clean URLs and `[id]` routes the way Vercel does). Rebuild
   (about 1 minute) after each fix.
8. **Reset the database before every round, and before each re-run**:
   `supabase db reset` in the scratch project, then clear Mailpit
   (`curl -X DELETE http://127.0.0.1:54324/api/v1/messages`). Leftover
   accounts from earlier runs pollute search and suggestions (round 1's first
   runs showed three "Marcus Bell"s) and change what testers see.

Limitation to state in every report: this tests the **web build** in
Chromium. Native-only paths (camera-first logging, Apple sign-in, push,
maps, haptics) are out of reach in the container; testers are told so and
flows that branch on `Platform.OS` are noted.

## 2. Personas

Pick 3–4 testers whose backgrounds pull on different parts of the app. Each
gets: name, age, background, device/viewport, tech comfort, what they want
from the app, and a "tell" (the habit that makes them find different bugs).

Keep a stable core across rounds (so scores are comparable) and add one
new persona per round to find fresh problems. Aim the new one at flows the
earlier rounds didn't reach. Round 2's Dev covered private accounts, follow
requests, profile edits and signing out and back in, and found a privacy
setting that couldn't be turned off on web. Round 3's Tomás (iPad, runs the
group chat) covered night-out invites, invite links, tags and @mentions, and
editing a post.

**Test the receiving end of every social action.** Whoever tags, mentions,
invites or shares, someone else gets a notification and opens it. Script that
person too, signed in as themselves and ideally *not* following the sender.
In round 3 tagging worked fine for Tomás, but Priya, who was tagged, got a
spinner forever: the database didn't let tagged users read the post.

A persona can come back later in the same round under a suffixed id
(`dev-2`, `marcus-2`), to act on what others did in the meantime: accept
follow requests, check the feed after being accepted. `round.js` maps
`dev-2` to the `dev` persona and keeps its account.

## 3. Script per tester

Drive every tester with Playwright (`require('playwright')`, Chromium is
preinstalled), one browser context each so sessions don't leak:

1. **Sign up** — land on `/`, find sign-up, fill the form *the way that
   persona would* (typos, capital letters in username, short password first),
   confirm via Mailpit (`http://127.0.0.1:54324`), finish onboarding.
2. **Log a drink** — first drink, plus one persona-specific variant (quantity
   > 1, a note, a rating, a night out).
3. **Social feed** — see own drink, see friends' drinks, like + comment.
4. **Friends** — search for another tester, follow, check the feed updates,
   view their profile.

At each step capture: screenshot, console errors, failed network requests,
and a short in-character note ("I tapped X expecting Y, got Z"). Testers
run in sequence so later ones have someone to follow.

The harness lives in `scripts/tester-rounds/`:

| File | What it is |
|---|---|
| `harness.js` | Per-tester browser context; `step()` records screenshot, visible text, console errors, failed requests, result. Mailpit lookup. Helpers for RN-web (`h.icon` finds icon-only buttons by Ionicons glyph, `h.hittable` checks a finger could actually hit an element). |
| `flows.js` | `signUp`, `onboard`, `logDrink`, `findAndFollow`, `feed`: shared steps that take persona quirks. |
| `personas.js` | The testers, with per-round unique emails (`STAMP` env). |
| `round.js` | Runner: `STAMP=<unique> node round.js <n> <outDir> [ids…]`. Loads `scripts-round<n>.js`. |
| `scripts-roundN.js` | That round's per-persona scripts plus `order`. A new round copies the previous file, so older rounds stay re-runnable. |
| `summarize.js` | One line per step from a `log.json`: `node summarize.js <outDir> <id>`. |
| `verify-roundN.js` | Targeted re-checks of that round's fixes. |

Lessons from running it:

- **Fail fast (6s default timeout).** A person gives up on a control in
  seconds; 30s timeouts made a blocked tester take 15 minutes.
- **Script recoveries the way a person would**, and record them as
  `WORKAROUND:` results. If the nav's Search can't be hit, try "Find
  Friends". A workaround is a finding; a step that only fails tells you less.
- **Separate harness errors from app errors before writing notes.** The first
  runs failed on wrong selectors (e.g. rating options read "8 / 10").
  Check each failed step's screenshot before calling it a bug.
- **Reproduce anything odd in isolation** (a small probe script) before it goes
  in the report. The `/log` → feed redirect only happened on the first reload
  after onboarding. A probe found it, and the code explained why.
- **Check what the browser actually exposes**, not what the props say:
  `page.locator('body').ariaSnapshot()` and `aria-checked` on the focused
  element. react-native-web 0.21 drops `accessibilityState`; use `aria-*`.
  Its `Pressable` is always a tab stop and ignores `focusable={false}`; use
  `tabIndex={-1}` for wrappers that only catch taps (modal backdrops).
- `Alert.alert` is a no-op on react-native-web. Any validation or confirm
  that uses it is silent on web, so grep for it when web testers report
  "nothing happened". `src/lib/dialogs.ts` (`confirmAction`, `notify`) is the
  cross-platform replacement. Multi-choice menus need real UI on web.
- **Browser dialogs**: the harness answers `confirm`/`alert` according to
  `t.dialogs.accept` (default: dismiss) and records each one in
  `t.dialogs.seen` and the step log. Set it to true just before a tester does
  something they mean, such as going public.
- **Find nav items by role and name** (`getByRole('link', { name: 'Search' })`),
  not by visible text: compact layouts drop the text. Accessible names are
  also what round fixes add, so the harness gets sturdier as the app does.
- **Hidden screens stay in the DOM.** On web the stack keeps earlier screens
  mounted and hidden, so `getByText('Paloma')` or an icon lookup can match a
  screen the tester can't see, and clicks then land on the wrong thing. Add
  `.filter({ visible: true })` to every lookup (`h.visible` and `h.icon` do
  this). If a count says 2 where you expect 1, check whether a screen got
  pushed twice; in round 3 that was a real bug.
- **Wait for the control before counting it.** `count()` doesn't wait, so
  checking for a labelled button straight after navigating reads 0 and looks
  like a missing label. Use `locator.waitFor()` with a short timeout first.
- **Links point at production.** Share and invite links use the production
  domain, which the sandbox can't reach. Keep the path and swap the origin for
  the local server (`t.APP + new URL(link).pathname`). Grant
  `clipboard-read`/`clipboard-write` in the persona's `contextOptions` to read
  a copied link with `navigator.clipboard.readText()`.
- **Cache can mask the server.** The app persists React Query data to
  localStorage, so after a permission change (a block, removing a tag) a
  reload can still show cached data. To see what the server returns now,
  remove just the cache key (`suds-query-cache`). Clearing all of
  localStorage signs the tester out.
- **Probe before calling it a bug.** A spinner that never ends might be a slow
  query, a client bug, or a policy. In round 3, a probe as the tagged user
  showed the 406 from PostgREST, and querying the table as that user in SQL
  (`set role authenticated` plus `request.jwt.claim.sub`) showed it was RLS.
- **Back recovery**: when a tester needs the nav from a screen without one,
  the flow tries the screen's back arrow first, then the nav, and records a
  `WORKAROUND`. Also open some screens cold (`page.goto` in a new tab) to see
  what a shared link gives. That's how the dead back arrows were found.

Personas are *simulated*: the script performs the steps, then the notes are
written by reading the screenshots and DOM in character. Be honest about what
a real person would notice; don't invent problems the screenshots don't show,
and verify every reported problem against the code before calling it a bug.

## 4. Scoring

Each tester scores 1–10 overall plus per flow (sign-up, log, feed, friends):

| Score | Meaning |
|---|---|
| 9–10 | Would recommend; no friction |
| 7–8 | Fine; small annoyances |
| 5–6 | Got through, but confused or slowed down |
| 3–4 | Needed a workaround or nearly gave up |
| 1–2 | Blocked |

Round score = mean of overall scores. Report it next to the previous round's.

## 5. Triage

List every issue once, merged across testers, with: who hit it, flow,
severity (blocker / confusing / polish), evidence (screenshot + code ref).
Rank by severity, then by number of testers who hit it. Fix the top issues
that fit in a round (aim for 3–6); defer the rest explicitly in the report.

## 6. Fix, verify, ship

- Fix in the app code; add/adjust jest tests where the logic is testable.
- A database permission fix gets a migration *and* a SQL test in
  `supabase/tests/` covering who should and shouldn't now see the data. Include
  the block case and a signed-out user. `supabase/tests/run.sh` runs them; with
  the local Supabase stack up, run it inside the DB container
  (`docker cp supabase <db container>:/tmp/suds`, then
  `docker exec -e PGUSER=supabase_admin -e PGHOST=127.0.0.1 -e PGPASSWORD=postgres <db container> bash /tmp/suds/tests/run.sh`).
  Then run `npm run db:types` and commit `src/types/database.generated.ts`:
  CI fails if the generated types don't match the migrations (round 3 missed
  this for a new function). It needs a local Postgres 16 with PostGIS, e.g.
  `PGHOST=localhost PGUSER=postgres PGPASSWORD=postgres npm run db:types`.
  Flag the policy change in the PR for review.
- `npm run typecheck && npm test` must pass.
- Write `verify-roundN.js`: one targeted check per fix, printing a JSON
  object of results, on a fresh build and a fresh database.
- **Re-run every earlier round's verify script too.** Fixes can regress
  things: round 1's nav fix (`role="link"` on a Pressable) broke Enter on
  links, and only round 2's keyboard tester caught it.
- Re-run the whole round's script on a fresh database against the fixed build,
  and report those "after fixes" scores next to the round score. The round
  score itself stays the pre-fix one, so rounds compare like with like.
- Branch per round from the previous round's branch (stacked PRs) so round 2
  is tested on round 1's fixes. A bug found in an earlier round's fix goes on
  *that* round's branch (and PR), then gets merged forward.
- Commit the report, fixes and scripts. Open the PR with the score table,
  ranked issues, fixes, deferred items and verification. For a stacked PR,
  the base is the previous round's branch.
