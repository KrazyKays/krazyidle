# AGENTS.md — Échos de Lignée

Jeu web statique (dépôt `krazyidle`), développé et déployé **uniquement par des agents IA**. Ce fichier fait foi : le lire avant toute tâche, le mettre à jour quand une décision change. Contenu, commentaires, commits et documentation **en français**.

## 1. Vision du jeu
- Idle game dynastique (PWA). Vision, mécaniques et feuille de route → **`docs/GAME_DESIGN.md`** (source de vérité game design), complété avec le propriétaire via `/grilling`. Le garder en accord avec le code (chiffres mesurés, pas supposés).
- Toute nouvelle mécanique doit servir la boucle principale. En cas de doute : `/prototype` jouable sur téléphone, puis itération.
- Contenu 100 % original (pas de reprise de noms, personnages, assets ou niveaux de jeux existants). Un dessin sous licence libre est permis s'il est crédité dans les Paramètres (blason : `src/ui/charges.ts`, game-icons.net, CC BY 3.0).
- **Le propriétaire** est développeur : vocabulaire technique bienvenu (sans remplissage). Mais il ne code pas sur ce projet : ne jamais lui demander de modifier du code, de lancer une commande ou d'aller sur GitHub ; les agents décident de l'implémentation et lui soumettent les choix de jeu et les arbitrages qui ont un vrai impact.
- **Mobile d'abord** : le seul testeur est le propriétaire du dépôt, surtout sur téléphone (portrait). L'ordinateur doit marcher aussi, mais l'arbitrage se fait en faveur du mobile.

## 2. Stack
- **TypeScript 7 strict** + **Vite 8** (build statique dans `dist/`), **DOM natif** : ni framework, ni moteur de jeu. Aucune dépendance d'exécution.
- Tests : **Vitest 5** (logique), **Playwright** (`@playwright/test` ^1.66, smoke test). Lint : **oxlint** (`--deny-warnings`), sans formateur. Pas d'ESLint : typescript-eslint n'accepte pas TypeScript 7 (`<6.1`).
- Node **24** en CI (`.nvmrc`), `engines.node: ">=22.12"` (Node des sessions cloud), gestionnaire **npm**, `package-lock.json` commité.
- Monter une version majeure = une tâche à part, avec une ligne dans `docs/DECISIONS.md`.
- Aucune dépendance sans justification ; pas de backend, pas de clé API, pas de secret dans le code (tout est public).

