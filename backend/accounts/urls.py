from django.urls import path
from rest_framework.authtoken.views import obtain_auth_token
from .views import RegisterView,GetUserDetails,LogoutView

urlpatterns = [
    path('register/',RegisterView.as_view()),
    path('login/',obtain_auth_token),
    path('userdetails/',GetUserDetails.as_view()),
    path('logout/',LogoutView.as_view()),
]