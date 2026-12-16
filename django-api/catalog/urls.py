from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import FacultyViewSet, DepartmentViewSet, SpecialtyViewSet, ModuleViewSet

router = DefaultRouter()
router.register(r"faculties", FacultyViewSet, basename="faculty")
router.register(r"departments", DepartmentViewSet, basename="department")
router.register(r"specialties", SpecialtyViewSet, basename="specialty")
router.register(r"modules", ModuleViewSet, basename="module")

urlpatterns = [
    path("", include(router.urls)),
]