## 3. Structure
- `src/engine/` : moteur **pur et déterministe** (aucun DOM). `data.ts` centralise l'équilibrage ; `game.ts` (tick, Échos, succession, achats, hors-ligne, événements) ; `sim.ts` (activité, vie) ; `daily.ts` (Destin du jour : Commande du comté, **en réserve depuis la 0.6**, sans interface) ; `codex.ts` (nouveautés du Codex) ; `maison.ts` (titres de famille, blason gagné) ; `veillee.ts` (Veillée des ancêtres, appelée par l'UI seulement) ; `epithets.ts` (Chroniques) ; `evolution.ts` (dons qui mûrissent) ; `feats.ts` (Hauts faits) ; `alliances.ts` ; `save.ts`.
- `src/ui/` : DOM natif ; `nav.ts` (onglets, sous-onglets, pastilles) est pur et testé. `src/main.ts` : boucle (pas fixe de 0,1 s), sauvegarde, rattrapage du temps.
- `docs/GAME_DESIGN.md` : la spécification. La garder en accord avec le code (chiffres mesurés, pas supposés).
- `tests/` : Vitest (unitaires + bot d'équilibrage) ; `tests/qa/` : invariants, déterminisme, sauvegarde, hors-ligne, codes, et **régressions de chaque correction** (`regressions.test.ts`) ; `tests/qa/e2e/` : parcours Playwright, lancés à la main.
- `lab/` : outillage d'analyse (simulation, garde-fous, rapports). Voir `lab/PROTOCOLE.md`.
- `audits/<date>/` : rapports d'audit, confrontation, synthèse et feuille de route.
- `tests/e2e/` : smoke test Playwright joué en CI (`npm run e2e`), distinct des parcours manuels de `tests/qa/e2e/`.
- `src/ui/debug.ts` et `src/ui/rapport.ts` : mode `?debug=1`.
- `public/` : icônes, `manifest.webmanifest`, `sw.js`.
- `docs/` : `GAME_DESIGN.md`, `DECISIONS.md`, `conseils/`.
- `.claude/` : `settings.json` (permissions, hooks), `hooks/`, `rules/`, `skills/`, `agents/`, `CREDITS.md` (provenance).

## 4. Commandes
```bash
npm ci                   # installer
npm run dev              # serveur local
npm run lint             # oxlint (tout le dépôt, lab/ compris)
npm test                 # Vitest (tous les tests, dont tests/qa) — doit rester vert
npm run typecheck        # tsc (src + tests + configs ; lab/ n'est pas vérifié)
npm run build            # tsc --noEmit && vite build → dist/
npm run e2e              # smoke test Playwright (construit puis sert le build)
npm run sim -- --list    # profils de joueurs simulés
npm run sim -- --profiles=experimente,optimiseur --seeds=1-200 --hours=6 [--events] [--dt=0.1] --id=<ID>
npm run sim:guard -- <id-référence> <id-candidat>   # décision avant/après : code 1 = garde-fou rouge
# parcours détaillés, à la main :
npm run build && npx vite preview --port 4173 --strictPort &
node tests/qa/e2e/parcours.cjs http://localhost:4173/   # aussi import-reset.cjs, onglet-masque.cjs, retours-ui.cjs
```
Avant chaque commit : `lint`, `test`, `build` doivent passer.

Les scripts TypeScript de `lab/` s'exécutent sous Node avec `node --import ./lab/sim/register.mjs <script.ts>` (ou `./lab/balance/register.mjs` pour les surcharges en mémoire `BAL_PATCH` / `BAL_OBJ`, qui ne touchent jamais les fichiers du jeu).

`onglet-masque.cjs` prend une **durée en secondes** en 2e argument (45 par défaut), les autres parcours un dossier de captures.

## 5. Déploiement GitHub Pages
- Workflow `.github/workflows/deploy.yml` : sur chaque PR vers `main`, vérifications seules (lint, tests, build, e2e) ; sur push `main` + `workflow_dispatch`, vérifications puis déploiement. **Aucun merge sans CI de la PR verte.**
  Permissions : `contents: read` pour tout le workflow, `pages: write` + `id-token: write` sur le seul job `deploy` ; `concurrency: pages` (un groupe par PR pour les vérifications).
- Utiliser les **dernières versions majeures** des actions officielles. Vérifier avec `git ls-remote --tags https://github.com/actions/<nom>` (l'API GitHub des autres dépôts n'est pas accessible depuis les sessions cloud).
- Vite : `base: './'` (relative) : fonctionne sous `/krazyidle/` comme à la racine. Garder des chemins d'assets relatifs.
- Pages est déjà réglé sur *Source : GitHub Actions* : rien à changer.

## 6. Règles de dev pour les agents
- **Toujours jouable** : chaque commit laisse le jeu lançable. Petits incréments verticaux (une feature complète > trois à moitié).
- Logique de jeu dans `src/engine/` (pure, déterministe, testée selon le skill `tdd`), rendu dans `src/ui/`. Boucle à pas fixe de 0,1 s, jamais dépendante du framerate.
- Équilibrage dans `src/engine/data.ts`, selon les règles du §12.
- Perf : 60 FPS sur mobile milieu de gamme, JS initial < 100 Ko **gzip** (54 Ko au 2026-12-25).
- Entrées : un seul code pour tactile et souris, clavier en bonus. Zones tactiles ≥ 44 px pour toute nouvelle commande, jouable au pouce, aucune info au survol seul.
- Écran : marges `env(safe-area-inset-*)` (encoche), pas de défilement horizontal.
- **Service worker** (`public/sw.js`) : le jeu est jouable hors ligne, le garder. Navigation : réseau d'abord ; autres fichiers : cache d'abord. Changer un fichier non haché de `public/` (icône, manifest) impose donc de changer `CACHE`, en gardant le préfixe `echos-de-lignee-`.
- **Origine partagée** : tous les jeux de `krazykays.github.io` partagent `localStorage` et les caches. Toute **nouvelle** clé `localStorage` est préfixée par `krazyidle`. La clé existante `echos-de-lignee-save` ne se renomme pas sans migration. Ne jamais appeler `localStorage.clear()` ni supprimer un cache d'un autre jeu.
- Sauvegarde versionnée avec migration (`save.ts`, voir §13).
- Polices chargées depuis Google Fonts (seule ressource externe) : n'en ajouter aucune autre.
- Accessibilité minimale : alternatives de touches, pas d'info portée par la seule couleur.
- Simplicité (plus petit changement complet, pas de code mort ni de TODO sans issue, commentaires pour le *pourquoi*) : `.claude/rules/simplicite.md`, toujours chargé.

## 7. Tests par le propriétaire (sur téléphone)
Il n'a pas de console sur téléphone : le jeu doit lui donner les infos lui-même.
- Version et hash court du commit visibles en bas des Paramètres (⚙️), injectés au build via `define` dans Vite.
- `?debug=1` : version, FPS, erreurs JS (`error` / `unhandledrejection`) affichés à l'écran, bouton « Copier le rapport » (version, user agent, taille d'écran, erreurs) à coller dans le chat.
- Playwright : profils `iPhone 15`, `Pixel 7` et ordinateur, tous sous Chromium. Sessions cloud : seul Chromium est installé (`/opt/pw-browsers/chromium`), `npx playwright install` y est inutile. Le vrai Safari iOS n'est couvert que par le propriétaire.
- Captures de vérification dans `test-results/` (ignoré par git).
- Fin de chaque tâche : donner l'URL en ligne, ce qu'il faut tester (2 à 5 points concrets) et ce qui n'a pas été vérifié.

