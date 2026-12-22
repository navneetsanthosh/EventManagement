import razorpay
from django.conf import settings
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.utils import timezone
from datetime import timedelta
from rest_framework import status
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
from bookings.models import Booking
from bookings.serializers import BookingsSerializer
from bookings.permissions import IsCustomerOnly
from events.models import Event


def get_razorpay_client():
    return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID,settings.RAZORPAY_KEY_SECRET))


def expire_pending_bookings():
    now = timezone.now()
    expired = Booking.objects.filter(status='pending', expires_at__lte=now)
    for booking in expired:
        with transaction.atomic():
            current = Booking.objects.select_for_update().filter(id=booking.id,status='pending').first()
            if current:
                event = Event.objects.select_for_update().get(id=current.event_id)
                event.available_seats += current.seats
                event.save(update_fields=['available_seats'])
                current.status = 'expired'
                current.save(update_fields=['status'])


class BookingView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsCustomerOnly]

    def get(self,request):
        expire_pending_bookings()
        bookings = Booking.objects.filter(user=request.user).order_by('-created_at')
        serializer = BookingsSerializer(bookings,many=True)
        return Response(serializer.data)

    def post(self,request):
        serializer = BookingsSerializer(data=request.data)
        if serializer.is_valid():
            event = serializer.validated_data['event']
            if event.is_cancelled:
                return Response({'msg': 'This event has been cancelled'}, status=status.HTTP_400_BAD_REQUEST)
            seats = serializer.validated_data['seats']
            if seats <= 0:
                return Response({'msg':'Enter valid number of seats'},status=status.HTTP_400_BAD_REQUEST)
            with transaction.atomic():
                event = Event.objects.select_for_update().get(id=event.id)
                if seats > event.available_seats:
                    return Response({'msg':'Not enough seats available'},status=status.HTTP_400_BAD_REQUEST)
                amount = int(event.price * seats * 100)
                booking = serializer.save(amount=amount,user=request.user,expires_at=timezone.now()+timedelta(minutes=15))
                event.available_seats -= seats
                event.save(update_fields=['available_seats'])
            return Response({'msg':'Booking created successfully','booking_id':booking.id,'expires_at':booking.expires_at},status=status.HTTP_201_CREATED)
        return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)


class StartPayment(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsCustomerOnly]

    def post(self,request,i):
        expire_pending_bookings()
        booking = get_object_or_404(Booking,id=i,user=request.user,status='pending')
        if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
            return Response({'msg':'Add Razorpay test keys in environment variables'},status=status.HTTP_400_BAD_REQUEST)
        client = get_razorpay_client()
        try:
            response_payment = client.order.create({'amount':booking.amount,'currency':'INR'})
            booking.order_id = response_payment['id']
            booking.save()
            return Response({'booking_id':booking.id,'order_id':booking.order_id,'amount':booking.amount,'currency':'INR','key':settings.RAZORPAY_KEY_ID})
        except Exception as error:
            return Response({'msg':'Unable to create Razorpay order','error':str(error)},status=status.HTTP_400_BAD_REQUEST)


class VerifyPayment(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsCustomerOnly]

    def post(self,request):
        booking_id = request.data.get('booking_id')
        payment_id = request.data.get('razorpay_payment_id')
        order_id = request.data.get('razorpay_order_id')
        signature = request.data.get('razorpay_signature')
        if not booking_id or not payment_id or not order_id or not signature:
            return Response({'msg':'Payment details are missing'},status=status.HTTP_400_BAD_REQUEST)
        booking = get_object_or_404(Booking,id=booking_id,order_id=order_id,user=request.user)
        if booking.status != 'pending' or (booking.expires_at and booking.expires_at <= timezone.now()):
            expire_pending_bookings()
            return Response({'msg':'This booking has expired'},status=status.HTTP_400_BAD_REQUEST)
        client = get_razorpay_client()
        try:
            client.utility.verify_payment_signature({'razorpay_order_id':order_id,'razorpay_payment_id':payment_id,'razorpay_signature':signature})
            with transaction.atomic():
                booking = Booking.objects.select_for_update().get(id=booking.id)
                if booking.status != 'pending':
                    return Response({'msg':'This booking is not pending'},status=status.HTTP_400_BAD_REQUEST)
                if booking.expires_at and booking.expires_at <= timezone.now():
                    return Response({'msg':'Booking expired. Contact support if payment was deducted.'},status=status.HTTP_400_BAD_REQUEST)
                booking.payment_id = payment_id
                booking.payment_status = 'completed'
                booking.status = 'completed'
                booking.save()
            return Response({'msg':'Payment successful','booking_id':booking.id})
        except razorpay.errors.SignatureVerificationError:
            return Response({'msg':'Payment verification failed'},status=status.HTTP_400_BAD_REQUEST)
        except Exception as error:
            return Response({'msg':'Unable to verify payment','error':str(error)},status=status.HTTP_400_BAD_REQUEST)


