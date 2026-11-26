---
description: "Tâches d'implémentation de la gestion des clients"
---

# Tâches : gestion des clients

**Entrées** : `specs/001-gestion-clients/plan.md`, `spec.md`, `data-model.md`, `contracts/client-management.md`, `research.md` et `quickstart.md`.

**Format** : `- [ ] Tnnn [P?] [USn?] action et chemin`. `[P]` signifie que les tâches marquées peuvent être menées simultanément une fois leurs prérequis achevés, sans modifier les mêmes fichiers. Les tests de chaque groupe sont à écrire avant les comportements correspondants et à exécuter d'abord en échec.

## Phase 1 : initialisation

- [X] T001 Vérifier les dernières versions stables d'Angular CLI, Angular et TypeScript compatible ainsi que la compatibilité Node dans `specs/001-gestion-clients/research.md` ; consigner tout écart avec TypeScript stable avant l'installation.
- [X] T002 Initialiser avec Angular CLI un projet standalone avec routeur, npm et runner de tests dans `package.json`, `package-lock.json`, `angular.json` et `src/`, sans écraser les fichiers existants ; activer TypeScript strict et `strictTemplates` dans `tsconfig.json`.
- [X] T003 Configurer les scripts npm et la sélection explicite du mode réel ou simulé et de l'URL de l'API dans `package.json` et `src/app/app.config.ts`, sans repli automatique vers le mock.

## Phase 2 : fondations bloquantes

- [X] T004 [P] Écrire dans `src/app/features/clients/client-validation.spec.ts` les tests des bornes, caractères interdits, codes postaux avec zéro initial, situations et nombres d'enfants, ainsi que l'omission d'une ligne 2 vide.
- [X] T005 [P] Écrire dans `src/app/features/clients/client.service.spec.ts` les tests de décodage des réponses, des UUID invalides, des codes d'erreur et des résultats d'écriture indéterminés.
- [X] T006 Définir les types JSON plats et charges d'écriture dans `src/app/features/clients/client.model.ts` : `id` « Fourni normalement en sortie, mais non obligatoire dans le schéma ; vérifier son exploitabilité avant navigation ou écriture. Absent de la création. » ; `nom`, `prenom` « 2 à 50 caractères ; lettres ASCII, espace, virgule, point, apostrophe ou tiret. » ; `ligne1` « 2 à 50 caractères ; mêmes caractères et chiffres ASCII. » ; `ligne2` « Si présente, mêmes règles que `ligne1` ; omettre si vide, y compris pour supprimer l'ancienne ligne lors du PUT complet. » ; `codePostal` « Exactement cinq caractères parmi `A-Z` et `0-9` ; préserver les zéros initiaux. » ; `ville` « Mêmes règles que `nom`. » ; `situationFamiliale` « `CELIBATAIRE`, `MARIE`, `DIVORCE`, `VEUF`, `PACSE`. » ; `nombreEnfants` « 0 à 20 inclus ; toutes les combinaisons avec la situation sont autorisées. »
- [X] T007 Implémenter les validateurs réutilisables et la préparation des charges dans `src/app/features/clients/client-validation.ts` selon T006, sans vérification postale locale ; initiales uniquement à l'affichage.
- [X] T008 Définir dans `src/app/features/clients/client.service.ts` le contrat injectable des six opérations, les résultats typés et les erreurs distinctes 400, 401/403, 404, 409, 422, indisponibilité, réponse inexploitable et résultat d'écriture inconnu.
- [X] T009 Implémenter dans `src/app/features/clients/client.service.ts` les six appels HTTP et leurs statuts exacts selon `specs/001-gestion-clients/contracts/client-management.md` et `input/connaissance-client-api.yaml` ; vérifier les données entrantes, conserver les cartes sans UUID exploitable et ne jamais répéter automatiquement une écriture incertaine.
- [X] T010 Configurer l'injection du service choisi et le routeur dans `src/app/app.config.ts` et `src/app/app.routes.ts` ; fournir une URL explicite en mode réel et ne pas persister ses données.
- [X] T011 Créer l'en-tête français « Accueil Client », le conteneur responsive et les styles de focus visibles dans `src/app/app.component.ts` et `src/styles.css`, en suivant les maquettes de `input/`.

**Jalon** : les types, règles, contrat et infrastructure sont disponibles ; les tests des phases suivantes peuvent employer une implémentation de service contrôlée.

## Phase 3 : US1 — Consulter les clients (P1) 🎯

**Objectif** : afficher la liste et une fiche complète, avec des états explicites.

