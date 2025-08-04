const mongoose = require('mongoose');

const routineSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'A routine must have a title'],
    trim: true,
    minlength: [2, 'Title must be at least 2 characters long'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  completed: {
    type: Boolean,
    default: false
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'A routine must belong to a user']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

routineSchema.index({ user: 1 }); // Index for faster queries by user

module.exports = mongoose.model('Routine', routineSchema);