import { manifests as entrypoints } from "./entrypoints/manifest.js";
import { manifests as jsonLdMappingManifests } from "./json-ld-mapping/manifest.js";

// Job of the bundle is to collate all the manifests from different parts of the extension
// We load this bundle from umbraco-package.json
export const manifests: Array<UmbExtensionManifest> = [
  ...entrypoints,
  ...jsonLdMappingManifests,
];
