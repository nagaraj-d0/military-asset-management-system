from accounts.permissions import CanViewInventory, CanManageTransactions
from django.db.models import Q
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import viewsets
from accounts.permissions import get_user_role

from .models import Base, Asset, AssetCategory
from .serializers import (
    BaseSerializer,
    AssetSerializer,
    AssetCategorySerializer
)
from .services import get_stock_balance

from transactions.models import StockTransaction
from transactions.serializers import StockTransactionSerializer


class BaseViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Base.objects.filter(is_active=True)
    serializer_class = BaseSerializer
    search_fields = ['name', 'code', 'location']
    permission_classes = [CanViewInventory]


class AssetViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Asset.objects.filter(is_active=True).select_related('category')
    serializer_class = AssetSerializer
    search_fields = ['name', 'asset_code']
    filterset_fields = ['category', 'unit']
    permission_classes = [CanViewInventory]


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AssetCategory.objects.all()
    serializer_class = AssetCategorySerializer
    search_fields = ['name']
    permission_classes = [CanViewInventory]


class TransactionViewSet(viewsets.ModelViewSet):
    queryset = StockTransaction.objects.select_related(
        'asset', 'source_base', 'destination_base'
    )
    serializer_class = StockTransactionSerializer
    search_fields = ['asset__name', 'asset__asset_code', 'reference_number']
    filterset_fields = ['transaction_type', 'source_base', 'destination_base']
    ordering_fields = ['transaction_date', 'quantity']

    permission_classes = [CanManageTransactions]

    # Transactions can be viewed and created, but never edited or deleted
    http_method_names = ['get', 'post', 'head', 'options']

class DashboardView(APIView):
    permission_classes = [CanViewInventory]

    def get(self, request):

        assets = Asset.objects.filter(is_active=True)
        bases = Base.objects.filter(is_active=True)

        total_stock = 0
        low_stock_assets = []

        for asset in assets:
            asset_stock = 0

            for base in bases:
                asset_stock += get_stock_balance(asset, base)

            total_stock += asset_stock

            if (
                asset.minimum_stock_level > 0
                and asset_stock <= asset.minimum_stock_level
            ):
                low_stock_assets.append({
                    'asset_name': asset.name,
                    'asset_code': asset.asset_code,
                    'current_stock': asset_stock,
                    'minimum_stock': asset.minimum_stock_level
                })

        recent_transactions = StockTransaction.objects.select_related(
            'asset', 'source_base', 'destination_base'
        ).order_by('-transaction_date')[:5]

        return Response({
            'total_assets': assets.count(),
            'total_bases': bases.count(),
            'total_transactions': StockTransaction.objects.count(),
            'total_stock': total_stock,
            'low_stock_count': len(low_stock_assets),
            'low_stock_assets': low_stock_assets,
            'recent_transactions': StockTransactionSerializer(
                recent_transactions,
                many=True
            ).data
        })


class StockReportView(APIView):
    permission_classes = [CanViewInventory]

    def get(self, request):
        assets = Asset.objects.filter(is_active=True).select_related('category')
        bases = Base.objects.filter(is_active=True)

        report_rows = []
        total_stock = 0
        low_stock_assets = []

        for asset in assets:
            asset_total = 0

            for base in bases:
                transactions = StockTransaction.objects.filter(
                    asset=asset
                ).filter(
                    Q(source_base=base) | Q(destination_base=base)
                )

                opening_balance = 0
                purchases = 0
                transfers_in = 0
                transfers_out = 0
                issues = 0
                returns = 0
                expenditure = 0

                for transaction in transactions:
                    quantity = transaction.quantity
                    transaction_type = transaction.transaction_type

                    if transaction_type == 'opening':
                        if transaction.destination_base_id == base.id:
                            opening_balance += quantity

                    elif transaction_type == 'purchase':
                        if transaction.destination_base_id == base.id:
                            purchases += quantity

                    elif transaction_type == 'transfer':
                        if transaction.destination_base_id == base.id:
                            transfers_in += quantity
                        if transaction.source_base_id == base.id:
                            transfers_out += quantity

                    elif transaction_type == 'issue':
                        if transaction.source_base_id == base.id:
                            issues += quantity

                    elif transaction_type == 'return':
                        if transaction.destination_base_id == base.id:
                            returns += quantity

                    elif transaction_type == 'expenditure':
                        if transaction.source_base_id == base.id:
                            expenditure += quantity

                net_movements = (
                    purchases
                    + transfers_in
                    - transfers_out
                    - issues
                    + returns
                    - expenditure
                )

                closing_balance = opening_balance + net_movements

                asset_total += closing_balance

                report_rows.append({
                    'asset_id': asset.id,
                    'asset_code': asset.asset_code,
                    'asset_name': asset.name,
                    'category': asset.category.name,
                    'unit': asset.unit,
                    'base_id': base.id,
                    'base_name': base.name,
                    'opening_balance': opening_balance,
                    'purchases': purchases,
                    'transfers_in': transfers_in,
                    'transfers_out': transfers_out,
                    'issues': issues,
                    'returns': returns,
                    'expenditure': expenditure,
                    'net_movements': net_movements,
                    'closing_balance': closing_balance,
                    'current_stock': closing_balance,
                    'minimum_stock': asset.minimum_stock_level
                })

            total_stock += asset_total

            if asset.minimum_stock_level > 0 and asset_total <= asset.minimum_stock_level:
                low_stock_assets.append({
                    'asset_name': asset.name,
                    'asset_code': asset.asset_code,
                    'current_stock': asset_total,
                    'minimum_stock': asset.minimum_stock_level
                })

        return Response({
            'total_assets': assets.count(),
            'total_bases': bases.count(),
            'total_stock': total_stock,
            'low_stock_count': len(low_stock_assets),
            'low_stock_assets': low_stock_assets,
            'stock_report': report_rows
        })
class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "username": request.user.username,
            "role": get_user_role(request.user)
        })
