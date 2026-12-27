// Short listening examples. Each entry is one onset in Hz, with simultaneous
// pitches grouped together. The drawing and the synth share the onset clock.
const fifths = [220, 330, 247.5, 371.25, 278.44];
const mos = [
  { steps: 'ssLsL', notes: [220, 247.5, 278.44, 330, 371.25, 440] },
  { steps: 'LLLsLLs', notes: [220, 247.5, 278.44, 313.24, 330, 371.25, 417.66, 440] },
  { steps: 'LsLsLssLsLss', notes: [220, 234.93, 247.5, 264.3, 278.44, 297.33, 313.24, 330, 352.4, 371.25, 396.45, 417.66, 440] }
];
const just = [
  { ratio: [3, 2], notes: [[220, 330]] },
  { ratio: [5, 4], notes: [[220, 275]] },
  { ratio: [7, 4], notes: [[220, 385]] }
];
const examples = {
  pitch: { notes: [440] },
  notes: { notes: [330], voice: 'pluck' },
  intervals: { notes: [220, 330] },
  'generated-collection': { notes: fifths },
  'moments-of-symmetry': mos,
  chords: { notes: [[220, 275, 330]] },
  scales: { notes: [220, 247.5, 275, 293.33, 330, 366.67, 412.5, 440] },
  period: { notes: [165, 206.25, 247.5, 330, 412.5, 495] },
  harmonies: { notes: [[220, 275, 330], [196, 294, 367.5]] },
  'just-intonation': just,
  melodies: { notes: [220, 330, 275, 385, 330] },
  'harmonic-series': { notes: [165, 330, 495, 660] },
  commas: { notes: [440, 445.5, [440, 445.5]] },
  // Harmonics 16, 18, 21, 24, 28 and 32 approximate five equal steps.
  neji: { notes: [220, 247.5, 288.75, 330, 385, 440] },
  temperaments: { notes: [[440, 445.5], 440] },
  'otonal-utonal': { notes: [[220, 275, 330], [220, 264, 330]] },
  'subharmonic-series': { notes: [660, 330, 220, 165] },
  'equal-tuning': { notes: [220, 252.71, 290.29, 333.46, 383.04, 440] },
  'tonality-diamond': { notes: [[220, 275, 330], [220, 293.33, 366.67], [220, 264, 352]] },
  // A chain of meantone fifths, folded into one octave.
  rtt: { notes: [220, 328.98, 245.97, 367.81] },
  // Two major thirds with different colours in Werckmeister III.
  'well-temperament': { notes: [[261.63, 327.81], [310.08, 391.12]] }
};

export function example(id, variant = 0) {
  const choices = examples[id];
  const score = Array.isArray(choices) ? choices[variant] : choices;
  const count = score.notes.length;
  const step = Math.min(.32, .78 / count);
  const sustain = count === 1 ? .74 : Math.min(.44, step + .14);
  return { ...score, step, sustain, length: step * (count - 1) + sustain };
}

export function playExample(audio, score) {
  const events = score.notes.flatMap((chord, i) => {
    const pitches = [chord].flat();
    return pitches.map(frequency => ({
      frequency, startBeat: i * score.step, durationBeats: score.sustain,
      gain: .085 / Math.sqrt(pitches.length)
    }));
  });
  audio.scheduleEvents({ bpm: 60, voice: score.voice || 'soft', events });
}

const tau = 2 * Math.PI;
const pearl = '#fff9e7';
const polar = (turn, r) => [r * Math.sin(tau * turn), -r * Math.cos(tau * turn)];
const range = n => Array.from({ length: n }, (_, i) => i);

