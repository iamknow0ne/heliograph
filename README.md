# HELIOGRAPH · Poste de commandement

[Ouvrir le jeu](https://iamknow0ne.github.io/heliograph/) · [Salle d’arcade](https://games.hostin.tech/) · [Édition classique](https://iamknow0ne.github.io/heliograph/classic.html)

Un seul point lumineux derrière du verre. Touche **Capter** ou maintiens Espace. Le journal garde les indices de ta traversée.

## Confluence · douze traversées

Après trois générations de phares au second acte, ouvre **Gestion → Empire → Confluence** en plein écran. **Objectif** choisit une prochaine action et t’emmène au bon endroit. Le départ est volontaire. Tu peux exporter la sauvegarde et la copie locale d’avant le départ dans Réglages.

- Explore une frontière, sécurise des orbites et installe un deuxième port. Les blocus interrompent le trafic, la production locale et les chantiers concernés.
- Dans **Filières**, choisis les priorités de l’industrie. Chaque commande d’Expansion livre des composants. Les circuits et coques peuvent ravitailler les villes. Les trois ouvrages accélèrent le phare, les chantiers navals et Expansion.
- **Peuples** donne accès aux technologies des partenaires. Dans **Gouverneur**, associe une condition et un seuil à une action civile ou défensive. Les crises offrent une réponse gratuite et des choix de secours.
- **Traversées** connecte douze galaxies au même empire de 384 systèmes. Chaque étape valorise un métier ou une stratégie. Choisis la spécialité des relais et développe-les sur la carte. La douzième traversée relance l’itinéraire en conservant les bonus cumulatifs des ouvrages. **Renaître** reste la remise à zéro du cycle classique.

Les tests de simulation se lancent avec `node tests/legacy.cjs`, `node tests/crises.cjs`, `node tests/civilizations.cjs` et `node tests/megastructures.cjs`.

## Tout piloter en plein écran sur téléphone

Touche les quatre flèches dorées pour installer le poste de commandement sur toute la fenêtre. La barre reste en bas en portrait et à gauche en paysage. La carte et la simulation restent actives pendant la gestion. Touche une station pour ses actions locales et sa commande de gestion, quand elle est disponible.

- **Gestion** affiche la prochaine étape et quatre rubriques à mesure que tu progresses. **Empire** ouvre la carte, les villes et la diplomatie. **Production** rassemble les machines et les ateliers. **Automates** sépare le phare, les usines et le gouverneur. **Progrès** donne accès aux études, aux lignées et aux expéditions.
- **Guide** ou **?** affiche les raccourcis avec une explication pour chaque icône. Touche une ligne pour ouvrir directement la commande. Sur les navigateurs compatibles, **Plein écran** masque aussi les barres du navigateur.
- **Objectif** affiche les stocks, les besoins du chapitre, les décisions et les options de départ. Le point doré indique qu’un passage est prêt.
- **Capter** fonctionne aussi en maintenant le bouton. **Automates** regroupe les règles, les budgets et les raccourcis vers l’industrie dès leur déblocage.
- **Flotte** reprend le commandement spatial. Ferme un panneau avec sa croix pour retrouver ta position sur la carte.

Utilise les flèches de page pour parcourir les listes longues. Le bouton d’agrandissement du panneau donne plus de place aux missions. La croix de la carte rend la disposition classique. Le mode de jeu reste en mémoire si tu recharges le même onglet.

### Commander depuis la carte 3D

- **Atlas → planète** ouvre les actions locales. **Bâtir**, **Population** et **Fret** ouvrent directement le bon quartier de gestion. Au sol, touche un bâtiment pour voir son raccordement, le déplacer ou le renforcer.
- **Escadre → Sélection** permet de choisir les unités une à une ou par classe. Touche le terrain pour te déplacer, une cible pour attaquer. Le **Chantier** produit et répare les vaisseaux. Une commande en file peut être annulée.
- **Envoyer** affiche les destinations. Touche une planète, vérifie le trajet et confirme avec **Attaquer** ou **Renforcer**. Dans l’autre sens, touche une cible, puis **Mobiliser** et choisis le port de départ. Le bouton de lecture reprend la simulation si les flottes sont en pause.
- **Plus** donne accès aux autres actions disponibles pour le système. Les écrans de gestion proposent des raccourcis associés. Le bouton portant le nom de la planète ferme le panneau sans déplacer la caméra.

## Sur téléphone

Dans **Flotte**, la flèche sous le zoom masque les commandes et les réaffiche. Tourne le téléphone pour placer les commandes à droite. En surface, glisse pour te déplacer, pince pour zoomer ou tourne deux doigts pour pivoter. Le viseur recentre la ville.

Choisis un bâtiment et touche le terrain pour prévisualiser son emplacement. Une croix rouge indique un obstacle. Touche ailleurs pour ajuster, puis confirme avec **Bâtir** ou **Déplacer**. Seule la confirmation lance les travaux. **Auto** choisit et lance directement la construction. Avec **Route**, utilise **Annuler** pour retirer le dernier tronçon avant de terminer le tracé.

## De la galaxie à la rue

Dans **Flotte → Galaxie**, touche un secteur exploré et rapproche-toi avec la molette, le bouton **+** ou deux doigts. Sélectionne une planète et poursuis la descente depuis son orbite. Toutes les surfaces découvertes sont observables. Les travaux nécessitent une colonie sous ton contrôle. Dézoome pour remonter les échelles.

- **Caméra.** Glisse pour te déplacer au sol. Maj ou le bouton droit permet de tourner. La cible recentre la caméra et rétablit la vue d’ensemble. Le zoom suit le pointeur.
- **Construction.** Choisis une ville, une ferme, une mine ou une usine, puis touche le terrain libre. Le cercle vert confirme que l’espace est suffisant. **Auto** propose et lance une implantation. Sélectionne un bâtiment existant pour le déplacer ou le renforcer. Chaque catégorie peut totaliser 12 niveaux répartis entre plusieurs sites, avec 6 niveaux maximum par bâtiment.
- **Voirie.** Sélectionne **Route**, puis fais glisser ou touche les points successifs du tracé. Les croisements forment des carrefours et les extrémités proches s’aimantent aux voies voisines. **Fin** arrête le tracé. **Effacer** retire un segment. Les routes et les déplacements de bâtiments sont gratuits.
- **Activité.** Le raccordement au trottoir le plus proche est automatique dans un rayon de 0,55 unité. Les sites reliés par la route à une ville travaillent à plein régime. Les sites isolés, cerclés d’orange, produisent à 40 %. La circulation suit les itinéraires calculés selon les emplois et l’activité. Les piétons et les bus font la navette. Les cargaisons vertes représentent les vivres, les jaunes le minerai et les orange les kits. Les stocks sont comptabilisés au niveau de la colonie. Les véhicules en donnent une représentation animée.

Le test `node tests/streets.cjs` vérifie les poses, déplacements, carrefours, rendements, projets en cours, projections et transitions.

## Coloniser et ravitailler

**Flotte → Colonie** ouvre la surface de Rive dans la vue 3D principale. Fais glisser pour tourner, choisis un bâtiment et touche le terrain pour lancer les travaux. Le sélecteur de planète permet de passer directement d’une colonie à l’autre. **Orbite** rend la main aux vaisseaux. Les colonies, les chantiers et les convois suivent l’horloge de la flotte en jeu. La production civile s’arrête pendant un blocus.

1. **Fonde une colonie.** Conquiers une planète, puis choisis **Coloniser → Fonder**. Le port disponible le plus proche doit abriter au moins 8 personnes et détenir 24 vivres. Pour 90 métal, 4 habitants partent avec ces vivres et fondent une ville et une ferme à leur arrivée. Une occupation suspend le débarquement. Une colonie libérée retrouve ses infrastructures, ses habitants et ses réserves.
2. **Bâtis des quartiers.** Chaque niveau de ville offre 16 logements et 60 places de stockage supplémentaires par ressource. Chaque niveau de ferme, de mine ou d’usine ouvre quatre emplois. Les usines fabriquent un kit avec deux minerais. Les mondes riches extraient davantage de minerai. L’eau et les spores favorisent l’agriculture, l’or et les cristaux favorisent les usines. Chaque quartier peut atteindre le niveau 6.
3. **Répartis la population.** Le gouverneur assure la nourriture puis privilégie l’activité choisie. Dans **Population**, libère un poste avec − et réaffecte la personne avec + pour reprendre la main. Un logement disponible et au moins 5 vivres permettent une naissance toutes les 24 secondes de croissance. Une famine prolongée coûte un habitant toutes les 45 secondes, jusqu’à deux survivants. Les habitants nourris procurent chacun 0,035 métal par seconde.
4. **Équipe tes flottes.** Avec **Fret → Flotte**, les vaisseaux à quai prélèvent 2 kits pour 12 tirs ou soins renforcés de 25 %. Un chantier peut consommer 4 kits pour réduire de 25 % le temps et le prix d’un appareil, arrondi au métal supérieur. Sans kits, les opérations continuent aux valeurs de base.
5. **Organise le fret.** Le réseau automatique vérifie les besoins toutes les 6 secondes et choisit le fournisseur disponible le plus proche. Il préserve 42 vivres, 30 minerais et 18 kits chez le fournisseur. **Partage** inclut ou retire une colonie de ce réseau. Les lignes manuelles restent indépendantes. Choisis la destination, le produit, la charge maximale et la réserve à garder. Les habitants effectuent une migration unique. Les autres produits repartent à chaque disponibilité. Un convoi vert transporte un stock réel, distinct des recettes des lignes commerciales dorées. Dans **Convois**, suis le chargement, l’arrivée et les suspensions. Arrêter une ligne laisse sa dernière cargaison arriver.

Le test `node tests/colonies.cjs` couvre les sauvegardes antérieures, les conquêtes, la production, les migrations, les blocus, le ravitaillement, les remboursements et les quatre quartiers en 3D.

## La galaxie et ses six puissances

**Flotte → Galaxie → Frontière → Explorer** lance une sonde pour 35 métal. La spirale compte 48 secteurs de huit systèmes chacun, dont les huit mondes historiques de l’Atlas. La clé du phare détermine les bras, les liaisons, les orbites, les garnisons et les ressources des 376 autres mondes. Une partie en cours garde ses colonies, ses défenses et ses flottes. L’activité militaire et commerciale des autres secteurs démarre à leur découverte.

- Les chevrons dorés indiquent les secteurs accessibles. Explore les voisins pour atteindre les confins. Sélectionne un amas, puis **Entrer**. Touche un système pour le sélectionner, puis une seconde fois pour plonger en orbite. **Rive** ramène à l’Atlas.
- Pour une conquête lointaine, choisis tes vaisseaux puis **Envoyer → Galaxie**. Sélectionne un secteur connu, touche **Cibler ici** puis la cible. Les temps de trajet dépendent de la distance. Tu peux attaquer les indépendants et les factions en guerre. Les cargaisons suivent les lignes dorées. Les pointillés rouges signalent un blocus.
- **Diplomatie** donne accès aux puissances rencontrées. Les Braises et le Prisme commencent en guerre. Les Marées, l’Auréole, la Nacre et la Canopée acceptent des pourparlers dès le premier contact. Pour 120 métal, la paix met fin aux attaques une fois les combats et les approches terminés. La déclaration de guerre exige confirmation et annule les accords.
- Un don de 50 métal apporte 15 points de confiance. À 30, un accord commercial coûte 40 métal. À 65, une alliance coûte 100 métal. Les alliés accordent 50 % de fret en plus et réduisent le coût des sondes. En cas de raid, chacun peut détacher jusqu’à deux vaisseaux de ses garnisons toutes les 100 secondes si une place reste disponible.
- **Commerce** ouvre une ligne pour 60 métal entre un port sous ton contrôle et une colonie ou un partenaire. Choisis le départ et fais défiler les destinations avec les flèches. Deux ressources différentes, la richesse des mondes et la distance déterminent le paiement. Chaque livraison à une faction rapporte 5 points de confiance. **Lignes** permet de suivre le prochain versement, de renforcer le convoi ou de fermer la ligne. Les blocus suspendent les trajets. Les convois reprennent dès que les deux ports sont sûrs et autorisés.
- Le réseau commence avec trois lignes. Chaque alliance et chaque groupe de trois conquêtes ajoutent une ligne, avec un plafond de 24. Ces lignes de fret en métal sont distinctes des sept navettes industrielles de l’Atlas.

## Flottes et conquête de l’Atlas

**Flotte** rapproche la caméra de Rive dans la carte principale. Quatre vaisseaux protègent la planète. Le compteur de flotte te ramène à tes unités depuis les autres échelles. Les navettes commerciales et les sept destinations de l’Atlas restent sur cette même carte.

- Construis un **Chantier** pour 110 unités de métal. Après cinq secondes, il peut produire des intercepteurs, des frégates à blindage frontal, des corvettes lance-missiles ou des secouristes. Il répare la garnison entre les combats. Touche une unité dans la file pour la rembourser.
- Sélectionne tes vaisseaux, choisis **Envoyer** puis clique sur une planète ou sur son nom. Commence par **Ivoire**. Une orbite peut accueillir 14 unités, renforts en vol et file du chantier compris. Les balises accélèrent les trajets. Une seconde escadre peut renforcer la première.
- Les convois se déplacent même si tu observes une autre planète. Touche le trajet, le signal de combat ou le nom du système puis **Zoom** pour suivre l’arrivée. En orbite, la molette ou le pincement rapproche la caméra. **Atlas** la ramène à la vue d’ensemble.
- Dessine un rectangle, clique sur un appareil ou double-clique pour prendre sa classe. **F** sélectionne la flotte locale. **Maj** ajoute des unités ou enchaîne les ordres. **Ctrl + 1, 2, 3** mémorise un groupe dans cette orbite. Clic ou clic droit sur le vide pour déplacer et sur un ennemi pour tirer. Sélectionne le chantier puis le terrain pour fixer le ralliement.
- **A** lance un assaut, **H** tient la position, **B** active le bouclier et **V** prépare une frappe à cibler. Les relais dorés fournissent du métal supplémentaire. **Espace** suspend les flottes, la construction et le trafic militaire pendant que tu donnes tes ordres. Les machines continuent leur activité.
- La première conquête d’une planète donne 70 unités de métal. Chaque planète contrôlée au-delà de Rive rapporte +0,82 métal/s et +6 % de production de base. Les survivants restent sur place. Construis un autre chantier puis progresse vers Orée. Les dégâts infligés aux défenseurs persistent si un assaut échoue.
- Dans **Secteurs**, le déploiement engage la défense de Rive avec le chantier et la flotte locale. Prépare tes ordres puis reprends le temps avec **▶**. Les combats au tour par tour restent disponibles. Les flottes sont sauvegardées dans la partie en cours et attendent ton retour lorsque le jeu est fermé.

Tests avec `node tests/navy.cjs` et `node tests/armada.cjs`. La vérification navigateur joue la version publiée, de la construction à la conquête, et vérifie aussi la sélection tactile.

## Factions et défense des systèmes

Les **Braises** (rouge) privilégient les intercepteurs. Le **Prisme** (violet) produit davantage de frégates et de corvettes. Les mondes indépendants sont dorés. Chaque puissance collecte du métal, arme ses garnisons et envoie ses propres appareils vers des systèmes vulnérables. Elle peut aussi reprendre ses anciennes colonies. Observe un système pour voir ce que son chantier prépare.

- Les trajets hostiles apparaissent sur la carte. Touche l’alerte pour rejoindre la planète menacée. Un combat entre deux rivaux peut retarder l’arrivée de ta flotte. **Espace** suspend toute la guerre, y compris les ordres automatiques et les chantiers adverses.
- Si l’attaquant reste huit secondes sans opposition armée, il prend la planète, ses revenus et ses emplacements. Le bonus de première conquête ne se répète pas. **Rive** peut être pillée, mais reste ton point de départ. Le secours garantit alors assez de métal pour construire un chantier et un intercepteur.
- Dans **Défense**, choisis une installation puis touche la zone verte ou choisis **Position suggérée**. Chaque orbite accepte quatre installations, indépendamment de la limite des 14 vaisseaux. Hors combat, sélectionne une installation pour la démonter et récupérer la moitié du coût, arrondie à l’inférieur.

| Installation | Métal | Construction | Effet |
|---|---:|---:|---|
| Batterie | 74 | 5 s | Double laser à cadence rapide |
| Silo | 126 | 8 s | Missiles de zone à longue portée |
| Égide | 99 | 6 s | Réduction de 45 % des dégâts dans le cercle, sans cumul entre générateurs |

Dans **Défense → Automates**, configure chaque système séparément. La réserve de 1 à 6 combattants limite les départs automatiques. Tu peux toujours déplacer manuellement des unités de cette réserve.

- **Patrouille** organise une ronde locale ou une liaison aller-retour de deux combattants au maximum. Ils restent au moins neuf secondes à destination et attendent que la garnison soit en sécurité pour repartir. **Tenir** exclut les unités choisies des départs automatiques.
- **Renforts** permet au système d’envoyer ses navires disponibles aux alliés attaqués. Les bases les plus proches interviennent en premier. Les navires en vol comptent dans les effectifs attendus.
- **Recruter** complète la garnison jusqu’à trois combattants au-delà de la réserve. Le chantier alterne intercepteurs et frégates et laisse au moins 110 métal en caisse. Les commandes manuelles gardent la priorité.

Les sauvegardes antérieures conservent leurs territoires. Les factions commencent dans les systèmes encore libres. Après la libération des huit systèmes, **Rive → Invasion** permet de faire revenir les deux flottes depuis les confins. Elles doivent prendre une planète avant de pouvoir y construire des vaisseaux. Les tests de campagne et de défense se lancent avec `node tests/navy.cjs` et `node tests/front.cjs`.

## Lignées et observatoire

Chaque cycle combine une origine, un environnement et un talent marqué par famille. Ces variations sont déterministes pour une même graine et conservées dans la sauvegarde. Les anciennes parties reçoivent les points de leurs chapitres déjà franchis.

**Lignées** apparaît au premier signal. Répartis jusqu’à 18 points entre 28 talents. Dans chaque famille, les deux derniers talents s’excluent. Le menu **Synergies** montre les dix associations et le coût complet des prérequis. À partir du chapitre 4, trois talents dans une même famille ouvrent sa spécialisation.

- **Couronne** accumule les impulsions du capteur et produit par poussées.
- **Réemploi** favorise les achats groupés et récupère les excédents des chantiers actifs.
- **Anticipation** accélère les automates et la réaffectation des priorités industrielles.
- **Symbiose** favorise la proximité des serres et des forges, puis les usines équilibrées.

Chaque spécialisation propose deux modes interchangeables. Tu peux ainsi convertir les impulsions en temps, optimiser le coût des séries, déléguer le choix du tarif ou synchroniser les investissements des ateliers. La spécialisation a sa propre commande de pause. Les effets passifs sont conservés. Une réinitialisation est disponible dès le premier achat dans **Bilan**, puis une autre par changement d’ère dans la première galaxie.

## Commander depuis la carte 3D

La scène 3D occupe la zone principale. Sélectionne une installation pour afficher les actions et leur prix sur la barre du bas. L’icône d’agrandissement passe en plein écran. Les mêmes stocks et commandes sont partagés avec le panneau de gestion.

- Maintiens le cœur lumineux pour capter des grains. Touche les panneaux solaires pour construire des voiles.
- La première voile déploie un drone. Sélectionne-le à gauche ou sur la carte, puis désigne sa destination. Maj permet de grouper les drones. Un clic droit sur une station dirige l’escadrille disponible. Pendant les trois secondes du trajet, le drone ne donne aucun bonus. Un, deux et trois drones affectés au même poste apportent respectivement 24 %, 39 % et 48 %.
- Sur Rive, réaffecte la puissance et rétablis les quartiers. Le bouton Refuge ouvre les 25 parcelles en 3D. Choisis une case puis le bâtiment à installer. L’outil de suppression ne concerne que la case sélectionnée.
- Depuis l’Atlas, lance une navette ou améliore une balise. À grande échelle, dirige les équipes, sélectionne les lignes industrielles, change leur priorité et livre les chantiers à quai.

La vue suit l’expansion en temps réel. Glisse pour tourner, pince ou utilise la molette pour changer d’échelle. Les touches + et −, les flèches et Échap sont aussi disponibles. Sélectionne un repère pour lire sa télémétrie. La frontière avance d’un filament tous les cinq chapitres industriels. Les distances sont illustratives, les grands ensembles sont regroupés et seuls les deux niveaux proches de la caméra sont calculés en détail. WebGL 2 est nécessaire pour l’observatoire. Le jeu reste accessible sans accélération graphique.

Pour vérifier les combinaisons et les données de rendu, lance `node tests/lignee.cjs`. Le parcours navigateur de la galerie vérifie aussi la navigation tactile et WebGL.

## Piloter le phare

Ouvre le **Journal** pour relire la scène en cours, retrouver tes décisions et consulter le glossaire au fil des découvertes. Les événements techniques sont rangés à part. La phrase sous le bouton d’impulsion indique la prochaine action utile.

Dans **Automates**, active chaque tâche séparément ou confie au phare toutes les tâches déjà apprises. Les suivantes attendent ton accord. Tu peux suspendre le pilotage, changer le budget des machines ou tout couper. Les automates travaillent aussi quand tu explores une île. Les décisions du récit, les votes et les départs de chapitre restent manuels.

<details>
<summary>Les six postes de commande au fil du récit</summary>

- **Ville** · répartis le courant, restaure les lignes et développe les ateliers du refuge.
- **Balises** · ouvre des routes, équipe les phares et connecte les voisins.
- **Arche** · forme et réaffecte les équipes. Chaque secteur libéré augmente le nombre de passagers que tu peux réveiller.
- **Horloges** · règle les trois cadrans et réinvestis les secondes accumulées dans les grains, le refuge ou les archipels.
- **Fabrique** · dimensionne une chaîne de collecteurs, d’imprimantes et de lanceurs. Choisis la dotation de la nouvelle génération et améliore tes postes avec les plans.
- **Colonies** · à partir de la troisième génération, répartis les équipes entre les services des colonies. Dépense tes stocks pour les renforcer ou pour établir une liaison.

Tu peux rouvrir les postes précédents depuis le pupitre. Leur production se poursuit. Les huit heures de rattrapage hors ligne ne franchissent aucune décision narrative.

</details>

## Expansion, la campagne industrielle

Les Archipels sont facultatifs. À la fin du trajet de l’Aube, choisis **Ouvrir la fabrique**. Après trois générations de phares, ouvre **Expansion**. Les automates Chaîne et Ensemencement peuvent produire ces trois générations. Si tu as déjà terminé le retour du convoi, le raccourci **Reprendre à la fabrique** évite de refaire tout le début.

Les huit ères ajoutent quarante chapitres. Chacune apporte de nouvelles matières, son mode d’exploitation et un paysage. Deux lignes fournissent les matières initiales, deux autres les transforment. Les capacités et les stocks se lisent séparément. Améliorer chaque ligne coûte sa propre ressource. Conserver un équilibre entre les quatre évite qu’un atelier manque de matières.

- Le premier envoi engage un chantier parmi trois. Le choix du premier chantier détermine le premier bonus reçu. Chaque chantier livré finance un crédit d’étude. Chaque nouvelle commande offre six niveaux supplémentaires aux ateliers, jusqu’à 90 par ère.
- Le passage entre deux chapitres accorde une doctrine. La transition entre deux ères conserve études, plans et programmes. Un héritage installe les premiers ateliers de la nouvelle industrie, allège les futures commandes ou renforce les impulsions.
- Le courant du phare, les colonies et les générations de la fabrique soutiennent le réseau. Les impulsions utilisent les réserves des horloges. Les ateliers continuent de produire quand tu reviens au phare.
- **Automates** propose dix nouvelles tâches au fil des découvertes. Investir et Expédier sont accessibles immédiatement. Réactive les nouvelles tâches lorsqu’elles apparaissent. La suspension globale interrompt les automates, la production continue.
- **Règles** permet de programmer jusqu’à six couples condition / action, appliqués dans l’ordre chaque seconde, et de mémoriser trois profils. Une règle s’applique après les automates de production. Une consigne de priorité peut ainsi remplacer celle du régulateur.
- **Avancer** peut valider les chapitres. **Transmettre** autorise aussi les changements d’ère. **Essaimer** demande une activation individuelle pour franchir la frontière suivante. Les huit ères se rejouent alors avec un nouveau mélange de commandes. Les quarante dernières scènes restent consultables dans le Journal.

## Reprendre une partie

Les sauvegardes de l’édition « Le premier grain » sont complétées automatiquement, sur le même navigateur et la même origine. Le jeu reste dans la clé `hostin.heliograph.2`. La toute première édition conserve sa propre partie dans `hostin.heliograph.1`.

- Dans l’ancien mode sans fin ou son épilogue, **Poursuivre vers les naufragés** emmène ton installation dans la suite.
- Après au moins une victoire, **Reprendre au second acte** propose une flotte de départ au premier chapitre de chaque nouveau cycle. Elle remplace le début du cycle après confirmation et ne rapporte aucun éclat pour les chapitres sautés.
- Au retour, la production reprend jusqu’à huit heures d’absence. Les décisions de chapitre suspendent le temps. Les combats attendent ton prochain ordre. Évite de jouer dans deux onglets à la fois.

<details>
<summary>Guide de traversée avec révélations</summary>

### Le premier grain

Chaque série de dix machines de même type double leur production individuelle. Les touches de 1 à 9 achètent dans les neuf premières familles découvertes. Les impulsions deviennent plus fortes après 50 % de chaleur. À 100 %, le verre doit refroidir.

Dans **Flux**, répartis la lumière entre l’écoute, la ville et la forge. Le tarif change la demande et le nombre de foyers éclairés. L’écoute paie les études. La forge dépense des crédits pour produire des plaques. Le mandataire automatise les achats sous plafond.

### Le refuge et les maisons

Dès la ville, aménage le **Refuge** sur une grille de 25 cases. Place une serre contre le cœur et observe le rendement. Sélectionne un bâtiment puis une case. Un second appui sur le même bâtiment le retire. Les changements sont gratuits. Les générateurs alimentent la grille et renforcent les producteurs voisins. Plusieurs prismes adjacents à une même case ont le même effet qu’un seul. Conserve un plan équilibré avant de tester une composition spécialisée.

Les serres produisent des réserves. Les forges transforment les plaques en alliages et les archives convertissent les lectures en indices. Tant que le seuil du passage reste à atteindre, les ateliers n’utilisent pas plus de la moitié de la production entrante de ces deux matières.

Le **Chantier** propose 49 livraisons. Choisis qui s’en charge. La maison choisie gagne en productivité, mais plusieurs commandes consécutives à la même maison coûtent plus cher. Le fret express emploie les grains excédentaires, avec un coût croissant. Les objectifs sous les jauges ouvrent les ateliers correspondants.

### La traversée

L’**Atlas** permet d’ouvrir sept routes commerciales et de répartir les équipages face aux tempêtes. Les **Secteurs** proposent ensuite huit régions tactiques. Choisis tes escales, négocie avec trois factions et lis les intentions de l’adversaire avant de tirer ou de parer. Les renforts sont gratuits et préservent les dégâts infligés. Une victoire de secteur réduit les coûts de livraison de 5 % jusqu’à 40 %. La carte peut se prolonger après les huit gardiens.

Les douze expériences sont facultatives. Améliorer le meilleur score du cycle renforce le flux. Après la découverte du refuge, les expériences réussies apportent des ressources. Dans le second acte, trois étoiles rapportent aussi une ration.

Au conseil, le vote favorise une maison au détriment d’une autre. Les failles permettent de sacrifier les anciennes machines contre des stocks. Programme les tarifs et les allocations de chaque quart dans **Flux**. Lors de l’apparition des soleils jumeaux, aménage une seconde cité à production partagée.

Les choix du premier signal et de la dernière fenêtre laissent des avantages permanents. Après les dix-huit chapitres, ouvre les archipels sans limite ou choisis la renaissance. Les contrats restent disponibles dans l’atelier. Les améliorations de mémoire, les dénouements et les records restent acquis.

### Les archipels

Un second signal apparaît au chapitre **La distance**. L’étoile de l’onglet **Archipels** indique une escale disponible. Six premiers départs peuvent se faire en parallèle de l’atelier, au fil des découvertes. À la dernière fenêtre, **Ouvrir les archipels** libère toutes les routes suivantes. Si tu avais déjà franchi la dernière fenêtre, tu peux aussi embarquer directement depuis le début d’un nouveau cycle.

Les vents, les escales et les cartes dépendent de la graine du ciel et de tes choix. Deux voies s’ouvrent au départ. Plus tard, les gardiens, le sous-sol, les automates, les ambassades et l’alchimie ajoutent de nouvelles stratégies. Les paliers de chaque discipline font apparaître d’autres règles. Une expédition peut se suspendre en retournant à l’atelier. Abandonner par le menu situé sous la mission change les routes et perd l’équipement engagé.

Chaque mission soutient tes machines et ton refuge. Place les stations de même maison côte à côte pour produire des ondes. L’atelier, les études et les expériences amplifient leur rendement. Chaque action en mission récolte aussi du flux. Les nacres financent ton équipage, les renforts se préparent avec des ondes. Aucun paiement ne conditionne le départ normal.

À la huitième station, relie les îles en suivant les symboles de la jointure. Un plan de vol qui change de famille peut rapporter plus qu’un détour pour viser un symbole. Tu choisis ensuite un objet de bord parmi trois. Le dernier arrivé remplace le plus ancien après cinq objets. La nouvelle mer possède une marée propre et une unité d’onde cent fois plus grande. La moitié des voix des maisons survit. À partir de la deuxième mer, les pactes sont des défis facultatifs qui alimentent le grand phare.

Un ciel contient vingt mers de huit escales. Au terme du premier, tu peux changer la loi du prochain ciel sans perdre ton équipage. Les ciels utilisent les mêmes sept disciplines et renouvellent leurs combinaisons sans écran de fin imposé.

</details>

## Développement

Site statique sans dépendance distante. Ouvrir `index.html` ou servir la racine du dépôt. Les effets audio sont synthétisés. Les polices Space Grotesk et IBM Plex Mono sont distribuées avec leurs licences.

- `node tests/galaxy.cjs` vérifie la génération, les traités, les renforts, le fret, la conquête, les sauvegardes et les données de rendu sur les deux formats d’écran.
- `universe.js`, `horizon.js` et `sectors.js` pilotent la simulation, les cités et la carte tactique.
- `sky.js` et `horizon-view.js` gèrent les commandes. `cosmos.js` et `horizon-art.js` peignent les dix-huit scènes.
- `instruments.js`, `expeditions.js` et `enigmas.js` exposent les expériences.
- `node check.cjs` joue trois cycles avec différentes stratégies et teste les sauvegardes. `tests/pilot.cjs` utilise les commandes de la carte. La CI parcourt la version publiée sur ordinateur et en émulation tactile.
- `node test.cjs` teste l’édition classique.

- `voyage.js` orchestre la progression, les choix et la sauvegarde. `voyage-art.js` dessine les planètes et `voyage-view.js` les commandes.
- `node tests/voyage.cjs` enchaîne quatre traversées de 161 escales et vérifie leur reprise. Les actions affichées pour les 160 premières comprennent les sélections et validations. Il s’agit d’un compteur de commandes, sans horloge humaine.
- Les pilotes de `tests/` permettent de tester séparément chaque discipline. Les explorations reposent sur des règles et des graphismes originaux.

- `phare.js` simule le réseau et les 21 automatismes. `phare-view.js` et `pupitre.js` affichent ses différents postes. `recit.js` relie les scènes aux objectifs et aux décisions.
- `node tests/phare.cjs` joue trois parcours avec délégation, dont un retour après huit heures, et vérifie les anciennes sauvegardes. `node tests/recit.cjs` contrôle les révélations progressives et les choix du journal.

- `expansion.js`, `annales.js`, `expansion-view.js` et `constellations-art.js` portent la campagne industrielle.
- `node tests/expansion.cjs` joue du premier grain à la fin de la première galaxie sur trois profils, sans expérience ni action des Archipels. Le test délègue les combats et choisit immédiatement aux étapes narratives. Le temps simulé comprend la production passive. Il vérifie aussi la reprise de sauvegardes, les programmes et huit heures de production au-delà de la première galaxie.
