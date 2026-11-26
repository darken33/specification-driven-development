# Rétrospécification technique et architecture

**État** : analyse statique du dépôt au 24 novembre 2026, à valider. Aucun test ni service externe n'a été exécuté pour cette analyse. Les comportements « observés » ci-dessous sont déduits des sources, pas d'une campagne de tests en environnement réel.

## 1. Périmètre et méthode

Le périmètre comprend les six modules Maven du backend Java/Spring Boot, le serveur MCP client de l'API et les configurations locales de déploiement et d'observabilité. Les contrats sont examinés en premier, puis confrontés aux modèles Java, délégués, adaptateurs, configurations et tests présents. Les projets voisins, les dépendances internes des bibliothèques et les environnements de production sont hors périmètre.

| Source de référence | Rôle |
| --- | --- |
| [Contrat OpenAPI principal](../../connaissance-client-api/src/main/resources/connaissance-client-api.yaml) | Opérations HTTP et formats déclarés |
| [Contrat AsyncAPI](../../connaissance-client-event-adapter/src/main/resources/adresse-asyncapi-3.yaml) | Canal et contenu déclarés des messages d'adresse |
| [Contrat du service de codes postaux](../../connaissance-client-cp-adapter/src/main/resources/code-postaux-api.yaml) | Recherche externe des communes |
| [Modèle de domaine déclaré](../../connaissance-client-domain/src/main/resource/domain-model.yml) | Contrat de données métier, au statut brouillon |
| [Modèle de stockage déclaré](../../connaissance-client-db-adapter/src/main/resource/mongodb-model.yml) | Contrat de données de stockage, au statut brouillon |
| [POM parent](../../pom.xml) | Modules, versions et génération/build |
| [Constitution proposée](../../.specify/memory/constitution.md) | Principes de revue proposés, non encore ratifiés |

Les descriptions narratives des contrats ne prouvent pas à elles seules l'existence des mécanismes évoqués. Les écarts, hypothèses et points non vérifiés sont repris à la section 7.

## 2. Vue d'ensemble et architecture

Le service gère des fiches de connaissance client : création, consultation, remplacement de l'adresse ou de la situation familiale et suppression. Le domaine définit les ports de stockage, de validation postale et de notification. L'application assemble les adaptateurs ; l'API transforme les représentations HTTP en objets métier. Le serveur MCP est un consommateur séparé, pas un composant du domaine.

```mermaid
flowchart LR
    U["Consommateur HTTP"] -->|JSON / HTTP| API["API : contrôleur généré + délégué"]
    AI["Client MCP"] --> MCP["Serveur MCP séparé"]
    MCP -->|HTTP : liste, création, modifications| API
    subgraph APP["Application Spring Boot : assemblage et configuration"]
      API --> DOM["Service et modèles métier"]
      DOM -->|port dépôt client| DBAD["Adaptateur de persistance"]
      DOM -->|port validation postale| CPAD["Adaptateur codes postaux"]
      DOM -->|port événement adresse| EVAD["Adaptateur événementiel"]
    end
    DBAD -->|lecture / écriture| DB[("MongoDB : connaissanceclient")]
    CPAD -->|GET communes par code postal| IGN["Service IGN de codes postaux"]
    EVAD -->|publication demandée| KAFKA["Kafka : event.adresse.v1"]
    OBS["Supervision"] -->|santé / métriques| APP
```

Le schéma représente les interactions visibles dans les sources, non une topologie de production vérifiée. Le contrat AsyncAPI décrit aussi une opération de réception ; le module ne configure la génération que du producteur, et aucun consommateur métier n'a été identifié dans les sources du projet. Sources : [assemblage](../../connaissance-client-app/src/main/java/com/sqli/workshop/ddd/connaissance/client/ConnaissanceClientApplication.java), [POM événementiel](../../connaissance-client-event-adapter/pom.xml), [configuration](../../connaissance-client-app/src/main/resources/application.yml), [serveur MCP](../../connaissance-client-mcp/server.py).

### Déroulement des opérations d'écriture

