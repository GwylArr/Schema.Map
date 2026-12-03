import { manifests as entrypoints } from "./entrypoints/manifest.js";
import { manifests as permissionManifests } from "./permissions/manifest.js";
import { manifests as jsonLdMappingManifests } from "./json-ld-mapping/manifest.js";

// Collates the extension's manifests; loaded via umbraco-package.json.
export const manifests: Array<UmbExtensionManifest> = [
  ...entrypoints,
  ...jsonLdMappingManifests,
  ...permissionManifests,
];
