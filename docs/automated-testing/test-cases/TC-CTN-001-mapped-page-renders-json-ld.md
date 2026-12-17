# TC-CTN-001 — A saved mapping renders the correct JSON-LD script on the content page

**Suite:** smoke
**Priority:** P0
**Sites:** all
**Tags:** `@smoke @ctn @json-ld`
**Spec file:** `tests/e2e/specs/smoke/mapped-page-renders-json-ld.spec.ts`
**Jira epic:** SCHEMA-####

> Worked example — keep this TC in place as a shape reference for `/tc-new` and `/tc-to-spec`. It covers Schema.Map's actual critical path: configure a mapping in the backoffice, save it, then confirm the front end renders it. Re-author or delete once the project has a broader set of P0 critical-path cases documented.

## Preconditions

- The Schema.Map.TestSite is running and reachable at `QA_BASE_URL`.
- A back-office test user exists with permission to edit the target content node and open its Schema.Map workspace tab.
- The target content node has no existing Schema.Map mapping (or the test resets it first).

## Test data

| Field | Value |
|---|---|
| Back-office user | `${QA_BACKOFFICE_EMAIL}` / `${QA_BACKOFFICE_PASSWORD}` |
| Content node | `Home` (TestSite demo content; the spec clears any existing mapping first, so re-runs stay idempotent) |
| Schema.org type | `Article` |

## Scenario

```gherkin
Feature: Mapping workspace → rendered JSON-LD

Scenario: A saved mapping is reflected in the rendered page's JSON-LD
  Given I am signed in to the Umbraco back office as the back-office test user
  And I open the target content node's Schema.Map workspace view
  When I select the "Article" schema.org type
  And I map the node's properties to the Article "headline" and "author" fields
  And I save the mapping
  And I view the published content page on the front end
  Then the page contains exactly one <script type="application/ld+json"> tag
  And the script's JSON parses without error
  And its "@type" is "Article"
  And its "headline" and "author" values match the mapped property values
```

## Expected evidence on run

- Screenshot of the saved mapping workspace state
- Screenshot or captured response body of the rendered page's `<script type="application/ld+json">` content
- Trace captured on any retry

## Out of scope for this case

- Mapping every schema.org type/property combination (covered by `TC-EDT-*` once authored)
- Multiple schema graphs on a single page (covered by its own TC, per the `multiple-schemas-graph` feature)
- User-permission gating on who can edit mappings (covered by `TC-ROL-*` once authored)

## Change log

| Date | Change | Author |
|---|---|---|
| 2026-12-16 | Created as the worked-example reference TC | /cti-scaffolder:qa-init |
