from rest_framework import viewsets, status, filters, serializers
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.db.models import Q, Count
from .models import Room, Topic, Message, UserProfile, Post, Comment, Resource, DirectMessage, Connection
from .serializers import (
    RoomSerializer, RoomListSerializer, TopicSerializer, 
    MessageSerializer, UserSerializer, UserProfileSerializer,
    PostSerializer, PostListSerializer, CommentSerializer,
    ResourceSerializer, DirectMessageSerializer, ConnectionSerializer
)


class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topic.objects.annotate(room_count=Count('room')).order_by('-room_count')
    serializer_class = TopicSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']


class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.select_related('host', 'topic').prefetch_related('participants')
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'topic__name', 'host__username']
    ordering_fields = ['updated', 'created']
    ordering = ['-updated']

    def get_serializer_class(self):
        if self.action == 'list':
            return RoomListSerializer
        return RoomSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by topic
        topic = self.request.query_params.get('topic', None)
        if topic and topic != 'all':
            queryset = queryset.filter(topic__name__icontains=topic)
        
        # Search query
        q = self.request.query_params.get('q', None)
        if q:
            queryset = queryset.filter(
                Q(name__icontains=q) |
                Q(description__icontains=q) |
                Q(topic__name__icontains=q) |
                Q(host__username__icontains=q)
            )
        
        return queryset

    def perform_create(self, serializer):
        # Always set the host to the current user if authenticated
        if self.request.user.is_authenticated:
            serializer.save(host=self.request.user)
        else:
            # If not authenticated, you might want to raise an error
            # or save without a host (current behavior)
            raise serializers.ValidationError('You must be logged in to create a room')

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def join(self, request, pk=None):
        """Add current user to room participants"""
        room = self.get_object()
        room.participants.add(request.user)
        return Response({'status': 'joined room'})

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def leave(self, request, pk=None):
        """Remove current user from room participants"""
        room = self.get_object()
        room.participants.remove(request.user)
        return Response({'status': 'left room'})

    @action(detail=True, methods=['get'])
    def messages(self, request, pk=None):
        """Get all messages for a room"""
        room = self.get_object()
        messages = room.message_set.select_related('user').order_by('-created')
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)


class MessageViewSet(viewsets.ModelViewSet):
    queryset = Message.objects.select_related('user', 'room').order_by('-created')
    serializer_class = MessageSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by room
        room_id = self.request.query_params.get('room', None)
        if room_id:
            queryset = queryset.filter(room_id=room_id)
        
        # Filter by user
        user_id = self.request.query_params.get('user', None)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        
        return queryset

    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            room = serializer.validated_data.get('room')
            room.participants.add(self.request.user)
            serializer.save(user=self.request.user)
        else:
            serializer.save()


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.select_related('profile').all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['username', 'first_name', 'last_name']

    @action(detail=True, methods=['get'])
    def rooms(self, request, pk=None):
        """Get all rooms created by user"""
        user = self.get_object()
        rooms = user.room_set.all()
        serializer = RoomListSerializer(rooms, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def activity(self, request, pk=None):
        """Get recent activity (messages) by user"""
        user = self.get_object()
        messages = user.message_set.select_related('room').order_by('-created')[:10]
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def follow(self, request, pk=None):
        """Follow a user"""
        user_to_follow = self.get_object()
        if user_to_follow == request.user:
            return Response(
                {'detail': 'You cannot follow yourself'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user_to_follow.profile.followers.add(request.user)
        return Response({'status': 'following', 'followers_count': user_to_follow.profile.followers_count})

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def unfollow(self, request, pk=None):
        """Unfollow a user"""
        user_to_unfollow = self.get_object()
        user_to_unfollow.profile.followers.remove(request.user)
        return Response({'status': 'unfollowed', 'followers_count': user_to_unfollow.profile.followers_count})

    @action(detail=True, methods=['get'])
    def is_following(self, request, pk=None):
        """Check if current user is following this user"""
        user_to_check = self.get_object()
        if request.user.is_authenticated:
            is_following = user_to_check.profile.followers.filter(id=request.user.id).exists()
            return Response({'is_following': is_following})
        return Response({'is_following': False})


@api_view(['GET'])
@permission_classes([AllowAny])
def get_routes(request):
    """API endpoint documentation"""
    routes = [
        {'GET': '/api/'},
        {'GET': '/api/topics/'},
        {'GET': '/api/topics/:id/'},
        {'GET': '/api/rooms/'},
        {'GET': '/api/rooms/:id/'},
        {'POST': '/api/rooms/'},
        {'PUT': '/api/rooms/:id/'},
        {'DELETE': '/api/rooms/:id/'},
        {'POST': '/api/rooms/:id/join/'},
        {'POST': '/api/rooms/:id/leave/'},
        {'GET': '/api/rooms/:id/messages/'},
        {'GET': '/api/messages/'},
        {'GET': '/api/messages/:id/'},
        {'POST': '/api/messages/'},
        {'PUT': '/api/messages/:id/'},
        {'DELETE': '/api/messages/:id/'},
        {'GET': '/api/users/'},
        {'GET': '/api/users/:id/'},
        {'GET': '/api/users/:id/rooms/'},
        {'GET': '/api/users/:id/activity/'},
    ]
    return Response(routes)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    """Register a new user"""
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    password2 = request.data.get('password2')

    # Validation
    if not username or not email or not password:
        return Response(
            {'detail': 'Please provide username, email, and password'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if password != password2:
        return Response(
            {'detail': 'Passwords do not match'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(username=username).exists():
        return Response(
            {'detail': 'Username already exists'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email=email).exists():
        return Response(
            {'detail': 'Email already exists'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Create user
    user = User.objects.create_user(
        username=username.lower(),
        email=email,
        password=password
    )

    # Log the user in
    login(request, user)

    # Return user data
    serializer = UserSerializer(user)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    """Login user"""
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response(
            {'detail': 'Please provide username and password'},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = authenticate(request, username=username.lower(), password=password)

    if user is not None:
        login(request, user)
        serializer = UserSerializer(user)
        return Response(serializer.data)
    else:
        return Response(
            {'detail': 'Invalid credentials'},
            status=status.HTTP_401_UNAUTHORIZED
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_user(request):
    """Logout user"""
    logout(request)
    return Response({'detail': 'Successfully logged out'})


@api_view(['GET'])
@permission_classes([AllowAny])
def current_user(request):
    """Get current authenticated user"""
    if request.user.is_authenticated:
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    return Response({'detail': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    """Update current user's profile"""
    profile = request.user.profile
    serializer = UserProfileSerializer(profile, data=request.data, partial=True)
    
    if serializer.is_valid():
        serializer.save()
        # Return updated user data with profile
        user_serializer = UserSerializer(request.user)
        return Response(user_serializer.data)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# Post ViewSet
class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.select_related('author', 'author__profile').prefetch_related('likes')
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'content', 'tags']
    ordering_fields = ['created', 'updated']
    ordering = ['-created']

    def get_serializer_class(self):
        if self.action == 'list':
            return PostListSerializer
        return PostSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by post type
        post_type = self.request.query_params.get('post_type', None)
        if post_type:
            queryset = queryset.filter(post_type=post_type)
        
        # Filter by author
        author_id = self.request.query_params.get('author', None)
        if author_id:
            queryset = queryset.filter(author_id=author_id)
        
        # Filter by tag
        tag = self.request.query_params.get('tag', None)
        if tag:
            queryset = queryset.filter(tags__icontains=tag)
        
        return queryset

    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            serializer.save(author=self.request.user)
        else:
            raise serializers.ValidationError('You must be logged in to create a post')

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def like(self, request, pk=None):
        """Like a post"""
        post = self.get_object()
        post.likes.add(request.user)
        return Response({
            'status': 'liked',
            'likes_count': post.likes_count
        })

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def unlike(self, request, pk=None):
        """Unlike a post"""
        post = self.get_object()
        post.likes.remove(request.user)
        return Response({
            'status': 'unliked',
            'likes_count': post.likes_count
        })

    @action(detail=True, methods=['get'])
    def comments(self, request, pk=None):
        """Get all comments for a post"""
        post = self.get_object()
        comments = post.comment_set.select_related('author').order_by('created')
        serializer = CommentSerializer(comments, many=True)
        return Response(serializer.data)


# Comment ViewSet
class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.select_related('author', 'post').order_by('created')
    serializer_class = CommentSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by post
        post_id = self.request.query_params.get('post', None)
        if post_id:
            queryset = queryset.filter(post_id=post_id)
        
        return queryset

    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            serializer.save(author=self.request.user)
        else:
            raise serializers.ValidationError('You must be logged in to comment')


# Resource ViewSet
class ResourceViewSet(viewsets.ModelViewSet):
    queryset = Resource.objects.select_related('author', 'topic').prefetch_related('upvotes')
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'tags']
    ordering_fields = ['created', 'updated']
    ordering = ['-created']

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by resource type
        resource_type = self.request.query_params.get('resource_type', None)
        if resource_type:
            queryset = queryset.filter(resource_type=resource_type)
        
        # Filter by topic
        topic_id = self.request.query_params.get('topic', None)
        if topic_id:
            queryset = queryset.filter(topic_id=topic_id)
        
        # Filter by tag
        tag = self.request.query_params.get('tag', None)
        if tag:
            queryset = queryset.filter(tags__icontains=tag)
        
        return queryset

    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            serializer.save(author=self.request.user)
        else:
            raise serializers.ValidationError('You must be logged in to create a resource')

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def upvote(self, request, pk=None):
        """Upvote a resource"""
        resource = self.get_object()
        resource.upvotes.add(request.user)
        return Response({
            'status': 'upvoted',
            'upvotes_count': resource.upvotes_count
        })

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def remove_upvote(self, request, pk=None):
        """Remove upvote from a resource"""
        resource = self.get_object()
        resource.upvotes.remove(request.user)
        return Response({
            'status': 'upvote removed',
            'upvotes_count': resource.upvotes_count
        })


# DirectMessage ViewSet
class DirectMessageViewSet(viewsets.ModelViewSet):
    queryset = DirectMessage.objects.select_related('sender', 'recipient').order_by('-created')
    serializer_class = DirectMessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Get messages where user is sender or recipient
        queryset = DirectMessage.objects.filter(
            Q(sender=user) | Q(recipient=user)
        ).select_related('sender', 'recipient')
        
        # Filter by conversation with specific user
        other_user_id = self.request.query_params.get('with_user', None)
        if other_user_id:
            queryset = queryset.filter(
                (Q(sender=user) & Q(recipient_id=other_user_id)) |
                (Q(sender_id=other_user_id) & Q(recipient=user))
            )
        
        return queryset.order_by('-created')

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

    @action(detail=False, methods=['get'])
    def conversations(self, request):
        """Get list of users you have conversations with"""
        user = request.user
        
        # Get all users you've messaged or received messages from
        sent_to = DirectMessage.objects.filter(sender=user).values_list('recipient_id', flat=True).distinct()
        received_from = DirectMessage.objects.filter(recipient=user).values_list('sender_id', flat=True).distinct()
        
        user_ids = set(list(sent_to) + list(received_from))
        users = User.objects.filter(id__in=user_ids).select_related('profile')
        
        # For each user, get the last message and unread count
        conversations = []
        for other_user in users:
            last_message = DirectMessage.objects.filter(
                (Q(sender=user) & Q(recipient=other_user)) |
                (Q(sender=other_user) & Q(recipient=user))
            ).order_by('-created').first()
            
            unread_count = DirectMessage.objects.filter(
                sender=other_user,
                recipient=user,
                read=False
            ).count()
            
            conversations.append({
                'user': UserSerializer(other_user).data,
                'last_message': DirectMessageSerializer(last_message).data if last_message else None,
                'unread_count': unread_count
            })
        
        # Sort by last message time
        conversations.sort(key=lambda x: x['last_message']['created'] if x['last_message'] else '', reverse=True)
        
        return Response(conversations)

    @action(detail=False, methods=['get'])
    def unread_count(self, request):
        """Get total unread message count"""
        count = DirectMessage.objects.filter(
            recipient=request.user,
            read=False
        ).count()
        return Response({'unread_count': count})

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        """Mark a message as read"""
        message = self.get_object()
        if message.recipient == request.user:
            message.read = True
            message.save()
            return Response({'status': 'marked as read'})
        return Response(
            {'detail': 'You can only mark your own messages as read'},
            status=status.HTTP_403_FORBIDDEN
        )


# Connection ViewSet
class ConnectionViewSet(viewsets.ModelViewSet):
    queryset = Connection.objects.select_related('from_user', 'to_user').order_by('-created')
    serializer_class = ConnectionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Get connections where user is involved
        return Connection.objects.filter(
            Q(from_user=user) | Q(to_user=user)
        ).select_related('from_user', 'to_user')

    def perform_create(self, serializer):
        """Send a connection request"""
        to_user_id = serializer.validated_data.get('to_user').id
        from_user = self.request.user
        
        # Check if connection already exists
        existing = Connection.objects.filter(
            (Q(from_user=from_user) & Q(to_user_id=to_user_id)) |
            (Q(from_user_id=to_user_id) & Q(to_user=from_user))
        ).first()
        
        if existing:
            raise serializers.ValidationError('Connection request already exists')
        
        serializer.save(from_user=from_user, status='pending')

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        """Accept a connection request"""
        connection = self.get_object()
        if connection.to_user != request.user:
            return Response(
                {'detail': 'You can only accept requests sent to you'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        connection.status = 'accepted'
        connection.save()
        return Response({'status': 'connection accepted'})

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """Reject a connection request"""
        connection = self.get_object()
        if connection.to_user != request.user:
            return Response(
                {'detail': 'You can only reject requests sent to you'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        connection.status = 'rejected'
        connection.save()
        return Response({'status': 'connection rejected'})

    @action(detail=False, methods=['get'])
    def pending(self, request):
        """Get pending connection requests"""
        requests = Connection.objects.filter(
            to_user=request.user,
            status='pending'
        ).select_related('from_user')
        serializer = self.get_serializer(requests, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def accepted(self, request):
        """Get accepted connections"""
        user = request.user
        connections = Connection.objects.filter(
            (Q(from_user=user) | Q(to_user=user)) &
            Q(status='accepted')
        ).select_related('from_user', 'to_user')
        serializer = self.get_serializer(connections, many=True)
        return Response(serializer.data)

