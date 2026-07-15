from rest_framework import serializers
from .models import (
    User, EquipmentCategory, Equipment, Booking, 
    Payment, Review, AuditLog, Notification
)

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 
                  'phone', 'location', 'profile_image', 'is_verified', 'created_at']
        read_only_fields = ['id', 'created_at']

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 
                  'role', 'phone', 'location']

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class EquipmentCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = EquipmentCategory
        fields = '__all__'

class EquipmentListSerializer(serializers.ModelSerializer):
    category = EquipmentCategorySerializer(read_only=True)
    owner = UserSerializer(read_only=True)

    class Meta:
        model = Equipment
        fields = ['id', 'name', 'category', 'owner', 'daily_rate', 'weekly_rate', 
                  'monthly_rate', 'location', 'condition', 'status', 'images', 
                  'is_featured', 'rating', 'review_count', 'created_at']

class EquipmentDetailSerializer(serializers.ModelSerializer):
    category = EquipmentCategorySerializer(read_only=True)
    owner = UserSerializer(read_only=True)

    class Meta:
        model = Equipment
        fields = '__all__'

class EquipmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Equipment
        fields = ['name', 'description', 'category', 'daily_rate', 'weekly_rate',
                  'monthly_rate', 'location', 'latitude', 'longitude', 'condition',
                  'images', 'specifications']

    def create(self, validated_data):
        validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)

class BookingSerializer(serializers.ModelSerializer):
    equipment = EquipmentListSerializer(read_only=True)
    farmer = UserSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['total_amount', 'status', 'created_at']

class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ['equipment', 'start_date', 'end_date', 'purpose', 
                  'delivery_required', 'delivery_address', 'special_requests']

    def validate(self, data):
        if data['start_date'] >= data['end_date']:
            raise serializers.ValidationError("End date must be after start date.")

        equipment = data['equipment']
        if equipment.status != 'available':
            raise serializers.ValidationError("Equipment is not available for booking.")

        total_days = (data['end_date'] - data['start_date']).days
        if total_days < 1:
            raise serializers.ValidationError("Booking must be at least 1 day.")

        data['total_days'] = total_days
        data['daily_rate'] = equipment.daily_rate
        data['total_amount'] = total_days * equipment.daily_rate
        data['farmer'] = self.context['request'].user

        return data

class PaymentSerializer(serializers.ModelSerializer):
    booking = BookingSerializer(read_only=True)

    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['status', 'paid_at', 'created_at']

class PaymentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['booking', 'amount', 'method', 'transaction_id']

class ReviewSerializer(serializers.ModelSerializer):
    reviewer = UserSerializer(read_only=True)
    equipment = EquipmentListSerializer(read_only=True)

    class Meta:
        model = Review
        fields = '__all__'
        read_only_fields = ['created_at']

class AuditLogSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = AuditLog
        fields = '__all__'

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ['created_at']