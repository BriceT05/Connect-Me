# CONNECT-ME — Document d'architecture technique (TAD)

**Version** 0.1 — proposition à valider · **Date** 15 décembre 2026 · **Statut** en revue (CTO, Product Owner)

---

## 0. Synthèse — ce qu'il faut valider

CONNECT-ME met en relation, en temps réel, des personnes du monde entier par **texte, audio ou vidéo**, puis leur permet de garder le contact (amis, messages). La proposition :

- **Un seul langage, TypeScript, de bout en bout**, dans un monorepo (Turborepo + pnpm).
- **Mobile Android/iOS : Expo (React Native)**. **Web et administration : Next.js**. **API : NestJS** (monolithe modulaire) + **Socket.IO** pour le temps réel.
- **PostgreSQL + Auth + Storage : Supabase** ; **Redis** pour la file de matchmaking, la présence et les tâches.
- **Audio/vidéo : LiveKit** (WebRTC, SFU managé, open source donc ré-hébergeable).
- **Abonnements : RevenueCat** (achats intégrés Apple/Google obligatoires) + **Stripe** sur le Web.
- **Multilingue FR/EN dès le jour 1** : fichiers de traduction partagés (format ICU) dans un package commun, utilisés par le mobile, le Web, l'admin, les notifications et les e-mails.
- **Coût mensuel estimé** : ~100–200 $ en développement, ~0,9–2 k$ à 10 000 utilisateurs actifs/mois (dominé par la vidéo et la modération).
- **Risque n° 1 : la sécurité des rencontres vidéo aléatoires** (règles App Store, protection des mineurs, contenus illicites). Il conditionne le produit autant que la technique.

**Décisions demandées** (détail en §13) : marchés cibles et région d'hébergement · langue de référence · niveau de vérification d'âge · durée de conservation des messages · périmètre de l'application Web (appels inclus ou non) · mise en relation 100 % aléatoire ou guidée par préférences.

---

## 1. Compréhension du produit (d'après la maquette Figma)

### 1.1 Vision

« Meet anyone. Anywhere. Anytime. » — rencontrer des inconnus du monde entier, choisir sa façon de parler (texte, voix, vidéo), trouver des personnes qui partagent ses centres d'intérêt, et transformer une rencontre en amitié. Positionnement fort sur la **sécurité** : « You're in control », « Safer by design », service réservé aux **18 ans et plus**.

### 1.2 Écrans existants (32, mobile uniquement)

