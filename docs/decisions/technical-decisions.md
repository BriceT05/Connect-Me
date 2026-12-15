# Journal des décisions techniques — CONNECT-ME

Chaque décision porte un numéro, une date, un statut et sa justification. Quand une décision change, on met à jour son statut (`remplacée par …`) au lieu de la supprimer.

**Statuts** : `acceptée` (validée par le Product Owner) · `proposée` (en attente de validation CTO/PO) · `reportée` (maintenue pour une phase ultérieure) · `remplacée` · `abandonnée`

Dernière mise à jour : 15/12/2026, TAD v0.4.

## Décisions acceptées

| N° | Date | Décision | Justification |
|---|---|---|---|
| D-001 | 2026-12-15 | Le projet démarre de zéro : aucun code existant à reprendre | Confirmé par le Product Owner |
| D-002 | 2026-12-15 | GitHub (`BriceT05/Connect-Me`, branche `main`) est la source de vérité. Chaque mission se termine par un rapport dans `docs/reports/`, la mise à jour des documents, un commit et un push vérifiés | Continuité du projet indépendamment des conversations |
| D-003 | 2026-12-15 | Le fichier Figma est la référence visuelle officielle : on réutilise ses composants ; les écrans existants ne sont ni recréés ni modifiés sans autorisation. Précisée par D-006 pour la création des écrans manquants | Exigence produit |
| D-004 | 2026-12-15 | Français et anglais obligatoires dès la V1, architecture ouverte à d'autres langues ; les conversations entre utilisateurs ne sont jamais traduites automatiquement | Exigence produit |
| D-005 | 2026-12-15 | **Web First** : la V1 est une plateforme Web responsive (ordinateur, tablette, smartphone), PWA si pertinent ; administration Web ; Android et iOS reportés, sans reconstruction du backend | Décision stratégique du Product Owner (brief TAD v0.3) |
| D-006 | 2026-12-15 | **Gouvernance des maquettes** : Claude est autorisé à concevoir directement dans le fichier Figma officiel les écrans manquants. Il étudie les écrans existants et le Design System, réutilise les composants et conventions, garde la même identité visuelle, ne supprime ni ne modifie aucun écran existant sans autorisation, vérifie la cohérence et présente les écrans au CTO et au PO. **L'implémentation d'un écran exige une maquette validée** (définition au TAD §3.4) | Confirmée par le PO (brief TAD v0.4) |
| D-007 | 2026-12-15 | **Mise en relation guidée**, non aléatoire : les utilisateurs découvrent des profils compatibles, choisissent avec qui échanger, envoient une demande de contact, acceptent ou refusent ; la conversation ne commence qu'après consentement mutuel | Confirmée par le PO (brief TAD v0.4) |
| D-008 | 2026-12-15 | **Positionnement** : CONNECT-ME est une plateforme internationale d'amitié et d'échanges entre personnes de pays et de cultures différents (rencontres amicales, échanges culturels, découverte des langues, conversations enrichissantes, amitiés durables). Ce n'est pas une plateforme de rencontres aléatoires ni principalement amoureuses | Décision du PO (brief TAD v0.4) |

## Propositions

Aucune de ces propositions n'est validée par le Product Owner.

