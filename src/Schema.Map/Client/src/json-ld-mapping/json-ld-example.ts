import {
  SCHEMA_TYPE_PROPERTIES,
  SCHEMA_SUB_TYPES,
  type JsonLdPropertyMapping,
  type SchemaProperty,
} from "./types.js";

/**
 * Builds an illustrative JSON-LD object: mapped terms show real values from `sampleValues` (else `{{propertyAlias}}`),
 * unmapped dates show the current time, unmapped required terms show placeholders, unmapped optional terms are omitted.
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

    if (p.subType && mapped.get(term)?.startsWith("@ref:")) {
      // Linked to another page's schema: only a reference is output here.
      node[p.term] = { "@id": `{{link to ${p.subType} page}}` };
      continue;
    }

    if (p.subType) {
      // An ImageObject is mapped as a single property (e.g. "author.image"), not via a ".url" sub-row — the
      // picked property's own value feeds the container's "url", mirroring BuildImageSub's fallback in C#.
      let childMapped = mapped;
      let childSampleValues = sampleValues;
      if (p.subType === "ImageObject") {
        const urlTerm = `${term}.url`;
        if (!mapped.has(urlTerm) && mapped.has(term)) {
          childMapped = new Map(mapped);
          childMapped.set(urlTerm, mapped.get(term)!);
        }
        if (!(urlTerm in sampleValues) && term in sampleValues) {
          childSampleValues = { ...sampleValues, [urlTerm]: sampleValues[term] };
        }
      }
      const child = buildNode(SCHEMA_SUB_TYPES[p.subType] ?? [], term, required, childMapped, childSampleValues, hasSample);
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
    } else if (term === "inLanguage") {
      // Filled in automatically from the page's culture.
      node[p.term] = "{{culture}}";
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

const SITEWIDE_EXAMPLES: Record<string, Record<string, unknown>> = {
  BreadcrumbList: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Current page" },
    ],
  },
};

/** Like {@link buildExampleJsonLd}, but returns a single `@graph` when sitewide schemas are included. */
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

export interface ExampleGraphEntry {
  schemaType: string;
  mappings: JsonLdPropertyMapping[];
  sampleValues: Record<string, string>;
}

/**
 * The page's whole output as it renders on the front end: every schema in one `@graph`, each with the
 * `@id` the server gives it (`{page URL}#{type}`, numbered when a type repeats), then the sitewide schemas.
 */
export function buildExampleGraph(
  entries: ExampleGraphEntry[],
  additionalSchemas: string[],
  hasSample: boolean,
  pageUrl = "{{page URL}}",
): Record<string, unknown> {
  const usedIds = new Set<string>();
  const nodes = entries.map((e) => {
    const { "@context": _context, ...node } = buildExampleJsonLd(e.schemaType, e.mappings, e.sampleValues, hasSample);
    const baseId = `${pageUrl}#${e.schemaType.toLowerCase()}`;
    let id = baseId;
    for (let n = 2; usedIds.has(id); n++) id = `${baseId}-${n}`;
    usedIds.add(id);
    const { "@type": type, ...rest } = node;
    return { "@type": type, "@id": id, ...rest };
  });
  return {
    "@context": "https://schema.org",
    "@graph": [...nodes, ...additionalSchemas.map((t) => SITEWIDE_EXAMPLES[t] ?? { "@type": t })],
  };
}
