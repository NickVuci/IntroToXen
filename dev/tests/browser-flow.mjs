// Headless-browser walk through the JI lesson exercises. Needs Playwright and Chrome:
//   Serve this folder and XenStudio's dist/pages (npm run build:site there) as siblings at
//   /IntroToXen and /XenStudio.
//   node tests/browser-flow.mjs http://127.0.0.1:8765/IntroToXen /tmp/shots
// Not part of node --test; run it by hand after interface changes.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = process.argv[2], shots = process.argv[3];
const browser = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : detail); };
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, colorScheme: 'dark' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) errors.push(m.text()); });
const ticks = () => page.locator('.exerciseItem input').evaluateAll(n => n.map(b => b.checked));
const download = async click => { const [d] = await Promise.all([page.waitForEvent('download'), click()]); const path = `${shots}/${d.suggestedFilename()}`; await d.saveAs(path); return { name: d.suggestedFilename(), text: fs.readFileSync(path, 'utf8') }; };

// --- lesson -> exercise 1
await page.goto(`${base}/template.html?lesson=lessons/just-intonation.json&section=exercises`);
await page.waitForSelector('.exerciseOpen', { state: 'attached' }); await page.waitForTimeout(1500);
check('?section=exercises opens the Exercises section', await page.evaluate(() => document.querySelector('.sectionLayer.active').dataset.sectionType) === 'exercises');
check('exercises in the new order with their own links', JSON.stringify(await page.locator('.exerciseOpen').allTextContents()) === JSON.stringify(['Open the scale builder', 'Open XenStudio', 'Open XenStudio', 'Open XenStudio']));
await Promise.all([page.waitForURL('**/studio/index.html?lesson=just-intonation&task=ji-scale'), page.locator('.exerciseOpen').first().click()]);
await page.waitForSelector('#palette button');

// --- scale builder
check('scale view only: no piano roll', await page.locator('#rollCard').isHidden() && await page.locator('#scaleCard').isVisible());
check('task wording shown', (await page.textContent('#taskTitle')) === 'Build a scale');
check('palette shows all 48 intervals of the 15-odd-limit', await page.locator('#palette button').count() === 48);
check('starts at 1/1 only', (await page.textContent('#scaleMeta')).startsWith('1 note'));
check('control bar: Exercises · Play scale · Save scale', JSON.stringify(await page.locator('.controlBar button').allTextContents()) === JSON.stringify(['Exercises', 'Play scale', 'Save scale']));
await page.click('#barRight');
check('saving too small a scale explains what is missing', (await page.textContent('#scaleStatus')).includes('needs 5 just intervals'), await page.textContent('#scaleStatus'));
await page.selectOption('#presetSelect', 'preset:ptolemy-intense-diatonic');
const diagramText = await page.locator('#scaleDiagram text').allTextContents();
check('preset fills the scale and the diagram (ratios and steps)', ['9/8', '5/4', '4/3', '3/2', '5/3', '15/8', '2/1', '10/9', '16/15'].every(t => diagramText.includes(t)), diagramText.join(' '));
check('preset selected on the palette', JSON.stringify(await page.locator('#palette button[aria-pressed="true"]').allTextContents()) === JSON.stringify(['4/3', '3/2', '5/4', '5/3', '9/8', '15/8']));
await page.click('#palette button[data-interval="7/4"]');          // alter the preset
check('altering the preset: 7/4 added, odd limit shown', (await page.textContent('#scaleMeta')) === '8 notes · 15-odd-limit' && (await page.textContent('#scaleStatus')).includes('968.83¢'), await page.textContent('#scaleMeta'));
await page.click('#palette button[data-interval="15/8"]');
await page.fill('#scaleName', 'Septimal Ptolemy'); await page.press('#scaleName', 'Enter');
await page.click('#barMain');
await page.waitForTimeout(300);
check('Play scale runs the audio clock', await page.evaluate(() => window.XenAudio.currentTime() > 0.1));
const scl = await download(() => page.click('#exportScl'));
check('.scl export is exact', scl.name === 'Septimal-Ptolemy.scl' && scl.text.includes(' 7\n!\n 9/8\n 5/4\n 4/3\n 3/2\n 5/3\n 7/4\n 2/1\n'), scl.text);
const kbm = await download(() => page.click('#exportKbm'));
check('.kbm export maps 7 keys to 220 Hz on note 60', kbm.text.split('\n').filter(l => !l.startsWith('!')).slice(0, 7).join(',') === '7,0,127,60,60,220,7', kbm.text);
await page.screenshot({ path: `${shots}/scale-builder.png`, fullPage: true });
const before = await page.locator('#palette').boundingBox();
await page.click('#barRight');
check('saving completes the exercise and points to the next', (await page.textContent('#taskState')) === 'Complete. Next: Write a melody.', await page.textContent('#taskState'));
check('scale leads directly into XenStudio', (await page.getAttribute('#taskState a', 'href')).endsWith('task=ji-melody'));
check('nothing moved when the verdict appeared', JSON.stringify(before) === JSON.stringify(await page.locator('#palette').boundingBox()));
check('back link appears', await page.locator('#taskBack').evaluate(n => getComputedStyle(n).visibility) === 'visible');
await page.screenshot({ path: `${shots}/scale-complete.png` });
await Promise.all([page.waitForURL('**/template.html**'), page.click('#taskBack')]);
await page.waitForSelector('.exerciseOpen', { state: 'attached' }); await page.waitForTimeout(1500);
check('back in the lesson on Exercises with the first ticked', JSON.stringify(await ticks()) === '[true,false,false,false]' && await page.evaluate(() => document.querySelector('.sectionLayer.active').dataset.sectionType) === 'exercises');

