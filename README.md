# ⏳ Échos de Lignée

**Un idle game dynastique où chaque vie devient un Écho éternel.**

🎮 **Jouer : https://krazykays.github.io/krazyidle/** (mobile et ordinateur, installable comme application)

Tu fondes une lignée. Chaque héros ne vit qu'une minute environ, pendant laquelle tu choisis ses activités. À sa mort, sa vie est rejouée en boucle par un **Écho** qui continue de produire pour toi. Génération après génération, les Échos s'accumulent, les dons se transmettent dans le sang et la maison gagne ses titres.

## Fonctionnalités

- ⏳ **Vie active** : quatre activités (Récolter, Commercer, Étudier, Méditer). Le héros vivant porte plus de la moitié de la production tant que tu joues.
- 🌀 **Échos** : chaque vie, enregistrée seconde par seconde, est rejouée à l'infini, jusqu'à cinq à la fois.
- 🧬 **Génétique dynastique** : 28 traits et 5 raretés, mutations, dons qui mûrissent, vocations qui montent de rang de génération en génération.
- 🤝 **Compagnonnage** : un second métier dans la même vie forme l'une des six paires, qui augmente l'Héritage et renforce l'Écho.
- 🌠 **Événements mondiaux** toutes les 4 h, identiques pour tous les joueurs, avec export vers l'agenda et Veillée des ancêtres.
- 📜 **Chroniques** : les vies marquantes reçoivent un surnom (30 à découvrir) qui suit leur Écho ; 8 hauts faits de fin de partie.
- 💍 **Alliances** : mariages avec les maisons du comté ou avec la lignée d'un ami, par simple code, sans serveur.
- 🛡️ **Identité de la maison** : titres de famille, blason, devises et thèmes de couleur, gagnés en jouant.
- 👑 Améliorations d'Héritage, 5 bâtiments, Bazar céleste.
- 📱 PWA installable, jouable hors ligne, progression pendant l'absence, sauvegarde exportable.

## Développement

Node.js 22.12 ou plus récent (24 en CI).

```bash
npm ci
npm run dev      # serveur de développement
npm test         # tests unitaires, tests QA et de régression, bot d'équilibrage
npm run lint     # oxlint
npm run build    # build de production dans dist/
npm run e2e      # smoke test Playwright (iPhone, Pixel, ordinateur)
npm run sim -- --list                      # simulation : profils de joueurs disponibles
npm run sim:guard -- <réf> <candidat>      # garde-fous d'équilibrage entre deux campagnes
```

Parcours navigateur détaillés, lancés à la main : `tests/qa/e2e/`. Outillage d'analyse et d'équilibrage : `lab/` (protocole dans `lab/PROTOCOLE.md`, historique dans `lab/CHANGELOG-EQUILIBRAGE.md`). Audits : `audits/`. Guide pour les agents et règles de travail : [`AGENTS.md`](AGENTS.md).

Chaque push sur `main` déclenche `.github/workflows/deploy.yml` (lint, tests, build, e2e, puis déploiement sur GitHub Pages) ; chaque PR passe les mêmes vérifications sans déployer.

Conception détaillée et décisions du « conseil » de production : [`docs/GAME_DESIGN.md`](docs/GAME_DESIGN.md).
