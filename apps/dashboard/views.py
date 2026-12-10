from django.http import HttpRequest, HttpResponse
from django.shortcuts import render


def home(request: HttpRequest) -> HttpResponse:
    """Stage 13 shell — the properties table lands in Step 14."""
    return render(request, "dashboard/portfolio.html", {})


def portfolio(request: HttpRequest) -> HttpResponse:
    return render(request, "dashboard/portfolio.html", {})
