
from django.contrib import admin
from .models import StockTransaction


@admin.register(StockTransaction)
class StockTransactionAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "asset",
        "transaction_type",
        "quantity",
        "source_base",
        "destination_base",
        "transaction_date",
    )

    list_filter = (
        "transaction_type",
        "transaction_date",
    )

    search_fields = (
        "asset__name",
        "asset__asset_code",
        "reference_number",
    )

    readonly_fields = ("created_at",)
