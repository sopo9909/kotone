#!/bin/sh
# README "오늘 (clone 후 빌드)" 블록과 같은 명령입니다.
# CI는 이미 checkout된 저장소에서 clone/cd 없이 이 스크립트를 실행합니다.
set -eu
npm install
npm run build
node packages/cli/dist/bin.js --version
node packages/cli/dist/bin.js --help | grep -q "node packages/cli/dist/bin.js examples/readme.txt"
set +e
node packages/cli/dist/bin.js examples/readme.txt
code=$?
set -e
test "$code" -eq 1

set +e
node packages/cli/dist/bin.js --json examples/readme.txt > /tmp/kotone-readme.json
json_code=$?
set -e
test "$json_code" -eq 1
node -e "const j=require('/tmp/kotone-readme.json'); if(!j.findings.length) process.exit(1)"

node packages/cli/dist/bin.js --fix examples/readme.txt > /tmp/kotone-fix.txt
grep -q "되는 경우가 있습니다" /tmp/kotone-fix.txt
test -f examples/readme.txt
# 원본을 덮어쓰지 않음
grep -q "되어지는 경우가 있습니다" examples/readme.txt

set +e
echo '교육에 있어서 신뢰가 중요하다.' | node packages/cli/dist/bin.js --stdin
stdin_code=$?
set -e
test "$stdin_code" -eq 1

set +e
node packages/cli/dist/bin.js "examples/**/*.txt" > /tmp/kotone-glob.out
glob_code=$?
set -e
test "$glob_code" -eq 1
grep -q "examples/nested/sample.txt" /tmp/kotone-glob.out

test -f examples/mcp.json
grep -q 'packages/mcp/dist/bin.js' examples/mcp.json
test -f prompts/default.md
grep -q "한국어 산문 편집자" prompts/default.md
test -f apps/web/dist/index.html
npm run mcp:smoke

# README 선택: packages/cli 에서 npm link 후 kotone 명령.
# prefix가 막히면(로컬 EACCES) 사용자 디렉터리를 쓰고, 명령은 같다.
prefix="$(npm config get prefix)"
if [ ! -w "$prefix" ]; then
  mkdir -p "$HOME/.kotone-prefix"
  npm config set prefix "$HOME/.kotone-prefix"
  export PATH="$HOME/.kotone-prefix/bin:$PATH"
fi
( cd packages/cli && npm link )
set +e
kotone examples/readme.txt
link_code=$?
set -e
test "$link_code" -eq 1
echo "readme install check ok"
