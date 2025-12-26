import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { roomsAPI, topicsAPI } from '../api/axios';
import './CreateRoom.css';

function CreateRoom({ user }) {
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    topic: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchTopics();
  }, [user, navigate]);

  const fetchTopics = async () => {
    try {
      const response = await topicsAPI.getAll();
      setTopics(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching topics:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Prepare data with correct field names for the API
      const roomData = {
        name: formData.name,
        topic_id: parseInt(formData.topic), // API expects topic_id
        description: formData.description,
      };
      
      const response = await roomsAPI.create(roomData);
      navigate(`/room/${response.data.id}`);
    } catch (err) {
      console.error('Room creation error:', err.response?.data);
      const errorMsg = err.response?.data?.detail || 
                      err.response?.data?.name?.[0] ||
                      err.response?.data?.topic_id?.[0] ||
                      err.response?.data?.description?.[0] ||
                      'Failed to create room. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="create-room-page fade-in">
      <div className="container">
        <div className="create-room-container">
          <div className="card">
            <div className="form-header">
              <h1>Create Study Room</h1>
              <p>Share knowledge and collaborate with peers</p>
            </div>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit} className="create-room-form">
              <div className="form-group">
                <label htmlFor="name">Room Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g., JavaScript Advanced Concepts"
                />
              </div>

              <div className="form-group">
                <label htmlFor="topic">Topic</label>
                <select
                  id="topic"
                  name="topic"
                  value={formData.topic}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a topic</option>
                  {topics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  placeholder="Describe what this room is about..."
                  rows="5"
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateRoom;
