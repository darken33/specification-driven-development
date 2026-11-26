# Spécification fonctionnelle : gestion des clients

**Branche** : `main` (aucune branche dédiée créée)

**Créée le** : 2026-11-24

**Statut** : Brouillon, à valider

**Demande** : Application frontend de gestion des clients couvrant toutes les opérations du contrat OpenAPI fourni, conforme aux maquettes et utilisable en test sans backend grâce à un mock.

## Clarifications

### Session 2026-11-24

- Q: Que doivent devenir les modifications du service simulé lorsque la page est rechargée ? → A: Elles sont conservées dans le même onglet jusqu'à sa fermeture ou à la réinitialisation.
- Q: Comment l'équipe de validation doit-elle choisir les erreurs simulées et réinitialiser les données ? → A: Par des commandes dans l'interface, visibles uniquement en mode simulé.
- Q: Combien de fois une erreur choisie dans le mode simulé doit-elle se produire ? → A: Une seule fois, à la prochaine opération concernée.
- Q: Que doit-il se passer lorsqu'un conseiller quitte un formulaire contenant des modifications non enregistrées ? → A: Une confirmation est demandée avant toute sortie, y compris l'annulation ou le rechargement.
- Q: Que doit afficher la liste lorsqu'un client renvoyé par le service n'a pas d'identifiant exploitable ? → A: Sa carte reste affichée, l'accès au détail est désactivé et le problème est signalé.

## Scénarios utilisateurs et tests

### Scénario 1 — Consulter les clients (P1)

Un conseiller consulte la liste des clients et ouvre la fiche d'un client pour en voir toutes les informations.

**Pourquoi cette priorité** : la consultation est le point d'entrée de tous les parcours de gestion.

**Test indépendant** : avec des clients déjà présents dans le jeu de test, ouvrir la liste puis une fiche et vérifier les informations affichées.

**Critères d'acceptation** :

1. **Étant donné** plusieurs clients, **quand** le conseiller ouvre l'accueil, **alors** chaque client apparaît dans une carte avec ses initiales, son nom, son prénom, son code postal, sa ville et une action « Voir le détail », désactivée et expliquée si son identifiant est inexploitable.
2. **Étant donné** une carte, **quand** il ouvre son détail, **alors** la fiche du client sélectionné affiche son identité, son adresse complète et sa situation familiale ; le retour à la liste est disponible.
3. **Étant donné** une liste vide, **quand** il ouvre l'accueil, **alors** un message indique qu'aucun client n'existe et l'action « Nouveau client » reste disponible.
4. **Étant donné** une fiche introuvable ou une erreur de chargement, **quand** il tente de la consulter, **alors** un message explicite et un moyen de revenir à la liste sont affichés, sans présenter une fiche vide comme valide.
5. **Étant donné** un client sans identifiant exploitable dans la réponse de liste, **quand** le conseiller consulte sa carte, **alors** ses informations disponibles restent affichées, l'accès au détail est désactivé et une explication accessible est présentée.

### Scénario 2 — Créer un client (P1)

Un conseiller enregistre une fiche complète afin de pouvoir la consulter et la gérer.

**Pourquoi cette priorité** : la création est essentielle pour alimenter la liste et gérer de nouveaux clients.

**Test indépendant** : depuis une liste vide, créer un client valide puis retrouver sa fiche dans la liste.

**Critères d'acceptation** :

1. **Étant donné** la liste, **quand** le conseiller choisit « Nouveau client », **alors** un formulaire présente les sections identité, adresse et situation familiale, avec zéro enfant par défaut.
2. **Étant donné** une saisie valide, **quand** il enregistre, **alors** la fiche créée est affichée avec les valeurs confirmées et apparaît lors du retour à la liste.
3. **Étant donné** un champ obligatoire vide ou une valeur invalide, **quand** il tente d'enregistrer, **alors** les champs concernés sont signalés et aucune création n'est demandée.
4. **Étant donné** un formulaire en cours de saisie, **quand** il annule et confirme l'abandon si des modifications ne sont pas enregistrées, **alors** il revient à la liste sans création.
5. **Étant donné** un refus ou une erreur de création, **quand** la réponse est reçue, **alors** la saisie est conservée et un message explicite permet de corriger ou de réessayer selon le cas.

