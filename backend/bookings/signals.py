from django.db.models.signals import post_save
from django.dispatch import receiver
from bookings.models import Booking

@receiver(post_save,sender=Booking)
def create_ticket(sender,instance,created,**kwargs):
    if instance.status == 'completed' and instance.ticket_code == '':
        instance.ticket_code = 'TKT-' + str(1000 + instance.id)
        instance.save(update_fields=['ticket_code'])
