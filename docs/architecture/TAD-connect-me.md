# CONNECT-ME — Document d'architecture technique (TAD)

**Version** 0.3 · **Date** 15 décembre 2026 · **Statut** proposition Web First en revue (CTO), arbitrages attendus du Product Owner

---

## 0. Synthèse

**Décision du Product Owner (acceptée, D-005) : Web First.** La première version de CONNECT-ME est une **plateforme Web responsive**, utilisable sur ordinateur, tablette et smartphone, installable comme **PWA**. L'administration est aussi une application Web. Les applications Android et iOS sont **reportées, pas abandonnées** : l'API est conçue pour les servir plus tard sans être reconstruite (§16).

**Ce que change le Web First**
- **Sortent du MVP** : les SDK mobiles, Expo, RevenueCat, les achats intégrés et la revue des stores au lancement. Les règles d'Apple et de Google restent étudiées (§17) pour la future phase mobile.
- **Restent entières** : les obligations de sécurité, de protection des mineurs, de modération et de protection des données. Elles ne dépendent pas des stores.
- **Le MVP Web porte sur** l'inscription, le profil, la langue, la vérification d'âge, les préférences, la mise en relation guidée avec consentement mutuel, la messagerie texte, les amis, le signalement et le blocage, les notifications et l'administration de modération.
- **Arrivent plus tard** : l'audio et la vidéo (phase 4), Premium (phase 5) et le mobile (phase 6).

**Stack conservée.** TypeScript ; Next.js (Web et admin) ; NestJS + Socket.IO + Redis ; Supabase (Auth, PostgreSQL, Storage) en région UE avec Prisma ; LiveKit pour les appels futurs ; Stripe pour Premium sur le Web. Une seule technologie est **ajoutée** : Cloudflare Turnstile, gratuit, contre les robots à l'inscription.

**Corrections demandées par la revue CTO de la v0.2**

| Point | Où | Résumé |
|---|---|---|
| 1. RLS et rôle `app_api` | §9 | `BYPASSRLS` est retiré. Défense en profondeur : RLS par utilisateur appliqué à l'API, rôles Postgres séparés, Data API fermée |
| 2. Jetons LiveKit | §13 | Durée de vie de 5 min, permissions explicites, mesures contre la réutilisation, révocation, fermeture idempotente |
| 3. Preuves de signalement | §11.5 | Instantané figé, accès restreint et journalisé, durées de conservation et purge |
| 4. Organisation de la modération | §11.6 | Rôles, niveaux de priorité, nuits et week-ends, délais, escalade |
| 5. Vérification d'âge | §12 | Garanties comparées de Didit, Veriff et Yoti, rétention, sous-traitants, transferts, recours |
| 6. Maquettes et phase 0 | §3.4, §23 | Aucun écran développé sans maquette validée ; définition d'une maquette validée |
| 7. Budget | §18 | Web First, coûts fixes, variables et humains séparés, hypothèses prudentes |

### Statut des éléments de ce document

| Catégorie | Contenu | Où |
|---|---|---|
| **Décisions acceptées** | D-001 à D-007 (dont D-005 Web First, D-006 aucun écran sans maquette validée, D-007 pas de mise en relation aléatoire) | §22 |
| **Propositions** | P-001 à P-024 : stack, sécurité, PWA, modération, données, vérification d'âge, déploiement | §5 à §19, journal des décisions |
| **Questions ouvertes** | Q-001 à Q-019 (certaines résolues ou remplacées) | §21 |
| **Risques critiques** | R-01 protection des mineurs et contenus illicites · R-02 conformité DSA/RGPD · R-03 capacité de modération humaine · R-04 faille d'autorisation | §20 |
| **Validation du PO requise** | Propositions P-xxx, questions §21, budget §18, calendrier §19 | §21, §23 |

---

## 1. Historique des versions

| Version | Date | Changements |
|---|---|---|
| 0.1 | 15/12/2026 | Première proposition d'architecture (mobile et Web) |
| 0.2 | 15/12/2026 | Revue CTO : risques stores et trois scénarios, sécurité, LiveKit, modération, données, i18n, budget, conditions de démarrage |
| 0.3 | 15/12/2026 | **Web First** (D-005) : périmètre MVP Web, PWA, déploiement Web, perspectives mobiles. Corrections CTO 1 à 7. Nouvelle vérification des sources officielles. Budget et calendrier révisés |

**Principaux changements depuis la v0.2**
- Le mobile (Expo, RevenueCat, jalon TestFlight) passe de la V1 à la **phase 6**. P-002, P-007 et P-016 sont **reportées** et restent documentées.
- **P-011 est remplacée par P-018** : le rôle `app_api` n'a plus `BYPASSRLS` ; la base applique RLS aux requêtes de l'API (§9).
- Nouvelles propositions : PWA (P-017), politique de jetons LiveKit (P-019), preuves de signalement (P-020), organisation de la modération (P-021), exigences envers le prestataire d'âge (P-022), Turnstile (P-023), déploiement Web (P-024).
- **Correction factuelle** : la v0.2 décrivait la session Web comme stockée en « cookies httpOnly ». Ce point n'est **pas vérifié** avec `@supabase/ssr` et sera tranché au spike de phase 0 (§8.2).
- **Correction factuelle** : les normes de protection de l'enfance de Google Play couvrent aussi la catégorie **« Social »**, pas seulement les rencontres et le chat aléatoire (§17).

---

## 2. Décision Web First et périmètre du MVP

### 2.1 Décision

| | |
|---|---|
| **Décision** | D-005 : CONNECT-ME est développé d'abord et exclusivement pour le Web. Android et iOS sont reportés |
| **Statut** | **Acceptée** par le Product Owner le 15/12/2026 |
| **Conséquences** | Plateforme Web responsive (ordinateur, tablette, smartphone), PWA, administration Web, navigateurs modernes, API réutilisable par de futures applications mobiles |

### 2.2 Périmètre fonctionnel du MVP Web (priorités fixées par le PO)

| # | Fonction | Contenu MVP | Phase |
|---|---|---|---|
| 1 | Inscription et connexion | E-mail + mot de passe, Google, Apple (Web), vérification de l'e-mail, mot de passe oublié, anti-robots | 1 |
| 2 | Profils utilisateurs | Photo modérée, pseudo, pays, langues, bio, intention | 1 |
| 3 | Langue FR/EN | Choix au premier accès, modifiable, synchronisé avec le compte | 0–1 |
| 4 | Vérification de l'âge | Déclaration, puis vérification par un prestataire avant tout contact | 1 |
| 5 | Préférences et centres d'intérêt | Langues et pays recherchés, tranche d'âge, intérêts | 1 |
| 6 | Mise en relation guidée | Propositions de profils compatibles, **jamais aléatoires** (D-007) | 2 |
| 7 | Consentement mutuel | Une conversation s'ouvre seulement si les deux personnes acceptent | 2 |
| 8 | Messagerie texte | Temps réel, conversations, lu/non lu | 2 |
| 9 | Amis | Demandes, acceptation, liste, retrait | 2 |
| 10 | Blocage et signalement | Partout, effet immédiat, preuves figées | 2 |
| 11 | Notifications | Dans l'application, e-mail, Web Push (si accepté) | 2 |
| 12 | Administration et modération | File de signalements, preuves, sanctions, contestations, audit | 3 |

**Hors MVP** : audio et vidéo (phase 4), Premium et paiement (phase 5), applications mobiles (phase 6), Explore avancé, communautés.

### 2.3 Ce qui reste à arbitrer dans le scénario produit

Le brief du PO fixe le matchmaking guidé, le consentement mutuel et l'absence d'aléatoire (D-007). Les éléments suivants **restent des propositions** :
- le positionnement « amitié et échange » plutôt que « rencontre amoureuse » (Q-012) ;
- la règle « texte d'abord, appels seulement sur demande acceptée » pour la phase 4 (P-015).

---

## 3. Compréhension du produit et maquettes

### 3.1 Maquette officielle

Le fichier Figma (32 écrans **mobiles**) reste la **référence visuelle officielle**. Il n'est ni recréé ni modifié par l'équipe technique sans autorisation. Écrans existants :
- **Accueil** : Splash, Onboarding ×3, Welcome.
- **Compte** : Create account, Log in, Reset password, Profile setup.
- **Cœur** : Home, Searching / Match found (texte, audio, vidéo), Text chat, Audio call, Video call.
- **Social** : Friends & messages, Explore, My profile, Notifications.
- **Premium** : Premium, Premium confirmed.
- **Sécurité** : Settings & security, Conversation safety, Safety center, Report received, Blocked users, Confirm block, Person blocked.

Le thème est sombre bleu-nuit, avec un accent violet-indigo et du rouge framboise pour la sécurité. Les variables Figma (tokens) **ne sont pas encore extraites** (C-05).

### 3.2 Écrans Web manquants (à concevoir par le design, non par l'équipe technique)

