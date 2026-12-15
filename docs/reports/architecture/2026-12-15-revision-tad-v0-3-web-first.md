# Rapport de mission — Révision du TAD v0.3 (Web First)

| | |
|---|---|
| **Mission** | Préparer le TAD v0.3 : stratégie Web First et corrections de la revue CTO de la v0.2 |
| **Date** | 15 décembre 2026 |
| **Catégorie** | Architecture |
| **Statut** | Terminée. Le TAD v0.3 est prêt pour une revue CTO et attend les arbitrages du Product Owner. **Aucun développement n'a commencé.** |
| **Rôles** | Développeur principal et architecte : Claude · CTO : ChatGPT · Product Owner : validation des décisions |

## Objectif

1. Intégrer la décision **Web First** du Product Owner (D-005) : V1 Web responsive, PWA, administration Web, mobile reporté sans reconstruction du backend.
2. Corriger les sept points de la revue CTO : RLS/`BYPASSRLS`, jetons LiveKit, preuves de signalement, organisation de la modération, vérification d'âge, cohérence maquettes/phase 0, budget.
3. Revérifier les sources officielles (Apple, Google Play, Supabase, LiveKit), en particulier A2, A3 et A4.
4. Revoir le périmètre du MVP, les phases, le budget et le calendrier.

## Point de départ vérifié sur GitHub

- `main` = `9f64c38` (« docs: TAD v0.2 — révision après la revue CTO »), précédé de `28b20a8`. La copie locale est identique à `origin/main`.
- Fichiers présents : README, TAD v0.2 (Markdown et HTML), outil de génération HTML, journal des décisions, rapports `development/2026-12-15-redaction-publication-tad.md` et `architecture/2026-12-15-revision-tad-v0-2.md`, `.gitignore`.
- Aucun code applicatif, aucun monorepo.

## Travail réalisé

1. **Revérification des sources officielles** le 15/12/2026, par six recherches parallèles : Apple, Google Play, Supabase, LiveKit, prestataires de vérification d'âge, PWA/Web Push et tarifs d'hébergement. Les résultats sont intégrés au TAD (§17, §24). Les points non vérifiés y sont signalés.
2. **Réécriture complète du TAD en v0.3** (25 sections), notamment :
   - §2 : décision Web First et périmètre du MVP ;
   - §3 : écrans Web manquants, adaptations et règle de validation des maquettes ;
   - §6 : PWA ;
   - §9 : défense en profondeur PostgreSQL ;
   - §11.5 et §11.6 : preuves et organisation de la modération ;
   - §12 : vérification d'âge ;
   - §13 : LiveKit en phase 4 ;
   - §15 : déploiement Web ;
   - §16 : perspectives mobiles ;
   - §18 : budget ;
   - §19 : calendrier ;
   - §23 : conditions de démarrage.
3. **Journal des décisions** : D-005 à D-007, statuts des propositions (reportée, remplacée), P-017 à P-024, Q-014 à Q-019, historique.
4. **README** : état Web First, stack, organisation cible.
5. **HTML regénéré** à partir du Markdown ; l'en-tête du gabarit est adapté au Web First (mobile marqué « reporté »).

## Corrections des sept remarques CTO

