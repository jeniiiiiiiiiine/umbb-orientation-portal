from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def health_view(request):
    return JsonResponse({"status": "ok", "service": "django-auth", "port": 4001})

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health", health_view),
    path("health/", health_view),
    path("api/auth/", include("accounts.urls")),
]
