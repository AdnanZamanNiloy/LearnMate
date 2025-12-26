import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/axios';
import './People.css';

function People() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, filter, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users/');
      setUsers(response.data || []);
      setFilteredUsers(response.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Activity filter
    if (filter === 'active') {
      // Sort by activity (users with profiles first)
      filtered.sort((a, b) => {
        const aScore = (a.profile?.followers_count || 0) + (a.profile?.following_count || 0);
        const bScore = (b.profile?.followers_count || 0) + (b.profile?.following_count || 0);
        return bScore - aScore;
      });
    } else if (filter === 'new') {
      // Reverse to show newest first (assuming higher IDs are newer)
      filtered.reverse();
    }

    setFilteredUsers(filtered);
  };

  if (loading) {
    return (
      <div className="people-page">
        <div className="container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading people...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="people-page fade-in">
      <div className="container">
        <div className="people-header">
          <div>
            <h1>Discover People</h1>
            <p>Connect with learners who share your interests</p>
          </div>
        </div>

        <div className="people-controls">
          <div className="search-box">
            <span className="search-icon">&#128269;</span>
            <input
              type="text"
              placeholder="Search people..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All People
            </button>
            <button
              className={`filter-tab ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
            >
              Most Active
            </button>
            <button
              className={`filter-tab ${filter === 'new' ? 'active' : ''}`}
              onClick={() => setFilter('new')}
            >
              New Members
            </button>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="empty-state card">
            <p>No users found</p>
          </div>
        ) : (
          <div className="people-grid">
            {filteredUsers.map((user) => (
              <Link to={`/profile/${user.id}`} key={user.id} className="people-card card">
                <div className="people-avatar">
                  {user.profile?.profile_picture ? (
                    <img src={user.profile.profile_picture} alt={user.username} />
                  ) : (
                    user.username[0].toUpperCase()
                  )}
                </div>
                <h3 className="people-name">{user.username}</h3>
                <p className="people-bio">
                  {user.profile?.bio || 'No bio yet'}
                </p>
                {user.profile?.location && (
                  <div className="people-location">
                    <span>&#128205;</span> {user.profile.location}
                  </div>
                )}
                <div className="people-stats">
                  <div className="people-stat">
                    <strong>{user.profile?.followers_count || 0}</strong>
                    <span>Followers</span>
                  </div>
                  <div className="people-stat">
                    <strong>{user.profile?.following_count || 0}</strong>
                    <span>Following</span>
                  </div>
                </div>
                {user.profile && (user.profile.github || user.profile.linkedin || user.profile.twitter) && (
                  <div className="people-social">
                    {user.profile.github && <span>GitHub</span>}
                    {user.profile.linkedin && <span>LinkedIn</span>}
                    {user.profile.twitter && <span>Twitter</span>}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default People;
