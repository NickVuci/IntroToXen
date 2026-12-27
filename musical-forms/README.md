# Musical Forms

The root index.html loads map.bundle.js. The deployable bundle is checked in for GitHub Pages. Edit map.js (camera and selection), arrival.js (opening flight), glyphs.js (drawings) or examples.js (listening examples) and rebuild from the repository root with Node.js and npm.

```sh
npm install --no-save --no-package-lock three@0.187.0 esbuild@0.28.2
npx esbuild musical-forms/map.js --bundle --minify --outfile=musical-forms/map.bundle.js
python -m http.server 8000
```

Open http://localhost:8000/ and check the 3D map and the 2D lesson map. Browsers without WebGL 2 open the 2D map directly.

The 3D view glides into place on load. The opening skips browser history restores and reduced motion. Selecting a concept takes over from the current camera position.

Both maps use the same resting frame. Each entry in `examples.js` gives pitches in Hz, with simultaneous pitches grouped in an array. The shared synth and the drawing use the same onset spacing. The first tap focuses the concept silently. Once centered, tap the glyph or its label to play the example. Further taps on the JI or MOS glyph cycle through ratios or scale sizes. Reduced motion skips the animation. The speaker button remembers mute across visits.

With Playwright installed, run `node tests/map-flow.mjs http://localhost:8000/` from the repository root. Set `CHROME_BIN` to use a system Chromium.

The Xen by Joakim Bang Larsen is from https://en.xen.wiki/w/File:The_Xen.jpeg. The NV artwork is from Nick Vuci's homepage and Generalized Tonnetz. Three.js is included under the MIT license in THREE-LICENSE.txt.
