# Musical Forms

The root index.html loads map.bundle.js. The deployable bundle is checked in for GitHub Pages. Edit map.js or glyphs.js and rebuild from the repository root with Node.js and npm.

```sh
npm install --no-save --no-package-lock three@0.187.0 esbuild@0.28.2
npx esbuild musical-forms/map.js --bundle --minify --outfile=musical-forms/map.bundle.js
python -m http.server 8000
```

Open http://localhost:8000/ and check both maps. The earlier homepage remains at ../classic.html and uses the original root map.js and map.css.

The 3D sprites and 2D icons use the same drawings in `glyphs.js`. Each example lists pitches in Hz. A nested array plays multiple pitches together. The map unlocks `audio/synth.js` on a user gesture and starts the example when the selected glyph reaches the center. Tap the center again to replay, or to cycle through Just Intonation ratios and MOS sizes. The speaker button remembers mute across visits. Reduced motion keeps the sound and skips the animation.

With Playwright installed, run `node tests/map-flow.mjs http://localhost:8000/` from the repository root to check the built homepage. Set `CHROME_BIN` to use a system Chromium.

The Xen by Joakim Bang Larsen is from https://en.xen.wiki/w/File:The_Xen.jpeg. The NV artwork is from Nick Vuci's homepage and Generalized Tonnetz. Three.js is included under the MIT license in THREE-LICENSE.txt.
