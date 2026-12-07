// <dc-migration-card> : remplacer Dreame Vacuum par Dreame Control sans rien casser.
// Aperçu des entités renommées, puis bascule après confirmation ; ensuite, correction
// (rejouable) des automatisations qui utilisent encore Dreame Vacuum.

import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { DEVICES_CHANGED, DOMAIN, errorText, isAdmin, type DeviceInfo } from "../api";
import type { HomeAssistant } from "../ha-types";
import { localize, type StringKey } from "../i18n";
import { listAllAutomations, listRobotAutomations, notifySchedulesChanged, type RobotAutomation } from "./automations";
import {
  affectedAutomations,
  clearPendingFix,
  doneRenames,
  isDismissedRepair,
  loadPendingFix,
  migrationContext,
  migrationState,
  renamesDone,
  repairKeys,
  retargetAutomation,
  saveDismissedRepair,
  savePendingFix,
  sourceRefsOf,
  type AutomationRef,
  type MigrationContext,
  type PendingFix,
  type RegistryEntity,
  type Rename,
} from "./migration-rules";
import { sectionStyles } from "./styles";

interface Plan {
  available: boolean;
  /** Bascule interrompue (Home Assistant arrêté au milieu) : à terminer. */
  resume?: boolean;
  source_title?: string;
  renames?: Array<{ key: string; from: string; to: string }>;
  unmatched?: string[];
}

const storage = (): Storage | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

/** Identifiants connus de HA : registre des entités (désactivées comprises) et états. */
const existingEntityIds = async (hass: HomeAssistant): Promise<Set<string>> => {
  const ids = new Set(Object.keys(hass.states));
  try {
    for (const e of await hass.callWS<RegistryEntity[]>({ type: "config/entity_registry/list" })) ids.add(e.entity_id);
  } catch {
    // Registre illisible : les états seuls.
  }
  return ids;
};