**Test indépendant** : avec un service contrôlé contenant plusieurs clients, ouvrir la liste puis une fiche, vérifier tous ses champs et le retour ; tester aussi liste vide, erreur et identifiant inexploitable. Le mode simulé complet est fourni par US5.

### Tests

- [X] T012 [P] [US1] Écrire dans `src/app/features/clients/client-list/client-list.component.spec.ts` les tests des cartes, initiales, liste vide, chargement, erreur avec nouvelle tentative et carte sans UUID accessible.
- [X] T013 [P] [US1] Écrire dans `src/app/features/clients/client-detail/client-detail.component.spec.ts` les tests du détail complet, ligne 2 absente, 404, réponse inexploitable et retour à la liste.

### Implémentation

- [X] T014 [P] [US1] Construire la liste et ses états dans `src/app/features/clients/client-list/client-list.component.ts`, `client-list.component.html` et `client-list.component.css` : cartes, action « Nouveau client », chargement, vide, erreur et nouvelle tentative ; expliquer l'accès désactivé si l'identifiant est invalide.
- [X] T015 [P] [US1] Construire le détail et ses états dans `src/app/features/clients/client-detail/client-detail.component.ts`, `client-detail.component.html` et `client-detail.component.css` : identité, initiales, adresse, situation et retour ; distinguer fiche introuvable et erreur ; garder « Modifier le nom » visible et désactivé avec explication accessible.
- [X] T016 [US1] Relier les routes liste et détail par UUID dans `src/app/app.routes.ts`, et vérifier le rendu français et responsive avec `input/maquette_accueil-client.png` et `input/maquette_detail-client.png`.

## Phase 4 : US2 — Créer un client (P1)

**Objectif** : créer une fiche valide et afficher uniquement les valeurs confirmées.

**Test indépendant** : avec une liste vide et un service contrôlé, créer une fiche valide, vérifier la fiche confirmée puis la retrouver dans la liste ; vérifier également les refus et l'abandon.

### Tests

- [X] T017 [P] [US2] Écrire dans `src/app/features/clients/client-create/client-create.component.spec.ts` les tests de formulaire, zéro enfant, validation, double soumission, refus, réponse incomplète et résultat inconnu avec saisie conservée.
- [X] T018 [P] [US2] Écrire dans `src/app/features/clients/unsaved-changes.spec.ts` les tests de comparaison à la valeur initiale, d'annulation et de navigation acceptées ou refusées, et d'activation conditionnelle de `beforeunload`.

### Implémentation

- [X] T019 [P] [US2] Implémenter la protection réutilisable des changements restants dans `src/app/features/clients/unsaved-changes.ts` : comparaison à l'état initial ou enregistré, confirmation d'annulation/navigation, `beforeunload` uniquement si nécessaire et conservation de la saisie en cas de refus.
- [X] T020 [P] [US2] Construire le formulaire réactif typé dans `src/app/features/clients/client-create/client-create.component.ts`, `client-create.component.html` et `client-create.component.css` : champs du modèle, zéro enfant, erreurs accessibles, bouton invalide ou en cours désactivé et aucune écriture à l'annulation.
- [X] T021 [US2] Brancher création, protection et route dans `src/app/features/clients/client-create/client-create.component.ts` et `src/app/app.routes.ts` : utiliser uniquement la fiche confirmée, préserver la saisie en cas d'erreur, proposer une consultation avant nouvelle tentative si résultat inconnu ou réponse incomplète.

## Phase 5 : US3 — Modifier l'adresse ou la situation familiale (P1)

**Objectif** : modifier séparément les deux groupes de champs sans altérer les autres.

**Test indépendant** : avec une fiche et un service contrôlés, modifier successivement adresse et situation, rouvrir la fiche et vérifier les valeurs confirmées et les champs inchangés ; essayer annulation, validation et refus 422.

### Tests

- [X] T022 [P] [US3] Écrire dans `src/app/features/clients/client-detail/client-address-dialog.component.spec.ts` les tests d'adresse préremplie, suppression de ligne 2, refus 422, résultat inconnu, conservation des saisies et protection contre la double soumission.
- [X] T023 [P] [US3] Écrire dans `src/app/features/clients/client-detail/client-situation-dialog.component.spec.ts` les tests de situation préremplie, bornes enfants, envoi conjoint, annulation et refus sans faux succès.
- [X] T024 [P] [US3] Écrire dans `src/app/features/clients/client-detail/client-dialog-accessibility.spec.ts` les tests de focus initial, confinement et restitution ainsi que les confirmations d'abandon des deux fenêtres.

