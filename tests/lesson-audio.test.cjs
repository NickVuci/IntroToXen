const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../audio/synth.js'), 'utf8');

function setup() {
  const oscillators = [];
  const notifications = [];
  const ramps = [];
  const compressors = [];
  const limiters = [];
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {},
    linearRampToValueAtTime(value, at) { ramps.push([value, at]); }, cancelScheduledValues() {} });
  class Context {
    constructor() { this.currentTime = 1; this.state = 'running'; }
    createGain() { return { context: this, gain: param(), connect(target) { this.target=target; }, disconnect() { this.disconnected = true; } }; }
    createWaveShaper() { const node={connect(target) { this.target=target; }}; limiters.push(node); return node; }
    createDynamicsCompressor() {
      const node = { threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect(target) { this.target=target; } };
      compressors.push(node);
      return node;
    }
    createBiquadFilter() { return { frequency: param(), Q: param(), connect() {} }; }
    createOscillator() {
      const node = { frequency: param(), connect() {}, start() {}, stops: [], stop(at) { this.stops.push(at); } };
      oscillators.push(node);
      return node;
    }
  }
  const window = { AudioContext: Context, dispatchEvent: event => notifications.push(event.type) };
  vm.runInNewContext(source, { window, Event });
  return { audio: window.XenAudio, oscillators, notifications, ramps, compressors, limiters };
}

test('leaving a frame cancels drones, sounding notes and future scheduled notes', async () => {
  const { audio, oscillators, notifications, ramps } = setup();
  await audio.playTone({ frequency: 220 });
  await audio.startDrone({ id: 'root' });
  audio.scheduleEvents({ startTime: 30, events: [{ ratio: 1.5 }] });
  assert.equal(oscillators.length, 6);
  audio.setActive(false);
  assert.ok(oscillators.slice(0, 4).every(node => node.stops.at(-1) === 1.08), 'sounding voices stop after the fade');
  assert.ok(oscillators.slice(4).every(node => node.stops.at(-1) === 1), 'future notes never start');
  assert.equal(ramps.filter(([value, at]) => value === 0 && at === 1.08).length, 2, 'note and drone both fade to silence');
  assert.deepEqual(notifications, ['lesson-audio-stop']);
  assert.equal(await audio.playTone(), false);
  assert.equal(await audio.startDrone(), false);
  assert.equal(audio.scheduleEvents({ events: [{}] }), false);
  assert.equal(oscillators.length, 6);
  audio.setActive(true);
  assert.equal(oscillators.length, 6, 'returning does not restart audio');
  assert.equal(await audio.playTone(), true, 'explicit playback works after returning');
});

test('pending playback cannot leak through a rapid leave and return', async () => {
  const { audio, oscillators } = setup();
  const pendingTone = audio.playTone();
  const pendingDrone = audio.startDrone();
  audio.setActive(false);
  audio.setActive(true);
  assert.equal(await pendingTone, false);
  assert.equal(await pendingDrone, false);
  assert.equal(oscillators.length, 0);
});

test('stopping playback fades existing notes without deactivating the frame', async () => {
  const {audio,oscillators,notifications}=setup();
  await audio.playTone();
  await audio.startDrone();
  audio.stopAll();
  assert.ok(oscillators.every(node=>node.stops.at(-1)===1.08));
  assert.deepEqual(notifications,[]);
  assert.equal(await audio.playTone(),true);
});

test('stopping chord notes preserves sustained and pending drones', async () => {
  const {audio,oscillators}=setup();
  await audio.startDrone({id:'root'});
  await audio.playTone();
  const pendingNote=audio.playTone();
  const pendingDrone=audio.startDrone({id:'another-root'});
  audio.stopNotes();
  assert.equal(await pendingNote,false);
  assert.equal(await pendingDrone,true);
  assert.equal(oscillators[0].stops.length,0,'root is not stopped');
  assert.equal(oscillators[2].stops.at(-1),1.08,'chord note fades out');
});

test('live notes share a compressor, peak-control stage and output headroom', async () => {
  const {audio,compressors}=setup();
  await audio.playTone();
  await audio.startDrone();
  assert.equal(compressors.length,2,'all voices share the same protected output');
  const [dynamics,peaks]=compressors;
  assert.equal(dynamics.target,peaks);
  assert.equal(dynamics.threshold.value,-24);
  assert.equal(dynamics.ratio.value,12);
  assert.equal(peaks.threshold.value,-8);
  assert.equal(peaks.ratio.value,20);
  assert.equal(peaks.attack.value,.001);
  assert.equal(peaks.target.gain.value,.7);
});

