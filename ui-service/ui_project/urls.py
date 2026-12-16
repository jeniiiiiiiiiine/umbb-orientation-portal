from django.conf import settings
from django.urls import path, re_path
from django.views.static import serve
from ui_pages.views import PageView, health

PAGES = ["index", "faculties", "faculty", "campus", "faq", "admin"]

urlpatterns = [
    path("health", health),
    path("health/", health),
    path("", PageView.as_view(template_name="index.html")),
    *[path(f"{p}.html", PageView.as_view(template_name=f"{p}.html")) for p in PAGES],
    re_path(r"^(?P<path>(css|js|img)/.*)$", serve, {"document_root": settings.STATIC_DIR}),
]
