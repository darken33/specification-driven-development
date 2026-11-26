# Recherche et décisions techniques

## Versions et initialisation

**Décision** : initialiser avec Angular CLI et Angular 22.3.0, TypeScript 6.0.3 et un Node compatible, après vérification des versions stables au démarrage effectif ; produire et conserver le verrouillage npm. Activer `strict` et `strictTemplates`.

**Justification** : les versions `latest` du registre npm consultées le 2026-11-24 sont Angular et CLI 22.3.0, TypeScript 7.0.2 ; Angular 22 exige TypeScript `>=6.0.0 <6.1.0`, et 6.0.3 est le dernier 6.0 stable recensé. TypeScript 7 n'est donc pas retenu. [Compatibilité officielle Angular](https://angular.dev/reference/versions).

**Vérification à l'initialisation** : le registre npm et le tableau officiel confirment ces versions et cette plage ; Node 22.22.3 et npm 10.9.8 sont installés et compatibles.

**Alternatives** : TypeScript 7 violerait la compatibilité publiée ; un échafaudage manuel contournerait la CLI sans bénéfice identifié.

## Sources de données

**Décision** : une interface TypeScript à six opérations, injectée avec une sélection de configuration explicite : HTTP réel ou mock. Le mode réel ne bascule jamais automatiquement sur le mock. Le mock conserve les fiches fictives et l'éventuelle erreur armée dans `sessionStorage`, sous une clé dédiée ; sa réinitialisation remet données et scénario à l'état initial. Utiliser des UUID distincts pour les créations.

**Justification** : les parcours utilisent le même contrat et restent testables sans backend ; `sessionStorage` survit au rechargement dans l'onglet sans stockage durable. Ses erreurs de lecture, d'écriture ou données corrompues doivent être signalées, pas remplacées silencieusement par un succès ; ne stocker aucune donnée réelle.

**Alternatives** : mémoire seule perd les changements au rechargement ; `localStorage` les conserve au-delà de l'onglet ; interception transparente ou repli automatique masque l'indisponibilité réelle. Un nouvel onglet ouvert avec un `opener` peut recevoir une copie initiale du stockage : ne pas considérer ces onglets comme une session partagée.

## Contrat et erreurs d'écriture

**Décision** : utiliser les schémas et codes effectifs du [contrat OpenAPI](../../input/connaissance-client-api.yaml), vérifier les données reçues et distinguer refus explicite, absence de fiche et résultat indéterminé. À la création ou modification, utiliser la fiche complète confirmée par le service ; pour une réponse favorable incomplète ou inexploitable, ne pas annoncer un succès complet et proposer une consultation. En cas de transport interrompu ou erreur serveur pendant une écriture, ne pas présumer que l'écriture a échoué et ne pas la répéter automatiquement.

**Justification** : le contrat ne rend pas `id` obligatoire en sortie et le service peut avoir appliqué une opération avant une erreur. La liste garde une carte sans identifiant exploitable mais désactive son accès ; la validation d'un identifiant utilisable suit le format UUID du contrat.

**Alternatives** : inventer un identifiant ou traiter toute erreur comme une absence d'écriture rendrait la navigation ou une nouvelle tentative dangereuse.

## Formulaires, navigation et fenêtres

**Décision** : formulaires réactifs typés et validations partagées alignées sur les schémas ; comparer la valeur courante à la valeur initiale, plutôt que le seul indicateur `dirty`, pour détecter les modifications restantes. Protéger annulation, navigation interne et fermeture de fenêtre ; installer `beforeunload` uniquement si nécessaire. Utiliser un dialogue modal natif avec nom accessible, focus initial, confinement et restitution du focus ; vérifier ces comportements au clavier.

**Justification** : les mêmes règles sont appliquées à la création et aux modifications, et une valeur remise à son état initial n'entraîne pas de confirmation inutile. Le navigateur contrôle le message de `beforeunload`, peut exiger une interaction préalable et ne garantit pas son affichage lors de toutes les fermetures, notamment mobiles : ce mécanisme est une protection au mieux disponible, pas une garantie absolue de FR-017.

**Alternatives** : protection par routeur seule ne couvre pas le rechargement ; fenêtre modale artisanale sans gestion de focus ne satisfait pas l'accessibilité.

## Choix de données et erreurs simulées

**Décision** : initialiser un jeu fictif fixe, sérialisé par copie ; associer chaque erreur simulée à une opération déterminée et la consommer une fois avant toute mutation. Fournir des scénarios pour validation 400, accès 401/403, conflit 409, absence 404, refus d'adresse 422 et indisponibilité ; ne proposer que les combinaisons pertinentes. Couvrir aussi les réponses incomplètes et le résultat d'écriture inconnu.

**Justification** : les scénarios sont reproductibles et vérifient les états sans prétendre reproduire un référentiel postal.

**Alternatives** : erreurs aléatoires ou persistantes empêchent la répétabilité ; validation postale locale inventerait une règle non fournie.
