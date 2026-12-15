# Rapport de mission — Révision de l'architecture technique (TAD v0.2)

| | |
|---|---|
| **Mission** | Révision du TAD après la revue CTO « validé sous conditions » |
| **Date** | 15 décembre 2026 |
| **Catégorie** | Architecture |
| **Statut** | Terminée. Le TAD v0.2 est prêt pour une nouvelle revue CTO et attend les arbitrages du Product Owner. |
| **Rôles** | Développeur principal et architecte : Claude · CTO : ChatGPT · Product Owner : validation des décisions |

## Objectif

Traiter les sept observations du CTO sur le TAD v0.1 :
- A. Risque de publication sur l'App Store et Google Play.
- B. Authentification et sécurité du backend.
- C. Audio et vidéo.
- D. Modération.
- E. Base de données.
- F. Internationalisation.
- G. Budget.

Reprendre aussi les questions Q-001 à Q-008, sans développer de fonctionnalité et sans transformer une proposition en décision acceptée.

## Point de départ vérifié sur GitHub

- `main` contenait un seul commit, `28b20a8`, identique à la copie locale.
- Documents lus : README, TAD v0.1, journal des décisions, rapport `docs/reports/development/2026-12-15-redaction-publication-tad.md`.
- Dernière tâche réellement terminée : publication du TAD v0.1. Aucun code applicatif.

## Travail réalisé

1. **Recherche dans les sources officielles**, consultées le 15/12/2026 :
   - Apple : App Store Review Guidelines et actualités d'octobre et novembre 2026 ;
   - Google Play : contenu généré par les utilisateurs, normes de protection de l'enfance, contenu restreint par âge, paiements, frais de service ;
   - Supabase : clés de signature JWT, clés d'API, RLS, connexion Apple et Google, régions ;
   - LiveKit : tarifs, jetons et permissions, API serveur, webhooks, enregistrement, résidence des données ;
   - grilles tarifaires de 15 services ;
   - Commission européenne : lignes directrices sur la protection des mineurs, solution de vérification d'âge ;
   - NCMEC.

   Toutes les références sont listées au §18 du TAD.
2. **Rédaction du TAD v0.2** (19 sections) :
   - nouvelle section « Risques de publication sur Apple App Store et Google Play » (§3), avec trois scénarios et une stratégie recommandée ;
   - sections détaillées sur l'authentification et la sécurité (§6), l'audio et la vidéo (§7), la modération (§8), la base de données (§9), l'i18n (§10) et le budget à trois niveaux (§11) ;
   - analyse de Q-001 à Q-008 et nouvelles questions Q-009 à Q-013 (§15) ;
   - nouvelle section « Conditions préalables au démarrage du développement » (§17).
3. **Mise à jour du journal des décisions** : propositions P-001 à P-009 précisées, P-010 à P-016 ajoutées, questions Q-001 à Q-013 avec recommandation, historique.
4. **Mise à jour du README** : état du projet, stack précisée, index de la documentation.
5. **Outil de génération HTML versionné dans le dépôt** (`docs/architecture/tools/`). Il ne dépend plus d'un dossier temporaire local.

## Principaux changements entre v0.1 et v0.2

