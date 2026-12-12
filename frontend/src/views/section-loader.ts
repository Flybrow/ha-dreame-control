// Onglets chargés à leur première ouverture (rarement utilisés : pas dans le bundle de
// chaque page de HA). Nettoyage et Entretien restent dans le bundle.

export const LAZY_SECTIONS: Record<string, () => Promise<unknown>> = {
  "dc-editor-section": () => import("./editor-section"),
  "dc-schedules-section": () => import("./schedules-section"),
  "dc-settings-section": () => import("./settings-section"),
  "dc-history-section": () => import("./history-section"),
};

/** Chargement des onglets à la demande, une fois chacun (vrai : prêt ; faux : en échec). */
export class SectionLoader {
  private _loads = new Map<string, Promise<boolean>>();
  private _failed = new Set<string>();

  /** @param _changed un chargement s'est terminé (réussi ou non) : la vue se redessine. */
  constructor(private readonly _changed: () => void) {}

  /** Charge un onglet (une fois) ; vrai une fois l'élément défini. */
  load(tag: string): Promise<boolean> {
    const load = LAZY_SECTIONS[tag];
    if (!load || customElements.get(tag)) return Promise.resolve(true);
    let promise = this._loads.get(tag);
    if (!promise) {
      promise = load()
        .then(() => customElements.whenDefined(tag))
        .then(() => true)
        .catch(() => {
          this._failed.add(tag);
          return false;
        })
        .finally(() => this._changed());
      this._loads.set(tag, promise);
    }
    return promise;
  }

  /** Onglet prêt à afficher ; sinon son chargement est lancé. */
  ready(tag: string): boolean {
    if (!LAZY_SECTIONS[tag] || customElements.get(tag)) return true;
    void this.load(tag);
    return false;
  }

  /** Chargement en échec (connexion perdue, mise à jour de l'intégration). */
  failed(tag: string): boolean {
    return this._failed.has(tag);
  }
}
