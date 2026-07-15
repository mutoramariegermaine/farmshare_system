from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Q, Avg, Count, Sum
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from datetime import timedelta

from .models import (
    User, EquipmentCategory, Equipment, Booking,
    Payment, Review, AuditLog, Notification
)
from .serializers import (
    UserSerializer, UserRegistrationSerializer, EquipmentCategorySerializer,
    EquipmentListSerializer, EquipmentDetailSerializer, EquipmentCreateSerializer,
    BookingSerializer, BookingCreateSerializer, PaymentSerializer,
    PaymentCreateSerializer, ReviewSerializer, AuditLogSerializer, NotificationSerializer
)

# ============ CUSTOM JWT LOGIN ============

class CustomTokenObtainPairView(TokenObtainPairView):
    """JWT login that also returns user data"""
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            try:
                user = User.objects.get(username=request.data.get('username'))
                response.data['user'] = UserSerializer(user).data
            except User.DoesNotExist:
                pass
        return response

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    """Register a new user and return tokens"""
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'User registered successfully',
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_user(request):
    """Get current logged-in user profile"""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)

@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    """Update user profile"""
    serializer = UserSerializer(request.user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# ============ USER VIEWSET ============

class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def notifications(self, request):
        notifications = Notification.objects.filter(user=request.user).order_by('-created_at')[:20]
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)

# ============ EQUIPMENT CATEGORY VIEWS ============

class EquipmentCategoryViewSet(viewsets.ModelViewSet):
    queryset = EquipmentCategory.objects.all()
    serializer_class = EquipmentCategorySerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def public(self, request):
        categories = self.get_queryset()
        serializer = self.get_serializer(categories, many=True)
        return Response(serializer.data)

# ============ EQUIPMENT VIEWS ============