test('dense strums are bounded after compression and repeated strings replace old voices', async () => {
  const {audio,oscillators,compressors,limiters}=setup();
  audio.configurePlayback({maxVoices:16,outputCeiling:.18});
  await audio.playTone({id:'same-string'});
  await audio.playTone({id:'same-string'});
  assert.equal(oscillators[0].stops.at(-1),1.08,'retriggered note fades out');
  for(let n=0;n<100;n++) await audio.playTone({id:`string-${n}`});
  assert.equal(oscillators.filter(node=>node.stops.at(-1)!==1.08).length,32,'at most sixteen two-oscillator voices remain');
  assert.equal(compressors[1].target.target,limiters[0],'ceiling is applied after compression and headroom');
  const curve=limiters[0].curve;
  for(const value of curve) assert.ok(Math.abs(value)<=.180001);
  assert.equal(curve[(curve.length-1)/2],0);
  for(let i=1;i<curve.length;i++) assert.ok(curve[i]>=curve[i-1],'smooth monotonic curve');
});

test('navigation pauses audio, preserves animation position and activates only the visible frame', () => {
  const template = fs.readFileSync(path.join(__dirname, '../template.js'), 'utf8');
  const calls = [];
  const sections = ['animation', 'lab', 'qa'].map((type, index) => ({
    dataset: { sectionType: type }, focus() {},
    classList: { add() {}, remove() {} },
    querySelectorAll: () => [{ contentWindow: { postMessage: msg => calls.push(msg.active), XenAudio: { setActive: active => calls.push([index, active]) } } }]
  }));
  const extract = (start, end) => template.slice(template.indexOf(start), template.indexOf(end));
  const routes = [];
  vm.runInNewContext(`
    let current = 0;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    ${extract('  function setFrameActivity(', '  function updateNavigation(')}
    ${extract('  function goTo(', '  function next(')}
    goTo(1); goTo(2); goTo(0, false);
  `, { sections, window: {}, document: {}, dotsNav: {contains: () => false},
    URL, location: new URL('https://example.org/template.html?lesson=ji'),
    history: {pushState: (_, __, url) => routes.push(url.search)},
    stopAnimationPlayback: () => calls.push('pause'), updateNavigation() {} });
  assert.deepEqual(routes, ['?lesson=ji&section=lab', '?lesson=ji&section=qa']);
  assert.deepEqual(sections.map(s => s.inert), [false, true, true]);
  assert.deepEqual(calls, ['pause', [0, false], false, [1, true], true, [2, false], false,
    'pause', [0, false], false, [1, false], false, [2, true], true,
    'pause', [0, true], true, [1, false], false, [2, false], false]);
});

test('pages can define voices; a harmonic spectrum becomes a periodic wave', async () => {
  const { audio, oscillators } = setup();
  audio.defineVoice('rich-test', { harmonics: [1, 0.5, 0.25], attack: 0.03, decay: 0, sustain: 1, release: 0.25 });
  assert.throws(() => audio.defineVoice('bad', { attack: -1 }));
  assert.throws(() => audio.defineVoice('bad', { harmonics: [] }));
  assert.throws(() => audio.defineVoice('', {}));
  // without createPeriodicWave the voice falls back to its waveform rather than failing
  await audio.playTone({ frequency: 330, voice: 'rich-test' });
  const main = oscillators.at(-2);
  assert.equal(main.type, 'sine');
});

test('a harmonic voice uses one cached periodic wave per context', async () => {
  const oscillators = [];
  const made = [];
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  class Context {
    constructor() { this.currentTime = 1; this.state = 'running'; }
    createGain() { return { context: this, gain: param(), connect() {}, disconnect() {} }; }
    createWaveShaper() { return { connect() {} }; }
    createDynamicsCompressor() { return { threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect() {} }; }
    createBiquadFilter() { return { frequency: param(), Q: param(), connect() {} }; }
    createPeriodicWave(real, imag) { const wave = { real: Array.from(real), imag: Array.from(imag) }; made.push(wave); return wave; }
    createOscillator() { const node = { frequency: param(), connect() {}, start() {}, stop() {}, setPeriodicWave(w) { node.wave = w; } }; oscillators.push(node); return node; }
  }
  const window = { AudioContext: Context, dispatchEvent() {} };
  vm.runInNewContext(source, { window, Event });
  const audio = window.XenAudio;
  audio.defineVoice('rich-test', { harmonics: [1, 0.5, 0.25] });
  await audio.playTone({ frequency: 220, voice: 'rich-test' });
  await audio.playTone({ frequency: 330, voice: 'rich-test' });
  await audio.startDrone({ id: 'd', frequency: 110, voice: 'rich-test' });
  assert.equal(made.length, 1);
  assert.deepEqual(made[0].imag, [0, 1, 0.5, 0.25]);
  const mains = oscillators.filter(o => o.wave);
  assert.equal(mains.length, 3);
  assert.ok(mains.every(o => o.wave === made[0]));
});

