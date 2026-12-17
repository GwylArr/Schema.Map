# `tests/e2e/` — Schema.Map end-to-end test suite

Playwright + TypeScript suite for Schema.Map, an Umbraco package. These tests run against `Schema.Map.TestSite` (the local Umbraco v17 test site shipped in this repo) and cover two things:

1. The **backoffice mapping workspace** — configuring and saving a content-to-schema.org mapping.
2. The **rendered output** — confirming the `<script type="application/ld+json">` tag the `<schema-map>` tag helper emits matches the saved mapping.

Start with [`../../docs/automated-testing/README.md`](../../docs/automated-testing/README.md).

## Quick start

```bash
# Start the test site first (separate terminal, from repo root)
cd src/Schema.Map.TestSite && dotnet run

# Then, in another terminal
cd tests/e2e
cp .env.example .env            # fill in QA_BASE_URL + back-office creds
npm install
npx playwright install          # first time only — installs browser binaries
npm run test:smoke              # fastest feedback loop
```

## Scripts

| Command                   | What it runs                                               |
| ------------------------- | ---------------------------------------------------------- |
| `npm run test:smoke`      | PR-gate smoke subset (Playwright project `smoke`).         |
| `npm run test:behaviour`  | Behaviour suite (project `behaviour`).                     |
| `npm run test:regression` | Full deploy-to-QA regression suite (project `regression`). |
| `npm run test:critical`   | Pre/post-prod critical-path smoke (project `critical`).    |
| `npm run test:ui`         | Playwright UI mode — interactive debugger.                 |
| `npm run report`          | Open the last HTML report.                                 |
| `npm run typecheck`       | `tsc --noEmit` over the suite.                             |

## Layout

```
tests/e2e/
├── playwright.config.ts     # project + reporter + trace config
├── pages/                   # Page Object Model — one file per page
├── fixtures/                # auth, test-data (env-backed)
├── specs/
│   ├── smoke/               # PR-gate
│   ├── behaviour/           # Behaviour suite
│   ├── regression/          # Deploy-to-QA
│   └── critical/            # Pre/post-prod
├── .env.example             # authoritative env var list
└── .gitignore
```

## Conventions

- **No raw selectors in specs.** Every element goes through a POM. Prefer `data-testid`; fall back to role / label selectors. Never CSS class or nth-child.
- **One TC per spec file.** The TC ID is annotated via `test.info().annotations` — not the filename.
- **British English** throughout.
- **Don't hard-code copy.** Anything that must match the live backoffice UI comes from `fixtures/test-data.ts > copy`.
- **Test data via env vars.** Credentials live in the env, never in source.

## Umbraco notes

- Expect POMs for `mapping-workspace.page.ts` (the Schema.Map backoffice workspace view) and a lightweight front-end page object for reading the rendered `<script type="application/ld+json">` content.
- **Mapping-workspace tests** need a provisioned back-office test user (`QA_BACKOFFICE_*` in `.env`) — don't reuse a real editor's account.
- **Cold-start latency.** The TestSite's first request after `dotnet run` can be slow (model generation, Examine indexing). Rely on the `retries: 2` default in `playwright.config.ts` rather than adding manual waits.

## Adding a new test

1. Write the test case: `/tc-new` drafts the markdown under `docs/automated-testing/test-cases/`.
2. Generate the spec: `/tc-to-spec` drafts the Playwright spec from the TC, reusing the POMs.
3. Run locally: `npm run test:smoke -- --grep "TC-XXX-NNN"`.
4. Open a PR. Reviewer checks that the spec matches the TC and the POMs stay clean.

## Troubleshooting

- **`Missing env var: QA_…`** — `cp .env.example .env` and fill it in.
- **`data-testid` locators time out** — the Client (Vite/Lit) build may not have landed the testid yet. Run `cd ../../src/Schema.Map/Client && npm run build` to pick up the latest backoffice client, or fall back to a role/label selector temporarily.
- **Flaky networks against staging** — first `test:smoke` reruns with `retries: 2`. Local runs don't retry; use `npx playwright test --retries=1` if needed.
