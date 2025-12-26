from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Room, Topic, Message, UserProfile, Post, Comment, Resource, DirectMessage, Connection


class UserProfileSerializer(serializers.ModelSerializer):
    followers_count = serializers.ReadOnlyField()
    following_count = serializers.ReadOnlyField()
    skills_list = serializers.ReadOnlyField(source='get_skills_list')
    
    class Meta:
        model = UserProfile
        fields = [
            'id', 'bio', 'profile_picture', 'cover_photo', 'location', 'website',
            'github', 'linkedin', 'twitter', 'followers_count', 
            'following_count', 'headline', 'skills', 'skills_list',
            'experience', 'education', 'created', 'updated'
        ]


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'profile']


class TopicSerializer(serializers.ModelSerializer):
    room_count = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = ['id', 'name', 'room_count']

    def get_room_count(self, obj):
        return obj.room_set.count()


class MessageSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.IntegerField(write_only=True, required=False)

    class Meta:
        model = Message
        fields = ['id', 'user', 'user_id', 'room', 'body', 'created', 'updated']
        read_only_fields = ['created', 'updated']


class RoomSerializer(serializers.ModelSerializer):
    host = UserSerializer(read_only=True)
    host_id = serializers.IntegerField(write_only=True, required=False)
    topic = TopicSerializer(read_only=True)
    topic_id = serializers.IntegerField(write_only=True)
    participants = UserSerializer(many=True, read_only=True)
    participants_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    message_count = serializers.SerializerMethodField()
    participant_count = serializers.SerializerMethodField()
    messages = MessageSerializer(many=True, read_only=True, source='message_set')

    class Meta:
        model = Room
        fields = [
            'id', 'host', 'host_id', 'topic', 'topic_id', 'name', 
            'description', 'participants', 'participants_ids',
            'message_count', 'participant_count', 'messages',
            'created', 'updated'
        ]
        read_only_fields = ['created', 'updated']

    def get_message_count(self, obj):
        return obj.message_set.count()

    def get_participant_count(self, obj):
        return obj.participants.count()


class RoomListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for room listings"""
    host = UserSerializer(read_only=True)
    topic = TopicSerializer(read_only=True)
    message_count = serializers.SerializerMethodField()
    participant_count = serializers.SerializerMethodField()

    class Meta:
        model = Room
        fields = [
            'id', 'host', 'topic', 'name', 'description',
            'message_count', 'participant_count', 'updated'
        ]

    def get_message_count(self, obj):
        return obj.message_set.count()

    def get_participant_count(self, obj):
        return obj.participants.count()


# Post and Comment Serializers
class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    author_id = serializers.IntegerField(write_only=True, required=False)

    class Meta:
        model = Comment
        fields = ['id', 'post', 'author', 'author_id', 'content', 'created', 'updated']
        read_only_fields = ['created', 'updated']


class PostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    author_id = serializers.IntegerField(write_only=True, required=False)
    likes_count = serializers.ReadOnlyField()
    comments_count = serializers.ReadOnlyField()
    comments = CommentSerializer(many=True, read_only=True, source='comment_set')
    is_liked = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            'id', 'author', 'author_id', 'post_type', 'title', 'content',
            'resource_url', 'image', 'tags', 'likes_count', 'comments_count',
            'comments', 'is_liked', 'created', 'updated'
        ]
        read_only_fields = ['created', 'updated']

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(id=request.user.id).exists()
        return False


class PostListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for post listings"""
    author = UserSerializer(read_only=True)
    likes_count = serializers.ReadOnlyField()
    comments_count = serializers.ReadOnlyField()
    is_liked = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            'id', 'author', 'post_type', 'title', 'content', 'image',
            'tags', 'likes_count', 'comments_count', 'is_liked',
            'created', 'updated'
        ]

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(id=request.user.id).exists()
        return False


# Resource Serializer
class ResourceSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    author_id = serializers.IntegerField(write_only=True, required=False)
    topic = TopicSerializer(read_only=True)
    topic_id = serializers.IntegerField(write_only=True, required=False)
    upvotes_count = serializers.ReadOnlyField()
    is_upvoted = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = [
            'id', 'author', 'author_id', 'title', 'description',
            'resource_type', 'url', 'thumbnail', 'tags', 'topic',
            'topic_id', 'upvotes_count', 'is_upvoted', 'created', 'updated'
        ]
        read_only_fields = ['created', 'updated']

    def get_is_upvoted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.upvotes.filter(id=request.user.id).exists()
        return False


# Direct Message Serializer
class DirectMessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)
    recipient = UserSerializer(read_only=True)
    sender_id = serializers.IntegerField(write_only=True, required=False)
    recipient_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = DirectMessage
        fields = [
            'id', 'sender', 'sender_id', 'recipient', 'recipient_id',
            'content', 'read', 'created', 'updated'
        ]
        read_only_fields = ['created', 'updated']


# Connection Serializer
class ConnectionSerializer(serializers.ModelSerializer):
    from_user = UserSerializer(read_only=True)
    to_user = UserSerializer(read_only=True)
    from_user_id = serializers.IntegerField(write_only=True, required=False)
    to_user_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = Connection
        fields = [
            'id', 'from_user', 'from_user_id', 'to_user', 'to_user_id',
            'status', 'created', 'updated'
        ]
        read_only_fields = ['created', 'updated']
