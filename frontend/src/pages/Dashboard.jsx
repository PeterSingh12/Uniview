// Student Dashboard Component
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalReviews: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0
  });
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/Reviews/my');
      const Reviews = response.data;
      
      // Calculate statistics
      setStats({
        totalReviews: Reviews.length,
        pending: Reviews.filter(c => c.status === 'Pending').length,
        inProgress: Reviews.filter(c => c.status === 'In Progress').length,
        resolved: Reviews.filter(c => c.status === 'Resolved').length
      });
      
      // Get 5 most recent Reviews
      setRecentReviews(Reviews.slice(0, 5));
      
      setLoading(false);
    } catch (error) {
      console.error('Dashboard error:', error);
      toast.error('Failed to load dashboard data');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1>Welcome, {user.name}!</h1>
          <p className="text-muted">
            {user.rollNumber} | {user.department} | Year {user.year} | Section {user.section}
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-icon">Total</div>
            <div className="stat-info">
              <h3>{stats.totalReviews}</h3>
              <p>Total Reviews</p>
            </div>
          </div>

          <div className="stat-card stat-pending">
            <div className="stat-icon">Pending</div>
            <div className="stat-info">
              <h3>{stats.pending}</h3>
              <p>Pending</p>
            </div>
          </div>

          <div className="stat-card stat-progress">
            <div className="stat-icon">In Progress</div>
            <div className="stat-info">
              <h3>{stats.inProgress}</h3>
              <p>In Progress</p>
            </div>
          </div>

          <div className="stat-card stat-resolved">
            <div className="stat-icon">Resolved</div>
            <div className="stat-info">
              <h3>{stats.resolved}</h3>
              <p>Resolved</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button 
              className="action-btn"
              onClick={() => navigate('/Reviews/new')}
            >
              <span className="action-icon">+</span>
              <span>Post New Review</span>
            </button>
            <button 
              className="action-btn"
              onClick={() => navigate('/Reviews')}
            >
              <span className="action-icon">List</span>
              <span>View All Reviews</span>
            </button>
            <button 
              className="action-btn"
              onClick={() => navigate('/my-Reviews')}
            >
              <span className="action-icon">My</span>
              <span>My Reviews</span>
            </button>
            <button 
              className="action-btn"
              onClick={() => navigate('/feedback')}
            >
              <span className="action-icon">Rate</span>
              <span>Feedback Polls</span>
            </button>
          </div>
        </div>

        {/* Recent Reviews */}
        {recentReviews.length > 0 && (
          <div className="recent-Reviews">
            <h2>Recent Reviews</h2>
            <div className="Reviews-list">
              {recentReviews.map((Review) => (
                <div key={Review._id} className="Review-item-mini">
                  <div className="Review-mini-header">
                    <h4>{Review.title}</h4>
                    <span className={`badge badge-${Review.status.toLowerCase().replace(' ', '')}`}>
                      {Review.status}
                    </span>
                  </div>
                  <p className="text-muted text-small">
                    {new Date(Review.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
            <button 
              className="btn btn-secondary mt-2"
              onClick={() => navigate('/my-Reviews')}
            >
              View All My Reviews
            </button>
          </div>
        )}

        {recentReviews.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">Empty</div>
            <h3>No Reviews Yet</h3>
            <p>Start by posting your first Review</p>
            <button 
              className="btn btn-primary mt-2"
              onClick={() => navigate('/Reviews/new')}
            >
              Post Review
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;