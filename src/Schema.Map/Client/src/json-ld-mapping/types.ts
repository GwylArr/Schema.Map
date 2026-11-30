import { UmbContextToken } from "@umbraco-cms/backoffice/context-api";
import type { JsonLdMappingWorkspaceViewContext } from "./json-ld-mapping.context.js";
import type { JsonLdDoctypeDefaultContext } from "./json-ld-doctype-default.context.js";

// ─── Extension aliases ───────────────────────────────────────────────────────

export const SCHEMA_MAP_SECTION_ALIAS = "Schema.Map.Section";

export const JSON_LD_MAPPING_WORKSPACE_VIEW_ALIAS =
  "Schema.Map.WorkspaceView.JsonLdMapping";

// ─── Context tokens ───────────────────────────────────────────────────────────

export const JSON_LD_MAPPING_CONTEXT =
  new UmbContextToken<JsonLdMappingWorkspaceViewContext>(
    "JsonLdMappingWorkspaceViewContext",
  );

export const JSON_LD_DOCTYPE_DEFAULT_CONTEXT =
  new UmbContextToken<JsonLdDoctypeDefaultContext>(
    "JsonLdDoctypeDefaultContext",
  );

// ─── Data types ──────────────────────────────────────────────────────────────

/**
 * A single mapping row: one content-type property → one JSON-LD key.
 * `id` is a UUID used as the stable row identity so the same property alias
 * can appear in multiple rows (mapped to different JSON-LD keys).
 * `jsonLdTerm` may be a dot-separated path, e.g. "author.name".
 */
export interface JsonLdPropertyMapping {
  /** Stable UUID — the primary key for this row. */
  id: string;
  /** The Umbraco property alias (e.g. "pageTitle"). Multiple rows may share the same alias. */
  propertyAlias: string;
  /** The JSON-LD key (e.g. "name") or dot-path (e.g. "author.name"). */
  jsonLdTerm: string;
}

/**
 * The full set of mappings stored for a single content node.
 * Persisted as JSON in localStorage keyed by the document unique id.
 */
export interface JsonLdMappingData {
  /** Document unique id this mapping belongs to */
  documentUnique: string;
  /**
   * Whether JSON-LD output is enabled for this document.
   * Defaults to false — must be explicitly opted in.
   */
  enabled: boolean;
  /** The schema.org type selected for this document (e.g. "WebPage", "Article") */
  schemaType: string;
  /** The individual property → JSON-LD key mappings */
  mappings: JsonLdPropertyMapping[];
}

/**
 * A schema.org type option shown in the type picker.
 */
export interface SchemaTypeOption {
  label: string;
  value: string;
}

/**
 * A single schema.org property entry for a given type.
 * `required` follows Google's Rich Results / Structured Data guidelines.
 * `subType` names a key in SCHEMA_SUB_TYPES when this property is an object
 * (e.g. author → "Person") and can be expanded to reveal nested properties.
 */
export interface SchemaProperty {
  /** Schema term, e.g. "headline" or "author" */
  term: string;
  /** Human-readable label */
  label: string;
  /** True if Google's structured data guidelines mark this as required/recommended */
  required: boolean;
  /** Short description of what this property represents */
  description: string;
  /** If set, this property is a nested object whose sub-properties are in SCHEMA_SUB_TYPES */
  subType?: string;
}

// ─── Available schema.org types ──────────────────────────────────────────────

// Only page-level types are offered here — schema types that describe a
// component embedded within a page (BreadcrumbList, ItemList, Review,
// SiteNavigationElement, VideoObject, etc.) belong to the separate
// component-level schema mapping work, not a content type's page default.
export const SCHEMA_TYPES: SchemaTypeOption[] = [
  { label: "Article", value: "Article" },
  { label: "BlogPosting", value: "BlogPosting" },
  { label: "ContactPage", value: "ContactPage" },
  { label: "Event", value: "Event" },
  { label: "FAQPage", value: "FAQPage" },
  { label: "HowTo", value: "HowTo" },
  { label: "LocalBusiness", value: "LocalBusiness" },
  { label: "NewsArticle", value: "NewsArticle" },
  { label: "Organization", value: "Organization" },
  { label: "Person", value: "Person" },
  { label: "Product", value: "Product" },
  { label: "Recipe", value: "Recipe" },
  { label: "SearchResultsPage", value: "SearchResultsPage" },
  { label: "WebPage", value: "WebPage" },
  { label: "WebSite", value: "WebSite" },
];

