## Job Aggregator



###  Architecture & Stack Technique

Le projet est entièrement conteneurisé et structuré en microservices :

- **Frontend** : React.js (Vite) - Interface dynamique, réutilisable et accessible.

- **Backend API** : Node.js (Express) - Gestion des flux de données et des requêtes métiers.

- **Base de Données** : MySQL 8 - Persistance relationnelle des utilisateurs et des offres.

- **Module IA (Smart Audit)** : Python 3 (`scikit-learn`, `pandas`) - Pipeline de classification multi-labels utilisant un modèle Random Forest léger (< 500 Mo) pour le diagnostic de CV.



### Prérequis et Installation par Plateforme



#### Windows

1. **Docker** : Installez [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Activer le backend WSL 2).

2. **Python 3** : Téléchargez l'installateur sur [python.org](https://www.python.org/) (Cochez absolument la case *"Add Python.exe to PATH"*).

3. Via terminal PowerShell (Admin) :


```powershell (windows)

   winget install Docker.DockerDesktop

   winget install Python.Python.3.11

```
**Homebrew** : Installez Homebrew puis exécutez dans le terminal

### MacOS

```
brew install --cask docker

brew install python
```

### Linux (Debian/Ubuntu - apt)

```

sudo apt update

sudo apt install -y docker.io docker-compose python3 python3-pip python3-venv

sudo usermod -aG docker $USER

newgrp docker
```


### Linux (Arch Linux / Manjaro - pacman)

```
sudo pacman -Syu docker docker-compose python python-pip

sudo systemctl start docker.service

sudo systemctl enable docker.service

sudo usermod -aG docker $USER

newgrp docker
```


### Configuration de l'Environnement (.env)

#### Créez un fichier .env à la racine du projet en y ajoutant les informations nécessaires :

```
PORT=
FRONTEND_PORT=



ADMIN_NAME=
ADMIN_REAL_NAME=
ADMIN_USAGE_NAME=
ADMIN_EMAIL=
ADMIN_PASSWORD=




MYSQL_HOST=
MYSQL_PORT=
MYSQL_USER=
MYSQL_PASSWORD=
MYSQL_DATABASE=
MYSQL_ROOT=

JWT_SECRET=

COUNT=
RANDOM=

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=

API_KEY=
API_URL=

INTERNAL_API_KEY=

LLM_BASE_URL=
LLM_API_KEY=


Principaux URL,
FRONTEND_URL=
BACKEND_URL=
VITE_BACKEND_URL=
BACKEND_URL_LANGUAGE=




LIBRETRANSLATE_URL=
LIBRETRANSLATE_APIKEY=
```

### Lancement de l'Application :

```
docker-compose up --build -d
```




### Entraînement du Module IA :

```
python3 -m venv .venv

source .venv/bin/activate # ou .\\.venv\\Scripts\\Activate.ps1 sous Windows

pip install scikit-learn pandas joblib mysql-connector-python python-dotenv

python3 bot.py
```
