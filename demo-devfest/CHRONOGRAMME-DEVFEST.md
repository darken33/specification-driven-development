# Chronogramme DevFest Paris : vendredi 27/11/2026

Talk : **Specification Driven Development : Développer à l'ère des LLMs**. Slot de **45 minutes, questions incluses**. Deck : `DEVFEST_Specification-Driven-Development.v2.pptx` (26 slides).

**Avant de monter :** noter l'heure de départ réelle (montre ou téléphone) : **H0 = ____ h ____**. Chaque ligne ci-dessous se lit : « à H0 + t, je dois être sur cette slide ».

---

## 1. Chronogramme

| H0 + | Durée | Slides | Bloc | Repères |
|---|---|---|---|---|
| 0:00 | 2' | 1-3 | **Intro** : qui suis-je, SQLI | Ne pas détailler SQLI |
| 2:00 | 4' | 4-6 | **SDD** : frise « Écrire d'abord » (5 × 15 s) puis workflow Spec-Kit | Question à la salle : « Qui a déjà écrit une spécification que personne n'a lue ? » |
| 6:00 | 4' | 7-10 | **Champ d'expérimentation** : C4, contrat OpenAPI, maquettes | Montrer les cadres rouges (Accueil Client, Connaissance Client) |
| **10:00** | | | **POINT DE CONTRÔLE 1** : démarrer le front | |
| 10:00 | 0'30 | 11 | Intercalaire **Accueil Client** (front) | |
| 10:30 | 2' | 12 | Constitution (session rejouée dans VS Code) | |
| 12:30 | 2'30 | 13 | Spécification | |
| 15:00 | 2'30 | 14 | **Clarification** : temps fort, questions de l'IA en grand | Dialogue avec la salle |
| 17:30 | 1'30 | 15 | Plan (8 phases) | |
| 19:00 | 1' | 16 | Tâches (43 tâches, 8 phases) | |
| 20:00 | 2' | 17 | Implémentation (session rejouée) | |
| 22:00 | 1' | | **Démo du front en mode mock** | `npm run start:mock` |
| **23:00** | | | **POINT DE CONTRÔLE 2** : fin du front | |
| 23:00 | 0'30 | 18 | Intercalaire **Connaissance Client** (back) | |
| 23:30 | 2' | 19 | Constitution (rétro-ingénierie) | |
| 25:30 | 4' | 20 | **Rétro-spécification** | |
| 29:30 | 2' | | « Maintenant on peut faire du SDD » | |
| **31:30** | | | **POINT DE CONTRÔLE 3** : fin du back | |
| 31:30 | 2' | 21-22 | **La touche finale** : bascule vers le vrai back | `npm run start:real`, **un silence avant le clic** ; d'autres noms apparaissent (seed) |
| 33:30 | 2' | | **Sondage à main levée** (4 questions, 30 s chacune) | Design, fluidité, messages d'erreur, clavier ; ferme **T042** |
| 35:30 | 1' | | Réserve (anecdote `ligne2: null` à l'oral, ou « backend arrêté » + « Réessayer ») | Première chose à sacrifier |
| **36:30** | | | **POINT DE CONTRÔLE 4** : début de la conclusion | |
| 36:30 | 1'30 | 23-24 | Conclusion : intercalaire et tableau des approches | Notes = notre ressenti |
| 38:00 | 1'30 | 25 | À retenir (3 idées), **TOUJOURS VÉRIFIER CE QUE GÉNÈRE VOTRE IA** en dernier | |
| 39:30 | 0'30 | 26 | Merci, QR code | |
| **40:00** | 5' | | **Questions** | Ne jamais couper |
| 45:00 | | | Fin | |

Total : 45 minutes, **sans tampon** hormis la réserve de 1' à 35:30.

---

## 2. Si tu es en retard

Retard constaté à un point de contrôle, coupes **dans cet ordre** :

| Retard | Coupe | Gain |
|---|---|---|
| > 1' à 10:00 ou 23:00 | Réserve (35:30) supprimée d'avance, pas d'anecdote orale | 1' |
| > 2' à 23:00 | Fusionner plan et tâches du front (slides 15 et 16, un seul passage) | 1' |
| > 2' à 23:00 | Démo du mock réduite à 30 secondes | 30" |
| > 2' à 31:30 | Sondage réduit à **la seule question 3** (messages d'erreur, SC-006) | 1'30 |
| > 3' à 31:30 | Rétro-ingénierie : ne montrer que la rétro-spec, sauter « maintenant on peut faire du SDD » | 2' |
| Toujours | **Ne jamais couper les questions ni la phrase finale** | |

**Si tu es en avance** (rare) : « backend arrêté », écran d'erreur, relance, « Réessayer » ; ou l'anecdote `ligne2: null` (la spec protège).

---

## 3. Différences avec `REPRISE-2026-11-24.md`

- La **bascule vers le vrai back** est placée **après** le back (slides 21-22), comme dans le deck, et non dans le bloc front.
- Le **sondage** de 2 minutes est ajouté ; la section « Questions » reste à 5 minutes.
- Le front dure **13 minutes** (au lieu de 15) pour tenir 45 minutes avec le sondage.
- La bascule se fait en **commande** (`npm run start:real`), sans slide dédiée.

---

## 4. Avant de monter sur scène

- Heure de départ notée (H0).
- Export PDF du deck fait le matin (date du pied de page = 27/11).
- Back, seed et `docker-compose` démarrés ; front en mode mock prêt (`npm run start:mock`), `npm run start:real` dans un second terminal.
- Plan B hors ligne : vidéo de secours de la bascule (30 s), captures de la réponse IGN.
- Une personne volontaire pour compter les mains.
