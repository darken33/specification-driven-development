# Modèle de données : gestion des clients

Le [contrat OpenAPI](../../input/connaissance-client-api.yaml) fait autorité pour les noms et structures transmis.

## Fiche client

| Champ JSON | Type | Règle |
| --- | --- | --- |
| `id` | chaîne UUID | Fourni normalement en sortie, mais non obligatoire dans le schéma ; vérifier son exploitabilité avant navigation ou écriture. Absent de la création. |
| `nom`, `prenom` | chaînes requises | 2 à 50 caractères ; lettres ASCII, espace, virgule, point, apostrophe ou tiret. |
| `ligne1` | chaîne requise | 2 à 50 caractères ; mêmes caractères et chiffres ASCII. |
| `ligne2` | chaîne facultative | Si présente, mêmes règles que `ligne1` ; omettre si vide, y compris pour supprimer l'ancienne ligne lors du PUT complet. |
| `codePostal` | chaîne requise | Exactement cinq caractères parmi `A-Z` et `0-9` ; préserver les zéros initiaux. |
| `ville` | chaîne requise | Mêmes règles que `nom`. |
| `situationFamiliale` | enum requise | `CELIBATAIRE`, `MARIE`, `DIVORCE`, `VEUF`, `PACSE`. |
| `nombreEnfants` | entier requis | 0 à 20 inclus ; toutes les combinaisons avec la situation sont autorisées. |

Le JSON est plat ; l'adresse et la situation sont des regroupements de champs pour les formulaires et les mises à jour, pas des objets imbriqués dans la fiche. Les caractères accentués sont refusés conformément au schéma existant. Les initiales sont calculées pour l'affichage et ne sont pas envoyées.

## Charges d'écriture

- Création : tous les champs requis sauf `id`, et `ligne2` seulement si renseignée.
- Adresse : `ligne1`, `codePostal`, `ville` et éventuellement `ligne2` ; remplacement complet de l'adresse, sans modifier l'identité ni la situation.
- Situation : `situationFamiliale` et `nombreEnfants` ensemble, sans modifier les autres champs.
- Suppression : identifiant dans le chemin, aucun corps.

## Jeu simulé et états

Le jeu simulé contient une liste de fiches fictives dotées d'UUID distincts et, au plus, un scénario d'erreur armé avec son opération cible. La réinitialisation restaure le jeu initial déterministe et efface le scénario ; une erreur est consommée à la prochaine opération ciblée, avant mutation. Les créations produisent de nouveaux UUID distincts des fiches existantes.

Une lecture passe par chargement puis contenu, vide ou erreur ; une fiche inexistante est distincte d'une fiche valide. Une écriture passe par saisie ou confirmation, envoi unique, puis résultat confirmé, refus explicite ou résultat inconnu. Une erreur conserve la saisie ; seul un résultat confirmé actualise la fiche affichée comme acquise. Un formulaire est modifié si sa valeur diffère de son état initial ou du dernier état enregistré.
