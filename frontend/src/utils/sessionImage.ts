const KEYWORD_MAP: { keywords: string[]; image: string }[] = [
  { 
    keywords: [
      "yoga",
      "vinyasa",
      "relaxation",
      "méditation",
      "zen",
      "hatha",
      "ashtanga"
    ],
    image: "/images/yoga.jpg"
  },
  {
    keywords: [
      "hiit",
      "interval",
      "tabata",
      "fractionné"
    ],
    image: "/images/hiit.jpg"
  },
  {
    keywords: [
      "pilates",
      "posture",
      "gainage"
    ],
    image: "/images/pilates.jpg"
  },
  {
    keywords: [
      "boxe",
      "boxing",
      "combat",
      "frappe",
      "kick"
    ],
    image: "/images/boxe.jpg"
  },
  {
    keywords: [
      "stretching",
      "étirement",
      "souplesse",
      "mobilité"
    ],
    image: "/images/stretching.jpg"
  },
  {
    keywords: [
      "cross",
      "fonctionnel",
      "wod"
    ],
    image: "/images/cross-training.jpg"
  },
  {
    keywords: [
      "cardio",
      "endurance",
      "aérobie"
    ],
    image: "/images/cardio.jpg"
  },
  {
    keywords: [
      "musculation",
      "renforcement",
      "poids",
      "haltère",
      "force"
    ],
    image: "/images/musculation.jpg"
  },
  { 
    keywords: [
      "running",
      "course",
      "courir",
      "marathon",
      "sprint",
      "footing"
    ],
    image: "/images/running.jpg"
  },
];

/**
 * Retourne le chemin de l'image correspondant au titre d'une séance.
 * Cherche un mot-clé connu parmi des synonymes (insensible à la casse).
 * @param title - Titre de la séance
 * @returns Chemin vers l'image statique ou image par défaut
 */
export function getSessionImage(title: string): string {
  const lower = title.toLowerCase();
  const match = KEYWORD_MAP.find((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );
  return match?.image ?? "/images/sport-default.jpg";
}
