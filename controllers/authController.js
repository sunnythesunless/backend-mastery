const jwt = require('jsonwebtoken');
const User = require('../models/User');
const crypto = require('crypto');

const signToken = id => {
  console.log('JWT_EXPIRES_IN:', process.env.JWT_EXPIRES_IN); // Fixed typo in debug log
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

exports.signup = async (req, res) => {
  try {
    const newUser = await User.create({
      email: req.body.email,
      password: req.body.password
    });

    const token = signToken(newUser._id);

    res.status(201).json({
      status: 'success',
      token,
      data: {
        user: newUser
      }
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        status: 'fail',
        message: 'Incorrect email or password'
      });
    }

    // Check if password is correct
    const correct = await user.correctPassword(password, user.password);
    if (!correct) {
      return res.status(401).json({
        status: 'fail',
        message: 'Incorrect email or password'
      });
    }

    // Send token
    const token = signToken(user._id);
    res.status(200).json({
      status: 'success',
      token
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({
        status: 'fail',
        message: 'No user with that email'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      // Fixed typo: res.states -> res.status
      status: 'success',
      message: 'Token generated (replace with email sending)',
      resetToken // Temporary for testing
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto
      .createHash('sha256')
      .update(req.params.token) // Fixed: use req.params.token instead of req.body.token
      .digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid token or expired token'
      });
    }

    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    const token = signToken(user._id);
    res.status(200).json({
      status: 'success',
      token
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};



exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select
    ('-passwordResetToken -passwordResetExpires');

    if(!user){
      return res.status(404).json({
        status: 'fail',
        message: 'User not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          _id: user._id,
          email: user.email,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      }
    });
    
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
    
  }
}



exports.updateMyPassword = async (req, res) =>{
  try {
    const user = await User.findById(req.user._id).select('+password');

    if(!user){
      return res.status(404).json({
        status: 'fail',
        message: 'User not found'
      });
    }

    const {currentPassword, newPassword} = req.body;
    if(!currentPassword || !newPassword){
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide current and new password'
      });
    }

    const isCorrect = await user.correctPassword(currentPassword, user.password);
    if(!isCorrect){
      return res.status(400).json({
        status: 'fail',
        message: 'Incorrect password'
      });
    }

    user.password = newPassword;
    await user.save();

    const token = signToken(user._id);

    res.status(200).json({
      status: 'success',
      token,
      message: 'Password updated successfully'
    })
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
    
  }
}