### Implémentation

- [X] T025 [P] [US3] Construire la fenêtre d'adresse dans `src/app/features/clients/client-detail/client-address-dialog.component.ts`, `client-address-dialog.component.html` et `client-address-dialog.component.css` avec formulaires typés et validateurs partagés ; transmettre un remplacement complet avec ligne 2 omise si vide.
- [X] T026 [P] [US3] Construire la fenêtre de situation dans `src/app/features/clients/client-detail/client-situation-dialog.component.ts`, `client-situation-dialog.component.html` et `client-situation-dialog.component.css` ; transmettre ensemble situation et nombre d'enfants validés.
- [X] T027 [US3] Intégrer les deux fenêtres natives accessibles, la protection de T019 et les appels PUT dans `src/app/features/clients/client-detail/client-detail.component.ts` et `client-detail.component.html` : confirmation d'abandon, focus, envoi unique, saisies conservées, erreur 404/422 et consultation avant réessai incertain ; actualiser la fiche uniquement depuis la réponse complète confirmée.

## Phase 6 : US5 — Valider les parcours sans backend (P1)

**Objectif** : fournir les six opérations simulées persistantes et des scénarios reproductibles, sans requête backend.

**Test indépendant** : tester les six opérations directement sur le service simulé, y compris rechargement, réinitialisation et erreur à usage unique ; avec US1–US3 et US4 intégrées, rejouer les six parcours à l'écran sans backend.

### Tests

- [X] T028 [P] [US5] Écrire dans `src/app/features/clients/client-mock.service.spec.ts` les tests des six opérations, UUID distincts, données fictives, mutations, rechargement même onglet et réinitialisation déterministe.
- [X] T029 [P] [US5] Écrire dans `src/app/features/clients/client-mock-errors.spec.ts` les tests des erreurs pertinentes par opération, consommation unique avant mutation, réponse incomplète, résultat inconnu et erreurs ou corruption de `sessionStorage`.
- [X] T030 [P] [US5] Écrire dans `src/app/features/clients/client-list/mock-controls.component.spec.ts` les tests des commandes visibles uniquement en mode mock, sélection d'erreur pertinente et réinitialisation du jeu et du scénario.

### Implémentation

- [X] T031 [US5] Implémenter les six opérations et un jeu fictif fixe dans `src/app/features/clients/client-mock.service.ts` : mêmes structures et statuts que le contrat, UUID distincts, copies des données et persistance `sessionStorage` par onglet sans données réelles.
- [X] T032 [US5] Ajouter dans `src/app/features/clients/client-mock.service.ts` un seul scénario armé par opération cible, consommé une fois avant mutation, les erreurs 400, 401/403, 404, 409, 422 et indisponibilité pertinentes, réponses incomplètes et écritures inconnues ; signaler les erreurs ou corruptions du stockage et réinitialiser données et scénario.
- [X] T033 [P] [US5] Construire les commandes de sélection d'opération et d'erreur pertinente et de réinitialisation dans `src/app/features/clients/client-list/mock-controls.component.ts`, `mock-controls.component.html` et `mock-controls.component.css`, avec messages accessibles sur les erreurs de stockage.
- [X] T034 [US5] Brancher le service simulé par sélection explicite dans `src/app/app.config.ts` et ses commandes uniquement en mode mock dans `src/app/features/clients/client-list/client-list.component.ts` et `client-list.component.html` ; ne jamais émettre d'appel backend en mode mock ni basculer depuis le mode réel.

## Phase 7 : US4 — Supprimer un client (P2)

**Objectif** : supprimer après confirmation explicite, sans annoncer de succès prématuré.

**Test indépendant** : avec une fiche existante, annuler une suppression puis confirmer une seconde ; vérifier la fiche inchangée après annulation, puis son absence de la liste et le message après succès.

### Tests

- [X] T035 [P] [US4] Écrire dans `src/app/features/clients/client-detail/client-delete-dialog.component.spec.ts` les tests de confirmation identifiant le client, annulation sans requête, envoi unique, refus et résultat inconnu sans faux succès.
- [X] T036 [P] [US4] Écrire dans `src/app/features/clients/client-detail/client-delete-flow.spec.ts` les tests de retour à la liste actualisée après succès et de focus initial, confinement et restitution à la fermeture.

### Implémentation

