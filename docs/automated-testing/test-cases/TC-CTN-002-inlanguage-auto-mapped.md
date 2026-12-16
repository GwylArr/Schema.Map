# TC-CTN-002 — Rendered JSON-LD includes the automatically-mapped `inLanguage` property

**Suite:** regression
**Priority:** P1
**Sites:** all
**Tags:** `@regression @ctn @json-ld @inlanguage`
**Spec file:** `tests/e2e/specs/regression/inlanguage-auto-mapped.spec.ts`
**Jira epic:** SCHEMA-####

## Preconditions

- The Schema.Map.TestSite is running and reachable at `QA_BASE_URL`.
- A back-office test user exists with permission to edit the target content node and open its Schema.Map workspace tab.
- The target content node has no existing Schema.Map mapping (or the test resets it first).
- `inLanguage` is never offered as a mappable property in the UI — `schema-mapping-grid.element.ts` renders a "Uses the page's culture automatically" badge for that term instead of a property picker, and `SchemaMapService.cs` always strips any saved `inLanguage` mapping server-side and injects the resolved culture code itself.

## Test data

| Field | Value |
|---|---|
| Back-office user | `${QA_BACKOFFICE_EMAIL}` / `${QA_BACKOFFICE_PASSWORD}` |
| Content node | `Home` (TestSite demo content; the spec clears any existing mapping first, so re-runs stay idempotent) |
| Schema.org type | `Article` (includes `inLanguage` as a schema property) |
| Expected `inLanguage` value | The TestSite's default language ISO code — `en-US`, confirmed live and from `Schema.Map.TestSite/uSync/v17/Languages/en-us.config` |

## Scenario

```gherkin
Feature: Mapping workspace → automatic inLanguage mapping

Scenario: inLanguage is populated without any manual mapping
  Given I am signed in to the Umbraco back office as the back-office test user
  And I open the target content node's Schema.Map workspace view
  When I select the "Article" schema.org type
  And I do not map the "inLanguage" property
  And I view the published content page on the front end
  Then the rendered JSON-LD's "inLanguage" value is the site's default language ISO code
```

## Expected evidence on run

- Screenshot or captured response body of the rendered page's `<script type="application/ld+json">` content
- Trace captured on any retry

## Out of scope for this case

- Multi-language content, where `inLanguage` would resolve to a non-default culture — the TestSite is currently single-language (invariant); revisit once a second language is configured
- Other automatically-filled terms (`url`) — covered by `TC-CTN-001`'s preview/example-output behaviour if extended later

## Change log

| Date | Change | Author |
|---|---|---|
| 2026-12-16 | Created | Gwyl Richards |
