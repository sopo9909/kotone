#!/bin/sh
# README "오늘 (clone 후 빌드)" 블록과 같은 명령입니다.
# CI는 이미 checkout된 저장소에서 clone/cd 없이 이 스크립트를 실행합니다.
set -eu
npm install
npm run build
node packages/cli/dist/bin.js --version
node packages/cli/dist/bin.js --help | grep -q "kotone examples/readme.txt"
set +e
node packages/cli/dist/bin.js examples/readme.txt
code=$?
set -e
test "$code" -eq 1
echo "readme install check ok"