| Écran ou parcours | Pourquoi | Phase |
|---|---|---|
| Mises en page responsives (ordinateur ≥ 1024 px, tablette 768–1023 px) de tous les écrans MVP | La maquette est mobile uniquement | 0–3 |
| Navigation ordinateur (barre latérale ou en-tête à la place de la barre d'onglets) | Convention Web | 0 |
| Page d'accueil publique (présentation, FR/EN, référencement) | Point d'entrée Web | 1 |
| Choix de langue au premier accès | D-004 | 0 |
| Parcours de vérification d'âge (explication, consentement, échec, recours) | §12 | 1 |
| Préférences de mise en relation | §2.2 | 1 |
| Propositions de profils et demande de contact (envoyer, accepter, refuser) | Remplace « Searching / Next person » | 2 |
| Conversation sur ordinateur (liste + fil sur deux colonnes) | Usage ordinateur | 2 |
| Autorisation des notifications ; explication de l'installation PWA sur iPhone et iPad | §6.3 | 2 |
| Bandeau de consentement aux traceurs (si des traceurs non essentiels sont utilisés) | RGPD | 1 |
| Pages légales : CGU, confidentialité, règles de la communauté, normes de sécurité de l'enfance, contact | §11 | 1 |
| Suppression et export du compte ; contestation d'une sanction ; notification de décision | DSA, RGPD | 1–3 |
| **Administration** : connexion avec MFA, file de modération, dossier de signalement, visionneuse de preuves masquées, sanctions, contestations, journal d'audit, utilisateurs | §11 | 3 |
| Pages d'erreur (404, 500, hors ligne) et modèles d'e-mails FR/EN | Qualité | 0–2 |

### 3.3 Adaptations des écrans existants

| Écran existant | Adaptation |
|---|---|
| Searching, Match found, « Next person » | **Retirés** (D-007). Remplacés par les propositions et la demande de contact |
| Home (choix Texte / Audio / Vidéo) | Le MVP propose le texte seulement ; audio et vidéo affichés « bientôt » ou masqués |
| Audio call, Video call | Phase 4 ; à reprendre avec l'écran de pré-appel et le consentement (§13) |
| Premium, Premium confirmed | Phase 5 ; tarifs Web (Stripe) à confirmer |
| Barre d'onglets inférieure | Conservée sur smartphone, remplacée sur ordinateur |
| Settings & security → Language | Conservé ; branché sur la synchronisation de langue (§14) |

### 3.4 Règle de validation des maquettes (correction CTO 6)

**Décision acceptée D-006 : aucun écran n'est développé sans maquette validée.**

Une maquette est **validée** quand toutes ces conditions sont réunies :
1. Elle existe dans le fichier Figma officiel, avec un lien vers le cadre (node).
2. Elle couvre les **largeurs smartphone et ordinateur**, plus la tablette si la mise en page diffère.
3. Elle montre les **états** : vide, chargement, erreur, succès, et désactivé si besoin.
4. Les textes sont prévus en **FR et EN**, et la mise en page résiste aux textes longs.
5. Le **Product Owner** l'a validée **par écrit**, avec une date : commentaire « Validé » dans Figma ou ticket GitHub.
6. Elle est inscrite au **registre des maquettes validées** (`docs/specifications/maquettes-validees.md`, créé lors de la première validation), avec le lien, la date et la version.

**Règle d'application**
- Un ticket de développement d'écran n'est **pas prêt** tant que l'écran n'est pas au registre.
- La revue de code refuse un écran absent du registre.
- Si une maquette change après validation, le registre est mis à jour et l'écart est traité comme un nouveau ticket.
- Les écrans purement techniques (page d'état, page d'erreur générique) peuvent utiliser les composants du Design System avec l'accord écrit du PO.

**Cohérence avec la phase 0.** Par défaut, la phase 0 ne livre **aucun écran produit** : socle technique, authentification branchée, i18n, tokens, CI. Si le PO veut inclure en phase 0 le choix de langue ou les écrans de connexion, leurs maquettes Web doivent être **validées avant** leur implémentation (condition C-06).

---

## 4. Principes d'architecture

1. **API d'abord** : toute la logique métier est dans l'API. Le Web n'est qu'un client, et le mobile en sera un autre.
2. TypeScript partout, avec des schémas de validation partagés.
3. Monolithe modulaire, découpable plus tard.
4. **Sécurité par défaut et défense en profondeur** : moindre privilège, refus par défaut, plusieurs couches indépendantes.
5. Protection des personnes dès la conception : consentement explicite, signalement partout, aucune donnée multimédia conservée.
6. Minimisation des données et durées de conservation définies.
7. Aucun texte codé en dur ; FR et EN contrôlés en CI.
8. Aucun écran sans maquette validée (D-006).
9. Ne pas changer une technologie sans raison.

---

## 5. Vue d'ensemble et technologies

```
 Navigateurs (ordinateur, tablette, smartphone)
   │
   ├── app.connect-me…  Web Next.js (PWA)   ──┐   Supabase Auth (identité, JWT ES256)
   └── admin.connect-me… Admin Next.js (MFA) ─┤
                                              │  HTTPS (Bearer JWT) + WebSocket
                                              ▼
                 ┌────────────────────────────────────────────────┐
                 │ API NestJS (Render, Francfort) : REST /v1 +    │
                 │ Socket.IO · vérifie les JWT · autorise         │
                 │ Workers BullMQ : e-mails, Web Push, purges     │
                 └──┬───────────────┬───────────────┬─────────────┘
          Prisma    │ rôles dédiés  │               │
                    ▼               ▼               ▼
        PostgreSQL Supabase    Redis (Render      Externes : Resend · Web Push
        (UE, RLS appliqué      Key Value)         Sightengine · prestataire d'âge
         aussi à l'API)        présence, files    Turnstile · Sentry · PostHog (UE)
                                                  Phase 4 : LiveKit · Phase 5 : Stripe
 Plus tard (phase 6) : application mobile Expo → même API, même Auth
```

| Domaine | Proposition | Statut v0.3 | Justification |
|---|---|---|---|
| Monorepo | Turborepo + pnpm (P-001) | Maintenue | `apps/web`, `apps/admin`, `apps/api`, packages partagés ; `apps/mobile` plus tard |
| Web | **Next.js App Router + PWA** (P-003, P-017) | Renforcée | Rendu serveur pour les pages publiques, routage `/fr` `/en`, manifeste natif, service worker |
| Admin | Next.js séparé, MFA obligatoire (P-003) | Maintenue | Domaine et déploiement distincts |
| UI | Composants React maison à partir des tokens Figma ; Tailwind CSS proposé pour les tokens | Nouvelle précision | Respect strict du Design System ; pas de kit d'interface imposé |
| API | NestJS, monolithe modulaire, Socket.IO + adaptateur Redis (P-004) | Maintenue | WebSocket longue durée accepté par Render |
| Identité | Supabase Auth (P-010) | Maintenue | E-mail, Google, Apple ; JWT asymétriques ; MFA |
| Données | PostgreSQL Supabase (UE) + Prisma (P-005) | Maintenue | Avec le modèle de sécurité P-018 |
| Sécurité base | Défense en profondeur RLS (P-018) | **Nouvelle**, remplace P-011 | §9 |
| Fichiers | Supabase Storage, buckets privés, URL signées | Maintenue | Photos modérées avant publication |
| Temps réel | Socket.IO | Maintenue | Messagerie, présence, notifications dans l'application |
| Tâches | BullMQ sur Redis | Maintenue | E-mails, Web Push, purges, fermeture d'appels |
| Notifications | In-app + e-mail (Resend + React Email) + **Web Push** (bibliothèque `web-push`, clés VAPID) | Adaptée | Remplace Expo Push pour le Web |
| Anti-robots | **Cloudflare Turnstile** (P-023) | Nouvelle | Gratuit ; inscription, connexion, réinitialisation |
| Modération auto. | Sightengine (P-013) | Maintenue | Texte et photos |
| Vérification d'âge | Prestataire à choisir (P-014, P-022, Q-014) | Précisée | §12 |
| Audio/vidéo | LiveKit Cloud, projet UE (P-006, P-019) | **Phase 4** | SDK Web disponible ; §13 |
| Paiement | **Stripe** (Web) (P-007) | **Phase 5** | RevenueCat seulement avec le mobile |
| Mobile | Expo (P-002) | **Reportée, phase 6** | §16 |
| Hébergement | Vercel (Web, admin) ; Render Francfort (API, worker, Key Value) (P-009, P-024) | Précisée | §15 |
| Observabilité | Sentry, PostHog (UE), journaux sans données personnelles | Maintenue | — |

### 5.1 Organisation cible du dépôt (créée en phase 0, après validation)

```
apps/
  web/        Next.js : application utilisateur + PWA
  admin/      Next.js : administration et modération
  api/        NestJS : API REST, Socket.IO, workers
  (mobile/)   Expo : phase 6, non créé avant
packages/
  i18n/          traductions ICU FR/EN partagées
  design-tokens/ tokens issus de Figma
  ui/            composants Web partagés (web + admin)
  shared/        schémas Zod, types, codes d'erreur
  api-client/    client typé généré depuis OpenAPI
  emails/        modèles React Email FR/EN
  config/        ESLint, TypeScript, Tailwind
infra/  docs/  .github/workflows/
```

---

## 6. Frontend Web et stratégie PWA

### 6.1 Rendu et navigation

- **Pages publiques** (accueil, pages légales, aide) : générées côté serveur et mises en cache, pour le référencement et la rapidité, en FR et EN (`/fr`, `/en`, balises `hreflang`).
- **Espace connecté** : rendu dynamique. Les données privées sont lues depuis l'API avec le jeton de l'utilisateur. Les réponses privées portent `Cache-Control: private, no-store` et ne sont jamais mises en cache par le CDN.
- **Tailles d'écran proposées** : smartphone < 768 px, tablette 768–1023 px, ordinateur ≥ 1024 px. Conception d'abord pour le smartphone, fidèle à Figma.
- **Navigateurs pris en charge (proposition)** : les deux dernières versions de Chrome, Edge, Firefox et Safari (macOS et iOS/iPadOS), et Samsung Internet. Les autres navigateurs reçoivent un message de compatibilité.
- **Accessibilité** : objectif WCAG 2.2 niveau AA (contrastes à vérifier sur le thème sombre, navigation au clavier, lecteurs d'écran).

### 6.2 PWA (P-017)

| Élément | Proposition |
|---|---|
| Manifeste | `app/manifest.ts` natif de Next.js : nom, icônes, couleurs du thème, `display: standalone`, langue |
| Service worker | Écrit à la main et minimal, comme dans le guide officiel Next.js : réception des Web Push, clic sur notification, page « hors ligne ». Serwist n'est envisagé que si un vrai mode hors ligne devient nécessaire |
| Mise en cache | **Uniquement les ressources statiques** (JS, CSS, polices, icônes). **Jamais** de réponses d'API, de messages ni de profils, pour qu'aucune donnée privée ne reste sur un appareil partagé |
| Hors ligne | Page « Vous êtes hors ligne » ; aucune écriture différée en V1 |
| Installation | Invitation discrète après quelques usages. Sur iPhone et iPad, `beforeinstallprompt` n'existe pas (le guide Next.js indique qu'il ne fonctionne pas sur Safari iOS) : un écran explique « Partager → Sur l'écran d'accueil » |
| Mises à jour | Nouvelle version du service worker activée au rechargement, avec un message « Nouvelle version disponible » |

### 6.3 Notifications Web

- **Web Push** standard (API Push + service worker, clés VAPID stockées côté API). Selon MDN, l'API Push est disponible dans les principaux navigateurs depuis mars 2023.
- **iPhone et iPad** : Web Push ne fonctionne qu'avec **iOS/iPadOS 16.4 ou plus récent** et **seulement si la PWA est ajoutée à l'écran d'accueil**. La permission doit être demandée **à la suite d'une action de l'utilisateur** (WebKit). Les utilisateurs iPhone sans installation reçoivent donc les notifications dans l'application et par e-mail.
- **Contenu** : les notifications ne contiennent **jamais** le texte d'un message ni le nom d'un inconnu, seulement « Nouveau message » ou « Nouvelle demande », dans la langue du destinataire.
- **Canaux et préférences** : dans l'application (toujours), e-mail (paramétrable), Web Push (sur consentement). Envoi par un worker dédié, avec un regroupement anti-spam.

### 6.4 Temps réel dans le navigateur

Socket.IO authentifié par le jeton à la connexion, avec reconnexion automatique. Quand l'onglet repasse au premier plan, l'application se resynchronise par REST (messages manqués). Quand le jeton expire, le client le rafraîchit puis se reconnecte.

---

## 7. Backend et API

- **Modules NestJS** :
  - `auth` (garde JWT) ;
  - `users`/`profiles` ;
  - `preferences` ;
  - `age-verification` ;
  - `matching` : propositions et demandes ;
  - `conversations`/`messages` ;
  - `friends` ;
  - `blocks` ;
  - `reports` ;
  - `moderation` (admin) ;
  - `notifications` : in-app, e-mail, Web Push ;
  - `realtime` ;
  - `i18n` ;
  - `audit`.

  Plus tard : `calls` (phase 4) et `billing` (phase 5).
- **Contrat** : REST versionné `/v1`, décrit en **OpenAPI** et généré depuis le code. Le client typé `packages/api-client` sert au Web et servira au mobile. Codes d'erreur stables et traduits par les clients.
- **Mise en relation guidée (principe)** :
  1. Un calcul de compatibilité (langues, intérêts communs, préférences, pays) produit des **propositions** ; il exclut les comptes bloqués, signalés, non vérifiés ou sanctionnés.
  2. L'utilisateur voit le profil et envoie une **demande**.
  3. L'autre accepte ou refuse.
  4. La conversation s'ouvre seulement après acceptation.

  Il n'y a pas de file d'attente aléatoire (D-007). L'algorithme précis fera l'objet d'une spécification fonctionnelle avant la phase 2.
- **Limites** : nombre de demandes par jour, messages par minute, signalements ; les nouveaux comptes sont plus limités.
- **Workers** (processus séparé, même code) : e-mails, Web Push, purges de conservation, modération automatique asynchrone, puis fermeture des appels en phase 4.

---

## 8. Authentification et sécurité applicative Web

### 8.1 Rôles

| Brique | Rôle |
|---|---|
| Supabase Auth | Identité : inscription, connexion (e-mail, Google, Apple), vérification de l'e-mail, réinitialisation, sessions, MFA TOTP pour le personnel. Émet des JWT signés **ES256** (algorithme recommandé par Supabase) |
| API NestJS | Vérifie chaque JWT via le **JWKS** (`/auth/v1/.well-known/jwks.json`) et contrôle `iss`, `exp`, `aud = authenticated` et `role`. Charge le compte, applique les autorisations métier, puis ouvre la transaction de base de données sous l'identité de l'utilisateur (§9) |
| PostgreSQL | Deuxième barrière : RLS, privilèges par rôle, contraintes (§9) |

### 8.2 Parcours Web

1. L'application Web utilise `@supabase/ssr` et la **clé publiable** (`sb_publishable_…`).
2. La connexion Google ou Apple passe par la redirection OAuth de Supabase. La protection anti-robots **Turnstile** est vérifiée sur l'inscription, la connexion et la réinitialisation (Supabase propose une intégration CAPTCHA : à confirmer au spike).
3. Le navigateur appelle l'API avec `Authorization: Bearer <access_token>`. **L'API n'utilise pas de cookie** : pas de risque CSRF côté API, et le même contrat servira au mobile.
4. **Point à trancher au spike de phase 0** : le mode de stockage de la session. Avec `@supabase/ssr`, les cookies de session doivent être lisibles par le client navigateur ; ils ne sont donc probablement pas `httpOnly` (**non vérifié**). Deux options :
   - (a) client navigateur standard, avec une politique CSP stricte contre le XSS ;
   - (b) motif « BFF » : le serveur Next.js garde la session en cookie `httpOnly` et relaie les appels à l'API.

   Recommandation provisoire : (a) pour le MVP, avec une CSP stricte, et passer à (b) si l'audit de sécurité l'exige.
5. **Administration** : la session doit avoir le niveau **`aal2`** (MFA validée, claim `aal` documenté par Supabase) et un rôle `moderator` ou `admin` en base. Restriction d'accès supplémentaire possible (protection de déploiement Vercel ou liste d'adresses IP).