| Parcours | Écrans |
|---|---|
| Accueil | Splash · Onboarding World · Onboarding Ways to talk · Onboarding Interests · Welcome (Google, Apple, e-mail, connexion) |
| Compte | Create account · Log in · Reset password · Profile setup (photo, pseudo, âge, pays, langues, centres d'intérêt, bio) |
| Cœur | Home (« The world is online », choix Texte / Audio / Vidéo, connexions récentes, recommandations) |
| Mise en relation | Searching · Text / Audio / Video → Match found · Text / Audio / Video (Accepter / Passer) |
| Conversation | Text chat (« Next person ») · Audio call · Video call (micro, caméra, retourner, raccrocher) |
| Social | Friends & messages (amis en ligne, conversations récentes) · Explore (personnes recommandées) · My profile · Notifications (demande d'ami, message) |
| Premium | Premium (Free 0 $, Plus mensuel 9,99 $, Plus annuel 59,99 $ « save 50 % » : filtres avancés, mise en relation prioritaire) · Premium confirmed |
| Sécurité | Settings & security (compte, confidentialité, notifications, **langue**, utilisateurs bloqués, centre de sécurité, déconnexion) · Conversation safety (signaler, bloquer, quitter) · Safety center · Report received · Blocked users · Confirm block · Person blocked |

### 1.3 Design System observé

- Thème **sombre** : fond bleu-nuit quasi noir, cartes légèrement plus claires, bordures fines.
- **Accent violet → indigo** pour les actions principales (boutons « Continue », « Start matching », « Accept conversation »).
- **Rouge framboise sourd** pour les actions de sécurité (Signaler, Bloquer, Raccrocher).
- Typographie sans-serif géométrique (type Inter), titres très gras, sur-titres en petites capitales.
- Composants récurrents : bouton principal, bouton secondaire, bouton danger, champ de saisie, puce (tag), ligne de réglage, carte personne, barre d'onglets (Home, Explore, Chats, Profile), en-tête avec retour, illustration « orbite » avec le logo C.

> **Limite de cette analyse** : le quota de l'outil Figma MCP (plan Starter) était épuisé. La maquette a été lue visuellement. Les **valeurs exactes** des couleurs, polices, espacements et rayons devront être extraites (variables Figma → `packages/design-tokens`) au début de la phase 0. Aucun écran n'est recréé : le code reprendra ces composants.

### 1.4 Écarts entre la maquette et le périmètre demandé

| Élément demandé | Dans Figma ? | Proposition |
|---|---|---|
| Écran de choix de langue (1er lancement) | Non (seule la ligne « Language » des réglages existe) | Le créer avec les composants existants : fond et carte du Splash, liste de lignes de réglage, bouton principal « Continuer / Continue ». À valider dans Figma avant le code. |
| Application Web | Non | Reprendre les écrans mobiles en mise en page responsive (mêmes tokens). Maquettes desktop à produire. |
| Interface d'administration | Non | Interface sobre à partir des mêmes tokens (tableaux, files de modération). Maquettes simples à produire. |
| Vérification d'âge, CGU, consentements | Non | Écrans à concevoir (obligatoires pour la publication). |
| Écrans d'erreur, hors ligne, autorisations caméra/micro | Partiel | À concevoir. |

---

## 2. Principes d'architecture

1. **TypeScript partout** : une équipe, un langage, des types partagés entre clients et API.
2. **Monolithe modulaire d'abord** : un seul service API découpé en modules indépendants, découpable plus tard. Pas de microservices au lancement.
3. **Services managés pour ce qui n'est pas notre métier** (vidéo, paiements, e-mails, base de données), avec des alternatives connues pour éviter l'enfermement.
4. **Sécurité et modération dès la conception**, pas en fin de projet.
5. **Aucun texte codé en dur** : chaque libellé passe par une clé de traduction, contrôlée en CI.
6. **Le Design System Figma devient du code** (tokens) : une seule source pour les couleurs, typographies et espacements.

---

## 3. Vue d'ensemble

```
            ┌───────────────┐  ┌───────────────┐  ┌───────────────┐
            │ Mobile (Expo) │  │  Web (Next)   │  │ Admin (Next)  │
            │ iOS · Android │  │  responsive   │  │  modération   │
            └──────┬────────┘  └──────┬────────┘  └──────┬────────┘
                   │ HTTPS (REST) + WebSocket (Socket.IO)   │
                   └───────────────┬────────────────────────┘
                          ┌────────▼─────────┐
                          │   API NestJS     │  modules : auth · profils · matchmaking
                          │ monolithe modul. │  temps réel · messagerie · appels · amis
                          └──┬─────┬─────┬───┘  notifications · paiements · modération · admin
                             │     │     │
          ┌──────────────────┘     │     └──────────────────────┐
   ┌──────▼───────┐        ┌──────▼──────┐               ┌──────▼──────────┐
   │  Supabase    │        │   Redis     │               │ Services externes│
   │ Postgres,    │        │ file match, │               │ LiveKit (A/V)    │
   │ Auth,Storage │        │ présence,   │               │ RevenueCat,Stripe│
   └──────────────┘        │ BullMQ      │               │ Expo Push, Resend│
                           └─────────────┘               │ Modération IA    │
                                                         │ Sentry, PostHog  │
                                                         └──────────────────┘
```

---

## 4. Technologies recommandées

| Domaine | Choix | Pourquoi | Alternative |
|---|---|---|---|
| Langage | TypeScript | Un langage pour tous les apps et l'API ; types partagés | — |
| Monorepo | Turborepo + pnpm | Packages partagés (i18n, tokens, schémas), builds en cache | Nx |
| Mobile | **Expo (React Native) + Expo Router + EAS** | Un code iOS/Android, mises à jour OTA, builds cloud, SDK natifs LiveKit/RevenueCat compatibles | Flutter (oblige Dart côté mobile) |
| Web | **Next.js (App Router)** | SEO de la page publique, rendu serveur, routage par langue (`/fr`, `/en`) | Expo Web (réutilise plus de code, SEO plus faible) |
| Admin | **Next.js** (app séparée, accès restreint) | Même stack que le Web, isolée pour la sécurité | Retool (rapide mais payant, moins maîtrisé) |
| UI partagée | Tokens générés depuis Figma (`packages/design-tokens`) | Une seule source de vérité visuelle | — |
| API | **NestJS** (Node.js) | Structure modulaire, injection de dépendances, WebSocket intégré, adapté à une équipe qui grandit | Fastify seul (plus léger, moins structuré) |
| Temps réel | **Socket.IO** + adaptateur Redis | Reconnexion automatique, salles, mise à l'échelle horizontale | WebSocket natif |
| Base de données | **PostgreSQL via Supabase** | Relationnel solide, sauvegardes, RLS, stockage de fichiers et Auth inclus | Neon + Auth séparée |
| ORM | Prisma | Migrations versionnées, types générés | Drizzle |
| Authentification | **Supabase Auth** (e-mail, Google, Apple) | 100 000 utilisateurs actifs inclus dans l'offre Pro ; JWT vérifiés par l'API | Clerk (facturé par utilisateur actif, coûteux à grande échelle) |
| Cache, files | **Redis** (+ BullMQ) | File de matchmaking, présence, limites de débit, tâches différées | — |
| Audio/vidéo | **LiveKit Cloud** | SFU WebRTC, SDK React Native et Web, TURN inclus, enregistrement possible pour la modération, open source (ré-hébergeable) | Agora |
| Paiements | **RevenueCat** (iOS/Android) + **Stripe** (Web) | Apple et Google imposent leurs achats intégrés pour un abonnement numérique ; RevenueCat unifie les droits | Achats natifs gérés à la main |
| Notifications push | Expo Push (FCM + APNs) | Un seul service pour les deux plateformes | OneSignal |
| E-mails | Resend + React Email | Modèles versionnés dans le code, traduits | Postmark |
| Modération automatique | Hive ou AWS Rekognition (images/vidéo), modèle de modération texte | Détection de nudité, violence, insultes | Sightengine |
| Vérification d'âge | Yoti ou Persona (selon décision §13) | Exigence légale croissante pour un service 18+ | Déclaration simple (risqué) |
| Observabilité | Sentry (erreurs), PostHog (produit), logs structurés | Diagnostic en production, mesure des parcours | Datadog |
| Hébergement API | Conteneurs Docker sur Render ou Fly.io, région UE | Connexions WebSocket longues, mise à l'échelle simple | AWS ECS |
| Hébergement Web/Admin | Vercel | Déploiement Next.js natif, aperçus par branche | Render |
| CI/CD | GitHub Actions + EAS Build/Submit | Tests, lint, contrôle des traductions, builds mobiles | — |

---

## 5. Organisation des dossiers

```
connect-me/
├── apps/
│   ├── mobile/                 Expo (iOS, Android)
│   │   ├── app/                routes Expo Router : (onboarding) (auth) (tabs) match/ call/ chat/ settings/
│   │   ├── src/features/       un dossier par fonctionnalité (matchmaking, chat, calls, premium, safety…)
│   │   ├── src/components/     composants du Design System
│   │   └── src/i18n/           initialisation i18next + détection de langue
│   ├── web/                    Next.js : app/[locale]/…  (page publique + application)
│   ├── admin/                  Next.js : app/[locale]/(dashboard)/ users reports moderation subscriptions
│   └── api/                    NestJS
│       ├── src/modules/        auth users profiles matchmaking realtime messaging calls friends
│       │                       notifications billing moderation admin i18n
│       ├── src/common/         guards, filtres d'erreurs, intercepteurs, limites de débit
│       ├── prisma/             schema.prisma + migrations
│       └── test/
├── packages/
│   ├── i18n/                   traductions partagées (voir §9)
│   │   └── locales/{en,fr}/{common,auth,onboarding,profile,matching,chat,calls,
│   │                         notifications,errors,settings,premium,safety,admin,emails}.json
│   ├── design-tokens/          couleurs, typographies, espacements, rayons (depuis Figma)
│   ├── shared/                 schémas Zod, types, constantes (codes d'erreur, motifs de signalement)
│   ├── api-client/             client typé de l'API + client Socket.IO
│   ├── emails/                 modèles React Email (traduits)
│   └── config/                 tsconfig, ESLint (dont règle « pas de texte en dur »), Prettier
├── infra/
│   ├── docker-compose.yml      Postgres, Redis, LiveKit en local
│   └── render.yaml / fly.toml
├── docs/
│   ├── architecture/           ce document
│   └── adr/                    décisions d'architecture (une page par décision)
└── .github/workflows/          ci.yml, mobile-build.yml, deploy.yml
```

---

## 6. Architecture backend

### 6.1 Modules de l'API

| Module | Rôle |
|---|---|
| `auth` | Vérifie les JWT Supabase, crée le profil au premier login, gère les rôles (user, moderator, admin) |
| `users` / `profiles` | Profil, photo (Supabase Storage), langues, centres d'intérêt, préférences, **langue de l'interface** |
| `matchmaking` | Files Redis par mode (texte, audio, vidéo). Critères : langues communes, centres d'intérêt, pays, filtres Premium, exclusion des personnes bloquées ou signalées. Priorité Premium. |
| `realtime` | Passerelle Socket.IO : présence, « en train d'écrire », événements de match, messages |
| `messaging` | Conversations (rencontre éphémère ou ami), messages, accusés de lecture. **Jamais de traduction automatique des messages.** |
| `calls` | Crée les salles LiveKit, délivre des jetons courts, reçoit les webhooks (début, fin, durée) |
| `friends` | Demandes, acceptation, liste d'amis, amis en ligne |
| `notifications` | Push et e-mails rendus **dans la langue du destinataire** au moment de l'envoi, via BullMQ |
| `billing` | Webhooks RevenueCat et Stripe → table des droits (`entitlements`) ; l'API seule décide qui est Premium |
| `moderation` | Signalements, blocages, analyse automatique (photos, images de flux vidéo, texte), sanctions, journal d'audit |
| `admin` | API réservée aux modérateurs et administrateurs (contrôle par rôle, actions tracées) |

### 6.2 Flux de mise en relation (vidéo)

1. L'utilisateur choisit « Vidéo » → `match:join` (WebSocket). L'API vérifie : compte actif, âge vérifié si requis, pas de sanction, quota gratuit.
2. Le ticket entre dans la file Redis `match:video`, avec ses critères.
3. Un worker associe deux tickets compatibles (score langues + intérêts + préférences ; exclusion des blocages réciproques).
4. Les deux reçoivent `match:found` (écran « Meet Camila »). Chacun accepte ou passe (délai : 15 s).
5. Si les deux acceptent : création d'une salle LiveKit, jetons de 10 min envoyés, appel.
6. Fin d'appel (webhook) : durée enregistrée, proposition « Ajouter en ami », retour à la recherche (« Next person »).
7. À tout moment : signaler / bloquer → fin immédiate de l'appel, signalement en file de modération.

### 6.3 Sécurité

- JWT courts + rafraîchissement ; vérification à chaque connexion WebSocket.
- Limites de débit (connexion, messages, recherches, signalements) dans Redis.
- Validation de toutes les entrées (Zod / class-validator), erreurs renvoyées en **codes**, traduites côté client.
- Chiffrement en transit (TLS, DTLS-SRTP pour la vidéo) et au repos (fournisseurs).
- Données personnelles minimales, suppression de compte en libre-service, export des données (RGPD).
- Journal d'audit pour toute action d'administration.

### 6.4 Montée en charge

- API sans état, plusieurs instances derrière l'équilibreur ; Socket.IO synchronisé par Redis.
- Matchmaking dans un worker séparé dès que la file dépasse quelques milliers d'utilisateurs simultanés.
- La vidéo ne passe jamais par notre API (LiveKit) : la charge vidéo est externalisée.

---

## 7. Modèle initial de base de données (PostgreSQL)

| Table | Champs principaux | Remarques |
|---|---|---|
| `users` | id, auth_id, email, role, status (active, suspended, banned, deleted), **locale** (`fr`, `en`), **locale_updated_at**, date_of_birth, age_verified_at, created_at | `locale` synchronise la langue entre appareils |
| `profiles` | user_id, username, display_name, bio, country_code, avatar_url, visibility | |
| `user_languages` | user_id, language_code, level | Langues **parlées** (≠ langue de l'interface) |
| `interests` / `interest_translations` | id, slug · interest_id, locale, label | Catalogue traduit |
| `user_interests` | user_id, interest_id | |
| `match_preferences` | user_id, modes, languages, countries, age_min, age_max | Filtres avancés = Premium |
| `match_sessions` | id, mode, user_a, user_b, status, started_at, ended_at, end_reason | Historique des rencontres |
| `conversations` | id, kind (match, friend), match_session_id, created_at | |
| `conversation_members` | conversation_id, user_id, last_read_at | |
| `messages` | id, conversation_id, sender_id, body, kind, created_at, deleted_at | Texte d'origine uniquement ; durée de conservation à décider |
| `calls` | id, match_session_id, kind (audio, video), room_name, started_at, ended_at, duration_s | |
| `friendships` | requester_id, addressee_id, status, created_at | |
| `blocks` | blocker_id, blocked_id, created_at | |
| `reports` | id, reporter_id, reported_id, context (chat, audio, video, profile), reason_code, details, evidence_ref, status, assigned_to | `reason_code` traduit côté client |
| `moderation_actions` | id, target_user_id, action (warn, suspend, ban), reason_code, moderator_id, expires_at | |
| `subscriptions` | user_id, plan, provider (apple, google, stripe), status, current_period_end, external_id | |
| `entitlements` | user_id, key (plus), active, source, expires_at | |
| `notifications` | id, user_id, type, params (JSON), read_at, created_at | Stocke **type + paramètres**, jamais un texte traduit |
| `push_tokens` | user_id, token, platform, created_at | |
| `consents` | user_id, document (terms, privacy), version, locale, accepted_at | |
| `legal_documents` | type, version, locale, url, published_at | CGU par langue |
| `audit_logs` | actor_id, action, target, metadata, created_at | |

**Changements liés au multilinguisme** : `users.locale` + `locale_updated_at`, `interest_translations`, `legal_documents.locale`, `consents.locale`, et la règle « notifications = type + paramètres ».

---

## 8. Services externes

| Service | Usage | Phase |
|---|---|---|
| Apple Developer Program, Google Play Console | Publication des applications | 0 |
| Supabase | Postgres, Auth, Storage | 0 |
| Render ou Fly.io | API + workers + Redis | 0 |
| Vercel | Web + admin | 0 |
| Expo EAS | Builds, soumission aux stores, mises à jour OTA | 0 |
| Sentry, PostHog | Erreurs, analytique | 0 |
| LiveKit Cloud | Appels audio/vidéo | 2 |
| Expo Push (FCM/APNs) | Notifications | 1 |
| Resend | E-mails transactionnels | 1 |
| RevenueCat, Stripe | Abonnements | 3 |
| Hive / AWS Rekognition | Modération automatique | 1 (texte, photos) · 2 (vidéo) |
| Yoti / Persona | Vérification d'âge | 5 (selon décision) |

---

## 9. Multilinguisme (FR/EN dès la conception)

### 9.1 Bibliothèques

| Cible | Bibliothèque |
|---|---|
| Mobile | `i18next` + `react-i18next` + `i18next-icu` + `expo-localization` (langue du téléphone) |
| Web et admin | `next-intl` (format ICU natif, composants serveur, URL `/fr/…`, `/en/…`) |
| API, push, e-mails | `i18next` + `i18next-icu` côté serveur, mêmes fichiers |
| Dates, heures, nombres, prix | API `Intl` standard (via les formateurs de i18next/next-intl) ; prix des stores fournis déjà localisés par RevenueCat |

Les **mêmes fichiers JSON (format ICU)** de `packages/i18n` alimentent toutes les cibles : pluriels, genres et variables gérés de façon identique partout.

### 9.2 Organisation des traductions

- Un fichier par domaine et par langue : `locales/fr/matching.json`, `locales/en/matching.json`…
- Clés hiérarchiques et stables : `matching.found.title` → « Voici Camila. » / « Meet Camila. » ; `errors.auth.invalid_credentials`.
- Ajouter une langue = ajouter un dossier `locales/es/` + une ligne dans `SUPPORTED_LOCALES`. Aucun changement de code.
- Prévoir l'arabe : styles en marges logiques (`start`/`end`), gestion du sens droite-à-gauche à l'ajout de la langue.

### 9.3 Règles de qualité (contrôlées en CI)

- Règle ESLint interdisant le texte en dur dans le JSX (`i18next/no-literal-string`).
- Script comparant les clés `fr` et `en` : la CI échoue s'il manque une clé.
- Types TypeScript générés à partir des clés : une clé inexistante ne compile pas.
- **Langue de secours** : anglais (langue de la maquette) ; une clé absente affiche l'anglais et remonte une alerte Sentry.
- Tests d'interface avec le pseudo-texte allongé (+40 %) pour vérifier que les textes longs ne cassent pas les écrans ; le français est en général 15 à 30 % plus long que l'anglais.

### 9.4 Comportement attendu

1. **Premier lancement** : écran de choix de langue (Français / English), la langue du téléphone pré-sélectionnée, rien n'est imposé.
2. Le choix s'applique **immédiatement** (changement de langue i18next, sans redémarrage) et est **enregistré** sur l'appareil.
3. Lancements suivants : ouverture directe dans la langue enregistrée.
4. À la connexion : la langue est envoyée à l'API (`users.locale`). Le choix le plus récent gagne (`locale_updated_at`) ; la langue suit l'utilisateur sur ses autres appareils.
5. Modifiable à tout moment dans **Réglages → Langue** (ligne déjà présente dans la maquette).
6. Notifications, e-mails et messages système sont **rendus côté serveur dans la langue du destinataire** au moment de l'envoi.
7. Les **conversations entre utilisateurs ne sont jamais traduites automatiquement**.

---

## 10. Coûts prévisionnels (ordres de grandeur, à confirmer)

Les prix des fournisseurs changent : ces montants sont des **estimations à vérifier sur leurs grilles tarifaires** avant tout engagement.

| Poste | Développement (avant lancement) | Lancement (~10 000 utilisateurs actifs/mois) |
|---|---|---|
| Apple Developer / Google Play | 99 $/an · 25 $ une fois | idem |
| Supabase (Pro) | 0–25 $ | 25–100 $ |
| API + workers + Redis (Render/Fly) | 20–50 $ | 100–300 $ |
| Vercel (Web + admin) | 0–20 $ | 20–40 $ |
| Expo EAS | 0–19 $ | 19–99 $ |
| LiveKit (audio/vidéo) | 0–50 $ | **300–900 $** selon les minutes réellement consommées |
| Modération automatique | 0–20 $ | **100–400 $** (images de flux vidéo échantillonnées) |
| E-mails, push | 0–20 $ | 20–50 $ |
| Sentry, PostHog | 0–26 $ | 26–100 $ |
| **Total mensuel** | **~100–200 $** | **~0,9–2 k$** |

**Coûts variables à intégrer au modèle économique**
- Commission Apple/Google sur les abonnements : 15 % (programme petites entreprises / abonnements de plus d'un an) à 30 %.
- Stripe (Web) : environ 1,5 % + 0,25 € par paiement par carte européenne.
- RevenueCat : gratuit jusqu'à 2 500 $ de revenu mensuel suivi, puis 1 %.
- Vérification d'âge : environ 0,5 à 2 $ par vérification si elle devient obligatoire.

**Hypothèse de calcul vidéo** : 10 000 utilisateurs × 30 min de vidéo par mois × 2 participants = 600 000 minutes-participant. C'est le poste le plus sensible : à suivre dès la bêta.

---

## 11. Risques techniques et produit

| Risque | Gravité | Mesures |
|---|---|---|
| **Règles des stores** : Apple écarte explicitement les expériences de type « Chatroulette » et exige signalement, blocage et filtrage pour les contenus générés par les utilisateurs | Critique | Mise en relation guidée par préférences et centres d'intérêt, profils complets, signalement/blocage en un geste (déjà dans la maquette), modération active, contact de support visible. Revue des règles avant la phase 2. |
| **Protection des mineurs et contenus illicites** en vidéo | Critique | 18+ avec vérification d'âge, analyse automatique d'images de flux, floutage par défaut des premières secondes (option), signalement en un geste, bannissement par appareil, procédure de signalement aux autorités. Conseil juridique avant lancement. |
| Conformité (RGPD, DSA en UE, lois locales des marchés cibles) | Élevée | Hébergement UE, consentements versionnés, suppression/export des données, point de contact DSA, registre des traitements. |
| Peu d'utilisateurs connectés au lancement (files vides) | Élevée | Lancement par zones et langues, élargissement automatique des critères après X secondes, mode texte toujours disponible. |
| Qualité réseau variable (mobile, faible débit) | Moyenne | Adaptation de débit LiveKit, bascule audio seul, TURN inclus, tests sur réseaux 3G/4G. |
| Coût de la vidéo et de la modération | Moyenne | Quotas gratuits, durée maximale des appels gratuits, échantillonnage de la modération, alertes de coût. |
| Paiements multi-plateformes (droits désynchronisés) | Moyenne | Une seule source de vérité (`entitlements`) alimentée par webhooks, tests de renouvellement et d'annulation. |
| Textes longs et langues futures (arabe, droite-à-gauche) | Faible | Contrôles CI, pseudo-localisation, marges logiques dès le départ. |
| Dépendance aux fournisseurs | Faible | LiveKit ré-hébergeable, Postgres standard, abstractions internes pour push, e-mails et modération. |

---

## 12. Découpage du développement

Durées indicatives pour une équipe de 2 à 3 développeurs.

| Phase | Contenu | Durée |
|---|---|---|
| **0 — Fondations** | Monorepo, CI/CD, environnements, tokens Figma, package i18n, **écran de choix de langue**, authentification (e-mail, Google, Apple), schéma de base | 2–3 sem. |
| **1 — MVP texte** | Onboarding, profil, Home, matchmaking texte, chat, signaler/bloquer, push, admin minimal (signalements, sanctions) | 6–8 sem. |
| **2 — Audio et vidéo** | LiveKit, matchmaking audio/vidéo, écrans d'appel, modération des flux | 4–6 sem. |
| **3 — Social et Premium** | Amis, messages, Explore, notifications, RevenueCat + Stripe, filtres avancés, priorité | 4–5 sem. |
| **4 — Web et administration** | Application Web responsive, admin complète (utilisateurs, abonnements, statistiques), e-mails traduits | 3–4 sem. |
| **5 — Durcissement et lancement** | Vérification d'âge, tests de charge, sécurité, conformité, fiches stores FR/EN, bêta fermée puis publication | 3–4 sem. |

**Total indicatif : 22 à 30 semaines** jusqu'à la publication. Chaque phase se termine par une démonstration et la mise à jour de ce document.

---

## 13. Décisions à prendre (CTO / Product Owner)

| # | Question | Recommandation |
|---|---|---|
| 1 | Marchés cibles au lancement et région d'hébergement | UE (Paris/Francfort) si Europe et Afrique francophone |
| 2 | Langue de référence et de secours | Anglais (langue de la maquette), français à parité obligatoire |
| 3 | Niveau de vérification d'âge | Déclaration + vérification obligatoire pour la vidéo |
| 4 | Conservation des messages de rencontres aléatoires | 30 jours (preuves pour la modération), messages entre amis conservés |
| 5 | Appels audio/vidéo dans l'application Web | Oui en phase 4, après validation mobile |
| 6 | Mise en relation 100 % aléatoire ou guidée | Guidée (langues, intérêts), aléatoire en repli |
| 7 | Prix localisés par pays | Oui, via les grilles Apple/Google/Stripe |
| 8 | Maquettes manquantes (choix de langue, Web, admin, vérification d'âge) | Les produire dans le fichier Figma avant les phases concernées |

---

## 14. Prochaines étapes après validation

1. Extraire les tokens Figma et valider l'écran de choix de langue dans Figma.
2. Initialiser le monorepo dans `BriceT05/Connect-Me` (phase 0).
3. Rédiger les premières décisions d'architecture (ADR) à partir des choix validés en §13.