// --- melody and chord in the actual workstation
const roll = page.frameLocator('#roll');
const ready = async () => {
  await page.waitForSelector('#action:enabled');
  await roll.locator('.tonal-guide').first().waitFor({state:'attached'});
};
const draw = async (ratio, fraction) => {
  const [n, d] = ratio.split('/').map(Number);
  const target = 1200 * Math.log2(220 * n / d);
  const guides = roll.locator('.tonal-guide');
  const index = await guides.evaluateAll((lines, p) => lines.findIndex(line => Math.abs(Number(line.dataset.tonalPitch) - p) < .01), target);
  if (index < 0) throw Error('Missing guide ' + ratio);
  const frame = await page.locator('#roll').boundingBox();
  const line = await guides.nth(index).evaluate(el => el.getBoundingClientRect().toJSON());
  const x = frame.x + line.x + fraction * line.width, y = frame.y + line.y + line.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  await page.mouse.move(x + line.width * .035, y, { steps: 5 }); await page.mouse.up();
};
await Promise.all([page.waitForURL('**task=ji-melody'), page.locator('.exerciseOpen').nth(1).click()]);
await ready();
check('saved scale and 8 bars', (await page.textContent('#details')).includes('Septimal Ptolemy · 220 Hz · 8 bars'));
await page.click('#drone');
check('1/1 drone starts', await page.getAttribute('#drone', 'aria-pressed') === 'true');
await roll.locator('#stop').click();
check('Stop releases drone', await page.getAttribute('#drone', 'aria-pressed') === 'false');
await roll.locator('#focus-canvas').click();
check('focus hides lesson header', await page.locator('header').isHidden());
await roll.locator('#exit-focus').click();
check('return from focus', await page.locator('header').isVisible());
let col = .05;
for (const ratio of ['1/1', '9/8', '5/4', '3/2', '7/4', '3/2', '5/4', '1/1']) {
  await draw(ratio, col); col += .1;
}
check('melody reaches target', await page.getAttribute('#score', 'data-ready') === 'true', await page.textContent('#score'));
await roll.locator('#undo').click();
check('undo updates progress', await page.getAttribute('#score', 'data-ready') === 'false');
await roll.locator('#redo').click();
await roll.locator('#play').click(); await page.waitForTimeout(450);
check('play starts the transport', await roll.locator('#pause').isEnabled());
await roll.locator('#stop').click();
await page.screenshot({ path: `${shots}/melody-roll.png` });
const proj = await download(() => page.click('#action'));
const saved = JSON.parse(proj.text);
check('XenStudio project holds ratios and melody', JSON.stringify(saved.pitchContext).includes('7/4') && saved.music.events.length === 8);
check('melody exercise complete', await page.isVisible('#next'), await page.textContent('#message'));
await page.reload(); await ready();
check('saved melody reopens', await roll.locator('[data-event-id]').count() === 8 && await page.getAttribute('#score', 'data-ready') === 'true');
await page.click('#back'); await page.waitForSelector('.exerciseOpen', { state: 'attached' }); await page.waitForTimeout(1500);
check('two ticked after the melody', JSON.stringify(await ticks()) === '[true,true,false,false]');
await Promise.all([page.waitForURL('**task=ji-chord'), page.locator('.exerciseOpen').nth(2).click()]);
await ready();
check('chord exercise: 4 bars, Save', (await page.textContent('#details')).includes('4 bars') && (await page.textContent('#action')) === 'Save chord');
await draw('1/1', .2); await draw('5/4', .2);
await page.click('#action');
check('a dyad cannot complete the exercise', (await page.textContent('#message')).includes('Draft saved') && await page.isHidden('#next'));
await draw('3/2', .2);
check('triad labels', (await page.textContent('#score')).includes('1/1  5/4  3/2'), await page.textContent('#score'));
await page.click('#action');
check('chord leads to harmony', (await page.getAttribute('#next','href')).endsWith('task=ji-harmony'));
await page.click('#next'); await ready();
await draw('1/1', .2); await draw('5/4', .2);
check('one combination is a draft', await page.getAttribute('#score','data-ready') === 'false');
await draw('1/1', .5); await draw('3/2', .5);
await page.click('#action');
check('saving the harmony completes the lesson', (await page.textContent('#message')) === 'Just Intonation complete.', await page.textContent('#message'));
check('concept recorded as complete for the map', await page.evaluate(() => localStorage.getItem('intro-to-xen-map-progress')) === '["just-intonation"]');
await page.click('#back'); await page.waitForSelector('.exerciseOpen', { state: 'attached' }); await page.waitForTimeout(1500);
check('lesson shows all ticked and Complete.', JSON.stringify(await ticks()) === '[true,true,true,true]' && (await page.textContent('.exerciseVerdict')) === 'Complete.');
await page.screenshot({ path: `${shots}/lesson-exercises2.png` });

