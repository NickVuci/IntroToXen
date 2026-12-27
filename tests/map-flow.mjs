// Run with Playwright and the built homepage served locally:
// node tests/map-flow.mjs http://127.0.0.1:8765/IntroToXen/
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await page.goto(process.argv[2]);
  await page.waitForSelector('body > canvas');

  // Observe the real synth calls without replacing playback or the camera clock.
  await page.evaluate(() => {
    const schedule = XenAudio.scheduleEvents;
    window.cues = [];
    XenAudio.scheduleEvents = options => {
      cues.push({ time: performance.now(), pitches: options.events.map(e => e.frequency) });
      return schedule(options);
    };
  });
  const tapCenter = () => page.mouse.click(400, 300);
  const count = () => page.evaluate(() => cues.length);
  const start = await page.evaluate(() => performance.now());
  await tapCenter();
  assert.equal(await count(), 0, 'silent during flight');
  await page.waitForFunction(() => cues.length === 1);
  const pitch = await page.evaluate(() => cues[0]);
  assert.ok(pitch.time - start >= 800, 'wait for the camera to center Pitch');
  assert.deepEqual(pitch.pitches, [440]);
  await page.click('#sound');
  await tapCenter();
  assert.equal(await count(), 1, 'muted replay');
  await page.click('#sound');
  await tapCenter();
  assert.equal(await count(), 2, 'replay on the centered glyph');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.click('#home');
  await page.click('#mode');
  const topics = page.locator('#topics button');
  const icons = await topics.locator('img').evaluateAll(images => images.map(i => i.src));
  assert.equal(icons.length, 21);
  assert.equal(new Set(icons).size, icons.length, 'each lesson has a different glyph');
  for (let i = 0; i < icons.length; i++) {
    const title = await topics.nth(i).getAttribute('aria-label');
    const before = await count();
    await topics.nth(i).click();
    assert.equal(await count(), before, 'no sound behind the 2D map');
    await page.click('#mode');
    assert.equal(await count(), before + 1, title);
    const pitches = await page.evaluate(() => cues.at(-1).pitches);
    assert.ok(pitches.length && pitches.every(hz => Number.isFinite(hz) && hz > 0), title);
    if (title === 'Just Intonation' || title === 'MOS') {
      await tapCenter();
      assert.notDeepEqual(await page.evaluate(() => cues.at(-1).pitches), pitches, title);
    }
    await page.click('#mode');
  }
  assert.deepEqual(errors, []);
  console.log('Passed focus timing, mute, replay, both maps, 21 different glyphs and sounds, and JI/MOS cycling.');
} finally {
  await browser.close();
}