### Scénario 3 — Modifier l'adresse ou la situation familiale (P1)

Un conseiller met à jour séparément l'adresse ou la situation familiale d'une fiche existante.

**Pourquoi cette priorité** : maintenir des informations client exactes est une fonction centrale de la gestion.

**Test indépendant** : à partir d'une fiche existante, modifier successivement l'adresse et la situation, puis vérifier les données après retour et réouverture.

**Critères d'acceptation** :

1. **Étant donné** une fiche, **quand** le conseiller choisit « Modifier l'adresse », **alors** une fenêtre préremplie présente les deux lignes, le code postal et la ville ; annuler, puis confirmer l'abandon si nécessaire, ferme la fenêtre sans modification.
2. **Étant donné** une adresse valide, **quand** il enregistre, **alors** l'adresse confirmée apparaît sur la fiche et l'identité ainsi que la situation restent inchangées.
3. **Étant donné** une fiche, **quand** il choisit « Modifier la situation », **alors** une fenêtre préremplie permet de modifier la situation familiale et le nombre d'enfants ; annuler, puis confirmer l'abandon si nécessaire, ne modifie rien.
4. **Étant donné** une situation valide, **quand** il enregistre, **alors** la situation confirmée apparaît sur la fiche et l'identité ainsi que l'adresse restent inchangées.
5. **Étant donné** un champ invalide ou un refus du service, **quand** il enregistre, **alors** les valeurs saisies restent disponibles, l'erreur est expliquée et aucune réussite n'est affichée. Une adresse refusée pour incohérence entre code postal et ville est signalée comme telle.

### Scénario 4 — Supprimer un client (P2)

Un conseiller peut supprimer définitivement une fiche après avoir confirmé son intention.

**Pourquoi cette priorité** : la suppression complète le cycle de vie tout en nécessitant une protection contre les erreurs.

**Test indépendant** : ouvrir une fiche existante, annuler une première suppression, puis la confirmer et vérifier son absence de la liste.

**Critères d'acceptation** :

1. **Étant donné** une fiche, **quand** le conseiller active la suppression, **alors** une fenêtre identifie le client et avertit que l'action est irréversible.
2. **Étant donné** la fenêtre de confirmation, **quand** il annule, **alors** la fiche reste inchangée et aucune suppression n'est demandée.
3. **Étant donné** la fenêtre de confirmation, **quand** il confirme et que la suppression réussit, **alors** il revient à la liste, où le client n'apparaît plus, et un message confirme l'action.
4. **Étant donné** une suppression refusée ou en échec, **quand** la réponse est reçue, **alors** un message explicite est affiché et aucune suppression réussie n'est annoncée.

### Scénario 5 — Valider les parcours sans backend (P1)

L'équipe de validation utilise un service simulé afin de vérifier les parcours et les erreurs même lorsque le backend est indisponible.

**Pourquoi cette priorité** : le backend est indisponible et la validation complète de la fonctionnalité en dépend.

**Test indépendant** : activer le mode simulé, exécuter création, consultation, modifications et suppression, puis provoquer les erreurs prévues sans connexion au backend.

**Critères d'acceptation** :

