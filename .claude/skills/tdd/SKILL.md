---
name: tdd
description: Développement piloté par les tests (rouge → vert) pour la logique de jeu de src/engine/. À utiliser pour toute règle de jeu non triviale (production, Échos, succession, génétique, événements, sauvegarde/migration) et pour verrouiller un bug corrigé.
---

Adapté de `tdd` de Matt Pocock (voir `.claude/CREDITS.md`). Exemples : [tests.md](tests.md).

## Un bon test
Il vérifie un **comportement** via l'interface publique d'un module de `src/engine/`, pas son implémentation. Il se lit comme la règle du jeu : « une vie dure 60 s par défaut ». Il survit à une réécriture interne.

## Où tester : les points d'entrée
Tester seulement aux interfaces publiques des modules de `src/engine/` (moteur déterministe, sans DOM) et des modules purs de `src/ui/` (`nav.ts`, `tuto.ts`, `rapport.ts`). Ne pas tester le DOM en unitaire : le rendu est couvert par Playwright.
Régression d'une correction : `tests/qa/regressions.test.ts`. Règle chiffrée du GDD : `tests/qa/gdd.test.ts`.
Le propriétaire ne code pas sur ce projet : choisir soi-même les points d'entrée testés et les lister en une ligne chacun dans la PR (ce que le test attrape, ce qu'il rate).

## Anti-patterns
- **Couplé à l'implémentation** : mock de modules internes, test de fonctions privées. Indice : le test casse au refactor alors que le comportement n'a pas changé.
- **Tautologique** : la valeur attendue est recalculée comme le code le fait. L'attendu vient d'une source indépendante : un littéral, un exemple chiffré du GDD, `src/engine/data.ts` lu comme spec.
- **Mock qui ment** : ne mocker que les frontières (temps, hasard, `localStorage`), avec un comportement réaliste. Le hasard passe par `Rng` (`src/engine/rng.ts`) avec graine.
- **Tranches horizontales** : tous les tests puis tout le code. Faire au contraire des tranches verticales : un test → le code minimal → recommencer.

## Règles de la boucle
- Rouge avant vert : test qui échoue d'abord, puis juste assez de code.
- Une tranche à la fois.
- Le refactoring n'est pas dans la boucle : il vient à la relecture (`code-review`).
