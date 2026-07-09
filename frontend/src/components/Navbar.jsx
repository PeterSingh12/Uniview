// Navigation Bar Component
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="navbar-brand">
          Uniview
        </Link>
        
        <div className="navbar-menu">
          {isAdmin ? (
            <>
              <Link to="/admin/Reviews" className="nav-link">Reviews</Link>
              <Link to="/admin/feedback" className="nav-link">Feedback Polls</Link>
              <Link to="/admin/analytics" className="nav-link">Analytics</Link>
            </>
          ) : (
            <>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <Link to="/Reviews" className="nav-link">All Reviews</Link>
              <Link to="/my-Reviews" className="nav-link">My Reviews</Link>
              <Link to="/feedback" className="nav-link">Feedback</Link>
            </>
          )}
          
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <button onClick={handleLogout} className="btn btn-secondary btn-small">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;