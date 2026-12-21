from datetime import date, time, timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from accounts.models import MyUser
from events.models import Event


class Command(BaseCommand):
    help = 'Create sample events and a demo organizer'

    def handle(self, *args, **options):
        organizer, created = MyUser.objects.get_or_create(
            username='demo_organizer',
            defaults={'email': 'organizer@example.com', 'role': 'organizer'}
        )
        if created:
            organizer.set_password('DemoOrganizer123!')
            organizer.save()
        samples = [
            ('Kochi Music & Arts Festival', 'An evening of live music, local artists, food stalls and creative performances.', 'Bolgatty Palace, Kochi', 12, time(17, 30), Decimal('799.00'), 250),
            ('Python & AI Developers Meetup', 'Talks, hands-on sessions and networking for Python and AI enthusiasts.', 'Infopark, Kakkanad, Kochi', 20, time(10, 0), Decimal('299.00'), 120),
            ('Kerala Food Carnival', 'Explore Kerala flavours, chef demonstrations and family-friendly food experiences.', 'Marine Drive, Kochi', 28, time(16, 0), Decimal('199.00'), 300),
            ('Startup Founders Summit', 'Meet founders, investors and product builders for a full day of learning.', 'Lulu Convention Centre, Thrissur', 35, time(9, 30), Decimal('999.00'), 180),
            ('Sunset Photography Walk', 'A guided photography walk for beginners and enthusiasts. Bring your camera or phone.', 'Fort Kochi Beach, Kochi', 45, time(16, 30), Decimal('149.00'), 40),
            ('Acoustic Unplugged Night', 'An intimate night featuring independent singers and acoustic performances.', 'Town Hall, Kottayam', 55, time(18, 0), Decimal('499.00'), 150),
        ]
        count = 0
        for name, description, venue, days, event_time, price, seats in samples:
            event, created = Event.objects.get_or_create(
                organizer=organizer, name=name,
                defaults={'description': description, 'venue': venue,
                          'date': date.today()+timedelta(days=days), 'time': event_time,
                          'price': price, 'total_seats': seats, 'available_seats': seats}
            )
            count += int(created)
        self.stdout.write(self.style.SUCCESS(f'Added {count} sample events. Demo organizer: demo_organizer / DemoOrganizer123!'))
