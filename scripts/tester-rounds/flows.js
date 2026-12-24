// Reusable flow steps. Each persona calls these with its own quirks; every
// call goes through t.step so it's screenshotted and logged.
const { confirmLink, h } = require('./harness');

async function signUp(t, p) {
  const { page, step } = t;
  await step('land on home', () => page.goto(t.APP + '/', { waitUntil: 'networkidle' }));
  await step('find sign-up from home', () => page.getByText(p.signUpEntry || 'Get Started', { exact: true }).first().click());
  for (const attempt of p.signUpAttempts) {
    await step(`sign-up attempt: ${attempt.why}`, async () => {
      await h.fill(page, 'you@example.com', attempt.email ?? p.email);
      await h.fill(page, 'craft_beer_fan', attempt.username ?? p.username);
      await page.locator('input[type=password]').fill(attempt.password ?? p.password);
      const box = (txt) => page.getByText(txt).first();
      if (attempt.age && !t.ageTicked) { await box('I confirm that I am of legal drinking age in my jurisdiction').click(); t.ageTicked = true; }
      if (attempt.tos && !t.tosTicked) { await box('I have read and agree to the').click({ position: { x: 5, y: 5 } }); t.tosTicked = true; }
      await h.tap(page, 'Create Account');
      await page.waitForTimeout(1200);
      return { visibleError: await page.locator('.text-destructive, [class*="text-destructive"]').allInnerTexts().catch(() => []) };
    });
  }
  const mail = await confirmLink(p.email);
  await step('open confirmation email link', () => page.goto(mail.link, { waitUntil: 'networkidle' }));
  return mail;
}

async function onboard(t, p) {
  const { page, step } = t;
  await step('onboarding step 1 as shown', async () => ({
    prefilledName: await page.getByPlaceholder('Your full name').inputValue(),
    prefilledUsername: await page.getByPlaceholder('Choose a username').inputValue(),
  }));
  await step('onboarding step 1 fill', async () => {
    await page.getByPlaceholder('Your full name').fill(p.name);
    await h.tap(page, 'Continue');
  });
  if (p.tryEmptyStep2) await step('onboarding step 2 submit empty', () => h.tap(page, 'Complete Setup'));
  await step('onboarding step 2 fill body metrics', async () => {
    if (p.metric) {
      await h.tap(page, 'Metric (cm)'); await h.fill(page, 'Height in cm', p.heightCm);
      await h.tap(page, 'kg'); await h.fill(page, 'Weight in kg', p.weight);
    } else {
      await h.fill(page, 'ft', p.heightFt); await h.fill(page, 'in', p.heightIn); await h.fill(page, 'Weight in lb', p.weight);
    }
  });
  await step('open birthdate picker', () => h.tap(page, 'Select date of birth'));
  await step(`pick birth year ${p.birthYear}`, async () => {
    await page.getByText('2000', { exact: true }).first().click();
    await page.waitForTimeout(400);
    await page.getByText(String(p.birthYear), { exact: true }).first().click();
    await page.waitForTimeout(300);
    await page.getByText(String(p.birthDay), { exact: true }).first().click();
  });
  await step('confirm birthdate', () => h.tap(page, 'Confirm'));
  await step('complete setup', () => h.tap(page, 'Complete Setup'));
  await page.waitForTimeout(2500);
  await step('first landing after onboarding', async () => page.url());
}

async function logDrink(t, d) {
  const { page, step } = t;
  await step(`go to log (${d.entry})`, async () => {
    if (d.entry === 'empty-feed-button') await h.tap(page, 'Log a Drink');
    else if (d.entry === 'url') await page.goto(t.APP + '/log', { waitUntil: 'networkidle' });
    else await page.getByText(d.entry, { exact: true }).first().click();
  });
  await step(`fill drink: ${d.label}`, async () => {
    if (d.type) await h.tap(page, d.type);
    if (d.brand) await h.fill(page, 'e.g. Guinness, Moosehead', d.brand);
    if (d.brandPick) { await page.waitForTimeout(500); await page.getByText(d.brandPick, { exact: true }).first().click(); }
    if (d.name) { await h.fill(page, 'e.g. IPA, Old Fashioned', d.name); await page.keyboard.press('Escape'); }
    if (d.notes) await page.getByPlaceholder('How was it? Any thoughts? @mention friends').fill(d.notes);
  });
  if (d.rating) {
    await step('open rating picker', () => page.getByRole('button', { name: /^Rating:/ }).first().click());
    await step(`choose rating ${d.rating}`, async () => {
      await page.getByText(`${d.rating} / 10`, { exact: true }).last().click();
    });
  }
  if (d.qty) {
    await step('open quantity picker', () => page.getByRole('button', { name: /^Quantity:/ }).first().click());
    await step(`choose quantity ${d.qty}`, async () => {
      await page.getByText(new RegExp(`^${d.qty}\\s*Standard$`)).last().click();
    });
  }
  await step('tap Log It', () => h.tap(page, 'Log It'));
  await page.waitForTimeout(2000);
  await step('after logging', async () => page.url());
}

