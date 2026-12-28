# HELIOGRAPH · Le premier grain

[Entrer dans l’observatoire](https://iamknow0ne.github.io/heliograph/) · [Partie classique](https://iamknow0ne.github.io/heliograph/classic.html)

Un jeu incrémental roguelite en français. Commence avec un point lumineux et une paroi de verre. Touche **Capter** ou maintiens Espace. Les machines fonctionnent aussi en ton absence. Le journal garde les indices rencontrés.

## Sauvegarde

Une partie par navigateur et par origine, conservée dans `hostin.heliograph.2`. La simulation calcule jusqu’à huit heures de production au retour. Les décisions en suspens figent le temps. Évite de jouer dans plusieurs onglets à la fois. La première édition reste accessible par les réglages et conserve sa propre partie dans `hostin.heliograph.1`.

<details>
<summary>Stratégies et découvertes, avec révélations</summary>

- Chaque série de dix machines de même type double leur production individuelle. Les touches de 1 à 9 achètent dans les familles découvertes. À partir de la deuxième étape, les impulsions s’amplifient avec la chaleur. Laisse refroidir le verre avant la saturation.
- La part de lumière à conserver dépend de tes schémas et de ton objectif. L’écoute finance les études. La ville convertit les excédents en crédits selon la demande et le tarif. La forge dépense des crédits pour produire des plaques. Le mandataire achète sous plafond.
- Les huit expériences sont facultatives. Améliorer un record du cycle renforce la production. Une première réussite donne aussi de la mémoire.
- Sept destinations accordent des avantages distincts. Envoie des arches puis répartis les équipages en fonction des tempêtes. Les mondes sont un seuil de population et restent acquis après le passage.
- Neuf chapitres, deux décisions de société, quinze schémas, quatorze études, trois dénouements. Après un dénouement, poursuis les contrats ou investis dans cinq améliorations permanentes au cycle suivant. La profondeur augmente le coût des passages et la mémoire à gagner.
</details>

## Développement

Version statique sans dépendance réseau, en HTML, CSS et JavaScript. Ouvrir `index.html` ou servir la racine du dépôt. Les effets audio sont synthétisés. Les polices Space Grotesk et IBM Plex Mono sont distribuées avec leurs licences.

- `universe.js` contient la simulation et les règles. Tester avec `node check.cjs` pour parcourir les trois fins et vérifier les transitions.
- `sky.js` et `sky.css` orchestrent les commandes et la persistance. `cosmos.js` peint les différentes échelles à l’écran.
- `instruments.js` et `expeditions.js` exposent des expériences autonomes. Chaque module reçoit un conteneur, une difficulté et une fonction de score puis rend une fonction de nettoyage.
- Les fichiers `economy.js`, `view.js`, `game.js` et `test.cjs` restent dédiés à l’édition classique.
