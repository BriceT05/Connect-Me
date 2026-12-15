# CONNECT-ME — Document d'architecture technique (TAD)

**Version** 0.2 · **Date** 15 décembre 2026 · **Statut** proposition en revue (CTO), arbitrages attendus du Product Owner

---

## 0. Synthèse

**Conclusion principale.** Dans sa forme actuelle (mise en relation instantanée et aléatoire avec des inconnus, bouton « personne suivante », vidéo immédiate), CONNECT-ME correspond presque mot pour mot à ce que la règle 1.2 d'Apple écarte : *« Chatroulette-style experiences, random or anonymous chat »*. Aucune mesure technique ne garantit l'acceptation sur l'App Store. Google Play n'interdit pas ce modèle, mais l'encadre fortement : blocage des mineurs via la Play Console, normes publiées contre l'exploitation sexuelle des enfants (CSAE) et modération obligatoire.

**Recommandation.** Adopter le **scénario 2** (§3.5) : des rencontres **guidées par le profil**, avec **consentement mutuel**, **âge vérifié**, le texte d'abord puis l'audio et la vidéo **seulement après accord des deux personnes**. La « roulette » et la vidéo immédiate disparaissent. Le positionnement est celui de l'**amitié internationale**, avec la tonalité du scénario 3. Ensuite, **faire tester le concept par Apple via TestFlight** (Beta App Review, en revue externe) **avant** d'investir dans l'audio et la vidéo. Ce choix modifie l'expérience prévue dans Figma : il demande un arbitrage du Product Owner et des mises à jour de la maquette.

**Le reste de l'architecture est confirmé et précisé.** La stack reste TypeScript (Expo, Next.js, NestJS), avec Supabase Auth comme seul fournisseur d'identité, des JWT asymétriques vérifiés par l'API et des autorisations gérées entièrement dans NestJS. La base de données est verrouillée par RLS pour tout accès client direct. LiveKit sert aux appels, **sans enregistrement**, avec des jetons courts et la coupure immédiate en cas de signalement.

### Statut des éléments de ce document

| Catégorie | Contenu | Où |
|---|---|---|
| **Décisions acceptées** | D-001 à D-004 : démarrage de zéro, GitHub source de vérité, Figma référence visuelle, FR/EN dès la V1 sans traduction des conversations | §16, journal des décisions |
| **Propositions** | P-001 à P-016 : scénario produit, stack, authentification, vidéo, modération, données, i18n, hébergement (liste dans le journal des décisions) | §3 à §12 |
| **Questions ouvertes** | Q-001 à Q-013 | §15 |
| **Risques critiques** | R-01 publication App Store · R-02 protection des mineurs et contenus illicites · R-03 conformité DSA/RGPD · R-04 coût de la modération humaine | §3, §13 |
| **Validation du Product Owner requise** | Choix du scénario produit (Q-009), plateformes et calendrier de lancement (Q-010), positionnement amitié ou rencontre amoureuse (Q-012), budget et effectif de modération (Q-013), Q-001 à Q-008 | §15, §17 |

---

## 1. Historique des versions

| Version | Date | Changements |
|---|---|---|
| 0.1 | 15/12/2026 | Première proposition d'architecture |
| 0.2 | 15/12/2026 | Intègre la revue CTO « validé sous conditions » : risques de publication sur les stores et trois scénarios produit (§3), authentification et sécurité du backend détaillées (§6), audio et vidéo (§7), modération (§8), modèle de données approfondi (§9), conventions i18n (§10), budget à trois niveaux (§11), analyse de Q-001 à Q-008 et nouvelles questions (§15), conditions préalables au démarrage (§17), références (§18) |

**Principaux changements de fond depuis la v0.1**
- La mise en relation **aléatoire et instantanée n'est plus recommandée**. Elle est remplacée par une mise en relation guidée, avec consentement mutuel (scénario 2, à arbitrer).
- La vidéo n'est plus accessible immédiatement : elle demande un **consentement mutuel explicite** et un **âge vérifié**.
- L'**enregistrement des appels est écarté** (§7.6).
- L'idée d'analyser en continu les images vidéo côté serveur est abandonnée. La V1 s'appuie sur une modération réactive (signalement, coupure, revue humaine). Un floutage **sur l'appareil** est proposé ensuite (§8).
- Le **budget** est recalculé à partir des grilles tarifaires officielles consultées le 15/12/2026. La vidéo coûte nettement moins que prévu, mais la **vérification d'âge** et la **modération humaine** deviennent des postes importants.
- Les **clés Supabase** passent au nouveau format (`sb_publishable_…`, `sb_secret_…`), car les clés `anon` et `service_role` seront dépréciées début 2027.

---

## 2. Compréhension du produit (maquette Figma)

### 2.1 Vision actuelle

« Meet anyone. Anywhere. Anytime. » : rencontrer des personnes du monde entier par texte, voix ou vidéo, trouver des centres d'intérêt communs et transformer une rencontre en amitié. La sécurité est mise en avant (« You're in control », « Safer by design ») et le service est réservé aux 18 ans et plus.

### 2.2 Écrans existants (32, mobile uniquement)

