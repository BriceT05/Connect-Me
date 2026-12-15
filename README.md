# CONNECT-ME

Application de rencontres en temps réel par **texte, audio ou vidéo**, pour rencontrer des personnes du monde entier, garder le contact avec elles (amis, messages) et rester en sécurité (signalement, blocage, service réservé aux 18 ans et plus). Disponible en **français et en anglais** dès la première version.

> **État du projet (15 décembre 2026)** : phase de conception. Le document d'architecture technique (TAD v0.1) attend la validation du CTO et du Product Owner. **Aucun code applicatif n'est encore écrit.**

## Documentation

| Document | Contenu |
|---|---|
| [Architecture technique (TAD)](docs/architecture/TAD-connect-me.md) | Stack, dossiers, backend, base de données, multilinguisme, coûts, risques, phases. Version mise en page : [TAD-connect-me.html](docs/architecture/TAD-connect-me.html) |
| [Journal des décisions techniques](docs/decisions/technical-decisions.md) | Décisions prises, proposées et en attente |
| [Rapports de mission](docs/reports/) | Un rapport par mission terminée, classé par catégorie |

Maquette de référence : [Figma CONNECT-ME](https://www.figma.com/design/ha85zEO3p5rLjEdHMpTini/Sans-titre?node-id=5-2).

## Stack proposée (en attente de validation)

- **Mobile iOS/Android** : Expo (React Native)
- **Web et administration** : Next.js
- **API** : NestJS + Socket.IO (temps réel)
- **Données** : Supabase (PostgreSQL, Auth, Storage) + Redis
- **Audio/vidéo** : LiveKit
- **Abonnements** : RevenueCat (stores) + Stripe (Web)
- **Multilinguisme** : traductions partagées au format ICU (i18next sur mobile, next-intl sur Web/admin)

## Organisation du dépôt

Organisation actuelle :

```
Connect-Me/
├── docs/
│   ├── architecture/   TAD (Markdown + HTML)
│   ├── decisions/      journal des décisions techniques
│   └── reports/        rapports de mission (development, testing, security, deployment)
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
