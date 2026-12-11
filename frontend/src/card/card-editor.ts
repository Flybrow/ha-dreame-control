// <dreame-control-card-editor> : configuration visuelle de la carte (formulaire natif HA).

import { customElement } from "lit/decorators.js";
import { SECTIONS } from "../views/sections";
import type { CardConfig } from "./card";
import { CardEditorBase } from "./editor-base";

@customElement("dreame-control-card-editor")
export class DreameControlCardEditor extends CardEditorBase<CardConfig> {
  protected readonly defaults: Partial<CardConfig> = { variant: "full" };

  protected schemaKey(): string {
    return this._config?.variant ?? "full";
  }

  protected fields(): unknown[] {
    return [
      {
        name: "variant",
        selector: {
          select: {
            mode: "list",
            options: [
              { value: "full", label: this._t("variant_full") },
              { value: "compact", label: this._t("variant_compact") },
              { value: "map", label: this._t("variant_map") },
            ],
          },
        },
      },
      ...((this._config?.variant ?? "full") === "full"
        ? [
            {
              name: "tabs",
              selector: { select: { multiple: true, mode: "list", options: SECTIONS.map((s) => ({ value: s.id, label: this._t(s.label) })) } },
            },
          ]
        : []),
      { name: "height", selector: { text: {} } },
    ];
  }

  protected labels(): Record<string, string> {
    return { variant: this._t("editor_variant"), tabs: this._t("editor_tabs"), height: this._t("editor_height") };
  }

  protected helpers(): Record<string, string> {
    return { tabs: this._t("editor_tabs_help"), height: this._t("editor_height_help"), selector: this._t("editor_selector_help") };
  }

  protected clean(config: CardConfig): void {
    if (!config.height) delete config.height;
    if (!config.tabs?.length || config.variant !== "full") delete config.tabs;
  }
}
