// Retour haptique : événement « haptic » de la fenêtre, comme les commandes de HA. HA s'en
// charge selon le réglage « Vibration » du profil : vibration du navigateur, ou appli
// compagnon (Android, iOS). Hors de HA (démo), sans effet.

export type Haptic = "selection" | "light" | "medium";

export function haptic(kind: Haptic, target: EventTarget = window): void {
  target.dispatchEvent(new CustomEvent("haptic", { detail: kind }));
}
