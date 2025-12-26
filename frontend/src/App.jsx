import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Feed from './pages/Feed';
import Room from './pages/Room';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profile';
import CreateRoom from './pages/CreateRoom';
import Trending from './pages/Trending';
import People from './pages/People';
import MyRooms from './pages/MyRooms';
import Notifications from './pages/Notifications';
import { api } from './api/axios';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in via localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
      
      // Verify with server that session is still valid
      api.get('/me/')
        .then(response => {
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data));
        })
        .catch(() => {
          // Session expired, clear local storage
          localStorage.removeItem('user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <div className="app">
        <Navbar user={user} setUser={setUser} />
        <Routes>
          <Route path="/" element={<Feed user={user} />} />
          <Route path="/rooms" element={<Home user={user} />} />
          <Route path="/room/:id" element={<Room user={user} />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/profile/:id" element={<Profile user={user} />} />
          <Route path="/create-room" element={<CreateRoom user={user} />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/people" element={<People />} />
          <Route path="/my-rooms" element={<MyRooms user={user} />} />
          <Route path="/notifications" element={<Notifications user={user} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
