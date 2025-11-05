from django.db import models
from django.contrib.auth.models import AbstractBaseUser



# Create your models here.
class CustomerUser(AbstractBaseUser):
    phone = models.CharField(max_length=20, blank=True, null=True)



