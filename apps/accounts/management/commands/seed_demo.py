"""Create three demo users — one per role. Idempotent."""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import User


USERS = [
    ("landlord", "landlord@kanolodge.test", "Test Landlord", User.Role.LANDLORD),
    ("student",  "student@kanolodge.test",  "Test Student",  User.Role.STUDENT),
    ("staff",    "staff@kanolodge.test",    "Test Staff",    User.Role.STAFF),
]
PASSWORD = "test12345"


class Command(BaseCommand):
    help = "Create demo users (landlord/student/staff) with password test12345"

    @transaction.atomic
    def handle(self, *args, **options):
        for username, email, full_name, role in USERS:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={"email": email, "full_name": full_name, "role": role},
            )
            user.email = email
            user.full_name = full_name
            user.role = role
            user.set_password(PASSWORD)
            user.is_staff = role == User.Role.STAFF
            user.save()
            verb = "created" if created else "updated"
            self.stdout.write(self.style.SUCCESS(f"{verb}: {username} ({role})"))
        self.stdout.write(self.style.SUCCESS(f"Password for all demo users: {PASSWORD}"))
