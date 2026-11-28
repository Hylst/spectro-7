import type { GhostType, Room } from "./types";

export const GHOSTS: GhostType[] = [
  {
    id: "dame_blanche",
    name: "Dame Blanche",
    description: "Apparition mélancolique. Provoque un froid mordant et de faibles perturbations EMF.",
    emfRange: [2, 3],
    tempRange: [-4, 2],
    signature: "Froid extrême · EMF faible",
  },
  {
    id: "poltergeist",
    name: "Poltergeist",
    description: "Esprit colérique qui déplace les objets. EMF très élevée mais température presque normale.",
    emfRange: [4, 5],
    tempRange: [8, 14],
    signature: "EMF maximale · Temp. modérée",
  },
  {
    id: "ombre",
    name: "Ombre Rampante",
    description: "Entité furtive. Présence discrète, températures basses et brèves pointes EMF.",
    emfRange: [3, 4],
    tempRange: [-1, 5],
    signature: "EMF moyenne · Froid intermittent",
  },
  {
    id: "revenant",
    name: "Revenant",
    description: "Âme tourmentée. Champ électromagnétique modéré, manifestations sonores fréquentes.",
    emfRange: [3, 4],
    tempRange: [5, 10],
    signature: "EMF stable · Temp. tiède",
  },
  {
    id: "demon",
    name: "Démon Mineur",
    description: "Entité hostile. Saturation EMF totale et chaleur étouffante.",
    emfRange: [4, 5],
    tempRange: [15, 22],
    signature: "EMF maximale · Chaleur anormale",
  },
];

export const ROOMS: Room[] = [
  { id: "entree",   name: "Entrée",        x: 1, y: 0, icon: "🚪" },
  { id: "salon",    name: "Salon",         x: 0, y: 1, icon: "🛋" },
  { id: "cuisine",  name: "Cuisine",       x: 2, y: 1, icon: "🔪" },
  { id: "couloir",  name: "Couloir",       x: 1, y: 1, icon: "🕯" },
  { id: "chambre",  name: "Chambre",       x: 0, y: 2, icon: "🛏" },
  { id: "salle_bain", name: "Salle de bain", x: 1, y: 2, icon: "🛁" },
  { id: "grenier",  name: "Grenier",       x: 2, y: 2, icon: "🪞" },
  { id: "cave",     name: "Cave",          x: 1, y: 3, icon: "⚰" },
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
];
