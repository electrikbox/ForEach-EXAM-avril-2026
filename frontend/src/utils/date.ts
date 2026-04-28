/**
 * Formate une date ISO en date lisible en français.
 * @param iso - Date au format ISO
 * @returns Date formatée (ex: "lun. 5 mai 2026 à 08:00")
 */
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
