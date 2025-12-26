from django.contrib import admin
from .models import (
    Room, Topic, Message, UserProfile, Post, Comment, 
    Resource, DirectMessage, Connection
)

admin.site.register(Room)
admin.site.register(Topic)
admin.site.register(Message)
admin.site.register(UserProfile)
admin.site.register(Post)
admin.site.register(Comment)
admin.site.register(Resource)
admin.site.register(DirectMessage)
admin.site.register(Connection)
