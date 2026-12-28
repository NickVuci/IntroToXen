// Run with the same two sibling deployments as browser-flow.mjs.
// node tests/phone-flow.mjs http://127.0.0.1:8765/IntroToXen
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
  args: ['--enable-unsafe-swiftshader']
});
const sizes = [[320,568],[375,667],[390,844],[430,932],[844,390],[568,320]];
const context = await browser.newContext({ isMobile:true, hasTouch:true, colorScheme:'light', viewport:{width:390,height:844} });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const tab = label => page.locator('.dot').filter({hasText:label}).tap();
const section = () => page.locator('.sectionLayer.active').getAttribute('data-section-type');
const lab = page.frameLocator('#section-lab iframe');
const roll = page.frameLocator('#roll');
const resize = (width, height) => page.setViewportSize({width, height});
const fits = async (where, target = page) => {
  const overflow = await target.locator('html').evaluate(html => html.scrollWidth - html.clientWidth);
  assert.ok(overflow <= 1, where + ' overflows horizontally by ' + overflow);
};
try {
  await page.goto(base + '/');
  await page.locator('#mode').tap();
  await page.getByRole('button', {name:'Just Intonation', exact:true}).tap();
  await page.locator('#summary .begin').tap();
  await page.waitForSelector('#section-title.active');
  assert.equal(await page.locator('#section-title h1').textContent(), 'Just Intonation');
  const goals = page.locator('.objectives input');
  assert.equal(await goals.count(), 3);
  assert.equal(await page.locator('#section-title .cue').count(), 0);
  await goals.first().tap();
  assert.ok(await goals.first().isChecked());
  assert.equal(await page.locator('.exerciseItem input:checked').count(), 0);
  await page.locator('.themeToggle').tap();
  await lab.locator('html[data-theme="dark"]').waitFor({state:'attached'});
  await page.getByRole('button', {name:'Watch video'}).tap();
  await page.waitForFunction(() => Number(document.querySelector('.animationTimeline').value) > 0);
  await page.locator('.playPauseButton').tap();
  const time = await page.locator('.animationTimeline').inputValue();
  await tab('Lab');
  assert.equal(await lab.locator('#hint').evaluate(el => getComputedStyle(el).userSelect), 'none');
  assert.equal(await lab.locator('.panel').evaluate(panel => {
    // Neither sound may sit on top of the figure, which is a square in the middle of the canvas.
    const canvas = panel.querySelector('canvas').getBoundingClientRect(), box = panel.querySelector('.timbre').getBoundingClientRect();
    const half = Math.min(canvas.width, canvas.height) * .45, x = canvas.left + canvas.width / 2, y = canvas.top + canvas.height / 2;
    return box.left < x + half && box.right > x - half && box.top < y + half && box.bottom > y - half;
  }), false, 'the sound switch is clear of the figure');
  await lab.locator('#listen').tap();
  await lab.getByText('Stop drone',{exact:true}).waitFor();
  assert.equal(await lab.locator('#topic').textContent(), 'Hear the beats');
  assert.equal(await lab.locator('#ratioSlider').inputValue(), '15.7');
  await page.waitForFunction(() => {
    const slider = document.querySelector('#section-lab iframe').contentDocument.querySelector('#ratioSlider');
    return slider.valueAsNumber > 0 && slider.valueAsNumber < 14;
  });
  await lab.getByRole('button', {name:'Pause', exact:true}).tap();
  const paused = await lab.locator('#ratioSlider').inputValue();
  await page.waitForTimeout(150);
  assert.equal(await lab.locator('#ratioSlider').inputValue(), paused);
  assert.equal(await lab.locator('#audioButton').textContent(), 'Play drone');
  await lab.getByRole('button', {name:'Resume'}).tap();
  await lab.getByText('Stop drone',{exact:true}).waitFor();
  await lab.getByRole('button', {name:'Choose Perfect fifth, 3/2'}).tap();
  assert.equal(await lab.locator('#listen').textContent(), 'Start guide');
  assert.equal(await lab.locator('#ratioText').textContent(), '3/2');
  const value = Number(await lab.locator('#ratioSlider').inputValue());
  await lab.locator('[data-step="0.1"]').tap();
  assert.equal(Number(await lab.locator('#ratioSlider').inputValue()), Number((value+.1).toFixed(1)));
  await tab('Watch');
  assert.equal(await page.locator('.animationTimeline').inputValue(), time);
  await page.goBack();
  assert.equal(await section(), 'lab');
  assert.equal(await lab.locator('#audioButton').textContent(),'Play drone');
  assert.equal(await lab.locator('.panel.locked').count(), 0);
  await lab.locator('[data-step="-0.1"]').tap();
  assert.equal(await lab.locator('.panel.locked #ratioText').textContent(), '3/2');
  assert.equal(await lab.locator('input').count(), 1);
  await tab('Exercises');
  await resize(320,568);
  const client = await context.newCDPSession(page);
  for (const [type,y] of [['touchStart',375],['touchMove',260],['touchMove',115],['touchEnd',0]]) {
    await client.send('Input.dispatchTouchEvent', {type,touchPoints:y ? [{x:151,y}] : []});
  }
  await page.waitForFunction(() => document.querySelector('#section-exercises').scrollTop > 15);
  assert.equal(await section(),'exercises');
  // Let touch momentum settle before tapping the navigation bar.
  await page.waitForTimeout(900);
  await tab('Quiz');
  const places = () => page.locator('.review').evaluate(box => {
    const top = box.getBoundingClientRect().top;
    return [...box.querySelectorAll('h2, .qaChoice')].map(el => Math.round(el.getBoundingClientRect().top - top));
  });
  const before = await places();
  await page.locator('.qaChoice').last().tap();
  assert.match(await page.locator('.qaFeedback').innerText(),/Try again/);
  assert.deepEqual(await places(), before, 'a wrong answer moves nothing');
  await page.locator('.qaChoice').nth(1).tap();
  assert.match(await page.locator('.qaFeedback').innerText(),/Correct/);
  assert.deepEqual(await places(), before, 'the right answer moves nothing');
  await tab('Exercises');
  assert.ok(await page.locator('#section-exercises').evaluate(el => el.scrollTop > 0));
  console.log('Passed touch navigation, playback, fine tuning, ratio locking, scrolling, Back and quiz');
  for (const [w,h] of sizes) {
    await resize(w,h);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
    const layout = await page.evaluate(() => ({
      tabs:[...document.querySelectorAll('.dot')].every(b=>{
        const r=b.getBoundingClientRect();
        return r.height>=44 && r.width>=44 && r.bottom<=innerHeight+1 && r.right<=innerWidth+1;
      }),
      panels:[...document.querySelectorAll('.sectionLayer')].filter(s=>s.scrollWidth > s.clientWidth+1).map(s=>s.id),
      text:parseFloat(getComputedStyle(document.querySelector('.qaChoice')).fontSize)
    }));
    assert.deepEqual(layout, {tabs:true,panels:[],text:16}, w+' × '+h);
    await fits('Lab '+w, lab);
    for (const ratio of ['1/1','5/4','4/3','3/2','2/1']) {
      assert.equal(await lab.locator('.tick:not(.hidden)').filter({hasText:new RegExp('^'+ratio+'$')}).count(), 1, ratio+' is on the ruler at '+w);
    }
    await fits('Lesson '+w);
  }
  console.log('Passed portrait and landscape layouts',sizes);
  await resize(320,568);
  await page.locator('.exerciseOpen').first().tap();
  await page.locator('#presetSelect').selectOption('preset:ptolemy-intense-diatonic');
  await fits('Scale builder');
  assert.ok(await page.evaluate(() => {
    const rect = sel => document.querySelector(sel).getBoundingClientRect();
    return rect('#scaleName').right <= rect('#referenceHz').left &&
      [...document.querySelectorAll('.controlBar button')].every(b => b.clientWidth>=b.scrollWidth && b.getBoundingClientRect().height>=44);
  }), 'Scale inputs and button labels fit');
  await page.locator('#barRight').tap();
  await page.locator('#taskState a').tap();
  await page.waitForSelector('#action:enabled');
  await fits('XenStudio exercise');
  await page.locator('#help').tap();
  assert.ok(await page.locator('#instructions').isVisible());
  await page.locator('#help').tap();
  await resize(844,390);
  await roll.locator('#focus-canvas').tap();
  assert.equal(await page.locator('header').isVisible(),false);
  assert.ok(await roll.locator('#play').isVisible());
  await roll.locator('#exit-focus').tap();
  await page.locator('#back').tap();
  await page.waitForSelector('#section-exercises.active');
  assert.equal(await page.locator('.taskCount').innerText(),'1 of 4 done');
  assert.deepEqual(errors,[]);
  console.log('Passed scale save, phone XenStudio, focus, rotation and progress on return');
} finally { await browser.close(); }