async function findAndFollow(t, who) {
  const { page, step } = t;
  await step(`open search to find ${who.username}`, async () => {
    // Like a person: use the nav's Search if you can hit it, else any
    // "Find Friends" / "Find more people" button on screen. Record which.
    // By accessible name: the compact (phone) nav shows icons, not words.
    const nav = page.getByRole('link', { name: 'Search', exact: true }).first();
    if (await nav.isVisible().catch(() => false) && await h.hittable(nav)) {
      try { await nav.click({ timeout: 2000 }); await page.waitForURL(/search/, { timeout: 2000 }); return 'nav Search'; } catch {}
    }
    // No nav on this screen (profiles, drink pages): go back, then use the nav.
    for (const back of [page.getByRole('button', { name: 'Back', exact: true }).first(), h.icon(page, 'arrow-back').first(), h.icon(page, 'chevron-back').first()]) {
      if (await back.count() && await back.isVisible().catch(() => false)) {
        const before = page.url();
        await back.click(); await page.waitForTimeout(800);
        if (page.url() !== before && await nav.isVisible().catch(() => false)) {
          await nav.click(); await page.waitForURL(/search/, { timeout: 3000 }).catch(() => {});
          if (/search/.test(page.url())) return 'WORKAROUND: no nav on this screen; went back first';
        }
      }
    }
    for (const alt of ['Find Friends', 'Find more people']) {
      const b = page.getByText(alt).first();
      if (await b.isVisible().catch(() => false)) { await b.click(); return `WORKAROUND: Search tab not tappable; used "${alt}"`; }
    }
    throw new Error('BLOCKED: no reachable way to search for people');
  });
  await step(`type "${who.query}"`, async () => { await page.getByPlaceholder('People, places, drinks').fill(who.query); await page.waitForTimeout(1500); });
  await step(`follow ${who.username}`, async () => {
    const row = page.locator('div', { hasText: who.username }).filter({ has: page.getByText('Follow', { exact: true }) }).last();
    await row.getByText('Follow', { exact: true }).first().click();
    await page.waitForTimeout(800);
  });
  await step(`open ${who.username}'s profile`, () => page.getByText('@' + who.username, { exact: true }).first().click());
}

async function feed(t, label) {
  const { page, step } = t;
  await step(`open feed (${label})`, async () => {
    const nav = page.getByRole('link', { name: 'Feed', exact: true }).first();
    if (await nav.isVisible().catch(() => false) && await h.hittable(nav)) await nav.click();
    else await page.goto(t.APP + '/feed', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
  });
}

async function signIn(t, p) {
  const { page, step } = t;
  await step('open sign-in', () => page.goto(t.APP + '/sign-in', { waitUntil: 'networkidle' }));
  await step('sign in', async () => {
    await h.fill(page, 'you@example.com', p.email);
    await page.locator('input[type=password]').fill(p.password);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.waitForURL(/feed|invite|onboarding/, { timeout: 8000 });
    return page.url();
  });
}

/**
 * Comment on the drink page that's open. Tries Enter first (what most web
 * users do) and records whether it sent; then uses the send button.
 */
async function comment(t, text) {
  const { page, step } = t;
  await step(`comment "${text}" with Enter`, async () => {
    const box = page.getByPlaceholder(/comment/i).last();
    await box.fill(text); await page.keyboard.press('Enter'); await page.waitForTimeout(1200);
    return { sentByEnter: await page.getByText(text, { exact: true }).count() > 1 || (await box.inputValue()) === '' };
  });
  await step('send comment with the button', async () => {
    const box = page.getByPlaceholder(/comment/i).last();
    if ((await box.inputValue()).trim()) {
      await box.fill(text);
      await page.getByLabel('Send comment').click();
      await page.waitForTimeout(1200);
    }
    return { boxEmpty: (await box.inputValue()) === '', commentShown: await page.getByText(text, { exact: true }).first().isVisible() };
  });
}

/** Open the first drink card in the feed whose text includes `who`. */
async function openDrinkBy(t, who) {
  const { page, step } = t;
  await step(`open ${who}'s drink from the feed`, async () => {
    await page.getByText(who, { exact: true }).first().waitFor({ timeout: 6000 });
    await h.icon(page, 'chatbubble-outline').nth(await indexOfCardBy(page, who)).click();
    await page.waitForURL(/drink\//, { timeout: 6000 });
  });
}
async function indexOfCardBy(page, who) {
  // Comment icons in feed order; find which card holds `who`.
  return page.evaluate(({ who, glyph }) => {
    const icons = [...document.querySelectorAll('div,span')].filter(e => e.childElementCount === 0 && e.textContent === glyph);
    return Math.max(0, icons.findIndex(ic => { let el = ic; for (let i = 0; i < 25 && el; i++, el = el.parentElement) if (el.innerText && el.innerText.includes(who) && el.innerText.length < 800) return true; return false; }));
  }, { who, glyph: String.fromCodePoint(require(require('path').join(__dirname, '../../node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'))['chatbubble-outline']) });
}

module.exports = { signUp, onboard, logDrink, findAndFollow, feed, signIn, comment, openDrinkBy };
