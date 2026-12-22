from rest_framework import serializers
from bookings.models import Booking

class BookingsSerializer(serializers.ModelSerializer):
    event_name = serializers.CharField(source='event.name',read_only=True)
    event_date = serializers.DateField(source='event.date',read_only=True)
    event_time = serializers.TimeField(source='event.time',read_only=True)
    event_venue = serializers.CharField(source='event.venue',read_only=True)
    event_image = serializers.ImageField(source='event.image',read_only=True)
    event_is_cancelled = serializers.BooleanField(source='event.is_cancelled',read_only=True)
    username = serializers.CharField(source='user.username',read_only=True)
    customer_name = serializers.CharField(source='user.username',read_only=True)

    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ('amount','status','payment_status','refund_status','created_at','user','order_id','payment_id','refund_id','ticket_code','expires_at')

