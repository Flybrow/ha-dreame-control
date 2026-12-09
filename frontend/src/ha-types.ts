// Sous-ensemble des types Home Assistant utilisés par l'interface.

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
  last_updated: string;
}

export interface HassConnection {
  subscribeMessage<T>(
    callback: (msg: T) => void,
    msg: Record<string, unknown>,
  ): Promise<() => Promise<void>>;
  addEventListener(event: "ready" | "disconnected", cb: () => void): void;
  removeEventListener(event: "ready" | "disconnected", cb: () => void): void;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  language: string;
  locale?: { language: string; time_zone?: "local" | "server" };
  user?: { is_admin: boolean; id?: string; name?: string };
  config?: { time_zone?: string };
  /** Actions enregistrées, par domaine (`services.dreame_control.vacuum_clean_segment`). */
  services?: Record<string, Record<string, unknown>>;
  themes?: { darkMode?: boolean };
  connection: HassConnection;
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  /** Requête HTTP authentifiée (envoi de fichiers). */
  fetchWithAuth?(path: string, init?: RequestInit): Promise<Response>;
  callApi<T>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, data?: Record<string, unknown>): Promise<T>;
  callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<unknown>;
  formatEntityState?(stateObj: HassEntity, state?: string): string;
  formatEntityAttributeValue?(stateObj: HassEntity, attribute: string, value?: unknown): string;
}
