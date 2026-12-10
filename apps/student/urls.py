from django.urls import path

from . import views

app_name = "student"

urlpatterns = [
    path("", views.home, name="home"),
    path("requests/", views.requests_view, name="requests"),
    path("profile/", views.profile_view, name="profile"),
]
