import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Notifications.css';

function Notifications({ user }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Mock notifications - replace with API call later
    const mockNotifications = [
      {
        id: 1,
        type: 'follow',
        user: { id: 2, username: 'john_doe' },
        message: 'started following you',
        time: '2 hours ago',
        read: false
      },
      {
        id: 2,
        type: 'message',
        user: { id: 3, username: 'jane_smith' },
        room: { id: 1, name: 'Python Basics' },
        message: 'replied to your message in',
        time: '5 hours ago',
        read: false
      },
      {
        id: 3,
        type: 'room',
        user: { id: 4, username: 'alex_jones' },
        room: { id: 2, name: 'Web Development' },
        message: 'joined your room',
        time: '1 day ago',
        read: false
      },
      {
        id: 4,
        type: 'follow',
        user: { id: 5, username: 'sarah_connor' },
        message: 'started following you',
        time: '2 days ago',
        read: true
      },
      {
        id: 5,
        type: 'message',
        user: { id: 6, username: 'mike_ross' },
        room: { id: 3, name: 'JavaScript Advanced' },
        message: 'mentioned you in',
        time: '3 days ago',
        read: true
      }
    ];
    
    setNotifications(mockNotifications);
  }, [user, navigate]);

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notif.read;
    return notif.type === filter;
  });

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const getNotificationIcon = (type) => {
    switch(type) {
      case 'follow': return '&#128100;';
      case 'message': return '&#9993;';
      case 'room': return '&#127968;';
      default: return '&#128276;';
    }
  };

  return (
    <div className="notifications-page fade-in">
      <div className="container">
        <div className="notifications-header">
          <div>
            <h1>Notifications</h1>
            <p>Stay updated with your latest activities</p>
          </div>
          {notifications.some(n => !n.read) && (
            <button onClick={markAllAsRead} className="btn btn-secondary">
              Mark all as read
            </button>
          )}
        </div>

        <div className="notifications-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            Unread
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="filter-count">
                {notifications.filter(n => !n.read).length}
              </span>
            )}
          </button>
          <button
            className={`filter-btn ${filter === 'follow' ? 'active' : ''}`}
            onClick={() => setFilter('follow')}
          >
            Follows
          </button>
          <button
            className={`filter-btn ${filter === 'message' ? 'active' : ''}`}
            onClick={() => setFilter('message')}
          >
            Messages
          </button>
          <button
            className={`filter-btn ${filter === 'room' ? 'active' : ''}`}
            onClick={() => setFilter('room')}
          >
            Rooms
          </button>
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">&#128276;</div>
            <h3>No Notifications</h3>
            <p>You're all caught up! Check back later for updates.</p>
          </div>
        ) : (
          <div className="notifications-list">
            {filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`notification-item card ${!notif.read ? 'unread' : ''}`}
                onClick={() => markAsRead(notif.id)}
              >
                <div className="notification-icon" dangerouslySetInnerHTML={{ __html: getNotificationIcon(notif.type) }}></div>
                <div className="notification-content">
                  <div className="notification-text">
                    <Link to={`/profile/${notif.user.id}`} className="notification-user">
                      {notif.user.username}
                    </Link>
                    <span> {notif.message} </span>
                    {notif.room && (
                      <Link to={`/room/${notif.room.id}`} className="notification-room">
                        {notif.room.name}
                      </Link>
                    )}
                  </div>
                  <div className="notification-time">{notif.time}</div>
                </div>
                {!notif.read && <div className="unread-indicator"></div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;