## 8. Sessions cloud (claude.ai/code)
- Conteneur neuf à chaque session : le hook `.claude/hooks/session-start.sh` lance `npm ci`. Ne pas le contourner par un `npm install` qui réécrirait le lockfile.
- Réseau restreint (registres npm, GitHub) : toute nouvelle dépendance passe par npm et le bundle.
- Pousser uniquement sur la branche de travail désignée par la session ; jamais sur `main` directement (bloqué par `.claude/settings.json`).
- Le propriétaire ne peut tester sur téléphone qu'après merge sur `main` (un seul site Pages). Donc : PR petites, mergeables vite, et le jeu reste jouable à chaque merge.

## 9. Skills, règles et personas
| Outil | Quand | Déclenchement |
|---|---|---|
| `/grilling` | Compléter le GDD, clarifier une idée floue avec le propriétaire | demande ou auto |
| `/conseil` | Avis de personas experts sur une décision | demande seulement |
| `/prototype` | Trancher une question de design avant de l'intégrer | demande ou auto |
| `tdd` | Toute logique non triviale de `src/engine/` | auto |
| `diagnostic` | Bug signalé, rapport `?debug=1`, lenteur | auto |
| `/livrer` | Mettre en ligne (vérifs → merge → Pages → rapport) | auto à la fin de chaque développement, ou demande |
| `/passation` | Repartir dans une nouvelle session | demande seulement |
| `rules/simplicite.md` | Tout code | toujours |
- Personas de `/conseil` dans `.claude/agents/` : `game-designer-conseil`, `ux-mobile`, `tech-lead`, `directeur-artistique`, `joueur-critique` (consultatifs, lecture seule). Un persona demandé qui n'existe pas est créé sur le même modèle. Comptes rendus : `docs/conseils/`. Ne pas confondre avec l'équipe d'audit (§14), dont `game-designer`, qui écrit des rapports.
- Skills intégrés à Claude Code utiles ici : `code-review` (utilisé par `/livrer`), `simplify`, `security-review`.
- Skill tiers : copie adaptée et figée dans le dépôt, lue en entier avant intégration, licence compatible, provenance dans `.claude/CREDITS.md`. Pas de plugin avec hooks ou scripts non lus.

