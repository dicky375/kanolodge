from django.urls import path

from . import views

app_name = "dashboard"

urlpatterns = [
    path("", views.portfolio, name="home"),
    path("portfolio/", views.portfolio, name="portfolio"),
]
