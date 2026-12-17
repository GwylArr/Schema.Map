# TC-EDT-001 — Saving a mapping in the backoffice workspace persists after reload

**Suite:** smoke
**Priority:** P0
**Sites:** all
**Tags:** `@smoke @edt @persistence`
**Spec file:** `tests/e2e/specs/smoke/mapping-persists-after-reload.spec.ts`
**Jira epic:** SCHEMA-####

## Preconditions

- The Schema.Map.TestSite is running and reachable at `QA_BASE_URL`.
- A back-office test user exists with permission to edit the target content node and open its Schema.Map workspace tab.
- The target content node has no existing Schema.Map mapping (or the test resets it first) — every mapping change persists immediately to the server (no explicit Save step; see `json-ld-mapping.context.ts#save()`), so a prior run can leave the node dirty.

## Test data

| Field | Value |
|---|---|
| Back-office user | `${QA_BACKOFFICE_EMAIL}` / `${QA_BACKOFFICE_PASSWORD}` |
| Content node | `Home` (TestSite demo content; the spec clears any existing mapping first, so re-runs stay idempotent) |
| Schema.org type | `Article` |

## Scenario

```gherkin
Feature: Mapping workspace → persistence across reload

Scenario: A saved mapping survives a full page reload
  Given I am signed in to the Umbraco back office as the back-office test user
  And I open the target content node's Schema.Map workspace view
  When I select the "Article" schema.org type
  And I map a property to the Article "headline" field
  And I reload the page
  And I reopen the content node's Schema.Map workspace view
  Then the "Article" schema type is still selected
  And the "headline" property mapping is still shown
```

## Expected evidence on run

- Screenshot of the mapping workspace state before reload
- Screenshot of the mapping workspace state after reload
- Trace captured on any retry

## Out of scope for this case

- The rendered front-end `<script type="application/ld+json">` output — covered by `TC-CTN-001`
- Reordering mapped properties — covered by its own TC once authored (`reorder properties` backlog row)

## Change log

| Date | Change | Author |
|---|---|---|
| 2026-12-16 | Created | Gwyl Richards |
