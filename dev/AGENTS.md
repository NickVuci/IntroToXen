# Working on IntroToXen

For people and coding assistants. If something here stops being true, fix it in the same change.

## What this repository owns

The Classroom (concept map and lessons), the Practice Room and the Reference Library, plus the platform's
[master plan](PROJECT_GUIDE.md). [ROADMAP.md](ROADMAP.md) tracks this repository's own tasks.

## What it may import

Plain HTML, CSS and JavaScript, with no build step and no framework.

- **Maths** comes from XenCore's published library, only through `shared/xen/`. Nothing here keeps its own
  copy or works out tuning maths itself.
- **Interval names** for the 15-odd-limit come from `shared/xen/names.js`, so the lab, the Library and the
  ear trainer always agree.
- **Sound** comes from `audio/synth.js`, until lessons move to XenSound.
- **The Studio** is framed at `/XenStudio/?xen-lesson=<id>` by `studio/xenroll.html`. Fix the Studio in
  [XenStudio](https://github.com/NickVuci/XenStudio), not here.

## Test

```sh
node --import ./tests/xencore.mjs --test tests/*.test.*
```

Offline, set `XENCORE_LIB` to a local copy of the library file. After a change to a page, also walk through
the JI lesson in a real browser with `tests/browser-flow.mjs`. Run `tests/phone-flow.mjs` for touch
navigation and phone layouts in portrait and landscape.

## Ship

Work on a branch and open a pull request. Nothing runs the tests for you here, so run them and say in the
pull request which ones passed.

For the public preview, push the tested changes to `dev`. Keep `main` untouched until the owner approves
a release. From the dev checkout, run `bash .github/publish-pages.sh` after a push to dev or an approved
merge to main. The script builds `gh-pages` from the **remote** branches and checks that the root site
matches main. Running it with no changes is safe. Never merge the generated gh-pages branch into main.

With GitHub Pages set to **Deploy from a branch → gh-pages → / (root)**, a push to gh-pages publishes
`main` at <https://nickvuci.github.io/IntroToXen/> and `dev` at <https://nickvuci.github.io/IntroToXen/dev/>.
If Pages still points at main, only the root site is published. The two paths share browser storage.
Use a private window for a separate test session.
