from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='users')
router.register(r'categories', views.EquipmentCategoryViewSet, basename='category')
router.register(r'equipment', views.EquipmentViewSet, basename='equipment')
router.register(r'bookings', views.BookingViewSet, basename='booking')
router.register(r'payments', views.PaymentViewSet, basename='payment')
router.register(r'reviews', views.ReviewViewSet, basename='review')
router.register(r'audit-logs', views.AuditLogViewSet, basename='audit-logs')
router.register(r'notifications', views.NotificationViewSet, basename='notification')

urlpatterns = [
    # Auth endpoints
    path('auth/register/', views.register_user, name='register'),
    path('auth/login/', views.CustomTokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('users/me/', views.get_current_user, name='current_user'),
    path('users/profile/', views.update_profile, name='update_profile'),

    # Dashboard & Public Stats
    path('dashboard/stats/', views.dashboard_stats, name='dashboard_stats'),
    path('public/stats/', views.public_stats, name='public_stats'),

    # Router URLs
    path('', include(router.urls)),
]