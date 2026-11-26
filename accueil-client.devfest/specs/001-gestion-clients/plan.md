# Plan d'implémentation : gestion des clients

**Branche** : `main` | **Date** : 2026-11-24 | **Spécification** : [spec.md](./spec.md)

## Résumé

Créer un POC Angular en français couvrant les six opérations du contrat client, avec les vues et fenêtres des maquettes, une gestion explicite des erreurs et des formulaires accessibles. Un service sélectionné explicitement fournit soit l'accès HTTP réel, soit un mock autonome persistant dans l'onglet. La création, les deux modifications et la suppression ne sont confirmées qu'après réponse favorable exploitable.

## Contexte technique

- **Langage et versions** : TypeScript strict ; Angular CLI et Angular 22.3.0 stables recensés le 2026-11-24 ; TypeScript 6.0.3, dernier 6.0 stable compatible recensé. TypeScript 7.0.2 est stable mais hors plage officielle Angular 22. Revérifier les versions au moment de l'initialisation et verrouiller les versions effectivement retenues.
- **Dépendances** : Angular standalone, routeur, formulaires réactifs, HttpClient et RxJS compatibles ; npm et Angular CLI. Pas de bibliothèque de composants ou d'état ajoutée par défaut.
- **Plateforme** : navigateur compatible Angular ; Node.js `^22.22.3 || ^24.15.0 || ^26.0.0` pour Angular 22. Node 22.22.3 et npm 10.9.8 sont présents dans l'environnement observé.
- **Persistance** : `sessionStorage` pour le seul jeu fictif du mock, par onglet ; aucune persistance locale des données réelles.
- **Tests** : tests ciblés TypeScript, services et composants avec le runner généré par Angular CLI ; validation manuelle des parcours, du clavier et des critères utilisateurs.
- **Type** : application web monopage, projet à initialiser dans ce répertoire sans écraser ses fichiers existants.
- **Objectifs** : respecter SC-001 à SC-006 de la spécification ; aucune cible de latence ou de volume supplémentaire n'est fixée.
- **Contraintes** : maquettes et contrat OpenAPI de `input/`, interface française responsive, pas de backend requis en mode mock ; aucune authentification, recherche ou pagination dans le POC. Les limites de `beforeunload` sont documentées dans [research.md](./research.md).

## Vérification de la constitution

| Principe | Avant conception | Après conception |
| --- | --- | --- |
| Simplicité et périmètre POC | Conforme : uniquement les parcours demandés. | Conforme : un contrat de données commun et deux implémentations nécessaires au mode simulé. |
| Angular et TypeScript à jour | Conforme sous réserve de revérifier les versions à l'initialisation. | Conforme : Angular stable et dernière version TypeScript stable compatible, modes stricts ; écart avec TypeScript 7 documenté. |
| Angular CLI et npm | Conforme : génération et scripts npm prévus. | Conforme : dépendances natives privilégiées, lockfile requis. |
| Séparation interface / traitements | Conforme : services et validation séparés des composants. | Conforme : accès HTTP, mock et règles testables distincts des vues. |
| Qualité et accessibilité | Conforme : tests ciblés, compilation et validation clavier prévus. | Conforme sous réserve de leur exécution ; focus modal, états et erreurs explicites spécifiés. |

La constitution et la spécification sont encore à valider par les responsables ; cette analyse ne vaut pas approbation. Aucun écart technique non justifié n'est identifié.

## Structure prévue

```text
specs/001-gestion-clients/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/client-management.md
└── quickstart.md
src/
├── app/
│   ├── app.routes.ts
│   └── features/clients/
│       ├── client.model.ts
│       ├── client-validation.ts
│       ├── client.service.ts          # contrat et accès HTTP
│       ├── client-mock.service.ts
│       ├── client-list/               # liste et commandes mock
│       ├── client-create/             # formulaire de création
│       └── client-detail/             # détail et fenêtres
├── main.ts
└── styles.css
```

Cette structure est cible : aucun projet Angular n'existe encore. Les templates, styles et tests restent proches des éléments concernés ; les noms exacts générés par CLI peuvent varier. Ajouter `core/` ou `shared/` seulement si un besoin réellement transversal apparaît.

## Approche

1. Initialiser le projet avec Angular CLI et npm, préserver les fichiers présents, activer les vérifications strictes et configurer explicitement les modes réel et mock.
2. Définir les types et validations du [modèle](./data-model.md), puis les accès au [contrat](./contracts/client-management.md) et les erreurs typées. Vérifier les réponses HTTP à l'exécution ; ne jamais déduire une réussite d'une réponse inexploitable.
3. Implémenter le mock, ses données fictives déterministes, ses erreurs unitaires et leur commande visible seulement en mode mock.
4. Construire liste, création, détail, modifications et suppression selon les maquettes, avec protection des changements non enregistrés, gestion des états et du focus.
5. Exécuter compilation, tests ciblés, scénarios mock, vérifications clavier et essai utilisateur décrits dans [quickstart.md](./quickstart.md).

## Suivi de complexité

Aucune dérogation à la constitution n'est prévue.
