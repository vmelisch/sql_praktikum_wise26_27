#!/bin/sh
# Copy the shared sheet files from exercises/template/ into the given sheet folders.
#   ./sync-template.sh week-04-set-operations [week-02-subqueries ...]   copy (overwrite)
#   ./sync-template.sh --all                                             all week-* folders
#   ./sync-template.sh --check [folders...|--all]                        only report differences
# Copies: sheet.sty lesson.sty latexmkrc build.sh .gitignore. Never touches main.tex or tasks/.
# Does not commit or push anything.
cd "$(dirname "$0")" || exit 1
FILES="sheet.sty lesson.sty latexmkrc build.sh .gitignore"
check=0; [ "$1" = "--check" ] && { check=1; shift; }
if [ "$1" = "--all" ]; then set -- week-*/; fi
[ $# -eq 0 ] && { sed -n '2,6p' "$0"; exit 1; }
rc=0
for d in "$@"; do
  d=${d%/}
  [ -d "$d" ] || { echo "no such folder: $d"; rc=1; continue; }
  for f in $FILES; do
    if [ $check = 1 ]; then
      cmp -s "template/$f" "$d/$f" || { echo "differs: $d/$f"; rc=1; }
    else
      cp "template/$f" "$d/$f"
    fi
  done
done
[ $check = 1 ] && [ $rc = 0 ] && echo "in sync"
exit $rc
