from .views import CurrentUserView
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    BaseViewSet,
    AssetViewSet,
    CategoryViewSet,
    TransactionViewSet,
    DashboardView,
    StockReportView
)

router = DefaultRouter()

router.register('bases', BaseViewSet)
router.register('assets', AssetViewSet)
router.register('categories', CategoryViewSet)
router.register('transactions', TransactionViewSet)

urlpatterns = [
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('reports/', StockReportView.as_view(), name='stock-reports'),
    path('me/', CurrentUserView.as_view(), name='current-user'),
    path('', include(router.urls)),
]