| N° | Depuis | Proposition | Réf. TAD v0.4 | Statut |
|---|---|---|---|---|
| P-001 | v0.1 | TypeScript partout, monorepo Turborepo + pnpm | §5 | proposée |
| P-002 | v0.1 | Mobile : Expo + Expo Router + Expo Services | §16 | **reportée** (phase 6, D-005) |
| P-003 | v0.1 | Web et administration : deux applications Next.js ; admin avec MFA (`aal2`) | §5, §8 | proposée (renforcée : application principale) |
| P-004 | v0.1 | API : NestJS, monolithe modulaire, Socket.IO + Redis, BullMQ | §7 | proposée |
| P-005 | v0.1 | PostgreSQL Supabase (région UE) + Prisma, schéma `app` | §9, §10 | proposée |
| P-006 | v0.1 | Audio/vidéo : LiveKit Cloud, projet en région UE | §13 | proposée, **phase 4** |
| P-007 | v0.1 | Abonnements : Stripe sur le Web (phase 5) ; RevenueCat ajouté avec le mobile (phase 6) ; `entitlements` seule source de vérité | §5, §16 | proposée (adaptée au Web First) |
| P-008 | v0.1 | i18n : fichiers ICU partagés ; next-intl (Web, admin) ; i18next + `i18next-icu` (API, futur mobile) | §14 | proposée |
| P-009 | v0.1 | Hébergement : Web et admin sur Vercel Pro ; API, worker et Key Value sur Render (Francfort) | §15 | proposée |
| P-010 | v0.2 | Supabase Auth seul fournisseur d'identité ; JWT ES256 vérifiés par l'API via JWKS ; API en Bearer sans cookie ; nouvelles clés `sb_publishable_` / `sb_secret_` | §8 | proposée (complétée par P-025 pour le Web) |
| P-011 | v0.2 | RLS fermé aux clients, rôle `app_api` avec `BYPASSRLS` | — | **remplacée par P-018** (revue CTO, point 1) |
| P-012 | v0.2 | Aucun enregistrement audio ou vidéo ; métadonnées d'appel 12 mois | §13.5 | proposée (phase 4) |
| P-013 | v0.2 | Modération automatique avec Sightengine (texte, photos) | §11 | proposée |
| P-014 | v0.2 | Vérification d'âge par estimation selfie avant contact, pièce d'identité en cas de doute ; aucun selfie ni document conservé chez CONNECT-ME | §12 | proposée |
| P-015 | v0.2 | Scénario 2 : texte d'abord, appels seulement sur demande acceptée ; positionnement amitié | §2.3, §17 | proposée ; le guidage est couvert par D-007 et le positionnement par D-008 ; reste « texte d'abord » (phase 4) |
| P-016 | v0.2 | Jalon TestFlight (Beta App Review) avant l'audio/vidéo mobile | §16, §17 | **reportée** (phase 6) |
| P-017 | v0.3 | PWA : manifeste Next.js, service worker minimal (Web Push, hors ligne), aucune donnée privée en cache, aide à l'installation sur iOS | §6 | proposée |
| P-018 | v0.3 | Défense en profondeur PostgreSQL : `app_api` sans `BYPASSRLS` et soumis à RLS via `app.user_id` fixé par transaction ; rôles `app_staff`, `app_worker`, `app_migrator` ; validation par spike en phase 0. Limites documentées en v0.4 : ne protège pas contre une compromission de l'API | §9 | proposée (remplace P-011) |
| P-019 | v0.3 | Jetons LiveKit : TTL 5 min, permissions explicites (`canPublishData: false`), identité propre à l'appel, émission unique, révocation ; fermeture d'appel idempotente | §13 | proposée (phase 4) |
| P-020 | v0.3 | Preuves de signalement figées, chiffrées, accès affecté et journalisé, purge à durée définie, `legal_hold` | §11.5 | proposée |
| P-021 | v0.3 | Organisation de la modération : rôles, priorités P0 à P3 avec délais, couverture 9 h–21 h 7 j/7, astreinte P0, escalade, lancement contrôlé | §11.6 | proposée |
| P-022 | v0.3 | Exigences envers le prestataire d'âge (DPA, UE, suppression immédiate, sous-traitants, certifications) ; présélection Didit et Yoti | §12 | proposée |
| P-023 | v0.3 | Cloudflare Turnstile sur l'inscription, la connexion et la réinitialisation | §8 | proposée |
| P-024 | v0.3 | Déploiement Web : environnements dev, preview, staging, prod ; CI GitHub Actions ; mise en production manuelle ; migrations compatibles en avant | §15 | proposée |
| P-025 | v0.4 | Session Web par BFF Next.js : jetons Supabase gardés côté serveur, cookie `__Host-` `HttpOnly` `Secure` `SameSite=Lax`, protection CSRF, sessions serveur révocables (variante B2 recommandée), ticket à usage unique pour le temps réel ; **à valider par un spike** | §8.2–§8.6 | proposée |
| P-026 | v0.4 | Tests d'isolation RLS, de privilèges, d'autorisation API et de session BFF en CI ; une table sans test d'isolation bloque la fusion ; test d'intrusion avant la bêta ouverte | §9.9 | proposée |

