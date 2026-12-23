
from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):

    class Role(models.TextChoices):
        ADMIN = "admin", "Admin"
        COMMANDER = "commander", "Base Commander"
        LOGISTICS = "logistics", "Logistics Officer"
        VIEWER = "viewer", "Viewer"

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.LOGISTICS
    )

    base = models.ForeignKey(
        "inventory.Base",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users"
    )

    phone = models.CharField(max_length=15, blank=True)

    def __str__(self):
        return f"{self.user.username} - {self.role}"
