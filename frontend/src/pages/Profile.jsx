import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/axios';
import './Profile.css';

function Profile({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [editData, setEditData] = useState({});
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const fileInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const isOwnProfile = user && user.id === parseInt(id);

  useEffect(() => {
    fetchProfileData();
  }, [id]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      
      const userRes = await api.get(`/users/${id}/`);
      setProfileData(userRes.data);
      
      // Fetch posts by this user
      try {
        const postsRes = await api.get(`/posts/?author=${id}`);
        setPosts(postsRes.data.results || postsRes.data || []);
      } catch (err) {
        setPosts([]);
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
      } else {
        await api.post(`/users/${id}/follow/`);
        setIsFollowing(true);
      }
      fetchProfileData();
    } catch (error) {
      console.error('Error following/unfollowing:', error);
    }
  };

  const handleSaveSection = async (section) => {
    try {
      await api.put('/profile/update/', editData);
      setEditingSection(null);
      fetchProfileData();
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const startEditing = (section) => {
    setEditingSection(section);
  };

  const cancelEditing = () => {
    setEditingSection(null);
    // Reset edit data
    setEditData({
      bio: profileData.profile?.bio || '',
      headline: profileData.profile?.headline || '',
      location: profileData.profile?.location || '',
      website: profileData.profile?.website || '',
      github: profileData.profile?.github || '',
      linkedin: profileData.profile?.linkedin || '',
      twitter: profileData.profile?.twitter || '',
      skills: profileData.profile?.skills || '',
      experience: profileData.profile?.experience || '',
      education: profileData.profile?.education || '',
    });
  };

  const handleProfilePictureClick = () => {
    fileInputRef.current?.click();
  };

  const handleProfilePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setUploadingPhoto(true);
    const formData = new FormData();
    formData.append('profile_picture', file);

    try {
      await api.put('/profile/update/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      fetchProfileData();
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert('Failed to upload profile picture');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCoverPhotoClick = () => {
    coverInputRef.current?.click();
  };

  const handleCoverPhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setUploadingCover(true);
    const formData = new FormData();
    formData.append('cover_photo', file);

    try {
      await api.put('/profile/update/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      fetchProfileData();
    } catch (error) {
      console.error('Error uploading cover photo:', error);
      alert('Failed to upload cover photo');
    } finally {
      setUploadingCover(false);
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
  const skillsList = profile.skills ? profile.skills.split(',').map(s => s.trim()).filter(s => s) : [];

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Cover Photo & Header */}
        <div className="profile-cover-card">
          <div className="profile-cover-photo">
            {profile.cover_photo && (
              <img src={profile.cover_photo} alt="Cover" className="cover-photo-img" />
            )}
            {isOwnProfile && (
              <>
                <button 
                  className="cover-photo-upload-btn" 
                  onClick={handleCoverPhotoClick}
                  disabled={uploadingCover}
                  title="Upload cover photo"
                >
                  {uploadingCover ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="spinner-icon">
                      <circle cx="12" cy="12" r="10"></circle>
                    </svg>
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                        <circle cx="12" cy="13" r="4"></circle>
                      </svg>
                      <span>Edit cover photo</span>
                    </>
                  )}
                </button>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverPhotoUpload}
                  style={{ display: 'none' }}
                />
              </>
            )}
          </div>
          
          <div className="profile-header-section">
            <div className="profile-main-info">
              <div className="profile-avatar-large">
                {profile.profile_picture ? (
                  <img src={profile.profile_picture} alt={profileData.username} />
                ) : (
                  <div className="avatar-placeholder">
                    {profileData.username[0].toUpperCase()}
                  </div>
                )}
                {isOwnProfile && (
                  <>
                    <button 
                      className="profile-photo-upload-btn" 
                      onClick={handleProfilePictureClick}
                      disabled={uploadingPhoto}
                      title="Upload profile picture"
                    >
                      {uploadingPhoto ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="spinner-icon">
                          <circle cx="12" cy="12" r="10"></circle>
                        </svg>
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                          <circle cx="12" cy="13" r="4"></circle>
                        </svg>
                      )}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureUpload}
                      style={{ display: 'none' }}
                    />
                  </>
                )}
              </div>
              
              <div className="profile-basic-info">
                <h1 className="profile-name">{profileData.username}</h1>
                {editingSection === 'headline' ? (
                  <div className="inline-edit-form">
                    <input
                      type="text"
                      value={editData.headline}
                      onChange={(e) => setEditData({...editData, headline: e.target.value})}
                      placeholder="Add a headline..."
                      className="headline-input"
                      autoFocus
                    />
                    <input
                      type="text"
                      value={editData.location}
                      onChange={(e) => setEditData({...editData, location: e.target.value})}
                      placeholder="Location (e.g., San Francisco, CA)"
                      className="headline-input"
                    />
                    <input
                      type="url"
                      value={editData.website}
                      onChange={(e) => setEditData({...editData, website: e.target.value})}
                      placeholder="Website URL"
                      className="headline-input"
                    />
                    <div className="social-inputs-grid">
                      <input
                        type="text"
                        value={editData.github}
                        onChange={(e) => setEditData({...editData, github: e.target.value})}
                        placeholder="GitHub username"
                        className="headline-input"
                      />
                      <input
                        type="text"
                        value={editData.linkedin}
                        onChange={(e) => setEditData({...editData, linkedin: e.target.value})}
                        placeholder="LinkedIn username"
                        className="headline-input"
                      />
                      <input
                        type="text"
                        value={editData.twitter}
                        onChange={(e) => setEditData({...editData, twitter: e.target.value})}
                        placeholder="Twitter handle"
                        className="headline-input"
                      />
                    </div>
                    <div className="inline-edit-actions">
                      <button onClick={() => handleSaveSection('headline')} className="btn btn-primary btn-xs">Save</button>
                      <button onClick={cancelEditing} className="btn btn-secondary btn-xs">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p className="profile-headline">
                    {profile.headline || 'No headline yet'}
                  </p>
                )}
                
                <div className="profile-meta-row">
                  {profile.location && (
                    <span className="profile-meta-item">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                      </svg>
                      {profile.location}
                    </span>
                  )}
                  <span className="profile-meta-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                    {profile.followers_count || 0} followers
                  </span>
                  <span className="profile-meta-item">
                    {profile.following_count || 0} following
                  </span>
                  <span className="profile-meta-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    Joined {new Date(profileData.date_joined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                </div>

                {/* Social Links */}
                {(profile.website || profile.github || profile.linkedin || profile.twitter) && (
                  <div className="profile-social-links">
                    {profile.website && (
                      <a href={profile.website} target="_blank" rel="noopener noreferrer" className="social-link-btn" title="Website">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"></circle>
                          <line x1="2" y1="12" x2="22" y2="12"></line>
                          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                        </svg>
                      </a>
                    )}
                    {profile.github && (
                      <a href={`https://github.com/${profile.github}`} target="_blank" rel="noopener noreferrer" className="social-link-btn" title="GitHub">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                      </a>
                    )}
                    {profile.linkedin && (
                      <a href={`https://linkedin.com/in/${profile.linkedin}`} target="_blank" rel="noopener noreferrer" className="social-link-btn" title="LinkedIn">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                        </svg>
                      </a>
                    )}
                    {profile.twitter && (
                      <a href={`https://twitter.com/${profile.twitter}`} target="_blank" rel="noopener noreferrer" className="social-link-btn" title="Twitter">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>
                        </svg>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="profile-actions">
              {isOwnProfile ? (
                <button onClick={() => startEditing('headline')} className="btn btn-secondary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                  Edit Profile
                </button>
              ) : (
                <>
                  <button 
                    onClick={handleFollow}
                    className={`btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
                  >
                    {isFollowing ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        Following
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="12" y1="5" x2="12" y2="19"></line>
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        Follow
                      </>
                    )}
                  </button>
                  <button className="btn btn-secondary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    Message
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="profile-content-grid">
          {/* Left Column */}
          <div className="profile-left-column">
            {/* About Section */}
            <div className="profile-section-card">
              <div className="section-header">
                <h2>About</h2>
                {isOwnProfile && editingSection !== 'about' && (
                  <button onClick={() => startEditing('about')} className="btn-icon" title="Edit">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                )}
              </div>
              
              {editingSection === 'about' ? (
                <div className="edit-form">
                  <textarea
                    value={editData.bio}
                    onChange={(e) => setEditData({...editData, bio: e.target.value})}
                    placeholder="Tell us about yourself..."
                    rows="6"
                    className="form-textarea"
                  />
                  <div className="form-actions">
                    <button onClick={() => handleSaveSection('about')} className="btn btn-primary btn-sm">Save</button>
                    <button onClick={cancelEditing} className="btn btn-secondary btn-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="section-content">
                  {profile.bio ? (
                    <p className="about-text">{profile.bio}</p>
                  ) : (
                    <p className="empty-state-text">No bio yet</p>
                  )}
                </div>
              )}
            </div>

            {/* Skills Section */}
            <div className="profile-section-card">
              <div className="section-header">
                <h2>Skills</h2>
                {isOwnProfile && editingSection !== 'skills' && (
                  <button onClick={() => startEditing('skills')} className="btn-icon" title="Edit">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                )}
              </div>
              
              {editingSection === 'skills' ? (
                <div className="edit-form">
                  <input
                    type="text"
                    value={editData.skills}
                    onChange={(e) => setEditData({...editData, skills: e.target.value})}
                    placeholder="e.g., Python, React, Django (comma-separated)"
                    className="form-input"
                  />
                  <div className="form-actions">
                    <button onClick={() => handleSaveSection('skills')} className="btn btn-primary btn-sm">Save</button>
                    <button onClick={cancelEditing} className="btn btn-secondary btn-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="section-content">
                  {skillsList.length > 0 ? (
                    <div className="skills-list">
                      {skillsList.map((skill, index) => (
                        <span key={index} className="skill-badge">{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="empty-state-text">No skills added yet</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="profile-right-column">
            {/* Experience Section */}
            <div className="profile-section-card">
              <div className="section-header">
                <h2>Experience</h2>
                {isOwnProfile && editingSection !== 'experience' && (
                  <button onClick={() => startEditing('experience')} className="btn-icon" title="Edit">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                )}
              </div>
              
              {editingSection === 'experience' ? (
                <div className="edit-form">
                  <textarea
                    value={editData.experience}
                    onChange={(e) => setEditData({...editData, experience: e.target.value})}
                    placeholder="Add your work experience..."
                    rows="6"
                    className="form-textarea"
                  />
                  <div className="form-actions">
                    <button onClick={() => handleSaveSection('experience')} className="btn btn-primary btn-sm">Save</button>
                    <button onClick={cancelEditing} className="btn btn-secondary btn-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="section-content">
                  {profile.experience ? (
                    <div className="experience-content">
                      <pre className="text-content">{profile.experience}</pre>
                    </div>
                  ) : (
                    <p className="empty-state-text">No experience added yet</p>
                  )}
                </div>
              )}
            </div>

            {/* Education Section */}
            <div className="profile-section-card">
              <div className="section-header">
                <h2>Education</h2>
                {isOwnProfile && editingSection !== 'education' && (
                  <button onClick={() => startEditing('education')} className="btn-icon" title="Edit">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                )}
              </div>
              
              {editingSection === 'education' ? (
                <div className="edit-form">
                  <textarea
                    value={editData.education}
                    onChange={(e) => setEditData({...editData, education: e.target.value})}
                    placeholder="Add your education..."
                    rows="6"
                    className="form-textarea"
                  />
                  <div className="form-actions">
                    <button onClick={() => handleSaveSection('education')} className="btn btn-primary btn-sm">Save</button>
                    <button onClick={cancelEditing} className="btn btn-secondary btn-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="section-content">
                  {profile.education ? (
                    <div className="education-content">
                      <pre className="text-content">{profile.education}</pre>
                    </div>
                  ) : (
                    <p className="empty-state-text">No education added yet</p>
                  )}
                </div>
              )}
            </div>

            {/* Activity/Posts Section */}
            <div className="profile-section-card">
              <div className="section-header">
                <h2>Activity</h2>
                <span className="post-count">{posts.length} posts</span>
              </div>
              
              <div className="section-content">
                {posts.length > 0 ? (
                  <div className="posts-list">
                    {posts.slice(0, 5).map((post) => (
                      <div key={post.id} className="activity-item">
                        <div className="activity-header">
                          <span className="post-type-badge">{post.post_type}</span>
                          <span className="post-time">{new Date(post.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="activity-content">{post.content.substring(0, 150)}{post.content.length > 150 ? '...' : ''}</p>
                        <div className="activity-stats">
                          <span>❤️ {post.likes_count || 0}</span>
                          <span>💬 {post.comments_count || 0}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="empty-state-text">No posts yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
