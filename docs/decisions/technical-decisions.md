# Journal des décisions techniques — CONNECT-ME

Chaque décision porte un numéro, une date, un statut et sa justification. Quand une décision change, on met à jour son statut (`remplacée par D-xxx`) au lieu de la supprimer.

**Statuts** : `acceptée` · `proposée` (en attente de validation CTO/PO) · `remplacée` · `abandonnée`

## Décisions acceptées

| N° | Date | Décision | Justification |
|---|---|---|---|
| D-001 | 2026-12-15 | Le projet démarre de zéro : aucun code existant à reprendre | Confirmé par le Product Owner |
| D-002 | 2026-12-15 | GitHub (`BriceT05/Connect-Me`, branche `main`) est la source de vérité. Chaque mission se termine par un rapport dans `docs/reports/`, la mise à jour des documents, un commit et un push vérifiés | Continuité du projet indépendamment des conversations |
| D-003 | 2026-12-15 | Le fichier Figma est la référence visuelle officielle : on réutilise ses composants et on ne recrée pas ses écrans | Exigence produit |
| D-004 | 2026-12-15 | Français et anglais obligatoires dès la V1, architecture ouverte à d'autres langues ; les conversations entre utilisateurs ne sont jamais traduites automatiquement | Exigence produit |

## Décisions proposées (TAD v0.1, en attente de validation)

| N° | Décision proposée | Référence TAD |
|---|---|---|
| P-001 | TypeScript partout, monorepo Turborepo + pnpm | §4, §5 |
| P-002 | Mobile : Expo (React Native) + Expo Router + EAS | §4 |
| P-003 | Web et administration : deux applications Next.js | §4 |
| P-004 | API : NestJS en monolithe modulaire, temps réel par Socket.IO + Redis | §4, §6 |
| P-005 | Données : PostgreSQL, Auth et Storage via Supabase, ORM Prisma | §4, §7 |
| P-006 | Audio/vidéo : LiveKit Cloud (alternative : Agora) | §4 |
| P-007 | Abonnements : RevenueCat (iOS/Android) + Stripe (Web) | §4 |
| P-008 | i18n : fichiers ICU partagés dans `packages/i18n` ; i18next sur mobile et serveur, next-intl sur Web/admin ; colonne `users.locale` | §9 |
| P-009 | Hébergement : API sur Render ou Fly.io en région UE, Web/admin sur Vercel | §4 |

## Questions ouvertes (TAD §13)

| N° | Question | Recommandation |
|---|---|---|
| Q-001 | Marchés cibles et région d'hébergement | UE (Paris/Francfort) |
| Q-002 | Langue de référence et de secours | Anglais, français à parité obligatoire |
| Q-003 | Niveau de vérification d'âge | Déclaration + vérification obligatoire pour la vidéo |
| Q-004 | Conservation des messages de rencontres aléatoires | 30 jours |
| Q-005 | Appels audio/vidéo dans l'application Web | Oui, en phase 4 |
| Q-006 | Mise en relation aléatoire ou guidée | Guidée, aléatoire en repli |
| Q-007 | Prix localisés par pays | Oui |
| Q-008 | Maquettes manquantes (choix de langue, Web, admin, vérification d'âge) | Les produire dans Figma avant les phases concernées |
