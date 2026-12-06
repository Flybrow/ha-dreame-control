// Onglets de la vue (sections) et variantes d'affichage.

import type { StringKey } from "../i18n";
import { mdiBroom, mdiCalendarClock, mdiCog, mdiHistoryTab, mdiMapMarkerPath, mdiWrench } from "../icons";

export type Section = "clean" | "edit" | "schedules" | "settings" | "maintenance" | "history";
export type Variant = "full" | "map" | "compact";

export const SECTIONS: Array<{ id: Section; label: StringKey; icon: string; tag: string }> = [
  { id: "clean", label: "section_clean", icon: mdiBroom, tag: "dc-clean-section" },
  { id: "edit", label: "section_edit", icon: mdiMapMarkerPath, tag: "dc-editor-section" },
  { id: "schedules", label: "section_schedules", icon: mdiCalendarClock, tag: "dc-schedules-section" },
  { id: "settings", label: "section_settings", icon: mdiCog, tag: "dc-settings-section" },
  { id: "maintenance", label: "section_maintenance", icon: mdiWrench, tag: "dc-maintenance-section" },
  { id: "history", label: "section_history", icon: mdiHistoryTab, tag: "dc-history-section" },
];
