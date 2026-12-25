# Guides Jujitsu — École de Jujitsu Self Défense Merville

Application web (PWA) présentant les guides techniques de passage de grades
du club, consultable sur ordinateur, tablette et téléphone, **y compris sans
connexion internet** une fois visitée une première fois.

Ce document est écrit pour une personne **non-développeuse**. Il explique,
bouton par bouton, comment mettre le site en ligne et le tenir à jour.

---

## Sommaire

1. [Mettre le site en ligne pour la première fois](#1--mettre-le-site-en-ligne-pour-la-première-fois)
2. [Utiliser l'application (mode lecture)](#2--utiliser-lapplication-mode-lecture)
3. [Modifier le contenu (mode administrateur)](#3--modifier-le-contenu-mode-administrateur)
4. [Publier les modifications sur le site](#4--publier-les-modifications-sur-le-site)
5. [Changer le mot de passe administrateur](#5--changer-le-mot-de-passe-administrateur)
6. [Sauvegarder et restaurer les données](#6--sauvegarder-et-restaurer-les-données)
7. [Le site ne s'est pas mis à jour ? Que faire](#7--le-site-ne-sest-pas-mis-à-jour--que-faire)
8. [Pour aller plus loin (informations techniques)](#8--pour-aller-plus-loin-informations-techniques)

---

## 1 — Mettre le site en ligne pour la première fois

Cette section n'est à faire **qu'une seule fois**, au tout début.

### 1.1 Créer le dépôt GitHub

1. Va sur [github.com](https://github.com) et connecte-toi (crée un compte
   gratuit si besoin).
2. Clique sur le bouton **New** (ou **Nouveau dépôt**) en haut à gauche.
3. Donne un nom au dépôt (par exemple `guides-jujitsu`), laisse-le **Public**
   (nécessaire pour que GitHub Pages soit gratuit), puis clique sur
   **Create repository**.
4. Dépose tout le contenu de ce dossier dans le dépôt : bouton
   **Add file → Upload files**, glisse tous les fichiers et dossiers, puis
   **Commit changes**.
   > Le dossier `node_modules` (s'il existe chez toi) et le dossier `dist`
   > ne doivent **pas** être déposés : ils sont générés automatiquement et
   > sont volontairement absents de ce projet pour cette raison.

### 1.2 Activer GitHub Pages

1. Dans le dépôt, ouvre l'onglet **Settings** (Paramètres).
2. Dans le menu de gauche, clique sur **Pages**.
3. Dans la section **Build and deployment**, sous **Source**, choisis
   **GitHub Actions** (et non « Deploy from a branch »).
4. C'est tout : à chaque dépôt de fichiers sur la branche `main`, le site se
   reconstruit et se publie automatiquement (le fichier
   `.github/workflows/deploy.yml` inclus dans ce projet s'en charge).

### 1.3 Suivre la première publication

1. Ouvre l'onglet **Actions** du dépôt.
2. Une exécution nommée « Déployer sur GitHub Pages » doit apparaître avec un
   rond orange (en cours) puis vert (réussi) après 1 à 2 minutes.
3. Une fois verte, retourne dans **Settings → Pages** : l'adresse du site
   apparaît en haut, sous la forme
   `https://ton-pseudo.github.io/guides-jujitsu/`.

> Si l'exécution est **rouge** (échec), clique dessus pour lire le message
> d'erreur, ou reporte-toi à la section [7](#7--le-site-ne-sest-pas-mis-à-jour--que-faire).

### 1.4 Vérifier le mot de passe admin

Avant de communiquer l'adresse du site, assure-toi que le mot de passe
administrateur a bien été personnalisé (il ne doit jamais rester à une
valeur connue de tous) — voir la section [5](#5--changer-le-mot-de-passe-administrateur)
pour le changer à tout moment.

---

## 2 — Utiliser l'application (mode lecture)

- **Accueil** : les deux guides (Enfants / Ados-Adultes), une barre de
  recherche, et des raccourcis vers le **Code moral** et le **Lexique
  japonais**.
- Clique sur un guide → liste des grades (ceintures) → clique sur un grade
  pour voir son contenu détaillé (critères, chutes, techniques, quiz,
  vocabulaire…).
- Clique sur une technique pour voir sa fiche : nom japonais, traduction,
  photos (clique sur une photo pour l'agrandir), et un lien vidéo si
  disponible.
- Dans le quiz de vocabulaire, la réponse est masquée : touche **« Voir la
  réponse »** pour l'afficher.
- Bouton **🖨 Imprimer cette fiche** en haut d'une page de grade : impression
  propre, sans les menus ni les boutons.
- L'application s'installe comme une vraie appli : sur téléphone, menu du
  navigateur → **« Ajouter à l'écran d'accueil »** / **« Installer
  l'application »**. Une fois installée (ou simplement visitée une première
  fois), elle reste consultable **hors connexion**.

---

## 3 — Modifier le contenu (mode administrateur)

1. Clique sur **🔒 Admin** en haut à droite du site.
2. Saisis le mot de passe administrateur → **Entrer**.
3. Une barre rouge/bleu foncé apparaît sous l'en-tête : c'est la barre
   d'administration. Elle reste visible sur toutes les pages tant que tu es
   connecté.
4. Navigue normalement dans le site : des boutons d'édition apparaissent
   partout :
   - **+ Technique** : ajoute une nouvelle fiche technique dans une section.
   - **✎** (sur une technique ou une section) : modifier.
   - **🗑** : supprimer (une confirmation est toujours demandée).
   - **↑ / ↓** (sur une technique ou un grade) : changer l'ordre d'affichage.
   - **+ Section** (en haut d'une page de grade) : ajouter une nouvelle
     section (critères, techniques, quiz ou texte libre).
   - **+ Ajouter un grade** (en bas de la liste des grades d'un guide).
   - **✎ Renommer** / **🗑 Supprimer le grade** (en haut d'une page de grade).
5. Dans la fiche d'une technique, bouton **📷 Ajouter des photos** : les
   photos prises avec un téléphone sont automatiquement redimensionnées et
   converties au format WebP (fichiers légers, chargement rapide). Tu peux
   aussi coller une URL d'image existante.
6. Une bannière **« ● Modifications non publiées »** apparaît dans la barre
   d'administration dès que tu modifies quelque chose : c'est normal, tes
   changements sont enregistrés **sur cet appareil uniquement** (voir section
   suivante pour les rendre visibles à tout le monde).

> Tes modifications ne sont jamais perdues si tu fermes l'onglet ou éteins
> l'appareil : elles restent en mémoire (brouillon local) jusqu'à ce que tu
> les publies ou que tu cliques sur « Abandonner le brouillon ».

### Les planches complètes

L'accueil propose un menu **Planches complètes**. En mode administrateur :

- **+ Planche** (accueil) crée une nouvelle planche.
- **+ Planche en image** ajoute une affiche entière (photo, scan ou capture,
  mais pas un PDF).
- **+ Série** et **+ Technique** complètent la planche. Une technique peut être
  reprise des guides (elle suit alors les images de sa fiche) ou créée.
- **← →** changent l'ordre, **×** retire de la planche sans toucher aux guides.

---

## 4 — Publier les modifications sur le site

Le site est 100 % statique (pas de serveur ni de base de données) : publier
une modification consiste à déposer un fichier mis à jour sur GitHub.

1. En mode administrateur, clique sur **📦 Préparer la publication** dans la
   barre d'administration.
2. Un fichier `publication-guides-jujitsu.zip` est téléchargé. Il contient :
   - `data.json` (toutes les données à jour) ;
   - un dossier `images/` avec **uniquement les nouvelles photos** ajoutées
     depuis la dernière publication (s'il y en a) ;
   - un fichier `MODE_EMPLOI.txt` qui rappelle les étapes ci-dessous.
3. Ouvre ce ZIP sur ton ordinateur (double-clic, ou « Extraire tout »).
4. Sur GitHub, ouvre le dossier **`public`** du dépôt :
   - Clique sur **`data.json`** → icône crayon (**Edit this file**) → tout
     sélectionner et remplacer le contenu par celui du `data.json` extrait du
     ZIP → **Commit changes**.
   - S'il y a un dossier **`images/`** dans le ZIP : ouvre `public/images` sur
     GitHub → **Add file → Upload files** → glisse les fichiers image du ZIP
     → **Commit changes**.
5. Patiente 1 à 2 minutes : l'onglet **Actions** du dépôt montre la
   reconstruction automatique du site. Une fois le rond vert affiché, les
   adhérents voient les nouveautés (un rechargement de la page peut être
   nécessaire sur leur appareil : voir section 7 si ce n'est pas le cas).

### Astuce : regrouper plusieurs modifications

Rien n'oblige à publier après chaque petite modification : tu peux enchaîner
plusieurs ajouts/modifications en mode admin, puis ne « Préparer la
publication » qu'une seule fois à la fin.

---

## 5 — Changer le mot de passe administrateur

1. Connecte-toi en mode admin (section 3).
2. Clique sur **Mot de passe** dans la barre d'administration.
3. Saisis le nouveau mot de passe (deux fois, pour confirmation) → **Valider**.
4. **Important** : ce changement n'est qu'un brouillon local tant qu'il n'est
   pas publié. Clique sur **📦 Préparer la publication** puis suis les étapes
   de la section 4 pour que ce nouveau mot de passe s'applique au site en
   ligne pour tout le monde.

Le mot de passe n'est **jamais stocké en clair** : seule son empreinte
(hachage SHA-256, une suite de caractères à sens unique) est conservée dans
`data.json`. Il est donc impossible de retrouver le mot de passe à partir de
ce fichier.

Le mot de passe administrateur actuel a déjà été personnalisé pour ce club —
il n'apparaît volontairement nulle part dans ce dépôt (voir section 1.4).

---

## 6 — Sauvegarder et restaurer les données

### Exporter une sauvegarde complète

1. En mode admin, clique sur **Exporter la sauvegarde complète**.
2. Un fichier `sauvegarde-guides-jujitsu-AAAA-MM-JJ.json` est téléchargé. Il
   contient **tout** : textes et photos (encodées à l'intérieur du fichier).
   Un seul fichier suffit à tout restaurer, même sur un autre appareil.
3. Conserve ce fichier en lieu sûr (clé USB, cloud personnel, e-mail...).
   Fais-le régulièrement, par exemple après une grosse séance de mise à jour.

### Restaurer une sauvegarde

1. En mode admin, clique sur **Restaurer une sauvegarde**.
2. Sélectionne un fichier de sauvegarde précédemment exporté.
3. Les données sont chargées comme un brouillon local (un message confirme la
   réussite). Vérifie que tout est correct, puis publie-le (section 4) pour
   que la restauration s'applique au site en ligne.

> Restaurer une sauvegarde **remplace entièrement** les données actuelles
> (une fois publiée). Utilise cette fonction en cas d'erreur importante ou
> pour transférer les données vers un nouveau dépôt GitHub.

### Abandonner un brouillon en cours

Si tu veux annuler toutes les modifications non encore publiées : bouton
**Abandonner le brouillon** dans la barre d'administration (une confirmation
est demandée). Le site revient alors à la dernière version publiée.

---

## 7 — Le site ne s'est pas mis à jour ? Que faire

1. **Vérifie l'onglet Actions** du dépôt GitHub : la dernière exécution
   doit être verte. Si elle est rouge, clique dessus pour lire l'erreur (le
   message est généralement clair : fichier `data.json` mal formé, etc.).
2. **Vérifie que `public/data.json` est un JSON valide** : après l'avoir
   modifié à la main sur GitHub, une virgule ou une accolade en trop suffit
   à tout casser. En cas de doute, recommence en repartant du fichier extrait
   du ZIP (section 4) sans le modifier à la main.
3. **Le navigateur de l'adhérent affiche une ancienne version** : c'est le
   cache hors-ligne (service worker) qui sert l'ancienne version le temps de
   vérifier s'il y a une mise à jour. Recharger la page une seconde fois
   (ou fermer/rouvrir l'onglet) suffit en général. Sur mobile, quitter
   complètement l'application installée puis la rouvrir.
4. **Rien n'apparaît du tout / page blanche** : vérifie dans **Settings →
   Pages** que la source est bien réglée sur **GitHub Actions**, et que
   l'adresse utilisée correspond bien à celle affichée sur cette page.
5. En dernier recours : section 6, restaurer la dernière sauvegarde connue.

---

## 8 — Pour aller plus loin (informations techniques)

Cette section s'adresse à quelqu'un à l'aise avec l'informatique qui
voudrait installer le projet sur son ordinateur (pour tester avant de
publier, ou pour aller plus loin dans les modifications).

### Structure du projet

```
guides-jujitsu-app/
├── public/
│   ├── data.json          Les données du site (texte), sans les photos
│   ├── images/             Toutes les photos (fichiers .webp)
│   └── icons/               Icônes de la PWA
├── src/                    Code source de l'application React
├── scripts/
│   ├── migrer-donnees.mjs   Script de migration initiale (voir plus bas)
│   └── generer-icones.mjs   Régénère les icônes PNG à partir de icone-source.svg
└── .github/workflows/deploy.yml   Publication automatique sur GitHub Pages
```

### Installer et lancer en local

Prérequis : [Node.js](https://nodejs.org) (version 20 ou plus récente).

```bash
npm install       # installe les dépendances (une seule fois)
npm run dev       # lance un serveur de test local, avec rechargement automatique
npm run build     # construit le site final dans le dossier dist/
npm run preview   # prévisualise le contenu de dist/ tel qu'il sera en ligne
```

### Le script de migration initiale

Le fichier `scripts/migrer-donnees.mjs` a servi **une seule fois**, au tout
début du projet, à transformer le fichier source
`guides-jujitsu-donnees-illustrees.json` (qui contient les photos encodées en
base64) en :

- `public/data.json` : les données, sans les photos (fichier léger) ;
- `public/images/*.webp` : chaque photo extraite en fichier séparé.

Il ne doit **pas** être relancé pour les mises à jour de contenu du
quotidien : celles-ci passent uniquement par le mode administrateur de
l'application (section 3 et 4). Le fichier source original n'est jamais
modifié par ce script — il reste une sauvegarde de référence.

### Changer l'icône de l'application

1. Modifie `scripts/icone-source.svg` (ou remplace-le par ton propre logo).
2. Lance `node scripts/generer-icones.mjs` : les icônes PNG dans
   `public/icons/` et le favicon sont régénérés automatiquement.

### Choix techniques (et pourquoi)

| Choix | Justification |
|---|---|
| React + Vite | Interface réactive, temps de construction très rapide, largement documenté. |
| Aucun serveur / base de données | Hébergement 100 % gratuit sur GitHub Pages, aucune maintenance de serveur. |
| Brouillon admin en IndexedDB | Un site statique ne peut pas écrire de fichiers : les modifications de l'enseignant sont conservées sur son appareil jusqu'à publication manuelle (ZIP → GitHub). |
| Images converties en WebP | Fichiers 2 à 3 fois plus légers qu'en JPEG à qualité équivalente : chargement plus rapide, notamment en 4G. |
| `HashRouter` (adresses en `#/...`) | Fonctionne sans configuration serveur particulière sur GitHub Pages, quel que soit le nom du dépôt. |
| Service worker (vite-plugin-pwa) | Consultation hors-ligne complète après une première visite. |

---

*Développé pour l'École de Jujitsu Self Défense Merville.*

---

## Vues et vidéos des techniques

- Chaque fiche peut contenir plusieurs vues légendées. La légende est enregistrée dans `legendes`, et l'image affichée sur la carte dans `vignette` (sinon c'est la première image).
- En admin, le bouton « ← » sous une photo la fait avancer d'un rang.
- La vidéo YouTube se lit directement dans la fiche. Certaines chaînes interdisent cette lecture : le lien « Ouvrir sur YouTube » fonctionne alors.
- Si un ancien brouillon est resté sur ton appareil, un bandeau jaune te propose d'afficher la nouvelle version en ligne.
