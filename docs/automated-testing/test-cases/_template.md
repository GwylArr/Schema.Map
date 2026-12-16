# TC-<AREA>-<NNN> — <Concise title>

<!--
  File name: TC-<AREA>-<NNN>-<kebab-case-title>.md
  AREA codes follow the canonical CTI AREA Registry (QA Framework → "08 - AREA
  Registry" in the cti-tech-knowledge-stack), seeded here for Schema.Map's
  actual surface — an Umbraco backoffice package, not a content site:
    EDT  back-office authoring — the Schema.Map mapping workspace
         (selecting a schema.org type, mapping properties, saving)
    CTN  rendered output — the <schema-map> tag helper's emitted
         <script type="application/ld+json"> on a content page
    ROL  user permissions / access gating on the mapping workspace
  Pick the codes that fit. Don't invent project-local codes beyond these —
  raise genuinely-new ones with the QA Framework Committee.
  Priority: P0 (critical) / P1 (high) / P2 (medium) / P3 (low)
-->

**Suite:** smoke | behaviour | regression | critical
**Priority:** P0 | P1 | P2 | P3
**Sites:** <site name or "all">
**Tags:** `@<suite> @<area> @<feature>`
**Spec file:** `tests/e2e/specs/<suite>/<filename>.spec.ts`
**Jira epic:** SCHEMA-####

## Preconditions

- <Seeded data, feature flags, env state>

## Test data

| Field | Value |
|---|---|
| Back-office user | `${QA_BACKOFFICE_EMAIL}` / `${QA_BACKOFFICE_PASSWORD}` |
| Content node / document type | `<doctype alias>` |

## Scenario

```gherkin
Given ...
When ...
And ...
Then ...
```

## Expected evidence on run

- Screenshot of <page>
- Trace on retry

## Out of scope for this case

- <Adjacent areas we are deliberately not covering here — with pointer to the TC that does>

## Change log

| Date | Change | Author |
|---|---|---|
| 2026-12-16 | Created | <name> |
