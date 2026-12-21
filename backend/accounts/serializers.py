from rest_framework import serializers
from .models import MyUser

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = MyUser
        fields = ('username','password','email','role','phone')
        extra_kwargs = {'password':{'write_only':True}}  #or password=serializers.CharField(write_only=True)

    def create(self, validated_data):
        return MyUser.objects.create_user(**validated_data)