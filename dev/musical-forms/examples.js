// Short demonstrations in Hz. A nested array sounds together on one onset.
// Use the same onset spacing for drawing the glyph and scheduling the synth.
function example(notes, step = Math.min(.33, .84 / notes.length), voice = 'soft') {
  const sustain = notes.length === 1 ? .82 : Math.min(.45, step + .13);
  const events = notes.flatMap((note, i) => {
    const pitches = Array.isArray(note) ? note : [note];
    return pitches.map(frequency => ({
      frequency, startBeat: i * step, durationBeats: sustain,
      gain: .08 / Math.sqrt(pitches.length)
    }));
  });
  return { count: notes.length, step, sustain, duration: (notes.length - 1) * step + sustain, events, voice };
}

const just = [
  { ratio: '3/2', ...example([[220, 330]]) },
  { ratio: '5/4', ...example([[220, 275]]) },
  { ratio: '7/4', ...example([[220, 385]]) }
];
// Sorted fifth chains at the three sizes shown by the MOS rings.
const mos = [
  example([220, 247.5, 278.44, 330, 371.25, 440]),
  example([220, 247.5, 278.44, 313.24, 330, 371.25, 417.66, 440]),
  example([220, 234.93, 247.5, 264.3, 278.44, 297.33, 313.24, 330, 352.4, 371.25, 396.45, 417.66, 440])
];

const examples = {
  pitch: example([440]),
  notes: example([440], .33, 'pluck'),
  intervals: example([[220, 330]]),
  'generated-collection': example([220, 330, 247.5, 371.25, 278.44]),
  chords: example([[349.23, 436.54, 523.85]]), // F A C
  scales: example([220, 247.5, 275, 293.33, 330, 366.67, 412.5, 440]),
  period: example([220, 440], .41),
  harmonies: example([[220, 275, 330], [196, 294, 367.5]]),
  melodies: example([392, 493.88, 440, 523.25, 440], .16, 'pluck'), // G B A C A
  'harmonic-series': example([110, 220, 330, 440, 550, 660]),
  'subharmonic-series': example([660, 330, 220, 165, 132, 110]),
  'otonal-utonal': example([[220, 275, 330], [220, 264, 330]], .45),
  commas: example([440, 445.5, [440, 445.5]]),
  // Approximate the twelve equal steps with harmonics of 3 Hz.
  neji: example([192, 204, 216, 228, 243, 255, 273, 288, 306, 324, 342, 363, 384]),
  temperaments: example([[440, 445.5], 440], .42),
  'equal-tuning': example([220, 233.08, 246.94, 261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 369.99, 392, 415.3, 440]),
  'tonality-diamond': example([[220, 275, 330], [220, 293.33, 366.67], [220, 264, 352]]),
  rtt: example([220, 328.98, 245.97, 367.81]), // Meantone fifths
  'well-temperament': example([[261.63, 327.81], [310.08, 391.12]], .42)
};

export function exampleFor(id, variant) {
  if (id === 'just-intonation') return just[variant];
  if (id === 'moments-of-symmetry') return mos[variant];
  return examples[id];
}
