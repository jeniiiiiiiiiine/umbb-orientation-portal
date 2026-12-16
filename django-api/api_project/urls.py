from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

def health_view(request):
    return JsonResponse({"status": "ok", "service": "django-api", "port": 4000})

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health", health_view),
    path("health/", health_view),
    path("api/", include("catalog.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
]
