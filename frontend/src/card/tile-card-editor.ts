// <dreame-control-tile-card-editor> : configuration visuelle de la tuile.

import { customElement } from "lit/decorators.js";
import { CardEditorBase } from "./editor-base";
import { TILE_BUTTONS, type TileConfig } from "./tile-config";

@customElement("dreame-control-tile-card-editor")
export class DreameControlTileCardEditor extends CardEditorBase<TileConfig> {
  protected readonly defaults: Partial<TileConfig> = { buttons: ["start_pause", "stop", "dock", "locate"] };

  protected fields(): unknown[] {
    return [
      { name: "name", selector: { text: {} } },
      {
        name: "buttons",
        selector: { select: { multiple: true, mode: "list", options: TILE_BUTTONS.map((b) => ({ value: b.id, label: this._t(b.label) })) } },
      },
    ];
  }

  protected labels(): Record<string, string> {
    return { name: this._t("editor_name"), buttons: this._t("editor_buttons") };
  }

  protected clean(config: TileConfig): void {
    if (!config.name) delete config.name;
  }
}
