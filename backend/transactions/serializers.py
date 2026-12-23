from audit.models import AuditLog
from rest_framework import serializers
from django.db import transaction
from django.core.exceptions import ValidationError as DjangoValidationError

from .models import StockTransaction
from inventory.models import Asset
from inventory.services import get_stock_balance


class StockTransactionSerializer(serializers.ModelSerializer):

    asset_name = serializers.CharField(
        source='asset.name',
        read_only=True
    )

    source_base_name = serializers.CharField(
        source='source_base.name',
        read_only=True
    )

    destination_base_name = serializers.CharField(
        source='destination_base.name',
        read_only=True
    )

    transaction_type_display = serializers.CharField(
        source='get_transaction_type_display',
        read_only=True
    )

    class Meta:
        model = StockTransaction
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at']

    def create(self, validated_data):

        with transaction.atomic():

            # Lock the asset row while checking and updating its stock.
            asset = Asset.objects.select_for_update().get(
                pk=validated_data['asset'].pk
            )

            validated_data['asset'] = asset

            stock_transaction = StockTransaction(**validated_data)

            # Validate model rules, including source and destination.
            try:
                stock_transaction.full_clean()
            except DjangoValidationError as error:
                raise serializers.ValidationError(error.message_dict)

            # Check available stock for outgoing transactions.
            if stock_transaction.transaction_type in [
                'transfer',
                'issue',
                'expenditure'
            ]:

                source_base = stock_transaction.source_base

                available_stock = get_stock_balance(
                    asset,
                    source_base
                )

                if stock_transaction.quantity > available_stock:
                    raise serializers.ValidationError({
                        'quantity': (
                            f'Insufficient stock. Available stock: '
                            f'{available_stock}'
                        )
                    })

            # Record the user who created the transaction.
            request = self.context.get('request')

            if request and request.user.is_authenticated:
                stock_transaction.created_by = request.user

            stock_transaction.save()

            source_name = (
                stock_transaction.source_base.name
                if stock_transaction.source_base else "N/A"
            )

            destination_name = (
                 stock_transaction.destination_base.name
                if stock_transaction.destination_base else "N/A"
            )

            AuditLog.objects.create(
               user=stock_transaction.created_by,
                action="STOCK_TRANSACTION_CREATED",
                description=(
                     f"{stock_transaction.get_transaction_type_display()} | "
                     f"Asset: {asset.name} | "
                     f"Quantity: {stock_transaction.quantity} | "
                     f"Source: {source_name} | "
                     f"Destination: {destination_name} | "
                     f"Reference: {stock_transaction.reference_number}"
                )
            )

            return stock_transaction
