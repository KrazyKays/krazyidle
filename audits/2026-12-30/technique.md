# Audit technique — 2026-12-30 (version 0.7.3, commit f196ea6)

Périmètre : code (`src/`), mise en page, sauvegarde, hors ligne, performance, sécurité, accessibilité, CI et dépendances. L'équilibrage n'est pas couvert. Gabarit allégé de `lab/PROTOCOLE.md` ; étiquettes [MESURÉ] (sonde Playwright sous Chromium ou script Node) et [CODE] (lecture seule).

## 1. Résumé

Base saine : 254 tests verts, 0 vulnérabilité npm, 60 FPS avec un processeur ralenti 4 fois, pas de fuite mémoire, pas d'injection trouvée. **AT-01 et AT-02 sont corrigés en 0.7.4.** Les risques restants se concentrent sur le démarrage et la sauvegarde (AT-03 à AT-06).

| ID | Constat | Priorité | État |
|---|---|---|---|
| AT-01 | La page change de largeur en pause et selon l'onglet | Élevée | Corrigé (0.7.4) |
| AT-02 | En pause, l'âge se casse sur 3 lignes et pousse les activités | Moyenne | Corrigé (0.7.4) |
| AT-03 | Une sauvegarde illisible est écrasée sans copie de secours | Élevée | Ouvert |
| AT-04 | Une seule erreur JS fige tout le jeu | Élevée | Ouvert |
| AT-05 | Pas jouable hors ligne après la première visite | Élevée | Ouvert |
| AT-06 | Un lien de mariage abîmé bloque le lancement | Moyenne | Ouvert |
| AT-07 | Grand marché : dot payée le double du prix affiché | Élevée | Ouvert |
| AT-08 | Deux onglets ouverts s'écrasent mutuellement | Moyenne | Ouvert |
| AT-09 | L'import accepte des sauvegardes qui plantent | Moyenne | Ouvert |
| AT-10 | Ancien nom de maison dans la Vie après un renommage | Moyenne | Ouvert |
| AT-11 | La jauge de Vocation reste affichée quand elle devrait disparaître | Faible | Ouvert |
| AT-12 | Clavier : Espace et chiffres détournés | Moyenne | Ouvert |
| AT-13 | Le cache hors ligne ne se vide jamais et peut garder une page d'erreur | Faible | Ouvert |
| AT-14 | Zones tactiles sous 44 px | Moyenne | Ouvert |
| AT-15 | Contraste insuffisant du thème Parchemin | Faible | Ouvert |
| AT-16 | La pause décale encore les activités vers le bas | Faible | Ouvert, choix de design |
| AT-17 | Entretien : CSS inutilisé, chiffre périmé, versions mineures | Facultative | Ouvert |

## 2. Constats

### AT-01 Largeur de page instable — corrigé
- **Preuve** [MESURÉ] iPhone 15 : 393 px en jeu, 323 px en pause, 363 px dans Maison. Tablette 768 px : de 363 à 768 px selon l'écran. À 320 px, rien de visible.
- **Cause** : `#app` est une colonne flex et `.layout` avait `margin: 0 auto`. Des marges automatiques annulent l'étirement : la page prenait la largeur de son contenu.
- **Correction** : `width: 100%` sur `.layout`. Test : `tests/e2e/demarrage.spec.ts`, « la page garde la même largeur… », rouge avant et vert après.

### AT-02 Âge cassé sur plusieurs lignes en pause — corrigé
- **Preuve** [MESURÉ] avec le bouton « +30 s », l'en-tête du sablier passait de 66 à 143 px. Il fait 82 px après correction. Même test e2e, rouge avant.
- **Correction** : l'âge garde sa ligne, les boutons s'empilent.

