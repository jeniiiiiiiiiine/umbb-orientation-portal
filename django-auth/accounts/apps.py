import os
from django.apps import AppConfig


class AccountsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "accounts"

    def ready(self):
        if os.environ.get("RUN_MAIN") == "true" or os.environ.get("CONSUL_HOST"):
            from auth_project.consul_registry import register_service_with_consul
            register_service_with_consul(
                service_name="django-auth",
                service_port=int(os.environ.get("SERVICE_PORT", "4001")),
                tags=[
                    "traefik.enable=true",
                    "traefik.http.routers.umbb-auth.rule=PathPrefix(`/api/auth`)",
                    "traefik.http.routers.umbb-auth.entrypoints=web",
                    "traefik.http.routers.umbb-auth.priority=20",
                ],
                health_path="/health",
            )
