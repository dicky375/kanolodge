from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("landlord/", include("apps.landlord.urls")),
    path("student/", include("apps.student.urls")),
    path("staff/", include("apps.staff.urls")),
    path("accounts/", include("apps.accounts.urls")),
    path("", include("apps.landing.urls")),
]
