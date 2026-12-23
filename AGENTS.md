# Working on IntroToXen

For people and coding assistants. If something here stops being true, fix it in the same change.

## What this repository owns

The Classroom (concept map and lessons), the Practice Room and the Reference Library, plus the platform's
[master plan](PROJECT_GUIDE.md). [ROADMAP.md](ROADMAP.md) tracks this repository's own tasks.

## What it may import

Plain HTML, CSS and JavaScript, with no build step and no framework.

- **Maths** comes from XenCore's published library, only through `shared/xen/`. Nothing here keeps its own
  copy or works out tuning maths itself.
- **Sound** comes from `audio/synth.js`, until lessons move to XenSound.
- **The Studio** is framed at `/XenStudio/?xen-lesson=<id>` by `studio/xenroll.html`. Fix the Studio in
  [XenStudio](https://github.com/NickVuci/XenStudio), not here.

## Test

```sh
node --import ./tests/xencore.mjs --test tests/*.test.*
```

Offline, set `XENCORE_LIB` to a local copy of the library file. After a change to a page, also walk through
the JI lesson in a real browser: `tests/browser-flow.mjs` says how to run it. (`tests/phone-flow.mjs` does the
same at phone sizes but needs updating: it stops at the homepage, which has changed since it was written.)

## Ship

Work on a branch and open a pull request. Nothing runs the tests for you here, so run them and say in the
pull request which ones passed. Merging puts the pages live at <https://nickvuci.github.io/IntroToXen/>.
