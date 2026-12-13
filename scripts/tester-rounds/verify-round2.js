// Targeted checks for each round-2 fix, on the production build.
// Run against a fresh DB (see METHOD.md); prints a JSON object of results.
const { chromium, startTester, h } = require('./harness');
const F = require('./flows');
const out = process.argv[2] || 'tester-shots/verify-round2';
const results = {};

(async () => {
  const b = await chromium.launch();
  const P = require('./personas')(92);
  const stamp = Date.now() % 100000;
  const p = { ...P.dev, id: 'v2', email: `v2.${stamp}@example.com`, username: `v2_${stamp}` };
  const t = await startTester(b, p, `${out}/v2`);
  const { page } = t;

  // The harness answers browser dialogs; t.dialogs.accept says how.
  t.dialogs.accept = true;
  let prefConflicts = 0;
  page.on('response', (r) => { if (r.url().includes('notification_preferences') && r.status() === 409) prefConflicts++; });

  await F.signUp(t, p);
  await F.onboard(t, p);

  // 1. Private -> public on web asks first, and acts on the answer.
  await page.goto(t.APP + '/user/settings', { waitUntil: 'networkidle' });
  const sw = page.locator('div').filter({ hasText: 'Private Account' }).filter({ has: page.getByRole('switch') }).last().getByRole('switch');
  await sw.click(); await page.waitForTimeout(1200);
  results.privateOn = await sw.isChecked();
  t.dialogs.accept = false;
  await sw.click(); await page.waitForTimeout(1200);
  results.cancelKeepsPrivate = await sw.isChecked();
  t.dialogs.accept = true;
  await sw.click(); await page.waitForTimeout(1500);
  results.confirmMakesPublic = !(await sw.isChecked());
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  results.publicAfterReload = !(await sw.isChecked());
  results.dialogsSeen = [...t.dialogs.seen];
  results.settingsBackLabelled = await page.getByRole('button', { name: 'Back' }).count() > 0;

  // 2. Log form: names, roles, Space on a type tile, no stray keyboard toolbar.
  await page.goto(t.APP + '/log', { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
  results.logTree = (await page.locator('body').ariaSnapshot())
    .split('\n')
    .filter((l) => /textbox|radio|button "(Rating|Quantity|Started|Add end)/.test(l))
    .map((l) => l.trim());
  const wine = page.getByRole('radio', { name: 'Wine' });
  await wine.focus(); await page.keyboard.press('Space'); await page.waitForTimeout(300);
  results.spaceSelectsType = await wine.getAttribute('aria-checked');
  results.keyboardToolbarShown = await page.getByText('Done', { exact: true }).count() > 0;

  // 3. Log a drink, then comment on it with Enter (Shift+Enter = newline).
  await F.logDrink(t, { entry: 'url', label: 'verify wine', type: 'Wine', name: 'Pinot Noir' });
  await page.goto(t.APP + '/profile', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  results.profileButtons = await Promise.all(['Edit profile', 'Settings', 'Sign out']
    .map(async (n) => `${n}: ${await page.getByRole('button', { name: n }).count()}`));
  await page.getByRole('tab', { name: 'Activities' }).click().catch(() => {});
  await page.getByText('Pinot Noir').first().click(); await page.waitForTimeout(1500);
  const drinkUrl = page.url();
  results.drinkUrl = drinkUrl;
  const box = page.getByRole('textbox', { name: 'Comment' });
  await box.click();
  await page.keyboard.type('first line');
  await page.keyboard.press('Shift+Enter');
  await page.keyboard.type('second line');
  results.shiftEnterKeepsText = (await box.inputValue()) === 'first line\nsecond line';
  await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
  results.enterSendsComment = (await box.inputValue()) === '' && (await page.getByText(/second line/).count()) > 0;
  results.sendButtonHasRole = await page.getByRole('button', { name: 'Send comment' }).count() > 0;

  // 4. Screens opened with no history: Back goes to the feed, not nowhere.
  for (const [name, path] of [['drink', new URL(drinkUrl).pathname], ['notifications', '/notifications'], ['settings', '/user/settings']]) {
    const fresh = await t.ctx.newPage();
    await fresh.goto(t.APP + path, { waitUntil: 'networkidle' }); await fresh.waitForTimeout(1500);
    await fresh.getByRole('button', { name: 'Back' }).first().click(); await fresh.waitForTimeout(1500);
    results[`deepLinkBack.${name}`] = new URL(fresh.url()).pathname;
    await fresh.close();
  }

  results.notificationPrefConflicts = prefConflicts;
  await page.screenshot({ path: `${out}/v2-end.png` });
  t.save(); await t.ctx.close();
  console.log(JSON.stringify(results, null, 2));
  await b.close();
})();
