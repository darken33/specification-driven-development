<!--
Rapport d'impact :
- Version : modèle non versionné → 1.0.0 (constitution initiale).
- Principes modifiés : aucun ; remplacement des exemples du modèle.
- Sections ajoutées : principes, contraintes du POC, workflow et gouvernance.
- Sections supprimées : aucune.
- Suivi : date de ratification à confirmer après validation de la constitution.
-->

# Constitution de l'application Accueil Client

## Core Principles

### I. Simplicité et périmètre du POC

- Toute solution DOIT répondre à un besoin identifié du POC ; les abstractions et
  fonctionnalités anticipées sans usage actuel sont exclues.
- À comportement équivalent, l'implémentation la plus simple à comprendre et à modifier
  DOIT être retenue. Toute complexité supplémentaire DOIT être justifiée.

### II. Angular et TypeScript à jour

- À l'initialisation et lors d'une mise à niveau, utiliser la dernière version stable
  d'Angular et la dernière version stable de TypeScript compatible avec cette version
  d'Angular. Les versions expérimentales et préliminaires sont exclues par défaut.
- Si la dernière version stable de TypeScript n'est pas encore compatible avec Angular,
  documenter cet écart et retenir la dernière version compatible ; réévaluer l'écart
  lors de la prochaine mise à niveau.
- Respecter les compatibilités officielles d'Angular, notamment pour Node.js et RxJS ;
  conserver des versions reproductibles dans le fichier de verrouillage npm.
- Activer le mode strict de TypeScript et la vérification stricte des templates Angular.
  Les types `any` et les assertions de type ne sont autorisés que si leur nécessité
  est expliquée au point d'utilisation.

### III. Industrialisation avec Angular CLI et npm

- Utiliser en priorité Angular CLI (`ng`) pour créer et faire évoluer le projet et
  générer les éléments Angular pris en charge ; justifier toute autre méthode.
- Utiliser npm pour gérer les dépendances et exécuter les scripts du projet ; conserver
  le manifeste et le fichier de verrouillage synchronisés.
- Préférer les fonctionnalités natives d'Angular et les outils déjà présents avant
  d'ajouter une dépendance ; chaque ajout DOIT répondre à un besoin identifié.

### IV. Séparation de l'interface et des traitements

- Les composants et leurs templates prennent en charge la présentation, les interactions
  et l'état d'affichage ; ils ne portent pas les règles métier ni l'accès aux données.
- Les règles métier, les transformations non triviales et les appels aux sources de données
  résident dans des services ou fonctions TypeScript distincts, testables sans rendu
  de l'interface. Les composants leur délèguent ces traitements.
- Les composants échangent avec ces traitements au moyen de contrats typés. Les erreurs
  sont remontées explicitement et présentées à l'utilisateur lorsqu'elles affectent
  une action ou un contenu visible.

### V. Qualité proportionnée et vérifiable

- Chaque comportement ajouté ou corrigé DOIT être couvert par des tests ciblés adaptés
  à son risque : tests des règles métier et, lorsque pertinent, des interactions
  et états de l'interface.
- Les changements DOIVENT conserver une compilation réussie et faire passer les tests
  concernés ; les contrôles de qualité configurés pour le projet DOIVENT également passer.
- Les interfaces DOIVENT utiliser le HTML sémantique et rester utilisables au clavier ;
  les états de chargement, d'absence de données et d'erreur DOIVENT être explicites
  lorsqu'ils sont applicables.

## Contraintes et structure du POC

- Le projet est une application front-end Angular en TypeScript. Il privilégie les
  composants standalone et les mécanismes Angular natifs ; le routage est ajouté
  uniquement si plusieurs vues le nécessitent.
- Sous `src/app/`, organiser le code par fonctionnalité. Placer les services
  transverses dans `core/` et les éléments réellement partagés dans `shared/`,
  uniquement lorsqu'ils sont nécessaires. Garder les templates, styles et tests
  proches des composants concernés.
- Utiliser les signaux pour l'état synchrone local lorsque cela simplifie le code ;
  utiliser RxJS pour les flux asynchrones lorsqu'il est adapté. Ne pas ajouter de
  bibliothèque de gestion d'état sans besoin démontré.
- L'authentification, la sécurité et les pipelines CI/CD sont hors périmètre de ce
  POC. Cette exclusion ne constitue pas une validation pour une mise en production.

## Workflow de développement

1. Décrire le besoin et vérifier sa conformité à la présente constitution avant
   de choisir une solution.
2. Générer les éléments appropriés avec `ng`, puis implémenter les traitements
   séparément de l'interface. Maintenir les contrats et la documentation concernés.
3. Exécuter localement la compilation, les tests concernés et les contrôles de
   qualité configurés via les scripts npm du projet. Corriger ou signaler
   explicitement tout échec avant de considérer le changement terminé.
4. Vérifier la simplicité, la séparation des responsabilités et le respect du
   périmètre lors de la revue de chaque changement.

## Governance

- Cette constitution prévaut sur les pratiques de développement du POC. Toute
  exception DOIT être documentée avec sa justification et approuvée par le
  responsable du projet avant son application.
- Une modification de la constitution DOIT décrire ses impacts, être soumise à
  l'approbation du responsable du projet et mettre à jour sa date de modification.
  Les documents et travaux concernés DOIVENT être évalués pour conformité.
- La version suit `MAJEUR.MINEUR.CORRECTIF` : majeure pour une suppression ou
  redéfinition incompatible d'un principe, mineure pour un ajout ou une extension
  significative, correctif pour une clarification sans changement de fond.
- La conformité DOIT être vérifiée lors de la planification et de la revue de
  chaque changement ; tout écart non approuvé bloque sa validation.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): à confirmer après approbation | **Last Amended**: 2026-11-24
