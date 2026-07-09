// Management Reviews Management
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';
import './Admin.css';

const AdminReviews = () => {
  const [Reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingReview, setEditingReview] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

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

  const handleUpdateStatus = async (ReviewId) => {
    if (!selectedStatus) {
      toast.error('Please select a status');
      return;
    }

    try {
      await api.put(`/Reviews/${ReviewId}/status`, {
        status: selectedStatus,
        adminResponse: responseText
      });
      toast.success('Review updated successfully');
      setEditingReview(null);
      setResponseText('');
      setSelectedStatus('');
      fetchReviews();
    } catch (error) {
      toast.error('Failed to update Review');
    }
  };

  const handleDeleteReview = async (ReviewId) => {
    if (!window.confirm('Are you sure you want to delete this Review? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/Reviews/${ReviewId}`);
      toast.success('Review deleted successfully');
      fetchReviews();
    } catch (error) {
      toast.error('Failed to delete Review');
    }
  };

  const startEditing = (Review) => {
    setEditingReview(Review._id);
    setSelectedStatus(Review.status);
    setResponseText(Review.adminResponse || '');
  };

  if (loading) {
    return (
      <div className="container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container admin-container">
      <div className="page-header">
        <div>
          <h1>Manage Reviews</h1>
          <p className="text-muted">View and manage all student Reviews</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="admin-stats">
        <div className="admin-stat-card">
          <h3>{Reviews.length}</h3>
          <p>Total</p>
        </div>
        <div className="admin-stat-card">
          <h3>{Reviews.filter(c => c.status === 'Pending').length}</h3>
          <p>Pending</p>
        </div>
        <div className="admin-stat-card">
          <h3>{Reviews.filter(c => c.status === 'In Progress').length}</h3>
          <p>In Progress</p>
        </div>
        <div className="admin-stat-card">
          <h3>{Reviews.filter(c => c.status === 'Resolved').length}</h3>
          <p>Resolved</p>
        </div>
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
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <div className="Reviews-list">
          {filteredReviews.map((Review) => (
            <div key={Review._id} className="admin-Review-card card">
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

              {/* Review Content */}
              <h3 className="Review-title">{Review.title}</h3>
              <p className="Review-description">{Review.description}</p>

              {/* Current Management Response */}
              {Review.adminResponse && (
                <div className="admin-response">
                  <strong>Current Response:</strong>
                  <p>{Review.adminResponse}</p>
                </div>
              )}

              {/* Stats */}
              <div className="Review-stats">
                <span>Agrees: {Review.agrees?.length || 0}</span>
                <span>Disagrees: {Review.disagrees?.length || 0}</span>
                <span>Comments: {Review.comments?.length || 0}</span>
              </div>

              {/* Management Actions */}
              {editingReview === Review._id ? (
                <div className="admin-edit-form">
                  <div className="form-group">
                    <label>Update Status:</label>
                    <select
                      className="form-control"
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Management Response:</label>
                    <textarea
                      className="form-control"
                      placeholder="Enter your response to the student..."
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      rows="4"
                    />
                  </div>

                  <div className="flex gap-1">
                    <button 
                      className="btn btn-success"
                      onClick={() => handleUpdateStatus(Review._id)}
                    >
                      Save Changes
                    </button>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingReview(null);
                        setResponseText('');
                        setSelectedStatus('');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="admin-actions">
                  <button 
                    className="btn btn-primary btn-small"
                    onClick={() => startEditing(Review)}
                  >
                    Update Status
                  </button>
                  <button 
                    className="btn btn-danger btn-small"
                    onClick={() => handleDeleteReview(Review._id)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;