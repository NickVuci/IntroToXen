# Nick Vuci xenharmonic platform: master plan

This is the one plan for everything in Nick's xenharmonic repos. It says what the platform is, what has been decided, where the build stands and what comes next. Last updated 2026-12-23.

**How plans fit together.** Every other plan document is either a component plan that works inside this one, a status file that reports against it, or history. The [plan register](#plan-register) lists them all. When another document disagrees with this file, this file wins: fix the other document, or change this file first and say so.

**End goal:** consolidate everything in Nick's GitHub repos into one platform on one foundation, XenCore, keeping as much existing work as possible. User-facing features are kept; the 15-odd-limit atlas stays whole for now and is pruned later. Technical details are left to the developer's (Claude's) judgment and recorded in the repo's own docs.

## Where things stand (2026-12-23)

| Phase | Goal | Status |
| --- | --- | --- |
| 0 | Settle and test | In progress: Tonnetz merged, this plan written; decisions and the hands-on test session open |
| 1 | One foundation | Half done: lessons compose in XenStudio, temperament port done, IntroToXen math on XenCore's published bundle, and XenCore, XenSound, XenRoll and XenStudio each have a repo, tests and a page of their own; sound, project format and the Tonnetz catalog still split |
| 2 | One front door | Not started |
| 3 | XenStudio lesson integration | Mostly done for JI; scale builder and retiring `studio/` open |
| 4 | Fill the Classroom | Not started (19 of 21 lessons still have a placeholder video or lab) |
| 5 | Practice Room and Library | MVPs exist (ear trainer, 15-limit atlas); no shared engine yet |
| 6 | Lab and hardware | Started: Generalized Tonnetz sends progressions to XenStudio |
| 7 | The works | Not started; can start any time |

XenStudio got a new layout, tracks, microphone recording, WAV export, a mixer, copy and paste, and links from the JI lesson and Generalized Tonnetz on 11–12 December, which pulled phases 3 and 6 forward. On 23 December the code was sorted: the maths and the musical model into XenCore, everything that sounds into XenSound, the piano roll into XenRoll, and the app around it in XenStudio. No results from a physical phone, by ear or from a DAW are written down yet, which is why the test session in phase 0 comes next.

### Next up, in order

1. **Hands-on test session (phase 0).** XenStudio on your phone, tablet and desktop Safari; XenSound by ear; MIDI export in Reaper, Live and Bitwig; the JI lesson and Tonnetz handoffs. Follow [XenStudio's checklist](https://github.com/NickVuci/XenStudio/blob/main/docs/DEVICE_CHECKLIST.md) and write the findings down. Also decide whether to keep any part of the two XenStudio redesign commits from 12 December that were rolled back (`d4d788c`, `1ee2d4f`).
2. **Make the pending decisions** (see [Decisions](#decisions)).
3. **One project format and one math and sound source (phase 1)**, before more lessons are written.
4. **Publish the platform at nickvuci.com (phase 2).**
5. **Fill the Classroom (phase 4)**, in the order given there.

## What the platform is

A platform on nickvuci.com for learning, exploring, practicing, researching and composing xenharmonic music, built so theory is always tied to hearing and making music. It has one foundation, one front door, four rooms and a Lab.

- **Foundation: XenCore** (NickVuci/XenCore, formerly xen-tun-core). Exact math, musical data, rhythm and transport, and the project itself: its file, every edit, undo, tuning and MIDI export.
- **Sound** ([XenSound](https://github.com/NickVuci/XenSound)) renders instruments, mixes audio, and plays and exports whole projects, using XenCore.
- **Piano roll** ([XenRoll](https://github.com/NickVuci/XenRoll)) shows and edits notes and curves in any tuning, on any page, using XenCore. Lessons and applets that need a roll use this one: [try it](https://nickvuci.github.io/XenRoll/).
- **Editor** ([XenStudio](https://github.com/NickVuci/XenStudio)) is the app around the roll: panels, recording, files, lessons and the project's interface. It installs the three libraries as ordinary packages. Until 12 December the whole app was called XenRoll.
- **Front door: nickvuci.com** (NickVuci/Directory). One shared header and theme, links into every room.

The four rooms:

1. **Classroom** (NickVuci/IntroToXen). A nonlinear concept map. Each concept is one short lesson, and students may enter in any order; prerequisites guide but never lock.
2. **Studio: XenStudio.** The central creative space, exploration-first rather than a conventional DAW. Piano roll, tracks, tuning and rhythm rails, XenSound instruments, WAV and MIDI export. Notation, trackers, lattices and HexBoard layouts are planned as further views of the same musical objects. IntroToXen's old `studio/` workstation is being retired in its favour.
3. **Practice Room** (`practice/` in IntroToXen). Focused training (interval, chord and scale recognition, pitch, rhythm, instrument practice) with adaptive difficulty and tracking. The odd-limit ear trainer is its first tool.
4. **Reference Library** (`library/` in IntroToXen). Searchable, filterable and computational: JI intervals, limits, EDOs, temperaments and commas, MOS, chords, comma pumps. Its MVP is the whole 15-odd-limit atlas.

Plus the **Lab**: a home for experimental and standalone tools that need not meet lesson standards, such as the Temperament Lab, Generalized Tonnetz, the counterpoint engine and future harmonic entropy maps. Adding the Lab as a fifth area is a pending decision. Anything made in the Lab or a room can be sent to the Studio.

### Framework

Standard musicianship applied to the four pillars of xen theory, woven as a network: just intonation, equal tunings (EDOs), generated collections (MOS), and linear temperaments. Lessons teach concepts and how they connect, not individual EDOs, temperaments or limits.

### Audience

Three levels, each with its own entry point on the map: complete beginner, knows music theory, knows some xen theory.

### Lesson structure

Every lesson is built from the JI lesson as its template, is bite-sized and teaches a concept together with a practical use of it; there are no separate "technique" nodes. All lessons follow five stages:

1. **Video:** a concise explanation of one concept.
2. **Lab:** a playful, focused interactive demonstration.
3. **Composition:** a creative task in a lesson-configured view of the real Studio.
4. **Confirmation:** questions or a practical assessment.
5. **Completion:** a last slide linking to the map, the Studio, the concept's Xen Wiki page and its Reference Library pages.

Labs are purpose-built (sliders, drones, Lissajous figures) and need not resemble the Studio; they only share its math and audio. The composition stage is a real Studio project, so a student can open it unchanged in the full Studio. Labs can hand selected discoveries to it.

Write each title-page goal as a short, broad statement of something the learner can explain or do. Choose goals that fit the topic. Keep specific ratios, note counts, examples and completion rules in the activities. The JI goals illustrate the level of detail, and other lessons can use different verbs, subjects and numbers of goals.

The JI lab isolates two pitches. Move the upper pitch against the drone and watch the Lissajous figure settle at exact ratios. The Harmonic sound, on by default, also makes a near miss beat, so the lock can be heard. Sine keeps the plain drone. Scale building, melody writing, chord building and harmony writing belong to Exercises. The title page summarizes three broad goals. Exercises and the quiz retain video cues and lab links for the five review topics.

Saved fragments, scales, chords, temperaments, comma pumps, layouts and compositions can be reused later. Prior work never constrains new work.

The existing classroom framework, lesson content, video and interactive JI lab are preserved and integrated, not recreated.

## MVP concept map

21 concepts. Solid arrows mean "leads to"; dotted lines mean "related". Pitch and Equal tunings are the two starting points. This map replaces all earlier concept-list drafts. `musical-forms/map.js` draws it on the concept map page, and `conceptMap.md` lists it as text.

```mermaid
flowchart TD
    Pitch --> Notes --> Intervals
    Intervals --> Chords
    Intervals --> Scales
    Intervals --> JI
    Intervals --> Generator
    Intervals --> Period
    Generator --> MOS
    Period --> MOS
    Scales --> MOS
    Chords --> Harmonies
    Scales --> Melodies
    Chords -.- JI
    Scales -.- JI
    Harmonies -.- JI
    JI -.- Melodies
    JI --> HS["Harmonic / overtone series"]
    JI --> Commas
    JI --> NEJI
    HS --> SS["Subharmonic / undertone series"]
    HS --> OU["Otonal / utonal"]
    SS --> OU
    OU --> TD["Tonality diamond"]
    Commas --> Temperament
    Temperament --> RTT
    Temperament --> WT["Well-temperament"]
    ET["Equal tunings"] --> RTT
    ET --> WT
    ET --> NEJI
```

| Concept | Leads to | Related |
| --- | --- | --- |
| Pitch | Notes | — |
| Notes | Intervals | — |
| Intervals | Chords, Scales, JI, Generator, Period | — |
| Chords | Harmonies | JI |
| Scales | MOS, Melodies | JI |
| Generator | MOS | — |
| Period | MOS | — |
| Harmonies | — | JI |
| Melodies | — | JI |
| JI | Harmonic/overtone series, Commas, NEJI | Chords, Scales, Harmonies, Melodies |
| Commas | Temperament | — |
| Harmonic/overtone series | Subharmonic/undertone series, Otonal/utonal | — |
| Subharmonic/undertone series | Otonal/utonal | — |
| Otonal/utonal | Tonality diamond | — |
| Temperament | RTT, Well-temperament | — |
| Equal tunings | RTT, Well-temperament, NEJI | — |
| MOS, Tonality diamond, NEJI, RTT, Well-temperament | — | — |

JI limits are taught as one lesson within JI; individual limits do not get lessons of their own.

### What fills each lesson

Most concepts already have something built that can become the lab or the drill. These matches are proposals; only JI and the harmonic series are done.

| Concept | Lab from | Practice drill | State |
| --- | --- | --- | --- |
| Pitch | Harmonic strings, PitchTracker | Pitch matching | Placeholder |
| Notes | Studio scale view | Singing a note back | Placeholder |
| Intervals | EdJiRuler, ScaleCircle | Interval recognition | Placeholder |
| Chords | Generalized Tonnetz chord builder | Chord recognition | Placeholder |
| Scales | ScaleCircle, scale builder | Scale degrees (UniversalSolfegeTrainer) | Placeholder |
| JI | Existing JI lab, XenStudio | Odd-limit ear trainer | Complete |
| Generator | MOS explorer | Hear the generator chain | Placeholder |
| Period | MOS explorer | Hear the period | Placeholder |
| MOS | MOS explorer, MosEdoJiCircle, MosAnimation | Large and small steps | Placeholder |
| Harmonies | Tonality Diamonds player | Chord recognition | Placeholder |
| Melodies | MOS Melody Engine | Melody dictation | Placeholder |
| Harmonic series | Existing lab, vf-lab | Partial identification | Own video and lab |
| Subharmonic series | Existing lab | Partial identification | Lab only, no video |
| Otonal and utonal | TonalityDiamondApplet | Which of the two | Placeholder |
| Tonality diamond | TonalityDiamondApplet, trainer lattices | Full odd-limit stages | Placeholder |
| Commas | SimpleCommaVisualizer, CommaWorkbench | Hear the drift | Placeholder |
| NEJI | New work (none found) | JI versus near-JI | Placeholder |
| Temperament | Temperament Workbench, Generalized Tonnetz tempering view | Tempered versus just | Placeholder |
| RTT | Temperament Lab, CommaWorkbench | Mapping exercises | Placeholder |
| Equal tunings | EDO explorer, Generalized Tonnetz | Steps of an EDO | Placeholder |
| Well-temperament | New work (none found) | Compare keys | Placeholder |

## Scope and conventions

- JI up to the 15-odd-limit.
- EDOs up to about 72.
- MOS with 5–9 notes ("diatonics"), named only by xL ys pattern.
- Major linear temperaments up to the 13-limit. Core set: meantone (plus septimal), superpyth, mavila, porcupine, magic, pajara, orwell, miracle.
- Flexible applications (e.g. shifting MOS generator or period) are outside the core.
- EDO intervals appear as steps\EDO, then cents, then nearest JI, then standard name (Xen Wiki name if there is no conventional one).
- No "k-step" terminology.
- "Generated collections" is the broad category; MOS are a special class, taught after it.
- Temperament logic follows Keenan and Blumeyer's RTT guide on the Xen Wiki.

These limits are curriculum scope, not engine limits. The engine supports exact rationals, monzos, arbitrary primes and subgroups, any EDO and non-octave periods, and assumes neither 12-TET nor octave equivalence. Where traditions define a term differently, the chosen interpretation is documented.

## Architecture

Five layers; a mathematical operation never depends on a UI component or audio context.

- **Mathematical engine:** ratios, intervals, tunings, scales, temperament mappings.
- **Musical data model:** pitches, intervals, notes, chords, tunings, fragments, tracks, compositions.
- **Audio engine:** arbitrary-frequency synthesis, scheduling, polyphony, drones, looping, MIDI export; later MPE input and HexBoard.
- **Application services:** persistence, search, project management, reference lookup, moving material between apps.
- **User interfaces:** Classroom, Studio, Practice Room, Reference Library, Lab.

XenCore owns math and musical logic. XenSound owns audio rendering. XenRoll owns the piano roll. XenStudio and the other applications own their interfaces and services. Every musical object keeps three things apart: its mathematical identity, its mapping under a tuning, and its realized frequency. Exact JI ratios are never stored only as floats or cents.

### How the pieces connect today

- **Lessons to the Studio:** `studio/xenroll.html` in IntroToXen frames the live XenStudio editor (`/XenStudio/?xen-lesson=<id>`), passes the lesson's scale and task, and checks the result with `shared/xen/lesson-roll.js`. A push to XenStudio reaches the lessons in about a minute. The old address, `/XenCore/workstation/`, forwards there. `studio/index.html` redirects there.
- **Generalized Tonnetz to the Studio:** a progression link opens in XenStudio as native Bass and Chords tracks (Tonnetz 1.0, XenCore `1108bb3`).
- **Math and sound in IntroToXen:** math comes from XenCore's published bundle (`https://nickvuci.github.io/XenCore/lib/xen-tune-core.browser.js`, loaded once in `shared/xen/core.js`). Sound is still `audio/synth.js`; XenSound publishes its own bundle (`https://nickvuci.github.io/XenSound/lib/xensound.browser.js`) and phase 1 moves IntroToXen onto it.
- **Project formats:** XenStudio uses `xen-workstation-project-v1`. IntroToXen's old Studio used `xen-project` v1 (`.xenproj.json`). Phase 1 picks one.

### Technical decisions

- **Hosting:** free GitHub Pages under nickvuci.com. Directory owns the domain; IntroToXen and XenCore are served beside it, and Generalized Tonnetz has its own subdomain.
- **Foundation:** XenCore is the main logic of the suite, as self-sufficient as possible. It is TypeScript built to plain JavaScript bundles that pages import.
- **UI:** plain JavaScript throughout; no React.
- **Studio:** XenStudio owns the workstation. Settled in practice by IntroToXen PR #9 on 12 December 2026.
- **One source for math and sound:** no page keeps its own copy. IntroToXen pages take math from `shared/xen/` (over XenCore's published bundle) and, until phase 1 lands, sound from `audio/synth.js`. New applets import the math from `https://nickvuci.github.io/XenCore/lib/` and the sound from `https://nickvuci.github.io/XenSound/lib/`. The one exception is the Practice Room's microphone pitch tracker, which needs a separate input-only audio context.
- **Storage:** progress and saved work live client-side. Single projects export and import; a whole-session export and import is still to build.
- **Exports:** XenStudio exports WAV and three MIDI modes (MPE, split tracks with pitch bend, notes with .scl/.kbm/.tun) for Reaper, Live and Bitwig.
- **Lab completion:** each lab defines its own completion task.
- **Wiki:** the Xen Wiki is the only wiki linked.
- **Site layout (IntroToXen):** concept map at `index.html`, lessons in `lessons/` (rendered by `template.html`), labs in `applets/`, videos in `animations/`, rooms in `library/`, `practice/` and `studio/`, shared code in `shared/`. `workstation/` and `studio/index.html` only redirect.
- **Repo layout:** XenSound, XenRoll and XenStudio have their code in `src/` and their tests in `tests/`. XenCore has the maths in `src/`, and its music, rhythm, transport and project parts in `packages/`. In all four, `AGENTS.md` has the rules, and the README and `docs/` say what is true now. Records of finished work are not kept as documents: they are in the Git history, and for the engine and the Studio all together at [XenCore v0.1.1](https://github.com/NickVuci/XenCore/tree/v0.1.1/docs).
- **Licences:** MIT for IntroToXen, XenCore, XenStudio, XenSound, TemperamentExplorer and Directory (licence files still missing in TemperamentExplorer and Directory). Generalized Tonnetz keeps its own non-commercial licence.
- **Pitch rule:** degree notes over an exact-text scale, with direct-interval notes allowed.
- **Brand:** Nick Vuci house style, logo linking to nickvuci.com except on the homepage, light and dark themes on every page.

### Lab embedding

Existing labs run unchanged in an iframe on the lesson page and report through a small shared script, `shared/lab-bridge.js` (still to build).

- Labs send `ready`, `progress` and `complete` messages (postMessage) carrying the lesson id and a schema version.
- The lab decides what counts as complete.
- The lesson page checks the sender's origin, writes completion to the session store, and the concept map reads that store.
- The same bridge lets a lab hand chosen ratios or scales to the composition stage.
- The composition stage is not an iframe lab: it is the Studio loaded with a lesson config (preset scale, hidden panels), saving to the same session store.

Iframes keep working applets intact, isolate each lab's CSS and audio context, and need no build step. The cost is that each lab loads its own audio context and math bundle until rebuilt.

### Development policy

- Check open-source options before building (SonicWeave, Temperaments library, xen-dev-utils, Moment of Symmetry, sw-synth, xen-midi, Scale Workshop, the RTT library). They serve as independent checks of XenCore's results, not dependencies.
- Classify existing code as reuse, refactor, wrap, replace or retire. Nothing is deleted before its replacement is verified. "Mine, then archive" means move the useful parts first.
- Each repo's working rules are in its `AGENTS.md`: what it owns, what it may import, how to test and how to ship.
- Keep this file and each repo's status file accurate. Update this file's status table whenever a phase item is ticked.

## Build plan

Phases 0 to 3 join what exists. Phases 4 to 7 grow it. Videos and simple lessons can run alongside phase 3, and phase 7 need not wait for anything.

### 0. Settle and test

- [ ] Make the pending decisions below.
- [ ] One hands-on session: XenStudio on your devices, XenSound by ear, MIDI in your DAWs, HexBoard. [XenStudio's checklist](https://github.com/NickVuci/XenStudio/blob/main/docs/DEVICE_CHECKLIST.md) has the steps.
- [x] Merge the Generalized Tonnetz branch (1.0.0 released 12 December 2026).
- [x] Update the project guide into this master plan (12 December 2026).

Done when: decisions are recorded here and test findings are written down.

### 1. One foundation

- [x] Port the temperament work on XenCore's `phase-8a-temperament` branch onto the current API (XenCore P-1, in M.01–M.09).
- [ ] Move Generalized Tonnetz's temperament catalog into XenCore.
- [x] Publish XenCore's browser bundle at a stable URL and point IntroToXen at it instead of the vendored copy (13 December 2026). XenSound's bundle is at `https://nickvuci.github.io/XenSound/lib/`.
- [ ] Move IntroToXen's sound onto XenSound.
- [ ] Choose the one project format, with a converter for saved lesson work if needed.
- [x] Lessons compose in XenStudio (IntroToXen #9, 12 December 2026).
- [x] Give each piece its own repo and tests that fit it: strict for XenCore, XenSound and XenRoll, light for XenStudio, which should be quick to change (23 December 2026).
  - [x] 1. XenCore, XenSound and XenStudio each test and publish themselves, and lessons open `/XenStudio/` (23 December 2026).
  - [x] 2. XenCore gets the musical model: the project file, undo, edits, tracks, tuning and rhythm logic, MIDI export. XenSound gets playing and rendering projects (23 December 2026).
  - [x] 3. The piano roll separates from the rest of XenStudio, still inside its repo. It works on any page with only XenCore, and pages can add overlays and lanes to it (23 December 2026).
  - [x] 4. The piano roll moves to its own XenRoll repo, usable on any page, with strict tests in three browsers. XenStudio keeps a one-minute check and runs the rest at night (23 December 2026).
  - [x] 5. Each repo holds only its own documents, in the same simple folders (23 December 2026).

Done when: the JI lesson runs on current XenCore math, XenSound audio and the XenStudio project format with the same results.

### 2. One front door

- [ ] Publish the platform under nickvuci.com with the shared header and theme, linked from the Directory home page.
- [ ] Link the standalone applets from their rooms and the Lab.
- [ ] Add whole-session export and import.

Done when: lesson, lab, composition, practice and library all work on the live site.

### 3. XenStudio lesson integration

- [x] Lesson task view for JI: preset scale, task, check and completion (IntroToXen #9).
- [ ] Generalize the lesson view so any lesson can configure it (preset scale, hidden panels, completion report).
- [ ] Bring the 15-limit scale builder from `studio/` into XenStudio. Scala and tuning-file export already exist in XenStudio’s MIDI menu.
- [x] Redirect `studio/` to XenStudio.
- [ ] Delete the old `studio/studio.js` once nothing uses it.

Done when: every lesson's composition task opens in XenStudio and continues in the full Studio.

### 4. Fill the Classroom

- [ ] Move the map's nodes and links into data (`curriculum.json`).
- [ ] Move lessons to the five stages and build `shared/lab-bridge.js`, proven on the JI lesson first. Old lesson files must keep loading.
- [ ] Order: finish the JI branch, then equal tunings, then generated scales and MOS, then temperament.
- [ ] Per lesson: lab, composition task, drill, library page, then video.

Done when: no placeholder remains in the 21 concepts.

### 5. Practice Room and Library

- [ ] One exercise engine with progress tracking for ear, voice, rhythm and hands.
- [ ] Library queries over intervals, EDOs, MOS, temperaments, commas and pumps.
- [ ] Decide whether the OddLimitEarTrainer repo is retired or kept as the source the platform copies.

Done when: each lesson links to a working drill and library page.

### 6. Lab and hardware

- [x] Generalized Tonnetz sends progressions to XenStudio (12 December 2026).
- [ ] Make `xen-device` from the HexBoard code in the Temperament Lab and XenUltra.
- [ ] Send Temperament Lab, Counterpoint and Versette results to the Studio.
- [ ] Build what is missing: harmonic entropy maps, projective tuning space, fretting and flute finder, rhythm game.

Done when: a find in the Lab plays in the Studio and on the HexBoard.

### 7. The works

- [ ] Study the harmonic series and 15-odd-limit for schemata.
- [ ] Write the miniatures (JI, then MOS, then RTT pumps), then studies, then the xenharmonic Art of Fugue.
- [ ] Intro to Xen video series: rebuild Episode 1 (Just Intonation) as code in NickVuci/IntroToXen-Video, then the episodes in the revised order.

Sketching miniatures early will show what the Studio lacks.

### Engine track

The engine and the Studio were built in numbered milestones. What each repo has and what is open is on its own page: [XenCore](https://github.com/NickVuci/XenCore/blob/master/docs/ROADMAP.md), [XenSound](https://github.com/NickVuci/XenSound/blob/main/docs/STATUS.md) and [XenStudio](https://github.com/NickVuci/XenStudio/blob/main/docs/STATUS.md).

| Milestone | What | State |
| --- | --- | --- |
| B.01–B.03 | Workstation, Xen Rhythm, XenTonal | Accepted (automated) |
| B.04 | Release consolidation, repository cleanup | Closed; physical acceptance B.04.2 open |
| B.05 | XenSound instruments and sound studio | On master; listening checks open |
| B.06 | Integrated evaluation and Test Mode | On master; guided suites not yet run |
| B.07 | Rhythm rail, lanes, tempo, editing, snapping | B.07.2–B.07.7 on master |
| B.08.1 | MIDI export (three modes) | On master |
| XenStudio UX | Piano-roll redesign, tracks, microphone, mixer, lesson and Tonnetz import | On master, 11–12 December 2026 |

The three libraries get a version tag with every change (`v0.1.1` and so on). XenStudio has no versions: `main` is live.

## Decisions

### Settled

- XenStudio owns the workstation.
- Plain JavaScript UIs, no React; XenCore is the foundation.
- 21-concept MVP map; five-stage lessons; the Xen Wiki is the only wiki linked.
- Studio export: WAV plus MPE, split-track and tuning-file MIDI.

### Pending

| Question | Recommendation |
| --- | --- |
| Add the Lab as a fifth area? | Yes. It gives experiments a home. |
| What happens to the Simplified Xen Wiki? | Pause it. Keep linking the Xen Wiki until its pilot articles are reviewed. |
| Retire XenUltra? | Yes, after its HexBoard and game code move. It uses React. |
| Which comes first, lessons or merging? | Phases 1 and 2 first, so lessons are written once. |
| Do the Temperament Lab composer and the Counterpoint V1 editor become full composition editors? | No. Keep them as generators that send pieces to the Studio, so composing is built once. This affects Temperament Lab composition phases 5–8 (not started) and Counterpoint milestones 04.6 and 09a (authorized under that repo's D238, which stands until you decide). Both plans carry a note pointing here. |
| Keep any part of the rolled-back XenStudio redesign (`d4d788c`, `1ee2d4f`)? | Decide after the test session. |

### Deferred until the build reaches them

- The practical use each MVP concept's lesson teaches.
- Confirmation stage format (the JI lesson is the default meanwhile).
- Where the creative work sits on the site (miniatures and the Art of Fugue cycle).
- Who produces the lesson videos.

## Every repo and applet

Nothing is removed until its replacement works.

| Project | Goes to | Action |
| --- | --- | --- |
| XenCore | Math and musical logic | Keep as the core |
| XenSound | Audio engine | Shared synthesis and rendering |
| XenRoll | Piano roll | Shared by the Studio, lessons and applets |
| XenStudio | Studio | The app around the piano roll |
| IntroToXen | Classroom, Practice Room, Library | Keep; move onto XenCore |
| IntroToXen-Video | Classroom videos | Keep |
| Directory | Front door (nickvuci.com) | Keep |
| GeneralizedTonnetz | Lab, Chords and Equal tunings lessons | Keep; sends progressions to XenStudio |
| JI-Lattice, edoLatticeWebapp | Generalized Tonnetz | Archive now; Tonnetz 1.0 reached parity |
| TemperamentExplorer (Temperament Lab) | Lab | Keep; share math and device code; composer hands off to the Studio |
| XenharmonicCounterpoint | Studio assistant | Keep; connect to the project format |
| MOS Versette, MOS Melody Engine | Studio assistant | Join with Counterpoint |
| counterpoint_simple_full | None | Archive |
| OddLimitEarTrainer | Practice Room | Keep as source; platform copies it |
| MicrotonalEarTrainer, UniversalSolfegeTrainer, PitchTracker | Practice Room | Mine, then archive |
| Fifteen-limit atlas | Reference Library | Keep whole for now |
| 70Modes (31-EDO notation) | Library | Keep as a reference page |
| CommaWorkbench, SimpleCommaVisualizer | Library, Commas lesson | Mine, then archive |
| TonalityDiamondApplet, Tonality Diamonds player | Diamond lessons | Combine |
| wiki-applets | Diamond, temperament visualizer | Mine, then archive |
| EdJiRuler, ScaleCircle, TemperedOctaveEqualTuningApplet | Interval and scale labs | Keep as labs |
| MosEdoJiCircleV1.0.0, MosAnimation | MOS lesson | Mine, then archive |
| XenharmonicWorkspace | MOS lab | Mine horograms and lattices, then archive |
| XenUltra | `xen-device`, rhythm game | Mine, then archive (pending decision) |
| DR-Applet, vf-lab | Lab | Keep |
| SimplifiedXenWiki | Undecided | Pending decision |
| Hex Tab Atlas and docs | Lab and Practice Room | Give the applet a repo |
| SoundBathGenerator | Outside the platform | Leave as is |
| GitHubAdmin | Repository tooling (branch rulesets) | Outside the platform |
| Standard Mode Player, XenUltra Playground, old Workbench copies | None | Archive |
| tessera, Isoharmonics (forks) | Reference only | No action |

## Plan register

Every plan document found across the repos and Claude Docs on 12 December 2026, and how it relates to this file.

| Document | Role | Status |
| --- | --- | --- |
| This file | Master plan | Current |
| [IntroToXen ROADMAP.md](ROADMAP.md) | Classroom, Practice Room and Library task list | Status file under this plan |
| [XenCore docs/ROADMAP.md](https://github.com/NickVuci/XenCore/blob/master/docs/ROADMAP.md), [XenSound docs/STATUS.md](https://github.com/NickVuci/XenSound/blob/main/docs/STATUS.md), [XenStudio docs/STATUS.md](https://github.com/NickVuci/XenStudio/blob/main/docs/STATUS.md) | What each has and what is open | Status files under this plan |
| XenCore milestone records (`docs/B02*` and `docs/B03*`, the others [at v0.1.1](https://github.com/NickVuci/XenCore/tree/v0.1.1/docs)), XenSound `docs/history` | How the engine and the Studio were worked out | Historical |
| XenCore `docs/plan/PLAN.md`, `PHASES.md`, `PHASE_2_PLAN.md`, `PHASE_3_PLAN.md` | Original math library plans | Historical; design rules still apply |
| GeneralizedTonnetz `CONSOLIDATION_PLAN.md` | Lattice merge | Component; done except archiving the old repos |
| TemperamentExplorer `docs/COMPOSITION_SUITE_PLAN.md` | Temperament Lab composer | Component; phases 5–8 wait on a pending decision |
| TemperamentExplorer `docs/HEXBOARD_WORKSPACE_PLAN.md`, `CLEANUP_PLAN.md` | Temperament Lab internals | Component |
| XenharmonicCounterpoint `ROADMAP.md` | Counterpoint engine V1 | Component; overlap of 04.6 and 09a with the Studio flagged; D238 stands until the owner decides |
| IntroToXen-Video `claude/ep1-code-restoration-handoff.md` | Episode 1 rebuild | Component |
| XenUltra `docs/ROADMAP.md` | Earlier React workstation | Superseded by this plan |
| XenharmonicWorkspace `dev/roadmap-2025-08-21.md` and `dev/*-plan.md` | Earlier MOS workspace | Historical |
| MosEdoJiCircleV1.0.0 `dev/plans/`, CommaWorkbench `dev/PUMPS_AUDIO_PLAN.md` | Applet feature plans | Frozen; those applets are mined, then archived |
| Claude Doc "Nick Vuci xenharmonic platform: map and full plan" (9 December 2026) | Source of this plan's phases | Superseded by this file |
| Claude Doc "Xenharmonic Playground: Project Status and Open Questions" (11 November 2026) | Earlier status | Superseded by this file |
| Claude Whiteboard "Everything xenharmonic: how it all fits" | Visual map | Matches this plan as of 10 December 2026 |
| Claude Doc "Intro to Xen: revised episode order…" | Video series order | Component |
| Claude Doc "XenCore Rhythm Controls — UX/UI Audit and Lane Redesign" | B.07 design | Component; implemented |
