from django.contrib import admin
from .models import User, Equipment, EquipmentCategory, Booking, Payment, Review, AuditLog, Notification

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role', 'is_verified', 'created_at']
    list_filter = ['role', 'is_verified', 'created_at']
    search_fields = ['username', 'email', 'first_name', 'last_name']

@admin.register(EquipmentCategory)
class EquipmentCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']
    search_fields = ['name']

@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'owner', 'daily_rate', 'status', 'condition', 'is_featured']
    list_filter = ['status', 'condition', 'is_featured', 'category']
    search_fields = ['name', 'description', 'location']
    list_editable = ['status', 'is_featured']

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['id', 'equipment', 'farmer', 'start_date', 'end_date', 'total_amount', 'status']
    list_filter = ['status', 'created_at']
    search_fields = ['equipment__name', 'farmer__username']

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['id', 'booking', 'amount', 'method', 'status', 'paid_at']
    list_filter = ['status', 'method', 'created_at']

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['equipment', 'reviewer', 'rating', 'is_verified', 'created_at']
    list_filter = ['rating', 'is_verified']

@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['action', 'entity_type', 'user', 'created_at']
    list_filter = ['action', 'created_at']
    search_fields = ['description']
