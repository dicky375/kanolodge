from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.http import HttpRequest, HttpResponse
from django.shortcuts import redirect, render
from django.views.decorators.http import require_http_methods


def root_view(request: HttpRequest) -> HttpResponse:
    if request.user.is_authenticated:
        return redirect(_home_for(request.user))
    return redirect("accounts:login")


@require_http_methods(["GET", "POST"])
def login_view(request: HttpRequest) -> HttpResponse:
    # Always force a clean login — if already authed, log out so the form is usable.
    if request.user.is_authenticated:
        auth_logout(request)

    error = ""
    if request.method == "POST":
        username = request.POST.get("username", "")
        password = request.POST.get("password", "")
        user = authenticate(request, username=username, password=password)
        if user is not None:
            auth_login(request, user)
            return redirect(_home_for(user))
        error = "Invalid credentials"

    return render(request, "accounts/login.html", {"error": error})


def logout_view(request: HttpRequest) -> HttpResponse:
    auth_logout(request)
    return redirect("accounts:login")


def _home_for(user) -> str:
    role = getattr(user, "role", "landlord")
    if role == "student":
        return "student:home"
    if role == "staff":
        return "staff:home"
    return "landlord:home"