// ─── Sub-type property definitions ───────────────────────────────────────────
// Properties for common nested schema.org types (Person, Organization, etc.).
// Keys match the `subType` field on SchemaProperty entries below.

export const SCHEMA_SUB_TYPES: Record<string, SchemaProperty[]> = {
  Person: [
    { term: "name",      label: "Name",       required: true,  description: "Full name of the person" },
    { term: "url",       label: "URL",        required: false, description: "URL of the person's profile page" },
    { term: "image",     label: "Image",      required: false, description: "Photo of the person", subType: "ImageObject" },
    { term: "jobTitle",  label: "Job Title",  required: false, description: "Person's job title" },
    { term: "email",     label: "Email",      required: false, description: "Email address" },
    { term: "sameAs",    label: "Same As",    required: false, description: "URL of a social profile or official page" },
  ],
  Organization: [
    { term: "name",      label: "Name",       required: true,  description: "Name of the organization" },
    { term: "url",       label: "URL",        required: false, description: "Website URL" },
    { term: "logo",      label: "Logo",       required: false, description: "Logo image URL", subType: "ImageObject" },
    { term: "sameAs",    label: "Same As",    required: false, description: "URL of a social profile or official page" },
    { term: "telephone", label: "Telephone",  required: false, description: "Phone number" },
  ],
  ImageObject: [
    { term: "url",     label: "URL",     required: true,  description: "URL of the image" },
    { term: "width",   label: "Width",   required: false, description: "Width in pixels" },
    { term: "height",  label: "Height",  required: false, description: "Height in pixels" },
    { term: "caption", label: "Caption", required: false, description: "Caption for the image" },
  ],
  PostalAddress: [
    { term: "streetAddress",   label: "Street Address", required: false, description: "Street address" },
    { term: "addressLocality", label: "City",           required: false, description: "City or locality" },
    { term: "addressRegion",   label: "Region",         required: false, description: "State, county, or region" },
    { term: "postalCode",      label: "Postal Code",    required: false, description: "Postal or zip code" },
    { term: "addressCountry",  label: "Country",        required: false, description: "Country code (e.g. GB)" },
  ],
  GeoCoordinates: [
    { term: "latitude",  label: "Latitude",  required: true, description: "Geographic latitude" },
    { term: "longitude", label: "Longitude", required: true, description: "Geographic longitude" },
  ],
  Offer: [
    { term: "price",         label: "Price",        required: true,  description: "Numeric price" },
    { term: "priceCurrency", label: "Currency",     required: true,  description: "ISO 4217 currency code (e.g. GBP)" },
    { term: "availability",  label: "Availability", required: false, description: "e.g. InStock, OutOfStock" },
    { term: "url",           label: "URL",          required: false, description: "URL of the offer page" },
  ],
  Rating: [
    { term: "ratingValue", label: "Rating Value", required: true,  description: "Numeric rating value" },
    { term: "bestRating",  label: "Best Rating",  required: false, description: "Highest rating value possible (default 5)" },
    { term: "worstRating", label: "Worst Rating", required: false, description: "Lowest rating value possible (default 1)" },
  ],
};

// ─── Per-type schema.org property definitions ─────────────────────────────────
// `required: true` = Google's structured data guidelines mark this as required
// or strongly recommended for Rich Results eligibility.
// `subType` = property is a nested object; see SCHEMA_SUB_TYPES.

