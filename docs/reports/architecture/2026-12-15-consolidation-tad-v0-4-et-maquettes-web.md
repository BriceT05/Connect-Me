# Rapport de mission — Consolidation du TAD v0.4 et conception des écrans Web

| | |
|---|---|
| **Mission** | Enregistrer les décisions D-005 à D-008, traiter les réserves A à D de la revue CTO, concevoir dans Figma les écrans Web du MVP |
| **Date** | 15 décembre 2026 |
| **Catégorie** | Architecture et conception |
| **Statut** | **Partiellement terminée.** Documentation : terminée (TAD v0.4, journal, README, spécification des écrans). **Conception Figma : non réalisée**, bloquée par l'accès MCP Figma. Aucun développement n'a commencé |
| **Rôles** | Développeur principal et architecte : Claude · CTO : ChatGPT · Product Owner : décisions finales |

## Point de départ vérifié sur GitHub

- `main` = `2768f18` (« docs: TAD v0.3 — stratégie Web First et corrections de la revue CTO »), identique à la copie locale.
- Documents relus : README, TAD v0.3, journal des décisions, rapport `2026-12-15-revision-tad-v0-3-web-first.md`.

## 1. Décisions enregistrées

| N° | Décision | Statut |
|---|---|---|
| D-005 | Web First : V1 Web responsive, PWA si pertinent, administration Web, Android et iOS reportés, backend prêt pour le mobile | Acceptée (déjà enregistrée en v0.3) |
| D-006 | **Gouvernance des maquettes** : Claude conçoit dans le fichier Figma officiel les écrans manquants, en sept règles (étudier l'existant, comprendre le Design System, réutiliser, garder l'identité, ne rien supprimer ni modifier, vérifier, présenter au CTO et au PO). L'implémentation exige une maquette validée | **Confirmée par le PO**, contenu élargi |
| D-007 | Mise en relation guidée : découverte, choix, demande, acceptation ou refus, conversation après consentement mutuel | **Confirmée par le PO** |
| D-008 | Positionnement : amitié internationale et échanges culturels ; ni rencontres aléatoires, ni plateforme principalement amoureuse | **Nouvelle**, acceptée |
| D-003 | Figma référence officielle | Précisée : les écrans existants restent intouchables ; la création des écrans manquants relève de D-006 |

Conséquences : Q-012 (amitié ou rencontre) et Q-009 (scénario produit) sont résolues ; le champ `intent` du profil devient `goals[]` (objectifs amicaux) ; les textes et la modération suivent D-008.

## 2. Corrections architecturales (réserves CTO)

