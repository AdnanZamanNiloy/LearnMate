import { useState, useEffect } from 'react';
import axios from 'axios';
import './Feed.css';

const API_URL = 'http://localhost:8000/api';

const Feed = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreatePost, setShowCreatePost] = useState(false);
    const [filter, setFilter] = useState('all');
    const [newPost, setNewPost] = useState({
        post_type: 'text',
        title: '',
        content: '',
        resource_url: '',
        tags: ''
    });
    const [comment, setComment] = useState({});
    const [showComments, setShowComments] = useState({});

    useEffect(() => {
        fetchPosts();
    }, [filter]);

    const fetchPosts = async () => {
        try {
            setLoading(true);
            let url = `${API_URL}/posts/`;
            if (filter !== 'all') {
                url += `?post_type=${filter}`;
            }
            const response = await axios.get(url, { withCredentials: true });
            setPosts(response.data.results || response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching posts:', error);
            setLoading(false);
        }
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/posts/`, newPost, { withCredentials: true });
            setShowCreatePost(false);
            setNewPost({
                post_type: 'text',
                title: '',
                content: '',
                resource_url: '',
                tags: ''
            });
            fetchPosts();
        } catch (error) {
            console.error('Error creating post:', error);
            alert('Please login to create a post');
        }
    };

    const handleLike = async (postId, isLiked) => {
        try {
            if (isLiked) {
                await axios.post(`${API_URL}/posts/${postId}/unlike/`, {}, { withCredentials: true });
            } else {
                await axios.post(`${API_URL}/posts/${postId}/like/`, {}, { withCredentials: true });
            }
            fetchPosts();
        } catch (error) {
            console.error('Error liking post:', error);
            alert('Please login to like posts');
        }
    };

    const handleComment = async (postId) => {
        try {
            const content = comment[postId];
            if (!content || !content.trim()) return;
            
            await axios.post(`${API_URL}/comments/`, {
                post: postId,
                content: content.trim()
            }, { withCredentials: true });
            
            setComment({ ...comment, [postId]: '' });
            fetchPosts();
        } catch (error) {
            console.error('Error adding comment:', error);
            alert('Please login to comment');
        }
    };

    const getPostTypeIcon = (type) => {
        switch(type) {
            case 'resource': return '📚';
            case 'question': return '❓';
            case 'achievement': return '🏆';
            default: return '💭';
        }
    };

    const getPostTypeBadge = (type) => {
        const labels = {
            text: 'Post',
            resource: 'Resource',
            question: 'Question',
            achievement: 'Achievement'
        };
        return labels[type] || 'Post';
    };

    if (loading) {
        return <div className="feed-container"><div className="loading">Loading posts...</div></div>;
    }

    return (
        <div className="feed-container">
            <div className="feed-header">
                <h1>Feed</h1>
                <button className="create-post-btn" onClick={() => setShowCreatePost(true)}>
                    + Create Post
                </button>
            </div>

            <div className="feed-filters">
                <button 
                    className={filter === 'all' ? 'active' : ''} 
                    onClick={() => setFilter('all')}
                >
                    All Posts
                </button>
                <button 
                    className={filter === 'text' ? 'active' : ''} 
                    onClick={() => setFilter('text')}
                >
                    💭 Posts
                </button>
                <button 
                    className={filter === 'resource' ? 'active' : ''} 
                    onClick={() => setFilter('resource')}
                >
                    📚 Resources
                </button>
                <button 
                    className={filter === 'question' ? 'active' : ''} 
                    onClick={() => setFilter('question')}
                >
                    ❓ Questions
                </button>
                <button 
                    className={filter === 'achievement' ? 'active' : ''} 
                    onClick={() => setFilter('achievement')}
                >
                    🏆 Achievements
                </button>
            </div>

            {showCreatePost && (
                <div className="modal-overlay" onClick={() => setShowCreatePost(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Create New Post</h2>
                        <form onSubmit={handleCreatePost}>
                            <div className="form-group">
                                <label>Post Type</label>
                                <select
                                    value={newPost.post_type}
                                    onChange={(e) => setNewPost({...newPost, post_type: e.target.value})}
                                    required
                                >
                                    <option value="text">Text Post</option>
                                    <option value="resource">Resource</option>
                                    <option value="question">Question</option>
                                    <option value="achievement">Achievement</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    value={newPost.title}
                                    onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                                    placeholder="Give your post a title"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Content</label>
                                <textarea
                                    value={newPost.content}
                                    onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                                    placeholder="Share your thoughts..."
                                    rows="6"
                                    required
                                />
                            </div>

                            {(newPost.post_type === 'resource' || newPost.post_type === 'achievement') && (
                                <div className="form-group">
                                    <label>Resource URL</label>
                                    <input
                                        type="url"
                                        value={newPost.resource_url}
                                        onChange={(e) => setNewPost({...newPost, resource_url: e.target.value})}
                                        placeholder="https://..."
                                    />
                                </div>
                            )}

                            <div className="form-group">
                                <label>Tags (comma-separated)</label>
                                <input
                                    type="text"
                                    value={newPost.tags}
                                    onChange={(e) => setNewPost({...newPost, tags: e.target.value})}
                                    placeholder="python, django, react"
                                />
                            </div>

                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowCreatePost(false)} className="btn-secondary">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    Post
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="posts-list">
                {posts.length === 0 ? (
                    <div className="no-posts">
                        <p>No posts yet. Be the first to post!</p>
                        <button onClick={() => setShowCreatePost(true)}>Create Post</button>
                    </div>
                ) : (
                    posts.map(post => (
                        <div key={post.id} className="post-card">
                            <div className="post-header">
                                <div className="post-author">
                                    <div className="author-avatar">
                                        {post.author.profile?.profile_picture ? (
                                            <img src={post.author.profile.profile_picture} alt={post.author.username} />
                                        ) : (
                                            <div className="avatar-placeholder">
                                                {post.author.username[0].toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                    <div className="author-info">
                                        <h3>{post.author.username}</h3>
                                        {post.author.profile?.headline && (
                                            <p className="author-headline">{post.author.profile.headline}</p>
                                        )}
                                        <span className="post-date">
                                            {new Date(post.created).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <span className={`post-type-badge ${post.post_type}`}>
                                    {getPostTypeIcon(post.post_type)} {getPostTypeBadge(post.post_type)}
                                </span>
                            </div>

                            <div className="post-content">
                                <h2>{post.title}</h2>
                                <p>{post.content}</p>
                                {post.resource_url && (
                                    <a href={post.resource_url} target="_blank" rel="noopener noreferrer" className="resource-link">
                                        View Resource →
                                    </a>
                                )}
                                {post.tags && (
                                    <div className="post-tags">
                                        {post.tags.split(',').map((tag, index) => (
                                            <span key={index} className="tag">#{tag.trim()}</span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="post-actions">
                                <button 
                                    className={`action-btn ${post.is_liked ? 'liked' : ''}`}
                                    onClick={() => handleLike(post.id, post.is_liked)}
                                >
                                    {post.is_liked ? '❤️' : '🤍'} {post.likes_count}
                                </button>
                                <button 
                                    className="action-btn"
                                    onClick={() => setShowComments({...showComments, [post.id]: !showComments[post.id]})}
                                >
                                    💬 {post.comments_count}
                                </button>
                            </div>

                            {showComments[post.id] && (
                                <div className="comments-section">
                                    <div className="comments-list">
                                        {post.comments && post.comments.length > 0 ? (
                                            post.comments.map(c => (
                                                <div key={c.id} className="comment">
                                                    <strong>{c.author.username}</strong>
                                                    <p>{c.content}</p>
                                                    <span className="comment-date">
                                                        {new Date(c.created).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="no-comments">No comments yet</p>
                                        )}
                                    </div>
                                    <div className="comment-form">
                                        <input
                                            type="text"
                                            value={comment[post.id] || ''}
                                            onChange={(e) => setComment({...comment, [post.id]: e.target.value})}
                                            placeholder="Add a comment..."
                                            onKeyPress={(e) => e.key === 'Enter' && handleComment(post.id)}
                                        />
                                        <button onClick={() => handleComment(post.id)}>Send</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Feed;