1. **Création** : conversion HTTP → création d'un UUID → vérification code postal/ville → enregistrement → demande d'envoi d'un message d'adresse → retour de la fiche.
2. **Changement d'adresse** : recherche client → vérification code postal/ville → remplacement de l'adresse → enregistrement → demande d'envoi → retour de la fiche.
3. **Changement de situation** : recherche client → remplacement du statut et du nombre d'enfants → enregistrement → retour de la fiche ; ni appel postal ni événement d'adresse.
4. **Suppression** : suppression par identifiant au dépôt, sans contrôle préalable dans le service.

L'ordre est visible dans [ConnaissanceClientServiceImpl](../../connaissance-client-domain/src/main/java/com/sqli/workshop/ddd/connaissance/client/domain/ConnaissanceClientServiceImpl.java) et [ConnaissanceClientDelegate](../../connaissance-client-api/src/main/java/com/sqli/workshop/ddd/connaissance/client/api/ConnaissanceClientDelegate.java).

## 3. Contrat HTTP et comportement déduit

Base : `/v1/connaissance-clients`, échanges JSON ; les identifiants sont des UUID. L'OpenAPI 3.0.1 est versionné 2.1.0, tandis que le POM parent est en 2.2.0-SNAPSHOT : ce sont des versions de périmètres différents.

| Opération | Contrat | Code du délégué et du service |
| --- | --- | --- |
| `GET /v1/connaissance-clients` | 200, tableau de fiches, éventuellement vide ; 400/401/403/409 déclarés | 200 avec toutes les fiches du dépôt ; pas de pagination, tri ni recherche implémentés à cette frontière. |
| `POST /v1/connaissance-clients` | Corps `ConnaissanceClientIn` ; 201 avec fiche ; 400/401/403/409 déclarés | UUID créé ; contrôle postal avant sauvegarde, puis notification ; 201 et fiche si le traitement aboutit ; adresse non reconnue : 400 sans corps construit par le délégué. |
| `GET /v1/connaissance-clients/{id}` | 200 avec fiche ; 400/404/500 déclarés | 200 si présent, 404 sans corps construit par le délégué sinon. |
| `DELETE /v1/connaissance-clients/{id}` | 200 ; 400/404/500 déclarés | Appel de suppression par identifiant puis 200 si aucune exception ; aucune vérification d'existence ni émission d'événement dans le chemin examiné. |
| `PUT /v1/connaissance-clients/{id}/adresse` | Corps `Adresse` complet ; 200 avec fiche ; 400/404/422/500 déclarés | Recherche puis validation, sauvegarde et notification ; 404 si client absent, 422 si adresse non reconnue, 500 en cas d'exception capturée ; ces réponses d'erreur sont construites sans corps par le délégué. |
| `PUT /v1/connaissance-clients/{id}/situation` | Corps `Situation` complet ; 200 avec fiche ; 400/404/500 déclarés | Recherche puis sauvegarde ; 404 si absent, 400 pour `IllegalArgumentException`, 500 pour les autres exceptions capturées ; erreurs construites sans corps par le délégué. |

La validation des champs au point d'entrée est demandée par la configuration du générateur ([POM API](../../connaissance-client-api/pom.xml)) et des tests HTTP existent ; son comportement exact pour chaque champ et chaque échec n'a pas été exécuté ici. Les erreurs provenant de la couche Web peuvent donc avoir un traitement différent de celles construites directement par le délégué. Le contrat décrit `ApiErrorResponse`, mais le délégué ne le construit pas pour ses erreurs explicites.

Pour les deux `PUT`, le délégué réutilise un en-tête `X-Correlation-ID` non vide ou génère un UUID, l'ajoute au contexte de journalisation et à la réponse **de succès** ; les réponses d'erreur explicites ne l'ajoutent pas. Il n'est pas ajouté explicitement au message d'adresse. Les commentaires qui parlent de `PATCH` contredisent les opérations `PUT` du contrat. Sources : [OpenAPI](../../connaissance-client-api/src/main/resources/connaissance-client-api.yaml), [délégué](../../connaissance-client-api/src/main/java/com/sqli/workshop/ddd/connaissance/client/api/ConnaissanceClientDelegate.java).

