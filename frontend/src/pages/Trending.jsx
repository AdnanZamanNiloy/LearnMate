import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { roomsAPI } from '../api/axios';
import './Trending.css';

function Trending() {
  const [trendingRooms, setTrendingRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('week');

  useEffect(() => {
    fetchTrendingRooms();
  }, [timeFilter]);

  const fetchTrendingRooms = async () => {
    try {
      setLoading(true);
      const response = await roomsAPI.getAll();
      // Sort by participant count and message activity
      const sorted = response.data.results?.sort((a, b) => {
        const scoreA = (a.participant_count || 0) * 2 + (a.message_count || 0);
        const scoreB = (b.participant_count || 0) * 2 + (b.message_count || 0);
        return scoreB - scoreA;
      }) || [];
      setTrendingRooms(sorted.slice(0, 12));
    } catch (error) {
      console.error('Error fetching trending rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="trending-page">
        <div className="container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading trending rooms...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="trending-page fade-in">
      <div className="container">
        <div className="trending-header">
          <div>
            <h1>Trending Rooms</h1>
            <p>Most active learning communities right now</p>
          </div>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${timeFilter === 'today' ? 'active' : ''}`}
              onClick={() => setTimeFilter('today')}
            >
              Today
            </button>
            <button 
              className={`filter-btn ${timeFilter === 'week' ? 'active' : ''}`}
              onClick={() => setTimeFilter('week')}
            >
              This Week
            </button>
            <button 
              className={`filter-btn ${timeFilter === 'month' ? 'active' : ''}`}
              onClick={() => setTimeFilter('month')}
            >
              This Month
            </button>
          </div>
        </div>

        {trendingRooms.length === 0 ? (
          <div className="empty-state card">
            <p>No trending rooms yet</p>
          </div>
        ) : (
          <div className="trending-grid">
            {trendingRooms.map((room, index) => (
              <Link to={`/room/${room.id}`} key={room.id} className="trending-card card">
                <div className="trending-rank">#{index + 1}</div>
                <div className="trending-topic">{room.topic?.name || 'General'}</div>
                <h3 className="trending-title">{room.name}</h3>
                <p className="trending-description">{room.description}</p>
                <div className="trending-host">
                  <div className="host-avatar">
                    {room.host?.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span>by {room.host?.username || 'Unknown'}</span>
                </div>
                <div className="trending-stats">
                  <div className="stat">
                    <span className="stat-icon">&#9993;</span>
                    <span className="stat-value">{room.message_count || 0}</span>
                    <span className="stat-label">messages</span>
                  </div>
                  <div className="stat">
                    <span className="stat-icon">&#128100;</span>
                    <span className="stat-value">{room.participant_count || 0}</span>
                    <span className="stat-label">members</span>
                  </div>
                </div>
                <div className="trending-badge">
                  {index === 0 && 'Most Active'}
                  {index === 1 && 'Rising Fast'}
                  {index === 2 && 'Popular'}
                  {index > 2 && 'Trending'}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Trending;
