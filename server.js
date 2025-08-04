const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const cookieParser = require('cookie-parser');
const authController = require('./controllers/authController');
const authMiddleware = require('./middleware/authMiddleware');
const routinesController = require('./controllers/routineController');
const connectDB = require('./config/db');
const {logger, requestLogger} = require('./utils/logger');



const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);

connectDB();
// Routes
app.post('/api/v1/auth/signup', authController.signup);
app.post('/api/v1/auth/login', authController.login);
app.post('/api/v1/auth/forgotPassword', authController.forgotPassword); // Fixed route name
app.patch('/api/v1/auth/resetPassword/:token', authController.resetPassword);
app.get('/api/v1/auth/me', authMiddleware.protect, authController.getMe); // Added missing route
app.patch('/api/v1/auth/updateMyPassword' , authMiddleware.protect, authController.updateMyPassword);




app.post('/api/v1/routines', authMiddleware.protect, routinesController.createRoutine);
app.get('/api/v1/routines', authMiddleware.protect, routinesController.getAllRoutines);
app.patch('/api/v1/routines/:id', authMiddleware.protect, routinesController.updateRoutine);
app.delete('/api/v1/routines/:id', authMiddleware.protect, routinesController.deleteRoutine);





const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});