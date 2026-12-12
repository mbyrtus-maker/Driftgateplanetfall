#!/bin/sh
# Fails if the branch changes any file of the deprecated main (live) game (Matt, 12 Dec 2026: "DO NOT PUSH TO MAIN WE HAVE
# DEPRECATED MAIN"). Only the persistent test copy is developed: its rules go in src/persist/ and its page is test/index.html.
# Usage: tools/check_main_untouched.sh [BASE]   (BASE defaults to origin/main)
BASE=${1:-origin/main}
BAD=$(git diff --name-only "$(git merge-base "$BASE" HEAD)" HEAD | grep -E '^(index\.html|src/page\.html|src/end\.html|src/ORDER\.txt|src/js/|src/data/)')
if [ -n "$BAD" ]; then
  echo "These files belong to the deprecated main game and must not change:"; echo "$BAD"
  echo "Put the change in src/persist/ (wrap or override the function there) and rebuild only test/index.html."
  exit 1
fi
echo "main game untouched"
