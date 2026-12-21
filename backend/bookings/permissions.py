from rest_framework import permissions

class IsCustomerOnly(permissions.BasePermission):
    def has_permission(self,request,view):

        if(request.method=='GET'):
            return request.user.is_authenticated

        return request.user.is_authenticated and request.user.role == 'customer'

    def has_object_permission(self, request, view, obj):
        if(request.method=='GET'):
            return request.user.is_authenticated

        else:
            return obj.user == request.user