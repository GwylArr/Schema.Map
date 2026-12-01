import type {
  UmbEntryPointOnInit,
  UmbEntryPointOnUnload,
} from "@umbraco-cms/backoffice/extension-api";

export const onInit: UmbEntryPointOnInit = async (_host, _extensionRegistry) => {
  // The dashboard uses umbHttpClient (handles auth); Umbraco 17 has no configureClient(), so don't wire the generated client here.
};

export const onUnload: UmbEntryPointOnUnload = (_host, _extensionRegistry) => {
  console.log("Goodbye from my extension 👋");
};
