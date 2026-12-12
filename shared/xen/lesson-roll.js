import { projectFromHandoff } from './handoff.js';
import { intervalRatio, pitchHz, pitchInterval } from './tuning.js';
import { trackOf } from './project.js';

export function labConfig(payload) {
  if (payload.source?.id !== 'just-intonation') throw Error('This music belongs to a different lab.');
  const project = projectFromHandoff(payload, { id: 'ji-lab' });
  const chordId = trackOf(project, 'chords').id;
  return {
    tempo: project.tempo, tuning: project.tuning, bars: project.lengthTick / (4 * project.ppq),
    notes: project.notes.map(note => ({
      startBeat: note.startTick + '/' + project.ppq, durationBeats: note.durationTick + '/' + project.ppq,
      hz: pitchHz(project.tuning, note.pitch), velocity: note.velocity, chord: note.trackId === chordId,
    })),
  };
}

// Match onsets to the assigned scale across octaves. Ignore free pitches.
// Keep distinct octaves distinct, as in the original lesson checker.
export function assess(tuning, events, chord) {
  const steps = tuning.scale.map(text => Math.log2(intervalRatio(text)));
  const pitches = new Map(), edges = [];
  let count = 0;
  for (const { hz, start, duration } of events) {
    const value = Math.log2(hz / tuning.referenceHz);
    const degree = steps.findIndex(step => Math.abs(value - step - Math.round(value - step)) < 1e-7);
    if (degree < 0) continue;
    const equaveOffset = Math.round(value - steps[degree]);
    const key = equaveOffset * steps.length + degree;
    if (!pitches.has(key)) pitches.set(key, pitchInterval(tuning, { degree, equaveOffset }));
    count++;
    if (chord) edges.push([start, 1, key], [start + duration, -1, key]);
  }
  const active = new Map();
  let best = [];
  // Note offs precede simultaneous attacks. Repeated unisons only count once.
  edges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [, delta, key] of edges) {
    const n = (active.get(key) || 0) + delta;
    if (n) active.set(key, n);
    else active.delete(key);
    if (active.size > best.length) best = [...active.keys()];
  }
  return { melodyNotes: count, melodyIntervals: pitches.size,
    chord: best.sort((a, b) => a - b).map(key => pitches.get(key)) };
}