1. **Étant donné** le mode simulé activé, **quand** un client est créé, modifié ou supprimé, **alors** les consultations suivantes reflètent ces changements dans la même session, sans appel au backend.
2. **Étant donné** des données initiales maîtrisées, **quand** les tests sont réinitialisés, **alors** ils retrouvent le même état initial et peuvent être rejoués.
3. **Étant donné** un scénario d'erreur choisi par le testeur, **quand** une opération est exécutée, **alors** le service simulé permet de vérifier les états de validation, d'absence de client, de refus d'adresse et d'indisponibilité pertinents.
4. **Étant donné** des modifications effectuées en mode simulé, **quand** la page est rechargée dans le même onglet, **alors** ces modifications restent disponibles jusqu'à la fermeture de l'onglet ou à la réinitialisation.
5. **Étant donné** le mode simulé, **quand** le testeur utilise les commandes de l'interface, **alors** il peut choisir une erreur à simuler ou réinitialiser le jeu de données ; ces commandes ne sont pas visibles en mode réel.
6. **Étant donné** une erreur simulée sélectionnée, **quand** l'opération concernée est exécutée, **alors** l'erreur se produit une seule fois ; une nouvelle tentative ne reproduit pas cette erreur sans nouvelle sélection.

### Cas limites

- Une fiche supprimée ou devenue inaccessible entre la liste et son ouverture ou sa modification est signalée comme introuvable ; l'utilisateur peut revenir à la liste.
- Une erreur réseau ou une réponse inattendue pendant une écriture peut laisser son résultat inconnu : aucun succès ni échec définitif n'est présumé ; l'utilisateur est invité à vérifier l'état avant de réessayer.
- Une réponse sans identifiant exploitable ne permet pas de naviguer vers la fiche correspondante : l'erreur est signalée sans fabriquer d'identifiant ni annoncer un succès complet. Dans la liste, la carte reste visible mais son accès au détail est désactivé et expliqué.
- Un deuxième envoi de la même action est empêché pendant son traitement ; les états de chargement restent visibles.
- Une ligne 2 absente est omise de l'affichage ; la chaîne facultative vide n'est pas envoyée comme une ligne d'adresse valide.
- Une erreur de liste n'est pas présentée comme une liste vide ; une action de nouvelle tentative est proposée.
- Si l'utilisateur refuse de quitter un formulaire modifié, il reste dans le formulaire et les valeurs saisies sont conservées ; si aucune modification ne reste à enregistrer, aucune confirmation d'abandon n'est demandée.

## Exigences

### Exigences fonctionnelles

