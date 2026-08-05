#!/usr/bin/env bash
# Build The Foundling Trials and publish it to GitHub Pages.
# Safe to re-run any time; that's how you ship an update.
set -euo pipefail

REPO="foundling-trials"
cd "$(dirname "$0")"

echo "==> Checking GitHub login"
gh auth status >/dev/null
gh auth setup-git
USER=$(gh api user --jq .login)
echo "    Signed in as $USER"

echo "==> Making sure the repo exists"
if gh repo view "$USER/$REPO" >/dev/null 2>&1; then
  echo "    $USER/$REPO already there"
else
  gh repo create "$REPO" --public \
    --description "Mandalorian-themed mental health check-in game for adolescent clients, with a clinician dashboard"
  echo "    Created $USER/$REPO"
fi

git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$USER/$REPO.git"

echo "==> Pushing source"
git add -A
git commit -q -m "Update $(date '+%Y-%m-%d %H:%M')" 2>/dev/null || echo "    nothing new to commit"
git push -q -u origin main
echo "    source pushed"

echo "==> Building the static site"
npm run build >/dev/null
echo "    built into out/"

echo "==> Publishing out/ to the gh-pages branch"
# .nojekyll stops GitHub ignoring the _next directory, which would break every asset.
touch out/.nojekyll
rm -rf out/.git
(
  cd out
  git init -q -b gh-pages
  git config user.name "$(git -C .. config user.name || echo deploy)"
  git config user.email "$(git -C .. config user.email || echo deploy@local)"
  git add -A
  git commit -q -m "Deploy $(date '+%Y-%m-%d %H:%M')"
  git push -q -f "https://github.com/$USER/$REPO.git" gh-pages
)
echo "    published"

echo "==> Turning on GitHub Pages"
gh api -X POST "repos/$USER/$REPO/pages" \
  -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null 2>&1 \
|| gh api -X PUT "repos/$USER/$REPO/pages" \
  -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null 2>&1 \
|| echo "    (already enabled)"

URL="https://$USER.github.io/$REPO"
echo
echo "======================================================"
echo "  Client plays here:  $URL/"
echo "  Your dashboard:     $URL/dash/"
echo "======================================================"
echo
echo "First deploy takes 1-2 minutes to go live. Refresh if you get a 404."