## Questions ouvertes

| N° | Question | Statut | Recommandation (v0.4) |
|---|---|---|---|
| Q-001 | Région d'hébergement | ouverte, **bloquante phase 0** | UE : Supabase Paris ou Francfort, Render Francfort, LiveKit UE |
| Q-002 | Langue de secours | ouverte | Anglais en secours, français à parité |
| Q-003 | Niveau de vérification d'âge | ouverte | Déclaration + estimation selfie avant contact + pièce d'identité en cas de doute |
| Q-004 | Conservation des messages de mise en relation | ouverte | 30 jours après fermeture, sauf signalement |
| Q-005 | Appels sur le Web | résolue de fait par D-005 | Phase 4 |
| Q-006 | Aléatoire ou guidé | **résolue par D-007** | Guidé |
| Q-007 | Prix localisés | ouverte (phase 5) | Oui |
| Q-008 | Maquettes manquantes | précisée par D-006 | Conception par Claude dans Figma (spécification `docs/specifications/ecrans-web-mvp.md`) dès l'accès rétabli (Q-021) |
| Q-009 | Scénario produit | **résolue** par D-007 et D-008, sauf « texte d'abord » (P-015) | — |
| Q-010 | iOS et Android ensemble | **remplacée** par D-005 et Q-015 | — |
| Q-011 | Conseil juridique | ouverte, avant la phase 1 | À engager |
| Q-012 | Amitié ou rencontre amoureuse | **résolue par D-008** | Amitié internationale |
| Q-013 | Budget de modération humaine | ouverte | TAD §18.5 |
| Q-014 | Prestataire de vérification d'âge | ouverte | Didit ou Yoti après DPA et devis |
| Q-015 | Date de lancement du mobile | ouverte | Décider après 3 mois d'exploitation du Web |
| Q-016 | Couverture de modération, délais, astreinte, mode de lancement | ouverte | 9 h–21 h 7 j/7, astreinte P0, lancement contrôlé |
| Q-017 | Premium au lancement ou en phase 5 | ouverte | Phase 5 |
| Q-018 | PITR (100 $/mois) au lancement | ouverte | Oui au lancement public |
| Q-019 | Durées de conservation des preuves | ouverte | Valider avec le conseil juridique |
| Q-020 | Durées de session Web et du jeton d'accès | ouverte | 30 jours / 7 jours d'inactivité ; admin 8 h / 30 min ; jeton court fixé au spike |
| Q-021 | Accès Figma pour concevoir les écrans (siège Full ou Dev sur un plan payant, ou conception manuelle) | ouverte, **bloque la conception** | Décision et dépense du PO ; tarif à vérifier |

## Historique

| Date | Changement |
|---|---|
| 2026-12-15 | Création du journal (TAD v0.1) : D-001 à D-004, P-001 à P-009, Q-001 à Q-008 |
| 2026-12-15 | TAD v0.2 : P-003, P-005, P-006, P-008, P-009 précisées ; P-010 à P-016 ajoutées ; Q-006 modifiée ; Q-009 à Q-013 ajoutées |
| 2026-12-15 | TAD v0.3 (Web First) : D-005 acceptée ; D-006 et D-007 enregistrées d'après le brief du PO ; P-002 et P-016 reportées ; P-007 adaptée ; P-011 remplacée par P-018 ; P-017 à P-024 ajoutées ; Q-005, Q-006 résolues, Q-010 remplacée ; Q-014 à Q-019 ajoutées |
| 2026-12-15 | TAD v0.4 : D-006 (gouvernance des maquettes) et D-007 confirmées par le PO ; D-008 (amitié internationale) acceptée ; D-003 précisée ; P-025 (BFF) et P-026 (tests d'isolation) ajoutées ; P-010, P-015, P-018 précisées ; Q-009 et Q-012 résolues ; Q-020 et Q-021 ajoutées |