## 4. Données et règles

### 4.1 Fiche client

| Champ HTTP / stockage | Domaine | Contrat HTTP | Particularités observées |
| --- | --- | --- | --- |
| `id` | UUID | Facultatif dans le schéma de sortie, absent de l'entrée | UUID créé côté domaine pour une nouvelle fiche ; converti en chaîne pour le stockage. |
| `nom`, `prenom` | Types valeur `Nom`, `Prenom` | Obligatoires ; 2 à 50 caractères ; lettres ASCII, espace, virgule, point, apostrophe et tiret | Les annotations existent sur les types métier, sans validation automatique par le seul constructeur. |
| `ligne1` | `Adresse.ligne1` | Obligatoire ; 2 à 50 caractères ; même jeu plus chiffres | Aplatie dans le document stocké. |
| `ligne2` | `Adresse.ligne2` | Facultative ; mêmes contraintes que `ligne1` si fournie | `Optional` dans le domaine, valeur absente représentée par `null` dans le stockage. |
| `codePostal` | `Adresse.codePostal` | Obligatoire ; exactement 5 caractères `[A-Z0-9]` | Le contrat n'impose pas uniquement des chiffres malgré certaines descriptions. |
| `ville` | `Adresse.ville` | Obligatoire ; mêmes contraintes que `nom` | Comparaison au `nomCommune` IGN sans distinction de casse ; pas de normalisation supplémentaire visible. |
| `situationFamiliale` | Énumération | Obligatoire ; `CELIBATAIRE`, `MARIE`, `DIVORCE`, `VEUF`, `PACSE` | Conversion par nom de valeur entre couches. |
| `nombreEnfants` | Entier | Obligatoire ; de 0 à 20 inclus | Le service métier ne vérifie pas lui-même les bornes ; elles sont déclarées au contrat HTTP et au modèle de données. |

En entrée comme en sortie HTTP et en stockage, l'adresse est aplatie dans la fiche ; elle est un objet distinct dans le domaine et dans le message d'adresse. Le schéma de stockage annonce un identifiant unique ; la classe utilise `@Id`, sans autre index d'unicité métier observé. Sources : [schémas HTTP](../../connaissance-client-api/src/main/resources/connaissance-client-api.yaml), [Client](../../connaissance-client-domain/src/main/java/com/sqli/workshop/ddd/connaissance/client/domain/models/Client.java), [Adresse](../../connaissance-client-domain/src/main/java/com/sqli/workshop/ddd/connaissance/client/domain/models/types/Adresse.java), [ClientDb](../../connaissance-client-db-adapter/src/main/java/com/sqli/workshop/ddd/connaissance/client/db/ClientDb.java), [mapping](../../connaissance-client-db-adapter/src/main/java/com/sqli/workshop/ddd/connaissance/client/db/ClientDbMapper.java).

### 4.2 Communes et validation

Le contrat externe Swagger 2.0 déclare `GET /api/codes-postaux/communes/{codePostal}` et une liste de communes avec `codePostal`, `codeCommune`, `nomCommune` et `libelleAcheminement`. L'adaptateur recherche uniquement une correspondance `equalsIgnoreCase` entre la ville et `nomCommune`. Une réponse 2xx sans corps ou sans correspondance et les exceptions HTTP client capturées aboutissent à `false` ; les autres exceptions ne sont pas capturées par cette méthode. Source : [CodePostauxServiceImpl](../../connaissance-client-cp-adapter/src/main/java/com/sqli/workshop/ddd/connaissance/client/cpostal/CodePostauxServiceImpl.java).

### 4.3 Message d'adresse

