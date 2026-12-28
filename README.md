# HELIOGRAPH

Forges orbitales, automatisation et renaissance autour d’une étoile instable. Jeu incrémental roguelite en français. Ouvrir `index.html` dans un navigateur moderne ou publier la racine sur GitHub Pages. Aucun service distant, aucune installation.

## Premier cycle

- Maintiens **Impulsion** ou **Espace** pour capter la lumière. Au-dessus de 50 % de chaleur, chaque tir gagne 60 %. À 100 %, le canon se bloque quatre secondes.
- Investis dans une première voile à 12 unités. Chaque famille produit en continu et double son rendement à chaque tranche de dix exemplaires. Les petites barres indiquent où tu en es. Clique sur la ligne ou utilise les touches **1 à 6**. Le réglage **MAX** achète tout ce que tu peux payer dans cette famille.
- Garde assez d’énergie pour **Déployer**. Chaque étape déverrouille une machine et propose trois schémas issus d’un ensemble de quinze. Tu peux renouveler la sélection une fois par cycle. Deux anomalies distinctes te donnent d’autres choix.
- Quand tu es prêt à allumer le cœur, le compte à rebours final démarre. Tu disposes de 210 secondes pour réunir l’énergie demandée. Utilise **Illuminer** dès que possible. Si le temps expire, le stock final détermine l’issue du cycle.
- Dans **Mémoire**, renais après le premier déploiement, même si tu n’as pas encore atteint le cœur. Dépense tes éclats dans quatre talents permanents. Une victoire débloque une orbite plus difficile, jusqu’à dix.

## Sauvegarde

Une sauvegarde automatique par navigateur et par origine, clé `hostin.heliograph.1`. Évite de lancer deux parties simultanées dans un même navigateur. La production passive s’accumule pendant huit heures d’absence au maximum. Le compte à rebours final continue hors ligne. Les choix en attente et l’écran de renaissance suspendent la production. Le jeu reste jouable si le stockage est bloqué, sans sauvegarde persistante dans ce cas.

## Technique

- `economy.js` contient la simulation, les événements et les talents.
- `view.js` dessine le chantier et l’interface Canvas 2D.
- `game.js` relie boutons, clavier, gestes, effets Web Audio et stockage.
- `solar.webp` illustre le chantier. Les polices embarquées Space Grotesk et IBM Plex Mono sont distribuées sous licence SIL Open Font License, jointe au dépôt.

Pour vérifier l’économie sans navigateur, exécuter `node test.cjs`. La simulation rejoue des cycles déterministes et vérifie aussi la surchauffe, le délai final, les sauvegardes et la renaissance.