| Parcours | Écrans |
|---|---|
| Accueil | Splash · Onboarding World · Onboarding Ways to talk · Onboarding Interests · Welcome (Google, Apple, e-mail, connexion) |
| Compte | Create account · Log in · Reset password · Profile setup (photo, pseudo, âge, pays, langues, centres d'intérêt, bio) |
| Cœur | Home (choix Texte / Audio / Vidéo, connexions récentes, recommandations) |
| Mise en relation | Searching · Text / Audio / Video → Match found · Text / Audio / Video (Accepter / Passer) |
| Conversation | Text chat (« Next person ») · Audio call · Video call |
| Social | Friends & messages · Explore · My profile · Notifications |
| Premium | Premium (Free 0 $, Plus 9,99 $/mois, Plus 59,99 $/an : filtres avancés, mise en relation prioritaire) · Premium confirmed |
| Sécurité | Settings & security (dont **Language**) · Conversation safety (signaler, bloquer, quitter) · Safety center · Report received · Blocked users · Confirm block · Person blocked |

### 2.3 Design System observé

Thème sombre bleu-nuit, accent violet-indigo pour les actions principales, rouge framboise pour la sécurité, typographie sans-serif géométrique. Composants récurrents : bouton principal, secondaire et danger, champ, puce, ligne de réglage, carte personne, barre d'onglets, en-tête avec retour. Les valeurs exactes (variables Figma) ne sont **pas encore extraites**, car le quota Figma MCP du plan Starter est épuisé (condition préalable C-07).

### 2.4 Écarts entre la maquette et le besoin

| Élément | Dans Figma ? | Action |
|---|---|---|
| Écran de choix de langue au premier lancement | Non | À concevoir avec les composants existants |
| Vérification d'âge, acceptation des CGU et règles de la communauté | Non | Obligatoire pour les stores (§3, §8) |
| Consentement avant la caméra et le micro, aperçu local | Non | À concevoir (§7.4) |
| Parcours du scénario retenu (§3) | Partiel | Si le scénario 2 est choisi : remplacer « Searching / Next person » par des propositions de profils et une demande de conversation |
| Application Web, administration | Non | Maquettes à produire avant la phase 4 |
| Contestation d'une sanction, motifs de décision | Non | Obligatoire au titre du DSA (§8.6) |

---

## 3. Risques de publication sur Apple App Store et Google Play

### 3.1 Ce que disent les règles Apple (consultées le 15/12/2026)

Source : App Store Review Guidelines, dernière mise à jour annoncée le 16 octobre 2026 (date à reconfirmer directement sur la page). Voir les références [A1] à [A4].

- **Règle 1.2, contenu généré par les utilisateurs** : toute application de ce type doit filtrer les contenus répréhensibles, permettre le signalement avec une réponse rapide, permettre le blocage des utilisateurs abusifs et publier des coordonnées de contact. Les applications utilisées principalement pour des contenus pornographiques, les expériences *« Chatroulette-style experiences, random or anonymous chat »*, le vote sur le physique de personnes réelles, les menaces ou le harcèlement **n'ont pas leur place sur l'App Store et peuvent être retirées sans préavis**.
- **Mise à jour d'octobre 2026** : la règle 1.2 précise les types d'applications concernés. Un développeur qui ne met pas en place de protections adaptées, ou qui ne corrige pas une violation après notification, peut être considéré en infraction au Code de conduite des développeurs. Les images intimes non consenties, y compris générées par IA, doivent être activement empêchées et retirées.
- **Règle 1.1.4** : les applications de type « hookup » sont exclues.
- **Règle 4.3(b)** : les applications de rencontre font partie des catégories saturées. Apple n'accepte de nouvelles soumissions que si elles apportent une expérience nettement différente ou meilleure.
- **Classification par âge (novembre 2026)** : depuis le 16 novembre 2026, App Store Connect demande de nouvelles déclarations, dont « Dating and Relationships ». Les applications concernées reçoivent une classification **18+ minimum**. Ces déclarations seront obligatoires pour toutes les applications au **12 janvier 2027**.
- **Règle 3.1.1** : un abonnement qui débloque des fonctionnalités doit passer par l'achat intégré Apple. **Règle 5.1.1(v)** : la suppression du compte doit être possible dans l'application. **Règle 4.8** : si l'application propose une connexion tierce (Google), elle doit aussi offrir une option équivalente respectueuse de la vie privée ; « Se connecter avec Apple » répond à cette exigence.

### 3.2 Ce que disent les règles Google Play (consultées le 15/12/2026)

Références [G1] à [G6]. Aucune date de mise à jour n'était affichée sur les pages consultées.

- **Contenu restreint par âge** : les applications dont la fonction principale est la **rencontre amoureuse**, la **mise en relation aléatoire avec des inconnus** ou la **communication anonyme** doivent utiliser les outils de la Play Console pour **bloquer les mineurs**. Un simple écran demandant l'âge ne suffit pas.
- **Normes de protection de l'enfance** : elles s'appliquent explicitement aux applications de chat anonyme, de chat aléatoire, aux réseaux sociaux et aux applications de rencontre, **même si l'application est réservée aux adultes**. Elles imposent :
  - des normes publiques interdisant la CSAE, publiées sur une page Web et déclarées dans la Play Console ;
  - un moyen de signalement dans l'application ;
  - le retrait des contenus pédocriminels (CSAM) et leur signalement aux autorités compétentes ;
  - un point de contact désigné.

  En cas de non-conformité, l'application est **retirée immédiatement**.
- **Contenu généré par les utilisateurs** : acceptation des conditions d'utilisation avant toute publication, modération « robuste et continue », signalement et blocage dans l'application. Pour les échanges en tête-à-tête, le **blocage** est obligatoire.
- **Contenu sexuel accessoire** : masqué par défaut derrière au moins deux actions de l'utilisateur, et inaccessible aux mineurs.
- **Paiements** : la facturation Google Play est obligatoire pour les abonnements, y compris ceux des applications de rencontre. Des systèmes de facturation alternatifs existent dans l'EEE, sous conditions.

### 3.3 Fonctionnalités exposées

| Fonctionnalité (maquette actuelle) | Apple | Google Play | Que faire |
|---|---|---|---|
| Recherche instantanée d'un inconnu (« Searching ») | **Très élevé** : correspond à « random chat » | Autorisé, mais blocage des mineurs obligatoire | Remplacer par des propositions de profils et une demande de conversation |
| « Next person » : enchaîner les inconnus | **Très élevé** : c'est la mécanique Chatroulette | Encadré | **Supprimer** |
| Vidéo immédiate avec un inconnu | **Très élevé** | Encadré, risque de contenus illicites | Vidéo seulement après consentement mutuel, dans une conversation existante, avec un âge vérifié |
| Audio immédiat avec un inconnu | Élevé | Encadré | Même règle que la vidéo |
| Texte avec une personne proposée | Moyen (UGC) | Encadré | Garder, avec un filtre, le signalement et le blocage |
| Profils anonymes ou sans photo vérifiée | Élevé (« anonymous chat ») | Encadré | Photo obligatoire et âge vérifié avant tout contact |
| Explore, amis, messages entre amis | Faible (UGC classique) | Faible | Garder |
| Premium : « priority matching », filtres avancés | Faible (achat intégré obligatoire) | Faible (facturation Play) | Garder avec RevenueCat |
| Signaler, bloquer, centre de sécurité (déjà dans Figma) | Exigé | Exigé | Garder et renforcer (§8) |

### 3.4 Les trois scénarios

#### Scénario 1 — Conserver le concept initial (rencontres aléatoires instantanées)

- **Avantages** : produit fidèle à la maquette, expérience immédiate et différenciante, aucune refonte du design.
- **Inconvénients** : c'est le cœur de ce que la règle 1.2 d'Apple exclut. La charge de modération est la plus lourde, avec un risque élevé de contenus illicites en vidéo, et le produit est le plus exposé juridiquement (DSA, protection des mineurs).
- **Risques** : **refus ou retrait de l'App Store très probable**, même avec de bonnes protections. Sur Google Play, publication possible mais fortement encadrée et sous surveillance. Image de marque fragile en cas d'incident.
- **Variante** : lancer sur Android et le Web seulement, puis tenter iOS plus tard. Cela ferme le marché iOS, souvent le plus rentable sur les abonnements.
- **Recommandation** : **déconseillé** comme base de la V1.

#### Scénario 2 — Rencontres guidées par le profil, avec consentement mutuel

- **Principe** :
  - profil complet obligatoire : photo, âge vérifié, langues, centres d'intérêt, intention (amitié, échange linguistique) ;
  - CONNECT-ME **propose** des profils compatibles et chacun **voit le profil** avant d'accepter ;
  - une conversation ne s'ouvre qu'après **accord des deux personnes** et commence **par le texte** ;
  - l'audio et la vidéo se débloquent **sur demande acceptée par l'autre**, dans une conversation existante ;
  - le bouton « personne suivante » et la vidéo immédiate disparaissent.
- **Avantages** : on s'éloigne explicitement des notions de « random » et d'« anonymous ». La sécurité est nettement meilleure grâce au consentement, au texte d'abord et à la vérification d'âge. La modération devient plus simple et moins chère, et la promesse « You're in control » est respectée. Environ 70 % de la maquette reste valable.
- **Inconvénients** : moins spontané. Une refonte partielle de la maquette est nécessaire (recherche, match, enchaînement). Si le produit est perçu comme une application de rencontre amoureuse, il entre dans la catégorie saturée de la règle 4.3(b) et doit déclarer « Dating and Relationships » (classification 18+).
- **Risques** : **l'acceptation par Apple n'est pas garantie**. Le jugement final appartient à l'examinateur, qui peut encore assimiler le produit à du chat avec des inconnus. Le risque est **moyen** et doit être testé tôt via TestFlight. Sur Google Play, le blocage des mineurs reste probablement obligatoire si la mise en relation est jugée « fonction principale ».
- **Recommandation** : **recommandé** pour la V1, avec le positionnement « amitié internationale » du scénario 3.

#### Scénario 3 — Positionnement social alternatif (amitié internationale, échange linguistique, communautés)

- **Principe** : CONNECT-ME devient un réseau d'amitié internationale et d'échange linguistique. On rejoint des **communautés par centre d'intérêt ou par langue**, on participe à des **conversations programmées** (sessions d'échange en petit groupe, modérées) et on se fait des amis. Le tête-à-tête n'existe qu'entre personnes qui se sont ajoutées mutuellement.
- **Avantages** : exposition la plus faible aux règles des stores, car on est loin du « random chat » et de la rencontre amoureuse. Des applications d'échange linguistique entre inconnus existent sur l'App Store, ce qui constitue un précédent mais pas une garantie. La modération en groupe est plus facile.
- **Inconvénients** : changement de promesse et de marque, refonte plus importante de la maquette, plus de fonctionnalités à construire (communautés, salons, planification), marché concurrentiel.
- **Risques** : risque de publication **faible à moyen** (les obligations de la règle 1.2 s'appliquent toujours). Le risque produit est plus élevé : il faut construire une communauté avant de proposer la valeur principale.
- **Recommandation** : à garder comme **plan de repli** si le test TestFlight du scénario 2 échoue. Sa tonalité « amitié » peut être reprise dès le scénario 2.

### 3.5 Stratégie recommandée (à valider par le Product Owner)

Propositions P-015 (scénario) et P-016 (jalon TestFlight).

1. **Retenir le scénario 2**, avec un positionnement amitié et échange plutôt que rencontre amoureuse (Q-012).
2. **Mettre à jour Figma** pour le parcours guidé (C-02) sans recréer les écrans existants : adapter « Searching », « Match found » et « Text chat », et ajouter le choix de langue, la vérification d'âge, le consentement à l'appel et la contestation.
3. **Tester tôt le risque Apple** : dès la fin de la phase 1 (texte seulement), soumettre une version à **TestFlight en test externe**, qui passe par la Beta App Review d'Apple. On obtient un premier signal de l'examinateur avant d'investir dans l'audio et la vidéo. Un refus en bêta est un signal fort ; une acceptation n'engage pas la revue finale.
4. **Respecter dès la V1 toutes les exigences listées** : blocage des mineurs via la Play Console, page publique de normes CSAE, point de contact, signalement et blocage partout, filtre, acceptation des CGU, suppression du compte dans l'application, déclaration « Dating and Relationships » si elle s'applique.
5. **Faire relire par un conseil juridique** les CGU, la politique de confidentialité, les normes CSAE et le dispositif DSA avant la soumission (C-05).

---

## 4. Principes d'architecture

1. TypeScript partout, types partagés entre les clients et l'API.
2. Monolithe modulaire d'abord, découpable plus tard.
3. Services managés pour ce qui n'est pas notre métier, avec des alternatives identifiées.
4. **Sécurité et protection des personnes dès la conception** : moindre privilège, consentement explicite, refus par défaut.
5. Aucune donnée personnelle superflue, aucune donnée multimédia conservée.
6. Aucun texte codé en dur : tout passe par les traductions FR/EN, contrôlées en CI.
7. Le Design System Figma est transformé en tokens de code.

---

## 5. Vue d'ensemble et technologies

```
  Mobile (Expo)        Web (Next.js)        Admin (Next.js, MFA)
        │  Supabase Auth (identité)  │               │
        │  ── JWT ES256 ──────────────┼───────────────┤
        ▼                             ▼               ▼
  ┌─────────────────────────────────────────────────────────┐
  │ API NestJS (région UE) : REST + Socket.IO               │
  │ vérifie les JWT (JWKS), autorise, applique les règles   │
  └──┬────────────┬─────────────┬─────────────┬─────────────┘
     │Prisma      │             │             │ jetons courts, webhooks signés
     ▼            ▼             ▼             ▼
 PostgreSQL     Redis      Supabase       LiveKit Cloud (projet UE)
 (Supabase,   (file,       Storage        RevenueCat · Stripe · Expo Push
  RLS fermé)  présence,    (privé, URL    Resend · Sightengine · Didit/Veriff
              BullMQ)      signées)       Sentry · PostHog
```

| Domaine | Proposition | Justification | Alternative |
|---|---|---|---|
| Monorepo | Turborepo + pnpm (P-001) | Packages partagés : i18n, tokens, schémas | Nx |
| Mobile | Expo + Expo Router + Expo Services, ex-EAS (P-002) | Un code iOS/Android, builds cloud, SDK LiveKit et RevenueCat | Flutter |
| Web, admin | Deux applications Next.js (P-003) | SEO de la page publique, routage `/fr` et `/en`, admin isolée | Expo Web |
| API | NestJS, monolithe modulaire + Socket.IO avec adaptateur Redis (P-004) | Structure, WebSocket intégré | Fastify |
| Identité | Supabase Auth (P-010, §6) | E-mail, Google, Apple natifs ; JWT asymétriques ; 50 000 utilisateurs actifs (Free) et 100 000 (Pro) inclus | Clerk |
| Données | PostgreSQL Supabase (région Paris `eu-west-3` ou Francfort) + Prisma (P-005) | Postgres standard, sauvegardes | Neon |
| Fichiers | Supabase Storage, buckets privés, URL signées | Photos de profil modérées avant publication | S3 |
| Audio/vidéo | LiveKit Cloud, projet créé en région UE (P-006, §7) | SFU WebRTC, révocation des jetons, aucun stockage du média | Agora |
| Abonnements | RevenueCat (iOS/Android) + Stripe (Web) (P-007) | Achats intégrés obligatoires ; une source de vérité des droits | — |
| Push, e-mails | Expo Push ; Resend + React Email | Rendus dans la langue du destinataire | OneSignal, Postmark |
| Modération auto. | Sightengine (texte, photos) en V1 (P-013) | Tarif public à l'opération, API simple | AWS Rekognition |
| Vérification d'âge | Estimation d'âge par selfie (Didit ou Veriff), à départager (P-014) | Prix publics, preuve « 18+ » sans conserver le document | Yoti, Persona (tarifs non publics) |
| Hébergement | API sur Render (UE) ; Web et admin sur Vercel (P-009) | WebSockets longs, simplicité | Fly.io |
| Observabilité | Sentry, PostHog (UE), journaux structurés sans données personnelles | Diagnostic et mesure des parcours | Datadog |

L'organisation des dossiers proposée en v0.1 est inchangée : `apps/{mobile,web,admin,api}`, `packages/{i18n,design-tokens,shared,api-client,emails,config}`, `infra/`, `docs/`. Elle sera créée en phase 0, **après validation**.

---

## 6. Authentification et sécurité du backend

### 6.1 Rôle de chaque brique

| Brique | Rôle | Ce qu'elle ne fait pas |
|---|---|---|
| **Supabase Auth** | Fournisseur d'identité : inscription, connexion (e-mail + mot de passe, Google, Apple), vérification de l'e-mail, réinitialisation du mot de passe, sessions, jetons de rafraîchissement, MFA (TOTP) pour le personnel. Émet des **JWT signés en ES256** (clés asymétriques recommandées par Supabase). | Ne décide d'**aucune autorisation métier** ; ne stocke pas les rôles applicatifs |
| **NestJS** | Seul point d'accès aux données métier : vérifie le JWT, charge l'utilisateur, applique les rôles, les règles de propriété et les règles de sécurité (blocages, sanctions, âge vérifié, droits Premium) | — |
| **Prisma** | ORM de l'API : schéma, migrations versionnées, requêtes typées. Se connecte avec un rôle Postgres dédié à moindre privilège. | Ne gère pas l'authentification et ne remplace pas les contrôles d'accès |
| **PostgreSQL + RLS** | Stocke les données. RLS **fermé par défaut** pour les rôles clients (`anon`, `authenticated`) : une clé publique ne donne accès à aucune table | N'est pas le mécanisme d'autorisation principal en V1 (§6.5) |

### 6.2 Parcours d'authentification

1. **Mobile** : `supabase-js` avec la **clé publiable** (`sb_publishable_…`) ; Google et Apple en natif via `signInWithIdToken` (contrôle du nonce activé) ; session stockée dans `expo-secure-store`.
2. **Web** : `@supabase/ssr`, session en **cookies httpOnly**, rafraîchissement côté serveur Next.js.
3. **Appels à l'API** : chaque requête REST et chaque connexion Socket.IO envoie `Authorization: Bearer <access_token>`.
4. **Vérification dans l'API** (garde global NestJS) :
   - vérification de la signature via le **JWKS** `https://<projet>.supabase.co/auth/v1/.well-known/jwks.json` (bibliothèque `jose`, `createRemoteJWKSet`, cache court conforme à la documentation Supabase) ;
   - contrôle de `iss`, `exp`, `role = authenticated` et de l'audience configurée ;
   - chargement de `users` par `sub`, avec cache Redis de 60 s : compte supprimé, suspendu ou banni → refus (401 ou 403 avec un **code d'erreur** traduit côté client).
5. **WebSocket** : le jeton est vérifié à la connexion puis à son expiration. Un compte suspendu est déconnecté immédiatement (événement Redis `user:revoked`).
6. **Première connexion** : l'API crée les lignes `users` et `profiles`. Le consentement aux CGU est exigé avant tout autre appel.

### 6.3 Permissions

- **Rôles applicatifs** stockés dans `users.role` (`user`, `moderator`, `admin`), jamais dans `user_metadata`, modifiable par l'utilisateur. Les rôles éventuellement copiés dans le JWT viennent de `app_metadata`.
- **Trois niveaux de contrôle dans NestJS** :
  1. garde de rôle (`@Roles`) ;
  2. garde d'état (âge vérifié, CGU acceptées, sanction en cours) ;
  3. règle de propriété dans le service, par exemple : seuls les membres d'une conversation la lisent ; personne ne contacte quelqu'un qui l'a bloqué.
- **Droits Premium** lus uniquement dans `entitlements`, alimentée par les webhooks des fournisseurs de paiement. Le client ne décide jamais.

### 6.4 Séparation des accès utilisateurs et privilégiés

| | Utilisateurs | Personnel (modération, administration) |
|---|---|---|
| Application | Mobile, Web | Admin Next.js séparée, domaine distinct |
| Routes API | `/v1/*` | `/admin/v1/*`, module distinct |
| Exigences | JWT valide | JWT + rôle + **MFA obligatoire** (niveau `aal2` vérifié dans le JWT) ; restriction d'IP possible |
| Traçabilité | — | Chaque action dans `audit_logs` (qui, quoi, quand, motif) |
| Données visibles | Les siennes et celles qu'on lui montre | Uniquement ce que nécessite le dossier traité ; aucun export massif |

Les clés de super-administration (clé secrète Supabase, secret LiveKit, clés de paiement) ne sont **jamais** accessibles depuis l'interface d'administration : elle passe par l'API comme les autres clients.

### 6.5 Row Level Security (RLS)

- **Constat** (documentation Supabase) : RLS protège l'accès via la Data API. La clé secrète, le rôle `service_role` et le rôle `postgres` **contournent** RLS.
- **Proposition V1 (P-011)** :
  1. **RLS activé sur toutes les tables**, **aucune politique** pour `anon` et `authenticated`, et révocation des droits par défaut sur le schéma `public`. Une fuite de la clé publiable ne donne accès à aucune donnée.
  2. Les tables métier sont dans un schéma `app` **non exposé** par la Data API.
  3. L'API se connecte avec un rôle dédié `app_api` : lecture et écriture sur le schéma `app`, sans droit de modifier la structure (DDL), avec l'attribut `BYPASSRLS`. Les autorisations sont appliquées dans NestJS.
  4. Les **migrations** sont exécutées par un rôle distinct (`app_migrator`), uniquement depuis la CI.
- **Évolution possible (V2)** : des politiques RLS par utilisateur, en passant l'identité dans la transaction (`set_config`). Cette double protection n'est pas retenue en V1, car elle complique Prisma et le pool de connexions.

### 6.6 Clés et secrets

| Secret | Où il vit | Jamais |
|---|---|---|
| Clé publiable Supabase | Applications (publique par nature) | — |
| Clé secrète Supabase (`sb_secret_…`) | API uniquement : suppression de compte via l'API d'administration Auth | Clients, dépôt, journaux |
| URL Postgres (`app_api`, `app_migrator`) | API et CI | Clients |
| Clé et secret API LiveKit | API uniquement | Clients |
| RevenueCat, Stripe, secrets de webhooks | API uniquement | Clients |
| Clés Sightengine, Didit/Veriff, Resend | API et workers | Clients |

- Stockage : variables d'environnement chiffrées de l'hébergeur (Render, Vercel), secrets GitHub Actions pour la CI, `.env.example` sans valeur dans le dépôt.
- **Trois environnements isolés** (dev, staging, prod) avec des projets et des clés distincts.
- Webhooks **toujours vérifiés** : signature Stripe, en-tête d'autorisation RevenueCat, `WebhookReceiver` LiveKit. Traitement idempotent via `billing_events`.
- **Détection de secrets** en CI (gitleaks) et protection de la branche `main`.
- Procédure de **rotation** documentée : clés de signature Supabase (attendre au moins 20 minutes, selon Supabase), clés LiveKit et Stripe.

### 6.7 Autres protections

Limites de débit dans Redis (connexion, messages, demandes de conversation, signalements). Validation des entrées par schémas Zod partagés. CORS strict. En-têtes de sécurité. TLS partout. Taille des téléversements limitée. Journaux sans contenu de message ni donnée personnelle.

---

## 7. Audio et vidéo (LiveKit)

### 7.1 Quand un appel est-il possible ?

Dans le scénario 2 : uniquement **dans une conversation existante**. L'une des personnes **demande** un appel audio ou vidéo et l'autre **accepte** explicitement. Les deux doivent avoir un **âge vérifié**, aucune sanction en cours ni aucun blocage entre elles.

### 7.2 Salles et jetons

- Une **salle par appel**, créée par l'API (`CreateRoom`) : nom aléatoire et opaque (aucune donnée personnelle, conformément à LiveKit), `max_participants = 2`, `empty_timeout` court (30 s) et `departure_timeout` court (10 s).
- Les **jetons sont générés uniquement par l'API**, signés avec le secret LiveKit, après vérification des conditions de §7.1 :
  - `identity` = identifiant de participant propre à l'appel (pas l'e-mail ni le pseudo) ;
  - `roomJoin: true`, `room: <salle>` ;
  - `canPublishSources` = `["microphone"]` pour l'audio, `["microphone","camera"]` pour la vidéo (le partage d'écran est exclu) ;
  - `canPublishData: false`, `canUpdateOwnMetadata: false`, aucun droit d'administration ni d'enregistrement ;
  - **TTL de 5 minutes** : LiveKit ne contrôle l'expiration qu'à la connexion et recommande 10 minutes maximum pour qu'un participant exclu ne puisse pas revenir.
  - Attention : LiveKit **accorde par défaut les permissions omises**. Chaque restriction est donc posée explicitement.
