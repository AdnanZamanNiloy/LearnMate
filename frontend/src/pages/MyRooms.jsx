import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { roomsAPI } from '../api/axios';
import './MyRooms.css';

function MyRooms({ user }) {
  const [myRooms, setMyRooms] = useState([]);
  const [participatingRooms, setParticipatingRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('created');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchMyRooms();
  }, [user]);

  const fetchMyRooms = async () => {
    try {
      setLoading(true);
      const response = await roomsAPI.getAll();
      const allRooms = response.data.results || [];
      
      // Filter rooms created by user
      const created = allRooms.filter(room => room.host?.id === user.id);
      setMyRooms(created);
      
      // Filter rooms user is participating in (excluding owned)
      const participating = allRooms.filter(room => 
        room.participants?.some(p => p.id === user.id) && room.host?.id !== user.id
      );
      setParticipatingRooms(participating);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="my-rooms-page">
        <div className="container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your rooms...</p>
          </div>
        </div>
      </div>
    );
  }

  const displayRooms = activeTab === 'created' ? myRooms : participatingRooms;

  return (
    <div className="my-rooms-page fade-in">
      <div className="container">
        <div className="my-rooms-header">
          <div>
            <h1>My Rooms</h1>
            <p>Manage your learning spaces</p>
          </div>
          <Link to="/create-room" className="btn btn-primary">
            Create New Room
          </Link>
        </div>

        <div className="rooms-tabs">
          <button
            className={`rooms-tab ${activeTab === 'created' ? 'active' : ''}`}
            onClick={() => setActiveTab('created')}
          >
            <span className="tab-icon">Created</span>
            <span className="tab-count">{myRooms.length}</span>
          </button>
          <button
            className={`rooms-tab ${activeTab === 'participating' ? 'active' : ''}`}
            onClick={() => setActiveTab('participating')}
          >
            <span className="tab-icon">Participating</span>
            <span className="tab-count">{participatingRooms.length}</span>
          </button>
        </div>

        {displayRooms.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">
              {activeTab === 'created' ? '&#128221;' : '&#128269;'}
            </div>
            <h3>
              {activeTab === 'created' 
                ? 'No Rooms Created Yet' 
                : 'Not Participating in Any Rooms'}
            </h3>
            <p>
              {activeTab === 'created'
                ? 'Create your first room to start building your learning community'
                : 'Join rooms to start learning with others'}
            </p>
            {activeTab === 'created' && (
              <Link to="/create-room" className="btn btn-primary">
                Create Your First Room
              </Link>
            )}
            {activeTab === 'participating' && (
              <Link to="/" className="btn btn-primary">
                Browse Rooms
              </Link>
            )}
          </div>
        ) : (
          <div className="my-rooms-grid">
            {displayRooms.map((room) => (
              <div key={room.id} className="my-room-card card">
                <Link to={`/room/${room.id}`} className="room-link">
                  <div className="room-header">
                    <div className="room-topic">{room.topic?.name || 'General'}</div>
                    {activeTab === 'created' && (
                      <span className="owner-badge">Owner</span>
                    )}
                  </div>
                  <h3 className="room-title">{room.name}</h3>
                  <p className="room-description">{room.description}</p>
                  <div className="room-stats">
                    <div className="room-stat">
                      <span className="stat-icon">&#9993;</span>
                      <span>{room.message_count || 0} messages</span>
                    </div>
                    <div className="room-stat">
                      <span className="stat-icon">&#128100;</span>
                      <span>{room.participant_count || 0} members</span>
                    </div>
                  </div>
                  <div className="room-footer">
                    <div className="room-host">
                      <div className="host-avatar-small">
                        {room.host?.username?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <span>{room.host?.username || 'Unknown'}</span>
                    </div>
                    <div className="room-updated">
                      {new Date(room.updated).toLocaleDateString()}
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRooms;
