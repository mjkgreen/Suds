// Round 3 persona scripts. Round 2's five testers each go one step deeper, and
// Tomás (new) hosts a night out: invites people, shares an invite link, tags
// and @mentions friends, fixes a typo in his post. Later visits (`-2`) act on
// what the others did in the meantime.
const { h } = require('./harness');
const F = require('./flows');

const text = async (page, n = 500) => (await page.innerText('body')).replace(/\s*\n\s*/g, ' | ').slice(0, n);
// Set by Tomás, used by Jess: the night-out invite link he shared.
const shared = {};

module.exports = (P) => ({
  order: ['dev', 'marcus', 'priya', 'jess', 'tomas', 'jess-2', 'priya-2', 'sam', 'dev-2'],

  async dev(t, p) {
    await F.signUp(t, p); await F.onboard(t, p);
    await F.logDrink(t, { entry: 'url', label: 'a lager after work', type: 'Beer', brand: 'Stella Artois' });
  },

  // Desktop. Follows Dev, then tries to report Dev's post (the "…" menu).
  async marcus(t, p) {
    const { page, step } = t;
    await F.signUp(t, p); await F.onboard(t, p);
    await step('log form: can the Rating button be clicked without scrolling?', async () => {
      await page.goto(t.APP + '/log', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
      const rating = page.getByRole('button', { name: /^Rating:/ }).first();
      return { ratingHittable: await h.hittable(rating), quantityHittable: await h.hittable(page.getByRole('button', { name: /^Quantity:/ }).first()) };
    });
    await F.logDrink(t, { entry: 'url', label: 'a stout', type: 'Beer', brand: 'Guinn', brandPick: 'Guinness', rating: 9 });
    await F.findAndFollow(t, { username: P.dev.username, query: 'dev', display: P.dev.display });
    await step("open Dev's lager from his profile", async () => {
      await page.getByText('Stella Artois').filter({ visible: true }).first().click(); await page.waitForURL(/drink\//);
      return await text(page, 300);
    });
    await step('open the "…" menu on Dev\'s drink to report it', async () => {
      const seen = t.dialogs.seen.length;
      await h.icon(page, 'ellipsis-horizontal').first().click(); await page.waitForTimeout(1200);
      return {
        menuShown: (await h.visible(page, 'Report Post')) || t.dialogs.seen.length > seen,
        dialogs: t.dialogs.seen.slice(seen),
      };
    });
    await step('try to pick "Report Post"', async () => {
      const item = page.getByText('Report Post', { exact: true }).first();
      if (!(await item.isVisible().catch(() => false))) return 'BLOCKED: no menu appeared, nothing to pick';
      await item.click(); await page.waitForTimeout(800);
      await page.getByText('Spam', { exact: true }).first().click(); await page.waitForTimeout(1200);
      // On web the confirmation is a browser alert, recorded in t.dialogs.
      return { reportConfirmed: (await h.visible(page, 'Report submitted')) || t.dialogs.seen.some((d) => /Report submitted/.test(d)) };
    });
  },

  // Phone, metric. Logs with the wrong rating, then fixes it; sets a weekly limit.
  async priya(t, p) {
    const { page, step } = t;
    await F.signUp(t, p); await F.onboard(t, p);
    await F.findAndFollow(t, { username: P.marcus.username, query: 'marcus', display: P.marcus.display });
    await F.logDrink(t, { entry: 'url', label: 'wine, rated 5 by mistake', type: 'Wine', name: 'Pinot Noir', rating: 5 });
    await step('find own drink to fix the rating', async () => {
      await page.goto(t.APP + '/profile', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
      await page.getByRole('tab', { name: 'Activities' }).click().catch(() => {});
      await page.waitForTimeout(800);
      await page.getByText('Pinot Noir').first().click(); await page.waitForURL(/drink\//);
    });
    await step('tap edit (pencil)', async () => {
      const named = page.getByRole('button', { name: /edit/i });
      const how = (await named.count()) ? 'by name' : 'WORKAROUND: unlabelled icon; guessed the pencil';
      await ((await named.count()) ? named.first() : h.icon(page, 'pencil-outline').first()).click();
      await page.waitForURL(/drink\/edit/);
      return how;
    });
    await step('change rating to 7 and save', async () => {
      await page.getByRole('button', { name: /^Rating:/ }).first().click();
      await page.getByText('7 / 10', { exact: true }).last().click();
      await page.waitForTimeout(400);
      const save = page.getByRole('button', { name: /Save/ }).first();
      await save.click(); await page.waitForTimeout(2000);
      return page.url();
    });
    await step('does the drink now say 7/10?', async () => ({ sevenShown: await h.visible(page, '7/10'), page: await text(page, 300) }));
    await step('set a weekly limit of 10', async () => {
      await page.goto(t.APP + '/profile', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
      await page.getByText('Set Limit', { exact: true }).first().click();
      await page.getByPlaceholder('e.g. 14').fill('10');
      await page.getByText('Save', { exact: true }).first().click(); await page.waitForTimeout(1500);
      return { shows: await text(page, 600) };
    });
  },

  async jess(t, p) {
    await F.signUp(t, p); await F.onboard(t, p);
    await F.findAndFollow(t, { username: P.priya.username, query: 'priya', display: P.priya.display });
    await F.findAndFollow(t, { username: P.marcus.username, query: 'marcus', display: P.marcus.display });
  },

  // iPad. Hosts the night out.
  async tomas(t, p) {
    const { page, step } = t;
    await F.signUp(t, p); await F.onboard(t, p);
    await F.findAndFollow(t, { username: P.priya.username, query: 'priya', display: P.priya.display });
    await F.findAndFollow(t, { username: P.jess.username, query: 'jess', display: P.jess.display });
    await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' });
    await step('start a night out', () => h.tap(page, 'Start a Night Out'));
    await step('name it and go', async () => {
      await page.getByPlaceholder('e.g. "Friday at The Crown"').fill("Tomás's birthday");
      await h.tap(page, "Let's go 🌙"); await page.waitForTimeout(1500);
    });
    await step('invite friends from the night-out banner', async () => {
      const named = page.getByRole('button', { name: /invite/i });
      const how = (await named.count()) ? 'by name' : 'WORKAROUND: unlabelled icon; guessed the person-plus';
      await ((await named.count()) ? named.first() : h.icon(page, 'person-add-outline').first()).click();
      await page.waitForTimeout(1000);
      return { how, sheet: await text(page, 400) };
    });
    for (const who of [P.priya, P.jess]) {
      await step(`invite ${who.display}`, async () => {
        const before = await page.getByText('Invited', { exact: true }).filter({ visible: true }).count();
        const row = page.locator('div', { hasText: who.display }).filter({ has: page.getByText('Invite', { exact: true }) }).last();
        await row.getByText('Invite', { exact: true }).first().click(); await page.waitForTimeout(1000);
        return { nowInvited: (await page.getByText('Invited', { exact: true }).filter({ visible: true }).count()) > before };
      });
    }
    await step('share an invite link from the sheet', async () => {
      const seen = t.dialogs.seen.length;
      await page.getByText('Share invite link', { exact: true }).filter({ visible: true }).first().click(); await page.waitForTimeout(2500);
      const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
      shared.inviteLink = /\/invite\//.test(clip) ? clip : null;
      return { dialogs: t.dialogs.seen.slice(seen), clipboard: clip };
    });
    await step('close the invite sheet', async () => {
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      const close = page.getByRole('button', { name: /close|done/i }).first();
      if (await h.visible(page, 'Invite to Session') && await close.count()) await close.click();
      if (await h.visible(page, 'Invite to Session')) { await h.icon(page, 'close').first().click(); return 'WORKAROUND: Escape did nothing; found the X'; }
    });
    await step('log a drink, tagging Priya and @mentioning Jess', async () => {
      await page.goto(t.APP + '/log', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
      await page.getByRole('radio', { name: 'Cocktail' }).click();
      await h.fill(page, 'e.g. IPA, Old Fashioned', 'Margarita');
      await page.keyboard.press('Escape');
      await page.getByText('Tag people', { exact: true }).first().click(); await page.waitForTimeout(600);
      await page.getByPlaceholder('Search people').fill('priya'); await page.waitForTimeout(1500);
      await page.getByText(P.priya.display).last().click(); await page.waitForTimeout(400);
      await page.getByText('Done', { exact: true }).last().click(); await page.waitForTimeout(400);
      const notes = page.getByRole('textbox', { name: 'Notes' });
      await notes.click(); await page.keyboard.type('Birthday round! @jess'); await page.waitForTimeout(1500);
      const suggestion = page.getByRole('button', { name: `Mention @${P.jess.username}` });
      const picked = await suggestion.count() > 0;
      if (picked) await suggestion.click();
      await page.keyboard.type(' get here');
      return { mentionSuggested: picked, notes: await notes.inputValue(), tagged: await h.visible(page, '@' + P.priya.username) };
    });
    await step('Log It', async () => { await h.tap(page, 'Log It'); await page.waitForTimeout(2000); return page.url(); });
    await step('oops: open the margarita to fix a typo', async () => {
      await page.goto(t.APP + '/profile', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
      await page.getByRole('tab', { name: 'Activities' }).click().catch(() => {});
      await page.getByText('Margarita').first().click(); await page.waitForURL(/drink\//);
      return await text(page, 500);
    });
    await step('edit: rename to "Spicy Margarita"', async () => {
      const named = page.getByRole('button', { name: /edit/i });
      await ((await named.count()) ? named.first() : h.icon(page, 'pencil-outline').first()).click();
      await page.waitForURL(/drink\/edit/); await page.waitForTimeout(800);
      const name = page.getByRole('textbox', { name: 'Drink name' });
      await name.fill('Spicy Margarita'); await page.keyboard.press('Escape');
      return { tagsKept: await h.visible(page, '@' + P.priya.username), notesKept: await page.getByRole('textbox', { name: 'Notes' }).inputValue().catch(() => null) };
    });
    await step('save the edit', async () => {
      await page.getByRole('button', { name: /Save/ }).first().click(); await page.waitForTimeout(2000);
      return { url: page.url(), renamed: await h.visible(page, 'Spicy Margarita') };
    });
  },

  // Gets the invite (link and in-app), joins, logs a drink; then follows
  // someone from another person's Following list.
  async 'jess-2'(t, p) {
    const { page, step } = t;
    await F.signIn(t, p);
    await step('notifications: anything from Tomás?', async () => {
      await page.getByRole('button', { name: /Notifications/ }).first().click(); await page.waitForURL(/notifications/);
      return await text(page, 600);
    });
    await step('open the invite link Tomás shared', async () => {
      if (!shared.inviteLink) return 'SKIPPED: Tomás had no link to share';
      // Links carry the production domain; open the same path on the local build.
      await page.goto(t.APP + new URL(shared.inviteLink).pathname, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
      return { url: page.url(), page: await text(page, 500) };
    });
    await step('join the night out', async () => {
      if (!shared.inviteLink) {
        await page.getByText(/invited you to join/).first().click(); await page.waitForTimeout(1500);
      }
      for (const label of ['Join Night Out', 'Join', 'Join the night out', 'Accept', 'Join Session']) {
        const b = page.getByRole('button', { name: label, exact: true }).first();
        if (await b.count() && await b.isVisible()) { await b.click(); await page.waitForTimeout(2000); return { clicked: label, url: page.url() }; }
      }
      for (const label of ['Join Night Out', 'Join', 'Accept', 'Join Session']) {
        const b = page.getByText(label, { exact: true }).filter({ visible: true }).first();
        if (await b.count()) { await b.click(); await page.waitForTimeout(2000); return { clicked: `${label} (not a button to a screen reader)`, url: page.url() }; }
      }
      throw new Error(`no join button; page says: ${await text(page, 300)}`);
    });
    await F.logDrink(t, { entry: 'url', label: 'a shot for the birthday', type: 'Spirit', name: 'Tequila' });
    await step('is my drink part of his night out?', async () => {
      await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
      return await text(page, 700);
    });
    await step("open Marcus's profile, then his Following list", async () => {
      await page.goto(t.APP + '/search', { waitUntil: 'networkidle' });
      await page.getByPlaceholder('People, places, drinks').fill('marcus'); await page.waitForTimeout(1500);
      await page.getByText('@' + P.marcus.username, { exact: true }).first().click(); await page.waitForURL(/user\//);
      await page.getByText(/^\d+\s*Following$/).filter({ visible: true }).first().click(); await page.waitForURL(/following/);
      return await text(page, 400);
    });
    await step('follow Dev from that list', async () => {
      const inList = await page.getByText('Follow', { exact: true }).filter({ visible: true }).count();
      const how = inList ? 'Follow button in the list' : 'WORKAROUND: no Follow button in the list; opened his profile';
      if (inList) await page.getByText('Follow', { exact: true }).filter({ visible: true }).first().click();
      else {
        await page.getByText(P.dev.display, { exact: true }).filter({ visible: true }).first().click(); await page.waitForURL(/user\/[^/]+$/);
        await page.getByText('Follow', { exact: true }).filter({ visible: true }).first().click();
      }
      await page.waitForTimeout(1000);
      return { how, nowFollowing: await h.visible(page, 'Following') };
    });
  },

  // Sees she was tagged and invited; doesn't want the tag on her profile.
  async 'priya-2'(t, p) {
    const { page, step } = t;
    await F.signIn(t, p);
    await step('notifications', async () => {
      await page.getByRole('button', { name: /Notifications/ }).first().click(); await page.waitForURL(/notifications/);
      return await text(page, 800);
    });
    await step('open the post she was tagged in', async () => {
      await page.getByText(/tagged you/).first().click(); await page.waitForURL(/drink\//);
      return await text(page, 500);
    });
    await step('remove herself from the tags', async () => {
      await page.getByText('Remove me', { exact: true }).first().click(); await page.waitForTimeout(1500);
      return { stillTagged: await h.visible(page, 'Remove me') };
    });
  },

  // 200% zoom, keyboard only: a night out, the banner, the account menu.
  async sam(t, p) {
    const { page, step } = t;
    await F.signUp(t, p); await F.onboard(t, p);
    const focused = () => page.evaluate(() => {
      const e = document.activeElement;
      return `${e.getAttribute('role') || e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.innerText || e.getAttribute('placeholder') || '').trim().slice(0, 40)}"`;
    });
    await step('Tab to "Start a Night Out" and press Enter', async () => {
      await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
      const path = [];
      for (let i = 0; i < 15; i++) { await page.keyboard.press('Tab'); const f = await focused(); path.push(f); if (/Start a Night Out/.test(f)) break; }
      await page.keyboard.press('Enter'); await page.waitForTimeout(800);
      return { path, focusAfterOpening: await focused() };
    });
    await step('type a name, Tab to "Let\'s go", Enter; try Escape-free flow', async () => {
      const path = [];
      if (/input/.test(await focused())) await page.keyboard.type('Quiet one');
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab'); const f = await focused(); path.push(f);
        if (/Let's go/.test(f)) { await page.keyboard.press('Enter'); break; }
      }
      await page.waitForTimeout(1500);
      return { path, started: await h.visible(page, 'Quiet one') };
    });
    await step('accessibility tree of the night-out banner and card', async () => (await page.locator('body').ariaSnapshot()).split('\n').filter(l => /button|link/.test(l)).slice(0, 40).join('\n'));
    await step('open the account menu with the keyboard and reach Settings', async () => {
      const menu = page.getByRole('button', { name: 'Account menu' });
      await menu.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(600);
      const path = [];
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab'); const f = await focused(); path.push(f);
        if (/Settings/.test(f)) { await page.keyboard.press('Enter'); break; }
      }
      await page.waitForTimeout(1200);
      return { path, url: page.url() };
    });
    await step('end the night out with the keyboard (banner)', async () => {
      await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
      const path = [];
      for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); const f = await focused(); path.push(f); if (/\bEnd\b/i.test(f)) break; }
      await page.keyboard.press('Enter'); await page.waitForTimeout(400);
      const afterFirst = await focused();
      await page.keyboard.press('Enter'); await page.waitForTimeout(2000);
      return { path, afterFirstEnter: afterFirst, stillActive: await h.visible(page, 'Quiet one') };
    });
  },

  // Blocks Jess, deletes a drink, then deletes the account.
  async 'dev-2'(t, p) {
    const { page, step } = t;
    await F.signIn(t, p);
    await step("open Jess's profile (she followed me)", async () => {
      await page.goto(t.APP + '/search', { waitUntil: 'networkidle' });
      await page.getByPlaceholder('People, places, drinks').fill('jess'); await page.waitForTimeout(1500);
      await page.getByText('@' + P.jess.username, { exact: true }).first().click(); await page.waitForURL(/user\//);
    });
    await step('"…" menu → Block', async () => {
      const seen = t.dialogs.seen.length;
      await h.icon(page, 'ellipsis-horizontal').first().click(); await page.waitForTimeout(1200);
      const item = page.getByText('Block User', { exact: true }).first();
      if (!(await item.isVisible().catch(() => false))) return { blocked: false, note: 'BLOCKED: no menu appeared', dialogs: t.dialogs.seen.slice(seen) };
      t.dialogs.accept = true;
      await item.click(); await page.waitForTimeout(800);
      const confirm = page.getByRole('button', { name: 'Block', exact: true });
      if (await confirm.count()) await confirm.first().click();
      await page.waitForTimeout(1500);
      t.dialogs.accept = false;
      return { dialogs: t.dialogs.seen.slice(seen), page: await text(page, 300) };
    });
    await step('delete my lager', async () => {
      await page.goto(t.APP + '/profile', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
      await page.getByRole('tab', { name: 'Activities' }).click().catch(() => {});
      await page.getByText('Stella Artois').first().click(); await page.waitForURL(/drink\//);
      const named = page.getByRole('button', { name: /delete/i });
      await named.first().waitFor({ timeout: 8000 }).catch(() => {});
      const how = (await named.count()) ? 'by name' : 'WORKAROUND: unlabelled icon; guessed the bin';
      const seen = t.dialogs.seen.length;
      t.dialogs.accept = true;
      await ((await named.count()) ? named.first() : h.icon(page, 'trash-outline').first()).click();
      await page.waitForTimeout(2000);
      t.dialogs.accept = false;
      return { how, dialogs: t.dialogs.seen.slice(seen), url: page.url() };
    });
    await step('delete my account', async () => {
      await page.goto(t.APP + '/user/settings', { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
      await page.getByText('Delete Account', { exact: true }).first().click(); await page.waitForTimeout(600);
      await page.getByPlaceholder('Type "DELETE" to confirm').fill('DELETE');
      const btn = page.getByRole('button', { name: /Permanently Delete/i });
      const how = (await btn.count()) ? 'by role' : 'by text (not exposed as a button)';
      await ((await btn.count()) ? btn.first() : page.getByText('Permanently Delete Account', { exact: true }).first()).click();
      await page.waitForTimeout(3000);
      return { how, url: page.url(), page: await text(page, 300) };
    });
    await step('try to sign back in', async () => {
      await page.goto(t.APP + '/sign-in', { waitUntil: 'networkidle' });
      await h.fill(page, 'you@example.com', p.email);
      await page.locator('input[type=password]').fill(p.password);
      await page.getByRole('button', { name: 'Sign In', exact: true }).click(); await page.waitForTimeout(2500);
      return { url: page.url(), page: await text(page, 300) };
    });
  },
});