- **Webhooks** LiveKit (`participant_joined`, `participant_left`, `room_finished`) vérifiés et utilisés pour dater l'appel. Leur livraison n'est pas garantie : l'API clôture aussi l'appel par minuterie.

### 7.3 Accès aux appels

Un jeton n'est délivré qu'aux **deux membres** de la conversation, pour **cet appel**, et une seule fois par connexion. Une nouvelle tentative passe par un nouveau contrôle. Si la même identité rejoint deux fois, LiveKit ne conserve que la connexion la plus récente.

### 7.4 Consentement caméra et micro

1. Écran de **pré-appel** : aperçu local de sa propre caméra (rien n'est transmis), choix « caméra activée ou désactivée ».
2. Les autorisations système de l'appareil sont demandées **à ce moment-là**, avec des messages d'explication traduits en FR et EN.
3. Pour la vidéo, on rejoint **caméra coupée par défaut** ; la caméra est activée par une action volontaire.
4. Bouton **couper le micro ou la caméra** toujours visible.

### 7.5 Quitter, signaler, interrompre

- **Raccrocher** : un geste, toujours visible. Le client se déconnecte et l'API appelle **`DeleteRoom`**, ce qui déconnecte aussi l'autre participant (appel en tête-à-tête).
- **Signaler pendant l'appel** : bouton dans l'appel. L'API **ferme immédiatement la salle** (`DeleteRoom`), crée le signalement avec le contexte (identifiant d'appel, horodatages, durée), **bloque automatiquement** la mise en relation entre les deux personnes et propose à la personne qui signale de bloquer définitivement l'autre.
- **Exclusion par la modération** : `RemoveParticipant` révoque aussi le jeton (révocation valable 10 minutes sur LiveKit Cloud), puis suspension du compte dans l'API.
- **Protection contre les abus** : limites de demandes d'appel, refus répétés pris en compte, la vidéo n'est ouverte qu'aux comptes vérifiés et âgés d'au moins X jours (à définir), et un compte qui accumule les signalements est restreint automatiquement en attendant la revue humaine (§8).