// A 100-unit square keeps the same strokes legible in the small lesson map.
// Elapsed seconds are supplied only while the selected example is playing.
export function paint(c, id, color, score, elapsed = null) {
  const { step, sustain, length, notes } = score;
  const progress = elapsed === null ? 0 : elapsed / length;
  const pulse = Math.sin(Math.PI * progress);
  function beat(i) {
    if (elapsed === null) return 0;
    const t = (elapsed - step * i) / sustain;
    return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * Math.sqrt(t));
  }
  c.resetTransform();
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.translate(c.canvas.width / 2, c.canvas.height / 2);
  c.scale(c.canvas.width / 100, c.canvas.height / 100);
  c.lineCap = c.lineJoin = 'round';
  // Soften the network connections behind the diagram.
  const shade = c.createRadialGradient(0, 0, 8, 0, 0, 49);
  shade.addColorStop(0, '#070e20ed');
  shade.addColorStop(1, '#070e2000');
  c.fillStyle = shade;
  c.fillRect(-50, -50, 100, 100);

  if (pulse) {
    c.globalAlpha = .24 * pulse;
    const bloom = c.createRadialGradient(0, 0, 0, 0, 0, 49);
    bloom.addColorStop(0, color);
    bloom.addColorStop(1, color + '00');
    c.fillStyle = bloom;
    c.fillRect(-50, -50, 100, 100);
    c.globalAlpha = 1;
  }

  function stroke(width, ink, alpha) {
    c.lineWidth = width;
    c.strokeStyle = ink;
    c.globalAlpha = alpha;
    c.stroke();
    c.globalAlpha = 1;
  }
  function path(points, width = 4, ink = color, alpha = 1) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    stroke(width, ink, alpha);
  }
  function arc(r, start, end, width, ink = color, alpha = 1) {
    c.beginPath();
    c.arc(0, 0, r, tau * (start - .25), tau * (end - .25));
    stroke(width, ink, alpha);
  }
  function dot([x, y], r = 4, light = 0, ink = pearl, oval = false) {
    if (light) {
      c.beginPath();
      c.arc(x, y, r + 6 * light, 0, tau);
      stroke(2, pearl, light);
    }
    c.beginPath();
    c.ellipse(x, y, r + 1.6 * light, (r + 1.6 * light) * (oval ? .7 : 1), -.36, 0, tau);
    c.fillStyle = light > .5 ? pearl : ink;
    c.fill();
  }
  function ratio(text, y) {
    c.font = 'bold 16px Arial';
    c.textAlign = 'center';
    c.fillStyle = pearl;
    c.fillText(text, 0, y);
  }
  function wave(cycles, y, height, ink, width, shift = 0) {
    path(range(161).map(k => [k / 2 - 40, y - height * Math.sin(tau * (cycles * k / 160 - shift))]), width, ink);
  }

  switch (id) {
    case 'pitch':
      path([[-41, 0], [41, 0]], 1.5, color, .5);
      wave(2, 0, 21 + 5 * pulse, color, 5, progress);
      dot([0, (21 + 5 * pulse) * Math.sin(tau * progress)], 4, beat(0));
      break;
    case 'notes':
      c.save();
      c.rotate(-.14 * pulse);
      c.beginPath();
      c.moveTo(-6, 23);
      c.lineTo(-6, -37);
      c.bezierCurveTo(2, -19, 27, -22, 18, 4);
      stroke(6, color, 1);
      dot([-16, 25], 13, beat(0), pearl, true);
      c.restore();
      break;
    case 'intervals':
      for (const i of [0, 1]) {
        const y = 28 - i * 56;
        path([[-27, y], [25, y]], 4);
        dot([-22, y], 7, beat(i), pearl, true);
        path([[5, y * .4], [13, y * .7], [21, y * .4]], 3.5, pearl);
      }
      path([[13, -18], [13, 18]], 3, pearl);
      break;
    case 'generated-collection': {
      // Consecutive fifths, starting at the top of the pitch circle.
      const chain = [0, 7, 2, 9, 4].map(k => polar(k / 12, 36));
      arc(36, 0, 1, 2.5, color, .65);
      path(chain);
      chain.forEach((point, i) => dot(point, 4.5, beat(i)));
      break;
    }
    case 'moments-of-symmetry': {
      // Exaggerate the two step sizes so even the 12-note pattern reads at a glance.
      const steps = [...score.steps];
      const units = steps.length + steps.filter(size => size === 'L').length;
      c.lineCap = 'butt';
      let pos = 0;
      steps.forEach((size, i) => {
        const next = pos + (size === 'L' ? 2 : 1) / units;
        const light = Math.max(beat(i), i === 0 ? beat(steps.length) : 0);
        arc(33 + 4 * light, pos + .012, next - .012, 8, size === 'L' ? color : pearl);
        dot(polar(pos, 23), 2.6, light);
        pos = next;
      });
      break;
    }
    case 'chords':
      path([[10, 24], [10, -37]], 4);
      for (const y of [25, 8, -9]) dot([0, y], 10, beat(0), y === 8 ? pearl : color, true);
      break;
    case 'scales':
      notes.forEach((_, i) => {
        const x = -37 + i * 10.5, y = 26 - 7.5 * i;
        path([[x, 32], [x, y]], 5, color, .55);
        dot([x, y], 3.6, beat(i), i % 7 ? color : pearl);
      });
      break;
    case 'period':
      for (const i of [0, 1]) {
        const x = -39 + i * 43;
        path([[x, 21], [x + 17, -13], [x + 34, 21]]);
        for (const j of [0, 1, 2]) dot([x + 17 * j, j === 1 ? -13 : 21], 4, beat(3 * i + j));
      }
      path([[-39, -23], [-39, -31], [4, -31], [4, -23]], 3, pearl);
      break;
    case 'harmonies':
      for (const [a, b] of [[-16, -30], [3, -6], [22, 32]]) {
        path([[-28, a], [28, b]], 3);
        dot([-28, a], 6, beat(0), color);
        dot([28, b], 6, beat(1));
      }
      break;
    case 'just-intonation': {
      const [p, q] = score.ratio;
      wave(q, -9, 17, color, 4, progress * q);
      wave(p, -9, 17, pearl, 2.6, progress * p);
      ratio(p + ' : ' + q, 32);
      break;
    }
    case 'melodies': {
      const contour = [22, -9, 7, -27, -9].map((y, i) => [18 * i - 36, y]);
      path(contour);
      contour.forEach((point, i) => dot(point, 5, beat(i)));
      break;
    }
    case 'harmonic-series':
      for (let i = 0; i < 4; i++) {
        const y = 30 - i * 20;
        wave((i + 1) / 2, y, 7 + 3 * beat(i), color, 3);
        for (let k = 0; k <= i + 1; k++) dot([-40 + 80 * k / (i + 1), y], 2.6, beat(i));
      }
      break;
    case 'commas':
      path([[-38, 6], [-13, 6], [17, -21], [34, -21]]);
      path([[-38, 6], [-13, 6], [17, -7], [34, -7]], 3, pearl);
      dot([34, -21], 4, Math.max(beat(1), beat(2)), color);
      dot([34, -7], 4, Math.max(beat(0), beat(2)));
      ratio('81 : 80', 32);
      break;
    case 'neji':
      // Fixed grid versus near-equal harmonics. Offsets enlarged for clarity.
      for (let i = 0; i < 6; i++) path([[15 * i - 37.5, -27], [15 * i - 37.5, 27]], 2, pearl, .48);
      [-37.5, -26, -3, 6, 24, 37.5].forEach((x, i) => {
        path([[x, -17], [x, 17]], 5);
        dot([x, 0], 4, beat(i));
      });
      break;
    case 'temperaments':
      for (const sign of [-1, 1]) {
        path([[-36, sign * 22], [-13, sign * 22], [11, 0], [36, 0]], 5);
        dot([-36, sign * 22], 5, beat(0), color);
      }
      dot([36, 0], 6, beat(1));
      break;
    case 'otonal-utonal':
      for (const sign of [-1, 1]) {
        const y = 30 * sign;
        for (const x of [-30, 0, 30]) {
          path([[0, 0], [x, y]], 3.5);
          dot([x, y], 5, beat(sign < 0 ? 0 : 1), sign < 0 ? pearl : color);
        }
      }
      dot([0, 0]);
      break;
    case 'subharmonic-series':
      for (let i = 0; i < 4; i++) {
        const r = 10 * (i + 1), y = i * 19 - 29;
        path([[-r, y], [r, y]], 5);
        dot([-r, y], 3.5, beat(i));
        dot([r, y], 3.5, beat(i));
      }
      break;
    case 'equal-tuning':
      for (let i = 0; i < 5; i++) {
        arc(31, i / 5 + .025, (i + 1) / 5 - .025, 5);
        path([polar(i / 5, 20), polar(i / 5, 40)], 3);
        dot(polar(i / 5, 31), 4.5, Math.max(beat(i), i ? 0 : beat(5)));
      }
      break;
    case 'tonality-diamond':
      for (const k of [-1, 0, 1]) {
        for (const sign of [-1, 1]) path([[20 * (k - 1), sign * 20 * (k + 1)], [20 * (k + 1), sign * 20 * (k - 1)]], 3);
      }
      for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
        dot([20 * (x + y), 20 * (x - y)], 4.5, beat(x + 1), x === y ? pearl : color);
      }
      break;
    case 'rtt':
      // Map two paths in a ratio lattice onto a single chain of generators.
      for (const y of [-32, -13]) path([[-36, y], [12, y]], 2.5);
      for (let i = 0; i < 3; i++) {
        const x = i * 24 - 36;
        path([[x, -32], [x, 26]], 2.5, color, .65);
        path([[x, -13], [x + 24, 26]], 2.5, color, .65);
        for (const y of [-32, -13]) dot([x, y], 3.5, 0, color);
      }
      path([[-36, 26], [36, 26]]);
      for (let i = 0; i < 4; i++) dot([24 * i - 36, 26], 4, beat(i));
      break;
    case 'well-temperament':
      // Twelve keys. Petal length represents key colour, not step size.
      [21, 24, 29, 32, 36, 39, 39, 36, 32, 29, 25, 23].forEach((r, i) => {
        const light = beat(i < 4 || i > 9 ? 0 : 1);
        path([polar(i / 12, 12), polar(i / 12, r + 3 * light)], 7, i % 3 ? color : pearl);
      });
      arc(42, 0, 1, 2, color, .7);
      break;
  }
}
