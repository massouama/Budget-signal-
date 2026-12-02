# Budget Signal

> Une aide au quotidien pour suivre son budget, tout en restant informé sur l'actualité qui influence nos finances.

Démonstrateur d'analyse budgétaire pour les foyers français. Projet de fin d'études EFREI, sujet « Budget SIGNAL » proposé par la Société Générale.

Signal lit les dépenses d'un foyer, repère les **écarts**, les **anomalies** et les **signaux faibles**, les **explique** en langage simple et rédige une **synthèse** du mois. Il ne décide jamais à la place de l'utilisateur.

Application web responsive : barre d'onglets flottante sur mobile, barre de navigation en haut sur ordinateur. Modes clair et sombre, avec des couleurs pastel.

## Lancer le projet

Il faut Node.js 20 ou plus récent.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # version de production dans dist/
npm run preview   # sert la version de production
```

## Installer Signal comme une app (iPhone, Android, ordinateur)

Signal est une **web app installable** (PWA). Une fois ajoutée à l'écran d'accueil, elle s'ouvre comme une app : plein écran, sans barre du navigateur, avec son icône, et elle marche aussi hors ligne.

- **iPhone / iPad** : ouvrir le lien dans Safari, toucher Partager, puis « Sur l'écran d'accueil ».
- **Android** : ouvrir le lien dans Chrome, puis « Installer l'application ». L'app propose aussi un bouton « Installer ».
- **Ordinateur (Chrome, Edge)** : cliquer sur l'icône d'installation dans la barre d'adresse.

Un appui long sur l'icône propose deux raccourcis : « Scanner un ticket » et « Mes impôts ».

L'installation demande que l'app soit servie en **HTTPS**. Elle est mise en ligne automatiquement sur **GitHub Pages** à chaque `git push` sur `main` (voir `.github/workflows/deploy.yml`) :

- adresse : `https://massouama.github.io/Budget-signal-/` ;
- à activer une fois : *Settings → Pages → Source : GitHub Actions* ;
- sur un compte GitHub gratuit, Pages n'est disponible que pour un dépôt **public**.

## Ce que contient l'app

| Onglet | Contenu |
|---|---|
| **Le mois** | Le mois en une phrase, dépenses et budget, synthèse en langage naturel, alertes expliquées (écart, anomalie, signal faible), répartition par catégorie, calendrier budgétaire français, épargne |
| **Tendances** | Évolution sur 3 mois, 12 mois ou 3 ans, par catégorie. Barres cliquables, ligne de budget ou de moyenne, points clés calculés (tendance, pic, dépassements) |
| **Impôts** | Estimation de l'impôt 2026 (barème officiel), calcul tranche par tranche, simulateur « Et si je gagnais plus ? », et **Ce qui existe** : 8 aides fiscales expliquées (PER, frais réels, dons, emploi à domicile, garde d'enfant, scolarité, cotisations syndicales, Ehpad), avec des simulateurs |
| **Éco** | Inflation et impact sur le foyer, prix (énergie, carburants, loyers…), taux (Livret A, crédit, BCE), finances de l'État, prévisions. Données réelles au 1er décembre 2026 |

Autres éléments :

- un scanner de ticket de caisse (simulé) ;
- une présentation en 3 étapes ;
- un profil avec le budget, le thème et les notifications.

Les préférences (thème, budget, alertes vues, présentation passée) sont gardées dans le navigateur (`localStorage`).

**Verrouillage Face ID / biométrique** : à activer dans Profil → Sécurité. Il utilise WebAuthn : le téléphone vérifie le visage ou l'empreinte lui-même, l'app ne reçoit que « reconnu » ou « refusé ». C'est un verrou local de démonstration, sans serveur.

## Organisation du code

```
src/
  data/          Données (à remplacer par celles de l'équipe data)
    budget.ts    Foyer de démonstration : mois, catégories, alertes, calendrier, épargne
    trends.ts    Séries de dépenses + analyse (moyenne, pic, tendance, dépassements)
    impots.ts    Barème 2026, calcul de l'impôt, aides fiscales
    eco.ts       Indicateurs économiques réels
  screens/       Les 4 onglets
  overlays/      Alerte, feuilles (synthèse, à venir, épargne, profil), scanner, présentation
  components/    Icônes et composants d'interface
  store.tsx      État de l'application et sauvegarde locale
  pwa.ts         Installation sur l'écran d'accueil et service worker
  hooks.ts       Hooks partagés
  styles.css     Thèmes clair et sombre, typographie de type Apple, mise en page
public/
  manifest.webmanifest, sw.js, icons/   Web app installable et mode hors ligne
```

## Brancher les vraies données

L'interface ne lit que les fichiers de `src/data/`. Pour passer des données fictives à des données réelles, il suffit de produire les mêmes structures (`Month`, `Alert`, séries de `trends.ts`) à partir des transactions, par exemple via une API ou un import CSV, sans toucher aux écrans.

Prochaines étapes possibles :

- détecter automatiquement les doublons, les hausses de prix et les écarts saisonniers à partir des transactions ;
- lire les tickets de caisse par OCR ;
- mettre à jour les indicateurs Éco automatiquement (API Insee, Banque de France) ;
- ajouter les aides sociales (prime d'activité, APL, chèque énergie).

## Avertissement

Données du foyer fictives. L'estimation d'impôt est indicative : seul le simulateur officiel de impots.gouv.fr fait foi.
