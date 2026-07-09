// Import required modules
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const ReviewRoutes = require('./routes/reviews');
const feedbackRoutes = require('./routes/feedback');

// Initialize Express app
const app = express();

// Middleware - Global CORS configuration for Render deployment
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URL, { dbName: "Uniview" })
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas');
    seedAdminAccount(); // Create default admin account
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  });

// Function to seed management account on server start
async function seedAdminAccount() {
  try {
    const User = require('./models/User');
    const existingAdmin = await User.findOne({ email: 'management@icfai.ac.in' });
    
    if (!existingAdmin) {
      const admin = new User({
        email: 'management@icfai.ac.in',
        password: '1234',
        role: 'admin',
        name: 'Management',
        department: 'Management'
      });
      await admin.save();
      console.log('✅ Default management account created: management@icfai.ac.in / 1234');
    } else {
      console.log('✅ Management account already exists');
    }
  } catch (error) {
    console.error('❌ Error seeding management account:', error);
  }
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/Reviews', ReviewRoutes);
app.use('/api/feedback', feedbackRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Campus Review System API is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

