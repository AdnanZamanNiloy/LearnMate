import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { roomsAPI, messagesAPI } from '../api/axios';
import './Room.css';

function Room({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoomData();
  }, [id]);

  const fetchRoomData = async () => {
    try {
      setLoading(true);
      const [roomRes, messagesRes] = await Promise.all([
        roomsAPI.getOne(id),
        messagesAPI.getByRoom(id),
      ]);
      setRoom(roomRes.data);
      setMessages(messagesRes.data.results || messagesRes.data);
    } catch (error) {
      console.error('Error fetching room:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      const response = await messagesAPI.create({
        room: id,
        body: newMessage,
      });
      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message?')) return;

    try {
      await messagesAPI.delete(messageId);
      setMessages(messages.filter((msg) => msg.id !== messageId));
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const handleDeleteRoom = async () => {
    if (!window.confirm('Delete this room? This cannot be undone.')) return;

    try {
      await roomsAPI.delete(id);
      navigate('/');
    } catch (error) {
      console.error('Error deleting room:', error);
    }
  };

  if (loading) return <div className="loading">Loading room...</div>;
  if (!room) return <div className="loading">Room not found</div>;

  return (
    <div className="room-page fade-in">
      <div className="container">
        <div className="room-layout">
          {/* Room Info */}
          <div className="room-info card">
            <div className="room-info-header">
              <div>
                <div className="room-topic-badge">{room.topic?.name}</div>
                <h1 className="room-name">{room.name}</h1>
                <p className="room-description">{room.description}</p>
              </div>
            </div>

            <div className="room-host-info">
              <div className="avatar">{room.host?.username?.[0]?.toUpperCase()}</div>
              <div>
                <p className="label">Hosted by</p>
                <Link to={`/profile/${room.host?.id}`} className="host-link">
                  @{room.host?.username}
                </Link>
              </div>
            </div>

            {user?.id === room.host?.id && (
              <div className="room-actions">
                <Link to={`/edit-room/${room.id}`} className="btn btn-secondary">
                  Edit Room
                </Link>
                <button onClick={handleDeleteRoom} className="btn btn-danger">
                  Delete Room
                </button>
              </div>
            )}

            <div className="participants-section">
              <h3>Participants ({room.participants_count || 0})</h3>
              {/* Add participants list here if API provides it */}
            </div>
          </div>

          {/* Messages */}
          <div className="messages-section">
            <div className="messages-header">
              <h2>Discussion</h2>
              <span>{messages.length} messages</span>
            </div>

            <div className="messages-list">
              {messages.length === 0 ? (
                <div className="empty-messages">
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div key={message.id} className="message card">
                    <div className="message-header">
                      <div className="message-user">
                        <div className="avatar-sm">{message.user?.username?.[0]?.toUpperCase()}</div>
                        <Link to={`/profile/${message.user?.id}`} className="username">
                          @{message.user?.username}
                        </Link>
                        <span className="message-time">
                          {new Date(message.created).toLocaleDateString()}
                        </span>
                      </div>
                      {user?.id === message.user?.id && (
                        <button
                          onClick={() => handleDeleteMessage(message.id)}
                          className="delete-btn"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="message-body">{message.body}</p>
                  </div>
                ))
              )}
            </div>

            {user ? (
              <form onSubmit={handleSendMessage} className="message-form card">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Share your thoughts..."
                  rows="3"
                />
                <button type="submit" className="btn btn-primary" disabled={!newMessage.trim()}>
                  Send Message
                </button>
              </form>
            ) : (
              <div className="login-prompt card">
                <p>
                  <Link to="/login">Login</Link> to join the discussion
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Room;
