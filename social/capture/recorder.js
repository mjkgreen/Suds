// Frame-by-frame recorder for the real app.
//
// The page runs on Playwright's fake clock: time only moves when we advance it
// by one frame (1/30 s, or more to fast-forward), then we take a JPEG. So
// animations play at exactly the speed we choose, however slow the screenshot.
// Each frame also records a camera target, active overlay and any tap, which
// compose.py turns into the final 1080x1920 video.
const fs = require('fs');
const path = require('path');

const FRAME_MS = 1000 / 30;

class Recorder {
  constructor(page, outDir, { topCrop = 61, viewport = { width: 540, height: 1021 } } = {}) {
    this.page = page;
    this.dir = outDir;
    fs.mkdirSync(path.join(outDir, 'frames'), { recursive: true });
    this.frames = [];
    this.meta = { topCrop, viewport, scenes: [] };
    this.cam = { cx: viewport.width / 2, cy: topCrop + (viewport.height - topCrop) / 2, z: 1 };
    this.overlay = null;
    this.focusBox = null;
    this.pendingTap = null;
    this.scene = 0;
  }

  /** Install the fake clock. Call before page.goto (openApp's beforeLoad). */
  static async installClock(page) {
    await page.clock.install({ time: new Date() });
  }

  /** Let the app settle off-camera (load data, finish a navigation). */
  async settle(ms = 1500, realWaitMs = 400) {
    for (let t = 0; t < ms; t += 250) {
      await this.page.clock.runFor(250);
      await this.page.waitForTimeout(realWaitMs / (ms / 250));
    }
  }

  /** Hard cut: the next frame starts a new scene (camera snaps, no easing across). */
  cut(name) {
    this.scene += 1;
    this.focusBox = null;
    this.meta.scenes.push({ name, startFrame: this.frames.length });
  }

  /**
   * The copy of `text` that is actually on top (screens behind a pushed screen
   * stay in the DOM, so plain getByText can find a hidden copy).
   */
  async onTop(text, { exact = true } = {}) {
    const all = this.page.getByText(text, { exact });
    const n = await all.count();
    for (let i = 0; i < n; i++) {
      const el = all.nth(i);
      const hit = await el.evaluate((node) => {
        const r = node.getBoundingClientRect();
        if (!r.width || r.bottom < 0 || r.top > innerHeight) return false;
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!top && (node === top || node.contains(top) || top.contains(node));
      }).catch(() => false);
      if (hit) return el;
    }
    return null;
  }

