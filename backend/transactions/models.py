
from django.db import models
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.utils import timezone


class StockTransaction(models.Model):

    class TransactionType(models.TextChoices):
        OPENING = "opening", "Opening Stock"
        PURCHASE = "purchase", "Purchase"
        TRANSFER = "transfer", "Transfer"
        ISSUE = "issue", "Issue / Assignment"
        RETURN = "return", "Return"
        EXPENDITURE = "expenditure", "Expenditure"

    asset = models.ForeignKey(
        "inventory.Asset",
        on_delete=models.PROTECT,
        related_name="transactions"
    )

    transaction_type = models.CharField(
        max_length=20,
        choices=TransactionType.choices
    )

    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1)]
    )

    source_base = models.ForeignKey(
        "inventory.Base",
        on_delete=models.PROTECT,
        related_name="outgoing_transactions",
        null=True,
        blank=True
    )

    destination_base = models.ForeignKey(
        "inventory.Base",
        on_delete=models.PROTECT,
        related_name="incoming_transactions",
        null=True,
        blank=True
    )

    reference_number = models.CharField(
        max_length=50,
        blank=True
    )

    notes = models.TextField(blank=True)

    transaction_date = models.DateTimeField(default=timezone.now)

    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        super().clean()

        if self.transaction_type == self.TransactionType.TRANSFER:
            if not self.source_base or not self.destination_base:
                raise ValidationError(
                    "Both source and destination bases are required for a transfer."
                )

            if self.source_base == self.destination_base:
                raise ValidationError(
                    "Source and destination bases cannot be the same."
                )

        elif self.transaction_type in [
            self.TransactionType.OPENING,
            self.TransactionType.PURCHASE,
            self.TransactionType.RETURN,
        ]:
            if not self.destination_base:
                raise ValidationError(
                    "A destination base is required."
                )

            if self.source_base:
                raise ValidationError(
                    "Source base is not required for this transaction."
                )

        elif self.transaction_type in [
            self.TransactionType.ISSUE,
            self.TransactionType.EXPENDITURE,
        ]:
            if not self.source_base:
                raise ValidationError(
                    "A source base is required."
                )

            if self.destination_base:
                raise ValidationError(
                    "Destination base is not required for this transaction."
                )

    class Meta:
        ordering = ["-transaction_date", "-id"]

    def __str__(self):
        return (
            f"{self.get_transaction_type_display()} - "
            f"{self.asset.name} ({self.quantity})"
        )
