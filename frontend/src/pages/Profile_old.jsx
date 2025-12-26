import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/axios';
import './Profile.css';

function Profile({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editSection, setEditSection] = useState(null); // 'basic', 'about', 'experience', 'education', 'skills'
  const [editData, setEditData] = useState({});
  const [activeTab, setActiveTab] = useState('posts');

  const isOwnProfile = user && user.id === parseInt(id);

  useEffect(() => {
    fetchProfileData();
  }, [id]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      
      // Fetch user data
      const userRes = await api.get(`/users/${id}/`);
      setProfileData(userRes.data);
      
      // Fetch posts by this user
      try {
        const postsRes = await api.get(`/posts/?author=${id}`);
        setPosts(postsRes.data || []);
      } catch (err) {
        console.log('Posts not available');
        setPosts([]);
      }
      
      // Fetch activity and rooms
      try {
        const activityRes = await api.get(`/users/${id}/activity/`);
        setMessages(activityRes.data || []);
      } catch (err) {
        console.log('Activity not available');
        setMessages([]);
      }
      
      try {
        const roomsRes = await api.get(`/users/${id}/rooms/`);
        setRooms(roomsRes.data || []);
      } catch (err) {
        console.log('Rooms not available');
        setRooms([]);
      }
      
      // Initialize edit data
      setEditData({
        bio: userRes.data.profile?.bio || '',
        headline: userRes.data.profile?.headline || '',
        location: userRes.data.profile?.location || '',
        website: userRes.data.profile?.website || '',
        github: userRes.data.profile?.github || '',
        linkedin: userRes.data.profile?.linkedin || '',
        twitter: userRes.data.profile?.twitter || '',
        skills: userRes.data.profile?.skills || '',
        experience: userRes.data.profile?.experience || '',
        education: userRes.data.profile?.education || '',
      });

      // Check if following
      if (user && !isOwnProfile) {
        try {
          const followRes = await api.get(`/users/${id}/is_following/`);
          setIsFollowing(followRes.data.is_following);
        } catch (err) {
          setIsFollowing(false);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (isFollowing) {
        await api.post(`/users/${id}/unfollow/`);
        setIsFollowing(false);
        setProfileData(prev => ({
          ...prev,
          profile: {
            ...prev.profile,
            followers_count: prev.profile.followers_count - 1
          }
        }));
      } else {
        await api.post(`/users/${id}/follow/`);
        setIsFollowing(true);
        setProfileData(prev => ({
          ...prev,
          profile: {
            ...prev.profile,
            followers_count: prev.profile.followers_count + 1
          }
        }));
      }
    } catch (error) {
      console.error('Error following/unfollowing:', error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await api.put('/profile/update/', editData);
      setIsEditing(false);
      fetchProfileData();
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (!profileData) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="error-state card">
            <h2>Profile Not Found</h2>
            <p>The user you're looking for doesn't exist.</p>
            <Link to="/" className="btn btn-primary">Go Home</Link>
          </div>
        </div>
      </div>
    );
  }

  const profile = profileData.profile || {};

  return (
    <div className="profile-page fade-in">
      <div className="container">
        {/* Profile Header */}
        <div className="profile-header-card card">
          <div className="profile-banner"></div>
          <div className="profile-header-content">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar-large">
                {profile.profile_picture ? (
                  <img src={profile.profile_picture} alt={profileData.username} />
                ) : (
                  profileData.username[0].toUpperCase()
                )}
              </div>
            </div>

            <div className="profile-info">
              <h1 className="profile-name">{profileData.username}</h1>
              <p className="profile-bio">{profile.bio || 'No bio yet'}</p>
              
              {profile.location && (
                <div className="profile-meta-item">
                  <span>📍</span> {profile.location}
                </div>
              )}

              <div className="profile-stats">
                <div className="stat">
                  <strong>{profile.followers_count || 0}</strong>
                  <span>Followers</span>
                </div>
                <div className="stat">
                  <strong>{profile.following_count || 0}</strong>
                  <span>Following</span>
                </div>
                <div className="stat">
                  <strong>{rooms.length}</strong>
                  <span>Rooms</span>
                </div>
              </div>

              {/* Social Links */}
              {(profile.website || profile.github || profile.linkedin || profile.twitter) && (
                <div className="social-links">
                  {profile.website && (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="social-link">
                      🌐 Website
                    </a>
                  )}
                  {profile.github && (
                    <a href={`https://github.com/${profile.github}`} target="_blank" rel="noopener noreferrer" className="social-link">
                      💻 GitHub
                    </a>
                  )}
                  {profile.linkedin && (
                    <a href={`https://linkedin.com/in/${profile.linkedin}`} target="_blank" rel="noopener noreferrer" className="social-link">
                      💼 LinkedIn
                    </a>
                  )}
                  {profile.twitter && (
                    <a href={`https://twitter.com/${profile.twitter}`} target="_blank" rel="noopener noreferrer" className="social-link">
                      🐦 Twitter
                    </a>
                  )}
                </div>
              )}

              <div className="profile-actions">
                {isOwnProfile ? (
                  <button onClick={() => setIsEditing(!isEditing)} className="btn btn-primary">
                    {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                  </button>
                ) : (
                  <button 
                    onClick={handleFollow}
                    className={`btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
                  >
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Edit Profile Form */}
        {isEditing && (
          <div className="edit-profile-card card">
            <h2>Edit Profile</h2>
            <div className="edit-form">
              <div className="form-group">
                <label>Bio</label>
                <textarea
                  value={editData.bio}
                  onChange={(e) => setEditData({...editData, bio: e.target.value})}
                  placeholder="Tell us about yourself..."
                  rows="4"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    value={editData.location}
                    onChange={(e) => setEditData({...editData, location: e.target.value})}
                    placeholder="e.g., San Francisco, CA"
                  />
                </div>

                <div className="form-group">
                  <label>Website</label>
                  <input
                    type="url"
                    value={editData.website}
                    onChange={(e) => setEditData({...editData, website: e.target.value})}
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>GitHub Username</label>
                  <input
                    type="text"
                    value={editData.github}
                    onChange={(e) => setEditData({...editData, github: e.target.value})}
                    placeholder="yourusername"
                  />
                </div>

                <div className="form-group">
                  <label>LinkedIn Username</label>
                  <input
                    type="text"
                    value={editData.linkedin}
                    onChange={(e) => setEditData({...editData, linkedin: e.target.value})}
                    placeholder="yourusername"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Twitter Handle</label>
                <input
                  type="text"
                  value={editData.twitter}
                  onChange={(e) => setEditData({...editData, twitter: e.target.value})}
                  placeholder="@yourusername"
                />
              </div>

              <button onClick={handleSaveProfile} className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="profile-tabs">
          <button
            className={`tab ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            Activity
          </button>
          <button
            className={`tab ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            Rooms
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'activity' && (
          <div className="activity-section">
            <h2>Recent Activity</h2>
            {messages.length === 0 ? (
              <div className="empty-state card">
                <p>No recent activity</p>
              </div>
            ) : (
              <div className="activity-list">
                {messages.map((message) => (
                  <div key={message.id} className="activity-item card">
                    <div className="activity-header">
                      <span className="activity-time">
                        {new Date(message.created).toLocaleDateString()}
                      </span>
                      <Link to={`/room/${message.room?.id}`} className="room-link">
                        in {message.room?.name}
                      </Link>
                    </div>
                    <p className="activity-message">{message.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'rooms' && (
          <div className="rooms-section">
            <h2>Created Rooms</h2>
            {rooms.length === 0 ? (
              <div className="empty-state card">
                <p>No rooms created yet</p>
              </div>
            ) : (
              <div className="rooms-grid">
                {rooms.map((room) => (
                  <Link to={`/room/${room.id}`} key={room.id} className="room-card card">
                    <div className="room-topic">{room.topic?.name || 'General'}</div>
                    <h3 className="room-title">{room.name}</h3>
                    <p className="room-description">{room.description}</p>
                    <div className="room-meta">
                      <span>💬 {room.message_count || 0}</span>
                      <span>👥 {room.participant_count || 0}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
