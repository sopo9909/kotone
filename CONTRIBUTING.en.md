# Contributing

kotone is a **rule-data** product. A JSON rule changes more often than engine code.

한국어: [CONTRIBUTING.md](CONTRIBUTING.md)

## Development

```bash
git clone https://github.com/sopo9909/kotone.git
cd kotone
npm install
npm test
npm run lint
npm run build
```

Requires Node.js 18.18+ (CI: 18, 20, 22).

| Command | Purpose |
| --- | --- |
| `npm test` | Unit tests (rules, CLI, MCP, web helpers) |
| `npm run lint` | Typecheck + banned-phrase scan |
| `npm run test:web` | Playwright + axe |
| `npm run mcp:smoke` | Local MCP smoke |
| `npm run measure -- <folder>` | Findings per 100 characters |
| `npm run rules:sync` | `scripts/write-rules.mjs` → JSON + catalog |
| `npm run prompts:sync` | Rule JSON → prompt pack |
| `npm run new-rule -- --name short-slug` | Scaffold the next KT JSON |

## Adding a rule

1. Issue the next id:

```bash
npm run new-rule -- --name short-english-slug
```

2. Keep `packages/core/rules/schema.json`. At least two `examples.hit` and two `examples.miss`. Write **false positives first** (everyday sentences, names, lookalike morphemes).
3. `suggestions` must not themselves match other rules. Instruction-only hints like `(삭제)` are fine.
4. Regenerate:

```bash
npm run rules:sync
npm run prompts:sync
npm test
```

5. If you have a human-writing corpus, check false-positive rate with `npm run measure -- <folder>` (`ai/`·`human/` or `A01.txt`/`H03.txt`). Do not hand-edit README figures.
6. Update the README rule table and `CHANGELOG.md` Unreleased.
7. Commit message example: `feat(rules): add KT039 wihan-overuse`.

### Design notes

- Default matcher is `regex`. Use `sentence-start` for openers, `density` for counts.
- Severity: clear grammar errors → `error`; often awkward → `warning`; context-sensitive → `info`.
- Auto-fix only when the substitution is mechanically safe.

## Commits and PRs

- `npm test` and `npm run lint` must pass. Touch web/MCP → also `npm run test:web` and `npm run mcp:smoke`.
- Rule edits require a clean `npm run prompts:sync` (CI `--check`).
- Korean is the default for docs, locations, and CLI messages.
- Subject line: what changed. Prefixes: `feat(rules):` / `fix:` / `docs:` / `test:`.
- Fill [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md). No secrets, tokens, or `.env`.
- Do not npm-publish, make the repo public, enable GitHub Pages, or delete Actions runs as part of ordinary contributions.

## Release

Versions use [Changesets](https://github.com/changesets/changesets). npm publish is **manual**. See [docs/releasing.md](docs/releasing.md).

## Issues

- Bug: `.github/ISSUE_TEMPLATE/bug.yml`
- False positive: `.github/ISSUE_TEMPLATE/false-positive.yml`
- False negative: `.github/ISSUE_TEMPLATE/false-negative.yml`
- New rule: `.github/ISSUE_TEMPLATE/new-rule.yml`
- Good-first-issue *candidates* (not pre-created): [docs/good-first-issues.md](docs/good-first-issues.md)

Code of conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Security: [SECURITY.md](SECURITY.md).
