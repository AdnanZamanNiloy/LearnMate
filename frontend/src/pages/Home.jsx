import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { roomsAPI, topicsAPI } from '../api/axios';
import './Home.css';

function Home({ user }) {
  const [rooms, setRooms] = useState([]);
  const [topics, setTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [searchTerm, selectedTopic]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [roomsRes, topicsRes] = await Promise.all([
        roomsAPI.getAll(searchTerm || selectedTopic),
        topicsAPI.getAll(),
      ]);
      setRooms(roomsRes.data.results || roomsRes.data);
      setTopics(topicsRes.data.results || topicsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
  };

  return (
    <div className="home fade-in">
      <div className="container">
        {/* Hero Section */}
        <div className="hero">
          <h1 className="hero-title">
            Welcome to <span className="gradient-text">LearnMate</span>
          </h1>
          <p className="hero-subtitle">
            Join study rooms, collaborate with peers, and learn together
          </p>
          
          {/* Search Bar */}
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search for study rooms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>
        </div>

        {/* Main Content */}
        <div className="home-layout">
          {/* Sidebar - Topics */}
          <aside className="sidebar">
            <div className="card">
              <h3 className="sidebar-title">Topics</h3>
              <div className="topics-list">
                <button
                  className={`topic-btn ${!selectedTopic ? 'active' : ''}`}
                  onClick={() => setSelectedTopic('')}
                >
                  All Topics
                </button>
                {topics.map((topic) => (
                  <button
                    key={topic.id}
                    className={`topic-btn ${selectedTopic === topic.name ? 'active' : ''}`}
                    onClick={() => setSelectedTopic(topic.name)}
                  >
                    {topic.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main - Rooms */}
          <main className="main-content">
            <div className="rooms-header">
              <h2>Study Rooms ({rooms.length})</h2>
              {user && (
                <Link to="/create-room" className="btn btn-primary">
                  + New Room
                </Link>
              )}
            </div>

            {loading ? (
              <div className="loading">Loading rooms...</div>
            ) : rooms.length === 0 ? (
              <div className="empty-state">
                <p>No study rooms found. Create one to get started!</p>
              </div>
            ) : (
              <div className="rooms-grid">
                {rooms.map((room) => (
                  <Link to={`/room/${room.id}`} key={room.id} className="room-card card">
                    <div className="room-topic">{room.topic?.name || 'General'}</div>
                    <h3 className="room-title">{room.name}</h3>
                    <p className="room-description">{room.description}</p>
                    <div className="room-footer">
                      <div className="room-host">
                        <div className="avatar-sm">{room.host?.username?.[0]?.toUpperCase()}</div>
                        <span>@{room.host?.username}</span>
                      </div>
                      <div className="room-meta">
                        <span>👥 {room.participants_count || 0}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default Home;
