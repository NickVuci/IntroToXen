# IntroToXen status

Status of this repo's part of the [master plan](PROJECT_GUIDE.md): the Classroom, Practice Room and Reference Library. The master plan owns the phases, decisions and order; this file only tracks this repo's tasks. Updated 2026-12-12 (main at 54ee434).

## Done

- 21-concept MVP map on the concept map page, with mobile navigation (#11).
- A lesson file for every concept, built on the JI lesson's shape; mobile lessons have named navigation and touch controls (#10).
- JI lesson complete: video, lab, exercises and composition. The lab and exercises open XenStudio, in `studio/xenroll.html`, which frames `/XenCore/workstation/` and checks each task with `shared/xen/lesson-roll.js` (#9).
- `studio/index.html` and `workstation/` redirect to XenStudio.
- Reference Library: the 15-odd-limit atlas at `library/index.html`.
- Practice Room: the odd-limit ear trainer (copied from NickVuci/OddLimitEarTrainer at 95695ee) at `practice/index.html`.
- One source for math and sound inside this repo: `shared/xen/` over XenCore's published bundle (`shared/xen/core.js` imports `https://nickvuci.github.io/XenCore/lib/xen-tune-core.browser.js`; the vendored copy is gone), and `audio/synth.js`.

## To do

Grouped by master plan phase.

### Phase 1: one foundation

- [x] Replace the vendored `shared/xen-tune-core.browser.js` with XenCore's published bundle (13 December 2026). The unit tests pass on it, and the Reference Library and Practice Room render the same text as with the old copy.
- [ ] Move `audio/synth.js` users onto XenSound. Its browser bundle is published beside the math at `https://nickvuci.github.io/XenCore/lib/xensound.browser.js`.
- [ ] Settle one project format with XenCore (`xen-workstation-project-v1` versus this repo's `xen-project` v1) and convert saved lesson work if needed.

### Phase 2: one front door

- [ ] Publish under nickvuci.com with the shared header and theme, linked from Directory.
- [ ] Whole-session export and import (map progress, task progress, saved scales and projects).

### Phase 3: Studio

- [ ] Generalize the JI lesson view of XenStudio so any lesson can configure it.
- [ ] Bring the 15-limit scale builder from `studio/studio.js` into XenCore, then delete `studio/studio.js`.

### Phase 4: Classroom

- [ ] Move the map's nodes and links out of `map.js` into `curriculum.json`.
- [ ] Five-stage lesson format (video, lab, composition, confirmation, completion slide); old lesson files must keep loading.
- [ ] Generalize the JI lab's one-off handoff into `shared/lab-bridge.js` (`ready`, `progress`, `complete`).
- [ ] Replace placeholders with real labs, tasks and videos. 19 of 21 lessons still use `animations/placeholder.html` or `applets/placeholder.html` (harmonic series has its own video and lab; subharmonic series its own lab). Order: JI branch, equal tunings, generated scales and MOS, temperament.

### Phase 5: Practice Room and Library

- [ ] Decide whether the OddLimitEarTrainer repo is retired or kept as the source.
- [ ] Shared exercise engine with progress tracking.

### Housekeeping

- [ ] Classify the 9 prototypes in `applets/prototypes/` as reuse, refactor, wrap, replace or retire. `xenharmonic-workbench-copy.html` is an older duplicate.
- [ ] Tidy the root: `animationSample.html` and `harmonic-series.html`.
- [ ] Add AGENTS.md (test commands, conventions) and ARCHITECTURE.md (modules and data formats, storage keys).

## Testing

`node --import ./tests/xencore.mjs --test tests/*.test.*` runs the unit tests. The hook fetches XenCore's published math bundle; set `XENCORE_LIB` to a local copy of the bundle to test offline or against a XenCore checkout. `tests/browser-flow.mjs` is a manual Playwright walk through the JI lesson. Physical-device and listening checks of the XenStudio lesson flow have not been done.
