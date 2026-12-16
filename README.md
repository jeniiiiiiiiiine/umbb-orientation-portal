# UMBB Orientation Portal — Full-Django Microservices Pipeline (WAMS 2026)

Architecture microservices **100 % Django** (Backend + Frontend) conforme à l'ensemble des exigences du cahier des charges **WAMS (ING4-GL, Semestre 7)** :

| Exigence WAMS | Composant Implémenté (Full Django) | Port / Accès |
| :--- | :--- | :--- |
| **2.1 Application REST métier** | `django-api` (Django + DRF : Facultés, Départements, Spécialités, Modules + Swagger) | Via Traefik `http://localhost/api/` (Direct : `:4000`) |
| **2.2 Service d'authentification** | `django-auth` (Django + SimpleJWT + création multi-admins `POST /api/auth/admins/`) | Via Traefik `http://localhost/api/auth/` (Direct : `:4001`) |
| **2.3 Application UI/UX (Django)** | `ui-service` (Application Django + Gunicorn servant templates & statiques : `index`, `faculties`, `faculty`, `campus`, `faq`, `admin`) | Via Traefik `http://localhost/` (Direct : `:8080`) |
| **2.4 Communication asynchrone** | `rabbitmq` + `django-worker` (file durable `umbb_catalog_events`) | RabbitMQ UI : `http://localhost:15672` |
| **2.5 Service Registry / Discovery** | `consul` (auto-enregistrement + healthchecks `/health` sur chaque microservice Django) | Consul UI : `http://localhost:8500` |
| **2.6 Reverse Proxy / Load Balancer** | `traefik` (routage dynamique connecté au Consul Catalog) | Gateway : `http://localhost:80` / Dashboard : `:8081` |
| **2.7 Déploiement multi-serveurs** | 5 fichiers Compose modulaires dans `deploy/multi-server/` | Voir `deploy/multi-server/DEPLOY_MULTI_SERVER.md` |

## Démarrage rapide avec Docker (Pipeline WAMS complet)

```bash
docker compose up -d --build
```

Accès unifié via **Traefik** :
- **Portail Étudiant (Django UI) :** `http://localhost/index.html`
- **Carte des Campus :** `http://localhost/campus.html`
- **FAQ & Assistant Chatbot :** `http://localhost/faq.html`
- **Console Admin (CRUD + Création d'admins) :** `http://localhost/admin.html` (`admin` / `Strong#UMBB#2026$Secret!`)
- **Documentation Swagger API :** `http://localhost/api/docs/`
- **Consul Service Registry :** `http://localhost:8500`
- **Traefik Dashboard :** `http://localhost:8081`
- **RabbitMQ Management :** `http://localhost:15672` (`guest` / `guest`)

## Démarrage rapide sous Windows (Sans Docker — 100 % Django)

1. Double-cliquez sur **`1-INSTALL-windows.bat`**
2. Double-cliquez sur **`2-START-windows.bat`** (démarre `django-auth` sur `:4001`, `django-api` sur `:4000`, et `ui-service` Django sur `:8080`).
