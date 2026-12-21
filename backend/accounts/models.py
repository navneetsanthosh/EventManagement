from django.contrib.auth.models import AbstractUser
from django.db import models

class MyUser(AbstractUser):
    role_choices = (
        ('organizer','Organizer'),
        ('customer','Customer'),
    )

    role = models.CharField(max_length=100,choices=role_choices,default='customer')
    phone = models.IntegerField(null=True,blank=True)