Le contrat AsyncAPI 3 déclare le canal Kafka `event.adresse.v1`, un message JSON `adresseMessage` et un objet comportant `clientId` et `adresse` avec `destinataire`, `ligne1`, `ligne2`, `codePostal`, `ville`. **Aucune liste `required` n'est déclarée dans ce schéma**, même si l'adaptateur renseigne tous ces champs sauf `ligne2` lorsqu'elle est absente. Il compose le destinataire avec le nom, un espace puis le prénom. Le contrat ne définit ni clé, ni identifiant de corrélation, ni garantie de livraison dans le payload. Sources : [AsyncAPI](../../connaissance-client-event-adapter/src/main/resources/adresse-asyncapi-3.yaml), [AdresseEventServiceImpl](../../connaissance-client-event-adapter/src/main/java/com/sqli/workshop/ddd/connaissance/client/event/AdresseEventServiceImpl.java).

## 5. Composants et exploitation

| Composant | Responsabilité effective identifiée |
| --- | --- |
| `connaissance-client-api` | Génération d'interface et de DTO depuis OpenAPI, conversions et réponses HTTP dans le délégué. |
| `connaissance-client-domain` | Modèle client, types, règles de parcours et trois ports externes. |
| `connaissance-client-db-adapter` | `MongoRepository`, conversion domaine/document, collection `connaissanceclient`. Le nom exact `Error` déclenche une erreur simulée avant sauvegarde. |
| `connaissance-client-cp-adapter` | Client généré depuis le contrat postal et comparaison de ville. |
| `connaissance-client-event-adapter` | Génération de modèle/producteur depuis AsyncAPI, construction et demande d'envoi du message. |
| `connaissance-client-app` | Assemblage Spring, sécurité, configuration MongoDB/Kafka, documentation et indicateurs techniques. |
| `connaissance-client-mcp` | Processus séparé exposant quatre outils : liste, création, modification d'adresse et de situation. Il appelle l'API en HTTP ; aucun outil dédié à la consultation individuelle ou à la suppression dans `server.py`. |

Le MCP charge la documentation HTTP au démarrage et utilise une adresse locale codée dans le script ; son outil de situation fournit `0` si le nombre d'enfants manque, et ses descriptions contiennent des affirmations non corroborées par le backend. Source : [serveur MCP](../../connaissance-client-mcp/server.py).

La configuration expose notamment santé, informations, métriques et Prometheus ; un indicateur rapporte l'état du registre de circuit breaker IGN. Cela ne prouve pas que les appels IGN alimentent ce circuit. Les configurations [Docker Compose](../../env-tests/docker/docker-compose.yml), [Dockerfile](../../Dockerfile) et [Kubernetes](../../env-tests/k8s/cclient-deployment.yaml) sont des supports d'exécution présents, pas une preuve de déploiement effectif. La configuration locale contient des paramètres de connexion sensibles ; leurs valeurs ne sont pas reproduites ici.

## 6. Tests et niveau de preuve

- Tests unitaires de domaine, de délégué, de mapping, de dépôt et de validation postale présents dans les répertoires `src/test` de leurs modules.
- [ConnaissanceClientApiIT](../../connaissance-client-api/src/test/java/com/sqli/workshop/ddd/connaissance/client/generated/api/server/ConnaissanceClientApiIT.java) utilise MockMvc autonome avec ports simulés ; il couvre notamment liste, création et une entrée invalide.
- [PutAdresseIntegrationTest](../../connaissance-client-app/src/test/java/com/sqli/workshop/ddd/connaissance/client/integration/PutAdresseIntegrationTest.java) et [PutSituationIntegrationTest](../../connaissance-client-app/src/test/java/com/sqli/workshop/ddd/connaissance/client/integration/PutSituationIntegrationTest.java) utilisent le contexte Spring et des doublures ; le test d'adresse simule dépôt, validation et producteur malgré certains commentaires « end-to-end ».
- [CodePostauxServiceImplIT](../../connaissance-client-cp-adapter/src/test/java/com/sqli/workshop/ddd/connaissance/client/cpostal/CodePostauxServiceImplIT.java) instancie le client postal réel et dépend du service externe.
- Le POM configure Failsafe pour `*IT.java` ; les classes `*IntegrationTest.java` ont un nom correspondant à la convention usuelle des tests unitaires. Aucun résultat de build, couverture ou test n'est revendiqué ici.

