from rest_framework import generics
from rest_framework.parsers import MultiPartParser,FormParser
from django.conf import settings
from django.utils import timezone
from google import genai
from rest_framework import status
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from events.models import Event
from events.serializers import EventSerializer
from events.permissions import IsOrganizerOrReadOnly

class EventView(generics.ListCreateAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsOrganizerOrReadOnly]
    parser_classes = [MultiPartParser,FormParser]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.role == "organizer":
            return Event.objects.filter(organizer=user)
        return Event.objects.all()

    def perform_create(self,serializer):
        serializer.save(organizer=self.request.user,available_seats=serializer.validated_data['total_seats'])

class EventDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsOrganizerOrReadOnly]
    parser_classes = [MultiPartParser,FormParser]


class AIChatBot(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [TokenAuthentication]

    def post(self, request):
        # Read and check the message sent by the React chatbot.
        user_message = str(request.data.get('message', '')).strip()
        if not user_message:
            return Response(
                {'error': 'Message is required'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(user_message) > 1200:
            return Response(
                {'error': 'Please keep your message under 1200 characters'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not settings.GEMINI_API_KEY:
            return Response(
                {'reply': 'The chatbot is not configured yet. Add GEMINI_API_KEY to backend/.env.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        # Give Gemini a short list of real upcoming events from this project.
        events = Event.objects.filter(date__gte=timezone.localdate()).order_by('date', 'time')[:20]
        event_lines = []
        for event in events:
            event_lines.append(
                f"- {event.name}: {event.date} at {event.time}, {event.venue}; "
                f"price ₹{event.price}; {event.available_seats} seats currently available. "
                f"Details: {event.description[:300]}"
            )

        if event_lines:
            event_information = '\n'.join(event_lines)
        else:
            event_information = 'There are no upcoming events listed right now.'

        prompt = (
            'You are a helpful assistant for an event booking website. '
            'Answer briefly and use the event information below when asked about events. '
            'Do not invent events, prices, dates, venues, or seat counts. '
            'Seat counts can change, so ask the user to check the event page before booking. '
            'You cannot make bookings, take payments, or issue refunds.\n\n'
            f'Event information:\n{event_information}\n\n'
            f'User message: {user_message}'
        )

        try:
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
            )
            answer = (response.text or '').strip()
            return Response({'reply': answer or 'Sorry, I could not generate a response.'})
        except Exception:
            return Response(
                {'reply': 'The chatbot is temporarily unavailable. Please try again.'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

