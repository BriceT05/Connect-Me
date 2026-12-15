# Spécification des écrans Web du MVP — CONNECT-ME

| | |
|---|---|
| **Version** | 0.1 · 15 décembre 2026 |
| **Statut** | Périmètre de conception, à valider par le CTO et le PO. **Aucun écran n'est encore conçu dans Figma** (accès MCP bloqué, TAD §3.5) |
| **Décisions appliquées** | D-003 (Figma référence officielle), D-004 (FR/EN), D-005 (Web First), D-006 (gouvernance des maquettes), D-007 (mise en relation guidée), D-008 (amitié internationale) |
| **Références** | TAD §2.2 (périmètre MVP), §3 (maquettes), §6 (PWA), §11 (modération), §12 (vérification d'âge) |

Ce document sert de cahier des charges pour concevoir les écrans Web dans le fichier Figma officiel. Il ne remplace pas les maquettes : un écran ne sera développé qu'une fois sa maquette validée et inscrite au registre (`docs/specifications/maquettes-validees.md`, créé à la première validation).

## 1. Règles de conception

1. **Partir de l'existant.** Étudier les 32 écrans mobiles (page « 01 · Mobile app ») et le Design System (page « 03 · Design system ») avant de dessiner. Réutiliser les composants, les couleurs, les typographies, les espacements, les rayons et les icônes existants. Ne pas créer de nouvelle identité graphique.
2. **Ne rien détruire.** Aucun écran existant n'est supprimé ni modifié. Les nouveaux écrans vont dans la page « 02 · Web & administration ».
3. **Identité** : thème sombre bleu-nuit, accent violet-indigo, rouge framboise réservé à la sécurité (signalement, blocage, sanctions).
4. **Vraie adaptation responsive**, pas d'étirement de l'écran mobile.
5. **FR et EN** : chaque écran est prévu dans les deux langues. La version FR est la version de référence pour tester la longueur des textes (souvent plus longs).
6. **États** pour chaque écran : vide, chargement, erreur, succès, et désactivé si besoin (définition d'une maquette validée, TAD §3.4).
7. **Ton (D-008)** : amitié, langues, cultures. Aucun vocabulaire de rencontre amoureuse ou de hasard (« match », « next person », « swipe »).
8. **Accessibilité** : contraste WCAG 2.2 AA sur fond sombre, zones cliquables d'au moins 44 px sur écran tactile, focus clavier visible.
9. **Composants nouveaux** : seulement s'ils manquent (tableau de données admin, mise en page deux colonnes, bandeau cookies…). Ils sont rangés comme composants réutilisables, dans le style du Design System.

**Audit du Design System** : non réalisé à cette date, faute d'accès au fichier. Il est la **première étape** de la conception (palette, typographies, espacements, rayons, composants, boutons, cartes, champs, navigation, icônes, états interactifs, animations). Ses résultats alimenteront aussi les tokens (C-05).

## 2. Tailles d'écran et navigation

| Taille | Largeur de conception | Navigation | Disposition |
|---|---|---|---|
| Smartphone | 390 px | Barre d'onglets en bas, comme sur la maquette mobile | Une colonne |
| Tablette | 768 px | Barre latérale réduite à des icônes (ou onglets en bas en portrait, à trancher à la conception) | Une colonne large ou deux colonnes selon l'écran |
| Ordinateur | 1440 px | **Barre latérale** fixe avec libellés + en-tête (recherche, notifications, profil) | Deux ou trois colonnes : liste + détail ; contenu centré à largeur maximale |

Seuils de développement proposés (TAD §6.1) : smartphone < 768 px, tablette 768–1023 px, ordinateur ≥ 1024 px.

**Entrées de navigation de l'espace connecté** : Accueil (tableau de bord) · Découvrir · Demandes · Messages · Amis · Notifications · Profil / Paramètres.

## 3. Organisation proposée dans Figma

Page « 02 · Web & administration » :

| Section | Contenu |
|---|---|
| `W0 · Composants Web` | Navigation latérale, en-tête, mise en page deux colonnes, bandeaux (cookies, PWA, hors ligne), sélecteur de langue, tableau admin |
| `W1 · Public et accès` | Parcours A et B |
| `W2 · Mise en route` | Parcours C |
| `W3 · Espace connecté` | Parcours D à G |
| `W4 · Sécurité et compte` | Parcours H et I |
| `W5 · Pages système` | Parcours J |
| `A · Administration` | Parcours K |

Nom des cadres : `<ID> · <Nom> · <largeur>` (exemple : `B2 · Connexion · 1440`). Une variante EN par écran, ou un exemple EN par parcours si le PO l'accepte (à trancher).

## 4. Inventaire par parcours

Priorité : **P1** nécessaire avant la phase concernée, **P2** utile au lancement, **P3** après le lancement. Tailles : S = 390, T = 768, O = 1440. Le statut de chaque écran (« à concevoir », « conçu », « présenté », « validé ») sera suivi ici et dans le registre.

### A. Public et premier accès (phase 1)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| A1 | Accueil public | Présentation de CONNECT-ME (amitié internationale, langues, cultures, sécurité 18+), appels à l'inscription et à la connexion, sélecteur de langue, pied de page légal | S, T, O | P1 | Splash, Onboarding ×3, Welcome |
| A2 | Choix de la langue au premier accès | Français / English, mémorisé ; modifiable ensuite | S, O | P1 | Welcome |
| A3 | Bandeau de consentement aux traceurs | Seulement si des traceurs non essentiels sont utilisés ; refus aussi simple que l'acceptation | S, O | P1 | — (nouveau) |

### B. Inscription et connexion (phase 1)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| B1 | Inscription | E-mail, mot de passe, Google, Apple, contrôle anti-robots, déclaration 18+, acceptation des CGU et de la politique de confidentialité | S, T, O | P1 | Create account |
| B2 | Connexion | E-mail, mot de passe, Google, Apple, lien « mot de passe oublié » ; états erreur et compte suspendu | S, T, O | P1 | Log in |
| B3 | Vérification de l'e-mail | Message d'attente, renvoi du lien, lien expiré | S, O | P1 | — |
| B4 | Mot de passe oublié et nouveau mot de passe | Demande, e-mail envoyé, saisie du nouveau mot de passe | S, O | P1 | Reset password |

Sur ordinateur, les écrans B s'affichent en deux colonnes : formulaire d'un côté, visuel et message de marque de l'autre.

### C. Mise en route (phase 1)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| C1 | Création du profil | Photo (modérée avant publication), pseudo, pays, langues parlées et apprises, bio, objectifs (amitié, échange culturel, pratique d'une langue, conversation) | S, T, O | P1 | Profile setup |
| C2 | Vérification de l'âge : explication et consentement | Pourquoi, comment, quel prestataire, quelles données, durée de conservation, consentement explicite | S, O | P1 | — |
| C3 | Vérification de l'âge : en cours, réussite, échec, recours | Résultat ; en cas d'échec, contrôle par pièce d'identité ou contact | S, O | P1 | — |
| C4 | Préférences et centres d'intérêt | Langues et pays recherchés, tranche d'âge (≥ 18), intérêts | S, T, O | P1 | Profile setup |
| C5 | Règles de la communauté (acceptation) | Résumé des règles, lien vers la page complète | S, O | P1 | Safety center |

### D. Tableau de bord et découverte (phase 2)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| D1 | Tableau de bord | Propositions du jour, demandes reçues, conversations récentes, rappel de sécurité ; état vide | S, T, O | P1 | Home |
| D2 | Découvrir : profils compatibles | Cartes de profil (photo, pseudo, pays, langues, intérêts communs) ; grille sur ordinateur ; état « plus de propositions aujourd'hui » | S, T, O | P1 | Explore (adapté) |
| D3 | Profil d'une autre personne | Détail du profil, bouton « Envoyer une demande », signaler, bloquer | S, T, O | P1 | My profile (adapté) |

Audio et vidéo : absents du MVP (phase 4). Les options de la maquette mobile Home (Texte / Audio / Vidéo) ne sont pas reprises ou sont marquées « bientôt » (TAD §3.3).

### E. Demandes de contact (phase 2)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| E1 | Envoyer une demande | Confirmation, message de présentation facultatif (à trancher), limite quotidienne | S, O | P1 | — (remplace Searching / Match found) |
| E2 | Demandes reçues et envoyées | Liste ; accepter, refuser ; demandes expirées | S, T, O | P1 | Friends & messages (adapté) |
| E3 | Demande acceptée | Ouverture de la conversation après consentement mutuel | S, O | P1 | Match found (remplacé) |

### F. Messagerie (phase 2)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| F1 | Liste des conversations | Non lus, recherche ; sur ordinateur, colonne de gauche | S, T, O | P1 | Friends & messages |
| F2 | Conversation | Fil, saisie, envoyé / lu, message modéré ou retiré ; menu signaler / bloquer ; sur ordinateur, colonne centrale + panneau profil facultatif | S, T, O | P1 | Text chat, Conversation safety |

### G. Amis et notifications (phase 2)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| G1 | Liste des amis | Amis, demandes d'ami, retirer un ami | S, T, O | P1 | Friends & messages |
| G2 | Centre de notifications | Demandes, messages, décisions de modération ; lu / non lu | S, T, O | P1 | Notifications |
| G3 | Autoriser les notifications | Demande après une action de l'utilisateur ; explication de l'installation sur iPhone et iPad (Partager → Sur l'écran d'accueil) | S, O | P2 | — |

### H. Sécurité : signalement et blocage (phase 2)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| H1 | Signaler | Motifs, détails, confirmation, information sur la suite | S, O | P1 | Report received |
| H2 | Bloquer : confirmation et résultat | Effet immédiat expliqué | S, O | P1 | Confirm block, Person blocked |
| H3 | Personnes bloquées | Liste, débloquer | S, O | P1 | Blocked users |
| H4 | Centre de sécurité | Conseils, ressources, règles | S, T, O | P2 | Safety center |

### I. Compte et paramètres (phases 1 à 3)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| I1 | Paramètres | Langue, notifications, confidentialité, sécurité (mot de passe, sessions, « déconnecter tous mes appareils ») | S, T, O | P1 | Settings & security |
| I2 | Mon profil (modifier) | Même contenu que C1 | S, T, O | P1 | My profile |
| I3 | Exporter mes données, supprimer mon compte | Confirmation, délais, conséquences | S, O | P1 | — |
| I4 | Décision de modération et contestation | Motif, durée, voie de contestation (DSA) | S, O | P1 | — |

### J. Pages légales et système (phases 0 à 2)

| ID | Écran | Contenu clé | Tailles | Priorité | Écran mobile de départ |
|---|---|---|---|---|---|
| J1 | Gabarit de page légale | CGU, confidentialité, règles de la communauté, normes de protection de l'enfance, contact ; sommaire sur ordinateur | S, O | P1 | — |
| J2 | Erreur 404 et 500 | Message, retour à l'accueil | S, O | P1 | — |
| J3 | Hors ligne | Page du service worker (TAD §6.2) | S, O | P1 | — |
| J4 | Navigateur non pris en charge, nouvelle version disponible | Bandeaux | S, O | P2 | — |
| J5 | Modèles d'e-mails FR/EN | Vérification, réinitialisation, notifications, décisions | 600 px | P2 | — |

### K. Administration et modération (phase 3, ordinateur d'abord)

| ID | Écran | Contenu clé | Tailles | Priorité |
|---|---|---|---|---|
| K1 | Connexion admin + MFA | Mot de passe, code TOTP, session `aal2` | O | P1 |
| K2 | File de modération | Priorités P0 à P3, délais restants, affectation, filtres | O, T | P1 |
| K3 | Dossier de signalement | Contexte, historique de l'utilisateur, preuves (images floutées par défaut, consultation journalisée), actions | O | P1 |
| K4 | Sanction | Type, durée, motif obligatoire, notification | O | P1 |
| K5 | Contestations | Liste et décision par une autre personne | O | P1 |
| K6 | Utilisateurs | Recherche, statut, historique des sanctions | O | P2 |
| K7 | Journal d'audit | Actions du personnel, consultations de preuves | O | P2 |
| K8 | Tableau de bord de modération | Volumes, délais tenus, alertes | O | P3 |

## 5. Ordre de conception proposé

1. Audit du Design System et composants Web (W0).
2. Parcours A, B, C (nécessaires à la phase 1), en S et O, puis T.
3. Parcours D à H (phase 2).
4. Parcours I et J.
5. Parcours K (phase 3).

Chaque lot est présenté au CTO et au PO avant le suivant (D-006).

## 6. Suivi

| Lot | Statut | Liens Figma |
|---|---|---|
| Audit du Design System | Non commencé (accès Figma bloqué, Q-021) | — |
| W0 à W5, A | Non commencés | — |