| Réserve | Correction | TAD |
|---|---|---|
| **A. Sécurité RLS** | Limites de `set_config('app.user_id', …, true)` : protège contre les oublis de filtre, les requêtes sans contexte et les fuites entre transactions ; **ne protège pas** contre une compromission de l'API, une injection SQL, une erreur dans le code qui fixe l'identifiant, des politiques fausses, ni les rôles qui contournent RLS. Mesures de limitation, interdiction de `$queryRawUnsafe`, tableau des frontières de confiance, plan de tests d'isolation et d'autorisation (P-026) ; nouveau risque R-13 | §9.7, §9.8, §9.9 |
| **B. Authentification Web** | Architecture BFF étudiée (P-025) : jetons Supabase côté serveur, cookie `__Host-` `HttpOnly` `Secure` `SameSite=Lax`, variantes B1/B2 (B2 recommandée : session opaque + Redis), CSRF (SameSite, `Origin`, jeton anti-CSRF), XSS (ce que le BFF change et ne change pas), sessions et révocation, ticket à usage unique pour le temps réel. **Présentée comme proposition à valider par spike**, avec critères d'acceptation et repli (R-14) | §8.2 à §8.6, §6.4 |
| **C. Statuts des décisions** | D-006 et D-007 confirmées, D-008 ajoutée, D-003 précisée ; TAD, journal et README alignés | §2, §3.4, §22, journal, README |
| **D. Budget** | Cinq budgets séparés : développement (≈ 10 $/mois, plafond prudent ≈ 60 $), bêta fermée (≈ 195–280 $/mois + ≈ 0,2 ETP), exploitation (≈ 300 $ fixes à ~1 000 MAU ; ≈ 525–725 $ à ~10 000 MAU), modération et support (0,25–0,5 ETP puis 1,5–2,5 ETP), coûts variables par utilisateur (≈ 0,15 $ de vérification d'âge par nouvel inscrit). Avertissement explicite : les offres gratuites ne sont pas une garantie | §18 |

## 3. Mission Figma : ce qui a été fait et ce qui reste

**Réalisé**
- Session Figma ouverte ; liste des pages lue : « 02 · Web & administration » (0:1), « 01 · Mobile app » (5:2), « 03 · Design system » (6:35).
- Spécification complète des écrans à concevoir : `docs/specifications/ecrans-web-mvp.md` (11 parcours, environ 45 écrans, priorités, tailles 390/768/1440, navigation adaptée, organisation proposée dans Figma, ordre de conception).

**Non réalisé**
- Audit visuel des 32 écrans et du Design System.
- Création de tout écran Web ou d'administration.
- Inventaire des écrans créés avec liens Figma : **aucun écran créé, donc aucun lien**.

**Aucun élément du fichier Figma n'a été créé, modifié ou supprimé.**

### Problèmes rencontrés avec le MCP Figma

| Constat | Détail |
|---|---|
| Quota atteint | Les lectures `get_metadata` sur les pages « 03 · Design system » et « 02 · Web & administration » ont été refusées : « You've reached the Figma MCP tool call limit on the Starter plan » |
| Siège | L'outil `whoami` indique un siège **View** dans l'équipe « L'équipe de Fabrice Diedhiou », plan **Starter** |
| Documentation Figma (consultée le 15/12/2026) | Sièges View et Collab : **20 appels par mois**, sur tous les plans. Sièges Full et Dev : 200 appels par jour et 10 par minute (Professional). La page n'indique **ni** la date de remise à zéro **ni** le siège requis pour écrire dans un fichier |
| Conséquence | Concevoir une quarantaine d'écrans en trois tailles demande des centaines d'appels : impossible avec 20 appels par mois, même après remise à zéro |

**Options pour débloquer (décision du PO, Q-021)** :
1. Passer le compte utilisé par Claude sur un **siège Full (ou Dev) d'un plan payant** : engagement financier, tarif à vérifier par le PO. Aucune dépense n'a été engagée par Claude.
2. Faire concevoir les écrans manuellement dans Figma, à partir de la spécification.

La conception par pilotage de l'interface Figma à la souris n'a pas été tentée : elle serait très lente, fragile, et le siège View ne garantit pas les droits d'édition.

## 4. Fichiers

| Fichier | Modification |
|---|---|
| `docs/architecture/TAD-connect-me.md` | v0.4 : décisions, §3.4–3.5, §8.2–8.8, §9.7–9.9, §18 réécrit, risques R-13 et R-14, Q-020 et Q-021, C-13, référence [F1] |
| `docs/architecture/TAD-connect-me.html` | Regénéré (25 sections) |
| `docs/architecture/tools/tad-template.html` | Texte d'introduction (amitié internationale, BFF) |
| `docs/decisions/technical-decisions.md` | D-003, D-006, D-007 mises à jour ; D-008 ; P-025, P-026 ; P-010, P-015, P-018 précisées ; Q-009, Q-012 résolues ; Q-020, Q-021 ; historique |
| `README.md` | Positionnement D-008, état du projet, TAD v0.4, spécification, BFF |
| `docs/specifications/ecrans-web-mvp.md` | **Créé** |
| `docs/reports/architecture/2026-12-15-consolidation-tad-v0-4-et-maquettes-web.md` | **Créé** (ce rapport) |

Aucun document supprimé ; l'historique Git est préservé.

## 5. Vérifications

| Vérification | Résultat |
|---|---|
| Identifiants D, P, Q, C cohérents entre TAD et journal | Voir le compte rendu de publication |
| HTML conforme au Markdown | Voir le compte rendu de publication |
| Totaux du budget de bêta | 35 + 42 + 20 + (0–29) + 20 + 29 + (45–99) + 2 = 193 à 276 $ |
| Recherche de secrets | Voir le compte rendu de publication |

## 6. Points à arbitrer par le CTO et le PO

- **Q-021** : accès Figma (bloque la conception, donc C-05, C-06, C-07 et C-13).
- **P-025** (BFF) et **P-026** (tests) : revue CTO, validation PO, puis spike en phase 0.
- **Q-020** : durées de session.
- Budget de bêta et taille de la bêta (§18.1, §18.3).
- Restent ouvertes : Q-001 (région, bloquante), Q-002, Q-003, Q-004, Q-007, Q-011, Q-013 à Q-019.

## 7. Avis sur la préparation de la phase 0

L'architecture est **prête pour une revue CTO** : les réserves sont traitées, les points non vérifiés sont signalés et deux spikes (RLS, BFF) sont définis avec critères et replis. **La phase 0 n'est pas prête à démarrer** :
- C-01 (revue CTO v0.4), C-02 (validation des propositions), C-03 (Q-001), C-04 (comptes) ne sont pas levées ;
- C-05 (tokens Figma) est bloquée par l'accès Figma ;
- la phase 0 peut se passer d'écrans produit (§3.4), mais la phase 1 ne pourra pas commencer sans les maquettes des parcours A, B et C.

**Recommandation** : régler Q-021 en priorité, car la conception des écrans est désormais le chemin critique, puis Q-001.
