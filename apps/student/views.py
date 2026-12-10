from django.http import HttpRequest, HttpResponse
from django.shortcuts import render


def home(request: HttpRequest) -> HttpResponse:
    return render(request, "student/browse.html", {})


def requests_view(request: HttpRequest) -> HttpResponse:
    return render(request, "student/home.html", {})


def profile_view(request: HttpRequest) -> HttpResponse:
    return render(request, "student/home.html", {})
