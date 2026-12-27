import * as T from 'three';

// The camera approaches from twice the usual distance. A short tail along
// the viewing axis makes nearby stars streak farther than distant ones.
export const flightMs = 1650;

function sample(t) {
  const { smoothstep } = T.MathUtils;
  return {
    distance: 1 + (1 - t) ** 3,
    tail: .046 * (1 - t) ** 2,
    opacity: .78 * smoothstep(t, 0, .1) * (1 - smoothstep(t, .36, .92))
  };
}

function starField() {
  const count = Math.round(T.MathUtils.clamp(innerWidth * innerHeight / 2400, 190, 600));
  const palette = [0x90dfff, 0xb5aeff, 0xffdab0, 0xe1f5ff];
  return Array.from({length: count}, (_, i) => {
    const x = Math.random() * 1.4 - .7;
    const y = Math.random() * 1.4 - .7;
    const z = Math.random() * 1.75 + .05;
    const tint = new T.Color(palette[i % palette.length]).multiplyScalar(.2 + Math.random() * .8);
    return { x, y, z, tint };
  });
}

export function startArrival(scene) {
  const field = starField();
  const positions = new T.BufferAttribute(new Float32Array(field.length * 6), 3);
  const colors = new T.BufferAttribute(new Float32Array(field.length * 6), 3);
  field.forEach(({x, y, z, tint}, index) => {
    const i = index * 2;
    positions.setXYZ(i, x, y, z);
    positions.setXYZ(i + 1, x, y, z);
    colors.setXYZ(i, tint.r, tint.g, tint.b);
    // The second vertex is black, so the tail fades under additive blending.
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', positions);
  geometry.setAttribute('color', colors);
  const stars = new T.LineSegments(geometry, new T.LineBasicMaterial({
    vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false
  }));
  stars.renderOrder = -1;
  scene.add(stars);

  let elapsed = 0;
  const { smoothstep } = T.MathUtils;
  return {
    update(dt, span, aspect) {
      elapsed += dt;
      const t = Math.min(1, elapsed * 1000 / flightMs);
      const flight = sample(t);
      stars.scale.set(span * aspect, span, span);
      for (let i = 1; i < positions.count; i += 2) {
        positions.setZ(i, positions.getZ(i - 1) - flight.tail);
      }
      positions.needsUpdate = true;
      stars.material.opacity = flight.opacity;
      return {
        distance: span * flight.distance,
        reveal: smoothstep(t, 0, .34),
        labels: smoothstep(t, .14, .53),
        done: t === 1
      };
    },
    dispose() {
      scene.remove(stars);
      geometry.dispose();
      stars.material.dispose();
    }
  };
}

// Project the same stars over either map, including browsers without WebGL.
// The vanishing point travels with the selected concept as it moves to center.
export function lessonStars(zoom, x, y) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none';
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  const field = starField();
  const focal = .5 / Math.tan(27 * Math.PI / 180); // 54° map camera
  document.body.append(canvas);
  let frame;
  function draw() {
    const t = Math.min(1, zoom.currentTime / flightMs);
    const { distance, tail, opacity } = sample(t);
    const pan = zoom.effect.getComputedTiming().progress ?? 0;
    const cx = T.MathUtils.lerp(x, innerWidth / 2, pan);
    const cy = T.MathUtils.lerp(y, innerHeight / 2, pan);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = opacity;
    for (const star of field) {
      const depth = distance - star.z;
      if (depth <= .001) continue;
      const dx = star.x * innerWidth * focal, dy = -star.y * innerHeight * focal;
      const x0 = (cx + dx / (depth + tail)) * dpr, y0 = (cy + dy / (depth + tail)) * dpr;
      if (x0 < 0 || x0 > canvas.width || y0 < 0 || y0 > canvas.height) continue;
      const x1 = (cx + dx / depth) * dpr, y1 = (cy + dy / depth) * dpr;
      const trail = ctx.createLinearGradient(x0, y0, x1, y1);
      trail.addColorStop(0, 'transparent');
      trail.addColorStop(1, star.tint.getStyle());
      ctx.strokeStyle = trail;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    frame = requestAnimationFrame(draw);
  }
  draw();
  return () => {
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}