export const SCHEMA_TYPE_PROPERTIES: Record<string, SchemaProperty[]> = {
  Article: [
    { term: "headline",      label: "Headline",       required: true,  description: "Title of the article (max 110 chars for Google)" },
    { term: "image",         label: "Image",          required: true,  description: "Representative image URL for the article", subType: "ImageObject" },
    { term: "author",        label: "Author",         required: true,  description: "The author of the article (Person or Organization)", subType: "Person" },
    { term: "datePublished", label: "Date Published", required: true,  description: "Date the article was first published (ISO 8601)" },
    { term: "dateModified",  label: "Date Modified",  required: true,  description: "Date the article was last modified (ISO 8601)" },
    { term: "publisher",     label: "Publisher",      required: false, description: "The publisher of the article (Organization)", subType: "Organization" },
    { term: "name",          label: "Name",           required: false, description: "Name / title of the article" },
    { term: "description",   label: "Description",    required: false, description: "A short description of the article" },
    { term: "url",           label: "URL",            required: false, description: "Canonical URL of the article" },
    { term: "articleBody",   label: "Article Body",   required: false, description: "The full text body of the article" },
    { term: "articleSection",label: "Section",        required: false, description: "The section the article belongs to" },
    { term: "keywords",      label: "Keywords",       required: false, description: "Comma-separated keywords describing the article" },
    { term: "inLanguage",    label: "Language",       required: false, description: "Language of the content (e.g. en-GB)" },
    { term: "wordCount",     label: "Word Count",     required: false, description: "Number of words in the article" },
    { term: "thumbnailUrl",  label: "Thumbnail URL",  required: false, description: "A thumbnail image URL for the article" },
  ],

  BlogPosting: [
    { term: "headline",      label: "Headline",       required: true,  description: "Title of the blog post" },
    { term: "author",        label: "Author",         required: true,  description: "The author of the post (Person or Organization)", subType: "Person" },
    { term: "datePublished", label: "Date Published", required: true,  description: "Date the post was first published (ISO 8601)" },
    { term: "image",         label: "Image",          required: false, description: "Representative image URL", subType: "ImageObject" },
    { term: "dateModified",  label: "Date Modified",  required: false, description: "Date the post was last modified (ISO 8601)" },
    { term: "description",   label: "Description",    required: false, description: "A short description of the post" },
    { term: "url",           label: "URL",            required: false, description: "Canonical URL of the post" },
    { term: "articleBody",   label: "Article Body",   required: false, description: "Full text body of the post" },
    { term: "keywords",      label: "Keywords",       required: false, description: "Keywords describing the post" },
    { term: "publisher",     label: "Publisher",      required: false, description: "The publisher (Organization)", subType: "Organization" },
    { term: "inLanguage",    label: "Language",       required: false, description: "Language of the content (e.g. en-GB)" },
  ],

  BreadcrumbList: [
    { term: "itemListElement", label: "List Items",  required: true,  description: "Ordered list of ListItem entries making up the breadcrumb" },
    { term: "name",            label: "Name",        required: false, description: "Name for this breadcrumb list" },
    { term: "numberOfItems",   label: "Item Count",  required: false, description: "Number of items in the list" },
  ],

  ContactPage: [
    { term: "name",         label: "Name",          required: true,  description: "Name of the contact page" },
    { term: "url",          label: "URL",           required: true,  description: "URL of the contact page" },
    { term: "description",  label: "Description",   required: false, description: "Description of the contact page" },
    { term: "breadcrumb",   label: "Breadcrumb",    required: false, description: "Breadcrumb trail to this page" },
    { term: "dateModified", label: "Date Modified", required: false, description: "Date the page was last updated (ISO 8601)" },
    { term: "inLanguage",   label: "Language",      required: false, description: "Language of the content (e.g. en-GB)" },
  ],

  Event: [
    { term: "name",                label: "Name",             required: true,  description: "Name of the event" },
    { term: "startDate",           label: "Start Date",       required: true,  description: "Start date and time of the event (ISO 8601)" },
    { term: "location",            label: "Location",         required: true,  description: "Venue or online location of the event", subType: "PostalAddress" },
    { term: "endDate",             label: "End Date",         required: false, description: "End date and time of the event (ISO 8601)" },
    { term: "description",         label: "Description",      required: false, description: "Description of the event" },
    { term: "image",               label: "Image",            required: false, description: "Image representing the event", subType: "ImageObject" },
    { term: "url",                 label: "URL",              required: false, description: "URL of the event page" },
    { term: "organizer",           label: "Organizer",        required: false, description: "Organizer of the event", subType: "Organization" },
    { term: "offers",              label: "Offers",           required: false, description: "Ticket or offer details", subType: "Offer" },
    { term: "eventStatus",         label: "Event Status",     required: false, description: "Status of the event (e.g. EventScheduled)" },
    { term: "eventAttendanceMode", label: "Attendance Mode",  required: false, description: "Online, offline, or mixed" },
  ],

  FAQPage: [
    { term: "mainEntity",  label: "Main Entity", required: true,  description: "Array of Question entities (each with acceptedAnswer)" },
    { term: "name",        label: "Name",        required: false, description: "Title of the FAQ page" },
    { term: "description", label: "Description", required: false, description: "Description of the FAQ page" },
    { term: "url",         label: "URL",         required: false, description: "Canonical URL of the FAQ page" },
  ],

  HowTo: [
    { term: "name",          label: "Name",          required: true,  description: "Title of the how-to guide" },
    { term: "step",          label: "Steps",         required: true,  description: "Steps to complete the how-to (HowToStep[])" },
    { term: "description",   label: "Description",   required: false, description: "Description of the how-to" },
    { term: "image",         label: "Image",         required: false, description: "Image representing the how-to", subType: "ImageObject" },
    { term: "totalTime",     label: "Total Time",    required: false, description: "Total time needed (ISO 8601 duration, e.g. PT30M)" },
    { term: "estimatedCost", label: "Estimated Cost",required: false, description: "Estimated cost of carrying out the steps" },
    { term: "supply",        label: "Supply",        required: false, description: "Supplies consumed when performing the steps" },
    { term: "tool",          label: "Tool",          required: false, description: "Tools required to perform the steps" },
  ],

  ItemList: [
    { term: "itemListElement", label: "List Items",  required: true,  description: "Items in the list (ListItem[])" },
    { term: "name",            label: "Name",        required: false, description: "Name of the list" },
    { term: "description",     label: "Description", required: false, description: "Description of the list" },
    { term: "numberOfItems",   label: "Item Count",  required: false, description: "Total number of items" },
    { term: "itemListOrder",   label: "List Order",  required: false, description: "Ordering of the list (ascending, descending, unordered)" },
  ],

  LocalBusiness: [
    { term: "name",         label: "Name",          required: true,  description: "Name of the business" },
    { term: "address",      label: "Address",       required: true,  description: "Physical address (PostalAddress)", subType: "PostalAddress" },
    { term: "telephone",    label: "Telephone",     required: false, description: "Business phone number" },
    { term: "url",          label: "URL",           required: false, description: "Website URL" },
    { term: "image",        label: "Image",         required: false, description: "Image of the business", subType: "ImageObject" },
    { term: "openingHours", label: "Opening Hours", required: false, description: "Opening hours specification" },
    { term: "description",  label: "Description",   required: false, description: "Description of the business" },
    { term: "geo",          label: "Geo",           required: false, description: "Geographic coordinates", subType: "GeoCoordinates" },
    { term: "priceRange",   label: "Price Range",   required: false, description: "Price range indicator (e.g. ££)" },
    { term: "sameAs",       label: "Same As",       required: false, description: "URLs of social profiles or official pages" },
  ],

  NewsArticle: [
    { term: "headline",      label: "Headline",       required: true,  description: "Headline of the news article" },
    { term: "author",        label: "Author",         required: true,  description: "The author (Person or Organization)", subType: "Person" },
    { term: "datePublished", label: "Date Published", required: true,  description: "Publication date (ISO 8601)" },
    { term: "image",         label: "Image",          required: true,  description: "Representative image URL", subType: "ImageObject" },
    { term: "dateModified",  label: "Date Modified",  required: false, description: "Last modified date (ISO 8601)" },
    { term: "description",   label: "Description",    required: false, description: "Short description of the article" },
    { term: "publisher",     label: "Publisher",      required: false, description: "The publisher (Organization)", subType: "Organization" },
    { term: "url",           label: "URL",            required: false, description: "Canonical URL" },
    { term: "keywords",      label: "Keywords",       required: false, description: "Keywords for the article" },
    { term: "articleBody",   label: "Article Body",   required: false, description: "Full text body of the article" },
    { term: "articleSection",label: "Section",        required: false, description: "Section the article belongs to" },
    { term: "inLanguage",    label: "Language",       required: false, description: "Language of the content" },
  ],

  Organization: [
    { term: "name",         label: "Name",          required: true,  description: "Name of the organization" },
    { term: "url",          label: "URL",           required: true,  description: "Website URL of the organization" },
    { term: "logo",         label: "Logo",          required: false, description: "Logo image URL", subType: "ImageObject" },
    { term: "sameAs",       label: "Same As",       required: false, description: "URLs of social profiles or official pages" },
    { term: "address",      label: "Address",       required: false, description: "Postal address", subType: "PostalAddress" },
    { term: "telephone",    label: "Telephone",     required: false, description: "Phone number" },
    { term: "description",  label: "Description",   required: false, description: "Description of the organization" },
  ],

  Person: [
    { term: "name",        label: "Name",        required: true,  description: "Full name of the person" },
    { term: "url",         label: "URL",         required: false, description: "URL of the person's profile page" },
    { term: "image",       label: "Image",       required: false, description: "Photo of the person", subType: "ImageObject" },
    { term: "jobTitle",    label: "Job Title",   required: false, description: "Job title of the person" },
    { term: "description", label: "Description", required: false, description: "Short biography or description" },
    { term: "email",       label: "Email",       required: false, description: "Email address" },
    { term: "telephone",   label: "Telephone",   required: false, description: "Phone number" },
    { term: "sameAs",      label: "Same As",     required: false, description: "URLs of social profiles" },
    { term: "address",     label: "Address",     required: false, description: "Postal address", subType: "PostalAddress" },
  ],

  Product: [
    { term: "name",            label: "Name",             required: true,  description: "Name of the product" },
    { term: "image",           label: "Image",            required: true,  description: "Image of the product", subType: "ImageObject" },
    { term: "description",     label: "Description",      required: false, description: "Description of the product" },
    { term: "brand",           label: "Brand",            required: false, description: "Brand of the product", subType: "Organization" },
    { term: "offers",          label: "Offers",           required: false, description: "Pricing and availability", subType: "Offer" },
    { term: "aggregateRating", label: "Aggregate Rating", required: false, description: "Overall rating of the product", subType: "Rating" },
    { term: "sku",             label: "SKU",              required: false, description: "Stock keeping unit identifier" },
    { term: "gtin",            label: "GTIN",             required: false, description: "Global trade item number (barcode)" },
    { term: "url",             label: "URL",              required: false, description: "Canonical URL of the product page" },
  ],

  Recipe: [
    { term: "name",               label: "Name",         required: true,  description: "Name of the recipe" },
    { term: "image",              label: "Image",        required: true,  description: "Photo of the finished dish", subType: "ImageObject" },
    { term: "author",             label: "Author",       required: true,  description: "The author of the recipe", subType: "Person" },
    { term: "description",        label: "Description",  required: false, description: "Short description of the recipe" },
    { term: "recipeIngredient",   label: "Ingredients",  required: false, description: "List of ingredients" },
    { term: "recipeInstructions", label: "Instructions", required: false, description: "Step-by-step instructions (HowToStep[])" },
    { term: "totalTime",          label: "Total Time",   required: false, description: "Total time to prepare and cook (ISO 8601)" },
    { term: "cookTime",           label: "Cook Time",    required: false, description: "Time to cook (ISO 8601)" },
    { term: "prepTime",           label: "Prep Time",    required: false, description: "Time to prepare (ISO 8601)" },
    { term: "recipeYield",        label: "Yield",        required: false, description: "Quantity produced (e.g. 4 servings)" },
    { term: "recipeCategory",     label: "Category",     required: false, description: "Category (e.g. dessert, main course)" },
    { term: "recipeCuisine",      label: "Cuisine",      required: false, description: "Cuisine type (e.g. Italian)" },
    { term: "keywords",           label: "Keywords",     required: false, description: "Keywords describing the recipe" },
  ],

  Review: [
    { term: "itemReviewed",  label: "Item Reviewed", required: true,  description: "The item being reviewed" },
    { term: "reviewRating",  label: "Review Rating", required: true,  description: "The rating given in the review", subType: "Rating" },
    { term: "author",        label: "Author",        required: true,  description: "The author of the review", subType: "Person" },
    { term: "name",          label: "Name",          required: false, description: "Title of the review" },
    { term: "reviewBody",    label: "Review Body",   required: false, description: "Full text of the review" },
    { term: "datePublished", label: "Date Published",required: false, description: "Date the review was published (ISO 8601)" },
    { term: "publisher",     label: "Publisher",     required: false, description: "Publisher of the review", subType: "Organization" },
  ],

  SearchResultsPage: [
    { term: "name",        label: "Name",        required: true,  description: "Name of the search results page" },
    { term: "url",         label: "URL",         required: true,  description: "URL of the search results page" },
    { term: "description", label: "Description", required: false, description: "Description of the page" },
    { term: "breadcrumb",  label: "Breadcrumb",  required: false, description: "Breadcrumb trail to this page" },
  ],

  SiteNavigationElement: [
    { term: "name",        label: "Name",        required: true,  description: "Name of the navigation element" },
    { term: "url",         label: "URL",         required: true,  description: "URL the navigation element links to" },
    { term: "description", label: "Description", required: false, description: "Description of the navigation element" },
  ],

  VideoObject: [
    { term: "name",         label: "Name",          required: true,  description: "Title of the video" },
    { term: "description",  label: "Description",   required: true,  description: "Description of the video" },
    { term: "thumbnailUrl", label: "Thumbnail URL", required: true,  description: "URL of the video thumbnail image" },
    { term: "uploadDate",   label: "Upload Date",   required: true,  description: "Date the video was first published (ISO 8601)" },
    { term: "contentUrl",   label: "Content URL",   required: false, description: "Direct URL to the video file" },
    { term: "embedUrl",     label: "Embed URL",     required: false, description: "URL for embedding the video" },
    { term: "duration",     label: "Duration",      required: false, description: "Duration of the video (ISO 8601, e.g. PT1M30S)" },
    { term: "author",       label: "Author",        required: false, description: "Creator of the video", subType: "Person" },
    { term: "publisher",    label: "Publisher",     required: false, description: "Publisher of the video", subType: "Organization" },
  ],

  WebPage: [
    { term: "name",          label: "Name",          required: true,  description: "Title of the web page" },
    { term: "url",           label: "URL",           required: true,  description: "Canonical URL of the page" },
    { term: "description",   label: "Description",   required: false, description: "Short description of the page" },
    { term: "breadcrumb",    label: "Breadcrumb",    required: false, description: "Breadcrumb trail to this page" },
    { term: "dateModified",  label: "Date Modified", required: false, description: "Date the page was last updated (ISO 8601)" },
    { term: "datePublished", label: "Date Published",required: false, description: "Date the page was first published (ISO 8601)" },
    { term: "image",         label: "Image",         required: false, description: "Representative image for the page", subType: "ImageObject" },
    { term: "inLanguage",    label: "Language",      required: false, description: "Language of the content (e.g. en-GB)" },
  ],

  WebSite: [
    { term: "name",            label: "Name",             required: true,  description: "Name of the website" },
    { term: "url",             label: "URL",              required: true,  description: "URL of the website" },
    { term: "description",     label: "Description",      required: false, description: "Short description of the website" },
    { term: "sameAs",          label: "Same As",          required: false, description: "URLs of associated social profiles" },
    { term: "potentialAction", label: "Potential Action", required: false, description: "SearchAction for sitelinks search box" },
    { term: "inLanguage",      label: "Language",         required: false, description: "Language of the website (e.g. en-GB)" },
  ],
};

