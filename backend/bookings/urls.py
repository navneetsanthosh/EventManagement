from django.urls import path
from .views import BookingView, StartPayment, VerifyPayment, ReadBookings, CancelPendingBooking, DeleteClosedBooking, TicketView, RequestRefund, CheckRefundStatus

urlpatterns = [
    path('booking/',BookingView.as_view()),
    path('startpayment/<int:i>/',StartPayment.as_view()),
    path('verify/',VerifyPayment.as_view()),
    path('readbookings/<int:i>/',ReadBookings.as_view()),
    path('cancelbooking/<int:i>/',CancelPendingBooking.as_view()),
    path('deletebooking/<int:i>/',DeleteClosedBooking.as_view()),
    path('ticket/<int:i>/',TicketView.as_view()),
    path('refund/<int:i>/',RequestRefund.as_view()),
    path('checkrefund/',CheckRefundStatus.as_view()),
]
