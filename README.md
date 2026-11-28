# SPECTRO-7

Traqueur paranormal portable dans le manoir Saint-Croix.

Jeu HTML5 autonome, jouable dans le navigateur, sans compte et sans serveur de jeu.

## Commandes

Clic ou toucher les pièces et les instruments.

## Technique

React 19, TypeScript, Vite et Tailwind CSS 4. Le build est mono-fichier grâce à `vite-plugin-singlefile`. Les sons sont synthétisés en Web Audio. Aucune ressource externe n'est chargée au runtime.

## Build

```bash
npm ci
npm run build
```

Le build est produit dans `dist/` et se publie sur https://games.hylst.fr/spectro-7/.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.

## Crédits

Geoffroy Streit (Hylst), avec l'aide d'une IA.
