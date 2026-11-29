import type { Difficulty, GhostType, Room, Rank } from "./types";

export const BASELINE_TEMP = 14.5;
export const MAX_DIST = Math.hypot(2, 3);

export const GHOSTS: GhostType[] = [
  {
    id: "dame-blanche",
    name: "Dame Blanche",
    epithet: "La veilleuse du grand escalier",
    description:
      "Une silhouette en robe de dentelle, aperçue près des fenêtres. Elle pleure la maison qu'elle n'a jamais quittée.",
    emfRange: [1.4, 2.3],
    tempRange: [-4, 0.5],
    signature: "EMF faible · froid glacial",
    portrait: "./assets/img/ghosts/dame-blanche.webp",
    color: "#67e8f9",
    phrase: "…il fait si froid près de moi…",
    weakness: "La lumière chaude la fait reculer.",
  },
  {
    id: "poltergeist",
    name: "Poltergeist",
    epithet: "Le vacarme sans visage",
    description:
      "Une colère pure. Les objets claquent, les portes tremblent, et l'air se charge d'électricité.",
    emfRange: [4.4, 5],
    tempRange: [10, 14],
    signature: "EMF saturé · température neutre",
    portrait: "./assets/img/ghosts/poltergeist.webp",
    color: "#f97316",
    phrase: "…SORS DE MA MAISON…",
    weakness: "Le silence coupe son élan.",
  },
  {
    id: "ombre",
    name: "Ombre Rampante",
    epithet: "Celle qui glisse entre les murs",
    description:
      "Une tache noire qui s'étire dans les couloirs. Elle ne fait presque aucun bruit, mais le froid la suit.",
    emfRange: [3, 3.8],
    tempRange: [1, 5.5],
    signature: "EMF moyenne · froid humide",
    portrait: "./assets/img/ghosts/ombre.webp",
    color: "#a78bfa",
    phrase: "…derrière toi…",
    weakness: "Les miroirs la révèlent.",
  },
  {
    id: "revenant",
    name: "Revenant",
    epithet: "Celui qui réclame son nom",
    description:
      "Un homme en redingote, le visage creusé par une peine ancienne. Il revient pour une promesse non tenue.",
    emfRange: [2.6, 3.5],
    tempRange: [6, 10],
    signature: "EMF stable · air tiède",
    portrait: "./assets/img/ghosts/revenant.webp",
    color: "#fbbf24",
    phrase: "…mon nom… rends-moi mon nom…",
    weakness: "Le sel et le fer brisent son ancrage.",
  },
  {
    id: "demon",
    name: "Démon Mineur",
    epithet: "L'incendie sous la pierre",
    description:
      "Une présence haineuse qui fait suffoquer les pièces. La chaleur monte avant même qu'il n'apparaisse.",
    emfRange: [3.9, 4.8],
    tempRange: [17, 22],
    signature: "EMF forte · chaleur anormale",
    portrait: "./assets/img/ghosts/demon.webp",
    color: "#ef4444",
    phrase: "…TU ES DÉJÀ MORT…",
    weakness: "Une offrande de cendre le force à se nommer.",
  },
];

export const ROOMS: Room[] = [
  {
    id: "entree",
    name: "Entrée",
    x: 1,
    y: 0,
    icon: "🚪",
    image: "./assets/img/rooms/entree.webp",
    blurb: "Le grand escalier craque sous les courants d'air.",
  },
  {
    id: "salon",
    name: "Salon",
    x: 0,
    y: 1,
    icon: "🛋",
    image: "./assets/img/rooms/salon.webp",
    blurb: "Les fauteuils ont gardé la forme de leurs derniers visiteurs.",
  },
  {
    id: "cuisine",
    name: "Cuisine",
    x: 2,
    y: 1,
    icon: "🔪",
    image: "./assets/img/rooms/cuisine.webp",
    blurb: "Une odeur de fer et de pain brûlé flotte encore.",
  },
  {
    id: "couloir",
    name: "Couloir",
    x: 1,
    y: 1,
    icon: "🕯",
    image: "./assets/img/rooms/couloir.webp",
    blurb: "Une ampoule nue grésille au rythme de votre respiration.",
  },
  {
    id: "chambre",
    name: "Chambre",
    x: 0,
    y: 2,
    icon: "🛏",
    image: "./assets/img/rooms/chambre.webp",
    blurb: "Le lit est fait. Personne n'a dormi ici depuis longtemps.",
  },
  {
    id: "salle-bain",
    name: "Salle de bain",
    x: 1,
    y: 2,
    icon: "🛁",
    image: "./assets/img/rooms/salle-bain.webp",
    blurb: "L'eau goutte encore dans la baignoire vide.",
  },
  {
    id: "grenier",
    name: "Grenier",
    x: 2,
    y: 2,
    icon: "🪞",
    image: "./assets/img/rooms/grenier.webp",
    blurb: "Des malles empilées, et un miroir tourné vers le mur.",
  },
  {
    id: "cave",
    name: "Cave",
    x: 1,
    y: 3,
    icon: "⚰",
    image: "./assets/img/rooms/cave.webp",
    blurb: "L'air est lourd. Chaque pas résonne trop longtemps.",
  },
];

