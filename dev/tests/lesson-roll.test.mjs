import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assess, labConfig } from '../shared/xen/lesson-roll.js';
import { fromJiLab } from '../shared/xen/handoff.js';

const tuning = { scale: ['1/1', '5/4', '3/2'], referenceHz: 220, equave: '2/1' };
const note = (hz, start = 0, duration = 1) => ({ hz, start, duration });
test('melody credits scale pitches across octaves, ignoring detuned notes', () => {
  const summary = assess(tuning, [note(220), note(440), note(440), note(441)], false);
  assert.equal(summary.melodyNotes, 3);
  assert.equal(summary.melodyIntervals, 2);
});
test('chord needs distinct overlapping pitches, not unisons or touching notes', () => {
  const notes = [note(220), note(220), note(275), note(330, 1)];
  assert.deepEqual(assess(tuning, notes, true).chord, ['1/1', '5/4']);
  assert.deepEqual(assess(tuning, [...notes, note(330, .5)], true).chord, tuning.scale);
});
test('lab keeps tick fractions, root and both lanes', () => {
  const payload = fromJiLab({ rootHz: 240, bpm: 96, scaleNotes: tuning.scale.map(ratioLabel => ({ ratioLabel })),
    cells: ['chord', 'melody'].map((type, id) => ({ id, type, events: [{ scaleIndex: id + 1, startBeat: .5, durationBeats: .25 }] })) });
  const config = labConfig(payload);
  assert.equal(config.tempo, 96);
  assert.deepEqual(config.notes.map(n => [n.hz, n.chord, n.startBeat, n.durationBeats]),
    [[300, true, '480/960', '240/960'], [360, false, '480/960', '240/960']]);
});

test('lab tuning opens without any sequencer material', () => {
  const payload = fromJiLab({rootHz: 240, scaleNotes: ['1/1','5/4','3/2'].map(ratioLabel => ({ratioLabel}))});
  const config = labConfig(payload);
  assert.equal(config.tuning.referenceHz, 240);
  assert.deepEqual(config.tuning.scale, ['1/1','5/4','3/2']);
  assert.deepEqual(config.notes, []);
});

test('each JI review topic has a video cue, lab ratio, task and three answerable questions', async () => {
  const {readFile} = await import('node:fs/promises');
  const {sections} = JSON.parse(await readFile(new URL('../lessons/just-intonation.json', import.meta.url)));
  const items = sections.exercises.items;
  assert.deepEqual(items.map(item => item.task), ['ji-scale','ji-melody','ji-chord','ji-harmony']);
  assert.equal(sections.title.objectives.length, 3);
  const points = [sections.title.intro, ...items];
  // Each topic opens the part of the video that shows it. The topics need not follow the video's order.
  assert.equal(new Set(points.map(item => item.cue)).size, points.length);
  for (const [i, item] of points.entries()) {
    assert.ok(item.point && (!i || item.studio.view));
    assert.match(item.ratio, /^\d+\/\d+$/);
    assert.ok(item.cue >= 0 && item.cue * 1000 < sections.animation.durationMs);
    assert.equal(item.questions.length, 3);
    for (const q of item.questions) {
      assert.ok(q.prompt && q.why && q.answers[q.correct]);
      assert.equal(new Set(q.answers).size, 3);
    }
  }
});

test('harmony needs distinct combinations over time, including a moving voice over a held note', () => {
  const count = (...events) => assess(tuning, events, true).sonorities;
  assert.equal(count(note(220), note(275), note(330)), 1);
  assert.equal(count(note(220), note(275), note(275, 1), note(220, 1)), 1);
  assert.equal(count(note(220), note(275, 1), note(330, 2)), 0);
  assert.equal(count(note(220, 0, 2), note(275), note(330, 1)), 2);
  assert.equal(count(note(220), note(275), note(275, 1), note(330, 1)), 2);
  assert.equal(count(note(220), note(275), note(220, 1), note(331, 1)), 1);
});
