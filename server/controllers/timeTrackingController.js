import Task from '../models/Task.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const startTimer = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) throw new AppError('Task not found', 404);

  const activeEntry = task.timeTracking.entries.find(
    (e) => e.user.toString() === req.user._id.toString() && !e.endTime
  );
  if (activeEntry) {
    throw new AppError('Timer already running for this task', 400);
  }

  task.timeTracking.entries.push({
    user: req.user._id,
    startTime: new Date(),
    description: req.body.description || '',
  });
  await task.save();

  const entry = task.timeTracking.entries[task.timeTracking.entries.length - 1];
  res.status(201).json({ success: true, data: { entry } });
});

export const stopTimer = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) throw new AppError('Task not found', 404);

  const entry = task.timeTracking.entries.find(
    (e) => e.user.toString() === req.user._id.toString() && !e.endTime
  );
  if (!entry) throw new AppError('No active timer found', 400);

  entry.endTime = new Date();
  entry.duration = Math.round((entry.endTime - entry.startTime) / 1000);
  task.timeTracking.totalTime += entry.duration;
  await task.save();

  res.json({ success: true, data: { entry } });
});

export const getTimeEntries = catchAsync(async (req, res) => {
  const task = await Task.findById(req.params.taskId)
    .populate('timeTracking.entries.user', 'fullName username profilePicture');

  if (!task) throw new AppError('Task not found', 404);

  const userEntries = task.timeTracking.entries.filter(
    (e) => e.user?._id?.toString() === req.user._id.toString() || req.user.role === 'admin'
  );

  res.json({
    success: true,
    data: {
      entries: userEntries,
      totalTime: task.timeTracking.totalTime,
    },
  });
});

export const addManualEntry = catchAsync(async (req, res) => {
  const { startTime, endTime, description } = req.body;
  const task = await Task.findById(req.params.taskId);
  if (!task) throw new AppError('Task not found', 404);

  const duration = Math.round((new Date(endTime) - new Date(startTime)) / 1000);
  if (duration < 0) throw new AppError('End time must be after start time', 400);

  task.timeTracking.entries.push({
    user: req.user._id,
    startTime: new Date(startTime),
    endTime: new Date(endTime),
    duration,
    description: description || '',
  });
  task.timeTracking.totalTime += duration;
  await task.save();

  const entry = task.timeTracking.entries[task.timeTracking.entries.length - 1];
  res.status(201).json({ success: true, data: { entry } });
});
