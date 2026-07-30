import { JSON_LD_MAPPING_WORKSPACE_VIEW_ALIAS } from "./types.js";

/**
 * Manifest for the JSON-LD Mapping workspace view.
 *
 * We attach a `workspaceView` to the built-in Umbraco document workspace
 * (`Umb.Workspace.Document`) so it appears on every content item as an
 * extra tab alongside "Content", "Info", etc.
 *
 * We also register a `workspaceContext` that provides the
 * `JsonLdMappingWorkspaceViewContext` to the view and any child elements.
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

const dashboardManifest: UmbExtensionManifest = {
  type: "dashboard",
  alias: "Schema.Map.Dashboard.JsonLdDefaults",
  name: "JSON-LD Mapping Defaults",
  js: () => import("./dashboard/json-ld-mapping-dashboard.element.js"),
  meta: {
    label: "JSON-LD Defaults",
  },
  conditions: [
    {
      alias: "Umb.Condition.SectionAlias",
      match: "Umb.Section.Settings",
    },
  ],
};

const modalManifest: UmbExtensionManifest = {
  type: "modal",
  alias: "Schema.Map.Modal.DoctypeDefaults",
  name: "Doctype Defaults Modal",
  js: () => import("./components/doctype-defaults-modal.element.js"),
};

export const manifests: UmbExtensionManifest[] = [
  contextManifest,
  viewManifest,
  dashboardManifest,
  modalManifest,
];
