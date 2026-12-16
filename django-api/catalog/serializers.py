from rest_framework import serializers
from .models import Faculty, Department, Specialty, Module


class ModuleSerializer(serializers.ModelSerializer):
    specialty_name = serializers.CharField(source="specialty.name", read_only=True)

    class Meta:
        model = Module
        fields = [
            "id",
            "specialty",
            "specialty_name",
            "code",
            "name",
            "semester",
            "coefficient",
            "credits",
            "created_at",
        ]


class SpecialtySerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)
    faculty_id = serializers.IntegerField(source="department.faculty.id", read_only=True)
    faculty_name = serializers.CharField(source="department.faculty.name", read_only=True)
    modules = ModuleSerializer(many=True, read_only=True)

    class Meta:
        model = Specialty
        fields = [
            "id",
            "department",
            "department_name",
            "faculty_id",
            "faculty_name",
            "name",
            "level",
            "duration",
            "objectives",
            "modules",
            "created_at",
        ]


class DepartmentSerializer(serializers.ModelSerializer):
    faculty_name = serializers.CharField(source="faculty.name", read_only=True)
    faculty_code = serializers.CharField(source="faculty.code", read_only=True)
    specialties = SpecialtySerializer(many=True, read_only=True)

    class Meta:
        model = Department
        fields = [
            "id",
            "faculty",
            "faculty_name",
            "faculty_code",
            "name",
            "slogan",
            "specialties",
            "created_at",
        ]


class FacultySerializer(serializers.ModelSerializer):
    departments = DepartmentSerializer(many=True, read_only=True)

    class Meta:
        model = Faculty
        fields = [
            "id",
            "code",
            "name",
            "slogan",
            "address",
            "latitude",
            "longitude",
            "image_url",
            "description",
            "departments",
            "created_at",
        ]
