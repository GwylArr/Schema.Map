/**
 * Test data and copy strings. Credentials read from environment variables
 * (see `.env.example`); never hard-code real secrets in source.
 *
 * Copy strings that must exactly match the live UI are pulled from `copy`
 * below — keeping them in one place makes content updates a single-file diff.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}. See tests/e2e/.env.example.`);
  }
  return value;
}

export const credentials = {
  // Umbraco back-office user — needed to reach the Schema.Map mapping
  // workspace (Settings > Schema.Map).
  backoffice: {
    get email(): string {
      return required('QA_BACKOFFICE_EMAIL');
    },
    get password(): string {
      return required('QA_BACKOFFICE_PASSWORD');
    },
  },
} as const;

/**
 * Copy strings that must match the live UI exactly. Update in lock-step with
 * the Schema.Map backoffice client — TC files reference these by key, not by
 * literal.
 */
export const copy = {
  // Example — replace with real copy as TCs are authored.
  // mappingSavedConfirmation: 'Mapping saved',
} as const;

/**
 * Fixtures for TC-CTN-001 (see
 * docs/automated-testing/test-cases/TC-CTN-001-mapped-page-renders-json-ld.md).
 * Confirmed live against the TestSite's "Home" node (property names/aliases
 * read from the property-picker's own menu, not guessed) — used deliberately
 * instead of a dedicated fixture node since it's TestSite demo content, not
 * an editor's real content, and `clearAllMappings()` keeps re-runs idempotent.
 */
export const ctn001 = {
  contentNodeName: 'Home',
  schemaType: 'Article',
  headlinePropertyLabel: 'Header (heroHeader)',
  // "author" is a Person container (mapped via its "author.name" leaf term).
  // Home has no author-like property, and the picker's "Custom…" option
  // takes a property *alias* to resolve (`content.Value(alias)`
  // server-side — see `SchemaMapService.ResolveValues`), not a literal
  // value, so it can't inject free text either. The built-in "Node name"
  // value is only offered for terms matching `name|headline|alternateName`
  // (see `BUILT_IN_PROPERTIES` in types.ts), so it isn't available for
  // "author.name" either. Mapping to an unrelated-but-real content property
  // instead — not semantically "author", but distinct from headline and
  // always present.
  authorNamePropertyLabel: 'Description (heroDescription)',
} as const;

/**
 * Fixtures for TC-CTN-002 (see
 * docs/automated-testing/test-cases/TC-CTN-002-inlanguage-auto-mapped.md).
 * Default language confirmed from
 * `Schema.Map.TestSite/uSync/v17/Languages/en-us.config`.
 */
export const ctn002 = {
  contentNodeName: ctn001.contentNodeName,
  schemaType: 'Article',
  defaultLanguageIsoCode: 'en-US',
} as const;
