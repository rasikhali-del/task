const Activity = require('../models/Activity');

// @desc    Get activities for a task
// @route   GET /api/activities/task/:taskId
exports.getActivitiesByTask = async (req, res, next) => {
  try {
    const activities = await Activity.find({ task: req.params.taskId })
      .populate('user', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ activities });
  } catch (error) {
    next(error);
  }
};

// @desc    Get activities for a project
// @route   GET /api/activities/project/:projectId
exports.getActivitiesByProject = async (req, res, next) => {
  try {
    const activities = await Activity.find({ project: req.params.projectId })
      .populate('user', 'name email avatar')
      .populate('task', 'title')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ activities });
  } catch (error) {
    next(error);
  }
};
