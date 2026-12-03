import { JSON_LD_MAPPING_WORKSPACE_VIEW_ALIAS, SCHEMA_MAP_SECTION_ALIAS } from "./types.js";

/** Workspace view (an extra tab on Umb.Workspace.Document) plus the workspaceContext providing JsonLdMappingWorkspaceViewContext, and a dedicated Schema.Map section for doctype defaults. */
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
  conditions: [
    {
      alias: "Umb.Condition.SectionUserPermission",
      match: SCHEMA_MAP_SECTION_ALIAS,
    },
  ],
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

/** Content-type menu in the Schema.Map section sidebar; selection is shared with `dashboardManifest` via `jsonLdDashboardSelection`, not URL routing. */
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