## 10. Workflow Git
- Branche de travail → PR vers `main` → CI de la PR verte → merge = déploiement automatique. Le skill `.claude/skills/livrer/` fait tout ce trajet. **Livraison automatique** (décidée par le propriétaire le 2026-12-25) : à la fin de chaque développement qu'il a demandé, l'agent lance `/livrer` lui-même, sans attendre. Le skill s'arrête sans merger si une vérification échoue (lint, tests, build, e2e, `sim:guard`, revue de code, captures, CI de la PR, déploiement) et l'agent explique ce qui bloque. Hors de ce cas (travail exploratoire, question, prototype jetable), ne pas merger sans demande explicite. **Exception** : la PR qui installe cette méthode attend l'accord du propriétaire.
- Commits courts, en français (`Ajoute le Compagnonnage au Codex`), avec le code du lot s'il existe (`COMP-3 : …`).
- Décision d'architecture ou de design non triviale → une ligne datée dans `docs/DECISIONS.md`. Les modifications d'équilibrage vont dans `lab/CHANGELOG-EQUILIBRAGE.md` (§12).
- Vérifier le jeu en vrai (Playwright / capture d'écran) avant d'annoncer une feature terminée ; signaler honnêtement ce qui n'a pas été testé.

## 11. Definition of Done
1. Conforme au GDD (ou GDD mis à jour).
2. Lint, tests, build verts en CI ; `sim:guard` vert si la simulation change.
3. Testé par Playwright (mobile + ordinateur), aucune erreur console.
4. Déployé sur `https://krazykays.github.io/krazyidle/`, points à tester sur téléphone fournis au propriétaire.

## 12. Gameplay et équilibrage
1. **Une modification logique par commit**, avec son test de régression dans `tests/qa/regressions.test.ts`.
2. Tout changement qui touche la simulation : campagne sur les mêmes graines que la référence, puis `npm run sim:guard`. Un rouge = retour arrière (`git revert`) ou correction suivante explicitement motivée.
3. Fixer les critères de décision **avant** de regarder les résultats ; comparer plusieurs variantes en mémoire (`lab/balance/<réf>/`) avant de toucher au jeu.
4. Revalider à `--dt=0.1` (le pas réel du jeu) tout ce qui touche Chasse, Affût, Harmonie, vocations ou l'équilibre entre activités.
5. Consigner chaque modification dans `lab/CHANGELOG-EQUILIBRAGE.md` et chaque campagne dans `lab/campaigns/CAMPAIGNS.md`.
6. Étiqueter toute affirmation : [MESURÉ], [SIMULÉ] (profils automatiques, pas de vrais joueurs), [CODE], [HYPOTHÈSE].

## 13. Pièges connus
- **Destin du jour en réserve (0.6)** : plus de carte, d'astuce ni de pastille ; le Destin n'a qu'une page « Événements » (événement, Veillée, calendrier). Si on le reprend, ce qui suit s'applique.
- **Destin du jour (Commande du comté)** : rendements = `ACT` de base (sans bonus de progression). Toucher à `ACT`, aux modificateurs du jour ou au moteur de vie change les commandes et les paliers : recalibrer avec `lab/balance/commande/calibrage.ts`. Il n'y a plus de vérification de code (0.4) : le code `EL4` ne sert qu'au fantôme du record, stocké en local (les `EL1` à `EL3` ne se rejouent plus). Choix des codes : 0–3 = activités. **Depuis la 0.7** (consommation proportionnelle, Commercer et Étudier recalibrés), les commandes ne sont plus calibrées : recalibrer avant toute reprise. La commande et l'Or sont calculés par un solveur au premier affichage du jour (~0,3 s sous Node, mis en cache).
- **Plus de Domaine (0.5)** : Flore, Gibier, Harmonie, Garde forestier et consignes de Récolter sont retirés (SIMPLIF-1 à 5) ; l'identifiant de Récolter reste `cultiver` (sauvegardes). `migrate()` efface `eco`, `posture`, `life.post`, les statistiques d'Harmonie et rembourse le Garde forestier. Les conditions de dons et de surnoms lisent la lignée (usure du sang, parent, record), jamais la production. Ne pas confondre `rt.online` (présence, événements : coupé par le simulateur sans événements) et `rt.offline` (rattrapage).
- **Archives de la maison retirées** : plus de bâtiment ni de sous-onglet Archives ; `migrate()` rembourse leurs niveaux (`refundArchives`). La Mémoire n'a que les Échos (en 3 colonnes, elle quitte la barre d'onglets). `minGen` / `buildingOpen` restent disponibles pour un futur bâtiment. L'information de lignée (transmission, budget, usure exacte, seuils de record) reste réservée à des titres futurs : ne pas l'afficher d'office.
- **Codes d'alliance** : `AL2`, traits et vocation par identifiant (les `AL1` désignaient les rangs de la 0.3 et sont refusés). Retirer un trait ou une activité ne décale plus rien ; la migration des sauvegardes 0.3 est `mergeLandV04` (`save.ts`, sauvegarde v3).
- **Identité de la maison (0.6)** : tout est cosmétique et gagné (titres, partitions, écartelé d'alliance, bordures et devises de la Veillée) ; rien ne s'achète en Éclats sauf le changement d'emblème ou de couleur. La Veillée ne touche ni à la production ni à l'événement : le simulateur ne l'appelle pas. `codexSeen` est rempli à la migration pour qu'une ancienne sauvegarde ne signale pas tout son Codex. Thèmes de couleur : `THEMES` (`maison.ts`) + un bloc `:root[data-theme="…"]` par thème en fin de `style.css` ; toute nouvelle couleur d'interface passe par une variable (pas de `rgba(20, 17, 31, …)` en dur : un test le vérifie). `eventGolds` compte les ors par type d'événement (cosmétique).
- **Tutoriel (0.6)** : `src/ui/tuto.ts` (pur, testé) remplace les astuces d'`app.ts`. La première vie démarre en pause (`main.ts`) et le reste après rechargement tant que `flags.hint_start` n'est pas posé (`lifeWaitsForPlayer`). Le halo vise des sélecteurs (`data-act`, `data-tab`, `data-sub`, `data-bld`) : renommer une classe ou un attribut casse le halo sans erreur. Les e2e touchent Récolter après la cérémonie.
- **Vie active (0.7)** : le héros vivant fait 55 à 60 % de la production en ligne ; hors ligne, seuls les Échos produisent une fois le héros mort. Ne pas regonfler la Crypte (force de rejeu `ECHO_BASE`, plafonds de Mémoire du sang et de Crypte : 3 niveaux depuis la 0.7.2, part du héros 0,51–0,55) sans remesurer le débit actif / hors ligne (cible ×2 à ×3). La consommation est proportionnelle à la puissance (`consumeScaleFor`) : un bonus réservé à la production (bâtiment, surnom d'Écho via `prodBonus`) ne doit jamais multiplier la consommation, sinon une vie rejouée se déséquilibre.
- **Compagnonnage (0.7.1)** : `checkCompagnon` (appelé par `tick` après `lifeTick`) forme la paire une seule fois par vie (`life.comp`) ; l'Héritage ×k est appliqué dans `endLife`. Paires naturelles (Colporteur, Notaire) ×1,2, autres ×1,3 (`COMPAGNON_LEGACY*`, `data.ts`). Le boost de l'Écho passe par `echoActMult` (production seule). Les profils du simulateur **ne visent pas de paire** : les campagnes `sim:guard` mesurent l'effet sur un joueur qui ne s'en sert pas ; l'effet de la visée se mesure avec `lab/balance/compagnonnage/reel.ts`. Toucher aux rendements ou à `VOCATION_SHARE` : remesurer C5.
- **Sauvegardes** : ajouter un champ = le rendre optionnel ou le compléter dans `migrate()` (`save.ts`). L'import refuse une sauvegarde injouable (`isPlayable`), la sauvegarde locale n'est jamais écartée.
- `state.lastTick` n'est avancé que par `tick` : ne pas le toucher dans `save()` (sinon le temps passé onglet masqué est perdu).
- Les événements gardent l'ancienne règle de progression pour une fenêtre ouverte avant une mise à jour (`EventProgress.v`).
- Les données brutes de simulation (`lab/**/*.jsonl`) ne sont pas versionnées ; seuls les résumés le sont.

## 14. Équipe d'analyse (sous-agents d'audit)
Cinq agents dans `.claude/agents/` : `qa-engineer`, `game-designer`, `game-balancer`, `player-behavior-analyst`, `game-data-analyst`. Protocole commun et gabarit de rapport : `lab/PROTOCOLE.md`.

Pour une nouvelle campagne d'audit : créer `.claude/AUDIT_LOCK` (le hook `.claude/hooks/audit-lock.mjs` interdit alors toute écriture sur `src/`, `public/`, configs et GDD), lancer les agents en parallèle sur un dossier `audits/<date>/`, confronter les divergences, synthétiser, puis supprimer le verrou après validation du propriétaire.

## 15. Références de simulation actuelles (0.7.1 « Compagnonnage », 2026-11-26)
- 0.7.2 (Crypte à 3 niveaux) : `V072-crypte3-sans`, `V072-crypte3-avec`, `V072-crypte3-dt01` (références V071-ref-*). 0.7.1 : `V071-comp-sans`, `V071-comp-avec`, `V071-comp-dt01` (mêmes commandes que les V07-lot-*, `lab/campaigns/CAMPAIGNS.md`) ; résumés dans `lab/baselines/`. Les références V07 restent valables pour comparer la 0.7.

### 0.7 « La Vie active »

- Sans événements : `V07-lot-sans` (8 profils × 200 graines × 6 h, dt 0,5).
- Avec événements : `V07-lot-avec` (4 profils dont `evenementiel`). Pas fin : `V07-lot-dt01` (4 profils × 100 graines, dt 0,1).
- Résumés figés dans `lab/baselines/`. Les `runs.jsonl` nécessaires à `sim:guard` se régénèrent avec la commande consignée dans `CAMPAIGNS.md`. Les références T05-lot-* (0.5 et 0.6) ne correspondent plus au jeu (Échos affaiblis, consommation proportionnelle).
- Refacto « vie active » : `lab/design/REFACTO-vie-active.md` (décisions), `lab/balance/vie-active/RESULTATS.md` (variantes, critères). Indicateurs de décision : `lab/balance/vie-active/mesure.ts` (part du héros, débit actif / hors ligne).
- Simplification de la 0.5 : `lab/balance/simplif/RESULTATS.md` (compensation des rendements) ; inventaire des seuils et remplacements : `lab/design/SEUILS-inventaire.md` (§ 4 : mesures à lancer, § 5 : places réservées au contenu futur). Destin : `lab/balance/commande/resultats.md`.
- Indicateurs de rareté des traits : `node lab/balance/evo/kpi.mjs <runs.jsonl>` ; résultats du lot : `lab/balance/evo/RESULTATS.md`.

Points ouverts (fin de l'audit du 2026-11-14) : `audits/2026-11-14/SYNTHESE.md`, § 10.

Compagnonnage livré en 0.7.1 (`lab/design/BACKLOG-compagnonnage.md`, calibrage `lab/balance/compagnonnage/RESULTATS.md`). Chantier ouvert : **Récolter**, vocation AFK et dominante (`lab/design/CHANTIER-recolter.md`, aucune piste retenue).
