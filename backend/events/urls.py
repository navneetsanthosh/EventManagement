from django.urls import path
from .views import EventView,EventDetail,AIChatBot,CancelEvent

urlpatterns = [
    path('chatbot/',AIChatBot.as_view()),
    path('event/',EventView.as_view()),
    path('event/<int:pk>/',EventDetail.as_view()),
    path('event/<int:pk>/cancel/',CancelEvent.as_view()),
]

