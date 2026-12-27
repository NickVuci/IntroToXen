import { exampleFor } from './examples.js';

const tau = Math.PI * 2;
const fifth = Math.log2(1.5); // one turn is an octave
const polar = (turn, r) => [Math.sin(turn * tau) * r, -Math.cos(turn * tau) * r];

export const staves = {
  chords: { space: 72, mid: 64 },
  melodies: { space: 56, mid: 78 }
};

// Draw directly into the map's 640px sprite. The 2D map uses a copy of the
// resting frame, so only the centered sprite needs updating during playback.
export function paint(c, id, color, variant, elapsed = null, drawStaff = true) {
  const score = exampleFor(id, variant);
  const playing = elapsed !== null;
  const progress = playing ? elapsed / score.duration : 0;
  const pulse = Math.sin(Math.PI * progress);
  function beat(i) {
    if (!playing || i < 0 || i >= score.count) return 0;
    const t = (elapsed - i * score.step) / score.sustain;
    return t > 0 && t < 1 ? Math.sin(Math.PI * Math.sqrt(t)) : 0;
  }

  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, 640, 640);
  c.translate(320, 320);
  c.lineJoin = c.lineCap = 'round';

  function line(f, n = 150, width = 5, alpha = 1, ink = color) {
    c.beginPath();
    for (let k = 0; k <= n; k++) c.lineTo(...f(k / n));
    c.lineWidth = width;
    c.globalAlpha = alpha;
    c.strokeStyle = ink;
    c.stroke();
  }
  function segment(x, y, x2, y2, width = 5, alpha = 1, ink = color) {
    line(t => t ? [x2, y2] : [x, y], 1, width, alpha, ink);
  }
  function dot(x, y, r = 10, ink = '#fff') {
    c.globalAlpha = 1;
    c.fillStyle = ink;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function notehead(x, y, space, light) {
    c.globalAlpha = 1;
    c.fillStyle = light > .35 ? '#fff9e9' : color;
    const size = space * (1 + .12 * light);
    c.beginPath();
    c.ellipse(x, y, .67 * size, .45 * size, -.44, 0, tau);
    c.fill();
  }
  if (drawStaff && staves[id]) {
    const { space, mid } = staves[id];
    for (let k = -2; k <= 2; k++) segment(-278, mid + k * space, 278, mid + k * space, 5, .7);
  }
  function partial(k, y, height, light, ink = color, sign = 1) {
    line(t => [t * 500 - 250, y + sign * (height + light * 6) * Math.sin(t * tau * k)],
      240, 7 + light * 3, .95, light > .4 ? 'white' : ink);
  }

  switch (id) {
    case 'pitch':
      // The original single wave from Notes.
      line(t => [t * 500 - 250, 126 * Math.sin((t - progress) * tau)], 240, 7, .95);
      break;
    case 'notes': {
      // A single eighth note, with a tapered flag.
      const y = 160 - 38 * beat(0);
      segment(26, y - 22, 26, y - 373, 14);
      c.beginPath();
      c.moveTo(19, y - 373);
      c.bezierCurveTo(24, y - 240, 168, y - 290, 105, y - 129);
      c.bezierCurveTo(215, y - 278, 51, y - 283, 33, y - 373);
      c.fillStyle = color;
      c.fill();
      notehead(-53, y, 134, beat(0));
      break;
    }
    case 'chords': {
      // F, A and C on consecutive spaces, sharing a stem.
      const { space, mid } = staves[id];
      segment(45, 162, 45, -224, 9);
      for (const step of [1.5, .5, -.5]) notehead(0, mid + step * space, space, beat(0));
      break;
    }
    case 'melodies': {
      // Two beamed pairs and a quarter note. The onset order is left to right.
      const { space, mid } = staves[id];
      const heights = [1, 0, .5, -.5, .5];
      heights.forEach((step, k) => {
        const x = -228 + 110 * k, y = mid + step * space;
        const stem = x + 33, top = y - 190 + (k % 2 ? 28 : 0);
        segment(stem, y - 7, stem, top, 8);
        if (k === 0 || k === 2) {
          // A shallow beam follows each pair's rising contour.
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(stem - 4, top - 3);
          c.lineTo(stem + 114, top - 31);
          c.lineTo(stem + 114, top - 7);
          c.lineTo(stem - 4, top + 21);
          c.fill();
        }
        notehead(x, y, space, beat(k));
      });
      break;
    }
    case 'intervals':
      line(t => [t * 574 - 287, 130 * Math.sin((t - progress) * tau * 2)], 220, 8);
      line(t => [t * 574 - 287, 130 * Math.sin((t - progress) * tau * 3)], 280, 8, 1, '#fff3ba');
      break;
    case 'just-intonation': {
      // One shared repeat, as in the video's interval scene. Crests meet
      // at the outer guides. Each interior box spans one voice's cycle.
      const [p, q] = score.ratio.split('/').map(Number);
      const glow = playing ? Math.max(0, Math.min(1, elapsed / .045, (score.duration - elapsed) / .12)) : 0;
      // Draw the shared horizontal edge once so it has the same weight.
      const top = -224, row = 154;
      for (const x of [-280, 280]) segment(x, top, x, top + 2 * row, 5, .75);
      for (const y of [top, top + row, top + 2 * row]) segment(-280, y, 280, y, 4, .58);
      for (const [cycles, start] of [[p, top], [q, top + row]]) {
        for (let k = 1; k < cycles; k++) {
          const x = -280 + 560 * k / cycles;
          segment(x, start, x, start + row, 4, .58);
        }
        const wave = t => [560 * t - 280, start + row / 2 - 54 * Math.cos(t * tau * cycles)];
        c.save();
        if (glow) {
          c.shadowColor = color;
          c.shadowBlur = 22 * glow;
          line(wave, 280, 16, .7 * glow);
          c.shadowBlur = 9 * glow;
        }
        line(wave, 280, 7 + 2 * glow, 1, 'white');
        c.restore();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#86d6c2';
      c.font = 'bold 92px Arial';
      c.textAlign = 'center';
      c.fillText(score.ratio, 0, 213);
      break;
    }
    case 'period':
      line(t => polar(t, 245), 180);
      dot(...polar(playing ? Math.min(1, elapsed / score.step) : 0, 245), 17 + 5 * beat(1));
      break;
    case 'generated-collection': {
      // Stack the same fifth used by the MOS rings. Leave the chain open.
      line(t => polar(t, 245), 180);
      const points = score.events.map((_, k) => polar(k * fifth, 245));
      for (let k = 1; k < points.length; k++) {
        const fraction = playing ? Math.min(1, elapsed / score.step - k + 1) : 1;
        if (fraction <= 0) break;
        const [x, y] = points[k - 1], [u, v] = points[k];
        segment(x, y, x + (u - x) * fraction, y + (v - y) * fraction, 5, .9);
      }
      points.forEach((point, k) => {
        if (!playing || elapsed >= k * score.step) dot(...point, 15 + beat(k) * 8);
      });
      break;
    }
    case 'otonal-utonal':
      // Otonal rises above the shared fundamental, utonal falls below. Highlight
      // partials 4, 5 and 6 first as multiples, then as divisors.
      partial(1, 0, 18, 0, 'white');
      for (let k = 2; k <= 6; k++) {
        const y = (k - 1) * 49;
        partial(k, -y, 16, k >= 4 ? beat(0) : 0);
        partial(k, y, 16, k >= 4 ? beat(1) : 0, '#8dbdf0', -1);
      }
      break;
    case 'harmonic-series':
    case 'subharmonic-series':
    case 'harmonies': {
      const n = id === 'harmonies' ? 5 : 12;
      const direction = id === 'harmonic-series' ? -1 : 1; // Canvas y increases downward.
      for (let k = 1; k <= n; k++) {
        const y = (k - (n + 1) / 2) * 490 / n * direction;
        const light = n === 5 ? beat(k % 2) : beat(k - 1);
        partial(k, y, 180 / n, light);
      }
      break;
    }
    case 'moments-of-symmetry': {
      const seq = [2, 3, 5, 7, 12];
      seq.slice(0, 3 + variant).forEach((n, j) => {
        const r = (j + 1) * 264 / (3 + variant);
        line(t => polar(t, r), 180, 5, .9);
        for (let k = 0; k < n; k++) {
          line(t => polar(k * fifth, r * (1 - t / (j + 1))), 1);
          dot(...polar(k * fifth, r), 9, k >= (seq[j - 1] || 0) ? 'white' : color);
        }
      });
      if (playing) {
        const turns = Array.from({ length: seq[2 + variant] }, (_, k) => k * fifth % 1);
        turns.sort((a, b) => a - b).concat(1).forEach((turn, k) => {
          if (beat(k)) dot(...polar(turn, 264), 22 * beat(k));
        });
      }
      break;
    }
    case 'equal-tuning':
    case 'neji':
    case 'scales': {
      const scale = id === 'scales', n = scale ? 7 : 12;
      line(t => polar(t, 245), 180);
      const pt = k => polar(scale ? [0, 2, 4, 5, 7, 9, 11, 12][k % 7] / 12 :
        k * (id === 'neji' ? fifth : 7 / 12), 245);
      for (let k = 0; k < n; k++) {
        dot(...pt(k), 14);
        line(t => pt(k + t * (scale ? 2 : 1)), 1, 5, .8);
      }
      if (playing) {
        score.events.forEach((_, k) => {
          const light = beat(k);
          // The two stars visit the rim by fifths, the examples by scale step.
          const point = scale ? pt(k) : pt((7 * k) % 12);
          if (light) dot(...point, 25 * light, color);
        });
      }
      break;
    }
    case 'commas':
      for (let k = 0; k < 26; k++) {
        line(t => [t * 574 - 287, 130 * Math.sin(t * tau * 5 + k * .072) + k * 3 - 39], 200, 3, .34);
      }
      line(t => [t * 574 - 287, 130 * Math.sin(t * tau * 5)], 220, 8 + 5 * beat(0));
      line(t => [t * 574 - 287, 130 * Math.sin(t * tau * 5.15 + pulse)], 280, 8 + 5 * beat(1), 1, '#fff3ba');
      break;
    case 'tonality-diamond':
      for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) {
        const X = (x + y) * 65, Y = (x - y) * 65;
        dot(X, Y, 12 + 8 * beat(x + 1));
        if (x < 2) line(t => [X + 65 * t, Y + 65 * t], 1);
        if (y < 2) line(t => [X + 65 * t, Y - 65 * t], 1);
      }
      break;
    case 'temperaments':
    case 'rtt':
    case 'well-temperament': {
      const turns = id === 'temperaments' ? 2 : 4;
      const shift = id === 'rtt' ? progress * tau : pulse;
      for (let k = 0; k < 20; k++) {
        line(t => [250 * Math.sin(t * tau * 3 + k * .09),
          235 * Math.sin(t * tau * turns + k * .12 + shift)], 300, 4, .65);
      }
      break;
    }
  }
}
