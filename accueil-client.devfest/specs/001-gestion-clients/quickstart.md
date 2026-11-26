# Guide de validation : gestion des clients

Le [contrat d'interface](./contracts/client-management.md) et le [modèle](./data-model.md) précisent les résultats attendus.

## Prérequis et lancement

Depuis la racine du projet `accueil-client/`, utiliser un Node compatible avec Angular 22 et npm :

```sh
npm ci
npm run build
npm run build:real
npm test -- --watch=false
npx playwright install chromium --only-shell
npm run test:browser
npm run start:mock
```

Ouvrir l'adresse affichée par le serveur et confirmer dans l'onglet Réseau qu'aucune requête au backend n'est émise. Pour le mode réel, modifier l'URL dans `src/app/data-source.real.config.ts`, puis utiliser `npm run start:real` ; ne pas supposer que le backend ou CORS sont disponibles.

## Parcours fonctionnels

1. Réinitialiser le jeu simulé ; vérifier la liste, ouvrir une fiche et contrôler tous ses champs, puis revenir à la liste.
2. Créer une fiche valide avec zéro enfant et un code postal commençant par zéro ; confirmer que la réponse affichée et la liste correspondent. Vérifier aussi la liste vide et sa commande de création.
3. Modifier l'adresse, notamment supprimer une ligne 2 existante ; vérifier qu'identité et situation restent intactes. Modifier la situation et les enfants ; vérifier que l'adresse reste intacte, puis recharger et rouvrir la fiche.
4. Annuler une suppression, puis la confirmer ; vérifier sa disparition et le message de succès. Réinitialiser et retrouver les données initiales, y compris après rechargement dans le même onglet.
5. Tester les bornes 2 et 50 caractères, les valeurs hors bornes et caractères interdits, les codes postaux valides et invalides, les cinq situations et les enfants 0, 20, -1, 21 et non entiers. Aucune saisie invalide ne doit être envoyée.
6. Armer successivement les erreurs pertinentes de validation, accès, conflit, absence, adresse 422 et indisponibilité. Vérifier leurs messages, l'absence de faux succès et la conservation des saisies ; une deuxième opération ciblée ne reproduit pas l'erreur sans nouvel armement. Tester également une réponse sans identifiant, une erreur de liste et une écriture au résultat inconnu.
7. Modifier un formulaire, puis essayer annulation, navigation, rechargement et fermeture : refuser l'abandon conserve la saisie ; confirmer quitte sans écriture. Remettre les valeurs initiales et vérifier l'absence de confirmation inutile. Tester le dialogue navigateur sur les navigateurs cibles, en tenant compte des limites de `beforeunload`.
8. Au clavier uniquement, parcourir création, détail, modifications et suppression ; contrôler libellés, focus initial et confinement dans les fenêtres, restitution du focus, action désactivée pour le nom et explication associée. Répéter sur écran étroit et vérifier qu'aucune action n'est masquée.

Les tests automatisés couvrent notamment les six opérations, validation des bornes, suppression de ligne 2, erreurs à usage unique, stockage et réinitialisation, identifiants incomplets, soumissions concurrentes et protection des formulaires. Le résultat de compilation et des tests doit être enregistré, sans remplacer la validation manuelle.

## Résultats du 2026-11-24

- Node 22.22.3 et npm 10.9.8 : `npm run build` et `npm run build:real` réussis.
- `npm test -- --watch=false` : 86 tests réussis, 3 tests de navigateur ignorés par le runner Node ; `npm run test:browser` : ces 3 tests réussis dans Chromium.
- En mode simulé, les six opérations ont été exécutées dans Chromium : création avec `01234` et zéro enfant, consultation, remplacement d'adresse avec suppression de ligne 2, modification de situation, suppression annulée puis confirmée, retour et réinitialisation. Le contrôle réseau du parcours n'a observé aucune requête backend.
- Les scénarios de validation, accès, conflit, absence, adresse 422, indisponibilité, réponse incomplète et écriture inconnue ont été vérifiés par tests automatisés et/ou dans l'interface. Les erreurs sont consommées une fois ; les saisies restent présentes après refus ou résultat inconnu.
- La persistance après rechargement, la liste vide et sa commande de création, la restauration du jeu, une carte sans identifiant et sa désactivation ont été vérifiées. Les erreurs et corruptions de stockage sont couvertes par les tests automatisés.
- 53 contrôles de saisie aux bornes et hors bornes ont réussi sur le formulaire à 360 px. Le parcours création, deux modifications, annulation et suppression a été parcouru au clavier ; les trois modales ont été testées en Chromium pour le focus initial, son confinement et sa restitution.
- Le refus de navigation interne et le refus de rechargement conservent la saisie. Dans Chromium headless, le refus de fermeture a conservé la saisie lorsqu'un autre onglet était ouvert ; la fermeture du dernier onglet n'a pas déclenché de dialogue dans cet environnement. Les limites de `beforeunload` restent applicables et les autres navigateurs cibles n'ont pas été vérifiés.

## Mesures utilisateurs

La spécification fixe un seuil de 80 % séparément pour SC-002 et SC-006. Les mesures ci-dessous sont distinctes et ne sont pas présumées atteintes avant leur réalisation.

### SC-006 : sondage en conférence

L'essai est à organiser en séance lors de la conférence DevFest du vendredi, avec la salle comme panel. Présenter des messages d'erreur du front et leurs actions de correction, puis demander à main levée : « Les messages et les actions pour corriger vous ont-ils paru compréhensibles ? » Recueillir séparément les réponses « oui », « non » et les abstentions ou absences de réponse ; estimer également l'effectif total de la salle.

Après la séance, consigner les messages présentés, les effectifs approximatifs et la proportion estimée de réponses « oui » parmi les personnes présentes. Comparer cette estimation au seuil de 80 %, en précisant l'incertitude du comptage et la représentativité inconnue de la salle par rapport aux conseillers visés ; ne pas présenter cette estimation comme une validation certaine du critère si ces limites empêchent de conclure.

**Résultats** : séance non réalisée ; effectif, réponses et proportion non mesurés.

### Sondage en conférence : quatre angles

Le même sondage à main levée couvre quatre angles. Seule la question 3 mesure un critère de la spécification (SC-006) ; les questions 1, 2 et 4 sont des retours indicatifs, sans seuil ni critère d'acceptation, et ne valident aucun SC. Pour chaque question, montrer l'écran ou le parcours concerné, poser la question, puis recueillir séparément les mains levées pour « oui », pour « non » et les abstentions ; estimer l'effectif de la salle. Prévoir environ 30 secondes par question. Si le temps manque, conserver en priorité la question 3.

| # | Angle | Écran ou parcours montré | Question posée à la salle |
|---|---|---|---|
| 1 | Design | Liste des clients (cartes) | « À première vue, comprenez-vous ce que vous voyez ? » |
| 2 | Fluidité | Création d'une fiche, rejouée en direct sans commentaire | « Auriez-vous su faire sans qu'on vous l'explique ? » |
| 3 | Messages d'erreur (SC-006) | Une erreur provoquée, avec son message et son action de correction | « Les messages et les actions pour corriger vous ont-ils paru compréhensibles ? » |
| 4 | Accessibilité | Un bout de parcours au clavier, sans souris | « Avez-vous vu à tout moment où était le focus ? » |

Limites à consigner avec les résultats : le design est une préférence, pas une mesure ; observer la démonstration d'un autre ne mesure pas la fluidité ressentie ; le comptage à main levée est approximatif ; la salle est composée de professionnels de la technique et pas des conseillers visés.

| # | Oui (approx.) | Non (approx.) | Abstentions (approx.) | Effectif de la salle (approx.) |
|---|---|---|---|---|
| 1 | À mesurer | À mesurer | À mesurer | À mesurer |
| 2 | À mesurer | À mesurer | À mesurer | À mesurer |
| 3 | À mesurer | À mesurer | À mesurer | À mesurer |
| 4 | À mesurer | À mesurer | À mesurer | À mesurer |

**Résultats** : sondage non réalisé ; aucune réponse mesurée.

### SC-002 : essai distinct, hors séance

La création puis la consultation sans aide en moins de trois minutes ne seront pas mesurées pendant la conférence. Cet essai reste à organiser avec au moins cinq personnes représentatives des conseillers visés.

1. Prévoir un observateur, un chronomètre et un poste utilisant le mode simulé ; utiliser exclusivement des données fictives.
2. Pour chaque personne, réinitialiser le jeu simulé et partir de la liste. Fournir les mêmes données fictives valides et demander de créer la fiche, puis de la retrouver dans la liste et d'ouvrir son détail. Ne pas expliquer les actions à effectuer.
3. Chronométrer du début de la consigne à l'ouverture du détail retrouvé. Noter une réussite uniquement si les deux actions sont réalisées sans aide en strictement moins de 3 minutes ; noter sinon l'échec, sa cause et toute aide apportée.
4. Reporter les résultats sous des codes anonymes, sans nom ni autre donnée personnelle. Un abandon compte comme échec ; conserver tous les participants dans le dénominateur. Documenter les conditions particulières et les motifs d'échec.

| Participant | Création puis consultation sans aide, durée | SC-002 : réussite / échec et motif |
|---|---|---|
| P01 | À mesurer | À mesurer |
| P02 | À mesurer | À mesurer |
| P03 | À mesurer | À mesurer |
| P04 | À mesurer | À mesurer |
| P05 | À mesurer | À mesurer |

Ajouter une ligne par participant supplémentaire. Calculer `réussites / nombre total de participants × 100` : SC-002 est atteint si au moins cinq personnes représentatives ont participé et si la proportion est d'au moins 80 % ; avec cinq personnes, il faut au moins quatre réussites.

**Résultats** : essai non réalisé ; participants, réussites et échecs non mesurés. Après l'essai, consigner la date, les conditions, les effectifs, la proportion, les difficultés et la conclusion.
