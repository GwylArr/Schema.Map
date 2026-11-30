import { css, customElement, html, property, when } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { JsonLdValidationResult } from "../json-ld-validate.js";

/**
 * Small status line shown with a JSON-LD preview: "Valid", "Valid, N warnings"
 * or "Not valid, N issues", with the individual messages listed underneath.
 */
@customElement("json-ld-validation-status")
export class JsonLdValidationStatusElement extends UmbLitElement {
  @property({ attribute: false })
  result: JsonLdValidationResult = { errors: [], warnings: [] };

  override render() {
    const { errors, warnings } = this.result;
    const invalid = errors.length > 0;
    const state = invalid ? "invalid" : warnings.length > 0 ? "warning" : "valid";
    const icon = invalid ? "icon-wrong" : warnings.length > 0 ? "icon-alert" : "icon-check";
    const label = invalid
      ? `Not valid: ${errors.length} ${errors.length === 1 ? "issue" : "issues"}`
      : warnings.length > 0
        ? `Valid, ${warnings.length} ${warnings.length === 1 ? "warning" : "warnings"}`
        : "Valid";

    return html`
      <div class="status ${state}" role="status">
        <uui-icon name=${icon}></uui-icon>
        <strong>${label}</strong>
      </div>
      ${when(errors.length + warnings.length > 0, () => html`
        <ul class="messages">
          ${errors.map((m) => html`<li class="invalid">${m}</li>`)}
          ${warnings.map((m) => html`<li class="warning">${m}</li>`)}
        </ul>
      `)}
      <p class="note">
        Checked against Schema.Map's schema.org definitions. For a full check, paste the page's
        output into <a href="https://validator.schema.org/" target="_blank" rel="noopener">validator.schema.org</a>.
      </p>
    `;
  }

  static override styles = css`
    :host { display: block; margin-bottom: var(--uui-size-space-4); }
    .status { display: flex; align-items: center; gap: var(--uui-size-space-2); }
    .valid { color: var(--uui-color-positive-standalone); }
    .warning { color: var(--uui-color-warning-standalone); }
    .invalid { color: var(--uui-color-danger-standalone); }
    .messages { margin: var(--uui-size-space-2) 0 0; padding-left: var(--uui-size-space-6); }
    .note { margin: var(--uui-size-space-2) 0 0; font-size: 0.85em; color: var(--uui-color-text-alt); }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "json-ld-validation-status": JsonLdValidationStatusElement;
  }
}
