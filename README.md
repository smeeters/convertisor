# Ça change tout

🇬🇧 [English version](README.en.md)

Plugin Penpot : décline un ou plusieurs composants tokenisés (boutons, champs…) en **variante tablette** (ou mobile, ou ce que tu veux) sans toucher aux composants. Tout passe par des jeux de tokens et un thème, en respectant l'architecture à trois niveaux **fondation → sémantique → composant**.

## Ce qu'il fait

- Tableau de comparaison **Desktop / variante**, avec l'écart pour chaque token modifié.
- Pour chaque token : choisir un sémantique existant, une fondation, ou saisir une valeur libre (la fondation est retrouvée ou créée).
- **Aperçu avant application** : rien n'est écrit tant qu'on n'a pas cliqué sur « Appliquer ».
- Traitement par lot : plusieurs composants sélectionnés en une seule conversion.
- **Rapport de conversion** : converti, partiel, non converti ; tokens manquants ; valeurs fixes (rayon, padding, espacement, taille de police, épaisseur de trait).
- **Annulation** en un clic, par journal d'opérations (retour exact à l'état d'avant).
- Section « Utilisé par » : composants et tokens qui consomment un sémantique.
- Interface en anglais ou en français (sélecteur EN/FR, mémorisé ; la langue du navigateur est détectée au premier lancement).

## Règles appliquées

| Choix | Ce qui est écrit |
|---|---|
| Sémantique existant | Token composant, même nom, dans `03-…-Variante` |
| Fondation ou valeur libre | Sémantique, même nom, dans `02-…-Variante` (fondation retrouvée ou créée dans `01-…`) |
| Typographie | Choix parmi les sémantiques uniquement (valeur composite) |

La variante vit dans le **nom du jeu**, jamais dans le nom du token (convention `penpot-token-naming`). Les noms de jeux créés ne sont pas traduits, quelle que soit la langue de l'interface.

## Installation

Dans Penpot : **Menu principal → Plugins → Gérer les plugins**, puis coller :

```
https://smeeters.github.io/convertisor/manifest.json
```

> `manifest.json` se trouve dans le dossier **`docs/`** du dépôt, pas au premier niveau : GitHub Pages est réglé sur **« main / docs »** (Settings → Pages). L'URL ci-dessus ne change pas.

## Développement

```
npm install
npm test        # tests, build, vérification de plugin.js
npm run build   # sortie dans docs/ (GitHub Pages, branche main, dossier /docs)
```

Structure : `src/plugin.js` (sandbox), `src/main.js` (interface), `src/i18n.js` (EN/FR), `src/core.js` (logique pure), `public/` (manifest, icône, polices, copiés tels quels dans `docs/`).

Le build se fait en deux passes : l'interface (`index.html`, modules ES) et `src/plugin.js` seul, en script autonome sans `import`/`export` (Penpot l'exécute via un `eval` restreint).

## Limites connues

- L'annulation est possible tant que le plugin reste ouvert (un seul `Ctrl + Z` annule aussi l'écriture).
- Largeur et hauteur ne sont pas analysées comme valeurs fixes.
- Un sémantique surchargé change tous les tokens de composants qui l'utilisent ; l'aperçu le signale.
- L'activation du thème peut prendre quelques secondes sur un gros fichier : case décochée par défaut.

---

Version 6.0.0