test('long schedules can raise the voice limit, and the audible clock is never ahead of the context', async () => {
  const { audio, oscillators } = setup();
  audio.configurePlayback({ maxVoices: 400 });
  for (let i = 0; i < 300; i++) await audio.playTone({ frequency: 220 + i, when: 1 + i * 0.1, duration: 0.2 });
  const released = oscillators.filter(o => o.stops.length > 1);
  assert.equal(released.length, 0, 'no scheduled note was cut to make room');
  assert.ok(audio.outputTime() <= audio.currentTime());
});

// A context that stays suspended until the test lets resume() finish, to reach the window
// between asking for a drone and the engine registering it.
function slowResume() {
  const started = [];
  const waiting = [];
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  class Context {
    constructor() { this.currentTime = 1; this.state = 'suspended'; }
    resume() { return new Promise(done => waiting.push(() => { this.state = 'running'; done(); })); }
    createGain() { return { context: this, gain: param(), connect() {}, disconnect() {} }; }
    createWaveShaper() { return { connect() {} }; }
    createDynamicsCompressor() { return { threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect() {} }; }
    createBiquadFilter() { return { frequency: param(), Q: param(), connect() {} }; }
    createOscillator() { const node = { frequency: param(), connect() {}, start() { started.push(node); }, stop() {} }; return node; }
  }
  const window = { AudioContext: Context, dispatchEvent() {} };
  vm.runInNewContext(source, { window, Event });
  return { audio: window.XenAudio, started, resume: () => { waiting.splice(0).forEach(go => go()); return new Promise(r => setImmediate(r)); } };
}

test('a drone stopped while the context is still resuming never starts', async () => {
  const { audio, started, resume } = slowResume();
  const starting = audio.startDrone({ id: 'sing', frequency: 220 });
  await new Promise(r => setImmediate(r));
  assert.equal(audio.stopDrone('sing'), true, 'stopping a pending start counts as stopping it');
  await resume();
  assert.equal(await starting, false);
  assert.equal(started.length, 0, 'no oscillator sounds after the stop');
  assert.equal(audio.stopDrone('sing'), false, 'nothing is left to stop');
});

test('stopAll also cancels a pending drone, and a later start still works', async () => {
  const { audio, started, resume } = slowResume();
  const first = audio.startDrone({ id: 'sing', frequency: 220 });
  await new Promise(r => setImmediate(r));
  audio.stopAll();
  await resume();
  assert.equal(await first, false);
  assert.equal(started.length, 0);
  assert.equal(await audio.startDrone({ id: 'sing', frequency: 220 }), true);
  assert.equal(started.length, 2, 'main and colour oscillators of the new drone');
});

test('of two starts for one drone while resuming, only the newest sounds', async () => {
  const { audio, started, resume } = slowResume();
  const older = audio.startDrone({ id: 'sing', frequency: 220 });
  const newer = audio.startDrone({ id: 'sing', frequency: 330 });
  await new Promise(r => setImmediate(r));
  await resume();
  assert.equal(await older, false);
  assert.equal(await newer, true);
  assert.equal(started.length, 2);
  assert.equal(started[0].frequency.value, 330);
});

test('the harmonic voice lets just intervals beat, so a lock can be heard', async () => {
  const spectra = [];
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  const node = () => ({ gain: param(), frequency: param(), Q: param(), threshold: param(), knee: param(), ratio: param(),
    attack: param(), release: param(), connect() {}, disconnect() {}, start() {}, stop() {}, setPeriodicWave() {} });
  class Context {
    constructor() { this.state = 'running'; this.currentTime = 0; }
    createPeriodicWave(real, imag) { spectra.push(imag); return {}; }
  }
  for (const name of ['Gain', 'WaveShaper', 'DynamicsCompressor', 'BiquadFilter', 'Oscillator']) Context.prototype['create' + name] = node;
  const window = { AudioContext: Context, dispatchEvent() {} };
  vm.runInNewContext(source, { window, Event });
  await window.XenAudio.startDrone({ id: 'root', frequency: 220, voice: 'harmonic' });
  const [partials] = spectra;
  // Partial n of the root meets partial d of the upper note at n/d. Both must be loud enough to hear.
  for (const [n, d] of [[3, 2], [4, 3], [5, 4], [7, 4]]) {
    assert.ok(partials[n] >= .05 && partials[d] >= .05, `${n}/${d} has partials that meet`);
  }
});
