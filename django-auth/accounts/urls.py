from django.urls import path
from .views import LoginView, RefreshView, MeView, CreateAdminView

urlpatterns = [
    path("login/", LoginView.as_view(), name="auth_login"),
    path("token/", LoginView.as_view(), name="auth_token"),
    path("refresh/", RefreshView.as_view(), name="auth_refresh"),
    path("me/", MeView.as_view(), name="auth_me"),
    path("admins/", CreateAdminView.as_view(), name="auth_create_admin"),
]
