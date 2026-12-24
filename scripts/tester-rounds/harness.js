// Shared harness for simulated tester rounds. Each tester gets its own browser
// context; every step records a screenshot, console errors, failed requests
// and the visible text so notes can be written in character afterwards.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const APP = process.env.APP_URL || 'http://localhost:8081';
const MAILPIT = process.env.MAILPIT_URL || 'http://127.0.0.1:54324';

async function confirmLink(email, tries = 20) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent('to:' + email)}`).then(r => r.json());
    if (r.messages?.length) {
      const m = await fetch(`${MAILPIT}/api/v1/message/${r.messages[0].ID}`).then(r => r.json());
      const link = (m.Text.match(/https?:\/\/\S+verify\S+/) || m.HTML.match(/href="([^"]*verify[^"]*)"/) || [])[1] ?? (m.Text.match(/https?:\/\/\S+verify\S+/) || [])[0];
      return { subject: m.Subject, link: link?.replace(/&amp;/g, '&') };
    }
    await new Promise(r => setTimeout(r, 500));
  }
  return null;
}

async function startTester(browser, persona, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const ctx = await browser.newContext({ viewport: persona.viewport, ...(persona.contextOptions || {}) });
  const page = await ctx.newPage();
  // A person gives up on a control in seconds, not 30: fail fast so a blocked
  // step shows as blocked instead of stalling the run.
  page.setDefaultTimeout(6000);
  const log = { persona: persona.id, steps: [] };
  let errors = [], failed = [], n = 0;
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 300)));
  page.on('requestfailed', r => failed.push(`${r.method()} ${r.url().slice(0, 120)} ${r.failure()?.errorText}`));
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('/functions/')) failed.push(`${r.status()} ${r.request().method()} ${r.url().slice(0, 140)}`); });
  // Browser dialogs (confirm/alert) are logged and answered per `dialogs.accept`,
  // which a script can flip mid-run (testers who mean it click OK).
  const dialogs = { accept: !!persona.acceptDialogs, seen: [] };
  page.on('dialog', d => {
    dialogs.seen.push(d.message().split('\n')[0]);
    log.steps.push({ dialog: d.message(), answered: dialogs.accept ? 'accept' : 'dismiss' });
    void (dialogs.accept ? d.accept() : d.dismiss());
  });

  async function step(name, fn) {
    errors = []; failed = [];
    const rec = { name, ok: true };
    const t0 = Date.now();
    try { rec.result = await fn(); } catch (e) { rec.ok = false; rec.error = e.message.split('\n')[0].slice(0, 300); }
    await page.waitForTimeout(800);
    rec.ms = Date.now() - t0;
    rec.url = page.url().replace(APP, '');
    const file = path.join(outDir, `${String(++n).padStart(2, '0')}-${name.replace(/[^a-z0-9]+/gi, '-')}.png`);
    await page.screenshot({ path: file, fullPage: false }).catch(() => {});
    rec.shot = file;
    rec.text = (await page.innerText('body').catch(() => '')).replace(/\s*\n\s*/g, ' | ').slice(0, 700);
    rec.consoleErrors = errors; rec.failedRequests = failed;
    log.steps.push(rec);
    console.log(`[${persona.id}] ${rec.ok ? 'ok ' : 'ERR'} ${name}${rec.error ? ' — ' + rec.error : ''}`);
    return rec;
  }
  const save = () => fs.writeFileSync(path.join(outDir, 'log.json'), JSON.stringify(log, null, 2));
  return { ctx, page, step, log, save, APP, dialogs };
}

// Helpers that work on react-native-web output.
const GLYPHS = require(path.join(__dirname, '../../node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'));
const h = {
  // Icon-only buttons: find the Ionicons glyph, click its nearest pressable.
  icon: (page, name, nth = 0) => page.locator(`text="${String.fromCodePoint(GLYPHS[name])}"`).filter({ visible: true }).nth(nth),
  // Is the element actually on top at its centre (i.e. could a finger hit it)?
  hittable: (loc) => loc.evaluate(el => { const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!top && (el === top || el.contains(top)); }).catch(() => false),
  fill: (page, placeholder, value) => page.getByPlaceholder(placeholder, { exact: true }).fill(value),
  tap: (page, text, opts = {}) => page.getByText(text, { exact: true, ...opts }).first().click(),
  // Only text on screen: screens further back in the stack stay in the DOM, hidden.
  visible: (page, text) => page.getByText(text).filter({ visible: true }).first().isVisible().catch(() => false),
};

module.exports = { chromium, confirmLink, startTester, h, APP, MAILPIT };