class CancelPendingBooking(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsCustomerOnly]

    def delete(self,request,i):
        booking = get_object_or_404(Booking,id=i,user=request.user,status='pending')
        with transaction.atomic():
            booking = Booking.objects.select_for_update().get(id=i,user=request.user,status='pending')
            event = Event.objects.select_for_update().get(id=booking.event_id)
            event.available_seats += booking.seats
            event.save(update_fields=['available_seats'])
            booking.status = 'cancelled'
            booking.save(update_fields=['status'])
        return Response({'msg':'Booking cancelled successfully'})


class DeleteClosedBooking(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsCustomerOnly]

    def delete(self, request, i):
        booking = get_object_or_404(Booking, id=i, user=request.user)
        if booking.status not in ['cancelled', 'expired', 'refunded']:
            return Response(
                {'msg': 'Only cancelled, expired, or refunded bookings can be deleted'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        booking.delete()
        return Response({'msg': 'Booking removed from your history'})


class ReadBookings(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self,request,i):
        event = get_object_or_404(Event,id=i)
        if request.user.role != 'organizer' or event.organizer != request.user:
            return Response({'msg':'Permission denied'},status=status.HTTP_403_FORBIDDEN)
        bookings = Booking.objects.filter(event__id=i).order_by('-created_at')
        return Response(BookingsSerializer(bookings,many=True).data)


class TicketView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsCustomerOnly]

    def get(self,request,i):
        booking = get_object_or_404(Booking,id=i,user=request.user)
        if booking.status != 'completed' or booking.event.is_cancelled:
            return Response({'msg':'Ticket is not available'},status=status.HTTP_400_BAD_REQUEST)
        return Response(BookingsSerializer(booking).data)


class RequestRefund(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsCustomerOnly]

    def post(self,request,i):
        booking = get_object_or_404(Booking,id=i,user=request.user)
        if booking.status != 'completed' or booking.payment_status != 'completed':
            return Response({'msg':'This booking cannot be refunded'},status=status.HTTP_400_BAD_REQUEST)
        if booking.refund_status == 'initiated':
            return Response({'msg':'Refund is already in progress'},status=status.HTTP_400_BAD_REQUEST)
        if booking.event.date <= timezone.localdate() and not booking.event.is_cancelled:
            return Response({'msg':'Refund is allowed only before the event date'},status=status.HTTP_400_BAD_REQUEST)
        if not booking.payment_id:
            return Response({'msg':'Payment ID is missing'},status=status.HTTP_400_BAD_REQUEST)
        client = get_razorpay_client()
        try:
            refund = client.payment.refund(booking.payment_id,{'amount':booking.amount})
            booking.refund_id = refund['id']
            booking.refund_status = 'initiated'
            booking.status = 'refund_initiated'
            booking.save()
            return Response({'msg':'Refund request sent','refund_status':refund.get('status','pending')})
        except Exception as error:
            return Response({'msg':'Unable to request refund','error':str(error)},status=status.HTTP_400_BAD_REQUEST)


class CheckRefundStatus(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsCustomerOnly]

    def get(self,request):
        bookings = Booking.objects.filter(user=request.user,refund_status='initiated')
        client = get_razorpay_client()
        for booking in bookings:
            try:
                refund = client.refund.fetch(booking.refund_id)
                if refund.get('status') == 'processed':
                    with transaction.atomic():
                        current = Booking.objects.select_for_update().get(id=booking.id)
                        if current.refund_status == 'initiated':
                            event = Event.objects.select_for_update().get(id=current.event.id)
                            event.available_seats += current.seats
                            event.save()
                            current.status = 'refunded'
                            current.payment_status = 'refunded'
                            current.refund_status = 'processed'
                            current.save()
                elif refund.get('status') == 'failed':
                    booking.status = 'completed'
                    booking.refund_status = 'failed'
                    booking.save()
            except Exception:
                pass
        return Response({'msg':'Refund status checked'})



