from django.db import models


class Faculty(models.Model):
    code = models.CharField(max_length=25, unique=True)
    name = models.CharField(max_length=255)
    slogan = models.CharField(max_length=255, blank=True, default="")
    address = models.CharField(max_length=255, blank=True, default="Boumerdès")
    latitude = models.FloatField(default=36.7575)
    longitude = models.FloatField(default=3.4712)
    image_url = models.CharField(max_length=500, blank=True, default="")
    description = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]
        verbose_name_plural = "Faculties"

    def __str__(self):
        return f"{self.code} - {self.name}"


class Department(models.Model):
    faculty = models.ForeignKey(
        Faculty,
        on_delete=models.CASCADE,
        related_name="departments",
    )
    name = models.CharField(max_length=255)
    slogan = models.CharField(max_length=255, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"{self.name} ({self.faculty.code})"


class Specialty(models.Model):
    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE,
        related_name="specialties",
    )
    name = models.CharField(max_length=255)
    level = models.CharField(max_length=50, default="Licence")
    duration = models.CharField(max_length=50, default="3 ans")
    objectives = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]
        verbose_name_plural = "Specialties"

    def __str__(self):
        return f"{self.name} [{self.level}]"


class Module(models.Model):
    specialty = models.ForeignKey(
        Specialty,
        on_delete=models.CASCADE,
        related_name="modules",
    )
    code = models.CharField(max_length=30, blank=True, default="")
    name = models.CharField(max_length=255)
    semester = models.CharField(max_length=20, default="S1")
    coefficient = models.PositiveIntegerField(default=2)
    credits = models.PositiveIntegerField(default=4)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["semester", "id"]

    def __str__(self):
        return f"{self.code} - {self.name}"
