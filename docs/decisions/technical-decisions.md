# Journal des décisions techniques — CONNECT-ME

Chaque décision porte un numéro, une date, un statut et sa justification. Quand une décision change, on met à jour son statut (`remplacée par …`) au lieu de la supprimer.

**Statuts** : `acceptée` (validée par le Product Owner) · `proposée` (en attente de validation CTO/PO) · `remplacée` · `abandonnée`

Dernière mise à jour : 15/12/2026, TAD v0.2.

## Décisions acceptées

| N° | Date | Décision | Justification |
|---|---|---|---|
| D-001 | 2026-12-15 | Le projet démarre de zéro : aucun code existant à reprendre | Confirmé par le Product Owner |
| D-002 | 2026-12-15 | GitHub (`BriceT05/Connect-Me`, branche `main`) est la source de vérité. Chaque mission se termine par un rapport dans `docs/reports/`, la mise à jour des documents, un commit et un push vérifiés | Continuité du projet indépendamment des conversations |
| D-003 | 2026-12-15 | Le fichier Figma est la référence visuelle officielle : on réutilise ses composants et on ne recrée pas ses écrans | Exigence produit |
| D-004 | 2026-12-15 | Français et anglais obligatoires dès la V1, architecture ouverte à d'autres langues ; les conversations entre utilisateurs ne sont jamais traduites automatiquement | Exigence produit |

## Propositions (en attente de validation)

Aucune de ces propositions n'est validée par le Product Owner.

| N° | Depuis | Proposition | Référence TAD v0.2 | Évolution |
|---|---|---|---|---|
| P-001 | v0.1 | TypeScript partout, monorepo Turborepo + pnpm | §5 | Inchangée |
| P-002 | v0.1 | Mobile : Expo + Expo Router + Expo Services (ex-EAS) | §5 | Inchangée |
| P-003 | v0.1 | Web et administration : deux applications Next.js ; admin avec MFA obligatoire | §5, §6.4 | Précisée (MFA) |
| P-004 | v0.1 | API : NestJS en monolithe modulaire, Socket.IO + Redis | §5 | Inchangée |
| P-005 | v0.1 | PostgreSQL Supabase (région UE) + Prisma, schéma `app` | §5, §9 | Précisée (schéma, rôles) |
| P-006 | v0.1 | Audio/vidéo : LiveKit Cloud, projet en région UE | §7 | Précisée |
| P-007 | v0.1 | Abonnements : RevenueCat (iOS/Android) + Stripe (Web), `entitlements` seule source de vérité | §5, §9 | Inchangée |
| P-008 | v0.1 | i18n : fichiers ICU partagés ; i18next + `i18next-icu` (mobile, API), next-intl (Web, admin) ; `users.locale` + `locale_updated_at` | §10 | Précisée (plugin ICU obligatoire, conventions) |
| P-009 | v0.1 | Hébergement : API sur Render (UE), Web et admin sur Vercel Pro | §5, §11 | Précisée |
| P-010 | v0.2 | Supabase Auth est le seul fournisseur d'identité ; JWT ES256 vérifiés par NestJS via JWKS ; rôles applicatifs dans `users.role` ; nouvelles clés `sb_publishable_` / `sb_secret_` | §6 | Nouvelle |
| P-011 | v0.2 | RLS activé et fermé pour `anon`/`authenticated` ; tables dans un schéma `app` non exposé ; API via le rôle `app_api` (sans DDL) ; migrations via `app_migrator` en CI | §6.5 | Nouvelle |
| P-012 | v0.2 | Aucun enregistrement audio ou vidéo ; seules les métadonnées d'appel sont conservées, 12 mois | §7.6, §7.7 | Nouvelle |
| P-013 | v0.2 | Modération automatique V1 avec Sightengine (texte, photos) ; floutage vidéo sur l'appareil plus tard | §8.3, §8.5 | Nouvelle (remplace l'idée d'analyse vidéo côté serveur de la v0.1) |
| P-014 | v0.2 | Vérification d'âge par estimation selfie avant tout contact (Didit ou Veriff), pièce d'identité en cas de doute ; aucun selfie ni document conservé | §8.1 | Nouvelle |
| P-015 | v0.2 | **Scénario produit 2** : rencontres guidées par le profil, consentement mutuel, texte d'abord, appels sur demande acceptée ; suppression de « Next person » et de la vidéo immédiate | §3.4, §3.5 | Nouvelle, **arbitrage PO requis** (Q-009) |
| P-016 | v0.2 | Jalon Apple : TestFlight en test externe (Beta App Review) à la fin de la phase 1, avant l'audio et la vidéo | §3.5, §12 | Nouvelle |

## Questions ouvertes

| N° | Question | Recommandation (v0.2) | Arbitrage |
|---|---|---|---|
| Q-001 | Marchés cibles et région d'hébergement | UE : Supabase Paris (`eu-west-3`), LiveKit région UE | PO |
| Q-002 | Langue de référence et de secours | Anglais en secours technique ; français à parité obligatoire | PO |
| Q-003 | Niveau de vérification d'âge | Déclaration + estimation selfie avant tout contact | PO |
| Q-004 | Conservation des messages de rencontre | 30 jours après fermeture, sauf signalement | PO |
| Q-005 | Appels sur le Web | Oui, en phase 4 | PO |
| Q-006 | Mise en relation aléatoire ou guidée | Guidée avec consentement mutuel ; **pas d'aléatoire, même en repli** (changement depuis la v0.1) | PO |
| Q-007 | Prix localisés par pays | Oui | PO |
| Q-008 | Maquettes manquantes | Les concevoir dans Figma avant les phases concernées | PO |
| Q-009 | Scénario produit (1, 2 ou 3) | Scénario 2, avec la tonalité « amitié » du scénario 3 | PO |
| Q-010 | Lancement iOS et Android ensemble, ou Android et Web d'abord si Apple refuse | Décider au jalon TestFlight | PO |
| Q-011 | Conseil juridique (CGU, confidentialité, DSA, CSAM, AIPD) | À engager avant la fin de la phase 1 | PO |
| Q-012 | Positionnement : amitié et échange, ou rencontre amoureuse | Amitié et échange | PO |
| Q-013 | Budget et organisation de la modération humaine | Une personne formée dès la bêta ; 0,5 à 1 ETP vers 10 000 MAU | PO |

## Historique

| Date | Changement |
|---|---|
| 2026-12-15 | Création du journal (TAD v0.1) : D-001 à D-004, P-001 à P-009, Q-001 à Q-008 |
| 2026-12-15 | TAD v0.2 : P-003, P-005, P-006, P-008 et P-009 précisées ; P-010 à P-016 ajoutées ; recommandation de Q-006 modifiée (plus d'aléatoire en repli) ; Q-009 à Q-013 ajoutées |