| # | Remarque | Correction (TAD v0.3) |
|---|---|---|
| 1 | RLS / `app_api` / `BYPASSRLS` | `BYPASSRLS` retiré de `app_api` (P-018 remplace P-011). RLS appliqué aux requêtes de l'API via `set_config('app.user_id', …, true)` dans chaque transaction, compatible avec le pooler en mode transaction. Rôles séparés `app_api`, `app_staff`, `app_worker`, `app_migrator`. Six couches de défense, tableau des responsabilités API / PostgreSQL. Spike de validation en phase 0 avec critères d'acceptation et repli (§9) |
| 2 | Jetons LiveKit | TTL de 5 min (sous la fenêtre de révocation de 10 min de LiveKit Cloud), permissions toutes explicites (`canPublishData: false` puisqu'il hérite de `canPublish`), identité propre à l'appel, émission unique tracée, contrôle par webhook, révocation `RemoveParticipant` + `DeleteRoom`. Fermeture idempotente : machine d'états, mise à jour conditionnelle, tâche dédupliquée, réconciliation périodique (§13) |
| 3 | Preuves de signalement | Instantané limité au contexte utile, chiffré ; accès réservé au modérateur affecté, journalisé, images floutées, pas d'export ; durées : 90 jours sans sanction, fin de sanction + 6 mois, 12 mois après un bannissement ; `legal_hold` ; procédure spéciale pour les contenus pédocriminels ; purge tracée (§11.5) |
| 4 | Organisation de la modération | Rôles (responsable, N1, astreinte, juridique, technique), priorités P0 à P3 avec délais, couverture 9 h–21 h 7 j/7, astreinte P0 la nuit et le week-end, escalade, lancement contrôlé avec gel des inscriptions si les délais sont dépassés (§11.6) |
| 5 | Vérification d'âge | Comparaison Didit, Veriff, Yoti (prix, rétention, hébergement, rôle, sous-traitants, transferts, certifications, points non vérifiés). Exigences contractuelles minimales. Recours en cas d'échec. Présélection Didit et Yoti (§12) |
| 6 | Cohérence C-02 / phase 0 | D-006 : aucun écran sans maquette validée. Définition en six critères, registre des maquettes validées, règle de revue de code. La phase 0 ne livre aucun écran produit, sauf maquettes validées au préalable (C-06) (§3.4, §23) |
| 7 | Budget | Recalcul Web First : coûts fixes, variables et **humains** séparés ; hypothèses explicites ; vérification d'âge comptée prudemment (forfait et 20 % de contrôles par pièce d'identité) (§18) |

## Résultats de la vérification réglementaire

| Référence | Résultat |
|---|---|
| A2 (16/10/2026) | **Confirmée** : titre exact « Updated App Review Guidelines are now available » |
| A3 (16/10/2026) | **Confirmée**, avec un titre plus complet : « … against nonconsensual intimate imagery and bait-and-switch apps » |
| A4 (02/11/2026) | **Confirmée** : « Dating and Relationships », classification 18+ minimum, échéance au 12/01/2027 |
| Règle 1.2 et 1.1.4 | Confirmées sur le texte de la page |
| 4.3(b), 5.1.1(v), date des règles | Vérifiées partiellement (résumé de page seulement) |
| Google Play, normes de protection de l'enfance | Confirmées. **Correction** : la catégorie **Social** est aussi concernée, comme Anonymous Chat, Random Chat et Dating |
| Google Play, contenu restreint par âge | Confirmé, avec une **exception** pour la rencontre « incidental » soumise à un contrôle d'âge |
| Supabase | Rôles et `bypassrls`, limites du mode transaction, JWKS, claims `aud` et `aal`, nouvelles clés et dépréciation début 2027, tarifs : confirmés |
| LiveKit | Tarifs, TTL par défaut, contrôle d'expiration à la connexion seulement, permissions par défaut, révocation de 10 min, webhooks sans garantie de livraison, aucune conservation du média : confirmés |
| Non vérifié | API Declared Age Range d'Apple, page Apple sur le Web Push, texte du DSA, protection anti-réutilisation des jetons LiveKit (non documentée), idempotence de `DeleteRoom`, DPA des prestataires d'âge, prix Yoti, usage commercial de Vercel Hobby, tarifs Sightengine (repris de la v0.2) |

**Correction d'une affirmation de la v0.2** : la session Web en « cookies httpOnly » n'est pas vérifiée avec `@supabase/ssr`. Le TAD v0.3 en fait un point à trancher au spike de phase 0 (§8.2).

## Décisions

| Type | Contenu |
|---|---|
| **Acceptée par le PO** | D-005 Web First |
| **Enregistrées d'après le brief du PO** (à confirmer ou corriger) | D-006 aucun écran sans maquette validée ; D-007 pas de mise en relation aléatoire, mise en relation guidée et consentement mutuel dans le MVP |
| Reportées | P-002 (Expo), P-016 (jalon TestFlight) |
| Remplacée | P-011 → P-018 |
| Nouvelles propositions | P-017 à P-024 |
| **Toujours ouvertes** | Q-001 à Q-004, Q-007, Q-011 à Q-019 (Q-005 et Q-006 résolues, Q-008 et Q-009 précisées, Q-010 remplacée) |

## Technologies retenues (propositions, sauf Web First)

