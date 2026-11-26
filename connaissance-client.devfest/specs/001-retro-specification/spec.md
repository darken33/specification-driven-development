# Feature Specification: Rétrospécification Connaissance Client

**Feature Branch**: `main` (branche existante, aucune branche créée)

**Created**: 2026-11-24

**Status**: Brouillon — en attente de validation

**Input**: Analyse de l'existant en donnant priorité aux contrats et modèles de données, avec représentation des interactions entre composants.

Cette spécification décrit l'existant déduit du dépôt, pas une nouvelle fonctionnalité ni une garantie de conformité. Les éléments techniques, leurs sources et les écarts sont détaillés dans la [rétrospécification technique et son schéma](retro-specification.md). Les exigences ci-dessous sont des comportements constatés ou définis par les contrats ; les divergences et limites d'exécution y sont explicitées.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Créer et consulter une fiche (Priority: P1)

En tant que conseiller ou système consommateur, je souhaite créer une fiche et retrouver les informations d'un client afin de disposer d'une connaissance client exploitable.

**Why this priority**: La fiche constitue le cœur du service et conditionne les autres opérations.

**Independent Test**: Créer une fiche avec une adresse reconnue, puis la consulter individuellement et dans la liste ; vérifier également le cas d'une liste vide et d'un identifiant absent.

**Acceptance Scenarios**:

1. **Given** une fiche complète avec un couple code postal/ville reconnu, **When** elle est créée, **Then** une fiche avec un identifiant généré est retournée et son adresse est transmise au mécanisme de notification après enregistrement.
2. **Given** un couple code postal/ville non reconnu par le service de validation, **When** la création est demandée, **Then** elle est refusée avant enregistrement.
3. **Given** une fiche existante, **When** elle est recherchée par son identifiant, **Then** ses informations sont retournées ; si elle est absente, la réponse indique qu'elle est introuvable.
4. **Given** aucune fiche enregistrée, **When** la liste est demandée, **Then** une liste vide est retournée.

### User Story 2 - Mettre à jour une fiche (Priority: P1)

En tant que conseiller ou système consommateur, je souhaite actualiser l'adresse ou la situation familiale d'un client sans modifier ses autres informations.

**Why this priority**: La qualité et l'actualité des données sont essentielles aux usages de connaissance client.

**Independent Test**: Modifier successivement l'adresse et la situation d'une fiche existante et comparer chaque résultat à l'état initial et aux notifications déclenchées.

**Acceptance Scenarios**:

1. **Given** une fiche existante et une nouvelle adresse reconnue, **When** son adresse est remplacée, **Then** la fiche complète est retournée, les autres informations sont conservées et une notification d'adresse est demandée après enregistrement.
2. **Given** une adresse dont le couple code postal/ville n'est pas reconnu, **When** elle est soumise pour une fiche existante, **Then** la modification est refusée avant enregistrement.
3. **Given** une fiche existante et une situation familiale valide avec un nombre d'enfants de 0 à 20, **When** la situation est remplacée, **Then** la fiche complète est retournée sans notification d'adresse et les autres informations restent inchangées.
4. **Given** un identifiant ne correspondant à aucune fiche, **When** une modification est demandée, **Then** la réponse indique que le client est introuvable.

### User Story 3 - Supprimer une fiche (Priority: P2)

En tant que conseiller ou système consommateur, je souhaite supprimer une fiche par son identifiant afin qu'elle ne soit plus disponible à la consultation.

**Why this priority**: La suppression complète le cycle de vie de la fiche.

**Independent Test**: Supprimer une fiche existante, puis la rechercher ; examiner aussi le comportement lorsque l'identifiant ne correspond à aucune fiche.

**Acceptance Scenarios**:

1. **Given** une fiche existante, **When** sa suppression est demandée, **Then** la suppression est demandée au stockage et une réponse de succès est retournée.
2. **Given** un identifiant absent, **When** sa suppression est demandée, **Then** le code ne réalise pas de vérification préalable d'existence ; il retourne un succès si la suppression au stockage ne lève pas d'erreur, contrairement au cas « introuvable » annoncé par le contrat.

### Edge Cases