  /**
   * Like onTop, but when `text` is on the current screen and scrolled out of
   * view (or under a tab bar), scroll its list to it on camera first, the way
   * a person would. App changes keep pushing labels below the fold (1.8.0's
   * camera-first drink form did), and a capture shouldn't break over that.
   * Copies on screens behind the current one are skipped: their scroll
   * container isn't the topmost element. Returns null if nothing fits.
   */
  async reveal(text, { exact = true, frames = 24 } = {}) {
    const now = await this.onTop(text, { exact });
    if (now) return now;
    const all = this.page.getByText(text, { exact });
    const n = await all.count();
    for (let i = 0; i < n; i++) {
      const move = await all.nth(i).evaluate((node) => {
        const r = node.getBoundingClientRect();
        if (!r.width || !r.height || r.right < 0 || r.left > innerWidth) return null;
        let s = node.parentElement;
        while (s && !(s.scrollHeight > s.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
        if (!s) return null;
        const sr = s.getBoundingClientRect();
        const top = Math.max(sr.top, 0), bottom = Math.min(sr.bottom, innerHeight);
        const x = Math.max(sr.left, 0) + Math.min(sr.width, innerWidth) / 2, y = (top + bottom) / 2;
        const hit = document.elementFromPoint(x, y);
        if (!hit || !s.contains(hit)) return null;      // a list on a screen behind this one
        return { dy: r.top + r.height / 2 - y, x, y };
      }).catch(() => null);
      if (!move || Math.abs(move.dy) < 4) continue;
      await this.scrollBy(move.dy, frames, move.x, move.y);
      await this.settle(250);
      const el = await this.onTop(text, { exact });
      if (el) return el;
    }
    return null;
  }

  setCamera(cam, focusBox = null) { this.cam = { ...this.cam, ...cam }; this.focusBox = focusBox; }
  setOverlay(o) { this.overlay = o; }

  /**
   * Camera target on a locator's box, with a zoom. The phone UI is narrow, so
   * the camera only pans vertically (sideways pans clip the layout's edges).
   */
  async focus(locator, z = 1.12, dy = 0) {
    const b = await locator.boundingBox();
    if (b) {
      this.setCamera({ cx: this.meta.viewport.width / 2, cy: b.y + b.height / 2 + dy, z });
      this.focusBox = { x: b.x, y: b.y, w: b.width, h: b.height };
    }
  }

  /** Advance n frames, `speed` times real time, screenshotting each. */
  async shoot(n = 1, speed = 1) {
    for (let i = 0; i < n; i++) {
      await this.page.clock.runFor(FRAME_MS * speed);
      await this.stepVideos(FRAME_MS * speed);
      await this.page.waitForTimeout(8); // let network callbacks land
      const idx = this.frames.length;
      const file = `frames/${String(idx).padStart(5, '0')}.jpg`;
      await this.page.screenshot({ path: path.join(this.dir, file), type: 'jpeg', quality: 92 });
      this.frames.push({ file, scene: this.scene, cam: { ...this.cam }, focus: this.focusBox, overlay: this.overlay, tap: this.pendingTap, speed });
      this.pendingTap = null;
    }
  }

  /**
   * <video> elements play on the real clock, not the fake one, so they'd race
   * ahead while we screenshot. Pause them and step their time with ours.
   */
  async stepVideos(ms) {
    await this.page.evaluate(async (dt) => {
      const vids = [...document.querySelectorAll('video')].filter((v) => v.readyState >= 1);
      await Promise.all(vids.map((v) => {
        if (!v.dataset.stepped) { v.dataset.stepped = '1'; v.dataset.t = String(v.currentTime || 0); }
        v.pause();
        let t = parseFloat(v.dataset.t) + dt / 1000;
        if (v.duration && t > v.duration) t = v.loop || true ? t % v.duration : v.duration;
        v.dataset.t = String(t);
        return new Promise((res) => {
          const done = () => { v.removeEventListener('seeked', done); res(); };
          v.addEventListener('seeked', done); v.currentTime = t; setTimeout(done, 200);
        });
      }));
    }, ms).catch(() => {});
  }

  /**
   * Swipe a horizontal carousel one page (`pages` < 0 goes back), like a finger
   * drag: scroll its container a little each frame (snap off while dragging).
   */
  async swipe(locator, pages = 1, frames = 12) {
    const b = await locator.boundingBox();
    if (!b) return;
    this.pendingTap = { x: b.x + b.width * 0.7, y: b.y + b.height / 2 };
    const handle = await locator.evaluateHandle((el) => {
      let n = el;
      while (n && !(n.scrollWidth > n.clientWidth + 4 && getComputedStyle(n).overflowX !== 'visible')) n = n.parentElement;
      return n;
    });
    const start = await handle.evaluate((n) => { if (!n) return null; n.style.scrollSnapType = 'none'; return n.scrollLeft; });
    if (start === null) return;
    const w = await handle.evaluate((n) => n.clientWidth);
    for (let i = 1; i <= frames; i++) {
      const t = 0.5 - 0.5 * Math.cos(Math.PI * i / frames);
      await handle.evaluate((n, x) => { n.scrollLeft = x; n.dispatchEvent(new Event('scroll')); }, start + pages * w * t);
      await this.shoot(1);
    }
    await handle.evaluate((n) => { n.style.scrollSnapType = 'x mandatory'; });
  }

  /** Off-camera navigation by URL path without reloading the app (expo-router listens to history). */
  async navigate(pathname) {
    await this.page.evaluate((p) => { window.history.pushState({}, '', p); window.dispatchEvent(new PopStateEvent('popstate')); }, pathname);
    await this.settle(1500);
  }

  /** Shoot until fn() is true (checked each frame), at most maxFrames. */
  async shootUntil(fn, maxFrames = 90, speed = 1) {
    for (let i = 0; i < maxFrames; i++) {
      if (await fn()) return true;
      await this.shoot(1, speed);
    }
    return false;
  }

  /** A real click, marked so compose.py draws a touch ring there. */
  async tap(locator, { holdFrames = 4 } = {}) {
    const b = await locator.boundingBox();
    if (!b) throw new Error('tap target not visible');
    this.pendingTap = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    await this.shoot(holdFrames);          // finger arrives
    await locator.click();
  }

  /** Type into a field like a person: one character every `perChar` frames. */
  async type(locator, text, perChar = 3) {
    await this.tap(locator, { holdFrames: 3 });
    for (const ch of text) {
      await this.page.keyboard.type(ch);
      await this.shoot(perChar);
    }
  }

  async scrollBy(dy, frames, x = 270, y = 600, speed = 1) {
    await this.page.mouse.move(x, y);
    for (let i = 0; i < frames; i++) {
      // eased: slow start and stop, like a thumb flick
      const a = 0.5 - 0.5 * Math.cos(Math.PI * i / frames), b = 0.5 - 0.5 * Math.cos(Math.PI * (i + 1) / frames);
      await this.page.mouse.wheel(0, dy * (b - a));
      await this.shoot(1, speed);
    }
  }

  save(extra = {}) {
    fs.writeFileSync(path.join(this.dir, 'timeline.json'),
      JSON.stringify({ ...this.meta, ...extra, frames: this.frames }, null, 1));
  }
}

module.exports = { Recorder, FRAME_MS };