### 8.3 Protections Web

| Menace | Mesure |
|---|---|
| XSS | Échappement par React ; **jamais** de `dangerouslySetInnerHTML` sur un contenu d'utilisateur ; **CSP stricte avec nonces** ; Trusted Types envisagés ; liens d'utilisateurs en `rel="noopener noreferrer nofollow ugc"` |
| Clickjacking | `frame-ancestors 'none'` |
| Transport | HTTPS partout, HSTS, cookies `Secure` et `SameSite=Lax` |
| CSRF | API sans cookie (jeton Bearer). Les actions serveur de Next.js vérifient l'origine |
| CORS | Liste blanche des origines (application et admin), sans joker |
| Robots, création massive de comptes | Turnstile, limites de débit (Redis), e-mail vérifié, âge vérifié avant contact |
| Fuite par service worker ou cache | Aucune donnée privée en cache (§6.2) ; `no-store` sur les réponses privées |
| Dépendances | Fichier de verrouillage, Dependabot ou Renovate, audit des dépendances en CI |
| Secrets | Variables chiffrées de l'hébergeur, gitleaks en CI, aucune variable `NEXT_PUBLIC_` contenant un secret |
| Téléversements | Types et tailles limités, analyse avant publication, URL signées à durée courte |

### 8.4 Secrets

| Secret | Emplacement |
|---|---|
| Clé publiable Supabase, clé de site Turnstile, clé publique VAPID | Web (publiques par nature) |
| Clé secrète Supabase (`sb_secret_…`) | API seulement (suppression de compte via l'API d'administration Auth) |
| URL Postgres par rôle (`app_api`, `app_staff`, `app_worker`, `app_migrator`) | API, workers et CI, chacune seulement là où elle sert |
| Clé privée VAPID, secret Turnstile, clés Resend, Sightengine et prestataire d'âge | API et workers |
| Clé de chiffrement des preuves (§11.5) | API (module modération) et worker de purge |
| Phase 4 : secret LiveKit · phase 5 : secrets Stripe | API |

Il y a trois environnements isolés (dev, staging, prod), avec des projets et des clés distincts, et une procédure de rotation documentée. Supabase **déprécie les clés `anon` et `service_role` début 2027** : le projet utilise directement les nouvelles clés.

---

## 9. Sécurité PostgreSQL : défense en profondeur (correction CTO 1)

### 9.1 Réexamen de la v0.2

La v0.2 donnait au rôle `app_api` l'attribut `BYPASSRLS` : toute la sécurité des lignes reposait sur le code NestJS. Une seule erreur de filtre (oubli d'un `where userId`) exposait alors les données d'autres utilisateurs. **Proposition v0.3 (P-018) : retirer `BYPASSRLS` à l'API et faire appliquer RLS aussi aux requêtes de l'API.**

Faits vérifiés dans la documentation Supabase (15/12/2026) :
- `service_role` (clés secrètes) possède `bypassrls` ;
- on peut créer des rôles avec ou sans ce privilège ;
- le rôle `postgres` possède aussi `bypassrls` ;
- en mode **transaction** du pooler, l'état de session (`set`) est perdu : il faut l'exécuter **dans la transaction** qui l'utilise ;
- Prisma demande `pgbouncer=true` dans ce mode.

### 9.2 Les couches

