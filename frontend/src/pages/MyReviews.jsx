// My Reviews - View student's own Reviews
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import './Reviews.css';

const MyReviews = () => {
  const navigate = useNavigate();
  const [Reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyReviews();
  }, []);

  const fetchMyReviews = async () => {
    try {
      const response = await api.get('/Reviews/my');
      setReviews(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch my Reviews error:', error);
      toast.error('Failed to load your Reviews');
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
    <div className="container Reviews-container">
      <div className="page-header">
        <h1>My Reviews</h1>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/Reviews/new')}
        >
          + Post New Review
        </button>
      </div>

      {Reviews.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">Empty</div>
          <h3>No Reviews Yet</h3>
          <p>You haven't posted any Reviews yet</p>
          <button 
            className="btn btn-primary mt-2"
            onClick={() => navigate('/Reviews/new')}
          >
            Post Your First Review
          </button>
        </div>
      ) : (
        <div className="Reviews-list">
          {Reviews.map((Review) => (
            <div key={Review._id} className="Review-card card">
              {/* Header */}
              <div className="Review-header">
                <div className="Review-meta">
                  <span className="badge badge-category">{Review.category}</span>
                  <span className={`badge badge-${Review.status.toLowerCase().replace(' ', '')}`}>
                    {Review.status}
                  </span>
                </div>
                <span className="Review-date">
                  {new Date(Review.createdAt).toLocaleDateString()}
                </span>
              </div>

              {/* Content */}
              <h3 className="Review-title">{Review.title}</h3>
              <p className="Review-description">{Review.description}</p>

              {/* Admin Response */}
              {Review.adminResponse && (
                <div className="admin-response">
                  <strong>Management Response:</strong>
                  <p>{Review.adminResponse}</p>
                </div>
              )}

              {/* Stats */}
              <div className="Review-stats">
                <span>Agrees: {Review.agrees?.length || 0}</span>
                <span>Disagrees: {Review.disagrees?.length || 0}</span>
                <span>Comments: {Review.comments?.length || 0}</span>
              </div>

              {/* Comments */}
              {Review.comments && Review.comments.length > 0 && (
                <div className="comments-section">
                  <h4>Comments:</h4>
                  {Review.comments.map((comment, index) => (
                    <div key={index} className="comment-item">
                      <p>{comment.text}</p>
                      <span className="comment-date">
                        {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReviews;