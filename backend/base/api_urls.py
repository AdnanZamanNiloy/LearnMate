from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .api_views import (
    TopicViewSet, RoomViewSet, MessageViewSet, 
    UserViewSet, get_routes, register_user, login_user, logout_user, current_user, update_profile,
    PostViewSet, CommentViewSet, ResourceViewSet, DirectMessageViewSet, ConnectionViewSet
)

router = DefaultRouter()
router.register(r'topics', TopicViewSet, basename='topic')
router.register(r'rooms', RoomViewSet, basename='room')
router.register(r'messages', MessageViewSet, basename='message')
router.register(r'users', UserViewSet, basename='user')
router.register(r'posts', PostViewSet, basename='post')
router.register(r'comments', CommentViewSet, basename='comment')
router.register(r'resources', ResourceViewSet, basename='resource')
router.register(r'direct-messages', DirectMessageViewSet, basename='direct-message')
router.register(r'connections', ConnectionViewSet, basename='connection')

urlpatterns = [
    path('', get_routes, name='api-routes'),
    path('register/', register_user, name='register'),
    path('login/', login_user, name='login'),
    path('logout/', logout_user, name='logout'),
    path('me/', current_user, name='current-user'),
    path('profile/update/', update_profile, name='update-profile'),
    path('', include(router.urls)),
]
