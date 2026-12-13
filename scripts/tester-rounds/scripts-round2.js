// Round 2 persona scripts. Same core four as round 1 (so scores compare), each
// going one step deeper now that round 1's blockers are fixed, plus Dev (new):
// private account, follow requests, edit profile, sign out and back in.
const { h } = require('./harness');
const F = require('./flows');

module.exports = (P) => ({
  // dev first (so others can request to follow a private account), then the
  // core four, then dev returns to handle requests and marcus checks the result.
  order: ['dev', 'marcus', 'priya', 'jess', 'sam', 'dev-2', 'marcus-2'],

  async dev(t, p) {
    const { page, step } = t;
    await F.signUp(t, p); await F.onboard(t, p);
    await F.logDrink(t, { entry: 'url', label: 'a lager after work', type: 'Beer', brand: 'Stella Artois' });
    await step('open own profile from the account menu', async () => {
      await page.getByRole('button', { name: 'Account menu' }).click();
      await h.tap(page, 'Profile');
      await page.waitForURL(/profile/);
    });
    await step('look for settings (icon buttons in the profile header)', async () => {
      const unlabelled = await page.evaluate(() => [...document.querySelectorAll('[role=button],[tabindex="0"]')].filter(e => !e.getAttribute('aria-label') && !e.innerText.trim()).length);
      await h.icon(page, 'settings-outline').click();
      await page.waitForURL(/settings/);
      return { unlabelledIconButtonsOnProfile: unlabelled };
    });
    // The switch in the row that says "Private Account" (there are several).
    const privateSwitch = () => page.locator('div').filter({ hasText: 'Private Account' }).filter({ has: page.getByRole('switch') }).last().getByRole('switch');
    await step('turn on Private Account', async () => {
      const sw = privateSwitch();
      await sw.click(); await page.waitForTimeout(1200);
      return { checked: await sw.isChecked() };
    });
    await step('reload: is it still private?', async () => {
      await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
      return { checked: await privateSwitch().isChecked() };
    });
    await step('try switching back to public', async () => {
      // Dev means it: he answers OK to any confirm the browser shows.
      const sw = privateSwitch();
      const seen = t.dialogs.seen.length;
      t.dialogs.accept = true;
      await sw.click(); await page.waitForTimeout(1500);
      t.dialogs.accept = false;
      return {
        checkedAfterTap: await sw.isChecked(),
        confirmShown: t.dialogs.seen.slice(seen)[0] ?? (await h.visible(page, 'Switch to public?')),
      };
    });
    await step('reload: what stuck?', async () => {
      await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
      const sw = privateSwitch();
      const checked = await sw.isChecked();
      if (!checked) { await sw.click(); await page.waitForTimeout(1200); } // back to private for the request test
      return { privateAfterReload: checked };
    });
    await step('edit profile: change display name', async () => {
      await page.goto(t.APP + '/profile', { waitUntil: 'networkidle' });
      await h.icon(page, 'pencil-sharp').click();
      await page.waitForURL(/edit/);
      await page.getByPlaceholder('Your name').fill('Dev K.');
      await page.getByRole('button', { name: 'Save Changes' }).click();
      await page.waitForTimeout(2000);
      return page.url();
    });
    await step('reload profile: new name shown straight away?', async () => {
      await page.goto(t.APP + '/profile', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(400);
      const early = await page.getByText('Dev K.', { exact: true }).count();
      await page.waitForTimeout(2000);
      return { newNameWithin400ms: early > 0, newNameAfter2s: await page.getByText('Dev K.', { exact: true }).count() > 0 };
    });
    await step('sign out from the account menu', async () => {
      await page.getByRole('button', { name: 'Account menu' }).click();
      await h.tap(page, 'Sign Out');
      await page.waitForTimeout(2000);
      return page.url();
    });
  },

  async marcus(t, p) {
    const { page, step } = t;
    await F.signUp(t, p); await F.onboard(t, p);
    await F.logDrink(t, { entry: 'empty-feed-button', label: 'a stout, picked from brand suggestions', type: 'Beer', brand: 'Guinn', brandPick: 'Guinness', qty: 1, rating: 9 });
    await step('did the brand autocomplete to "Guinness"?', async () => (await page.innerText('body')).includes('Guinness'));
    await F.findAndFollow(t, { username: P.dev.username, query: 'dev', display: 'Dev K.' });
    await step('what does a private profile look like?', async () => (await page.innerText('body')).replace(/\s*\n\s*/g, ' | ').slice(0, 400));
    await F.feed(t, 'own drink');
    await F.openDrinkBy(t, 'Marcus Bell');
    await F.comment(t, 'Best pint in town, come by');
  },

  async priya(t, p) {
    const { page, step } = t;
    await F.signUp(t, p); await F.onboard(t, p);
    await F.findAndFollow(t, { username: P.marcus.username, query: 'marcus', display: P.marcus.display });
    await F.feed(t, "after following marcus: his stout should be here");
    await step('like marcus\'s drink', () => h.icon(page, 'heart-outline').first().click());
    await F.openDrinkBy(t, 'Marcus Bell');
    await F.comment(t, 'Saving this for my day off');
    await F.logDrink(t, { entry: 'url', label: 'glass of wine after a shift', type: 'Wine', name: 'Pinot Noir', notes: 'One glass after a 12h shift', rating: 7 });
    await step('check own stats on profile', async () => {
      await page.getByRole('button', { name: 'Account menu' }).click();
      await h.tap(page, 'Profile'); await page.waitForTimeout(1500);
      return (await page.innerText('body')).replace(/\s*\n\s*/g, ' | ').slice(0, 500);
    });
  },

  async jess(t, p) {
    const { page, step } = t;
    await F.signUp(t, p); await F.onboard(t, p);
    await F.findAndFollow(t, { username: P.priya.username, query: 'priya', display: P.priya.display });
    await F.findAndFollow(t, { username: P.marcus.username, query: 'Marcus', display: P.marcus.display });
    await F.findAndFollow(t, { username: P.dev.username, query: 'dev', display: 'Dev K.' });
    await F.feed(t, 'after following three people');
    await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' });
    await step('start a night out', () => h.tap(page, 'Start a Night Out'));
    await step('name it and go', async () => { await page.getByPlaceholder('e.g. "Friday at The Crown"').fill('Thursday trivia'); await h.tap(page, "Let's go 🌙"); });
    await F.logDrink(t, { entry: 'url', label: 'vodka soda', type: 'Cocktail', name: 'Vodka soda' });
    await step('second round from the night-out card', async () => {
      await page.getByText('+ Log a Drink', { exact: true }).first().click();
      await page.waitForURL(/log/);
    });
    await step('fill second drink', () => h.fill(page, 'e.g. IPA, Old Fashioned', 'Tequila shot'));
    await step('Log It', () => h.tap(page, 'Log It'));
    await page.waitForTimeout(1500);
    await step('end the night out', async () => {
      await page.getByText('End Night Out', { exact: true }).first().click();
      await page.waitForTimeout(1500);
      return { stillActive: await h.visible(page, 'Night out in progress') };
    });
  },

  async sam(t, p) {
    const { page, step } = t;
    await step('sign up with the keyboard only', async () => {
      await page.goto(t.APP + '/sign-up', { waitUntil: 'networkidle' });
      await page.getByPlaceholder('you@example.com').focus();
      await page.keyboard.type(p.email); await page.keyboard.press('Tab');
      await page.keyboard.type(p.username); await page.keyboard.press('Tab');
      await page.keyboard.type(p.password); await page.keyboard.press('Tab');
      await page.keyboard.press('Space'); await page.keyboard.press('Tab'); await page.keyboard.press('Space');
      for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
      const focus = await page.evaluate(() => document.activeElement.innerText.slice(0, 40));
      await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
      return { focusedBeforeSubmit: focus, submitted: await h.visible(page, 'Check your email!') };
    });
    const { confirmLink } = require('./harness');
    const mail = await confirmLink(p.email);
    await step('open confirmation email link', () => page.goto(mail.link, { waitUntil: 'networkidle' }));
    await F.onboard(t, p);
    await step('reach Search from the nav with the keyboard', async () => {
      await page.getByRole('link', { name: 'Search' }).focus();
      await page.keyboard.press('Enter'); await page.waitForURL(/search/, { timeout: 4000 });
      await page.keyboard.press('Tab');
      return await page.evaluate(() => `${document.activeElement.tagName} ${document.activeElement.getAttribute('aria-label') || document.activeElement.getAttribute('placeholder')}`);
    });
    await step(`type and follow ${P.jess.username} with the keyboard`, async () => {
      await page.getByPlaceholder('People, places, drinks').focus();
      await page.keyboard.type(P.jess.username); await page.waitForTimeout(1500);
      const follow = page.getByRole('button', { name: 'Follow', exact: true }).first();
      await follow.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(1000);
      return { followButtonNow: await page.getByRole('button', { name: /Following|Requested/ }).count() };
    });
    await F.logDrink(t, { entry: 'url', label: 'one whisky', type: 'Spirit', name: 'Lagavulin 16', rating: 9 });
    await F.feed(t, 'with jess');
    await step('accessibility tree of the feed', async () => (await page.locator('body').ariaSnapshot()).slice(0, 3000));
    await step('accessibility tree of the log form', async () => {
      await page.goto(t.APP + '/log', { waitUntil: 'networkidle' });
      return (await page.locator('body').ariaSnapshot()).slice(0, 3000);
    });
  },

  async 'dev-2'(t, p) {
    const { page, step } = t;
    await F.signIn(t, p);
    await step('check notifications for follow requests', async () => {
      await page.getByRole('button', { name: /Notifications/ }).first().click();
      await page.waitForURL(/notifications/);
      return (await page.innerText('body')).replace(/\s*\n\s*/g, ' | ').slice(0, 500);
    });
    await step('open pending requests', async () => {
      await page.getByText(/pending request/).first().click();
      await page.waitForURL(/requests/);
      return (await page.innerText('body')).replace(/\s*\n\s*/g, ' | ').slice(0, 500);
    });
    await step('accept marcus', async () => {
      const row = page.locator('div', { hasText: '@' + P.marcus.username }).filter({ has: page.getByText('Accept', { exact: true }) }).last();
      await row.getByText('Accept', { exact: true }).click(); await page.waitForTimeout(1200);
    });
    await step('decline jess', async () => {
      const row = page.locator('div', { hasText: '@' + P.jess.username }).filter({ has: page.getByText('Decline', { exact: true }) }).last();
      await row.getByText('Decline', { exact: true }).click(); await page.waitForTimeout(1200);
      return (await page.innerText('body')).replace(/\s*\n\s*/g, ' | ').slice(0, 300);
    });
  },

  async 'marcus-2'(t, p) {
    const { page, step } = t;
    await F.signIn(t, p);
    await F.feed(t, "after dev accepted: dev's lager should be here");
    await step("is Dev's drink in the feed?", async () => ({ devVisible: await h.visible(page, 'Dev K.'), stella: await h.visible(page, 'Stella Artois') }));
  },
});
