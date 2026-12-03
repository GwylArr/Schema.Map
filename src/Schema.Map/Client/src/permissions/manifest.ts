import {
  SCHEMA_MAP_ENTITY_TYPE,
  SCHEMA_MAP_PERMISSION_EDIT_DEFAULTS,
} from "./constants.js";

/** Adds a "Schema.Map permissions" box to the user group editor; the backend enforces the verbs. */
export const manifests: Array<UmbExtensionManifest> = [
  {
    type: "entityUserPermission",
    alias: "Schema.Map.EntityUserPermission.EditDefaults",
    name: "Schema.Map Edit Defaults Permission",
    forEntityTypes: [SCHEMA_MAP_ENTITY_TYPE],
    meta: {
      verbs: [SCHEMA_MAP_PERMISSION_EDIT_DEFAULTS],
      label: "Edit content type defaults",
      description: "Create, change and delete the JSON-LD defaults in the Schema.Map section",
    },
  },
  {
    type: "localization",
    alias: "Schema.Map.Localization.En",
    name: "Schema.Map English",
    meta: { culture: "en" },
    js: () => import("./en.js"),
  },
];
