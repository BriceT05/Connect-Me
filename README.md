# CONNECT-ME

Application de rencontres en temps réel par **texte, audio ou vidéo**, pour rencontrer des personnes du monde entier, garder le contact avec elles (amis, messages) et rester en sécurité (signalement, blocage, service réservé aux 18 ans et plus). Disponible en **français et en anglais** dès la première version.

> **État du projet (15 décembre 2026)** : phase de conception. Le **TAD v0.2** intègre la revue CTO de la v0.1 (« validé sous conditions »). Il attend une nouvelle revue CTO et les arbitrages du Product Owner, notamment le choix du scénario produit face aux règles de l'App Store (TAD §3). **Aucun code applicatif n'est encore écrit.** Les conditions préalables au démarrage sont listées au §17 du TAD.

## Documentation

| Document | Contenu |
|---|---|
| [Architecture technique (TAD v0.2)](docs/architecture/TAD-connect-me.md) | Risques de publication sur les stores et scénarios produit, stack, authentification et sécurité, audio/vidéo, modération, base de données, i18n, budget, risques, phases, conditions de démarrage. Version mise en page : [TAD-connect-me.html](docs/architecture/TAD-connect-me.html) |
| [Journal des décisions techniques](docs/decisions/technical-decisions.md) | Décisions acceptées, propositions et questions ouvertes |
| [Rapports de mission](docs/reports/) | Un rapport par mission, classé par catégorie (`architecture/`, `development/`…) |
| [Outil de génération HTML du TAD](docs/architecture/tools/README.md) | Regénère `TAD-connect-me.html` à partir du Markdown |

Maquette de référence : [Figma CONNECT-ME](https://www.figma.com/design/ha85zEO3p5rLjEdHMpTini/Sans-titre?node-id=5-2).

## Stack proposée (en attente de validation)

- **Mobile iOS/Android** : Expo (React Native)
- **Web et administration** : Next.js
- **API** : NestJS + Socket.IO (temps réel)
- **Identité** : Supabase Auth (JWT vérifiés par l'API, autorisations dans NestJS)
- **Données** : PostgreSQL Supabase en région UE (RLS fermé aux clients) + Prisma + Redis
- **Audio/vidéo** : LiveKit, sans enregistrement
- **Abonnements** : RevenueCat (stores) + Stripe (Web)
- **Multilinguisme** : traductions partagées au format ICU (i18next + i18next-icu sur mobile et API, next-intl sur Web/admin)

## Organisation du dépôt

Organisation actuelle :

```
Connect-Me/
├── docs/
│   ├── architecture/   TAD (Markdown + HTML) et outil de génération HTML
│   ├── decisions/      journal des décisions techniques
│   └── reports/        rapports de mission (architecture, development ; plus tard testing, security, deployment)
└── README.md
```

Organisation cible (créée au fur et à mesure, sans dossiers vides) : `apps/` (mobile, web, admin, api), `packages/` (i18n, design-tokens, shared, api-client, emails, config), `docs/specifications`, `docs/database`, `docs/api`, `docs/guides`. Le détail est au §5 du TAD.

## Démarrage

Les instructions d'installation seront ajoutées en phase 0, avec l'initialisation du monorepo.

## Règles du projet

- **GitHub est la source de vérité** : chaque mission se termine par la mise à jour de la documentation, un rapport dans `docs/reports/`, un commit et un push sur `main`, vérifiés.
- Aucun secret, fichier `.env` réel, clé privée ou donnée personnelle n'est versionné (voir `.gitignore`).
- Aucun texte d'interface codé en dur : tout passe par les fichiers de traduction FR/EN.
- Le fichier Figma est la référence visuelle officielle.
