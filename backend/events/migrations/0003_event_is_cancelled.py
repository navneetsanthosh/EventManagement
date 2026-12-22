from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [('events', '0002_event_image')]
    operations = [migrations.AddField(model_name='event', name='is_cancelled', field=models.BooleanField(default=False))]