- [X] T037 [US4] Construire la confirmation native accessible dans `src/app/features/clients/client-detail/client-delete-dialog.component.ts`, `client-delete-dialog.component.html` et `client-delete-dialog.component.css` ; identifier le client, avertir de l'irréversibilité et ne rien envoyer en cas d'annulation.
- [X] T038 [US4] Intégrer la suppression et ses états dans `src/app/features/clients/client-detail/client-detail.component.ts` et `client-detail.component.html` : attendre le 200, empêcher le double envoi, distinguer refus et résultat inconnu, proposer une vérification puis revenir à la liste actualisée avec message uniquement après confirmation.

## Phase 8 : finition et validation transversale

- [X] T039 [P] Mettre à jour `README.md` avec les versions retenues, les commandes npm, la configuration explicite réel/mock, l'URL API, les limites de `beforeunload`, de `sessionStorage` et l'absence de garantie CORS ou d'authentification.
- [X] T040 Exécuter `npm run build` et `npm test -- --watch=false` selon `specs/001-gestion-clients/quickstart.md` ; corriger les échecs liés aux tâches et consigner les commandes et résultats dans ce guide.
- [X] T041 Exécuter les scénarios de `specs/001-gestion-clients/quickstart.md` : six opérations sans backend, erreurs à usage unique, stockage, limites de champs, identifiant manquant, sorties de formulaire, clavier et écran étroit ; consigner les résultats et les limites observées dans ce guide.
- [ ] T042 Organiser lors de la conférence DevFest du vendredi un sondage à main levée auprès de la salle en quatre questions (design, fluidité, messages d'erreur du front, accessibilité), dont seule la compréhension des messages d'erreur relève d'un critère (SC-006) ; consigner après la séance dans `specs/001-gestion-clients/quickstart.md` les effectifs approximatifs, les réponses et les limites, sans présumer la réussite.
- [ ] T043 Organiser et consigner séparément dans `specs/001-gestion-clients/quickstart.md` la mesure de SC-002 : avec au moins cinq personnes représentatives, mesurer la création puis la consultation d'une fiche sans aide en moins de trois minutes ; enregistrer effectifs et échecs, sans présumer que le seuil de 80 % est atteint.

## Dépendances et ordre d'exécution

- Phase 1 → Phase 2. T004/T005 précèdent leurs implémentations ; T006 → T007 et T008 → T009 → T010. T011 est indépendant des règles métier après T002.
- US1, US2, US3 et le service US5 peuvent commencer après les fondations avec des services contrôlés ; US2 utilise la route et les vues d'US1 ; US3 utilise la fiche d'US1 et la protection T019 d'US2. Coordonner les modifications des fichiers communs plutôt que les éditer simultanément.
- US5 est P1 malgré sa numérotation : son service T031–T032 peut être développé indépendamment des vues après les fondations ; T033–T034 nécessitent la liste d'US1. Il permet la validation des autres histoires sans backend.
- US4 nécessite la fiche d'US1 ; sa validation complète sans backend utilise US5. La validation intégrale à l'écran d'US5 nécessite US1, US2, US3 et US4 ; le service US5 reste testable indépendamment avant US4.
- US1 → US2 → US3 ; US1 → US4 ; fondations → service US5 → intégration US5 ; US1–US5 → validation transversale. Il ne s'agit pas d'une dépendance circulaire : seule la validation intégrale d'US5 attend US4.
- Dans chaque histoire, écrire d'abord les tests puis les implémentations concernées ; T039 peut commencer après T003, tandis que T040–T043 suivent les implémentations nécessaires.

## Exemples de parallélisation

- **US1** : T012 et T013, puis T014 et T015, sur des fichiers distincts ; T016 ensuite.
- **US2** : T017 et T018, puis T019 et T020 ; T021 après les deux.
- **US3** : T022, T023 et T024, puis T025 et T026 ; T027 après les fenêtres et T019.
- **US5** : T028, T029 et T030 ; T033 peut être réalisé en parallèle de T031–T032 après les fondations ; T034 après les deux et T014.
- **US4** : T035 et T036 ; T037 puis T038 après la fiche US1.

## Stratégie de livraison

1. Réaliser les phases 1 et 2, puis US1 et valider sa consultation avec un service contrôlé : MVP de consultation.
2. Ajouter US2 et US3 et valider indépendamment chaque incrément ; développer US5 dès que les fondations sont prêtes pour disposer rapidement du mode hors backend.
3. Ajouter US4, puis exécuter les six parcours et scénarios en mode mock ; terminer par les contrôles de compilation, d'accessibilité et les mesures utilisateurs.