- **FR-001** : L'application DOIT présenter une interface en français reprenant les maquettes fournies : en-tête « Accueil Client », liste en cartes, formulaire de création, fiche détaillée et fenêtres de modification et de suppression. Les dispositions s'adaptent aux écrans étroits sans masquer de champs ni d'actions.
- **FR-002** : L'accueil DOIT afficher tous les clients retournés, ou un état de liste vide distinct d'une erreur ; chaque carte dont l'identifiant est exploitable DOIT permettre d'ouvrir la fiche correspondante. Une carte sans identifiant exploitable reste visible, mais son action d'accès au détail est désactivée et accompagnée d'une explication accessible.
- **FR-003** : La fiche DOIT afficher nom, prénom, initiales, ligne 1, ligne 2 si présente, code postal, ville, situation familiale et nombre d'enfants ; elle DOIT permettre le retour à la liste.
- **FR-004** : Le formulaire de création DOIT recueillir nom, prénom, ligne 1, ligne 2 facultative, code postal, ville, situation familiale et nombre d'enfants. L'enregistrement est indisponible tant que les valeurs requises ne sont pas valides ; les erreurs de saisie sont identifiées près des champs et accessibles.
- **FR-005** : Nom, prénom et ville DOIVENT contenir de 2 à 50 caractères parmi les lettres ASCII, espaces, virgules, points, apostrophes et tirets. Chaque ligne d'adresse renseignée DOIT contenir de 2 à 50 caractères parmi ces mêmes caractères et les chiffres. Le code postal DOIT comporter exactement cinq caractères, chiffres ou lettres majuscules ASCII, et être conservé comme texte, notamment pour les zéros initiaux.
- **FR-006** : La situation familiale DOIT être choisie parmi `CELIBATAIRE`, `MARIE`, `DIVORCE`, `VEUF` et `PACSE`. Le nombre d'enfants DOIT être un entier de 0 à 20 inclus ; toutes les combinaisons de ces valeurs sont autorisées.
- **FR-007** : La modification d'adresse DOIT être limitée à l'adresse et soumettre les champs obligatoires ligne 1, code postal et ville ainsi que la ligne 2 si renseignée. La suppression de la ligne 2 existante DOIT être possible.
- **FR-008** : La modification de situation DOIT être limitée à la situation familiale et au nombre d'enfants, transmis ensemble.
- **FR-009** : Les fenêtres de modification DOIVENT être préremplies, permettre l'annulation sans écriture et conserver les saisies lors d'une erreur. Après une réponse favorable, la fiche DOIT refléter les données confirmées par le service.
- **FR-010** : La suppression DOIT exiger une confirmation explicite identifiant le client et mentionnant son caractère irréversible ; l'annulation ne déclenche aucune suppression. Après succès, la liste est actualisée.
- **FR-011** : Les états de chargement, de validation, de conflit, de refus d'accès, d'absence de fiche, d'adresse refusée, d'indisponibilité et d'erreur inattendue DOIVENT être distingués lorsqu'ils surviennent, avec un message compréhensible et une action appropriée. Les détails techniques et données personnelles non nécessaires ne sont pas exposés dans les messages.
- **FR-012** : Les actions DOIVENT être utilisables au clavier ; les contrôles ont un libellé accessible, le focus est visible et les fenêtres modales reçoivent le focus, le retiennent pendant leur ouverture et le rendent à l'action d'origine à leur fermeture.
- **FR-013** : L'application DOIT utiliser les six opérations du contrat ci-dessous dans les parcours correspondants, sans inventer d'opération de modification du nom :

  | Parcours | Opération du contrat |
  | --- | --- |
  | Liste | `GET /v1/connaissance-clients` |
  | Création | `POST /v1/connaissance-clients` |
  | Détail | `GET /v1/connaissance-clients/{id}` |
  | Suppression | `DELETE /v1/connaissance-clients/{id}` |
  | Modification d'adresse | `PUT /v1/connaissance-clients/{id}/adresse` |
  | Modification de situation | `PUT /v1/connaissance-clients/{id}/situation` |

- **FR-014** : Le bouton « Modifier le nom » de la maquette DOIT rester visible mais désactivé et accompagné d'une explication accessible indiquant que la modification de l'identité n'est pas disponible. Il ne DOIT déclencher aucune écriture tant qu'une opération dédiée n'est pas définie.
- **FR-015** : Un mode de test explicitement sélectionné DOIT fournir un mock couvrant les six opérations, les structures de données, les codes de succès et les erreurs pertinentes du contrat. Il DOIT générer des identifiants distincts, préserver les modifications après rechargement dans le même onglet jusqu'à sa fermeture ou à la réinitialisation, et permettre la réinitialisation d'un jeu de données déterministe et la simulation contrôlée des erreurs au moyen de commandes de l'interface visibles uniquement en mode simulé. Chaque erreur sélectionnée ne se produit qu'à la prochaine opération concernée ; elle doit être sélectionnée à nouveau pour se reproduire. Le mock ne DOIT jamais être activé silencieusement en remplacement d'un service réel en échec.
- **FR-016** : Lors d'une création, modification ou suppression, l'interface DOIT attendre la confirmation du service avant d'afficher le résultat comme acquis. En cas de résultat inconnu, elle DOIT conserver les saisies disponibles et proposer une vérification par consultation plutôt qu'une répétition automatique.
- **FR-017** : Avant de quitter un formulaire de création ou de modification contenant des changements non enregistrés, l'application DOIT demander confirmation de leur abandon, y compris lors d'une annulation, d'une navigation, d'un rechargement ou d'une fermeture. Un refus conserve le formulaire et sa saisie ; une confirmation quitte sans enregistrer. Aucune confirmation d'abandon n'est demandée si le formulaire ne contient pas de changement non enregistré.