export const DIFFICULTIES: Difficulty[] = [
  {
    id: "enquete",
    name: "Enquête",
    tagline: "Pour découvrir le manoir",
    description:
      "Santé mentale solide, entité lente, deux erreurs tolérées. Les conseils restent affichés.",
    sanityDrain: 0.62,
    ghostMoveInterval: 95,
    maxMistakes: 2,
    scanNoise: 0.12,
    showHints: true,
    color: "#4ade80",
  },
  {
    id: "chasse",
    name: "Chasse",
    tagline: "L'expérience prévue",
    description:
      "Une erreur met fin à la chasse. L'entité se déplace toutes les 70 secondes. Les conseils s'effacent.",
    sanityDrain: 1,
    ghostMoveInterval: 70,
    maxMistakes: 1,
    scanNoise: 0.2,
    showHints: false,
    color: "#fbbf24",
  },
  {
    id: "cauchemar",
    name: "Cauchemar",
    tagline: "Pour les traqueurs aguerris",
    description:
      "Santé mentale fragile, relevés bruités, entité rapide. Aucune indulgence.",
    sanityDrain: 1.45,
    ghostMoveInterval: 50,
    maxMistakes: 1,
    scanNoise: 0.35,
    showHints: false,
    color: "#ef4444",
  },
];

export const TUTORIAL_STEPS = [
  {
    title: "Votre mission",
    icon: "🎯",
    text: "Le manoir Saint-Croix abrite une entité. Localisez-la, récoltez trois preuves, puis identifiez-la avant que votre santé mentale ne cède.",
    tip: "Vous pouvez mettre la chasse en pause à tout moment.",
  },
  {
    title: "Se déplacer",
    icon: "🧭",
    text: "Cliquez une pièce du plan. Le radar indique la proximité, pas la direction : plus le contact est fort, plus vous êtes près de l'entité.",
    tip: "Le plan garde le relevé EMF le plus haut de chaque pièce.",
  },
  {
    title: "Mesurer",
    icon: "📡",
    text: "Dans la pièce suspecte, appuyez sur ANALYSER LA PIÈCE. Répétez trois fois pour stabiliser l'EMF et la température. Allumez la SPIRIT-BOX pour recueillir des voix.",
    tip: "La Spirit-Box ne répond que si l'entité est dans la pièce.",
  },
  {
    title: "Identifier",
    icon: "⚠",
    text: "Comparez vos moyennes aux signatures du dossier. Une erreur coûte de la santé mentale et déplace l'entité. Le nombre d'erreurs tolérées dépend du mode.",
    tip: "Prenez le temps de comparer : une identification réussie vaut mieux qu'un pari.",
  },
];

export const AMBIENT_EVENTS = [
  "Craquement du parquet",
  "Soupir lointain",
  "Porte qui grince",
  "Chuchotements indistincts",
  "Bruit de pas au-dessus",
  "Verre brisé",
  "Rire d'enfant",
  "Une chaise se déplace",
  "Coup sourd dans le mur",
  "Sanglot étouffé",
  "Le gravier crisse dehors",
  "Un murmure dans la cloison",
];

export const SPIRIT_PHRASES = [
  "...derrière toi...",
  "...PARS...",
  "...rejoins-nous...",
  "...froid... si froid...",
  "...j'ai faim...",
  "...mon nom...",
  "...sortez...",
  "...ils arrivent...",
  "...la cave...",
  "...regarde...",
  "...AIDE...",
  "...vingt-trois...",
  "...maman...",
  "...mort...",
];

export const RANK_LABELS: Record<Rank, { label: string; color: string; note: string }> = {
  S: { label: "S", color: "#fbbf24", note: "Chasse parfaite" },
  A: { label: "A", color: "#4ade80", note: "Sang-froid solide" },
  B: { label: "B", color: "#67e8f9", note: "Mission accomplie" },
  C: { label: "C", color: "#a78bfa", note: "Vous avez survécu" },
};

export function computeRank(time: number, sanity: number, mistakes: number): Rank {
  if (time <= 150 && mistakes === 0 && sanity >= 70) return "S";
  if (time <= 240 && mistakes <= 1 && sanity >= 40) return "A";
  if (time <= 360) return "B";
  return "C";
}

export function formatTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60).toString().padStart(2, "0")}:${(safe % 60)
    .toString()
    .padStart(2, "0")}`;
}
