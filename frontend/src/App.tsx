import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import './App.css';

interface User {
  username: string;
  karma: number;
  id: string;
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/me', {
          withCredentials: true
        });
        setUser(response.data);
      } catch (err) {
        // User is not authenticated
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    // Check for error in URL
    const params = new URLSearchParams(window.location.search);
    if (params.get('error')) {
      setError(params.get('error'));
    }

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="app-container">
        <div className="loader">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LoginPage error={error} />} />
        <Route path="/dashboard" element={user ? <DashboardPage user={user} /> : <Navigate to="/" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
