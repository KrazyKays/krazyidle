# ⏳ Échos de Lignée

**Un idle game dynastique où chaque vie devient un Écho éternel.**

🎮 **Jouer : https://krazykays.github.io/krazyidle/** (mobile et ordinateur, installable comme application)

Tu fondes une lignée. Chaque héros ne vit que quelques dizaines de secondes, pendant lesquelles tu choisis ses activités. À sa mort, sa vie est rejouée en boucle par un **Écho** qui continue de produire pour toi. Génération après génération, les boucles s'accumulent, les dons se transmettent dans le sang, et le Domaine doit rester en équilibre.

## Fonctionnalités

- 🌀 **Échos** : chaque vie enregistrée seconde par seconde est rejouée à l'infini.
- 🧬 **Génétique dynastique** : 24 traits et 5 raretés, mutations, vocations qui montent de rang de génération en génération.
- 🌳 **Écosystème vivant** : Flore, Gibier et Prédateurs (Lotka-Volterra). L'équilibre rapporte plus que la surexploitation.
- 🌠 **Événements mondiaux** toutes les 4 h, identiques pour tous les joueurs, avec export vers l'agenda.
- 🎲 **Destin du jour** : la même vie pour tout le monde et un score partageable **vérifiable par replay**.
- 📜 **Chroniques** (fin de partie) : les vies marquantes reçoivent un surnom (34 à découvrir) qui renforce leur Écho.
- 💍 **Alliances** : mariages avec les maisons du comté ou avec la lignée d'un ami, par simple code, sans serveur.
- 👑 Arbre de Lignée (prestige), 7 bâtiments, Bazar céleste.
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