| Sujet | v0.1 | v0.2 |
|---|---|---|
| Mise en relation | Guidée, avec l'aléatoire en repli | **Plus d'aléatoire du tout** ; scénario 2 recommandé (consentement mutuel, texte d'abord), à arbitrer |
| Risque Apple | Cité comme risque | Analysé à partir des règles officielles, trois scénarios, **jalon TestFlight** avant l'audio et la vidéo |
| Vidéo | Accessible après le match | Seulement sur demande acceptée dans une conversation, âge vérifié, caméra coupée par défaut |
| Enregistrement | « Possible pour la modération » | **Déconseillé** ; aucune donnée multimédia conservée |
| Modération vidéo | Analyse d'images côté serveur | Modération réactive en V1 ; floutage sur l'appareil plus tard |
| Authentification | « JWT vérifiés par l'API » | Flux complet : JWKS ES256, rôles en base, MFA pour le personnel, RLS fermé, rôles Postgres dédiés, nouvelles clés Supabase |
| Base de données | Liste de tables | Colonnes, relations, contraintes, règles de sécurité, durées de conservation ; nouvelles tables `user_preferences`, `appeals`, `billing_events`, `devices` |
| i18n | Bibliothèques citées | Cohérence ICU démontrée (`i18next-icu` obligatoire), conventions de clés, variables, pluriels, tests CI |
| Budget à 10 000 MAU | ≈ 0,9–2 k$ (estimation sans grille) | ≈ 1,0–2,1 k$ calculé sur les grilles officielles, **hors modération humaine** (0,5 à 1 ETP) |

## Fichiers créés

| Fichier | Rôle |
|---|---|
| `docs/reports/architecture/2026-12-15-revision-tad-v0-2.md` | Ce rapport |
| `docs/architecture/tools/build-tad-html.mjs` | Génère le HTML du TAD à partir du Markdown |
| `docs/architecture/tools/tad-template.html` | Gabarit de mise en page |
| `docs/architecture/tools/README.md` | Mode d'emploi de l'outil |

## Fichiers modifiés

| Fichier | Modification |
|---|---|
| `docs/architecture/TAD-connect-me.md` | Réécrit en v0.2 |
| `docs/architecture/TAD-connect-me.html` | Regénéré depuis la v0.2 |
| `docs/decisions/technical-decisions.md` | Propositions, questions et historique mis à jour |
| `README.md` | État du projet, stack, index de la documentation |

Aucun document existant n'a été supprimé. Le rapport v0.1 dans `docs/reports/development/` est conservé tel quel.

## Technologies et outils utilisés

Consultation de pages Web officielles, Markdown, `marked` 15.0.12 pour la génération HTML, navigateur intégré pour vérifier le rendu, Git et GitHub.

## Tests effectués et résultats

| Vérification | Résultat |
|---|---|
| Cohérence des numéros (P-001 à P-016, Q-001 à Q-013, C-01 à C-08) entre le TAD, le journal et ce rapport | Conforme |
| Cohérence des totaux budgétaires (détail des postes et synthèse du §11) | Corrigée pendant la rédaction (forfait vidéo compté deux fois, ligne e-mails en double), puis conforme |
| Génération du HTML et rendu dans le navigateur (en-tête v0.2, sommaire de 19 sections, tableaux) | Conforme |
| Recherche de secrets dans les fichiers commités | Voir le compte rendu de publication de la mission |
| Présence des fichiers sur GitHub après le push | Voir le compte rendu de publication de la mission |

Aucun test applicatif : il n'y a pas de code.

## Problèmes rencontrés et solutions

| Problème | Solution |
|---|---|
| Plusieurs sources officielles inaccessibles ou vides : API Apple Declared Age Range (contenu non chargé), API Google Age Signals (pages introuvables), texte du DSA sur EUR-Lex (réponse vide), Ofcom (accès refusé), tarifs Yoti et Persona (non publics ou refusés) | Signalées **« non vérifiées »** dans le TAD (§8.1, §18). Rien n'a été déduit de mémoire. Les articles du DSA sont à confirmer par le conseil juridique. |
| Date de dernière mise à jour des règles Apple lue dans un résumé et non dans le texte brut | Indiquée comme « annoncée le 16 octobre 2026, à reconfirmer », cohérente avec l'actualité Apple du même jour |
| Usage commercial de l'offre Hobby de Vercel non confirmé | L'offre Pro est budgétée pour la production |
| Tarif de la modération de flux vidéo AWS Rekognition non affiché | Sans conséquence : cette option n'est plus proposée en V1 |
| L'outil de génération HTML vivait dans un dossier temporaire | Déplacé dans `docs/architecture/tools/` avec son mode d'emploi |

## Propositions faites (aucune n'est validée)

Voir `docs/decisions/technical-decisions.md` : P-010 à P-016 sont nouvelles. P-015, le **scénario produit 2**, demande un arbitrage explicite du Product Owner (Q-009).

## Points restant à traiter

- **Arbitrages du Product Owner** : Q-001 à Q-013, en priorité Q-009 (scénario), Q-012 (positionnement), Q-013 (modération humaine) et Q-011 (conseil juridique).
- **Nouvelle revue CTO** du TAD v0.2, notamment :
  - les §3.4 et §3.5 (scénarios et jalon TestFlight) ;
  - le §6.5 (`BYPASSRLS` pour le rôle `app_api`, autorisations uniquement dans l'API en V1) ;
  - le §7.6 (pas d'enregistrement) ;
  - le §11 (hypothèses de coûts).
- Vérifications à refaire : API de signal d'âge Apple et Google, articles du DSA, obligations britanniques si le Royaume-Uni est visé.
- Mises à jour de la maquette Figma selon le scénario retenu (C-02) et extraction des tokens (C-07).

## Prochaine étape recommandée

1. Revue du TAD v0.2 par le CTO.
2. Arbitrages du Product Owner, au minimum C-01 et C-03.
3. Si les conditions C-01, C-03, C-04, C-06 et C-07 sont levées : démarrage de la **phase 0 — Fondations**.
