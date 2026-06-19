import Task from '../models/Task.js';
import Project from '../models/Project.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import { logActivity } from '../services/activityService.js';
import { createNotification } from '../services/notificationService.js';

export const createTask = catchAsync(async (req, res) => {
  const taskData = { ...req.body, createdBy: req.user._id };
  const task = await Task.create(taskData);

  await logActivity({
    project: task.project,
    task: task._id,
    user: req.user._id,
    action: 'created',
    entity: 'task',
    entityId: task._id,
    details: { title: task.title },
  });

  if (task.assignedTo) {
    await createNotification({
      recipient: task.assignedTo,
      type: 'task_assigned',
      title: 'Task Assigned',
      message: `You've been assigned: ${task.title}`,
      link: `/projects/${task.project}/tasks/${task._id}`,
      project: task.project,
      task: task._id,
      sender: req.user._id,
    });
  }

  res.status(201).json({ success: true, data: { task } });
});

export const getTasks = catchAsync(async (req, res) => {
  const { projectId, status, priority, assignedTo, search, page, limit = 50 } = req.query;
  const query = {};

  if (projectId) query.project = projectId;
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (assignedTo) query.assignedTo = assignedTo;
  if (search) {
    query.$text = { $search: search };
  }

  const tasks = await Task.find(query)
    .populate('assignedTo', 'fullName username profilePicture')
    .populate('createdBy', 'fullName username profilePicture')
    .sort({ order: 1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Task.countDocuments(query);

  res.json({
    success: true,
    data: { tasks, total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

export const getTask = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'fullName username profilePicture')
    .populate('createdBy', 'fullName username profilePicture')
    .populate('timeTracking.entries.user', 'fullName profilePicture');

  if (!task) throw new AppError('Task not found', 404);
  res.json({ success: true, data: { task } });
});

export const updateTask = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError('Task not found', 404);

  const allowedFields = [
    'title', 'description', 'priority', 'status', 'assignedTo',
    'deadline', 'estimatedHours', 'labels', 'order',
  ];

  const oldStatus = task.status;
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });

  await task.save();

  await logActivity({
    project: task.project,
    task: task._id,
    user: req.user._id,
    action: oldStatus !== task.status ? `status_changed:${oldStatus}->${task.status}` : 'updated',
    entity: 'task',
    entityId: task._id,
    details: { title: task.title, oldStatus, newStatus: task.status },
  });

  if (task.assignedTo && req.body.assignedTo) {
    await createNotification({
      recipient: task.assignedTo,
      type: 'task_updated',
      title: 'Task Updated',
      message: `Task updated: ${task.title}`,
      link: `/projects/${task.project}/tasks/${task._id}`,
      project: task.project,
      task: task._id,
      sender: req.user._id,
    });
  }

  res.json({ success: true, data: { task } });
});

export const updateTaskStatus = catchAsync(async (req, res) => {
  const { status } = req.body;
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).populate('assignedTo', 'fullName username profilePicture');

  if (!task) throw new AppError('Task not found', 404);

  await logActivity({
    project: task.project,
    task: task._id,
    user: req.user._id,
    action: `status_changed:->${status}`,
    entity: 'task',
    entityId: task._id,
    details: { title: task.title, newStatus: status },
  });

  res.json({ success: true, data: { task } });
});

export const deleteTask = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError('Task not found', 404);

  await logActivity({
    project: task.project,
    task: task._id,
    user: req.user._id,
    action: 'deleted',
    entity: 'task',
    entityId: task._id,
    details: { title: task.title },
  });

  await Task.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Task deleted' });
});

export const addComment = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError('Task not found', 404);

  const Comment = (await import('../models/Comment.js')).default;
  const comment = await Comment.create({
    ...req.body,
    task: task._id,
    project: task.project,
    author: req.user._id,
  });

  res.status(201).json({ success: true, data: { comment } });
});

export const getComments = catchAsync(async (req, res) => {
  const Comment = (await import('../models/Comment.js')).default;
  const comments = await Comment.find({ task: req.params.id })
    .populate('author', 'fullName username profilePicture')
    .populate('mentions', 'fullName username')
    .sort({ createdAt: 1 });

  res.json({ success: true, data: { comments } });
});

export const reorderTasks = catchAsync(async (req, res) => {
  const { tasks } = req.body;

  const bulkOps = tasks.map((t, index) => ({
    updateOne: {
      filter: { _id: t._id },
      update: { $set: { order: index, status: t.status } },
    },
  }));

  await Task.bulkWrite(bulkOps);
  res.json({ success: true, message: 'Tasks reordered' });
});

export const updateChecklist = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new AppError('Task not found', 404);

  task.checklist = req.body.checklist;
  await task.save();

  res.json({ success: true, data: { task } });
});