@customElement("dc-migration-card")
export class DcMigrationCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) device?: DeviceInfo;

  @state() private _plan?: Plan;
  @state() private _details = false;
  @state() private _busy = false;
  @state() private _message?: { text: string; error?: boolean };
  /** Automatisations du robot (pour reporter les nouveaux identifiants après la bascule). */
  @state() private _automations?: RobotAutomation[];
  /** Liste des automatisations illisible : la bascule ne pourra pas les corriger. */
  @state() private _automationsError?: string;
  /** Appareil et entités Dreame Vacuum (registre) ; « unknown » si le registre est illisible. */
  @state() private _source?: { deviceIds: string[]; registryIds: string[]; otherRobots?: boolean } | "unknown";
  /** Après la bascule : automatisations encore à corriger (correction rejouable). */
  @state() private _repair?: { pending?: PendingFix; automations: AutomationRef[]; context: MigrationContext };

  private _t(key: StringKey, vars?: Record<string, string | number>) {
    return localize(this.hass, key, vars);
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Bascule réservée aux administrateurs (le serveur refuse les autres).
    if (this.hass && this.device && isAdmin(this.hass)) {
      const hass = this.hass;
      const device = this.device;
      const automations = listRobotAutomations(hass, device);
      automations
        .then((list) => (this._automations = list))
        // Pas de liste vide à la place : la bascule ne doit pas croire qu'il n'y a rien à corriger.
        .catch((err) => (this._automationsError = errorText(err, this.hass)));
      hass
        .callWS<Plan>({ type: `${DOMAIN}/migration/plan`, entry_id: device.entry_id })
        .then((plan) => (this._plan = plan))
        .catch(() => (this._plan = { available: false }))
        .then(async () => {
          if (!this._plan?.available) return this._loadRepair(automations);
          // Appareil et entités de Dreame Vacuum (supprimés par la bascule) : références à signaler.
          try {
            this._source = sourceRefsOf(await hass.callWS<RegistryEntity[]>({ type: "config/entity_registry/list" }), device.device_ids ?? []);
          } catch {
            this._source = "unknown";
          }
        });
    }
  }

  /** Entités du robot sous Dreame Control. */
  private _robotEntities(): string[] {
    return Object.values(this.device?.entities ?? {}).flatMap((byKey) => Object.values(byKey));
  }

  private _context(renames: readonly Rename[], source: { deviceIds: string[]; registryIds: string[] } | "unknown" | undefined): MigrationContext {
    return migrationContext({ renames, robotEntities: this._robotEntities(), services: this.hass?.services?.[DOMAIN], source });
  }

  /**
   * Pas (ou plus) de Dreame Vacuum : reste-t-il des automatisations à corriger ? Bascule
   * interrompue côté navigateur (correction enregistrée), ou actions dreame_vacuum.* qui
   * visent ce robot.
   */
  private async _loadRepair(robotAutomations?: Promise<RobotAutomation[]>): Promise<void> {
    const hass = this.hass;
    const device = this.device;
    if (!hass || !device) return;
    const pending = loadPendingFix(storage(), device.entry_id);
    try {
      // Correction enregistrée : les automatisations qui visent un identifiant disparu ne sont
      // plus liées au robot, il faut toutes les relire.
      const automations: AutomationRef[] = pending ? await listAllAutomations(hass) : await (robotAutomations ?? listRobotAutomations(hass, device));
      // Reprise : toutes les automatisations de HA sont relues ; un registre illisible avant
      // la bascule n'est pas transposé (tout déclencheur d'appareil serait signalé).
      const context = this._context(pending ? renamesDone(pending.renames, await existingEntityIds(hass)) : [], pending ?? undefined);
      const { editable, manual } = affectedAutomations(automations, context);
      if (pending && !editable.length && !manual.length) {
        clearPendingFix(storage(), device.entry_id);
        this._repair = undefined;
      } else if (
        (editable.length || (pending && manual.length)) &&
        // Seulement pour une automatisation pas encore ignorée (ex. automatisation YAML qu'on
        // ne peut pas réécrire : ignorée une fois, elle ne refait pas apparaître la carte).
        !isDismissedRepair(storage(), device.entry_id, repairKeys([...editable.map((e) => e.automation), ...manual]))
      ) {
        this._repair = { pending, automations, context };
      } else this._repair = undefined;
    } catch {
      this._repair = undefined;
    }
  }

  /** Corrige les automatisations ; @returns textes du compte rendu et s'il reste un problème. */
  private async _fixAutomations(
    automations: readonly AutomationRef[],
    context: MigrationContext,
  ): Promise<{ text?: string; problem: boolean; failed: number }> {
    const hass = this.hass!;
    const { editable, manual } = affectedAutomations(automations, context);
    let updated = 0;
    let failed = 0;
    const manualNames = new Set(manual.map((a) => a.name));
    const api = {
      // Relecture juste avant d'écrire : rien de ce qui a été modifié entre-temps n'est perdu.
      get: (id: string) => hass.callApi<Record<string, any>>("GET", `config/automation/config/${encodeURIComponent(id)}`),
      save: (id: string, config: Record<string, any>) => hass.callApi("POST", `config/automation/config/${encodeURIComponent(id)}`, config),
    };
    for (const { automation } of editable) {
      const outcome = await retargetAutomation(automation.id!, context, api);
      if (outcome === "updated") updated += 1;
      else if (outcome === "manual") manualNames.add(automation.name);
      else if (outcome === "failed") failed += 1;
    }
    if (!editable.length && !manual.length) return { problem: false, failed };
    notifySchedulesChanged();
    return {
      text: this._t("migration_automations_done", { count: updated, failed, manual: manualNames.size }),
      problem: failed > 0 || manualNames.size > 0,
      failed,
    };
  }

  private async _run(): Promise<void> {
    if (!this.hass || !this.device || !this._plan) return;
    const state = this._state();
    if (state === "loading" || state === "busy" || state === "nothing") return;
    if (state === "without_automations" && !confirm(this._t("migration_confirm_without_automations"))) return;
    if (!confirm(this._t("migration_confirm"))) return;
    const entryId = this.device.entry_id;
    const planRenames = (this._plan.renames ?? []).map((r) => ({ from: r.from, to: r.to }));
    const source = this._source;
    // Enregistrée AVANT la bascule : si l'onglet se ferme pendant, la correction reste possible.
    savePendingFix(storage(), entryId, {
      renames: planRenames,
      deviceIds: source && source !== "unknown" ? source.deviceIds : [],
      registryIds: source && source !== "unknown" ? source.registryIds : [],
      // Registre illisible : on ne sait pas s'il reste un autre robot (prudence).
      otherRobots: source === "unknown" || source === undefined ? true : !!source.otherRobots,
    });
    this._busy = true;
    this._message = undefined;
    try {
      const res = await this.hass.callWS<{ renamed: number; failed: unknown[] }>({
        type: `${DOMAIN}/migration/run`,
        entry_id: entryId,
      });
      let text = this._t("migration_done", { count: res.renamed, failed: res.failed.length });
      // Automatisations qui visaient les anciens identifiants Dreame Control, les actions
      // dreame_vacuum.* ou l'appareil Dreame Vacuum : HA ne les réécrit pas. Fait ici, dans la
      // bascule demandée par l'utilisateur, renommages réussis seuls.
      const renames = doneRenames(planRenames, res.failed as Array<{ entity?: string }>);
      const fix = await this._fixAutomations(this._automations ?? [], this._context(renames, source));
      if (fix.text) text += " " + fix.text;
      if (this._automationsError) text += " " + this._t("migration_automations_unreadable", { error: this._automationsError });
      // Tout est corrigé (ou signalé) : rien à rejouer. Sinon la correction reste proposée.
      if (!fix.failed && !this._automationsError) clearPendingFix(storage(), entryId);
      this._message = { text, error: fix.problem || !!this._automationsError };
      this._plan = { available: false };
      // Entités renommées : la page recharge la liste des robots.
      this.dispatchEvent(new CustomEvent(DEVICES_CHANGED, { bubbles: true, composed: true }));
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
    }
  }

  /** Reprise : corrige ce qui reste, puis oublie la correction enregistrée si plus rien n'échoue. */
  private async _runRepair(): Promise<void> {
    const repair = this._repair;
    if (!repair || !this.hass || !this.device || this._busy) return;
    this._busy = true;
    this._message = undefined;
    try {
      const fix = await this._fixAutomations(repair.automations, repair.context);
      if (!fix.failed) clearPendingFix(storage(), this.device.entry_id);
      this._message = { text: fix.text ?? this._t("migration_repair_nothing"), error: fix.problem };
      this._repair = undefined;
    } catch (err) {
      this._message = { text: this._t("error_prefix", { error: errorText(err, this.hass) }), error: true };
    } finally {
      this._busy = false;
    }
  }

  private _dismissRepair(): void {
    if (this.device && this._repair) {
      const { editable, manual } = affectedAutomations(this._repair.automations, this._repair.context);
      // Ignorées une à une (la carte ne revient que pour une autre) ; la correction en
      // attente est abandonnée (sinon toutes les automatisations seraient relues à chaque
      // affichage, pour une liste qui ne se vide jamais).
      saveDismissedRepair(storage(), this.device.entry_id, repairKeys([...editable.map((e) => e.automation), ...manual]));
      clearPendingFix(storage(), this.device.entry_id);
    }
    this._repair = undefined;
  }

  private _state() {
    return migrationState({
      busy: this._busy,
      renames: this._plan?.renames?.length ?? 0,
      // Registre lu aussi (appareil Dreame Vacuum à signaler) avant de proposer la bascule.
      automationsLoaded: this._automations !== undefined && this._source !== undefined,
      automationsError: !!this._automationsError,
    });
  }

  protected updated(): void {
    // Rien à proposer (pas de Dreame Vacuum) : la carte disparaît.
    this.toggleAttribute("hidden", !(this._plan?.available || this._message || this._repair));
  }

  render() {
    const plan = this._plan;
    if (this._message) return html`<div role="status" aria-live="polite" class="message ${this._message.error ? "error" : ""}">${this._message.text}</div>`;
    if (!plan?.available) return this._repair ? this._renderRepair(this._repair) : nothing;
    const renames = plan.renames ?? [];
    // Entités de Dreame Vacuum sans équivalent : elles disparaîtront avec lui.
    const unmatched = plan.unmatched ?? [];
    return html`
      <h3 class="block-title">${this._t("migration_title")}</h3>
      <div class="item" style="flex-direction:column;align-items:stretch">
        <div class="hint">
          ${plan.resume
            ? this._t("migration_resume", { count: renames.length })
            : this._t("migration_text", { source: plan.source_title ?? "Dreame Vacuum", count: renames.length })}
        </div>
        ${unmatched.length
          ? html`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">${this._t("migration_unmatched", { count: unmatched.length })}</div>
              <div class="sub" style="max-height:120px;overflow:auto;font-family:monospace;font-size:12px">
                ${unmatched.map((key) => html`<div>${key}</div>`)}
              </div>`
          : nothing}
        ${this._automationsError
          ? html`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">
              ${this._t("migration_automations_unreadable", { error: this._automationsError })}
            </div>`
          : this._automations === undefined && renames.length
            ? html`<div class="hint" style="margin-top:8px">${this._t("loading")}</div>`
            : this._renderAutomations(renames)}
        <button class="btn" style="align-self:flex-start;margin-top:8px" @click=${() => (this._details = !this._details)}>
          ${this._t(this._details ? "migration_hide" : "migration_show")}
        </button>
        ${this._details
          ? html`<div class="sub" style="max-height:200px;overflow:auto;margin-top:8px;font-family:monospace;font-size:12px">
              ${renames.map((r) => html`<div>${r.from} → <b>${r.to}</b></div>`)}
            </div>`
          : nothing}
        <button class="btn primary" style="margin-top:8px" ?disabled=${["nothing", "busy", "loading"].includes(this._state())} @click=${this._run}>
          ${this._t("migration_run")}
        </button>
      </div>
    `;
  }

  /** Reprise de la correction des automatisations (bascule déjà faite). */
  private _renderRepair(repair: NonNullable<DcMigrationCard["_repair"]>) {
    const { editable, manual } = affectedAutomations(repair.automations, repair.context);
    return html`
      <h3 class="block-title">${this._t("migration_repair_title")}</h3>
      <div class="item" style="flex-direction:column;align-items:stretch">
        <div class="hint">${this._t("migration_repair_text")}</div>
        ${this._renderAffected(editable, manual)}
        <div class="actions" style="margin-top:8px">
          ${editable.length
            ? html`<button class="btn primary" ?disabled=${this._busy} @click=${this._runRepair}>${this._t("migration_repair_run")}</button>`
            : nothing}
          <button class="btn" ?disabled=${this._busy} @click=${this._dismissRepair}>${this._t("migration_repair_dismiss")}</button>
        </div>
      </div>
    `;
  }

  /** Automatisations touchées : mises à jour par la bascule, ou à corriger à la main. */
  private _renderAutomations(renames: readonly Rename[]) {
    if (!this._automations || this._source === undefined) return nothing;
    const { editable, manual } = affectedAutomations(this._automations, this._context(renames, this._source));
    return this._renderAffected(editable, manual);
  }

  private _renderAffected(editable: ReadonlyArray<{ automation: AutomationRef }>, manual: readonly AutomationRef[]) {
    if (!editable.length && !manual.length) return nothing;
    return html`
      ${editable.length
        ? html`<div class="hint" style="margin-top:8px">${this._t("migration_automations", { count: editable.length })}</div>
            <div class="sub" style="max-height:120px;overflow:auto;font-size:12px">
              ${editable.map(({ automation }) => html`<div>${automation.name}</div>`)}
            </div>`
        : nothing}
      ${manual.length
        ? html`<div role="status" aria-live="polite" class="message error" style="margin-top:8px">${this._t("migration_automations_manual", { count: manual.length })}</div>
            <div class="sub" style="font-size:12px">${manual.map((a) => html`<div>${a.name}</div>`)}</div>`
        : nothing}
    `;
  }

  static styles = sectionStyles;
}
