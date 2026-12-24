// Targeted checks for each round-1 fix, on the production build.
const { chromium, startTester, h } = require('./harness');
const F = require('./flows');
const out = process.argv[2] || 'tester-shots/verify-round1';
const results = {};
(async () => {
  const b = await chromium.launch();
  // 1. Keyboard: Space toggles checkboxes, a11y tree has roles/labels.
  {
    const page = await (await b.newContext({ viewport: { width: 640, height: 450 } })).newPage();
    await page.goto('http://localhost:8081/sign-up', { waitUntil: 'networkidle' });
    await page.getByPlaceholder('you@example.com').focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    results.spaceTogglesCheckbox = await page.getByRole('checkbox', { name: /legal drinking age/ }).getAttribute('aria-checked');
    results.signupTree = (await page.locator('body').ariaSnapshot()).split('\n').filter(l => /textbox|checkbox|button "Create/.test(l));
  }
  // 2-6: full new-user flow per viewport.
  const P = require('./personas')(91);
  for (const [id, vp] of [['phone360', { width: 360, height: 740 }], ['zoom200', { width: 640, height: 450 }]]) {
    const p = { ...P.jess, id, viewport: vp, email: `${id}.${Date.now()}@example.com`, username: `${id}_${Date.now() % 100000}`, tryEmptyStep2: true };
    const t = await startTester(b, p, `${out}/${id}`);
    const { page, step } = t;
    await F.signUp(t, p);
    const s1 = await step('onboarding prefill', async () => page.getByPlaceholder('Your full name').inputValue());
    results[id + '.prefilledName'] = s1.result;
    await step('continue with empty name', () => h.tap(page, 'Continue'));
    results[id + '.emptyNameError'] = (await page.getByRole('alert').allInnerTexts().catch(() => [])).join(' ');
    await F.onboard(t, p);
    results[id + '.step2EmptyError'] = t.log.steps.find(s => s.name === 'onboarding step 2 submit empty')?.text.match(/Please add[^|]*/)?.[0];
    results[id + '.onboarded'] = page.url();
    results[id + '.pageScrollsSideways'] = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    for (const label of ['Feed', 'Map', 'Search']) {
      const l = page.getByRole('link', { name: label, exact: true }).first();
      results[`${id}.nav.${label}.hittable`] = await h.hittable(l);
    }
    await page.getByRole('link', { name: 'Search', exact: true }).first().click();
    await page.waitForTimeout(800);
    results[id + '.searchViaNav'] = page.url();
    // Keyboard: Enter on a focused nav link must navigate too (a role="link"
    // without an href silently didn't).
    await page.getByRole('link', { name: 'Feed', exact: true }).first().focus();
    await page.keyboard.press('Enter'); await page.waitForTimeout(800);
    results[id + '.feedViaKeyboardEnter'] = page.url();
    // stale-cache bug: reload on /log right after onboarding
    await page.goto(t.APP + '/log', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
    results[id + '.reloadOnLogStays'] = page.url();
    await page.screenshot({ path: `${out}/${id}-log.png` });
    await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${id}-feed.png` });
    t.save(); await t.ctx.close();
  }
  console.log(JSON.stringify(results, null, 2));
  await b.close();
})();
