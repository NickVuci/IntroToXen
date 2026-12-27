import * as T from 'three';

// The camera approaches from twice the usual distance. A short tail along
// the viewing axis makes nearby stars streak farther than distant ones.
export function startArrival(scene) {
  const count = Math.round(T.MathUtils.clamp(innerWidth * innerHeight / 2400, 190, 600));
  const positions = new T.BufferAttribute(new Float32Array(count * 6), 3);
  const colors = new T.BufferAttribute(new Float32Array(count * 6), 3);
  const palette = [0x90dfff, 0xb5aeff, 0xffdab0, 0xe1f5ff];
  for (let i = 0; i < count * 2; i += 2) {
    const x = Math.random() * 1.4 - .7;
    const y = Math.random() * 1.4 - .7;
    const z = Math.random() * 1.75 + .05;
    positions.setXYZ(i, x, y, z);
    positions.setXYZ(i + 1, x, y, z);
    const tint = new T.Color(palette[(i / 2) % palette.length]).multiplyScalar(.2 + Math.random() * .8);
    colors.setXYZ(i, tint.r, tint.g, tint.b);
    // The second vertex is black, so the tail fades under additive blending.
  }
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
      const t = Math.min(1, elapsed / 1.65);
      const speed = (1 - t) ** 2;
      stars.scale.set(span * aspect, span, span);
      for (let i = 1; i < positions.count; i += 2) {
        positions.setZ(i, positions.getZ(i - 1) - .046 * speed);
      }
      positions.needsUpdate = true;
      stars.material.opacity = .78 * smoothstep(t, 0, .1) * (1 - smoothstep(t, .36, .92));
      return {
        distance: span * (1 + (1 - t) ** 3),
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
