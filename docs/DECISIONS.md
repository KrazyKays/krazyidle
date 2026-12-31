# Décisions

Une ligne par décision non triviale : `AAAA-MM-JJ — décision — raison`. Les règles de jeu en vigueur sont dans `docs/GAME_DESIGN.md` ; l'historique d'équilibrage est dans `lab/CHANGELOG-EQUILIBRAGE.md`.

- 2026-12-25 — Méthode de travail reprise de KrazyKays/krazyspell (skills, personas, règle, hook, permissions, AGENTS.md, CI) — même façon de travailler sur tous les jeux ; `CLAUDE.md` renvoie désormais à `AGENTS.md`, provenance dans `.claude/CREDITS.md`.
- 2026-12-25 — Livraison automatique par `/livrer` à la fin de chaque développement demandé — le propriétaire ne passe pas par GitHub ; aucun merge si une vérification échoue.
- 2026-12-25 — Persona de conseil nommé `game-designer-conseil` — `game-designer` est déjà l'agent d'audit, qui écrit des rapports.
- 2026-12-25 — oxlint au lieu d'ESLint, sans Prettier — typescript-eslint n'accepte pas TypeScript 7 ; un formateur réécrirait 45 fichiers sans bénéfice pour le jeu.
- 2026-12-25 — `docs/GAME_DESIGN.md` reste le GDD (pas de `docs/GDD.md`) — tests, hook d'audit et agents s'y réfèrent.
- 2026-12-25 — Le service worker ne supprime que les caches `echos-de-lignee-*` — l'origine krazykays.github.io est partagée avec d'autres jeux.
- 2026-12-25 — Symboles du blason repris de game-icons.net (CC BY 3.0), choisis un à un par le propriétaire sur planche ; Croissant d'origine gardé — les dessins maison ne plaisaient pas ; crédit obligatoire dans les Paramètres, clés emoji inchangées pour les sauvegardes et les codes.
- 2026-12-30 — Prochain objectif affiché en permanence dans la Vie, sans attendre que le joueur ouvre l'Héritage (revient sur l'absence de jauge d'épargne, R12) — en achetant au moins cher, Alliances arrive vers 2 h 10 contre 29 min en épargnant [SIMULÉ] : rien ne disait qu'il fallait épargner.
- 2026-12-31 — Prototype des Serments en ligne (`public/prototypes/serments.html`, jetable) : un vœu à chaque naissance rend-il les vies différentes et le choix de l'héritier intéressant ? — verdict du propriétaire attendu ; première version écartée au simulateur, car tenir un vœu ne dépendait pas de l'enfant choisi (5,13 contre 5,08 ⚜️ par vie) ; après réglage, lire les deux cartes rapporte 5,35 contre 4,52 [SIMULÉ, robots du prototype].
