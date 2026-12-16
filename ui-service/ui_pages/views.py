from django.http import JsonResponse
from django.views.generic import TemplateView


class PageView(TemplateView):
    """Renders one of the existing portal pages (index.html, faculties.html, ...)."""


def health(request):
    return JsonResponse({"status": "ok", "service": "ui-service"})