| Couche | Mécanisme | Ce qu'elle arrête |
|---|---|---|
| 1. Réseau et exposition | Tables dans le schéma `app`, **non exposé** par la Data API ; aucun droit pour `anon` et `authenticated` ; connexions TLS | Accès direct depuis un navigateur avec la clé publique |
| 2. API | Authentification, autorisations métier (consentement, blocages, sanctions, âge vérifié, rôles), validation, limites | Actions interdites par les règles du produit |
| 3. RLS appliqué à l'API | Chaque requête utilisateur s'exécute dans une transaction qui commence par `set_config('app.user_id', <id>, true)` (portée de la transaction). Les politiques lisent `current_setting('app.user_id', true)`. Si la valeur est absente, la requête ne renvoie **aucune ligne** (échec fermé) | Erreur de filtre ou d'autorisation dans l'API (accès aux messages, profils privés ou signalements d'autrui) |
| 4. Privilèges par rôle | Rôles séparés, droits par table et par colonne, pas de DDL, `audit_logs` en ajout seul, preuves inaccessibles à `app_api` | Élévation de privilèges, effacement de traces |
| 5. Intégrité | Clés étrangères, unicités, contraintes `check` (paires ordonnées, âges, longueurs) | Données incohérentes |
| 6. Traçabilité | `audit_logs`, journal des accès aux preuves, alertes Sentry | Abus non détectés |

### 9.3 Rôles PostgreSQL proposés

| Rôle | Utilisé par | Droits | RLS |
|---|---|---|---|
| `app_migrator` | CI uniquement (migrations) | Propriétaire des tables, DDL | Propriétaire (non utilisé à l'exécution) |
| `app_api` | API, requêtes des utilisateurs | `select`, `insert` et `update` table par table ; `delete` seulement là où c'est prévu ; **aucun accès** à `report_evidence` ; `insert` seul sur `audit_logs` | **Soumis à RLS** (`NOBYPASSRLS`), politiques fondées sur `app.user_id` |
| `app_staff` | Module d'administration de l'API (pool de connexions distinct) | Lecture des dossiers de modération ; écriture de `moderation_actions` et `appeals` ; lecture des preuves **uniquement via une fonction** qui vérifie l'affectation et journalise | Soumis à RLS : politiques fondées sur `app.staff_id` et l'affectation du dossier |
| `app_worker` | Workers (purges, notifications, fermeture d'appels) | Droits limités aux tables de ces tâches | `BYPASSRLS`, mais **droits de table restreints** : il ne voit que ce qu'on lui accorde |
| `postgres` | Accès d'urgence seulement | Administrateur | Identifiants gardés hors ligne par le PO ; chaque usage est consigné |
| `anon`, `authenticated`, `service_role` | Data API Supabase | Aucun droit sur `app` | — |

### 9.4 Exemples de politiques (en français, sans SQL)

- `messages` : lisible si `app.user_id` est membre de la conversation ; insertion seulement par un membre, en son propre nom.
- `profiles` : profil complet lisible par son propriétaire. Les autres ne lisent qu'une **vue publique limitée** (pseudo, photo approuvée, langues, intérêts), en `security_invoker`, comme Supabase le recommande pour les vues.
- `blocks`, `reports` : lisibles et créables uniquement par leur auteur.
- `users.birth_date` : colonne inaccessible à `app_api` en lecture ; l'âge vérifié est exposé par un booléen.

### 9.5 Responsabilités

| L'API (NestJS) est responsable de | PostgreSQL est responsable de |
|---|---|
| Identifier l'utilisateur (JWT) et fixer `app.user_id` | Refuser toute ligne hors du périmètre de `app.user_id` (RLS) |
| Règles métier : consentement, blocages, sanctions, âge, quotas, Premium | Limiter chaque rôle à ses tables et colonnes |
| Validation des entrées, limites de débit | Garantir l'intégrité (FK, unicités, contraintes) |
| Orchestration (notifications, modération, appels) | Rendre `audit_logs` non modifiable |
| Journalisation applicative | Stocker et sauvegarder dans la région UE |

### 9.6 Mise en œuvre et validation (spike de phase 0)

- **Prisma** : chaque requête utilisateur passe par une transaction ouverte par une extension du client Prisma, qui exécute d'abord `set_config`. Ce modèle est **à valider au spike** : compatibilité avec le pooler en mode transaction, impact sur les performances, transactions imbriquées.
- **Critères d'acceptation** :
  1. Des tests automatiques prouvent qu'en retirant volontairement un filtre dans l'API, l'utilisateur A **ne lit pas** les données de B.
  2. Une requête sans `app.user_id` ne renvoie rien.
  3. Le surcoût par requête est mesuré et jugé acceptable.
- **Repli si le spike échoue** : rester sur un rôle `app_api` sans `BYPASSRLS`, avec des politiques plus larges par table, et renforcer les tests d'autorisation. **Il n'y a pas de retour à `BYPASSRLS` sans accord du CTO.**
- **Performances** : index sur chaque colonne utilisée par une politique (recommandation Supabase).

---

## 10. Base de données (modèle logique, sans migration)

### 10.1 Conventions

Schéma `app`. Clés `uuid` v7. Horodatages `timestamptz` en UTC. Énumérations pour les statuts. Les relations entre deux personnes sont stockées en paires ordonnées (`user_low_id < user_high_id`). Suppression logique puis anonymisation.

### 10.2 Entités

| Table | Colonnes principales | Contraintes et sécurité |
|---|---|---|
| `users` | `id` (= id Auth), `role`, `status`, `locale`, `locale_updated_at`, `birth_date`, `age_verified`, `age_verified_at`, `created_at`, `deleted_at` | `birth_date` non lisible par `app_api` ; e-mail laissé à Supabase Auth |
| `age_verifications` | `user_id`, `provider`, `provider_session_id`, `method` (`estimation`, `document`), `result` (`passed`, `failed`, `inconclusive`), `checked_at`, `provider_data_deleted_at` | **Aucune image ni aucun document** ; la suppression côté prestataire est tracée |
| `profiles` | `user_id`, `username` (unique), `display_name`, `bio`, `country_code`, `avatar_path`, `avatar_status`, `photo_verified`, `intent` | Vue publique limitée (§9.4) |
| `user_preferences` | `user_id`, `match_languages[]`, `match_countries[]`, `age_min`, `age_max`, `notification_settings` | `18 ≤ age_min ≤ age_max` |
| `user_languages`, `interests`, `interest_translations`, `user_interests` | Langues et intérêts traduits | Unique (`interest_id`, `locale`) |
| `match_proposals` | `id`, `user_id`, `candidate_id`, `score`, `created_at`, `expires_at`, `status` | Jamais de candidat bloqué ou sanctionné |
| `contact_requests` | `id`, `from_user_id`, `to_user_id`, `proposal_id`, `status` (`pending`, `accepted`, `declined`, `expired`, `cancelled`), `created_at`, `decided_at` | Une seule demande active par paire ; délai avant de redemander après un refus |
| `conversations` | `id`, `kind` (`match`, `friend`), `contact_request_id`, `user_low_id`, `user_high_id`, `created_at`, `closed_at`, `close_reason` | Ouverte seulement après acceptation ; une seule ouverte par paire |
| `conversation_members` | (`conversation_id`, `user_id`), `last_read_at`, `muted` | Deux membres |
| `messages` | `id`, `conversation_id`, `sender_id`, `body` (≤ 2 000), `moderation_status`, `created_at`, `deleted_at` | RLS par membre ; texte original, **jamais traduit** |
| `friendships` | (`user_low_id`, `user_high_id`), `requested_by`, `status`, `created_at`, `accepted_at` | Supprimée en cas de blocage |
| `blocks` | (`blocker_id`, `blocked_id`), `created_at` | Effet immédiat et réciproque (API) |
| `reports` | `id`, `reporter_id`, `reported_user_id`, `context`, `conversation_id`, `message_id`, `reason_code`, `details`, `priority` (`P0` à `P3`), `status`, `assigned_to`, `created_at`, `resolved_at`, `closed_at` | Un seul signalement ouvert par (auteur, cible, contexte) |
| `report_evidence` | `id`, `report_id`, `kind` (`messages_snapshot`, `profile_snapshot`, `call_metadata`, `image_ref`), `payload_encrypted`, `created_at`, `purge_after`, `legal_hold`, `purged_at` | **Inaccessible à `app_api`** ; lecture via une fonction journalisée (§11.5) |
| `moderation_actions` | `id`, `target_user_id`, `report_id`, `action`, `reason_code`, `moderator_id`, `starts_at`, `expires_at`, `revoked_at`, `notified_at` | Motif obligatoire, notification tracée |
| `appeals` | `id`, `moderation_action_id`, `user_id`, `message`, `status`, `decided_by`, `decided_at`, `outcome` | Décidée par une autre personne que l'auteur de la sanction |
| `notifications` | `id`, `user_id`, `type`, `params`, `created_at`, `read_at` | Type et paramètres seulement, rendus dans la langue du destinataire |
| `web_push_subscriptions` | `id`, `user_id`, `endpoint`, `keys`, `user_agent`, `created_at`, `last_success_at` | Unique (`endpoint`) ; supprimée quand le service push la refuse |
| `devices` | Empreinte hachée, `banned_at` | Lutte contre les retours de comptes bannis |
| `consents`, `legal_documents` | Document, version, langue, date | Acceptation avant tout contenu |
| `audit_logs` | `actor_id`, `action`, `target_type`, `target_id`, `metadata`, `created_at` | Ajout seul ; inclut chaque consultation de preuve |
| Phase 4 : `calls`, `call_participants` | §13.5 | — |
| Phase 5 : `subscriptions`, `entitlements`, `billing_events` | Comme en v0.2 ; `provider` = `stripe` d'abord, `apple` et `google` en phase 6 | Unique (`provider`, `external_id`) |

`match_sessions` (v0.2) est remplacée par `match_proposals` + `contact_requests`, qui collent au parcours guidé. `push_tokens` est remplacée par `web_push_subscriptions` ; une table équivalente pour le mobile viendra en phase 6.

### 10.3 Durées de conservation proposées (à valider : Q-004, Q-019 et conseil juridique)

| Donnée | Durée proposée |
|---|---|
| Messages d'une conversation de mise en relation fermée | 30 jours après fermeture, sauf signalement en cours |
| Messages entre amis | Tant que les deux comptes existent |
| Propositions, demandes refusées ou expirées | 90 jours |
| Preuves de signalement | Voir §11.5 |
| Résultats de vérification d'âge | Tant que le compte existe, puis 12 mois (preuve de conformité) ; **aucune image** |
| `reports`, `moderation_actions`, `appeals` | 3 ans après clôture, puis anonymisation |
| `audit_logs` | 3 ans |
| Compte supprimé | Anonymisation immédiate ; empreinte d'appareil conservée seulement en cas de bannissement |

---

## 11. Modération et protection des utilisateurs

### 11.1 Ce que le Web ne change pas

Les règles des stores ne s'appliquent pas à un site Web. En revanche, la **protection des mineurs**, le **traitement des contenus illicites**, le **RGPD** et les obligations des plateformes en ligne (**DSA**) s'appliquent au service, quel que soit le support. Le dispositif de modération est donc **indispensable dès le MVP Web**. Les articles précis du DSA applicables doivent être confirmés par le conseil juridique : le texte n'a pas été consulté pendant ces missions.

### 11.2 Dispositif MVP

- **Âge vérifié avant tout contact** (§12).
- **Consentement mutuel** avant toute conversation.
- **Filtre de texte** FR/EN et modèle de modération à l'envoi.
- **Photos modérées** avant publication.
- **Liens désactivés** dans les premiers échanges.
- **Signalement** depuis le profil, le message et la conversation, avec un effet protecteur immédiat : la personne signalée disparaît des propositions et la conversation est suspendue pour celle qui signale.
- **Blocage** immédiat et réciproque, sans notification.
- **File de modération** priorisée, **sanctions motivées**, **contestation**.
- **Pages publiques** : règles de la communauté, normes contre l'exploitation sexuelle des enfants, contact. Elles seront aussi exigées par Google Play en phase 6.

### 11.3 Niveaux de priorité et délais (proposition, à valider : Q-016)

| Priorité | Exemples | Mesure automatique immédiate | Délai cible de traitement humain |
|---|---|---|---|
| **P0 : danger grave** | Mineur suspecté, contenu sexuel impliquant un mineur, menace de mort ou de violence crédible, incitation au suicide | **Restriction automatique** du compte signalé (plus de contact ni de demande) ; alerte d'astreinte | **< 1 h** en heures couvertes ; **< 4 h** la nuit et le week-end via l'astreinte |
| **P1 : atteinte grave** | Harcèlement, contenu sexuel non sollicité, haine, chantage | Masquage du contenu signalé pour la personne qui signale ; restriction automatique au-delà de N signalements distincts | **< 24 h** |
| **P2 : abus** | Spam, faux profil, arnaque | Limites renforcées | **< 72 h** |
| **P3 : autre** | Désaccord, autre motif | — | **< 7 jours** |
| Contestation | — | — | **< 7 jours**, par une autre personne |

### 11.4 Sanctions

Avertissement → restriction (pas de nouvelles demandes) → suspension temporaire → bannissement (compte et empreinte d'appareil). Chaque décision est notifiée avec son motif, dans la langue de la personne, avec la possibilité de la contester.

### 11.5 Conservation des preuves de signalement (correction CTO 3, P-020)

**Principe : figer ce qui a été signalé au moment du signalement**, pour que la preuve ne disparaisse pas si l'auteur supprime son message ou son compte, tout en limitant strictement l'accès et la durée.

| Sujet | Règle proposée |
|---|---|
| Contenu figé | Message signalé et contexte (jusqu'aux 20 messages précédents de la même conversation, sur 24 h au plus) ; instantané du profil signalé (pseudo, photo, bio) ; métadonnées de conversation ou d'appel. **Rien d'autre** : pas l'historique complet ni les autres conversations |
| Stockage | Table `report_evidence`, contenu **chiffré par l'application** (clé dans les secrets de l'API, rotation documentée), images copiées dans un bucket privé dédié |
| Accès | Uniquement le **modérateur affecté** au dossier et le responsable de l'escalade. Lecture via une fonction qui **vérifie l'affectation** et **journalise** chaque consultation (qui, quand, quel dossier, motif). Images **floutées par défaut** et révélées par un clic, lui aussi journalisé. **Pas d'export**, pas de copier-coller massif, filigrane avec l'identifiant du modérateur |
| Contrôle | Revue mensuelle des journaux d'accès par le responsable sécurité et confiance |
| Durée : dossier clos sans sanction | Preuves **supprimées 90 jours** après clôture (délai de réouverture ou de nouveau signalement) |
| Durée : dossier clos avec sanction | Conservées jusqu'à la fin de la sanction + 6 mois ; pour un bannissement, **12 mois** après la décision ou la fin de la contestation |
| Contestation en cours | Conservées jusqu'à la décision définitive + 6 mois |
| Demande des autorités ou obligation légale | Indicateur `legal_hold` ; aucune purge tant qu'il est actif ; décidé par le responsable avec le conseil juridique |
| Contenu pédocriminel suspecté | **Procédure spéciale** définie avec le conseil juridique avant le lancement : pas de consultations répétées, signalement aux autorités compétentes (en France, Pharos), conservation uniquement selon ce que la loi impose |
| Suppression | Le worker de purge efface le contenu chiffré et les images à la date `purge_after`, consigne `purged_at` et une trace dans `audit_logs`. Le dossier `reports` reste, sans contenu, pour les statistiques et la récidive |

Ces durées sont des **propositions** à valider par le PO et le conseil juridique (Q-019).

### 11.6 Organisation de la modération (correction CTO 4, P-021)

**Rôles**

| Rôle | Responsabilités | Qui (proposition) |
|---|---|---|
| Responsable sécurité et confiance | Politique de modération, arbitrages, escalade N2, contestations sensibles, contact avec les autorités et le conseil juridique, revue des accès aux preuves | Le PO ou une personne qu'il désigne |
| Modérateurs (N1) | Traitement de la file, sanctions de premier niveau, réponses aux utilisateurs | Personnes formées, FR et EN |
| Astreinte | Reçoit les alertes P0 hors des heures couvertes, applique les mesures conservatoires, escalade | Rotation entre responsable et modérateurs |
| Conseil juridique | Procédures CSAM et menaces, réponses aux autorités, conservation légale | Externe (Q-011) |
| Astreinte technique | Incident de sécurité, panne du filtre, fuite de données | Développeurs |

**Couverture (proposition, Q-016)**
- **Heures couvertes** : 7 jours sur 7, de 9 h à 21 h (heure de Paris).
- **Nuits et week-ends** : mesures automatiques (restriction immédiate sur P0, filtres) et **astreinte** pour les P0 uniquement (alerte par SMS ou application d'astreinte).
- **Lancement contrôlé** : ouverture progressive (liste d'attente, invitations) pour que le volume d'inscriptions ne dépasse jamais la capacité de modération. Si la file P0 ou P1 dépasse ses délais, **les nouvelles inscriptions sont suspendues**.

**Escalade**
1. Le modérateur N1 escalade au responsable tout cas P0, tout doute, toute personnalité publique, tout cas juridique ou toute menace.
2. Le responsable décide avec le conseil juridique : signalement aux autorités, conservation légale, communication.
3. **Danger immédiat pour une personne** : les services d'urgence ou les autorités compétentes sont alertés sans attendre la procédure complète.

**Procédures écrites avant la bêta** : guide de modération FR/EN avec exemples, procédure CSAM, procédure « menace », procédure « demande des autorités », gestion des contestations, soutien psychologique et rotation des modérateurs exposés à des contenus difficiles.

**Indicateurs** : délai de traitement par priorité, taux de contestations acceptées, volume par motif, dépassements de délai, consultations de preuves.

---

## 12. Vérification de l'âge (correction CTO 5)

### 12.1 Parcours proposé

1. **Déclaration** de la date de naissance à l'inscription. Si elle indique moins de 18 ans, l'inscription est refusée.
2. **Avant tout contact** (première demande ou première réponse) : **estimation de l'âge par selfie** chez le prestataire, avec détection du vivant.
3. **Résultat incertain ou proche de 18 ans** : vérification par **pièce d'identité**. Le seuil (par exemple 21 ans estimés) est réglé avec le prestataire.
4. **Échec** : un message explique pourquoi, puis l'utilisateur peut **retenter une fois**, utiliser **l'autre méthode**, ou **contacter le support** pour une revue humaine (recours).
5. **Seul le résultat** est conservé chez CONNECT-ME (`age_verifications`). La session du prestataire est **supprimée par API dès le résultat obtenu**, quand le prestataire le permet.
6. **Information et consentement** : écran explicatif (quoi, pourquoi, qui, combien de temps) et consentement explicite, car une image du visage est traitée. La qualification juridique (donnée biométrique ou non selon l'usage) est à confirmer avec le conseil juridique. Une **AIPD** est nécessaire avant le lancement.

### 12.2 Garanties des prestataires (pages officielles consultées le 15/12/2026)

| Critère | Didit | Veriff | Yoti |
|---|---|---|---|
| Prix publics | Estimation d'âge 0,10 $ ; document seul 0,15 $ ; KYC complet 0,33 $. Forfaits : Free (crédit de 10 $), Growth 99 $/mois, Scale 299 $/mois | 0,80 / 1,39 / 1,89 $ par vérification, avec 49 / 99 / 209 $ minimum par mois ; estimation d'âge non tarifée publiquement | **Non publics** (contact commercial) |
| Rétention des selfies et documents | Réglable par application (30 jours minimum selon les plans) ; **suppression d'une session à tout moment** | 3 mois (Essential) ou 6 mois (Plus/Premium) ; suppression par API **seulement** sur Premium | Selfie supprimé **dès l'estimation donnée** ; document supprimé dès le résultat (28 jours si revue manuelle activée) |
| Hébergement | AWS **Irlande (UE)** | Non indiqué sur les pages lues | Serveurs Yoti ou AWS au Royaume-Uni, aux États-Unis ou dans l'UE ; copie temporaire en Inde pour les contrôles manuels |
| Rôle | Sous-traitant pour les vérifications | Sous-traitant | Sous-traitant pour les contrôles d'âge |
| Liste des sous-traitants | Publiée (mise à jour du 9/12/2026) | Lien présent, **non lisible** pendant la vérification | Pas de liste dédiée trouvée |
| Transferts hors UE | Clauses contractuelles types et Data Privacy Framework UE–États-Unis | Décision d'adéquation ou clauses types (lecture partielle) | Formulation générale, sans détail trouvé |
| Certifications annoncées | SOC 2 Type 2, ISO 27001, iBeta niveaux 1 et 2 | ISO 27001:2022, SOC 2 Type II, iBeta niveaux 1 et 2, UK DIATF | **ISO/IEC 27566-1 (assurance de l'âge)**, ISO 27001, ISO 27701, SOC 2 Type II |
| Non vérifié | Texte de l'accord de traitement (DPA), suppression immédiate du selfie après estimation | Hébergement, DPA, liste des sous-traitants | Prix, DPA, clauses de transfert |

**Analyse**
- **Yoti** offre les meilleures garanties publiques pour l'estimation d'âge (suppression immédiate du selfie, certification spécifique à l'âge), mais ses prix ne sont pas publics et il traite des données hors UE.
- **Didit** est le plus transparent sur les prix et l'hébergement UE, et permet de supprimer une session par API. Il faut confirmer contractuellement la suppression immédiate.
- **Veriff** est le plus cher, avec des minimums mensuels et une suppression par API réservée au plan haut.

**Recommandation (P-022, choix final Q-014)** : présélectionner **Didit et Yoti**, puis choisir après lecture du DPA, de la liste des sous-traitants et d'un devis Yoti.

**Exigences contractuelles minimales** :
- statut de **sous-traitant** et DPA conforme à l'article 28 du RGPD ;
- hébergement **UE** ou transferts encadrés ;
- **suppression des images dès le résultat**, ou au plus tard sous 24 h, prouvée par l'API ou un journal ;
- **aucune réutilisation** des images pour entraîner des modèles sans accord ;
- liste des sous-traitants et notification de ses changements ;
- certifications à jour ;
- taux d'erreur de l'estimation d'âge documentés ;
- assistance pour les demandes d'accès et d'effacement.

**Alternative future** : la solution européenne de vérification d'âge (prête depuis le 15/04/2026 selon la Commission, déploiement demandé aux États membres d'ici fin 2026) sera évaluée dès qu'elle sera disponible en France.

---

## 13. Audio et vidéo (LiveKit), phase 4 (correction CTO 2)

L'audio et la vidéo ne font **pas partie du MVP Web**. Le SDK LiveKit pour le Web le permettra en phase 4. Les règles ci-dessous sont fixées dès maintenant (P-019).

### 13.1 Accès à un appel

Un appel est possible seulement dans une conversation existante, sur **demande acceptée** par l'autre personne. Les deux personnes doivent avoir l'âge vérifié, ne pas être sanctionnées et ne pas s'être bloquées.

### 13.2 Jetons : durée et permissions

Faits vérifiés dans la documentation LiveKit (15/12/2026) :
- la plupart des SDK serveur donnent **6 h** par défaut à un jeton sans durée explicite ;
- l'expiration **n'est contrôlée qu'à la connexion initiale**, pas aux reconnexions ;
- les jetons rafraîchis expirent après 10 minutes ou la durée restante du jeton d'origine, la plus longue des deux ;
- `canPublish` et `canSubscribe` sont **accordés par défaut**, et `canPublishData` prend la valeur de `canPublish` ;
- `roomJoin`, `roomAdmin`, `roomCreate` et `roomRecord` valent `false` par défaut ;
- sur LiveKit Cloud, `RemoveParticipant` **révoque le jeton en cours pendant 10 minutes**.

| Paramètre | Valeur proposée | Raison |
|---|---|---|
| Durée de vie (`ttl`) | **5 minutes**, `nbf` = maintenant | Inférieure à la fenêtre de révocation de 10 min : un participant exclu ne peut pas revenir avec le même jeton |
| `room` | Nom de salle aléatoire et opaque, propre à l'appel | Un jeton ne vaut que pour une salle |
| `identity` | Identifiant de participant **propre à cet appel** (pas l'identifiant du compte ni le pseudo) | Aucune donnée personnelle chez LiveKit ; identité unique par appel |
| `roomJoin` | `true` | — |
| `canSubscribe` | `true` (explicite) | — |
| `canPublish` | `true` (explicite) | — |
| `canPublishSources` | Audio : `["microphone"]` ; vidéo : `["microphone","camera"]` | Pas de partage d'écran |
| `canPublishData` | **`false` (explicite)**, sinon il hérite de `canPublish` | Pas de canal de données non modéré |
| `canUpdateOwnMetadata`, `hidden` | `false` | — |
| `roomAdmin`, `roomCreate`, `roomRecord`, `roomList` | **Jamais** dans un jeton client | Réservés à l'API |

### 13.3 Réutilisation, révocation, expiration

LiveKit **ne documente pas** de protection native contre la réutilisation d'un jeton (pas de `jti` à usage unique) ni le comportement d'une même identité qui se connecte deux fois. Mesures proposées :
1. **Émission unique** : l'API enregistre chaque jeton émis dans `call_participants` (appel, participant, `token_issued_at`, `joined_at`). Un second jeton n'est délivré que si le premier n'a pas servi ou a expiré, après un nouveau contrôle des droits.
2. **Liaison stricte** : un jeton = une salle + une identité propre à l'appel + 5 minutes de validité.
3. **Webhook `participant_joined`** (signé et vérifié) : si une identité inattendue ou une seconde connexion apparaît, l'API retire le participant et ferme l'appel.
4. **Fin d'appel** : `DeleteRoom` déconnecte tout le monde. Un jeton encore valide ne doit pas pouvoir recréer la salle. **À vérifier au spike de phase 4** : création automatique d'une salle à la connexion sur LiveKit Cloud, et comportement d'une identité dupliquée.
5. **Révocation** : signalement ou sanction → `RemoveParticipant` (révocation de 10 min), puis `DeleteRoom`, puis suspension dans l'API, qui refuse tout nouveau jeton.

### 13.4 Fermeture idempotente des appels

- **Une seule fonction** `terminerAppel(appelId, motif)`, appelée par le raccrochage, le signalement, la modération, le webhook `room_finished`, la minuterie de durée maximale et la tâche de réconciliation.
- **Machine d'états** : `requested → accepted → active → ending → ended`, plus `declined` et `expired`. Le passage à `ending` est une **mise à jour conditionnelle** (« seulement si l'état est `accepted` ou `active` »). Le premier appelant gagne et fixe `end_reason` ; les suivants ne changent rien et reçoivent un succès.
- **Appel LiveKit** : `DeleteRoom` est exécuté par une tâche BullMQ dont la **clé de déduplication** est l'identifiant de l'appel, avec des tentatives répétées. Une réponse « salle introuvable » vaut succès. Le comportement exact de `DeleteRoom` sur une salle déjà supprimée **n'est pas documenté** et sera testé.
- **Filet de sécurité** : les webhooks n'étant pas garantis (« no guarantees around delivery »), une tâche périodique ferme les appels `active` sans activité et les appels dépassant la durée maximale. `empty_timeout` et `departure_timeout` sont courts côté LiveKit.

### 13.5 Données, enregistrement, coûts

- `calls` et `call_participants` contiennent des métadonnées seulement, conservées 12 mois.
- **Aucun enregistrement** (P-012) : selon LiveKit, LiveKit Cloud « doesn't retain » le média, et son DPA indique que le contenu est supprimé après livraison, sauf si l'enregistrement est activé.
- Le projet LiveKit est créé en région de données **UE (Francfort)**, un choix définitif.
- Le **verrouillage des flux média en UE** (« region pinning ») n'est disponible que sur le plan **Scale**.
- Tarifs confirmés le 15/12/2026 : Build 0 $ (5 000 min) ; Ship 50 $ (150 000 min, puis 0,0005 $/min ; 250 Go, puis 0,12 $/Go) ; Scale 500 $ (1,5 M min, puis 0,0004 $/min ; 3 To, puis 0,10 $/Go).

---

## 14. Internationalisation (FR/EN)

Inchangée sur le fond (P-008), et simplifiée pour le Web :
- **Web et admin** : `next-intl` (ICU natif), routage `/fr` et `/en`, langue mémorisée par cookie puis dans le compte.
- **API et e-mails** : i18next + **`i18next-icu`** (obligatoire pour lire le même format ICU), ou `intl-messageformat` directement. Le choix sera fait en phase 0 ; le format des fichiers reste l'ICU partagé.
- **Mobile (phase 6)** : i18next + `i18next-icu` + `expo-localization`, sur les **mêmes fichiers**.
- **Conventions** :
  - clés `domaine.écran.élément` ;
  - variables `{camelCase}` ;
  - pluriels `{count, plural, one {…} other {…}}` (en français, `one` couvre 0 et 1) ;
  - `select` avec `other` toujours présent ;
  - dates, nombres et prix via `Intl` ;
  - codes d'erreur traduits côté client ;
  - langue de secours : anglais (Q-002) ;
  - **les conversations ne sont jamais traduites** (D-004).
- **Premier accès Web** : la langue du navigateur (`Accept-Language`) est proposée, pas imposée, sur l'écran de choix (maquette à valider). Le changement est immédiat, et **le choix le plus récent l'emporte** entre appareils (`locale_updated_at`).
- **Tests CI** :
  - parité des clés ;
  - syntaxe ICU ;
  - absence de texte en dur (`i18next/no-literal-string` ou une règle équivalente pour next-intl) ;
  - pseudo-langue allongée de 40 % ;
  - parcours FR et EN avec Playwright sur les trois tailles d'écran ;
  - rendu des e-mails et notifications dans chaque langue.

---

## 15. Déploiement Web et environnements (P-024)

| Composant | Hébergement | Région |
|---|---|---|
| Web (`app.`) et page publique | Vercel Pro, projet 1 | Fonctions serveur à placer en UE (réglage de région à vérifier en phase 0) |
| Admin (`admin.`) | Vercel Pro, projet 2 séparé, protection d'accès | Idem |
| API + Socket.IO (`api.`) | Render, service Web (WebSockets acceptés, sans durée maximale selon Render) | **Francfort** |
| Workers | Render, worker en arrière-plan | Francfort |
| Redis | Render Key Value | Francfort |
| Base, Auth, Storage | Supabase | **Paris (`eu-west-3`) ou Francfort**, définitif (Q-001) |

**Environnements**
- **dev** : local + projet Supabase de dev.
- **preview** : un déploiement Vercel par pull request, branché sur l'API de staging.
- **staging** : copie de la production sans données réelles.
- **prod**.

**Chaîne de livraison (GitHub Actions)**
1. À chaque pull request : lint, types, tests, contrôles i18n, audit des dépendances, gitleaks, build.
2. Fusion sur `main` : déploiement en **staging**, migrations exécutées par `app_migrator`, tests de bout en bout Playwright.
3. **Mise en production** déclenchée manuellement (tag de version) après validation.
4. Migrations **compatibles en avant** : ajout avant suppression, en deux déploiements.
5. Retour arrière : redéploiement de la version précédente (Vercel et Render) ; les migrations destructrices sont interdites sans plan de retour.

**Exploitation**
- Surveillance de disponibilité de l'API et du Web, erreurs Sentry, alertes de coûts.
- Sauvegardes Supabase quotidiennes (7 jours sur Pro) ; restauration testée avant le lancement. La restauration à un instant précis (PITR, 100 $/mois) est à décider avant le lancement (Q-018).
- Domaine : un nom de domaine avec sous-domaines `app.`, `admin.`, `api.` (à acheter par le PO).

---

## 16. Perspectives Android et iOS (reportées, phase 6)

Le mobile est **reporté, pas abandonné**. Ce que la v0.3 prépare dès maintenant :

| Décision d'architecture | Effet pour le mobile |
|---|---|
| Toute la logique dans l'API, contrat OpenAPI, client `packages/api-client` | L'application Expo réutilisera l'API **sans changement de backend** |
| API sans cookie, en Bearer JWT | Même authentification sur le mobile |
| Supabase Auth (connexion native Apple et Google possible avec `signInWithIdToken`) | Même comptes |
| Traductions ICU partagées | Mêmes textes FR/EN |
| Tokens de design dans un package | Même identité visuelle |
| Notifications abstraites par canal (in-app, e-mail, Web Push → **push mobile**) | Ajout d'un canal, pas de refonte |
| `entitlements` indépendant du fournisseur de paiement | Ajout d'Apple et Google via RevenueCat |
| Modération, signalement, blocage, preuves côté API | Déjà conformes aux exigences des stores |

**À faire au moment du mobile** : application Expo (P-002), RevenueCat et achats intégrés (obligatoires sur les stores pour les abonnements numériques), push natif, déclarations d'âge Apple et Google, normes de protection de l'enfance de Google Play, jalon TestFlight (P-016), et une revue des règles des stores à la date de soumission. **À éviter dès maintenant** : toute fonctionnalité exclusive au navigateur dans l'API, ou une API qui renvoie du HTML.

Le calendrier du mobile est une question ouverte (Q-015). Proposition : décider après 3 mois d'exploitation du Web, selon l'usage sur smartphone et la maturité de la modération.

---

## 17. Risques de publication sur Apple App Store et Google Play

**Statut** : ces risques ne bloquent plus le MVP Web, mais **restent valables pour la phase 6**. L'analyse de la v0.2 est maintenue et a été **revérifiée le 15/12/2026**.

### 17.1 Faits vérifiés

| Réf. | Fait | Vérification |
|---|---|---|
| A1 | Règle 1.2 : filtrage, signalement avec réponse rapide, blocage, coordonnées publiées ; exclusion des « Chatroulette-style experiences, random or anonymous chat » ; retrait possible « without notice » | **Confirmé** (texte de la page) |
| A1 | Règle 1.1.4 : applications « hookup » exclues | **Confirmé** (texte) |
| A1 | Règle 4.3(b) : les rencontres sont une catégorie saturée ; règle 5.1.1(v) : suppression du compte dans l'application | **Partiellement vérifié** (résumé de la page, pas le texte intégral) |
| A1 | Date de mise à jour des règles : 16 octobre 2026 | **Partiellement vérifié** (résumé), cohérent avec A2 |
| A2 | « Updated App Review Guidelines are now available », 16/10/2026 : 1.2 clarifiée, 2.3.14 et 2.5.19 nouvelles, 3.1.1(a) | **Confirmé** |
| A3 | « Strengthening App Review Guidelines against nonconsensual intimate imagery and bait-and-switch apps », 16/10/2026 : 1.2 couvre les images intimes non consenties, y compris générées par IA ; 2.5.19 ; retrait et blocage de la distribution alternative pour l'exploitation d'enfants | **Confirmé** |
| A4 | « Upcoming: New age rating content descriptors in App Store Connect », 02/11/2026 : descripteur « Dating and Relationships », **classification 18+ minimum**, déclarations obligatoires au **12 janvier 2027** | **Confirmé** |
| A6 | API Declared Age Range | **Non vérifié** (page vide) |
| G1 | Contenu des utilisateurs : CGU acceptées avant tout contenu ; modération « robust, effective, and ongoing » ; signalement et blocage ; blocage obligatoire en tête-à-tête | **Confirmé** |
| G2–G3 | Normes de protection de l'enfance : applications **Anonymous Chat, Random Chat, Social et Dating** ; la présence ou non d'enfants est « irrelevant » ; normes publiques, mécanisme de signalement, retrait des CSAM et signalement au NCMEC ou à l'autorité régionale, point de contact. Page politique : « immediate removal » ; page d'explication : « may be subject to enforcement actions » | **Confirmé** ; **correction** : la catégorie Social est aussi concernée |
| G4 | Contenu restreint par âge : les applications dont la fonction **principale** est la rencontre ou la mise en relation aléatoire doivent bloquer les mineurs via la Play Console. **Exception** : rencontre « incidental », avec un contrôle d'âge sur ces fonctions | **Confirmé**, exception ajoutée |

### 17.2 Les trois scénarios (rappel, pour la phase 6)

| Scénario | Exposition Apple | Statut |
|---|---|---|
| 1. Rencontres aléatoires instantanées | Très élevée (règle 1.2) | **Écarté** par D-007 |
| 2. Mise en relation guidée, consentement mutuel | Moyenne ; acceptation **non garantie** | **Retenu pour le MVP Web** (D-007 pour le principe) |
| 3. Amitié, échange linguistique, communautés | Faible à moyenne | Tonalité recommandée (Q-012) ; plan de repli |

**Pour la phase 6, même avec le scénario 2** :
- l'application sera probablement déclarée en catégorie **Social** sur Google Play, donc soumise aux normes de protection de l'enfance ;
- elle devra peut-être bloquer les mineurs dans la Play Console si la mise en relation est jugée fonction principale ;
- elle devra peut-être déclarer « Dating and Relationships » chez Apple selon les fonctionnalités finales ;
- elle passera par le jalon TestFlight (P-016).

---

## 18. Budget (correction CTO 7)

**Avertissement** : ce sont des **estimations prudentes**, pas des prix garantis. Elles reposent sur les grilles publiques consultées le **15/12/2026** (sauf Sightengine, consultée pour la v0.2 et non revérifiée), en dollars américains hors taxes. Les **coûts humains sont des hypothèses** non sourcées, à remplacer par les devis et salaires réels du PO.

### 18.1 Hypothèses

| Hypothèse | Dev | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Phase couverte | Phases 0–3 | MVP Web lancé, sans audio ni vidéo | MVP Web + audio et vidéo (phase 4) |
| Vérifications d'âge par mois | < 50 (tests) | ~1 000 au lancement, puis ~300 | ~3 000 |
| Part des vérifications par pièce d'identité | — | 20 % | 20 % |
| E-mails par mois | < 3 000 | ~20 000 | ~100 000 |
| Usage audio et vidéo | — | — | 30 % / 40 % des utilisateurs, 30 min/mois (comme v0.2) |
| Utilisateurs Premium | — | — (phase 5) | ~3 %, via Stripe |

### 18.2 Coûts fixes mensuels

| Poste | Dev | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Supabase | Free ×2 : 0 | Pro 25 + projet staging 10 = **35** | Pro 25 + calcul Small 15 + staging 10 = **50** |
| Render (API, worker, Key Value) | Hobby + 1 service 512 Mo = **7** | Pro 25 + API 1 CPU/2 Go 25 + worker 7 + Key Value 256 Mo 10 = **67** | Pro 25 + 2 × API 25 + worker 25 + Key Value 1 Go 20 = **120** |
| Vercel (Web + admin) | Hobby : 0 | Pro 1 siège **20** (l'usage commercial de Hobby n'est pas confirmé, donc Pro par prudence) | Pro 2 sièges **40** + dépassements éventuels |
| Sentry | Gratuit | Team **29** | Team **29** |
| Resend | Gratuit (100/jour) | Pro **20** (50 000/mois) | Pro **35** (100 000/mois) |
| Sightengine | Gratuit | Starter **29** | Pro **99** |
| Prestataire d'âge (forfait) | Didit Free : 0 | Didit Growth **99** (si Didit) | Didit Growth 99 à Scale 299 |
| Turnstile, PostHog (quota gratuit) | 0 | 0 | 0 |
| Domaine | ≈ 2 | ≈ 2 | ≈ 2 |
| LiveKit | — | — | Ship **50** |
| **Total fixe** | **≈ 10 $** | **≈ 300 $** | **≈ 525–725 $** |

### 18.3 Coûts variables mensuels

| Poste | Base de calcul | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Vérification d'âge (Didit) | 0,10 $ l'estimation ; 0,33 $ le contrôle par pièce d'identité | Lancement : 1 000 × (0,8 × 0,10 + 0,2 × 0,33) ≈ **150 $**, puis ≈ **45 $** | 3 000 × 0,146 ≈ **440 $** |
| Sightengine au-delà du forfait | 0,002 $ par opération | 0 | 0–60 $ |
| LiveKit au-delà de Ship | Calcul de la v0.2, tarifs reconfirmés | — | ≈ **260 $** |
| Vercel et Render au-delà des forfaits | Bande passante, invocations | ≈ 0 | 0–100 $ |
| Stripe (phase 5) | 1,5 % + 0,25 € par carte EEE + 0,7 % Billing | — | Sur le chiffre d'affaires |
| **Total variable** | | **≈ 45–150 $** | **≈ 700–860 $** |

*Si Veriff était choisi, le coût par vérification serait environ 5 à 10 fois plus élevé (0,80 à 1,89 $, avec 49 à 209 $ de minimum mensuel).*

### 18.4 Coûts humains (hypothèses à confirmer par le PO)

| Poste | ~1 000 MAU | ~10 000 MAU | Remarque |
|---|---|---|---|
| Modération | 0,25 à 0,5 ETP + astreinte P0 | 1 à 1,5 ETP + astreinte | Couverture 9 h–21 h 7 j/7 (§11.6). Le coût dépend du pays et du statut : à chiffrer par le PO |
| Responsable sécurité et confiance | Quelques heures par semaine (PO ou personne désignée) | 0,25 à 0,5 ETP | — |
| Conseil juridique | Forfait initial : CGU, confidentialité, AIPD, procédures CSAM et autorités | Suivi ponctuel | Devis à demander (Q-011) |
| Support utilisateurs | Assuré par les modérateurs | 0,25 à 0,5 ETP | — |
| Équipe de développement | Hors périmètre de ce budget | — | — |

### 18.5 Synthèse

| | Dev | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Fixe | ≈ 10 $ | ≈ 300 $ | ≈ 525–725 $ |
| Variable | ≈ 0 | ≈ 45–150 $ | ≈ 700–860 $ |
| **Total services** | **≈ 10 $/mois** | **≈ 350–450 $/mois** | **≈ 1,2–1,6 k$/mois** |
| **Humain** | — | **0,25–0,5 ETP + astreinte + conseil juridique** | **1,5–2,5 ETP** (modération, support, responsable) |

**Comparaison avec la v0.2** :
- le Web First **supprime** les frais Apple et Google, Expo et RevenueCat ;
- les **commissions des stores** disparaissent au profit de Stripe ;
- la vidéo n'est payée qu'à partir de la phase 4.

En revanche, le budget v0.3 compte **plus prudemment** la vérification d'âge (forfait Didit et 20 % de contrôles par pièce d'identité) et les e-mails. **Le premier poste réel reste humain : la modération.**

---

## 19. Calendrier et phases (révisés pour le Web First)

| Phase | Contenu | Durée indicative (2–3 développeurs) |
|---|---|---|
| **Préalable** | Conditions du §23 : revue CTO, arbitrages, comptes, tokens Figma, maquettes Web des phases 0–1 | Selon le PO et le design |
| **0. Fondations** | Monorepo ; CI (tests, i18n, gitleaks) ; dev, staging et prod ; tokens ; package i18n ; Supabase Auth + garde JWT ; **spike RLS (§9.6)** ; squelette PWA (manifeste, service worker minimal) ; Turnstile ; observabilité. **Aucun écran produit sans maquette validée** | 2–3 sem. |
| **1. Compte et profil** | Inscription et connexion, choix de langue, CGU et consentements, profil, préférences et intérêts, vérification d'âge, pages publiques et légales, suppression et export du compte | 5–7 sem. |
| **2. Mise en relation et échanges** | Propositions guidées, demandes et consentement mutuel, messagerie temps réel, amis, blocage, signalement avec preuves figées, notifications (in-app, e-mail, Web Push) | 5–6 sem. |
| **3. Modération et lancement** | Administration complète (file, preuves, sanctions, contestations, audit), procédures, tests de sécurité et de charge, AIPD, bêta fermée, ouverture contrôlée | 4–5 sem. |
| **→ Lancement du MVP Web** | | **≈ 16 à 21 semaines** après le début de la phase 0 |
| 4. Audio et vidéo Web | LiveKit, pré-appel, consentement, coupure sur signalement, fermeture idempotente | 4–6 sem. |
| 5. Premium | Stripe, droits, filtres avancés, prix localisés (Q-007, Q-017) | 2–3 sem. |
| 6. Mobile | Expo iOS/Android, achats intégrés, push natif, conformité des stores, TestFlight | 8–12 sem. (à confirmer, Q-015) |

**Différence avec la v0.2** : le MVP arrive plus tôt (≈ 16–21 semaines au lieu de ≈ 23–32, mobile inclus en v0.2). Le jalon Apple n'est plus sur le chemin critique.

---

## 20. Registre des risques

| N° | Risque | Gravité | Mesures |
|---|---|---|---|
| **R-01** | Mineurs, contenus pédocriminels, nudité non consentie | **Critique** | Âge vérifié avant contact, consentement mutuel, P0 automatique, procédure CSAM, preuves figées |
| **R-02** | Non-conformité DSA/RGPD (motifs, contestation, AIPD, conservation, données biométriques) | **Élevée** | Conseil juridique avant la bêta, §11.5, §12, hébergement UE |
| **R-03** | Capacité de modération insuffisante (nuits, week-ends, croissance) | **Élevée** | Lancement contrôlé, astreinte P0, gel des inscriptions si dépassement, budget humain |
| **R-04** | Faille d'autorisation (accès aux données d'autrui) | **Élevée** | Défense en profondeur §9, tests d'autorisation automatiques, audit de sécurité avant lancement |
| R-05 | Échec du spike RLS + Prisma | Moyenne | Repli documenté §9.6, décision CTO |
| R-06 | Notifications limitées sur iPhone (PWA non installée) | Moyenne | E-mail + in-app ; aide à l'installation ; mobile natif en phase 6 |
| R-07 | Session Web exposée au XSS | Moyenne | CSP stricte, option BFF (§8.2), revue de sécurité |
| R-08 | Prestataire d'âge : rétention ou transferts non conformes | Moyenne | Exigences P-022 au contrat, AIPD |
| R-09 | Peu d'utilisateurs au lancement | Élevée (produit) | Lancement par langue et zone, invitations |
| R-10 | Refus futur des stores (phase 6) | Élevée, différée | §17, jalon TestFlight |
| R-11 | Maquettes Web en retard | Moyenne | D-006 ; planification du design avant chaque phase |
| R-12 | Dépassement de coûts (vérifications, e-mails, vidéo) | Faible à moyenne | Alertes de coûts, quotas |

---

## 21. Questions ouvertes

| N° | Question | Statut v0.3 | Recommandation |
|---|---|---|---|
| Q-001 | Région d'hébergement | Ouverte (**bloquante pour la phase 0**, irréversible) | UE : Supabase Paris ou Francfort ; Render Francfort ; LiveKit UE |
| Q-002 | Langue de secours | Ouverte | Anglais en secours, français à parité |
| Q-003 | Niveau de vérification d'âge | Ouverte | Déclaration + estimation selfie avant contact + pièce d'identité en cas de doute |
| Q-004 | Conservation des messages de mise en relation | Ouverte | 30 jours après fermeture, sauf signalement |
| Q-005 | Appels sur le Web | **Résolue de fait** par D-005 | Oui, en phase 4 |
| Q-006 | Aléatoire ou guidé | **Résolue** par D-007 | Guidé, jamais aléatoire |
| Q-007 | Prix localisés | Ouverte (phase 5) | Oui, avec Stripe |
| Q-008 | Maquettes manquantes | Précisée par D-006 et §3.2 | Concevoir les écrans Web avant chaque phase |
| Q-009 | Scénario produit | **Partiellement résolue** par D-007 | Reste : positionnement (Q-012) et « texte d'abord » (P-015) |
| Q-010 | iOS et Android ensemble ou non | **Remplacée** par D-005 et Q-015 | — |
| Q-011 | Conseil juridique | Ouverte (**avant la phase 1**) | Engager avant la fin de la phase 1 |
| Q-012 | Amitié ou rencontre amoureuse | Ouverte | Amitié et échange |
| Q-013 | Budget de modération humaine | Ouverte | §18.4 |
| **Q-014** | Prestataire de vérification d'âge | Nouvelle | Didit ou Yoti, après DPA et devis |
| **Q-015** | Quand lancer le mobile | Nouvelle | Décider après 3 mois d'exploitation du Web |
| **Q-016** | Heures de couverture de la modération, délais, astreinte, mode de lancement | Nouvelle | 9 h–21 h 7 j/7, astreinte P0, lancement contrôlé |
| **Q-017** | Premium au lancement ou en phase 5 | Nouvelle | Phase 5 : d'abord la sécurité et la rétention |
| **Q-018** | Restauration à un instant précis (PITR, 100 $/mois) au lancement | Nouvelle | Oui au lancement public, non pendant la bêta |
| **Q-019** | Durées de conservation des preuves (§11.5) | Nouvelle | Valider avec le conseil juridique |

---

## 22. Décisions acceptées

| N° | Décision | Source |
|---|---|---|
| D-001 | Le projet démarre de zéro | PO |
| D-002 | GitHub (`main`) est la source de vérité | PO |
| D-003 | Figma est la référence visuelle officielle, ni recréée ni modifiée sans autorisation | PO |
| D-004 | FR et EN dès la V1 ; conversations jamais traduites automatiquement | PO |
| **D-005** | **Web First** : V1 Web responsive (PWA si pertinent), admin Web ; Android et iOS reportés, sans reconstruction du backend | PO, brief v0.3 |
| **D-006** | **Aucun écran n'est développé sans maquette validée** ; les écrans de la phase 0 sont validés avant leur implémentation | PO, brief v0.3 |
| **D-007** | **Pas de mise en relation aléatoire** ; le MVP comprend une mise en relation guidée et un consentement mutuel avant tout contact | PO, brief v0.3 (périmètre MVP) |

D-006 et D-007 reprennent des consignes explicites du brief v0.3 du PO. **Le PO peut les corriger** s'il ne souhaite pas les voir enregistrées comme décisions. Tout le reste de ce document est une **proposition**.

---

## 23. Conditions préalables au démarrage du développement

### 23.1 Pour démarrer la phase 0

| N° | Condition | Responsable |
|---|---|---|
| C-01 | Revue CTO du TAD v0.3 et levée de ses conditions | CTO |
| C-02 | Validation par le PO des propositions nécessaires à la phase 0 : P-001, P-003, P-004, P-005, P-008, P-009, P-010, P-017, P-018, P-023, P-024 | PO |
| C-03 | Arbitrage de **Q-001** (région, irréversible) et de Q-002 | PO |
| C-04 | Comptes ouverts : Supabase (dev + staging, région UE), Render, Vercel, Sentry, Cloudflare (Turnstile), domaine ; protection de la branche `main` ; mode de transmission sécurisé des secrets | PO |
| C-05 | Extraction des variables Figma (tokens), via un accès Figma suffisant | PO / développeur |
| C-06 | **Si** la phase 0 inclut des écrans produit (choix de langue, connexion) : maquettes Web **validées et inscrites au registre** avant leur implémentation. Sinon, la phase 0 ne livre aucun écran produit | PO / design |

### 23.2 Pour démarrer la phase 1 (et les suivantes)

| N° | Condition | Responsable |
|---|---|---|
| C-07 | Maquettes Web de **chaque écran de la phase** validées et inscrites au registre (D-006) | PO / design |
| C-08 | Prestataire d'âge choisi (Q-014), DPA relu, AIPD lancée | PO + conseil juridique |
| C-09 | Conseil juridique engagé (Q-011) : CGU, confidentialité, procédures | PO |
| C-10 | Organisation de la modération en place **avant la bêta** : personnes formées, astreinte, procédures (§11.6, Q-016) | PO |
| C-11 | Budget mensuel validé, coûts humains compris (§18) | PO |
| C-12 | Spécification fonctionnelle de la mise en relation guidée validée avant la phase 2 | PO |

---

## 24. Références

Consultées le 15 décembre 2026, sauf mention contraire. « Partiel » signifie qu'une partie de la page n'a été lue que sous forme de résumé.

**Apple**
- [A1] App Store Review Guidelines — https://developer.apple.com/app-store/review/guidelines/ (1.2 et 1.1.4 confirmés ; 4.3(b), 5.1.1(v) et date : partiel)
- [A2] Updated App Review Guidelines are now available (16/10/2026) — https://developer.apple.com/news/?id=92th7e5i
- [A3] Strengthening App Review Guidelines against nonconsensual intimate imagery and bait-and-switch apps (16/10/2026) — https://developer.apple.com/news/?id=vvzx6cul
- [A4] Upcoming: New age rating content descriptors in App Store Connect (02/11/2026) — https://developer.apple.com/news/?id=yxkh08us
- [A6] Declared Age Range — https://developer.apple.com/documentation/declaredagerange (**non vérifié** : contenu non chargé)
- [W1] WebKit, Web Push for Web Apps on iOS and iPadOS — https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- Apple, Sending web push notifications — https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers (**non vérifié** : contenu non chargé)

**Google Play**
- [G1] User Generated Content — https://support.google.com/googleplay/android-developer/answer/9876937
- [G2] Child Safety Standards (explications) — https://support.google.com/googleplay/android-developer/answer/14747720
- [G3] Child Endangerment / Child Safety Standards — https://support.google.com/googleplay/android-developer/answer/14585136
- [G4] Age-Restricted Content and Functionality — https://support.google.com/googleplay/android-developer/answer/16302250
- [G6] Payments, Service fees — https://support.google.com/googleplay/android-developer/answer/10281818 · https://support.google.com/googleplay/android-developer/answer/112622 (v0.2, non revérifiés : phase 6)

**Web et PWA**
- [W2] MDN, Progressive web apps — https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps
- [W3] MDN, Push API — https://developer.mozilla.org/en-US/docs/Web/API/Push_API
- [W4] Next.js, Progressive Web Apps — https://nextjs.org/docs/app/guides/progressive-web-apps
- [W5] Cloudflare Turnstile — https://developers.cloudflare.com/turnstile/ · https://developers.cloudflare.com/turnstile/plans/

**Supabase**
- [S1] JWT signing keys — https://supabase.com/docs/guides/auth/signing-keys ; JWT fields — https://supabase.com/docs/guides/auth/jwt-fields
- [S2] API keys — https://supabase.com/docs/guides/api/api-keys
- [S3] Row Level Security — https://supabase.com/docs/guides/database/postgres/row-level-security
- [S6] Postgres Roles — https://supabase.com/docs/guides/database/postgres/roles
- [S7] Connecting to Postgres (pooler, mode transaction) — https://supabase.com/docs/guides/database/connecting-to-postgres
- [S8] Custom claims & RBAC — https://supabase.com/docs/guides/api/custom-claims-and-role-based-access-control-rbac
- [S5] Regions — https://supabase.com/docs/guides/platform/regions (v0.2)

**LiveKit**
- [L1] Pricing — https://livekit.com/pricing
- [L2] Tokens & grants — https://docs.livekit.io/frontends/reference/tokens-grants.md
- [L3] RoomService API — https://docs.livekit.io/reference/other/roomservice-api.md
- [L4] Webhooks — https://docs.livekit.io/home/server/webhooks/
- [L6] Data residency — https://docs.livekit.io/deploy/admin/regions/data-residency.md
- [L7] Data Processing Addendum — https://livekit.com/legal/data-processing-addendum

**Vérification d'âge et UE**
- [V1] Didit — https://didit.me/pricing · https://didit.me/terms/privacy-policy/ · https://didit.me/terms/sub-processors/ · https://didit.me/terms/biometric-data-policy/
- [V2] Veriff — https://www.veriff.com/pricing · https://www.veriff.com/privacy-notice · https://www.veriff.com/trust-center (partiel)
- [V3] Yoti — https://www.yoti.com/business/age-verification/ · https://www.yoti.com/privacy/age-verification/ · https://www.yoti.com/security/
- [E2] Solution européenne de vérification d'âge (page mise à jour le 10/11/2026) — https://digital-strategy.ec.europa.eu/en/policies/eu-age-verification
- [E1] Lignes directrices DSA sur la protection des mineurs — https://digital-strategy.ec.europa.eu/en/policies/dsa-guidelines (v0.2)
- [E3] Règlement (UE) 2022/2065 (DSA) — https://eur-lex.europa.eu/eli/reg/2022/2065/oj (**non consulté** : à confirmer par le conseil juridique)
- [E4] NCMEC CyberTipline — https://www.missingkids.org/gethelpnow/cybertipline (v0.2)

**Tarifs**
- [P1] Supabase — https://supabase.com/pricing
- [P2] Render — https://render.com/pricing · WebSockets https://render.com/docs/websocket · Régions https://render.com/docs/regions
- [P5] Vercel — https://vercel.com/pricing (usage commercial de Hobby : **non indiqué**)
- [P7] Resend — https://resend.com/pricing
- [P9] Sentry — https://sentry.io/pricing/
- [P10] Sightengine — https://sightengine.com/pricing (v0.2, **non revérifié**)
- [P12] Stripe France — https://stripe.com/fr/pricing (v0.2, non revérifié : phase 5)
