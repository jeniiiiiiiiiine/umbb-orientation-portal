from rest_framework import viewsets
from .models import Faculty, Department, Specialty, Module
from .serializers import (
    FacultySerializer,
    DepartmentSerializer,
    SpecialtySerializer,
    ModuleSerializer,
)
from .permissions import IsAdminOrReadOnly
from .events import publish_event


class BaseCatalogViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    event_prefix = "catalog.item"

    def perform_create(self, serializer):
        instance = serializer.save()
        publish_event(f"{self.event_prefix}.created", {"id": instance.id})

    def perform_update(self, serializer):
        instance = serializer.save()
        publish_event(f"{self.event_prefix}.updated", {"id": instance.id})

    def perform_destroy(self, instance):
        item_id = instance.id
        instance.delete()
        publish_event(f"{self.event_prefix}.deleted", {"id": item_id})


class FacultyViewSet(BaseCatalogViewSet):
    queryset = Faculty.objects.prefetch_related(
        "departments__specialties__modules"
    ).all()
    serializer_class = FacultySerializer
    event_prefix = "faculty"


class DepartmentViewSet(BaseCatalogViewSet):
    queryset = Department.objects.select_related("faculty").prefetch_related(
        "specialties__modules"
    ).all()
    serializer_class = DepartmentSerializer
    event_prefix = "department"

    def get_queryset(self):
        qs = super().get_queryset()
        faculty_id = self.request.query_params.get("faculty")
        if faculty_id:
            qs = qs.filter(faculty_id=faculty_id)
        return qs


class SpecialtyViewSet(BaseCatalogViewSet):
    queryset = Specialty.objects.select_related("department__faculty").prefetch_related(
        "modules"
    ).all()
    serializer_class = SpecialtySerializer
    event_prefix = "specialty"

    def get_queryset(self):
        qs = super().get_queryset()
        dept_id = self.request.query_params.get("department")
        if dept_id:
            qs = qs.filter(department_id=dept_id)
        return qs


class ModuleViewSet(BaseCatalogViewSet):
    queryset = Module.objects.select_related("specialty__department__faculty").all()
    serializer_class = ModuleSerializer
    event_prefix = "module"

    def get_queryset(self):
        qs = super().get_queryset()
        spec_id = self.request.query_params.get("specialty")
        if spec_id:
            qs = qs.filter(specialty_id=spec_id)
        return qs
