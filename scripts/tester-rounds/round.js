// Runs one simulated tester round against a running app (see docs/tester-rounds/METHOD.md).
//   STAMP=<unique> node scripts/tester-rounds/round.js <round> <outDir> [personaIds...]
// Each persona's steps, screenshots and log.json land in <outDir>/<persona>/.
const { chromium, startTester, h } = require('./harness');
const F = require('./flows');
const fs = require('fs');
const round = +process.argv[2]; const out = process.argv[3];
const P = require('./personas')(round);
const only = process.argv.slice(4);
const state = fs.existsSync(`${out}/state.json`) ? require(`${out}/state.json`) : {};

const scripts = {
  async marcus(t, p) {
    await F.signUp(t, p); await F.onboard(t, p);
    await F.feed(t, 'first look');
    await F.logDrink(t, { entry: 'empty-feed-button', label: '2 pints of his own IPA', type: 'Beer', brand: 'Bell Street Brewing', name: 'Hazy IPA', qty: 2, rating: 8 });
    await F.feed(t, 'see own drink');
  },
  async priya(t, p) {
    await F.signUp(t, p); await F.onboard(t, p);
    await F.feed(t, 'first look');
    await F.findAndFollow(t, { username: P.marcus.username, query: 'marcus', display: P.marcus.display });
    await F.feed(t, 'after following marcus');
    await F.logDrink(t, { entry: 'url', label: 'glass of wine after a shift', type: 'Wine', name: 'Pinot Noir', notes: 'One glass after a 12h shift', rating: 7 });
    await F.feed(t, 'see own drink');
  },
  async jess(t, p) {
    await F.signUp(t, p); await F.onboard(t, p);
    await F.feed(t, 'first look');
    await F.findAndFollow(t, { username: P.priya.username, query: 'priya', display: P.priya.display });
    await F.findAndFollow(t, { username: P.marcus.username, query: 'Marcus', display: P.marcus.display });
    await F.feed(t, 'after following two people');
    const { page, step } = t;
    await step('like the first drink in feed', async () => {
      const labelled = await page.locator('[aria-label*="like" i]').count();
      await h.icon(page, 'heart-outline').click();
      return { labelledLikeButtons: labelled };
    });
    await step('comment on the first drink', async () => {
      const labelled = await page.locator('[aria-label*="comment" i]').count();
      await h.icon(page, 'chatbubble-outline').click();
      await page.waitForTimeout(800);
      return { labelledCommentButtons: labelled };
    });
    await step('type and send a comment', async () => {
      const box = page.locator('textarea, input[placeholder*="omment" i]').last();
      await box.fill('cheers!! 🍻'); await page.keyboard.press('Enter'); await page.waitForTimeout(1000);
    });
    await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' });
    await step('start a night out', () => h.tap(page, 'Start a Night Out'));
    await step('name it and go', async () => { await page.getByPlaceholder('e.g. "Friday at The Crown"').fill('Thursday trivia'); await h.tap(page, "Let's go 🌙"); });
    await F.logDrink(t, { entry: 'url', label: 'vodka soda at trivia', type: 'Cocktail', name: 'Vodka soda' });
    await F.feed(t, 'during night out');
  },
  async sam(t, p) {
    const { page, step } = t;
    await step('land on sign-up and Tab through the form', async () => {
      await page.goto(t.APP + '/sign-up', { waitUntil: 'networkidle' });
      const stops = [];
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press('Tab');
        stops.push(await page.evaluate(() => { const e = document.activeElement; return `${e.tagName.toLowerCase()}${e.getAttribute('role') ? '[' + e.getAttribute('role') + ']' : ''} "${(e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.innerText || '').slice(0, 40).replace(/\n/g, ' ')}"${e.getAttribute('aria-checked') ? ' checked=' + e.getAttribute('aria-checked') : ''}`; }));
      }
      return stops;
    });
    await step('accessibility tree of sign-up', async () => {
      const snap = await page.locator('body').ariaSnapshot();
      return snap.slice(0, 2500);
    });
    // Then do the flow with keyboard where possible.
    await step('sign up with keyboard (Space on checkboxes, as expected)', async () => {
      await page.getByPlaceholder('you@example.com').focus();
      await page.keyboard.type(p.email); await page.keyboard.press('Tab');
      await page.keyboard.type(p.username); await page.keyboard.press('Tab');
      await page.keyboard.type(p.password); await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      const ticked = await h.icon(page, 'checkmark').count();
      return { checkboxTickedBySpace: ticked > 0 };
    });
    await step('notice nothing ticked; try Enter instead', async () => {
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
      const ticked = await h.icon(page, 'checkmark').count();
      // Tab past the two inline links to the button.
      for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
      const focus = await page.evaluate(() => document.activeElement.innerText.slice(0, 40));
      await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
      return { tickedAfterEnter: ticked, focusedBeforeSubmit: focus, submitted: await h.visible(page, 'Check your email!') };
    });
    const { confirmLink } = require('./harness');
    const mail = await confirmLink(p.email);
    await step('open confirmation email link', () => page.goto(mail.link, { waitUntil: 'networkidle' }));
    await F.onboard(t, p);
    await F.feed(t, 'first look');
    await F.logDrink(t, { entry: 'url', label: 'one whisky', type: 'Spirit', name: 'Lagavulin 16', rating: 9 });
    await F.findAndFollow(t, { username: P.jess.username, query: P.jess.username, display: P.jess.display });
    await F.feed(t, 'after following jess');
    await step('accessibility tree of feed', async () => (await page.locator('body').ariaSnapshot()).slice(0, 2500));
  },
};

(async () => {
  const b = await chromium.launch();
  for (const id of (only.length ? only : ['marcus', 'priya', 'jess', 'sam'])) {
    const t = await startTester(b, P[id], `${out}/${id}`);
    try { await scripts[id](t, P[id]); } catch (e) { console.log(id, 'ABORTED', e.message.split('\n')[0]); t.log.aborted = e.message; }
    t.save(); await t.ctx.close();
  }
  await b.close();
})();
