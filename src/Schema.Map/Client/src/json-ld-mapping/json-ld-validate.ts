import {
  SCHEMA_TYPE_PROPERTIES,
  SCHEMA_SUB_TYPES,
  type JsonLdPropertyMapping,
  type SchemaProperty,
} from "./types.js";

export interface JsonLdValidationResult {
  /** Problems that make the output invalid (e.g. a required property is missing). */
  errors: string[];
  /** Things that are probably wrong but don't break validity. */
  warnings: string[];
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;
const ABSOLUTE_URL = /^https?:\/\//i;

const isDateTerm = (term: string) => /date/i.test(term);
const isUrlTerm = (term: string) => term === "url" || term.endsWith(".url");

/** Walks a type's property tree, yielding every term (dot-path) and whether it is required. */
function collectTerms(
  props: SchemaProperty[],
  prefix: string,
  parentRequired: boolean,
  out: { term: string; required: boolean; container: boolean }[],
): void {
  for (const p of props) {
    const term = prefix ? `${prefix}.${p.term}` : p.term;
    // A required child only counts as required if its container is too.
    const required = parentRequired && p.required;
    out.push({ term, required, container: !!p.subType });
    if (p.subType) collectTerms(SCHEMA_SUB_TYPES[p.subType] ?? [], term, required, out);
  }
}

/**
 * Checks a page's / content type's JSON-LD configuration against Schema.Map's
 * own schema.org definitions (the same ones that drive the property lists and
 * Google's required-property guidance). It is not the official schema.org or
 * Google validator, which can't be called from the backoffice.
 *
 * `sampleValues` / `hasSample` let it also check real content: whether mapped
 * properties are filled in, and whether dates and URLs are well formed.
 */
export function validateJsonLd(
  schemaType: string,
  mappings: JsonLdPropertyMapping[],
  sampleValues: Record<string, string> = {},
  hasSample = false,
  /** How messages refer to the page the values were read from. */
  subject = "the sample page",
): JsonLdValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!schemaType) return { errors, warnings };

  const terms: { term: string; required: boolean; container: boolean }[] = [];
  collectTerms(SCHEMA_TYPE_PROPERTIES[schemaType] ?? [], "", true, terms);
  const known = new Set(terms.map((t) => t.term));
  const requiredTerms = new Set(terms.filter((t) => t.required && !t.container).map((t) => t.term));

  const mappedTerms = new Map<string, JsonLdPropertyMapping[]>();
  for (const m of mappings) {
    if (!m.jsonLdTerm) continue;
    mappedTerms.set(m.jsonLdTerm, [...(mappedTerms.get(m.jsonLdTerm) ?? []), m]);
  }

  // Required properties must be mapped to a property.
  for (const t of terms) {
    if (!t.required || t.container) continue;
    if (t.term === "url") continue; // filled in automatically from the page's URL
    const rows = mappedTerms.get(t.term) ?? [];
    if (!rows.some((m) => m.propertyAlias)) {
      errors.push(`Required property "${t.term}" isn't mapped to a property.`);
    }
  }

  for (const [term, rows] of mappedTerms) {
    if (!known.has(term)) warnings.push(`"${term}" isn't a known ${schemaType} property.`);
    if (rows.length > 1) warnings.push(`"${term}" is mapped more than once.`);

    const mapped = rows.filter((m) => m.propertyAlias);
    if (mapped.length === 0) {
      warnings.push(`"${term}" has no property selected, so it won't appear in the output.`);
      continue;
    }

    const value = sampleValues[term];
    if (!hasSample) continue;
    if (!value) {
      if (requiredTerms.has(term)) errors.push(`Required property "${term}" is empty on ${subject}.`);
      else warnings.push(`"${term}" is mapped but has no value on ${subject}, so it's left out.`);
    } else if (isDateTerm(term) && !ISO_DATE.test(value)) {
      warnings.push(`"${term}" should be an ISO 8601 date (e.g. 2026-11-27), but is "${value}".`);
    } else if (isUrlTerm(term) && !ABSOLUTE_URL.test(value)) {
      warnings.push(`"${term}" should be an absolute URL (starting https://), but is "${value}".`);
    }
  }

  return { errors, warnings };
}