class EquipmentViewSet(viewsets.ModelViewSet):
    queryset = Equipment.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'status', 'condition', 'location']
    search_fields = ['name', 'description', 'location']
    ordering_fields = ['daily_rate', 'rating', 'created_at', 'name']

    def get_serializer_class(self):
        if self.action == 'create':
            return EquipmentCreateSerializer
        elif self.action == 'retrieve':
            return EquipmentDetailSerializer
        return EquipmentListSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'featured', 'search', 'by_category']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def get_queryset(self):
        queryset = Equipment.objects.all()
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            queryset = queryset.filter(daily_rate__gte=min_price)
        if max_price:
            queryset = queryset.filter(daily_rate__lte=max_price)
        location = self.request.query_params.get('location')
        if location:
            queryset = queryset.filter(location__icontains=location)
        return queryset.select_related('category', 'owner')

    @action(detail=False, methods=['get'])
    def featured(self, request):
        featured = self.get_queryset().filter(is_featured=True, status='available')[:6]
        serializer = EquipmentListSerializer(featured, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_equipment(self, request):
        equipment = self.get_queryset().filter(owner=request.user)
        serializer = EquipmentListSerializer(equipment, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def by_category(self, request):
        category_id = request.query_params.get('category_id')
        if not category_id:
            return Response({'error': 'category_id is required'}, status=400)
        equipment = self.get_queryset().filter(category_id=category_id, status='available')
        serializer = EquipmentListSerializer(equipment, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def toggle_status(self, request, pk=None):
        equipment = self.get_object()
        if equipment.owner != request.user:
            return Response({'error': 'Not authorized'}, status=403)
        new_status = request.data.get('status')
        if new_status in ['available', 'unavailable', 'maintenance']:
            equipment.status = new_status
            equipment.save()
            return Response({'status': equipment.status})
        return Response({'error': 'Invalid status'}, status=400)

# ============ BOOKING VIEWS ============

class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return BookingCreateSerializer
        return BookingSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Booking.objects.all()
        return Booking.objects.filter(Q(farmer=user) | Q(equipment__owner=user))

    def perform_create(self, serializer):
        serializer.save()

    @action(detail=False, methods=['get'])
    def my_bookings(self, request):
        bookings = Booking.objects.filter(farmer=request.user)
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def incoming_requests(self, request):
        bookings = Booking.objects.filter(equipment__owner=request.user)
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        booking = self.get_object()
        new_status = request.data.get('status')
        valid_transitions = {
            'pending': ['approved', 'rejected'],
            'approved': ['active', 'cancelled'],
            'active': ['completed', 'cancelled'],
        }
        if new_status not in valid_transitions.get(booking.status, []):
            return Response({'error': 'Invalid status transition'}, status=400)
        if booking.status == 'pending' and new_status == 'approved':
            if booking.equipment.owner != request.user and request.user.role != 'admin':
                return Response({'error': 'Not authorized'}, status=403)
        booking.status = new_status
        booking.save()
        if new_status == 'active':
            booking.equipment.status = 'rented'
        elif new_status in ['completed', 'cancelled', 'rejected']:
            booking.equipment.status = 'available'
        booking.equipment.save()
        return Response({'status': booking.status})

    @action(detail=False, methods=['get'])
    def stats(self, request):
        user = request.user
        stats = {
            'total': Booking.objects.filter(farmer=user).count(),
            'pending': Booking.objects.filter(farmer=user, status='pending').count(),
            'active': Booking.objects.filter(farmer=user, status='active').count(),
            'completed': Booking.objects.filter(farmer=user, status='completed').count(),
        }
        if user.role in ['owner', 'admin']:
            stats['incoming'] = Booking.objects.filter(equipment__owner=user, status='pending').count()
        return Response(stats)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        request.data['status'] = 'approved'
        return self.update_status(request, pk)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        request.data['status'] = 'cancelled'
        return self.update_status(request, pk)

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        request.data['status'] = 'completed'
        return self.update_status(request, pk)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        request.data['status'] = 'rejected'
        return self.update_status(request, pk)

# ============ PAYMENT VIEWS ============

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Payment.objects.all()
        return Payment.objects.filter(Q(booking__farmer=user) | Q(booking__equipment__owner=user))

    @action(detail=False, methods=['get'])
    def my_payments(self, request):
        payments = Payment.objects.filter(booking__farmer=request.user)
        serializer = PaymentSerializer(payments, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def process_payment(self, request, pk=None):
        payment = self.get_object()
        if payment.booking.farmer != request.user:
            return Response({'error': 'Not authorized'}, status=403)
        payment.status = 'completed'
        payment.paid_at = timezone.now()
        payment.save()
        return Response({'message': 'Payment processed successfully', 'status': payment.status})

# ============ REVIEW VIEWS ============

class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        equipment_id = self.request.query_params.get('equipment_id')
        if equipment_id:
            return Review.objects.filter(equipment_id=equipment_id)
        return Review.objects.all()

    def perform_create(self, serializer):
        review = serializer.save(reviewer=self.request.user)
        equipment = review.equipment
        avg_rating = Review.objects.filter(equipment=equipment).aggregate(Avg('rating'))['rating__avg']
        equipment.rating = round(avg_rating or 0, 2)
        equipment.review_count = Review.objects.filter(equipment=equipment).count()
        equipment.save()

    @action(detail=False, methods=['get'])
    def for_equipment(self, request):
        equipment_id = request.query_params.get('equipment_id')
        if not equipment_id:
            return Response({'error': 'equipment_id is required'}, status=400)
        reviews = Review.objects.filter(equipment_id=equipment_id)
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)

# ============ AUDIT LOG VIEWS ============

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return AuditLog.objects.all()
        return AuditLog.objects.filter(user=self.request.user)

# ============ NOTIFICATION VIEWS ============

class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'message': 'All notifications marked as read'})

    @action(detail=False, methods=['get'])
    def unread(self, request):
        notifications = Notification.objects.filter(user=request.user, is_read=False)
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def unread_count(self, request):
        count = Notification.objects.filter(user=request.user, is_read=False).count()
        return Response({'unread_count': count})

# ============ DASHBOARD / STATS VIEWS ============

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    user = request.user
    stats = {
        'my_equipment_count': Equipment.objects.filter(owner=user).count(),
        'my_bookings_count': Booking.objects.filter(farmer=user).count(),
        'incoming_requests_count': Booking.objects.filter(equipment__owner=user, status='pending').count(),
        'unread_notifications': Notification.objects.filter(user=user, is_read=False).count(),
    }
    if user.role == 'admin':
        stats.update({
            'total_users': User.objects.count(),
            'total_equipment': Equipment.objects.count(),
            'total_bookings': Booking.objects.count(),
            'total_revenue': str(Payment.objects.filter(status='completed').aggregate(Sum('amount'))['amount__sum'] or 0),
        })
    return Response(stats)

@api_view(['GET'])
@permission_classes([AllowAny])
def public_stats(request):
    stats = {
        'total_equipment': Equipment.objects.filter(status='available').count(),
        'total_categories': EquipmentCategory.objects.count(),
        'total_owners': User.objects.filter(role='owner').count(),
        'recent_equipment': EquipmentListSerializer(
            Equipment.objects.filter(status='available').order_by('-created_at')[:6],
            many=True
        ).data
    }
    return Response(stats)