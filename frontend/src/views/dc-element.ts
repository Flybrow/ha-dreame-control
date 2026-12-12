// Base des éléments de l'interface : `hass`, textes traduits et message d'erreur d'une action.

import { LitElement } from "lit";
import { property } from "lit/decorators.js";
import { errorText } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import type { Message } from "./widgets";

export abstract class DcElement extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;

  protected t(key: StringKey, vars?: Record<string, string | number>): string {
    return localize(this.hass, key, vars);
  }

  /** Message affiché quand une action échoue : « Erreur : <raison traduite> ». */
  protected _failure(err: unknown): Message {
    return { text: this.t("error_prefix", { error: errorText(err, this.hass) }), error: true };
  }
}