### AT-03 Sauvegarde illisible écrasée
- **Preuve** [MESURÉ] avec un JSON tronqué dans `echos-de-lignee-save`, le jeu ouvre la cérémonie comme pour un nouveau joueur, puis la fondation remplace l'ancienne donnée. `loadLocal` renvoie `null` aussi bien pour « rien » que pour « illisible », y compris si `migrate` lève une erreur (`src/engine/save.ts`).
- **Impact** : une erreur dans une future migration effacerait la partie sans recours. Peu probable, mais irréversible.
- **Correction proposée** : copier le texte brut sous une clé `krazyidle-…` avant de repartir de zéro, et le signaler au joueur.

### AT-04 Une erreur fige le jeu
- **Preuve** [MESURÉ] avec une vocation inconnue dans la sauvegarde, une exception d'affichage arrête la simulation (0 s de jeu écoulée ensuite). `requestAnimationFrame(loop)` est appelé en dernier dans `loop` (`src/main.ts`) : si `tick` ou `frame` lève une erreur, la boucle ne repart pas.
- **Correction proposée** : programmer la trame suivante en début de boucle, et vérifier que `?debug=1` ne se noie pas sous les erreurs répétées (il en garde 8, puis compte).

### AT-05 Hors ligne impossible après une seule visite
- **Preuve** [MESURÉ] après la première visite, le cache ne contient que la page, le manifest et l'icône. Une relance hors ligne donne un écran sans jeu. Après une deuxième visite en ligne, le hors ligne fonctionne.
- **Cause** : le service worker s'installe après le chargement du JS et du CSS, qu'il ne voit donc pas passer.
- **Correction proposée** : à l'installation, lire `index.html` et mettre en cache les fichiers `assets/` qu'il référence. Ajouter un test e2e hors ligne.

### AT-06 Lien de mariage abîmé
- **Preuve** [MESURÉ] ouvrir `#mariage=%` avec une partie existante : `decodeURIComponent` lève une erreur dans `handleDeepLink` (`src/ui/app.ts`), appelé avant le démarrage de la boucle. L'initialisation s'arrête. Recharger suffit, car l'adresse a déjà été nettoyée.
- **Correction proposée** : intercepter l'erreur et afficher « code illisible ».

### AT-07 Dot doublée pendant le Grand marché
- **Preuve** [MESURÉ] union avec le cadet d'un ami, 100 000 Or, pendant l'événement : 1 250 Or affichés, 2 500 prélevés. `acceptProposal` appelle `marry` sans l'heure (`src/engine/alliances.ts`) : la remise n'est pas appliquée au paiement. Les maisons du comté ne sont pas touchées.
- **Correction proposée** : passer `now` à `acceptProposal`. Le simulateur ne passe pas par ce chemin (à confirmer avant de se dispenser de campagne).

### AT-08 Deux onglets
- **Preuve** [MESURÉ] l'onglet resté ouvert réécrit sa partie par-dessus celle de l'autre : la dernière sauvegarde gagne, sans avertissement (toutes les 10 s).
- **Correction proposée** : écouter l'événement `storage`, et mettre en veille l'onglet le plus ancien.

### AT-09 Import trop permissif
- **Preuve** [MESURÉ] sont acceptés : trait inconnu, vocation inconnue, Héritage en texte, nom de maison nul, Écho sans traits. Au moins la vocation inconnue fige le jeu (AT-04).
- **Correction proposée** : compléter `isPlayable` avec les identifiants connus et les types des champs affichés. Ne concerne que les textes collés à la main.

### AT-10 Nom de maison périmé
- **Preuve** [MESURÉ] après « Renommer », la barre du haut change mais la carte du héros garde l'ancien nom. `openRename` ne remet pas `sigLife` à zéro.
- **Correction proposée** : une ligne, comme dans `openCrest`.

### AT-11 Jauge de Vocation non masquée
- **Preuve** [MESURÉ] dans un état forcé (aucune vocation possible) : `hidden` est posé, mais `.voc-gauge { display: block }` l'emporte et 47 px restent affichés. En jeu, le dernier texte affiché peut donc rester alors qu'il est faux.
- **Correction proposée** : règle `[hidden] { display: none !important; }` globale, qui remplace aussi les trois exceptions existantes.