### 7.6 Enregistrement : déconseillé

| Pour | Contre |
|---|---|
| Preuves pour la modération | Il faut le consentement des deux personnes et une base légale RGPD ; les données sont potentiellement intimes ; un stockage de vidéos d'inconnus est une cible en cas de fuite ; le coût est facturé à part ; c'est contraire à la promesse de confiance |

**Proposition (P-012)** : **aucun enregistrement** audio ou vidéo. LiveKit Cloud ne conserve pas le média, qui transite seulement. La preuve repose sur les métadonnées de l'appel, le signalement et l'historique du compte. Une option pourra être étudiée plus tard avec un avis juridique : la personne qui signale joint une **capture qu'elle a elle-même reçue**.

### 7.7 Données conservées après un appel

`calls` : identifiants des deux participants, type, horodatages, durée, motif de fin (raccroché, signalement, modération, réseau). **Aucun contenu audio ou vidéo, aucune transcription.** Durée de conservation proposée : 12 mois (sécurité et litiges), puis agrégation anonyme. Les données d'analyse LiveKit restent dans la région UE du projet, choisie à la création et non modifiable ensuite.

### 7.8 Coûts de la vidéo

Grille LiveKit Cloud consultée le 15/12/2026 [L1] :

| Offre | Prix | Minutes incluses | Au-delà | Transfert inclus | Au-delà |
|---|---|---|---|---|---|
| Build | 0 $ | 5 000 | plafond strict | 50 Go | plafond strict |
| Ship | à partir de 50 $/mois | 150 000 | 0,0005 $/min | 250 Go | 0,12 $/Go |
| Scale | à partir de 500 $/mois | 1 500 000 | 0,0004 $/min | 3 To | 0,10 $/Go |

Un appel en tête-à-tête de 10 minutes compte **20 minutes-participant**. Hypothèses de débit descendant (à mesurer en bêta) : vidéo mobile ≈ **5 Mo par minute-participant** (environ 700 kbit/s), audio ≈ **0,5 Mo**. Le calcul détaillé figure au §11.

---

## 8. Modération et protection des utilisateurs

### 8.1 Vérification de l'âge (18+)

- **Étape 1, déclaration** : date de naissance à l'inscription ; un âge inférieur à 18 ans entraîne un refus, et la tentative est mémorisée sur l'appareil.
- **Étape 2, vérification avant tout contact** (scénario 2) : **estimation d'âge par selfie** avec détection du vivant chez un prestataire (Didit à 0,10 $ par contrôle, ou Veriff à partir de 0,80 $ par vérification, tarifs publics consultés). Seul le **résultat** est conservé (âge vérifié oui/non, date, prestataire), jamais le selfie. En cas de doute : vérification par pièce d'identité (Didit KYC à 0,33 $), sans conserver le document.
- **Stores** : blocage des mineurs dans la Play Console, classification 18+ et déclaration « Dating and Relationships » si elle s'applique. Les API de signal d'âge des stores (Declared Age Range d'Apple, Age Signals de Google) **n'ont pas pu être vérifiées** : elles seront étudiées en phase 0, en complément et non en remplacement.
- **UE** : le blueprint européen de vérification d'âge (« prouver qu'on a plus de 18 ans sans rien partager d'autre ») est à suivre comme alternative future.

### 8.2 Faux profils

E-mail vérifié. Photo obligatoire et modérée. Le badge « vérifié » est attribué quand le selfie correspond à la photo de profil. Un compte actif par appareil, avec une empreinte d'appareil hachée. Détection des photos en double (empreinte perceptuelle). Nouveaux comptes limités : nombre de demandes par jour, pas d'appel pendant les premiers jours. Signalement « faux profil ».

### 8.3 Abus, harcèlement, contenus inappropriés

- **Filtre de texte** à l'envoi : listes FR/EN de termes interdits, plus un modèle de modération (Sightengine) pour les insultes, menaces et sollicitations. Le message est bloqué ou masqué, puis envoyé en revue si nécessaire.
- **Photos** analysées au téléversement (nudité, violence, mineurs apparents) avant publication.
- **Liens** désactivés dans les premières conversations (protection contre le phishing et le spam).
- **Consentement** : pas de second message tant que l'autre n'a pas répondu ; une demande d'appel refusée ne peut pas être renouvelée immédiatement.
- **Plus tard** : floutage automatique **sur l'appareil** de la vidéo reçue si une nudité est détectée (aucune image n'est envoyée à un serveur).

### 8.4 Signalements et blocages

