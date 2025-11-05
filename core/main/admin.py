from django.contrib import admin
from .models import *


MODELS = [
    Restaurant,
    MenuItem,
    Order,
    OrderItem,
    Reservation
]



for model in MODELS:
    admin.site.register(model)
