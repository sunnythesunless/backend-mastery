const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
    try {
       let token;
       // Get token from header
       if (
         req.headers.authorization &&
         req.headers.authorization.startsWith('Bearer')
       ) {
         token = req.headers.authorization.split(' ')[1]; // get token like "Bearer abcd.efgh.ijkl" then split to get token
       }

       // Verify no token, no entry
       if (!token) {
         return res.status(401).json({
           status: 'fail',
           message: 'You are not logged in! Please login to get access'
         });
       }

       // Verify token
       const decoded = jwt.verify(token, process.env.JWT_SECRET);

       // Check if the user exists
       const currentUser = await User.findById(decoded.id);
       if (!currentUser) {
         return res.status(401).json({
           status: 'fail',
           message: 'User no longer exists'
         });
       }

       // Grant access
       req.user = currentUser;
       next();
    } catch (error) {
       res.status(401).json({
         status: 'fail',
         message: 'Invalid token'
       });
    }
};