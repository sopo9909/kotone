# Contributing

kotone is a **rule-data** product. The source of truth is each file in `packages/core/rules/*.json`. `catalog.ts` and the prompt packs are generated from those JSON files.

한국어: [CONTRIBUTING.md](CONTRIBUTING.md)

## Development

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm test
npm run build
npm run lint
```

Requires Node.js 18.18+ (CI: 18, 20, 22). `npm run lint` typechecks against `@kotone/core` dist, so run it **after** `npm run build`.

| Command | Purpose |
| --- | --- |
| `npm test` | Unit tests (rules, CLI, MCP, web helpers) |
| `npm run build` | Core, MCP, CLI, web |
| `npm run lint` | Typecheck + banned-phrase scan |
| `npm run test:web` | Playwright + axe |
| `npm run mcp:smoke` | Local MCP smoke |
| `npm run measure -- <folder>` | Findings per 100 characters |
| `npm run rules:sync` | JSON → `catalog.ts` (web bundle) |
| `npm run prompts:sync` | Rule JSON → prompt pack |
| `npm run new-rule -- --name colophon-widget` | Scaffold the next KT JSON |
| `npm run bench` | lint/--fix time and memory on long docs |
| `npm run pack:check` | Install packed tarballs locally and run like npx (no publish) |
| `npm run links` | Local README/docs links and LICENSE copies |

## Adding a rule

Do not edit `catalog.ts` or a rules array in `write-rules.mjs`. Scaffold a JSON file, fill the matcher, and the Node engine (`listRules`, CLI, MCP) loads it immediately.

1. Issue the next id:

```bash
npm run new-rule -- --name colophon-widget
```

2. Keep `packages/core/rules/schema.json`. At least two `examples.hit` and two `examples.miss`. Write **false positives first** (everyday sentences, names, lookalike morphemes).
3. `matcher.pattern` must not overlap an existing rule. `함에 있어서` is KT003. Use a unique phrase such as `"pattern": "콜로폰위젯"`. The scaffold rejects overlaps.
4. `suggestions` must not themselves match other rules. Instruction-only hints like `(삭제)` are fine.
5. Regenerate the web catalog and prompts:

```bash
npm run rules:sync
npm run prompts:sync
npm test
npm run mcp:smoke
```

6. If you have a human-writing corpus, check false-positive rate with `npm run measure -- <folder>` (`ai/`·`human/` or `A01.txt`/`H03.txt`). Do not hand-edit README figures.
7. Update the README rule table and `CHANGELOG.md` Unreleased.
8. Commit message example: `feat(rules): add KT039 colophon-widget`.

### Design notes

- Default matcher is `regex`. Use `sentence-start` for openers, `density` for counts.
- Severity: clear grammar errors → `error`; often awkward → `warning`; context-sensitive → `info`.
- Auto-fix only when the substitution is mechanically safe.

## Commits and PRs

- `npm test`, `npm run build`, and `npm run lint` must pass. Touch web/MCP → also `npm run test:web` and `npm run mcp:smoke`.
- Rule edits require a clean `npm run prompts:sync` and `rules:sync --check`.
- Korean is the default for docs, locations, and CLI messages.
- Subject line: what changed. Prefixes: `feat(rules):` / `fix:` / `docs:` / `test:`.
- Fill [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md). No secrets, tokens, or `.env`.
- Do not npm-publish, make the repo public, enable GitHub Pages, delete Actions runs, or create tags/releases as part of ordinary contributions.

## Release

Versions use [Changesets](https://github.com/changesets/changesets). npm publish is **manual**. See [docs/releasing.md](docs/releasing.md). Human-gated v0.1 steps: [docs/release-checklist.md](docs/release-checklist.md).

## Issues

- Bug: `.github/ISSUE_TEMPLATE/bug.yml`
- False positive: `.github/ISSUE_TEMPLATE/false-positive.yml`
- False negative: `.github/ISSUE_TEMPLATE/false-negative.yml`
- New rule: `.github/ISSUE_TEMPLATE/new-rule.yml`
- Good-first-issue *candidates* (not pre-created): [docs/good-first-issues.md](docs/good-first-issues.md)

Code of conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Security: [SECURITY.md](SECURITY.md).
