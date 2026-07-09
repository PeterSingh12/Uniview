// Review Feed - View all Reviews
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Reviews.css';

const ReviewFeed = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [Reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [commentText, setCommentText] = useState({});

  const categories = ['All', 'Hostel', 'Mess', 'Transport', 'Academics', 'Others'];
  const statuses = ['All', 'Pending', 'In Progress', 'Resolved'];

  useEffect(() => {
    fetchReviews();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [categoryFilter, statusFilter, Reviews]);

  const fetchReviews = async () => {
    try {
      const response = await api.get('/Reviews');
      setReviews(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch Reviews error:', error);
      toast.error('Failed to load Reviews');
      setLoading(false);
    }
  };

  const filterReviews = () => {
    let filtered = Reviews;
    
    if (categoryFilter !== 'All') {
      filtered = filtered.filter(c => c.category === categoryFilter);
    }
    
    if (statusFilter !== 'All') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }
    
    setFilteredReviews(filtered);
  };

  const handleAgree = async (ReviewId) => {
    try {
      await api.post(`/Reviews/${ReviewId}/agree`);
      toast.success('Agreement recorded');
      fetchReviews();
    } catch (error) {
      toast.error('Failed to record agreement');
    }
  };

  const handleDisagree = async (ReviewId) => {
    try {
      await api.post(`/Reviews/${ReviewId}/disagree`);
      toast.success('Disagreement recorded');
      fetchReviews();
    } catch (error) {
      toast.error('Failed to record disagreement');
    }
  };

  const handleComment = async (ReviewId) => {
    const text = commentText[ReviewId];
    if (!text || text.trim() === '') {
      toast.error('Please enter a comment');
      return;
    }

    try {
      await api.post(`/Reviews/${ReviewId}/comment`, { text });
      toast.success('Comment added');
      setCommentText({ ...commentText, [ReviewId]: '' });
      fetchReviews();
    } catch (error) {
      toast.error('Failed to add comment');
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
        <h1>Review Feed</h1>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/Reviews/new')}
        >
          + Post Review
        </button>
      </div>

      {/* Filters */}
      <div className="filters-section card">
        <div className="filter-group">
          <label>Category:</label>
          <select 
            className="form-control"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select 
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="filter-info">
          Showing {filteredReviews.length} of {Reviews.length} Reviews
        </div>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">Empty</div>
          <h3>No Reviews Found</h3>
          <p>Try adjusting your filters or be the first to post!</p>
        </div>
      ) : (
        <div className="Reviews-list">
          {filteredReviews.map((Review) => (
            <div key={Review._id} className="Review-card card">
              {/* Header */}
              <div className="Review-header">
                <div className="Review-meta">
                  <span className="badge badge-category">{Review.category}</span>
                  <span className={`badge badge-${Review.status.toLowerCase().replace(' ', '')}`}>
                    {Review.status}
                  </span>
                  {Review.isMyReview && (
                    <span className="badge" style={{background: '#667eea', color: 'white'}}>
                      My Review
                    </span>
                  )}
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

              {/* Interactions */}
              <div className="Review-interactions">
                <button 
                  className={`interaction-btn ${Review.agrees?.includes(user.id) ? 'active-agree' : ''}`}
                  onClick={() => handleAgree(Review._id)}
                >
                  Agree ({Review.agrees?.length || 0})
                </button>
                <button 
                  className={`interaction-btn ${Review.disagrees?.includes(user.id) ? 'active-disagree' : ''}`}
                  onClick={() => handleDisagree(Review._id)}
                >
                  Disagree ({Review.disagrees?.length || 0})
                </button>
                <span className="comments-count">
                  Comments: {Review.comments?.length || 0}
                </span>
              </div>

              {/* Comments Section */}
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

              {/* Add Comment */}
              <div className="add-comment">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Add a comment..."
                  value={commentText[Review._id] || ''}
                  onChange={(e) => setCommentText({
                    ...commentText,
                    [Review._id]: e.target.value
                  })}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleComment(Review._id);
                    }
                  }}
                />
                <button 
                  className="btn btn-primary btn-small"
                  onClick={() => handleComment(Review._id)}
                >
                  Post
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewFeed;