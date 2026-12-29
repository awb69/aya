#!/bin/bash
# Remplace le contenu de la branche donnée par le dossier « captures »
set -e; [ -d captures ] || exit 0; T=$(mktemp -d); cp -r captures/. "$T/"; cd "$T"; git init -q -b "$1"; git add -A
git -c user.name="github-actions" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qm "Captures de la fabrication $GITHUB_RUN_NUMBER"
git push -qf "https://x-access-token:${JETON:-$GITHUB_TOKEN}@github.com/$GITHUB_REPOSITORY.git" "$1"
