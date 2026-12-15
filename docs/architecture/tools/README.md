# Génération de la version HTML du TAD

`TAD-connect-me.md` est la **source de référence**. `TAD-connect-me.html` en est une copie mise en page, générée par `build-tad-html.mjs` à partir du gabarit `tad-template.html`. Ne modifiez jamais le HTML à la main : modifiez le Markdown, puis regénérez.

## Prérequis

Node.js 20 ou plus récent.

## Regénérer le HTML

Depuis ce dossier (`docs/architecture/tools`) :

```bash
npm install --no-save --no-package-lock marked@15.0.12
node build-tad-html.mjs
```

Le dossier `node_modules/` créé ici est ignoré par Git.

## Contraintes sur le Markdown

- La deuxième ligne du TAD doit garder la forme `**Version** X · **Date** … · **Statut** …`. Le script s'arrête avec une erreur sinon.
- Chaque titre de niveau 2 (`## …`) devient une section et une entrée du sommaire.
- Les tableaux s'affichent en cartes sur téléphone.

Ce dossier sera remplacé par un outil de documentation du monorepo lorsque celui-ci sera créé (phase 0).