- La seconde ligne d'adresse est facultative ; son absence ne doit pas empêcher la création ou le remplacement complet de l'adresse.
- Les noms et villes accentués ou les adresses hors des caractères prévus peuvent être rejetés à la frontière ; les règles diffèrent entre modèles, voir l'analyse technique.
- Une réponse sans commune correspondante ou une erreur client du service de validation entraîne un refus ; les autres indisponibilités ne sont pas assimilées à une validation réussie dans le code examiné.
- Un échec de notification après enregistrement peut laisser la fiche enregistrée sans notification confirmée ; aucune garantie de livraison ou d'annulation n'est établie.
- Les contraintes de format et de nombre d'enfants figurent dans les contrats ; leur application à tous les points d'entrée et dans toutes les configurations ne doit pas être présumée.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La création accepte une fiche contenant nom, prénom, adresse, situation familiale et nombre d'enfants ; elle génère un identifiant pour chaque nouvelle fiche.
- **FR-002**: Avant création, le couple code postal/ville est comparé aux communes retournées par le service de référence, sans distinction de casse ; un résultat négatif interdit l'enregistrement.
- **FR-003**: Après création et enregistrement, une notification contenant l'identifiant et l'adresse est demandée.
- **FR-004**: La consultation retourne toutes les fiches ou une fiche par identifiant ; une fiche individuelle absente est signalée comme introuvable.
- **FR-005**: Le remplacement d'adresse exige une fiche existante et une vérification positive du couple code postal/ville ; il conserve les autres informations et demande une notification après enregistrement.
- **FR-006**: Le remplacement de situation modifie la situation familiale et le nombre d'enfants, conserve les autres informations et ne demande pas de notification d'adresse.
- **FR-007**: Les situations prévues sont célibataire, marié, divorcé, veuf et pacsé ; le contrat prévoit un nombre entier d'enfants compris entre 0 et 20 inclus, indépendamment de la situation.
- **FR-008**: La suppression transmet l'identifiant au stockage sans recherche préalable ; le contrat annonce également le cas introuvable, non distingué par le code de délégation.
- **FR-009**: La fiche et les notifications représentent une seconde ligne d'adresse facultative ; les champs et contraintes déclarés sont décrits dans l'analyse technique.
- **FR-010**: L'analyse distingue explicitement les règles contractuelles, les comportements déduits du code, les garanties non établies et les divergences, avec leurs sources.
- **FR-011**: L'analyse représente les composants et leurs interactions, y compris les dépendances externes, et identifie les limites des vérifications effectuées.

### Key Entities *(include if feature involves data)*

- **Fiche client** : identifiant, nom, prénom, adresse, situation familiale et nombre d'enfants.
- **Adresse** : première ligne, seconde ligne facultative, code postal et ville.
- **Situation familiale** : statut parmi cinq valeurs et nombre d'enfants.
- **Commune de référence** : commune retournée pour un code postal, dont le nom est comparé à la ville de l'adresse.
- **Notification d'adresse** : identifiant du client, destinataire et adresse ; demandée à la création et au changement d'adresse.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Les six opérations identifiées dans le contrat principal sont documentées avec leurs entrées, résultats et cas d'échec connus.
- **SC-002**: Chaque champ de la fiche, de l'adresse et de la notification est identifié, avec son caractère obligatoire ou facultatif selon la source pertinente.
- **SC-003**: Chaque interaction entre les composants principaux et les trois dépendances externes est représentée et associée à une source vérifiable.
- **SC-004**: Les divergences substantielles relevées lors de l'analyse sont listées avec leurs conséquences et une distinction entre constat et comportement non vérifié.
- **SC-005**: Un relecteur peut vérifier chacun des trois parcours et les limites de l'analyse à partir des sources indiquées, avant toute décision de poursuivre.

## Assumptions

- Le périmètre est le projet courant `connaissance-client`, y compris son client d'assistance séparé et ses configurations d'exécution ; les projets voisins sont exclus.
- Les contrats décrivent l'intention d'interface ; en cas de divergence, le code observé et le niveau de preuve sont indiqués séparément.
- L'analyse est statique : les tests existants sont examinés mais aucun résultat d'exécution ni aucune garantie de production ne sont supposés.
- Les objectifs de latence, les obligations réglementaires, l'authentification, le chiffrement et la livraison des événements ne sont pas déduits des seules descriptions du contrat.
- La constitution du projet est proposée mais non ratifiée ; elle constitue un repère de revue, pas une preuve de conformité de l'existant.
