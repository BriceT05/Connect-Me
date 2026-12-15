# CONNECT-ME

Plateforme internationale d'**amitié et d'échanges** entre personnes de pays et de cultures différents (D-008) : rencontres amicales, échanges culturels, découverte des langues, conversations enrichissantes et amitiés durables. La mise en relation est **guidée** : on découvre des profils compatibles, on envoie une demande, et la conversation ne commence qu'après consentement mutuel (D-007). Sécurité au cœur du service : âge vérifié, signalement, blocage, réservé aux 18 ans et plus. Disponible en **français et en anglais** dès la première version. Ce n'est ni un service de rencontres aléatoires ni une plateforme principalement amoureuse.

> **État du projet (15 décembre 2026)** : phase de conception. Décisions du Product Owner : **Web First** (D-005, application Web responsive et PWA ; Android et iOS reportés), **gouvernance des maquettes** (D-006), **mise en relation guidée** (D-007) et **amitié internationale** (D-008). Le **TAD v0.4** traite les réserves de la dernière revue CTO (limites de RLS, architecture BFF, statuts des décisions, budget). La conception des écrans Web dans Figma est **en attente d'un accès Figma suffisant** (Q-021). **Aucun code applicatif n'est encore écrit.** Les conditions préalables au démarrage sont au §23 du TAD.

## Documentation

| Document | Contenu |
|---|---|
| [Architecture technique (TAD v0.4)](docs/architecture/TAD-connect-me.md) | Web First et périmètre du MVP, maquettes et leur gouvernance, PWA, API, sécurité (BFF, défense en profondeur PostgreSQL et ses limites), données, modération, vérification d'âge, audio/vidéo (phase 4), i18n, déploiement, perspectives mobiles, risques stores, budget, calendrier, conditions de démarrage. Version mise en page : [TAD-connect-me.html](docs/architecture/TAD-connect-me.html) |
| [Journal des décisions techniques](docs/decisions/technical-decisions.md) | Décisions acceptées (D-001 à D-008), propositions et questions ouvertes |
| [Spécification des écrans Web du MVP](docs/specifications/ecrans-web-mvp.md) | Écrans à concevoir dans Figma, par parcours, priorité et taille d'écran |
| [Rapports de mission](docs/reports/) | Un rapport par mission, classé par catégorie (`architecture/`, `development/`…) |
| [Outil de génération HTML du TAD](docs/architecture/tools/README.md) | Regénère `TAD-connect-me.html` à partir du Markdown |

Maquette de référence : [Figma CONNECT-ME](https://www.figma.com/design/ha85zEO3p5rLjEdHMpTini/Sans-titre?node-id=5-2). Claude conçoit les écrans Web manquants dans ce fichier sans toucher aux écrans existants ; aucun écran n'est développé sans maquette validée (D-006).

## Stack proposée (en attente de validation, sauf Web First)

- **Web et administration** : Next.js (application responsive + PWA, servant aussi de BFF qui garde les jetons côté serveur ; admin séparée avec MFA)
- **API** : NestJS + Socket.IO (temps réel) + Redis/BullMQ, conçue pour servir aussi les futures applications mobiles
- **Identité** : Supabase Auth (JWT vérifiés par l'API)
- **Données** : PostgreSQL Supabase en région UE + Prisma, avec RLS appliqué aussi aux requêtes de l'API (défense en profondeur)
- **Notifications** : dans l'application, e-mail (Resend), Web Push
- **Audio/vidéo** (phase 4) : LiveKit, sans enregistrement
- **Paiement** (phase 5) : Stripe sur le Web ; RevenueCat avec le mobile
- **Mobile** (phase 6, reporté) : Expo (React Native)
- **Multilinguisme** : traductions partagées au format ICU (next-intl sur Web/admin, i18next + i18next-icu côté API et futur mobile)

## Organisation du dépôt

Organisation actuelle :

```
Connect-Me/
├── docs/
│   ├── architecture/   TAD (Markdown + HTML) et outil de génération HTML
│   ├── decisions/      journal des décisions techniques
│   ├── specifications/ spécifications (écrans Web du MVP)
│   └── reports/        rapports de mission (architecture, development ; plus tard testing, security, deployment)
└── README.md
```

Organisation cible (créée au fur et à mesure, sans dossiers vides) : `apps/` (web, admin, api ; mobile en phase 6), `packages/` (i18n, design-tokens, ui, shared, api-client, emails, config), `docs/database`, `docs/api`, `docs/guides`. Le détail est au §5.1 du TAD.

## Démarrage

Les instructions d'installation seront ajoutées en phase 0, avec l'initialisation du monorepo.

## Règles du projet

- **GitHub est la source de vérité** : chaque mission se termine par la mise à jour de la documentation, un rapport dans `docs/reports/`, un commit et un push sur `main`, vérifiés.
- Aucun secret, fichier `.env` réel, clé privée ou donnée personnelle n'est versionné (voir `.gitignore`).
- Aucun texte d'interface codé en dur : tout passe par les fichiers de traduction FR/EN.
- Le fichier Figma est la référence visuelle officielle ; les écrans existants ne sont ni supprimés ni modifiés sans autorisation ; aucun écran n'est développé sans maquette validée.
