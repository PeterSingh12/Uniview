// Review Routes - CRUD and Interactions
const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// @route   POST /api/reviews
// @desc    Create a new Review (Student only)
// @access  Private
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    
    // Validation
    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }
    
    // Only students can create reviews
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can post reviews' });
    }
    
    // Create Review
    const review = new Review({
      title,
      description,
      category,
      studentId: req.user.userId
    });
    
    await review.save();
    
    res.status(201).json({
      message: 'Review posted successfully',
      review
    });
  } catch (error) {
    console.error('Create Review error:', error);
    res.status(500).json({ message: 'Server error while creating Review' });
  }
});

// @route   GET /api/reviews
// @desc    Get all reviews (public feed - always anonymous, no identity shown)
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 });
    
    // Always hide student identity for everyone (students and management)
    const anonymousreviews = reviews.map(Review => ({
      _id: Review._id,
      title: Review.title,
      description: Review.description,
      category: Review.category,
      status: Review.status,
      adminResponse: Review.adminResponse,
      agrees: Review.agrees,
      disagrees: Review.disagrees,
      comments: Review.comments,
      createdAt: Review.createdAt,
      updatedAt: Review.updatedAt,
      // Only indicate if it's the logged-in student's Review (for students only)
      isMyReview: req.user.role === 'student' && Review.studentId.toString() === req.user.userId
    }));
    
    return res.json(anonymousreviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Server error while fetching reviews' });
  }
});

// @route   GET /api/reviews/my
// @desc    Get reviews posted by logged-in student
// @access  Private (Student only)
router.get('/my', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'This endpoint is for students only' });
    }
    
    const myreviews = await Review.find({ studentId: req.user.userId })
      .sort({ createdAt: -1 });
    
    res.json(myreviews);
  } catch (error) {
    console.error('Get my reviews error:', error);
    res.status(500).json({ message: 'Server error while fetching your reviews' });
  }
});

// @route   PUT /api/reviews/:id/status
// @desc    Update Review status and add management response (Management only)
// @access  Private (Management only)
router.put('/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status, adminResponse } = req.body;
    
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Update status and response
    if (status) review.status = status;
    if (adminResponse !== undefined) review.adminResponse = adminResponse;
    
    await review.save();
    
    // Return without student identity
    res.json({
      message: 'Review updated successfully',
      Review: {
        _id: review._id,
        title: review.title,
        description: review.description,
        category: review.category,
        status: review.status,
        adminResponse: review.adminResponse,
        agrees: review.agrees,
        disagrees: review.disagrees,
        comments: review.comments,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt
      }
    });
  } catch (error) {
    console.error('Update Review error:', error);
    res.status(500).json({ message: 'Server error while updating Review' });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete a Review (Management only)
// @access  Private (Management only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete Review error:', error);
    res.status(500).json({ message: 'Server error while deleting Review' });
  }
});

// @route   POST /api/reviews/:id/agree
// @desc    Agree with a Review
// @access  Private
router.post('/:id/agree', authMiddleware, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    const userId = req.user.userId;
    
    // Remove from disagrees if present
    review.disagrees = review.disagrees.filter(id => id.toString() !== userId);
    
    // Add to agrees if not already present
    if (!review.agrees.includes(userId)) {
      review.agrees.push(userId);
    }
    
    await review.save();
    
    res.json({
      message: 'Agreement recorded',
      agrees: review.agrees.length,
      disagrees: review.disagrees.length
    });
  } catch (error) {
    console.error('Agree error:', error);
    res.status(500).json({ message: 'Server error while recording agreement' });
  }
});

// @route   POST /api/reviews/:id/disagree
// @desc    Disagree with a Review
// @access  Private
router.post('/:id/disagree', authMiddleware, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    const userId = req.user.userId;
    
    // Remove from agrees if present
    review.agrees = review.agrees.filter(id => id.toString() !== userId);
    
    // Add to disagrees if not already present
    if (!review.disagrees.includes(userId)) {
      review.disagrees.push(userId);
    }
    
    await review.save();
    
    res.json({
      message: 'Disagreement recorded',
      agrees: review.agrees.length,
      disagrees: review.disagrees.length
    });
  } catch (error) {
    console.error('Disagree error:', error);
    res.status(500).json({ message: 'Server error while recording disagreement' });
  }
});

// @route   POST /api/reviews/:id/comment
// @desc    Add a comment to a Review
// @access  Private
router.post('/:id/comment', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || text.trim() === '') {
      return res.status(400).json({ message: 'Comment text is required' });
    }
    
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Add comment (anonymous for students in public view)
    review.comments.push({
      userId: req.user.userId,
      text: text.trim()
    });
    
    await review.save();
    
    res.json({
      message: 'Comment added successfully',
      comment: review.comments[review.comments.length - 1]
    });
  } catch (error) {
    console.error('Comment error:', error);
    res.status(500).json({ message: 'Server error while adding comment' });
  }
});

// @route   GET /api/reviews/analytics
// @desc    Get analytics for admin dashboard
// @access  Private (Admin Only)
router.get('/analytics', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalReviews = await Review.countDocuments();

    const statusStats = await Review.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const categoryStats = await Review.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const monthlyTrend = await Review.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const topAgreed = await Review.find()
      .sort({ agrees: -1 })
      .limit(5)
      .select('title category agrees status');

    res.json({
      totalReviews,
      statusStats,
      categoryStats,
      monthlyTrend,
      topAgreed
    });

  } catch (error) {
    console.error('Analytics Error:', error);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});

module.exports = router;