// ─── Global term list (union of all type-specific terms + sub-type terms) ─────
// Used as a fallback datalist when no schema type is selected.

export const SCHEMA_TERMS: string[] = [
  ...new Set([
    ...Object.values(SCHEMA_TYPE_PROPERTIES).flat().map((p) => p.term),
    ...Object.values(SCHEMA_SUB_TYPES).flat().map((p) => p.term),
  ]),
].sort();

/** Sitewide schemas that can be added alongside a content type's primary schema. */
export const SITEWIDE_SCHEMAS: { type: string; label: string; description: string }[] = [
  { type: "BreadcrumbList", label: "BreadcrumbList", description: "Breadcrumb trail built automatically from the page's ancestors" },
];

/** True when an API response carried a record (a 204 No Content is parsed as `{}`). */
export function hasBody(response: Response, data: unknown): boolean {
  return response.status !== 204 && !!data && typeof data === "object" && Object.keys(data).length > 0;
}

/**
 * Values that come from the Umbraco node itself rather than a property on the
 * document type. They're offered in the property dropdowns, and used as
 * suggestions for `datePublished` / `dateModified` when the document type has
 * no field of its own. The `@` prefix can't clash with a real property alias.
 * Keep in sync with the built-in aliases in SchemaMapService.cs.
 */
export const BUILT_IN_PROPERTIES: { alias: string; name: string; /** Only offered for terms matching this. */ appliesTo?: RegExp }[] = [
  { alias: "@url",         name: "Page URL (url)" },
  { alias: "@createDate",  name: "Created date (createDate)" },
  { alias: "@updateDate",  name: "Updated date (updateDate)" },
  // Size of the media item picked for the sibling "<prefix>.url" row.
  { alias: "@mediaWidth",  name: "Image width (umbracoWidth)",  appliesTo: /\.width$/ },
  { alias: "@mediaHeight", name: "Image height (umbracoHeight)", appliesTo: /\.height$/ },
];

/** The built-in options to offer in the dropdown for a given schema term. */
export const builtInsFor = (term: string) =>
  BUILT_IN_PROPERTIES.filter((p) => !p.appliesTo || p.appliesTo.test(term));

export const isBuiltInAlias = (alias: string) => BUILT_IN_PROPERTIES.some((p) => p.alias === alias);
