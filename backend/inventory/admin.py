from django.contrib import admin
from .models import Base, AssetCategory, Asset


admin.site.register(Base)
admin.site.register(AssetCategory)
admin.site.register(Asset)