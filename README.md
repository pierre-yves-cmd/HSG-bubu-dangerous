# Luma Rush

[Télécharger le jeu autonome](https://github.com/pierre-yves-cmd/HSG-bubu-dangerous/raw/refs/heads/main/LumaRush.html) et ouvrir le fichier dans un navigateur.
[**Adresse prévue pour GitHub Pages**](https://pierre-yves-cmd.github.io/HSG-bubu-dangerous/) · [Conception](docs/design.md) · [Versions](CHANGELOG.md)

![Luma et Pip](docs/home.jpg)

Luma court toute seule dans les ruines. Un seul geste décide si elle attrape une gemme, tombe dans le vide ou se cogne au plafond. Les 38 pièges reviennent dans le même ordre. Après chaque tranche de 480 m, le décor change et la vitesse augmente jusqu'à 33,5 m/s.

## Prendre le départ

Touchez Jouer ou pressez Espace. Pendant la course, touchez le décor, cliquez ou utilisez Espace, W ou ↑ pour sauter. P ou Échap suspend la course. Espace relance après une défaite. La roue dentée donne accès aux volumes, aux animations réduites et au choix français / anglais.

Visez la gemme au sommet du saut. Sous une dalle, laissez plutôt Luma courir. Un saut dure 0,8 seconde et une pression dans les 100 dernières millisecondes prépare le suivant. Les petites dents au sol annoncent des pics rétractables.

## Battre son record

Chaque mètre vaut un point. Une série de gemmes rapporte successivement 25, 50, 75, 100 puis 125 points par prise. Manquer une gemme casse la série. Ainsi, 100 m et deux gemmes consécutives valent 175 points.

Ouvrez la coupe pour consulter le top 5, les statistiques et l'objectif quotidien de gemmes en une course, renouvelé à minuit UTC. Quatre trophées récompensent les 100 m, le combo ×5, les 100 gemmes cumulées et les 960 m. Les résultats des courses terminées et les préférences restent dans le navigateur, sous la clé localStorage luma1. Si le stockage est bloqué, ils restent en mémoire jusqu'au rechargement. Effacer les données du site réinitialise la progression.

![Jungle solaire](docs/combo.jpg)
![Ruines lunaires](docs/moon.jpg)
![Mont des braises](docs/fire.jpg)

<img src="docs/mobile.jpg" width="230" alt="Accueil mobile"> <img src="docs/run.jpg" width="230" alt="Course"> <img src="docs/end.jpg" width="230" alt="Record">

## Développer et vérifier

Depuis la racine, lancer `python3 -m http.server 8111` et ouvrir http://localhost:8111/. Aucun assemblage requis.

- Node 22 ou plus récent, `npm test` pour la simulation au pas de 1/120 s et les profils de précision.
- Installer Playwright avec `npm install --no-save playwright`. Définir CHROME si Chromium est ailleurs que dans /usr/bin/chromium.
- Serveur actif, lancer `node tests/web.cjs` pour le parcours tactile, clavier et sauvegarde. Un argument URL permet de viser Pages.
- `node tests/screens.cjs` contrôle les formats et le stockage indisponible. `node tests/combo.cjs` rejoue des sauts avec une horloge contrôlée. Les tests web et combo remplacent les captures dans docs.

Dans src, game.js contient cartes, collisions et score. main.js gère les états, les entrées et la boucle. render.js assemble les décors de art.js et les personnages de hero.js sur Canvas 2D. audio.js synthétise musique et bruitages via Web Audio. store.js et lang.js gèrent persistance et traduction.

Pour déployer, sélectionner GitHub Pages, branche main, racine /. Conserver .nojekyll et les chemins relatifs. Vérifier la dernière construction puis rejouer le test web avec le lien public.

## Crédits

Luma, Pip, les illustrations vectorielles, les animations, la musique et les sons ont été créés pour ce projet. Police Lilita One distribuée localement sous [SIL Open Font License](assets/OFL.txt). Aucun téléchargement tiers en jeu.