## 7. Écarts et risques à soumettre à validation

| Constat / source | Conséquence ou limite |
| --- | --- |
| L'OpenAPI annonce JWT, droits, chiffrement et audit ; `security: []` et [SecurityConfig](../../connaissance-client-app/src/main/java/com/sqli/workshop/ddd/connaissance/client/config/SecurityConfig.java) autorisent toutes les requêtes. | Authentification et contrôle d'accès non imposés par la chaîne examinée ; chiffrement et audit complet non établis. La conformité réglementaire ne peut pas être déduite des descriptions. |
| La sécurité désactive CSRF et autorise toutes les origines ; les en-têtes CORS autorisés/exposés n'incluent pas `X-Correlation-ID`. | La politique réelle et l'utilisation de cet en-tête depuis un navigateur nécessitent une revue adaptée au déploiement. |
| L'OpenAPI décrit `ApiErrorResponse`, mais le délégué construit plusieurs erreurs sans corps. | Les consommateurs ne peuvent pas supposer que toutes les erreurs respectent ce schéma. |
| La suppression déléguée ne vérifie pas l'existence, alors que le contrat annonce 404 ; les descriptions évoquent cascade, notifications et archivage. | Ces effets supplémentaires ne sont pas établis par le chemin de suppression examiné. |
| Le service enregistre avant l'envoi et ignore le booléen retourné par le port ; l'adaptateur retourne `true` après appel du producteur. | En cas d'échec après sauvegarde, la cohérence stockage/message et la livraison ne sont pas garanties par le code examiné. Aucune transaction distribuée ou stratégie de rattrapage n'a été identifiée. |
| Le code postal possède une configuration de circuit breaker et une documentation de fallback, mais `validateCodePostal` ne porte pas l'annotation importée et aucun fallback n'y est implémenté. | On ne peut pas affirmer que le circuit protège cet appel ni qu'un mode dégradé existe ; l'indicateur de santé ne prouve pas la disponibilité réelle d'IGN. |
| Le modèle de domaine déclaré référence `#/schema/5` pour l'adresse du client alors que l'entrée 5 est `Ville` ; l'adresse déclarée y référence aussi `#/schema/5` pour la ville. | Le premier lien du modèle déclaré paraît erroné : la classe `Client` utilise bien un objet `Adresse`. |
| `LigneAdresse` métier déclare une expression sans chiffres ; les contrats HTTP, stockage et événement autorisent les chiffres. | Incohérence de validation potentielle ; les annotations des records ne sont pas exécutées automatiquement par leur construction. |
| Les descriptions HTTP évoquent une fiche unique par client, email, cache, performances et transactionnalité. | Aucune preuve suffisante de ces garanties dans les chemins examinés ; il n'y a pas de champ email dans les schémas de fiche. Les chiffres de performance documentés ne sont pas des mesures. |
| La journalisation des modifications comprend des informations d'adresse et de situation ; des paramètres de connexion figurent dans les configurations locales. | Risque d'exposition de données personnelles ou de secrets selon les accès et l'environnement ; aucune valeur sensible n'est reproduite dans ce document. |
| Le contrat AsyncAPI décrit émission et réception, mais le build ne sélectionne que `sendAdresseMessage`. | Ne pas déduire qu'un consommateur d'événements existe dans ce service. |
| Le schéma HTTP de sortie ne rend pas `id` obligatoire ; le code produit normalement un UUID pour une nouvelle fiche. | La garantie de présence de l'identifiant est plus faible dans le schéma que dans le chemin de création observé. |

## 8. Points ouverts pour la validation

1. Confirmer le périmètre et les écarts à retenir comme dette, en particulier accès aux données, journalisation et enchaînement enregistrement/notification.
2. Décider si les descriptions contractuelles non corroborées sont des exigences futures ou de la documentation à corriger ; aucune évolution n'est prescrite par ce constat.
3. Avant d'affirmer les comportements effectifs en production, exécuter les tests adaptés avec leurs prérequis, puis vérifier les configurations réellement déployées et les échanges externes.
