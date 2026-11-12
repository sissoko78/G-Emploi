# Cahier des charges — Application de gestion des salariés

**Client :** _[Nom du client]_
**Prestataire :** _[Votre nom]_
**Version :** 1.0 — Novembre 2026

---

## 1. Contexte et objectif

Le client dirige **plusieurs entreprises** et emploie du personnel dans chacune d'elles. Il n'a aujourd'hui aucun outil centralisé pour :

- consigner tous ses employés au même endroit ;
- savoir **combien il doit à chaque salarié** à la fin du mois ;
- suivre **ce qu'il a déjà versé** (salaires, acomptes, avances).

**Objectif :** fournir une application simple, rapide à prendre en main, utilisable sur téléphone comme sur ordinateur, qui donne à tout moment la situation financière de chaque employé et de chaque entreprise.

## 2. Périmètre

### Inclus (MVP)
- Gestion de plusieurs entreprises
- Gestion des employés
- Enregistrement des paiements
- Primes, retenues et avances
- Calcul automatique du solde mensuel
- Tableau de bord et filtres
- Authentification sécurisée

### Hors périmètre (options possibles, devis séparé)
- Bulletins de paie officiels et déclarations sociales (CNPS, INPS, impôts)
- Gestion des congés et des présences
- Paiement automatique via Mobile Money (intégration API)
- Application native Android/iOS publiée sur les stores

## 3. Utilisateurs et rôles

| Rôle | Droits |
|---|---|
| **Propriétaire** (le client) | Accès total : toutes les entreprises, tous les employés, paiements, rapports, gestion des utilisateurs |
| **Gérant** _(option, à confirmer)_ | Accès limité à son ou ses entreprises : consulter les employés, saisir des paiements |

## 4. Fonctionnalités détaillées

### 4.1 Authentification
- Connexion par e-mail et mot de passe (Firebase Authentication)
- Réinitialisation du mot de passe
- Déconnexion automatique après inactivité (optionnel)

### 4.2 Gestion des entreprises
- Créer, modifier, archiver une entreprise
- Champs : nom, secteur d'activité, adresse, téléphone
- Vue détaillée : nombre d'employés, total dû, total versé, reste à payer

### 4.3 Gestion des employés
- Créer, modifier, désactiver un employé (pas de suppression définitive pour conserver l'historique)
- Champs : nom complet, téléphone, poste, entreprise de rattachement, salaire mensuel de base, date d'embauche, statut (actif / inactif), note libre
- Recherche par nom, filtre par entreprise et par statut
- Fiche employé : informations, historique des paiements, solde du mois en cours

### 4.4 Paiements
- Enregistrer un versement : employé, montant, date, **mois concerné**, mode (espèces, Orange Money, Moov Money, virement, autre), note
- Modifier ou annuler un paiement (avec trace de la modification)
- Un employé peut recevoir plusieurs paiements dans le même mois (acomptes)

### 4.5 Primes, retenues et avances
- Ajouter un ajustement sur un mois donné : **prime**, **retenue** ou **avance**
- Champs : type, montant, mois, motif
- L'ajustement est pris en compte automatiquement dans le calcul du solde

### 4.6 Calcul du solde mensuel
Pour chaque employé et chaque mois :

```
Net dû = salaire de base + primes − retenues
Reste à payer = Net dû − total des paiements du mois
```

- Le solde est **toujours recalculé** à partir des données, jamais saisi à la main
- Statut visuel : **Soldé** (reste = 0), **Partiel** (0 < versé < dû), **Impayé** (versé = 0), **Trop-perçu** (versé > dû)
- Option : report du reste à payer sur le mois suivant

### 4.7 Tableau de bord
- Sélecteur de mois
- Indicateurs : total dû, total versé, reste à payer, nombre d'employés impayés
- Vue globale (toutes entreprises) et vue par entreprise
- Liste des employés avec leur statut de paiement du mois

### 4.8 Exports _(recommandé)_
- Récapitulatif mensuel par entreprise (PDF ou CSV)
- Relevé individuel d'un employé (PDF)

## 5. Exigences non fonctionnelles

- **Mobile first** : interface pensée d'abord pour le téléphone, responsive sur tablette et ordinateur
- **PWA** : installable sur l'écran d'accueil du téléphone
- **Performance** : pages chargées en moins de 3 secondes sur connexion 4G moyenne
- **Connexion instable** : consultation des données déjà chargées possible hors ligne (cache Firestore)
- **Langue** : français
- **Devise** : franc CFA (XOF), affichage avec séparateur de milliers (ex. 150 000 FCFA)
- **Sécurité** : données accessibles uniquement après authentification, règles de sécurité Firestore par rôle, HTTPS
- **Sauvegarde** : export périodique de la base (manuel ou planifié)

## 6. Architecture technique

| Couche | Technologie |
|---|---|
| Front-end | **Next.js** (React) + Tailwind CSS |
| Authentification | Firebase Authentication |
| Base de données | Cloud Firestore |
| Hébergement | Vercel ou Firebase Hosting |
| Export PDF | Bibliothèque côté client (ex. jsPDF / react-pdf) |

### Modèle de données (Firestore)

```
users/{userId}
  nom, email, role, entreprisesAutorisees[]

entreprises/{entrepriseId}
  nom, secteur, adresse, telephone, archivee

employes/{employeId}
  entrepriseId, nom, telephone, poste,
  salaireBase, dateEmbauche, actif, note

paiements/{paiementId}
  employeId, entrepriseId, montant, date,
  moisConcerne ("2026-11"), mode, note, creePar

ajustements/{ajustementId}
  employeId, entrepriseId, moisConcerne,
  type ("prime" | "retenue" | "avance"), montant, motif
```

> Les documents `paiements` et `ajustements` portent aussi `entrepriseId` pour faciliter les totaux par entreprise et les règles de sécurité.

## 7. Écrans principaux

1. Connexion
2. Tableau de bord (vue globale + sélecteur de mois)
3. Liste des entreprises → détail d'une entreprise
4. Liste des employés (recherche + filtres)
5. Fiche employé (solde du mois, historique)
6. Formulaire de paiement
7. Formulaire de prime / retenue / avance
8. Exports et paramètres

## 8. Planning prévisionnel

| Phase | Contenu | Durée estimée |
|---|---|---|
| 1 | Cadrage, maquettes, validation client | 3 jours |
| 2 | Authentification, entreprises, employés | 4 jours |
| 3 | Paiements, ajustements, calcul des soldes | 5 jours |
| 4 | Tableau de bord, exports | 3 jours |
| 5 | Tests, corrections, mise en ligne, formation | 3 jours |
| **Total** | | **≈ 18 jours ouvrés** |

_Durées indicatives, à ajuster selon le périmètre final._

## 9. Livrables

- Application web/PWA déployée en production
- Code source (dépôt Git)
- Guide d'utilisation court (PDF)
- Une séance de prise en main avec le client

## 10. Conditions et hypothèses

- Le client fournit la liste initiale des entreprises et des employés (nom, poste, salaire)
- Les règles de calcul se limitent à : salaire de base + primes − retenues − paiements
- Toute fonctionnalité hors périmètre fait l'objet d'un avenant
- Maintenance et hébergement : _[à définir : inclus X mois / forfait mensuel]_

## 11. Validation

| | Nom | Date | Signature |
|---|---|---|---|
| **Client** | | | |
| **Prestataire** | | | |
