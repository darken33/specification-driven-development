# Accueil Client

POC Angular en français : liste, détail, création, modification de l'adresse et
de la situation familiale, et suppression confirmée. L'identité ne peut pas
être modifiée : le contrat ne prévoit pas cette opération.

## Prérequis

Angular CLI et Angular 22.3.0, TypeScript 6.0.3 ; les versions exactes sont
verrouillées dans `package-lock.json`. Angular 22 exige Node
`^22.22.3 || ^24.15.0 || ^26.0.0` et TypeScript `>=6.0.0 <6.1.0`.
TypeScript 7.0.2, dernière version stable vérifiée lors de l'initialisation,
n'est pas compatible avec Angular 22. Node 22.22.3 et npm 10.9.8 ont servi aux
validations.

```sh
npm ci
npm run start:mock
```

Ouvrir l'adresse affichée par la CLI. `npm start` sélectionne également le
mode simulé.

## Choix de la source

- `npm run start:mock` : données fictives, aucune requête au backend. Les
  commandes sur la liste permettent d'armer une erreur pour une seule
  opération ou de réinitialiser données et scénario.
- `npm run start:real` : modifier auparavant `apiBaseUrl` dans
  `src/app/data-source.real.config.ts` ; la valeur initiale
  `http://localhost:8080` est un exemple. La configuration est intégrée au
  bundle et ne doit pas contenir de secrets. Aucune bascule automatique vers
  le mock n'est effectuée.
- `npm run build` compile le mode simulé ; `npm run build:real` compile le mode
  réel.

Le mock conserve uniquement des données fictives dans `sessionStorage` pour
l'onglet courant. Elles subsistent au rechargement et disparaissent à la
fermeture de l'onglet ou à la réinitialisation. Un onglet ouvert avec un
`opener` peut recevoir une copie initiale du stockage ; les onglets ne sont
ensuite pas synchronisés. Une erreur de stockage ou une corruption est
signalée. Le mode réel ne persiste pas les données localement.

La confirmation de rechargement ou de fermeture utilise `beforeunload` : son
message est contrôlé par le navigateur, une interaction préalable peut être
nécessaire et elle n'est pas garantie dans toutes les situations, notamment
sur mobile. Les navigations internes et annulations protègent aussi les
formulaires modifiés.

Le POC ne fournit pas d'authentification et ne garantit ni la disponibilité du
backend ni sa configuration CORS. Ces points doivent être traités avant une
mise en production.

## Tests

```sh
npm test -- --watch=false
npx playwright install chromium --only-shell
npm run test:browser
```

Les trois tests du focus des modales sont ignorés par le runner Node et exécutés
séparément dans Chromium avec `test:browser`. Le
[guide de validation](./specs/001-gestion-clients/quickstart.md) contient les
résultats, les parcours à rejouer et les mesures utilisateurs encore attendues.
