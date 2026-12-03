import { combineLatest } from "@umbraco-cms/backoffice/external/rxjs";
import { UMB_CURRENT_USER_CONTEXT } from "@umbraco-cms/backoffice/current-user";
import type { UmbControllerHost } from "@umbraco-cms/backoffice/controller-api";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { SCHEMA_MAP_PERMISSION_EDIT_DEFAULTS } from "./constants.js";

/** Calls `onChange` with whether the current user may edit content type defaults (admin, or group has the verb). Mirrors the backend `SchemaMapPermissionHandler`. */
export function observeCanEditDefaults(host: UmbLitElement & UmbControllerHost, onChange: (can: boolean) => void) {
  host.consumeContext(UMB_CURRENT_USER_CONTEXT, (ctx) => {
    if (!ctx) return;
    host.observe(
      combineLatest([ctx.isAdmin, ctx.fallbackPermissions]),
      ([isAdmin, permissions]) =>
        onChange(!!isAdmin || (permissions ?? []).includes(SCHEMA_MAP_PERMISSION_EDIT_DEFAULTS)),
      "schemaMapCanEditDefaults",
    );
  });
}
