from rest_framework.permissions import BasePermission
from .models import UserProfile


def get_user_role(user):
    if not user or not user.is_authenticated:
        return None

    # Django superusers automatically get admin access
    if user.is_superuser:
        return "admin"

    try:
        return user.profile.role
    except UserProfile.DoesNotExist:
        return None


class CanViewInventory(BasePermission):
    def has_permission(self, request, view):
        return get_user_role(request.user) in [
            "admin",
            "commander",
            "logistics",
            "viewer",
        ]


class CanManageTransactions(BasePermission):
    def has_permission(self, request, view):
        role = get_user_role(request.user)

        # All registered roles can view transaction history
        if request.method in ["GET", "HEAD", "OPTIONS"]:
            return role in [
                "admin",
                "commander",
                "logistics",
                "viewer",
            ]

        # Only Admin and Logistics Officer can create transactions
        if request.method == "POST":
            return role in ["admin", "logistics"]

        return False

class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return get_user_role(request.user) == "admin"