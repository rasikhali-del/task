const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Add a comment to a task
// @route   POST /api/comments
exports.addComment = async (req, res, next) => {
  try {
    const { text, taskId, mentions } = req.body;

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const comment = await Comment.create({
      text,
      task: taskId,
      user: req.userId,
      mentions: mentions || [],
    });

    await comment.populate('user', 'name email avatar');

    // Create activity
    await Activity.create({
      user: req.userId,
      action: 'commented on',
      target: task.title,
      task: taskId,
      project: task.project,
    });

    // Notify task assignee (if different from commenter)
    if (task.assignee && task.assignee.toString() !== req.userId.toString()) {
      await Notification.create({
        user: task.assignee,
        type: 'comment_added',
        message: `New comment on task "${task.title}"`,
        relatedProject: task.project,
        relatedTask: taskId,
        triggeredBy: req.userId,
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`user:${task.assignee}`).emit('notification', {
          type: 'comment_added',
          message: `New comment on task "${task.title}"`,
        });
      }
    }

    // Notify mentioned users
    if (mentions && mentions.length > 0) {
      for (const mentionId of mentions) {
        if (mentionId !== req.userId.toString()) {
          await Notification.create({
            user: mentionId,
            type: 'mention',
            message: `You were mentioned in a comment on "${task.title}"`,
            relatedProject: task.project,
            relatedTask: taskId,
            triggeredBy: req.userId,
          });

          const io = req.app.get('io');
          if (io) {
            io.to(`user:${mentionId}`).emit('notification', {
              type: 'mention',
              message: `You were mentioned in a comment on "${task.title}"`,
            });
          }
        }
      }
    }

    // Emit real-time comment
    const io = req.app.get('io');
    if (io) {
      io.to(`task:${taskId}`).emit('comment:added', { comment });
    }

    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get comments for a task
// @route   GET /api/comments/task/:taskId
exports.getCommentsByTask = async (req, res, next) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('user', 'name email avatar')
      .populate('mentions', 'name email avatar')
      .sort({ createdAt: 1 });

    res.json({ comments });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.user.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'You can only delete your own comments' });
    }

    await Comment.findByIdAndDelete(comment._id);

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
};
