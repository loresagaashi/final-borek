from django.urls import path

from . import views

urlpatterns = [
    path("", views.item_list_create, name="item_list_create"),
    path("<int:item_id>/", views.item_detail, name="item_detail"),
]


