export const manifests: Array<UmbExtensionManifest> = [
  {
    name: "Schema Map Entrypoint",
    alias: "Schema.Map.Entrypoint",
    type: "backofficeEntryPoint",
    js: () => import("./entrypoint.js"),
  },
];
