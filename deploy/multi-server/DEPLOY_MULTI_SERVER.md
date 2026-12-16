# Guide de Déploiement Multi-Serveurs (Section 2.7 & Section 5 WAMS)

## Répartition des 5 Serveurs

| Serveur | Rôle | IP Exemple | Fichier Compose |
| :--- | :--- | :--- | :--- |
| **Serveur 1 (Infra)** | Consul + RabbitMQ + Traefik | `192.168.1.10` | `docker-compose.infra.yml` |
| **Serveur 2 (Auth)** | `django-auth` (JWT) | `192.168.1.11` | `docker-compose.auth.yml` |
| **Serveur 3 (API)** | `django-api` (REST CRUD) | `192.168.1.12` | `docker-compose.api.yml` |
| **Serveur 4 (Worker)** | `django-worker` (RabbitMQ) | `192.168.1.13` | `docker-compose.worker.yml` |
| **Serveur 5 (UI)** | `ui-service` (Frontend Web) | `192.168.1.14` | `docker-compose.ui.yml` |

## Étapes de Déploiement (conformes à la Section 5)

1. **Préparation des serveurs :** Copier le dépôt sur chaque machine et copier `.env.example` vers `.env` en renseignant les vraies adresses IP.
2. **Démarrage du broker + registry + reverse proxy (Serveur 1) :**
   ```bash
   docker compose --env-file .env -f docker-compose.infra.yml up -d
   ```
3. **Déploiement des microservices (Serveurs 2, 3, 4, 5) :**
   - Serveur 2 : `docker compose --env-file .env -f docker-compose.auth.yml up -d --build`
   - Serveur 3 : `docker compose --env-file .env -f docker-compose.api.yml up -d --build`
   - Serveur 4 : `docker compose --env-file .env -f docker-compose.worker.yml up -d --build`
   - Serveur 5 : `docker compose --env-file .env -f docker-compose.ui.yml up -d --build`
4. **Vérification du routage dynamique et de la découverte :**
   - Consul UI : `http://<SERVER_INFRA_IP>:8500` (vérifier que les 4 services sont `passing` avec leurs IPs distinctes).
   - Traefik Dashboard : `http://<SERVER_INFRA_IP>:8081` (vérifier les routeurs `umbb-auth`, `umbb-api`, `umbb-ui`).
   - Application unifiée : `http://<SERVER_INFRA_IP>/index.html`.
5. **Test de la communication asynchrone :**
   - Créer ou modifier une faculté/spécialité dans `admin.html` (`http://<SERVER_INFRA_IP>/admin.html`), puis vérifier les logs du Worker sur le Serveur 4 (`docker logs -f ...`) et l'interface RabbitMQ (`http://<SERVER_INFRA_IP>:15672`).