- **Signaler** depuis le profil, le message, la conversation et l'appel ; motifs codés (`harassment`, `sexual_content`, `minor_suspected`, `fake_profile`, `spam`, `hate`, `violence`, `other`), traduits dans l'interface.
- **Effet immédiat** : la personne signalée disparaît des propositions de celle qui signale, et l'appel en cours est coupé.
- **Bloquer** : effet immédiat et réciproque. Plus de propositions, plus de messages ni d'appels, et l'amitié est supprimée. La personne bloquée n'est pas notifiée. On peut débloquer depuis les réglages.
- Un accusé de réception est affiché (écran « Report received » déjà dans Figma), puis la personne est informée de la suite donnée.

### 8.5 Modération humaine et automatisée

| | V1 | Plus tard |
|---|---|---|
| Automatique | Filtre de texte, photos à l'envoi, restriction automatique au-delà de N signalements, détection de spam par débit | Score de confiance, floutage sur l'appareil, détection d'images en double à grande échelle |
| Humaine | File de modération dans l'admin, priorisée : `minor_suspected` et `sexual_content` en premier. Objectif proposé : **moins d'1 h** pour les cas critiques et **moins de 24 h** pour les autres | Modérateurs FR et EN, signaleurs de confiance, rapports de transparence |

### 8.6 Sanctions, motifs et contestation

