// Icônes Material Design (chemins @mdi/js) rendues sans dépendre de ha-svg-icon.

import { svg } from "lit";

export {
  mdiPlay,
  mdiPause,
  mdiStop,
  mdiHomeImportOutline,
  mdiCrosshairsGps,
  mdiBattery,
  mdiTimerOutline,
  mdiFloorPlan,
  mdiFan,
  mdiPlus,
  mdiRepeat,
  mdiContentSave,
  mdiHistory,
  mdiUndo,
  mdiBroom,
  mdiMapMarkerPath,
  mdiCalendarClock,
  mdiPencil,
  mdiDelete,
  mdiPlayCircleOutline,
  mdiCog,
  mdiWrench,
  mdiHistory as mdiHistoryTab,
  mdiClose,
  mdiGamepadVariantOutline as mdiGamepad,
  mdiAlertCircle,
  mdiChevronDown,
  mdiChevronUp,
  mdiOpenInNew,
  mdiMapMarker,
  mdiBullseye,
  mdiLock,
  mdiLockOpenVariant,
  mdiRobotVacuum,
  mdiCheckCircle,
  mdiChevronRight,
  mdiRouterWireless,
  mdiEyeOff,
  mdiEye,
  mdiImageOutline,
} from "@mdi/js";

export const icon = (path: string, size = 20) =>
  svg`<svg class="icon" width=${size} height=${size} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d=${path}></path></svg>`;
