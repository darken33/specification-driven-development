# Contrat d'interface et de service

Références : [spécification](../spec.md), [modèle](../data-model.md) et [OpenAPI source](../../../input/connaissance-client-api.yaml). Ce document décrit l'utilisation côté client ; il ne remplace pas le contrat externe.

## Opérations

| Parcours | Requête | Succès contractuel | Résultat utilisé |
| --- | --- | --- | --- |
| Liste | `GET /v1/connaissance-clients` | 200 | Tableau de fiches, éventuellement vide. |
| Création | `POST /v1/connaissance-clients` | 201 | Fiche complète créée. |
| Détail | `GET /v1/connaissance-clients/{id}` | 200 | Fiche complète. |
| Suppression | `DELETE /v1/connaissance-clients/{id}` | 200 | Pas de corps requis ; retour à la liste actualisée. |
| Adresse | `PUT /v1/connaissance-clients/{id}/adresse` | 200 | Fiche complète mise à jour. |
| Situation | `PUT /v1/connaissance-clients/{id}/situation` | 200 | Fiche complète mise à jour. |

Les corps JSON suivent le [modèle](../data-model.md). Le mock respecte ces structures et codes et utilise le même contrat de service ; aucun appel HTTP n'est émis en mode mock. Les réponses et identifiants sont vérifiés à l'exécution ; une réponse incohérente n'est pas présentée comme une fiche valide. Les cartes avec identifiant manquant ou invalide restent visibles, avec action désactivée et explication accessible. À la création, une réponse sans identifiant exploitable ne permet pas de naviguer vers un détail et doit être signalée comme incomplète ; proposer de vérifier la liste.

## États et actions

- Liste : chargement, fiches, vide avec création possible, ou erreur avec nouvelle tentative. Détail introuvable ou illisible : message et retour à la liste.
- Création et modifications : boutons indisponibles si invalide ou en cours d'envoi ; erreurs proches des champs ; conserver les saisies lors des refus ou résultats inconnus. Le bouton de modification du nom est visible mais désactivé, avec explication accessible.
- Suppression : confirmation identifiant la personne et indiquant l'irréversibilité ; annulation sans requête. Succès confirmé : liste actualisée et message. Échec ou résultat inconnu : pas de message de succès.
- Réponses de refus explicite : 400 validation, 401/403 accès, 404 introuvable, 409 conflit, 422 adresse refusée ; afficher une explication adaptée sans exposer de détails techniques ou de données personnelles superflues. Les codes réellement documentés dépendent de l'opération.
- Transport interrompu, 5xx ou réponse d'écriture inattendue/inexploitable : résultat potentiellement inconnu ; préserver les saisies, proposer de consulter la liste ou la fiche avant toute nouvelle tentative et ne pas répéter automatiquement. Une réponse de lecture inattendue est une erreur, pas un état vide.

## Interface et interaction

L'interface française reprend les six maquettes : cartes d'accueil, nouveau client, fiche et trois fenêtres. Les contrôles sont nommés, les erreurs associées aux champs, le focus visible et les mises en page utilisables sur écran étroit. Les modales reçoivent et retiennent le focus puis le rendent au déclencheur. Avant annulation, navigation ou fermeture avec changements restants, demander confirmation ; pour rechargement/fermeture du navigateur, utiliser la confirmation native sous réserve des limites décrites dans [research.md](../research.md).

Les commandes de test ne sont visibles qu'en mode mock : sélectionner une opération et un scénario d'erreur pertinent, puis déclencher cette opération ; l'erreur est consommée une fois. La réinitialisation restaure les données initiales et efface le scénario. Les erreurs de persistance du mock sont signalées ; aucune substitution silencieuse du service réel n'est permise.
