import {
  SCHEMA_TYPE_PROPERTIES,
  SCHEMA_SUB_TYPES,
  type SchemaProperty,
} from "../types.js";

export interface MappingSuggestion {
  propertyAlias: string;
  propertyName: string;
  jsonLdTerm: string;
  /** 0–1 */
  confidence: number;
}

/** Common alias fragments → the schema term they usually feed. */
const SYNONYMS: Record<string, string[]> = {
  headline: ["title", "pagetitle", "heading", "name"],
  name: ["title", "pagetitle", "name"],
  description: ["summary", "excerpt", "intro", "teaser", "metadescription"],
  datepublished: ["publishdate", "publisheddate", "publishedat", "date", "created"],
  datemodified: ["updatedate", "modifieddate", "updatedat", "lastupdated"],
  image: ["image", "featureimage", "heroimage", "thumbnail", "mainimage"],
  "image.url": ["image", "featureimage", "heroimage", "thumbnail", "mainimage"],
  "author.name": ["author", "authorname", "byline"],
  articlebody: ["bodytext", "body", "content", "maincontent"],
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Leaf terms (dot-paths for nested ones) for a schema type. */
function leafTerms(schemaType: string): string[] {
  const out: string[] = [];
  const walk = (props: SchemaProperty[], prefix: string) => {
    for (const p of props) {
      const term = prefix ? `${prefix}.${p.term}` : p.term;
      if (p.subType) walk(SCHEMA_SUB_TYPES[p.subType] ?? [], term);
      else out.push(term);
    }
  };
  walk(SCHEMA_TYPE_PROPERTIES[schemaType] ?? [], "");
  return out;
}

/**
 * Heuristic name-based suggestions: for each property, the best-scoring schema
 * term (exact name, known synonym, then partial match). Suppressed aliases are
 * skipped, and each term is suggested at most once (highest confidence wins).
 */
export function suggestMappings(
  schemaType: string,
  properties: { alias: string; name: string }[],
  suppressed: string[],
): MappingSuggestion[] {
  const terms = leafTerms(schemaType);
  const skip = new Set(suppressed.map(norm));
  const best = new Map<string, MappingSuggestion>();

  for (const prop of properties) {
    if (skip.has(norm(prop.alias))) continue;
    const a = norm(prop.alias);

    for (const term of terms) {
      const t = norm(term);
      const leaf = norm(term.split(".").pop() ?? term);
      let confidence = 0;
      if (a === t || a === leaf) confidence = 0.95;
      else if ((SYNONYMS[term.toLowerCase()] ?? SYNONYMS[leaf] ?? []).includes(a)) confidence = 0.85;
      else if (a.length > 3 && (a.includes(leaf) || leaf.includes(a))) confidence = 0.7;
      if (!confidence) continue;

      const current = best.get(term);
      if (!current || confidence > current.confidence) {
        best.set(term, { propertyAlias: prop.alias, propertyName: prop.name, jsonLdTerm: term, confidence });
      }
    }
  }

  // Built-in fallbacks, only where no property of the document type matched.
  const builtIns: [term: string, alias: string, name: string, confidence: number][] = [
    ["url",           "@url",        "Page URL",     0.9],
    ["datePublished", "@createDate", "Created date", 0.6],
    ["dateModified",  "@updateDate", "Updated date", 0.6],
  ];
  // Image size comes from the picked media item.
  for (const term of terms) {
    if (best.has(term)) continue;
    if (term.endsWith(".width")) builtIns.push([term, "@mediaWidth", "Image width", 0.9]);
    else if (term.endsWith(".height")) builtIns.push([term, "@mediaHeight", "Image height", 0.9]);
  }
  for (const [term, propertyAlias, propertyName, confidence] of builtIns) {
    if (terms.includes(term) && !best.has(term)) {
      best.set(term, { propertyAlias, propertyName, jsonLdTerm: term, confidence });
    }
  }

  return [...best.values()].sort((x, y) => y.confidence - x.confidence);
}
