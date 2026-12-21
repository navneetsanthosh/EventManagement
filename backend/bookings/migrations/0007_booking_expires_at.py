from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('bookings', '0006_booking_refund_and_payment_fields')]
    operations = [migrations.AddField(model_name='booking', name='expires_at', field=models.DateTimeField(blank=True, null=True))]
