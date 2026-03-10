const Project = require('../models/Project');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

// @desc    Create a project
// @route   POST /api/projects
exports.createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      owner: req.userId,
      members: [req.userId],
    });

    await project.populate('members', 'name email avatar');
    await project.populate('owner', 'name email avatar');

    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all projects for current user
// @route   GET /api/projects
exports.getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      members: req.userId,
    })
      .populate('members', 'name email avatar')
      .populate('owner', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.json({ projects });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single project by ID
// @route   GET /api/projects/:id
exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members', 'name email avatar')
      .populate('owner', 'name email avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is a member
    if (!project.members.some(m => m._id.toString() === req.userId.toString())) {
      return res.status(403).json({ message: 'Access denied. Not a project member.' });
    }

    res.json({ project });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
exports.updateProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Only the project owner can update it' });
    }

    project.name = name || project.name;
    project.description = description !== undefined ? description : project.description;
    await project.save();

    await project.populate('members', 'name email avatar');
    await project.populate('owner', 'name email avatar');

    res.json({ project });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Only the project owner can delete it' });
    }

    // Delete all tasks in this project
    await Task.deleteMany({ project: project._id });
    await Project.findByIdAndDelete(project._id);

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Invite a user to a project
// @route   POST /api/projects/:id/invite
exports.inviteUser = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if already a member
    if (project.members.some(m => m.toString() === userId)) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    project.members.push(userId);
    await project.save();

    await project.populate('members', 'name email avatar');
    await project.populate('owner', 'name email avatar');

    // Create notification for invited user
    await Notification.create({
      user: userId,
      type: 'project_invitation',
      message: `You have been invited to project "${project.name}"`,
      relatedProject: project._id,
      triggeredBy: req.userId,
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${userId}`).emit('notification', {
        type: 'project_invitation',
        message: `You have been invited to project "${project.name}"`,
        projectId: project._id,
      });
      io.to(`project:${project._id}`).emit('project:updated', { project });
    }

    res.json({ project });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a member from project
// @route   DELETE /api/projects/:id/members/:userId
exports.removeMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Only the project owner can remove members' });
    }

    if (req.params.userId === project.owner.toString()) {
      return res.status(400).json({ message: 'Cannot remove the project owner' });
    }

    project.members = project.members.filter(
      m => m.toString() !== req.params.userId
    );
    await project.save();

    await project.populate('members', 'name email avatar');
    await project.populate('owner', 'name email avatar');

    res.json({ project });
  } catch (error) {
    next(error);
  }
};
