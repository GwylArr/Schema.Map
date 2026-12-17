import { UmbContextToken as t } from "@umbraco-cms/backoffice/context-api";
const s = [
  {
    name: "Schema Map Entrypoint",
    alias: "Schema.Map.Entrypoint",
    type: "backofficeEntryPoint",
    js: () => import("./entrypoint-BGyhxlLD.js")
  }
], l = "schema-map", o = "Schema.Map.EditDefaults", n = [
  {
    type: "entityUserPermission",
    alias: "Schema.Map.EntityUserPermission.EditDefaults",
    name: "Schema.Map Edit Defaults Permission",
    forEntityTypes: [l],
    meta: {
      verbs: [o],
      label: "Edit content type defaults",
      description: "Create, change and delete the JSON-LD defaults in the Schema.Map section"
    }
  },
  {
    type: "localization",
    alias: "Schema.Map.Localization.En",
    name: "Schema.Map English",
    meta: { culture: "en" },
    js: () => import("./en-ZgRsUbQv.js")
  }
], i = "Schema.Map.Section", d = "Schema.Map.WorkspaceView.JsonLdMapping", L = new t(
  "JsonLdMappingWorkspaceViewContext"
), S = new t(
  "JsonLdDoctypeDefaultContext"
), T = "@none", y = "__custom__", P = [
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
  { label: "WebSite", value: "WebSite" }
], c = {
  Person: [
    { term: "name", label: "Name", required: !0, description: "Full name of the person" },
    { term: "url", label: "URL", required: !1, description: "URL of the person's profile page" },
    { term: "image", label: "Image", required: !1, description: "Photo of the person", subType: "ImageObject" },
    { term: "jobTitle", label: "Job Title", required: !1, description: "Person's job title" },
    { term: "email", label: "Email", required: !1, description: "Email address" },
    { term: "sameAs", label: "Same As", required: !1, description: "URL of a social profile or official page" }
  ],
  Organization: [
    { term: "name", label: "Name", required: !0, description: "Name of the organization" },
    { term: "url", label: "URL", required: !1, description: "Website URL" },
    { term: "logo", label: "Logo", required: !1, description: "Logo image URL", subType: "ImageObject" },
    { term: "sameAs", label: "Same As", required: !1, description: "URL of a social profile or official page" },
    { term: "telephone", label: "Telephone", required: !1, description: "Phone number" }
  ],
  ImageObject: [
    { term: "url", label: "URL", required: !0, description: "URL of the image" },
    { term: "width", label: "Width", required: !1, description: "Width in pixels" },
    { term: "height", label: "Height", required: !1, description: "Height in pixels" },
    { term: "caption", label: "Caption", required: !1, description: "Caption for the image" }
  ],
  PostalAddress: [
    { term: "streetAddress", label: "Street Address", required: !1, description: "Street address" },
    { term: "addressLocality", label: "City", required: !1, description: "City or locality" },
    { term: "addressRegion", label: "Region", required: !1, description: "State, county, or region" },
    { term: "postalCode", label: "Postal Code", required: !1, description: "Postal or zip code" },
    { term: "addressCountry", label: "Country", required: !1, description: "Country code (e.g. GB)" }
  ],
  GeoCoordinates: [
    { term: "latitude", label: "Latitude", required: !0, description: "Geographic latitude" },
    { term: "longitude", label: "Longitude", required: !0, description: "Geographic longitude" }
  ],
  Offer: [
    { term: "price", label: "Price", required: !0, description: "Numeric price" },
    { term: "priceCurrency", label: "Currency", required: !0, description: "ISO 4217 currency code (e.g. GBP)" },
    { term: "availability", label: "Availability", required: !1, description: "e.g. InStock, OutOfStock" },
    { term: "url", label: "URL", required: !1, description: "URL of the offer page" }
  ],
  Rating: [
    { term: "ratingValue", label: "Rating Value", required: !0, description: "Numeric rating value" },
    { term: "bestRating", label: "Best Rating", required: !1, description: "Highest rating value possible (default 5)" },
    { term: "worstRating", label: "Worst Rating", required: !1, description: "Lowest rating value possible (default 1)" }
  ]
}, u = {
  Article: [
    { term: "headline", label: "Headline", required: !0, description: "Title of the article (max 110 chars for Google)" },
    { term: "image", label: "Image", required: !0, description: "Representative image URL for the article", subType: "ImageObject" },
    { term: "author", label: "Author", required: !0, description: "The author of the article (Person or Organization)", subType: "Person" },
    { term: "datePublished", label: "Date Published", required: !0, description: "Date the article was first published (ISO 8601)" },
    { term: "dateModified", label: "Date Modified", required: !0, description: "Date the article was last modified (ISO 8601)" },
    { term: "publisher", label: "Publisher", required: !1, description: "The publisher of the article (Organization)", subType: "Organization" },
    { term: "name", label: "Name", required: !1, description: "Name / title of the article" },
    { term: "description", label: "Description", required: !1, description: "A short description of the article" },
    { term: "url", label: "URL", required: !1, description: "Canonical URL of the article" },
    { term: "articleBody", label: "Article Body", required: !1, description: "The full text body of the article" },
    { term: "articleSection", label: "Section", required: !1, description: "The section the article belongs to" },
    { term: "keywords", label: "Keywords", required: !1, description: "Comma-separated keywords describing the article" },
    { term: "inLanguage", label: "Language", required: !1, description: "Language of the content (e.g. en-GB)" },
    { term: "wordCount", label: "Word Count", required: !1, description: "Number of words in the article" },
    { term: "thumbnailUrl", label: "Thumbnail URL", required: !1, description: "A thumbnail image URL for the article" }
  ],
  BlogPosting: [
    { term: "headline", label: "Headline", required: !0, description: "Title of the blog post" },
    { term: "author", label: "Author", required: !0, description: "The author of the post (Person or Organization)", subType: "Person" },
    { term: "datePublished", label: "Date Published", required: !0, description: "Date the post was first published (ISO 8601)" },
    { term: "image", label: "Image", required: !1, description: "Representative image URL", subType: "ImageObject" },
    { term: "dateModified", label: "Date Modified", required: !1, description: "Date the post was last modified (ISO 8601)" },
    { term: "description", label: "Description", required: !1, description: "A short description of the post" },
    { term: "url", label: "URL", required: !1, description: "Canonical URL of the post" },
    { term: "articleBody", label: "Article Body", required: !1, description: "Full text body of the post" },
    { term: "keywords", label: "Keywords", required: !1, description: "Keywords describing the post" },
    { term: "publisher", label: "Publisher", required: !1, description: "The publisher (Organization)", subType: "Organization" },
    { term: "inLanguage", label: "Language", required: !1, description: "Language of the content (e.g. en-GB)" }
  ],
  BreadcrumbList: [
    { term: "itemListElement", label: "List Items", required: !0, description: "Ordered list of ListItem entries making up the breadcrumb" },
    { term: "name", label: "Name", required: !1, description: "Name for this breadcrumb list" },
    { term: "numberOfItems", label: "Item Count", required: !1, description: "Number of items in the list" }
  ],
  ContactPage: [
    { term: "name", label: "Name", required: !0, description: "Name of the contact page" },
    { term: "url", label: "URL", required: !0, description: "URL of the contact page" },
    { term: "description", label: "Description", required: !1, description: "Description of the contact page" },
    { term: "breadcrumb", label: "Breadcrumb", required: !1, description: "Breadcrumb trail to this page" },
    { term: "dateModified", label: "Date Modified", required: !1, description: "Date the page was last updated (ISO 8601)" },
    { term: "inLanguage", label: "Language", required: !1, description: "Language of the content (e.g. en-GB)" }
  ],
  Event: [
    { term: "name", label: "Name", required: !0, description: "Name of the event" },
    { term: "startDate", label: "Start Date", required: !0, description: "Start date and time of the event (ISO 8601)" },
    { term: "location", label: "Location", required: !0, description: "Venue or online location of the event", subType: "PostalAddress" },
    { term: "endDate", label: "End Date", required: !1, description: "End date and time of the event (ISO 8601)" },
    { term: "description", label: "Description", required: !1, description: "Description of the event" },
    { term: "image", label: "Image", required: !1, description: "Image representing the event", subType: "ImageObject" },
    { term: "url", label: "URL", required: !1, description: "URL of the event page" },
    { term: "organizer", label: "Organizer", required: !1, description: "Organizer of the event", subType: "Organization" },
    { term: "offers", label: "Offers", required: !1, description: "Ticket or offer details", subType: "Offer" },
    { term: "eventStatus", label: "Event Status", required: !1, description: "Status of the event (e.g. EventScheduled)" },
    { term: "eventAttendanceMode", label: "Attendance Mode", required: !1, description: "Online, offline, or mixed" }
  ],
  FAQPage: [
    { term: "mainEntity", label: "Main Entity", required: !0, description: "Array of Question entities (each with acceptedAnswer)" },
    { term: "name", label: "Name", required: !1, description: "Title of the FAQ page" },
    { term: "description", label: "Description", required: !1, description: "Description of the FAQ page" },
    { term: "url", label: "URL", required: !1, description: "Canonical URL of the FAQ page" }
  ],
  HowTo: [
    { term: "name", label: "Name", required: !0, description: "Title of the how-to guide" },
    { term: "step", label: "Steps", required: !0, description: "Steps to complete the how-to (HowToStep[])" },
    { term: "description", label: "Description", required: !1, description: "Description of the how-to" },
    { term: "image", label: "Image", required: !1, description: "Image representing the how-to", subType: "ImageObject" },
    { term: "totalTime", label: "Total Time", required: !1, description: "Total time needed (ISO 8601 duration, e.g. PT30M)" },
    { term: "estimatedCost", label: "Estimated Cost", required: !1, description: "Estimated cost of carrying out the steps" },
    { term: "supply", label: "Supply", required: !1, description: "Supplies consumed when performing the steps" },
    { term: "tool", label: "Tool", required: !1, description: "Tools required to perform the steps" }
  ],
  ItemList: [
    { term: "itemListElement", label: "List Items", required: !0, description: "Items in the list (ListItem[])" },
    { term: "name", label: "Name", required: !1, description: "Name of the list" },
    { term: "description", label: "Description", required: !1, description: "Description of the list" },
    { term: "numberOfItems", label: "Item Count", required: !1, description: "Total number of items" },
    { term: "itemListOrder", label: "List Order", required: !1, description: "Ordering of the list (ascending, descending, unordered)" }
  ],
  LocalBusiness: [
    { term: "name", label: "Name", required: !0, description: "Name of the business" },
    { term: "address", label: "Address", required: !0, description: "Physical address (PostalAddress)", subType: "PostalAddress" },
    { term: "telephone", label: "Telephone", required: !1, description: "Business phone number" },
    { term: "url", label: "URL", required: !1, description: "Website URL" },
    { term: "image", label: "Image", required: !1, description: "Image of the business", subType: "ImageObject" },
    { term: "openingHours", label: "Opening Hours", required: !1, description: "Opening hours specification" },
    { term: "description", label: "Description", required: !1, description: "Description of the business" },
    { term: "geo", label: "Geo", required: !1, description: "Geographic coordinates", subType: "GeoCoordinates" },
    { term: "priceRange", label: "Price Range", required: !1, description: "Price range indicator (e.g. ££)" },
    { term: "sameAs", label: "Same As", required: !1, description: "URLs of social profiles or official pages" }
  ],
  NewsArticle: [
    { term: "headline", label: "Headline", required: !0, description: "Headline of the news article" },
    { term: "author", label: "Author", required: !0, description: "The author (Person or Organization)", subType: "Person" },
    { term: "datePublished", label: "Date Published", required: !0, description: "Publication date (ISO 8601)" },
    { term: "image", label: "Image", required: !0, description: "Representative image URL", subType: "ImageObject" },
    { term: "dateModified", label: "Date Modified", required: !1, description: "Last modified date (ISO 8601)" },
    { term: "description", label: "Description", required: !1, description: "Short description of the article" },
    { term: "publisher", label: "Publisher", required: !1, description: "The publisher (Organization)", subType: "Organization" },
    { term: "url", label: "URL", required: !1, description: "Canonical URL" },
    { term: "keywords", label: "Keywords", required: !1, description: "Keywords for the article" },
    { term: "articleBody", label: "Article Body", required: !1, description: "Full text body of the article" },
    { term: "articleSection", label: "Section", required: !1, description: "Section the article belongs to" },
    { term: "inLanguage", label: "Language", required: !1, description: "Language of the content" }
  ],
  Organization: [
    { term: "name", label: "Name", required: !0, description: "Name of the organization" },
    { term: "url", label: "URL", required: !0, description: "Website URL of the organization" },
    { term: "logo", label: "Logo", required: !1, description: "Logo image URL", subType: "ImageObject" },
    { term: "sameAs", label: "Same As", required: !1, description: "URLs of social profiles or official pages" },
    { term: "address", label: "Address", required: !1, description: "Postal address", subType: "PostalAddress" },
    { term: "telephone", label: "Telephone", required: !1, description: "Phone number" },
    { term: "description", label: "Description", required: !1, description: "Description of the organization" }
  ],
  Person: [
    { term: "name", label: "Name", required: !0, description: "Full name of the person" },
    { term: "url", label: "URL", required: !1, description: "URL of the person's profile page" },
    { term: "image", label: "Image", required: !1, description: "Photo of the person", subType: "ImageObject" },
    { term: "jobTitle", label: "Job Title", required: !1, description: "Job title of the person" },
    { term: "description", label: "Description", required: !1, description: "Short biography or description" },
    { term: "email", label: "Email", required: !1, description: "Email address" },
    { term: "telephone", label: "Telephone", required: !1, description: "Phone number" },
    { term: "sameAs", label: "Same As", required: !1, description: "URLs of social profiles" },
    { term: "address", label: "Address", required: !1, description: "Postal address", subType: "PostalAddress" }
  ],
  Product: [
    { term: "name", label: "Name", required: !0, description: "Name of the product" },
    { term: "image", label: "Image", required: !0, description: "Image of the product", subType: "ImageObject" },
    { term: "description", label: "Description", required: !1, description: "Description of the product" },
    { term: "brand", label: "Brand", required: !1, description: "Brand of the product", subType: "Organization" },
    { term: "offers", label: "Offers", required: !1, description: "Pricing and availability", subType: "Offer" },
    { term: "aggregateRating", label: "Aggregate Rating", required: !1, description: "Overall rating of the product", subType: "Rating" },
    { term: "sku", label: "SKU", required: !1, description: "Stock keeping unit identifier" },
    { term: "gtin", label: "GTIN", required: !1, description: "Global trade item number (barcode)" },
    { term: "url", label: "URL", required: !1, description: "Canonical URL of the product page" }
  ],
  Recipe: [
    { term: "name", label: "Name", required: !0, description: "Name of the recipe" },
    { term: "image", label: "Image", required: !0, description: "Photo of the finished dish", subType: "ImageObject" },
    { term: "author", label: "Author", required: !0, description: "The author of the recipe", subType: "Person" },
    { term: "description", label: "Description", required: !1, description: "Short description of the recipe" },
    { term: "recipeIngredient", label: "Ingredients", required: !1, description: "List of ingredients" },
    { term: "recipeInstructions", label: "Instructions", required: !1, description: "Step-by-step instructions (HowToStep[])" },
    { term: "totalTime", label: "Total Time", required: !1, description: "Total time to prepare and cook (ISO 8601)" },
    { term: "cookTime", label: "Cook Time", required: !1, description: "Time to cook (ISO 8601)" },
    { term: "prepTime", label: "Prep Time", required: !1, description: "Time to prepare (ISO 8601)" },
    { term: "recipeYield", label: "Yield", required: !1, description: "Quantity produced (e.g. 4 servings)" },
    { term: "recipeCategory", label: "Category", required: !1, description: "Category (e.g. dessert, main course)" },
    { term: "recipeCuisine", label: "Cuisine", required: !1, description: "Cuisine type (e.g. Italian)" },
    { term: "keywords", label: "Keywords", required: !1, description: "Keywords describing the recipe" }
  ],
  Review: [
    { term: "itemReviewed", label: "Item Reviewed", required: !0, description: "The item being reviewed" },
    { term: "reviewRating", label: "Review Rating", required: !0, description: "The rating given in the review", subType: "Rating" },
    { term: "author", label: "Author", required: !0, description: "The author of the review", subType: "Person" },
    { term: "name", label: "Name", required: !1, description: "Title of the review" },
    { term: "reviewBody", label: "Review Body", required: !1, description: "Full text of the review" },
    { term: "datePublished", label: "Date Published", required: !1, description: "Date the review was published (ISO 8601)" },
    { term: "publisher", label: "Publisher", required: !1, description: "Publisher of the review", subType: "Organization" }
  ],
  SearchResultsPage: [
    { term: "name", label: "Name", required: !0, description: "Name of the search results page" },
    { term: "url", label: "URL", required: !0, description: "URL of the search results page" },
    { term: "description", label: "Description", required: !1, description: "Description of the page" },
    { term: "breadcrumb", label: "Breadcrumb", required: !1, description: "Breadcrumb trail to this page" }
  ],
  SiteNavigationElement: [
    { term: "name", label: "Name", required: !0, description: "Name of the navigation element" },
    { term: "url", label: "URL", required: !0, description: "URL the navigation element links to" },
    { term: "description", label: "Description", required: !1, description: "Description of the navigation element" }
  ],
  VideoObject: [
    { term: "name", label: "Name", required: !0, description: "Title of the video" },
    { term: "description", label: "Description", required: !0, description: "Description of the video" },
    { term: "thumbnailUrl", label: "Thumbnail URL", required: !0, description: "URL of the video thumbnail image" },
    { term: "uploadDate", label: "Upload Date", required: !0, description: "Date the video was first published (ISO 8601)" },
    { term: "contentUrl", label: "Content URL", required: !1, description: "Direct URL to the video file" },
    { term: "embedUrl", label: "Embed URL", required: !1, description: "URL for embedding the video" },
    { term: "duration", label: "Duration", required: !1, description: "Duration of the video (ISO 8601, e.g. PT1M30S)" },
    { term: "author", label: "Author", required: !1, description: "Creator of the video", subType: "Person" },
    { term: "publisher", label: "Publisher", required: !1, description: "Publisher of the video", subType: "Organization" }
  ],
  WebPage: [
    { term: "name", label: "Name", required: !0, description: "Title of the web page" },
    { term: "url", label: "URL", required: !0, description: "Canonical URL of the page" },
    { term: "description", label: "Description", required: !1, description: "Short description of the page" },
    { term: "breadcrumb", label: "Breadcrumb", required: !1, description: "Breadcrumb trail to this page" },
    { term: "dateModified", label: "Date Modified", required: !1, description: "Date the page was last updated (ISO 8601)" },
    { term: "datePublished", label: "Date Published", required: !1, description: "Date the page was first published (ISO 8601)" },
    { term: "image", label: "Image", required: !1, description: "Representative image for the page", subType: "ImageObject" },
    { term: "inLanguage", label: "Language", required: !1, description: "Language of the content (e.g. en-GB)" }
  ],
  WebSite: [
    { term: "name", label: "Name", required: !0, description: "Name of the website" },
    { term: "url", label: "URL", required: !0, description: "URL of the website" },
    { term: "description", label: "Description", required: !1, description: "Short description of the website" },
    { term: "sameAs", label: "Same As", required: !1, description: "URLs of associated social profiles" },
    { term: "potentialAction", label: "Potential Action", required: !1, description: "SearchAction for sitelinks search box" },
    { term: "inLanguage", label: "Language", required: !1, description: "Language of the website (e.g. en-GB)" }
  ]
}, R = [
  .../* @__PURE__ */ new Set([
    ...Object.values(u).flat().map((e) => e.term),
    ...Object.values(c).flat().map((e) => e.term)
  ])
].sort(), O = [
  { type: "BreadcrumbList", label: "BreadcrumbList", description: "Breadcrumb trail built automatically from the page's ancestors" }
];
function A(e, r) {
  return e.status !== 204 && !!r && typeof r == "object" && Object.keys(r).length > 0;
}
const a = [
  { alias: "@url", name: "Page URL (url)" },
  { alias: "@name", name: "Node name (name)", appliesTo: /^(name|headline|alternateName)$/ },
  { alias: "@createDate", name: "Created date (createDate)" },
  { alias: "@updateDate", name: "Updated date (updateDate)" },
  // Size of the media item picked for the sibling "<prefix>.url" row.
  { alias: "@mediaWidth", name: "Image width (umbracoWidth)", appliesTo: /\.width$/ },
  { alias: "@mediaHeight", name: "Image height (umbracoHeight)", appliesTo: /\.height$/ }
], D = (e) => a.filter((r) => !r.appliesTo || r.appliesTo.test(e)), I = (e) => a.some((r) => r.alias === e), p = {
  type: "workspaceContext",
  alias: "Schema.Map.WorkspaceContext.JsonLdMapping",
  name: "JSON-LD Mapping Workspace Context",
  api: () => import("./json-ld-mapping.context-CoQ27Vvk.js"),
  conditions: [
    {
      alias: "Umb.Condition.WorkspaceAlias",
      match: "Umb.Workspace.Document"
    }
  ]
}, m = {
  type: "workspaceView",
  alias: d,
  name: "JSON-LD Mapping",
  js: () => import("./json-ld-mapping-workspace-view.element-Cif2RwqY.js"),
  weight: 50,
  meta: {
    label: "JSON-LD",
    pathname: "json-ld",
    icon: "icon-brackets"
  },
  conditions: [
    {
      alias: "Umb.Condition.WorkspaceAlias",
      match: "Umb.Workspace.Document"
    }
  ]
}, b = {
  type: "section",
  alias: i,
  name: "Schema.Map",
  weight: 200,
  meta: {
    label: "Schema.Map",
    pathname: "schema-map"
  },
  conditions: [
    {
      alias: "Umb.Condition.SectionUserPermission",
      match: i
    }
  ]
}, f = {
  type: "dashboard",
  alias: "Schema.Map.Dashboard.JsonLdDefaults",
  name: "JSON-LD Mapping Defaults",
  js: () => import("./json-ld-mapping-dashboard.element-CZMUF_t1.js"),
  meta: {
    label: "JSON-LD Defaults",
    pathname: "json-ld-defaults"
  },
  conditions: [
    {
      alias: "Umb.Condition.SectionAlias",
      match: i
    }
  ]
}, h = {
  type: "sectionSidebarApp",
  alias: "Schema.Map.SectionSidebarApp.ContentTypes",
  name: "JSON-LD Content Types Sidebar",
  js: () => import("./json-ld-content-type-sidebar.element-DYflagnc.js"),
  weight: 100,
  conditions: [
    {
      alias: "Umb.Condition.SectionAlias",
      match: i
    }
  ]
}, g = [
  b,
  p,
  m,
  f,
  h
], U = [
  ...s,
  ...g,
  ...n
];
export {
  y as C,
  L as J,
  T as N,
  u as S,
  c as a,
  o as b,
  S as c,
  O as d,
  P as e,
  D as f,
  R as g,
  A as h,
  I as i,
  U as m
};
//# sourceMappingURL=bundle.manifests-DycaboGj.js.map