// --- returning to the scale exercise reopens the saved scale
await Promise.all([page.waitForURL('**task=ji-scale'), page.locator('.exerciseOpen').first().click()]);
await page.waitForSelector('#palette button');
check('scale exercise reopens the saved scale', (await page.inputValue('#scaleName')) === 'Septimal Ptolemy' && (await page.textContent('#scaleMeta')).startsWith('7 notes') && (await page.textContent('#taskState')).startsWith('Complete.'));

// --- interval lab
await page.goto(`${base}/template.html?lesson=lessons/just-intonation.json&section=lab`);
const lab = page.frameLocator('.sectionLayer.active iframe');
await lab.getByRole('button', {name:'Choose Major third, 5/4'}).click();
check('ratio tick locks the figure', await lab.locator('.panel.locked #ratioText').textContent() === '5/4');
await lab.locator('[data-step="1"]').click();
check('fine tuning releases the lock', await lab.locator('.panel.locked').count() === 0);
check('only the interval slider remains', await lab.locator('input').count() === 1);
check('intervals off the ruler have names too', await lab.locator('#ratioSlider').evaluate(slider => {
  slider.value = 582.5; slider.dispatchEvent(new Event('input'));
  return slider.ownerDocument.getElementById('ratioReadout').textContent;
}) === 'Septimal tritone');
// --- the sound switch
const pressed = () => lab.locator('[data-timbre][aria-pressed="true"]').textContent();
const labFrame = page.frames().find(frame => frame.url().includes('applets/just-intonation'));
await labFrame.evaluate(() => {
  window.voices = [];
  const start = XenAudio.startDrone;
  XenAudio.startDrone = options => { voices.push(options.voice); return start(options); };
});
check('the lab opens with the harmonic sound', await pressed() === 'Harmonic', await pressed());
await lab.locator('#audioButton').click();
await lab.getByText('Stop drone', {exact:true}).waitFor();
await lab.locator('[data-timbre=sine]').click();
await labFrame.waitForFunction(() => voices.length === 4);
check('switching sounds changes both notes and keeps playing', await labFrame.evaluate(() => voices.join()) === 'harmonic,harmonic,drone,drone' &&
  await lab.locator('#audioButton').textContent() === 'Stop drone', await labFrame.evaluate(() => voices.join()));
await page.reload();
check('the lab remembers the chosen sound', await pressed() === 'Sine', await pressed());
await lab.locator('[data-timbre=harmonic]').click();
await lab.getByRole('button', {name:'Start guide'}).click();
for (const [ratio, start, end] of [['1/1', 15.7, 0], ['2/1', 1192.1, 1200], ['3/2', 707.2, 702]]) {
  await lab.locator('#ratioReadout').filter({hasText:'from ' + ratio}).waitFor();
  const slider = lab.locator('#ratioSlider');
  check('guide jumps close to ' + ratio, Number(await slider.inputValue()) === start);
  await page.waitForFunction(({start,end}) => {
    const lab = document.querySelector('#section-lab iframe').contentDocument;
    const value = lab.querySelector('#ratioSlider').valueAsNumber;
    return Math.abs(value - (start + end) / 2) < Math.abs(start - end) / 5;
  }, {start,end});
  check('guide approaches ' + ratio + ' with the drone playing', await lab.locator('#audioButton').textContent() === 'Stop drone');
  await lab.locator('.locked #ratioText').filter({hasText:ratio}).waitFor();
  check('guide locks at ' + ratio, Number(await slider.inputValue()) === end);
}
await lab.getByRole('button', {name:'Replay'}).waitFor();
check('guide ends at a pure fifth', await lab.locator('.locked #ratioText').textContent() === '3/2');
check('guide releases its drone', await lab.locator('#audioButton').textContent() === 'Play drone');
// --- standalone full workstation, phone width, ivory
const p2 = await browser.newPage({ viewport: { width: 380, height: 800 }, colorScheme: 'light' });
p2.on('pageerror', e => errors.push(String(e)));
await p2.goto(`${base}/studio/index.html?lesson=just-intonation&task=ji-scale`); await p2.waitForSelector('#palette button');
check('scale builder fits a phone', await p2.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
await p2.screenshot({ path: `${shots}/scale-phone.png`, fullPage: true });
await p2.goto(`${base}/studio/xenroll.html?lesson=just-intonation&task=ji-chord`);
await p2.waitForSelector('#action:enabled');
check('XenStudio fits a phone', await p2.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
await p2.screenshot({ path: `${shots}/roll-phone.png` });
check('no console or page errors', errors.length === 0, errors.join(' | '));
await browser.close();
console.log(`${results.filter(Boolean).length}/${results.length} checks passed`);

if (!results.every(Boolean)) process.exitCode = 1;
