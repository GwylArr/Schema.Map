import {
  SCHEMA_TYPE_PROPERTIES,
  SCHEMA_SUB_TYPES,
  type JsonLdPropertyMapping,
  type SchemaProperty,
} from "./types.js";

/**
 * Builds an illustrative JSON-LD object for a schema type from the property
 * definitions and the current mappings:
 *  - mapped terms show the real value from `sampleValues` (read from the first
 *    published node of the content type) and fall back to `{{propertyAlias}}`
 *    when there isn't one
 *  - date terms (datePublished, dateModified…) with no real value show the
 *    current date/time
 *  - unmapped required terms show placeholder text so the shape of a valid
 *    document is still visible
 *  - unmapped optional terms are left out
 */
export function buildExampleJsonLd(
  schemaType: string,
  mappings: JsonLdPropertyMapping[],
  sampleValues: Record<string, string> = {},
  hasSample = false,
): Record<string, unknown> {
  const mapped = new Map<string, string>();
  for (const m of mappings) {
    if (m.jsonLdTerm && m.propertyAlias) mapped.set(m.jsonLdTerm, m.propertyAlias);
  }

  return {
    "@context": "https://schema.org",
    "@type": schemaType,
    ...buildNode(SCHEMA_TYPE_PROPERTIES[schemaType] ?? [], "", true, mapped, sampleValues, hasSample),
  };
}

/** Shown in place of a mandatory property that has no value. */
export const MISSING_REQUIRED = "⚠ Missing required value";

/** Terms like datePublished, dateModified, startDate, uploadDate. */
const isDateTerm = (term: string) => /date/i.test(term);

function buildNode(
  props: SchemaProperty[],
  prefix: string,
  parentRequired: boolean,
  mapped: Map<string, string>,
  sampleValues: Record<string, string>,
  hasSample: boolean,
): Record<string, unknown> {
  const node: Record<string, unknown> = {};

  for (const p of props) {
    const term = prefix ? `${prefix}.${p.term}` : p.term;
    // A required child only counts as required if its container is too.
    const required = parentRequired && p.required;

    if (p.subType) {
      const child = buildNode(SCHEMA_SUB_TYPES[p.subType] ?? [], term, required, mapped, sampleValues, hasSample);
      if (Object.keys(child).length > 0) {
        node[p.term] = { "@type": p.subType, ...child };
      }
      continue;
    }

    const alias = mapped.get(term);
    const sample = sampleValues[term];
    if (sample) {
      node[p.term] = sample;
    } else if (term === "url" && !alias) {
      // Filled in automatically from the page's URL.
      node[p.term] = "{{page URL}}";
    } else if (alias && !hasSample) {
      // No published page to read from, so we can't tell whether it will be empty.
      node[p.term] = isDateTerm(p.term) ? new Date().toISOString() : `{{${alias}}}`;
    } else if (required) {
      // Mandatory but unmapped, or mapped and empty on the sample page.
      node[p.term] = MISSING_REQUIRED;
    }
    // Optional and empty: left out, exactly as on the front end.
  }

  return node;
}

/** Illustrative nodes for sitewide schemas. */
const SITEWIDE_EXAMPLES: Record<string, Record<string, unknown>> = {
  BreadcrumbList: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Current page" },
    ],
  },
};

/**
 * Like {@link buildExampleJsonLd}, but when sitewide schemas are included the
 * result is a single `@graph` document containing the primary schema followed by
 * each additional one.
 */
export function buildExampleDocument(
  schemaType: string,
  mappings: JsonLdPropertyMapping[],
  sampleValues: Record<string, string>,
  additionalSchemas: string[],
  hasSample = false,
): Record<string, unknown> {
  const primary = buildExampleJsonLd(schemaType, mappings, sampleValues, hasSample);
  if (additionalSchemas.length === 0) return primary;

  const { "@context": context, ...primaryNode } = primary;
  return {
    "@context": context,
    "@graph": [
      primaryNode,
      ...additionalSchemas.map((t) => SITEWIDE_EXAMPLES[t] ?? { "@type": t }),
    ],
  };
}
