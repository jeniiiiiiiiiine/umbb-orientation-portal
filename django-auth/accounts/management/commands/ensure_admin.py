import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

class Command(BaseCommand):
    help = "Creates or updates the default UMBB superuser account."

    def handle(self, *args, **options):
        User = get_user_model()
        username = os.environ.get("ADMIN_USERNAME", "admin")
        password = os.environ.get("ADMIN_PASSWORD", "Strong#UMBB#2026$Secret!")
        email = os.environ.get("ADMIN_EMAIL", "admin@umbb.dz")

        user, created = User.objects.get_or_create(
            username=username,
            defaults={"email": email, "is_staff": True, "is_superuser": True},
        )
        user.email = email
        user.is_staff = True
        user.is_superuser = True
        user.set_password(password)
        user.save()

        status = "Created" if created else "Updated"
        self.stdout.write(self.style.SUCCESS(f"[django-auth] {status} admin '{username}' (id={user.id})"))
