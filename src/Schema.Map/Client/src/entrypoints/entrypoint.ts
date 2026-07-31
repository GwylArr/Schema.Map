import type {
  UmbEntryPointOnInit,
  UmbEntryPointOnUnload,
} from "@umbraco-cms/backoffice/extension-api";

// load up the manifests here
export const onInit: UmbEntryPointOnInit = async (_host, _extensionRegistry) => {
  // The dashboard uses Umbraco's umbHttpClient, which handles backoffice
  // authentication. There is no configureClient() API on Umbraco 17's auth
  // context, so the generated client must not be wired here.
};

export const onUnload: UmbEntryPointOnUnload = (_host, _extensionRegistry) => {
  console.log("Goodbye from my extension 👋");
};
