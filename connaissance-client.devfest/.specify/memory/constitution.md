<!--
Rapport d'impact de synchronisation — document provisoire à retirer avant commit
Version : modèle non versionné → 0.1.0 (projet initial soumis à validation)
Principes modifiés : aucun ; le document précédent était un modèle non renseigné.
Principes ajoutés : domaine et ports ; contrats ; données et intégrations ;
tests ; sécurité et observabilité.
Sections ajoutées : contraintes techniques ; développement et qualité ; gouvernance.
Sections supprimées : aucune.
Suivi : TODO(RATIFICATION_DATE) : renseigner la date après validation.
-->

# Constitution de Connaissance Client

## Core Principles

### I. Domaine métier et architecture à ports et adaptateurs

- Le module `connaissance-client-domain` porte les modèles, types métier, règles et
  cas d'usage. Il définit les ports nécessaires à la persistance, à la validation
  des codes postaux et à la publication d'événements.
- Le domaine ne dépend ni des implémentations des adaptateurs, ni des DTO générés,
  ni des détails HTTP, MongoDB ou Kafka. Les adaptateurs dépendent des ports et
  convertissent les données à leur frontière.
- Le module `connaissance-client-app` assemble les implémentations ; l'API délègue
  les décisions métier au service de domaine. Les dépendances sont injectées afin
  que le domaine soit testable sans infrastructure.
- Les règles métier utilisent les types et exceptions du domaine plutôt que de
  disperser leurs décisions dans les contrôleurs ou les adaptateurs.

### II. Contrats explicites et code généré

- Le contrat HTTP de référence est
  `connaissance-client-api/src/main/resources/connaissance-client-api.yaml` ; le
  contrat événementiel est
  `connaissance-client-event-adapter/src/main/resources/adresse-asyncapi-3.yaml`.
  Le contrat du client externe est
  `connaissance-client-cp-adapter/src/main/resources/code-postaux-api.yaml`.
- Toute évolution d'interface maintient cohérents le contrat concerné,
  l'implémentation, les conversions et les tests. Les changements incompatibles
  sont identifiés, justifiés et accompagnés d'une stratégie de migration.
- Les sources dans `target/generated-sources` sont des produits de génération :
  elles ne sont pas modifiées manuellement. Les adaptations sont réalisées dans
  les contrats, la configuration des générateurs ou le code source des délégués
  et adaptateurs.
- Les erreurs et validations exposées aux consommateurs doivent correspondre au
  contrat effectif ; une documentation ne constitue pas une preuve d'implémentation.

### III. Intégrations et cohérence des données

- MongoDB, le service de codes postaux et Kafka sont accessibles par leurs
  adaptateurs respectifs, sans accès direct depuis le domaine. Les conversions
  entre modèles métier et représentations externes restent aux frontières.
- La création d'un client et le changement d'adresse valident le couple
  code postal/ville avant enregistrement ; une adresse non valide est refusée.
  Après enregistrement, ces opérations demandent la publication de l'événement
  d'adresse ; un changement de situation familiale ne publie pas cet événement.
- Toute évolution des échanges externes explicite et teste les cas d'échec,
  les effets de bord et le comportement en cas d'indisponibilité. Une validation
  ignorée ou une publication échouée ne doit pas être présentée comme une
  réussite sans politique dégradée explicitement approuvée et observable.
- Aucun mécanisme de transaction distribuée, de livraison garantie ou de
  circuit breaker opérationnel ne doit être présumé sans preuve dans le code
  et les tests ; les garanties nouvelles doivent être documentées et vérifiées.

### IV. Tests proportionnés aux risques

- Tout comportement ajouté ou corrigé est accompagné de tests ciblés couvrant
  le cas nominal et les erreurs ou limites pertinentes. Les règles métier sont
  testées isolément avec des doublures pour les ports externes.
- Les changements aux contrats, aux conversions ou aux intégrations sont
  vérifiés à la frontière concernée, y compris les réponses HTTP et les
  événements lorsque ceux-ci changent. Les tests avec infrastructure réelle
  sont distingués des tests utilisant des mocks.
- Le wrapper Maven est la référence pour construire et tester les modules Java.
  Les tests unitaires sont exécutés avec `./mvnw test` et les tests d'intégration
  nommés `*IT.java` avec `./mvnw verify` via Failsafe. Un test nommé autrement
  doit être vérifié dans la phase Maven qui le découvre effectivement.
