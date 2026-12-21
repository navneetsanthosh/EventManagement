from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [
        ('bookings', '0005_rename_ticker_code_booking_ticket_code'),
    ]

    operations = [
        migrations.AddField(
            model_name='booking',
            name='payment_status',
            field=models.CharField(choices=[('pending', 'Pending'), ('completed', 'Completed'), ('refunded', 'Refunded')], default='pending', max_length=30),
        ),
        migrations.AddField(
            model_name='booking',
            name='refund_status',
            field=models.CharField(choices=[('none', 'None'), ('initiated', 'Initiated'), ('processed', 'Processed'), ('failed', 'Failed')], default='none', max_length=30),
        ),
        migrations.AddField(
            model_name='booking',
            name='payment_id',
            field=models.CharField(blank=True, max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='booking',
            name='refund_id',
            field=models.CharField(blank=True, max_length=100, null=True),
        ),
        migrations.AlterField(
            model_name='booking',
            name='status',
            field=models.CharField(choices=[('pending', 'Pending'), ('completed', 'Completed'), ('expired', 'Expired'), ('cancelled', 'Cancelled'), ('refund_initiated', 'Refund Initiated'), ('refunded', 'Refunded')], default='pending', max_length=100),
        ),
        migrations.AlterField(
            model_name='booking',
            name='ticket_code',
            field=models.CharField(blank=True, default='', max_length=100),
        ),
    ]