Next.js (Web PWA et admin), NestJS + Socket.IO + Redis/BullMQ, Supabase Auth + PostgreSQL (UE) + Prisma, Supabase Storage, Resend, Web Push (`web-push`, VAPID), Cloudflare Turnstile (nouveau), Sightengine, prestataire d'âge (Didit ou Yoti), Sentry, PostHog UE, Vercel, Render Francfort. Plus tard : LiveKit (phase 4), Stripe (phase 5), Expo et RevenueCat (phase 6). Aucune technologie de la v0.2 n'a été changée sans raison.

## Budget révisé (estimations, voir TAD §18)

| | Dev | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Services (fixe + variable) | ≈ 10 $/mois | ≈ 350–450 $/mois | ≈ 1,2–1,6 k$/mois (audio/vidéo inclus) |
| Humain (hypothèses) | — | 0,25–0,5 ETP de modération + astreinte + conseil juridique | 1,5–2,5 ETP |

## Calendrier révisé (voir TAD §19)

Phase 0 (2–3 sem.) → phase 1 compte et profil (5–7) → phase 2 mise en relation et échanges (5–6) → phase 3 modération et lancement (4–5) : **lancement du MVP Web ≈ 16 à 21 semaines** après le début de la phase 0. Ensuite : audio/vidéo (4–6), Premium (2–3), mobile (8–12, à confirmer).

## Fichiers modifiés

| Fichier | Modification |
|---|---|
| `docs/architecture/TAD-connect-me.md` | Réécrit en v0.3 |
| `docs/architecture/TAD-connect-me.html` | Regénéré |
| `docs/architecture/tools/tad-template.html` | En-tête et schéma adaptés au Web First |
| `docs/decisions/technical-decisions.md` | Décisions, propositions, questions, historique |
| `README.md` | État du projet, stack, organisation cible |

## Fichiers créés

| Fichier | Rôle |
|---|---|
| `docs/reports/architecture/2026-12-15-revision-tad-v0-3-web-first.md` | Ce rapport |

Aucun document n'a été supprimé. Les rapports v0.1 et v0.2 sont conservés, et l'historique Git est préservé.

## Tests et vérifications

| Vérification | Résultat |
|---|---|
| Cohérence des identifiants (D, P, Q, C) entre le TAD, le journal et ce rapport | Voir le compte rendu de publication |
| Totaux du budget (somme des postes) | Recalculés et cohérents |
| HTML conforme au Markdown (version, sections, contenu) | Voir le compte rendu de publication |
| Recherche de secrets avant commit | Voir le compte rendu de publication |
| Présence des fichiers sur GitHub | Voir le compte rendu de publication |

Il n'y a aucun test applicatif, puisqu'il n'y a pas de code.

## Risques restants

- **R-01** Protection des mineurs et contenus illicites (critique).
- **R-02** Conformité DSA/RGPD : le conseil juridique n'est pas encore engagé.
- **R-03** Capacité de modération humaine.
- **R-04** Faille d'autorisation : mesures proposées, à prouver au spike.
- **R-05** Échec du spike RLS + Prisma.
- **R-06** Notifications limitées sur iPhone sans installation de la PWA.
- **R-07** Exposition de la session Web au XSS.
- **R-08** Rétention et transferts chez le prestataire d'âge.
- **R-10** Refus futur des stores (différé à la phase 6).

## Conditions préalables au développement

- **Phase 0** :
  - C-01 : revue CTO de la v0.3 ;
  - C-02 : validation par le PO des propositions de la phase 0 ;
  - C-03 : arbitrage de Q-001 (région, irréversible) et de Q-002 ;
  - C-04 : comptes ouverts ;
  - C-05 : tokens Figma ;
  - C-06 : maquettes validées si la phase 0 inclut des écrans.
- **Phase 1 et suivantes** :
  - C-07 : maquettes de la phase validées ;
  - C-08 : prestataire d'âge, DPA et AIPD ;
  - C-09 : conseil juridique ;
  - C-10 : modération organisée avant la bêta ;
  - C-11 : budget validé ;
  - C-12 : spécification de la mise en relation guidée.

## Prochaine étape recommandée

Revue CTO du TAD v0.3, puis arbitrages du PO, en priorité Q-001 et la validation des propositions de la phase 0. La phase 0 ne commence qu'avec l'autorisation explicite du PO.
