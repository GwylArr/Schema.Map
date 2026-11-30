import { JSON_LD_MAPPING_WORKSPACE_VIEW_ALIAS, SCHEMA_MAP_SECTION_ALIAS } from "./types.js";

/**
 * Manifest for the JSON-LD Mapping workspace view.
 *
 * We attach a `workspaceView` to the built-in Umbraco document workspace
 * (`Umb.Workspace.Document`) so it appears on every content item as an
 * extra tab alongside "Content", "Info", etc.
 *
 * We also register a `workspaceContext` that provides the
 * `JsonLdMappingWorkspaceViewContext` to the view and any child elements.
 *
 * A dedicated `section` is registered for Schema.Map so that doctype default
 * management lives at the top level of the backoffice rather than inside the
 * Content section.
 */
const contextManifest: UmbExtensionManifest = {
  type: "workspaceContext",
  alias: "Schema.Map.WorkspaceContext.JsonLdMapping",
  name: "JSON-LD Mapping Workspace Context",
  api: () => import("./json-ld-mapping.context.js"),
  conditions: [
    {
      alias: "Umb.Condition.WorkspaceAlias",
      match: "Umb.Workspace.Document",
    },
  ],
};

const viewManifest: UmbExtensionManifest = {
  type: "workspaceView",
  alias: JSON_LD_MAPPING_WORKSPACE_VIEW_ALIAS,
  name: "JSON-LD Mapping",
  js: () => import("./json-ld-mapping-workspace-view.element.js"),
  weight: 50,
  meta: {
    label: "JSON-LD",
    pathname: "json-ld",
    icon: "icon-brackets",
  },
  conditions: [
    {
      alias: "Umb.Condition.WorkspaceAlias",
      match: "Umb.Workspace.Document",
    },
  ],
};

const sectionManifest: UmbExtensionManifest = {
  type: "section",
  alias: SCHEMA_MAP_SECTION_ALIAS,
  name: "Schema.Map",
  weight: 200,
  meta: {
    label: "Schema.Map",
    pathname: "schema-map",
  },
};

const dashboardManifest: UmbExtensionManifest = {
  type: "dashboard",
  alias: "Schema.Map.Dashboard.JsonLdDefaults",
  name: "JSON-LD Mapping Defaults",
  js: () => import("./dashboard/json-ld-mapping-dashboard.element.js"),
  meta: {
    label: "JSON-LD Defaults",
    pathname: "json-ld-defaults",
  },
  conditions: [
    {
      alias: "Umb.Condition.SectionAlias",
      match: SCHEMA_MAP_SECTION_ALIAS,
    },
  ],
};

/**
 * Content-type menu shown in the Schema.Map section's sidebar (the same
 * `umb-section-sidebar` / `umb-section-main` chrome Content and Settings
 * use). Selection is shared with `dashboardManifest` above via the
 * `jsonLdDashboardSelection` store rather than URL routing.
 */
const sidebarAppManifest: UmbExtensionManifest = {
  type: "sectionSidebarApp",
  alias: "Schema.Map.SectionSidebarApp.ContentTypes",
  name: "JSON-LD Content Types Sidebar",
  js: () => import("./sidebar/json-ld-content-type-sidebar.element.js"),
  weight: 100,
  conditions: [
    {
      alias: "Umb.Condition.SectionAlias",
      match: SCHEMA_MAP_SECTION_ALIAS,
    },
  ],
};

export const manifests: UmbExtensionManifest[] = [
  sectionManifest,
  contextManifest,
  viewManifest,
  dashboardManifest,
  sidebarAppManifest,
];
