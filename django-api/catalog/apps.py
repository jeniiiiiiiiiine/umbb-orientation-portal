import os
from django.apps import AppConfig


class CatalogConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "catalog"

    def ready(self):
        if os.environ.get("RUN_MAIN") == "true" or os.environ.get("CONSUL_HOST"):
            from api_project.consul_registry import register_service_with_consul
            register_service_with_consul(
                service_name="django-api",
                service_port=int(os.environ.get("SERVICE_PORT", "4000")),
                tags=[
                    "traefik.enable=true",
                    "traefik.http.routers.umbb-api.rule=PathPrefix(`/api`)",
                    "traefik.http.routers.umbb-api.entrypoints=web",
                    "traefik.http.routers.umbb-api.priority=10",
                ],
                health_path="/health",
            )
