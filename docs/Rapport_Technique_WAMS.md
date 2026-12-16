# Rapport Technique — Projet WAMS (ING4-GL, Semestre 7)
## Plateforme Microservices d'Orientation Universitaire (UMBB)

**Université M'Hamed Bougara de Boumerdès (UMBB) — Faculté des Sciences — Département d'Informatique**

---

## 1. Contexte et Objectifs
* **Problématique :** Centraliser l'offre de formation de l'UMBB (facultés, départements, spécialités, modules et coefficients) et offrir aux nouveaux bacheliers un assistant interactif d'orientation, tout en permettant aux administrateurs de gérer dynamiquement le catalogue.
* **Utilisateurs cibles :** Nouveaux bacheliers / étudiants (consultation publique, recherche, simulation d'orientation) et administrateurs pédagogiques (opérations CRUD sécurisées).
* **Justification du domaine applicatif :** Architecture distribuée permettant de découpler la consultation publique à fort trafic (catalogue et UI) de l'administration sécurisée et des traitements asynchrones (audit, notifications, indexation).

## 2. Architecture Microservices
Le système repose sur une architecture microservices complète orchestrée autour de 7 briques techniques :
1. **`ui-service` (Nginx + HTML5/CSS3/JS)** : Interface web responsive consommant les API via le reverse proxy Traefik.
2. **`django-auth` (Django + DRF + SimpleJWT)** : Microservice dédié à l'authentification, générant des jetons JWT signés (`HS256`) contenant les rôles (`is_superuser`, `is_staff`).
3. **`django-api` (Django + DRF + drf-spectacular)** : Microservice métier exposant les endpoints RESTful CRUD (`/api/faculties/`, `/api/departments/`, `/api/specialties/`, `/api/modules/`) et la validation JWT sans état.
4. **`django-worker` (Python + Pika)** : Microservice consommateur traitant de manière asynchrone les événements métier publiés lors des mutations du catalogue.
5. **RabbitMQ (`rabbitmq:3.13-management`)** : Broker de messages garantissant la communication asynchrone découplée via la file durable `umbb_catalog_events`.
6. **HashiCorp Consul (`consul:1.19`)** : Registre de services et mécanisme de découverte dynamique avec vérification périodique de santé (`HTTP /health` toutes les 10 secondes).
7. **Traefik (`traefik:v3.1`)** : Reverse proxy et load balancer dynamique connecté au catalogue Consul (`consulCatalog`), exposant un point d'entrée unique (`:80`) et répartissant la charge entre les instances.

## 3. Flux Principaux
1. **Authentification :** L'administrateur se connecte depuis `admin.html` (`POST /api/auth/login/`). Traefik route la requête vers `django-auth`, qui retourne un token `access` JWT.
2. **Requêtes Métiers & Sécurité :** L'UI envoie le header `Authorization: Bearer <token>` sur `POST/PATCH/DELETE /api/...`. Traefik route vers `django-api`, qui vérifie localement la signature JWT et les permissions administrateur.
3. **Traitement Asynchrone :** À chaque création, modification ou suppression, `django-api` publie un événement JSON dans RabbitMQ (`umbb_catalog_events`). `django-worker` consomme le message en arrière-plan sans bloquer la réponse HTTP.
4. **Load Balancing :** En déployant plusieurs réplicas (`docker compose up -d --scale django-api=2`), chaque instance s'enregistre dans Consul et Traefik répartit automatiquement les requêtes HTTP en Round-Robin.

## 4. Guide de Déploiement Multi-Serveurs
Voir le guide détaillé dans `deploy/multi-server/DEPLOY_MULTI_SERVER.md` et les fichiers `docker-compose.*.yml` dédiés à chacun des 5 serveurs.

## 5. Preuves de Déploiement & Tests (À compléter avec vos captures d'écran)
* *[Insérer capture 1 : Dashboard Consul montrant les 4 microservices enregistrés sur leurs adresses IP distinctes]*
* *[Insérer capture 2 : Dashboard Traefik montrant les routeurs et services découverts dynamiquement]*
* *[Insérer capture 3 : Interface RabbitMQ Management et logs du Worker consommant un événement]*
* *[Insérer capture 4 : Démonstration UI (`index.html`, `faculty.html`, `admin.html`)]*
