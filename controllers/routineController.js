const Routine = require('../models/Routine');
const { logger } = require('../utils/logger');

exports.createRoutine = async (req, res) => {
  try {
    const { title, description, completed } = req.body;

    const newRoutine = await Routine.create({
      title,
      description,
      completed,
      user: req.user._id
    });

    logger.info(`Routine created: ${newRoutine._id} by user ${req.user._id}`);
    res.status(201).json({
      status: 'success',
      data: {
        routine: newRoutine
      }
    });
  } catch (error) {
    logger.error(`Error creating routine: ${error.message}`);
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

exports.getAllRoutines = async (req, res) => {
  try {
    const routines = await Routine.find({ user: req.user._id });

    logger.info(`Fetched ${routines.length} routines for user ${req.user._id}`);
    res.status(200).json({
      status: 'success',
      results: routines.length,
      data: {
        routines
      }
    });
  } catch (error) {
    logger.error(`Error fetching routines: ${error.message}`);
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

exports.updateRoutine = async (req, res) => {
  try {
    const { title, description, completed } = req.body;

    const routine = await Routine.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!routine) {
      logger.warn(`Update failed: Routine ${req.params.id} not found or unauthorized for user ${req.user._id}`);
      return res.status(404).json({
        status: 'fail',
        message: 'Routine not found or you do not have permission to update it'
      });
    }

    if (title) routine.title = title;
    if (description !== undefined) routine.description = description;
    if (completed !== undefined) routine.completed = completed;

    await routine.save();
    logger.info(`Routine updated: ${routine._id} by user ${req.user._id}`);
    res.status(200).json({
      status: 'success',
      data: {
        routine
      }
    });
  } catch (error) {
    logger.error(`Error updating routine ${req.params.id}: ${error.message}`);
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};

exports.deleteRoutine = async (req, res) => {
  try {
    const routine = await Routine.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!routine) {
      logger.warn(`Delete failed: Routine ${req.params.id} not found or unauthorized for user ${req.user._id}`);
      return res.status(404).json({
        status: 'fail',
        message: 'Routine not found or you do not have permission to delete it'
      });
    }

    logger.info(`Routine deleted: ${req.params.id} by user ${req.user._id}`);
    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (error) {
    logger.error(`Error deleting routine ${req.params.id}: ${error.message}`);
    res.status(400).json({
      status: 'fail',
      message: error.message
    });
  }
};