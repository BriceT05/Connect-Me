# Rapport de mission — Rédaction et publication du TAD

| | |
|---|---|
| **Mission** | Rédaction du document d'architecture technique (TAD) et mise en place de la documentation du dépôt |
| **Date** | 15 décembre 2026 |
| **Catégorie** | Développement (conception) |
| **Statut** | Terminée. Le TAD attend la validation du CTO et du Product Owner. |

## Objectif

Préparer la fondation technique de CONNECT-ME, projet qui démarre de zéro : comprendre le produit à partir de la maquette Figma, proposer une architecture complète (mobile, Web, administration, API, base de données, messagerie, appels, matchmaking, authentification, paiements, notifications, modération) avec le français et l'anglais intégrés dès la conception, puis publier le tout sur GitHub. Aucune fonctionnalité ne devait être développée.

## Travail réalisé

1. **Vérification de l'existant** : le dossier local et le dépôt GitHub étaient vides, ce que le Product Owner a confirmé comme volontaire.
2. **Étude de la maquette Figma** : inventaire des 32 écrans mobiles (accueil, compte, mise en relation texte/audio/vidéo, appels, amis, Premium, sécurité), lecture du Design System (thème sombre, accent violet-indigo, rouge pour la sécurité, typographie sans-serif) et des offres Premium (0 $, 9,99 $/mois, 59,99 $/an).
3. **Rédaction du TAD v0.1** : 14 sections (synthèse, produit, principes, vue d'ensemble, technologies, dossiers, backend, base de données, services externes, multilinguisme, coûts, risques, phases, décisions à prendre).
4. **Version HTML** générée à partir du Markdown (même contenu, mise en page avec schéma d'architecture), aussi publiée en artifact privé : https://claude.ai/artifact/5ZJmUpp95JDbJ8Z46XFFnB.
5. **Organisation du dépôt** : README, `.gitignore`, journal des décisions, ce rapport.

## Fichiers créés

| Fichier | Rôle |
|---|---|
| `docs/architecture/TAD-connect-me.md` | TAD, version de référence |
| `docs/architecture/TAD-connect-me.html` | TAD mis en page, généré depuis le Markdown |
| `docs/decisions/technical-decisions.md` | Journal des décisions (acceptées, proposées, questions ouvertes) |
| `docs/reports/development/2026-12-15-redaction-publication-tad.md` | Ce rapport |
| `README.md` | Présentation du projet, état, index de la documentation, règles |
| `.gitignore` | Exclusion des dépendances, builds, secrets et fichiers temporaires |

## Fichiers modifiés

Aucun (premier commit du dépôt).

## Technologies et outils utilisés

- Figma (lecture de la maquette dans le navigateur).
- Markdown ; conversion en HTML avec la bibliothèque `marked` 15.0.12 (script hors dépôt).
- Git et GitHub.

## Tests effectués et résultats

| Vérification | Résultat |
|---|---|
| Rendu de la version HTML dans un navigateur (en-tête, schéma, sommaire, tableaux) | Conforme |
| Recherche de secrets dans les fichiers commités (mots de passe, clés, tokens, `.env`) | Aucun secret trouvé |
| Présence des fichiers sur GitHub après le push | Vérifiée (voir le compte rendu de la mission) |

Aucun test applicatif : il n'y a pas encore de code.

## Problèmes rencontrés et solutions

| Problème | Solution |
|---|---|
| Quota de l'outil Figma MCP épuisé (plan Starter) : impossible d'extraire les variables du Design System | Maquette lue visuellement dans le navigateur. Les valeurs exactes (couleurs, polices, espacements, rayons) restent à extraire en phase 0. |
| L'écran de choix de langue, l'application Web, l'administration et la vérification d'âge n'existent pas dans Figma | Listés dans le TAD (§1.4) avec une proposition ; maquettes à produire avant les phases concernées. |
| Tarifs des fournisseurs susceptibles de changer | Coûts présentés comme ordres de grandeur à vérifier avant engagement. |

## Décisions prises

Voir `docs/decisions/technical-decisions.md` : D-001 à D-004 acceptées, P-001 à P-009 proposées, Q-001 à Q-008 ouvertes.

## Points restant à traiter

- Validation du TAD par le CTO et le Product Owner, et réponses aux questions Q-001 à Q-008.
- Extraction des tokens Figma (dès que le quota Figma MCP le permet, ou via une offre Figma supérieure).
- Conception dans Figma de l'écran de choix de langue, puis des écrans Web, administration et vérification d'âge.
- Avis juridique sur les rencontres vidéo (protection des mineurs, règles des stores, RGPD/DSA).

## Prochaine étape recommandée

Après validation du TAD : **phase 0 — Fondations**. Initialisation du monorepo, CI, tokens Figma, package i18n FR/EN, écran de choix de langue, authentification et premier schéma de base de données.
