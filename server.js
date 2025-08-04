const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const authController = require('./controllers/authController');
const authMiddleware = require('./middleware/authMiddleware');

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.log('MongoDB connection error:', err));

// Routes
app.post('/api/v1/auth/signup', authController.signup);
app.post('/api/v1/auth/login', authController.login);
app.post('/api/v1/auth/forgotPassword', authController.forgotPassword); // Fixed route name
app.patch('/api/v1/auth/resetPassword/:token', authController.resetPassword); // Added missing route

app.get('/api/v1/routines', authMiddleware.protect, (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      routines: [],
      user: req.user // This will show the logged-in user
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});