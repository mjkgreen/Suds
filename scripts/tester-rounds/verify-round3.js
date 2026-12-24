// Targeted checks for each round-3 fix, on the production build and a fresh DB.
// Prints a JSON object of results.
const { chromium, startTester, h } = require('./harness');
const F = require('./flows');
const out = process.argv[2] || 'tester-shots/verify-round3';
const results = {};
const focused = (page) => page.evaluate(() => {
  const e = document.activeElement;
  return `${e.getAttribute('role') || e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.innerText || '').trim().slice(0, 40)}"`;
});

(async () => {
  const b = await chromium.launch();
  const P = require('./personas')(93);
  const stamp = Date.now() % 100000;
  const mk = (base, id) => ({ ...P[base], id, email: `${id}.${stamp}@example.com`, username: `${id}_${stamp}` });
  const host = mk('tomas', 'vhost'); const pal = mk('priya', 'vpal'); const fan = mk('jess', 'vfan');

  // Three accounts: host (posts, tags pal, mentions fan), pal and fan don't follow host.
  for (const p of [pal, fan, host]) {
    const t = await startTester(b, p, `${out}/${p.id}`);
    await F.signUp(t, p); await F.onboard(t, p);
    if (p === host) {
      const { page } = t;
      // Follow pal (so pal shows in the tag search's people results) and fan.
      for (const who of [pal, fan]) await F.findAndFollow(t, { username: who.username, query: who.username, display: who.display });
      await page.goto(t.APP + '/log', { waitUntil: 'networkidle' }); await page.waitForTimeout(800);
      await page.getByRole('radio', { name: 'Cocktail' }).click();
      await h.fill(page, 'e.g. IPA, Old Fashioned', 'Paloma'); await page.keyboard.press('Escape');
      await page.getByText('Tag people', { exact: true }).first().click();
      await page.getByPlaceholder('Search people').fill(pal.username); await page.waitForTimeout(1500);
      await page.getByText('@' + pal.username).last().click();
      await page.getByText('Done', { exact: true }).last().click();
      await page.getByRole('textbox', { name: 'Notes' }).fill(`see you there @${fan.username}`);
      await h.tap(page, 'Log It'); await page.waitForTimeout(2000);
      await page.goto(t.APP + '/profile', { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
      await page.getByRole('tab', { name: 'Activities' }).click();
      await page.getByText('Paloma').filter({ visible: true }).first().click(); await page.waitForURL(/drink\//);
      await page.getByRole('button', { name: 'Edit drink' }).waitFor({ timeout: 10000 }).catch(() => {});
      results.drinkUrl = new URL(page.url()).pathname;
      results.ownerHeaderButtons = await Promise.all(['Edit drink', 'Delete drink', 'Share'].map(async (n) => `${n}: ${await page.getByRole('button', { name: n }).count()}`));
      // Web nav on a stack screen.
      results.navOnDrinkPage = await page.getByRole('link', { name: 'Search', exact: true }).filter({ visible: true }).count() > 0;
      // Account menu items.
      await page.getByRole('button', { name: 'Account menu' }).click(); await page.waitForTimeout(400);
      results.accountMenuItems = await page.getByRole('menuitem').filter({ visible: true }).allInnerTexts();
      await page.keyboard.press('Escape');
      // Night-out banner controls.
      await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' });
      await h.tap(page, 'Start a Night Out'); await page.waitForTimeout(600);
      results.startDialog = {
        focus: await focused(page),
        named: await page.getByRole('dialog', { name: 'Start a Night Out' }).count(),
        inputLabel: await page.getByRole('textbox', { name: 'Night out name (optional)' }).count(),
      };
      // Tab through the dialog: every stop should be a named control.
      const stops = [];
      for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); stops.push(await focused(page)); }
      results.startDialog.tabStops = stops;
      await page.keyboard.press('Escape'); await page.waitForTimeout(500);
      results.startDialog.escapeCloses = (await page.getByRole('dialog', { name: 'Start a Night Out' }).count()) === 0;
      await h.tap(page, 'Start a Night Out'); await page.waitForTimeout(600);
      await page.getByPlaceholder('e.g. "Friday at The Crown"').fill('Verify night'); await h.tap(page, "Let's go 🌙"); await page.waitForTimeout(1500);
      results.bannerControls = {
        open: await page.getByRole('link', { name: /Verify night, night out in progress/ }).count(),
        invite: await page.getByRole('button', { name: 'Invite friends' }).count(),
        end: await page.getByRole('button', { name: 'End night out' }).count(),
      };
      await page.getByRole('button', { name: 'Invite friends' }).click(); await page.waitForTimeout(800);
      results.inviteSheet = {
        close: await page.getByRole('button', { name: 'Close' }).filter({ visible: true }).count(),
        inviteButtons: await page.getByRole('button', { name: /^Invite / }).filter({ visible: true }).count(),
      };
      await page.getByRole('button', { name: 'Close' }).filter({ visible: true }).first().click();
      const end = page.getByRole('button', { name: 'End night out' });
      await end.click(); await page.waitForTimeout(300);
      results.bannerEndConfirmLabel = await page.getByRole('button', { name: /Press again to end/ }).count();
      await page.getByRole('button', { name: /Press again to end/ }).click(); await page.waitForTimeout(1500);
    }
    t.save(); await t.ctx.close();
  }

  // pal: tagged, not a follower. Opens the drink, removes the tag.
  {
    const t = await startTester(b, pal, `${out}/pal-2`); const { page } = t;
    await F.signIn(t, pal);
    await page.goto(t.APP + results.drinkUrl, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
    results.taggedCanOpen = await h.visible(page, 'Paloma');
    await page.getByText('Remove me', { exact: true }).filter({ visible: true }).first().click(); await page.waitForTimeout(1500);
    results.removedTag = !(await h.visible(page, 'Remove me'));
    await page.evaluate(() => localStorage.removeItem('suds-query-cache')); await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
    results.afterUntagSees = (await h.visible(page, "This drink isn't available")) ? 'not available (expected)' : await page.innerText('body').then((x) => x.slice(0, 80));
    results.goBackButton = await page.getByRole('button', { name: 'Go back' }).count();
    t.save(); await t.ctx.close();
  }

  // fan: mentioned, not a follower. Opens the drink; reports it through the menu;
  // blocks the host from the host's profile; follows from a list.
  {
    const t = await startTester(b, fan, `${out}/fan-2`); const { page } = t;
    await F.signIn(t, fan);
    await page.goto(t.APP + results.drinkUrl, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
    results.mentionedCanOpen = await h.visible(page, 'Paloma');
    await page.getByRole('button', { name: 'More options' }).click(); await page.waitForTimeout(600);
    results.menuDialog = await page.getByRole('dialog', { name: 'Options' }).count();
    results.menuFocusStartsOn = await focused(page);
    results.menuOptions = await page.getByRole('dialog').getByRole('button').allInnerTexts();
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    results.escapeClosesMenu = (await page.getByRole('dialog').count()) === 0;
    await page.getByRole('button', { name: 'More options' }).click(); await page.waitForTimeout(400);
    await page.getByRole('button', { name: 'Report Post' }).click(); await page.waitForTimeout(600);
    t.dialogs.accept = true;
    await page.getByRole('button', { name: 'Spam' }).click(); await page.waitForTimeout(2000);
    results.reportDialogs = [...t.dialogs.seen];
    // Block from the host's profile ("…" menu), then check Unblock is offered.
    await page.goto(t.APP + '/search', { waitUntil: 'networkidle' });
    await page.getByPlaceholder('People, places, drinks').fill(host.username); await page.waitForTimeout(1500);
    await page.getByText('@' + host.username, { exact: true }).first().click(); await page.waitForURL(/user\//); await page.waitForTimeout(1000);
    results.navOnProfile = await page.getByRole('link', { name: 'Search', exact: true }).filter({ visible: true }).count() > 0;
    // Nav from a pushed profile goes back to the tabs, not a second copy of them.
    await page.getByRole('link', { name: 'Search', exact: true }).filter({ visible: true }).click(); await page.waitForTimeout(1200);
    results.searchFromProfile = { url: new URL(page.url()).pathname, searchInputs: await page.getByPlaceholder('People, places, drinks').count() };
    await page.goBack(); await page.waitForTimeout(1200);
    await page.getByText('@' + host.username, { exact: true }).first().click(); await page.waitForURL(/user\//); await page.waitForTimeout(1000);
    // Following list: a Follow button per row.
    await page.getByText(/^\d+\s*Following$/).filter({ visible: true }).first().click(); await page.waitForURL(/following/); await page.waitForTimeout(1000);
    results.followButtonsInList = await page.getByRole('button', { name: 'Follow' }).filter({ visible: true }).count();
    await page.goBack(); await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'More options' }).filter({ visible: true }).click(); await page.waitForTimeout(400);
    await page.getByRole('button', { name: 'Block User' }).click(); await page.waitForTimeout(1500);
    await page.getByRole('button', { name: 'More options' }).filter({ visible: true }).click(); await page.waitForTimeout(400);
    results.unblockOffered = await page.getByRole('button', { name: 'Unblock User' }).count();
    results.allDialogs = [...t.dialogs.seen];
    await page.keyboard.press('Escape');
    // Blocked: the drink she was mentioned in is gone again.
    await page.goto(t.APP + results.drinkUrl, { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
    results.afterBlockDrink = (await h.visible(page, "This drink isn't available")) ? 'not available (expected)' : 'still visible';
    // Navigation from a notification for a deleted / unknown drink.
    await page.goto(t.APP + '/drink/00000000-0000-0000-0000-000000000000', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000);
    results.unknownDrink = await h.visible(page, "This drink isn't available");
    await page.goto(t.APP + '/notifications', { waitUntil: 'networkidle' });
    results.navOnNotifications = await page.getByRole('link', { name: 'Search', exact: true }).filter({ visible: true }).first().waitFor({ timeout: 10000 }).then(() => true, () => false);
    // Delete-account controls are buttons.
    await page.goto(t.APP + '/user/settings', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Delete Account' }).click(); await page.waitForTimeout(500);
    results.permanentlyDeleteIsButton = await page.getByRole('button', { name: /Permanently Delete Account/ }).count();
    t.save(); await t.ctx.close();
  }

  console.log(JSON.stringify(results, null, 2));
  await b.close();
})();
