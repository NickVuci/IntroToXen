// Serve IntroToXen locally and run with Playwright and Chrome:
//   node tests/map-flow.mjs http://127.0.0.1:8765/IntroToXen/
// Set CHROME_BIN to use a system Chromium installation.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 }, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(process.argv[2]);
  // Check the initial HTML too. A control removed by the bundle can flash before startup.
  assert.doesNotMatch(await response.text(), /id=["']fallback["']/);
  await page.waitForSelector('body > canvas');

  // Keep the real synth and browser clock. Observe the pitches accepted by the scheduler.
  await page.evaluate(() => {
    window.cues = [];
    const schedule = XenAudio.scheduleEvents;
    XenAudio.scheduleEvents = options => {
      const pitches = options.events.map(e => e.frequency ?? e.ratio * (options.rootFrequency ?? 220));
      const accepted = schedule(options);
      if (accepted) cues.push({ pitches });
      return accepted;
    };
  });
  const center = () => page.mouse.click(400, 300);
  const count = () => page.evaluate(() => cues.length);
  let expected = 0;
  async function nextCue(title) {
    await page.waitForFunction(n => cues.length >= n, ++expected);
    assert.equal(await count(), expected, title + ' plays once');
    const cue = await page.evaluate(() => cues.at(-1));
    assert.ok(cue.pitches.length && cue.pitches.every(hz => Number.isFinite(hz) && hz > 0), title);
    return cue;
  }

  await center();
  assert.equal(await page.locator('footer .begin').getAttribute('aria-label'), 'Begin lesson — Pitch',
    'the opening flight lets the first tap select a concept');
  assert.equal(await count(), 0, 'the opening and first selection stay silent');
  await page.keyboard.press('Escape'); // activates #home before Pitch arrives
  await page.waitForTimeout(1100);
  assert.equal(await count(), 0, 'cancelled focus stays silent');
  await center();
  assert.equal(await count(), 0, 'silent during flight');
  await center(); // a quick repeat while the camera is moving
  // The camera advances by at most 100 ms per frame, even on slow GPUs.
  await page.evaluate(async () => {
    let elapsed = 0, last = performance.now();
    while (elapsed < 1100) {
      const now = await new Promise(requestAnimationFrame);
      elapsed += Math.min(100, now - last);
      last = now;
    }
  });
  assert.equal(await count(), 0, 'arrival stays silent even after an early repeat');
  await center();
  const pitch = await nextCue('Pitch');
  await center();
  assert.deepEqual((await nextCue('Pitch replay')).pitches, pitch.pitches);
  console.log('PASS focus timing, cancellation and replay');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.click('#home');
  await page.click('#mode');
  const topics = page.locator('#topics button');
  assert.equal(await topics.count(), 21);
  for (const [width, height] of [[1440, 900], [1920, 1080], [1280, 720], [390, 844], [800, 600]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    assert.deepEqual(await topics.evaluateAll(tiles => tiles.filter(tile => {
      const label = document.createRange();
      label.selectNodeContents(tile.lastChild);
      const text = label.getBoundingClientRect(), box = tile.getBoundingClientRect();
      return text.height > box.height - 2 || text.width > box.width - 2;
    }).map(tile => tile.textContent)), [], `every label fits its tile at ${width} × ${height}`);
  }
  await topics.nth(1).click(); // replace this selection with Pitch before returning to 3D
  for (const topic of await topics.all()) {
    const title = await topic.getAttribute('aria-label');
    await topic.click();
    assert.equal(await count(), expected, 'silent in the 2D map');
    await page.click('#mode');
    assert.equal(await count(), expected, title + ' focuses silently in 3D');
    await center();
    const cue = await nextCue(title);
    if (title === 'Just Intonation') assert.deepEqual(cue.pitches, [220, 330]);
    if (title === 'MOS') assert.equal(cue.pitches.length, 8);
    if (title === 'Pitch') assert.deepEqual(cue.pitches, pitch.pitches);
    if (title === 'MOS' || title === 'Just Intonation') {
      await center();
      assert.notDeepEqual((await nextCue(title)).pitches, cue.pitches, title + ' cycles');
    }
    await page.click('#mode');
  }
  assert.deepEqual(errors, []);
  console.log('PASS all 21 concepts with reduced motion, 2D selection and JI/MOS cycling');
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : getContext.call(this, type, ...args);
    };
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await page.waitForSelector('#plan:not([hidden])');
  assert.equal(await page.locator('#topics button').count(), 21);
  assert.equal(await page.locator('#mode').isVisible(), false);
  const ji = page.getByRole('button', {name: 'Just Intonation', exact: true});
  await ji.click();
  assert.equal(await page.locator('#summary .begin').getAttribute('href'), 'template.html?lesson=lessons/just-intonation.json');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#summary .begin').count(), 0);
  assert.equal(await page.locator('#plan').isVisible(), true);
  assert.deepEqual(errors, []);
  console.log('PASS 2D lesson access without WebGL');

  // Check visible light midway through the zoom, including the page fade.
  await ji.click();
  const brightPixels = await page.evaluate(async () => {
    document.querySelector('#summary .begin').click();
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = animation.effect.getTiming().duration / 2;
    }
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const stars = document.querySelector('body > canvas');
    const pixels = stars.getContext('2d').getImageData(0, 0, stars.width, stars.height).data;
    const opacity = Number(getComputedStyle(document.body).opacity);
    let bright = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const light = Math.max(pixels[i], pixels[i+1], pixels[i+2]);
      if (light * pixels[i+3] / 255 * opacity > 100) bright++;
    }
    return bright;
  });
  assert.ok(brightPixels > 100, 'stars remain visible through the lesson zoom');
  assert.deepEqual(errors, []);
  console.log('PASS visible stars at the midpoint of lesson entry');
} finally {
  await browser.close();
}
