#!/usr/bin/env bash
# Run from the IntroToXen checkout after pushing changes to dev or merging into main.
# Build the publishing branch from remote snapshots, without touching the working tree.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
case "$(git remote get-url origin)" in
  https://github.com/NickVuci/IntroToXen|https://github.com/NickVuci/IntroToXen.git|git@github.com:NickVuci/IntroToXen.git) ;;
  *) echo 'Run this inside NickVuci/IntroToXen.' >&2; exit 1 ;;
esac
git fetch origin refs/heads/main:refs/remotes/origin/main refs/heads/dev:refs/remotes/origin/dev
live=$(git rev-parse origin/main)
preview=$(git rev-parse origin/dev)
if git cat-file -e "$live:dev" 2>/dev/null; then
  echo 'main already has a dev path. Stopping to protect its content.' >&2
  exit 1
fi
tree=$({ git ls-tree "$live"; printf '040000 tree %s\tdev\n' "$(git rev-parse "$preview^{tree}")"; } | git mktree)
test "$(git rev-parse "$tree:dev")" = "$(git rev-parse "$preview^{tree}")"
git diff --exit-code "$live" "$tree" -- . ':(exclude)dev'
parents=()
if git ls-remote --exit-code --heads origin gh-pages >/dev/null; then
  git fetch origin refs/heads/gh-pages:refs/remotes/origin/gh-pages
  last=$(git rev-parse origin/gh-pages)
  if [ "$(git rev-parse "$last^{tree}")" = "$tree" ]; then echo 'Pages already up to date.'; exit 0; fi
  parents=(-p "$last")
fi
commit=$(git commit-tree "$tree" "${parents[@]}" -m "Publish main ${live:0:8} and preview dev ${preview:0:8} under /dev/")
git push origin "$commit:refs/heads/gh-pages"
