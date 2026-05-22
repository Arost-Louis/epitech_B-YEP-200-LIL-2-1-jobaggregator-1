<div align="center">

# Job Aggregator

**Plateforme d'agrégation d'offres d'emploi et de stage, propulsée par l'IA**

[![Production](https://img.shields.io/badge/Production-job--epi.tsora.fr-2563eb?style=for-the-badge&logo=vercel)](https://job-epi.tsora.fr/)
[![Epitech](https://img.shields.io/badge/Epitech-B--YEP--200-003366?style=for-the-badge)](https://www.epitech.eu/)
[![WeLoveDevs](https://img.shields.io/badge/Powered%20by-WeLoveDevs-FF4B4B?style=for-the-badge)](https://welovedevs.com/)

[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## Table des matières

- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Stack technique](#stack-technique)
- [Services Docker](#services-docker)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration `.env`](#configuration-env)
- [Lancement](#lancement)
- [Import des offres](#import-des-offres)
- [Tests](#tests)
- [CI/CD](#cicd)
- [Modèle IA](#modèle-ia)
- [Sécurité](#sécurité)
- [Accessibilité](#accessibilité)
- [Structure du projet](#structure-du-projet)
- [API Reference](#api-reference)
- [Base de données](#base-de-données)

---

## Aperçu

**Job Aggregator** est une plateforme fullstack de recherche d'emploi qui agrège automatiquement les offres depuis l'API **WeLoveDevs**, les normalise, les traduit si nécessaire, et les expose via une interface moderne et accessible.

Le projet intègre deux features d'intelligence artificielle embarquées :
- **Smart Audit Tips** — un modèle Random Forest local qui analyse une offre et génère des conseils personnalisés pour optimiser son CV
- **Chatbot IA** — un assistant conversationnel qui interprète les intentions de recherche de l'utilisateur et filtre les offres intelligemment

> **Site en production :** [https://job-epi.tsora.fr/](https://job-epi.tsora.fr/)

---

## Fonctionnalités

### Pour les utilisateurs
- Inscription, connexion et vérification par email
- Réinitialisation de mot de passe sécurisée
- Recherche et filtrage avancé des offres (salaire, expérience, télétravail, type de contrat, compétences…)
- Page de détail d'offre complète (titre, entreprise, localisation, contrat, date, description, salaire)
- Gestion des offres favorites
- **Chatbot IA** : posez vos questions en langage naturel (`"je cherche du React à Paris en remote"`)
- **Smart Audit Tips** : recevez des conseils IA pour chaque offre (portfolio, certifications, soft skills…)
- Résumé IA des offres longues

### Pour les administrateurs
- Interface d'administration dédiée
- Gestion des utilisateurs (suppression, changement de rôle)
- Modération des offres
- Déclenchement manuel de l'import WeLoveDevs

### Plateforme
- Import automatique et normalisé depuis l'API WeLoveDevs
- Traduction automatique des offres non francophones (LibreTranslate)
- Détection de langue (franc)
- Purge automatique des offres invalides (placeholders, descriptions vides…)

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                    FRONTEND  React + Vite                        │
│                    https://job-epi.tsora.fr                      │
└────────────────────────────┬─────────────────────────────────────┘
                             │ HTTP / Axios
┌────────────────────────────▼─────────────────────────────────────┐
│                    BACKEND API  Express.js                       │
│  /jobs  /register  /login  /admin  /chatbot  /verify-email       │
└──────────┬──────────────────┬────────────────┬───────────────────┘
           │                  │                │
    ┌──────▼──────┐  ┌────────▼────────┐  ┌───▼────────────────┐
    │   MySQL 8   │  │ LibreTranslate  │  │   LLM  (local)     │
    │  Port 3306  │  │   Port 5000     │  │   Port 4242        │
    └─────────────┘  └─────────────────┘  └────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    SERVICES IA  Python Flask                     │
│                                                                  │
│  Smart Audit Tips  (Port 5001)      Résumé Service (Port 5005)  │
│  Random Forest  ·  7.6 MB           LLM + cache fichier         │
│  smart_audit_model.pkl              job/{id}.txt                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Stack technique

| Couche | Technologies |
|--------|-------------|
| **Frontend** | React 18, TypeScript 5.3, Vite 5, Tailwind CSS 4, DaisyUI 5, Axios, React Router 6 |
| **Backend** | Node.js 22, Express 4, JWT (jsonwebtoken), bcryptjs, express-rate-limit, mysql2 |
| **Base de données** | MySQL 8 (UTF8MB4) |
| **IA / ML** | Python 3.12, scikit-learn, joblib, pandas, Flask, flask-cors |
| **Traduction** | LibreTranslate (self-hosted), franc-min (détection langue) |
| **Email** | Nodemailer, Brevo |
| **CI/CD** | GitHub Actions (self-hosted runners) |
| **Conteneurs** | Docker, Docker Compose |
| **Tests** | Jest 29, Supertest 7 |

---

## Services Docker

Le projet tourne avec **6 services** orchestrés par Docker Compose.

| Service | Image / Build | Port | Rôle |
|---------|--------------|------|------|
| `database` | `mysql:8` | 3306 | Base de données relationnelle |
| `backend` | `./Site/backend/Dockerfile-backend` | `${PORT}` | API REST Express |
| `frontend` | `./Site/frontend/Dockerfile-frontend` | `${FRONTEND_PORT}` | SPA React/Vite |
| `libretranslate` | `libretranslate/libretranslate` | 5000 | Traduction multi-langues self-hosted |
| `ai-tips-service` | `./Site/backend/ai/Dockerfile.tips` | 5001 | Smart Audit Tips (RandomForest) |
| `resum-service` | `./Site/backend/ai/Dockerfile.resum` | 5005 | Résumés IA (Flask + LLM) |

---

## Prérequis

- [Docker](https://www.docker.com/products/docker-desktop/) >= 24
- [Docker Compose](https://docs.docker.com/compose/) >= 2.20
- Python 3.12+ *(uniquement pour réentraîner le modèle IA)*

### Installation Docker par OS

<details>
<summary><b>Windows</b></summary>

```powershell
winget install Docker.DockerDesktop
```

> Activer le backend **WSL 2** dans les paramètres Docker Desktop.

</details>

<details>
<summary><b>macOS</b></summary>

```bash
brew install --cask docker
```

</details>

<details>
<summary><b>Linux — Debian / Ubuntu</b></summary>

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
newgrp docker
```

</details>

<details>
<summary><b>Linux — Arch / Manjaro</b></summary>

```bash
sudo pacman -Syu docker docker-compose
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
newgrp docker
```

</details>

---

## Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/EpitechBachelorPromo2028/B-YEP-200-LIL-2-1-jobaggregator-1.git
cd B-YEP-200-LIL-2-1-jobaggregator-1

# 2. Créer et configurer le fichier d'environnement
cp .env.example .env
# Remplir les valeurs dans .env (voir section suivante)
```

---

## Configuration `.env`

Créez un fichier `.env` à la **racine du projet** avec les variables suivantes :

```env
# ─── PORTS ───────────────────────────────────────────────────────
PORT=3000
FRONTEND_PORT=5173

# ─── COMPTE ADMINISTRATEUR INITIAL ───────────────────────────────
ADMIN_NAME=admin
ADMIN_REAL_NAME=Admin User
ADMIN_USAGE_NAME=Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=MotDePasseSecure1!

# ─── BASE DE DONNÉES MySQL ────────────────────────────────────────
MYSQL_HOST=database
MYSQL_PORT=3306
MYSQL_USER=jobuser
MYSQL_PASSWORD=jobpass123
MYSQL_DATABASE=JobAggregator
MYSQL_ROOT=rootpass123

# ─── SÉCURITÉ JWT ─────────────────────────────────────────────────
JWT_SECRET=une_cle_secrete_tres_longue_et_aleatoire
INTERNAL_API_KEY=cle_interne_services_ia

# ─── HACHAGE (bcrypt) ─────────────────────────────────────────────
COUNT=10
RANDOM=32

# ─── EMAILS (SMTP) ────────────────────────────────────────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre.email@gmail.com
SMTP_PASS=mot_de_passe_application_gmail
SMTP_FROM=noreply@job-aggregator.fr

# ─── WELOVEDEFS API ───────────────────────────────────────────────
# Clé disponible sur https://epi-api.welovedevs.com/ask-for-api-key/
API_KEY=votre_cle_welovedevs
API_URL=https://epi-api.welovedevs.com

# ─── LLM LOCAL (Chatbot + Résumés) ───────────────────────────────
# Compatible LM Studio ou tout serveur OpenAI-compatible
LLM_BASE_URL=http://host.docker.internal:4242
LLM_API_KEY=sk-votre-cle-llm
LLM_MODEL=nom-du-modele-local

# ─── URLS ─────────────────────────────────────────────────────────
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:3000
VITE_BACKEND_URL=http://localhost:3000
BACKEND_URL_LANGUAGE=http://libretranslate:5000

# ─── LIBRETRANSLATE ───────────────────────────────────────────────
LIBRETRANSLATE_URL=http://libretranslate:5000
LIBRETRANSLATE_APIKEY=

# ─── CONFIGURATION IA ────────────────────────────────────────────
TRANSLATION_BATCH_SIZE=1
TOP_K=10
```

> **Note :** Pour le LLM local (chatbot et résumés), le projet est compatible avec [LM Studio](https://lmstudio.ai/) en mode serveur local. Tout serveur respectant l'interface OpenAI (`/v1/chat/completions`) fonctionne.

---

## Lancement

```bash
# Construire et démarrer tous les services
docker compose up --build -d

# Vérifier que tous les services sont actifs
docker compose ps

# Suivre les logs en temps réel
docker compose logs -f

# Logs d'un service spécifique
docker compose logs -f backend
docker compose logs -f ai-tips-service

# Arrêter
docker compose down
```

Une fois démarré :

| Interface | URL |
|-----------|-----|
| Application | http://localhost:5173 |
| API Backend | http://localhost:3000 |
| LibreTranslate | http://localhost:5000 |

> **Premier démarrage :** LibreTranslate télécharge ses modèles de langue au premier lancement. Patientez ~2 minutes avant que le service soit opérationnel (healthcheck configuré : 20 tentatives).

---

## Import des offres

L'import depuis l'API WeLoveDevs s'exécute **automatiquement au démarrage** du backend via le script de startup.

Pour le déclencher **manuellement** :

```bash
# Via le conteneur backend
docker compose exec backend node import_jobs.js

# En développement local (hors Docker)
cd Site/backend
node import_jobs.js
```

Le pipeline d'import inclut :
1. Récupération paginée depuis l'API WeLoveDevs (respectant le rate limit de 1 req/s)
2. Validation et rejet des offres incomplètes (titres/descriptions vides ou templates)
3. Nettoyage du texte (suppression d'entités HTML, caractères parasites)
4. Détection automatique de la langue (franc)
5. Traduction en français si nécessaire (LibreTranslate)
6. Purge des offres invalides existantes en base
7. Insertion normalisée (offre + détails + compétences + entreprise + analytics)

---

## Tests

```bash
# Depuis la racine
cd Site/backend

# Installer les dépendances de développement
npm ci

# Lancer tous les tests
npm test

# Avec couverture de code
npm test -- --coverage
```

### Couverture actuelle

| Fichier de test | Périmètre couvert |
|-----------------|-------------------|
| `tests/routes/jobs.test.js` | `GET /jobs` (pagination, filtres, erreurs 500), `GET /jobs/:id` (200/404), favoris (201/409/200/404), route interne |
| `tests/middleware/auth.test.js` | `auth()` 401/400/blacklist, `adminAuth()` 403/✓, `internalAuth()` 403/✓ |

---

## CI/CD

Le projet utilise **GitHub Actions** avec des runners **self-hosted**.

### Workflows

| Workflow | Déclencheur | Étapes |
|----------|-------------|--------|
| `ci.yml` | Push & PR sur `main` | `npm ci` → lint → tests Jest |
| `deploy.yml` | Push sur `production` | SSH → `git pull` → `docker compose up --build` |

> Tous les workflows spécifient `runs-on: self-hosted` conformément aux exigences du sujet.

### Pipeline CI (`ci.yml`)

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: self-hosted
    steps:
      - Checkout
      - Setup Node 20
      - npm ci (Site/backend)
      - npm run lint --if-present
      - npm test (avec JWT_SECRET + INTERNAL_API_KEY)
```

### Déploiement continu (`deploy.yml`)

```yaml
on:
  push:
    branches: [production]

jobs:
  deploy:
    runs-on: self-hosted
    steps:
      - SSH vers le serveur de production
      - git pull origin production
      - docker compose down
      - Injection APP_VERSION (git short SHA)
      - docker compose up --build -d
```

---

## Modèle IA

### Smart Audit Tips (Port 5001)

Le modèle est un pipeline **scikit-learn** embarqué :

```
TfidfVectorizer (max_features=2000)
        ↓
RandomForestClassifier (n_estimators=100)
        ↓
Classification multi-labels → Conseils personnalisés
```

| Label | Condition d'activation | Conseil généré |
|-------|------------------------|----------------|
| `Tip_Portfolio` | Offre junior / alternance | Ajoutez vos projets GitHub |
| `Tip_Certifs` | Offre senior / cloud | Certifications AWS, Azure recommandées |
| `Tip_SoftSkills` | Environnement agile / équipe | Valorisez la communication |
| `Tip_Remote` | Télétravail complet | Mettez en avant votre autonomie |

**Caractéristiques du modèle :**
- Taille sur disque : **7.6 MB** (bien sous la limite de 500 MB)
- Temps d'inférence : **< 1 seconde** par offre
- Chargé une seule fois au démarrage du conteneur via `joblib.load()`
- Pas d'entraînement au runtime

### Réentraîner le modèle

```bash
# Créer l'environnement virtuel
python3 -m venv .venv
source .venv/bin/activate          # Linux / macOS
# ou : .\.venv\Scripts\Activate.ps1  # Windows PowerShell

# Installer les dépendances
pip install scikit-learn pandas joblib mysql-connector-python python-dotenv

# Lancer l'entraînement (nécessite la DB active)
python3 Site/backend/ai/bot.py
```

Le nouveau modèle `smart_audit_model.pkl` est généré dans `Site/backend/ai/`. Relancez le conteneur `ai-tips-service` pour le charger.

### Chatbot IA (POST /chatbot)

Le chatbot combine analyse d'intention et filtrage base de données :

1. **Détection d'intention** via `filter.js` (25 intents : salary, remote, junior, backend, frontend, fullstack, internship…)
2. **Extraction de mots-clés tech** (50+ technologies : React, Python, Docker, Kubernetes, AWS…)
3. **Filtrage SQL** des offres correspondantes (TOP_K résultats)
4. **Génération de réponse** par le LLM local avec contexte des offres filtrées

Rate limit : **10 messages / minute** par IP.

---

## Sécurité

| Mesure | Implémentation |
|--------|---------------|
| Hachage des mots de passe | bcryptjs avec coût configurable (`COUNT` env) |
| Authentification | JWT Bearer avec blacklist de tokens (logout) |
| Rate limiting login | 3 tentatives / 5 secondes |
| Rate limiting register | 5 tentatives / heure |
| Rate limiting chatbot | 10 requêtes / minute |
| Protection injection SQL | Requêtes entièrement paramétrées (`?` placeholders) |
| Vérification email | Token unique, expiration 1h |
| Réinitialisation mot de passe | Token unique, expiration courte |
| Headers de sécurité | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection` |
| CORS | Restreint à `FRONTEND_URL` |
| Body limit | 10 KB (protection DoS) |
| Services internes | Header `x-internal-key` requis pour les services IA |

---

## Accessibilité

La plateforme vise la conformité **WCAG 2.1 Niveau AA** sur les flux principaux.

- Composants UI accessibles par défaut via **DaisyUI**
- Audit automatisé disponible dans `/Documents/accesibility/`
- Tests réalisés avec Lighthouse

---

## Structure du projet

```
.
├── .github/
│   └── workflows/
│       ├── ci.yml              # Tests automatiques (push/PR main)
│       └── deploy.yml          # Déploiement production
├── Documents/
│   ├── accesibility/           # Rapports d'audit WCAG
│   ├── Rapports-Pentest/       # Rapports de tests de sécurité
│   ├── Decisions.md            # Architecture Decision Records (ADRs)
│   └── Ethical_impact.md       # Analyse d'impact éthique IA
├── Site/
│   ├── backend/
│   │   ├── ai/
│   │   │   ├── serve_bot.py          # Service Smart Audit Tips (Flask)
│   │   │   ├── server_resum.py       # Service Résumés IA (Flask)
│   │   │   ├── bot.py                # Entraînement du modèle
│   │   │   ├── smart_audit_model.pkl # Modèle Random Forest (7.6 MB)
│   │   │   ├── Dockerfile.tips       # Image Smart Audit
│   │   │   └── Dockerfile.resum      # Image Résumés
│   │   ├── middleware/
│   │   │   └── auth.js               # auth(), adminAuth(), internalAuth()
│   │   ├── routes/
│   │   │   ├── job.js                # GET /jobs, POST /favorite…
│   │   │   ├── user.js               # POST /register, POST /login…
│   │   │   ├── admin.js              # GET/DELETE /admin/users, jobs
│   │   │   ├── chatbot.js            # POST /chatbot
│   │   │   └── facets.js             # GET /jobs/facets
│   │   ├── server/
│   │   │   ├── server.js             # Point d'entrée Express
│   │   │   ├── startup.sh            # Script d'init (import jobs)
│   │   │   └── wait-for.sh           # Attente MySQL avant démarrage
│   │   ├── tests/
│   │   │   ├── routes/jobs.test.js   # Tests routes jobs
│   │   │   └── middleware/auth.test.js
│   │   ├── db.js                     # Pool de connexions MySQL
│   │   ├── import_jobs.js            # Import + normalisation WeLoveDevs
│   │   ├── textUtils.js              # cleanText(), traduction, détection langue
│   │   ├── Dockerfile-backend
│   │   └── package.json
│   └── frontend/
│       ├── src/
│       │   ├── components/
│       │   │   ├── Chatbot.tsx        # Chatbot IA interactif
│       │   │   ├── FilterBar.tsx      # Filtres avancés
│       │   │   ├── SearchBar.tsx      # Barre de recherche
│       │   │   ├── Offer.tsx          # Carte offre (liste)
│       │   │   ├── Offer_Big.tsx      # Carte offre (détail)
│       │   │   ├── AITipsButton.tsx   # Bouton Smart Audit
│       │   │   └── header.tsx / Footer.tsx
│       │   ├── HomePage.tsx           # Dashboard principal
│       │   ├── OfferPage.tsx          # Page détail offre
│       │   ├── login.tsx / register.tsx
│       │   ├── AdminPage.tsx          # Interface admin
│       │   ├── Account.tsx            # Profil utilisateur
│       │   └── ForgotPassword.tsx / ResetPassword.tsx
│       ├── Dockerfile-frontend
│       └── package.json
├── docker-compose.yml
├── Job_Aggregator.sql            # Schéma de base de données complet
├── filter.js                     # Logique de filtrage chatbot (25 intents)
├── bot.js                        # Configuration chatbot
├── .env                          # Variables d'environnement (ne pas committer)
└── README.md
```

---

## API Reference

### Authentification

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| `POST` | `/register` | — | Création de compte (rate limit : 5/h) |
| `GET` | `/verify-email?token=` | — | Vérification email |
| `POST` | `/login` | — | Connexion, retourne JWT (rate limit : 3/5s) |
| `POST` | `/forgot-password` | — | Demande de réinitialisation |
| `POST` | `/reset-password` | — | Nouveau mot de passe |

### Offres

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| `GET` | `/jobs` | Optionnelle | Liste paginée avec filtres |
| `GET` | `/jobs/:id` | Optionnelle | Détail d'une offre |
| `GET` | `/jobs/favorites` | Requise | Offres favorites de l'utilisateur |
| `POST` | `/jobs/:id/favorite` | Requise | Ajouter aux favoris (201) |
| `DELETE` | `/jobs/:id/favorite` | Requise | Retirer des favoris |
| `GET` | `/jobs/facets` | Requise | Facettes dynamiques (professions, lieux, skills) |

#### Paramètres de filtrage `GET /jobs`

| Paramètre | Type | Description |
|-----------|------|-------------|
| `page` | number | Numéro de page (défaut : 1) |
| `limit` | number | Résultats par page (max : 100) |
| `search` | string | Recherche dans le titre |
| `location` | string | Filtrage par localisation |
| `contractTypes` | string | Type de contrat (CDI, CDD, freelance, alternance…) |
| `details.remotePolicy` | string | Télétravail (fulltime / partial / none) |
| `details.requiredExperience` | number | Expérience minimale (années) |
| `details.salary.min` | number | Salaire minimum |
| `details.salary.max` | number | Salaire maximum |
| `skillsList` | string | Compétences requises |
| `profession` | string | Domaine (algoliaKeyword) |
| `premium` | boolean | Offres premium uniquement |
| `Favoris` | boolean | Favoris uniquement (auth requise) |

### Chatbot

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| `POST` | `/chatbot` | — | Message IA (rate limit : 10/min) |

### Administration

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| `GET` | `/admin/users` | Admin | Liste des utilisateurs |
| `DELETE` | `/admin/users/:id` | Admin | Supprimer un utilisateur |
| `PUT` | `/admin/users/:id/role` | Admin | Modifier le rôle |
| `GET` | `/admin/jobs` | Admin | Liste des offres (modération) |
| `DELETE` | `/admin/jobs/:id` | Admin | Supprimer une offre |

---

## Base de données

Le schéma complet est dans `Job_Aggregator.sql`, initialisé automatiquement au premier démarrage de MySQL.

```
user
 ├── id (PK)
 ├── name, real_name, usage_name
 ├── email (UNIQUE)
 ├── password (bcrypt)
 ├── birthdate
 ├── email_verified, email_verify_token
 ├── reset_token
 └── created_at

role
 ├── user_id (FK → user.id)
 └── role ("admin" | NULL)

job_offer
 ├── id (PK)
 ├── globalId (UNIQUE — identifiant WeLoveDevs)
 ├── title, descriptionPreview
 ├── companyId, contractTypes
 ├── status, premium
 └── publishDate, createdAt, lastUpdate

job_offer_details        (FK → job_offer.id)
 ├── remotePolicy
 ├── requiredExperience
 ├── salaryMin, salaryMax, salaryCurrency, salaryRecurrence
 ├── locale
 └── daysPerWeek

job_offer_smallCompany   (FK → job_offer.id)
 ├── companyName, companyHandle
 ├── companyTypeExplicit
 └── sector

job_offer_skillList      (FK → job_offer.id)
 ├── name
 └── value

job_offer_analytics      (FK → job_offer.id)
 ├── visitsCount, applications
 ├── ctr, cta

fav_job_offer
 ├── id (PK)
 ├── job_offer_id (FK)
 └── user_id (FK)

token_blacklist
 ├── id (PK)
 ├── token
 └── expires_at
```

---

<div align="center">

**Projet réalisé dans le cadre du module B-YEP-200 — Epitech Lille**

En partenariat avec [WeLoveDevs](https://welovedevs.com/) · [epi-api.welovedevs.com](https://epi-api.welovedevs.com/)

</div>
