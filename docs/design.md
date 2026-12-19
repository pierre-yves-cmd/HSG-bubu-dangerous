# Luma Rush • Carnet de conception

**Chaque saut a deux objectifs.** Au premier passage, Luma veut atteindre l'autre rive. Au suivant, le joueur décale son départ pour toucher la gemme en chemin. Quand un plafond apparaît, il doit parfois renoncer au saut. Ce changement de décision donne un intérêt aux premières secondes, même après de nombreuses tentatives.

## Trois mécanismes étudiés

| Source consultée | Observation | Décision pour Luma |
| --- | --- | --- |
| [Chromium, paramètres du coureur](https://github.com/chromium/chromium/blob/main/components/neterror/resources/dino_game/offline.ts) | La vitesse initiale, son plafond et l'impulsion se règlent séparément. | Enseigner d'abord la trajectoire avec un danger isolé. Garder une impulsion stable et vérifier la portée quand le rythme augmente. |
| [2048, gestion de partie](https://github.com/gabrielecirulli/2048/blob/master/js/game_manager.js) | Le joueur répète le même geste. La combinaison de deux tuiles donne un résultat visible et le meilleur score survit à la relance. | Associer la récompense à une action identifiable. Une gemme rapporte une fois et le record reste une cible entre deux essais. |
| [osu!, calcul du score](https://github.com/ppy/osu/blob/master/osu.Game/Rulesets/Scoring/ScoreProcessor.cs) | Le calcul distingue précision et série. L'exposant du combo par défaut limite la croissance de sa contribution. | Permettre de progresser par la distance et de départager deux parcours de longueur égale par la régularité des collectes. Borner la récompense des séries. |

La plateforme rythmique apporte une autre leçon. Répéter une phrase courte, y introduire une rupture puis ménager une respiration rend la surprise mémorisable. Le point de repère doit appartenir au terrain. Les éléments en parallaxe passent à des vitesses différentes et seraient de mauvais indicateurs de départ.

## Cinq pistes

### 1 · Luma Rush — Traverser trois temples au rythme des pièges

Le joueur guide une lapine exploratrice accompagnée d'un oiseau. Une pression déclenche un saut pendant la course. Une chute ou un choc termine la tentative. La distance récompense la survie, les séries de gemmes récompensent un départ précis. La tension vient de la gemme tentante avant un plafond. Le plaisir vient de franchir une séquence entière en faisant chanter les collectes. Les temples changent de palette et les dangers appris se combinent. Les oreilles et l'écharpe rendent la silhouette lisible sur petit écran. Très accessible au pouce, réalisation raisonnable avec une simulation à pas fixe. Le risque de répétition des premiers mètres justifie d'y placer des objectifs de précision.

### 2 · Marée inverse — Courir sur les deux faces d'une grotte

Le joueur pilote la gravité. Chaque pression inverse la chute entre sol et voûte pour traverser le plus de chambres possible. Toucher une stalactite termine la course. Chaque chambre vaut des points avec une prime pour les traversées sans correction. Il faut anticiper la dérive au milieu du vide. Atterrir sous une arche au dernier instant déclenche un accord grave. Les cristaux en miroir alternent entre passages larges et tunnels mobiles. Excellent au pouce, coût moyen pour les collisions symétriques. L'alternance régulière risque de devenir automatique.

### 3 · Écho des dalles — Jouer un duo avec son propre passé

Le joueur dirige deux éclaireurs. Une pression commande au premier de sauter et le second reproduit le geste avec retard. Ouvrir des portes synchronisées rapporte des points en série. Perdre un seul éclaireur termine l'expédition. Il faut lire simultanément deux futurs, puis savourer le double déclic des serrures. Les retards varient entre les salles, identifiables aux ombres colorées sur deux pistes. Le geste convient au mobile, la double lecture fatigue en portrait. La validation de chaque paire de pistes coûte cher.

### 4 · Fronde solaire — Se propulser de liane en liane

Le joueur tient pour accrocher une liane puis relâche pour viser la suivante. L'objectif est de quitter la forêt avant la crue. Tomber dans l'eau termine la course. Hauteur et figures aériennes rapportent des points. Attendre augmente l'élan et rapproche l'eau. Le sifflement du vent accompagne les grandes courbes au-dessus de la canopée dorée. La maîtrise des angles ouvre des raccourcis entre ancrages mobiles. Bon sur mobile, avec une main qui peut masquer le prochain point. Physique délicate à régler et risque de balancements trop longs.

### 5 · Pont minute — Dessiner le chemin devant la coureuse

Le joueur bâtit des ponts d'encre par glissement pendant la course. Il vise la prochaine réserve et marque selon la distance et l'encre économisée. Une chute termine la partie. Chaque détour consomme une ressource, chaque raccourci réussi fait résonner une corde pincée. Les ponts calligraphiés traversent des ruines de papier. Les pentes et les courants d'air diversifient les tracés. Le dessin tactile est naturel mais manque de précision en portrait. Les collisions sur courbes sont coûteuses et une pente optimale pourrait rendre les gestes répétitifs.

## Choix

Estimations de conception sur cinq, avant mesure auprès de joueurs. Le total est la somme des notes multipliées par leur poids, divisée par cinq.

| Piste | Plaisir 25 % | Rejouabilité 20 % | Maîtrise 15 % | Sensations 15 % | Art 10 % | Originalité 10 % | Faisabilité 5 % | Total /100 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Luma Rush | 5 | 5 | 4 | 5 | 5 | 4 | 5 | **95** |
| Marée inverse | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 78 |
| Écho des dalles | 3 | 4 | 5 | 3 | 4 | 5 | 3 | 76 |
| Fronde solaire | 4 | 3 | 3 | 5 | 5 | 4 | 3 | 77 |
| Pont minute | 3 | 4 | 5 | 3 | 4 | 4 | 2 | 73 |

Luma Rush conserve une seule zone à surveiller et un seul geste. L'écart de 17 points avec la deuxième piste justifie de concentrer le prototypage sur la fenêtre de saut.

## Règles pour étendre le parcours

1. Présenter un danger isolé, le répéter puis modifier son contexte. Après une série dense, accorder au moins une réception lisible. Vérifier ce rythme sur le plus étroit des écrans.
2. Pour une vitesse horizontale constante, estimer la portée par vitesse × durée du vol. Vérifier ensuite par simulation au pas du jeu. Balayer les instants de départ et mesurer la plage qui permet une réception suivie du prochain saut. Un obstacle franchissable isolément peut condamner la suite.
3. Rejouer sans viser les gemmes, puis à distance égale en privilégiant la série. Comparer les points et vérifier qu'une pause n'ajoute rien. Refaire le trajet à plusieurs fréquences d'affichage.
4. Capturer l'image précédant chaque mort. Identifier le repère à retenir et le changement de geste qui sauve Luma. Si aucune correction reproductible ne se dégage, déplacer le piège ou revoir sa silhouette.
