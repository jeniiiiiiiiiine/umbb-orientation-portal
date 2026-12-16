from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrReadOnly(BasePermission):
    """
    Allows public read-only access (GET, HEAD, OPTIONS) to everyone,
    and allows write operations (POST, PUT, PATCH, DELETE) to any authenticated
    superuser/staff JWT token issued by django-auth.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        user = request.user
        if not user or not getattr(user, "is_authenticated", False):
            return False

        # Stateless JWT TokenUser exposes token claims directly via user.token
        token = getattr(user, "token", None)
        if token is not None:
            return bool(
                token.get("is_superuser")
                or token.get("is_staff")
                or token.get("role") == "SUPERADMIN"
            )

        return bool(getattr(user, "is_superuser", False) or getattr(user, "is_staff", False))
