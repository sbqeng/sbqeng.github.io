#!/usr/bin/env bash
# Puts the finished report into a folder of the test-reports repository, which GitHub Pages shows to everyone.
#   scripts/publish-report.sh <address of the repository> <folder, for example pull-28>
# The repository keeps one commit and the reports of the newest pull requests, because old ones only take space.
set -euo pipefail
address=$1
folder=$2
pull_requests_to_keep=20 # besides the one of this run

publish() {
  local copy
  copy=$(mktemp -d)
  git clone --quiet --depth 1 "$address" "$copy" || return 1
  rm -rf "${copy:?}/$folder"
  mkdir -p "$copy/$folder"
  cp -r allure-report/. "$copy/$folder" || return 1
  cd "$copy" || return 1
  # Allure adds Google Analytics to its pages. People who open our reports are not to be counted by anyone.
  sed -i '/googletagmanager/,/<\/script>/d' "$folder/index.html"
  touch .nojekyll # Pages shows the files as they are
  find . -maxdepth 1 -name 'pull-*' ! -name "$folder" | sort -V | head -n "-$pull_requests_to_keep" | xargs -r rm -rf
  git add --all
  git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
    commit --quiet --amend --reset-author --message 'Test reports' &&
    git push --quiet --force-with-lease
}

# Two runs can finish together. The second push is refused then, so it starts again from the newest version.
for _ in 1 2 3; do
  if (publish); then exit 0; fi
  sleep 5
done
echo "The report could not be published to the test-reports repository." >&2
exit 1