### Entités principales

- **Fiche client** : identifiant attribué par le service, nom, prénom, adresse et situation familiale ; l'identifiant permet d'accéder à une fiche particulière.
- **Adresse** : première ligne obligatoire, deuxième ligne facultative, code postal et ville ; elle appartient à une fiche.
- **Situation familiale** : situation parmi les cinq valeurs autorisées et nombre d'enfants entier de 0 à 20 ; elle appartient à une fiche.
- **Jeu de test simulé** : ensemble réinitialisable de fiches fictives et de scénarios d'erreur permettant de reproduire les parcours sans backend.

## Critères de réussite

### Résultats mesurables

- **SC-001** : Dans un jeu de validation couvrant les six opérations, 100 % des parcours liste, détail, création, modification d'adresse, modification de situation et suppression aboutissent aux résultats attendus, sans backend.
- **SC-002** : Lors d'un essai sur au moins cinq personnes représentatives, au moins 80 % réalisent sans assistance la création d'une fiche valide puis sa consultation en moins de 3 minutes.
- **SC-003** : Dans les tests des bornes et valeurs invalides des champs, 100 % des saisies non conformes sont signalées avant envoi et les valeurs valides aux bornes sont acceptées.
- **SC-004** : Dans 100 % des essais d'annulation et d'échec simulé, aucune réussite n'est annoncée et les données confirmées ne sont pas présentées comme modifiées.
- **SC-005** : Sur les parcours de consultation, création, modification et suppression, 100 % des actions et fenêtres sont utilisables au clavier dans le scénario de validation.
- **SC-006** : Lors de l'essai utilisateur, au moins 80 % des participants jugent les messages et actions de correction compréhensibles.

## Hypothèses et limites

- Les maquettes du dossier [input](../../input/) sont la référence visuelle : liste, nouveau client, détail, modification d'adresse, modification de situation et confirmation de suppression. L'édition du nom visible sur le détail ne correspond à aucune opération du contrat ; son indisponibilité est explicitée en attendant une évolution du contrat.
- Le [contrat OpenAPI](../../input/connaissance-client-api.yaml), version 2.1.0, est la référence d'échange. Bien que son introduction mentionne des opérations PATCH, aucune n'est définie dans ses chemins. Il décrit aussi un jeton Bearer, mais ne déclare pas de mécanisme de sécurité effectif ; l'authentification et la sécurité applicative sont hors périmètre du POC selon la constitution et nécessitent une décision avant toute mise en production.
- Le schéma `CodePostal` autorise cinq caractères alphanumériques majuscules, alors que la description de l'opération d'adresse évoque cinq chiffres. La validation de saisie suit le schéma ; un refus du service, y compris pour un code alphanumérique, reste affiché à l'utilisateur. La correspondance ville/code postal dépend du service ; le mock permet de simuler son refus sans prétendre reproduire un référentiel postal réel.
- Les restrictions ASCII du schéma excluent notamment les lettres accentuées ; elles sont appliquées telles quelles pour rester compatibles avec le contrat, en attendant une éventuelle évolution de celui-ci.
- Le contrat ne marque pas l'identifiant de sortie comme obligatoire, mais la navigation, la modification et la suppression en ont besoin. Une réponse sans identifiant exploitable est traitée explicitement comme incomplète.
- Le mock utilise uniquement des données fictives ; sa persistance après la fermeture de l'onglet et la conservation de données réelles ne sont pas requises. Le remplacement par le backend réel est prévu sans modifier les parcours fonctionnels.
- Recherche, tri, pagination, export, gestion des comptes, droits et audit ne sont pas demandés pour ce POC, même si certaines descriptions du contrat les évoquent. Le service reste responsable de ses propres règles métier et contrôles.
