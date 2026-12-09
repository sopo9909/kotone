#!/bin/sh
# Pack each publishable package, install the tarballs in a temp dir, run like npx.
# Does not publish.
set -eu
root=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)
cd "$root"

npm run build:packages
node scripts/check-pack-manifest.mjs

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/tarballs" "$tmp/install"

for pkg in core mcp cli; do
  (cd "packages/$pkg" && npm pack --pack-destination "$tmp/tarballs")
done

cd "$tmp/install"
npm init -y >/dev/null
# shellcheck disable=SC2086
npm install "$tmp"/tarballs/*.tgz

npx --no -- kotone --version | grep -q "0.1.0"
npx --no -- kotone --help | grep -q "node packages/cli/dist/bin.js examples/readme.txt"
set +e
printf '교육에 있어서 신뢰가 중요하다.\n' | npx --no -- kotone --stdin
code=$?
set -e
test "$code" -eq 1

node --input-type=module -e "import('kotone-mcp').then((m) => { if (m.TOOL_LINT !== 'lint_korean_text') process.exit(1); if (typeof m.MAX_LINT_CHARS !== 'number') process.exit(1); })"
test -x node_modules/.bin/kotone-mcp -o -f node_modules/.bin/kotone-mcp
test -f node_modules/kotone-core/LICENSE
test -f node_modules/kotone-cli/LICENSE
test -f node_modules/kotone-mcp/LICENSE
node -e "const p=require('./node_modules/kotone-cli/package.json'); if (p.dependencies['kotone-core'] !== '^0.1.0') { console.error('kotone-cli must depend on kotone-core ^0.1.0', p.dependencies); process.exit(1); }"
maps=$(find node_modules/kotone-core node_modules/kotone-cli node_modules/kotone-mcp -name '*.map' 2>/dev/null || true)
if [ -n "$maps" ]; then
  echo "packed .map files:"
  echo "$maps"
  exit 1
fi
echo "pack-install check ok"
