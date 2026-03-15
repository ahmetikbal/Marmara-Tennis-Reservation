#!/bin/bash
npx create-next-app@14.2.15 app-temp --app --src-dir --tailwind --typescript --eslint --import-alias "@/*" --use-npm --yes
shopt -s dotglob
mv app-temp/* .
rm -rf app-temp
git init
git add .
git commit -m "chore: initial next.js app scaffold"