- **Échelle** : avertissement → restriction (pas d'appel, pas de nouvelles demandes) → suspension temporaire → bannissement (compte et appareil). En cas de soupçon de contenu pédocriminel : **bannissement immédiat**, conservation des preuves et signalement aux autorités compétentes (Pharos en France, NCMEC pour les signalements liés aux États-Unis), selon la procédure validée par le conseil juridique.
- **Motifs** : chaque décision est notifiée à la personne avec son motif, dans sa langue (exigence d'exposé des motifs du DSA). Les articles exacts sont à confirmer par le conseil juridique : le texte du règlement n'a pas pu être consulté pendant cette mission.
- **Contestation** : depuis l'application ou par e-mail pour un compte banni, examinée par une **autre personne** que l'auteur de la décision, avec une réponse motivée. Tout est tracé dans `appeals`.

### 8.7 Données personnelles

Hébergement UE (Supabase, LiveKit, PostHog). Minimisation : pas de vidéo, pas de selfie conservé, pas de géolocalisation précise (pays seulement). Durées de conservation définies (§9.5). Export et suppression du compte dans l'application. Registre des traitements, politique de confidentialité FR/EN. Analyse d'impact (AIPD) **recommandée** avant le lancement, car le service traite des données de mise en relation entre inconnus à grande échelle.

### 8.8 Indispensable en V1 ou plus tard

| Indispensable en V1 | Plus tard |
|---|---|
| Déclaration et vérification d'âge avant contact ; blocage des mineurs sur Google Play | Vérification européenne et signaux d'âge des stores |
| Acceptation des CGU et règles de la communauté | Programme de signaleurs de confiance |
| Signaler et bloquer partout, y compris pendant les appels, avec coupure immédiate | Floutage vidéo sur l'appareil |
| Filtre de texte et modération des photos | Score de confiance |
| File de modération, échelle de sanctions, motifs, contestation | Rapports de transparence publics |
| Page publique de normes CSAE, point de contact, procédure de signalement CSAM | Médiation extrajudiciaire outillée |
| Suppression du compte dans l'application, export des données | Modération 24 h/24 |

---

## 9. Base de données (modèle logique, sans migration)

### 9.1 Conventions

Schéma `app`. Clés primaires `uuid` (v7, triables dans le temps). Horodatages `timestamptz` en UTC. Énumérations Postgres pour les statuts. Suppression logique (`deleted_at`) quand une trace est nécessaire, puis anonymisation. Toute relation entre deux personnes est stockée avec `user_low_id < user_high_id` pour garantir l'unicité de la paire.

### 9.2 Entités

| Table | Colonnes principales | Contraintes |
|---|---|---|
| `users` | `id` (= id Supabase Auth), `role`, `status` (`active`, `restricted`, `suspended`, `banned`, `deleted`), `locale`, `locale_updated_at`, `birth_date`, `age_verification_status` (`none`, `pending`, `verified`, `failed`), `age_verified_at`, `age_verification_provider`, `created_at`, `deleted_at` | `locale` ∈ langues supportées ; majorité contrôlée par l'API à la saisie ; l'e-mail reste dans Supabase Auth (pas de doublon) |
| `profiles` | `user_id` (PK, FK), `username` (citext unique), `display_name`, `bio` (≤ 300), `country_code` (ISO 3166-1), `avatar_path`, `avatar_status` (`pending`, `approved`, `rejected`), `photo_verified`, `intent` (`friendship`, `language_exchange`, …), `updated_at` | Format de `username` vérifié ; avatar visible seulement si `approved` |
| `user_preferences` | `user_id` (PK, FK), `match_languages[]`, `match_countries[]`, `age_min`, `age_max`, `allow_audio_requests`, `allow_video_requests`, `show_online_status`, `notification_settings` (jsonb), `updated_at` | `18 ≤ age_min ≤ age_max ≤ 99` ; filtres avancés réservés au Premium (contrôlé par l'API) |
| `user_languages`, `interests`, `interest_translations`, `user_interests` | Langues parlées ; catalogue d'intérêts traduit | `interest_translations` : unique (`interest_id`, `locale`) |
| `match_sessions` | `id`, `user_low_id`, `user_high_id`, `proposed_at`, `status` (`proposed`, `accepted`, `declined`, `expired`), `accepted_at`, `decided_by` | FK vers `users` ; une seule proposition active par paire (index unique partiel) ; aucune proposition si un blocage existe (contrôle API) |
| `conversations` | `id`, `kind` (`match`, `friend`), `match_session_id` (unique, nullable), `user_low_id`, `user_high_id`, `created_at`, `closed_at`, `close_reason` | Une conversation ouverte par paire (unique partiel) |
| `conversation_members` | PK (`conversation_id`, `user_id`), `last_read_at`, `muted` | Exactement deux membres en V1 |
| `messages` | `id`, `conversation_id`, `sender_id`, `body` (≤ 2 000), `kind` (`text`, `system`), `moderation_status` (`ok`, `held`, `removed`), `created_at`, `deleted_at` | FK ; index (`conversation_id`, `created_at` desc) ; l'expéditeur doit être membre (API) ; **texte d'origine, jamais traduit** |
| `calls` | `id`, `conversation_id`, `kind` (`audio`, `video`), `room_name`, `requested_by`, `accepted_at`, `started_at`, `ended_at`, `duration_s`, `end_reason` | FK ; un seul appel actif par conversation |
| `friendships` | PK (`user_low_id`, `user_high_id`), `requested_by`, `status` (`pending`, `accepted`), `created_at`, `accepted_at` | `user_low_id < user_high_id` ; supprimée en cas de blocage |
| `blocks` | PK (`blocker_id`, `blocked_id`), `created_at` | `blocker_id ≠ blocked_id` ; effets dans l'API (§8.4) |
| `reports` | `id`, `reporter_id`, `reported_user_id`, `context` (`profile`, `message`, `conversation`, `call`), `conversation_id`, `message_id`, `call_id`, `reason_code`, `details` (≤ 1 000), `priority`, `status` (`open`, `in_review`, `actioned`, `dismissed`), `assigned_to`, `created_at`, `resolved_at` | FK nullables selon le contexte ; un seul signalement ouvert par (signaleur, signalé, contexte) |
| `moderation_actions` | `id`, `target_user_id`, `report_id`, `action` (`warning`, `restrict_calls`, `restrict_requests`, `suspend`, `ban`, `remove_content`), `reason_code`, `moderator_id` (null si automatique), `starts_at`, `expires_at`, `revoked_at`, `notified_at` | Toute action est notifiée (motif) ; les révocations sont tracées |
| `appeals` | `id`, `moderation_action_id`, `user_id`, `message`, `status`, `decided_by`, `decided_at`, `outcome` | `decided_by` ≠ `moderation_actions.moderator_id` (contrôle API) |
| `subscriptions` | `id`, `user_id`, `provider` (`apple`, `google`, `stripe`), `product_id`, `status`, `current_period_end`, `auto_renew`, `external_id`, `updated_at` | Unique (`provider`, `external_id`) |
| `entitlements` | PK (`user_id`, `key`), `active`, `source_subscription_id`, `expires_at`, `updated_at` | Seule source de vérité des droits Premium |
| `billing_events` | `provider`, `event_id`, `received_at`, `processed_at` | Unique (`provider`, `event_id`) : idempotence des webhooks |
| `notifications` | `id`, `user_id`, `type`, `params` (jsonb), `created_at`, `read_at`, `pushed_at` | **Type et paramètres seulement**, rendus dans la langue du destinataire |
| `push_tokens`, `devices` | Jeton, plateforme ; empreinte d'appareil hachée, `banned_at` | Unique (`token`) |
| `consents`, `legal_documents` | Document, version, langue, date d'acceptation | Acceptation obligatoire avant tout contenu |
| `audit_logs` | `actor_id`, `action`, `target_type`, `target_id`, `metadata`, `created_at` | Ajout seul, jamais de modification ni de suppression par l'API |

### 9.3 Relations principales

```
users 1─1 profiles      users 1─1 user_preferences      users 1─n devices / push_tokens
users n─n users  via friendships, blocks, match_sessions (paires ordonnées)
match_sessions 1─0..1 conversations 1─n messages
conversations 1─n calls      conversations 1─2 conversation_members
reports n─1 users (signaleur, signalé)   reports 1─n moderation_actions 1─n appeals
users 1─n subscriptions 1─n entitlements      users 1─n notifications
```

### 9.4 Règles de sécurité

RLS activé et fermé sur toutes les tables (§6.5). Rôle `app_api` sans droits DDL. `audit_logs` en ajout seul (révocation de `UPDATE` et `DELETE`). Date de naissance accessible uniquement au module `users`. Aucune donnée multimédia d'appel. Les sauvegardes Supabase restent dans la même région UE.

### 9.5 Durées de conservation proposées (à valider, Q-004)

| Donnée | Durée proposée |
|---|---|
| Messages d'une conversation de rencontre | 30 jours après la fermeture, puis suppression, sauf signalement en cours |
| Messages entre amis | Tant que les deux comptes existent ; supprimés avec le compte de l'expéditeur |
| `calls`, `match_sessions` | 12 mois |
| `reports`, `moderation_actions`, `appeals` | 3 ans (litiges, récidive), puis anonymisation |
| Compte supprimé | Anonymisation immédiate ; seule une empreinte d'appareil est conservée en cas de bannissement |

---

## 10. Internationalisation (FR/EN)

### 10.1 Cohérence entre ICU, i18next et next-intl

Proposition P-008.

- **Format unique : ICU MessageFormat** pour tous les fichiers de `packages/i18n`.
- **next-intl** (Web, admin) comprend l'ICU nativement.
- **i18next** (mobile, API) n'utilise pas l'ICU par défaut : sa syntaxe native est `{{var}}` avec des clés suffixées `_one` / `_other`. Le plugin **`i18next-icu`** est donc **obligatoire**. Sans lui, les fichiers ne sont pas compatibles.
- Les deux reposent sur le même moteur de formatage (`intl-messageformat`, FormatJS) : pluriels et sélections donnent le même résultat partout. Les versions seront figées et testées en phase 0.
- **Interdit** : la syntaxe native i18next (`{{var}}`, suffixes `_one`) dans les fichiers partagés. Un contrôle en CI le vérifie.

### 10.2 Conventions

| Sujet | Règle | Exemple |
|---|---|---|
| Fichiers | `locales/<langue>/<domaine>.json` ; langue en code BCP 47 court (`fr`, `en`, plus tard `es`, `pt-BR`, `ar`) | `locales/fr/matching.json` |
| Clés | `domaine.écran.élément[.état]`, en minuscules `snake_case`, stables et sans texte dedans | `matching.proposal.accept_button` |
| Variables | `{nom}` en camelCase, jamais de concaténation | `"Voici {displayName}."` |
| Pluriels | `{count, plural, one {…} other {…}}`. En français, la catégorie `one` couvre 0 et 1 (CLDR) : ne pas écrire `=0` sauf texte vraiment spécifique | `"{count, plural, one {# message} other {# messages}}"` |
| Genre | `{gender, select, female {…} male {…} other {…}}` ; `other` est toujours présent | — |
| Mise en forme | Balises simples (`<b>…</b>`, `<link>…</link>`) rendues par `t.rich` (next-intl) et `<Trans>` (react-i18next) ; pas de HTML brut | — |
| Dates, nombres, prix | Jamais dans les chaînes : `Intl.DateTimeFormat` et `Intl.NumberFormat` via les formateurs ; prix des stores fournis déjà localisés | — |
| Erreurs | L'API renvoie un **code** (`errors.auth.invalid_credentials`) avec des paramètres ; le client traduit | — |
| Langue de secours | Anglais (proposition, Q-002) ; une clé manquante est signalée à Sentry | — |
| Contenus des utilisateurs | Jamais traduits automatiquement | — |

### 10.3 Choix et synchronisation de la langue

1. **Premier lancement** : écran de choix (Français / English), avec la langue du téléphone pré-sélectionnée via `expo-localization`. Le choix est confirmé par « Continuer / Continue ».
2. Application **immédiate** (`i18next.changeLanguage`, sans redémarrage) et enregistrement local (`app.locale` + horodatage).
3. Connexion : envoi à l'API. **Le choix le plus récent l'emporte** (`users.locale_updated_at`) ; les autres appareils reçoivent la langue à leur prochaine synchronisation.
4. Modification dans **Réglages → Langue**.
5. Sur le Web : préfixe d'URL (`/fr`, `/en`), cookie, puis préférence du compte après la connexion.
6. Notifications et e-mails : rendus **côté serveur** dans `users.locale` au moment de l'envoi.
7. **Futur arabe** : marges logiques (`start`/`end`) dès le départ ; sur mobile, le passage de droite à gauche demande un redémarrage de l'application (`I18nManager`), à prévoir dans le parcours.

### 10.4 Tests

| Test | Outil | Bloquant en CI |
|---|---|---|
| Parité des clés FR/EN | Script maison | Oui |
| Syntaxe ICU valide (chaque message analysé) | `intl-messageformat` | Oui |
| Texte codé en dur dans le JSX | ESLint `i18next/no-literal-string` | Oui |
| Clés inutilisées | Extracteur de clés | Avertissement |
| Textes longs | Pseudo-langue allongée de 40 % + captures des écrans clés | Revue visuelle |
| Parcours complets en FR et EN | Maestro (mobile), Playwright (Web) | Oui, sur les parcours critiques |
| Notifications et e-mails par langue | Tests unitaires du rendu serveur | Oui |

---

## 11. Budget et infrastructure

**Avertissement** : ces montants sont des **estimations** calculées à partir des grilles publiques consultées le 15/12/2026 (références [P1] à [P12]). Ce **ne sont pas des tarifs garantis**. Les montants sont en dollars américains hors taxes, sauf mention contraire.

### 11.1 Hypothèses

| Hypothèse | Développement | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Utilisateurs qui font de l'audio / de la vidéo | Tests internes | 30 % / 40 % | 30 % / 40 % |
| Temps d'appel mensuel par utilisateur concerné | — | 30 min | 30 min (scénario haut : 90 min) |
| Débit descendant par minute-participant | — | vidéo 5 Mo, audio 0,5 Mo | idem |
| Nouvelles vérifications d'âge par mois | < 50 | ~1 000 au lancement, puis ~300 | ~3 000 |
| Abonnés payants | 0 | ~3 % | ~3 % |

### 11.2 Coûts fixes mensuels

| Poste | Développement | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Supabase | Free (2 projets) : 0 | Pro 25 + projet staging 10 = 35 | Pro 25 + calcul Small 15 + staging 10 = 50 |
| API + worker + Redis (Render, UE) | 0–7 | Pro 25 + API 1 CPU/2 Go 25 + worker 7 + Redis 256 Mo 10 = 67 | Pro 25 + 2 × API 50 + worker 25 + Redis 1 Go 20 = 120 |
| Web + admin (Vercel) | 0 (Hobby) | Pro 20–40 | Pro 40 |
| Expo Services | 0 | Starter 19 | Starter 19 + mises à jour au-delà de 3 000 MAU ≈ 35 = 54 |
| LiveKit (forfait) | Build 0 | Ship 50 | Ship 50 ou Scale 500 (voir §11.3) |
| Sightengine | Free 0 | Starter 29 | Pro 99 |
| Sentry | 0 | Team 26–29 | Team 26–29 |
| PostHog, Resend | 0 | 0 | 20 (Resend Pro) |
| Apple (99 $/an) + Google (25 $ une fois) | ≈ 8 + 25 la 1re fois | ≈ 8 | ≈ 8 |
| **Total fixe** (forfait LiveKit inclus) | **≈ 10–40** | **≈ 255–275** | **≈ 450–490** |

### 11.3 Coûts liés à l'audio et à la vidéo (LiveKit)

| | ~1 000 MAU | ~10 000 MAU (30 min) | ~10 000 MAU (90 min) |
|---|---|---|---|
| Minutes-participant | 24 000 (vidéo) + 18 000 (audio) = 42 000 | 420 000 | 1 260 000 |
| Transfert descendant | 120 + 9 ≈ 129 Go | ≈ 1,29 To | ≈ 3,9 To |
| Calcul sur Ship (50 $) | Inclus (< 150 000 min, < 250 Go) : **0 $ en plus** | 270 000 × 0,0005 = 135 $ + 1 040 Go × 0,12 = 125 $ → **≈ 260 $ en plus** | 555 $ + 435 $ → ≈ 990 $ en plus (Ship non optimal) |
| Calcul sur Scale (500 $) | — | — | Inclus 1,5 M min + 3 To ; 900 Go × 0,10 = **≈ 90 $ en plus** |
| **Total vidéo** (forfait inclus) | **≈ 50 $** | **≈ 310 $** | **≈ 590 $** |

Le transfert de données pèse autant que les minutes : la qualité vidéo par défaut (résolution, débit) est donc un levier de coût direct.

### 11.4 Autres coûts variables

| Poste | Base de calcul | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Vérification d'âge | Didit 0,10 $ (estimation) ou 0,33 $ (pièce d'identité) ; Veriff à partir de 0,80 $ avec 49 $ minimum par mois | 30–100 $ (pic de lancement), puis ~30 $ | 300–1 000 $ |
| Modération automatique | Sightengine 0,002 $ par opération au-delà du forfait | Inclus | 0–60 $ |
| RevenueCat | Gratuit jusqu'à 2 500 $ de revenus suivis, puis 1 % | 0 | ≈ 30 $ (≈ 3 000 $ de revenus) |
| Commissions des stores | Apple : 15 % (Small Business Program, jusqu'à 1 M$ de revenus) ; Google : abonnements à 10 % + 5 % de frais de facturation dans l'EEE, le Royaume-Uni et les États-Unis (déploiement annoncé au 30/06/2026), 15 % ailleurs | Sur le chiffre d'affaires | Sur le chiffre d'affaires |
| Stripe (Web, France) | 1,5 % + 0,25 € par carte EEE + Billing 0,7 % | Faible | Faible |

### 11.5 Synthèse

| | Développement | ~1 000 MAU | ~10 000 MAU |
|---|---|---|---|
| Fixe (forfait LiveKit Ship inclus) | ≈ 10–40 $ | ≈ 255–275 $ | ≈ 450–490 $ |
| Vidéo au-delà du forfait Ship | 0 | 0 | ≈ 260 $ (30 min) à ≈ 540 $ (90 min, passage à Scale) |
| Autres variables (âge, modération auto., RevenueCat) | ≈ 0 | ≈ 30–100 $ | ≈ 330–1 090 $ |
| **Total infrastructure et services** | **≈ 10–40 $/mois** | **≈ 290–380 $/mois** | **≈ 1,0–2,1 k$/mois** |
| **Hors budget, à chiffrer** | — | **Modération humaine** (cas critiques en moins d'1 h) | **≈ 0,5 à 1 ETP de modération**, conseil juridique, support |

**Changement par rapport à la v0.1** : la vidéo coûte moins que prévu, car elle passe désormais par le consentement mutuel. En revanche, la **vérification d'âge** et surtout la **modération humaine** deviennent des postes importants. La modération humaine est le premier coût réel du produit et dépend du pays des modérateurs.

---

## 12. Découpage du développement (après les conditions de §17)

| Phase | Contenu | Durée indicative (2–3 développeurs) |
|---|---|---|
| **0 — Fondations** | Monorepo, CI (lint, tests, i18n, gitleaks), 3 environnements, tokens Figma, package i18n, écran de choix de langue, Supabase Auth + garde JWT NestJS, schéma initial, page CSAE | 2–3 sem. |
| **1 — MVP texte** | Profil, vérification d'âge, propositions et consentement mutuel, conversations texte, filtre, signaler/bloquer, push, admin de modération minimale, sanctions et contestation | 6–8 sem. |
| **Jalon Apple** | **TestFlight en test externe (Beta App Review)** ; décision « continuer ou pivoter » (Q-010) | 1–2 sem. |
| **2 — Audio et vidéo** | Demandes d'appel, LiveKit, pré-appel et consentement, coupure en cas de signalement | 4–6 sem. |
| **3 — Social et Premium** | Amis, Explore, notifications, RevenueCat + Stripe, filtres avancés | 4–5 sem. |
| **4 — Web et administration** | Application Web, admin complète, e-mails traduits | 3–4 sem. |
| **5 — Durcissement et lancement** | Tests de charge et de sécurité, AIPD, fiches des stores FR/EN, bêta fermée, soumission | 3–4 sem. |

**Total indicatif : 23 à 32 semaines**, sous réserve du résultat du jalon Apple.

---

## 13. Registre des risques

| N° | Risque | Gravité | Mesures |
|---|---|---|---|
| **R-01** | Refus ou retrait de l'App Store (règle 1.2, chat aléatoire ou anonyme ; 4.3(b) rencontre) | **Critique** | Scénario 2, jalon TestFlight, exigences de 1.2 toutes en place, positionnement amitié |
| **R-02** | Protection des mineurs, contenus illicites (CSAM), nudité non consentie | **Critique** | Vérification d'âge avant contact, consentement mutuel, texte d'abord, signalement et coupure immédiate, procédure CSAM, normes CSAE publiées |
| **R-03** | Conformité DSA, RGPD, lois locales | **Élevée** | Conseil juridique, motifs et contestation, AIPD, hébergement UE, conservation définie |
| **R-04** | Coût et disponibilité de la modération humaine | **Élevée** | Budget dédié (Q-013), outils d'admin efficaces, priorisation automatique |
| R-05 | Peu d'utilisateurs actifs au lancement | Élevée | Lancement par langue et par zone, élargissement des critères, invitations |
| R-06 | Retrait de Google Play pour non-respect des normes de protection de l'enfance | Élevée | Liste de conformité Play Console à la phase 5 |
| R-07 | Fuite de secrets ou erreur d'autorisation | Élevée | §6 : moindre privilège, RLS fermé, MFA pour le personnel, gitleaks, tests d'autorisation |
| R-08 | Qualité réseau variable | Moyenne | Adaptation de débit LiveKit, bascule en audio |
| R-09 | Coût vidéo supérieur aux hypothèses | Moyenne | Mesure en bêta, plafond de qualité, alertes de coût |
| R-10 | Désynchronisation des abonnements entre stores et Web | Moyenne | `entitlements` + `billing_events` idempotents |
| R-11 | Incohérences de traduction et textes longs | Faible | Contrôles CI §10.4 |

---

## 14. Services externes à ouvrir (par le Product Owner)

Apple Developer Program · Google Play Console · Supabase (3 projets, région UE) · LiveKit Cloud (projet **créé en région UE**, choix définitif) · Render · Vercel · Expo · RevenueCat · Stripe · Resend · Sightengine · prestataire de vérification d'âge (Didit ou Veriff, à départager) · Sentry · PostHog (UE). Les comptes sont créés par le Product Owner ; les clés sont transmises par les secrets de l'hébergeur, jamais par le dépôt ni par message.

---

## 15. Questions ouvertes

### Q-001 — Marchés cibles et région d'hébergement
- **Options** : (a) UE (Paris ou Francfort) ; (b) États-Unis ; (c) multi-région.
- **Analyse** : le français et l'anglais suggèrent l'Europe et l'Afrique francophone. L'UE simplifie le RGPD et reste proche de l'Afrique de l'Ouest. Les régions Supabase et LiveKit ne sont **plus modifiables** après la création du projet.
- **Recommandation** : (a), Supabase à Paris (`eu-west-3`) et LiveKit dans la région UE (Francfort).
- **Conséquences** : technique, la latence vidéo est bonne en Europe et correcte en Afrique de l'Ouest ; commerciale, un lancement aux États-Unis demanderait d'autres obligations (lois d'États, NCMEC).

### Q-002 — Langue de référence et de secours
- **Options** : (a) anglais ; (b) français.
- **Analyse** : la maquette est en anglais, mais l'équipe et le PO rédigent en français. La langue de secours n'apparaît qu'en cas d'oubli, ce que la CI empêche.
- **Recommandation** : anglais comme secours technique et langue des clés sources ; français à parité obligatoire. Rédaction initiale en français possible : les deux sont exigés.
- **Conséquences** : aucune sur l'utilisateur si la CI est respectée ; l'anglais facilite l'ajout des langues suivantes.

### Q-003 — Niveau de vérification d'âge
- **Options** : (a) déclaration seule ; (b) déclaration + estimation par selfie avant tout contact ; (c) pièce d'identité pour tous.
- **Analyse** : (a) est insuffisante pour Google Play, où le blocage des mineurs est exigé, et pour la sécurité. (c) est coûteuse et dissuasive. (b) est un bon équilibre (environ 0,10 $ par contrôle chez Didit) avec un recours à la pièce d'identité en cas de doute.
- **Recommandation** : (b).
- **Conséquences** : technique, une intégration de prestataire et un parcours de vérification à concevoir dans Figma ; commerciale, une friction à l'inscription mais un argument de confiance, pour un coût de 30 à 1 000 $ par mois selon l'échelle.

### Q-004 — Conservation des messages de rencontre
- **Options** : (a) suppression à la fermeture ; (b) 30 jours ; (c) 12 mois.
- **Analyse** : les messages servent de preuve en cas de signalement tardif, mais le RGPD impose la minimisation.
- **Recommandation** : (b), avec une conservation prolongée seulement pour les conversations signalées (§9.5).
- **Conséquences** : une tâche planifiée de purge et une mention dans la politique de confidentialité.

### Q-005 — Appels audio et vidéo sur le Web
- **Options** : (a) dès la V1 ; (b) en phase 4 ; (c) jamais.
- **Analyse** : le SDK Web de LiveKit le permet, mais la vérification d'âge et la modération doivent être équivalentes sur le Web.
- **Recommandation** : (b).
- **Conséquences** : moins de surface de risque au lancement ; le Web sert d'abord au texte et à la gestion du compte.

### Q-006 — Mise en relation aléatoire ou guidée
- **Options** : (a) aléatoire (scénario 1) ; (b) guidée avec consentement mutuel (scénario 2) ; (c) communautés (scénario 3).
- **Analyse** : voir §3. L'aléatoire expose directement à la règle 1.2 d'Apple. Le mode guidé réduit le risque sans l'annuler.
- **Recommandation** : (b), et **aucune mise en relation aléatoire, même en repli**. C'est un changement par rapport à la v0.1.
- **Conséquences** : refonte partielle de la maquette, produit plus sûr, croissance initiale potentiellement plus lente.

### Q-007 — Prix localisés par pays
- **Options** : (a) prix unique en dollars ; (b) grilles localisées Apple, Google et Stripe.
- **Analyse** : les stores proposent des prix par pays. Les marchés africains et européens ont des pouvoirs d'achat très différents.
- **Recommandation** : (b), avec des prix fixés par le PO.
- **Conséquences** : configuration dans les trois consoles ; RevenueCat unifie les droits.

### Q-008 — Maquettes manquantes
- **Options** : (a) les concevoir dans Figma avant le développement ; (b) les improviser dans le code.
- **Analyse** : la maquette est la référence officielle. Coder sans maquette crée des écarts.
- **Recommandation** : (a), pour l'écran de langue, la vérification d'âge, le consentement à l'appel, la contestation et le parcours guidé, **avant la phase 0 ou la phase 1** selon l'écran ; le Web et l'admin avant la phase 4.
- **Conséquences** : une charge de design à prévoir. Je ne modifie pas Figma moi-même.

### Nouvelles questions

| N° | Question | Recommandation |
|---|---|---|
| **Q-009** | Quel scénario produit retenir (§3.4) ? | Scénario 2, avec la tonalité « amitié » du scénario 3 |
| **Q-010** | Lancer d'abord sur iOS et Android ensemble, ou commencer par Android et le Web si Apple refuse au jalon TestFlight ? | Viser les deux, et décider au jalon Apple |
| **Q-011** | Qui assure le conseil juridique (CGU, confidentialité, DSA, CSAM, AIPD) et quand ? | Avant la fin de la phase 1 |
| **Q-012** | Positionnement : amitié et échange, ou rencontre amoureuse ? | Amitié et échange : moins exposé à la règle 4.3(b). La déclaration « Dating and Relationships » reste à évaluer honnêtement selon les fonctionnalités finales. |
| **Q-013** | Budget et organisation de la modération humaine (heures de couverture, langues, personnes) | Prévoir au moins une personne formée dès la bêta, puis 0,5 à 1 ETP vers 10 000 MAU |

---

## 16. Décisions déjà acceptées

| N° | Décision |
|---|---|
| D-001 | Le projet démarre de zéro |
| D-002 | GitHub (`main`) est la source de vérité ; chaque mission se termine par une documentation et un rapport publiés et vérifiés |
| D-003 | Figma est la référence visuelle officielle ; on ne recrée pas ses écrans |
| D-004 | FR et EN dès la V1, architecture ouverte à d'autres langues ; conversations jamais traduites automatiquement |

Toutes les autres orientations de ce document sont des **propositions** tant que le Product Owner ne les a pas validées.

---

## 17. Conditions préalables au démarrage du développement

| N° | Condition | Responsable |
|---|---|---|
| C-01 | Choix du scénario produit (Q-009) et du positionnement (Q-012) | Product Owner |
| C-02 | Maquettes Figma mises à jour : parcours du scénario retenu, choix de langue, vérification d'âge, consentement à l'appel, contestation | Product Owner / design |
| C-03 | Arbitrage de Q-001 à Q-008, Q-010 et Q-013 | Product Owner |
| C-04 | Revue CTO du TAD v0.2 et levée des conditions | CTO |
| C-05 | Conseil juridique identifié (Q-011) et calendrier de relecture | Product Owner |
| C-06 | Comptes des services ouverts (§14) en région UE, avec transmission sécurisée des clés | Product Owner |
| C-07 | Extraction des tokens Figma (quota Figma MCP ou offre supérieure) | Product Owner / développeur |
| C-08 | Budget mensuel validé, y compris la modération humaine | Product Owner |

Le développement (phase 0) commence quand **C-01, C-03, C-04, C-06 et C-07** sont levées. C-02 et C-05 peuvent avancer en parallèle de la phase 0, mais doivent être levées avant la phase 1.

---

## 18. Références (consultées le 15 décembre 2026)

**Apple**
- [A1] App Store Review Guidelines — https://developer.apple.com/app-store/review/guidelines/ (règles 1.1.4, 1.2, 3.1.1, 3.1.2, 4.3(b), 4.8, 5.1.1)
- [A2] Updated App Review Guidelines now available (16/10/2026) — https://developer.apple.com/news/?id=92th7e5i
- [A3] Strengthening App Review Guidelines against nonconsensual intimate imagery (16/10/2026) — https://developer.apple.com/news/?id=vvzx6cul
- [A4] Upcoming: New age rating content descriptors (02/11/2026) — https://developer.apple.com/news/?id=yxkh08us
- [A5] App Store Small Business Program — https://developer.apple.com/app-store/small-business-program/
- [A6] Declared Age Range (documentation, contenu non chargé : **à vérifier**) — https://developer.apple.com/documentation/declaredagerange

**Google Play**
- [G1] User Generated Content — https://support.google.com/googleplay/android-developer/answer/9876937
- [G2] Child Safety Standards (explications) — https://support.google.com/googleplay/android-developer/answer/14747720
- [G3] Child Endangerment / Child Safety Standards (politique) — https://support.google.com/googleplay/android-developer/answer/14585136
- [G4] Age-Restricted Content and Functionality — https://support.google.com/googleplay/android-developer/answer/16302250
- [G5] Inappropriate Content — https://support.google.com/googleplay/android-developer/answer/9878810 ; Incidental sexual content in UGC apps — https://support.google.com/googleplay/android-developer/answer/12923286
- [G6] Payments policy (explications) — https://support.google.com/googleplay/android-developer/answer/10281818 ; Service fees — https://support.google.com/googleplay/android-developer/answer/112622
- API Age Signals : **non vérifiée** (pages introuvables lors de la consultation)

**Union européenne et protection de l'enfance**
- [E1] Lignes directrices sur la protection des mineurs (DSA, 14/07/2025) — https://digital-strategy.ec.europa.eu/en/policies/dsa-guidelines
- [E2] Solution européenne de vérification d'âge — https://digital-strategy.ec.europa.eu/en/policies/eu-age-verification
- [E3] Règlement (UE) 2022/2065 (DSA) — https://eur-lex.europa.eu/eli/reg/2022/2065/oj (texte **non consulté** pendant cette mission ; articles à confirmer par le conseil juridique)
- [E4] NCMEC CyberTipline — https://www.missingkids.org/gethelpnow/cybertipline
- Ofcom (Royaume-Uni) : **non vérifié** (accès refusé)

**Documentation technique**
- [S1] Supabase JWT signing keys — https://supabase.com/docs/guides/auth/signing-keys ; JWT — https://supabase.com/docs/guides/auth/jwts
- [S2] Supabase API keys — https://supabase.com/docs/guides/api/api-keys
- [S3] Supabase Row Level Security — https://supabase.com/docs/guides/database/postgres/row-level-security
- [S4] Supabase Sign in with Apple / Google — https://supabase.com/docs/guides/auth/social-login/auth-apple · https://supabase.com/docs/guides/auth/social-login/auth-google
- [S5] Supabase regions — https://supabase.com/docs/guides/platform/regions
- [L2] LiveKit tokens & grants — https://docs.livekit.io/frontends/reference/tokens-grants.md
- [L3] LiveKit RoomService API — https://docs.livekit.io/reference/other/roomservice-api.md
- [L4] LiveKit webhooks — https://docs.livekit.io/home/server/webhooks/
- [L5] LiveKit egress — https://docs.livekit.io/home/egress/overview/
- [L6] LiveKit data residency — https://docs.livekit.io/deploy/admin/regions/data-residency.md

**Tarifs**
- [L1] LiveKit — https://livekit.com/pricing
- [P1] Supabase — https://supabase.com/pricing
- [P2] Render — https://render.com/pricing
- [P3] Fly.io — https://docs.fly.io/about/pricing
- [P4] Upstash — https://upstash.com/pricing/redis
- [P5] Vercel — https://vercel.com/pricing (usage commercial sur l'offre Hobby **non vérifié** : prévoir Pro en production)
- [P6] Expo — https://expo.dev/pricing
- [P7] Resend — https://resend.com/pricing
- [P8] RevenueCat — https://www.revenuecat.com/pricing
- [P9] Sentry — https://sentry.io/pricing/ ; PostHog — https://posthog.com/pricing
- [P10] Sightengine — https://sightengine.com/pricing ; AWS Rekognition — https://aws.amazon.com/rekognition/pricing/
- [P11] Didit — https://didit.me/pricing ; Veriff — https://www.veriff.com/pricing (Yoti, Persona : tarifs non publics)
- [P12] Stripe France — https://stripe.com/fr/pricing ; Apple Developer — https://developer.apple.com/programs/ ; Google Play — https://support.google.com/googleplay/android-developer/answer/6112435
