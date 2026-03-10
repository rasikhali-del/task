const Task = require('../models/Task');
const Project = require('../models/Project');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

// @desc    Create a task
// @route   POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, project, assignee } = req.body;

    // Verify project exists and user is a member
    const proj = await Project.findById(project);
    if (!proj) {
      return res.status(404).json({ message: 'Project not found' });
    }
    if (!proj.members.some(m => m.toString() === req.userId.toString())) {
      return res.status(403).json({ message: 'You are not a member of this project' });
    }

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: dueDate || null,
      project,
      assignee: assignee || null,
      createdBy: req.userId,
    });

    // Create activity log
    await Activity.create({
      user: req.userId,
      action: 'created',
      target: 'task',
      task: task._id,
      project,
    });

    // Notify assigned user
    if (assignee && assignee !== req.userId.toString()) {
      await Notification.create({
        user: assignee,
        type: 'task_assigned',
        message: `You have been assigned to task "${title}"`,
        relatedProject: project,
        relatedTask: task._id,
        triggeredBy: req.userId,
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`user:${assignee}`).emit('notification', {
          type: 'task_assigned',
          message: `You have been assigned to task "${title}"`,
          taskId: task._id,
        });
      }
    }

    await task.populate('assignee', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${project}`).emit('task:created', { task });
    }

    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tasks for a project
// @route   GET /api/tasks/project/:projectId
exports.getTasksByProject = async (req, res, next) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ order: 1, createdAt: -1 });

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tasks assigned to current user
// @route   GET /api/tasks/my
exports.getMyTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ assignee: req.userId })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name')
      .sort({ dueDate: 1 });

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single task
// @route   GET /api/tasks/:id
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, assignee } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const oldStatus = task.status;
    const oldAssignee = task.assignee?.toString();

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assignee !== undefined) task.assignee = assignee;

    await task.save();
    await task.populate('assignee', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    // Log status change activity
    if (status && status !== oldStatus) {
      await Activity.create({
        user: req.userId,
        action: 'moved to',
        target: status.replace('-', ' '),
        task: task._id,
        project: task.project,
      });
    }

    // Notify if assignee changed
    if (assignee && assignee !== oldAssignee && assignee !== req.userId.toString()) {
      await Notification.create({
        user: assignee,
        type: 'task_assigned',
        message: `You have been assigned to task "${task.title}"`,
        relatedProject: task.project,
        relatedTask: task._id,
        triggeredBy: req.userId,
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`user:${assignee}`).emit('notification', {
          type: 'task_assigned',
          message: `You have been assigned to task "${task.title}"`,
        });
      }
    }

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${task.project}`).emit('task:updated', { task });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status (for drag & drop)
// @route   PATCH /api/tasks/:id/status
exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const oldStatus = task.status;
    task.status = status;
    await task.save();
    await task.populate('assignee', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    // Log activity
    await Activity.create({
      user: req.userId,
      action: 'moved to',
      target: status.replace('-', ' '),
      task: task._id,
      project: task.project,
    });

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${task.project}`).emit('task:moved', {
        taskId: task._id,
        oldStatus,
        newStatus: status,
        task,
      });
    }

    res.json({ task });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const projectId = task.project;
    await Task.findByIdAndDelete(task._id);
    await Activity.deleteMany({ task: task._id });

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`project:${projectId}`).emit('task:deleted', { taskId: task._id });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};