### AT-12 Clavier (ordinateur)
- **Preuve** [MESURÉ] Espace sur le bouton Paramètres met la vie en pause au lieu d'ouvrir la fenêtre ; les touches 1 à 5 changent d'activité derrière une fenêtre ouverte ; le focus n'entre pas dans les fenêtres.
- **Correction proposée** : ignorer les raccourcis si une fenêtre est ouverte ou si un bouton a le focus (Espace) ; utiliser l'élément natif `<dialog>`.

### AT-13 Cache du service worker
- **Preuve** [CODE] `CACHE` reste `0.2.1` d'une version à l'autre : les anciens JS et CSS (environ 210 Ko par version) s'accumulent. Une navigation en erreur (404, 500) est aussi enregistrée comme page hors ligne, faute de vérifier `res.ok`.
- **Correction proposée** : avec AT-05, supprimer les `assets/` que la page ne référence plus et tester `res.ok`.

### AT-14 Zones tactiles
- **Preuve** [MESURÉ] iPhone 15 : 🔒 et 🗑️ des Échos 30×30, Paramètres 36×36, frise de vie 10 px de haut, pastilles de traits 23 px, « Reprendre la vie » 27 px, boutons d'achat 34 px. La règle des 44 px ne vaut que pour les nouvelles commandes, mais 🗑️ (définitif, avec confirmation) touche presque 🔒.

### AT-15 Contraste du thème Parchemin
- **Preuve** [MESURÉ, calcul WCAG] or sur carte : 3,3 à 3,8 ; vert : 4,1 à 4,3. Le seuil est 4,5 pour un texte normal. Les 7 autres thèmes passent sur les couples testés.

### AT-16 Décalage vertical en pause
- **Preuve** [MESURÉ] sur iPhone 15, les activités descendent encore d'environ 100 px (164 px avant AT-02) : bouton « Reprendre la vie » dans la barre du haut (36 px), bandeau « Vie en pause » (52 px), boutons empilés (16 px). Dans l'onglet Vie, reprendre est donc proposé deux fois.
- **Correction proposée** : dans l'onglet Vie, masquer le bouton du haut et raccourcir le bandeau. À trancher par le propriétaire.

### AT-17 Entretien
- Une vingtaine de classes CSS sans usage dans `src/` (surtout `daily-*`, Destin du jour en réserve), un commentaire en double (`.county`).
- `AGENTS.md` annonce 54 Ko de JS gzip ; mesuré : 63 Ko (limite 100).
- Versions mineures disponibles : TypeScript 7.1, Vite 8.4, oxlint 1.100, Vitest 5.1.2. Rien d'urgent.
- `src/ui/app.ts` (1 502 lignes) concentre tous les écrans ; à découper seulement à l'occasion d'un chantier d'interface.

## 3. Points forts à préserver

- **Performance** [MESURÉ] partie de 250 générations, processeur ralenti 4 fois : 59 à 61 FPS, 6 à 9 ms de travail par image. Rattrapage de 24 h hors ligne : 0,3 s sous Node.
- **Mémoire** [MESURÉ] après 200 changements d'onglet : ni nœuds ni écouteurs accumulés.
- **Sécurité** [CODE] chaque `innerHTML` reçoit du SVG maison, et les couleurs importées sont filtrées. Les codes d'alliance sont bornés. Droits CI minimaux, actions officielles à jour.
- **Moteur** pur et déterministe, bien couvert. L'interface l'est peu : aucun des bogues ci-dessus n'était visible par les tests.

## 4. Ordre conseillé

1. **Protéger la partie** : AT-03, AT-04, AT-06, AT-09.
2. **Bogues visibles, corrections courtes** : AT-07, AT-10, AT-11.
3. **Hors ligne** : AT-05, AT-13.
4. **Confort** : AT-08, AT-12, AT-14, AT-15, AT-16.

## 5. Non vérifié

Safari iOS réel, FPS sur un vrai téléphone, lecteur d'écran, comportement avec Google Fonts lent ou bloqué, tests manuels de `tests/qa/e2e/`. Les sondes étaient jetables et ne sont pas versionnées.