- Une vérification non exécutée ou en échec, et ses prérequis manquants, sont
  signalés explicitement ; une configuration ou un commentaire ne prouve pas
  qu'un test, une analyse de sécurité ou un seuil de couverture est actif.

### V. Sécurité, confidentialité et observabilité

- Les changements traitant des données client limitent leur exposition : aucun
  secret n'est ajouté au code ou aux journaux et les données personnelles ne sont
  journalisées que si leur nécessité est justifiée et leur exposition maîtrisée.
- Les paramètres sensibles et les adresses de services sont externalisables
  selon l'environnement. Les autorisations, CORS et accès aux endpoints
  techniques sont examinés pour chaque exposition nouvelle ou modifiée.
- Les erreurs sont rendues visibles au bon niveau sans divulguer de détails
  internes aux consommateurs. Les journaux, métriques et indicateurs de santé
  pertinents permettent de diagnostiquer les échanges et leurs défaillances ;
  les identifiants de corrélation sont conservés là où le contrat les prévoit.
- L'authentification JWT, le chiffrement des données et la résilience ne sont
  pas considérés comme acquis sur la seule foi de la documentation ou des
  dépendances. Leur activation et leurs limites doivent être vérifiées.

## Contraintes techniques

- Le backend est un projet Maven multimodule ciblant Java 21 et Spring Boot ;
  les versions et dépendances communes sont pilotées par le POM parent.
- Le stockage utilise l'adaptateur MongoDB ; la validation externe des codes
  postaux utilise un client généré ; les événements d'adresse utilisent Kafka
  et Spring Cloud Stream. La génération OpenAPI et AsyncAPI fait partie du build.
- Les conversions doivent préserver les données obligatoires et optionnelles.
  Les conventions et bibliothèques existantes, notamment MapStruct et Lombok,
  sont réutilisées lorsqu'elles sont adaptées au module.
- Le serveur MCP Python est un client séparé de l'API : ses outils ne remplacent
  ni les règles métier du backend ni le contrat HTTP. Toute modification de son
  interface est alignée sur le comportement réel de l'API.
- La configuration Actuator, Micrometer et les environnements Docker existants
  sont utilisés selon les besoins de validation, sans supposer que tous les
  services externes sont disponibles localement.

## Développement et qualité

- Chaque changement commence par l'identification du cas d'usage, des modules,
  contrats, dépendances et impacts concernés. Les modifications restent limitées
  à ce besoin et évitent d'introduire des abstractions sans usage démontré.
- Les contrats et la documentation directement concernés sont mis à jour avec
  le code ; le code généré est régénéré par Maven plutôt qu'édité.
- La validation exécute les tests ciblés puis, lorsque la portée le nécessite,
  `./mvnw verify`. Les tests qui nécessitent MongoDB, Kafka ou le service
  externe documentent leurs prérequis et isolent les données de test.
- La revue vérifie les frontières architecturales, la compatibilité des
  contrats, les cas d'échec, la protection des données et les résultats des
  vérifications. Les écarts existants ne sont pas présentés comme résolus.
- Les divergences préexistantes entre contrat, documentation et exécution sont
  relevées lors des changements concernés et traitées dans leur périmètre, ou
  explicitement reportées avec leurs risques.

## Governance

- Cette constitution est proposée pour validation ; elle devient applicable
  après approbation par le responsable du projet. Elle prévaut alors sur les
  pratiques locales contradictoires ; les écarts hérités sont recensés et
  traités progressivement, sans prétendre à une conformité déjà acquise.
- Tout amendement décrit sa motivation, les principes touchés et ses impacts ;
  il est soumis à revue et à approbation du responsable du projet. Une
  modification incompatible inclut un plan de transition pour les usages affectés.
- La version suit `MAJEUR.MINEUR.CORRECTIF` : majeur pour une suppression ou
  redéfinition incompatible, mineur pour un principe ou une exigence
  substantielle supplémentaire, correctif pour une clarification sans changement
  de fond. La date d'amendement est actualisée lors de chaque modification.
- Chaque spécification, plan, mise en œuvre et revue doit vérifier les principes
  applicables. Toute dérogation est documentée avec sa justification, son risque,
  son approbation et les conditions de réexamen.
- Le rapport d'impact en tête de fichier est temporaire et est retiré avant le
  commit de la constitution approuvée.

**Version**: 0.1.0 | **Ratified**: TODO(RATIFICATION_DATE): date d'approbation à renseigner | **Last Amended**: 2026-11-24
