from django.db import models
from django.utils import timezone
from datetime import timedelta
from events.models import Event
from accounts.models import MyUser

class Booking(models.Model):
    status_choices = (
        ('pending','Pending'),
        ('completed','Completed'),
        ('expired','Expired'),
        ('cancelled','Cancelled'),
        ('refund_initiated','Refund Initiated'),
        ('refunded','Refunded'),
    )
    payment_status_choices = (
        ('pending','Pending'),
        ('completed','Completed'),
        ('refunded','Refunded'),
    )
    refund_status_choices = (
        ('none','None'),
        ('initiated','Initiated'),
        ('processed','Processed'),
        ('failed','Failed'),
    )

    event = models.ForeignKey(Event,on_delete=models.CASCADE)
    user = models.ForeignKey(MyUser,on_delete=models.CASCADE)
    seats = models.IntegerField()
    amount = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=100,choices=status_choices,default='pending')
    payment_status = models.CharField(max_length=30,choices=payment_status_choices,default='pending')
    refund_status = models.CharField(max_length=30,choices=refund_status_choices,default='none')
    ticket_code = models.CharField(max_length=100,default='',blank=True)
    expires_at = models.DateTimeField(null=True,blank=True)
    order_id = models.CharField(max_length=100,null=True,blank=True)
    payment_id = models.CharField(max_length=100,null=True,blank=True)
    refund_id = models.CharField(max_length=100,null=True,blank=True)

    def __str__(self):
        return self.event.name
