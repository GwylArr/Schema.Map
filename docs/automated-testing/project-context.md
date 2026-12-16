# Schema.Map — project context

> Initialised by the `/qa-plan` kickoff conversation. Refresh with `/qa-plan` as the plan changes — don't hand-edit without re-running the conversation, so the backlog and this file stay in sync.
> Last initialised: 2026-12-16

## What is the application?

Schema.Map is an Umbraco v17 package (C# backend + Lit/TypeScript backoffice extension) that lets editors map content properties to schema.org structured data through a backoffice UI, and renders the result as a `<script type="application/ld+json">` tag on the published page via a Razor TagHelper. The audience is Umbraco site editors (configuring mappings) and the developers who install the package, distributed via the Umbraco Marketplace. No unusual locale or mobile concerns — it's a standard Umbraco backoffice + server-rendered front-end surface.

## User-visible areas

| Area | Description |
|---|---|
| `EDT` | The Schema.Map backoffice mapping workspace — selecting a schema.org type, mapping content properties to schema fields, saving the mapping. |
| `CTN` | Rendered output — the `<schema-map>` TagHelper's emitted `<script type="application/ld+json">` tag on a published content page. |
| `ROL` | User permissions — gating on who can view/edit mappings in the backoffice. |

`<TODO: confirm>` — the `feature/multiple-schemas-graph` branch (current branch) is in-progress work that will likely need its own area or extend `CTN` once merged; not seeded here yet (see Out of scope).

## Manual coverage today

All manual/ad-hoc. No automated tests exist yet for any area — no Playwright suite prior to this scaffold, and no `.NET` unit/integration test projects in the solution (`Schema.Map.TestSite.csproj` is the manual test site, not a test project).

## Environments

| Environment | URL | Auth | Notes |
|---|---|---|---|
| Local (automation target) | `https://localhost:44356` (`Schema.Map.TestSite`, via `dotnet run`) | Umbraco back-office login | Self-signed dev cert — `QA_IGNORE_HTTPS=1` locally. |

No shared staging/QA environment exists for this package at present — local is the only automation target.

## Critical paths (P0 candidates)

1. Saving a mapping in the backoffice workspace persists correctly.
2. The rendered JSON-LD on a published page matches the saved mapping (`TC-CTN-001`, already landed as the scaffold's worked example).
3. A user without permission is blocked from editing mappings (per the `add user permissions` commit).
4. Auto-suggest/auto-mapping doesn't break or overwrite an existing manual mapping (per the `fix issue with not mapping on auto suggest` commit).

## Known risks / gotchas

None significant on record yet. `<TODO: confirm>` as incidents arise — update this section rather than letting risk knowledge live only in commit messages.

## Out of scope

- Accessibility (axe-core/pa11y) and Lighthouse CI scanning — not scaffolded for this package (opted out at `/cti-scaffolder:qa-init` time); not this backlog's remit.
- Umbraco core CMS content-editing flows unrelated to Schema.Map (document-type authoring, media library, etc.) — not this package's surface.
- The in-progress `multiple-schemas-graph` feature (current branch) — excluded until merged to `main`; revisit this file with `/qa-plan` once it lands to seed its test cases.
