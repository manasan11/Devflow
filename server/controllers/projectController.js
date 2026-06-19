import mongoose from 'mongoose';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import { logActivity } from '../services/activityService.js';
import { createNotification } from '../services/notificationService.js';

export const createProject = catchAsync(async (req, res) => {
  const projectData = { ...req.body, createdBy: req.user._id };
  projectData.members = [{ user: req.user._id, role: 'owner' }];

  if (req.file) projectData.image = req.file.path;

  const project = await Project.create(projectData);

  await logActivity({
    project: project._id,
    user: req.user._id,
    action: 'created',
    entity: 'project',
    entityId: project._id,
    details: { name: project.name },
  });

  res.status(201).json({ success: true, data: { project } });
});

export const getProjects = catchAsync(async (req, res) => {
  const { status, priority, search, page = 1, limit = 10 } = req.query;
  const query = {
    $or: [
      { createdBy: req.user._id },
      { 'members.user': req.user._id },
    ],
    isArchived: false,
  };

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (search) {
    query.$text = { $search: search };
  }

  const projects = await Project.find(query)
    .populate('createdBy', 'fullName username profilePicture')
    .populate('members.user', 'fullName username profilePicture')
    .sort({ updatedAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Project.countDocuments(query);

  res.json({
    success: true,
    data: { projects, total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

export const getProject = catchAsync(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('createdBy', 'fullName username profilePicture')
    .populate('members.user', 'fullName username profilePicture email designation');

  if (!project) throw new AppError('Project not found', 404);

  const taskStats = await Task.aggregate([
    { $match: { project: project._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  res.json({ success: true, data: { project, taskStats } });
});

export const updateProject = catchAsync(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError('Project not found', 404);

  const allowedFields = [
    'name', 'description', 'deadline', 'priority', 'status',
    'techStack', 'githubRepo', 'liveUrl', 'category', 'estimatedHours', 'tags',
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) project[field] = req.body[field];
  });

  if (req.file) project.image = req.file.path;

  await project.save();

  await logActivity({
    project: project._id,
    user: req.user._id,
    action: 'updated',
    entity: 'project',
    entityId: project._id,
    details: { name: project.name },
  });

  res.json({ success: true, data: { project } });
});

export const deleteProject = catchAsync(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError('Project not found', 404);

  await Task.deleteMany({ project: project._id });
  await Project.findByIdAndDelete(req.params.id);

  res.json({ success: true, message: 'Project deleted' });
});

export const addMember = catchAsync(async (req, res) => {
  const { email, role } = req.body;
  const project = await Project.findById(req.params.id);

  if (!project) throw new AppError('Project not found', 404);

  const user = await User.findOne({ email });
  if (!user) throw new AppError('User not found with this email', 404);

  const isMember = project.members.some((m) => m.user.toString() === user._id.toString());
  if (isMember) throw new AppError('User is already a member', 400);

  project.members.push({ user: user._id, role: role || 'developer' });
  await project.save();

  await createNotification({
    recipient: user._id,
    type: 'project_invitation',
    title: 'Project Invitation',
    message: `You were added to ${project.name}`,
    link: `/projects/${project._id}`,
    project: project._id,
    sender: req.user._id,
  });

  res.json({ success: true, data: { project } });
});

export const removeMember = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const project = await Project.findById(req.params.id);

  if (!project) throw new AppError('Project not found', 404);

  project.members = project.members.filter((m) => m.user.toString() !== userId);
  await project.save();

  res.json({ success: true, data: { project } });
});

export const getProjectStats = catchAsync(async (req, res) => {
  const projectId = req.params.id;

  const taskStats = await Task.aggregate([
    { $match: { project: new mongoose.Types.ObjectId(projectId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalEstimatedHours: { $sum: '$estimatedHours' },
      },
    },
  ]);

  const memberCount = await Project.findById(projectId).then((p) => p?.members.length || 0);

  const completionRate = taskStats.reduce((acc, curr) => {
    if (curr._id === 'completed') acc.completed = curr.count;
    acc.total += curr.count;
    return acc;
  }, { completed: 0, total: 0 });

  res.json({
    success: true,
    data: {
      taskStats,
      memberCount,
      completionRate: completionRate.total > 0
        ? Math.round((completionRate.completed / completionRate.total) * 100)
        : 0,
    },
  });
});
